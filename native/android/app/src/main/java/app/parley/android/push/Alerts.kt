package app.parley.android.push

import app.parley.android.data.t
import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.util.Base64
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import app.parley.android.MainActivity
import app.parley.android.ParleyApp
import app.parley.android.R
import com.google.firebase.FirebaseApp
import com.google.firebase.messaging.FirebaseMessaging
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/**
 * Alerts while the app is closed, through Firebase Cloud Messaging (lib/server/native-push.ts). Each install makes its own 32-byte
 * key and registers it with its token; the server seals every alert's words with it (AES-256-GCM), so Google carries them
 * without reading them, and this app opens them and draws the alert itself.
 */
object Alerts {
    private const val PREFS = "parley.push"
    internal const val CHANNEL = "messages"

    /** Whether Firebase is set up in this build (it needs the app's google-services.json). */
    fun available(context: Context): Boolean = FirebaseApp.getApps(context).isNotEmpty() || runCatching { FirebaseApp.initializeApp(context) != null }.getOrDefault(false)

    fun sealKey(context: Context): String {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        // Kept wrapped by the phone's key store (KeyBox); one from before that is taken over, so alerts on their way still open.
        val old = prefs.getString("key", null)
        val raw = app.parley.android.data.KeyBox.key(context, "push", old?.let { Base64.decode(it, Base64.NO_WRAP) })
        if (raw.isNotEmpty() && raw.size == 32 && app.parley.android.data.KeyBox.kept(context, "push")) { if (old != null) prefs.edit().remove("key").apply(); return Base64.encodeToString(raw, Base64.NO_WRAP) }
        // A phone without a key store.
        return old ?: Base64.encodeToString(ByteArray(32).also { SecureRandom().nextBytes(it) }, Base64.NO_WRAP).also { prefs.edit().putString("key", it).apply() }
    }

    /** Asks Firebase for this install's token and gives it to the server with the seal key. */
    fun register(context: Context) {
        if (!available(context)) return
        FirebaseMessaging.getInstance().token.addOnSuccessListener { token -> send(context, token) }
    }

    fun send(context: Context, token: String) {
        val key = sealKey(context)
        CoroutineScope(Dispatchers.IO + app.parley.android.data.steady).launch { app.parley.android.data.Front.alerted = ParleyApp.instance.repo.engine.registerPush("android", token, key) }
    }

    fun open(context: Context, sealed: String): JSONObject? = try {
        val all = Base64.decode(sealed, Base64.DEFAULT)
        val raw = Base64.decode(sealKey(context), Base64.DEFAULT)
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, SecretKeySpec(raw, "AES"), GCMParameterSpec(128, all, 0, 12))
        JSONObject(String(cipher.doFinal(all, 12, all.size - 12), Charsets.UTF_8))
    } catch (e: Exception) {
        null
    }

    fun channel(context: Context) {
        if (Build.VERSION.SDK_INT < 26) return
        val nm = context.getSystemService(NotificationManager::class.java)
        if (nm.getNotificationChannel(CHANNEL) == null) {
            nm.createNotificationChannel(NotificationChannel(CHANNEL, t("chats.search.messages"), NotificationManager.IMPORTANCE_HIGH).apply { description = t("setup.alerts.messages") })
        }
    }

    fun allowed(context: Context): Boolean = Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED

    fun show(context: Context, fields: JSONObject) {
        if (!allowed(context)) return
        channel(context)
        val tag = fields.optString("tag", "parley")
        val url = fields.optString("url", "/chats")
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("url", url)
        }
        val tap = PendingIntent.getActivity(context, tag.hashCode(), intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val n = NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.ic_alert)
            .setContentTitle(fields.optString("title", "Parley"))
            .setContentText(fields.optString("body", app.parley.android.data.t("chats.alert.newMessage")))
            .setAutoCancel(true)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(tap)
            .build()
        NotificationManagerCompat.from(context).notify(tag, 1, n)
    }
}

/** An incoming call while Parley is closed: the phone's own call screen (full screen when locked), ringing, with Accept and
 * Decline. Accept opens Parley, which hears the ring again as it connects and answers it; Decline answers no from here. */
