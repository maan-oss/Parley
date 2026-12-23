package app.parley.android.ui.map

import android.graphics.Path
import app.parley.android.ParleyApp
import app.parley.android.data.Words
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import java.io.File
import kotlin.math.hypot

// The map's tiles: OpenStreetMap's streets, water, parks, buildings and names as shapes (Mapbox vector tiles in the OpenMapTiles
// layout), read here into paths ready to be drawn in Parley's own colours (MapView.kt). They come through Parley's server.

/** What a filled shape is, in the order they are laid down. */
internal enum class Ground { Residential, Special, Sand, Grass, Wood, Water, Runway, Building }

/** What a line is, the smallest first, so a larger road is drawn over the ones it crosses. */
internal enum class Way { Stream, Path, Rail, Service, Minor, Tertiary, Secondary, Primary, Motorway }

internal enum class Named { City, Town, Suburb, Quarter, Water, Park, Poi }

/** A name at a spot, in tile units. `rank`: the smaller, the more it matters. */
internal class Spot(val kind: Named, val x: Float, val y: Float, val words: String, val rank: Int)

/** A road's name along its line. */
internal class RoadName(val way: Way, val points: FloatArray, val length: Float, val words: String)

/** One tile, read. All of it is in tile units, 0 to EXTENT. */
internal class MapTile(val z: Int, val x: Int, val y: Int, val ground: Map<Ground, Path>, val ways: Map<Way, Path>, val spots: List<Spot>, val roads: List<RoadName>) {
    companion object { const val EXTENT = 4096f }
}

/** A reader of protocol buffers, as much of it as a tile needs. */
private class Reader(val buf: ByteArray, var at: Int, val end: Int) {
    fun more() = at < end
    fun varint(): Long {
        var out = 0L; var shift = 0
        while (true) {
            val b = buf[at++].toInt()
            out = out or ((b and 0x7f).toLong() shl shift)
            if (b and 0x80 == 0) return out
            shift += 7
        }
    }
    fun int() = varint().toInt()
    fun part(): Reader { val n = int(); val r = Reader(buf, at, at + n); at += n; return r }
    fun text(): String { val n = int(); val s = String(buf, at, n, Charsets.UTF_8); at += n; return s }
    fun skip(wire: Int) { when (wire) { 0 -> varint(); 1 -> at += 8; 2 -> { val n = int(); at += n }; 5 -> at += 4; else -> error("wire $wire") } }
}

private fun zig(n: Int) = (n ushr 1) xor -(n and 1)

internal object TileReader {
    fun read(raw: ByteArray, z: Int, x: Int, y: Int): MapTile {
        // Some servers hand a tile over still packed.
        val bytes = if (raw.size > 2 && raw[0] == 0x1f.toByte() && raw[1] == 0x8b.toByte()) java.util.zip.GZIPInputStream(raw.inputStream()).readBytes() else raw
        val ground = java.util.EnumMap<Ground, Path>(Ground::class.java)
        val ways = java.util.EnumMap<Way, Path>(Way::class.java)
        val spots = ArrayList<Spot>(); val roads = ArrayList<RoadName>()
        val r = Reader(bytes, 0, bytes.size)
        while (r.more()) { val tag = r.int(); if (tag == 26) layer(r.part(), ground, ways, spots, roads) else r.skip(tag and 7) }
        return MapTile(z, x, y, ground, ways, spots, roads)
    }

