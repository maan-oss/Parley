package app.parley.messenger;

// The JNI entry points of Parley AI's native engine (android/app/src/main/cpp/parley_ai_jni.cpp). Text crosses as UTF-8
// bytes both ways, so emoji and every script arrive whole. Only ParleyAiPlugin uses this.
final class ParleyAiNative {
    private ParleyAiNative() {}

    interface Sink {
        void onText(byte[] utf8);
    }

    // The engine is built for arm64 phones only; on any other phone (or an app built without the libraries) this is false
    // and the web app keeps using its WebAssembly engine.
    static final boolean LINKED;

    static {
        boolean ok;
        try {
            System.loadLibrary("parley_ai");
            ok = true;
        } catch (Throwable t) {
            ok = false;
        }
        LINKED = ok;
    }

    static native int loadBackends(byte[] dir);

    static native long load(byte[] modelPath, byte[][] packPaths, int nCtx, int nThreads, byte[][] skippedOut);

    static native int packCount(long handle);

    static native double[] generate(long handle, byte[][] roles, byte[][] contents, int maxTokens, float temperature, float topP,
                                    float[] packScales, Sink sink);

    static native void cancel(long handle);

    static native void unload(long handle);
}
