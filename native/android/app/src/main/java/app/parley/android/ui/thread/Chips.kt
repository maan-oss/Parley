package app.parley.android.ui.thread

import java.util.Calendar

// Dates, times and rupee amounts in a message's words, as the website finds them (lib/chips.ts): a time opens Remind me or a
// new event, an amount opens a UPI app with it filled in. The patterns are the website's own (ChipPatterns.kt, written from
// lib/chips.ts); the reading of what they found is this file, held to the same examples (e2e/chips-cases.json, ChipsTest).

sealed class Chip {
    abstract val start: Int
    abstract val end: Int
    data class When(override val start: Int, override val end: Int, val at: Long, val time: Boolean) : Chip()
    data class Money(override val start: Int, override val end: Int, val rupees: Double, val upi: String?) : Chip()
}

private sealed class Part {
    abstract val start: Int
    abstract val end: Int
    data class Day(override val start: Int, override val end: Int, val add: Int, val weak: Boolean = false) : Part()
    data class Weekday(override val start: Int, override val end: Int, val dow: Int) : Part()
    data class Date(override val start: Int, override val end: Int, val day: Int, val month: Int, val year: Int?) : Part()
    data class Time(override val start: Int, override val end: Int, val h: Int, val m: Int, val meridiem: String?, val loose: Boolean = false, val bare: Boolean = false) : Part()
    data class DayPart(override val start: Int, override val end: Int, val part: String, val weak: Boolean = false) : Part()
}

object Chips {
    fun plainDigits(s: String): String = buildString {
        for (c in s) append(
            when (c) {
                in '०'..'९' -> '0' + (c - '०')
                in '૦'..'૯' -> '0' + (c - '૦')
                else -> c
            },
        )
    }

    private val MONTHS = listOf(
        Regex("^(jan(uary)?|जनवरी|જાન્યુઆરી)$", RegexOption.IGNORE_CASE) to 0,
        Regex("^(feb(ruary)?|फ़रवरी|फरवरी|ફેબ્રુઆરી)$", RegexOption.IGNORE_CASE) to 1,
        Regex("^(mar(ch)?|मार्च|માર્ચ)$", RegexOption.IGNORE_CASE) to 2,
        Regex("^(apr(il)?|अप्रैल|એપ્રિલ)$", RegexOption.IGNORE_CASE) to 3,
        Regex("^(may|मई|મે)$", RegexOption.IGNORE_CASE) to 4,
        Regex("^(june?|जून|જૂન)$", RegexOption.IGNORE_CASE) to 5,
        Regex("^(july?|जुलाई|જુલાઈ)$", RegexOption.IGNORE_CASE) to 6,
        Regex("^(aug(ust)?|अगस्त|ઓગસ્ટ|ઑગસ્ટ)$", RegexOption.IGNORE_CASE) to 7,
        Regex("^(sep(t(ember)?)?|सितंबर|सितम्बर|સપ્ટેમ્બર)$", RegexOption.IGNORE_CASE) to 8,
        Regex("^(oct(ober)?|अक्टूबर|अक्तूबर|ઓક્ટોબર|ઑક્ટોબર)$", RegexOption.IGNORE_CASE) to 9,
        Regex("^(nov(ember)?|नवंबर|नवम्बर|નવેમ્બર)$", RegexOption.IGNORE_CASE) to 10,
        Regex("^(dec(ember)?|दिसंबर|दिसम्बर|ડિસેમ્બર)$", RegexOption.IGNORE_CASE) to 11,
    )
    private val WEEKDAYS = listOf(
        Regex("^(sun(day)?|रविवार|इतवार|રવિવાર)", RegexOption.IGNORE_CASE) to 0,
        Regex("^(mon(day)?|सोमवार|સોમવાર)", RegexOption.IGNORE_CASE) to 1,
        Regex("^(tue(s(day)?)?|मंगलवार|મંગળવાર)", RegexOption.IGNORE_CASE) to 2,
        Regex("^(wed(nesday)?|बुधवार|બુધવાર)", RegexOption.IGNORE_CASE) to 3,
        Regex("^(thu(rs(day)?)?|गुरुवार|बृहस्पतिवार|ગુરુવાર)", RegexOption.IGNORE_CASE) to 4,
        Regex("^(fri(day)?|शुक्रवार|શુક્રવાર)", RegexOption.IGNORE_CASE) to 5,
        Regex("^(sat(urday)?|शनिवार|શનિવાર)", RegexOption.IGNORE_CASE) to 6,
    )
    private fun monthOf(w: String) = MONTHS.firstOrNull { it.first.containsMatchIn(w) }?.second ?: -1
    private fun dowOf(w: String) = WEEKDAYS.firstOrNull { it.first.containsMatchIn(w) }?.second ?: -1
    private fun num(s: String?) = s?.takeIf { it.isNotEmpty() }?.let { plainDigits(it).toIntOrNull() }

