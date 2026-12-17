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
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.layout.requiredSize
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
 * The letters down the list's edge, as a launcher's A to Z does it. At rest a plain column of small letters at the edge, with
 * no backing. Held, the column bends out towards the finger in one smooth curve: the letter under the finger furthest out,
 * stood in a small round of its own just clear of the finger (so the spot under the thumb stays empty), its neighbours
 * following less and less, the far ones staying at the edge. Sliding up and down moves the curve with the finger; sliding in
 * pulls it further out, up to two thirds of the way across. The list goes to each letter as it is reached, with a tick, and
 * let go, the curve eases back into the column.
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
    val inset = railInset()
    val pick = androidx.compose.runtime.rememberUpdatedState(onPick)
    var held by remember { mutableStateOf(false) }
    var target by remember { mutableFloatStateOf(0f) }
    var shown by remember { mutableIntStateOf(-1) }
    // How far out the curve's peak stands from the edge (px), and where down the column it is (in letters).
    var pullTo by remember { mutableFloatStateOf(0f) }
    val pull = remember { Animatable(0f) }
    val pos = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    LaunchedEffect(Unit) {
        androidx.compose.runtime.snapshotFlow { target }.collectLatest { pos.animateTo(it, spring(dampingRatio = 1f, stiffness = 1400f)) }
    }
    LaunchedEffect(Unit) {
        androidx.compose.runtime.snapshotFlow { pullTo to held }.collectLatest { (to, h) ->
            pull.animateTo(to, spring(dampingRatio = 1f, stiffness = if (h) 520f else 380f))
        }
    }
    var room by remember { mutableFloatStateOf(0f) }
    androidx.compose.foundation.layout.Spacer(Modifier.matchParentSize().onGloballyPositioned { room = it.size.width.toFloat() })

    // The letters: each drawn where the curve puts it, nothing laid out again as the finger moves.
    Box(
        // A thumb's width to land on (44), though the letters themselves are a narrow column at its end: a thumb that
        // missed the 22 dp column used to scroll the list instead.
        Modifier.align(Alignment.CenterEnd).padding(end = inset).widthIn(min = 44.dp)
            // Clear of the phone's back-swipe edge: Android gives up 200 dp of each edge, from the middle of the column.
            .systemGestureExclusion { coords -> val h = coords.size.height.toFloat(); val keep = minOf(h, 200f * density.density); androidx.compose.ui.geometry.Rect(0f, (h - keep) / 2f, coords.size.width.toFloat(), (h + keep) / 2f) }
            .pointerInput(letters) {
                // Out from the edge as far as the finger, and a little more so the letter stands clear of it.
                val clear = 52.dp.toPx()
                fun letterAt(y: Float) = ((y - 6.dp.toPx()) / slot).coerceIn(0f, n - 0.001f)
                fun tick() = view.performHapticFeedback(if (android.os.Build.VERSION.SDK_INT >= 34) android.view.HapticFeedbackConstants.SEGMENT_FREQUENT_TICK else android.view.HapticFeedbackConstants.CLOCK_TICK)
                fun reach(x: Float): Float {
                    // The finger's distance in from the column's own edge, plus the room the letter keeps from it.
                    // Measured from the letters' own column (the last 22 of the touch area), so a press anywhere on the area
                    // starts the same.
                    val col = 22.dp.toPx()
                    val inward = ((if (rtl) x else size.width - x) - col).coerceAtLeast(0f)
                    val most = (room * 0.32f - col).coerceAtLeast(clear)
                    return (inward + clear).coerceIn(clear, most)
                }
                awaitEachGesture {
                    val down = awaitFirstDown()
                    down.consume()
                    val start = letterAt(down.position.y)
                    target = start
                    scope.launch { pos.snapTo(start) }
                    held = true
                    pullTo = reach(down.position.x)
                    val first = floor(start).toInt()
                    shown = first
                    tick()
                    letters.getOrNull(first)?.let { pick.value(it) }
                    while (true) {
                        val e = awaitPointerEvent()
                        val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) break
                        ch.consume()
                        target = letterAt(ch.position.y)
                        pullTo = reach(ch.position.x)
                        val i = floor(target).toInt()
                        if (i != shown) {
                            shown = i
                            tick()
                            letters.getOrNull(i)?.let { pick.value(it) }
                        }
                    }
                    held = false
                    pullTo = 0f
                }
            },
    ) {
        Column(Modifier.align(Alignment.TopEnd).padding(horizontal = 4.dp, vertical = 6.dp)) {
            letters.forEachIndexed { i, l ->
                Box(
                    // One size always: the letters are only moved and scaled as pictures, so nothing is laid out again (the
                    // jump of a letter growing in its own place was the jolt in the pull).
                    Modifier.width(14.dp).height(15.dp).graphicsLayer {
                        // The curve: one gentle arc round the finger, about nine letters each side, its far ends at the edge, the letters
                        // staying close together all the way round it.
                        val d = pos.value - (i + 0.5f)
                        val bend = exp(-(d * d) / 26f)
                        val p = pull.value
                        translationX = out * p * bend
                        val k = 1f + 0.28f * bend * (p / 70.dp.toPx()).coerceIn(0f, 1f)
                        scaleX = k; scaleY = k
                        // Under the round that names the letter, the letters step back so the round reads alone.
                        alpha = 1f - 0.85f * exp(-(d * d) / 0.5f) * (p / 40.dp.toPx()).coerceIn(0f, 1f)
                    },
                    contentAlignment = Alignment.Center,
                ) {
                    Txt(
                        l,
                        P.type.caption.copy(fontSize = 11.sp, lineHeight = 15.sp),
                        color = if (l in have) c.freshInk else c.mutedForeground.copy(alpha = 0.55f),
                        weight = FontWeight.SemiBold,
                        align = TextAlign.Center,
                        modifier = Modifier.wrapContentSize(unbounded = true),
                    )
                }
            }
        }
        // The letter the finger is on, in one round that glides with the finger down the curve's peak (never one round
        // popping out of each letter in turn): just clear of the thumb, so what is under it is always seen.
        val show by animateFloatAsState(if (held) 1f else 0f, spring(dampingRatio = 1f, stiffness = if (held) 900f else 500f), label = "round")
        if (show > 0.01f) {
            val bubble = 44.dp
            Box(
                Modifier.align(Alignment.TopEnd).requiredSize(bubble)
                    .graphicsLayer {
                        val half = bubble.toPx() / 2f
                        translationY = 6.dp.toPx() + pos.value * slot - half
                        // Its middle over the column's (11 in from the end), then out with the peak and a little past it.
                        translationX = out * (pull.value + 10.dp.toPx()) - out * 11.dp.toPx()
                        val k = 0.55f + 0.45f * show
                        scaleX = k; scaleY = k
                        alpha = show
                        compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                    }
                    .softShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 18.dp, color = androidx.compose.ui.graphics.Color.Black.copy(alpha = 0.26f), spread = (-6).dp, offset = androidx.compose.ui.unit.DpOffset(0.dp, 6.dp)))
                    .background(c.card, CircleShape).border(0.5.dp, c.glassLine, CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                // The letter changes at once as the finger moves (a fade between them read as a flicker at speed).
                Txt(letters.getOrNull(shown.coerceIn(0, (n - 1).coerceAtLeast(0))) ?: "", P.type.body.copy(fontSize = 20.sp, lineHeight = 24.sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
            }
        }
    }
}
