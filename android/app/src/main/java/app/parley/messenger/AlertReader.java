package app.parley.messenger;

import android.annotation.SuppressLint;
import android.content.Context;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.annotation.Nullable;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONObject;

// Reads what a message's alert should say, on the phone, while Parley is closed.
//
// A message is sealed for the devices of the people in its chat, so the push says only who wrote and "New message"
// (lib/server/engine.ts). MessageNotice shows that at once. Then this opens one page of Parley out of sight
// (app/alert-view): the web app's own code, with this install's own keys and sign-in, asks the server what is new, opens it
// as the app does when it starts, and hands back the chat's name, its picture and the words of its newest unread messages
// (lib/alert-view.ts). The alert is drawn again with them (MessageNotice.showOpened), without a second sound. Nothing leaves
// the phone for this, and Google never carries the words.
//
// It never holds up the service that takes pushes (a ring may be the next one): it runs on the main thread, under a wake
// lock of its own, and gives up after LIMIT_MS, when the plain alert simply stays. One page at a time; alerts that come
// meanwhile wait their turn, each chat once.
final class AlertReader {
    private static final long LIMIT_MS = 12_000;
    private static final String PAGE = "/alert-view";
    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    // Waiting their turn: the alert's fields by its tag (a later alert for the same chat replaces the earlier one's).
    private static final Map<String, Map<String, String>> waiting = new HashMap<>();
    private static final ArrayDeque<String> order = new ArrayDeque<>();
    @Nullable private static Reading current;

    private AlertReader() {}

    // From the push service's thread. Only a chat's alert is read ("chat-<id>"): the others say all they have to already.
    static void read(Context context, Map<String, String> fields) {
        String tag = fields.get("tag");
        if (tag == null || !tag.startsWith("chat-")) return;
        Context app = context.getApplicationContext();
        Map<String, String> copy = new HashMap<>(fields);
        MAIN.post(() -> {
            if (!waiting.containsKey(tag)) order.add(tag);
            waiting.put(tag, copy);
            next(app);
        });
    }

    private static void next(Context app) {
        if (current != null) return;
        String tag = order.poll();
        if (tag == null) return;
        Map<String, String> fields = waiting.remove(tag);
        if (fields == null) {
            next(app);
            return;
        }
        String base = serverUrl(app);
        // The app on screen shows the message itself.
        if (base == null || MainActivity.foreground) {
            next(app);
            return;
        }
        Reading reading = new Reading(app, base, tag, fields);
        current = reading;
        try {
            reading.start();
        } catch (RuntimeException e) {
            // No web view to be had now (it is being updated, or the phone is short of memory): the plain alert stays, and
            // the next one waiting has its turn.
            reading.finish();
        }
    }

    // The server Parley's pages come from, as the app was built with it (capacitor.config.json, server.url).
    @Nullable
    private static String serverUrl(Context app) {
        try (InputStream in = app.getAssets().open("capacitor.config.json")) {
            byte[] buffer = new byte[16 * 1024];
            int read = 0;
            int n;
            while (read < buffer.length && (n = in.read(buffer, read, buffer.length - read)) > 0) read += n;
            JSONObject server = new JSONObject(new String(buffer, 0, read, StandardCharsets.UTF_8)).optJSONObject("server");
            String url = server != null ? server.optString("url", "") : "";
            if (url.isEmpty()) return null;
            return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
        } catch (Exception e) {
            return null;
        }
    }

    // One reading: its page, its wake lock, and its time limit. Everything here runs on the main thread, but the page's two
    // calls, which come on the web view's own thread and are passed on.
    private static final class Reading {
        private final Context app;
        private final String base;
        private final String tag;
        private final Map<String, String> fields;
        @Nullable private WebView view;
        @Nullable private PowerManager.WakeLock lock;
        private boolean over;
        private final Runnable limit = this::finish;

        Reading(Context app, String base, String tag, Map<String, String> fields) {
            this.app = app;
            this.base = base;
            this.tag = tag;
            this.fields = fields;
        }

        @SuppressLint("SetJavaScriptEnabled")
        void start() {
            PowerManager power = (PowerManager) app.getSystemService(Context.POWER_SERVICE);
            if (power != null) {
                lock = power.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "parley:alert-reader");
                lock.setReferenceCounted(false);
                lock.acquire(LIMIT_MS + 1_000);
            }
            MAIN.postDelayed(limit, LIMIT_MS);
            WebView web = new WebView(app);
            view = web;
            WebSettings settings = web.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setDatabaseEnabled(true);
            // The same mark the app's own window carries: the server knows the sign-in as the app's (lib/session-policy.ts).
            String agent = settings.getUserAgentString();
            if (agent != null && !agent.contains("ParleyApp")) settings.setUserAgentString(agent + " ParleyApp");
            // Web views' timers are paused and resumed for the whole app at once: this page must run whatever the app's own
            // window was last told.
            web.resumeTimers();
            web.addJavascriptInterface(new Bridge(this), "ParleyAlert");
            String origin = Uri.parse(base).getHost();
            web.setWebViewClient(new WebViewClient() {
                // The page stays Parley's alert page. Sent anywhere else (to sign in, say), there is nothing to read.
                @Override
                public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                    Uri to = request.getUrl();
                    boolean same = to != null && origin != null && origin.equals(to.getHost()) && PAGE.equals(to.getPath());
                    if (!same && request.isForMainFrame()) {
                        finish();
                        return true;
                    }
                    return false;
                }

                @Override
                public void onPageFinished(WebView v, String url) {
                    Uri at = url != null ? Uri.parse(url) : null;
                    if (at == null || !PAGE.equals(at.getPath())) finish();
                }

                @Override
                public void onReceivedError(WebView v, WebResourceRequest request, WebResourceError error) {
                    if (request.isForMainFrame()) finish();
                }
            });
            web.loadUrl(base + PAGE);
        }

        // The page has the alert's words.
        void shown(String json) {
            if (over || MainActivity.foreground) return;
            try {
                MessageNotice.showOpened(app, fields, new JSONObject(json));
            } catch (Exception e) {
                // Not what was expected: the plain alert stays.
            }
        }

        void finish() {
            if (over) return;
            over = true;
            MAIN.removeCallbacks(limit);
            WebView web = view;
            view = null;
            if (web != null) {
                try {
                    web.stopLoading();
                    web.removeJavascriptInterface("ParleyAlert");
                    web.destroy();
                } catch (RuntimeException e) {
                    // Gone already.
                }
            }
            if (lock != null && lock.isHeld()) lock.release();
            if (current == this) current = null;
            next(app);
        }
    }

    // What the page may call (components/parley/alert-view.tsx). Called on the web view's thread.
    private static final class Bridge {
        private final Reading reading;

        Bridge(Reading reading) {
            this.reading = reading;
        }

        @JavascriptInterface
        public String tag() {
            return reading.tag;
        }

        @JavascriptInterface
        public void show(String view) {
            MAIN.post(() -> reading.shown(view));
        }

        @JavascriptInterface
        public void done(String why) {
            // After anything it just showed, which was posted first.
            MAIN.post(reading::finish);
        }
    }
}
