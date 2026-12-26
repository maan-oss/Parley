package app.parley.android.ui.thread

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.RollText
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.softShadow
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.map.MapCamera
import app.parley.android.ui.map.MapPin
import app.parley.android.ui.map.MapView
import app.parley.android.ui.map.at
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P

// Someone on their way, as one dark card (components/parley/way-card.tsx): the streets at night, a solid line to where they are going,
// their photo riding on it, how long they still need at the top, and their name with Live at the foot.

private val WAY = Color(0xFF1E96FF)
private val LIVE = Color(0xFF4BE07A)
// The map runs out into the card's own colour under the words.
private val WAY_GROUND = Color(0xFF0E1014)
private val WAY_FOOT = arrayOf(0f to WAY_GROUND.copy(alpha = 0f), 0.16f to WAY_GROUND.copy(alpha = 0.10f), 0.32f to WAY_GROUND.copy(alpha = 0.34f), 0.48f to WAY_GROUND.copy(alpha = 0.68f), 0.62f to WAY_GROUND.copy(alpha = 0.92f), 0.72f to WAY_GROUND, 1f to WAY_GROUND)

internal class WayPerson(val name: String, val hue: Int, val photo: String)

/** Live with its dot, or a plain word, beside the name. */
internal class WayState(val live: Boolean, val words: String)

@Composable
internal fun WayCard(
    seed: String, from: Pair<Double, Double>?, to: Pair<Double, Double>?, person: WayPerson, running: Boolean, fresh: Boolean, name: String, state: WayState?, line: String,
    modifier: Modifier = Modifier, chip: @Composable BoxScope.() -> Unit = {}, action: @Composable BoxScope.() -> Unit = {}, stamp: @Composable () -> Unit = {},
) {
    val still = LocalReduceMotion.current
    val drawn = remember { Animatable(if (fresh && !still) 0f else 1f) }
    LaunchedEffect(Unit) { if (drawn.value < 1f) drawn.animateTo(1f, tween(900, delayMillis = 160, easing = CubicBezierEasing(0.4f, 0f, 0.1f, 1f))) }
    Box(modifier.fillMaxWidth().height(204.dp).clipToBounds().background(Color(0xFF1C1E22))) {
        val spot = from ?: to
        if (spot == null) MapArt(seed, !running, Modifier.fillMaxSize(), night = true)
        else BoxWithConstraints(Modifier.fillMaxSize()) {
            // It moves to its next place rather than being there at once.
            val (lat, lng) = glide(spot.first, spot.second)
            val here = lat to lng
            val w = maxWidth.value.toDouble(); val h = maxHeight.value.toDouble()
            // The photo stands over its dot and the words lie over the foot, so what has to be seen keeps to the middle.
            val look = if (from != null && to != null) remember(lat, lng, to, w) { MapCamera.around(listOf(here, to), w - 92, h - 132, 15.6) } else null
            val camera = remember { MapCamera(lat, lng, 15.2) }
            SideEffect { camera.x = look?.first ?: MapCamera.xOf(lng); camera.y = look?.second ?: MapCamera.yOf(lat); camera.zoom = look?.third ?: 15.2; camera.y += (if (look != null) 18 else 14) / (512.0 * Math.pow(2.0, camera.zoom)) }
            var ready by remember { mutableStateOf(false) }
            MapView(
                camera, Modifier.fillMaxSize(), still = true, night = true, onReady = { ready = true },
                pins = if (from != null && to != null) listOf(MapPin(to.first, to.second, 14f) {}) else emptyList(),
            )
            if (!ready) MapArt(seed, !running, Modifier.fillMaxSize(), night = true)
            Box(Modifier.fillMaxSize().drawBehind { drawRect(Color(0xFF2757A8), alpha = 0.18f, blendMode = BlendMode.Screen) })
            if (!running) Box(Modifier.fillMaxSize().background(Color(0xFF1C1E22).copy(alpha = 0.55f)))
            val d = LocalDensity.current.density
            val wp = constraints.maxWidth.toFloat(); val hp = constraints.maxHeight.toFloat()
            fun put(p: Pair<Double, Double>): Offset { val (x, y) = camera.at(p.first, p.second, wp, hp, d); return Offset(x, y) }
            if (from != null && to != null && running) Box(Modifier.fillMaxSize().drawBehind {
                val a = put(here); val b = put(to)
                val e = a + (b - a) * drawn.value
                if (drawn.value > 0.001f) {
                    drawLine(Color(0xFF061430), a, e, 8.dp.toPx(), androidx.compose.ui.graphics.StrokeCap.Round, alpha = 0.55f)
                    drawLine(WAY, a, e, 4.5.dp.toPx(), androidx.compose.ui.graphics.StrokeCap.Round)
                }
            })
            if (to != null) {
                val pop = ((drawn.value - 0.82f) / 0.18f).coerceIn(0f, 1f)
                Box(
                    Modifier.align(Alignment.Center).graphicsLayer { val at = put(to); translationX = at.x - wp / 2; translationY = at.y - hp / 2; scaleX = 0.2f + 0.8f * pop; scaleY = scaleX; alpha = pop }
                        .size(22.dp).background(if (running) Color(0xFFE5304A) else Color(0xFF6D7078), CircleShape).border(2.dp, Color.White, CircleShape),
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.flag, Color.White, size = 10.dp, stroke = 2.6f, filled = true) }
            }
            if (from != null) Box(Modifier.align(Alignment.Center).graphicsLayer { val at = put(here); translationX = at.x - wp / 2; translationY = at.y - hp / 2 }) {
                Box(Modifier.align(Alignment.Center).size(13.dp).background(if (running) WAY else Color(0xFF8B8F98), CircleShape).border(2.5.dp, Color.White, CircleShape))
                Box(Modifier.align(Alignment.Center).offset(y = (-28).dp).softShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 10.dp, color = Color.Black.copy(alpha = 0.5f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 4.dp))).background(Color.White, CircleShape).padding(2.5.dp)) {
                    Avatar(person.name, person.hue, person.photo, 32.dp)
                }
            }
            if (ready) Txt("© OpenStreetMap", P.type.caption.copy(fontSize = 9.sp, lineHeight = 11.sp), color = Color.White.copy(alpha = 0.6f), modifier = Modifier.align(Alignment.BottomEnd).padding(end = 10.dp, bottom = 78.dp))
        }
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(132.dp).background(Brush.verticalGradient(*WAY_FOOT)))
        chip()
        action()
        Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(start = 12.dp, end = 12.dp, bottom = 10.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Txt(name, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                if (state != null) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    if (state.live) LiveDot()
                    Txt(state.words, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = if (state.live) LIVE else Color.White.copy(alpha = 0.65f), weight = FontWeight.Medium, maxLines = 1)
                }
            }
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Txt(line, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp, fontWeight = FontWeight.Normal), color = Color.White.copy(alpha = 0.72f), maxLines = 1, modifier = Modifier.weight(1f))
                stamp()
            }
        }
    }
}

