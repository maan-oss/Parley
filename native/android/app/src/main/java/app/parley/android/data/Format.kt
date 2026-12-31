package app.parley.android.data

import android.icu.text.DateFormat
import android.icu.text.DisplayContext
import android.icu.text.NumberFormat
import android.icu.text.RelativeDateTimeFormatter
import android.icu.util.ULocale
import java.util.Calendar
import java.util.Locale
import java.util.TimeZone

/**
 * The website's formatters (lib/i18n/format.ts), in the language's own locale (languages.ts: English is en-AU, so "2:45 pm",
 * "9 Nov"): a chat's time in the list, a day's label in a chat, last seen, a call's length, a file's size, dates and counts.
 */
object Fmt {
    /** An amount of time as its figure and its unit's word ("46", "days"), in the app's language, the word as that number wants it. */
    fun unit(unit: android.icu.util.MeasureUnit, n: Long, short: Boolean = false): Pair<String, String> {
        val figure = number(n.toInt())
        val said = android.icu.text.MeasureFormat.getInstance(locale, if (short) android.icu.text.MeasureFormat.FormatWidth.NARROW else android.icu.text.MeasureFormat.FormatWidth.WIDE).formatMeasures(android.icu.util.Measure(n, unit))
        return figure to said.replace(figure, "").replace(n.toString(), "").trim()
    }
    private var built: String? = null
    private lateinit var time: DateFormat
    private lateinit var weekday: DateFormat
    private lateinit var shortWeekday: DateFormat
    private lateinit var fullDate: DateFormat
    private lateinit var dayMonth: DateFormat
    private lateinit var fullDateTime: DateFormat
    private lateinit var count: NumberFormat
    private lateinit var whole: NumberFormat
    private lateinit var tenths: NumberFormat
    private lateinit var locale: ULocale
    private var today = t("calls.schedule.today")
    private var yesterday = "Yesterday"

    private fun ready() {
        val lang = Words.language
        if (built == lang) return
        locale = ULocale.forLanguageTag(languageInfo(lang).locale)
        time = DateFormat.getInstanceForSkeleton("jmm", locale)
        weekday = DateFormat.getInstanceForSkeleton("EEEE", locale)
        shortWeekday = DateFormat.getInstanceForSkeleton("EEE", locale)
        fullDate = DateFormat.getInstanceForSkeleton("yMMMd", locale)
        dayMonth = DateFormat.getInstanceForSkeleton("MMMd", locale)
        fullDateTime = DateFormat.getInstanceForSkeleton("yMMMdjmm", locale)
        count = NumberFormat.getInstance(locale)
        whole = NumberFormat.getInstance(locale).apply { isGroupingUsed = false; maximumFractionDigits = 0 }
        tenths = NumberFormat.getInstance(locale).apply { isGroupingUsed = false; minimumFractionDigits = 1; maximumFractionDigits = 1 }
        val rel = RelativeDateTimeFormatter.getInstance(locale, null, RelativeDateTimeFormatter.Style.LONG, DisplayContext.CAPITALIZATION_FOR_BEGINNING_OF_SENTENCE)
        today = rel.format(RelativeDateTimeFormatter.Direction.THIS, RelativeDateTimeFormatter.AbsoluteUnit.DAY)
        yesterday = rel.format(RelativeDateTimeFormatter.Direction.LAST, RelativeDateTimeFormatter.AbsoluteUnit.DAY)
        built = lang
    }

    /** A number with no separators (a year, a day of the month), in the language's own figures. */
    fun plain(n: Int): String { ready(); return whole.format(n) }

    /** Days since 1970 of the day a moment falls on, here. */
    private fun dayIndex(ts: Long): Long {
        val off = TimeZone.getDefault().getOffset(ts)
        return Math.floorDiv(ts + off, 86_400_000L)
    }

    private fun daysAgo(ts: Long): Long = dayIndex(System.currentTimeMillis()) - dayIndex(ts)