    private fun layer(r: Reader, ground: MutableMap<Ground, Path>, ways: MutableMap<Way, Path>, spots: MutableList<Spot>, roads: MutableList<RoadName>) {
        var name = ""; var extent = 4096
        val features = ArrayList<Reader>(); val keys = ArrayList<String>(); val values = ArrayList<Any?>()
        while (r.more()) {
            val tag = r.int()
            when (tag ushr 3) {
                1 -> name = r.text()
                2 -> features += r.part()
                3 -> keys += r.text()
                4 -> values += value(r.part())
                5 -> extent = r.int()
                else -> r.skip(tag and 7)
            }
        }
        if (name !in WANTED) return
        val k = MapTile.EXTENT / extent
        val mine = "name:" + Words.language.substringBefore('-')
        for (f in features) {
            var tags: Reader? = null; var shape: Reader? = null; var type = 0
            while (f.more()) { val tag = f.int(); when (tag ushr 3) { 2 -> tags = f.part(); 3 -> type = f.int(); 4 -> shape = f.part(); else -> f.skip(tag and 7) } }
            val about = HashMap<String, Any?>()
            tags?.let { t -> while (t.more()) { val a = t.int(); val b = t.int(); if (a < keys.size && b < values.size) about[keys[a]] = values[b] } }
            val g = shape ?: continue
            val kind = about["class"] as? String ?: ""
            fun words() = (about[mine] ?: about["name"]) as? String
            fun rank() = (about["rank"] as? Number)?.toInt() ?: 99
            fun spot(named: Named) { val w = words() ?: return; val p = lines(g, k).firstOrNull() ?: return; if (p.size >= 2) spots += Spot(named, p[0], p[1], w, rank()) }
            when (name) {
                "landcover" -> when (kind) { "wood" -> Ground.Wood; "grass", "farmland", "wetland" -> Ground.Grass; "sand" -> Ground.Sand; else -> null }?.let { fill(g, k, ground, it) }
                "landuse" -> when (kind) {
                    "residential", "suburb", "neighbourhood" -> Ground.Residential
                    "school", "university", "college", "kindergarten", "hospital", "library", "commercial", "retail" -> Ground.Special
                    "cemetery", "pitch", "playground", "stadium", "track", "zoo", "theme_park" -> Ground.Grass
                    else -> null
                }?.let { fill(g, k, ground, it) }
                "park" -> if (type == 3) fill(g, k, ground, Ground.Grass) else spot(Named.Park)
                "water" -> if (about["brunnel"] != "tunnel") fill(g, k, ground, Ground.Water)
                "aeroway" -> if (type == 3) fill(g, k, ground, Ground.Runway)
                "building" -> if (about["hide_3d"] != true) fill(g, k, ground, Ground.Building)
                "waterway" -> if (about["brunnel"] != "tunnel") line(g, k, ways, Way.Stream)
                "transportation" -> if (type == 2) wayOf(kind)?.let { line(g, k, ways, it) }
                "transportation_name" -> if (type == 2) {
                    val w = words() ?: (about["ref"] as? String) ?: continue
                    val way = wayOf(kind) ?: continue
                    lines(g, k).maxByOrNull { lengthOf(it) }?.let { roads += RoadName(way, it, lengthOf(it), w) }
                }
                "place" -> when (kind) { "city" -> Named.City; "town", "village" -> Named.Town; "suburb" -> Named.Suburb; "quarter", "neighbourhood", "hamlet" -> Named.Quarter; else -> null }?.let { spot(it) }
                "water_name" -> if (type == 1) spot(Named.Water)
                "poi" -> spot(Named.Poi)
            }
        }
    }

    private val WANTED = setOf("landcover", "landuse", "park", "water", "aeroway", "building", "waterway", "transportation", "transportation_name", "place", "water_name", "poi")

    private fun wayOf(kind: String): Way? = when (kind) {
        "motorway", "trunk" -> Way.Motorway
        "primary" -> Way.Primary
        "secondary" -> Way.Secondary
        "tertiary" -> Way.Tertiary
        "minor" -> Way.Minor
        "service", "track", "raceway", "busway" -> Way.Service
        "path" -> Way.Path
        "rail", "transit" -> Way.Rail
        else -> null
    }

    private fun value(r: Reader): Any? {
        var out: Any? = null
        while (r.more()) {
            val tag = r.int()
            when (tag ushr 3) {
                1 -> out = r.text()
                4, 5 -> out = r.varint()
                6 -> out = r.varint().let { (it ushr 1) xor -(it and 1) }
                7 -> out = r.varint() != 0L
                else -> r.skip(tag and 7)
            }
        }
        return out
    }

