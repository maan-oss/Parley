package app.parley.messenger;

import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Shader;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import androidx.annotation.Nullable;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// The web app's side of a call kept going in the background (ParleyCallService): start, update and stop, with what the
// notification shows, and the events back from it. "mute" (the state wanted) and "hangUp" are the notification's buttons,
// and picture in picture's, and a car's or a headset's keys through the phone's call system (ParleyTelecom); "open" is a
// tap on the notification, and "hold" says a phone call on the mobile network has started or ended. "answer" and
// "decline" carry the full-screen ring's choice (IncomingCallActivity), or a headset's, for the call whose tag they name,
// so the web app answers that call by itself, or turns it down, instead of ringing again. "pip" says the app went into
// picture in picture or came out of it (MainActivity), and pip() enters it now. lib/native/call-service.ts is the web
// app's end.
@CapacitorPlugin(name = "ParleyCall")
public class ParleyCallPlugin extends Plugin {
    static final String EXTRA_ANSWER = "app.parley.messenger.call.ANSWER";
    // The largest the caller's photo is kept at. The web app sends a small one already.
    private static final int PHOTO_PX = 256;
    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    // The plugin of the web view that is loaded now.
    @Nullable static volatile ParleyCallPlugin active;
    // The photo of the call going on, kept while the web app sends updates without one.
    @Nullable private Bitmap photo;

    @Override
    public void load() {
        active = this;
        // Opened by the ring's Accept from a closed app: the answer waits until the web app listens.
        if (getActivity() != null) take(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        take(intent);
    }

    // Parley is in view: the moment Android allows a call's service to start, or to take the microphone and camera again.
    @Override
    protected void handleOnResume() {
        MAIN.post(() -> ParleyCallService.resume(getContext()));
    }

    // The screen went, and the web view with it: so did any call it had.
    @Override
    protected void handleOnDestroy() {
        if (active == this) active = null;
        MAIN.post(() -> ParleyCallService.end(getContext()));
    }

    @PluginMethod
    public void start(PluginCall call) {
        ParleyCallService.Info info = read(call);
        MAIN.post(() -> {
            JSObject result = new JSObject();
            result.put("started", ParleyCallService.show(getContext(), info, true));
            call.resolve(result);
        });
    }

    @PluginMethod
    public void update(PluginCall call) {
        ParleyCallService.Info info = read(call);
        MAIN.post(() -> {
            ParleyCallService.show(getContext(), info, false);
            call.resolve();
        });
    }

    // A call that rang here stopped ringing without being answered on this phone: turned down or missed in the web app,
    // or answered on another device. The full-screen ring goes, and the phone's call system lets go of it, so a headset
    // stops ringing too.
    @PluginMethod
    public void dismiss(PluginCall call) {
        String tag = call.getString("tag", "");
        MAIN.post(() -> {
            if (tag != null && !tag.isEmpty()) {
                CallRing.stop(getContext(), tag);
                ParleyTelecom.declined(tag);
            }
            call.resolve();
        });
    }

    // The call's ••• menu: picture in picture now, as leaving the app does during a video call (MainActivity).
    @PluginMethod
    public void pip(PluginCall call) {
        MAIN.post(() -> {
            JSObject result = new JSObject();
            result.put("entered", MainActivity.enterPipNow());
            call.resolve(result);
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        photo = null;
        MAIN.post(() -> {
            ParleyCallService.end(getContext());
            call.resolve();
        });
    }

    // Sends an event to the web app. False when nothing there listens for it (no web app, or no call going on in it).
    static boolean emit(String event, JSObject data) {
        ParleyCallPlugin plugin = active;
        if (plugin == null || !plugin.hasListeners(event)) return false;
        plugin.notifyListeners(event, data);
        return true;
    }

    // The ring was turned down on the full-screen ring: the web app, if it's running, turns the call down too, so the
    // caller isn't left ringing. (A closed app can't; the call then rings out on the caller's side.)
    static void declined(String tag) {
        JSObject data = new JSObject();
        data.put("tag", tag);
        emit("decline", data);
    }

    // Answered from a headset, a car or a watch (ParleyTelecom): a running web app answers the call itself, as it does for
    // the ring's Accept. False when no web app listens; Parley is then opened with the answer.
    static boolean answer(String tag) {
        JSObject data = new JSObject();
        data.put("tag", tag);
        return emit("answer", data);
    }

    private void take(@Nullable Intent intent) {
        if (intent == null) return;
        if (intent.getBooleanExtra(ParleyCallService.EXTRA_OPEN, false)) {
            intent.removeExtra(ParleyCallService.EXTRA_OPEN);
            notifyListeners("open", new JSObject());
        }
        String tag = intent.getStringExtra(EXTRA_ANSWER);
        if (tag != null && !tag.isEmpty()) {
            intent.removeExtra(EXTRA_ANSWER);
            JSObject data = new JSObject();
            data.put("tag", tag);
            // Kept until the web app listens: on a cold start it isn't running yet.
            notifyListeners("answer", data, true);
        }
    }

    private ParleyCallService.Info read(PluginCall call) {
        JSObject labels = call.getObject("labels", new JSObject());
        String encoded = call.getString("photo");
        // A photo only comes with a change of call or picture; "" takes it away.
        if (encoded != null) photo = encoded.isEmpty() ? null : decode(encoded);
        long startedAt = call.getData().optLong("startedAt", 0);
        String tag = call.getString("tag", "");
        return new ParleyCallService.Info(
                call.getString("name", ""),
                photo,
                Boolean.TRUE.equals(call.getBoolean("video", false)),
                Boolean.TRUE.equals(call.getBoolean("camera", false)),
                Boolean.TRUE.equals(call.getBoolean("muted", false)),
                Math.max(0, startedAt),
                call.getString("status", ""),
                labels != null ? labels.getString("mute") : null,
                labels != null ? labels.getString("unmute") : null,
                labels != null ? labels.getString("channel") : null,
                labels != null ? labels.getString("hangUp") : null,
                tag != null ? tag : "",
                "active".equals(call.getString("phase", "")),
                (float) call.getData().optDouble("pip", 0),
                !Boolean.FALSE.equals(call.getBoolean("telecom", true)));
    }

    // The photo as a circle, as Android draws a caller (older versions show the picture as it is).
    @Nullable
    private static Bitmap decode(String encoded) {
        try {
            byte[] bytes = Base64.decode(encoded, Base64.DEFAULT);
            Bitmap source = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
            if (source == null) return null;
            int side = Math.min(PHOTO_PX, Math.min(source.getWidth(), source.getHeight()));
            Bitmap square = Bitmap.createBitmap(side, side, Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(square);
            Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
            BitmapShader shader = new BitmapShader(source, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
            float scale = (float) side / Math.min(source.getWidth(), source.getHeight());
            android.graphics.Matrix matrix = new android.graphics.Matrix();
            matrix.setScale(scale, scale);
            matrix.postTranslate((side - source.getWidth() * scale) / 2f, (side - source.getHeight() * scale) / 2f);
            shader.setLocalMatrix(matrix);
            paint.setShader(shader);
            canvas.drawCircle(side / 2f, side / 2f, side / 2f, paint);
            source.recycle();
            return square;
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
