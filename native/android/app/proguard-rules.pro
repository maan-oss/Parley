# JNA and the generated UniFFI binding reach classes by reflection.
-keep class com.sun.jna.** { *; }
-keep class * implements com.sun.jna.** { *; }
-keep class uniffi.parley_core.** { *; }
-dontwarn java.awt.**

# WebRTC calls into its Java classes from native code by name.
-keep class org.webrtc.** { *; }

# Parley AI: the engine's native code calls back into these by name.
-keep class app.parley.android.ai.ParleyAiNative { *; }
-keep interface app.parley.android.ai.ParleyAiNative$Sink { *; }
