package app.parley.android.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.systemGestures
import androidx.compose.foundation.systemGestureExclusion
import androidx.compose.foundation.layout.height
import androidx.compose.animation.togetherWith
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.collectLatest
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.theme.P
import kotlin.math.exp
import kotlin.math.floor

/** How far in from the edge the A to Z stands: past the phone's back-swipe edge (its system gesture inset), at least 4. */
@Composable
fun railInset(): androidx.compose.ui.unit.Dp {
    val density = LocalDensity.current
    val dir = LocalLayoutDirection.current
    val g = androidx.compose.foundation.layout.WindowInsets.Companion.systemGestures
    val px = if (dir == LayoutDirection.Rtl) g.getLeft(density, dir) else g.getRight(density, dir)
    val inset = with(density) { px.toDp() } + 2.dp
    return (if (inset > 4.dp) inset else 4.dp).coerceAtMost(40.dp)
}

/** The list's end padding that leaves the A to Z its room. */
@Composable
fun railRoom(): androidx.compose.ui.unit.Dp = railInset() + 18.dp

/** The whole alphabet, as an iPhone's contacts have it, whatever letters are in use. */
val ALPHABET: List<String> = ('A'..'Z').map { it.toString() }

/** What a sorted list files a name under: its first letter, or # for a name that starts with anything else. */
fun letterOf(name: String): String {
    val c = name.trim().take(1).uppercase()
    return if (c.isNotEmpty() && c.lowercase() != c) c else "#"
}

/** The letters down the edge for a list filed under `filed`: A to Z, any other letters in use, then #. */
fun indexLetters(filed: Collection<String>): List<String> = ALPHABET + filed.filter { it != "#" && it !in ALPHABET } + "#"

/** Where a touch on `letter` goes: that letter if anyone is filed under it, else the next one that has someone (or the last
 * one before it, past the end). */
fun landingLetter(letter: String, letters: List<String>, filed: Set<String>): String? {
    val from = letters.indexOf(letter).coerceAtLeast(0)
    return (letters.drop(from) + letters.take(from).reversed()).firstOrNull { it in filed }
}

/**
 * The letters down the list's edge (new-chat.tsx LetterIndex, on a phone). Held, the column slides out from under the thumb
 * towards the middle (so the letters are never under it) and follows the finger left as far as half the screen; the letters
 * round the finger swell, and the letter under it stands out big in a round glass bubble beside the column, gliding with it,
 * a tick for each new one. Let go, the list goes to that letter and the column eases back to the edge.
 *
 * Placed in a Box over the list (it aligns itself to the end, in the middle).
 */
