package app.parley.messenger;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.telephony.PhoneStateListener;
import android.telephony.TelephonyManager;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresApi;
import androidx.core.app.NotificationCompat;
import androidx.core.app.Person;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.drawable.IconCompat;
import com.getcapacitor.JSObject;

// The call going on, kept alive while Parley is in the background or the phone is locked, as WhatsApp's is. Android cuts
// the microphone and the camera of an app it can't see, and may close the app, unless a foreground service says a call is
// using them. This is that service: of the phoneCall and microphone types, and camera while a camera is open. Its
// notification is Android's call style (Android 12 and later; before that a plain notification with the same buttons):
// the name and photo, the call's clock, Mute or Unmute and Hang up, and a tap goes back to the call screen. The web app
// starts it, changes it and stops it through ParleyCallPlugin, and the buttons go back to the web app the same way. While
// it runs, a phone call on the mobile network that takes over the microphone puts this call on hold (the web app is told),
// and afterwards the call's sound goes back where it was. Each change is passed on to the phone's call system
// (ParleyTelecom), where the call is too, and to picture in picture (MainActivity).
//
// Android only lets an app start a service like this while one of its screens is in view (and, from Android 14, use the
// microphone and camera types only then), so the web app starts it while the person places or answers a call. If the phone
// refuses (the screen went off at that moment), the plugin asks again as soon as Parley is back in view.
public class ParleyCallService extends Service {
    static final String CHANNEL = "ongoing_calls";
    static final int NOTIFICATION_ID = 4418;
    static final String ACTION_SHOW = "app.parley.messenger.call.SHOW";
    static final String ACTION_MUTE = "app.parley.messenger.call.MUTE";
    static final String ACTION_HANG_UP = "app.parley.messenger.call.HANG_UP";
    static final String EXTRA_OPEN = "app.parley.messenger.call.OPEN";
    // How long a call answered on the full-screen ring waits for the web app to take it over before the service gives up.
    private static final long PROVISIONAL_MS = 45_000;
    // The longest a call keeps the processor awake; a call is never this long, and the lock is released when it ends.
    private static final long WAKE_MS = 4 * 60 * 60 * 1000L;
    // A moment for the phone app to let go of the sound before the call's route is put back.
    private static final long RESTORE_MS = 600;

    // What the notification shows, as the web app last described it, with what the phone's call system (ParleyTelecom)
    // and picture in picture (MainActivity) need of the call. Replaced whole on every change.
    static final class Info {
        final String name;
        @Nullable final Bitmap photo;
        final boolean video;
        final boolean camera;
        final boolean muted;
        final long startedAt;
        final String status;
        // The Mute and Unmute buttons' words; null until the web app has said them (no Mute button meanwhile).
        @Nullable final String mute;
        @Nullable final String unmute;
        @Nullable final String channel;
        // Hang up's words, for picture in picture's button.
        @Nullable final String hangUp;
        // The ring push's tag of this call ("call-<id>", "group-call-<chat>"), "" while it has none.
        final String tag;
        // The other side answered (dialing until then).
        final boolean active;
        // The shape of the picture that picture in picture shows (width over height), 0 while there's none to show.
        final float pip;
        // The server's switch for Telecom (PARLEY_ANDROID_TELECOM).
        final boolean telecom;

        Info(String name, @Nullable Bitmap photo, boolean video, boolean camera, boolean muted, long startedAt, String status, @Nullable String mute, @Nullable String unmute, @Nullable String channel, @Nullable String hangUp, String tag, boolean active, float pip, boolean telecom) {
            this.name = name;
            this.photo = photo;
            this.video = video;
            this.camera = camera;
            this.muted = muted;
            this.startedAt = startedAt;
            this.status = status;
            this.mute = mute;
            this.unmute = unmute;
            this.channel = channel;
            this.hangUp = hangUp;
            this.tag = tag;
            this.active = active;
            this.pip = pip;
            this.telecom = telecom;
        }

