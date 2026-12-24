package app.parley.android.ui.updates

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Easing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandHorizontally
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkHorizontally
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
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
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glassRim
import app.parley.android.ui.components.press
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

internal const val UP = "\uD83D\uDC4D"
internal const val DOWN = "\uD83D\uDC4E"

/**
 * Reactions pressed quickly, sent calmly (lib/react-line.ts). What the finger last chose is what shows, from the first tap on:
 * the server's answers are only ever the ground under it. One line per post: while one request is out nothing else is sent for
 * that post, so answers can't pass each other, and when it is back only what still differs is sent. Main thread only.
 */
internal object ReactLines {
    private class Line(var base: List<JSONObject>) {
        val want = LinkedHashMap<String, Boolean>()
        var show: (List<JSONObject>) -> Unit = {}
        fun over(on: List<JSONObject> = base) = want.entries.fold(on) { l, (e, o) -> with(l, e, o) }
    }

    private const val REST_MS = 180L
    private val lines = HashMap<String, Line>()
    private val last = HashMap<String, List<JSONObject>>()

    /** Counts every change of what the server holds: a read of the feed that left before one is told from one that left after. */
    var moves = 0L
        private set

    private fun mine(l: List<JSONObject>, e: String) = l.any { it.optString("emoji") == e && it.optBoolean("mine") }

    /** lib/channel.ts reactionsWith: the reactions after the person's own one moves. */
    private fun with(l: List<JSONObject>, e: String, on: Boolean): List<JSONObject> {
        val found = l.firstOrNull { it.optString("emoji") == e } ?: return if (on) l + JSONObject().put("emoji", e).put("count", 1).put("mine", true) else l
        if (found.optBoolean("mine") == on) return l
        val n = (found.optInt("count") + if (on) 1 else -1).coerceAtLeast(0)
        return l.mapNotNull { if (it !== found) it else if (n == 0) null else JSONObject().put("emoji", e).put("count", n).put("mine", on) }
    }

    /** A post's reactions from a read that left when `moves` was [since], with what has been chosen since laid over them. */
    fun held(postId: String, read: List<JSONObject>, since: Long): List<JSONObject> {
        if (since != moves) last[postId]?.let { return it }
        return lines[postId]?.over(read) ?: read
    }

    fun press(scope: CoroutineScope, postId: String, shown: List<JSONObject>, emoji: String, send: suspend (String, Boolean) -> List<JSONObject>?, show: (List<JSONObject>) -> Unit, refused: () -> Unit) {
        val going = lines[postId]
        val line = going ?: Line(shown).also { lines[postId] = it }
        line.show = { last[postId] = it; show(it) }
        // Read from the line, not from what the screen last drew: two taps can land before it draws again.
        val on = !mine(line.over(), emoji)
        line.want[emoji] = on
        // Only one of the two thumbs is ever on.
        val other = if (emoji == UP) DOWN else if (emoji == DOWN) UP else null
        if (on && other != null && mine(line.over(), other)) line.want[other] = false
        moves++
        line.show(line.over())
        if (going != null) return
        scope.launch {
            while (true) {
                // A moment for the finger to settle, so a flurry is one request.
                delay(REST_MS)
                // What still differs, a thumb coming off before the other goes on.
                val (e, to) = line.want.entries.filter { mine(line.base, it.key) != it.value }.minByOrNull { if (it.value) 1 else 0 }?.toPair() ?: break
                val answer = send(e, to)
                moves++
                if (answer == null) {
                    line.want.clear()
                    line.show(line.base)
                    refused()
                    break
                }
                line.base = answer
                line.show(line.over())
            }
            lines.remove(postId)
        }
    }
}

// The thumb of post-thumbs.tsx: a solid hand and its cuff, the cuff cut away from it by a thin gap.
private val CUFF by lazy { PathParser().parsePathString("M7.2 10.9C5.9 12.7 5.3 14.6 5.3 16.9c0 2.3.8 4.2 2.2 5.7C4 22.9 1.2 20.5 1.2 16.7 1.2 13 3.6 10.7 7.2 10.9Z").toPath() }
private val HAND by lazy { PathParser().parsePathString("M9.3 11.2C10.9 9.4 13 5.9 14.7 2.4 15.6.6 18.4 1.2 18 3.6 17.7 5.4 17 7 16.5 8.6 16.2 9.5 16.7 10 17.5 10H21.3C23.6 10 24 13 22.5 13.9 23.9 14.7 23.7 16.9 22.3 17.5 23.4 18.4 23 20.3 21.7 20.7 22.2 22.2 21.3 23.4 19.4 23.4H14C9.9 23.4 7 20.6 7 16.8 7 14.5 7.9 12.7 9.3 11.2Z").toPath() }

/**
 * Thumbs up and thumbs down under a post (post-thumbs.tsx): two halves of one pill. Turned on, the thumb up leaps right out of
 * its half, big, and drops back into it; the thumb down shakes its head. Each half is lit from inside in its colour while it is
 * on. Changed in mid-air, a hand goes on from where it is: it never jumps back to its place first, which read as a flicker.
 */
