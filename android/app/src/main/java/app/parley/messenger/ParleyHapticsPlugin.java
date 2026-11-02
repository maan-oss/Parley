package app.parley.messenger;

import android.os.Build;
import android.view.HapticFeedbackConstants;
import android.view.View;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Taps you can feel, from the phone's haptic engine rather than its vibration motor: the crisp effects Android's own
// controls use, following the person's system setting for touch feedback. lib/haptics.ts names five kinds (selection,
// light, success, warning, rigid) and sends each here in the app; longer patterns (a ringing call, a notification) still
// vibrate. The older names (tick, click, press, confirm) stay for pages of an earlier build.
@CapacitorPlugin(name = "ParleyHaptics")
public class ParleyHapticsPlugin extends Plugin {

    private static final boolean ELEVEN = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R;
    private static final boolean FOURTEEN = Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE;

    @PluginMethod
    public void perform(PluginCall call) {
        String kind = call.getString("kind", "selection");
        View view = getBridge().getWebView();
        int constant;
        switch (kind) {
            // A choice moving on: the lightest tick there is, the one a slider gives between its steps.
            case "selection":
            case "tick":
                constant = FOURTEEN ? HapticFeedbackConstants.SEGMENT_TICK : HapticFeedbackConstants.CLOCK_TICK;
                break;
            // Send, a menu opening: the click of a key.
            case "light":
            case "click":
                constant = HapticFeedbackConstants.VIRTUAL_KEY;
                break;
            // Done: Android's confirm (a click with a short tail), or a key's click before Android 11.
            case "success":
            case "confirm":
                constant = ELEVEN ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.VIRTUAL_KEY;
                break;
            // Can't be taken back, or wrong: Android's reject (a double knock), or a long press before Android 11.
            case "warning":
                constant = ELEVEN ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS;
                break;
            // A recording starting or stopping: the heavy click of a long press.
            case "rigid":
            case "press":
                constant = HapticFeedbackConstants.LONG_PRESS;
                break;
            default:
                constant = HapticFeedbackConstants.CLOCK_TICK;
                break;
        }
        view.post(() -> view.performHapticFeedback(constant));
        call.resolve();
    }
}
