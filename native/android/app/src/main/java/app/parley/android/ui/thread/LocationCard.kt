package app.parley.android.ui.thread

import androidx.compose.runtime.mutableStateOf
import app.parley.android.ui.map.at
import androidx.compose.ui.graphics.luminance
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.StartOffset
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import app.parley.android.ui.components.softShadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.Words
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import org.json.JSONObject
import uniffi.parley_core.MessageRow
import kotlin.math.asin
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

// A shared place in a chat, as messages.tsx LocationBubble draws it: the drawn map (map-art.tsx) with its pin, the place's
// name and Open in Maps; a live share with the sharer on the map, where it stands and Stop sharing; and the note a share
// leaves when its sharer arrives.

// ----- The drawn map (map-art.tsx) -----

/** A steady random sequence from a number (mulberry32), so a place always gets the same drawing. */
private class Seeded(seed: Int) {
    private var a = seed
    fun next(): Double {
        a += 0x6d2b79f5
        var x = a
        x = (x xor (x ushr 15)) * (x or 1)
        x = x xor (x + (x xor (x ushr 7)) * (x or 61))
        return ((x xor (x ushr 14)).toLong() and 0xffffffffL) / 4294967296.0
    }
}

private fun seedOf(text: String): Int {
    var h = 0x811C9DC5.toInt()
    for (ch in text) {
        h = h xor ch.code
        h *= 16777619
    }
    return h
}

private const val MAP_W = 640f
private const val MAP_H = 320f

private sealed interface Water
private class River(val y0: Float, val c1: Offset, val c2: Offset, val y3: Float) : Water
private class Lake(val cx: Float, val cy: Float, val rx: Float, val ry: Float, val turn: Float) : Water
private class Park(val x: Float, val y: Float, val w: Float, val h: Float)

private class MapPlan(
    val angle: Float,
    val xs: List<Float>,
    val ys: List<Float>,
    val avenueVertical: Boolean,
    val avenueAt: Float?,
    val road: FloatArray,
    val water: Water,
    val parks: List<Park>,
)

/** Streets on a slightly turned grid with a corner at the middle (where the pin stands), one avenue, one road across, water
 * near an edge, and a park or two, all picked from the seed: the same numbers the website picks, in the same order. */
private fun mapPlan(seed: Int): MapPlan {
    val r = Seeded(seed)
    val cx = MAP_W / 2
    val cy = MAP_H / 2
    fun lines(mid: Float, reach: Float): List<Float> {
        val out = mutableListOf(mid)
        var p = mid.toDouble()
        while (p < mid + reach) { p += 54 + r.next() * 34; out.add(p.toFloat()) }
        p = mid.toDouble()
        while (p > mid - reach) { p -= 54 + r.next() * 34; out.add(p.toFloat()) }
        return out.sorted()
    }
    val xs = lines(cx, 460f)
    val ys = lines(cy, 380f)
    val vertical = r.next() < 0.5
    val list = if (vertical) xs else ys
    val centre = list.indexOf(if (vertical) cx else cy)
    val dir = if (r.next() < 0.5) -1 else 1
    val avenueAt = list.getOrNull(centre + dir * (1 + floor(r.next() * 2).toInt()))
    val y0 = cy + (r.next() - 0.5) * 150
    val y3 = cy + (r.next() - 0.5) * 150
    val c1y = y0 + (r.next() - 0.5) * 90
    val c2y = y3 + (r.next() - 0.5) * 90
    val road = floatArrayOf(-40f, y0.toFloat(), cx - 120, c1y.toFloat(), cx + 120, c2y.toFloat(), MAP_W + 40, y3.toFloat())
    val side = if (r.next() < 0.5) -1 else 1
    val water: Water = if (r.next() < 0.55) {
        val base = cy + side * (40 + r.next() * 14)
        val start = base + (r.next() - 0.5) * 24
        val end = base + (r.next() - 0.5) * 24
        River(start.toFloat(), Offset(cx - 140, (base + side * 22).toFloat()), Offset(cx + 60, (base - side * 20).toFloat()), end.toFloat())
    } else {
        val lx = cx + (if (r.next() < 0.5) -1 else 1) * (96 + r.next() * 40)
        val ly = cy + side * (48 + r.next() * 16)
        val rx = 46 + r.next() * 26
        val ry = 24 + r.next() * 12
        val turn = (r.next() - 0.5) * 40
        Lake(lx.toFloat(), ly.toFloat(), rx.toFloat(), ry.toFloat(), turn.toFloat())
    }
    // A park fills a block or two near the middle, never one of the four around the pin.
    val ix = xs.indexOf(cx)
    val iy = ys.indexOf(cy)
    val parks = mutableListOf<Park>()
    repeat(2) {
        val i = ix + floor(r.next() * 6).toInt() - 3
        val j = iy + floor(r.next() * 4).toInt() - 2
        if ((i == ix || i == ix - 1) && (j == iy || j == iy - 1)) return@repeat
        if (i < 0 || j < 0 || i + 1 >= xs.size || j + 1 >= ys.size) return@repeat
        val wide = r.next() < 0.35 && i + 2 < xs.size
        parks.add(Park(xs[i], ys[j], xs[if (wide) i + 2 else i + 1] - xs[i], ys[j + 1] - ys[j]))
    }
    return MapPlan(((r.next() - 0.5) * 22).toFloat(), xs, ys, vertical, avenueAt, road, water, parks)
}

