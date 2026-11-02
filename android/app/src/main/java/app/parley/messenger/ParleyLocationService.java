package app.parley.messenger;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

// A live location share kept going while Parley is in the background or the screen is off, as WhatsApp's is. Android
// stops giving a hidden web page positions (the web view pauses its geolocation) and may close an app it can't see, unless
// a foreground service of the location type says the app is using the location. This is that service, for as long as
// this phone shares: it shows the ongoing notification ("Sharing live location in {chat}", with Stop, and a tap opens the
// chat) and asks the phone for a position about every 10 seconds.
//
// It never sends a position anywhere. Each one goes to the web page (ParleyLocationPlugin's "position" event), which seals
// it with the share's key and sends it, exactly as in a browser. While this service holds the process the web view keeps
// running the page, its timers slowed, so the page gets each position as an event. Each one also holds the processor awake
// for a few seconds, long enough for the page to seal and send it. In case the page isn't running when a position comes
// (Android closed the screen, or the person swiped Parley away), the newest one is kept here, along with any arrival and a
// Stop from the notification, and the page takes them when it next runs (pending).
//
// "Until I arrive": a share with a destination stops once a position is within `radius` metres of it. The page normally
// sees that first; this service checks too, so a share still stops on arrival while the page isn't running, and the page
// posts the arrival note with the time it happened when it runs again.
//
// Android lets an app start a location service like this only while one of its screens is in view, unless the person has
// allowed location all the time (ACCESS_BACKGROUND_LOCATION). The page starts it as the person shares. If Android closes
// the app during a long share it restarts this service by itself (START_STICKY); with location allowed all the time it
// carries on as above, and without it Android refuses, the service stops, and the page starts it again when Parley opens.
public class ParleyLocationService extends Service implements LocationListener {
    static final String CHANNEL = "live_location";
    static final int NOTIFICATION_ID = 4431;
    static final String ACTION_STOP = "app.parley.messenger.location.STOP";
    static final String EXTRA_CHAT = "app.parley.messenger.location.CHAT";
    private static final String PREFS = "parley_live_location";
    private static final String KEY_INFO = "info";
    private static final String KEY_POSITION = "position";
    private static final String KEY_STOPPED = "stopped";
    private static final String KEY_ARRIVED = "arrived";
    // How often the phone is asked for a position while the page is there to send it (it sends one about every 15 seconds
    // at most), and while it isn't, when only the newest one and an arrival are kept.
    private static final long EVERY_MS = 10_000;
    private static final long EVERY_UNSEEN_MS = 60_000;
    // Long enough for the page to seal a position and send it before the processor may sleep again.
    private static final long HOLD_MS = 10_000;
    // A position from the other provider that is rougher than the last one is skipped, unless the last one is this old.
    private static final long STALE_MS = 30_000;

    static final class Share {
        final String id;
        final String chatId;
        final long until;
        final boolean hasDest;
        final double lat;
        final double lng;

        Share(String id, String chatId, long until, boolean hasDest, double lat, double lng) {
            this.id = id;
            this.chatId = chatId;
            this.until = until;
            this.hasDest = hasDest;
            this.lat = lat;
            this.lng = lng;
        }
    }

    // What the page last said: the shares, and the notification's words in the person's language. Replaced whole.
    static final class Info {
        final List<Share> shares;
        final String title;
        final String text;
        final String hidden;
        final String stop;
        final String channel;
        final String paused;
        final double radius;
        final double accuracy;

        Info(List<Share> shares, String title, String text, String hidden, String stop, String channel, String paused, double radius, double accuracy) {
            this.shares = Collections.unmodifiableList(shares);
            this.title = title;
            this.text = text;
            this.hidden = hidden;
            this.stop = stop;
            this.channel = channel;
            this.paused = paused;
            this.radius = radius;
            this.accuracy = accuracy;
        }

