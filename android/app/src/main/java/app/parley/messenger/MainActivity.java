package app.parley.messenger;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import androidx.core.content.IntentCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;

public class MainActivity extends BridgeActivity {
    // Whether the app is on screen. A call that rings meanwhile is shown by the web app, not by the full-screen ring.
    static volatile boolean foreground;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Before the bridge starts, so the plugin is part of it.
        registerPlugin(ParleyFilesPlugin.class);
        registerPlugin(ParleyAudioPlugin.class);
        registerPlugin(ParleyPayPlugin.class);
        registerPlugin(ParleyCallPlugin.class);
        registerPlugin(ParleyBrowserPlugin.class);
        registerPlugin(ParleyHapticsPlugin.class);
        registerPlugin(ParleyTranslatePlugin.class);
        registerPlugin(ParleySpeechPlugin.class);
        registerPlugin(ParleyNetworkPlugin.class);
        registerPlugin(ParleyLocationPlugin.class);
        super.onCreate(savedInstanceState);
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
}
