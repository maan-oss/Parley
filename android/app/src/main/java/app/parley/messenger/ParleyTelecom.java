package app.parley.messenger;

import android.Manifest;
import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.drawable.Icon;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.telecom.CallAudioState;
import android.telecom.Connection;
import android.telecom.DisconnectCause;
import android.telecom.PhoneAccount;
import android.telecom.PhoneAccountHandle;
import android.telecom.TelecomManager;
import android.telecom.VideoProfile;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresApi;
import androidx.core.content.ContextCompat;
import java.util.HashMap;
import java.util.Map;

// Parley's calls in the phone's own call system (android.telecom), as a self-managed ConnectionService. The phone then
// knows a Parley call is going on as it knows a phone call: a Bluetooth headset, a car or a watch can answer, end and mute
// it; the phone routes its sound (earpiece, loudspeaker, Bluetooth) as it routes a phone call's; a phone call on the
// mobile network that is answered holds it, and answering a Parley call during a phone call holds that call instead.
//
// Parley still draws its own screens: the full-screen ring (CallRing, IncomingCallActivity), the call screen in the web
// view, and the ongoing-call notification of the call's foreground service (ParleyCallService), which the microphone and
// camera still need. This class tells Telecom about the call and passes Telecom's requests on:
//  - A ring push adds an incoming call (ring); Telecom asks for the ring (onShowIncomingCallUi) and CallRing shows it as
//    before. Accept on the ring, or a headset's answer key, answers it.
//  - Any other call is added as an outgoing one when the web app starts the call's service (follow): one placed here,
//    or one answered in the web app itself (made active at once).
//  - Without Telecom (Android 7, a phone built without it, the server's switch PARLEY_ANDROID_TELECOM=0, or Telecom
//    refusing the call) everything works as it did before: the ring shows at once and the service runs the call alone.
//
// Telecom binds to ParleyConnectionService while a call is in it, with flags that let Parley start its screen and its
// foreground service from the background, which is what lets a headset's answer key open the call.
// Everything here runs on the main thread, as Telecom's callbacks do.
final class ParleyTelecom {
    static final String EXTRA_RING = "app.parley.messenger.telecom.RING";
    static final String EXTRA_TAG = "app.parley.messenger.telecom.TAG";
    static final String EXTRA_NAME = "app.parley.messenger.telecom.NAME";
    static final String EXTRA_VIDEO = "app.parley.messenger.telecom.VIDEO";
    private static final String ACCOUNT_ID = "parley";
    // After a change, a moment for the web view's own audio code to finish before the route is looked at (check).
    private static final long CHECK_MS = 700;
    // A route asked for that Telecom hasn't confirmed yet is left alone this long.
    private static final long SETTLE_MS = 1500;
    // Telecom makes a placed call within moments; past this, the call goes on without it (outgoingFailed).
    private static final long PLACE_MS = 5000;
    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    private static final Runnable CHECK = ParleyTelecom::check;
    private static final Runnable PLACE_TIMEOUT = ParleyTelecom::outgoingFailed;

    @Nullable private static PhoneAccountHandle account;
    @Nullable private static Context app;
    // The call ringing from a push, not answered yet; the call going on; a call asked of Telecom and not made yet.
    @Nullable private static ParleyConnectionService.Call ringing;
    @Nullable private static ParleyConnectionService.Call current;
    private static boolean placing;
    // What the web app last said of its call (null once it ended), and whether it wants the loudspeaker.
    @Nullable private static ParleyCallService.Info latest;
    @Nullable private static Boolean speaker;
    // This app asked for the sound's device itself, to put the web view's choice right (check).
    private static boolean corrected;

    private ParleyTelecom() {}

    // Android 8 or later (self-managed calls), a phone whose Android has Telecom, and MANAGE_OWN_CALLS (granted with the
    // app, with no prompt).
    @SuppressWarnings("deprecation")
    static boolean usable(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false;
        String feature = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU ? PackageManager.FEATURE_TELECOM : PackageManager.FEATURE_CONNECTION_SERVICE;
        if (!context.getPackageManager().hasSystemFeature(feature)) return false;
        return ContextCompat.checkSelfPermission(context, Manifest.permission.MANAGE_OWN_CALLS) == PackageManager.PERMISSION_GRANTED;
    }

    // Whether a Parley call is in Telecom now (or about to be): the sound is then Telecom's to route.
    static boolean inCall() {
        return current != null || placing;
    }

