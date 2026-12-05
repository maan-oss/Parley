package app.parley.messenger;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Shader;
import android.os.Build;
import android.service.notification.StatusBarNotification;
import android.util.Base64;
import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.Person;
import androidx.core.graphics.drawable.IconCompat;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

// A message's alert, drawn by the app from a sealed push it has opened (PushSeal), now that Google no longer carries the words
// in the clear. One alert per chat (its tag), replaced by the next from the same chat. A tap opens Parley on the page the alert
// names (ParleyPushPlugin hands it to the web app).
//
// It is drawn twice. First from the push alone, at once and with the alert's sound: who wrote, and "New message", which is
// all the server knows of a sealed message (show). Then again, silently, once the phone has opened the message itself
// (AlertReader, showOpened): the chat's name and picture, and the newest unread messages' words, as a conversation. While a
// chat's opened alert is still up, the next message's first drawing keeps those words (so the alert doesn't fall back to
// "New message" for the moment the new one takes to open) and sounds again.
final class MessageNotice {
    static final String EXTRA_URL = "app.parley.messenger.push.URL";
    private static final String CHANNEL = "messages";
    // The opened alerts still worth redrawing, by tag: kept while the app's process lives, and only a few.
    private static final Map<String, JSONObject> opened = new HashMap<>();
    private static final int KEPT = 24;

    private MessageNotice() {}

