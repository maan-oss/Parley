package app.parley.messenger;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    // Whether the app is on screen. A call that rings meanwhile is shown by the web app, not by the full-screen ring.
    static volatile boolean foreground;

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
