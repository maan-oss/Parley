package app.parley.android.ui.calendar

import android.content.Context
import androidx.compose.ui.graphics.Color
import app.parley.android.ParleyApp
import app.parley.android.data.EventTimes
import app.parley.android.data.dayOf
import app.parley.android.data.t
import app.parley.android.ui.calls.Booked
import app.parley.android.ui.calls.bookedCalls
import app.parley.android.ui.theme.oklch
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import kotlinx.coroutines.withContext
import org.json.JSONObject
import uniffi.parley_core.MessageRow

/** One thing on one stretch of time: an event, a plan or a booked call, and the chat it belongs to. */
class Entry(
    val key: String, val chatId: String, val who: String, val title: String, val start: Long, val end: Long, val allDay: Boolean, val place: String, val hue: Int,
    val event: MessageRow? = null, val plan: PlanDate? = null, val call: Booked? = null, val repeats: Boolean = false,
) {
    val firstDay: Long = dayOf(start)
    /** The last day it touches: one that ends at midnight is over the night before. */
    val lastDay: Long = dayOf(maxOf(start, end - 1))
}

/** A plan as the calendar keeps it: what its page says of it, read from the plan and remembered, so it is there at once the next time. */
class PlanDate(val id: String, val key: String, val chatId: String, val plan: JSONObject?, val off: Boolean, val going: Int) {
    val title: String = plan?.optString("title").orEmpty()
    val cover: Int = plan?.optInt("cover") ?: 0
    /** When it is, once it has one time and not several to choose from. */
    val time: Pair<Long, Long>? = plan?.optJSONArray("times")?.let { times ->
        val fixed = if (plan.isNull("fixed")) -1 else plan.optInt("fixed", -1)
        times.optJSONObject(if (fixed >= 0) fixed else if (times.length() == 1) 0 else -1)?.let { x -> x.optLong("start").let { s -> s to if (x.has("end") && !x.isNull("end")) x.optLong("end") else s + 3 * 3_600_000L } }
    }
}

/**
 * Everything with a day to it, from the chats on this phone: events, the plans whose links were sent, and calls booked. Nothing is asked
 * of the server but the plans themselves, which open here with the key in their links.
 */
object Dates {
    private val LINK = Regex("/plan/([A-Za-z0-9_-]{22})#k=([A-Za-z0-9_-]{43})")
    private const val PLANS = 24

    /** Nothing gets on to the calendar from someone blocked, or from a stranger or a group not said yes to yet. */
    private fun known(c: uniffi.parley_core.ChatRow) = !c.blocked && c.screen.isEmpty()

    class Source(val events: List<MessageRow>, val plans: List<PlanDate>, val calls: List<Booked>) {
        private val metas = events.associate { it.id to runCatching { JSONObject(it.metaJson) }.getOrDefault(JSONObject()) }
        private val times = metas.mapValues { EventTimes.of(it.value) }

        /** The chats that have anything here, for choosing one to look at. */
        val chatIds: Set<String> = (events.map { it.chatId } + plans.filter { it.time != null }.map { it.chatId }).toSet().filterTo(HashSet()) { ParleyApp.instance.repo.chat(it)?.let(::known) == true }

