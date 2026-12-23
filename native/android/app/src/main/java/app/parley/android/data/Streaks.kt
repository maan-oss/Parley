package app.parley.android.data

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import app.parley.android.ParleyApp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/**
 * The days on which both people in a chat wrote, in a row (lib/streak.ts, step for step the same). Worked out on this phone from
 * the messages it already has: nothing is asked of the server and nothing about it is sent. The days found are kept here, so a
 * long chat is read back only once.
 */
class Streak(
    /** Days in a row, counting only days both wrote. */
    val days: Int,
    /** Yesterday was missed and neither day is lost yet: writing today keeps it. */
    val frozen: Boolean,
    /** Both have written today. */
    val today: Boolean,
    /** The longest it has been in this chat. */
    val best: Int,
    /** This week, Monday first: 'y' both wrote, 'f' a missed day that was let go, '-' missed, '.' still to come or before it began. */
    val week: String,
)

object Streaks {
    /** Shown from this many days on: two people who wrote yesterday and today aren't a streak yet. */
    const val FROM = 3
    /** A plant is grown in this many days; after it, the next one begins. */
    const val PLANT = 21
    private const val REST = 7L

    private class Run(val start: Long, val count: Int, val frozen: List<Long>)

    /** Back from [last] (a day both wrote): each missed day between two written ones is let go if it is a week clear of the last. */
    private fun runFrom(days: Set<Long>, last: Long): Run {
        var d = last
        var n = 0
        var start = last
        var let = Long.MAX_VALUE
        val frozen = mutableListOf<Long>()
        while (true) {
            if (d in days) { n++; start = d; d-- }
            else if ((d - 1) in days && let - d >= REST) { frozen += d; let = d; d-- }
            else break
        }
        return Run(start, n, frozen)
    }

    fun of(days: Set<Long>, today: Long): Streak {
        val wrote = today in days
        // Today not written yet isn't missed yet.
        val last = if (wrote) today else if ((today - 1) in days) today - 1 else if ((today - 2) in days) today - 2 else null
        var run = last?.let { runFrom(days, it) }
        val cold = last == today - 2
        // A day was let go less than a week before this one: it can't be let go too.
        if (cold && run != null && run.frozen.any { (today - 1) - it < REST }) run = null
        var best = run?.count ?: 0
        val left = days.toMutableSet()
        while (left.isNotEmpty()) {
            val r = runFrom(days, left.max())
            best = maxOf(best, r.count)
            left.removeAll { it >= r.start }
        }
        val monday = today - Math.floorMod(today + 3, 7L)
        val week = (0L until 7L).map { i ->
            val d = monday + i
            when {
                d in days -> 'y'
                run == null || d < run.start || d > today -> '.'
                d == today -> '.'
                d in run.frozen || (cold && d == today - 1) -> 'f'
                else -> '-'
            }
        }.joinToString("")
        return Streak(run?.count ?: 0, run != null && cold, wrote, best, week)
    }

    // ----- What this phone keeps -----

    private val prefs by lazy { ParleyApp.instance.getSharedPreferences("streaks", Context.MODE_PRIVATE) }
    private val found = mutableStateMapOf<String, Streak>()
    private val lock = Mutex()
    var on by mutableStateOf(true)
        private set
    private var read = false

    fun ready() { if (!read) { read = true; on = prefs.getBoolean("on", true) } }
    fun turn(value: Boolean) { on = value; prefs.edit().putBoolean("on", value).apply() }

    /** The chat's streak as last worked out, or null when it isn't one (or streaks are off). */
    fun shown(chatId: String): Streak? { ready(); return if (on) found[chatId]?.takeIf { it.days >= FROM } else null }
    fun known(chatId: String): Streak? = found[chatId]

    private fun dayOf(ms: Long): Long = Instant.ofEpochMilli(ms).atZone(ZoneId.systemDefault()).toLocalDate().toEpochDay()

    /** Works a chat's streak out again: only what came since the last time is read. */
    suspend fun refresh(chatId: String) = lock.withLock {
        withContext(Dispatchers.IO) {
            val repo = ParleyApp.instance.repo
            val who = "${repo.me.value?.id}:$chatId"
            val kept = prefs.getString(who, null)?.split('|')
            val both = kept?.getOrNull(1)?.split(',')?.mapNotNull { it.toLongOrNull() }?.toMutableSet() ?: mutableSetOf()
            val upTo = kept?.getOrNull(0)?.toLongOrNull() ?: 0L
            val mine = HashSet<Long>()
            val theirs = HashSet<Long>()
            var before: Long? = null
            var oldest = Long.MAX_VALUE
            // Newest first, back to the last day already read (that day again, as it wasn't over), or a year at the most.
            val stop = maxOf(upTo - 1, dayOf(System.currentTimeMillis()) - 366)
            val some = if (upTo == 0L) 400L else 80L
            for (page in 0 until 60) {
                val rows = runCatching { repo.engine.messages(chatId, before, some) }.getOrDefault(emptyList())
                if (rows.isEmpty()) break
                for (m in rows) {
                    if (m.kind == "system" || m.senderId.isEmpty()) continue
                    (if (m.mine) mine else theirs) += dayOf(m.createdAt)
                }
                val first = rows.minOf { it.createdAt }
                oldest = minOf(oldest, dayOf(first))
                if (oldest < stop || rows.size < some || first == before) break
                before = first
            }
            both.removeAll { it > stop }
            both += mine.filter { it in theirs }
            val today = LocalDate.now().toEpochDay()
            prefs.edit().putString(who, "$today|" + both.sorted().joinToString(",")).apply()
            val s = of(both, today)
            withContext(Dispatchers.Main) { found[chatId] = s }
        }
    }

    internal fun put(chatId: String, s: Streak) { found[chatId] = s }
    internal fun forget() { found.clear(); prefs.edit().clear().apply(); read = false; on = true }
}
