package app.parley.android.calls

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.NotificationManagerCompat
import app.parley.android.ParleyApp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * A call's ring, from one place at a time. With Parley on screen the app rings; out of sight it is the phone's own call alert
 * (push/Alerts.kt Ring) that does, though the app hears of the call too: both at once were two copies of the ringtone, out of step.
 */
object Ringer {
    private class Call(val tag: String, val userId: String?)

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default + app.parley.android.data.steady)
    private var call: Call? = null
    private var waiting: Job? = null
    private var focus: AudioFocusRequest? = null
    private val context: Context get() = ParleyApp.instance

    /** Whether the app itself is making the sound right now. */
    @Volatile var sounding = false
        private set
    /** How long the alert has to come when Parley is out of sight, before the app rings after all. */
    private const val ALERT_MS = 3_000L

    /** A call rings: `tag` is its alert's, `userId` who calls (their own ringtone, if their list has one). */
    @Synchronized fun start(tag: String, userId: String? = null) {
        stop(except = tag)
        call = Call(tag, userId)
        if (ParleyApp.instance.foreground) return sound()
        if (alertUp(tag)) return
        waiting = scope.launch { delay(ALERT_MS); late(tag) }
    }

    @Synchronized private fun late(tag: String) { if (call?.tag == tag && !alertUp(tag)) sound() }

    private fun alertUp(tag: String) = runCatching { context.getSystemService(android.app.NotificationManager::class.java).activeNotifications.any { it.tag == tag } }.getOrDefault(false)

    /** Android's alert for a call is up, and rings for it. */
    @Synchronized fun alerted(tag: String) {
        if (call?.tag == tag) { waiting?.cancel(); quiet() }
    }

    /** Parley came on screen: a call still ringing rings from here now, and its alert goes. */
    @Synchronized fun shown() { if (call != null && !sounding) sound() }

    /** A volume key while it rings: silent, and the call still there to answer. False when nothing was sounding. */
    @Synchronized fun hush(): Boolean {
        if (!sounding) return false
        quiet()
        call = null
        return true
    }

    @Synchronized fun stop() = stop(except = null)

    private fun stop(except: String?) {
        waiting?.cancel()
        quiet()
        call?.tag?.takeIf { it != except }?.let(::clear)
        call = null
    }

    private fun clear(tag: String) { runCatching { NotificationManagerCompat.from(context).cancel(tag, 1) } }

    private fun sound() {
        val c = call ?: return
        waiting?.cancel()
        clear(c.tag)
        sounding = true
        val am = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val attrs = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()
        // Music stops for it, and goes on after.
        if (Build.VERSION.SDK_INT >= 26 && am.ringerMode == AudioManager.RINGER_MODE_NORMAL) {
            focus = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(attrs).build().also { runCatching { am.requestAudioFocus(it) } }
        }
        runCatching { Rings.startRing(Rings.chosen(c.userId)) }
        // On silent it doesn't buzz either.
        @Suppress("DEPRECATION")
        if (am.ringerMode != AudioManager.RINGER_MODE_SILENT) runCatching { vibrator()?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 700, 900), 0), attrs) }
    }

    private fun quiet() {
        if (!sounding) return
        sounding = false
        Rings.stopRing()
        runCatching { vibrator()?.cancel() }
        if (Build.VERSION.SDK_INT >= 26) focus?.let { runCatching { (context.getSystemService(Context.AUDIO_SERVICE) as AudioManager).abandonAudioFocusRequest(it) } }
        focus = null
    }

    private fun vibrator(): Vibrator? = if (Build.VERSION.SDK_INT >= 31) context.getSystemService(VibratorManager::class.java)?.defaultVibrator else @Suppress("DEPRECATION") (context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator)
}
