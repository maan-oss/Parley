package app.parley.messenger;

import android.Manifest;
import android.content.Context;
import android.os.Build;
import android.telephony.SubscriptionInfo;
import android.telephony.SubscriptionManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.List;

// The SIMs and eSIMs in the phone, so the web app can check the one an account is tied to is still there (India's
// SIM-binding rule, which counts eSIMs too). Each is told by its subscription id, which stays the same for that SIM on this
// phone, with its slot, whether it is an eSIM, and its carrier. No web page can see any of this. Reading the list needs
// READ_PHONE_STATE, asked for only when the page calls request().
@CapacitorPlugin(
        name = "ParleySim",
        permissions = {
            @Permission(alias = "phone", strings = { Manifest.permission.READ_PHONE_STATE })
        })
public class ParleySimPlugin extends Plugin {

    @PluginMethod
    public void status(PluginCall call) {
        call.resolve(describe());
    }

    @PluginMethod
    public void request(PluginCall call) {
        if (getPermissionState("phone") == PermissionState.GRANTED) {
            call.resolve(describe());
            return;
        }
        requestPermissionForAlias("phone", call, "phoneAnswered");
    }

    @PermissionCallback
    private void phoneAnswered(PluginCall call) {
        // The page went while Android was asking: there's no one to answer.
        if (call == null) return;
        call.resolve(describe());
    }

    private JSObject describe() {
        PermissionState state = getPermissionState("phone");
        JSObject out = new JSObject();
        out.put("permission", state == PermissionState.GRANTED ? "granted" : state == PermissionState.DENIED ? "denied" : "prompt");
        out.put("sims", state == PermissionState.GRANTED ? sims() : new JSArray());
        return out;
    }

    private JSArray sims() {
        JSArray list = new JSArray();
        SubscriptionManager sm = (SubscriptionManager) getContext().getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE);
        if (sm == null) return list;
        List<SubscriptionInfo> active;
        try {
            active = sm.getActiveSubscriptionInfoList();
        } catch (SecurityException e) {
            // Some phones refuse even with the permission (or it was taken away just now): as good as no SIMs.
            return list;
        }
        // Null when there is no SIM at all.
        if (active == null) return list;
        for (SubscriptionInfo info : active) {
            int id = info.getSubscriptionId();
            if (id == SubscriptionManager.INVALID_SUBSCRIPTION_ID) continue;
            CharSequence carrier = info.getCarrierName();
            JSObject sim = new JSObject();
            sim.put("id", String.valueOf(id));
            sim.put("slot", info.getSimSlotIndex());
            // Android 9 is the first to say whether a SIM is an eSIM; phones before it had none Parley could tell apart.
            sim.put("embedded", Build.VERSION.SDK_INT >= Build.VERSION_CODES.P && info.isEmbedded());
            sim.put("carrier", carrier != null ? String.valueOf(carrier) : "");
            list.put(sim);
        }
        return list;
    }
}
