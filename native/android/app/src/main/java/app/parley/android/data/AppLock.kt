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
    /** What opens it (lib/app-lock.ts): "face", the phone's own fingerprint, face or screen lock; or "pin", a PIN of its own. */
    var method by mutableStateOf("face")
        private set
    /** With a PIN, the phone's fingerprint or face may open it too. The PIN always works. */
    var biometric by mutableStateOf(false)
        private set
    val hasPin: Boolean get() = pinHash.isNotEmpty()
    /** How many digits the PIN has, once known: set with it, or learnt the first time an older one opens the lock. 0 is not known. */
    var digits by mutableStateOf(0)
        private set
    private var pinSalt = ""
    private var pinHash = ""
    private var fails = 0
    private var retryAt = 0L
    /** The same wait on the clock that only runs forward: turning the phone's time on doesn't end it. */
    private var retryUp = 0L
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
        method = p.getString("method", "face") ?: "face"
        biometric = p.getBoolean("biometric", false)
        pinSalt = p.getString("salt", "") ?: ""
        pinHash = p.getString("hash", "") ?: ""
        digits = p.getInt("digits", 0)
        fails = p.getInt("fails", 0)
        retryAt = p.getLong("retryAt", 0L)
        if (enabled) locked = true
    }

    private fun save(context: Context) {
        prefs(context).edit().putBoolean("enabled", enabled).putLong("after", after).putString("method", method).putBoolean("biometric", biometric)
            .putString("salt", pinSalt).putString("hash", pinHash).putInt("digits", digits).putInt("fails", fails).putLong("retryAt", retryAt).apply()
        // While it is on, recent apps shows no picture of what was open.
        if (Build.VERSION.SDK_INT >= 33) (context as? Activity)?.setRecentsScreenshotEnabled(!enabled)
    }

    // ----- The PIN (lib/app-lock.ts): PBKDF2 over SHA-256, five misses free, then each waits longer -----

    private const val ITERATIONS = 210_000
    private const val FREE_TRIES = 5
    private const val FIRST_WAIT = 30_000L
    private const val LONGEST_WAIT = 5 * 60_000L
    // A new PIN has six digits. One from before that was asked for may have four or five, and goes on opening the lock.
    private val PIN = Regex("^\\d{4,6}$")
    private val NEW_PIN = Regex("^\\d{6}$")

    private fun derive(pin: String, salt: ByteArray): String {
        val spec = javax.crypto.spec.PBEKeySpec(pin.toCharArray(), salt, ITERATIONS, 256)
        val bits = javax.crypto.SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
        return android.util.Base64.encodeToString(bits, android.util.Base64.NO_WRAP)
    }

    /** Turns the lock on with a new PIN, or replaces the PIN. Null when done, else the refusal's words. */
    fun setPin(context: Context, pin: String): String? {
        if (!NEW_PIN.matches(pin)) return t("errors.pin.digitsPin")
        if (PasswordRule.easyPin(pin)) return t("errors.pin.easy")
        val salt = ByteArray(16).also { java.security.SecureRandom().nextBytes(it) }
        pinSalt = android.util.Base64.encodeToString(salt, android.util.Base64.NO_WRAP)
        pinHash = derive(pin, salt)
        digits = pin.length
        method = "pin"; enabled = true; fails = 0; retryAt = 0L
        save(context)
        return null
    }

    /** Checks the PIN, counting misses. Null when it is right, else the refusal's words. */
    fun checkPin(context: Context, pin: String): String? {
        if (pinHash.isEmpty()) return t("errors.pin.wrong", "count" to 0)
        val now = System.currentTimeMillis()
        val left = maxOf(retryAt - now, retryUp - SystemClock.elapsedRealtime()).coerceAtMost(LONGEST_WAIT)
        if (left > 0) return t("errors.pin.wait", "count" to ((left + 999) / 1000).toInt())
        if (!PIN.matches(pin)) return t("errors.pin.digitsPin")
        if (java.security.MessageDigest.isEqual(derive(pin, android.util.Base64.decode(pinSalt, android.util.Base64.NO_WRAP)).toByteArray(), pinHash.toByteArray())) {
            fails = 0; retryAt = 0L; retryUp = 0L; digits = pin.length; save(context)
            return null
        }
        fails += 1
        val wait = if (fails > FREE_TRIES) minOf(LONGEST_WAIT, FIRST_WAIT * (1L shl (fails - FREE_TRIES - 1))) else 0L
        retryAt = if (wait > 0) now + wait else 0L
        retryUp = if (wait > 0) SystemClock.elapsedRealtime() + wait else 0L
        save(context)
        return if (wait > 0) t("errors.pin.wrongWait", "count" to (wait / 1000).toInt()) else t("errors.pin.wrong", "count" to (FREE_TRIES - fails))
    }

    /** The lock's way in is the phone's own lock (Face unlock). Any PIN is let go. */
    fun setFace(context: Context) {
        method = "face"; enabled = true; pinSalt = ""; pinHash = ""; digits = 0; fails = 0; retryAt = 0L
        save(context)
    }

    fun setBiometric(context: Context, on: Boolean) { biometric = on; save(context) }

    fun setAfter(context: Context, ms: Long) { after = ms; save(context) }

    /** Turned off: the PIN goes with it. */
    fun turnOff(context: Context) {
        enabled = false; locked = false; method = "face"; biometric = false; pinSalt = ""; pinHash = ""; digits = 0; fails = 0; retryAt = 0L
        save(context)
    }

    /** Opens the cover (a PIN that passed). */
    fun unlock() { locked = false }

    /** Whether this phone has a fingerprint, face or screen lock that can be asked for. */
    fun possible(context: Context): Boolean = context.getSystemService(KeyguardManager::class.java)?.isDeviceSecure == true

    fun set(context: Context, on: Boolean, afterMs: Long = after) {
        if (!on) return turnOff(context)
        enabled = true
        after = afterMs
        save(context)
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
        confirm(activity) { ok -> if (ok) locked = false }
    }

    /** Asks the phone for its fingerprint, face or screen lock, as a check (turning the lock on or off), and says whether it passed. */
    fun confirm(activity: Activity, then: (Boolean) -> Unit) {
        if (asking) return
        asking = true
        val done = { ok: Boolean ->
            asking = false
            then(ok)
        }
        // BiometricPrompt from Android 10: before it, the prompt can't fall back to the phone's own PIN, so Android 8 and 9
        // ask through the keyguard below.
        if (Build.VERSION.SDK_INT >= 29) {
            val b = BiometricPrompt.Builder(activity).setTitle(t("settings.appLock.biometricReason"))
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
            @Suppress("DEPRECATION") val intent = km?.createConfirmDeviceCredentialIntent(t("settings.appLock.biometricReason"), null)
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
