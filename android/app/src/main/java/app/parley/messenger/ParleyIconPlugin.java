package app.parley.messenger;

import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Arrays;
import java.util.List;

// The app's icon on the home screen, as the person chose it among Parley Plus's (Settings, App icon; lib/plus-icon.ts).
// Each icon is an entry of its own in AndroidManifest.xml (an activity-alias of MainActivity), and only the chosen one is
// turned on. Android may close an app whose entry changes while it is open, so the change waits until Parley is left (onStop)
// and is made then, the new entry turned on before the old one is turned off so there is always one.
@CapacitorPlugin(name = "ParleyIcon")
public class ParleyIconPlugin extends Plugin {

    static final List<String> ICONS = Arrays.asList(
        "default", "gloss", "glitter", "clay", "neon", "nebula", "candy", "velvet", "sunset", "outline", "mono", "tide", "ember", "dusk", "rose", "fern"
    );
    private static final String PREFS = "parley_icon";

    private static ComponentName entry(Context context, String id) {
        return new ComponentName(context.getPackageName(), "app.parley.messenger.Icon" + Character.toUpperCase(id.charAt(0)) + id.substring(1));
    }

    // The icon whose entry is on now.
    static String current(Context context) {
        PackageManager pm = context.getPackageManager();
        for (String id : ICONS) {
            int state = pm.getComponentEnabledSetting(entry(context, id));
            boolean on = state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED || (state == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && id.equals("default"));
            if (on) return id;
        }
        return "default";
    }

    @PluginMethod
    public void set(PluginCall call) {
        String id = call.getString("icon", "default");
        if (!ICONS.contains(id)) id = "default";
        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (id.equals(current(context))) prefs.edit().remove("pending").apply();
        else prefs.edit().putString("pending", id).apply();
        if (!MainActivity.foreground) applyPending(context);
        JSObject ret = new JSObject();
        ret.put("icon", id);
        call.resolve(ret);
    }

    @PluginMethod
    public void get(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("icon", current(getContext()));
        call.resolve(ret);
    }

    // Parley was left: the icon chosen meanwhile, if any, becomes the home screen's.
    static void applyPending(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String id = prefs.getString("pending", null);
        if (id == null) return;
        prefs.edit().remove("pending").apply();
        if (!ICONS.contains(id) || id.equals(current(context))) return;
        PackageManager pm = context.getPackageManager();
        try {
            pm.setComponentEnabledSetting(entry(context, id), PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
            for (String other : ICONS) {
                if (other.equals(id)) continue;
                pm.setComponentEnabledSetting(entry(context, other), PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
            }
        } catch (RuntimeException e) {
            // An entry this build doesn't have: the icon stays as it was.
        }
    }
}