@Composable
internal fun PostThumbs(reactions: List<JSONObject>, onPress: (String) -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val feel = LocalHapticFeedback.current
    Row(Modifier.zIndex(1f), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
        for (emoji in listOf(UP, DOWN)) {
            val up = emoji == UP
            val r = reactions.firstOrNull { it.optString("emoji") == emoji }
            val on = r?.optBoolean("mine") == true
            val count = r?.optInt("count") ?: 0
            val hand = remember { HandMove(if (up) LEAP else SHAKE) }
            var was by remember { mutableStateOf(on) }
            LaunchedEffect(on) {
                if (on == was) return@LaunchedEffect
                was = on
                if (still) hand.rest() else if (on) hand.go(if (up) 860 else 760) else hand.home()
            }
            val lit by animateFloatAsState(if (on) 1f else 0f, if (on) tween(170, delayMillis = 90) else tween(90, easing = LinearEasing), label = "lit")
            val hue = if (up) c.live else c.destructive
            val ink by animateColorAsState(if (on) (if (up) c.liveInk else c.destructive) else c.foreground, androidx.compose.animation.core.snap(), label = "ink")
            val shape = if (up) RoundedCornerShape(topStart = 20.dp, bottomStart = 20.dp, topEnd = 5.dp, bottomEnd = 5.dp) else RoundedCornerShape(topStart = 5.dp, bottomStart = 5.dp, topEnd = 20.dp, bottomEnd = 20.dp)
            Box(
                // Wide enough for a hand and a number, so the other thumb stays where the finger expects it as numbers come and go.
                Modifier.height(40.dp).widthIn(min = 72.dp).zIndex(if (up) 1f else 0f)
                    .semantics { contentDescription = if (count > 0) "$emoji $count" else emoji; role = Role.Button; selected = on }
                    .press(scaleTo = 0.9f) {
                        feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        onPress(emoji)
                    },
                contentAlignment = Alignment.Center,
            ) {
                Box(Modifier.matchParentSize().reactionFace(c, shape, hue) { lit })
                Row(Modifier.padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Canvas(Modifier.size(23.dp).graphicsLayer {
                        val f = hand.pose()
                        transformOrigin = TransformOrigin(0.5f, if (up) 0.8f else 0.5f)
                        translationX = f[0].dp.toPx(); translationY = f[1].dp.toPx(); rotationZ = f[2]; scaleX = f[3]; scaleY = f[3]
                    }) {
                        val k = size.width / 25f
                        scale(k, k, Offset.Zero) {
                            drawContext.canvas.save()
                            if (!up) drawContext.transform.rotate(180f, Offset(12.5f, 12.5f))
                            drawPath(CUFF, ink); drawPath(HAND, ink)
                            drawContext.canvas.restore()
                        }
                    }
                    // The last number stays readable while its room closes.
                    var last by remember { mutableStateOf(count) }
                    if (count > 0) last = count
                    AnimatedVisibility(
                        count > 0,
                        enter = expandHorizontally(tween(260, easing = Motion.Push)) + fadeIn(tween(160)),
                        exit = shrinkHorizontally(tween(260, easing = Motion.Push)) + fadeOut(tween(160)),
                    ) {
                        Txt(app.parley.android.data.Fmt.number(last), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = ink, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.padding(start = 6.dp))
                    }
                }
            }
        }
    }
}

/** What every reaction under a post stands on, the thumbs, the others and the plus: one glass face, lit from inside in [hue] by [lit]. */
private fun Modifier.reactionFace(c: app.parley.android.ui.theme.Palette, shape: androidx.compose.ui.graphics.Shape, hue: Color, lit: () -> Float): Modifier =
    this.clip(shape).background(c.card).glassRim(c, shape).drawBehind {
        val k = lit()
        if (k > 0f) drawRect(Brush.radialGradient(listOf(hue.copy(alpha = 0.42f * k), hue.copy(alpha = 0.16f * k), Color.Transparent), center, size.width * 0.62f))
    }

/** Any other reaction on a post: its emoji and how many, on the thumbs' own glass, lit while it is this person's. */
@Composable
internal fun PostReaction(emoji: String, count: Int, mine: Boolean, onPress: () -> Unit) {
    val c = P.colors
    val feel = LocalHapticFeedback.current
    val lit by animateFloatAsState(if (mine) 1f else 0f, tween(170), label = "lit")
    Box(
        Modifier.height(40.dp).semantics { contentDescription = "$emoji $count"; role = Role.Button; selected = mine }
            .press(scaleTo = 0.9f) { feel.performHapticFeedback(HapticFeedbackType.TextHandleMove); onPress() },
        contentAlignment = Alignment.Center,
    ) {
        Box(Modifier.matchParentSize().reactionFace(c, androidx.compose.foundation.shape.CircleShape, c.live) { lit })
        Row(Modifier.padding(horizontal = 13.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Txt(emoji, P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp))
            Txt(app.parley.android.data.Fmt.number(count), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = if (mine) c.liveInk else c.foreground, weight = FontWeight.SemiBold, maxLines = 1)
        }
    }
}