/** A colour most of the way to its own grey: a share that has ended (the website's grayscale 85%). */
private fun Color.greyed(on: Boolean): Color {
    if (!on) return this
    val l = 0.2126f * red + 0.7152f * green + 0.0722f * blue
    return Color(red + (l - red) * 0.85f, green + (l - green) * 0.85f, blue + (l - blue) * 0.85f, alpha)
}

/** The seed for a pinned place: its point to about 10 m, so the sheet that sent it and the bubble draw the same map. */
internal fun mapSeed(lat: Double, lng: Double) = String.format(java.util.Locale.US, "%.4f,%.4f", lat, lng)

/**
 * map-art.tsx MapArt: streets, an avenue and a road, water and parks, the same drawing every time for the same seed, drawn at
 * one size (a 640 by 320 sheet centred on the box), so a street is as wide here as on the website. Nothing about the place
 * leaves the phone to draw it.
 */
@Composable
internal fun MapArt(seed: String, dim: Boolean, modifier: Modifier, content: @Composable BoxScope.() -> Unit = {}) {
    val dark = P.colors.dark
    val plan = remember(seed) { mapPlan(seedOf(seed)) }
    val shown = remember(seed) { Animatable(0f) }
    LaunchedEffect(seed) { shown.animateTo(1f, tween(350)) }
    val ground = (if (dark) Color(0xFF252320) else Color(0xFFF1EEE8)).greyed(dim)
    Box(modifier.clipToBounds().background(ground)) {
        Canvas(Modifier.fillMaxSize().alpha(shown.value)) {
            val k = density
            translate(size.width / 2 - MAP_W / 2 * k, size.height / 2 - MAP_H / 2 * k) {
                drawPlan(plan, k, dark, dim)
            }
            // A soft light over the drawing, so it reads as a surface rather than flat paper.
            drawRect(Brush.radialGradient(listOf(Color.White.copy(alpha = if (dark) 0.04f else 0.18f), Color.Transparent), center = Offset(size.width / 2, 0f), radius = size.width * 0.72f))
        }
        content()
    }
}

