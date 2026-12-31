package app.parley.android.home

import android.content.Context
import android.graphics.Bitmap
import app.parley.android.ParleyApp
import app.parley.android.data.Photos
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.withContext
import org.json.JSONArray
import uniffi.parley_core.MessageRow

/**
 * Photos friends send for each other's home screen. Each is a photo in the two people's chat like any other, sealed with it, and marked
 * for the home screen inside (Engine.sendHomePhoto). Whose show here is this phone's own choice: nobody else's photo ever does.
 */
object HomePhotos {
    /** Square, and as large as any phone's widget or screen draws it. */
    const val SIDE = 1440
    const val MOST = 12

    private val prefs get() = ParleyApp.instance.getSharedPreferences("home-photos", Context.MODE_PRIVATE)
    private fun mine() = ParleyApp.instance.repo.engine.me()?.id.orEmpty()

    /** The people chosen, in the order they were (null until first asked for, or for another account). */
    private val chosen = MutableStateFlow<Pair<String, List<String>>?>(null)
    val people: MutableStateFlow<List<String>> = MutableStateFlow(emptyList())

    fun load(): List<String> {
        val me = mine()
        chosen.value?.takeIf { it.first == me }?.let { return it.second }
        val list = runCatching { JSONArray(prefs.getString("people:$me", "[]")).let { a -> (0 until a.length()).map { a.getString(it) } } }.getOrDefault(emptyList())
        chosen.value = me to list
        people.value = list
        return list
    }

    fun set(list: List<String>) {
        val me = mine()
        val kept = list.distinct().take(MOST)
        chosen.value = me to kept
        people.value = kept
        prefs.edit().putString("people:$me", JSONArray(kept).toString()).apply()
        HomeScreen.touch()
    }

    fun add(id: String) = set(load() + id)
    fun remove(id: String) = set(load() - id)

    fun marked(m: MessageRow): Boolean = m.kind == "image" && !m.viewOnce && m.metaJson.contains("\"home\":true")

    /** Every one of them on this phone, both ways, newest first: what was sent in a chat of two people, and nothing from anyone blocked. */
    fun all(): List<MessageRow> {
        val repo = ParleyApp.instance.repo
        val chats = repo.engine.chats().associateBy { it.id }
        return repo.engine.homePhotos(600).filter { m -> !m.waiting && m.media.isNotEmpty() && chats[m.chatId]?.let { it.kind == "direct" && !it.blocked && it.screen.isEmpty() } == true }
    }

    /** What the widget shows: the newest from each of the people chosen, newest first. */
    fun showing(): List<MessageRow> {
        val who = load().toSet()
        return if (who.isEmpty()) emptyList() else all().filter { !it.mine && it.senderId in who }.distinctBy { it.senderId }
    }

    /** Cut square from the middle, turned the way it was held, and mirrored back when it was a selfie. */
    fun square(context: Context, file: java.io.File, mirror: Boolean): Bitmap? {
        val b = Photos.decode(context, android.net.Uri.fromFile(file), 3000) ?: return null
        val side = minOf(b.width, b.height)
        val out = Bitmap.createBitmap(minOf(side, SIDE), minOf(side, SIDE), Bitmap.Config.ARGB_8888)
        val m = android.graphics.Matrix().apply {
            postTranslate(-(b.width - side) / 2f, -(b.height - side) / 2f)
            postScale(out.width / side.toFloat(), out.width / side.toFloat())
            if (mirror) postScale(-1f, 1f, out.width / 2f, 0f)
        }
        android.graphics.Canvas(out).drawBitmap(b, m, android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG or android.graphics.Paint.ANTI_ALIAS_FLAG))
        return out
    }

    /** The people chosen who can be sent one now: not anyone blocked since, or whose account is gone. */
    fun reachable(): List<String> {
        val repo = ParleyApp.instance.repo
        val chats = repo.engine.chats().filter { it.kind == "direct" }.associateBy { it.otherId }
        return load().filter { id -> repo.person(id) != null && chats[id]?.let { !it.blocked && it.screen.isEmpty() } != false }
    }

    /** Sends one to each of these people, in their own chats: it waits with the chat's other messages while there is no network. Answers those it could not be given to. */
    suspend fun send(photo: Bitmap, line: String, to: List<String>): List<String> = withContext(Dispatchers.Default) {
        val repo = ParleyApp.instance.repo
        val out = java.io.ByteArrayOutputStream()
        val webp = android.os.Build.VERSION.SDK_INT >= 30
        @Suppress("DEPRECATION")
        photo.compress(if (webp) Bitmap.CompressFormat.WEBP_LOSSY else Bitmap.CompressFormat.JPEG, 88, out)
        val bytes = out.toByteArray(); val thumb = Photos.thumbOf(photo)
        val missed = ArrayList<String>()
        for (id in to) {
            val chat = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == id }?.id ?: repo.openDirect(id)
            if (chat == null || runCatching { repo.engine.sendHomePhoto(chat, bytes, if (webp) "image/webp" else "image/jpeg", photo.width, photo.height, thumb, line) }.isFailure) missed += id
        }
        missed
    }
}