    // The call's address in Telecom. A car or a watch shows it where a phone number would be, so it is the name.
    static Uri address(String name) {
        return Uri.fromParts(PhoneAccount.SCHEME_SIP, name.isEmpty() ? "Parley" : name, null);
    }

    // ----- Ringing -----

    // A ring push while Parley is closed or in the background (CallMessagingService, on its own thread). Telecom gets the
    // call and asks for the ring; when it can't take the call, the ring shows straight away as before.
    static void ring(Context context, Map<String, String> data) {
        Context appContext = context.getApplicationContext();
        MAIN.post(() -> {
            if (!addIncoming(appContext, data)) CallRing.show(appContext, data);
        });
    }

    private static boolean addIncoming(Context context, Map<String, String> data) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || !usable(context) || "0".equals(data.get("telecom"))) return false;
        app = context;
        Bundle ring = new Bundle();
        for (Map.Entry<String, String> e : data.entrySet()) ring.putString(e.getKey(), e.getValue());
        Bundle extras = new Bundle();
        extras.putBundle(EXTRA_RING, ring);
        extras.putParcelable(TelecomManager.EXTRA_INCOMING_CALL_ADDRESS, address(callerName(data)));
        if ("1".equals(data.get("video"))) extras.putInt(TelecomManager.EXTRA_INCOMING_VIDEO_STATE, VideoProfile.STATE_BIDIRECTIONAL);
        try {
            PhoneAccountHandle handle = account(context);
            TelecomManager telecom = (TelecomManager) context.getSystemService(Context.TELECOM_SERVICE);
            // Not now (during an emergency call, say): the plain ring.
            if (!telecom.isIncomingCallPermitted(handle)) return false;
            // A newer ring takes over from one still ringing (its caller tried again, or someone else is calling).
            endRinging(null, DisconnectCause.MISSED);
            telecom.addNewIncomingCall(handle, extras);
            return true;
        } catch (RuntimeException e) {
            return false;
        }
    }

    // Telecom made the ring's call (ParleyConnectionService.onCreateIncomingConnection).
    @RequiresApi(Build.VERSION_CODES.O)
    static Connection incoming(Context context, @Nullable Bundle extras) {
        app = context.getApplicationContext();
        Map<String, String> data = ParleyConnectionService.map(extras != null ? extras.getBundle(EXTRA_RING) : null);
        String tag = data.get("tag");
        ParleyConnectionService.Call call = new ParleyConnectionService.Call(app, tag != null ? tag : "", data);
        call.describe(callerName(data), "1".equals(data.get("video")));
        call.setRinging();
        ringing = call;
        return call;
    }

    static void incomingFailed(Context context, @Nullable Bundle extras) {
        Bundle ring = extras != null ? extras.getBundle(EXTRA_RING) : null;
        if (ring != null) CallRing.show(context.getApplicationContext(), ParleyConnectionService.map(ring));
    }

    // Accept on the full-screen ring (IncomingCallActivity): the ring's call is the call going on now.
    static void answered(Context context, String tag) {
        app = context.getApplicationContext();
        if (ringing != null && ringing.tag.equals(tag)) adopt(ringing);
    }

    // Decline on the ring, or the ring timed out or was swiped away: Telecom lets go of it (a headset stops ringing).
    static void declined(String tag) {
        endRinging(tag, DisconnectCause.REJECTED);
    }

    static void missed(@Nullable String tag) {
        endRinging(tag, DisconnectCause.MISSED);
    }

    private static void endRinging(@Nullable String tag, int cause) {
        ParleyConnectionService.Call call = ringing;
        if (call == null || (tag != null && !call.tag.equals(tag))) return;
        ringing = null;
        call.end(cause);
    }

    private static void adopt(ParleyConnectionService.Call call) {
        if (ringing == call) ringing = null;
        current = call;
        call.answered = true;
        if (app != null) CallRing.stop(app, call.tag);
        ParleyAudioPlugin.toTelecom();
        call.setActive();
    }

    // Answered from a Bluetooth headset, a car or a watch. As the ring's Accept does it, without asking for the phone to be
    // unlocked: the call's service starts (so the microphone works on a locked phone), and Parley answers the call by
    // itself: a web app that is running gets the answer now and Parley comes to the front; otherwise Parley opens with
    // the answer, as it does from the ring's Accept.
    static void answerFromSystem(ParleyConnectionService.Call call) {
        if (call != ringing || app == null) return;
        Context context = app;
        Map<String, String> data = call.ring != null ? call.ring : new HashMap<>();
        String title = data.containsKey("title") ? data.get("title") : "";
        String body = data.containsKey("body") ? data.get("body") : "";
        String url = data.containsKey("url") ? data.get("url") : "/calls";
        adopt(call);
        ParleyCallService.provisional(context, body.isEmpty() ? title : body, title);
        boolean told = ParleyCallPlugin.answer(call.tag);
        try {
            context.startActivity(told ? IncomingCallActivity.frontIntent(context) : IncomingCallActivity.callIntent(context, call.tag, url));
        } catch (RuntimeException e) {
            // Not allowed now: a running web app answers anyway, and the call is there when Parley is opened.
        }
    }

    // ----- The web app's call -----

    // The web app's call as it is now (ParleyCallService.show). `fresh`: the web app started the call's service, so a call
    // already in Telecom under another tag was the last one (the next call, after call waiting).
    static void follow(Context context, ParleyCallService.Info info, boolean fresh) {
        app = context.getApplicationContext();
        latest = info;
        if (current != null && fresh && !current.tag.equals(info.tag)) {
            current.end(DisconnectCause.LOCAL);
            current = null;
        }
        // The ring's call, answered in the web app itself.
        if (current == null && !info.tag.isEmpty() && ringing != null && ringing.tag.equals(info.tag)) adopt(ringing);
        if (current != null) {
            current.follow(info);
            // Gone active just now, with no new word from Telecom: the speaker choice is applied here.
            routed(current);
        } else if (!placing && info.telecom) {
            place(app, info);
        }
        MAIN.removeCallbacks(CHECK);
        MAIN.postDelayed(CHECK, CHECK_MS);
    }

    // A call placed in Parley, or answered in the web app: added as an outgoing call, which follow() makes active once
    // the web app says it is.
    private static void place(Context context, ParleyCallService.Info info) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || !usable(context)) return;
        Bundle ours = new Bundle();
        ours.putString(EXTRA_TAG, info.tag);
        ours.putString(EXTRA_NAME, info.name);
        ours.putBoolean(EXTRA_VIDEO, info.video);
        try {
            PhoneAccountHandle handle = account(context);
            TelecomManager telecom = (TelecomManager) context.getSystemService(Context.TELECOM_SERVICE);
            if (!telecom.isOutgoingCallPermitted(handle)) return;
            Bundle extras = new Bundle();
            extras.putParcelable(TelecomManager.EXTRA_PHONE_ACCOUNT_HANDLE, handle);
            extras.putBundle(TelecomManager.EXTRA_OUTGOING_CALL_EXTRAS, ours);
            if (info.video) extras.putInt(TelecomManager.EXTRA_START_CALL_WITH_VIDEO_STATE, VideoProfile.STATE_BIDIRECTIONAL);
            telecom.placeCall(address(info.name), extras);
            placing = true;
            MAIN.removeCallbacks(PLACE_TIMEOUT);
            MAIN.postDelayed(PLACE_TIMEOUT, PLACE_MS);
        } catch (RuntimeException e) {
            // SecurityException or IllegalArgumentException: the call goes on without Telecom.
            placing = false;
        }
    }

    // Telecom made the call placed above (ParleyConnectionService.onCreateOutgoingConnection).
    @RequiresApi(Build.VERSION_CODES.O)
    static Connection outgoing(Context context, @Nullable Bundle extras) {
        app = context.getApplicationContext();
        placing = false;
        MAIN.removeCallbacks(PLACE_TIMEOUT);
        ParleyCallService.Info now = latest;
        // The call ended before Telecom got to it.
        if (now == null) return Connection.createFailedConnection(new DisconnectCause(DisconnectCause.LOCAL));
        String tag = extras != null ? extras.getString(EXTRA_TAG, "") : "";
        ParleyConnectionService.Call call = new ParleyConnectionService.Call(app, tag, null);
        call.describe(now.name, now.video);
        call.answered = true;
        current = call;
        ParleyAudioPlugin.toTelecom();
        // Dialing as Telecom takes it (Telecom makes a new outgoing call dialing whatever it's given); made active, if the
        // other side has answered already, once Telecom has it, so Telecom hears of the change.
        call.setDialing();
        MAIN.post(() -> {
            ParleyCallService.Info then = latest;
            if (current != call || then == null) return;
            call.follow(then);
            routed(call);
        });
        return call;
    }

    static void outgoingFailed() {
        placing = false;
        MAIN.removeCallbacks(PLACE_TIMEOUT);
        // The web app's speaker choice wasn't applied while the call was on its way into Telecom: it is now.
        if (app != null) ParleyAudioPlugin.restoreRoute(app);
    }

    // The call is over (ParleyCallService.end): Telecom's call ends with it, and so does any change made to the route.
    static void end() {
        latest = null;
        speaker = null;
        ParleyConnectionService.Call call = current;
        current = null;
        if (call != null) call.end(DisconnectCause.LOCAL);
        MAIN.removeCallbacks(CHECK);
        uncorrect();
    }

    // A phone call on the mobile network started or ended, read from the audio mode (ParleyCallService.setHeld): the
    // Telecom call is held or made active with it. Telecom holds the call itself when the phone call is answered, but
    // doesn't bring it back afterwards (it never unholds a call of another app's), so this does.
    static void held(boolean on) {
        ParleyConnectionService.Call call = current;
        if (call == null) return;
        int state = call.getState();
        if (on && state == Connection.STATE_ACTIVE) call.setOnHold();
        else if (!on && state == Connection.STATE_HOLDING) call.setActive();
    }

    // ----- Telecom's requests -----

    // End from a headset, a car or a watch, or Telecom ending the call: as the notification's Hang up does. A ringing call
    // is turned down instead, as the ring's Decline does.
    static void hangUpFromSystem(ParleyConnectionService.Call call) {
        if (call == ringing) {
            ringing = null;
            if (app != null) CallRing.stop(app, call.tag);
            ParleyCallPlugin.declined(call.tag);
            call.end(DisconnectCause.REJECTED);
            return;
        }
        if (call == current) {
            current = null;
            if (app != null) ParleyCallService.action(app, ParleyCallService.ACTION_HANG_UP);
        }
        call.end(DisconnectCause.LOCAL);
    }

    static void heldBySystem(ParleyConnectionService.Call call, boolean on) {
        if (call == current) ParleyCallService.holdFromSystem(on);
    }

    static void mutedBySystem(ParleyConnectionService.Call call, boolean on) {
        if (call == current) ParleyCallService.muteFromSystem(on);
    }

    // Telecom said where the sound is (after the speaker key, a headset connecting, a car taking the call), or the call
    // went active. Nothing is passed on while the call is still ringing out, or before Telecom has said anything. The first
    // time after that, the web app's speaker choice is applied; from then on the speaker key follows Telecom.
    static void routed(ParleyConnectionService.Call call) {
        if (call != current || call.routes == 0 || call.getState() != Connection.STATE_ACTIVE) return;
        // A route asked for and not reached yet: Telecom's next word says where it went (looked at again in a moment if
        // none comes), so the speaker key doesn't flick back meanwhile.
        if (!call.reached() && SystemClock.uptimeMillis() - call.routeAskedAt < SETTLE_MS) {
            MAIN.postDelayed(() -> routed(call), SETTLE_MS);
            return;
        }
        if (!call.routeApplied && speaker != null) {
            call.routeApplied = true;
            if (speaker != call.onSpeaker()) {
                call.route(speaker);
                return;
            }
        }
        speaker = call.onSpeaker();
        ParleyAudioPlugin.systemRoute(call.onSpeaker(), call.onHeadset());
        MAIN.removeCallbacks(CHECK);
        MAIN.postDelayed(CHECK, CHECK_MS);
    }

    // ----- The sound -----

    // The speaker key (ParleyAudioPlugin.setRoute). False when no call is in Telecom: the plugin routes the sound itself.
    static boolean route(boolean onSpeaker) {
        if (!inCall()) return false;
        speaker = onSpeaker;
        ParleyConnectionService.Call call = current;
        if (call == null) return true;
        if (call.routeApplied) call.route(onSpeaker);
        // Not active yet: applied once it is.
        else routed(call);
        return true;
    }

    static boolean onHeadset() {
        return current != null && current.onHeadset();
    }

    // The web view plays and records the call itself, and as its microphone opens it picks a route of its own (the
    // loudspeaker, unless a headset is in) that the page can't turn off. When the sound isn't where Telecom says it is,
    // Telecom's route is asked for from the application's audio client, the one the web view uses, which replaces the web
    // view's choice. Nothing is done while the two agree, or while a route asked for is still on its way.
    private static void check() {
        ParleyConnectionService.Call call = current;
        Context context = app;
        if (call == null || context == null || call.getState() != Connection.STATE_ACTIVE || call.route == 0) return;
        if (SystemClock.uptimeMillis() - call.routeAskedAt < SETTLE_MS) {
            MAIN.postDelayed(CHECK, SETTLE_MS);
            return;
        }
        AudioManager audio = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
        if (audio == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            AudioDeviceInfo now = audio.getCommunicationDevice();
            if (now != null && routeOf(now.getType()) == call.route) return;
            for (AudioDeviceInfo device : audio.getAvailableCommunicationDevices()) {
                if (routeOf(device.getType()) == call.route) {
                    corrected |= audio.setCommunicationDevice(device);
                    return;
                }
            }
        } else if (call.route == CallAudioState.ROUTE_SPEAKER || call.route == CallAudioState.ROUTE_EARPIECE) {
            boolean on = call.route == CallAudioState.ROUTE_SPEAKER;
            if (speakerphoneOn(audio) != on) {
                speakerphone(audio, on);
                corrected = true;
            }
        }
    }

    // Takes back the device asked for in check(), once the call is over.
    private static void uncorrect() {
        Context context = app;
        if (!corrected || context == null) return;
        corrected = false;
        AudioManager audio = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
        if (audio == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) audio.clearCommunicationDevice();
        else speakerphone(audio, false);
    }

    // The phone's microphone, which Telecom muted for a car's or a headset's mute key, on again (Call.follow).
    static void microphoneOn(Context context) {
        AudioManager audio = (AudioManager) context.getApplicationContext().getSystemService(Context.AUDIO_SERVICE);
        if (audio != null && audio.isMicrophoneMute()) audio.setMicrophoneMute(false);
    }

    // A device type as the CallAudioState route it is.
    private static int routeOf(int type) {
        switch (type) {
            case AudioDeviceInfo.TYPE_BUILTIN_EARPIECE:
                return CallAudioState.ROUTE_EARPIECE;
            case AudioDeviceInfo.TYPE_BUILTIN_SPEAKER:
                return CallAudioState.ROUTE_SPEAKER;
            case AudioDeviceInfo.TYPE_BLUETOOTH_SCO:
            case AudioDeviceInfo.TYPE_BLE_HEADSET:
                return CallAudioState.ROUTE_BLUETOOTH;
            case AudioDeviceInfo.TYPE_WIRED_HEADSET:
            case AudioDeviceInfo.TYPE_WIRED_HEADPHONES:
            case AudioDeviceInfo.TYPE_USB_HEADSET:
                return CallAudioState.ROUTE_WIRED_HEADSET;
            default:
                return 0;
        }
    }

    @SuppressWarnings("deprecation")
    private static boolean speakerphoneOn(AudioManager audio) {
        return audio.isSpeakerphoneOn();
    }

    @SuppressWarnings("deprecation")
    private static void speakerphone(AudioManager audio, boolean on) {
        audio.setSpeakerphoneOn(on);
    }

    // ----- Parley's account in Telecom -----

    // Self-managed (it never shows among the phone app's calling accounts), with video. Registered once per process:
    // Telecom keeps it, and registering again only replaces it.
    private static PhoneAccountHandle account(Context context) {
        if (account != null) return account;
        PhoneAccountHandle handle = new PhoneAccountHandle(new ComponentName(context, ParleyConnectionService.class), ACCOUNT_ID);
        PhoneAccount phoneAccount = PhoneAccount.builder(handle, context.getString(R.string.app_name))
                .setCapabilities(PhoneAccount.CAPABILITY_SELF_MANAGED | PhoneAccount.CAPABILITY_VIDEO_CALLING | PhoneAccount.CAPABILITY_SUPPORTS_VIDEO_CALLING)
                .setIcon(Icon.createWithResource(context, R.drawable.ic_stat_call))
                .addSupportedUriScheme(PhoneAccount.SCHEME_SIP)
                .build();
        ((TelecomManager) context.getSystemService(Context.TELECOM_SERVICE)).registerPhoneAccount(phoneAccount);
        account = handle;
        return handle;
    }

    // Who is calling, as a car or a watch shows it: the caller's name (or the group's) from the push, else its title.
    private static String callerName(Map<String, String> data) {
        String name = data.get("name");
        if (name == null || name.isEmpty()) name = data.get("title");
        return name != null ? name : "";
    }
}
