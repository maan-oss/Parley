// Parley AI's native engine: llama.cpp built into the Android app, so the model is read straight from the phone's storage
// (memory-mapped) instead of copied into the WebAssembly heap that @wllama/wllama needs. Only the engine's own working memory
// (the context and a few buffers) is private to the app; the model's weights stay in the system's file cache, which Android
// can drop and read again, and Gemma 4's per-layer embeddings are read row by row as tokens need them.
//
// This file is plain C++ with no Android in it, so the same code runs in the host test (tools/native-ai/smoke.cpp).
#pragma once

#include <atomic>
#include <cstdint>
#include <functional>
#include <string>
#include <vector>

struct llama_model;
struct llama_context;
struct llama_adapter_lora;
struct common_chat_templates;

namespace parley_ai {

struct Message {
    std::string role;     // "system", "user" or "assistant"
    std::string content;
};

struct LoadOptions {
    int n_ctx = 4096;
    int n_threads = 4;
    // Repacking the weights into the CPU's preferred layout speeds up reading a long prompt, but it copies them into the
    // app's private memory, which is the very thing the native engine is here to avoid. Off unless asked.
    bool repack = false;
};

struct GenerateOptions {
    int max_tokens = 320;
    float temperature = 0.2f;
    float top_p = 0.9f;
    uint32_t seed = 0xC0FFEE;
    // One strength per loaded pack, in the order the packs were loaded; 0 leaves a pack off. Missing entries count as 0.
    std::vector<float> pack_scales;
};

struct Stats {
    int prompt_tokens = 0;
    int reply_tokens = 0;
    double prompt_ms = 0;
    double reply_ms = 0;
};

class Engine {
public:
    Engine();
    ~Engine();
    Engine(const Engine &) = delete;
    Engine & operator=(const Engine &) = delete;

    // Loads the model and every pack (LoRA adapter, GGUF), packs switched off. Returns false with the reason in `error`.
    // A pack that fails to load is left out and named in `skipped`, so one bad pack never costs the model.
    bool load(const std::string & model_path, const std::vector<std::string> & pack_paths, const LoadOptions & opts,
              std::string & error, std::vector<std::string> & skipped);
    void unload();
    bool loaded() const { return model_ != nullptr; }
    // The packs that did load, in the order generate()'s pack_scales refers to them.
    const std::vector<std::string> & packs() const { return pack_paths_; }

    // Writes the model's reply to `messages` through its own chat template, calling `on_text` with each new piece of
    // complete UTF-8 text. Stops at the end of the reply, at max_tokens, or when cancel() is called. Returns false with the
    // reason in `error` on failure; a cancelled reply is not a failure.
    bool generate(const std::vector<Message> & messages, const GenerateOptions & opts,
                  const std::function<void(const std::string &)> & on_text, std::string & error, Stats & stats);

    // Safe to call from any thread.
    void cancel() { cancel_.store(true); }

private:
    llama_model * model_ = nullptr;
    llama_context * ctx_ = nullptr;
    common_chat_templates * tmpls_ = nullptr;
    std::vector<llama_adapter_lora *> packs_;
    std::vector<std::string> pack_paths_;
    std::atomic<bool> cancel_{false};
    // The model's state just after the system message (its tokens and the sequence's saved state), so the next reply with the
    // same system message picks up from there instead of reading it again. Parley AI's system message is the same for every
    // reply, so each reply only reads its own question and messages.
    std::vector<int32_t> prefix_tokens_;  // llama_token
    std::vector<uint8_t> prefix_state_;
    std::vector<float> prefix_scales_;
};

// Loads the engine's CPU backends from a folder (the Android app's native library folder), and returns how many devices
// there are. Call once before the first load(); the host build needs no folder.
int load_backends(const std::string & dir);

// The length of the longest prefix of `s` that ends on a whole UTF-8 character, so a character split across two tokens
// (common in Gujarati and Hindi) is never handed on in halves.
size_t complete_utf8_prefix(const std::string & s);

}  // namespace parley_ai