        /** What is on between two moments, soonest first, the whole days before the hours of the same day. */
        fun between(from: Long, to: Long, chat: String? = null): List<Entry> {
            val repo = ParleyApp.instance.repo
            val out = ArrayList<Entry>()
            for (m in events) {
                if (chat != null && m.chatId != chat) continue
                val row = repo.chat(m.chatId)?.takeIf(::known) ?: continue
                val meta = metas[m.id]!!; val tm = times[m.id]!!
                for ((s, e) in tm.between(from, to)) out += Entry("${m.id}@$s", m.chatId, row.name, meta.optString("title"), s, e, tm.allDay, meta.optString("place"), row.hue, event = m, repeats = tm.repeat.isNotEmpty())
            }
            for (p in plans) {
                if (chat != null && p.chatId != chat || p.off) continue
                val (s, e) = p.time ?: continue
                if (e <= from || s >= to) continue
                val row = repo.chat(p.chatId)?.takeIf(::known) ?: continue
                out += Entry(p.id, p.chatId, row.name, p.title, s, e, false, p.plan?.optString("place").orEmpty(), row.hue, plan = p)
            }
            for (b in calls) {
                val end = b.until ?: (b.at + 1_800_000L)
                if (end <= from || b.at >= to) continue
                val u = repo.person(b.userId) ?: continue
                val row = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == b.userId }
                if (chat != null && row?.id != chat) continue
                out += Entry(b.id, row?.id.orEmpty(), u.name, b.note.ifEmpty { t(if (b.media == "video") "calls.videoCall" else "calls.voiceCall") }, b.at, end, false, "", u.hue, call = b)
            }
            return out.sortedWith(compareBy<Entry> { it.firstDay }.thenBy { !it.allDay }.thenBy { it.start }.thenBy { it.title })
        }
    }

    private val prefs get() = ParleyApp.instance.getSharedPreferences("plan-dates", Context.MODE_PRIVATE)

    /** What this phone has, at once: the plans as they were last read. */
    fun here(chat: String? = null): Source {
        val repo = ParleyApp.instance.repo
        val rows = runCatching { repo.engine.datesIn(chat) }.getOrDefault(emptyList()).filter { !it.waiting }
        val plans = LinkedHashMap<String, PlanDate>()
        for (m in rows) if (m.kind == "text" && plans.size < PLANS) LINK.find(m.body)?.let { x ->
            val id = x.groupValues[1]
            if (id !in plans) plans[id] = kept(id, x.groupValues[2], m.chatId)
        }
        // Where a chat's messages go after a while, the words that brought a plan go before its day comes: a plan read here once stays
        // until it is over.
        val now = System.currentTimeMillis()
        for ((id, raw) in prefs.all) if (id !in plans && raw is String) {
            val o = runCatching { JSONObject(raw) }.getOrNull() ?: continue
            val c = repo.chat(o.optString("chat")) ?: continue
            if (chat != null && c.id != chat || chat == null && c.locked || c.disappearing == "off") continue
            val p = kept(id, o.optString("key"), c.id)
            if ((p.time?.second ?: 0L) > now) plans[id] = p
        }
        return Source(rows.filter { it.kind == "event" }, plans.values.toList(), bookedCalls())
    }

    private fun kept(id: String, key: String, chatId: String): PlanDate {
        val o = prefs.getString(id, null)?.let { runCatching { JSONObject(it) }.getOrNull() }
        return PlanDate(id, key, chatId, o?.optJSONObject("plan"), o?.optBoolean("cancelled") == true, o?.optInt("going") ?: 0)
    }

    /** The plans read afresh, a few at a time. True when any had changed. */
    suspend fun readPlans(of: Source): Boolean = withContext(Dispatchers.IO) {
        val turn = Semaphore(4)
        coroutineScope {
            of.plans.map { p ->
                async {
                    turn.withPermit {
                        val got = runCatching { ParleyApp.instance.repo.engine.openPlan(p.id, p.key) }.getOrDefault("")
                        val next = when {
                            got.startsWith("{") -> runCatching { JSONObject(got) }.getOrNull()?.let { JSONObject().put("plan", it.optJSONObject("plan")).put("cancelled", it.optBoolean("cancelled")).put("going", it.optInt("going")).put("key", p.key).put("chat", p.chatId).toString() }
                            got == "gone" -> "{}"
                            else -> null
                        } ?: return@async false
                        if (prefs.getString(p.id, null) == next) false else { prefs.edit().putString(p.id, next).apply(); true }
                    }
                }
            }.awaitAll().any { it }
        }
    }

    fun forget() = prefs.edit().clear().apply()

    /** A chat's colour on the calendar: its own hue at one strength, so no chat's days shout over another's. */
    fun tint(hue: Int, dark: Boolean): Color = if (dark) oklch(0.76, 0.13, hue + 25.0) else oklch(0.62, 0.17, hue + 25.0)
}
