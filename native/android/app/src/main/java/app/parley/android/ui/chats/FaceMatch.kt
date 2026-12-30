package app.parley.android.ui.chats

import android.content.Context
import android.graphics.Bitmap
import app.parley.android.ParleyApp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.FaceIn
import uniffi.parley_core.FoundFace
import java.io.File
import java.util.concurrent.atomic.AtomicInteger

/**
 * "Photos of me" in a plan's album (lib/face/match.ts): one selfie, and the photos of it one is in. The engine (native/face) reads
 * faces on this phone; its networks come from the website the first time (some 8 MB). What is found is kept in this app only, out of
 * its backups, and only ever one's own face, never anyone else's.
 */
internal object FaceMatch {
    private const val FACES = "/face/match-1/faces.bin"
    /** What the file has to be, so nothing else is ever opened as it. */
    private const val SUM = "e434f083bec51ca0bc47b709afe442b307826a7880552aa44f39adde649c983a"
    /** As sure as this at first sight, for what is shown while the rest is still being looked through. */
    private const val LIKE = 0.45f

    class Asked(val id: String, val x: Float, val y: Float, val w: Float, val h: Float)
    class Mine(val mine: List<String>, val maybe: List<Asked>, val own: Map<String, FloatArray?>, val no: List<String>, val seen: Set<String>) {
        fun with(mine: List<String> = this.mine, maybe: List<Asked> = this.maybe, own: Map<String, FloatArray?> = this.own, no: List<String> = this.no) = Mine(mine, maybe, own, no, seen)
    }

    private val opening = Mutex()
    private var opened = false

    /** The engine ready: true, or false when its networks can't be had now. */
    suspend fun open(context: Context): Boolean = withContext(Dispatchers.IO) {
        opening.withLock {
            if (opened) return@withLock true
            val file = File(context.noBackupFilesDir, "faces-1.bin")
            fun good(b: ByteArray) = java.security.MessageDigest.getInstance("SHA-256").digest(b).joinToString("") { "%02x".format(it) } == SUM
            var bytes = runCatching { file.takeIf { it.exists() }?.readBytes() }.getOrNull()?.takeIf(::good)
            if (bytes == null) {
                bytes = runCatching { ParleyApp.instance.repo.engine.siteFile(FACES) }.getOrNull()?.takeIf(::good) ?: return@withLock false
                runCatching { File(file.path + ".new").let { it.writeBytes(bytes); it.renameTo(file) } }
            }
            opened = uniffi.parley_core.faceOpen(bytes)
            opened
        }
    }
    suspend fun close() = withContext(Dispatchers.IO) { opening.withLock { if (opened) { opened = false; uniffi.parley_core.faceClose() } } }

    /** Every face in a picture, the biggest first. */
    fun read(b: Bitmap): List<FoundFace>? {
        val edge = 1280
        val side = maxOf(b.width, b.height)
        val k = if (side > edge) edge.toFloat() / side else 1f
        val small = if (k < 1f) Bitmap.createScaledBitmap(b, (b.width * k).toInt().coerceAtLeast(1), (b.height * k).toInt().coerceAtLeast(1), true) else b
        val plain = if (small.config == Bitmap.Config.ARGB_8888) small else small.copy(Bitmap.Config.ARGB_8888, false)
        val px = java.nio.ByteBuffer.allocate(plain.width * plain.height * 4)
        plain.copyPixelsToBuffer(px)
        return uniffi.parley_core.faceRead(px.array(), plain.width.toUInt(), plain.height.toUInt())
    }
    private fun alike(a: List<Float>, b: FloatArray): Float { var s = 0f; for (i in b.indices) s += a[i] * b[i]; return s }

