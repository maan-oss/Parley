package app.parley.android.data

import android.content.Context
import android.net.TrafficStats
import android.os.Process
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/**
 * What Parley on this phone has sent and received (lib/usage.ts), for Settings → Storage and data: the app's own traffic as
 * the phone counts it, and the part of it that is photos, videos, voice notes and files. The counts stay on this phone, from
 * the day counting began (or was last reset), and nothing about them is sent anywhere.
 */
object Usage {
    var since by mutableStateOf(0L)
        private set
    var sent by mutableStateOf(0L)
        private set
    var received by mutableStateOf(0L)
        private set
    var mediaSent by mutableStateOf(0L)
        private set
    var mediaReceived by mutableStateOf(0L)
        private set
    private var lastTx = -1L
    private var lastRx = -1L
    private var loaded = false

    private fun prefs(context: Context) = context.getSharedPreferences("usage", Context.MODE_PRIVATE)

    private fun load(context: Context) {
        if (loaded) return
        loaded = true
        val p = prefs(context)
        since = p.getLong("since", 0L).takeIf { it > 0 } ?: System.currentTimeMillis().also { p.edit().putLong("since", it).apply() }
        sent = p.getLong("sent", 0L); received = p.getLong("received", 0L)
        mediaSent = p.getLong("mediaSent", 0L); mediaReceived = p.getLong("mediaReceived", 0L)
        lastTx = p.getLong("lastTx", -1L); lastRx = p.getLong("lastRx", -1L)
    }

    private fun save(context: Context) {
        prefs(context).edit().putLong("since", since).putLong("sent", sent).putLong("received", received)
            .putLong("mediaSent", mediaSent).putLong("mediaReceived", mediaReceived).putLong("lastTx", lastTx).putLong("lastRx", lastRx).apply()
    }

    /** Reads the phone's count of this app's traffic and adds what is new (the phone starts its own from zero after a restart). */
    fun refresh(context: Context) {
        load(context)
        val uid = Process.myUid()
        val tx = TrafficStats.getUidTxBytes(uid)
        val rx = TrafficStats.getUidRxBytes(uid)
        if (tx >= 0 && rx >= 0) {
            if (lastTx >= 0) sent += if (tx >= lastTx) tx - lastTx else tx
            if (lastRx >= 0) received += if (rx >= lastRx) rx - lastRx else rx
            lastTx = tx; lastRx = rx
        }
        save(context)
    }

    fun mediaOut(context: Context, bytes: Long) { load(context); mediaSent += bytes; save(context) }
    fun mediaIn(context: Context, bytes: Long) { load(context); mediaReceived += bytes; save(context) }

    fun reset(context: Context) {
        load(context)
        refresh(context)
        since = System.currentTimeMillis(); sent = 0; received = 0; mediaSent = 0; mediaReceived = 0
        save(context)
    }
}
