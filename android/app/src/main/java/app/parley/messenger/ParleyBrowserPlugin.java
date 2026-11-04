package app.parley.messenger;

import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import androidx.annotation.NonNull;
import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsIntent;
import androidx.browser.customtabs.CustomTabsServiceConnection;
import androidx.browser.customtabs.CustomTabsSession;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Links from a chat open in a browser inside Parley, as on X: the phone's own browser engine in a sheet that rises over the
// chat (Chrome's Custom Tabs), with the page's title and address, Share, Copy link and Open in browser in its menu, and the
// person's own sign-ins and passwords. The page runs in the browser's process, never in Parley's web view, so a site can
// see nothing of Parley and Parley nothing of the site. Where the browser can, the sheet starts at two thirds of the screen
// and is pulled up to full height or down to close (partial Custom Tabs, Chrome 107 and later); elsewhere it is full screen
// and slides up. With no browser that offers Custom Tabs, the link goes to the phone's browser as an ordinary link.
@CapacitorPlugin(name = "ParleyBrowser")
public class ParleyBrowserPlugin extends Plugin {

    private static final int PAPER = 0xFFF5F1E8;
    private static final int INK = 0xFF1F1D1A;

    private CustomTabsClient client;
    private CustomTabsSession session;
    private CustomTabsServiceConnection connection;

    @Override
    public void load() {
        // Bound up front, so the first link opens at once and the sheet can start part way up.
        String provider = CustomTabsClient.getPackageName(getContext(), null);
        if (provider == null) return;
        connection = new CustomTabsServiceConnection() {
            @Override
            public void onCustomTabsServiceConnected(@NonNull ComponentName name, @NonNull CustomTabsClient bound) {
                client = bound;
                client.warmup(0);
                session = client.newSession(null);
            }

            @Override
            public void onServiceDisconnected(ComponentName name) {
                client = null;
                session = null;
            }
        };
        try {
            CustomTabsClient.bindCustomTabsService(getContext(), provider, connection);
        } catch (SecurityException ignored) {
            connection = null;
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (connection != null) {
            try {
                getContext().unbindService(connection);
            } catch (IllegalArgumentException ignored) {
                // Already gone.
            }
        }
    }

    // Warms the page up when a link is pressed, before the finger lifts.
    @PluginMethod
    public void prepare(PluginCall call) {
        String url = call.getString("url");
        if (session != null && isWeb(url)) session.mayLaunchUrl(Uri.parse(url), null, null);
        call.resolve();
    }

    @PluginMethod
    public void open(PluginCall call) {
        String url = call.getString("url");
        if (!isWeb(url)) {
            call.reject("Not a web link");
            return;
        }
        Uri uri = Uri.parse(url);
        JSObject result = new JSObject();
        if (CustomTabsClient.getPackageName(getContext(), null) == null) {
            // No browser with Custom Tabs: hand the link to whatever opens web links.
            try {
                getActivity().startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE));
                result.put("opened", "browser");
            } catch (ActivityNotFoundException e) {
                result.put("opened", "none");
            }
            call.resolve(result);
            return;
        }
        CustomTabColorSchemeParams light = new CustomTabColorSchemeParams.Builder()
            .setToolbarColor(PAPER)
            .setNavigationBarColor(PAPER)
            .setNavigationBarDividerColor(Color.argb(20, 31, 29, 26))
            .build();
        CustomTabColorSchemeParams dark = new CustomTabColorSchemeParams.Builder()
            .setToolbarColor(INK)
            .setNavigationBarColor(INK)
            .build();
        CustomTabsIntent.Builder builder = session != null ? new CustomTabsIntent.Builder(session) : new CustomTabsIntent.Builder();
        builder
            .setDefaultColorSchemeParams(light)
            .setColorSchemeParams(CustomTabsIntent.COLOR_SCHEME_DARK, dark)
            .setShowTitle(true)
            .setShareState(CustomTabsIntent.SHARE_STATE_ON)
            .setUrlBarHidingEnabled(true)
            .setBookmarksButtonEnabled(false)
            .setDownloadButtonEnabled(false)
            .setStartAnimations(getContext(), R.anim.parley_sheet_in, R.anim.parley_stay)
            .setExitAnimations(getContext(), R.anim.parley_stay, R.anim.parley_sheet_out);
        if (session != null) {
            // A sheet two thirds of the way up, pulled up to full height or down to close.
            int height = Math.round(getContext().getResources().getDisplayMetrics().heightPixels * 0.72f);
            builder.setInitialActivityHeightPx(height, CustomTabsIntent.ACTIVITY_HEIGHT_ADJUSTABLE);
            builder.setToolbarCornerRadiusDp(16);
        }
        CustomTabsIntent tab = builder.build();
        tab.intent.putExtra(Intent.EXTRA_REFERRER, Uri.parse("android-app://" + getContext().getPackageName()));
        try {
            if (session != null) {
                // A partial tab has to be started for a result, so the browser can show it over Parley.
                tab.intent.setData(uri);
                getActivity().startActivityForResult(tab.intent, 0x7AB);
            } else {
                tab.launchUrl(getActivity(), uri);
            }
            result.put("opened", "tab");
        } catch (ActivityNotFoundException e) {
            result.put("opened", "none");
        }
        call.resolve(result);
    }

    // Hands a link to the phone's own browser, out of Parley (the link sheet's "Open in browser"). The same intent open() uses
    // when no browser offers Custom Tabs.
    @PluginMethod
    public void external(PluginCall call) {
        String url = call.getString("url");
        if (!isWeb(url)) {
            call.reject("Not a web link");
            return;
        }
        JSObject result = new JSObject();
        try {
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE));
            result.put("opened", "browser");
        } catch (ActivityNotFoundException e) {
            result.put("opened", "none");
        }
        call.resolve(result);
    }

    // Whether a browser on the phone can show links inside Parley.
    @PluginMethod
    public void available(PluginCall call) {
        JSObject result = new JSObject();
        result.put("tabs", CustomTabsClient.getPackageName(getContext(), null) != null);
        call.resolve(result);
    }

    private static boolean isWeb(String url) {
        return url != null && (url.startsWith("https://") || url.startsWith("http://"));
    }
}
