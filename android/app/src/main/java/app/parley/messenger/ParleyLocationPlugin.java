package app.parley.messenger;

import android.Manifest;
import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import androidx.annotation.Nullable;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.util.PermissionHelper;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

// The page's side of a live location kept going in the background (ParleyLocationService): start, update and stop, with
// what the notification says; the permissions; and the events back. "position" is each new position (the page seals and
// sends it), "arrived" a share that came within reach of its destination, "stop" the notification's Stop, and "open" a tap
// on the notification, with the chat it is for. pending() hands over what the page missed while it wasn't running.
// lib/native/location-service.ts is the page's end.
//
// Location all the time (ACCESS_BACKGROUND_LOCATION) is asked for only when the page asks, which it does only before a long
// share (8 hours, or until arriving), after saying why. Before Android 10 there is no such permission: location while in
// use already covers it.
@CapacitorPlugin(
        name = "ParleyLocation",
        permissions = {
            @Permission(alias = "location", strings = { Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION }),
            @Permission(alias = "background", strings = { Manifest.permission.ACCESS_BACKGROUND_LOCATION })
        })
public class ParleyLocationPlugin extends Plugin {
    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    // The plugin of the web view that is loaded now: the page the service hands its positions to.
    @Nullable static volatile ParleyLocationPlugin active;

    @Override
    public void load() {
        active = this;
        MAIN.post(ParleyLocationService::pageChanged);
        if (getActivity() != null) take(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        take(intent);
    }

    // The screen went, and the page with it: the service keeps the newest position for when it comes back.
    @Override
    protected void handleOnDestroy() {
        if (active == this) active = null;
        MAIN.post(ParleyLocationService::pageChanged);
    }

    @PluginMethod
    public void permissions(PluginCall call) {
        JSObject result = new JSObject();
        result.put("location", getPermissionState("location").toString());
        result.put("background", background().toString());
        call.resolve(result);
    }

    @PluginMethod
    public void requestBackground(PluginCall call) {
        if (background() == PermissionState.GRANTED || getPermissionState("location") != PermissionState.GRANTED) {
            // Android asks for location all the time only once location while in use is allowed.
            answerBackground(call);
            return;
        }
        requestPermissionForAlias("background", call, "backgroundAnswered");
    }

    @PermissionCallback
    private void backgroundAnswered(PluginCall call) {
        answerBackground(call);
    }

    private void answerBackground(PluginCall call) {
        JSObject result = new JSObject();
        result.put("background", background().toString());
        call.resolve(result);
    }

    private PermissionState background() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return getPermissionState("location");
        // A build without location all the time in its manifest (the Play build) never asks for it: the page then shares
        // without the step that explains it.
        if (!PermissionHelper.hasDefinedPermission(getContext(), Manifest.permission.ACCESS_BACKGROUND_LOCATION)) return PermissionState.DENIED;
        return getPermissionState("background");
    }

    @PluginMethod
    public void start(PluginCall call) {
        ParleyLocationService.Info info = ParleyLocationService.Info.from(call.getData());
        if (info == null) {
            call.reject("No shares", "invalid");
            return;
        }
        MAIN.post(() -> {
            JSObject result = new JSObject();
            result.put("started", ParleyLocationService.show(getContext(), info));
            call.resolve(result);
        });
    }

    @PluginMethod
    public void update(PluginCall call) {
        ParleyLocationService.Info info = ParleyLocationService.Info.from(call.getData());
        MAIN.post(() -> {
            if (info != null) ParleyLocationService.show(getContext(), info);
            call.resolve();
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        MAIN.post(() -> {
            ParleyLocationService.end(getContext());
            call.resolve();
        });
    }

    @PluginMethod
    public void pending(PluginCall call) {
        MAIN.post(() -> call.resolve(ParleyLocationService.takePending(getContext())));
    }

    // Sends an event to the page. False when nothing there listens for it (no page, or no share going on in it).
    static boolean emit(String event, JSObject data) {
        ParleyLocationPlugin plugin = active;
        if (plugin == null || !plugin.hasListeners(event)) return false;
        plugin.notifyListeners(event, data);
        return true;
    }

    // A tap on the notification opens the chat it is for. Kept until the page listens: on a cold start it isn't running yet.
    private void take(@Nullable Intent intent) {
        if (intent == null) return;
        String chat = intent.getStringExtra(ParleyLocationService.EXTRA_CHAT);
        if (chat == null) return;
        intent.removeExtra(ParleyLocationService.EXTRA_CHAT);
        if (chat.isEmpty()) return;
        JSObject data = new JSObject();
        data.put("chatId", chat);
        notifyListeners("open", data, true);
    }
}