    static void show(Context context, Map<String, String> fields) {
        Context app = context.getApplicationContext();
        NotificationManager manager = (NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        ensureChannel(app, manager);
        String tag = value(fields, "tag", "parley");
        JSONObject before = stillUp(manager, tag);
        if (before != null) {
            // The chat's alert is up with words in it: it sounds again as it is, and the new message's words follow.
            post(app, tag, conversation(app, fields, before, false));
            return;
        }
        Notification notice = base(app, fields)
                .setContentTitle(value(fields, "title", "Parley"))
                .setContentText(value(fields, "body", ""))
                .setStyle(new NotificationCompat.BigTextStyle().bigText(value(fields, "body", "")))
                .build();
        post(app, tag, notice);
    }

    // The same alert with what the phone read of the chat (lib/alert-view.ts, AlertView): its name, its picture, and the
    // newest unread messages, oldest first. Silent: the alert has sounded already.
    static void showOpened(Context context, Map<String, String> fields, JSONObject view) {
        Context app = context.getApplicationContext();
        NotificationManager manager = (NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        JSONArray lines = view.optJSONArray("lines");
        if (lines == null || lines.length() == 0) return;
        ensureChannel(app, manager);
        String tag = value(fields, "tag", "parley");
        synchronized (opened) {
            if (opened.size() >= KEPT && !opened.containsKey(tag)) opened.clear();
            opened.put(tag, view);
        }
        post(app, tag, conversation(app, fields, view, true));
    }

    // What was read of this chat, when its alert is still showing; null otherwise (the alert was tapped or swiped away, or
    // the app has started afresh since).
    @Nullable
    private static JSONObject stillUp(NotificationManager manager, String tag) {
        JSONObject view;
        synchronized (opened) {
            view = opened.get(tag);
        }
        if (view == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return null;
        try {
            for (StatusBarNotification up : manager.getActiveNotifications()) if (tag.equals(up.getTag()) && up.getId() == 1) return view;
        } catch (RuntimeException e) {
            // Not to be had: the plain alert.
        }
        synchronized (opened) {
            opened.remove(tag);
        }
        return null;
    }

    private static Notification conversation(Context app, Map<String, String> fields, JSONObject view, boolean quiet) {
        String title = text(view, "title", value(fields, "title", "Parley"));
        boolean group = view.optBoolean("group", false);
        Bitmap picture = round(decode(view.optString("icon", "")));
        IconCompat icon = picture != null ? IconCompat.createWithBitmap(picture) : null;
        // The person whose phone this is: named only beside messages of their own, of which an alert has none.
        NotificationCompat.MessagingStyle style = new NotificationCompat.MessagingStyle(new Person.Builder().setName(app.getString(R.string.app_name)).build());
        if (group) {
            style.setConversationTitle(title);
            style.setGroupConversation(true);
        }
        Map<String, Person> people = new HashMap<>();
        JSONArray lines = view.optJSONArray("lines");
        String last = value(fields, "body", "");
        long when = System.currentTimeMillis();
        for (int i = 0; lines != null && i < lines.length(); i++) {
            JSONObject line = lines.optJSONObject(i);
            if (line == null) continue;
            String name = text(line, "name", title);
            String words = line.optString("text", "");
            when = line.optLong("at", when);
            Person who = people.get(name);
            if (who == null) {
                Person.Builder made = new Person.Builder().setName(name).setKey(name);
                // One to one, the chat's picture is the writer's own. In a group it is the group's, shown large instead.
                if (!group && icon != null) made.setIcon(icon);
                who = made.build();
                people.put(name, who);
            }
            style.addMessage(words, when, who);
            last = group ? name + ": " + words : words;
        }
        NotificationCompat.Builder builder = base(app, fields)
                .setContentTitle(title)
                .setContentText(last)
                .setStyle(style)
                .setWhen(when)
                .setShowWhen(true)
                .setOnlyAlertOnce(quiet);
        if (picture != null) builder.setLargeIcon(picture);
        return builder.build();
    }

    // What every drawing of the alert has: the icon, where a tap goes, and how it behaves.
    private static NotificationCompat.Builder base(Context app, Map<String, String> fields) {
        String tag = value(fields, "tag", "parley");
        String url = value(fields, "url", "/chats");
        Intent open = new Intent(app, MainActivity.class)
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP)
                .putExtra(EXTRA_URL, url);
        PendingIntent tap = PendingIntent.getActivity(app, tag.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new NotificationCompat.Builder(app, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat_message)
                .setCategory(NotificationCompat.CATEGORY_MESSAGE)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
                .setAutoCancel(true)
                .setContentIntent(tap);
    }

    private static void post(Context app, String tag, Notification notice) {
        try {
            NotificationManagerCompat.from(app).notify(tag, 1, notice);
        } catch (SecurityException e) {
            // Alerts aren't allowed (Android 13's permission was refused): nothing is shown, as before.
        }
    }

    // A picture sent as a data: address (base64), or null when there is none or it can't be read.
    @Nullable
    private static Bitmap decode(String data) {
        int comma = data.indexOf(',');
        if (!data.startsWith("data:image/") || comma < 0 || data.length() > 400_000) return null;
        try {
            byte[] raw = Base64.decode(data.substring(comma + 1), Base64.DEFAULT);
            return BitmapFactory.decodeByteArray(raw, 0, raw.length);
        } catch (RuntimeException e) {
            return null;
        }
    }

    // The picture cut to a circle, as Parley shows a person or a group.
    @Nullable
    private static Bitmap round(@Nullable Bitmap from) {
        if (from == null || from.getWidth() <= 0 || from.getHeight() <= 0) return null;
        try {
            int side = Math.min(from.getWidth(), from.getHeight());
            Bitmap out = Bitmap.createBitmap(side, side, Bitmap.Config.ARGB_8888);
            Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
            BitmapShader shader = new BitmapShader(from, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
            Matrix centre = new Matrix();
            centre.setTranslate(-(from.getWidth() - side) / 2f, -(from.getHeight() - side) / 2f);
            shader.setLocalMatrix(centre);
            paint.setShader(shader);
            new Canvas(out).drawCircle(side / 2f, side / 2f, side / 2f, paint);
            return out;
        } catch (RuntimeException | OutOfMemoryError e) {
            return null;
        }
    }

    private static String value(Map<String, String> fields, String name, String fallback) {
        String v = fields.get(name);
        return v == null || v.isEmpty() ? fallback : v;
    }

    private static String text(JSONObject from, String name, String fallback) {
        String v = from.optString(name, "");
        return v.isEmpty() ? fallback : v;
    }

    private static void ensureChannel(Context app, NotificationManager manager) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        if (manager.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL, app.getString(R.string.messages_channel_name), NotificationManager.IMPORTANCE_HIGH);
        channel.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        manager.createNotificationChannel(channel);
    }
}
