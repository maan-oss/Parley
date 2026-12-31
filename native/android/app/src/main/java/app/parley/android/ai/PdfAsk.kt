package app.parley.android.ai

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import app.parley.android.ParleyApp
import app.parley.android.data.DeviceMedia
import app.parley.android.data.Documents
import app.parley.android.data.PdfPages
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.ChatRow
import uniffi.parley_core.PdfAsked
import java.io.File

/** A box on a page, in ten-thousandths of it. */
data class PdfBox(val x: Int, val y: Int, val w: Int, val h: Int)

/** A place in a PDF that answers (lib/pdf-ask.ts PdfHit). `page` from 1; `line` the sentence, `mark` the answer in it. */
data class PdfHit(
    val chatId: String, val messageId: String, val src: String, val name: String,
    val page: Int, val pages: Int, val w: Double, val h: Double,
    val text: String, val answer: String, val line: List<PdfBox>, val mark: List<PdfBox>, val sure: Boolean, val score: Double,
) {
    val tall get() = (h / w).toFloat()
    /** The answer beginning as a sentence would, wherever it stood in its own; the sentence where the whole of it is the answer. */
    val said get() = answer.replaceFirstChar { it.titlecase() }

    fun json(): JSONObject = JSONObject().put("chatId", chatId).put("messageId", messageId).put("src", src).put("name", name).put("page", page).put("pages", pages).put("w", w).put("h", h)
        .put("text", text).put("answer", answer).put("line", boxes(line)).put("mark", boxes(mark)).put("sure", sure).put("score", score)

    companion object {
        private fun boxes(l: List<PdfBox>) = JSONArray(l.map { JSONArray(listOf(it.x, it.y, it.w, it.h)) })
        fun boxes(a: JSONArray?) = if (a == null) emptyList() else (0 until a.length()).map { i -> a.getJSONArray(i).let { PdfBox(it.getInt(0), it.getInt(1), it.getInt(2), it.getInt(3)) } }
        fun of(o: JSONObject) = PdfHit(
            o.optString("chatId"), o.optString("messageId"), o.optString("src"), o.optString("name"), o.optInt("page", 1), o.optInt("pages", 1), o.optDouble("w", 595.0), o.optDouble("h", 842.0),
            o.optString("text"), o.optString("answer"), boxes(o.optJSONArray("line")), boxes(o.optJSONArray("mark")), o.optBoolean("sure"), o.optDouble("score", 0.0),
        )
    }
}

/**
 * Ask your PDFs (lib/pdf-ask.ts): a question answered from the PDFs in one's chats, by the page that says so. All of it on this phone:
 * the engine reads each PDF's words once (native/pdf), they are kept in the app's own cache, and a question is looked for in them.
 */
object PdfAsk {
    class Doc(val chatId: String, val messageId: String, val src: String, val file: String, val size: Long, val at: Long, val memberIds: List<String>) {
        val name = file.removeSuffix(".pdf").removeSuffix(".PDF")
    }

    private const val MOST = 80
    private const val FETCH_MAX = 25L shl 20
    private const val READ_MAX = 60L shl 20

    /** The PDFs in these chats, the newest first, one of each file however often it was sent. */
    suspend fun docs(chats: List<ChatRow>): List<Doc> = withContext(Dispatchers.IO) {
        val engine = ParleyApp.instance.repo.engine
        chats.flatMap { chat ->
            engine.shared(chat.id, "docs").mapNotNull { m ->
                val media = m.media.firstOrNull() ?: return@mapNotNull null
                val meta = runCatching { JSONObject(m.metaJson) }.getOrDefault(JSONObject())
                val name = meta.optString("name")
                if (!PdfPages.isPdf(name, media.mime) || m.viewOnce || m.deleted) null
                else Doc(chat.id, m.id, media.src, name.ifBlank { "PDF.pdf" }, meta.optLong("size", media.size), m.createdAt, chat.memberIds)
            }
        }.sortedByDescending { it.at }.distinctBy { it.file to it.size }.take(MOST)
    }

