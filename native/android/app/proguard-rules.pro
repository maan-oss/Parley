# JNA and the generated UniFFI binding reach classes by reflection.
-keep class com.sun.jna.** { *; }
-keep class * implements com.sun.jna.** { *; }
-keep class uniffi.parley_core.** { *; }
-dontwarn java.awt.**

# WebRTC calls into its Java classes from native code by name.
-keep class org.webrtc.** { *; }
