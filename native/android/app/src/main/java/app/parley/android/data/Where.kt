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
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.resume

/** Where the phone is, from the phone's own location service (no Google services needed). */
object Where {
    fun allowed(context: Context): Boolean = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
        ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    private fun provider(lm: LocationManager): String? = when {
        Build.VERSION.SDK_INT >= 31 && lm.isProviderEnabled(LocationManager.FUSED_PROVIDER) -> LocationManager.FUSED_PROVIDER
        lm.isProviderEnabled(LocationManager.GPS_PROVIDER) -> LocationManager.GPS_PROVIDER
        lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER) -> LocationManager.NETWORK_PROVIDER
        else -> null
    }

    /** A fresh position (within 20 seconds), or the last one known when none comes. Null when location is off or not allowed. */
    @SuppressLint("MissingPermission")
    suspend fun now(context: Context): Location? {
        if (!allowed(context)) return null
        val lm = context.getSystemService(LocationManager::class.java) ?: return null
        val p = provider(lm) ?: return null
        val fresh = withTimeoutOrNull(20_000) {
            suspendCancellableCoroutine<Location?> { cont ->
                if (Build.VERSION.SDK_INT >= 30) {
                    val cancel = android.os.CancellationSignal()
                    cont.invokeOnCancellation { cancel.cancel() }
                    lm.getCurrentLocation(p, cancel, ContextCompat.getMainExecutor(context)) { if (cont.isActive) cont.resume(it) }
                } else {
                    val listener = object : LocationListener {
                        override fun onLocationChanged(location: Location) {
                            lm.removeUpdates(this)
                            if (cont.isActive) cont.resume(location)
                        }
                    }
                    cont.invokeOnCancellation { lm.removeUpdates(listener) }
                    @Suppress("DEPRECATION")
                    lm.requestSingleUpdate(p, listener, Looper.getMainLooper())
                }
            }
        }
        return fresh ?: listOf(LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER).mapNotNull { runCatching { lm.getLastKnownLocation(it) }.getOrNull() }.maxByOrNull { it.time }
    }
}

/**
 * Keeps this phone's live location shares going while they last: a new position about every 15 seconds, sealed with each share's
 * key by the engine. A notification says it is sharing, with Stop. Ends by itself when the last share does.
 */
class LiveLocationService : Service(), LocationListener {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var listening = false

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            val ids = shares.value.keys.toList()
            scope.launch { for (id in ids) runCatching { ParleyApp.instance.repo.engine.stopLive(id) } }
            shares.value = emptyMap()
            finish()
            return START_NOT_STICKY
        }
        val nm = getSystemService(NotificationManager::class.java)
        if (nm.getNotificationChannel(CHANNEL) == null) nm.createNotificationChannel(NotificationChannel(CHANNEL, "Live location", NotificationManager.IMPORTANCE_LOW))
        val open = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE)
        val stop = PendingIntent.getService(this, 1, Intent(this, LiveLocationService::class.java).setAction(ACTION_STOP), PendingIntent.FLAG_IMMUTABLE)
        val n: Notification = NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.mipmap.ic_launcher_monochrome)
            .setContentTitle("Sharing your live location")
            .setContentText("Parley sends where you are to the chat until you stop or the time runs out.")
            .setOngoing(true)
            .setContentIntent(open)
            .addAction(0, "Stop sharing", stop)
            .build()
        try {
            if (Build.VERSION.SDK_INT >= 30) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION) else startForeground(ID, n)
        } catch (e: Exception) {
            stopSelf()
            return START_NOT_STICKY
        }
        listen()
        return START_STICKY
    }

    @SuppressLint("MissingPermission")
    private fun listen() {
        if (listening || !Where.allowed(this)) return
        val lm = getSystemService(LocationManager::class.java) ?: return
        val p = when {
            Build.VERSION.SDK_INT >= 31 && lm.isProviderEnabled(LocationManager.FUSED_PROVIDER) -> LocationManager.FUSED_PROVIDER
            lm.isProviderEnabled(LocationManager.GPS_PROVIDER) -> LocationManager.GPS_PROVIDER
            else -> LocationManager.NETWORK_PROVIDER
        }
        runCatching { lm.requestLocationUpdates(p, 15_000L, 10f, this, Looper.getMainLooper()) }.onSuccess { listening = true }
    }

    override fun onLocationChanged(location: Location) {
        val now = System.currentTimeMillis()
        val live = shares.value.filterValues { it > now }
        if (live.size != shares.value.size) shares.value = live
        if (live.isEmpty()) return finish()
        scope.launch { for (id in live.keys) runCatching { ParleyApp.instance.repo.engine.livePosition(id, location.latitude, location.longitude) } }
    }

    private fun finish() {
        runCatching { getSystemService(LocationManager::class.java)?.removeUpdates(this) }
        listening = false
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        runCatching { getSystemService(LocationManager::class.java)?.removeUpdates(this) }
        super.onDestroy()
    }

    companion object {
        private const val CHANNEL = "live-location"
        private const val ID = 9
        private const val ACTION_STOP = "stop"

        /** This phone's live shares going now: message id to when it ends. */
        val shares = MutableStateFlow<Map<String, Long>>(emptyMap())

        fun start(context: Context, messageId: String, until: Long) {
            shares.value = shares.value + (messageId to until)
            ContextCompat.startForegroundService(context, Intent(context, LiveLocationService::class.java))
        }

        fun stop(context: Context, messageId: String) {
            shares.value = shares.value - messageId
            CoroutineScope(Dispatchers.IO).launch { runCatching { ParleyApp.instance.repo.engine.stopLive(messageId) } }
            if (shares.value.isEmpty()) context.startService(Intent(context, LiveLocationService::class.java).setAction(ACTION_STOP))
        }
    }
}
