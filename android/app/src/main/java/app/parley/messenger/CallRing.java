package app.parley.messenger;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import androidx.core.app.NotificationCompat;
import java.util.Map;

// The ring for an incoming call while the app is closed or in the background. A full-screen alert shows over the lock
// screen, a ringtone loops and the phone vibrates until the call is answered or declined, or a minute passes. While the
// app is on screen nothing is shown here: the web app rings by itself (see CallMessagingService).
final class CallRing {
    static final String CHANNEL = "calls";
    static final int NOTIFICATION_ID = 4417;
    static final String ACTION_STOP = "app.parley.messenger.CALL_STOP";
    static final String EXTRA_TAG = "tag";
    static final String EXTRA_URL = "url";
    static final String EXTRA_TITLE = "title";
    static final String EXTRA_BODY = "body";
    static final String EXTRA_ACCEPT = "accept";
    static final String EXTRA_DECLINE = "decline";
    static final String EXTRA_CHOICE = "choice";
    static final String CHOICE_SHOW = "show";
    static final String CHOICE_ACCEPT = "accept";
    static final String CHOICE_DECLINE = "decline";
    static final long RING_MS = 60_000;

    private static final Handler HANDLER = new Handler(Looper.getMainLooper());
    // The minute is up: the ring stops, and the phone's call system lets go of the call (ParleyTelecom).
    private static final Runnable TIMEOUT = () -> {
        String tag = CallRing.shownTag;
        stop(null, null);
        ParleyTelecom.missed(tag);
    };
    private static MediaPlayer player;
    private static Vibrator vibrator;
    private static String shownTag;
    // The call a push said is over (over), and when: a ring for it that turns up after that word is not shown.
    private static String overTag;
    private static long overAt;

    private CallRing() {}

    // Shows the ring for one call. Its tag is the call's, so a repeat of the same call replaces the first alert.
    static synchronized void show(Context context, Map<String, String> data) {
        Context app = context.getApplicationContext();
        String tag = value(data, "tag", "call");
        String title = value(data, "title", "Parley");
        String body = value(data, "body", "");
        String url = value(data, "url", "/calls");
        String accept = value(data, "accept", "Accept");
        String decline = value(data, "decline", "Decline");
        NotificationManager manager = (NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        // The call ended before its ring got here (the word that it is over came first).
        if (tag.equals(overTag) && System.currentTimeMillis() - overAt < RING_MS) {
            HANDLER.post(() -> ParleyTelecom.missed(tag));
            return;
        }
        ensureChannel(app, manager);

        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        int base = tag.hashCode() & 0x0fffffff;
        PendingIntent full = PendingIntent.getActivity(app, base, screen(app, title, body, tag, url, accept, decline, CHOICE_SHOW), flags);
        PendingIntent acceptPi = PendingIntent.getActivity(app, base + 1, screen(app, title, body, tag, url, accept, decline, CHOICE_ACCEPT), flags);
        PendingIntent declinePi = PendingIntent.getActivity(app, base + 2, screen(app, title, body, tag, url, accept, decline, CHOICE_DECLINE), flags);
        Intent stopIntent = new Intent(app, CallRingReceiver.class).setAction(ACTION_STOP).putExtra(EXTRA_TAG, tag);
        PendingIntent dismissed = PendingIntent.getBroadcast(app, base + 3, stopIntent, flags);

        Notification note = new NotificationCompat.Builder(app, CHANNEL)
                // The status bar draws a small icon as a white shape: the phone glyph, not the full-colour app icon (a white
                // square there).
                .setSmallIcon(R.drawable.ic_stat_call)
                .setContentTitle(title)
                .setContentText(body)
                .setCategory(NotificationCompat.CATEGORY_CALL)
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
                .setFullScreenIntent(full, true)
                .setContentIntent(full)
                .setDeleteIntent(dismissed)
                .setOngoing(true)
                .setAutoCancel(false)
                .setTimeoutAfter(RING_MS)
                .addAction(0, decline, declinePi)
                .addAction(0, accept, acceptPi)
                .build();
        shownTag = tag;
        manager.notify(tag, NOTIFICATION_ID, note);
        if (onAnotherCall(app)) {
            // During a phone call (or another app's call) the ringtone would play over it at full volume: as a phone's
            // call waiting does, two short buzzes instead, and the alert.
            quiet();
            startVibration(app, new long[] {0, 160, 220, 160}, -1);
        } else {
            startRingtone(app);
            startVibration(app, new long[] {0, 800, 600}, 0);
        }
        HANDLER.removeCallbacks(TIMEOUT);
        HANDLER.postDelayed(TIMEOUT, RING_MS);
    }

    // A volume key while it rings (ParleyConnectionService, through the phone's call system): quiet, but still ringing.
    static synchronized void silence() {
        quiet();
    }

    // Stops the ringtone and the vibration, and takes the alert down. Called when the call is answered or declined, when
    // the alert is swiped away, and when the minute runs out.
    static synchronized void stop(Context context, String tag) {
        HANDLER.removeCallbacks(TIMEOUT);
        quiet();
        if (context != null) {
            NotificationManager manager = (NotificationManager) context.getApplicationContext().getSystemService(Context.NOTIFICATION_SERVICE);
            String which = tag != null ? tag : shownTag;
            if (manager != null && which != null) manager.cancel(which, NOTIFICATION_ID);
        }
        shownTag = null;
    }

    // The call this phone rings for is over somewhere else: its caller gave up, or it was answered or declined on another
    // of the person's devices (a push with "ring" = "0", lib/server/native-push.ts, stopRing). The ring for that call stops
    // and its screen closes; another call's ring is left alone. From the push service's thread.
    static void over(Context context, String tag) {
        if (tag == null || tag.isEmpty()) return;
        Context app = context.getApplicationContext();
        synchronized (CallRing.class) {
            overTag = tag;
            overAt = System.currentTimeMillis();
        }
        HANDLER.post(() -> {
            synchronized (CallRing.class) {
                if (tag.equals(shownTag)) stop(app, tag);
            }
            ParleyTelecom.missed(tag);
            IncomingCallActivity.close(tag);
        });
    }

    // The full-screen screen for one call, with what it should do: show the buttons, or answer, or decline.
    private static Intent screen(Context app, String title, String body, String tag, String url, String accept, String decline, String choice) {
        return new Intent(app, IncomingCallActivity.class)
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                .putExtra(EXTRA_TITLE, title)
                .putExtra(EXTRA_BODY, body)
                .putExtra(EXTRA_TAG, tag)
                .putExtra(EXTRA_URL, url)
                .putExtra(EXTRA_ACCEPT, accept)
                .putExtra(EXTRA_DECLINE, decline)
                .putExtra(EXTRA_CHOICE, choice);
    }

    private static void ensureChannel(Context app, NotificationManager manager) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        if (manager.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL, app.getString(R.string.calls_channel_name), NotificationManager.IMPORTANCE_HIGH);
        // The ringtone and the vibration loop from here, so the channel itself makes neither.
        channel.setSound(null, null);
        channel.enableVibration(false);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        manager.createNotificationChannel(channel);
    }

