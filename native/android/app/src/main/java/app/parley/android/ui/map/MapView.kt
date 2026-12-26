package app.parley.android.ui.map

import android.graphics.Canvas
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Typeface
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.calculateCentroid
import androidx.compose.foundation.gestures.calculatePan
import androidx.compose.foundation.gestures.calculateZoom
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableDoubleStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.positionChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.IntOffset
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.ln
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sinh
import kotlin.math.tan

// Parley's map, drawn by the app: warm paper by day, slate by night, the same colours the website's has (lib/server/map-style.ts).
// It pans and pinches; a small one in a chat keeps still.

/** The colours, day and night. */
internal class MapInk(
    val land: Int, val residential: Int, val special: Int, val sand: Int, val grass: Int, val wood: Int, val water: Int, val runway: Int, val building: Int, val buildingEdge: Int,
    val road: Int, val roadEdge: Int, val second: Int, val secondEdge: Int, val major: Int, val majorEdge: Int, val path: Int, val rail: Int,
    val place: Int, val name: Int, val waterName: Int, val parkName: Int, val poi: Int, val halo: Int,
) {
    companion object {
        private fun c(hex: Long) = hex.toInt()
        val DAY = MapInk(
            land = c(0xFFF1ECE1), residential = c(0xFFEDE7DA), special = c(0xFFF0E5D6), sand = c(0xFFF4E8C8), grass = c(0xFFD5EBC3), wood = c(0xFFC4E1B2), water = c(0xFFA5D5F0), runway = c(0xFFE6E2DA), building = c(0xFFE4DCCB), buildingEdge = c(0xFFD6CCB7),
            road = c(0xFFFFFFFF), roadEdge = c(0xFFE0D8C7), second = c(0xFFFFEFBF), secondEdge = c(0xFFE3CD91), major = c(0xFFFFDC8A), majorEdge = c(0xFFE6BA5C), path = c(0xFFCDBFA4), rail = c(0xFFC4BCAE),
            place = c(0xFF2A2723), name = c(0xFF6A6254), waterName = c(0xFF3F83AC), parkName = c(0xFF4F8740), poi = c(0xFF7B6F5D), halo = c(0xF2FBF8F1),
        )
        val NIGHT = MapInk(
            land = c(0xFF1C1E22), residential = c(0xFF1F2125), special = c(0xFF25262B), sand = c(0xFF2C2A24), grass = c(0xFF1F3227), wood = c(0xFF1B2D23), water = c(0xFF14324A), runway = c(0xFF2A2C31), building = c(0xFF282A30), buildingEdge = c(0xFF33363D),
            road = c(0xFF3B3E46), roadEdge = c(0xFF17191C), second = c(0xFF474A52), secondEdge = c(0xFF17191C), major = c(0xFF6B5A36), majorEdge = c(0xFF1A1812), path = c(0xFF4A4C52), rail = c(0xFF44474E),
            place = c(0xFFF2EEE5), name = c(0xFFB5B0A5), waterName = c(0xFF6FAFD6), parkName = c(0xFF7FB287), poi = c(0xFFA39D92), halo = c(0xE61C1E22),
        )
    }
}

/** Where on the world a map looks: its middle, 0 to 1 each way, and how close (a tile is 512 dp across at its own zoom). */
class MapCamera(lat: Double, lng: Double, zoom: Double) {
    internal var x by mutableDoubleStateOf(xOf(lng)); internal var y by mutableDoubleStateOf(yOf(lat)); internal var zoom by mutableDoubleStateOf(zoom)
    /** Someone has moved it by hand, so it no longer follows. */
    internal var moved by mutableStateOf(false)

    internal suspend fun glide(toX: Double, toY: Double, toZoom: Double) {
        val fromX = x; val fromY = y; val fromZoom = zoom
        Animatable(0f).animateTo(1f, tween(520, easing = FastOutSlowInEasing)) { val k = value.toDouble(); x = fromX + (toX - fromX) * k; y = fromY + (toY - fromY) * k; zoom = fromZoom + (toZoom - fromZoom) * k }
    }