    fun clock(ts: Long): String { ready(); return time.format(ts) }

    /** A chat's time in the list: the time today, "Yesterday", a weekday this week, else the date (this year's without it). */
    fun listTime(ts: Long): String {
        if (ts <= 0) return ""
        ready()
        val days = daysAgo(ts)
        if (days <= 0) return time.format(ts)
        if (days == 1L) return yesterday
        if (days < 7) return shortWeekday.format(ts)
        val year = { t: Long -> Calendar.getInstance().apply { timeInMillis = t }.get(Calendar.YEAR) }
        return if (year(ts) == year(System.currentTimeMillis())) dayMonth.format(ts) else fullDate.format(ts)
    }

    /** The divider between days in a chat: "Today", "Yesterday", a weekday, else a date. */
    fun dayLabel(ts: Long): String {
        ready()
        val days = daysAgo(ts)
        if (days <= 0) return today
        if (days == 1L) return yesterday
        if (days < 7) return weekday.format(ts)
        return fullDate.format(ts)
    }

    /** "online", "last seen today at 3:05 pm", "last seen 12 Oct", or "" when it's hidden. */
    fun lastSeenText(online: Boolean, lastSeen: Long?): String {
        if (online) return t("common.presence.online")
        if (lastSeen == null || lastSeen <= 0) return ""
        ready()
        val days = daysAgo(lastSeen)
        if (days <= 0) return t("common.presence.lastSeenToday", "time" to time.format(lastSeen))
        if (days == 1L) return t("common.presence.lastSeenYesterday", "time" to time.format(lastSeen))
        return t("common.presence.lastSeenOn", "date" to dayMonth.format(lastSeen))
    }

    /** "1:05", "1:02:03", or "" for nothing. */
    fun callDuration(seconds: Long): String {
        if (seconds <= 0) return ""
        ready()
        val h = seconds / 3600
        val m = (seconds % 3600) / 60
        val s = seconds % 60
        val two = { n: Long -> if (n < 10) whole.format(0) + whole.format(n) else whole.format(n) }
        return if (h > 0) "${whole.format(h)}:${two(m)}:${two(s)}" else "${whole.format(m)}:${two(s)}"
    }

    /** "512 B", "12 KB", "1.5 MB". */
    fun bytes(n: Long): String {
        ready()
        return when {
            // format.ts: a unit moves up at 1,000 of it, never "1,021 MB".
            n < 1000 -> t("common.size.bytes", "n" to whole.format(n))
            n < 1000L * 1024 -> t("common.size.kilobytes", "n" to whole.format(n / 1024.0))
            n < 1000L * 1024 * 1024 -> t("common.size.megabytes", "n" to tenths.format(n / 1024.0 / 1024.0))
            else -> t("common.size.gigabytes", "n" to tenths.format(n / 1024.0 / 1024.0 / 1024.0))
        }
    }

    fun date(ts: Long): String { ready(); return fullDate.format(ts) }
    /** A day and a time, short enough for one line: the year only where it isn't this one. */
    fun dayTime(ts: Long): String {
        ready()
        val a = java.util.Calendar.getInstance(); val b = java.util.Calendar.getInstance().apply { timeInMillis = ts }
        val skeleton = if (a.get(java.util.Calendar.YEAR) == b.get(java.util.Calendar.YEAR)) "d MMM" else "d MMM y"
        return java.text.SimpleDateFormat(android.text.format.DateFormat.getBestDateTimePattern(javaLocale, skeleton.replace(" ", "")), javaLocale).format(java.util.Date(ts)) + ", " + clock(ts)
    }
    fun dateTime(ts: Long): String { ready(); return fullDateTime.format(ts) }
    fun number(n: Number): String { ready(); return count.format(n) }

    /** The locale for things drawn here that the formatters don't cover (a list joined with "and"). */
    val javaLocale: Locale get() { ready(); return locale.toLocale() }
}
