package app.parley.android.data

import org.json.JSONObject
import java.util.Calendar

private const val DAY = 86_400_000L
private const val HOUR = 3_600_000L

/** Midnight of the day a moment falls on, here. */
fun dayOf(at: Long): Long = Calendar.getInstance().apply { timeInMillis = at; set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis

/** Days on from a moment, counted on the calendar rather than in hours, so the time of day holds when the clocks change. */
fun addDays(at: Long, n: Int): Long = Calendar.getInstance().apply { timeInMillis = at; add(Calendar.DATE, n) }.timeInMillis

/**
 * When an event is on (lib/events.ts): its first start, its end (0 for none), how it repeats ("daily", "weekly", "monthly", "yearly" or
 * ""), and whether it is for the whole day. A birthday on the 5th is on the 5th everywhere, so such a day is kept by its date where
 * its maker is ([tz]).
 */
class EventTimes(at: Long, endsAt: Long, val repeat: String, val allDay: Boolean = false, tz: String = "") {
    // One that repeats keeps its time where its maker is: nine every Monday in Sydney is nine there all year, whatever the clocks do here.
    private val zone: java.time.ZoneId = if (allDay || tz.isEmpty()) java.time.ZoneId.systemDefault() else runCatching { java.time.ZoneId.of(tz) }.getOrDefault(java.time.ZoneId.systemDefault())
    private val days = if (allDay && endsAt > at) maxOf(1, Math.round((endsAt - at).toDouble() / DAY).toInt()) else 1
    val startsAt: Long = if (allDay && tz.isNotEmpty() && tz != java.util.TimeZone.getDefault().id) runCatching {
        java.time.Instant.ofEpochMilli(at).atZone(java.time.ZoneId.of(tz)).toLocalDate().atStartOfDay(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli()
    }.getOrDefault(at) else at
    /** The length of one time: to its end, or an hour when it has none. */
    val length: Long = if (allDay) days * DAY else if (endsAt > at) endsAt - at else HOUR

    fun endOf(start: Long): Long = if (allDay) addDays(start, days) else start + length

    private fun occurrence(n: Int): Long {
        if (repeat.isEmpty() || n == 0) return startsAt
        // (A month without that day has it on its last one.)
        val first = java.time.Instant.ofEpochMilli(startsAt).atZone(zone)
        return when (repeat) { "daily" -> first.plusDays(n.toLong()); "weekly" -> first.plusWeeks(n.toLong()); "yearly" -> first.plusYears(n.toLong()); else -> first.plusMonths(n.toLong()) }.toInstant().toEpochMilli()
    }

    /** The first time that ends after a moment, by its number: a rough jump close to it, then a step or two. */
    private fun firstAfter(from: Long): Int {
        val step = when (repeat) { "daily" -> DAY; "weekly" -> 7 * DAY; "yearly" -> 366 * DAY; else -> 31 * DAY }
        var n = if (from > startsAt) maxOf(0, ((from - startsAt) / step).toInt() - 1) else 0
        while (endOf(occurrence(n)) <= from && n < 50_000) n++
        return n
    }

    /** When it next starts: its start, or for one that repeats, the first time that hasn't ended yet. */
    fun next(now: Long): Long = if (repeat.isEmpty()) startsAt else occurrence(firstAfter(now))

    /** Over: it has ended and doesn't repeat. */
    fun past(now: Long): Boolean = repeat.isEmpty() && endOf(startsAt) < now

    /** Every time it is on between two moments, soonest first. */
    fun between(from: Long, to: Long): List<Pair<Long, Long>> {
        val out = ArrayList<Pair<Long, Long>>()
        var n = if (repeat.isEmpty()) 0 else firstAfter(from)
        while (out.size < 400) {
            val start = occurrence(n++)
            if (start >= to) break
            val end = endOf(start)
            if (end > from) out += start to end
            if (repeat.isEmpty()) break
        }
        return out
    }

    companion object {
        fun of(meta: JSONObject) = EventTimes(meta.optLong("startsAt"), meta.optLong("eventEnds"), meta.optString("repeat"), meta.optBoolean("allDay"), meta.optString("tz"))
    }
}
