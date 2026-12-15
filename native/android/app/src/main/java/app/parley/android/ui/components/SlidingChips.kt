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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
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
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

/** One choice in a row of sliding chips: its key, its words, and an optional symbol or emoji before them. */
class ChipChoice(val key: String, val label: String, val icon: LineIcon? = null, val lead: String? = null, val badge: String? = null, val dot: Boolean = false)

/**
 * The chats list's folder row (chat-list.tsx FilterTabs) for any single choice: glass pills in a row that scrolls sideways,
 * and one metal pill that slides and stretches from the old choice to the new on the same spring as the chats' folders, so
 * every row of choices in the app moves the same way. The pill is drawn once, under the chips, and follows them as the row
 * scrolls; the chips themselves never change size.
 */
@Composable
fun SlidingChips(
    choices: List<ChipChoice>,
    picked: String?,
    modifier: Modifier = Modifier,
    height: Dp = 34.dp,
    padding: PaddingValues = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
    quiet: Boolean = false,
    onPick: (String) -> Unit,
) {
    val c = P.colors
    val density = LocalDensity.current
    val scroll = rememberScrollState()
    val spots = remember { mutableStateMapOf<String, Pair<Float, Float>>() }
    val x = remember { Animatable(Float.NaN) }
    val w = remember { Animatable(0f) }
    val spot = picked?.takeIf { p -> choices.any { it.key == p } }?.let { spots[it] }
    LaunchedEffect(picked, spot) {
        val s = spot ?: return@LaunchedEffect
        if (x.value.isNaN()) { x.snapTo(s.first); w.snapTo(s.second) }
        else { launch { x.animateTo(s.first, Motion.springOf(0.28f)) }; w.animateTo(s.second, Motion.springOf(0.28f)) }
    }
    // A choice made off the edge is brought into view.
    LaunchedEffect(picked, spot) {
        val s = spot ?: return@LaunchedEffect
        val view = scroll.viewportSize
        if (view > 0 && (s.first < scroll.value || s.first + s.second > scroll.value + view)) scroll.animateScrollTo((s.first - 24 * density.density).roundToInt().coerceAtLeast(0))
    }
    Box(modifier.fillMaxWidth().horizontalScroll(scroll).padding(padding)) {
        // Shown only while the choice is in this row (a row whose choices change can leave it elsewhere), and back in at once.
        val showing = spot != null
        LaunchedEffect(showing) { if (!showing) x.snapTo(Float.NaN) }
        if (showing && !x.value.isNaN() && w.value > 0f) Box(
            Modifier.offset { IntOffset(x.value.roundToInt(), 0) }.width(with(density) { w.value.toDp() }).height(height).then(if (quiet) Modifier.glass(c, CircleShape) else Modifier.metal(c, CircleShape)),
        )
        Row(horizontalArrangement = Arrangement.spacedBy(if (quiet) 2.dp else 8.dp), verticalAlignment = Alignment.CenterVertically) {
            choices.forEach { ch ->
                val on = ch.key == picked
                val ink = when { quiet -> if (on) c.foreground else c.mutedForeground; on -> c.metalText; else -> c.mutedForeground }
                Box(
                    Modifier.height(height)
                        .onPlaced { spots[ch.key] = it.positionInParent().x to it.size.width.toFloat() }
                        .then(if (on || quiet) Modifier.clip(CircleShape) else Modifier.glass(c, CircleShape))
                        .semantics { role = Role.Tab; selected = on }
                        .press(scaleTo = 0.96f) { onPick(ch.key) }
                        .padding(start = if (quiet) 12.dp else if (ch.icon != null || ch.lead != null) 12.dp else 14.dp, end = if (quiet) 12.dp else 14.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        ch.icon?.let { Icon(it, ink, size = 15.dp, stroke = 1.9f); Spacer(Modifier.width(6.dp)) }
                        ch.lead?.let { Txt(it, P.type.body.copy(fontSize = 15.sp, lineHeight = 15.sp)); Spacer(Modifier.width(6.dp)) }
                        Txt(ch.label, if (quiet) P.type.body.copy(fontSize = 13.5.sp, lineHeight = 17.sp) else P.type.footnote.copy(fontSize = 13.5.sp), color = ink, weight = if (quiet) FontWeight.SemiBold else FontWeight.Medium, maxLines = 1)
                        ch.badge?.let { b ->
                            Spacer(Modifier.width(6.dp))
                            Box(Modifier.heightIn(min = 17.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.1f)).padding(horizontal = 4.dp), contentAlignment = Alignment.Center) {
                                Txt(b, P.type.caption.copy(fontSize = 11.sp, lineHeight = 17.sp), color = if (on && !quiet) c.metalText else c.foreground, weight = FontWeight.SemiBold)
                            }
                        }
                    }
                    if (!on && ch.dot) Box(Modifier.align(Alignment.TopEnd).padding(top = 4.dp).size(6.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.7f)))
                }
            }
        }
    }
}
