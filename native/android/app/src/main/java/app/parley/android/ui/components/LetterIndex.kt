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
import androidx.compose.foundation.systemGestureExclusion
import androidx.compose.foundation.layout.height
import androidx.compose.animation.togetherWith
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch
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
 * new-chat.tsx LetterIndex: the letters down the list's edge. A touch on one, or a slide along them, jumps the list to that
 * letter, with a tick for each new one. Held, the column stays where it is, straight and readable: a soft backing comes in
 * under it, the letters round the finger swell a little in place (the one under it most), and the letter under the finger
 * stands out big in a round glass bubble just clear of the thumb, gliding up and down with it. Let go, it all eases back.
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
    var held by remember { mutableStateOf(false) }
    var target by remember { mutableFloatStateOf(0f) }
    var shown by remember { mutableIntStateOf(0) }
    val pos = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    LaunchedEffect(target) { pos.animateTo(target, spring(dampingRatio = Spring.DampingRatioNoBouncy, stiffness = 1100f)) }
    // Read only where the letters and the bubble are drawn, so the finger moving never composes the column again.
    val amountState = animateFloatAsState(if (held) 1f else 0f, spring(dampingRatio = Spring.DampingRatioNoBouncy, stiffness = if (held) 700f else 320f), label = "held")
    var columnTop by remember { mutableFloatStateOf(0f) }

    // The bubble with the letter under the finger, just clear of the column, at the finger's height.
    Box(
        Modifier.align(Alignment.TopEnd).padding(end = 34.dp)
            .graphicsLayer {
                val amount = amountState.value
                val p = pos.value
                val k = 0.5f + 0.5f * amount
                translationX = out * 10.dp.toPx() * amount
                translationY = columnTop + p * slot - 26.dp.toPx()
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

    Box(
        Modifier.align(Alignment.CenterEnd).padding(end = 4.dp)
            .onGloballyPositioned { columnTop = it.positionInParent().y + with(density) { 6.dp.toPx() } }
            // The letters sit in the phone's back-swipe edge: a slide down them was read as Back and shut the drawer. Android
            // gives up the edge here (it allows 200 dp of each edge, from the middle of the column, where a thumb rests).
            .systemGestureExclusion { coords -> val h = coords.size.height.toFloat(); val keep = minOf(h, 200f * density.density); androidx.compose.ui.geometry.Rect(0f, (h - keep) / 2f, coords.size.width.toFloat(), (h + keep) / 2f) }
            .pointerInput(letters) {
                fun follow(y: Float) {
                    target = ((y - 6.dp.toPx()) / slot).coerceIn(0f, n - 0.001f)
                    val i = floor(target).toInt()
                    if (i != shown || !held) {
                        view.performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK)
                        shown = i
                        onPick(letters[i])
                    }
                }
                awaitEachGesture {
                    val down = awaitFirstDown()
                    down.consume()
                    // From rest the bubble starts at the finger rather than running down to it from wherever it last was.
                    if (amountState.value < 0.05f) {
                        val start = ((down.position.y - 6.dp.toPx()) / slot).coerceIn(0f, n - 0.001f)
                        target = start
                        scope.launch { pos.snapTo(start) }
                    }
                    follow(down.position.y)
                    held = true
                    while (true) {
                        val e = awaitPointerEvent()
                        val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) break
                        ch.consume()
                        follow(ch.position.y)
                    }
                    held = false
                }
            },
    ) {
        // The column's own backing comes in under the letters while a finger has them.
        Box(Modifier.matchParentSize().graphicsLayer { val amount = amountState.value; alpha = (amount * 1.5f).coerceAtMost(1f); val k = 0.96f + 0.04f * amount; scaleX = k; scaleY = k }.softShadow(RoundedCornerShape(50), androidx.compose.ui.graphics.shadow.Shadow(radius = 20.dp, color = androidx.compose.ui.graphics.Color.Black.copy(alpha = 0.35f), spread = (-10).dp, offset = androidx.compose.ui.unit.DpOffset(0.dp, 6.dp))).background(c.card.copy(alpha = 0.86f), RoundedCornerShape(50)))
        Column(Modifier.padding(horizontal = 4.dp, vertical = 6.dp)) {
            letters.forEachIndexed { i, l ->
                Txt(
                    l,
                    P.type.caption.copy(fontSize = 11.sp, lineHeight = 15.sp),
                    color = if (l in have) c.freshInk else c.mutedForeground.copy(alpha = 0.55f),
                    weight = FontWeight.SemiBold,
                    align = TextAlign.Center,
                    modifier = Modifier.width(14.dp).height(15.dp).graphicsLayer {
                        // A gentle swell round the finger: the letter under it largest, its neighbours a little, nothing moves.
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
}
