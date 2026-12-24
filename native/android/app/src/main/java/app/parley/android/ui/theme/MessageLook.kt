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
// how round their bubbles are (lib/bubbles.ts) and their style (lib/message-style.ts).

internal const val MESSAGE_SIZE = 15
internal const val BUBBLE_CORNERS = 22
internal val MESSAGE_SIZES = 12..30
internal val CORNER_SIZES = 4..24
internal val MESSAGE_STYLES = listOf("bubbles", "plain", "outline", "compact", "edge")

internal data class MessageLook(val size: Int = MESSAGE_SIZE, val corners: Int = BUBBLE_CORNERS, val style: String = "bubbles")

internal fun messageLookOf(s: JSONObject) = MessageLook(
    s.optInt("messageSize", MESSAGE_SIZE).takeIf { it in MESSAGE_SIZES } ?: MESSAGE_SIZE,
    s.optInt("bubbleCorners", BUBBLE_CORNERS).takeIf { it in CORNER_SIZES } ?: BUBBLE_CORNERS,
    s.optString("messageStyle").takeIf { it in MESSAGE_STYLES && (it == "bubbles" || app.parley.android.ui.settings.hasPlus()) } ?: "bubbles",
)

/** What a slider under a finger says, before it is let go and saved. */
internal object MessageLive {
    var size by mutableStateOf<Int?>(null)
    var corners by mutableStateOf<Int?>(null)
    /** The app's own text size, while its slider is held (MainActivity). */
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

/** The palette in a message style (globals.css [data-message-style]): outline and edge keep the sent colour for their line. */
internal fun inStyleOf(p: Palette, style: String): Palette = when (style) {
    // A theirs with no bubble still has to be read over a picture: a veil of the page itself, unseen on a plain page.
    "plain" -> p.copy(bubbleIn = p.background.copy(alpha = 0.8f))
    // Paper, and a clean line in the sent colour.
    "outline" -> p.copy(bubbleLine = p.bubbleOut, bubbleIn = p.background, bubbleOut = lerp(p.background, p.bubbleOut.copy(alpha = 1f), 0.05f), bubbleOutText = p.foreground, readOnOut = Color(0xFF2F7BF6))
    // A light wash of each side's colour with a bar of it down the side.
    "edge" -> p.copy(bubbleLine = p.bubbleOut, bubbleIn = lerp(p.background, p.foreground, 0.05f), bubbleOut = lerp(p.background, p.bubbleOut.copy(alpha = 1f), 0.15f), bubbleOutText = p.foreground, readOnOut = Color(0xFF2F7BF6))
    else -> p
}