        @Nullable
        static Info from(@Nullable JSONObject o) {
            if (o == null) return null;
            JSONArray list = o.optJSONArray("shares");
            List<Share> shares = new ArrayList<>();
            if (list != null) {
                for (int i = 0; i < list.length(); i++) {
                    JSONObject s = list.optJSONObject(i);
                    if (s == null) continue;
                    String id = s.optString("id", "");
                    if (id.isEmpty()) continue;
                    JSONObject dest = s.optJSONObject("dest");
                    boolean hasDest = dest != null && dest.has("lat") && dest.has("lng");
                    shares.add(new Share(id, s.optString("chatId", ""), s.optLong("until", 0), hasDest, hasDest ? dest.optDouble("lat") : 0, hasDest ? dest.optDouble("lng") : 0));
                }
            }
            return new Info(
                    shares,
                    o.optString("title", ""),
                    o.optString("text", ""),
                    o.optString("hidden", ""),
                    o.optString("stop", ""),
                    o.optString("channel", ""),
                    o.optString("paused", ""),
                    o.optDouble("radius", 150),
                    o.optDouble("accuracy", 250));
        }

        JSObject toJson() {
            JSArray list = new JSArray();
            for (Share s : shares) {
                JSObject one = new JSObject();
                one.put("id", s.id);
                one.put("chatId", s.chatId);
                one.put("until", s.until);
                if (s.hasDest) {
                    JSObject dest = new JSObject();
                    dest.put("lat", s.lat);
                    dest.put("lng", s.lng);
                    one.put("dest", dest);
                }
                list.put(one);
            }
            JSObject o = new JSObject();
            o.put("shares", list);
            o.put("title", title);
            o.put("text", text);
            o.put("hidden", hidden);
            o.put("stop", stop);
            o.put("channel", channel);
            o.put("paused", paused);
            o.put("radius", radius);
            o.put("accuracy", accuracy);
            return o;
        }

        // The shares still running at `now`, without `gone` (one that has arrived).
        Info keeping(long now, @Nullable String gone) {
            List<Share> kept = new ArrayList<>();
            for (Share s : shares) if (s.until > now && !s.id.equals(gone)) kept.add(s);
            return kept.size() == shares.size() ? this : new Info(kept, title, text, hidden, stop, channel, paused, radius, accuracy);
        }

        long soonest() {
            long at = Long.MAX_VALUE;
            for (Share s : shares) at = Math.min(at, s.until);
            return at;
        }
    }

    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    // Read and changed on the main thread only.
    @Nullable private static Info info;
    @Nullable private static ParleyLocationService running;

    @Nullable private PowerManager.WakeLock wake;
    @Nullable private Location latest;
    // The interval the phone was last asked for, or 0 while not listening.
    private long listeningEvery;
    // The list changed by an arrival since it was last kept.
    private boolean savedChanged;
    private final Runnable expire = this::expire;

    // ----- Called by the plugin and the notification, on the main thread -----

    // The shares as the page says they are now. Starts the service if it isn't running; false when Android refused.
    static boolean show(Context context, Info next) {
        info = next;
        prefs(context).edit().putString(KEY_INFO, next.toJson().toString()).apply();
        if (running != null) {
            running.refresh();
            return true;
        }
        return start(context);
    }

    // No share is left on this phone.
    static void end(Context context) {
        info = null;
        prefs(context).edit().remove(KEY_INFO).remove(KEY_POSITION).apply();
        if (running != null) running.finish();
        else context.stopService(new Intent(context, ParleyLocationService.class));
    }

    // Stop on the notification: the page stops every share of this phone. A page that isn't running is told when it next
    // runs (pending), and the service stops now either way.
    static void stopFromNotification(Context context) {
        prefs(context).edit().putBoolean(KEY_STOPPED, !ParleyLocationPlugin.emit("stop", new JSObject())).apply();
        end(context);
    }

    // The page came or went: the notification says whether sharing goes on, and the phone is asked for positions as often
    // as that needs.
    static void pageChanged() {
        if (running == null) return;
        running.refresh();
        running.listen();
    }

