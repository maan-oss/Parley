plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
}

// Alerts while the app is closed need this app's Firebase file (from the Firebase console, for app.parley.messenger.beta).
// Without it the app builds and runs the same, with no alerts.
if (file("google-services.json").exists()) apply(plugin = "com.google.gms.google-services")

repositories {
    google()
    mavenCentral()
}

// The Play build (-Pplay -PplayVersionCode=N): this app as Parley on Google Play (app.parley.messenger, after the web-view
// app's last version code), signed with the upload key named by PARLEY_KEYSTORE, PARLEY_KEY_ALIAS, PARLEY_KEYSTORE_PASSWORD
// and PARLEY_KEY_PASSWORD. Without it, the side-loaded beta beside it.
val play = project.hasProperty("play")

android {
    namespace = "app.parley.android"
    compileSdk {
        version = release(37) { minorApiLevel = 1 }
    }

    defaultConfig {
        // The beta sits beside the Play Store app (app.parley.messenger), not over it; the Play build is that app.
        applicationId = if (play) "app.parley.messenger" else "app.parley.messenger.beta"
        minSdk = 26
        targetSdk = 37
        versionCode = if (play) project.property("playVersionCode").toString().toInt() else 59
        versionName = if (play) (project.findProperty("playVersionName") ?: "2.0.0").toString() else "0.31.0"
        resValue("string", "app_name", if (play) "Parley" else "Parley Native")
        ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a") }
        buildConfigField("String", "SERVER", "\"" + (project.findProperty("parleyServer") ?: "https://parleymessenger.com") + "\"")
    }

    signingConfigs {
        if (play) create("upload") {
            storeFile = file(System.getenv("PARLEY_KEYSTORE") ?: error("PARLEY_KEYSTORE is not set"))
            storePassword = System.getenv("PARLEY_KEYSTORE_PASSWORD")
            keyAlias = System.getenv("PARLEY_KEY_ALIAS") ?: "parley-upload"
            keyPassword = System.getenv("PARLEY_KEY_PASSWORD")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            // Signed with the debug key for side-loading; the Play build with the upload key.
            signingConfig = signingConfigs.getByName(if (play) "upload" else "debug")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    buildFeatures {
        compose = true
        buildConfig = true
        resValues = true
    }
    testOptions {
        unitTests.isIncludeAndroidResources = true
        unitTests.all { t ->
            // Screen tests run the real engine (the host build of native/core) against a local Parley server.
            t.systemProperty("jna.library.path", rootProject.file("../core/target/debug").absolutePath)
            t.systemProperty("parley.server", (project.findProperty("testServer") ?: "http://localhost:3100").toString())
            t.systemProperty("parley.shots", rootProject.file("../shots").absolutePath)
            t.systemProperty("robolectric.pixelCopyRenderMode", "hardware")
            t.systemProperty("roborazzi.test.record", "true")
            project.findProperty("profileLooks")?.let { t.systemProperty("parley.profileLooks", "1") }
            // -PaiLib=<dir with a host build of libparley_ai.so> -PaiModel=<gguf>: AiHostTest runs the engine through its JNI calls.
            project.findProperty("aiLib")?.let { t.systemProperty("java.library.path", it.toString()) }
            project.findProperty("aiModel")?.let { t.systemProperty("parley.ai.model", it.toString()) }
            project.findProperty("aiRepack")?.let { t.systemProperty("parley.ai.repack", it.toString()) }
            project.findProperty("aiTemp")?.let { t.systemProperty("parley.ai.temp", it.toString()) }
            t.maxHeapSize = "2g"
            // -Pjfr=<file>: a flight recording of the test run, for finding what a screen spends its time on.
            project.findProperty("jfr")?.let { t.jvmArgs("-XX:StartFlightRecording=filename=$it,settings=" + (project.findProperty("jfc") ?: "profile")) }
        }
    }
    packaging {
        jniLibs { useLegacyPackaging = false }
    }
    // The website's own words (public/i18n, written from lib/i18n by scripts/i18n-json.mjs), so every label reads exactly as
    // it does there, in every language the website has.
    sourceSets["main"].assets.srcDir(file("build/generated/words"))
}

// public/i18n/<lang>.<hash>.json → assets/i18n/<lang>.json
val copyWords by tasks.registering(Copy::class) {
    from(rootProject.file("../../public/i18n")) { include("*.json") }
    into(layout.buildDirectory.dir("generated/words/i18n"))
    rename { name -> name.substringBefore('.') + ".json" }
}
tasks.named("preBuild") { dependsOn(copyWords) }

composeCompiler {
    stabilityConfigurationFiles.add(project.layout.projectDirectory.file("stability.conf"))
}

dependencies {
    val bom = platform("androidx.compose:compose-bom:2026.12.00")
    implementation(bom)
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.animation:animation")
    implementation("androidx.compose.material3:material3")
    // Liquid glass: what is behind a floating key or bar, softened and bent at its rim (Apache 2.0).
    implementation("io.github.kyant0:backdrop:2.0.1")
    implementation("androidx.compose.ui:ui-tooling-preview")
    debugImplementation("androidx.compose.ui:ui-tooling")
    implementation("androidx.activity:activity-compose:1.13.0")
    implementation("androidx.core:core-ktx:1.19.1")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.11.1")
    implementation("androidx.lifecycle:lifecycle-process:2.11.1")
    implementation("androidx.profileinstaller:profileinstaller:1.4.1")
    implementation("androidx.core:core-splashscreen:1.2.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.11.0")
    implementation("net.java.dev.jna:jna:5.19.1@aar")
    implementation("com.google.firebase:firebase-messaging:26.0.3")
    // Proving the number at sign-up by text message (lib/server/phone-proof.ts), as the website does.
    implementation("com.google.firebase:firebase-auth:24.0.1")
    // Sign in with Google: Android's own account chooser (Credential Manager), handing Google's token to Firebase.
    implementation("androidx.credentials:credentials:1.5.0")
    implementation("androidx.credentials:credentials-play-services-auth:1.5.0")
    implementation("com.google.android.libraries.identity.googleid:googleid:1.1.1")
    // Scan in the + menu: Google's document scanner (Play services), which hands back the pages as one PDF.
    implementation("com.google.android.gms:play-services-mlkit-document-scanner:16.0.0")
    // A new version taken from Google Play without leaving the app (ui/AppUpdate.kt).
    implementation("com.google.android.play:app-update:2.1.0")
    // The phone's own photo picker drawn inside the dock (Android 14 and later with its update); no permission to read photos.
    implementation("androidx.photopicker:photopicker-compose:1.0.0-alpha02")
    implementation("androidx.media3:media3-exoplayer:1.11.1")
    implementation("androidx.media3:media3-ui-compose:1.11.1")
    implementation("androidx.media3:media3-transformer:1.11.1")
    implementation("io.getstream:stream-webrtc-android:1.3.10")
    // Round video messages (ui/thread/NoteCamera.kt): one recording through a turn of the camera, or both cameras in one picture.
    implementation("androidx.camera:camera-camera2:1.7.0")
    implementation("androidx.camera:camera-lifecycle:1.7.0")
    implementation("androidx.camera:camera-video:1.7.0")
    implementation("androidx.camera:camera-view:1.7.0")
    implementation("androidx.media3:media3-effect:1.11.1")
    // QR codes drawn here (Share contact, an invite link), as the website draws them with qrcode at level Q.
    implementation("com.google.zxing:core:3.5.3")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.18.1")
    testImplementation("io.github.takahirom.roborazzi:roborazzi:1.82.0")
    testImplementation("io.github.takahirom.roborazzi:roborazzi-compose:1.82.0")
    testImplementation("io.github.takahirom.roborazzi:roborazzi-junit-rule:1.82.0")
    testImplementation("androidx.compose.ui:ui-test-junit4")
    testImplementation("androidx.test.ext:junit:1.3.0")
    testImplementation("net.java.dev.jna:jna:5.19.1")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
