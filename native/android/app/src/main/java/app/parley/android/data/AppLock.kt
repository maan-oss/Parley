package app.parley.android.data

import android.app.Activity
import android.app.KeyguardManager
import android.content.Context
import android.hardware.biometrics.BiometricManager
import android.hardware.biometrics.BiometricPrompt
import android.os.Build
import android.os.CancellationSignal
import android.os.SystemClock
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/**
 * App lock (WhatsApp's fingerprint lock): with it on, Parley asks for the phone's fingerprint, face or screen lock when it opens
 * and when it comes back after being away for longer than the chosen time. It is this phone's setting, kept on this phone;
 * nothing of it goes to the server. Calls still ring and can be answered while it is locked.
 */
object AppLock {
    /** Right away, a minute away, five minutes away (app-lock.tsx LOCK_AFTER). */
    val AFTER = listOf(0L, 60_000L, 300_000L)

    fun label(ms: Long): String = when (ms) { 0L -> t("settings.appLock.now"); 60_000L -> t("settings.appLock.oneMinute"); else -> t("settings.appLock.fiveMinutes") }

    var enabled by mutableStateOf(false)
        private set
    var after by mutableStateOf(60_000L)
        private set
    /** Whether the app is covered now, waiting for the person to unlock it. */
    var locked by mutableStateOf(false)
        private set

    private var awaySince = 0L
    private var asking = false

    private fun prefs(context: Context) = context.getSharedPreferences("app-lock", Context.MODE_PRIVATE)

    private var loaded = false

    /** Read once at start: with the lock on, the app opens locked. */
    fun load(context: Context) {
        if (loaded) return
        loaded = true
        val p = prefs(context)
        enabled = p.getBoolean("enabled", false)
        after = p.getLong("after", 60_000L)
        if (enabled) locked = true
    }

    /** Whether this phone has a fingerprint, face or screen lock that can be asked for. */
    fun possible(context: Context): Boolean = context.getSystemService(KeyguardManager::class.java)?.isDeviceSecure == true

    fun set(context: Context, on: Boolean, afterMs: Long = after) {
        enabled = on
        after = afterMs
        prefs(context).edit().putBoolean("enabled", on).putLong("after", afterMs).apply()
        if (!on) locked = false
    }

    /** The app went to the background. */
    fun away() {
        // The phone's own screen lock asked for here is another screen over Parley; that isn't going away.
        if (asking) return
        awaySince = SystemClock.elapsedRealtime()
    }

    /** The app came back: locked if it was away long enough. */
    fun back() {
        if (!enabled || awaySince == 0L) return
        if (SystemClock.elapsedRealtime() - awaySince >= after) locked = true
        awaySince = 0L
    }

    /** Asks the phone for the person's fingerprint, face or screen lock; unlocks when they pass. */
    fun ask(activity: Activity) {
        if (!locked || asking) return
        asking = true
        val done = { ok: Boolean ->
            asking = false
            if (ok) locked = false
        }
        if (Build.VERSION.SDK_INT >= 28) {
            val b = BiometricPrompt.Builder(activity).setTitle("Unlock Parley")
            if (Build.VERSION.SDK_INT >= 30) b.setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK or BiometricManager.Authenticators.DEVICE_CREDENTIAL)
            else @Suppress("DEPRECATION") b.setDeviceCredentialAllowed(true)
            try {
                b.build().authenticate(CancellationSignal(), activity.mainExecutor, object : BiometricPrompt.AuthenticationCallback() {
                    override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult?) = done(true)
                    override fun onAuthenticationError(errorCode: Int, errString: CharSequence?) = done(false)
                })
            } catch (e: Exception) {
                done(false)
            }
        } else {
            val km = activity.getSystemService(KeyguardManager::class.java)
            @Suppress("DEPRECATION") val intent = km?.createConfirmDeviceCredentialIntent("Unlock Parley", null)
            if (intent == null) { done(true); return }
            pendingOld = done
            @Suppress("DEPRECATION") activity.startActivityForResult(intent, OLD_REQUEST)
        }
    }

    const val OLD_REQUEST = 4417
    private var pendingOld: ((Boolean) -> Unit)? = null

    /** The answer from the screen lock asked for on Android 8 and 8.1. */
    fun onOldResult(ok: Boolean) {
        pendingOld?.invoke(ok)
        pendingOld = null
    }
}
