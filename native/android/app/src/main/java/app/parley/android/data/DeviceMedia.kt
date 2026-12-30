package app.parley.android.data

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.StatFs
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.setValue
import app.parley.android.ParleyApp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.ChatRow
import uniffi.parley_core.MessageRow
import java.io.File
import java.security.MessageDigest

/**
 * The media this phone keeps (lib/media-cache.ts, lib/media-cleanup.ts): the sealed files the engine keeps once fetched, and the
 * videos, voice messages and documents opened from chats. Settings > Your data > Manage storage lists them and takes them off;
 * Remove old media does it by age. Nothing here touches the server or anyone else's copy: a file taken off downloads again when
 * it is next opened.
 */
object DeviceMedia {
    /** One thing kept here: a photo (each of an album on its own), a video with its still, a voice message, a document. */
    class Item(
        val key: String, val kind: String, val files: List<File>, val srcs: List<String>, val sentAt: Long, val chatId: String? = null, val status: Boolean = false,
        val messageId: String? = null, val kept: Boolean = false, val src: String = "", val poster: String = "", val thumb: String = "", val name: String = "", val durationMs: Long = 0L,
    ) {
        val bytes = files.sumOf { it.length() }
        val at = files.maxOfOrNull { it.lastModified() } ?: 0L
        /** The file the thing is: the largest of its files. */
        val main: File = files.maxBy { it.length() }
    }

    /** Goes up when something was taken off, so what shows it reads again. */
    var version by mutableIntStateOf(0)
        private set

    private fun dir(c: Context) = File(Accounts.dir(c), "cache/media")
    private fun hex(b: ByteArray) = b.joinToString("") { "%02x".format(it) }
    /** Where the engine keeps a file as the server sent it (engine.rs fetch_kept). */
    fun sealed(c: Context, src: String) = File(dir(c), hex(MessageDigest.getInstance("SHA-256").digest(src.toByteArray()).copyOf(16)))
    private fun voices(c: Context, id: String) = listOf("m4a", "ogg", "webm").map { File(c.cacheDir, "voice/$id.$it") }
    private fun opened(c: Context, m: MessageRow): List<File> = when (m.kind) {
        "video" -> listOf(File(c.cacheDir, "video/${m.id}.mp4"), File(c.cacheDir, "gif/${m.id}.mp4"))
        "voice" -> voices(c, m.id)
        "album" -> m.media.filter { it.clip.isNotEmpty() }.map { File(c.cacheDir, "video/" + it.clip.substringAfterLast('/') + ".mp4") }
        "document" -> File(c.cacheDir, "docs/${m.id}").listFiles()?.toList().orEmpty()
        else -> emptyList()
    }
    private fun there(f: File) = f.isFile && f.length() > 0

    /** Whether a message's file is on this phone already: showing it costs nothing. */
    fun has(c: Context, m: MessageRow, src: String): Boolean = there(sealed(c, src)) || opened(c, m).any { there(it) }

    suspend fun list(c: Context): List<Item> = withContext(Dispatchers.IO) {
        val repo = ParleyApp.instance.repo
        val left = (dir(c).listFiles()?.filter { there(it) && !it.name.endsWith(".part") }.orEmpty()).associateBy { it.name }.toMutableMap()
        val out = ArrayList<Item>()
        val me = repo.me.value?.id
        for (chat in repo.chats.value) {
            val self = chat.kind == "direct" && chat.memberIds.all { it == me }
            for (tab in listOf("media", "docs", "audio")) for (m in runCatching { repo.engine.shared(chat.id, tab) }.getOrDefault(emptyList())) {
                val meta = runCatching { JSONObject(m.metaJson) }.getOrDefault(JSONObject())
                m.media.forEachIndexed { i, r ->
                    val poster = if (m.kind == "video") meta.optString("poster") else ""
                    val srcs = listOfNotNull(r.src, poster.ifEmpty { null })
                    val files = srcs.mapNotNull { left.remove(sealed(c, it).name) } + if (i == 0) opened(c, m).filter { there(it) } else emptyList()
                    if (files.isNotEmpty()) out += Item(
                        if (m.media.size > 1) "${m.id}:$i" else m.id,
                        when (m.kind) { "video" -> "video"; "voice" -> "voice"; "document" -> "document"; else -> "photo" },
                        files, srcs, m.createdAt, chat.id, messageId = m.id, kept = m.starred || self, src = r.src, poster = poster, thumb = r.thumb, name = meta.optString("name"), durationMs = r.durationMs,
                    )
                }
            }
        }
        for ((folder, kind) in listOf("video" to "video", "audio" to "voice")) File(c.cacheDir, folder).listFiles()?.filter { there(it) && it.name.startsWith("status-") }?.forEach { out += Item(it.name, kind, listOf(it), emptyList(), it.lastModified(), status = true) }
        left.values.forEach { out += Item(it.name, "other", listOf(it), emptyList(), it.lastModified()) }
        out
    }

