package app.parley.android.ui.components

import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.size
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

/** Done a moment ago, and going back by itself: pressed again while it says so, it goes on saying so. */
class Done { internal var n by mutableStateOf(0); var on by mutableStateOf(false); fun now() { on = true; n++ } }
@Composable
fun rememberDone(): Done {
    val d = remember { Done() }
    LaunchedEffect(d.n) { if (d.n > 0) { kotlinx.coroutines.delay(1600); d.on = false } }
    return d
}
private val GREEN = Color(0xFF17803A)

/** A mark that blurs into a tick, and back. */
@Composable
private fun TickMark(icon: app.parley.android.ui.icons.LineIcon, k: () -> Float, ink: Color, size: androidx.compose.ui.unit.Dp, stroke: Float = 2f) = Box(contentAlignment = Alignment.Center) {
    Icon(icon, ink, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - k() * 1.6f).coerceIn(0f, 1f); scaleX = 1f - 0.5f * k(); scaleY = scaleX }, size = size, stroke = stroke)
    Icon(Lucide.check, ink, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (k() * 1.6f - 0.6f).coerceIn(0f, 1f); scaleX = 0.5f + 0.5f * k(); scaleY = scaleX }, size = size, stroke = stroke + 0.5f)
}

/** Copies, and says so on itself: green spreads through it, its mark blurs into a tick and its word turns, then all of it back. [quiet]: on glass. */
@Composable
fun CopyKey(modifier: Modifier = Modifier, label: String = t("common.copy"), quiet: Boolean = false, onCopy: () -> Unit) {
    val c = P.colors
    val done = rememberDone()
    val green by animateColorAsState(if (done.on) GREEN else GREEN.copy(alpha = 0f), tween(300), label = "ground")
    val k = animateFloatAsState(if (done.on) 1f else 0f, Motion.springOf(0.34f, 0.25f), label = "mark")
    val ink by animateColorAsState(if (done.on) Color.White else if (quiet) c.foreground else c.metalText, tween(160), label = "ink")
    Row(
        modifier.height(36.dp).press(scaleTo = 0.95f, haptic = true) { onCopy(); done.now() }.then(if (quiet) Modifier.glass(c, CircleShape) else Modifier.metal(c, CircleShape)).clip(CircleShape).background(green).padding(start = 12.dp, end = 15.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
    ) {
        TickMark(Lucide.copy, { k.value }, ink, 15.dp)
        MorphWords(if (done.on) t("common.copied") else label, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 20.sp), ink, FontWeight.SemiBold)
    }
}

/** A link, small: where it goes and no more (the whole of it is what is copied), with Copy on its end. */
@Composable
fun LinkPill(url: String?, modifier: Modifier = Modifier) {
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    Row(
        modifier.height(48.dp).glass(c, CircleShape).padding(start = 17.dp, end = 6.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp),
    ) {
        Icon(Lucide.link2, c.mutedForeground, size = 16.dp, stroke = 2f)
        Txt(url?.substringAfter("//")?.substringBefore('/')?.removePrefix("www.") ?: t("common.loading"), P.type.subhead.copy(fontSize = 15.sp, lineHeight = 20.sp), color = if (url == null) c.mutedForeground else c.foreground, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
        androidx.compose.foundation.layout.Spacer(Modifier.width(4.dp))
        CopyKey { if (url != null) copyWords(context, url) }
    }
}
fun copyWords(context: android.content.Context, words: String) { context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("Parley", words)) }

/** One way to pass something on: a round of glass with its word under it. With [copies], it says so on itself as [CopyKey] does. */
@Composable
fun ShareRound(icon: app.parley.android.ui.icons.LineIcon, label: String, modifier: Modifier = Modifier, copies: Boolean = false, onClick: () -> Unit) {
    val c = P.colors
    val done = rememberDone()
    val green by animateColorAsState(if (done.on) GREEN else GREEN.copy(alpha = 0f), tween(300), label = "ground")
    val k = animateFloatAsState(if (done.on) 1f else 0f, Motion.springOf(0.34f, 0.25f), label = "mark")
    val ink by animateColorAsState(if (done.on) Color.White else c.foreground, tween(160), label = "ink")
    androidx.compose.foundation.layout.Column(
        modifier.press(scaleTo = 0.94f, haptic = copies) { onClick(); if (copies) done.now() }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Box(Modifier.size(58.dp).glass(c, CircleShape).clip(CircleShape).background(green), contentAlignment = Alignment.Center) { TickMark(icon, { k.value }, ink, 23.dp, 1.9f) }
        MorphWords(if (done.on) t("common.copied") else label, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), c.foreground, FontWeight.Medium)
    }
}

/** A round key of glass whose mark becomes a tick once it has done what it does ([done]). */
@Composable
fun TickKey(icon: app.parley.android.ui.icons.LineIcon, label: String, done: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val c = P.colors
    val green by animateColorAsState(if (done) GREEN else GREEN.copy(alpha = 0f), tween(300), label = "ground")
    val k = animateFloatAsState(if (done) 1f else 0f, Motion.springOf(0.34f, 0.25f), label = "mark")
    Box(
        modifier.size(44.dp).semantics { contentDescription = label; role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.92f, haptic = true) { onClick() }.liquidGlass(c, CircleShape).clip(CircleShape).background(green),
        contentAlignment = Alignment.Center,
    ) { TickMark(icon, { k.value }, if (done) Color.White else c.foreground, 20.dp) }
}