    private fun date(day: Int, month: Int, year: Int?, s: Int, e: Int): Part? {
        if (month < 0 || month > 11 || day < 1 || day > 31) return null
        if (year != null && (year < 2000 || year > 2100)) return null
        return Part.Date(s, e, day, month, year)
    }

    private fun time(h: Int, m: Int, meridiem: String?, s: Int, e: Int, loose: Boolean = false, bare: Boolean = false): Part? {
        if (if (meridiem != null) h < 1 || h > 12 else h > 23) return null
        if (m > 59) return null
        return Part.Time(s, e, h, m, meridiem, loose, bare)
    }

    private fun quarter(word: String?, h: Int, m: Int, s: Int, e: Int): Part? {
        if (h < 1 || h > 12) return null
        if (word.isNullOrEmpty()) return Part.Time(s, e, h, m, null, loose = true)
        if (Regex("साढ़े|साढे|સાડા").containsMatchIn(word)) return Part.Time(s, e, h, 30, null, loose = true)
        if (Regex("सवा|સવા").containsMatchIn(word)) return Part.Time(s, e, h, 15, null, loose = true)
        return Part.Time(s, e, if (h == 1) 12 else h - 1, 45, null, loose = true)
    }

    private fun read(id: String, g: List<String>, s: Int, e: Int): Part? = when (id) {
        "dayAfter" -> Part.Day(s, e, 2)
        "tomorrow", "guTomorrow" -> Part.Day(s, e, 1)
        "tonight" -> Part.DayPart(s, e, "night")
        "today", "hiToday", "guToday" -> Part.Day(s, e, 0, weak = true)
        "hiKal", "guKale" -> Part.Day(s, e, 1, weak = true)
        "hiParson", "guParam" -> Part.Day(s, e, 2, weak = true)
        "weekday", "weekdayShort" -> dowOf(g[2]).takeIf { it >= 0 }?.let { Part.Weekday(s, e, it) }
        "dayMonth" -> date(num(g[1]) ?: 0, monthOf(g[2]), num(g[3]), s, e)
        "monthDay" -> date(num(g[2]) ?: 0, monthOf(g[1]), num(g[3]), s, e)
        "slashDate" -> {
            val hasYear = g[3].isNotEmpty()
            if (hasYear || (g[0].contains('/') && (g[1] + g[2]).length >= 3)) {
                val y = if (hasYear) (if (g[3].length == 2) 2000 + g[3].toInt() else g[3].toInt()) else null
                date(g[1].toInt(), g[2].toInt() - 1, y, s, e)
            } else null
        }
        "meridiem" -> time(g[1].toInt(), num(g[2]) ?: 0, if (g[3].contains('p', true)) "pm" else "am", s, e)
        "colon" -> time(g[1].toInt(), g[2].toInt(), null, s, e, loose = g[1].length == 1, bare = g[1].length == 1)
        "oclock" -> time(g[1].toInt(), 0, null, s, e, loose = true)
        "atHour" -> time(g[1].toInt(), num(g[2]) ?: 0, null, s, e, loose = !g[1].startsWith("0"))
        "noon" -> time(12, 0, "pm", s, e)
        "midnight" -> time(0, 0, "am", s, e)
        "hiBaje", "guVagye" -> quarter(g[1], num(g[2]) ?: 0, num(g[3]) ?: 0, s, e)
        "hiQuarter", "guQuarter" -> quarter(g[1], num(g[2]) ?: 0, 0, s, e)
        "hiMorning", "bareMorning" -> Part.DayPart(s, e, "morning", weak = true)
        "hiNoon", "bareAfternoon" -> Part.DayPart(s, e, "noon", weak = true)
        "hiEvening", "bareEvening" -> Part.DayPart(s, e, "evening", weak = true)
        "hiNight", "bareNight" -> Part.DayPart(s, e, "night", weak = true)
        "enMorning" -> Part.DayPart(s, e, "morning")
        "enAfternoon" -> Part.DayPart(s, e, "noon")
        "enEvening" -> Part.DayPart(s, e, "evening")
        else -> null
    }