    suspend fun keptBytes(c: Context): Long = list(c).sumOf { it.bytes }

    /** Everything Parley has on this phone, and what the phone has free. */
    suspend fun usage(c: Context): Pair<Long, Long> = withContext(Dispatchers.IO) {
        val all = listOf(c.filesDir, c.cacheDir, File(c.applicationInfo.dataDir, "databases")).sumOf { d -> d.walkBottomUp().filter { it.isFile }.sumOf { it.length() } }
        all to runCatching { StatFs(c.filesDir.absolutePath).availableBytes }.getOrDefault(0L)
    }

    /** What the phone has free, and how much it holds in all. */
    suspend fun room(c: Context): Pair<Long, Long> = withContext(Dispatchers.IO) { runCatching { StatFs(c.filesDir.absolutePath).let { it.availableBytes to it.totalBytes } }.getOrDefault(0L to 0L) }

    /** Takes things off this phone. Their messages stay, and don't load them again by themselves until tapped. */
    suspend fun drop(c: Context, gone: List<Item>): Long = withContext(Dispatchers.IO) {
        var freed = 0L
        val let = freedSrcs(c).toMutableSet()
        for (it in gone) {
            for (f in it.files) { val n = f.length(); if (f.delete()) freed += n }
            it.srcs.forEach { s -> ParleyApp.instance.repo.forgetPicture(s) }
            if (it.messageId != null) let += it.srcs
        }
        saveFreed(c, let)
        withContext(Dispatchers.Main) { version++ }
        freed
    }

    /** What the things open to, for finding the same photo or video kept twice. Only files of one size are opened. */
    suspend fun duplicates(items: List<Item>): List<List<Item>> = withContext(Dispatchers.IO) {
        val whole = items.filter { it.kind != "other" && it.main.length() in 1..(100L shl 20) }
        whole.groupBy { it.main.length() }.values.filter { it.size > 1 }.flatMap { same ->
            same.groupBy { it2 ->
                runCatching {
                    val md = MessageDigest.getInstance("SHA-256")
                    if (it2.main.parentFile?.name == "media") md.update(ParleyApp.instance.repo.engine.media(it2.src))
                    else it2.main.inputStream().use { s -> val b = ByteArray(1 shl 16); while (true) { val n = s.read(b); if (n < 0) break; md.update(b, 0, n) } }
                    hex(md.digest())
                }.getOrNull()
            }.filter { (h, g) -> h != null && g.size > 1 }.values
        }
    }

    // ----- Remove old media (lib/media-cleanup.ts) -----

    class Run(val at: Long, val choice: String, val files: Int, val freed: Long)
    private const val DAY = 24 * 60 * 60_000L
    private fun prefs(c: Context) = c.getSharedPreferences("device-media", Context.MODE_PRIVATE)
    // Each account signed in here has its own.
    private fun own(c: Context, k: String) = k + ":" + Accounts.current(c)

    fun lastRun(c: Context): Run? = prefs(c).getString(own(c, "run"), null)?.let { runCatching { JSONObject(it) }.getOrNull() }?.let { Run(it.optLong("at"), it.optString("choice"), it.optInt("files"), it.optLong("freed")) }

    /** Chat themes' own photos: they stay, as do starred messages' files and what is saved in Message yourself. */
    private fun walls(c: Context): Set<String> {
        val repo = ParleyApp.instance.repo
        val s = repo.settings.value
        return (s.optJSONArray("wallpaperPhotos")?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty() + s.optString("wallpaperDefault") + repo.chats.value.map { runCatching { JSONObject(it.rawJson).optString("wallpaper") }.getOrDefault("") })
            .mapNotNull { Regex("^photo:([A-Za-z0-9_-]{8,64})").find(it)?.groupValues?.get(1) }.map { sealed(c, "/media/$it").name }.toSet()
    }

    suspend fun cleanUp(c: Context, choice: String): Run {
        val days = when (choice) { "30d" -> 30; "90d" -> 90; "1y" -> 365; else -> return Run(System.currentTimeMillis(), choice, 0, 0) }
        val now = System.currentTimeMillis()
        val walls = walls(c)
        // Only what the server keeps from now on goes (mayGo), so nothing is lost by it.
        val gone = mayGo(c, list(c).filter { it.at in 1 until now - days * DAY && !it.kept && it.main.name !in walls })
        val run = Run(now, choice, gone.sumOf { it.files.size }, if (gone.isEmpty()) 0L else drop(c, gone))
        prefs(c).edit().putString(own(c, "run"), JSONObject().put("at", run.at).put("choice", choice).put("files", run.files).put("freed", run.freed).toString()).apply()
        return run
    }

