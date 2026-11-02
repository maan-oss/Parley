package app.parley.messenger;

import android.content.Context;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.telecom.CallAudioState;
import android.telecom.Connection;
import android.telecom.ConnectionRequest;
import android.telecom.ConnectionService;
import android.telecom.DisconnectCause;
import android.telecom.PhoneAccountHandle;
import android.telecom.TelecomManager;
import android.telecom.VideoProfile;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresApi;
import java.util.HashMap;
import java.util.Map;

// The phone's call system (Telecom) binds to this service when it adds one of Parley's calls: for a ring push
// (ParleyTelecom.ring) and for a call the web app placed or answered (ParleyTelecom.follow). It only makes the Call
// objects; ParleyTelecom knows which call is which and what to do with Telecom's requests. Self-managed: Parley draws its
// own ring and call screen, and the call never shows in the phone app. Telecom runs all of this on the main thread.
// Telecom only binds to it on Android 8 and later, where Parley registers its account (ParleyTelecom.usable).
public class ParleyConnectionService extends ConnectionService {

    @RequiresApi(Build.VERSION_CODES.O)
    @Override
    public Connection onCreateIncomingConnection(PhoneAccountHandle account, ConnectionRequest request) {
        return ParleyTelecom.incoming(this, request.getExtras());
    }

    // Telecom wouldn't take the call (too many calls at once, say): the ring shows as it did before Telecom.
    @Override
    public void onCreateIncomingConnectionFailed(PhoneAccountHandle account, ConnectionRequest request) {
        ParleyTelecom.incomingFailed(this, request.getExtras());
    }

    @RequiresApi(Build.VERSION_CODES.O)
    @Override
    public Connection onCreateOutgoingConnection(PhoneAccountHandle account, ConnectionRequest request) {
        return ParleyTelecom.outgoing(this, request.getExtras());
    }

    // A call in another app that can't be held, say: the Parley call goes on without Telecom, as before.
    @Override
    public void onCreateOutgoingConnectionFailed(PhoneAccountHandle account, ConnectionRequest request) {
        ParleyTelecom.outgoingFailed();
    }

    // One of Parley's calls as Telecom sees it. What Telecom asks of it (answer, end, hold, a new audio route) goes to
    // ParleyTelecom; what the web app says of the call comes back through follow().
    static final class Call extends Connection {
        // The ring push's tag ("call-<id>", "group-call-<chat>"), so the web app's call and the ring are matched; "" for a
        // call link's call, or a call placed before the server gave it an id.
        final String tag;
        // The ring push's data, for an incoming call: what the full-screen ring shows.
        @Nullable final Map<String, String> ring;
        final Context context;
        String name = "";
        // Answered (on the ring, in the web app or from a headset), so Telecom's late ask for the ring shows nothing.
        boolean answered;
        // Where Telecom has the sound now (a CallAudioState route) and which routes there are; Telecom's mute.
        int route;
        int routes;
        boolean muted;
        // The web app's speaker choice was applied once Telecom first said where the sound is; and the route last asked
        // for, and when, so ParleyTelecom doesn't undo or report back a change Telecom hasn't confirmed yet.
        boolean routeApplied;
        int asked;
        long routeAskedAt;

        @RequiresApi(Build.VERSION_CODES.O)
        Call(Context context, String tag, @Nullable Map<String, String> ring) {
            this.context = context;
            this.tag = tag;
            this.ring = ring;
            setConnectionProperties(PROPERTY_SELF_MANAGED);
            // Hold, so a phone call on the mobile network holds this one rather than ending it.
            setConnectionCapabilities(CAPABILITY_HOLD | CAPABILITY_SUPPORT_HOLD | CAPABILITY_MUTE);
            setAudioModeIsVoip(true);
        }

        // The name a car, a watch or a Bluetooth headset shows, and whether it's a video call (Telecom puts a video call
        // on the loudspeaker, as the web app does).
        void describe(String newName, boolean video) {
            name = newName;
            setAddress(ParleyTelecom.address(newName), TelecomManager.PRESENTATION_ALLOWED);
            setCallerDisplayName(newName, TelecomManager.PRESENTATION_ALLOWED);
            setVideoState(video ? VideoProfile.STATE_BIDIRECTIONAL : VideoProfile.STATE_AUDIO_ONLY);
        }

