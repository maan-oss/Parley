package app.parley.android.push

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
    private const val CHANNEL = "messages"

    /** Whether Firebase is set up in this build (it needs the app's google-services.json). */
    fun available(context: Context): Boolean = FirebaseApp.getApps(context).isNotEmpty() || runCatching { FirebaseApp.initializeApp(context) != null }.getOrDefault(false)

    fun sealKey(context: Context): String {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        prefs.getString("key", null)?.let { return it }
        val raw = ByteArray(32).also { SecureRandom().nextBytes(it) }
        val key = Base64.encodeToString(raw, Base64.NO_WRAP)
        prefs.edit().putString("key", key).apply()
        return key
    }

    /** Asks Firebase for this install's token and gives it to the server with the seal key. */
    fun register(context: Context) {
        if (!available(context)) return
        FirebaseMessaging.getInstance().token.addOnSuccessListener { token -> send(context, token) }
    }

    fun send(context: Context, token: String) {
        val key = sealKey(context)
        CoroutineScope(Dispatchers.IO).launch { ParleyApp.instance.repo.engine.registerPush("android", token, key) }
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
            nm.createNotificationChannel(NotificationChannel(CHANNEL, "Messages", NotificationManager.IMPORTANCE_HIGH).apply { description = "New messages" })
        }
    }

    fun show(context: Context, fields: JSONObject) {
        if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
        channel(context)
        val tag = fields.optString("tag", "parley")
        val url = fields.optString("url", "/chats")
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra("url", url)
        }
        val tap = PendingIntent.getActivity(context, tag.hashCode(), intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val n = NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(R.mipmap.ic_launcher_monochrome)
            .setContentTitle(fields.optString("title", "Parley"))
            .setContentText(fields.optString("body", "New message"))
            .setAutoCancel(true)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(tap)
            .build()
        NotificationManagerCompat.from(context).notify(tag, 1, n)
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
        // With the app open, the chat itself shows the message; an alert is only for when it's away.
        if (ParleyApp.instance.foreground) return
        Alerts.show(this, fields)
    }
}