object Ring {
    // One channel per ringtone, as a channel's sound is fixed once made: the one in use is made when needed and the others go.
    // A sound of one's own can't be a channel's sound, so it rings here with Parley's own.
    private fun channel(context: Context, nm: NotificationManager): String {
        val ring = runCatching { app.parley.android.calls.Rings.chosen() }.getOrDefault("classic").takeIf { it in app.parley.android.calls.Rings.NAMES || app.parley.android.calls.PhoneRings.isPhone(it) } ?: "classic"
        val phones = app.parley.android.calls.PhoneRings.isPhone(ring)
        // Its sound's resource number in the name too: a new build can number it differently, and the channel then follows.
        val id = if (phones) "calls-ring-2-phone-${ring.hashCode()}" else "calls-ring-3-$ring-${app.parley.android.calls.Rings.rawId(ring)}"
        if (Build.VERSION.SDK_INT < 26) return id
        if (nm.getNotificationChannel(id) == null) {
            val sound = if (phones) app.parley.android.calls.PhoneRings.uriOf(ring) else android.net.Uri.parse("android.resource://${context.packageName}/${app.parley.android.calls.Rings.rawId(ring)}")
            nm.createNotificationChannel(NotificationChannel(id, t("notices.native.callsChannel"), NotificationManager.IMPORTANCE_HIGH).apply {
                description = t("notices.native.callsChannelNote")
                setSound(sound, android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_NOTIFICATION_RINGTONE).setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 700, 900, 700, 900)
            })
        }
        nm.notificationChannels.filter { it.id.startsWith("calls-ring-") && it.id != id }.forEach { nm.deleteNotificationChannel(it.id) }
        return id
    }

    fun show(context: Context, fields: JSONObject, again: Boolean = false) {
        if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
        val nm = context.getSystemService(NotificationManager::class.java)
        val CHANNEL = try { channel(context, nm) } catch (e: SecurityException) { app.parley.android.calls.PhoneRings.choose(null); channel(context, nm) }
        val tag = fields.optString("tag", "call")
        // A group's call (tag "group-call-<chat>"): Join opens the app, which joins it once it hears it is live.
        val groupChat = if (tag.startsWith("group-call-")) tag.removePrefix("group-call-") else null
        val callId = tag.removePrefix("call-")
        // The server's ring (lib/server/native-push.ts androidFields): name, video "1"/"0", accept/decline labels.
        val caller = fields.optString("name").ifBlank { fields.optString("caller") }.ifBlank { fields.optString("title", "Parley") }
        val video = fields.optString("video").let { it == "1" || it == "true" }
        val open = { accept: Boolean, code: Int ->
            PendingIntent.getActivity(
                context, code,
                Intent(context, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                    if (groupChat != null) {
                        putExtra("url", "/chats/$groupChat")
                        if (accept) putExtra("joinGroup", groupChat)
                    } else {
                        putExtra("ringCall", callId)
                        if (accept) putExtra("acceptCall", callId)
                    }
                    app.parley.android.data.KeyBox.sign(context, this)
                },
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
            )
        }
        val decline = PendingIntent.getBroadcast(
            context, tag.hashCode() + 2,
            Intent(context, CallActions::class.java).putExtra("callId", callId).putExtra("tag", tag),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val person = androidx.core.app.Person.Builder().setName(caller).setImportant(true).build()
        val n = NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.ic_alert)
            .setContentTitle(caller)
            .setContentText(fields.optString("body", app.parley.android.data.t(if (video) "calls.push.incomingVideo" else "calls.push.incomingVoice")))
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setOngoing(true)
            .setTimeoutAfter(60_000)
            .setContentIntent(open(false, tag.hashCode()))
            .setFullScreenIntent(open(false, tag.hashCode() + 3), true)
            .setStyle(NotificationCompat.CallStyle.forIncomingCall(person, decline, open(true, tag.hashCode() + 1)).setIsVideo(video))
            .build()
        // The ringtone is one short phrase: it comes round again until the call is answered, declined or over.
        n.flags = n.flags or android.app.Notification.FLAG_INSISTENT
        app.parley.android.calls.Ringer.alerted(tag)
        // A ringtone of the phone's that Android won't let another app ring with: never at the cost of the call, which rings with Parley's.
        try { NotificationManagerCompat.from(context).notify(tag, 1, n) } catch (e: SecurityException) {
            if (again) return
            app.parley.android.calls.PhoneRings.choose(null)
            show(context, fields, again = true)
        }
    }
}

/** Decline from the ring: answered no through the engine (the session is kept on the phone), and the ring taken away. */
class CallActions : android.content.BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val callId = intent.getStringExtra("callId") ?: return
        NotificationManagerCompat.from(context).cancel(intent.getStringExtra("tag"), 1)
        val done = goAsync()
        CoroutineScope(Dispatchers.IO + app.parley.android.data.steady).launch {
            try { ParleyApp.instance.repo.engine.answerCall(callId, false, null) } catch (e: Exception) {}
            done.finish()
        }
    }
}

