plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Released only with: node tools/android.mjs (docs/ANDROID.md). It gives the build number and the key, which stays outside this repository.
val keyDir: String? = System.getenv("SUTRAS_KEY_DIR")

android {
    namespace = "app.sutras.shell"
    compileSdk = 36
    defaultConfig {
        applicationId = "app.sutras.shell"
        minSdk = 28
        targetSdk = 35
        versionCode = (System.getenv("SUTRAS_BUILD") ?: "1").toInt()
        versionName = System.getenv("SUTRAS_VERSION") ?: "1.0"
    }
    signingConfigs {
        if (keyDir != null) create("sutras") {
            val pass = File(keyDir, "password.txt").readText().trim()
            storeFile = File(keyDir, "sutras-release.jks")
            storePassword = pass
            keyAlias = "sutras"
            keyPassword = pass
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            signingConfig = signingConfigs.findByName("sutras")
        }
    }
    buildFeatures { buildConfig = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    lint { checkReleaseBuilds = false }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.browser:browser:1.8.0")
    implementation("androidx.work:work-runtime-ktx:2.9.1")
    implementation("androidx.media3:media3-exoplayer:1.5.1")
    implementation("androidx.media3:media3-session:1.5.1")
}
