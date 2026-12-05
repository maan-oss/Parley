package app.parley.messenger;

import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;

// The full-screen ring: shown over the lock screen, with the two answers. Accept starts the call's service at once (this
// screen is in view, so Android lets it hold the microphone even while the phone stays locked), asks for the phone to be
// unlocked, and opens the app, which answers that call by itself (ParleyCallPlugin's "answer"). Decline, or going back,
// stops the ring, and turns the call down in the web app when it's running.
public class IncomingCallActivity extends ComponentActivity {
    private String tag = "";
    private String url = "/calls";
    private String title = "Parley";
    private String body = "";
    private boolean answered;
    // The ring's screen that is up now, so a call that ends elsewhere can close it (close).
    private static java.lang.ref.WeakReference<IncomingCallActivity> shown = new java.lang.ref.WeakReference<>(null);

    // The call this screen rings for is over elsewhere (CallRing.over): the screen goes, unless it was answered here already.
    // On the main thread.
    static void close(String tag) {
        IncomingCallActivity screen = shown.get();
        if (screen == null || screen.answered || !screen.tag.equals(tag) || screen.isFinishing()) return;
        screen.answered = true;
        screen.finish();
    }

    @Override
    protected void onDestroy() {
        if (shown.get() == this) shown = new java.lang.ref.WeakReference<>(null);
        super.onDestroy();
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        } else {
            showWhenLockedBefore27();
        }
        // Going back declines, on every Android version: an app that targets Android 16 no longer gets onBackPressed, and
        // AndroidX's dispatcher takes the back gesture and the back key alike.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                decline();
            }
        });
        Intent in = getIntent();
        title = text(in, CallRing.EXTRA_TITLE, "Parley");
        body = text(in, CallRing.EXTRA_BODY, "");
        String accept = text(in, CallRing.EXTRA_ACCEPT, "Accept");
        String decline = text(in, CallRing.EXTRA_DECLINE, "Decline");
        tag = text(in, CallRing.EXTRA_TAG, "");
        url = text(in, CallRing.EXTRA_URL, "/calls");
        String choice = text(in, CallRing.EXTRA_CHOICE, CallRing.CHOICE_SHOW);
        shown = new java.lang.ref.WeakReference<>(this);

        // The notification's own buttons answer without showing this screen.
        if (CallRing.CHOICE_ACCEPT.equals(choice)) {
            accept();
            return;
        }
        if (CallRing.CHOICE_DECLINE.equals(choice)) {
            decline();
            return;
        }

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Color.rgb(17, 17, 19));
        int pad = dp(24);
        root.setPadding(pad, pad, pad, pad);

        TextView heading = new TextView(this);
        heading.setText(title);
        heading.setTextColor(Color.WHITE);
        heading.setTextSize(28);
        heading.setTypeface(Typeface.DEFAULT_BOLD);
        heading.setGravity(Gravity.CENTER);
        root.addView(heading, wrap());

        TextView detail = new TextView(this);
        detail.setText(body);
        detail.setTextColor(Color.argb(200, 255, 255, 255));
        detail.setTextSize(17);
        detail.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams detailParams = wrap();
        detailParams.topMargin = dp(8);
        detailParams.bottomMargin = dp(48);
        root.addView(detail, detailParams);

        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER);
        row.addView(button(decline, Color.rgb(198, 40, 40), v -> decline()), weighted());
        View gap = new View(this);
        row.addView(gap, new LinearLayout.LayoutParams(dp(16), 1));
        row.addView(button(accept, Color.rgb(46, 125, 50), v -> accept()), weighted());
        root.addView(row, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));

        setContentView(root);
    }

    @SuppressWarnings("deprecation")
    private void showWhenLockedBefore27() {
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
                | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    private void accept() {
        if (answered) return;
        answered = true;
        CallRing.stop(this, tag);
        // The phone's call system has the call as answered (it holds a phone call going on, and a headset stops ringing).
        ParleyTelecom.answered(this, tag);
        // While this screen is in view: later, behind the lock screen, Android would refuse the microphone.
        ParleyCallService.provisional(this, body.isEmpty() ? title : body, title);
        KeyguardManager keyguard = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && keyguard != null && keyguard.isKeyguardLocked()) {
            // The call screen is Parley's own, which shows once the phone is unlocked. Unlocking can be put off: the call is
            // answered either way, and talks with the phone locked.
            keyguard.requestDismissKeyguard(this, new KeyguardManager.KeyguardDismissCallback() {
                @Override
                public void onDismissSucceeded() {
                    openCall();
                }

                @Override
                public void onDismissCancelled() {
                    openCall();
                }

                @Override
                public void onDismissError() {
                    openCall();
                }
            });
            return;
        }
        openCall();
    }

    private void openCall() {
        if (isFinishing()) return;
        startActivity(callIntent(this, tag, url));
        finish();
    }

    // Opens Parley answering the call `tag`: on the ring's Accept, and for a headset's answer key (ParleyTelecom).
    static Intent callIntent(Context context, String tag, String url) {
        Intent main = new Intent(context, MainActivity.class);
        main.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        // The push plugin reports a launch that carries a message id as a tap on that message. Its data holds the path
        // to open ("url", for example "/calls"), and the web app routes there, as it does for a tap on any alert.
        main.putExtra("google.message_id", "ring-" + tag);
        main.putExtra(CallRing.EXTRA_URL, url);
        main.putExtra(CallRing.EXTRA_TAG, tag);
        // And answers this call once its ring reaches the web app (ParleyCallPlugin).
        main.putExtra(ParleyCallPlugin.EXTRA_ANSWER, tag);
        return main;
    }

    // Brings Parley to the front as it is, when its web app is answering the call already.
    static Intent frontIntent(Context context) {
        return new Intent(context, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
    }

    private void decline() {
        if (answered) return;
        answered = true;
        CallRing.stop(this, tag);
        ParleyCallPlugin.declined(tag);
        ParleyTelecom.declined(tag);
        finish();
    }

    private Button button(String label, int color, View.OnClickListener onClick) {
        Button b = new Button(this);
        b.setText(label);
        b.setAllCaps(false);
        b.setTextColor(Color.WHITE);
        b.setTextSize(18);
        b.setBackgroundColor(color);
        b.setOnClickListener(onClick);
        b.setMinHeight(dp(56));
        return b;
    }

    private LinearLayout.LayoutParams wrap() {
        return new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
    }

    private LinearLayout.LayoutParams weighted() {
        return new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private static String text(Intent in, String key, String fallback) {
        String v = in.getStringExtra(key);
        return v == null || v.isEmpty() ? fallback : v;
    }
}