        // Before the web app has said anything: who is calling, from the full-screen ring.
        static Info ringing(String name, String status) {
            return new Info(name, null, false, false, false, 0, status, null, null, null, null, "", false, 0, true);
        }

        Info withMuted(boolean on) {
            return new Info(name, photo, video, camera, on, startedAt, status, mute, unmute, channel, hangUp, tag, active, pip, telecom);
        }
    }

    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    // All of these are read and changed on the main thread only.
    @Nullable private static Info info;
    private static boolean wanted;
    // Started by the full-screen ring's Accept, and not yet taken over by the web app.
    private static boolean provisional;
    @Nullable private static ParleyCallService running;
    private static final Runnable GIVE_UP = () -> {
        if (provisional && running != null) end(running);
    };

    // The types the service holds now: fewer than wanted when Android refused some (see promote), and the types it was last
    // refused, which aren't asked for again until Parley is back in view (resume).
    private int types = -1;
    private int refused = -1;
    private int declared = ~0;
    private boolean held;
    @Nullable private PowerManager.WakeLock wake;
    @Nullable private AudioManager.OnModeChangedListener modeListener;
    @SuppressWarnings("deprecation")
    @Nullable private PhoneStateListener phoneListener;
    private final Runnable restoreRoute = () -> ParleyAudioPlugin.restoreRoute(this);

    // ----- Called by the plugin and the ring, on the main thread -----

    // Whether a call is going on in the app (read by CallMessagingService, on its own thread).
    static boolean inCall() {
        return ongoing;
    }

    private static volatile boolean ongoing;

    // The call as it is now. Starts the service if it isn't running; returns false when Android refused to start it.
    // `fresh`: the web app started this call's service (ParleyCallPlugin.start) rather than changed it.
    static boolean show(Context context, Info next, boolean fresh) {
        info = next;
        wanted = true;
        ongoing = true;
        if (provisional) {
            provisional = false;
            MAIN.removeCallbacks(GIVE_UP);
        }
        ParleyTelecom.follow(context, next, fresh);
        MainActivity.callChanged();
        if (running != null) {
            running.refresh();
            return true;
        }
        return start(context);
    }

    // The call as the web app last described it, for picture in picture; null when there's none.
    @Nullable
    static Info current() {
        return wanted ? info : null;
    }

    // Answered on the full-screen ring (IncomingCallActivity), which is in view now: the service starts at once, so the
    // microphone stays the call's even while the phone is still locked when the web app takes over. Until it does, the
    // notification shows who is calling, with Hang up.
    static void provisional(Context context, String name, String status) {
        if (wanted) return;
        info = Info.ringing(name, status);
        wanted = true;
        provisional = true;
        MAIN.removeCallbacks(GIVE_UP);
        MAIN.postDelayed(GIVE_UP, PROVISIONAL_MS);
        start(context);
    }

    // The call is over.
    static void end(Context context) {
        wanted = false;
        ongoing = false;
        provisional = false;
        info = null;
        MAIN.removeCallbacks(GIVE_UP);
        ParleyTelecom.end();
        MainActivity.callChanged();
        if (running != null) running.finish();
        else context.stopService(new Intent(context, ParleyCallService.class));
    }

    // Parley is in view again. If the service couldn't start, or got fewer types than the call needs (the phone refused the
    // microphone or the camera while the app was out of view), it is started again now, when Android allows it.
    static void resume(Context context) {
        if (!wanted || info == null) return;
        if (running == null || running.types != running.wantedTypes()) start(context);
    }

    // The notification's Mute and Hang up (CallActionReceiver). Mute changes the notification at once; the web app then
    // mutes the call and says so. Hang up goes to the web app, which ends the call and stops the service; with no web app
    // listening the service stops by itself. Picture in picture's two buttons (MainActivity) come here too.
    static void action(Context context, @Nullable String action) {
        if (ACTION_MUTE.equals(action)) {
            if (info != null) setMuted(!info.muted);
        } else if (ACTION_HANG_UP.equals(action)) {
            if (!ParleyCallPlugin.emit("hangUp", new JSObject())) end(context);
        }
    }

