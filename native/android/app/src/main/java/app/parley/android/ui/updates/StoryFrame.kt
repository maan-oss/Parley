package app.parley.android.ui.updates

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.theme.Dark

/*
 * How every story screen is laid out (story-frame.tsx, the same numbers), so text, a photo, a video and a collage are one place
 * whose contents change:
 *
 *   the ground     near black, whole screen, whatever the app's theme
 *   the card       9 by 16, as wide as the screen, under the status bar, its corners 12 round. On a screen too short for it, as
 *                  tall as there is room for and in the middle. It is what the people who see the story will see, and it never
 *                  changes size: not for the keyboard, not for a drawer.
 *   on the card    along its top, 8 in: close, who sees it and when, then what isn't about drawing on it (HD, sound, music);
 *                  along its foot, 8 in: the caption, 44 high
 *   under the card the tools in one row, 48 high in a band of 60, and Send at its end, 48 across. What a tall screen has over
 *                  goes a third above the card and the rest round the tools.
 *   the keyboard   slides over the card; the caption and the tools ride up on it.
 */
internal object StoryMeasure {
    val RADIUS = 12.dp
    const val BAR = 60f
    const val EDGE = 8f
    val GROUND = Color(0xFF0B0B0A)

    class Card(val left: Float, val top: Float, val width: Float, val height: Float, private val screen: Float, private val below: Float) {
        val bottom get() = top + height
        /** How far the row of tools stands off the foot of the screen. */
        val rest get() = below + (screen - below - bottom - 48f) / 2
    }

    /** Where the card is on a screen `w` by `h`, all in dp; `above` and `below` are the phone's own bars. */
    fun card(w: Float, h: Float, above: Float, below: Float): Card {
        val room = (h - above - below - BAR).coerceAtLeast(120f)
        val tall = minOf(w * 16f / 9f, room)
        val wide = tall * 9f / 16f
        return Card((w - wide) / 2, above + (room - tall) / 3, wide, tall, h, below)
    }
}

/** The phone's own bars, top and foot, in dp. */
@Composable
internal fun storyInsets(): Pair<Float, Float> {
    val d = LocalDensity.current
    return WindowInsets.statusBars.getTop(d) / d.density to WindowInsets.navigationBars.getBottom(d) / d.density
}

/** Rides on the keyboard: `rest` is how far this stands above the foot of the screen (dp) with the keys away. */
internal fun Modifier.ridesOnKeys(rest: Float): Modifier = composed {
    val ime = WindowInsets.ime
    graphicsLayer { translationY = -(ime.getBottom(this) - rest.dp.toPx()).coerceAtLeast(0f) }
}

/** The row under the card: the tools in one piece of dark glass, then Send. */
@Composable
internal fun StoryBar(modifier: Modifier = Modifier, tools: @Composable RowScope.() -> Unit, send: @Composable () -> Unit) {
    Row(modifier.fillMaxWidth().padding(horizontal = 12.dp).height(48.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(
            Modifier.weight(1f).height(48.dp).liquidGlass(Dark, CircleShape).padding(horizontal = 6.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceEvenly, content = tools,
        )
        send()
    }
}

/** A tool in that row: 44 by 48 to touch, its mark at 22; on, it is lit. */
@Composable
internal fun StoryTool(icon: LineIcon, label: String, enabled: Boolean = true, on: Boolean = false, onClick: () -> Unit) =
    StoryTool(label, enabled, on, onClick) { Icon(icon, it, size = 22.dp, stroke = 2f) }

@Composable
internal fun StoryTool(label: String, enabled: Boolean = true, on: Boolean = false, onClick: () -> Unit, mark: @Composable (Color) -> Unit) {
    val ground by animateColorAsState(if (on) Color.White else Color.White.copy(alpha = 0f), tween(160), label = "tool")
    Box(
        Modifier.width(44.dp).height(48.dp).alpha(if (enabled) 1f else 0.35f).semantics { contentDescription = label; role = Role.Button }.press(enabled = enabled, scaleTo = 0.9f, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Box(Modifier.size(38.dp).clip(CircleShape).background(ground), contentAlignment = Alignment.Center) { mark(if (on) INK_DARK else Color.White) } }
}

/** The caption's field, on the card's foot. */
internal fun Modifier.captionField(): Modifier = this.height(44.dp).glassDark(RoundedCornerShape(22.dp)).padding(horizontal = 16.dp)
