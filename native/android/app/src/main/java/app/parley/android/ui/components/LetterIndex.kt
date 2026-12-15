package app.parley.android.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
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
import androidx.compose.ui.draw.dropShadow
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

private const val BOW_REST = 46f
private const val BOW_PULL = 64f

/**
 * new-chat.tsx LetterIndex: the letters down the list's edge, held and pulled as Niagara's are. A touch on one, or a slide
 * along them, jumps the list to that letter, with a tick for each new one. Held, the column bends out from the edge in one long,
 * smooth curve towards the finger, so nothing is left under the thumb: the letter under it comes out in a round bubble at the
 * top of the curve, and the letters either side of it make room for the bubble and run back along the curve to the edge.
 * Pulling the finger in from the edge pulls the curve further out, up to a point. Let go, it eases back into the edge.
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
    var held by remember { mutableStateOf(false) }
    var target by remember { mutableFloatStateOf(0f) }
    var reach by remember { mutableFloatStateOf(0f) }
    var shown by remember { mutableIntStateOf(0) }
    val pos = remember { Animatable(0f) }
    LaunchedEffect(target) { pos.animateTo(target, spring(dampingRatio = Spring.DampingRatioNoBouncy, stiffness = 900f)) }
    val amount by animateFloatAsState(if (held) 1f else 0f, spring(dampingRatio = Spring.DampingRatioNoBouncy, stiffness = if (held) 520f else 240f), label = "bow")
    val pull by animateFloatAsState(reach, spring(dampingRatio = Spring.DampingRatioNoBouncy, stiffness = 500f), label = "pull")
    var columnTop by remember { mutableFloatStateOf(0f) }

    val bowPx = with(density) { ((BOW_REST + BOW_PULL * pull) * amount).dp.toPx() }
    val p = pos.value
    val at = floor(p).toInt().coerceIn(0, (n - 1).coerceAtLeast(0))
    // Each letter's place along the curve: out from the edge on a wide bell round the finger, and, close to it, apart from its
    // neighbours, so the bubble has room and no two letters touch.
    val curve = FloatArray(n) { i -> val d = p - (i + 0.5f); exp(-(d * d) / 18f) }
    val room = FloatArray(n) { i -> val d = p - (i + 0.5f); 1.6f * slot * exp(-(d * d) / 2.2f) * amount }
    var before = 0f
    for (i in 0 until n) before += room[i] * (p - i).coerceIn(0f, 1f)

    // The bubble with the letter under the finger, at the top of the curve.
    Box(
        Modifier.align(Alignment.TopEnd).padding(end = 4.dp)
            .graphicsLayer {
                val k = 0.6f + 0.4f * amount
                translationX = out * (bowPx - 13.dp.toPx())
                translationY = columnTop + p * slot - 24.dp.toPx()
                scaleX = k; scaleY = k
                alpha = (amount * 1.4f).coerceAtMost(1f)
            }
            .size(48.dp)
            .dropShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 30.dp, color = androidx.compose.ui.graphics.Color.Black.copy(alpha = 0.45f), spread = (-12).dp, offset = androidx.compose.ui.unit.DpOffset(0.dp, 10.dp)))
            .background(c.card.copy(alpha = 0.94f), CircleShape),
        contentAlignment = Alignment.Center,
    ) { Txt(letters.getOrElse(shown) { "" }, P.type.title.copy(fontSize = 22.sp, lineHeight = 26.sp), weight = FontWeight.SemiBold) }

    Box(
        Modifier.align(Alignment.CenterEnd).padding(end = 4.dp)
            .onGloballyPositioned { columnTop = it.positionInParent().y + with(density) { 6.dp.toPx() } }
            .pointerInput(letters) {
                fun follow(x: Float, y: Float, startX: Float) {
                    target = ((y - 6.dp.toPx()) / slot).coerceIn(0f, n - 0.001f)
                    reach = ((out * (x - startX)) / BOW_PULL.dp.toPx()).coerceIn(0f, 1f)
                    val i = floor(target).toInt()
                    if (i != shown || !held) {
                        if (i != shown) view.performHapticFeedback(android.view.HapticFeedbackConstants.CLOCK_TICK)
                        shown = i
                        onPick(letters[i])
                    }
                }
                awaitEachGesture {
                    val down = awaitFirstDown()
                    down.consume()
                    val startX = down.position.x
                    follow(down.position.x, down.position.y, startX)
                    held = true
                    while (true) {
                        val e = awaitPointerEvent()
                        val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) break
                        ch.consume()
                        follow(ch.position.x, ch.position.y, startX)
                    }
                    held = false
                    reach = 0f
                }
            },
    ) {
        // The column's own backing comes in under the letters while a finger has them.
        Box(Modifier.matchParentSize().graphicsLayer { alpha = (amount * 1.5f).coerceAtMost(1f) }.background(c.background.copy(alpha = 0.62f), RoundedCornerShape(50)))
        Column(Modifier.padding(horizontal = 4.dp, vertical = 6.dp)) {
            var above = 0f
            letters.forEachIndexed { i, l ->
                val dy = above + room[i] / 2f - before
                above += room[i]
                Txt(
                    l,
                    P.type.caption.copy(fontSize = 11.sp, lineHeight = 15.sp),
                    color = if (l in have) c.freshInk else c.mutedForeground.copy(alpha = 0.55f),
                    weight = FontWeight.SemiBold,
                    align = TextAlign.Center,
                    modifier = Modifier.width(14.dp).graphicsLayer {
                        translationX = out * bowPx * curve[i]
                        translationY = dy
                        alpha = if (i == at) 1f - (amount * 1.6f).coerceAtMost(1f) else 1f
                    },
                )
            }
        }
    }
}