    // ----- What is kept of each: its words, and a small picture of its first page -----

    private fun dir(c: Context) = File(c.cacheDir, "asked").apply { mkdirs() }
    private fun words(c: Context, id: String) = File(dir(c), "$id.json")
    private fun face(c: Context, id: String) = File(dir(c), "$id.webp")
    fun faceOf(c: Context, d: Doc): Bitmap? = face(c, d.messageId).takeIf { it.exists() }?.let { BitmapFactory.decodeFile(it.path) }
    fun forget(c: Context) { runCatching { File(c.cacheDir, "asked").deleteRecursively() } }

    /** The words of PDFs whose messages have gone (deleted, or disappeared in time) go too. */
    suspend fun sweep(c: Context, alive: Set<String>) = withContext(Dispatchers.IO) { dir(c).listFiles()?.filter { it.nameWithoutExtension !in alive }?.forEach { it.delete() } }

    private fun here(c: Context, d: Doc) = Documents.fileFor(c, d.messageId, d.file).exists()

    /** Which can be asked now, and which wait to be fetched (mobile data, or too big to fetch unasked). */
    fun sort(c: Context, docs: List<Doc>): Pair<List<Doc>, List<Doc>> {
        val wifi = DeviceMedia.network(c) == "wifi"
        return docs.filter { it.size <= READ_MAX }.partition { words(c, it.messageId).exists() || here(c, it) || (wifi && it.size <= FETCH_MAX) }
    }

    /** The PDF on this phone, fetched and opened there if it isn't yet. */
    suspend fun file(c: Context, messageId: String, src: String, name: String): File? {
        val f = Documents.fileFor(c, messageId, name)
        return if (f.exists() || ParleyApp.instance.repo.saveFile(src, f.absolutePath)) f else null
    }

    private suspend fun read(c: Context, d: Doc): Boolean = withContext(Dispatchers.IO) {
        if (words(c, d.messageId).exists()) return@withContext true
        val f = file(c, d.messageId, d.src, d.file) ?: return@withContext false
        val said = uniffi.parley_core.pdfRead(f.absolutePath)
        PdfPages.open(f)?.let { p ->
            p.draw(0, 300)?.let { b -> runCatching { face(c, d.messageId).outputStream().use { @Suppress("DEPRECATION") b.compress(Bitmap.CompressFormat.WEBP, 72, it) } } }
            p.close()
        }
        val part = File(dir(c), "${d.messageId}.part")
        part.writeText(said.words)
        part.renameTo(words(c, d.messageId))
    }

    /** Reads what isn't read yet, telling [onRead] of each as it is ready. */
    suspend fun ready(c: Context, docs: List<Doc>, onRead: (Doc) -> Unit = {}): List<Doc> = coroutineScope {
        val three = Semaphore(3)
        docs.map { d -> async { three.withPermit { if (runCatching { read(c, d) }.onFailure { android.util.Log.w("ParleyPDF", "not read", it); if (it is kotlinx.coroutines.CancellationException) throw it }.getOrDefault(false)) d.also(onRead) else null } } }.awaitAll().filterNotNull()
    }

    suspend fun ask(c: Context, q: String, docs: List<Doc>, onRead: (Doc) -> Unit = {}): List<PdfHit> {
        val read = ready(c, docs, onRead)
        if (read.isEmpty()) return emptyList()
        return withContext(Dispatchers.IO) {
            val asked = read.map { PdfAsked(it.name, runCatching { words(c, it.messageId).readText() }.getOrDefault("[]")) }
            val hits = JSONArray(uniffi.parley_core.pdfFind(q, asked))
            (0 until hits.length()).map { i ->
                val h = hits.getJSONObject(i)
                val d = read[h.getInt("doc")]
                PdfHit.of(h).copy(chatId = d.chatId, messageId = d.messageId, src = d.src, name = d.name, page = h.getInt("page") + 1)
            }
        }
    }
}