private fun DrawScope.drawPlan(plan: MapPlan, k: Float, dark: Boolean, dim: Boolean) {
    fun col(light: Long, night: Long) = Color(if (dark) night else light).greyed(dim)
    val cx = MAP_W / 2 * k
    val cy = MAP_H / 2 * k
    val far = 520f
    // Land first: the blocks between the streets, a shade deeper than the pavement around them, and the parks.
    rotate(plan.angle, Offset(cx, cy)) {
        val block = col(0xFFE5E0D5, 0xFF2C2925)
        for (i in 0 until plan.xs.size - 1) for (j in 0 until plan.ys.size - 1) {
            val x = plan.xs[i]; val y = plan.ys[j]
            val w = plan.xs[i + 1] - x - 10; val h = plan.ys[j + 1] - y - 10
            if (w > 0 && h > 0) drawRoundRect(block, Offset((x + 5) * k, (y + 5) * k), Size(w * k, h * k), androidx.compose.ui.geometry.CornerRadius(3 * k))
        }
        val park = col(0xFFCDE4BF, 0xFF27392C)
        plan.parks.forEach { p ->
            drawRoundRect(park, Offset((p.x + 5) * k, (p.y + 5) * k), Size(max(0f, p.w - 10) * k, max(0f, p.h - 10) * k), androidx.compose.ui.geometry.CornerRadius(4 * k))
        }
    }
    // A river runs over the land, and the streets cross it on bridges.
    (plan.water as? River)?.let { w ->
        val path = Path().apply { moveTo(-40 * k, w.y0 * k); cubicTo(w.c1.x * k, w.c1.y * k, w.c2.x * k, w.c2.y * k, (MAP_W + 40) * k, w.y3 * k) }
        drawPath(path, col(0xFFD3E3EA, 0xFF22343F), style = Stroke(32 * k, cap = StrokeCap.Round))
        drawPath(path, col(0xFFA9CDE2, 0xFF1C3A4F), style = Stroke(26 * k, cap = StrokeCap.Round))
    }
    rotate(plan.angle, Offset(cx, cy)) {
        val street = col(0xFFFFFFFF, 0xFF3A3631)
        plan.xs.forEach { x -> drawLine(street, Offset(x * k, (MAP_H / 2 - far) * k), Offset(x * k, (MAP_H / 2 + far) * k), 6 * k) }
        plan.ys.forEach { y -> drawLine(street, Offset((MAP_W / 2 - far) * k, y * k), Offset((MAP_W / 2 + far) * k, y * k), 6 * k) }
        plan.avenueAt?.let { at ->
            val (a, b) = if (plan.avenueVertical) Offset(at * k, (MAP_H / 2 - far) * k) to Offset(at * k, (MAP_H / 2 + far) * k)
            else Offset((MAP_W / 2 - far) * k, at * k) to Offset((MAP_W / 2 + far) * k, at * k)
            drawLine(col(0xFFE2C47E, 0xFF4C4330), a, b, 12 * k)
            drawLine(col(0xFFF7DC96, 0xFF6A5B38), a, b, 9 * k)
        }
    }
    // A lake has no streets through it.
    (plan.water as? Lake)?.let { w ->
        rotate(w.turn, Offset(w.cx * k, w.cy * k)) {
            val tl = Offset((w.cx - w.rx) * k, (w.cy - w.ry) * k)
            val sz = Size(w.rx * 2 * k, w.ry * 2 * k)
            drawOval(col(0xFFA9CDE2, 0xFF1C3A4F), tl, sz)
            drawOval(col(0xFFD3E3EA, 0xFF22343F), tl, sz, style = Stroke(5 * k))
        }
    }
    val r = plan.road
    val road = Path().apply { moveTo(r[0] * k, r[1] * k); cubicTo(r[2] * k, r[3] * k, r[4] * k, r[5] * k, r[6] * k, r[7] * k) }
    drawPath(road, col(0xFFD9D3C6, 0xFF2B2824), style = Stroke(11 * k, cap = StrokeCap.Round))
    drawPath(road, col(0xFFFFFFFF, 0xFF45403A), style = Stroke(8 * k, cap = StrokeCap.Round))
}

/**
 * The streets round a place, small and still, in a chat. The drawn map stands in until they've come (or where they can't, or the share
 * has no place). With somewhere to get to, it looks from the person towards it, the way there dotted.
 */
