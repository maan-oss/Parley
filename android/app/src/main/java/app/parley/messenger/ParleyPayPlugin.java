package app.parley.messenger;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.List;

// Pay with UPI on a payment card: opens the person's own UPI app on NPCI's upi://pay link, which carries the payee's UPI ID,
// name, the amount and the note. Parley never moves money; the UPI app does the paying, with the person's PIN. The web view
// would pass the link on without saying whether anything could take it, so this looks first (the <queries> entry in
// AndroidManifest.xml lets it see UPI apps on Android 11 and later): no app answers "opened: false" and the card shows its
// QR code instead; one app opens directly; more than one opens the chooser, as WhatsApp's own UPI links do.
@CapacitorPlugin(name = "ParleyPay")
public class ParleyPayPlugin extends Plugin {

    @PluginMethod
    public void openUpi(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !url.startsWith("upi://pay?")) {
            call.reject("Not a UPI payment link");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        PackageManager packages = getContext().getPackageManager();
        List<ResolveInfo> apps;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            apps = packages.queryIntentActivities(intent, PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_DEFAULT_ONLY));
        } else {
            apps = packages.queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY);
        }
        JSObject result = new JSObject();
        result.put("apps", apps.size());
        if (apps.isEmpty() || getActivity() == null) {
            result.put("opened", false);
            call.resolve(result);
            return;
        }
        try {
            if (apps.size() == 1) {
                getActivity().startActivity(intent);
            } else {
                getActivity().startActivity(Intent.createChooser(intent, call.getString("title", "Pay with")));
            }
            result.put("opened", true);
        } catch (ActivityNotFoundException e) {
            result.put("opened", false);
        }
        call.resolve(result);
    }
}
