package app.parley.android.push

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.Shader
import android.graphics.Typeface
import androidx.compose.ui.graphics.toArgb
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.app.Person
import androidx.core.content.LocusIdCompat
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.graphics.drawable.IconCompat
import app.parley.android.MainActivity
import app.parley.android.ParleyApp
import app.parley.android.R
import app.parley.android.data.t
import app.parley.android.ui.chats.previewOf
import app.parley.android.ui.components.initials
import app.parley.android.ui.theme.hueColors
import kotlinx.coroutines.withTimeoutOrNull
import org.json.JSONObject
import uniffi.parley_core.ChatRow
import uniffi.parley_core.MessageRow

/**
 * A chat's alert as the phone shows a conversation: the person's face (or the group's), with Parley's mark small at its corner, the
 * name and what was written. A message is sealed for this phone, so the server can only say that there is one ("New message"): it is
 * fetched and opened here first, and shown once, with its words. The face, the name and the words never leave the phone.
 */
object ChatAlert {
    private const val MOST = 6
    // Firebase gives a high-priority message about ten seconds; the plain words are better than none after this long.
    private const val OPEN_MS = 7_000L
    private const val FACE = 192

    /** The chat this alert is for ("chat-<id>", as the server tags them), or null for any other alert. */
    fun chatOf(fields: JSONObject): String? = fields.optString("tag").takeIf { it.startsWith("chat-") }?.removePrefix("chat-")?.takeIf { it.isNotEmpty() }

    /** Shows it. False when this phone can't say more than the server did: another account's, a locked chat, a request. */
    suspend fun show(context: Context, chatId: String): Boolean {
        val repo = ParleyApp.instance.repo
        if (!repo.engine.signedIn()) return false
        val opened = withTimeoutOrNull(OPEN_MS) { runCatching { repo.engine.refresh() } } != null
        val chat = repo.engine.chats().firstOrNull { it.id == chatId } ?: return false
        if (chat.locked || chat.screen.isNotEmpty()) return false
        val news = unread(chat)
        // Read already, here or on another device, while it was on its way.
        if (opened && chat.unread == 0 && news.isEmpty()) return true
        draw(context, chat, news)
        return true
    }

    private fun unread(chat: ChatRow): List<MessageRow> {
        if (chat.unread <= 0) return emptyList()
        return ParleyApp.instance.repo.engine.messages(chat.id, null, 40)
            .filter { !it.mine && !it.deleted && it.kind != "system" && it.kind != "pin" }
            .takeLast(chat.unread.coerceIn(1, MOST))
    }

    private fun words(m: MessageRow): String {
        val repo = ParleyApp.instance.repo
        val shown = repo.settings.value.optJSONObject("notifications")?.optBoolean("previews", true) ?: true
        if (!shown || m.waiting) return t("chats.alert.newMessage")
        val meta = runCatching { JSONObject(m.metaJson) }.getOrDefault(JSONObject())
        val me = repo.engine.me()
        return previewOf(m.kind, m.body, meta, false, "", me?.id.orEmpty(), me?.name.orEmpty(), { repo.person(it)?.name ?: "" }, System.currentTimeMillis()).text.ifBlank { t("chats.alert.newMessage") }
    }