    // What the page missed while it wasn't running, handed over once.
    static JSObject takePending(Context context) {
        SharedPreferences p = prefs(context);
        JSObject out = new JSObject();
        String position = p.getString(KEY_POSITION, null);
        if (position != null) {
            try {
                out.put("position", new JSObject(position));
            } catch (JSONException e) {
                // Left out.
            }
        }
        out.put("stopped", p.getBoolean(KEY_STOPPED, false));
        JSArray arrived = new JSArray();
        try {
            JSONArray kept = new JSONArray(p.getString(KEY_ARRIVED, "[]"));
            for (int i = 0; i < kept.length(); i++) arrived.put(kept.get(i));
        } catch (JSONException e) {
            // None.
        }
        out.put("arrived", arrived);
        p.edit().remove(KEY_POSITION).remove(KEY_STOPPED).remove(KEY_ARRIVED).apply();
        return out;
    }

    private static boolean start(Context context) {
        try {
            ContextCompat.startForegroundService(context, new Intent(context, ParleyLocationService.class));
            return true;
        } catch (IllegalStateException | SecurityException e) {
            // Android 12 and later refuse while Parley is out of view: the page asks again with its next position.
            return false;
        }
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    // ----- The service -----

    @Override
    public void onCreate() {
        super.onCreate();
        running = this;
        PowerManager power = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (power != null) {
            wake = power.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "parley:live-location");
            wake.setReferenceCounted(false);
        }
    }

    @Override
    public int onStartCommand(@Nullable Intent intent, int flags, int startId) {
        running = this;
        // Restarted by Android after it closed the app: the shares come back from what was kept.
        if (info == null) {
            try {
                info = Info.from(new JSONObject(prefs(this).getString(KEY_INFO, "{}")));
            } catch (JSONException e) {
                info = null;
            }
        }
        if (info != null) info = info.keeping(System.currentTimeMillis(), null);
        // Android needs startForeground within seconds of startForegroundService, even when there is nothing left to share,
        // so the notification goes up first and comes down again if nothing wants it.
        if (!promote()) return START_NOT_STICKY;
        if (info == null || info.shares.isEmpty()) {
            finish();
            return START_NOT_STICKY;
        }
        listen();
        schedule();
        return START_STICKY;
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onDestroy() {
        if (running == this) running = null;
        MAIN.removeCallbacks(expire);
        unlisten();
        if (wake != null && wake.isHeld()) wake.release();
        wake = null;
        super.onDestroy();
    }

    // The notification as the service's own, of the location type. Android 14 and later refuse it without a location
    // permission the app can use now; the service then stops, and the page starts it again when Parley is next in view.
    private boolean promote() {
        int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ? ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION : 0;
        try {
            ServiceCompat.startForeground(this, NOTIFICATION_ID, build(), type);
            return true;
        } catch (RuntimeException e) {
            // SecurityException, or ForegroundServiceStartNotAllowedException when started from the background.
            if (running == this) running = null;
            stopSelf();
            return false;
        }
    }

    private void refresh() {
        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        try {
            if (manager != null) manager.notify(NOTIFICATION_ID, build());
        } catch (RuntimeException e) {
            // Left as it was.
        }
        schedule();
    }

    private void finish() {
        if (running == this) running = null;
        MAIN.removeCallbacks(expire);
        unlisten();
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    // Parley's screen was swiped away from the recent apps, and the page with it. The service goes on, keeping the newest
    // position and noticing an arrival less often, and the notification asks to open Parley to keep sharing.
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        super.onTaskRemoved(rootIntent);
        pageChanged();
    }

    // ----- Positions -----

    @SuppressLint("MissingPermission")
    private void listen() {
        long every = ParleyLocationPlugin.active != null ? EVERY_MS : EVERY_UNSEEN_MS;
        if (every == listeningEvery) return;
        if (!granted(Manifest.permission.ACCESS_FINE_LOCATION) && !granted(Manifest.permission.ACCESS_COARSE_LOCATION)) return;
        LocationManager manager = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
        if (manager == null) return;
        unlisten();
        boolean any = false;
        for (String provider : providers(manager)) {
            try {
                manager.requestLocationUpdates(provider, every, 0f, this, Looper.getMainLooper());
                any = true;
            } catch (SecurityException | IllegalArgumentException e) {
                // Not this one.
            }
        }
        if (!any) return;
        listeningEvery = every;
        // The phone's last position, if it is recent, so the page has one at once.
        Location last = null;
        for (String provider : providers(manager)) {
            try {
                Location l = manager.getLastKnownLocation(provider);
                if (l != null && System.currentTimeMillis() - l.getTime() < 2 * 60_000L && (last == null || l.getAccuracy() < last.getAccuracy())) last = l;
            } catch (SecurityException | IllegalArgumentException e) {
                // None from this one.
            }
        }
        if (last != null && latest == null) onLocationChanged(last);
    }

    private void unlisten() {
        if (listeningEvery == 0) return;
        listeningEvery = 0;
        LocationManager manager = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
        if (manager != null) manager.removeUpdates(this);
    }

    // The fused provider where the phone has one (Android 12 and later), else GPS and the network's guess together. GPS is
    // asked of only with the precise location permission, which it needs.
    private List<String> providers(LocationManager manager) {
        List<String> out = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && manager.hasProvider(LocationManager.FUSED_PROVIDER)) {
            out.add(LocationManager.FUSED_PROVIDER);
            return out;
        }
        List<String> all = manager.getAllProviders();
        if (all.contains(LocationManager.GPS_PROVIDER) && granted(Manifest.permission.ACCESS_FINE_LOCATION)) out.add(LocationManager.GPS_PROVIDER);
        if (all.contains(LocationManager.NETWORK_PROVIDER)) out.add(LocationManager.NETWORK_PROVIDER);
        return out;
    }

