// The Java side of Parley AI's native engine (app.parley.android.ai.ParleyAiNative, used by AiEngine.kt). Text crosses as UTF-8 byte
// arrays both ways, not as Java strings: JNI's string calls use "modified" UTF-8, which mangles emoji and any character
// outside the Basic Multilingual Plane, and chats are full of both.
//
// One Engine per handle. load, generate and unload are called from AiEngine's single worker thread; cancel may come from
// any thread.

#include <jni.h>

#include <string>
#include <vector>

#include "parley_ai_core.h"

using parley_ai::Engine;

namespace {

std::string bytes_to_string(JNIEnv * env, jbyteArray a) {
    if (!a) return {};
    const jsize n = env->GetArrayLength(a);
    std::string s(static_cast<size_t>(n), '\0');
    if (n > 0) env->GetByteArrayRegion(a, 0, n, reinterpret_cast<jbyte *>(&s[0]));
    return s;
}

jbyteArray string_to_bytes(JNIEnv * env, const std::string & s) {
    jbyteArray a = env->NewByteArray(static_cast<jsize>(s.size()));
    if (a && !s.empty()) env->SetByteArrayRegion(a, 0, static_cast<jsize>(s.size()), reinterpret_cast<const jbyte *>(s.data()));
    return a;
}

std::vector<std::string> byte_arrays(JNIEnv * env, jobjectArray arr) {
    std::vector<std::string> out;
    if (!arr) return out;
    const jsize n = env->GetArrayLength(arr);
    out.reserve(static_cast<size_t>(n));
    for (jsize i = 0; i < n; i++) {
        auto item = static_cast<jbyteArray>(env->GetObjectArrayElement(arr, i));
        out.push_back(bytes_to_string(env, item));
        env->DeleteLocalRef(item);
    }
    return out;
}

void throw_error(JNIEnv * env, const std::string & message) {
    jclass cls = env->FindClass("java/lang/RuntimeException");
    if (cls) env->ThrowNew(cls, message.c_str());
}

Engine * engine_of(jlong handle) { return reinterpret_cast<Engine *>(handle); }

}  // namespace

extern "C" {

// Loads the CPU backends from the app's native library folder; returns how many devices there are (0: none fits this phone).
JNIEXPORT jint JNICALL Java_app_parley_android_ai_ParleyAiNative_loadBackends(JNIEnv * env, jclass, jbyteArray dir) {
    return parley_ai::load_backends(bytes_to_string(env, dir));
}

// Returns a handle, or throws with the reason. `skippedOut`, if given (a one-element array), receives the packs that failed to
// load, one path per line.
JNIEXPORT jlong JNICALL Java_app_parley_android_ai_ParleyAiNative_load(JNIEnv * env, jclass, jbyteArray model_path,
                                                                     jobjectArray pack_paths, jint n_ctx, jint n_threads,
                                                                     jboolean repack, jobjectArray skipped_out) {
    auto * e = new Engine();
    parley_ai::LoadOptions opts;
    opts.repack = repack == JNI_TRUE;
    opts.n_ctx = n_ctx > 0 ? n_ctx : opts.n_ctx;
    opts.n_threads = n_threads > 0 ? n_threads : opts.n_threads;
    std::string error;
    std::vector<std::string> skipped;
    if (!e->load(bytes_to_string(env, model_path), byte_arrays(env, pack_paths), opts, error, skipped)) {
        delete e;
        throw_error(env, error.empty() ? "load failed" : error);
        return 0;
    }
    if (skipped_out && env->GetArrayLength(skipped_out) > 0) {
        std::string joined;
        for (const auto & s : skipped) joined += s + "\n";
        jbyteArray b = string_to_bytes(env, joined);
        env->SetObjectArrayElement(skipped_out, 0, b);
        env->DeleteLocalRef(b);
    }
    return reinterpret_cast<jlong>(e);
}

JNIEXPORT jint JNICALL Java_app_parley_android_ai_ParleyAiNative_packCount(JNIEnv *, jclass, jlong handle) {
    Engine * e = engine_of(handle);
    return e ? static_cast<jint>(e->packs().size()) : 0;
}

// Writes the reply, calling sink.onText(byte[]) with each piece of whole UTF-8 text. Returns {prompt tokens, reply tokens,
// prompt ms, reply ms}, or throws with the reason. A cancelled reply returns normally with what was written.
JNIEXPORT jdoubleArray JNICALL Java_app_parley_android_ai_ParleyAiNative_generate(JNIEnv * env, jclass, jlong handle,
                                                                               jobjectArray roles, jobjectArray contents,
                                                                               jint max_tokens, jfloat temperature,
                                                                               jfloat top_p, jfloatArray pack_scales,
                                                                               jobject sink) {
    Engine * e = engine_of(handle);
    if (!e || !e->loaded()) {
        throw_error(env, "not loaded");
        return nullptr;
    }
    const auto r = byte_arrays(env, roles);
    const auto c = byte_arrays(env, contents);
    if (r.size() != c.size()) {
        throw_error(env, "roles and contents differ in length");
        return nullptr;
    }
    std::vector<parley_ai::Message> messages;
    for (size_t i = 0; i < r.size(); i++) messages.push_back({r[i], c[i]});

    parley_ai::GenerateOptions opts;
    if (max_tokens > 0) opts.max_tokens = max_tokens;
    opts.temperature = temperature;
    opts.top_p = top_p;
    if (pack_scales) {
        const jsize n = env->GetArrayLength(pack_scales);
        opts.pack_scales.resize(static_cast<size_t>(n));
        if (n > 0) env->GetFloatArrayRegion(pack_scales, 0, n, opts.pack_scales.data());
    }

    jclass sink_cls = env->GetObjectClass(sink);
    jmethodID on_text = env->GetMethodID(sink_cls, "onText", "([B)V");
    env->DeleteLocalRef(sink_cls);
    if (!on_text) return nullptr;  // NoSuchMethodError is pending.

    bool java_failed = false;
    std::string error;
    parley_ai::Stats stats;
    const bool ok = e->generate(
        messages, opts,
        [&](const std::string & piece) {
            if (java_failed) return;
            jbyteArray b = string_to_bytes(env, piece);
            env->CallVoidMethod(sink, on_text, b);
            env->DeleteLocalRef(b);
            // An exception in Java stops the reply: nothing more can be handed over.
            if (env->ExceptionCheck()) {
                java_failed = true;
                e->cancel();
            }
        },
        error, stats);
    if (java_failed) return nullptr;  // The Java exception is pending and is rethrown on return.
    if (!ok) {
        throw_error(env, error.empty() ? "generate failed" : error);
        return nullptr;
    }
    const jdouble out[4] = {static_cast<double>(stats.prompt_tokens), static_cast<double>(stats.reply_tokens), stats.prompt_ms,
                            stats.reply_ms};
    jdoubleArray arr = env->NewDoubleArray(4);
    if (arr) env->SetDoubleArrayRegion(arr, 0, 4, out);
    return arr;
}

JNIEXPORT void JNICALL Java_app_parley_android_ai_ParleyAiNative_cancel(JNIEnv *, jclass, jlong handle) {
    Engine * e = engine_of(handle);
    if (e) e->cancel();
}

JNIEXPORT void JNICALL Java_app_parley_android_ai_ParleyAiNative_unload(JNIEnv *, jclass, jlong handle) {
    delete engine_of(handle);
}

}  // extern "C"