    /** Walks a shape's moves, lines and closings. */
    private inline fun walk(g: Reader, k: Float, move: (Float, Float) -> Unit, to: (Float, Float) -> Unit, close: () -> Unit) {
        var x = 0; var y = 0
        while (g.more()) {
            val c = g.int(); val n = c ushr 3
            when (c and 7) {
                1 -> repeat(n) { x += zig(g.int()); y += zig(g.int()); move(x * k, y * k) }
                2 -> repeat(n) { x += zig(g.int()); y += zig(g.int()); to(x * k, y * k) }
                7 -> close()
            }
        }
    }
    private fun fill(g: Reader, k: Float, into: MutableMap<Ground, Path>, what: Ground) { val p = into.getOrPut(what) { Path() }; walk(g, k, { x, y -> p.moveTo(x, y) }, { x, y -> p.lineTo(x, y) }) { p.close() } }
    private fun line(g: Reader, k: Float, into: MutableMap<Way, Path>, what: Way) { val p = into.getOrPut(what) { Path() }; walk(g, k, { x, y -> p.moveTo(x, y) }, { x, y -> p.lineTo(x, y) }) { } }
    private fun lines(g: Reader, k: Float): List<FloatArray> {
        val out = ArrayList<FloatArray>(); val now = ArrayList<Float>()
        walk(g, k, { x, y -> if (now.isNotEmpty()) out += now.toFloatArray(); now.clear(); now += x; now += y }, { x, y -> now += x; now += y }) { }
        if (now.isNotEmpty()) out += now.toFloatArray()
        return out
    }
    private fun lengthOf(p: FloatArray): Float { var n = 0f; for (i in 2 until p.size step 2) n += hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return n }
}

/** The tiles in memory, on the phone for a while after, and otherwise asked for: each once, however many maps want it. */
internal object MapTiles {
    private val kept = object : LinkedHashMap<String, MapTile>(32, 0.75f, true) { override fun removeEldestEntry(e: Map.Entry<String, MapTile>) = size > 36 }
    private val going = HashMap<String, Deferred<MapTile?>>()
    private val few = Semaphore(4)
    private const val FRESH = 14 * 86_400_000L

    fun has(z: Int, x: Int, y: Int): MapTile? = synchronized(kept) { kept["$z-$x-$y"] }

    suspend fun get(z: Int, x: Int, y: Int): MapTile? {
        val n = 1 shl z
        if (y !in 0 until n) return null
        val col = Math.floorMod(x, n); val name = "$z-$col-$y"
        has(z, col, y)?.let { return it }
        val work = synchronized(going) {
            going.getOrPut(name) {
                ParleyApp.instance.repo.scope.async(Dispatchers.IO) {
                    try {
                        val file = File(File(ParleyApp.instance.cacheDir, "map").also { it.mkdirs() }, name)
                        val old = file.takeIf { it.exists() }
                        val bytes = old?.takeIf { System.currentTimeMillis() - it.lastModified() < FRESH }?.readBytes()
                            ?: few.withPermit { ParleyApp.instance.repo.engine.mapTile(z.toUInt(), col.toUInt(), y.toUInt()) }.takeIf { it.isNotEmpty() }?.also { b -> file.writeBytes(b); trim(file.parentFile!!) }
                            ?: old?.readBytes() ?: return@async null
                        TileReader.read(bytes, z, col, y).also { synchronized(kept) { kept[name] = it } }
                    } catch (e: Exception) { null } finally { synchronized(going) { going.remove(name) } }
                }
            }
        }
        return work.await()
    }

    private fun trim(dir: File) { val all = dir.listFiles() ?: return; if (all.size > 400) all.sortedBy { it.lastModified() }.take(120).forEach { it.delete() } }
}