    /**
     * Looks through the photos not looked through yet. `told` hears of each as it is done and whether I'm in it at first sight. What couldn't
     * be fetched is left for next time; null when none could.
     */
    suspend fun look(id: String, key: String, photos: List<String>, me: FloatArray, before: Mine?, told: (String, Boolean) -> Unit): Mine? = coroutineScope {
        val there = photos.toSet()
        val was = before ?: Mine(emptyList(), emptyList(), emptyMap(), emptyList(), emptySet())
        val old = was.seen.filter { it in there }
        val seen = java.util.Collections.synchronizedSet(LinkedHashSet(old))
        val queue = java.util.concurrent.ConcurrentLinkedQueue(photos.filter { it !in old })
        val found = java.util.Collections.synchronizedList(ArrayList<Pair<String, FoundFace>>())
        val missed = AtomicInteger()
        val engine = ParleyApp.instance.repo.engine
        // As many read side by side as there are quick cores, one more fetching ahead of them.
        val readers = kotlinx.coroutines.sync.Semaphore((Runtime.getRuntime().availableProcessors() - 1).coerceIn(1, 4))
        (0 until (Runtime.getRuntime().availableProcessors()).coerceIn(2, 6)).map {
            async(Dispatchers.IO) {
                while (true) {
                    val p = queue.poll() ?: break
                    val bytes = runCatching { engine.planPhotoMiddle(id, key, p) }.getOrNull()?.takeIf { it.isNotEmpty() }
                    if (bytes == null) { missed.incrementAndGet(); told(p, false); continue }
                    readers.acquire()
                    val l = try { withContext(Dispatchers.Default) { android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.let { b -> read(b) } } } finally { readers.release() }
                    l?.forEach { found += p to it }
                    seen += p
                    told(p, l?.any { alike(it.code, me) > LIKE } == true)
                }
            }
        }.awaitAll()
        if (missed.get() > 0 && seen.isEmpty()) return@coroutineScope null
        // Those found before stand for my face alongside the new ones.
        val mine = was.mine.filter { it in there }
        val known = mine.mapNotNull { m -> was.own[m]?.let { m to FoundFace(0f, 0f, 0f, 0f, it.toList()) } }
        val all = known + found
        val ids = all.map { it.first }.distinct()
        val at = ids.withIndex().associate { it.value to it.index }
        val no = was.no.filter { it in there }
        val got = withContext(Dispatchers.Default) { uniffi.parley_core.faceSort(me.toList(), all.map { FaceIn(at[it.first]!!.toUInt(), it.second.code) }, known.map { at[it.first]!!.toUInt() }, no.mapNotNull { at[it]?.toUInt() }) }
        val own = got.sure.associate { all[it.toInt()].let { (p, f) -> p to f.code.toFloatArray() } }
        val sure = (mine + got.sure.map { all[it.toInt()].first }).distinct()
        val asked = got.maybe.map { all[it.toInt()] }.filter { it.first !in sure }.map { (p, f) -> Asked(p, f.x, f.y, f.w, f.h) }
        Mine(sure, asked + was.maybe.filter { m -> m.id in there && m.id !in sure && asked.none { it.id == m.id } }, own, no, seen.toSet())
    }

    // ----- What is kept: my face, and each album made with it -----

    private fun dir(c: Context) = File(c.noBackupFilesDir, "faces").apply { mkdirs() }
    private fun pack(f: FloatArray) = android.util.Base64.encodeToString(ByteArray(f.size) { (f[it] * 254).toInt().coerceIn(-127, 127).toByte() }, android.util.Base64.NO_WRAP)
    private fun unpack(s: String): FloatArray? = runCatching {
        val f = android.util.Base64.decode(s, android.util.Base64.NO_WRAP).let { b -> FloatArray(b.size) { b[it] / 254f } }
        val n = kotlin.math.sqrt(f.sumOf { (it * it).toDouble() }).toFloat()
        f.takeIf { it.size == 128 && n > 0 }?.also { for (i in it.indices) it[i] /= n }
    }.getOrNull()

    fun me(c: Context): FloatArray? = runCatching { unpack(File(dir(c), "me").readText()) }.getOrNull()
    fun keepMe(c: Context, f: FloatArray) { runCatching { File(dir(c), "me").writeText(pack(f)) } }
    private fun fileOf(c: Context, plan: String) = File(dir(c), "album-" + plan.filter { it.isLetterOrDigit() || it == '_' || it == '-' })
    fun album(c: Context, plan: String): Mine? = runCatching {
        val o = JSONObject(fileOf(c, plan).readText())
        fun list(n: String) = o.optJSONArray(n)?.let { a -> (0 until a.length()).map { a.getString(it) } }.orEmpty()
        val own = o.optJSONObject("own") ?: JSONObject()
        Mine(list("mine"), o.optJSONArray("maybe")?.let { a -> (0 until a.length()).map { i -> a.getJSONArray(i).let { m -> Asked(m.getString(0), m.getDouble(1).toFloat(), m.getDouble(2).toFloat(), m.getDouble(3).toFloat(), m.getDouble(4).toFloat()) } } }.orEmpty(),
            own.keys().asSequence().associateWith { unpack(own.getString(it)) }, list("no"), list("seen").toSet())
    }.getOrNull()
    fun keep(c: Context, plan: String, a: Mine) {
        runCatching {
            fileOf(c, plan).writeText(JSONObject().put("mine", JSONArray(a.mine)).put("maybe", JSONArray(a.maybe.map { JSONArray().put(it.id).put(it.x.toDouble()).put(it.y.toDouble()).put(it.w.toDouble()).put(it.h.toDouble()) }))
                .put("own", JSONObject().also { o -> a.own.forEach { (k, v) -> if (v != null) o.put(k, pack(v)) } }).put("no", JSONArray(a.no)).put("seen", JSONArray(a.seen.toList())).toString())
        }
    }
    /** My face and everything found with it, gone from this phone. */
    fun forget(c: Context) { runCatching { dir(c).deleteRecursively() } }

    // ----- Starred albums -----

    fun stars(c: Context, plan: String): Set<String> = c.getSharedPreferences("album-stars", Context.MODE_PRIVATE).getStringSet(plan, null)?.toSet().orEmpty()
    fun keepStars(c: Context, plan: String, l: Set<String>) { c.getSharedPreferences("album-stars", Context.MODE_PRIVATE).edit().apply { if (l.isEmpty()) remove(plan) else putStringSet(plan, l) }.apply() }
}
