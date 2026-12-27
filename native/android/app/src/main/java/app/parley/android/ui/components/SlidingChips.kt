package app.parley.android.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.clearAndSetSemantics
import app.parley.android.ui.theme.LocalReduceMotion
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.background
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.toggleableState
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

/** One choice in a row of sliding chips: its key, its words, and an optional symbol, emoji or spot of colour before them. */
class ChipChoice(val key: String, val label: String, val icon: LineIcon? = null, val lead: String? = null, val badge: String? = null, val dot: Boolean = false, val colour: Color? = null)

/**
 * The chats list's folder row (chat-list.tsx FilterTabs) for any single choice: glass pills in a row that scrolls sideways, and one
 * metal pill that goes from the old choice to the new, its leading edge first and its trailing one after it, so it stretches across
 * and gathers itself again. It passes over the pills between, and the words it covers are in its own ink exactly as far as it covers
 * them (the row drawn twice, the second cut to the pill), so nothing blinks or fades on the way. The chips never change size.
 * `after` stands at the row's end (the chats' New folder).
 */
@Composable
fun SlidingChips(
    choices: List<ChipChoice>,
    picked: String?,
    modifier: Modifier = Modifier,
    height: Dp = 34.dp,
    padding: PaddingValues = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
    quiet: Boolean = false,
    after: (@Composable () -> Unit)? = null,
    onPick: (String) -> Unit,
) {
    val c = P.colors
    val density = LocalDensity.current
    // Always from its start: where it was scrolled to is not carried from one visit to the next.
    val scroll = remember { ScrollState(0) }
    val shown = LocalTabShown.current
    LaunchedEffect(shown) { if (!shown) scroll.scrollTo(0) }
    val spots = remember { mutableStateMapOf<String, Pair<Float, Float>>() }
    val l = remember { Animatable(Float.NaN) }
    val r = remember { Animatable(0f) }
    val still = LocalReduceMotion.current
    val spot = picked?.takeIf { p -> choices.any { it.key == p } }?.let { spots[it] }
    var was by remember { mutableStateOf(picked) }
    LaunchedEffect(picked, spot) {
        val s = spot ?: return@LaunchedEffect
        val to = s.first + s.second
        // Laid out for the first time, or its own words grown or shrunk (a count in it): there at once. Another chosen: it goes over.
        if (l.value.isNaN() || still || (was == picked && !l.isRunning)) { l.snapTo(s.first); r.snapTo(to); was = picked; return@LaunchedEffect }
        was = picked
        val on = s.first > l.value
        val lead = Motion.springOf<Float>(0.26f); val trail = Motion.springOf<Float>(0.38f)
        launch { l.animateTo(s.first, if (on) trail else lead) }
        r.animateTo(to, if (on) lead else trail)
    }
    // A choice made at the edge is brought in whole, with some of the next one showing.
    LaunchedEffect(picked, spot) {
        val s = spot ?: return@LaunchedEffect
        val view = scroll.viewportSize
        val room = 40 * density.density
        if (view <= 0) return@LaunchedEffect
        val to = if (s.first - room < scroll.value) s.first - room else if (s.first + s.second + room > scroll.value + view) s.first + s.second + room - view else return@LaunchedEffect
        scroll.animateScrollTo(to.roundToInt().coerceIn(0, scroll.maxValue), Motion.springOf(0.36f))
    }
    Box(modifier.fillMaxWidth().horizontalScroll(scroll).padding(padding)) {
        // Shown only while the choice is in this row (a row whose choices change can leave it elsewhere), and back in at once.
        val showing = spot != null
        LaunchedEffect(showing) { if (!showing) l.snapTo(Float.NaN) }
        val pill = @Composable {
            if (showing) Box(
                Modifier.layout { m, _ ->
                    val a = l.value
                    val w = if (a.isNaN()) 0 else (r.value - a).roundToInt().coerceAtLeast(0)
                    val p = m.measure(Constraints.fixed(w, height.roundToPx()))
                    layout(p.width, p.height) { if (w > 0) p.place(a.roundToInt(), 0) }
                }.then(if (quiet) Modifier.glass(c, CircleShape) else Modifier.metal(c, CircleShape)),
            )
        }
        if (quiet) pill()
        Row(horizontalArrangement = Arrangement.spacedBy(if (quiet) 2.dp else 8.dp), verticalAlignment = Alignment.CenterVertically) {
            choices.forEach { ch ->
                val on = ch.key == picked
                Box(
                    Modifier.height(height)
                        .onPlaced { spots[ch.key] = it.positionInParent().x to it.size.width.toFloat() }
                        .then(if (quiet) Modifier else Modifier.chipGlass(c))
                        .clip(CircleShape)
                        .semantics { role = Role.Tab; selected = on }
                        .press(scaleTo = 0.96f) { onPick(ch.key) },
                    contentAlignment = Alignment.Center,
                ) {
                    ChipWords(ch, quiet, if (quiet && on) c.foreground else c.mutedForeground, false)
                    if (!on && ch.dot) Box(Modifier.align(Alignment.CenterEnd).padding(end = 4.dp).size(5.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.7f)))
                }
            }
            after?.invoke()
        }
        if (!quiet && showing) {
            pill()
            val path = remember { Path() }
            Row(
                Modifier.clearAndSetSemantics { }.drawWithContent {
                    val a = l.value
                    if (a.isNaN()) return@drawWithContent
                    path.reset()
                    path.addRoundRect(RoundRect(a, 0f, r.value, size.height, CornerRadius(size.height / 2f)))
                    clipPath(path) { this@drawWithContent.drawContent() }
                },
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) { choices.forEach { ch -> Box(Modifier.height(height), contentAlignment = Alignment.Center) { ChipWords(ch, false, c.metalText, true) } } }
        }
    }
}

