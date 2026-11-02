package app.parley.messenger;

import android.content.Context;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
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
// While the call is in the phone's call system (ParleyTelecom), the route is Telecom's: the speaker key asks Telecom, and
// when Telecom moves the sound itself (a Bluetooth headset connecting, a car taking the call) the "route" event tells the
// web app, so its speaker key follows, and the screen against the ear follows too. Everything runs on the main thread,
// where Telecom's callbacks come.
@CapacitorPlugin(name = "ParleyAudio")
public class ParleyAudioPlugin extends Plugin {
    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    // The plugin of the web view that is loaded now, for the "route" event.
    private static ParleyAudioPlugin active;
    // The route a call asked for last (setRoute), until reset: a phone call on the mobile network takes the sound over, and
    // the call's service (ParleyCallService) puts it back with restoreRoute once that call is over.
    private static boolean routed;
    private static boolean lastSpeaker;
    private PowerManager.WakeLock proximity;
    // A voice call, whose screen goes dark at the ear; the route last told to the web app (1 speaker, 2 headset, 0 the
    // earpiece); and whether this plugin chose the sound's device itself (before Telecom had the call).
    private boolean ear;
    private int toldRoute = -1;
    private boolean ownDevice;

    @Override
    public void load() {
        active = this;
    }

    @PluginMethod
    public void setRoute(PluginCall call) {
        boolean speaker = Boolean.TRUE.equals(call.getBoolean("speaker", false));
        boolean atEar = Boolean.TRUE.equals(call.getBoolean("proximity", false));
        MAIN.post(() -> {
            ear = atEar;
            lastSpeaker = speaker;
            routed = true;
            boolean headset;
            if (ParleyTelecom.route(speaker)) {
                headset = !speaker && ParleyTelecom.onHeadset();
                toldRoute = speaker ? 1 : headset ? 2 : 0;
            } else {
                AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
                if (audio == null) {
                    call.reject("No audio service");
                    return;
                }
                audio.setMode(AudioManager.MODE_IN_COMMUNICATION);
                headset = route(audio, speaker);
                ownDevice = true;
            }
            holdProximity(ear && !speaker && !headset);
            JSObject result = new JSObject();
            result.put("speaker", speaker);
            result.put("headset", headset);
            call.resolve(result);
        });
    }

    // Telecom moved the call's sound (ParleyTelecom.routed): the web app's speaker key follows, and the screen goes dark at
    // the ear only while the sound is on the earpiece. Said once per change.
    static void systemRoute(boolean speaker, boolean headset) {
        lastSpeaker = speaker;
        ParleyAudioPlugin plugin = active;
        if (plugin == null) return;
        plugin.holdProximity(plugin.ear && !speaker && !headset);
        int now = speaker ? 1 : headset ? 2 : 0;
        if (now == plugin.toldRoute) return;
        plugin.toldRoute = now;
        JSObject data = new JSObject();
        data.put("speaker", speaker);
        data.put("headset", headset);
        plugin.notifyListeners("route", data);
    }

    // The call has gone into Telecom (ParleyTelecom), which routes it from now on: a device this plugin chose before is let
    // go, so it doesn't stand against Telecom's.
    static void toTelecom() {
        ParleyAudioPlugin plugin = active;
        if (plugin == null || !plugin.ownDevice) return;
        plugin.ownDevice = false;
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return;
        AudioManager audio = (AudioManager) plugin.getContext().getSystemService(Context.AUDIO_SERVICE);
        if (audio != null) audio.clearCommunicationDevice();
    }

    // Puts the call's sound back where setRoute last sent it: the phone app leaves the audio mode at normal after a phone
    // call on Android 11 and earlier, and may have taken the communication device on any version. A call in Telecom is
    // asked of Telecom instead.
    static void restoreRoute(Context context) {
        if (!routed) return;
        if (ParleyTelecom.route(lastSpeaker)) return;
        AudioManager audio = (AudioManager) context.getApplicationContext().getSystemService(Context.AUDIO_SERVICE);
        if (audio == null) return;
        audio.setMode(AudioManager.MODE_IN_COMMUNICATION);
        route(audio, lastSpeaker);
    }

    // Every call ends here, in Telecom or not: what this plugin asked of the phone is given back (Telecom gives back its own).
    @PluginMethod
    public void reset(PluginCall call) {
        MAIN.post(() -> {
            routed = false;
            ear = false;
            toldRoute = -1;
            ownDevice = false;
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
        });
    }

    @Override
    protected void handleOnDestroy() {
        if (active == this) active = null;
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
