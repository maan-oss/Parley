package app.parley.messenger;

import android.os.Build;
import android.view.HapticFeedbackConstants;
import android.view.View;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Taps you can feel, from the phone's haptic engine rather than its vibration motor: the crisp ticks Android's own
// controls give, following the person's system setting for touch feedback. lib/buzz.ts sends the short buzzes here in the
// app; longer patterns (a ringing call, a notification) still vibrate.
@CapacitorPlugin(name = "ParleyHaptics")
public class ParleyHapticsPlugin extends Plugin {

    @PluginMethod
    public void perform(PluginCall call) {
        String kind = call.getString("kind", "tick");
        View view = getBridge().getWebView();
        int constant;
        switch (kind) {
            case "press":
                constant = HapticFeedbackConstants.LONG_PRESS;
                break;
            case "confirm":
                constant = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.VIRTUAL_KEY;
                break;
            case "click":
                constant = HapticFeedbackConstants.VIRTUAL_KEY;
                break;
            case "tick":
            default:
                constant = Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE ? HapticFeedbackConstants.SEGMENT_TICK : HapticFeedbackConstants.CLOCK_TICK;
                break;
        }
        view.post(() -> view.performHapticFeedback(constant));
        call.resolve();
    }
}