/**
 * A row of filters that are tapped, not slid between: each lights where it stands, growing out from its own middle as it takes the
 * tap, and goes out the same way when it is tapped again or another is.
 */
@Composable
fun TapChips(choices: List<ChipChoice>, picked: String?, modifier: Modifier = Modifier, height: Dp = 36.dp, padding: PaddingValues = PaddingValues(horizontal = 16.dp, vertical = 8.dp), onPick: (String) -> Unit) {
    val c = P.colors
    val tap by androidx.compose.runtime.rememberUpdatedState(onPick)
    Row(modifier.fillMaxWidth().horizontalScroll(androidx.compose.foundation.rememberScrollState()).padding(padding), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        choices.forEach { ch ->
            androidx.compose.runtime.key(ch.key) {
                val on = ch.key == picked
                val k by androidx.compose.animation.core.animateFloatAsState(if (on) 1f else 0f, androidx.compose.animation.core.tween(if (on) 180 else 150), label = "lit")
                Box(
                    Modifier.height(height).chipGlass(c).clip(CircleShape).semantics { role = Role.Checkbox; toggleableState = androidx.compose.ui.state.ToggleableState(on) }.press(scaleTo = 0.93f) { tap(ch.key) },
                    contentAlignment = Alignment.Center,
                ) {
                    if (k > 0.004f) Box(Modifier.matchParentSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = k.coerceIn(0f, 1f) }.metal(c, CircleShape, lifted = false))
                    ChipWords(ch, false, androidx.compose.ui.graphics.lerp(c.foreground.copy(alpha = 0.8f), c.metalText, k.coerceIn(0f, 1f)), on)
                }
            }
        }
    }
}

/** A chip's glass: over a page that shows through (a chat being searched) the very glass of its keys, on a card or plain ground its flat face. */
private fun Modifier.chipGlass(c: app.parley.android.ui.theme.Palette): Modifier = composed { if (LocalGlassSource.current != null) this.liquidGlass(c, CircleShape) else this.glass(c, CircleShape) }

/** What a chip says, in the ink it has off the pill or on it. */
@Composable
private fun ChipWords(ch: ChipChoice, quiet: Boolean, ink: Color, on: Boolean) {
    val c = P.colors
    val side = if (quiet) 12.dp else 14.dp
    Row(Modifier.padding(start = if (ch.icon != null || ch.lead != null) 12.dp else side, end = side), verticalAlignment = Alignment.CenterVertically) {
        ch.colour?.let { Box(Modifier.size(8.dp).clip(CircleShape).background(it)); Spacer(Modifier.width(6.dp)) }
        ch.icon?.let { Icon(it, ink, size = 15.dp, stroke = 1.9f); Spacer(Modifier.width(6.dp)) }
        ch.lead?.let { Txt(it, P.type.body.copy(fontSize = 15.sp, lineHeight = 15.sp)); Spacer(Modifier.width(6.dp)) }
        Txt(ch.label, if (quiet) P.type.body.copy(fontSize = 13.5.sp, lineHeight = 17.sp) else P.type.footnote.copy(fontSize = 13.5.sp), color = ink, weight = if (quiet) FontWeight.SemiBold else FontWeight.Medium, maxLines = 1)
        ch.badge?.let { b ->
            Spacer(Modifier.width(6.dp))
            Box(Modifier.heightIn(min = 17.dp).widthIn(min = 17.dp).clip(CircleShape).background(if (on) c.metalText.copy(alpha = 0.16f) else if (quiet) c.foreground.copy(alpha = 0.1f) else c.badge).padding(horizontal = 4.dp), contentAlignment = Alignment.Center) {
                Txt(b, P.type.caption.copy(fontSize = 11.sp, lineHeight = 17.sp), color = if (on) c.metalText else if (quiet) c.foreground else c.badgeText, weight = FontWeight.SemiBold)
            }
        }
    }
}