@Composable
private fun CardMap(lat: Double, lng: Double, dest: Pair<Double, Double>?, seed: String, dim: Boolean, modifier: Modifier, pin: @Composable BoxScope.() -> Unit) {
    if (lat.isNaN() || lng.isNaN()) return MapArt(seed, dim, modifier, pin)
    // It moves to its next place rather than being there at once.
    @Suppress("NAME_SHADOWING") val (lat, lng) = glide(lat, lng)
    val c = P.colors
    var ready by remember { mutableStateOf(false) }
    val look = remember(lat, lng, dest) { if (dest == null) null else app.parley.android.ui.map.MapCamera.around(listOf(lat to lng, dest), 150.0, 62.0, 15.6) }
    val camera = remember { app.parley.android.ui.map.MapCamera(lat, lng, 15.2) }
    androidx.compose.runtime.SideEffect { camera.x = look?.first ?: app.parley.android.ui.map.MapCamera.xOf(lng); camera.y = look?.second ?: app.parley.android.ui.map.MapCamera.yOf(lat); camera.zoom = look?.third ?: 15.2 }
    Box(modifier) {
        app.parley.android.ui.map.MapView(
            camera, Modifier.fillMaxSize(), still = true, onReady = { ready = true },
            pins = listOfNotNull(
                dest?.let { d -> app.parley.android.ui.map.MapPin(d.first, d.second, 14f) { Box(Modifier.size(24.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.flag, c.metalText, size = 12.dp, stroke = 2.2f) } } },
            ),
            under = if (dest == null) null else { at -> val a = at(lat, lng); val b = at(dest.first, dest.second); drawLine(a.first, a.second, b.first, b.second, dotted(if (c.dark) 0xCCF2EEE5.toInt() else 0xBF2A2723.toInt(), density()))
                // The way they have come, while this phone watched, as a line.
                val been = OnTheWay.trail(seed)
                if (been.size > 1) { val ink = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { style = android.graphics.Paint.Style.STROKE; strokeWidth = 4.5f * density(); strokeCap = android.graphics.Paint.Cap.ROUND; strokeJoin = android.graphics.Paint.Join.ROUND; color = 0xFF2F7BE5.toInt() }
                    val way = android.graphics.Path(); been.forEachIndexed { i, (y, x) -> val q = at(y, x); if (i == 0) way.moveTo(q.first, q.second) else way.lineTo(q.first, q.second) }; way.lineTo(a.first, a.second); drawPath(way, ink) } },
        )
        if (!ready) MapArt(seed, dim, Modifier.fillMaxSize())
        // Over, it is greyed back under a wash of the page.
        if (dim && ready) Box(Modifier.fillMaxSize().background(c.background.copy(alpha = 0.5f)))
        // The person, where they are on it (the middle, when there is nowhere they are going).
        androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxSize()) {
            val d = androidx.compose.ui.platform.LocalDensity.current.density
            Box(Modifier.fillMaxSize().graphicsLayer { if (look != null) { val (x, y) = camera.at(lat, lng, constraints.maxWidth.toFloat(), constraints.maxHeight.toFloat(), d); translationX = x - constraints.maxWidth / 2f; translationY = y - constraints.maxHeight / 2f } }) { pin() }
        }
        if (ready) MapCredit(Modifier.align(Alignment.BottomEnd))
    }
}

/** map-art.tsx PinMark with a person: a white disc with their photo in it and a point at its foot, the point on the middle. */
@Composable
private fun BoxScope.PhotoPin(name: String, hue: Int, photo: String, size: Dp) {
    // The shadow under the point.
    Box(Modifier.align(Alignment.Center).size(16.dp, 7.dp).blur(1.5.dp).background(Color.Black.copy(alpha = 0.3f), CircleShape))
    val d = size + 6.dp
    Box(Modifier.align(Alignment.Center).offset(y = -(size + 15.dp) / 2).size(d, d + 9.dp)) {
        Canvas(Modifier.fillMaxSize().softShadow(RoundedCornerShape(50), androidx.compose.ui.graphics.shadow.Shadow(radius = 10.dp, color = Color.Black.copy(alpha = 0.32f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 6.dp)))) {
            val w = d.toPx()
            drawCircle(Color.White, w / 2, Offset(w / 2, w / 2))
            val tip = Path().apply { moveTo(w / 2 - 7.dp.toPx(), w - 5.dp.toPx()); lineTo(w / 2, size.toPx() + 15.dp.toPx() - 1.dp.toPx()); lineTo(w / 2 + 7.dp.toPx(), w - 5.dp.toPx()); close() }
            drawPath(tip, Color.White)
        }
        Box(Modifier.padding(3.dp)) { Avatar(name, hue, photo, size) }
    }
}

