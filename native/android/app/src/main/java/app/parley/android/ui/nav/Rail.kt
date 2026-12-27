package app.parley.android.ui.nav

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

// The app on anything bigger or squarer than a phone, laid out as WhatsApp is there: the tabs in a tall capsule of glass at the
// side, a page's own keys stacked over it, and, where there is the width for it, the list with what it opens beside it.

/** What the window is. */
enum class Form {
    /** A phone held upright: one page, the tabs along its foot. */
    Phone,
    /** The short, wide front of a folding phone: one page, its keys and the tabs down the right. */
    Cover,
    /** A folding phone opened out, a small tablet, or a phone on its side: the list and the page, keys and tabs down the right. */
    Open,
    /** A tablet: the tabs down the left, then the list and the page. */
    Tablet;

    val two: Boolean get() = this == Open || this == Tablet

    companion object {
        fun of(w: Dp, h: Dp): Form = when {
            w >= 600.dp && minOf(w, h) >= 780.dp -> Tablet
            w >= 600.dp -> Open
            h >= 440.dp && w / h >= 0.7f && w >= 340.dp -> Cover
            else -> Phone
        }
    }
}

/** How wide the strip down the right is that holds the keys and the tabs. */
val RailWidth = 66.dp

/** How wide the tabs' strip down the left of a tablet is. */
val SideWidth = 92.dp

/** Whether this page's keys stand in the strip down its right rather than along its top. */
val LocalRail = compositionLocalOf { false }

/** Things over the whole window (a photo being looked at, a camera): the tabs step aside while any is up. */
object WindowForm { var now by mutableStateOf(Form.Phone) }

object RailAway { var count by mutableIntStateOf(0) }

@Composable
fun HidesRail() = DisposableEffect(Unit) { RailAway.count++; onDispose { RailAway.count-- } }

/** Covers the whole window from inside a page that has only part of it. */
fun Modifier.wholeWindow(): Modifier = composed {
    if (!LocalWide.current && !LocalStrip.current) return@composed this
    HidesRail()
    val window = LocalWindowInfo.current.containerSize
    this.layout { m, cons ->
        val p = m.measure(Constraints.fixed(window.width.coerceAtLeast(1), window.height.coerceAtLeast(1)))
        layout(cons.maxWidth, cons.maxHeight) {
            val at = coordinates?.positionInRoot() ?: Offset.Zero
            p.place(-at.x.roundToInt(), 0)
        }
    }
}

/** A key of a page's top, moved to its place in the strip: the [nth] from the top. Along the top as ever where there is none. */
fun Modifier.railKey(nth: Int): Modifier = composed {
    val root = LocalScreenRoot.current
    if (!LocalRail.current || root == null) return@composed this
    val top = with(LocalDensity.current) { app.parley.android.ui.components.pageTop().roundToPx() }
    this.layout { m, _ ->
        val p = m.measure(Constraints())
        layout(0, 0) {
            val page = root.at?.takeIf { it.isAttached }
            val here = coordinates
            if (page == null || here == null) return@layout
            val at = page.localPositionOf(here, Offset.Zero)
            val x = page.size.width - (RailWidth.roundToPx() + p.width) / 2 - 2.dp.roundToPx()
            val y = top + 8.dp.roundToPx() + nth * 54.dp.roundToPx()
            p.place(IntOffset((x - at.x).roundToInt(), (y - at.y).roundToInt()))
        }
    }
}

/** A page's own keys: in a row along its top, or one under the other in the strip from the [first] place down. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PageKeys(first: Int, modifier: Modifier = Modifier, gap: Dp = 10.dp, content: @Composable RowScope.() -> Unit) {
    if (LocalRail.current) FlowRow(Modifier.railKey(first), maxItemsInEachRow = 1, verticalArrangement = Arrangement.spacedBy(10.dp), horizontalArrangement = Arrangement.Center, content = { content() })
    else Row(modifier, horizontalArrangement = Arrangement.spacedBy(gap), verticalAlignment = Alignment.CenterVertically, content = content)
}

/**
 * The tabs down the side: a capsule of glass with a drop of a deeper glass behind the open one. The drop runs to the next tab as a
 * liquid does, its near edge first and the rest drawn after it, and it follows a finger slid along the capsule.
 */
