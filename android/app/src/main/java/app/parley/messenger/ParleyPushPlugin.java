package app.parley.messenger;

import android.content.Intent;
import androidx.annotation.Nullable;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// The web app's side of sealed alerts (components/parley/native-push.tsx): setSealKey keeps the key this install's alerts are
// sealed with (PushSeal), and "open" says an alert the app drew itself (MessageNotice) was tapped, with the page it names.
// Kept until the web app listens, so a tap that started Parley isn't lost.
@CapacitorPlugin(name = "ParleyPush")
public class ParleyPushPlugin extends Plugin {
    @Override
    public void load() {
        if (getActivity() != null) take(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        take(intent);
    }

    @PluginMethod
    public void setSealKey(PluginCall call) {
        String key = call.getString("key", "");
        if (key == null || key.length() != 44) {
            call.reject("bad key");
            return;
        }
        PushSeal.setKey(getContext(), key);
        call.resolve();
    }

    private void take(@Nullable Intent intent) {
        if (intent == null) return;
        String url = intent.getStringExtra(MessageNotice.EXTRA_URL);
        if (url == null || url.isEmpty()) return;
        intent.removeExtra(MessageNotice.EXTRA_URL);
        JSObject data = new JSObject();
        data.put("url", url);
        notifyListeners("open", data, true);
    }
}