    private static void startRingtone(Context app) {
        try {
            if (player != null) {
                player.release();
            }
            MediaPlayer next = new MediaPlayer();
            next.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build());
            next.setDataSource(app, RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE));
            next.setLooping(true);
            next.prepare();
            next.start();
            player = next;
        } catch (Exception e) {
            // No ringtone (no sound device, or the ringtone can't be read): the alert and the vibration still happen.
            player = null;
        }
    }

    private static void quiet() {
        if (player != null) {
            try {
                player.stop();
            } catch (IllegalStateException ignored) {
                // Already stopped.
            }
            player.release();
            player = null;
        }
        if (vibrator != null) {
            vibrator.cancel();
            vibrator = null;
        }
    }

    // A call is going on already: a phone call (the audio mode says so, with no permission needed) or another app's.
    private static boolean onAnotherCall(Context app) {
        AudioManager audio = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE);
        if (audio == null) return false;
        int mode = audio.getMode();
        return mode == AudioManager.MODE_IN_CALL || mode == AudioManager.MODE_IN_COMMUNICATION;
    }

    // `repeat` is the index the pattern loops from, or -1 for once.
    private static void startVibration(Context app, long[] pattern, int repeat) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager manager = (VibratorManager) app.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            vibrator = manager != null ? manager.getDefaultVibrator() : null;
        } else {
            vibrator = legacyVibrator(app);
        }
        if (vibrator == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            vibrator.vibrate(VibrationEffect.createWaveform(pattern, repeat));
        } else {
            vibrateBefore26(vibrator, pattern, repeat);
        }
    }

    @SuppressWarnings("deprecation")
    private static Vibrator legacyVibrator(Context app) {
        return (Vibrator) app.getSystemService(Context.VIBRATOR_SERVICE);
    }

    @SuppressWarnings("deprecation")
    private static void vibrateBefore26(Vibrator vibrator, long[] pattern, int repeat) {
        vibrator.vibrate(pattern, repeat);
    }

    private static String value(Map<String, String> data, String key, String fallback) {
        String v = data.get(key);
        return v == null || v.isEmpty() ? fallback : v;
    }
}