/** live-map.tsx AvatarPin: the sharer in a ring of green while the share runs (with a ripple going out), grey once it has ended. */
@Composable
private fun BoxScope.AvatarPin(name: String, hue: Int, photo: String, running: Boolean, size: Dp) {
    val c = P.colors
    if (running) {
        val wave = rememberInfiniteTransition(label = "ripple")
        listOf(0, 1100).forEach { delay ->
            val p by wave.animateFloat(0f, 1f, infiniteRepeatable(tween(2200, easing = FastOutSlowInEasing), RepeatMode.Restart, StartOffset(delay)), label = "wave")
            Box(
                Modifier.align(Alignment.Center).size(size + 6.dp).graphicsLayer { val s = 1f + 1.3f * p; scaleX = s; scaleY = s; alpha = (if (delay == 0) 0.7f else 0.6f) * (1f - p) }
                    .background(c.fresh.copy(alpha = if (delay == 0) 0.35f else 0.3f), CircleShape),
            )
        }
    }
    Box(
        Modifier.align(Alignment.Center).softShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 18.dp, color = Color.Black.copy(alpha = 0.6f), spread = (-8).dp, offset = androidx.compose.ui.unit.DpOffset(0.dp, 8.dp)))
            .background(if (running) c.fresh else Color.White.copy(alpha = 0.8f), CircleShape).padding(3.dp),
    ) { Avatar(name, hue, photo, size) }
}

// ----- Words -----

private fun placeLabel(place: String): String = when (place) {
    "" -> t("thread.preview.location")
    t("thread.location.current") -> t("thread.location.current")
    t("thread.preview.live") -> t("thread.preview.live")
    else -> place
}

private fun locale(): java.util.Locale = java.util.Locale.forLanguageTag(Words.language)

/** lib/i18n/format.ts distance: "40 m", "350 m", "1.2 km", "18 km". */
internal fun distance(meters: Double): String {
    val m = max(0.0, meters)
    val step = if (m < 200) 10 else 50
    val near = max(step.toDouble(), Math.round(m / step) * step.toDouble())
    val loc = locale()
    fun unit(n: Number, u: android.icu.util.MeasureUnit, digits: Int): String {
        val nf = android.icu.text.NumberFormat.getInstance(loc).apply { maximumFractionDigits = digits }
        return android.icu.text.MeasureFormat.getInstance(android.icu.util.ULocale.forLocale(loc), android.icu.text.MeasureFormat.FormatWidth.SHORT, nf).format(android.icu.util.Measure(n, u))
    }
    if (near < 1000) return unit(near.toInt(), android.icu.util.MeasureUnit.METER, 0)
    return unit(m / 1000, android.icu.util.MeasureUnit.KILOMETER, if (m >= 9_950) 0 else 1)
}

/** messages.tsx tookFor: "25 min", "1.5 hr". */
private fun tookFor(ms: Long): String {
    val minutes = max(1L, Math.round(ms / 60_000.0))
    val loc = locale()
    val nf = android.icu.text.NumberFormat.getInstance(loc).apply { maximumFractionDigits = 1 }
    val f = android.icu.text.MeasureFormat.getInstance(android.icu.util.ULocale.forLocale(loc), android.icu.text.MeasureFormat.FormatWidth.SHORT, nf)
    return if (minutes < 60) f.format(android.icu.util.Measure(minutes, android.icu.util.MeasureUnit.MINUTE)) else f.format(android.icu.util.Measure(minutes / 60.0, android.icu.util.MeasureUnit.HOUR))
}

internal fun metersBetween(aLat: Double, aLng: Double, bLat: Double, bLng: Double): Double {
    val rad = Math.PI / 180
    val dLat = (bLat - aLat) * rad
    val dLng = (bLng - aLng) * rad
    val h = sin(dLat / 2).let { it * it } + cos(aLat * rad) * cos(bLat * rad) * sin(dLng / 2).let { it * it }
    return 2 * 6_371_008.8 * asin(min(1.0, sqrt(h)))
}