    /** As Parley opens and once a day while it stays open. */
    suspend fun cleanUpIfDue(c: Context, choice: String) {
        if (choice !in setOf("30d", "90d", "1y")) return
        val was = lastRun(c)
        if (was != null && was.choice == choice && System.currentTimeMillis() - was.at < DAY - 60 * 60_000L) return
        cleanUp(c, choice)
    }

    // ----- Storage limit (lib/media-room.ts) -----

    // Over the limit, what hasn't been opened for longest leaves this phone until it is a tenth under. A file goes only once the
    // server says it keeps its copy for good, and one that has left the server is sent back first, over Wi-Fi. What is starred,
    // saved in Message yourself, a chat theme's, kept in the last day or not from a chat stays, whatever the limit.
    private const val GB = 1024L * 1024 * 1024
    val LIMITS = listOf(GB, 2 * GB, 5 * GB, 10 * GB, 20 * GB, 0L)

    /** How much media this phone may keep; 0 is no limit. This phone's own, for each account on it. */
    fun limit(c: Context): Long = prefs(c).getLong(own(c, "limit"), 0L)
    suspend fun setLimit(c: Context, bytes: Long) { prefs(c).edit().putLong(own(c, "limit"), bytes).apply(); withContext(Dispatchers.Main) { version++ } }

    /** Opened to be looked at or listened to: it is the last to go. Once a day is enough. */
    fun opened(c: Context, src: String, more: File? = null) {
        val now = System.currentTimeMillis()
        for (f in listOfNotNull(if (src.startsWith("/media/")) sealed(c, src) else null, more)) if (f.exists() && now - f.lastModified() > DAY) f.setLastModified(now)
    }

    /** Which of these may leave this phone: the ones the server has for good from now on. What was never a message's (a status) it has anyway. */
    private suspend fun mayGo(c: Context, items: List<Item>, send: Boolean = network(c) == "wifi"): List<Item> {
        fun ids(it: Item) = it.srcs.filter { s -> s.startsWith("/media/") }.map { s -> s.removePrefix("/media/") }
        val asked = JSONArray()
        for (it in items) for (id in ids(it)) asked.put(JSONObject().put("id", id).put("chatId", it.chatId.orEmpty()))
        val ok = if (asked.length() == 0) emptySet() else ParleyApp.instance.repo.engine.filesMayGo(asked.toString(), send).toSet()
        return items.filter { it.status || (it.messageId != null && ids(it).let { l -> l.isNotEmpty() && l.all { id -> id in ok } }) }
    }

    private fun canGo(c: Context, all: List<Item>): List<Item> {
        val walls = walls(c); val now = System.currentTimeMillis()
        return all.filter { (it.status || it.messageId != null) && !it.kept && it.main.name !in walls && it.at in 1 until now - DAY }.sortedBy { it.at }
    }

    /** What a limit would take off this phone now. */
    suspend fun overBy(c: Context, limit: Long): Long {
        if (limit <= 0L) return 0L
        val all = list(c); val total = all.sumOf { it.bytes }
        return if (total <= limit) 0L else minOf(total - limit / 10 * 9, canGo(c, all).sumOf { it.bytes })
    }

    /** `left`: what could go too, but only once it has been sent back over Wi-Fi. */
    class Made(val freed: Long, val left: Long)
    private val making = kotlinx.coroutines.sync.Mutex()

    suspend fun makeRoom(c: Context, send: Boolean = network(c) == "wifi"): Made = making.withLock {
        val limit = limit(c)
        if (limit <= 0L) return Made(0, 0)
        val all = list(c); val total = all.sumOf { it.bytes }
        if (total <= limit) return Made(0, 0)
        val want = total - limit / 10 * 9
        val line = ArrayDeque(canGo(c, all))
        var freed = 0L; var could = 0L
        // A few at a time, so no more is asked of the server than has to go.
        while (line.isNotEmpty() && freed < want) {
            val some = ArrayList<Item>(); var n = 0L
            while (line.isNotEmpty() && some.size < 40 && freed + n < want) line.removeFirst().let { some += it; n += it.bytes }
            could += n
            val gone = mayGo(c, some, send)
            if (gone.isNotEmpty()) freed += drop(c, gone)
        }
        Made(freed, (minOf(want, could) - freed).coerceAtLeast(0L))
    }

    /** Taken off by hand: the server keeps what it still has of them, as the words over the button say. */
    suspend fun remove(c: Context, gone: List<Item>): Long {
        ParleyApp.instance.repo.scope.launch { runCatching { mayGo(c, gone, send = false) } }
        return drop(c, gone)
    }

    // ----- What loads by itself (lib/auto-download.ts, components/parley/media-gate.ts) -----