    // A car's or a Bluetooth headset's mute key, through Telecom (ParleyTelecom): as the notification's Mute, to the state
    // Telecom says.
    static void muteFromSystem(boolean on) {
        if (info != null && info.muted != on) setMuted(on);
    }

    private static void setMuted(boolean on) {
        if (info == null) return;
        info = info.withMuted(on);
        if (running != null) running.refresh();
        MainActivity.callChanged();
        JSObject data = new JSObject();
        data.put("muted", on);
        ParleyCallPlugin.emit("mute", data);
    }

    // Telecom held the call for a phone call on the mobile network, or brought it back.
    static void holdFromSystem(boolean on) {
        if (running != null) running.setHeld(on);
    }

    private static boolean start(Context context) {
        try {
            ContextCompat.startForegroundService(context, new Intent(context, ParleyCallService.class).setAction(ACTION_SHOW));
            return true;
        } catch (IllegalStateException | SecurityException e) {
            // Android 12 and later refuse while Parley is out of view (ForegroundServiceStartNotAllowedException is an
            // IllegalStateException): resume() tries again.
            return false;
        }
    }

    // ----- The service -----

    @Override
    public void onCreate() {
        super.onCreate();
        running = this;
        declared = declaredTypes();
        PowerManager power = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (power != null) {
            wake = power.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "parley:call");
            wake.setReferenceCounted(false);
            wake.acquire(WAKE_MS);
        }
        watchPhoneCalls();
    }

    @Override
    public int onStartCommand(@Nullable Intent intent, int flags, int startId) {
        // Started with startForegroundService: Android needs startForeground within seconds, even when the call has just
        // ended, so the notification goes up first and comes down again if nothing wants it.
        running = this;
        refused = -1;
        promote();
        if (!wanted || info == null) finish();
        return START_NOT_STICKY;
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    // Parley's screen was swiped away from the recent apps: the web view went with it, and so did the call.
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        end(this);
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        if (running == this) running = null;
        MAIN.removeCallbacks(restoreRoute);
        stopWatchingPhoneCalls();
        if (wake != null && wake.isHeld()) wake.release();
        wake = null;
        super.onDestroy();
    }

    // Shows the notification as the service's own, with the types the call needs. Android 14 and later refuse the
    // microphone and camera types while Parley is out of view. A service already in the foreground then keeps the types it
    // has; one just starting keeps the phone-call type alone, so it isn't closed. resume() asks for the rest once Parley is
    // back in view.
    private void promote() {
        Notification note = build();
        int want = wantedTypes();
        try {
            ServiceCompat.startForeground(this, NOTIFICATION_ID, note, want);
            types = want;
            return;
        } catch (RuntimeException e) {
            // SecurityException (a type whose permission isn't usable now) or ForegroundServiceStartNotAllowedException.
            refused = want;
        }
        if (types != -1) {
            post(note);
            return;
        }
        int fallback = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ? ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL & declared : 0;
        try {
            if (fallback == want || (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && fallback == 0)) throw new IllegalStateException("no type left");
            ServiceCompat.startForeground(this, NOTIFICATION_ID, note, fallback);
            types = fallback;
        } catch (RuntimeException e) {
            // Not even that: the call goes on as it would without the service, which resume() starts again once Parley is
            // back in view.
            stopSelf();
        }
    }

    // The notification shows the call as it is now. A change of types (a camera turned on) needs startForeground again;
    // anything else is a plain update of the same notification.
    private void refresh() {
        if (info == null) return;
        int want = wantedTypes();
        if (want != types && want != refused) {
            promote();
            return;
        }
        post(build());
    }

    // Replaces the notification of the service in the foreground (same id, no tag, so Android keeps it the service's own,
    // which a call-style notification has to be). Android refuses a call-style notification that isn't, and says so with
    // an exception; the notification then stays as it was.
    private void post(Notification note) {
        if (types == -1) return;
        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        try {
            if (manager != null) manager.notify(NOTIFICATION_ID, note);
        } catch (RuntimeException e) {
            // Left as it was.
        }
    }

    // The service stops. From now on a new call starts a new one (show() and resume() see no service running), so
    // nothing more is posted on this one's notification.
    private void finish() {
        if (running == this) running = null;
        types = -1;
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    // phoneCall always (Android 10 and later). From Android 11, microphone, and camera while one is open, each only once its
    // permission has been granted: asking for a type without it is refused. Only types the manifest declares, so taking one
    // out of AndroidManifest.xml (if a store review asks) is the only change needed.
    private int wantedTypes() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return 0;
        int t = ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            if (granted(Manifest.permission.RECORD_AUDIO)) t |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
            if (info != null && info.camera && granted(Manifest.permission.CAMERA)) t |= ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA;
        }
        return t & declared;
    }

    // The types the manifest gives this service.
    private int declaredTypes() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return ~0;
        try {
            return getPackageManager().getServiceInfo(new ComponentName(this, ParleyCallService.class), 0).getForegroundServiceType();
        } catch (PackageManager.NameNotFoundException e) {
            return ~0;
        }
    }

    private boolean granted(String permission) {
        return ContextCompat.checkSelfPermission(this, permission) == PackageManager.PERMISSION_GRANTED;
    }

    // ----- The notification -----

    private Notification build() {
        Info call = info != null ? info : Info.ringing("", "");
        // Android's call style needs a name.
        String name = call.name.isEmpty() ? getString(R.string.app_name) : call.name;
        ensureChannel(call.channel);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent back = new Intent(this, MainActivity.class)
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra(EXTRA_OPEN, true);
        PendingIntent open = PendingIntent.getActivity(this, NOTIFICATION_ID, back, flags);
        PendingIntent hangUp = PendingIntent.getBroadcast(this, NOTIFICATION_ID + 1, new Intent(this, CallActionReceiver.class).setAction(ACTION_HANG_UP), flags);
        PendingIntent mute = PendingIntent.getBroadcast(this, NOTIFICATION_ID + 2, new Intent(this, CallActionReceiver.class).setAction(ACTION_MUTE), flags);

        Person.Builder who = new Person.Builder().setName(name).setImportant(true);
        if (call.photo != null) who.setIcon(IconCompat.createWithBitmap(call.photo));
        Person person = who.build();

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_call)
                .setColor(ContextCompat.getColor(this, R.color.call_accent))
                .setContentTitle(name)
                .setContentText(call.status)
                .setContentIntent(open)
                .setCategory(NotificationCompat.CATEGORY_CALL)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
                .setPublicVersion(publicVersion(call, open))
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setSilent(true)
                .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
                .addPerson(person)
                .setStyle(NotificationCompat.CallStyle.forOngoingCall(person, hangUp).setIsVideo(call.video));
        clock(builder, call);
        if (call.mute != null && call.unmute != null) {
            // The button says what a tap does; its picture shows the microphone as it is now.
            builder.addAction(new NotificationCompat.Action.Builder(
                            IconCompat.createWithResource(this, call.muted ? R.drawable.ic_call_mic_off : R.drawable.ic_call_mic),
                            call.muted ? call.unmute : call.mute,
                            mute)
                    .build());
        }
        return builder.build();
    }

    // On a locked phone that hides what notifications say: no name, only that a call is going on.
    private Notification publicVersion(Info call, PendingIntent open) {
        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_call)
                .setColor(ContextCompat.getColor(this, R.color.call_accent))
                .setContentTitle(call.status)
                .setContentIntent(open)
                .setCategory(NotificationCompat.CATEGORY_CALL)
                .setOngoing(true)
                .setSilent(true);
        clock(builder, call);
        return builder.build();
    }

    // The call's clock, from when it connected; none while it rings or connects.
    private static void clock(NotificationCompat.Builder builder, Info call) {
        if (call.startedAt > 0) {
            builder.setWhen(call.startedAt).setShowWhen(true).setUsesChronometer(true);
        } else {
            builder.setShowWhen(false).setUsesChronometer(false);
        }
    }

    // The channel of call notifications in the phone's settings, named in the person's language once the web app has said
    // it (createNotificationChannel renames an existing channel). It makes no sound: it only shows the call.
    private void ensureChannel(@Nullable String name) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        NotificationChannel existing = manager.getNotificationChannel(CHANNEL);
        String label = name != null && !name.isEmpty() ? name : getString(R.string.ongoing_calls_channel_name);
        if (existing != null && label.contentEquals(existing.getName())) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL, label, NotificationManager.IMPORTANCE_DEFAULT);
        channel.setSound(null, null);
        channel.enableVibration(false);
        channel.setShowBadge(false);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        manager.createNotificationChannel(channel);
    }

    // ----- A phone call on the mobile network -----

    // From Android 12 the audio mode says when a phone call holds the microphone and the earpiece (MODE_IN_CALL), with no
    // permission needed. Before that the call state does (it needs no permission either on those versions).
    @SuppressWarnings("deprecation")
    private void watchPhoneCalls() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            watchMode();
            return;
        }
        TelephonyManager phone = (TelephonyManager) getSystemService(Context.TELEPHONY_SERVICE);
        if (phone == null) return;
        phoneListener = new CallStateListener(this);
        try {
            listen(phone, phoneListener, PhoneStateListener.LISTEN_CALL_STATE);
        } catch (SecurityException e) {
            phoneListener = null;
        }
    }

    @RequiresApi(Build.VERSION_CODES.S)
    private void watchMode() {
        AudioManager audio = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (audio == null) return;
        AudioManager.OnModeChangedListener listener = this::onMode;
        modeListener = listener;
        audio.addOnModeChangedListener(ContextCompat.getMainExecutor(this), listener);
        onMode(audio.getMode());
    }

    @RequiresApi(Build.VERSION_CODES.S)
    private void onMode(int mode) {
        setHeld(mode == AudioManager.MODE_IN_CALL || mode == AudioManager.MODE_CALL_SCREENING);
    }

    @SuppressWarnings("deprecation")
    private void stopWatchingPhoneCalls() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && modeListener != null) {
            AudioManager audio = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (audio != null) audio.removeOnModeChangedListener(modeListener);
        }
        modeListener = null;
        if (phoneListener != null) {
            TelephonyManager phone = (TelephonyManager) getSystemService(Context.TELEPHONY_SERVICE);
            if (phone != null) listen(phone, phoneListener, PhoneStateListener.LISTEN_NONE);
        }
        phoneListener = null;
    }

    // Tells the web app, which mutes the call's microphone and silences it meanwhile. Once the phone call is over, the
    // call's sound is routed back as it was (Android 11 and earlier put the audio mode back to normal after a phone call),
    // and a call in Telecom is made active again (Telecom doesn't do that for another app's call).
    void setHeld(boolean on) {
        if (on == held) return;
        held = on;
        ParleyTelecom.held(on);
        JSObject data = new JSObject();
        data.put("held", on);
        ParleyCallPlugin.emit("hold", data);
        MAIN.removeCallbacks(restoreRoute);
        if (!on) MAIN.postDelayed(restoreRoute, RESTORE_MS);
    }

    @SuppressWarnings("deprecation")
    private static void listen(TelephonyManager phone, PhoneStateListener listener, int events) {
        phone.listen(listener, events);
    }

    // The call state before Android 12: off the hook while a phone call is going on, idle once it's over. A ringing phone
    // call doesn't hold this one; answering it does.
    @SuppressWarnings("deprecation")
    private static final class CallStateListener extends PhoneStateListener {
        private final ParleyCallService service;

        // Made on the main thread, whose looper its callbacks then run on.
        CallStateListener(ParleyCallService service) {
            super();
            this.service = service;
        }

        @Override
        public void onCallStateChanged(int state, String number) {
            if (state == TelephonyManager.CALL_STATE_OFFHOOK) service.setHeld(true);
            else if (state == TelephonyManager.CALL_STATE_IDLE) service.setHeld(false);
        }
    }
}