        // The web app's call as it is now: dialing until the other side answers, active once it has.
        void follow(ParleyCallService.Info info) {
            boolean video = getVideoState() != VideoProfile.STATE_AUDIO_ONLY;
            if (!name.equals(info.name) || video != info.video) describe(info.name, info.video);
            int state = getState();
            boolean early = state == STATE_INITIALIZING || state == STATE_NEW;
            if (info.active && (early || state == STATE_DIALING || state == STATE_RINGING)) setActive();
            else if (!info.active && early) setDialing();
            if (!info.muted && muted) {
                // Muted from a car or a headset, then unmuted on Parley's screen: Telecom muted the phone's microphone
                // itself and can't be told otherwise, so it is turned back on here.
                muted = false;
                ParleyTelecom.microphoneOn(context);
            }
        }

        // Ends the call in Telecom (a car's screen and a watch let go of it).
        void end(int cause) {
            if (getState() == STATE_DISCONNECTED) return;
            setDisconnected(new DisconnectCause(cause));
            destroy();
        }

        boolean onSpeaker() {
            return route == CallAudioState.ROUTE_SPEAKER;
        }

        boolean onHeadset() {
            return route == CallAudioState.ROUTE_BLUETOOTH || route == CallAudioState.ROUTE_WIRED_HEADSET;
        }

        // The speaker key: the loudspeaker, or else Bluetooth when it's there, and a wired headset or the earpiece
        // otherwise (Telecom picks between those two). setAudioRoute is deprecated from Android 14 in favour of call
        // endpoints, but still works there, and one way for every version keeps this small.
        @SuppressWarnings("deprecation")
        void route(boolean speaker) {
            int want = speaker ? CallAudioState.ROUTE_SPEAKER
                    : (routes & CallAudioState.ROUTE_BLUETOOTH) != 0 ? CallAudioState.ROUTE_BLUETOOTH
                    : CallAudioState.ROUTE_WIRED_OR_EARPIECE;
            asked = want;
            routeAskedAt = SystemClock.uptimeMillis();
            setAudioRoute(want);
        }

        // Telecom has the sound where it was last asked (nothing asked counts as reached).
        boolean reached() {
            return asked == 0 || (asked & route) != 0;
        }

        @Override
        public void onShowIncomingCallUi() {
            if (ring != null && !answered) CallRing.show(context, ring);
        }

        // From a Bluetooth headset, a car or a watch (onAnswer() comes here too).
        @Override
        public void onAnswer(int videoState) {
            ParleyTelecom.answerFromSystem(this);
        }

        @Override
        public void onReject() {
            ParleyTelecom.hangUpFromSystem(this);
        }

        @Override
        public void onReject(int rejectReason) {
            ParleyTelecom.hangUpFromSystem(this);
        }

        @Override
        public void onReject(String replyMessage) {
            ParleyTelecom.hangUpFromSystem(this);
        }

        @Override
        public void onDisconnect() {
            ParleyTelecom.hangUpFromSystem(this);
        }

        @Override
        public void onAbort() {
            ParleyTelecom.hangUpFromSystem(this);
        }

        // A phone call on the mobile network was answered: this call waits, and comes back when Telecom says.
        @Override
        public void onHold() {
            setOnHold();
            ParleyTelecom.heldBySystem(this, true);
        }

        @Override
        public void onUnhold() {
            setActive();
            ParleyTelecom.heldBySystem(this, false);
        }

        // A volume key pressed while it rings: the ringtone stops, the ring stays (Android 10 and later).
        @Override
        public void onSilence() {
            CallRing.silence();
        }

        // Where the sound is, and Telecom's mute (a car's or a headset's mute key). Deprecated from Android 14 in favour
        // of onCallEndpointChanged and onMuteStateChanged, but Telecom still sends it on every version.
        @SuppressWarnings("deprecation")
        @Override
        public void onCallAudioStateChanged(CallAudioState state) {
            if (state == null) return;
            boolean wasMuted = muted;
            route = state.getRoute();
            routes = state.getSupportedRouteMask();
            muted = state.isMuted();
            ParleyTelecom.routed(this);
            if (muted != wasMuted) ParleyTelecom.mutedBySystem(this, muted);
        }
    }

    // The ring push's data back out of the Bundle Telecom carried it in.
    static Map<String, String> map(@Nullable Bundle bundle) {
        Map<String, String> data = new HashMap<>();
        if (bundle == null) return data;
        for (String key : bundle.keySet()) {
            String value = bundle.getString(key);
            if (value != null) data.put(key, value);
        }
        return data;
    }
}
