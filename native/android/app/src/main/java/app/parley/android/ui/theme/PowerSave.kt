package app.parley.android.ui.theme

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import org.json.JSONObject

/**
 * Power saving (power.tsx, Settings > Your data): while it is on, movement is turned down to fades, the glass is drawn solid, and
 * stickers and clips show their still, less whatever the person keeps on. Automatic turns it on while this phone's battery is
 * below the chosen charge and not charging. Whether it is on now is worked out here, on this phone.
 */
object PowerSave {
    var on by mutableStateOf(false)
        private set
    /** What it turns down now. */
    var motion by mutableStateOf(false)
        private set
    var glass by mutableStateOf(false)
        private set
    var loops by mutableStateOf(false)
        private set
    /** The battery, 0 to 100; -1 until the phone has said. */
    var level by mutableIntStateOf(-1)
        private set

    @Composable
    fun Follow(settings: JSONObject) {
        val context = LocalContext.current
        var charging by remember { mutableStateOf(true) }
        DisposableEffect(Unit) {
            val hear = object : BroadcastReceiver() { override fun onReceive(c: Context?, i: Intent?) { i?.let { read(it)?.let { ch -> charging = ch } } } }
            runCatching { context.registerReceiver(hear, IntentFilter(Intent.ACTION_BATTERY_CHANGED))?.let { read(it)?.let { ch -> charging = ch } } }
            onDispose { runCatching { context.unregisterReceiver(hear) } }
        }
        val choice = settings.optString("powerSaving", "off")
        val now = choice == "on" || (choice == "auto" && level >= 0 && !charging && level < settings.optInt("powerSavingAt", 20))
        val keep = settings.optJSONArray("powerKeep")?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
        SideEffect { on = now; motion = now && "motion" !in keep; glass = now && "glass" !in keep; loops = now && "loops" !in keep }
    }

    private fun read(i: Intent): Boolean? {
        val at = i.getIntExtra(BatteryManager.EXTRA_LEVEL, -1); val of = i.getIntExtra(BatteryManager.EXTRA_SCALE, 100)
        if (at < 0 || of <= 0) return null
        level = at * 100 / of
        return i.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0
    }
}
