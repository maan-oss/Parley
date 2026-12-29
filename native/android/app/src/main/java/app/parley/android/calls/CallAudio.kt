package app.parley.android.calls

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioDeviceCallback
import android.media.AudioDeviceInfo
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import app.parley.android.ParleyApp
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

/**
 * Where a call's sound goes, as WhatsApp does it:
 * - A voice call is heard at the ear, through the earpiece, and the screen goes dark while the phone is held there, so a
 *   cheek can't press Mute or End.
 * - Speaker (or a video call) puts it on the loudspeaker, to be heard from across the room.
 * - A Bluetooth or wired headset takes the call whenever one is connected, and the call follows it in and out.
 *
 * Android 12 and later choose the device itself (setCommunicationDevice); the speakerphone switch before it is ignored by
 * many phones mid-call. Android 8 to 11 use the switch and Bluetooth's own call channel (SCO).
 */
object CallAudio {
    enum class Out { Earpiece, Speaker, Headset, Bluetooth }

    private val _out = MutableStateFlow(Out.Earpiece)
    val out: StateFlow<Out> = _out

    private val context: Context get() = ParleyApp.instance
    private val am: AudioManager get() = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    private val main = Handler(Looper.getMainLooper())
    private var active = false
    private var wantSpeaker = false
    private var focus: AudioFocusRequest? = null
    private var ear: PowerManager.WakeLock? = null
    private var sco = false

    private val devices = object : AudioDeviceCallback() {
        override fun onAudioDevicesAdded(added: Array<out AudioDeviceInfo>) = route()
        override fun onAudioDevicesRemoved(removed: Array<out AudioDeviceInfo>) = route()
    }

    /** The call's sound starts: on the loudspeaker when [speaker], else at the ear (or a headset). */
    fun start(speaker: Boolean) = main.post {
        wantSpeaker = speaker
        if (!active) {
            active = true
            runCatching {
                val attrs = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()
                // Music or a video playing elsewhere pauses for the call, as for a phone call.
                focus = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(attrs).build().also { am.requestAudioFocus(it) }
            }
            runCatching { am.mode = AudioManager.MODE_IN_COMMUNICATION }
            runCatching { am.registerAudioDeviceCallback(devices, main) }
        }
        route()
    }

    /** Speaker on or off. Off goes back to the ear, or to the headset if one is connected. */
    fun speaker(on: Boolean) = main.post {
        wantSpeaker = on
        route()
    }

    /** The call is over: the phone's sound goes back to how it was. */
    fun stop() = main.post {
        if (!active) return@post
        active = false
        wantSpeaker = false
        runCatching { am.unregisterAudioDeviceCallback(devices) }
        if (Build.VERSION.SDK_INT >= 31) runCatching { am.clearCommunicationDevice() }
        stopSco()
        @Suppress("DEPRECATION")
        runCatching { am.isSpeakerphoneOn = false }
        runCatching { am.mode = AudioManager.MODE_NORMAL }
        focus?.let { f -> runCatching { am.abandonAudioFocusRequest(f) } }
        focus = null
        _out.value = Out.Earpiece
        screenAtEar(false)
    }

    private fun route() {
        if (!active) return
        val out = if (Build.VERSION.SDK_INT >= 31) routeByDevice() else routeBySwitch()
        _out.value = out
        // The ear sensor only matters when the sound is at the ear.
        screenAtEar(out == Out.Earpiece)
    }

    private fun routeByDevice(): Out {
        if (Build.VERSION.SDK_INT < 31) return Out.Earpiece
        val list = runCatching { am.availableCommunicationDevices }.getOrDefault(emptyList())
        fun find(vararg types: Int) = list.firstOrNull { it.type in types }
        val bluetooth = find(AudioDeviceInfo.TYPE_BLUETOOTH_SCO, AudioDeviceInfo.TYPE_BLE_HEADSET)
        val wired = find(AudioDeviceInfo.TYPE_WIRED_HEADSET, AudioDeviceInfo.TYPE_WIRED_HEADPHONES, AudioDeviceInfo.TYPE_USB_HEADSET)
        val (device, out) = when {
            wantSpeaker -> find(AudioDeviceInfo.TYPE_BUILTIN_SPEAKER) to Out.Speaker
            bluetooth != null -> bluetooth to Out.Bluetooth
            wired != null -> wired to Out.Headset
            else -> find(AudioDeviceInfo.TYPE_BUILTIN_EARPIECE) to Out.Earpiece
        }
        if (device == null || runCatching { am.setCommunicationDevice(device) }.getOrDefault(false) != true) {
            // A phone without that device (a tablet has no earpiece): the speaker, which every one has.
            val loud = find(AudioDeviceInfo.TYPE_BUILTIN_SPEAKER)?.let { runCatching { am.setCommunicationDevice(it) }.getOrDefault(false) } == true
            return if (device == null || loud) Out.Speaker else out
        }
        return out
    }

    @Suppress("DEPRECATION")
    private fun routeBySwitch(): Out {
        val outputs = runCatching { am.getDevices(AudioManager.GET_DEVICES_OUTPUTS).toList() }.getOrDefault(emptyList())
        val bluetooth = outputs.any { it.type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO }
        val wired = outputs.any { it.type == AudioDeviceInfo.TYPE_WIRED_HEADSET || it.type == AudioDeviceInfo.TYPE_WIRED_HEADPHONES || it.type == AudioDeviceInfo.TYPE_USB_HEADSET }
        val earpiece = outputs.any { it.type == AudioDeviceInfo.TYPE_BUILTIN_EARPIECE }
        return when {
            wantSpeaker || (!bluetooth && !wired && !earpiece) -> {
                stopSco()
                runCatching { am.isSpeakerphoneOn = true }
                Out.Speaker
            }
            bluetooth -> {
                runCatching { am.isSpeakerphoneOn = false }
                if (!sco) runCatching {
                    am.startBluetoothSco()
                    am.isBluetoothScoOn = true
                    sco = true
                }
                Out.Bluetooth
            }
            else -> {
                stopSco()
                runCatching { am.isSpeakerphoneOn = false }
                if (wired) Out.Headset else Out.Earpiece
            }
        }
    }

    @Suppress("DEPRECATION")
    private fun stopSco() {
        if (!sco) return
        sco = false
        runCatching {
            am.isBluetoothScoOn = false
            am.stopBluetoothSco()
        }
    }

    /** The screen goes dark while something (an ear, a cheek) is close to the top of the phone, and back on when it moves away. */
    private fun screenAtEar(on: Boolean) {
        if (on) {
            if (ear?.isHeld == true) return
            val pm = context.getSystemService(Context.POWER_SERVICE) as PowerManager
            if (!pm.isWakeLockLevelSupported(PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK)) return
            ear = runCatching { pm.newWakeLock(PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK, "parley:call-ear").also { it.setReferenceCounted(false); it.acquire(4 * 60 * 60 * 1000L) } }.getOrNull()
        } else {
            // Released once nothing is close, so the screen doesn't flash on against a cheek.
            ear?.let { w -> runCatching { if (w.isHeld) w.release(PowerManager.RELEASE_FLAG_WAIT_FOR_NO_PROXIMITY) } }
            ear = null
        }
    }
}
