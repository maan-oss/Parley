package app.parley.android.calls

import app.parley.android.data.t
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import app.parley.android.MainActivity
import app.parley.android.R

/** Keeps a call going while Parley is in the background: Android lets the microphone (and camera) run from a foreground service. */
class CallService : Service() {
    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val nm = getSystemService(NotificationManager::class.java)
        if (nm.getNotificationChannel(CHANNEL) == null) nm.createNotificationChannel(NotificationChannel(CHANNEL, app.parley.android.data.t("calls.native.channel"), NotificationManager.IMPORTANCE_LOW))
        val open = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE)
        val view = Calls.view.value?.takeIf { it.phase != Calls.Phase.Ended }
        val group = if (view == null) GroupCalls.view.value else null
        val n: Notification = NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle((view?.name ?: group?.chatName)?.ifBlank { null } ?: t("settings.plus.iconDefault"))
            .setContentText(app.parley.android.data.t(if ((view?.video ?: group?.video) == true) "calls.native.ongoingVideo" else "calls.native.ongoingVoice"))
            .setOngoing(true)
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setContentIntent(open)
            .build()
        val camera = (view?.cameraOn ?: group?.cameraOn) == true && ContextCompat.checkSelfPermission(this, android.Manifest.permission.CAMERA) == android.content.pm.PackageManager.PERMISSION_GRANTED
        try {
            if (Build.VERSION.SDK_INT >= 30) {
                val type = ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE or (if (camera) ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA else 0)
                startForeground(ID, n, type)
            } else startForeground(ID, n)
        } catch (e: Exception) {
            stopSelf()
        }
        return START_NOT_STICKY
    }

    companion object {
        private const val CHANNEL = "calls-live"
        private const val ID = 7

        fun start(context: Context) {
            try { ContextCompat.startForegroundService(context, Intent(context, CallService::class.java)) } catch (e: Exception) {}
        }

        fun stop(context: Context) {
            context.stopService(Intent(context, CallService::class.java))
        }
    }
}