/** Open in Maps: straight into Google Maps at the spot (no app to pick), the phone's own maps app without it, and Google Maps
 * on the web when there is neither. */
private fun openMaps(context: android.content.Context, lat: Double, lng: Double, label: String?) {
    val name = android.net.Uri.encode(label ?: "")
    val geo = android.net.Uri.parse("geo:$lat,$lng?q=$lat,$lng" + if (name.isNotEmpty()) "($name)" else "")
    fun view(uri: android.net.Uri, pkg: String? = null) = android.content.Intent(android.content.Intent.ACTION_VIEW, uri).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK).apply { if (pkg != null) setPackage(pkg) }
    for (intent in listOf(view(geo, "com.google.android.apps.maps"), view(geo), view(android.net.Uri.parse("https://www.google.com/maps/search/?api=1&query=$lat,$lng")))) {
        try { context.startActivity(intent); return } catch (e: Exception) {}
    }
}

@Composable
private fun OpenInMaps(fg: Color, onClick: () -> Unit) {
    Row(Modifier.padding(top = 2.dp).alpha(0.75f).press(scaleTo = 0.97f, onClick = onClick), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        Txt(t("thread.location.openMaps"), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp, fontWeight = FontWeight.Normal), color = fg)
        Icon(Lucide.externalLink, fg, size = 11.dp, stroke = 2f)
    }
}

// ----- The bubble -----