    private fun parts(text: String): List<Part> {
        val found = ArrayList<Part>()
        for ((id, re) in ChipPatterns.rules) {
            for (m in re.findAll(text)) {
                val groups = m.groups.map { it?.value ?: "" }
                read(id, groups, m.range.first, m.range.last + 1)?.let { found.add(it) }
            }
        }
        found.sortWith(compareBy<Part> { it.start }.thenByDescending { it.end })
        val kept = ArrayList<Part>()
        for (p in found) {
            val last = kept.lastOrNull()
            if (last != null && p.start < last.end) continue
            kept.add(p)
        }
        return kept
    }

    private fun shields(text: String): List<IntRange> = Regex("""(https?://\S+|\S+@\S+)""").findAll(text).map { it.range.first until it.range.last + 1 }.toList()

    private val SCALES = mapOf("k" to 1e3, "thousand" to 1e3, "हज़ार" to 1e3, "हजार" to 1e3, "હજાર" to 1e3, "lakh" to 1e5, "lakhs" to 1e5, "lac" to 1e5, "lacs" to 1e5, "लाख" to 1e5, "લાખ" to 1e5, "crore" to 1e7, "crores" to 1e7, "cr" to 1e7, "करोड़" to 1e7, "કરોડ" to 1e7)

    private fun money(text: String): List<Chip.Money> {
        val upi = ChipPatterns.upi.find(text)?.groupValues?.get(1)
        val out = ArrayList<Chip.Money>()
        for (re in ChipPatterns.money) {
            for (m in re.findAll(text)) {
                val g = m.groups
                val whole = plainDigits(g[1]?.value ?: continue).replace(",", "").toDoubleOrNull() ?: continue
                val cents = g[2]?.value?.let { plainDigits(it).padEnd(2, '0').toDouble() / 100 } ?: 0.0
                val scale = (if (g.size > 3) g[3] else null)?.value?.let { SCALES[it.lowercase()] ?: 1.0 } ?: 1.0
                val rupees = Math.round((whole + cents) * scale * 100) / 100.0
                if (rupees <= 0 || rupees > 1e7) continue
                out.add(Chip.Money(m.range.first, m.range.last + 1, rupees, upi))
            }
        }
        return out
    }

    private const val DAY = 86_400_000L
    private val PART_HOUR = mapOf("morning" to 9, "noon" to 13, "evening" to 18, "night" to 20)

    private fun hourOf(t: Part.Time, part: String?): Int {
        if (t.meridiem == "am") return t.h % 12
        if (t.meridiem == "pm") return t.h % 12 + 12
        if (t.h > 12 || t.h == 0) return t.h
        return when (part) {
            "morning" -> t.h % 12
            "noon" -> if (t.h == 12) 12 else if (t.h < 6) t.h + 12 else t.h
            "evening" -> t.h % 12 + 12
            "night" -> if (t.h in 6..11) t.h + 12 else if (t.h == 12) 0 else t.h
            else -> if (!t.loose) t.h else if (t.h in 1..7) t.h + 12 else t.h
        }
    }

