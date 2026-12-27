package app.parley.android.ui.theme

import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import app.parley.android.ParleyApp
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map
import org.json.JSONObject

// How messages are drawn in every chat (Settings, Appearance), as the website keeps it: the size of their words (lib/text-scale.ts),
// and how round their bubbles are (lib/bubbles.ts).

internal const val MESSAGE_SIZE = 15
internal const val BUBBLE_CORNERS = 22
internal val MESSAGE_SIZES = 12..30
internal val CORNER_SIZES = 4..24

internal data class MessageLook(val size: Int = MESSAGE_SIZE, val corners: Int = BUBBLE_CORNERS)

internal fun messageLookOf(s: JSONObject) = MessageLook(
    s.optInt("messageSize", MESSAGE_SIZE).takeIf { it in MESSAGE_SIZES } ?: MESSAGE_SIZE,
    s.optInt("bubbleCorners", BUBBLE_CORNERS).takeIf { it in CORNER_SIZES } ?: BUBBLE_CORNERS,
)

/**
 * The app at another text size: Parley's own (Appearance) times the phone's. Half of it goes to the words and half to everything
 * round them (rows, keys, pictures, gaps), so a pill or a key grows with what is written in it and nothing is cut off or runs over.
 */
@Composable
internal fun TextSized(base: androidx.compose.ui.unit.Density, scale: Float, content: @Composable () -> Unit) {
    val whole = (base.fontScale * scale).coerceIn(0.8f, 1.7f)
    val part = kotlin.math.sqrt(whole)
    val now = androidx.compose.ui.platform.LocalConfiguration.current
    val sized = remember(now, part) { if (part == 1f) now else android.content.res.Configuration(now).apply { screenWidthDp = (now.screenWidthDp / part).toInt(); screenHeightDp = (now.screenHeightDp / part).toInt() } }
    androidx.compose.runtime.CompositionLocalProvider(
        androidx.compose.ui.platform.LocalDensity provides androidx.compose.ui.unit.Density(base.density * part, part),
        androidx.compose.ui.platform.LocalConfiguration provides sized, content = content,
    )
}

/** What has a set place and little room (a chat's header, the tab bar): it grows with the text only a little, so its words still fit. */
@Composable
internal fun Snug(content: @Composable () -> Unit) {
    val d = androidx.compose.ui.platform.LocalDensity.current
    val part = d.fontScale
    if (part <= 1.05f) return content()
    androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalDensity provides androidx.compose.ui.unit.Density(d.density / part * 1.03f, 1.05f), content = content)
}

/** What a slider under a finger says, before it is let go and saved. */
internal object MessageLive {
    var size by mutableStateOf<Int?>(null)
    var corners by mutableStateOf<Int?>(null)
    /** The app's own text size, while its slider is held: the sample over the slider shows it, and the app takes it once let go. */
    var scale by mutableStateOf<Double?>(null)
}

/** A preview's own look, where it isn't the one in use (a style's card). */
internal val LocalMessageLook = compositionLocalOf<MessageLook?> { null }

@Composable
internal fun messageLook(): MessageLook {
    LocalMessageLook.current?.let { return it }
    val settings = ParleyApp.instance.repo.settings
    val look by remember(settings) { settings.map(::messageLookOf).distinctUntilChanged() }.collectAsState(messageLookOf(settings.value))
    return look.copy(size = MessageLive.size ?: look.size, corners = MessageLive.corners ?: look.corners)
}
