package app.parley.messenger;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.util.Map;

// A message's alert, drawn by the app from a sealed push it has opened (PushSeal), now that Google no longer carries the words
// in the clear. One alert per chat (its tag), replaced by the next from the same chat. A tap opens Parley on the page the alert
// names (ParleyPushPlugin hands it to the web app).
final class MessageNotice {
    static final String EXTRA_URL = "app.parley.messenger.push.URL";
    private static final String CHANNEL = "messages";

    private MessageNotice() {}

    static void show(Context context, Map<String, String> fields) {
        Context app = context.getApplicationContext();
        NotificationManager manager = (NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        ensureChannel(app, manager);
        String tag = value(fields, "tag", "parley");
        String url = value(fields, "url", "/chats");
        Intent open = new Intent(app, MainActivity.class)
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP)
                .putExtra(EXTRA_URL, url);
        PendingIntent tap = PendingIntent.getActivity(app, tag.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification notice = new NotificationCompat.Builder(app, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_message)
                .setContentTitle(value(fields, "title", "Parley"))
                .setContentText(value(fields, "body", ""))
                .setStyle(new NotificationCompat.BigTextStyle().bigText(value(fields, "body", "")))
                .setCategory(NotificationCompat.CATEGORY_MESSAGE)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
                .setAutoCancel(true)
                .setContentIntent(tap)
                .build();
        try {
            NotificationManagerCompat.from(app).notify(tag, 1, notice);
        } catch (SecurityException e) {
            // Alerts aren't allowed (Android 13's permission was refused): nothing is shown, as before.
        }
    }

    private static String value(Map<String, String> fields, String name, String fallback) {
        String v = fields.get(name);
        return v == null || v.isEmpty() ? fallback : v;
    }

    private static void ensureChannel(Context app, NotificationManager manager) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        if (manager.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL, app.getString(R.string.messages_channel_name), NotificationManager.IMPORTANCE_HIGH);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        manager.createNotificationChannel(channel);
    }
}