@Composable
fun BoxScope.LetterIndex(letters: List<String>, have: Set<String>, onPick: (String) -> Unit) {
    val c = P.colors
    val density = LocalDensity.current
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val out = if (rtl) 1f else -1f
    val view = androidx.compose.ui.platform.LocalView.current
    val n = letters.size
    val slot = with(density) { 15.dp.toPx() }
    val step = with(density) { 12.dp.roundToPx() }
    val inset = railInset()
    val pick = androidx.compose.runtime.rememberUpdatedState(onPick)
    var held by remember { mutableStateOf(false) }
    var target by remember { mutableFloatStateOf(0f) }
    var shown by remember { mutableIntStateOf(0) }
    // How far out from the edge the column stands (px, towards the middle), and where the bubble is down it.
    var pullTo by remember { mutableFloatStateOf(0f) }
    val pull = remember { Animatable(0f) }
    val pos = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    // Each follows its target on a spring, read where they're drawn: the finger moving never composes the column again.
    LaunchedEffect(Unit) {
        androidx.compose.runtime.snapshotFlow { target }.collectLatest { pos.animateTo(it, spring(dampingRatio = Spring.DampingRatioNoBouncy, stiffness = 1100f)) }
    }
    LaunchedEffect(Unit) {
        androidx.compose.runtime.snapshotFlow { pullTo to held }.collectLatest { (to, h) ->
            pull.animateTo(to, spring(dampingRatio = if (h) 0.82f else 1f, stiffness = if (h) 900f else 380f))
        }
    }
    val amountState = animateFloatAsState(if (held) 1f else 0f, spring(dampingRatio = Spring.DampingRatioNoBouncy, stiffness = if (held) 700f else 320f), label = "held")
    var columnTop by remember { mutableFloatStateOf(0f) }
    var columnW by remember { mutableFloatStateOf(0f) }
    var room by remember { mutableFloatStateOf(0f) }
    androidx.compose.foundation.layout.Spacer(Modifier.matchParentSize().onGloballyPositioned { room = it.size.width.toFloat() })

    // The bubble with the letter under the finger, just clear of the column, at the finger's height.
    Box(
        Modifier.align(Alignment.TopEnd).padding(end = inset + 30.dp)
            .graphicsLayer {
                val amount = amountState.value
                val k = 0.5f + 0.5f * amount
                translationX = out * (pull.value + 10.dp.toPx() * amount)
                translationY = columnTop + pos.value * slot - 26.dp.toPx()
                scaleX = k; scaleY = k
                transformOrigin = androidx.compose.ui.graphics.TransformOrigin(if (rtl) 0f else 1f, 0.5f)
                alpha = (amount * 1.3f).coerceAtMost(1f)
            }
            .size(52.dp)
            .softShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 28.dp, color = androidx.compose.ui.graphics.Color.Black.copy(alpha = 0.4f), spread = (-12).dp, offset = androidx.compose.ui.unit.DpOffset(0.dp, 10.dp)))
            .background(c.card.copy(alpha = 0.96f), CircleShape).border(0.5.dp, c.glassLine, CircleShape),
        contentAlignment = Alignment.Center,
    ) {
        // A new letter comes in from the side the finger is going, the last one goes out the other way.
        androidx.compose.animation.AnimatedContent(
            shown,
            transitionSpec = {
                val down = targetState > initialState
                (androidx.compose.animation.slideInVertically(androidx.compose.animation.core.tween(160)) { if (down) step else -step } + androidx.compose.animation.fadeIn(androidx.compose.animation.core.tween(120))) togetherWith
                    (androidx.compose.animation.slideOutVertically(androidx.compose.animation.core.tween(160)) { if (down) -step else step } + androidx.compose.animation.fadeOut(androidx.compose.animation.core.tween(100)))
            },
            label = "letter",
        ) { i -> Txt(letters.getOrElse(i) { "" }, P.type.title.copy(fontSize = 24.sp, lineHeight = 28.sp), weight = FontWeight.SemiBold) }
    }

    // The letters, drawn where the column stands (out from the edge while held).
    Box(
        Modifier.align(Alignment.CenterEnd).padding(end = inset)
            .graphicsLayer { translationX = out * pull.value },
    ) {
        // The column's own backing comes in under the letters while a finger has them.
        Box(Modifier.matchParentSize().graphicsLayer { val amount = amountState.value; alpha = (amount * 1.5f).coerceAtMost(1f); val k = 0.96f + 0.04f * amount; scaleX = k; scaleY = k }.softShadow(RoundedCornerShape(50), androidx.compose.ui.graphics.shadow.Shadow(radius = 26.dp, color = androidx.compose.ui.graphics.Color.Black.copy(alpha = 0.32f), spread = (-8).dp, offset = androidx.compose.ui.unit.DpOffset(0.dp, 8.dp))).background(c.card, RoundedCornerShape(50)).border(0.5.dp, c.glassLine, RoundedCornerShape(50)))
        Column(Modifier.padding(horizontal = 4.dp, vertical = 6.dp)) {
            letters.forEachIndexed { i, l ->
                Txt(
                    l,
                    P.type.caption.copy(fontSize = 11.sp, lineHeight = 15.sp),
                    color = if (l in have) c.freshInk else c.mutedForeground.copy(alpha = 0.55f),
                    weight = FontWeight.SemiBold,
                    align = TextAlign.Center,
                    modifier = Modifier.width(14.dp).height(15.dp).graphicsLayer {
                        // A gentle swell round the finger: the letter under it largest, its neighbours a little.
                        val amount = amountState.value
                        val d = pos.value - (i + 0.5f)
                        val k = 1f + 0.42f * exp(-(d * d) / 1.6f) * amount
                        scaleX = k; scaleY = k
                        translationX = out * 3.dp.toPx() * exp(-(d * d) / 2.4f) * amount
                    },
                )
            }
        }
    }

    // Where the finger takes hold: the column's place at the edge, which never moves (the letters drawn out from it do), so
    // the finger's place is always read against the same frame.
    Box(
        Modifier.align(Alignment.CenterEnd).padding(end = inset)
            .onGloballyPositioned { columnTop = it.positionInParent().y + with(density) { 6.dp.toPx() }; columnW = it.size.width.toFloat() }
            // Clear of the phone's back-swipe edge: Android gives up 200 dp of each edge, from the middle of the column.
            .systemGestureExclusion { coords -> val h = coords.size.height.toFloat(); val keep = minOf(h, 200f * density.density); androidx.compose.ui.geometry.Rect(0f, (h - keep) / 2f, coords.size.width.toFloat(), (h + keep) / 2f) }
            .pointerInput(letters) {
                val base = 64.dp.toPx()
                fun letterAt(y: Float) = ((y - 6.dp.toPx()) / slot).coerceIn(0f, n - 0.001f)
                fun tick() = view.performHapticFeedback(if (android.os.Build.VERSION.SDK_INT >= 34) android.view.HapticFeedbackConstants.SEGMENT_FREQUENT_TICK else android.view.HapticFeedbackConstants.CLOCK_TICK)
                awaitEachGesture {
                    val down = awaitFirstDown()
                    down.consume()
                    // As far as half the screen: past that the column won't come any further.
                    val most = (room / 2f - with(density) { inset.toPx() } - columnW).coerceAtLeast(base)
                    val start = letterAt(down.position.y)
                    target = start
                    scope.launch { pos.snapTo(start) }
                    shown = floor(start).toInt()
                    tick()
                    held = true
                    pullTo = base
                    while (true) {
                        val e = awaitPointerEvent()
                        val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) break
                        ch.consume()
                        target = letterAt(ch.position.y)
                        val i = floor(target).toInt()
                        if (i != shown) { shown = i; tick() }
                        // Out from the edge, and with the finger as it moves in, up to half the screen.
                        val inward = (if (rtl) ch.position.x - down.position.x else down.position.x - ch.position.x).coerceAtLeast(0f)
                        pullTo = (base + inward).coerceAtMost(most)
                    }
                    // Let go: the list goes to the letter, and the column eases back to the edge.
                    held = false
                    pullTo = 0f
                    letters.getOrNull(shown)?.let { pick.value(it) }
                }
            },
    ) {
        Column(Modifier.padding(horizontal = 4.dp, vertical = 6.dp)) { repeat(n) { Box(Modifier.width(14.dp).height(15.dp)) } }
    }
}
