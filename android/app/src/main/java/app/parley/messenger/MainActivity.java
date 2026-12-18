package app.parley.messenger;

import android.annotation.SuppressLint;
import android.app.PendingIntent;
import android.app.PictureInPictureParams;
import android.app.RemoteAction;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.res.Configuration;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Rational;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresApi;
import androidx.core.content.IntentCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsAnimationCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebSettingsCompat;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.WebViewListener;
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
        registerPlugin(ParleyIconPlugin.class);
        registerPlugin(ParleyAiPlugin.class);
        super.onCreate(savedInstanceState);
        // The page's file pickers, with a camera's HEIF photos handed over as JPEG (ParleyChromeClient.java).
        bridge.getWebView().setWebChromeClient(new ParleyChromeClient(bridge));
        open = this;
        updatePip();
        keyboardOverPage();
        passkeysInApp();
        soundWithoutTap();
    }

    // ----- Sound -----
    // A call's ring is made by the page (tones.ts). A web view lets a page start sound only inside a tap by default, so a call
    // arriving on a page that had just loaded (Parley opened from an alert, or just updated) rang without a sound, and so did
    // one whose audio the phone had put to sleep under the last call. The app's own page may play sound when it needs to, as
    // a phone app may; the page is told so (ParleyAutoplay), and then makes its audio afresh whenever it has to.
    private static final class Autoplay {
        @JavascriptInterface
        public boolean free() {
            return true;
        }
    }

    private void soundWithoutTap() {
        if (getBridge() == null) return;
        final WebView web = getBridge().getWebView();
        if (web == null) return;
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Autoplay(), "ParleyAutoplay");
        // No system click on every tap (Android's Touch sounds setting plays one for a web view's taps): a tap is felt, not heard.
        web.setSoundEffectsEnabled(false);
    }

    // ----- Passkeys -----
    // Parley's passkeys work in the app as they do in Chrome: the web view hands a passkey request to Android's own
    // credential manager, as the app, and Android lets the app use Parley's passkeys because the site names the app
    // (/.well-known/assetlinks.json, delegate_permission/common.get_login_creds). A web view too old for it leaves passkeys
    // out, and Settings says this device can't use them.
    @SuppressLint({"UnsafeOptInUsageError", "RequiresFeature"})
    private void passkeysInApp() {
        if (getBridge() == null) return;
        final WebView web = getBridge().getWebView();
        if (web == null || !WebViewFeature.isFeatureSupported(WebViewFeature.WEB_AUTHENTICATION)) return;
        WebSettingsCompat.setWebAuthenticationSupport(web.getSettings(), WebSettingsCompat.WEB_AUTHENTICATION_SUPPORT_FOR_APP);
    }

    // ----- The keyboard -----
    // The keys slide up over the page, and the page is told how tall they will be the moment they start, so the web app
    // moves its message box (or whatever is being typed in) up with them on the keyboard's own curve
    // (lib/keyboard-viewport.ts, as it does in Chrome). Left to Android, the web view was cut to its new height the instant
    // the keys started to rise: a blank strip stood between the page and the rising keys, and the emoji panel, which stands
    // where the keys stand, was thrown up the screen each time the two were swapped.
    // From Android 11, where the keyboard's insets are reported as they change. Before that the page is resized as it
    // always was (the page finds no ParleyIme and keeps to that).
    private volatile int keysDp;
    private int keysTold = -1;

    private final class Ime {
        // How tall the keys are now, in CSS pixels: asked by a page as it loads, in case they are already up.
        @JavascriptInterface
        public int height() {
            return keysDp;
        }
    }

    private void keyboardOverPage() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R || getBridge() == null) return;
        final WebView web = getBridge().getWebView();
        if (web == null) return;
        web.addJavascriptInterface(new Ime(), "ParleyIme");
        // The page draws to the screen's edges on every Android (it keeps clear of the bars itself, env(safe-area-inset-*)).
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        final int webView = webViewMajor();
        final float density = getResources().getDisplayMetrics().density;
        final int bars = WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout();
        // In place of Capacitor's own listener (SystemBars), which made room for the keys by shortening the page.
        ViewCompat.setOnApplyWindowInsetsListener(getWindow().getDecorView(), (v, insets) -> {
            Insets edge = insets.getInsets(bars);
            boolean up = insets.isVisible(WindowInsetsCompat.Type.ime());
            int ime = up ? insets.getInsets(WindowInsetsCompat.Type.ime()).bottom : 0;
            // A web view that reads the bars' insets itself (140 on) draws under them; an older one is kept inside them.
            boolean through = webView >= 140;
            WindowInsetsCompat.Builder next = new WindowInsetsCompat.Builder(insets)
                .setInsets(WindowInsetsCompat.Type.ime(), Insets.NONE)
                .setVisible(WindowInsetsCompat.Type.ime(), false);
            if (through) {
                v.setPadding(0, 0, 0, 0);
                // Before 144 the web view's bottom inset was wrong while the keys were up; the keys cover the bar then anyway.
                if (up && webView < 144) next.setInsets(bars, Insets.of(edge.left, edge.top, edge.right, 0));
            } else {
                v.setPadding(edge.left, edge.top, edge.right, edge.bottom);
                next.setInsets(bars, Insets.NONE);
            }
            tellKeys(Math.round(Math.max(0, ime - (through ? 0 : edge.bottom)) / density));
            return next.build();
        });
        // A listener for the keys' move, which does nothing with it: with one in the window, Android moves the keys on its
        // synchronised curve (285 ms, the curve the page moves its message box on, app/globals.css) and keeps them solid all
        // the way. With none it ran them over 200 ms on a curve of its own and faded them in and out, so the page and the keys
        // drifted apart, and for a moment the empty foot of the page showed through the half-drawn keys as they came and went.
        ViewCompat.setWindowInsetsAnimationCallback(getWindow().getDecorView(), new WindowInsetsAnimationCompat.Callback(WindowInsetsAnimationCompat.Callback.DISPATCH_MODE_STOP) {
            @NonNull
            @Override
            public WindowInsetsCompat onProgress(@NonNull WindowInsetsCompat insets, @NonNull List<WindowInsetsAnimationCompat> running) {
                return insets;
            }
        });
        getWindow().getDecorView().requestApplyInsets();
        // Each page is told where the keys are once it has loaded: a page drawn before ParleyIme was there learns from this
        // that the keys slide over it, and one loaded with the keys up learns their height.
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(WebView view) {
                keysTold = -1;
                tellKeys(keysDp);
            }
        });
    }

    private void tellKeys(int dp) {
        keysDp = dp;
        if (dp == keysTold || getBridge() == null || getBridge().getWebView() == null) return;
        keysTold = dp;
        getBridge().getWebView().evaluateJavascript("window.__parleyIme&&window.__parleyIme(" + dp + ")", null);
    }

    private int webViewMajor() {
        try {
            PackageInfo info = WebView.getCurrentWebViewPackage();
            if (info != null && info.versionName != null) return Integer.parseInt(info.versionName.split("\\.")[0]);
        } catch (Exception e) {
            // Not a number: treated as an old one.
        }
        return 0;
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
        clearMessageAlerts();
    }

    // Opening Parley takes its message alerts out of the notification shade, as WhatsApp's do: the messages are in front of
    // the person now, and alerts for chats already read no longer sat there afterwards. Only the chats' alerts (MessageNotice,
    // id 1: tags "chat-<id>", "react-<id>" and "locked-chats"); a call's, a reminder's, a live location's and the rest stay.
    private void clearMessageAlerts() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return;
        try {
            android.app.NotificationManager manager = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (manager == null) return;
            for (android.service.notification.StatusBarNotification up : manager.getActiveNotifications()) {
                String tag = up.getTag();
                if (up.getId() == 1 && tag != null && (tag.startsWith("chat-") || tag.startsWith("react-") || tag.equals("locked-chats"))) manager.cancel(tag, 1);
            }
        } catch (RuntimeException e) {
            // Not to be had on this phone: the alerts stay until swiped.
        }
    }

    @Override
    public void onPause() {
        foreground = false;
        super.onPause();
    }

    // Left: an app icon chosen in Settings meanwhile goes on the home screen now (ParleyIconPlugin).
    @Override
    public void onStop() {
        super.onStop();
        ParleyIconPlugin.applyPending(getApplicationContext());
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
