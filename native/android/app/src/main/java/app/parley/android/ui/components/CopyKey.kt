package app.parley.android.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P

/**
 * Words that turn into other words letter by letter (morph-text.tsx): what the two share at the start stays where it is, the old
 * letters after it blur away and the new ones come into focus one after another ("Copy" to "Copied" keeps its "Cop"). Scripts whose
 * letters join or stack are changed as a whole word.
 */
@Composable
fun MorphWords(text: String, style: TextStyle, color: Color, weight: FontWeight? = null, modifier: Modifier = Modifier) {
    val still = LocalReduceMotion.current
    var now by remember { mutableStateOf(text) }
    var was by remember { mutableStateOf("") }
    val k = remember { Animatable(1f) }
    LaunchedEffect(text) {
        if (text == now) return@LaunchedEffect
        was = now; now = text
        k.snapTo(0f)
        k.animateTo(1f, tween(if (still) 1 else 420, easing = androidx.compose.animation.core.LinearEasing))
        was = ""
    }
    fun pieces(s: String) = if (s.all { it.code < 0x590 || it.code in 0x3040..0xD7AF }) s.map { it.toString() } else listOf(s)
    val a = pieces(now)
    val b = pieces(was)
    var same = 0
    while (same < a.size && same < b.size && a[same] == b[same]) same++
    fun Modifier.soft(out: Boolean, i: Int) = graphicsLayer {
        val p = ((k.value * 420f - i * (if (out) 12f else 22f) - (if (out) 0f else 40f)) / 220f).coerceIn(0f, 1f)
        val away = if (out) p else 1f - p
        alpha = 1f - away
        val r = away * 5.dp.toPx()
        if (r > 0.3f && android.os.Build.VERSION.SDK_INT >= 31) renderEffect = BlurEffect(r, r)
    }
    Box(modifier.clearAndSetSemantics { contentDescription = text }) {
        Row { a.forEachIndexed { i, ch -> Txt(ch, style, color = color, weight = weight, maxLines = 1, modifier = if (was.isNotEmpty() && i >= same) Modifier.soft(false, i - same) else Modifier) } }
        // What was there takes no room of its own: the button is as wide as what it says now.
        if (was.isNotEmpty()) Row(Modifier.layout { m, c -> val p = m.measure(c.copy(maxWidth = androidx.compose.ui.unit.Constraints.Infinity)); layout(0, 0) { p.place(0, 0) } }) {
            b.forEachIndexed { i, ch -> Txt(ch, style, color = color, weight = weight, maxLines = 1, modifier = if (i < same) Modifier.graphicsLayer { alpha = 0f } else Modifier.soft(true, i - same)) }
        }
    }
}

/** Copies, and says so on itself: green spreads through it, its mark blurs into a tick and its word turns, then all of it back. */
@Composable
fun CopyKey(modifier: Modifier = Modifier, label: String = t("common.copy"), onCopy: () -> Unit) {
    val c = P.colors
    var done by remember { mutableStateOf(false) }
    var n by remember { mutableStateOf(0) }
    LaunchedEffect(n) { if (n > 0) { kotlinx.coroutines.delay(1600); done = false } }
    val green by animateColorAsState(if (done) Color(0xFF17803A) else Color(0x0017803A), tween(300), label = "ground")
    val k by animateFloatAsState(if (done) 1f else 0f, Motion.springOf(0.34f, 0.25f), label = "mark")
    val ink = if (done) Color.White else c.metalText
    Row(
        modifier.height(36.dp).metal(c, CircleShape).background(green).press(scaleTo = 0.95f, haptic = true) { onCopy(); done = true; n++ }.padding(start = 12.dp, end = 15.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Box(contentAlignment = Alignment.Center) {
            Icon(Lucide.copy, ink, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - k * 1.6f).coerceIn(0f, 1f); scaleX = 1f - 0.5f * k; scaleY = scaleX }, size = 15.dp, stroke = 2f)
            Icon(Lucide.check, ink, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (k * 1.6f - 0.6f).coerceIn(0f, 1f); scaleX = 0.5f + 0.5f * k; scaleY = scaleX }, size = 15.dp, stroke = 2.8f)
        }
        MorphWords(if (done) t("common.copied") else label, P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 20.sp), ink, FontWeight.SemiBold)
    }
}