@Composable
internal fun LocationCard(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val info = remember(m.metaJson) { runCatching { JSONObject(m.metaJson) }.getOrDefault(JSONObject()) }
    val lat = info.optDouble("lat", Double.NaN)
    val lng = info.optDouble("lng", Double.NaN)
    val point = !lat.isNaN() && !lng.isNaN()
    val place = info.optString("place")
    // The pin carries the sender's photo.
    val sender = if (m.mine) repo.me.value else repo.person(m.senderId)
    val who = Triple(sender?.name ?: m.senderName, sender?.hue ?: m.senderHue, sender?.photo ?: "")
    val label = place.ifBlank { null } ?: sender?.name
    val open = { if (point) openMaps(context, lat, lng, label) }
    val small = P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp, fontWeight = FontWeight.Normal)
    val title = P.type.callout.copy(fontSize = 14.5.sp, lineHeight = 19.sp)

    val arrived = info.optJSONObject("arrived")
    if (arrived != null) {
        // The note a share leaves when its sharer arrives ("Until I arrive"): where, when, and how long it took.
        Column(Modifier.width(240.dp)) {
            Row(Modifier.padding(start = 12.dp, end = 12.dp, top = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.size(40.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.mapPinCheck, c.metalText, size = 18.dp, stroke = 1.9f) }
                Column(Modifier.weight(1f)) {
                    Txt(if (place.isNotBlank()) t("thread.location.arrivedAt", "place" to place) else t("thread.location.arrived"), title, color = fg, weight = FontWeight.Medium, maxLines = 1)
                    val at = arrived.optLong("at")
                    Txt(t("thread.location.tookAt", "took" to tookFor(at - arrived.optLong("from")), "time" to Fmt.clock(at)), small, color = fg.copy(alpha = 0.75f), maxLines = 1)
                }
            }
            Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 6.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                if (point) OpenInMaps(fg, open)
                Box(Modifier.weight(1f), contentAlignment = Alignment.CenterEnd) { MetaRow(time, meta, ticks, m.edited) }
            }
        }
        return
    }

    val live = info.optJSONObject("live")
    if (live == null) {
        Column(Modifier.width(240.dp)) {
            CardMap(lat, lng, null, if (point) mapSeed(lat, lng) else m.id, false, Modifier.padding(3.dp).fillMaxWidth().height(132.dp).clip(RoundedCornerShape(19.dp)).press(enabled = point, scaleTo = 0.98f, onClick = open)) {
                PhotoPin(who.first, who.second, who.third, 28.dp)
            }
            Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 6.dp, bottom = 8.dp), verticalAlignment = Alignment.Bottom) {
                Column(Modifier.weight(1f)) {
                    Txt(placeLabel(place), title, color = fg, weight = FontWeight.Medium, maxLines = 1)
                    if (point) OpenInMaps(fg, open)
                }
                MetaRow(time, meta, ticks, m.edited)
            }
        }
        return
    }

    // A live share: where it is now, until when, and (for "Until I arrive") how far there is still to go.
    val until = live.optLong("until")
    val ended = live.has("ended") && !live.isNull("ended") && live.opt("ended") != false
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(until, ended) {
        while (!ended && now < until) { kotlinx.coroutines.delay(min(30_000L, max(1_000L, until - now))); now = System.currentTimeMillis() }
    }
    val running = !ended && now < until
    val dest = info.optJSONObject("dest")
    val left = if (dest != null && point) metersBetween(lat, lng, dest.optDouble("lat"), dest.optDouble("lng")) else null
    val destName = dest?.optString("name").orEmpty()
    val updated = live.optLong("at", m.createdAt)
    remember(updated, left) { if (running && left != null) OnTheWay.note(m.id, lat, lng, left, updated); updated }
    val headline = when {
        !running -> t("thread.preview.liveEnded")
        dest == null -> t("thread.location.liveUntil", "time" to Fmt.clock(until))
        left != null && destName.isNotEmpty() -> t("thread.location.toGoPlace", "distance" to distance(left), "place" to destName)
        left != null -> t("thread.location.toGo", "distance" to distance(left))
        destName.isNotEmpty() -> t("thread.location.heading", "place" to destName)
        else -> t("thread.location.headingPin")
    }
    val subline = if (running) t("thread.location.updated", "time" to Fmt.clock(updated)) else t("thread.location.lastUpdated", "time" to Fmt.clock(updated))
    Column(Modifier.width(240.dp)) {
        Box { CardMap(lat, lng, dest?.let { it.optDouble("lat") to it.optDouble("lng") }?.takeIf { running }, m.id, !running, Modifier.padding(3.dp).fillMaxWidth().height(132.dp).clip(RoundedCornerShape(19.dp)).press(enabled = point, scaleTo = 0.98f, onClick = open)) {
            AvatarPin(who.first, who.second, who.third, running, 30.dp)
        }
        if (running) EtaChip(m.id, updated, Modifier.align(Alignment.TopStart).padding(3.dp)) }
        // Two lines and no more: where it stands (live until, or how far to go) with its live dot, then when it last moved beside
        // the time; the map itself opens Maps. The sharer's own has a small Stop pill.
        Column(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 7.dp, bottom = 8.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                if (running) Box(Modifier.size(12.dp).background(Color(0xFF30C35A).copy(alpha = 0.25f), CircleShape).padding(2.5.dp).background(Color(0xFF30C35A), CircleShape))
                Txt(headline, title, color = fg, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
            }
            Row(Modifier.fillMaxWidth().padding(top = 3.dp), verticalAlignment = Alignment.CenterVertically) {
                Txt(if (running && dest != null) t("thread.location.stopsAtOrUntil", "time" to Fmt.clock(until)) else subline, small, color = fg.copy(alpha = 0.65f), maxLines = 2, modifier = Modifier.weight(1f).padding(end = 8.dp))
                MetaRow(time, meta, ticks, m.edited)
            }
            if (m.mine && running) {
                Box(
                    Modifier.padding(top = 8.dp).height(30.dp).clip(CircleShape).background(fg.copy(alpha = 0.1f))
                        .press(scaleTo = 0.96f) { app.parley.android.data.LiveLocationService.stop(context, m.id) }.padding(horizontal = 14.dp),
                    contentAlignment = Alignment.Center,
                ) { Txt(t("thread.location.stop"), P.type.subhead.copy(fontSize = 13.sp), color = if (fg.luminance() > 0.5f) Color(0xFFFF8A75) else c.destructive, weight = FontWeight.SemiBold) }
            }
        }
    }
}
