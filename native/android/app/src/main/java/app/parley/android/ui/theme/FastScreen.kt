package app.parley.android.ui.theme

import android.os.Build
import android.view.Choreographer
import android.view.Window
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.coroutines.resume

/**
 * Every frame the phone's screen can show. Many phones hold an app to sixty a second unless it asks; this asks for the fastest the
 * screen has at the size it is at now (a hundred and twenty on most newer phones). With Power saving on, the phone decides.
 */
object FastScreen {
    fun ask(window: Window, on: Boolean) {
        runCatching {
            @Suppress("DEPRECATION") val display = window.windowManager.defaultDisplay
            val id = if (on) pick(display.mode.modeId, display.supportedModes.map { Mode(it.modeId, it.physicalWidth, it.physicalHeight, it.refreshRate) }) else 0
            val look = window.attributes
            if (look.preferredDisplayModeId != id) { look.preferredDisplayModeId = id; window.attributes = look }
            // Android 15 and later also slow what is drawn, to spare the battery, unless told not to.
            if (Build.VERSION.SDK_INT >= 35) window.isFrameRatePowerSavingsBalanced = !on
        }
    }

    class Mode(val id: Int, val width: Int, val height: Int, val rate: Float)

    /** The fastest of the modes as large as the one it is in; 0 (the phone's own choice) when there is nothing faster than sixty. */
    fun pick(now: Int, modes: List<Mode>): Int {
        val at = modes.firstOrNull { it.id == now } ?: return 0
        return modes.filter { it.width == at.width && it.height == at.height }.maxByOrNull { it.rate }?.takeIf { it.rate > 61f }?.id ?: 0
    }

    /** The same for what is playing, which a screen test (whose frames come without end) follows by the clock. */
    suspend fun beat() = if (Build.FINGERPRINT == "robolectric") kotlinx.coroutines.delay(16) else frame()

    /** Until the screen's next frame, for what moves outside Compose. With the screen off there are none: it goes on all the same. */
    suspend fun frame() {
        withTimeoutOrNull(40) {
            suspendCancellableCoroutine { go ->
                val call = Choreographer.FrameCallback { if (go.isActive) go.resume(Unit) }
                Choreographer.getInstance().postFrameCallback(call)
                go.invokeOnCancellation { Choreographer.getInstance().removeFrameCallback(call) }
            }
        }
    }
}
