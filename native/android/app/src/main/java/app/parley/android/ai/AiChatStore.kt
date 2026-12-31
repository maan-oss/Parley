package app.parley.android.ai

import android.content.Context
import app.parley.android.ParleyApp
import app.parley.android.ui.thread.Recap
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

/**
 * The Parley AI chat's conversation, kept on this phone only (lib/assistant/conversation.ts): never sent to Parley's servers,
 * never synced, never in a backup. The newest 200 turns, cleared from the chat's menu.
 */
object AiChatStore {
    data class Subject(val id: String, val kind: String, val name: String, val hue: Int, val photo: String, val unread: Int = 0)
    data class Turn(
        val id: String = UUID.randomUUID().toString(),
        val user: Boolean,
        val text: String = "",
        val at: Long = System.currentTimeMillis(),
        val subject: Subject? = null,
        val points: List<Recap.Point> = emptyList(),
        val asks: List<Recap.Point> = emptyList(),
        val stopped: Boolean = false,
        /** The places in one's PDFs that answer (PdfAsk), and how many PDFs were left out for not being on this phone. */
        val pdfs: List<PdfHit> = emptyList(),
        val more: Int = 0,
    )

    private const val KEY = "parley.ai.chat"
    private const val MAX = 200
    private val _turns = MutableStateFlow(read())
    val turns: StateFlow<List<Turn>> = _turns.asStateFlow()

    private fun prefs() = ParleyApp.instance.getSharedPreferences("parley-ai", Context.MODE_PRIVATE)

    fun add(turn: Turn) = write(_turns.value + turn)
    fun update(id: String, change: (Turn) -> Turn) = write(_turns.value.map { if (it.id == id) change(it) else it })
    /** While an answer is being written: shown at once, kept on the phone only when it's done (update), not at every word. */
    fun live(id: String, change: (Turn) -> Turn) = write(_turns.value.map { if (it.id == id) change(it) else it }, keep = false)
    fun clear() = write(emptyList())

    @Synchronized private fun write(next: List<Turn>, keep: Boolean = true) {
        val kept = next.takeLast(MAX)
        _turns.value = kept
        if (keep) runCatching { prefs().edit().putString(KEY, JSONArray(kept.map(::json)).toString()).apply() }
    }

    /** Settings > Parley AI: whether its chat sits at the top of Chats (assistant-settings.tsx inList). */
    private val _inList = MutableStateFlow(runCatching { prefs().getBoolean("parley.ai.inList", true) }.getOrDefault(true))
    val inList: StateFlow<Boolean> = _inList.asStateFlow()
    fun setInList(on: Boolean) {
        _inList.value = on
        runCatching { prefs().edit().putBoolean("parley.ai.inList", on).apply() }
    }

    private fun read(): List<Turn> = runCatching {
        val arr = JSONArray(prefs().getString(KEY, "[]") ?: "[]")
        (0 until arr.length()).map { turn(arr.getJSONObject(it)) }
    }.getOrDefault(emptyList())

    private fun points(ps: List<Recap.Point>) = JSONArray(ps.map { p -> JSONObject().put("text", p.text).put("refs", JSONArray(p.refs)).apply { p.where?.let { put("where", it) } } })
    private fun points(a: JSONArray?) = if (a == null) emptyList() else (0 until a.length()).map { i ->
        val o = a.getJSONObject(i)
        val refs = o.optJSONArray("refs")
        Recap.Point(o.optString("text"), (0 until (refs?.length() ?: 0)).map { refs!!.getString(it) }, o.optString("where").ifEmpty { null })
    }

    private fun json(t: Turn) = JSONObject().put("id", t.id).put("user", t.user).put("text", t.text).put("at", t.at).put("stopped", t.stopped)
        .put("points", points(t.points)).put("asks", points(t.asks))
        .apply { if (t.pdfs.isNotEmpty()) put("pdfs", JSONArray(t.pdfs.map { it.json() })); if (t.more > 0) put("more", t.more) }
        .apply { t.subject?.let { s -> put("subject", JSONObject().put("id", s.id).put("kind", s.kind).put("name", s.name).put("hue", s.hue).put("photo", s.photo)) } }

    private fun turn(o: JSONObject) = Turn(
        id = o.optString("id"), user = o.optBoolean("user"), text = o.optString("text"), at = o.optLong("at"), stopped = o.optBoolean("stopped"),
        subject = o.optJSONObject("subject")?.let { Subject(it.optString("id"), it.optString("kind"), it.optString("name"), it.optInt("hue"), it.optString("photo")) },
        points = points(o.optJSONArray("points")), asks = points(o.optJSONArray("asks")),
        pdfs = o.optJSONArray("pdfs")?.let { a -> (0 until a.length()).map { PdfHit.of(a.getJSONObject(it)) } } ?: emptyList(), more = o.optInt("more"),
    )
}