    private var freed: MutableSet<String>? = null
    private fun freedSrcs(c: Context): Set<String> = synchronized(this) { freed ?: (prefs(c).getString("freed", "[]")!!.let { j -> runCatching { JSONArray(j) }.getOrDefault(JSONArray()) }.let { a -> (0 until a.length()).map { a.optString(it) }.toMutableSet() }).also { freed = it } }
    private fun saveFreed(c: Context, set: Set<String>) = synchronized(this) {
        // The newest few thousand: older ones only mean a file loads by itself again.
        freed = set.toList().takeLast(4000).toMutableSet()
        prefs(c).edit().putString("freed", JSONArray(freed).toString()).apply()
    }
    /** Tapped: it shows from now on. */
    fun wanted(c: Context, src: String) { val f = freedSrcs(c); if (src in f) saveFreed(c, f - src) }

    fun network(c: Context): String = runCatching {
        val cm = c.getSystemService(ConnectivityManager::class.java)
        val caps = cm.getNetworkCapabilities(cm.activeNetwork)
        when {
            caps == null || !caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> "wifi"
            !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_ROAMING) -> "roaming"
            else -> "mobile"
        }
    }.getOrDefault("wifi")

    fun kindLoadsOn(s: JSONObject, kind: String, network: String): Boolean {
        if (network == "roaming") return s.optJSONArray("mediaRoaming")?.let { a -> (0 until a.length()).any { a.optString(it) == kind } } ?: false
        return when (s.optJSONObject("mediaAutoDownload")?.optString(kind).orEmpty().ifEmpty { if (kind == "photos" || kind == "audio") "cellular" else "wifi" }) {
            "cellular" -> true; "wifi" -> network == "wifi"; "mobileOnly" -> network == "mobile"; else -> false
        }
    }

    /** lib/requests.ts knownSender: in a chat of yours that isn't a request, in another chat with you, or someone you've called. */
    private fun known(chat: ChatRow?, senderId: String): Boolean {
        val repo = ParleyApp.instance.repo
        if (senderId == repo.me.value?.id) return true
        if (chat?.kind == "direct" && chat.screen.isEmpty()) return true
        if (repo.chats.value.any { it.id != chat?.id && it.screen.isEmpty() && (it.otherId == senderId || (it.kind == "group" && senderId in it.memberIds)) }) return true
        return runCatching { repo.engine.calls().any { it.userId == senderId } }.getOrDefault(false)
    }

    /** Why a message's file waits for a tap: "freed", "chat", "stranger" or "list"; null when it loads by itself. */
    fun waits(c: Context, m: MessageRow, src: String, kind: String): String? {
        if (has(c, m, src)) return null
        if (src in freedSrcs(c)) return "freed"
        if (m.mine) return null
        val repo = ParleyApp.instance.repo
        val chat = repo.chats.value.firstOrNull { it.id == m.chatId }
        val of = chat?.let { runCatching { JSONObject(it.rawJson).optString("mediaDownload") }.getOrNull() }.orEmpty().ifEmpty { "default" }
        val s = repo.settings.value
        if (of == "never") return "chat"
        if (s.optBoolean("mediaStrangersTap", true) && (chat?.screen?.isNotEmpty() == true || of != "always") && !known(chat, m.senderId)) return "stranger"
        if (of == "always") return null
        if ((m.media.firstOrNull { it.src == src }?.size ?: 0L) > (100L shl 20)) return "list"
        return if (kindLoadsOn(s, kind, network(c))) null else "list"
    }

    /** A voice message, video or document that may load by itself: brought onto the phone, so it opens at once when tapped. */
    suspend fun fetchAhead(c: Context, m: MessageRow) = withContext(Dispatchers.IO) {
        val r = m.media.firstOrNull() ?: return@withContext
        val kind = when (m.kind) { "video" -> "videos"; "voice" -> "audio"; "document" -> "documents"; else -> return@withContext }
        if (m.viewOnce || m.waiting || m.ticks == "sending" || !r.src.startsWith("/media/") || has(c, m, r.src) || waits(c, m, r.src, kind) != null) return@withContext
        val f = when (m.kind) {
            "video" -> File(c.cacheDir, "video/${m.id}.mp4")
            "voice" -> voices(c, m.id)[if (r.mime.contains("mp4") || r.mime.contains("aac")) 0 else if (r.mime.contains("ogg")) 1 else 2]
            else -> Documents.fileFor(c, m.id, runCatching { JSONObject(m.metaJson).optString("name") }.getOrDefault("").ifBlank { "Document" })
        }
        f.parentFile?.mkdirs()
        if (runCatching { ParleyApp.instance.repo.engine.saveMedia(r.src, f.absolutePath) }.isSuccess) Usage.mediaIn(ParleyApp.instance, f.length())
    }
}
