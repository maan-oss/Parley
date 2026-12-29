package app.parley.android.data

import android.Manifest
import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.IBinder
import android.os.Looper
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import app.parley.android.MainActivity
import app.parley.android.ParleyApp
import app.parley.android.R
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.resume

/** Where the phone is, from the phone's own location service (no Google services needed). */
object Where {
    fun allowed(context: Context): Boolean = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
        ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    private fun providers(lm: LocationManager): List<String> = listOfNotNull(
        if (Build.VERSION.SDK_INT >= 31) LocationManager.FUSED_PROVIDER else null, LocationManager.NETWORK_PROVIDER, LocationManager.GPS_PROVIDER,
    ).filter { runCatching { lm.isProviderEnabled(it) }.getOrDefault(false) }

    /** Where the phone last knew itself to be, at once: nothing is asked of its radio or the network. Null when it never has. */
    @SuppressLint("MissingPermission")
    fun last(context: Context, within: Long = 2 * 60_000L): Location? {
        if (!allowed(context)) return null
        val lm = context.getSystemService(LocationManager::class.java) ?: return null
        return (runCatching { lm.allProviders }.getOrNull() ?: emptyList<String>()).mapNotNull { runCatching { lm.getLastKnownLocation(it) }.getOrNull() }
            .filter { System.currentTimeMillis() - it.time < within }.minByOrNull { (System.currentTimeMillis() - it.time) / 1000.0 + it.accuracy }
    }

    /**
     * A fresh position, or the last one known when none comes in 20 seconds. Null when location is off or not allowed. Every way the
     * phone has is asked at once and the first to answer is taken: on a phone without Google's services the joined one says nothing
     * at all, and indoors the satellites don't, and waiting on the one that was silent is why a place was never sent from those.
     */
    @SuppressLint("MissingPermission")
    suspend fun now(context: Context): Location? {
        if (!allowed(context)) return null
        val lm = context.getSystemService(LocationManager::class.java) ?: return null
        val all = providers(lm)
        val fresh = if (all.isEmpty()) null else withTimeoutOrNull(20_000) {
            suspendCancellableCoroutine<Location?> { cont ->
                val listener = object : LocationListener {
                    override fun onLocationChanged(location: Location) { runCatching { lm.removeUpdates(this) }; if (cont.isActive) cont.resume(location) }
                    override fun onProviderDisabled(provider: String) {}
                    override fun onProviderEnabled(provider: String) {}
                    @Deprecated("Android 9 and older call it") override fun onStatusChanged(provider: String?, status: Int, extras: android.os.Bundle?) {}
                }
                cont.invokeOnCancellation { runCatching { lm.removeUpdates(listener) } }
                val asked = all.count { p -> runCatching { lm.requestLocationUpdates(p, 0L, 0f, listener, Looper.getMainLooper()) }.isSuccess }
                if (asked == 0 && cont.isActive) cont.resume(null)
            }
        }
        return fresh ?: last(context, Long.MAX_VALUE)
    }
}

/**
 * Keeps this phone's live location shares going while they last: a new position about every 15 seconds, sealed with each share's
 * key by the engine. A notification says it is sharing, with Stop. Ends by itself when the last share does.
 */