    companion object {
        fun xOf(lng: Double) = (lng + 180) / 360
        fun yOf(lat: Double): Double { val r = Math.toRadians(lat.coerceIn(-85.0, 85.0)); return (1 - ln(tan(r) + 1 / cos(r)) / PI) / 2 }
        fun latOf(y: Double) = Math.toDegrees(atan(sinh(PI * (1 - 2 * y))))

        /** The closest look, no closer than `most`, with every point inside `w` by `h` dp. */
        internal fun around(points: List<Pair<Double, Double>>, w: Double, h: Double, most: Double): Triple<Double, Double, Double> {
            val xs = points.map { xOf(it.second) }; val ys = points.map { yOf(it.first) }
            val dx = max(1e-9, xs.max() - xs.min()); val dy = max(1e-9, ys.max() - ys.min())
            return Triple((xs.max() + xs.min()) / 2, (ys.max() + ys.min()) / 2, min(most, min(ln(w / dx / 512) / ln(2.0), ln(h / dy / 512) / ln(2.0))).coerceAtLeast(1.0))
        }
    }
}

/** The map's pen: everything it draws with, kept between frames. */
/** `named`: with the names of places and roads on it. */
internal class MapPen(private val ink: MapInk, private val density: Float, private val named: Boolean = true) {
    private val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private val line = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeCap = Paint.Cap.ROUND; strokeJoin = Paint.Join.ROUND }
    private val words = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply { strokeJoin = Paint.Join.ROUND }
    private val medium = face(500); private val bold = face(650)

    /** The app's own letters; other scripts fall to the phone's. */
    private fun face(weight: Int): Typeface = (if (android.os.Build.VERSION.SDK_INT < 29) null else runCatching {
        val font = android.graphics.fonts.Font.Builder(app.parley.android.ParleyApp.instance.resources, app.parley.android.R.font.inter).setFontVariationSettings("'wght' $weight").build()
        Typeface.CustomFallbackBuilder(android.graphics.fonts.FontFamily.Builder(font).build()).setSystemFallback("sans-serif").build()
    }.getOrNull()) ?: if (weight > 550) Typeface.DEFAULT_BOLD else Typeface.DEFAULT

    /** A line's width in dp by how close the map is, along the website's own curves. */
    private fun width(way: Way, zoom: Double): Float {
        val at = when (way) {
            Way.Motorway -> floatArrayOf(1.2f, 2.8f, 5.6f, 12f, 24f); Way.Primary -> floatArrayOf(0.7f, 2f, 4.4f, 10f, 20f); Way.Secondary -> floatArrayOf(0.3f, 1.5f, 3.6f, 8.4f, 18f)
            Way.Tertiary -> floatArrayOf(0f, 1f, 2.8f, 7.2f, 16f); Way.Minor -> floatArrayOf(0f, 0.4f, 1.8f, 5.6f, 14f); Way.Service -> floatArrayOf(0f, 0f, 0.6f, 2.8f, 7f)
            Way.Path -> floatArrayOf(0f, 0f, 0.5f, 1.1f, 2f); Way.Rail -> floatArrayOf(0.2f, 0.6f, 0.9f, 1.4f, 2f); Way.Stream -> floatArrayOf(0.3f, 0.7f, 1.2f, 2.4f, 5f)
        }
        val k = ((zoom - 9) / 2.25).coerceIn(0.0, 4.0); val i = min(3, k.toInt())
        return at[i] + (at[i + 1] - at[i]) * (k - i).toFloat()
    }

    /** `tiles`: each with where its corner goes, in px, and how many px a tile unit is. */
    fun draw(canvas: Canvas, w: Float, h: Float, zoom: Double, tiles: List<Placed>, clear: List<RectF> = emptyList()) {
        canvas.drawColor(ink.land)
        fun each(run: (MapTile, Float) -> Unit) {
            for (p in tiles) {
                canvas.save()
                canvas.clipRect(p.left, p.top, p.left + MapTile.EXTENT * p.scale, p.top + MapTile.EXTENT * p.scale)
                canvas.translate(p.left, p.top); canvas.scale(p.scale, p.scale)
                run(p.tile, p.scale)
                canvas.restore()
            }
        }
        each { t, s ->
            for ((what, path) in t.ground) {
                if (what == Ground.Building && zoom < 14.4) continue
                fill.color = when (what) { Ground.Residential -> ink.residential; Ground.Special -> ink.special; Ground.Sand -> ink.sand; Ground.Grass -> ink.grass; Ground.Wood -> ink.wood; Ground.Water -> ink.water; Ground.Runway -> ink.runway; Ground.Building -> ink.building }
                if (what == Ground.Building) fill.alpha = ((zoom - 14.4) * 255).toInt().coerceIn(0, 255)
                canvas.drawPath(path, fill)
                if (what == Ground.Building && zoom > 15.4) { line.pathEffect = null; line.color = ink.buildingEdge; line.strokeWidth = 0.7f * density / s; canvas.drawPath(path, line) }
            }
        }
        // Edges first and then the roads over them, so roads that meet run into each other.
        for (edges in listOf(true, false)) for (way in Way.entries) {
            val wide = width(way, zoom) * density
            if (wide < 0.35f) continue
            val cased = way >= Way.Service
            if (edges && (!cased || zoom < 12.5)) continue
            line.color = when (way) {
                Way.Stream -> ink.water; Way.Path -> ink.path; Way.Rail -> ink.rail
                Way.Motorway -> if (edges) ink.majorEdge else ink.major
                Way.Primary, Way.Secondary -> if (edges) ink.secondEdge else ink.second
                else -> if (edges) ink.roadEdge else ink.road
            }
            each { t, s ->
                val path = t.ways[way] ?: return@each
                line.strokeWidth = (if (edges) wide + 1.6f * density else wide) / s
                line.pathEffect = if (way == Way.Path) DashPathEffect(floatArrayOf(3.2f * density / s, 3.4f * density / s), 0f) else null
                canvas.drawPath(path, line)
            }
        }
        line.pathEffect = null
        if (named) names(canvas, w, h, zoom, tiles, clear)
    }

    private fun names(canvas: Canvas, w: Float, h: Float, zoom: Double, tiles: List<Placed>, clear: List<RectF>) {
        val taken = ArrayList(clear)
        fun free(r: RectF): Boolean = r.left > 4 * density && r.top > 4 * density && r.right < w - 4 * density && r.bottom < h - 4 * density && taken.none { RectF.intersects(it, r) }
        fun pen(size: Float, color: Int, face: Typeface) { words.textSize = size * density; words.typeface = face; words.color = color }
        fun ink2(draw: () -> Unit) { val c = words.color; words.style = Paint.Style.STROKE; words.strokeWidth = 3f * density; words.color = ink.halo; draw(); words.style = Paint.Style.FILL; words.color = c; draw() }

        // Places, the biggest first, then parks and water.
        class At(val s: Spot, val x: Float, val y: Float)
        val spots = tiles.flatMap { p -> p.tile.spots.map { At(it, p.left + it.x * p.scale, p.top + it.y * p.scale) } }.filter { it.x in 0f..w && it.y in 0f..h }
            .sortedWith(compareBy({ it.s.kind.ordinal }, { it.s.rank }))
        val said = HashSet<String>()
        for (a in spots) {
            val s = a.s
            val shown = when (s.kind) {
                Named.City -> zoom < 13.5; Named.Town -> zoom in 8.5..15.0; Named.Suburb -> zoom in 10.5..15.6; Named.Quarter -> zoom in 13.0..16.4
                Named.Water -> true; Named.Park -> zoom > 13; Named.Poi -> false
            }
            if (!shown || !said.add(s.words)) continue
            when (s.kind) {
                Named.City -> pen(16f, ink.place, bold); Named.Town -> pen(13.5f, ink.place, bold); Named.Suburb -> pen(12.5f, ink.place, bold); Named.Quarter -> pen(11.5f, ink.name, bold)
                Named.Water -> pen(11.5f, ink.waterName, medium); else -> pen(11f, ink.parkName, medium)
            }
            val lines = wrap(s.words, 110 * density)
            val tall = words.textSize * 1.16f; val wide = lines.maxOf { words.measureText(it) }
            val r = RectF(a.x - wide / 2 - 6 * density, a.y - tall * lines.size / 2 - 3 * density, a.x + wide / 2 + 6 * density, a.y + tall * lines.size / 2 + 3 * density)
            if (!free(r)) continue
            taken += r
            words.textAlign = Paint.Align.CENTER
            lines.forEachIndexed { i, l -> val by = r.top + 3 * density + tall * (i + 0.8f); ink2 { canvas.drawText(l, a.x, by, words) } }
        }
        // Roads' names, along them.
        if (zoom > 12.8) {
            val roads = tiles.flatMap { p -> p.tile.roads.map { it to p } }.sortedWith(compareByDescending<Pair<RoadName, Placed>> { it.first.way.ordinal }.thenByDescending { it.first.length })
            val path = Path(); val measure = android.graphics.PathMeasure(); val spot = FloatArray(2)
            var shown = 0
            for ((road, p) in roads) {
                if (shown > 26) break
                if (road.way <= Way.Service && zoom < 16.6 || road.way == Way.Minor && zoom < 15.2 || road.way == Way.Tertiary && zoom < 14.2 || road.words in said) continue
                pen(if (road.way >= Way.Secondary) 11.5f else 10.5f, ink.name, medium)
                val long = words.measureText(road.words)
                if (road.length * p.scale < long * 1.15f) continue
                // Read left to right, whichever way the road was drawn.
                val pts = road.points; val n = pts.size / 2; val back = pts[0] > pts[pts.size - 2]
                path.rewind()
                for (i in 0 until n) { val j = if (back) n - 1 - i else i; val x = p.left + pts[j * 2] * p.scale; val y = p.top + pts[j * 2 + 1] * p.scale; if (i == 0) path.moveTo(x, y) else path.lineTo(x, y) }
                measure.setPath(path, false)
                var done = false; var from = max(0f, (measure.length - long) / 2); val tries = listOf(from, from * 0.4f, from * 1.6f)
                for (t in tries) {
                    from = t
                    if (from + long > measure.length) continue
                    val box = RectF(); var first = true; var bend = 0f; var last = Float.NaN; val tan = FloatArray(2)
                    for (i in 0..8) {
                        measure.getPosTan(from + long * i / 8, spot, tan)
                        if (first) { box.set(spot[0], spot[1], spot[0], spot[1]); first = false } else box.union(spot[0], spot[1])
                        val turn = Math.toDegrees(kotlin.math.atan2(tan[1].toDouble(), tan[0].toDouble())).toFloat()
                        if (!last.isNaN()) bend = max(bend, abs(((turn - last + 540) % 360) - 180))
                        last = turn
                    }
                    box.inset(-7 * density, -7 * density)
                    if (bend > 24 || !free(box)) continue
                    taken += box; done = true
                    break
                }
                if (!done) continue
                said += road.words; shown++
                words.textAlign = Paint.Align.LEFT
                ink2 { canvas.drawTextOnPath(road.words, path, from, words.textSize * 0.35f, words) }
            }
        }
        // What's there: a dot and its name, the ones that matter most, once the map is close.
        if (zoom > 15.4) {
            pen(10.5f, ink.poi, medium); words.textAlign = Paint.Align.CENTER
            var shown = 0
            for (a in spots) {
                if (a.s.kind != Named.Poi || shown > 16 || a.s.rank > (if (zoom > 16.6) 60 else 20) || a.s.words in said) continue
                val lines = wrap(a.s.words, 88 * density)
                val tall = words.textSize * 1.16f; val wide = lines.maxOf { words.measureText(it) }
                val r = RectF(a.x - wide / 2 - 5 * density, a.y - 6 * density, a.x + wide / 2 + 5 * density, a.y + 8 * density + tall * lines.size)
                if (!free(r)) continue
                taken += r; said += a.s.words; shown++
                fill.color = ink.halo; canvas.drawCircle(a.x, a.y, 4.2f * density, fill); fill.color = ink.poi; canvas.drawCircle(a.x, a.y, 2.8f * density, fill)
                lines.forEachIndexed { i, l -> val by = a.y + 6 * density + tall * (i + 0.8f); ink2 { canvas.drawText(l, a.x, by, words) } }
            }
        }
    }

    /** At most two lines, broken at a space near the middle. */
    private fun wrap(s: String, most: Float): List<String> {
        if (words.measureText(s) <= most || ' ' !in s) return listOf(s)
        val at = s.indices.filter { s[it] == ' ' }.minBy { abs(it - s.length / 2) }
        return listOf(s.substring(0, at), s.substring(at + 1))
    }
}

