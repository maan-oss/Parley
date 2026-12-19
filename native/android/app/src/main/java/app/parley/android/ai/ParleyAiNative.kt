package app.parley.android.ai

/**
 * Parley AI's native engine (ai-engine/: llama.cpp, built by build-ai.sh into jniLibs/arm64-v8a). Text crosses as UTF-8 byte
 * arrays both ways, not as Java strings: JNI's string calls use "modified" UTF-8, which mangles emoji and anything outside the
 * Basic Multilingual Plane. On a phone without the library (32-bit) or in the host tests, [linked] is false and Parley AI
 * runs its quick recaps without the model.
 */
object ParleyAiNative {
    fun interface Sink {
        fun onText(utf8: ByteArray)
    }

    val linked: Boolean = try {
        System.loadLibrary("parley_ai")
        true
    } catch (_: Throwable) {
        false
    }

    @JvmStatic external fun loadBackends(dir: ByteArray): Int
    @JvmStatic external fun load(modelPath: ByteArray, packPaths: Array<ByteArray>, nCtx: Int, nThreads: Int, repack: Boolean, skippedOut: Array<ByteArray?>): Long
    @JvmStatic external fun packCount(handle: Long): Int
    @JvmStatic external fun generate(handle: Long, roles: Array<ByteArray>, contents: Array<ByteArray>, maxTokens: Int, temperature: Float, topP: Float, packScales: FloatArray, sink: Sink): DoubleArray?
    @JvmStatic external fun cancel(handle: Long)
    @JvmStatic external fun unload(handle: Long)
}
