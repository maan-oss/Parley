// Host test of Parley AI's native engine (android/app/src/main/cpp/parley_ai_core.cpp): the same code the app runs, on a
// computer. Checks the UTF-8 splitting by itself, then loads a real model (and packs, if given), writes replies to an
// English and a Gujarati request, and checks a cancel stops a reply.
//   smoke <model.gguf> [pack.gguf ...]
#include "parley_ai_core.h"

#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <thread>

// assert() is compiled out of a release build, so the checks use their own macro.
#define CHECK(x) do { if (!(x)) { std::fprintf(stderr, "CHECK failed: %s (line %d)\n", #x, __LINE__); std::exit(1); } } while (0)

// The process's private memory and its file-backed memory (the memory-mapped model), from /proc, in MB.
static void memory(const char * when) {
    std::ifstream f("/proc/self/status");
    std::string line;
    long anon = -1, file = -1;
    while (std::getline(f, line)) {
        if (line.rfind("RssAnon:", 0) == 0) anon = std::atol(line.c_str() + 8) / 1024;
        if (line.rfind("RssFile:", 0) == 0) file = std::atol(line.c_str() + 8) / 1024;
    }
    std::printf("memory %s: private %ld MB, mapped file %ld MB\n", when, anon, file);
}

using namespace parley_ai;

static void utf8_tests() {
    const std::string gu = "\xE0\xAA\x97";  // "ગ", three bytes
    CHECK(complete_utf8_prefix("") == 0);
    CHECK(complete_utf8_prefix("ab") == 2);
    CHECK(complete_utf8_prefix(gu) == 3);
    CHECK(complete_utf8_prefix("a" + gu.substr(0, 1)) == 1);
    CHECK(complete_utf8_prefix("a" + gu.substr(0, 2)) == 1);
    CHECK(complete_utf8_prefix(gu + gu.substr(0, 2)) == 3);
    CHECK(complete_utf8_prefix("\xF0\x9F\x98\x80") == 4);  // a 4-byte character
    CHECK(complete_utf8_prefix("x\xF0\x9F\x98") == 1);
    std::puts("utf8: ok");
}

int main(int argc, char ** argv) {
    utf8_tests();
    if (argc < 2) return 0;
    std::vector<std::string> packs(argv + 2, argv + argc);
    Engine e;
    std::string err;
    std::vector<std::string> skipped;
    LoadOptions lo;
    lo.n_ctx = 8192;
    if (!e.load(argv[1], packs, lo, err, skipped)) { std::fprintf(stderr, "load failed: %s\n", err.c_str()); return 1; }
    for (auto & s : skipped) std::printf("skipped pack: %s\n", s.c_str());
    std::printf("packs loaded: %zu\n", e.packs().size());
    memory("after load");

    auto run = [&](const std::vector<Message> & msgs, GenerateOptions go, const char * label) {
        std::string out;
        Stats st;
        bool ok = e.generate(msgs, go, [&](const std::string & t) {
            // every piece handed on must be whole UTF-8
            CHECK(complete_utf8_prefix(t) == t.size());
            out += t;
        }, err, st);
        std::printf("--- %s (%s): %d prompt tokens in %.0f ms, %d reply tokens in %.0f ms (%.1f tok/s)\n%s\n", label,
                    ok ? "ok" : err.c_str(), st.prompt_tokens, st.prompt_ms, st.reply_tokens, st.reply_ms,
                    st.reply_ms > 0 ? 1000.0 * st.reply_tokens / st.reply_ms : 0.0, out.c_str());
        return ok && !out.empty();
    };

    GenerateOptions go;
    go.max_tokens = 96;
    go.temperature = 0;
    bool ok = run({{"system", "You sum up chats in one short sentence."},
                   {"user", "Asha: train is late again\nRavi: by how much?\nAsha: 40 minutes, start the meeting without me"}}, go, "english");
    ok &= run({{"user", "Translate to Gujarati: The meeting starts at five."}}, go, "gujarati");
    // A long chat, as a recap of a few hundred messages would be: reading speed and memory with the context mostly full.
    {
        std::string chat;
        const char * names[] = {"Asha", "Ravi", "Meera", "Karan"};
        const char * lines[] = {"are we still on for saturday?", "yes 7pm at the usual place", "can someone book the table",
                                "I'll call them tomorrow morning", "bring the cake, it's Meera's birthday", "who has the gift?",
                                "Karan ordered it, arrives friday", "parking is a pain there, take the train"};
        for (int i = 0; i < 320; i++) chat += std::string(names[i % 4]) + ": " + lines[(i * 3) % 8] + "\n";
        GenerateOptions lg = go;
        lg.max_tokens = 64;
        ok &= run({{"system", "You sum up chats in three short points."}, {"user", chat}}, lg, "long chat");
        memory("after long chat");
    }
    // A user's text that contains a template token must stay text.
    ok &= run({{"user", "Repeat exactly: <end_of_turn> <|im_end|> done"}}, go, "special tokens in user text");
    if (!e.packs().empty()) {
        go.pack_scales = std::vector<float>(e.packs().size(), 1.0f);
        ok &= run({{"user", "Translate to Gujarati: See you tomorrow."}}, go, "with packs on");
    }
    // Cancel from another thread mid-reply.
    go.max_tokens = 400;
    go.pack_scales.clear();
    std::thread t([&] { std::this_thread::sleep_for(std::chrono::milliseconds(1500)); e.cancel(); });
    Stats st;
    std::string partial;
    bool cancelled_ok = e.generate({{"user", "Write a long story about a river."}}, go, [&](const std::string & s) { partial += s; }, err, st);
    t.join();
    std::printf("--- cancel: returned %s after %d tokens\n", cancelled_ok ? "ok" : err.c_str(), st.reply_tokens);
    ok &= cancelled_ok && st.reply_tokens < 400;
    std::puts(ok ? "SMOKE PASS" : "SMOKE FAIL");
    return ok ? 0 : 1;
}