/** A tile where it is drawn. */
internal class Placed(val tile: MapTile, val left: Float, val top: Float, val scale: Float)

/** Which tiles a look needs: their zoom, and columns and rows. */
private fun needed(cam: MapCamera, w: Float, h: Float, density: Float): Triple<Int, IntRange, IntRange> {
    val z = floor(cam.zoom).toInt().coerceIn(0, 14); val n = 1 shl z
    val side = 512.0 * 2.0.pow(cam.zoom - z) * density
    return Triple(z, floor(cam.x * n - w / 2 / side).toInt()..floor(cam.x * n + w / 2 / side).toInt(), max(0, floor(cam.y * n - h / 2 / side).toInt())..min(n - 1, floor(cam.y * n + h / 2 / side).toInt()))
}

/** What there is to draw for a look now: each tile, or a wider one in its place until it comes. */
private fun placed(cam: MapCamera, w: Float, h: Float, density: Float): List<Placed> {
    val (z, cols, rows) = needed(cam, w, h, density)
    val out = LinkedHashMap<String, Placed>()
    fun put(t: MapTile, x: Int) {
        val n = 1 shl t.z; val side = 512.0 * 2.0.pow(cam.zoom - t.z) * density
        out.getOrPut("${t.z}-$x-${t.y}") { Placed(t, ((x - cam.x * n) * side + w / 2).toFloat(), ((t.y - cam.y * n) * side + h / 2).toFloat(), (side / MapTile.EXTENT).toFloat()) }
    }
    val exact = ArrayList<Pair<MapTile, Int>>()
    for (x in cols) for (y in rows) {
        val t = MapTiles.has(z, Math.floorMod(x, 1 shl z), y)
        if (t != null) exact += t to x
        else for (up in 1..6) { if (z - up < 0) break; val a = MapTiles.has(z - up, Math.floorMod(x, 1 shl z) shr up, y shr up); if (a != null) { put(a, x shr up); break } }
    }
    exact.forEach { (t, x) -> put(t, x) }
    return out.values.toList()
}

