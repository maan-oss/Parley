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

android {
    namespace = "app.parley.android"
    compileSdk {
        version = release(37) { minorApiLevel = 1 }
    }

    defaultConfig {
        // Beside the Play Store app (app.parley.messenger), not over it.
        applicationId = "app.parley.messenger.beta"
        minSdk = 26
        targetSdk = 37
        versionCode = 10
        versionName = "0.10.0"
        ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a") }
        buildConfigField("String", "SERVER", "\"" + (project.findProperty("parleyServer") ?: "https://parleymessenger.com") + "\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            // Signed with the debug key for side-loading; Play builds get the upload key.
            signingConfig = signingConfigs.getByName("debug")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    buildFeatures {
        compose = true
        buildConfig = true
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
            t.maxHeapSize = "2g"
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
    implementation("androidx.media3:media3-exoplayer:1.11.1")
    implementation("androidx.media3:media3-ui-compose:1.11.1")
    implementation("androidx.media3:media3-transformer:1.11.1")
    implementation("io.getstream:stream-webrtc-android:1.3.10")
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
