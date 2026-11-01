package app.parley.messenger;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.NetworkInfo;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Which network the phone is on, for media auto-download (lib/native/network.ts): mobile data or not, and whether it is
// roaming, which no web page can tell. It follows the network Android sends the app's traffic over, and says "change" to the
// page whenever that network, or what it can do, changes. ACCESS_NETWORK_STATE is already in the manifest for calls.
@CapacitorPlugin(name = "ParleyNetwork")
public class ParleyNetworkPlugin extends Plugin {
    private ConnectivityManager.NetworkCallback callback;

    @Override
    public void load() {
        ConnectivityManager cm = manager();
        if (cm == null) return;
        callback = new ConnectivityManager.NetworkCallback() {
            @Override
            public void onCapabilitiesChanged(Network network, NetworkCapabilities caps) {
                tell(describe(caps));
            }

            @Override
            public void onLost(Network network) {
                tell(describe(null));
            }
        };
        try {
            cm.registerDefaultNetworkCallback(callback);
        } catch (RuntimeException e) {
            // Android refused the callback (too many registered): the page still asks with status() when it starts.
            callback = null;
        }
    }

    @PluginMethod
    public void status(PluginCall call) {
        ConnectivityManager cm = manager();
        NetworkCapabilities caps = null;
        if (cm != null) {
            Network active = cm.getActiveNetwork();
            if (active != null) caps = cm.getNetworkCapabilities(active);
        }
        call.resolve(describe(caps));
    }

    @Override
    protected void handleOnDestroy() {
        ConnectivityManager cm = manager();
        if (cm != null && callback != null) {
            try {
                cm.unregisterNetworkCallback(callback);
            } catch (RuntimeException ignored) {
                // Already gone.
            }
        }
        callback = null;
    }

    // The callback runs on Android's own network thread; the page is told from the main thread, where the bridge expects it.
    private void tell(JSObject status) {
        getBridge().executeOnMainThread(() -> notifyListeners("change", status));
    }

    private ConnectivityManager manager() {
        return (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
    }

    private JSObject describe(NetworkCapabilities caps) {
        boolean cellular = caps != null && caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR);
        JSObject out = new JSObject();
        out.put("cellular", cellular);
        out.put("roaming", cellular && roaming(caps));
        return out;
    }

    // Android 9 and later say it on the network itself. Before that, only the older network info does.
    @SuppressWarnings("deprecation")
    private boolean roaming(NetworkCapabilities caps) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) return !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_ROAMING);
        ConnectivityManager cm = manager();
        NetworkInfo info = cm != null ? cm.getActiveNetworkInfo() : null;
        return info != null && info.isRoaming();
    }
}
