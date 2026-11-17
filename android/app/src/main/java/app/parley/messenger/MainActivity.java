package app.parley.messenger;

import android.app.PendingIntent;
import android.app.PictureInPictureParams;
import android.app.RemoteAction;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Rational;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresApi;
import androidx.core.content.IntentCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends BridgeActivity {
    // Whether the app is on screen. A call that rings meanwhile is shown by the web app, not by the full-screen ring.
    static volatile boolean foreground;
    // The activity that is open now, for picture in picture (main thread only).
    @Nullable private static MainActivity open;
    // The shapes Android allows a picture-in-picture window (1:2.39 to 2.39:1).
    private static final float PIP_MIN = 0.42f;
    private static final float PIP_MAX = 2.39f;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Before the bridge starts, so the plugin is part of it.
        registerPlugin(ParleyFilesPlugin.class);
        registerPlugin(ParleyAudioPlugin.class);
        registerPlugin(ParleyCallPlugin.class);
        registerPlugin(ParleyBrowserPlugin.class);
        registerPlugin(ParleyHapticsPlugin.class);
        registerPlugin(ParleyTranslatePlugin.class);
        registerPlugin(ParleySpeechPlugin.class);
        registerPlugin(ParleyNetworkPlugin.class);
        registerPlugin(ParleySimPlugin.class);
        registerPlugin(ParleyLocationPlugin.class);
        registerPlugin(ParleyPushPlugin.class);
        super.onCreate(savedInstanceState);
        open = this;
        updatePip();
    }

    @Override
    public void onDestroy() {
        if (open == this) open = null;
        super.onDestroy();
    }

    // Also called for the launch intent (BridgeActivity.load), so a file shared to Parley is taken on a cold start too.
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        takeShared(intent);
    }

    // A file another app shared (Share → Parley) or opened with Parley: copied to the cache off the main thread, then
    // offered to the web app. The intent is cleared, so the same file isn't taken again on a rotation.
    private void takeShared(Intent intent) {
        if (intent == null) return;
        Uri uri = null;
        if (Intent.ACTION_SEND.equals(intent.getAction())) {
            uri = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri.class);
        } else if (Intent.ACTION_VIEW.equals(intent.getAction())) {
            uri = intent.getData();
        }
        if (uri == null) return;
        // A Parley link (App Links) isn't a file: the app plugin hands it to the web app (components/parley/app-links.tsx).
        if ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())) return;
        intent.setAction(null);
        final Uri shared = uri;
        new Thread(() -> {
            JSObject file = ParleyFilesPlugin.importUri(getApplicationContext(), shared);
            if (file != null) runOnUiThread(() -> ParleyFilesPlugin.offer(file));
        }).start();
    }

    @Override
    public void onResume() {
        super.onResume();
        foreground = true;
    }

    @Override
    public void onPause() {
        foreground = false;
        super.onPause();
    }

    // ----- Picture in picture -----
    // During a video call, leaving Parley (home, the recent apps, another app) shrinks it into a small window over the
    // others, as WhatsApp does. The web app then covers its screens with the call's picture alone (call-pip.tsx), told by
    // the "pip" event, and the window's own buttons are Mute or Unmute and Hang up, which act as the notification's do.
    // From Android 12 the phone enters it by itself as Parley is left (setAutoEnterEnabled), with its smoother animation;
    // before that, onUserLeaveHint does.

    // The call changed (ParleyCallService): what picture in picture would show, or that there's nothing to show any more.
    static void callChanged() {
        MainActivity activity = open;
        if (activity != null) activity.runOnUiThread(activity::updatePip);
    }

    // The call's ••• menu asks for picture in picture now (ParleyCallPlugin.pip).
    static boolean enterPipNow() {
        MainActivity activity = open;
        return activity != null && activity.enterPip();
    }

    @Override
    protected void onUserLeaveHint() {
        super.onUserLeaveHint();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) enterPip();
    }

    @Override
    public void onPictureInPictureModeChanged(boolean inPip, Configuration newConfig) {
        super.onPictureInPictureModeChanged(inPip, newConfig);
        JSObject data = new JSObject();
        data.put("on", inPip);
        ParleyCallPlugin.emit("pip", data);
    }

    private boolean enterPip() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || isInPictureInPictureMode()) return false;
        PictureInPictureParams params = pipParams(ParleyCallService.current());
        if (params == null) return false;
        try {
            return enterPictureInPictureMode(params);
        } catch (IllegalStateException | IllegalArgumentException e) {
            // Picture in picture is off for Parley in the phone's settings, or this phone has none.
            return false;
        }
    }

    private void updatePip() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        ParleyCallService.Info call = ParleyCallService.current();
        PictureInPictureParams params = pipParams(call);
        try {
            if (params != null) {
                setPictureInPictureParams(params);
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                // Leaving the app no longer shrinks it.
                setPictureInPictureParams(new PictureInPictureParams.Builder().setAutoEnterEnabled(false).build());
            }
        } catch (IllegalStateException | IllegalArgumentException e) {
            // No picture in picture here.
        }
        // The call ended, or its picture went, while Parley was small: the window goes, and the call's notification stays
        // for anything still going on.
        if (params == null && isInPictureInPictureMode()) moveTaskToBack(true);
    }

    // What picture in picture shows for the call: the shape of the other person's picture and the two buttons. Null
    // when there's no video call, or no picture in it yet.
    @Nullable
    @RequiresApi(Build.VERSION_CODES.O)
    private PictureInPictureParams pipParams(@Nullable ParleyCallService.Info call) {
        if (call == null || call.pip <= 0) return null;
        float shape = Math.max(PIP_MIN, Math.min(PIP_MAX, call.pip));
        PictureInPictureParams.Builder builder = new PictureInPictureParams.Builder()
                .setAspectRatio(new Rational(Math.round(shape * 1000), 1000))
                .setActions(pipActions(call));
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) builder.setAutoEnterEnabled(true).setSeamlessResizeEnabled(false);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) builder.setTitle(call.name);
        return builder.build();
    }

    // Mute or Unmute (its picture shows the microphone as it is now) and Hang up, through CallActionReceiver.
    @RequiresApi(Build.VERSION_CODES.O)
    private List<RemoteAction> pipActions(ParleyCallService.Info call) {
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent mute = PendingIntent.getBroadcast(this, ParleyCallService.NOTIFICATION_ID + 3, new Intent(this, CallActionReceiver.class).setAction(ParleyCallService.ACTION_MUTE), flags);
        PendingIntent hangUp = PendingIntent.getBroadcast(this, ParleyCallService.NOTIFICATION_ID + 4, new Intent(this, CallActionReceiver.class).setAction(ParleyCallService.ACTION_HANG_UP), flags);
        String muteLabel = call.muted ? call.unmute : call.mute;
        String hangUpLabel = call.hangUp;
        List<RemoteAction> actions = new ArrayList<>();
        actions.add(new RemoteAction(Icon.createWithResource(this, call.muted ? R.drawable.ic_call_mic_off : R.drawable.ic_call_mic), label(muteLabel), label(muteLabel), mute));
        actions.add(new RemoteAction(Icon.createWithResource(this, R.drawable.ic_call_end), label(hangUpLabel), label(hangUpLabel), hangUp));
        return actions;
    }

    // A button's words; the app's name until the web app has said them (they're always said with the first picture).
    private String label(@Nullable String words) {
        return words != null && !words.isEmpty() ? words : getString(R.string.app_name);
    }
}