/** Where a point is on a map `w` by `h` px. */
internal fun MapCamera.at(lat: Double, lng: Double, w: Float, h: Float, density: Float): Pair<Float, Float> {
    val side = 512.0 * 2.0.pow(zoom) * density
    return ((MapCamera.xOf(lng) - x) * side + w / 2).toFloat() to ((MapCamera.yOf(lat) - y) * side + h / 2).toFloat()
}

/**
 * The map. `still`: a small one in a chat, which a finger scrolls past. `pins` stand on it by their place, a name's room kept clear
 * round each; `night`: dark whatever the app is, and with no names, for a card whose own words stand over it; `under` is drawn on the map beneath them (a line on the way somewhere).
 */
@Composable
fun MapView(
    camera: MapCamera, modifier: Modifier = Modifier, still: Boolean = false, pins: List<MapPin> = emptyList(),
    under: (Canvas.(at: (Double, Double) -> Pair<Float, Float>) -> Unit)? = null, night: Boolean = false, onReady: () -> Unit = {},
) {
    val dark = night || P.colors.dark
    val density = LocalDensity.current.density
    val pen = remember(dark, density) { MapPen(if (dark) MapInk.NIGHT else MapInk.DAY, density, named = !night) }
    BoxWithConstraints(modifier.clipToBounds().semantics { contentDescription = "© OpenStreetMap" }) {
        val w = constraints.maxWidth.toFloat(); val h = constraints.maxHeight.toFloat()
        var came by remember { mutableIntStateOf(0) }
        val need = needed(camera, w, h, density)
        LaunchedEffect(need) {
            val (z, cols, rows) = need
            // The middle first.
            val all = cols.flatMap { x -> rows.map { y -> x to y } }.sortedBy { (x, y) -> abs(x + 0.5 - camera.x * (1 shl z)) + abs(y + 0.5 - camera.y * (1 shl z)) }
            fun had(x: Int, y: Int) = MapTiles.has(z, Math.floorMod(x, 1 shl z), y) != null
            // On a slow connection one wide tile comes first and stands in for them all, then the sharp ones over it.
            if (all.size > 1 && all.none { (x, y) -> had(x, y) } && z >= 3) {
                val (x, y) = all.first()
                launch { if (MapTiles.get(z - 2, Math.floorMod(x, 1 shl z) shr 2, y shr 2) != null) { came++; onReady() } }
            }
            // What didn't come is asked for again, less and less often, for as long as the map is looked at.
            var wait = 2_000L
            while (true) {
                kotlinx.coroutines.coroutineScope { all.filterNot { (x, y) -> had(x, y) }.map { (x, y) -> launch { if (MapTiles.get(z, x, y) != null) { came++; onReady() } } } }
                if (all.any { (x, y) -> had(x, y) }) onReady()
                if (all.all { (x, y) -> y !in 0 until (1 shl z) || had(x, y) }) break
                kotlinx.coroutines.delay(wait); wait = (wait * 2).coerceAtMost(30_000)
            }
        }
        Box(
            Modifier.fillMaxSize()
                .then(if (still) Modifier else Modifier.pointerInput(camera) {
                    awaitEachGesture {
                        awaitFirstDown().consume()
                        do {
                            val ev = awaitPointerEvent()
                            val zoomBy = ev.calculateZoom(); val pan = ev.calculatePan(); val mid = ev.calculateCentroid(useCurrent = false)
                            if (zoomBy != 1f || pan.x != 0f || pan.y != 0f) {
                                camera.moved = true
                                val before = 512.0 * 2.0.pow(camera.zoom) * density
                                val next = (camera.zoom + ln(zoomBy.toDouble()) / ln(2.0)).coerceIn(2.0, 18.5)
                                val after = 512.0 * 2.0.pow(next) * density
                                // What is under the fingers stays under them.
                                val fx = if (mid.x.isFinite()) mid.x - w / 2 else 0f; val fy = if (mid.y.isFinite()) mid.y - h / 2 else 0f
                                camera.x += fx / before - (fx + pan.x) / after; camera.y = (camera.y + fy / before - (fy + pan.y) / after).coerceIn(0.0, 1.0); camera.zoom = next
                            }
                            ev.changes.forEach { if (it.positionChanged()) it.consume() }
                        } while (ev.changes.any { it.pressed })
                    }
                })
                .drawBehind {
                    came
                    drawIntoCanvas { c ->
                        val canvas = c.nativeCanvas
                        val clear = pins.map { p -> val (x, y) = camera.at(p.lat, p.lng, w, h, density); val r = p.room * density; RectF(x - r, y - r, x + r, y + r) }
                        pen.draw(canvas, w, h, camera.zoom, placed(camera, w, h, density), clear)
                        under?.invoke(canvas) { lat, lng -> camera.at(lat, lng, w, h, density) }
                    }
                },
        )
        for (p in pins) Box(
            Modifier.align(Alignment.Center).offset { val (x, y) = camera.at(p.lat, p.lng, w, h, density); IntOffset((x - w / 2).roundToInt(), (y - h / 2).roundToInt()) },
            contentAlignment = Alignment.Center,
        ) { p.content(this) }
    }
}

