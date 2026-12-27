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
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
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
 *   on the card    along its top, 8 in: close at the left, everything done to it at the right in one piece of glass no wider than
 *                  what is in it (and under that, for a video, its trim strip). Nothing else stands on it.
 *   under the card 8 below it the caption, 44 high; 8 below that who sees it, when, and Send at the end, 44 high. For words, which
 *                  have no caption, the kinds of story stand in its place, so the card is one size whatever is on it.
 *   the keyboard   slides over the card; only the caption rides up on it.
 */
internal object StoryMeasure {
    val RADIUS = 12.dp
    /** What is under the card: a gap, the caption, a gap, who sees it and Send, a gap. */
    const val BAR = 112f
    const val KEY = 44f
    const val EDGE = 8f
    val GROUND = Color(0xFF0B0B0A)

    class Card(val left: Float, val top: Float, val width: Float, val height: Float, private val screen: Float, private val below: Float) {
        val bottom get() = top + height
        /** How far the row with who sees it and Send stands off the foot of the screen, and how far the caption over it does. */
        val rest get() = screen - bottom - 104f
        val capRest get() = screen - bottom - 52f
        /** How wide the rows over and under the card are: as the card, or wider where the card is narrow and the screen isn't. */
        fun span(screenW: Float) = maxOf(width, minOf(screenW, 376f))
    }

    /** Where the card is on a screen `w` by `h`, all in dp; `above` and `below` are the phone's own bars. */
    fun card(w: Float, h: Float, above: Float, below: Float): Card {
        val room = (h - above - below - BAR).coerceAtLeast(120f)
        val tall = minOf(w * 16f / 9f, room)
        val wide = tall * 9f / 16f
        return Card((w - wide) / 2, above + (room - tall) / 2, wide, tall, h, below)
    }
}

/** The phone's own bars, top and foot, in dp. */
@Composable
internal fun storyInsets(): Pair<Float, Float> {
    val d = LocalDensity.current
    return app.parley.android.ui.components.pageTop().value to app.parley.android.ui.components.pageFoot().value
}

/** Rides on the keyboard: `rest` is how far this stands above the foot of the screen (dp) with the keys away. */
internal fun Modifier.ridesOnKeys(rest: Float): Modifier = composed {
    val ime = WindowInsets.ime
    graphicsLayer { translationY = -(ime.getBottom(this) - rest.dp.toPx()).coerceAtLeast(0f) }
}

/** How wide each tool is: 44, or less where many share a small phone's width. */
private val LocalToolWidth = androidx.compose.runtime.compositionLocalOf { 44f }

/** Along the card's top: close, then the `count` tools in one piece of glass, no wider than they are. */
@Composable
internal fun StoryHead(span: Float, count: Int, modifier: Modifier = Modifier, light: Boolean = false, close: @Composable () -> Unit, tools: @Composable RowScope.() -> Unit) {
    val wide = ((span - StoryMeasure.EDGE * 2 - StoryMeasure.KEY - 8f - 6f) / count).coerceIn(32f, 44f)
    Row(modifier.width(span.dp).padding(horizontal = StoryMeasure.EDGE.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
        close()
        androidx.compose.runtime.CompositionLocalProvider(LocalToolWidth provides wide) {
            Row(Modifier.height(44.dp).then(if (light) Modifier.liquidGlass(app.parley.android.ui.theme.Light, CircleShape) else Modifier.glassDark(CircleShape)).padding(horizontal = 3.dp), verticalAlignment = Alignment.CenterVertically, content = tools)
        }
    }
}

/** Under the caption: who sees it and when, each as wide as its words, and Send at the end. */
@Composable
internal fun StoryFoot(span: Float, choice: ShareChoice, modifier: Modifier = Modifier, send: @Composable () -> Unit) {
    Row(modifier.width(span.dp).padding(horizontal = StoryMeasure.EDGE.dp).height(44.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        AudienceChips(choice, false, Modifier.weight(1f))
        send()
    }
}

/** The caption's field, under the card. */
@Composable
internal fun StoryCaption(value: String, max: Int, modifier: Modifier = Modifier, onValue: (String) -> Unit) {
    val focus = androidx.compose.ui.platform.LocalFocusManager.current
    Box(modifier.fillMaxWidth().captionField(), contentAlignment = Alignment.CenterStart) {
        val style = app.parley.android.ui.theme.P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp, color = Color.White)
        if (value.isEmpty()) app.parley.android.ui.components.Txt(t("status.compose.captionPlaceholder"), style, color = Color.White.copy(alpha = 0.55f), maxLines = 1)
        androidx.compose.foundation.text.BasicTextField(
            value, { if (it.length <= max) onValue(it) }, textStyle = style, cursorBrush = androidx.compose.ui.graphics.SolidColor(Color.White), singleLine = true,
            keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.Sentences, imeAction = androidx.compose.ui.text.input.ImeAction.Done),
            keyboardActions = androidx.compose.foundation.text.KeyboardActions(onDone = { focus.clearFocus() }),
            modifier = Modifier.fillMaxWidth().semantics { contentDescription = t("status.compose.caption") },
        )
    }
}

/** A tool along the top: 44 to touch where there is room, its mark at 22; on, it is lit. */
@Composable
internal fun StoryTool(icon: LineIcon, label: String, enabled: Boolean = true, on: Boolean = false, onClick: () -> Unit) =
    StoryTool(label, enabled, on, onClick = onClick) { Icon(icon, it, size = 22.dp, stroke = 2f) }

@Composable
internal fun StoryTool(label: String, enabled: Boolean = true, on: Boolean = false, light: Boolean = false, onClick: () -> Unit, mark: @Composable (Color) -> Unit) {
    val ink = if (light) INK_DARK else Color.White
    val ground by animateColorAsState(if (on) ink else ink.copy(alpha = 0f), tween(160), label = "tool")
    Box(
        Modifier.width(LocalToolWidth.current.dp).height(44.dp).alpha(if (enabled) 1f else 0.35f).semantics { contentDescription = label; role = Role.Button }.press(enabled = enabled, scaleTo = 0.9f, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Box(Modifier.size(minOf(36f, LocalToolWidth.current - 2f).dp).clip(CircleShape).background(ground), contentAlignment = Alignment.Center) { mark(if (on == light) Color.White else INK_DARK) } }
}

/** The glass the caption is written on. */
internal fun Modifier.captionField(): Modifier = this.height(44.dp).glassDark(RoundedCornerShape(22.dp)).padding(horizontal = 16.dp)
