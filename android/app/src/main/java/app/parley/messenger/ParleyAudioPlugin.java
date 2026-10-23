package app.parley.messenger;

import android.content.Context;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.os.Build;
import android.os.PowerManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.List;

// Where a call's sound comes out, as WhatsApp's speaker key chooses it: the loudspeaker, or the phone's earpiece (a
// headset or Bluetooth earphones instead, while one is connected). While a voice call plays through the earpiece, the
// screen goes dark when the phone is held to the ear, so a cheek doesn't press the keys. The web app sets the route while
// a call is on and resets it once the call is over.
@CapacitorPlugin(name = "ParleyAudio")
public class ParleyAudioPlugin extends Plugin {
    private PowerManager.WakeLock proximity;
    // The route a call asked for last (setRoute), until reset: a phone call on the mobile network takes the sound over, and
    // the call's service (ParleyCallService) puts it back with restoreRoute once that call is over.
    private static volatile boolean routed;
    private static volatile boolean lastSpeaker;

    @PluginMethod
    public void setRoute(PluginCall call) {
        boolean speaker = Boolean.TRUE.equals(call.getBoolean("speaker", false));
        boolean ear = Boolean.TRUE.equals(call.getBoolean("proximity", false));
        AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        if (audio == null) {
            call.reject("No audio service");
            return;
        }
        audio.setMode(AudioManager.MODE_IN_COMMUNICATION);
        boolean headset = route(audio, speaker);
        lastSpeaker = speaker;
        routed = true;
        holdProximity(ear && !speaker && !headset);
        JSObject result = new JSObject();
        result.put("speaker", speaker);
        result.put("headset", headset);
        call.resolve(result);
    }

    // Puts the call's sound back where setRoute last sent it: the phone app leaves the audio mode at normal after a phone
    // call on Android 11 and earlier, and may have taken the communication device on any version.
    static void restoreRoute(Context context) {
        if (!routed) return;
        AudioManager audio = (AudioManager) context.getApplicationContext().getSystemService(Context.AUDIO_SERVICE);
        if (audio == null) return;
        audio.setMode(AudioManager.MODE_IN_COMMUNICATION);
        route(audio, lastSpeaker);
    }

    @PluginMethod
    public void reset(PluginCall call) {
        routed = false;
        AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        if (audio != null) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                audio.clearCommunicationDevice();
            } else {
                setSpeakerphone(audio, false);
            }
            audio.setMode(AudioManager.MODE_NORMAL);
        }
        holdProximity(false);
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        routed = false;
        holdProximity(false);
    }

    // Sends the sound to the loudspeaker, or else to a headset if one is connected and otherwise to the earpiece. Returns
    // whether a headset took it.
    private static boolean route(AudioManager audio, boolean speaker) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            List<AudioDeviceInfo> devices = audio.getAvailableCommunicationDevices();
            AudioDeviceInfo pick = null;
            if (speaker) {
                pick = find(devices, AudioDeviceInfo.TYPE_BUILTIN_SPEAKER);
            } else {
                pick = find(devices, AudioDeviceInfo.TYPE_BLUETOOTH_SCO, AudioDeviceInfo.TYPE_BLE_HEADSET, AudioDeviceInfo.TYPE_WIRED_HEADSET, AudioDeviceInfo.TYPE_WIRED_HEADPHONES, AudioDeviceInfo.TYPE_USB_HEADSET);
                if (pick == null) pick = find(devices, AudioDeviceInfo.TYPE_BUILTIN_EARPIECE);
            }
            if (pick != null) audio.setCommunicationDevice(pick);
            return !speaker && pick != null && pick.getType() != AudioDeviceInfo.TYPE_BUILTIN_EARPIECE;
        }
        setSpeakerphone(audio, speaker);
        return !speaker && headsetConnected(audio);
    }

    private static AudioDeviceInfo find(List<AudioDeviceInfo> devices, int... types) {
        for (int type : types) {
            for (AudioDeviceInfo device : devices) {
                if (device.getType() == type) return device;
            }
        }
        return null;
    }

    @SuppressWarnings("deprecation")
    private static void setSpeakerphone(AudioManager audio, boolean on) {
        audio.setSpeakerphoneOn(on);
    }

    private static boolean headsetConnected(AudioManager audio) {
        for (AudioDeviceInfo device : audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) {
            int type = device.getType();
            if (type == AudioDeviceInfo.TYPE_WIRED_HEADSET || type == AudioDeviceInfo.TYPE_WIRED_HEADPHONES || type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO || type == AudioDeviceInfo.TYPE_USB_HEADSET) return true;
        }
        return false;
    }

    // The proximity lock darkens the screen while something is close to it, and lights it again when it moves away.
    private void holdProximity(boolean on) {
        if (on) {
            if (proximity == null) {
                PowerManager power = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
                if (power == null || !power.isWakeLockLevelSupported(PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK)) return;
                proximity = power.newWakeLock(PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK, "parley:call-ear");
                proximity.setReferenceCounted(false);
            }
            if (!proximity.isHeld()) proximity.acquire(4 * 60 * 60 * 1000L);
        } else if (proximity != null && proximity.isHeld()) {
            proximity.release(PowerManager.RELEASE_FLAG_WAIT_FOR_NO_PROXIMITY);
        }
    }
}