/** Something standing on the map at a place; `room` is the dp round it kept clear of names. */
class MapPin(val lat: Double, val lng: Double, val room: Float = 24f, val content: @Composable BoxScope.() -> Unit)

/** A picture of the map round a place, for one that is kept as a picture (a plan's). Null when its streets couldn't be had. */
suspend fun mapPicture(lat: Double, lng: Double, zoom: Double, w: Int, h: Int, density: Float, dark: Boolean): android.graphics.Bitmap? {
    val cam = MapCamera(lat, lng, zoom)
    val (z, cols, rows) = needed(cam, w.toFloat(), h.toFloat(), density)
    var got = 0
    for (x in cols) for (y in rows) if (MapTiles.get(z, x, y) != null) got++
    if (got == 0) return null
    return kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) {
        android.graphics.Bitmap.createBitmap(w, h, android.graphics.Bitmap.Config.ARGB_8888).also { b ->
            MapPen(if (dark) MapInk.NIGHT else MapInk.DAY, density).draw(Canvas(b), w.toFloat(), h.toFloat(), zoom, placed(cam, w.toFloat(), h.toFloat(), density), listOf(RectF(w / 2f - 30 * density, h / 2f - 50 * density, w / 2f + 30 * density, h / 2f + 10 * density)))
        }
    }
}