    // A new position from either provider: kept unless it is rougher than one just had from the other.
    private boolean better(Location next) {
        Location prev = latest;
        if (prev == null) return true;
        if (next.getTime() - prev.getTime() > STALE_MS) return true;
        if (next.getProvider() != null && next.getProvider().equals(prev.getProvider())) return true;
        return next.getAccuracy() <= prev.getAccuracy();
    }

    @Override
    public void onLocationChanged(@NonNull Location location) {
        if (!better(location)) return;
        latest = location;
        if (wake != null) wake.acquire(HOLD_MS);
        long now = System.currentTimeMillis();
        JSObject position = new JSObject();
        position.put("lat", location.getLatitude());
        position.put("lng", location.getLongitude());
        position.put("accuracy", (double) location.getAccuracy());
        position.put("at", now);
        prefs(this).edit().putString(KEY_POSITION, position.toString()).apply();
        ParleyLocationPlugin.emit("position", position);
        if (info == null) return;
        // An arrival: the share leaves this service's list, and the page is told (now, or when it next runs).
        for (Share s : info.shares) {
            if (!s.hasDest || location.getAccuracy() > info.accuracy) continue;
            float[] meters = new float[1];
            Location.distanceBetween(location.getLatitude(), location.getLongitude(), s.lat, s.lng, meters);
            if (meters[0] > info.radius) continue;
            JSObject arrival = new JSObject();
            arrival.put("id", s.id);
            arrival.put("lat", location.getLatitude());
            arrival.put("lng", location.getLongitude());
            arrival.put("accuracy", (double) location.getAccuracy());
            arrival.put("at", now);
            keepArrival(arrival);
            ParleyLocationPlugin.emit("arrived", arrival);
            info = info.keeping(now, s.id);
            savedChanged = true;
            break;
        }
        expire();
    }

    private void keepArrival(JSObject arrival) {
        SharedPreferences p = prefs(this);
        JSONArray kept;
        try {
            kept = new JSONArray(p.getString(KEY_ARRIVED, "[]"));
        } catch (JSONException e) {
            kept = new JSONArray();
        }
        kept.put(arrival);
        p.edit().putString(KEY_ARRIVED, kept.toString()).apply();
    }