class LiveLocationService : Service(), LocationListener {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO + app.parley.android.data.steady)
    private var listening = false
    private var best: Location? = null
    private var sending: kotlinx.coroutines.Job? = null
    private var ending: kotlinx.coroutines.Job? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            val ids = shares.value.keys.toList()
            scope.launch { for (id in ids) runCatching { ParleyApp.instance.repo.engine.stopLive(id) } }
            for (id in ids) takeBack(this, id)
            shares.value = emptyMap()
            keep(this)
            finish()
            return START_NOT_STICKY
        }
        // Started again by Android after it closed the app: the shares still going are the ones it kept.
        if (shares.value.isEmpty()) shares.value = kept(this)
        val nm = getSystemService(NotificationManager::class.java)
        if (nm.getNotificationChannel(CHANNEL) == null) nm.createNotificationChannel(NotificationChannel(CHANNEL, t("thread.preview.live"), NotificationManager.IMPORTANCE_LOW))
        val open = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE)
        val stop = PendingIntent.getService(this, 1, Intent(this, LiveLocationService::class.java).setAction(ACTION_STOP), PendingIntent.FLAG_IMMUTABLE)
        val n: Notification = NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.mipmap.ic_launcher_monochrome)
            .setContentTitle(t("thread.location.notify.hidden"))
            .setContentText(heading(this)?.let { if (it.isEmpty()) t("thread.location.notify.untilArrive") else t("thread.location.notify.untilArrivePlace", "place" to it) } ?: t("thread.native.liveNote"))
            .setOngoing(true)
            .setContentIntent(open)
            .addAction(0, t("thread.location.stop"), stop)
            .build()
        try {
            if (Build.VERSION.SDK_INT >= 30) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION) else startForeground(ID, n)
        } catch (e: Exception) {
            stopSelf()
            return START_NOT_STICKY
        }
        listen()
        endInTime()
        return START_STICKY
    }

    @SuppressLint("MissingPermission")
    private fun listen() {
        if (listening || !Where.allowed(this)) return
        val lm = getSystemService(LocationManager::class.java) ?: return
        // Satellites and the network both: indoors, or on a phone without Google's services, only one of them may ever answer.
        for (p in listOf(LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER)) runCatching { lm.requestLocationUpdates(p, 15_000L, 10f, this, Looper.getMainLooper()) }.onSuccess { listening = true }
    }

    /** It ends when the last share does, by the clock: a phone lying still hears of no new place that would say so. */
    private fun endInTime() {
        ending?.cancel()
        ending = scope.launch(Dispatchers.Main) {
            while (true) {
                val left = (shares.value.values.maxOrNull() ?: 0L) - System.currentTimeMillis()
                if (left <= 0) break
                kotlinx.coroutines.delay(left.coerceAtMost(60_000L))
            }
            shares.value = emptyMap()
            keep(this@LiveLocationService)
            finish()
        }
    }

    // Android 10 and older call these, and have nothing of their own for them: without them, location switched off closed the app.
    override fun onProviderEnabled(provider: String) {}
    override fun onProviderDisabled(provider: String) {}
    @Deprecated("Android 9 and older call it") override fun onStatusChanged(provider: String?, status: Int, extras: android.os.Bundle?) {}

    override fun onLocationChanged(location: Location) {
        val now = System.currentTimeMillis()
        val live = shares.value.filterValues { it > now }
        if (live.size != shares.value.size) shares.value = live
        if (live.isEmpty()) return finish()
        // A rough place from the network never takes over from a sharp one just had.
        val before = best
        if (before != null && now - before.time < 40_000 && location.accuracy > before.accuracy * 2 && location.accuracy > 60f) return
        best = location
        // On a slow connection only the newest is sent: older ones still waiting would come late and move them backwards.
        sending?.cancel()
        sending = scope.launch {
            for (id in live.keys) {
                for (wait in longArrayOf(0, 2_000, 5_000)) { kotlinx.coroutines.delay(wait); if (runCatching { ParleyApp.instance.repo.engine.livePosition(id, location.latitude, location.longitude) }.isSuccess) break }
                // Within reach of where it was going, by a fix sharp enough to say so (lib/message-meta.ts): arrived.
                val trip = trips(this@LiveLocationService).optJSONObject(id) ?: continue
                val away = FloatArray(1).also { Location.distanceBetween(location.latitude, location.longitude, trip.optDouble("lat"), trip.optDouble("lng"), it) }[0]
                if (away <= ARRIVE_WITHIN_M && (!location.hasAccuracy() || location.accuracy <= ARRIVE_ACCURACY_M)) {
                    // Seen through to its end, whatever newer place comes meanwhile: cut off half way, a check in's "late" would still go.
                    kotlinx.coroutines.withContext(kotlinx.coroutines.NonCancellable) { arrive(this@LiveLocationService, id, trip) }
                }
            }
        }
    }

    private fun finish() {
        runCatching { getSystemService(LocationManager::class.java)?.removeUpdates(this) }
        listening = false
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        ending?.cancel()
        runCatching { getSystemService(LocationManager::class.java)?.removeUpdates(this) }
        super.onDestroy()
    }

    companion object {
        private const val CHANNEL = "live-location"
        private const val ID = 9
        private const val ACTION_STOP = "stop"

        /** This phone's live shares going now: message id to when it ends. */
        val shares = MutableStateFlow<Map<String, Long>>(emptyMap())

        private const val ARRIVE_WITHIN_M = 150f
        private const val ARRIVE_ACCURACY_M = 250f
        private fun prefs(context: Context) = context.getSharedPreferences("parley.live", Context.MODE_PRIVATE)
        private fun keep(context: Context) = prefs(context).edit().putString("shares", org.json.JSONObject(shares.value as Map<*, *>).toString()).apply()
        private fun kept(context: Context): Map<String, Long> = runCatching {
            val o = org.json.JSONObject(prefs(context).getString("shares", "{}")!!)
            o.keys().asSequence().associateWith { o.getLong(it) }.filterValues { it > System.currentTimeMillis() }
        }.getOrDefault(emptyMap())

        /** Shares with somewhere to get to, by message id: {chat, lat, lng, name, from, held}. `held` is a check in's message. */
        private fun trips(context: Context) = runCatching { org.json.JSONObject(prefs(context).getString("trips", "{}")!!) }.getOrDefault(org.json.JSONObject())
        @Synchronized
        private fun setTrip(context: Context, id: String, trip: org.json.JSONObject?): org.json.JSONObject? {
            val all = trips(context)
            val had = all.optJSONObject(id)
            if (trip != null) all.put(id, trip) else all.remove(id)
            prefs(context).edit().putString("trips", all.toString()).commit()
            return had
        }

        /** Where the first share with a destination is going, for the notification; "" for a spot with no name, null for none. */
        private fun heading(context: Context): String? = trips(context).let { all -> shares.value.keys.firstNotNullOfOrNull { all.optJSONObject(it) }?.optString("name") }

        /** Stopped by hand or arrived: a check in's message is taken back before it goes, so nobody is told they're late. */
        private fun takeBack(context: Context, id: String) {
            val held = setTrip(context, id, null)?.optString("held").orEmpty()
            if (held.isNotEmpty()) CoroutineScope(Dispatchers.IO + app.parley.android.data.steady).launch { runCatching { ParleyApp.instance.repo.action("cancelScheduledMessage", org.json.JSONArray().put(held).toString()) } }
        }

        /** Arrived (live-location.tsx arrive): the note in the chat, then the stop, so those watching see Arrived. */
        private suspend fun arrive(context: Context, id: String, trip: org.json.JSONObject) {
            // The first to take it posts it; a second position a moment later finds nothing to do.
            val mine = setTrip(context, id, null) ?: return
            val engine = ParleyApp.instance.repo.engine
            val meta = org.json.JSONObject().put("lat", trip.optDouble("lat")).put("lng", trip.optDouble("lng"))
                .put("arrived", org.json.JSONObject().put("share", id).put("at", System.currentTimeMillis()).put("from", trip.optLong("from")))
            trip.optString("name").takeIf { it.isNotEmpty() }?.let { meta.put("place", it) }
            runCatching { engine.sendKind(trip.optString("chat"), "location", "", meta.toString(), null) }
            mine.optString("held").takeIf { it.isNotEmpty() }?.let { held -> runCatching { ParleyApp.instance.repo.action("cancelScheduledMessage", org.json.JSONArray().put(held).toString()) } }
            stop(context, id)
        }

        /** A check in's message (its id on the server) goes with the share it is about. */
        fun checkIn(context: Context, messageId: String, held: String) {
            val trip = trips(context).optJSONObject(messageId)
            if (trip == null) CoroutineScope(Dispatchers.IO + app.parley.android.data.steady).launch { runCatching { ParleyApp.instance.repo.action("cancelScheduledMessage", org.json.JSONArray().put(held).toString()) } }
            else setTrip(context, messageId, trip.put("held", held))
        }

        fun start(context: Context, messageId: String, until: Long, trip: org.json.JSONObject? = null) {
            if (trip != null) setTrip(context, messageId, trip)
            shares.update { it + (messageId to until) }
            keep(context)
            ContextCompat.startForegroundService(context, Intent(context, LiveLocationService::class.java))
        }

        fun stop(context: Context, messageId: String) {
            shares.update { it - messageId }
            keep(context)
            takeBack(context, messageId)
            CoroutineScope(Dispatchers.IO + app.parley.android.data.steady).launch { runCatching { ParleyApp.instance.repo.engine.stopLive(messageId) } }
            if (shares.value.isEmpty()) context.startService(Intent(context, LiveLocationService::class.java).setAction(ACTION_STOP))
        }
    }
}