class ParleyMessaging : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        Alerts.send(this, token)
    }

    override fun onMessageReceived(message: RemoteMessage) {
        val data = message.data
        val fields = data["s"]?.let { Alerts.open(this, it) } ?: JSONObject(data as Map<*, *>)
        if (fields.optString("ring") == "0") {
            NotificationManagerCompat.from(this).cancel(fields.optString("tag"), 1)
            return
        }
        // A reminder (scheduler.ts): its words and where it opens, sealed under the account's vault key by one of this
        // person's devices. Opened here; the plain "Reminder" stays for one this phone can't open yet. It shows with the
        // app open too, as nothing else in the app says it is due.
        val sealed = fields.optString("sealed")
        if (sealed.isNotEmpty()) {
            val content = try {
                kotlinx.coroutines.runBlocking { kotlinx.coroutines.withTimeoutOrNull(8_000) { ParleyApp.instance.repo.engine.openOwn(sealed) } }
            } catch (e: Exception) { null }
            val opened = try { content?.takeIf { it != "null" }?.let { JSONObject(it) } } catch (e: Exception) { null }
            if (opened != null && opened.optInt("v") == 1) {
                opened.optString("title").takeIf { it.isNotBlank() }?.let { fields.put("title", it) }
                opened.optString("body").takeIf { it.isNotBlank() }?.let { fields.put("body", it) }
                opened.optString("url").takeIf { it.startsWith("/") }?.let { fields.put("url", it) }
            }
            Alerts.show(this, fields)
            return
        }
        // A plan this person asked to hear about: what its maker said, opened with the plan's key this phone kept (PlanWatches).
        val planId = fields.optString("plan")
        if (planId.isNotEmpty()) {
            // A gift that came (its plain words, when this phone hasn't the plan's key) opens the plan it is for.
            val gift = fields.optString("tag").startsWith("gift-")
            val key = app.parley.android.ui.chats.PlanWatches.key(this, planId) ?: run { if (gift) Alerts.show(this, fields); return }
            if (gift) fields.put("url", "/plan/$planId")
            val note = runCatching { JSONObject(ParleyApp.instance.repo.engine.planNote(key, fields.optString("planNote"))) }.getOrNull()
            note?.optString("title")?.takeIf { it.isNotBlank() }?.let { fields.put("title", it) }
            note?.optString("body")?.takeIf { it.isNotBlank() }?.let { fields.put("body", it) }
            Alerts.show(this, fields)
            return
        }
        // A new device of this account asks for the messages from before it: they go to it from here, with Parley closed. Only if they
        // can't is it said, as opening Parley is then what helps. (With the app open its stream has heard, and it is sending them.)
        val asker = fields.optString("history")
        if (asker.isNotEmpty()) {
            if (ParleyApp.instance.foreground) return
            val code = runCatching { kotlinx.coroutines.runBlocking { app.parley.android.ui.chats.Earlier.sendBehind(fields.optString("tag").removePrefix("history-"), asker) } }.getOrDefault("e2e.historyFailed")
            if (code.isNotEmpty()) Alerts.show(this, fields)
            return
        }
        // With the app open, the chat itself shows the message (and rings for a call); an alert is only for when it's away.
        if (ParleyApp.instance.foreground) return
        val ring = fields.opt("ring")
        if (ring == true || ring == "1" || ring == "true") { app.parley.android.data.Front.ringing(); return Ring.show(this, fields) }
        // A chat's message: opened here, then shown with its words and the face of who wrote it. What can't be is as the server said it.
        val chat = ChatAlert.chatOf(fields)
        // With alerts off it is still fetched, so it is here when Parley opens and its sender sees it was delivered.
        if (chat != null && !Alerts.allowed(this)) { runCatching { kotlinx.coroutines.runBlocking { kotlinx.coroutines.withTimeoutOrNull(7_000) { ParleyApp.instance.repo.engine.refresh() } } }; widgets(); return }
        val shown = chat != null && Alerts.allowed(this) && runCatching { kotlinx.coroutines.runBlocking { ChatAlert.show(this@ParleyMessaging, chat) } }.onFailure { android.util.Log.w("Alerts", "not opened: $it") }.getOrDefault(false)
        if (!shown) Alerts.show(this, fields)
        if (chat != null) widgets()
    }

    /** A photo for the home screen (or something for the calendar) may be what came: shown there before Android puts Parley away again. */
    private fun widgets() { runCatching { kotlinx.coroutines.runBlocking { kotlinx.coroutines.withTimeoutOrNull(9_000) { app.parley.android.home.HomeScreen.draw(this@ParleyMessaging) } } } }
}
