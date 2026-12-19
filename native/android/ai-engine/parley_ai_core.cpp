#include "parley_ai_core.h"

#ifdef __ANDROID__
#include <dlfcn.h>
#endif

#include "chat.h"
#include "common.h"
#include "llama.h"
#include "ggml-backend.h"

#include <algorithm>
#include <chrono>
#include <mutex>

namespace parley_ai {

namespace {
std::once_flag backend_once;

double now_ms() {
    using namespace std::chrono;
    return duration<double, std::milli>(steady_clock::now().time_since_epoch()).count();
}

bool abort_cb(void * data) { return static_cast<std::atomic<bool> *>(data)->load(); }
}  // namespace

size_t complete_utf8_prefix(const std::string & s) {
    // Walk back over at most 3 continuation bytes to the last lead byte, and keep it only if its character is whole.
    size_t n = s.size();
    size_t i = n;
    int back = 0;
    while (i > 0 && back < 4) {
        unsigned char c = static_cast<unsigned char>(s[i - 1]);
        if ((c & 0xC0) != 0x80) {  // a lead byte or plain ASCII
            size_t need = c < 0x80 ? 1 : (c >> 5) == 0x6 ? 2 : (c >> 4) == 0xE ? 3 : (c >> 3) == 0x1E ? 4 : 1;
            return (n - (i - 1)) >= need ? n : i - 1;
        }
        --i;
        ++back;
    }
    return n;  // not UTF-8 we understand: pass it on rather than hold it forever
}

Engine::Engine() {
    std::call_once(backend_once, [] {
        llama_log_set([](ggml_log_level level, const char * text, void *) {
            if (level >= GGML_LOG_LEVEL_ERROR) fputs(text, stderr);
        }, nullptr);
        llama_backend_init();
    });
}

Engine::~Engine() { unload(); }

// The CPU backends the Android build ships, one per family of phone chip, newest first.
static const char * const CPU_VARIANTS[] = {
    "libggml-cpu-android_armv9.2_2.so", "libggml-cpu-android_armv9.2_1.so", "libggml-cpu-android_armv9.0_1.so",
    "libggml-cpu-android_armv8.6_1.so", "libggml-cpu-android_armv8.2_2.so", "libggml-cpu-android_armv8.2_1.so",
    "libggml-cpu-android_armv8.0_1.so",
};

int load_backends(const std::string & dir) {
    // The Android build ships one CPU backend per family of phone chip (with or without dot product, int8 matrix multiply,
    // SVE) and ggml loads the best one this phone supports. The host build has its CPU backend built in, and this finds
    // nothing more.
    Engine probe;  // makes sure the backend is initialised once
    if (!dir.empty()) ggml_backend_load_all_from_path(dir.c_str());
#ifdef __ANDROID__
    // The native app keeps its libraries inside the APK rather than unpacking them, so the folder is empty: each variant is
    // opened by name instead (Android's linker finds it in the APK), asked how well it suits this phone's processor
    // (ggml_backend_score, 0 when it can't run here), and the best one is loaded.
    if (ggml_backend_dev_count() == 0) {
        int best = 0;
        const char * pick = nullptr;
        for (const char * name : CPU_VARIANTS) {
            void * h = dlopen(name, RTLD_NOW | RTLD_LOCAL);
            if (!h) continue;
            auto score = reinterpret_cast<int (*)()>(dlsym(h, "ggml_backend_score"));
            const int s = score ? score() : 0;
            dlclose(h);
            if (s > best) {
                best = s;
                pick = name;
            }
        }
        if (pick) ggml_backend_load(pick);
    }
#endif
    return static_cast<int>(ggml_backend_dev_count());
}

void Engine::unload() {
    if (tmpls_) { common_chat_templates_free(tmpls_); tmpls_ = nullptr; }
    if (ctx_) { llama_free(ctx_); ctx_ = nullptr; }
    for (auto * p : packs_) llama_adapter_lora_free(p);
    packs_.clear();
    pack_paths_.clear();
    if (model_) { llama_model_free(model_); model_ = nullptr; }
    prefix_tokens_.clear();
    prefix_state_.clear();
    prefix_scales_.clear();
}

bool Engine::load(const std::string & model_path, const std::vector<std::string> & pack_paths, const LoadOptions & opts,
                  std::string & error, std::vector<std::string> & skipped) {
    unload();
    if (ggml_backend_dev_count() == 0) { error = "no engine for this phone's processor"; return false; }
    llama_model_params mp = llama_model_default_params();
    mp.n_gpu_layers = 0;
    mp.load_mode = LLAMA_LOAD_MODE_MMAP;
    mp.lazy_mode = LLAMA_LAZY_MODE_ON;  // Gemma 4's per-layer embeddings: read the rows a token needs, not the whole table
    mp.use_extra_bufts = opts.repack;
    model_ = llama_model_load_from_file(model_path.c_str(), mp);
    if (!model_) { error = "the model file could not be read"; return false; }

    llama_context_params cp = llama_context_default_params();
    cp.n_ctx = opts.n_ctx;
    cp.n_batch = 512;
    cp.n_ubatch = 512;
    cp.n_threads = opts.n_threads;
    cp.n_threads_batch = opts.n_threads;
    cp.abort_callback = abort_cb;
    cp.abort_callback_data = &cancel_;
    ctx_ = llama_init_from_model(model_, cp);
    if (!ctx_) { error = "no memory for the model's context"; unload(); return false; }

    try {
        tmpls_ = common_chat_templates_init(model_, "").release();
    } catch (const std::exception & e) {
        error = std::string("the model's chat template could not be read: ") + e.what();
        unload();
        return false;
    }

    for (const auto & path : pack_paths) {
        llama_adapter_lora * a = llama_adapter_lora_init(model_, path.c_str());
        if (a) { packs_.push_back(a); pack_paths_.push_back(path); }
        else skipped.push_back(path);
    }
    return true;
}

bool Engine::generate(const std::vector<Message> & messages, const GenerateOptions & opts,
                      const std::function<void(const std::string &)> & on_text, std::string & error, Stats & stats) {
    if (!ctx_) { error = "no model loaded"; return false; }
    cancel_.store(false);
    const llama_vocab * vocab = llama_model_get_vocab(model_);

    // The prompt, through the model's own template. Text from people (the chat being summed up) is tokenized as plain
    // text, so a message that happens to contain a special token like "<end_of_turn>" cannot end the turn early.
    std::vector<llama_token> tokens;
    size_t n_system = 0;
    try {
        common_chat_templates_inputs in;
        for (const auto & m : messages) {
            common_chat_msg cm;
            cm.role = m.role;
            cm.content = m.content;
            in.messages.push_back(std::move(cm));
        }
        in.add_generation_prompt = true;
        in.use_jinja = true;
        in.enable_thinking = false;  // answer straight away instead of thinking aloud first
        const auto params = common_chat_templates_apply(tmpls_, in);
        if (llama_vocab_get_add_bos(vocab)) tokens.push_back(llama_vocab_bos(vocab));
        for (const auto & part : params.prompt.parts) {
            auto t = common_tokenize(vocab, part.text, /* add_special */ false, /* parse_special */ !part.is_input());
            tokens.insert(tokens.end(), t.begin(), t.end());
        }
        // The system message as the template writes it, up to where this reply's own words start: where the saved state can
        // be picked up from.
        if (!messages.empty() && messages.front().role == "system") {
            common_chat_templates_inputs sys;
            common_chat_msg cm;
            cm.role = "system";
            cm.content = messages.front().content;
            sys.messages.push_back(std::move(cm));
            // Templates want a question after a system message; any one does, as only the part both share is kept.
            common_chat_msg q;
            q.role = "user";
            q.content = ".";
            sys.messages.push_back(std::move(q));
            sys.add_generation_prompt = false;
            sys.use_jinja = true;
            sys.enable_thinking = false;
            const auto sp = common_chat_templates_apply(tmpls_, sys);
            std::vector<llama_token> st;
            if (llama_vocab_get_add_bos(vocab)) st.push_back(llama_vocab_bos(vocab));
            for (const auto & part : sp.prompt.parts) {
                auto t = common_tokenize(vocab, part.text, false, !part.is_input());
                st.insert(st.end(), t.begin(), t.end());
            }
            size_t same = 0;
            while (same < st.size() && same + 1 < tokens.size() && st[same] == tokens[same]) ++same;
            if (same >= 16) n_system = same;
        }
    } catch (const std::exception & e) {
        error = std::string("the prompt could not be formatted: ") + e.what();
        return false;
    }
    const int n_ctx = static_cast<int>(llama_n_ctx(ctx_));
    if (static_cast<int>(tokens.size()) + 8 > n_ctx) { error = "the prompt is longer than the model's context"; return false; }
    const int max_tokens = std::min(opts.max_tokens, n_ctx - static_cast<int>(tokens.size()));

    // Packs: only the ones switched on are handed to llama.cpp.
    std::vector<llama_adapter_lora *> on;
    std::vector<float> scales;
    for (size_t i = 0; i < packs_.size(); ++i) {
        float s = i < opts.pack_scales.size() ? opts.pack_scales[i] : 0.0f;
        if (s != 0.0f) { on.push_back(packs_[i]); scales.push_back(s); }
    }
    llama_set_adapters_lora(ctx_, on.empty() ? nullptr : on.data(), on.size(), scales.empty() ? nullptr : scales.data());

    // Pick up after the system message when it is the one read last time (with the same packs on); otherwise read it and keep
    // the state it leaves.
    llama_memory_clear(llama_get_memory(ctx_), true);
    size_t from = 0;
    const bool same_scales = scales == prefix_scales_;
    if (n_system > 0 && same_scales && !prefix_state_.empty() && prefix_tokens_.size() == n_system &&
        std::equal(prefix_tokens_.begin(), prefix_tokens_.end(), tokens.begin())) {
        if (llama_state_seq_set_data(ctx_, prefix_state_.data(), prefix_state_.size(), 0) > 0) from = n_system;
        else llama_memory_clear(llama_get_memory(ctx_), true);
    }

    llama_sampler * smpl = llama_sampler_chain_init(llama_sampler_chain_default_params());
    if (opts.temperature <= 0.0f) {
        llama_sampler_chain_add(smpl, llama_sampler_init_greedy());
    } else {
        llama_sampler_chain_add(smpl, llama_sampler_init_top_p(opts.top_p, 1));
        llama_sampler_chain_add(smpl, llama_sampler_init_temp(opts.temperature));
        llama_sampler_chain_add(smpl, llama_sampler_init_dist(opts.seed));
    }
    llama_batch_ext * batch = llama_batch_ext_init(ctx_);
    const int n_batch = static_cast<int>(llama_n_batch(ctx_));

    bool ok = true;
    stats = Stats{};
    double t0 = now_ms();
    // Prompt, a batch at a time; logits only for its very last token. A fresh system message is read on its own first, so the
    // state after it can be kept.
    stats.prompt_tokens = static_cast<int>(tokens.size() - from);
    const bool save_system = n_system > 0 && from == 0;
    for (int start = static_cast<int>(from); start < static_cast<int>(tokens.size()) && ok;) {
        const int end_at = save_system && start < static_cast<int>(n_system) ? static_cast<int>(n_system) : static_cast<int>(tokens.size());
        const int n = std::min(n_batch, end_at - start);
        llama_batch_ext_clear(batch);
        for (int i = 0; i < n; ++i) {
            const int idx = llama_batch_ext_add_token(batch, 0, tokens[start + i]);
            const llama_pos pos = start + i;
            llama_batch_ext_set_pos(batch, idx, &pos);
        }
        if (start + n == static_cast<int>(tokens.size())) llama_batch_ext_set_output_logits(batch, n - 1, true);
        const int ret = llama_process(ctx_, LLAMA_PROCESS_TYPE_DECODE, batch);
        if (ret != 0) {
            if (!cancel_.load()) { error = "the model stopped while reading the prompt (" + std::to_string(ret) + ")"; ok = false; }
            else ok = false;
        }
        start += n;
        if (ok && save_system && start == static_cast<int>(n_system)) {
            prefix_state_.resize(llama_state_seq_get_size(ctx_, 0));
            const size_t got = llama_state_seq_get_data(ctx_, prefix_state_.data(), prefix_state_.size(), 0);
            if (got > 0) {
                prefix_state_.resize(got);
                prefix_tokens_.assign(tokens.begin(), tokens.begin() + n_system);
                prefix_scales_ = scales;
            } else {
                prefix_state_.clear();
                prefix_tokens_.clear();
            }
        }
    }
    stats.prompt_ms = now_ms() - t0;

    std::string pending;
    llama_pos pos = static_cast<llama_pos>(tokens.size());
    const double t1 = now_ms();
    for (int i = 0; ok && i < max_tokens && !cancel_.load(); ++i) {
        const llama_token tok = llama_sampler_sample(smpl, ctx_, -1);
        if (llama_vocab_is_eog(vocab, tok)) break;
        pending += common_token_to_piece(ctx_, tok, /* special */ false);
        stats.reply_tokens++;
        const size_t whole = complete_utf8_prefix(pending);
        if (whole > 0) { on_text(pending.substr(0, whole)); pending.erase(0, whole); }

        llama_batch_ext_clear(batch);
        const int idx = llama_batch_ext_add_token(batch, 0, tok);
        llama_batch_ext_set_pos(batch, idx, &pos);
        llama_batch_ext_set_output_logits(batch, idx, true);
        ++pos;
        const int ret = llama_process(ctx_, LLAMA_PROCESS_TYPE_DECODE, batch);
        if (ret != 0) {
            if (!cancel_.load()) { error = "the model stopped while writing (" + std::to_string(ret) + ")"; ok = false; }
            break;
        }
    }
    if (ok && !pending.empty()) on_text(pending);
    stats.reply_ms = now_ms() - t1;

    llama_batch_ext_free(batch);
    llama_sampler_free(smpl);
    // A cancel is the caller's choice, not a failure.
    return ok || (cancel_.load() && error.empty());
}

}  // namespace parley_ai