    private suspend fun draw(context: Context, chat: ChatRow, news: List<MessageRow>) {
        val repo = ParleyApp.instance.repo
        val group = chat.kind != "direct"
        // Someone the person named themselves shows by that name, as in the app.
        val title = (if (group) null else chat.otherId?.let { repo.person(it)?.name })?.ifBlank { null } ?: chat.name
        val face = face(title, chat.hue, chat.photo)
        val me = repo.engine.me()
        val style = NotificationCompat.MessagingStyle(Person.Builder().setName(me?.name?.ifBlank { null } ?: "Parley").setKey(me?.id).build())
            .setGroupConversation(group)
        if (group) style.conversationTitle = title
        val people = HashMap<String, Person>()
        for (m in news) {
            val who = people.getOrPut(m.senderId) {
                val p = repo.person(m.senderId)
                val name = (if (group) p?.name?.ifBlank { null } ?: m.senderName else title).ifBlank { title }
                val icon = if (group) face(name, p?.hue ?: m.senderHue, p?.photo.orEmpty()) else face
                Person.Builder().setName(name).setKey(m.senderId).setIcon(IconCompat.createWithBitmap(round(icon))).build()
            }
            style.addMessage(words(m), m.createdAt, who)
        }
        val none = news.isEmpty()
        if (none) style.addMessage(t("chats.alert.newMessage"), System.currentTimeMillis(), Person.Builder().setName(title).setKey(chat.id).setIcon(IconCompat.createWithBitmap(round(face))).build())

        val url = "/chats/${chat.id}"
        val open = Intent(context, MainActivity::class.java).apply {
            action = Intent.ACTION_VIEW
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("url", url)
        }
        // The phone draws a conversation's face large with the app's mark at its corner when the chat is one of the app's shortcuts.
        runCatching {
            ShortcutManagerCompat.pushDynamicShortcut(
                context,
                ShortcutInfoCompat.Builder(context, chat.id).setShortLabel(title).setLongLived(true).setLocusId(LocusIdCompat(chat.id))
                    .setIntent(open).setIcon(IconCompat.createWithAdaptiveBitmap(padded(face))).setIsConversation()
                    .setPerson(Person.Builder().setName(title).setKey(chat.id).build()).build(),
            )
        }
        val tag = "chat-${chat.id}"
        val tap = PendingIntent.getActivity(context, tag.hashCode(), open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        Alerts.channel(context)
        val silent = news.lastOrNull()?.let { runCatching { JSONObject(it.metaJson).optBoolean("silent") }.getOrDefault(false) } == true ||
            runCatching { JSONObject(chat.rawJson).optString("tone") }.getOrDefault("") == "silent"
        val n = NotificationCompat.Builder(context, Alerts.CHANNEL)
            .setSmallIcon(R.drawable.ic_alert)
            .setColor(0xFF1F1D1A.toInt())
            .setLargeIcon(round(face))
            .setStyle(style)
            .setShortcutId(chat.id)
            .setLocusId(LocusIdCompat(chat.id))
            .setWhen(news.lastOrNull()?.createdAt ?: System.currentTimeMillis())
            .setShowWhen(true)
            .setNumber(chat.unread)
            .setAutoCancel(true)
            .setSilent(silent)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(tap)
            .build()
        @Suppress("MissingPermission")
        NotificationManagerCompat.from(context).notify(tag, 1, n)
    }

    /** The chat was opened or read: its alert has nothing left to say. */
    fun clear(context: Context, chatId: String) = NotificationManagerCompat.from(context).cancel("chat-$chatId", 1)

    /** Signing out takes the chats' names and faces off the phone's launcher too. */
    fun forget(context: Context) {
        runCatching { ShortcutManagerCompat.removeAllDynamicShortcuts(context) }
        NotificationManagerCompat.from(context).cancelAll()
    }

    /** A face, square: the photo, or the initials on the name's colours as the app draws them (Components.kt, Avatar). */
    suspend fun face(name: String, hue: Int, photo: String): Bitmap {
        val out = Bitmap.createBitmap(FACE, FACE, Bitmap.Config.ARGB_8888)
        val g = Canvas(out)
        val pic = if (photo.isEmpty()) null else withTimeoutOrNull(2_500) { ParleyApp.instance.repo.picture(photo, maxSide = 256) }
        if (pic != null) {
            val soft = if (android.os.Build.VERSION.SDK_INT >= 26 && pic.config == Bitmap.Config.HARDWARE) pic.copy(Bitmap.Config.ARGB_8888, false) else pic
            val side = minOf(soft.width, soft.height)
            val l = (soft.width - side) / 2; val t = (soft.height - side) / 2
            g.drawBitmap(soft, Rect(l, t, l + side, t + side), Rect(0, 0, FACE, FACE), Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG))
            return out
        }
        val (a, b) = hueColors(hue)
        g.drawPaint(Paint().apply { shader = LinearGradient(0f, 0f, FACE.toFloat(), FACE.toFloat(), a.toArgb(), b.toArgb(), Shader.TileMode.CLAMP) })
        val ink = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.WHITE; textSize = FACE * 0.38f; textAlign = Paint.Align.CENTER; typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD) }
        g.drawText(initials(name), FACE / 2f, FACE / 2f - (ink.descent() + ink.ascent()) / 2f, ink)
        return out
    }

    private fun round(b: Bitmap): Bitmap {
        val out = Bitmap.createBitmap(b.width, b.height, Bitmap.Config.ARGB_8888)
        Canvas(out).drawCircle(b.width / 2f, b.height / 2f, b.width / 2f, Paint(Paint.ANTI_ALIAS_FLAG).apply { shader = BitmapShader(b, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP) })
        return out
    }

    /** An adaptive icon shows only its middle two thirds: the face stands there whole, its own edges drawn out behind it. */
    private fun padded(b: Bitmap): Bitmap {
        val s = b.width * 3 / 2
        val out = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888)
        val g = Canvas(out); val at = (s - b.width) / 2
        g.drawBitmap(b, null, Rect(0, 0, s, s), Paint(Paint.FILTER_BITMAP_FLAG))
        g.drawBitmap(b, at.toFloat(), at.toFloat(), null)
        return out
    }
}