    // Shares past their end time leave the list; with none left the service stops.
    private void expire() {
        if (info == null) return;
        Info before = info;
        info = info.keeping(System.currentTimeMillis(), null);
        if (info.shares.isEmpty()) {
            info = null;
            prefs(this).edit().remove(KEY_INFO).apply();
            finish();
            return;
        }
        // Kept for a restart only when it changed (a share ended or arrived), not with every position.
        if (info != before || savedChanged) prefs(this).edit().putString(KEY_INFO, info.toJson().toString()).apply();
        savedChanged = false;
        schedule();
    }

    private void schedule() {
        MAIN.removeCallbacks(expire);
        if (info == null || info.shares.isEmpty()) return;
        MAIN.postDelayed(expire, Math.max(1_000, info.soonest() - System.currentTimeMillis() + 500));
    }

    // Before Android 11 these are not optional, and a listener without them fails when the phone calls them.
    @Override
    @SuppressWarnings("deprecation")
    public void onStatusChanged(String provider, int status, Bundle extras) {}

    @Override
    public void onProviderEnabled(@NonNull String provider) {}

    @Override
    public void onProviderDisabled(@NonNull String provider) {}

    private boolean granted(String permission) {
        return ContextCompat.checkSelfPermission(this, permission) == PackageManager.PERMISSION_GRANTED;
    }

    // ----- The notification -----

    private Notification build() {
        Info now = info;
        ensureChannel(now != null ? now.channel : null);
        String title = now != null && !now.title.isEmpty() ? now.title : getString(R.string.live_location_channel_name);
        // Without the page nothing is sent, and the notification says so rather than that sharing goes on.
        String text = now == null ? "" : ParleyLocationPlugin.active != null ? now.text : now.paused;
        String chat = now != null && !now.shares.isEmpty() ? now.shares.get(0).chatId : "";
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent back = new Intent(this, MainActivity.class)
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra(EXTRA_CHAT, chat);
        PendingIntent open = PendingIntent.getActivity(this, NOTIFICATION_ID, back, flags);
        PendingIntent stop = PendingIntent.getBroadcast(this, NOTIFICATION_ID + 1, new Intent(this, LocationActionReceiver.class).setAction(ACTION_STOP), flags);
        String stopLabel = now != null && !now.stop.isEmpty() ? now.stop : getString(android.R.string.cancel);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_location)
                .setColor(ContextCompat.getColor(this, R.color.call_accent))
                .setContentTitle(title)
                .setContentText(text)
                .setContentIntent(open)
                // Notification.CATEGORY_LOCATION_SHARING, by its value, which older phones simply don't know.
                .setCategory("location_sharing")
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
                .setPublicVersion(publicVersion(now, open))
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setSilent(true)
                .setShowWhen(false)
                .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
                .addAction(new NotificationCompat.Action.Builder(R.drawable.ic_stat_location, stopLabel, stop).build());
        return builder.build();
    }

    // On a locked phone that hides what notifications say: no chat, only that a live location is being shared.
    private Notification publicVersion(@Nullable Info now, PendingIntent open) {
        String title = now != null && !now.hidden.isEmpty() ? now.hidden : getString(R.string.live_location_channel_name);
        return new NotificationCompat.Builder(this, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_location)
                .setColor(ContextCompat.getColor(this, R.color.call_accent))
                .setContentTitle(title)
                .setContentIntent(open)
                .setOngoing(true)
                .setSilent(true)
                .setShowWhen(false)
                .build();
    }

    // The channel in the phone's settings, named in the person's language once the page has said it. Quiet: it only shows
    // that a share is going on.
    private void ensureChannel(@Nullable String name) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        NotificationChannel existing = manager.getNotificationChannel(CHANNEL);
        String label = name != null && !name.isEmpty() ? name : getString(R.string.live_location_channel_name);
        if (existing != null && label.contentEquals(existing.getName())) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL, label, NotificationManager.IMPORTANCE_LOW);
        channel.setSound(null, null);
        channel.enableVibration(false);
        channel.setShowBadge(false);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        manager.createNotificationChannel(channel);
    }
}
