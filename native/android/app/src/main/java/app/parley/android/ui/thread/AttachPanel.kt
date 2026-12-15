package app.parley.android.ui.thread

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.util.fastForEachIndexed
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.menuSurface
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.roundToInt

/** One way to add something to a message (composer.tsx AttachItem): its key (which picks its colour), name and symbol. */
class AttachItem(val key: String, val label: String, val icon: LineIcon, val run: () -> Unit)

/** composer.tsx ATTACH_TONES: each way has a colour of its own, as WhatsApp's do. */
private val TONES = mapOf(
    "gallery" to Color(0xFF2F6FEB),
    "camera" to Color(0xFFE0366F),
    "location" to Color(0xFF1D9A57),
    "contact" to Color(0xFF0A8FC2),
    "document" to Color(0xFF6E52E0),
    "audio" to Color(0xFFE5602A),
    "poll" to Color(0xFFB98300),
    "event" to Color(0xFFE0434A),
    "catalogue" to Color(0xFFC2541D),
    "schedule" to Color(0xFF0F8577),
)

private val EASE_IN = CubicBezierEasing(0.4f, 0f, 1f, 1f)
private val EASE_OUT = CubicBezierEasing(0.22f, 1f, 0.36f, 1f)

/**
 * The + menu (composer.tsx, on a phone): a card over the message box with a grid of the ways to add something, each a round
 * tile in its own colour over its name. It comes out of the + (morph-panel.tsx): the whole card grows from the button's middle
 * on a spring with a little give and fades in, its tiles a beat behind, each rising a short way from the button's side, nearest
 * first; closing, it shrinks a little towards the button and fades. A tap anywhere else closes it.
 *
 * `bottom`: how high the message box reaches (the card sits 8 over it). `plus`: the + button, for where it grows from.
 */
@Composable
fun AttachPanel(open: Boolean, items: List<AttachItem>, bottom: Dp, plus: Array<LayoutCoordinates?>, onClose: () -> Unit) {
    val c = P.colors
    val density = LocalDensity.current.density
    var present by remember { mutableStateOf(false) }
    val scale = remember { Animatable(0.8f) }
    val alpha = remember { Animatable(0f) }
    val tiles = remember(items.size) { List(items.size) { Animatable(0f) } }
    val tileAt = remember(items.size) { arrayOfNulls<LayoutCoordinates>(items.size) }
    val cardAt = remember { arrayOfNulls<LayoutCoordinates>(1) }
    var origin by remember { mutableStateOf(TransformOrigin(0.1f, 1f)) }
    // Each tile's start, as a share of the way from the button (dx, dy in px), worked out as the card opens.
    val from = remember(items.size) { Array(items.size) { Offset.Zero } }
    LaunchedEffect(open) {
        if (open) {
            present = true
            alpha.snapTo(0f)
            tiles.forEach { it.snapTo(0f) }
            // Laid out once (unseen) first, so where it grows from and each tile's way are read from where they really are.
            androidx.compose.runtime.withFrameNanos { }
            val card = cardAt[0]
            val size = card?.size ?: IntSize(1, 1)
            val o = plus[0]?.takeIf { it.isAttached && card?.isAttached == true }?.let { card!!.localPositionOf(it, Offset(it.size.width / 2f, it.size.height / 2f)) }
                ?: Offset(size.width * 0.1f, size.height.toFloat())
            origin = TransformOrigin(o.x / max(1, size.width), o.y / max(1, size.height))
            val near = tileAt.map { at ->
                val ctr = at?.takeIf { it.isAttached && card?.isAttached == true }?.let { card!!.localPositionOf(it, Offset(it.size.width / 2f, it.size.height / 2f)) } ?: o
                Offset(o.x - ctr.x, o.y - ctr.y)
            }
            val far = max(1f, near.maxOfOrNull { hypot(it.x, it.y) } ?: 1f)
            near.forEachIndexed { i, d -> val k = 12f * density / max(1f, hypot(d.x, d.y)); from[i] = Offset(d.x * k, d.y * k + 4f * density) }
            // Bigger cards start a little bigger, so each travels about the same distance on screen.
            val start = (1f - 120f * density / max(size.width, size.height).toFloat()).coerceIn(0.6f, 0.86f)
            scale.snapTo(start)
            launch { alpha.animateTo(1f, tween(150, easing = EASE_OUT)) }
            near.forEachIndexed { i, d ->
                launch {
                    delay((hypot(d.x, d.y) / far * 45f).roundToInt().toLong())
                    tiles[i].animateTo(1f, Motion.springOf(0.3f, 0.12f))
                }
            }
            scale.animateTo(1f, Motion.springOf(0.32f, 0.12f))
        } else if (present) {
            launch { delay(20); alpha.animateTo(0f, tween(150, easing = LinearEasing)) }
            scale.animateTo(0.9f, tween(170, easing = EASE_IN))
            if (alpha.value > 0f) delay(20)
            present = false
        }
    }
    if (!present && !open) return
    Box(Modifier.fillMaxSize()) {
        // A tap anywhere off the card closes it (the + among them: it closes the same way).
        if (open) Box(Modifier.fillMaxSize().pointerInput(Unit) { detectTapGestures { onClose() } })
        val cols = when {
            items.size <= 4 -> items.size
            items.size % 3 == 0 -> 3
            else -> 4
        }
        Column(
            Modifier.align(Alignment.BottomCenter).padding(start = 12.dp, end = 12.dp, bottom = bottom + 8.dp).fillMaxWidth()
                .onPlaced { cardAt[0] = it }
                .graphicsLayer { transformOrigin = origin; scaleX = scale.value; scaleY = scale.value; this.alpha = alpha.value }
                .menuSurface(c, RoundedCornerShape(26.dp))
                .pointerInput(Unit) { detectTapGestures { } }
                .padding(start = 8.dp, end = 8.dp, top = 20.dp, bottom = 16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            items.chunked(max(1, cols)).forEachIndexed { r, row ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    row.fastForEachIndexed { j, item ->
                        val i = r * cols + j
                        AttachTile(
                            item,
                            Modifier.weight(1f).onPlaced { tileAt[i] = it }.graphicsLayer {
                                val k = tiles.getOrNull(i)?.value ?: 1f
                                val f = from.getOrNull(i) ?: Offset.Zero
                                translationX = f.x * (1f - k)
                                translationY = f.y * (1f - k)
                                val s = 0.86f + 0.14f * k
                                scaleX = s; scaleY = s
                                this.alpha = (k * 1.6f).coerceIn(0f, 1f)
                            },
                        ) { onClose(); item.run() }
                    }
                    // A short last row keeps its tiles the width of the others.
                    repeat(cols - row.size) { Spacer(Modifier.weight(1f)) }
                }
            }
        }
    }
}

@Composable
private fun AttachTile(item: AttachItem, modifier: Modifier, onClick: () -> Unit) {
    val c = P.colors
    val tone = TONES[item.key] ?: c.foreground
    Column(
        modifier.semantics(mergeDescendants = true) { contentDescription = item.label; role = Role.Button }.press(scaleTo = 0.92f, onClick = onClick).padding(vertical = 2.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Box(Modifier.size(54.dp).clip(CircleShape).background(lerp(c.card, tone, 0.13f)), contentAlignment = Alignment.Center) {
            Icon(item.icon, lerp(c.foreground, tone, 0.92f), size = 23.dp, stroke = 1.85f)
        }
        Txt(item.label, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 15.sp), color = c.mutedForeground, weight = FontWeight.Medium, maxLines = 2, align = TextAlign.Center, modifier = Modifier.padding(horizontal = 2.dp))
    }
}