/** The plus after a post's reactions, on the same glass: every emoji to react with. */
@Composable
internal fun PostReactionAdd(onPress: () -> Unit) {
    val c = P.colors
    val label = app.parley.android.data.t("channels.post.addReaction")
    Box(Modifier.size(40.dp).semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.9f, onClick = onPress), contentAlignment = Alignment.Center) {
        Box(Modifier.matchParentSize().reactionFace(c, androidx.compose.foundation.shape.CircleShape, c.foreground) { 0f })
        app.parley.android.ui.icons.Icon(app.parley.android.ui.icons.Lucide.plus, c.foreground, size = 20.dp, stroke = 2f)
    }
}

private val REST = floatArrayOf(0f, 0f, 0f, 1f)

/** A hand's place (x, y, turn, size): its own moves, or on its way home from wherever it was. */
private class HandMove(private val moves: Moves) {
    private val clock = Animatable(1f)
    private var from: FloatArray? = null
    private var homing = false

    fun pose(): FloatArray {
        val p = clock.value
        val f = from
        if (homing) return if (f == null) REST else FloatArray(4) { f[it] + (REST[it] - f[it]) * Motion.Push.transform(p) }
        return if (p >= 1f) REST else moves.at(p, f)
    }

    suspend fun go(ms: Int) {
        val now = if (clock.value < 1f) pose() else null
        clock.snapTo(0f)
        from = now
        homing = false
        clock.animateTo(1f, tween(ms, easing = LinearEasing))
    }

    suspend fun home() {
        if (clock.value >= 1f) return
        val now = pose()
        clock.snapTo(0f)
        from = now
        homing = true
        clock.animateTo(1f, tween(240, easing = LinearEasing))
    }

    suspend fun rest() { clock.snapTo(1f); homing = false }
}

/** Where the hand is at each moment (x, y, turn, size), and the curve to the next. [first]: where it sets out from, if not its own start. */
private class Moves(vararg val at: Pair<Float, FloatArray>, val curves: List<Easing>) {
    fun at(p: Float, first: FloatArray?): FloatArray {
        var i = at.indexOfLast { it.first <= p }.coerceAtLeast(0)
        if (i >= at.size - 1) i = at.size - 2
        val (a, own) = at[i]
        val from = if (i == 0 && first != null) first else own
        val (b, to) = at[i + 1]
        val k = curves[i].transform(((p - a) / (b - a)).coerceIn(0f, 1f))
        return FloatArray(4) { from[it] + (to[it] - from[it]) * k }
    }
}

private fun curve(a: Float, b: Float, c: Float, d: Float) = CubicBezierEasing(a, b, c, d)
private val LEAP = Moves(
    0f to floatArrayOf(0f, 0f, 0f, 0.82f), 0.27f to floatArrayOf(-5f, -34f, -7f, 2.5f), 0.41f to floatArrayOf(-6f, -35f, -9f, 2.55f), 0.61f to floatArrayOf(0f, 0f, 5f, 0.92f),
    0.71f to floatArrayOf(0f, 2f, 2f, 0.8f), 0.88f to floatArrayOf(0f, 0f, -1f, 1.04f), 1f to REST,
    curves = listOf(curve(0.16f, 0.9f, 0.3f, 1f), LinearEasing, curve(0.55f, 0f, 0.85f, 0.6f), curve(0f, 0f, 0.58f, 1f), curve(0.3f, 0.6f, 0.4f, 1f), curve(0.42f, 0f, 0.58f, 1f)),
)
private val SHAKE = Moves(
    0f to floatArrayOf(0f, 0f, 0f, 0.84f), 0.2f to floatArrayOf(-9f, 0f, -9f, 1f), 0.45f to floatArrayOf(8f, 0f, 13f, 1f), 0.66f to floatArrayOf(-4f, 0f, -5f, 1f), 0.84f to floatArrayOf(1.5f, 0f, 2f, 1f), 1f to REST,
    curves = listOf(curve(0.3f, 0.6f, 0.4f, 1f), curve(0.45f, 0f, 0.45f, 1f), curve(0.45f, 0f, 0.45f, 1f), curve(0.42f, 0f, 0.58f, 1f), curve(0.42f, 0f, 0.58f, 1f)),
)

/** Sends one reaction for a post; the post's reactions after it, or null if it was refused. */
internal suspend fun sendReaction(postId: String, emoji: String, on: Boolean): List<JSONObject>? {
    val res = app.parley.android.ParleyApp.instance.repo.action("reactToPost", JSONArray().put(postId).put(emoji).put(on).toString())
    return if (res?.optBoolean("ok") == true) res.optJSONArray("reactions")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList() else null
}