    private fun cal(at: Long) = Calendar.getInstance().apply { timeInMillis = at }

    private fun whenOf(group: List<Part>, sent: Long): Pair<Long, Boolean>? {
        val day = group.filterIsInstance<Part.Day>().firstOrNull()
        val weekday = group.filterIsInstance<Part.Weekday>().firstOrNull()
        val dated = group.filterIsInstance<Part.Date>().firstOrNull()
        val t = group.filterIsInstance<Part.Time>().firstOrNull()
        val said = group.filterIsInstance<Part.DayPart>().firstOrNull()
        val part = said?.part
        val hasDay = day != null || weekday != null || dated != null
        if (t == null && !hasDay && (said == null || said.weak)) return null
        if (t == null && day?.weak == true && part == null) return null
        if (t?.bare == true && !hasDay && part == null) return null
        val base = cal(sent).apply { set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }
        val d = base.clone() as Calendar
        when {
            dated != null -> {
                d.set(dated.year ?: base.get(Calendar.YEAR), dated.month, 1)
                if (dated.day > d.getActualMaximum(Calendar.DAY_OF_MONTH)) return null
                d.set(Calendar.DAY_OF_MONTH, dated.day)
                if (dated.year == null && d.before(base)) d.add(Calendar.YEAR, 1)
            }
            weekday != null -> {
                var ahead = (weekday.dow - (base.get(Calendar.DAY_OF_WEEK) - 1) + 7) % 7
                if (ahead == 0) ahead = 7
                d.add(Calendar.DAY_OF_MONTH, ahead)
            }
            day != null -> d.add(Calendar.DAY_OF_MONTH, day.add)
        }
        if (t == null) {
            if (part == null) return d.timeInMillis to false
            d.set(Calendar.HOUR_OF_DAY, PART_HOUR.getValue(part))
            return d.timeInMillis to true
        }
        d.set(Calendar.HOUR_OF_DAY, hourOf(t, part))
        d.set(Calendar.MINUTE, t.m)
        if (!hasDay && part == null && t.loose && t.meridiem == null && t.h in 8..11 && d.timeInMillis <= sent) d.set(Calendar.HOUR_OF_DAY, t.h + 12)
        var at = d.timeInMillis
        if (!hasDay && at <= sent) at += DAY
        return at to true
    }

    private fun isDay(p: Part) = p is Part.Day || p is Part.Weekday || p is Part.Date

    fun find(text: String, sent: Long): List<Chip> {
        if (text.isEmpty() || text.length > 4000) return emptyList()
        val shields = shields(text)
        fun outside(s: Int, e: Int) = shields.none { s < it.last + 1 && e > it.first }
        val coins = money(text).filter { outside(it.start, it.end) }
        fun taken(s: Int, e: Int) = coins.any { s < it.end && e > it.start }
        val found = parts(text).filter { outside(it.start, it.end) && !taken(it.start, it.end) }
        val groups = ArrayList<MutableList<Part>>()
        for (p in found) {
            val g = groups.lastOrNull()
            val last = g?.lastOrNull()
            if (g != null && last != null && ChipPatterns.join.matches(text.substring(last.end, p.start)) && g.none { q -> q::class == p::class || (isDay(q) && isDay(p)) }) g.add(p)
            else groups.add(mutableListOf(p))
        }
        val chips = ArrayList<Chip>(coins)
        for (g in groups) {
            val w = whenOf(g, sent) ?: continue
            chips.add(Chip.When(g.first().start, g.last().end, w.first, w.second))
        }
        return chips.sortedBy { it.start }
    }
}