@Composable
private fun LiveDot() {
    val still = LocalReduceMotion.current
    val p = if (still) 1f else rememberInfiniteTransition(label = "live").animateFloat(0f, 1f, infiniteRepeatable(tween(1800), RepeatMode.Restart), label = "p").value
    Box(Modifier.size(6.dp).drawBehind { drawCircle(LIVE, size.width / 2 + 5.dp.toPx() * p, alpha = 0.5f * (1f - p)); drawCircle(LIVE) })
}

/** The minutes left, on a small dark chip over the map, turning over as they fall. A guess from the distance reads "~" until they have been watched coming closer. */
@Composable
internal fun EtaChip(id: String, tick: Long, left: Double, modifier: Modifier = Modifier) {
    val real = remember(id, tick) { OnTheWay.minutes(id) }
    val guess = roughWay(left)
    val minutes = real ?: guess.first
    val car = if (real != null) OnTheWay.riding(id) else guess.second
    val measure = if (minutes < 90) android.icu.util.Measure(minutes, android.icu.util.MeasureUnit.MINUTE) else android.icu.util.Measure(Math.round(minutes / 6.0) / 10.0, android.icu.util.MeasureUnit.HOUR)
    val words = (if (real == null) "~" else "") + android.icu.text.MeasureFormat.getInstance(app.parley.android.data.Fmt.javaLocale, android.icu.text.MeasureFormat.FormatWidth.SHORT).format(measure)
    Row(modifier.padding(10.dp).height(27.dp).background(Color.Black.copy(alpha = 0.62f), CircleShape).padding(horizontal = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Icon(if (car) Lucide.carFront else Lucide.footprints, Color.White, size = 14.dp, stroke = 2.1f)
        RollText(words, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = Color.White, weight = FontWeight.SemiBold)
    }
}
