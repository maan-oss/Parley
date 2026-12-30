package app.parley.android.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P

/**
 * A number that turns over to its new figures: each figure that changed rolls through, soft as it goes, and the rest stand
 * still. Counted from the end, so the ones keep their place as it grows (roll-text.tsx).
 */
@Composable
fun RollText(text: String, style: TextStyle, modifier: Modifier = Modifier, color: Color = P.colors.foreground, weight: FontWeight? = null) {
    val still = LocalReduceMotion.current
    val st = style.copy(fontFeatureSettings = "tnum, lnum")
    Row(modifier.clearAndSetSemantics { contentDescription = text }) {
        text.forEachIndexed { i, ch ->
            key(text.length - i) {
                var now by remember { mutableStateOf(ch) }
                var was by remember { mutableStateOf<Char?>(null) }
                val k = remember { Animatable(1f) }
                LaunchedEffect(ch) {
                    if (ch == now) return@LaunchedEffect
                    // Turned again before it had settled: on from the figure showing.
                    was = now
                    now = ch
                    if (still) { k.snapTo(1f); return@LaunchedEffect }
                    k.snapTo(0f)
                    k.animateTo(1f, Motion.springOf(0.42f, 0.12f))
                    was = null
                }
                val up = was?.let { now >= it } ?: true
                Box(Modifier.clipToBounds()) {
                    was?.let { w -> Txt(w.toString(), st, color = color, weight = weight, maxLines = 1, modifier = Modifier.rolls({ k.value }, out = true, up = up)) }
                    Txt(now.toString(), st, color = color, weight = weight, maxLines = 1, modifier = Modifier.rolls({ k.value }, out = false, up = up))
                }
            }
        }
    }
}

private fun Modifier.rolls(k: () -> Float, out: Boolean, up: Boolean): Modifier = graphicsLayer {
    val p = k()
    if (p >= 1f && !out) return@graphicsLayer
    val way = if (up) 1f else -1f
    translationY = size.height * 0.9f * way * if (out) -p else 1f - p
    alpha = (if (out) 1f - p * 1.4f else p * 1.4f).coerceIn(0f, 1f)
    val soft = (if (out) p else 1f - p).coerceIn(0f, 1f) * 3.5.dp.toPx()
    if (soft > 0.3f && android.os.Build.VERSION.SDK_INT >= 31) renderEffect = BlurEffect(soft * 0.4f, soft)
}

/**
 * One answer of a poll: the row fills from its start to its share of the votes, its number rolls to the new one, and its mark
 * takes its tick (poll-bar.tsx). `share` null: not to be shown yet.
 */
@Composable
fun FillBar(
    words: String, on: Boolean, share: Float?, value: String?, enabled: Boolean = true, square: Boolean = false,
    ink: Color = P.colors.foreground, onInk: Color = P.colors.background, right: Boolean? = null, bold: Boolean = on, haptic: Boolean = true, onTap: () -> Unit,
) {
    // Read as it is drawn: a vote is a few draws and nothing composed again.
    val fill = animateFloatAsState(share?.coerceIn(0f, 1f) ?: 0f, Motion.springOf(0.36f, 0.08f), label = "fill")
    val tick by animateFloatAsState(if (on || right == true) 1f else 0f, Motion.springOf(0.24f, 0.3f), label = "tick")
    val deep = animateFloatAsState(if (on) 1f else 0f, androidx.compose.animation.core.tween(120), label = "deep")
    val round = 12.dp
    val c = P.colors
    val ground = if (ink == c.bubbleOutText || ink == c.foreground) app.parley.android.ui.theme.shade(ink, 0.065f) else ink.copy(alpha = 0.06f)
    val mark = if (square) RoundedCornerShape(6.dp) else CircleShape
    val tone = when (right) { true -> Color(0xFF22A06B); false -> Color(0xFFE5484D); null -> ink }
    Row(
        Modifier.fillMaxWidth().padding(vertical = 3.dp).clip(RoundedCornerShape(round)).semantics { selected = on }
            .drawBehind {
                drawRect(ground)
                if (fill.value > 0.001f) drawRoundRect(tone, size = Size(size.width * fill.value, size.height), cornerRadius = CornerRadius(round.toPx()), alpha = 0.13f + 0.12f * deep.value)
            }
            .press(enabled = enabled, scaleTo = 0.98f, haptic = haptic, onClick = onTap).heightIn(min = 42.dp).padding(horizontal = 11.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Box(Modifier.size(20.dp).clip(mark).then(if (tick > 0.5f) Modifier.background(tone) else Modifier.border(1.5.dp, ink.copy(alpha = 0.38f), mark)), contentAlignment = Alignment.Center) {
            if (tick > 0.01f) Icon(if (right == false) Lucide.x else Lucide.check, if (right != null) Color.White else onInk, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = tick; scaleY = tick; alpha = tick.coerceIn(0f, 1f) }, size = 12.dp, stroke = 3f)
        }
        Txt(words, P.type.callout.copy(fontSize = 14.5.sp, lineHeight = 20.sp), color = ink, weight = if (bold) FontWeight.SemiBold else null, modifier = Modifier.weight(1f))
        if (value != null) RollText(value, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 20.sp), color = ink.copy(alpha = 0.75f), weight = FontWeight.SemiBold)
    }
}