@Composable
fun SideTabs(count: Int, at: Int, cell: Dp, wide: Dp, modifier: Modifier = Modifier, name: (Int) -> String, onPick: (Int) -> Unit, face: @Composable (Int, Boolean) -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val density = LocalDensity.current
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val step = with(density) { cell.toPx() }
    val inset = with(density) { 5.dp.toPx() }
    val head = remember { Animatable(at.toFloat()) }
    val tail = remember { Animatable(at.toFloat()) }
    var held by remember { mutableStateOf(false) }
    var over by remember { mutableIntStateOf(at) }
    val lift by animateFloatAsState(if (held) 1f else 0f, Motion.springOf(0.3f, 0.2f), label = "lift")
    val pick by rememberUpdatedState(onPick)
    fun go(to: Float) {
        // Which edge leads is which way it goes: down, the foot is first.
        scope.launch { if (still) head.snapTo(to) else head.animateTo(to, Motion.springOf(if (to < head.value) 0.24f else 0.42f, 0.16f)) }
        scope.launch { if (still) tail.snapTo(to) else tail.animateTo(to, Motion.springOf(if (to > tail.value) 0.24f else 0.42f, 0.16f)) }
    }
    LaunchedEffect(at) { over = at; if (!held) go(at.toFloat()) }
    Box(
        modifier.width(wide).height(cell * count + 10.dp).liquidGlass(c, CircleShape)
            .pointerInput(count, step) {
                awaitEachGesture {
                    val down = awaitFirstDown()
                    fun cellAt(y: Float) = ((y - inset) / step).toInt().coerceIn(0, count - 1)
                    held = true; over = cellAt(down.position.y); go(over.toFloat())
                    var last = down
                    while (true) {
                        val e = awaitPointerEvent()
                        val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                        last = ch
                        if (!ch.pressed) break
                        ch.consume()
                        val now = cellAt(ch.position.y)
                        if (now != over) { over = now; feel.performHapticFeedback(HapticFeedbackType.SegmentTick) }
                        go(((ch.position.y - inset) / step - 0.5f).coerceIn(0f, count - 1f))
                    }
                    held = false
                    if (last.isConsumed || !last.pressed) { go(over.toFloat()); pick(over) } else { over = at; go(at.toFloat()) }
                }
            }
            .drawBehind {
                val grow = 2.dp.toPx() * lift
                val y0 = inset + minOf(head.value, tail.value) * step - grow
                val y1 = inset + (maxOf(head.value, tail.value) + 1f) * step + grow
                // Stretched, it is thinner in the middle of its run, as a drop drawn out is.
                val thin = ((y1 - y0 - 2 * grow - step) / step * 3.dp.toPx()).coerceIn(0f, 7.dp.toPx())
                val x = inset + thin - grow
                val w = size.width - 2 * x
                val r = minOf(w / 2f, 24.dp.toPx())
                drawRoundRect(c.foreground.copy(alpha = if (c.dark) 0.16f else 0.10f), Offset(x, y0), Size(w, y1 - y0), CornerRadius(r))
            },
        contentAlignment = Alignment.TopCenter,
    ) {
        Column(Modifier.padding(vertical = 5.dp)) {
            for (i in 0 until count) {
                val on = i == over
                val pop by animateFloatAsState(if (on) 1.08f else 1f, Motion.springOf(0.32f, 0.35f), label = "pop")
                Box(
                    Modifier.fillMaxWidth().height(cell).semantics { role = Role.Tab; selected = i == at; contentDescription = name(i); onClick { onPick(i); true } }
                        .graphicsLayer { scaleX = pop; scaleY = pop },
                    contentAlignment = Alignment.Center,
                ) { face(i, on) }
            }
        }
    }
}

/** The row whose page is open beside the list: a soft drop of the ink behind it, coming up and going as the choice moves. */
@Composable
fun chosen(on: Boolean, shape: androidx.compose.ui.graphics.Shape): Modifier {
    val k by animateFloatAsState(if (on) 1f else 0f, Motion.springOf(0.34f, 0.1f), label = "chosen")
    if (!on && k <= 0.001f) return Modifier
    val ink = P.colors.foreground.copy(alpha = if (P.colors.dark) 0.12f else 0.07f)
    return Modifier.drawBehind {
        val by = 5.dp.toPx() + (1f - k) * 6.dp.toPx()
        val s = Size(size.width - 2 * by, (size.height - 2 * by).coerceAtLeast(1f))
        val o = shape.createOutline(s, layoutDirection, this)
        drawContext.transform.translate(by, by)
        drawOutline(o, ink.copy(alpha = ink.alpha * k.coerceIn(0f, 1f)))
        drawContext.transform.translate(-by, -by)
    }
}
