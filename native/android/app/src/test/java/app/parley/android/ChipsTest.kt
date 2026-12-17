package app.parley.android

import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.ui.thread.Chip
import app.parley.android.ui.thread.Chips
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import java.io.File
import java.util.Calendar
import java.util.TimeZone

/** The app's chips (Chips.kt) against the website's fifty examples (e2e/chips-cases.json), in India's time zone as there. */
@RunWith(AndroidJUnit4::class)
@Config(sdk = [35])
class ChipsTest {
    @Test
    fun sameAsTheWebsite() {
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Kolkata"))
        val file = generateSequence(File("").absoluteFile) { it.parentFile }.map { File(it, "e2e/chips-cases.json") }.first { it.exists() }
        val doc = JSONObject(file.readText())
        val s = doc.getJSONArray("sent")
        val sent = Calendar.getInstance().apply { set(s.getInt(0), s.getInt(1) - 1, s.getInt(2), s.getInt(3), s.getInt(4), 0); set(Calendar.MILLISECOND, 0) }.timeInMillis
        val cases = doc.getJSONArray("cases")
        val wrong = ArrayList<String>()
        for (i in 0 until cases.length()) {
            val c = cases.getJSONArray(i)
            val text = c.getString(0)
            val want = (0 until c.getJSONArray(1).length()).map { c.getJSONArray(1).getString(it) }
            val got = Chips.find(text, sent).map { say(text, it) }
            if (got != want) wrong.add("$text\n  want $want\n  got  $got")
        }
        assertEquals(wrong.joinToString("\n"), 0, wrong.size)
    }

    private fun pad(n: Int) = n.toString().padStart(2, '0')
    private fun say(text: String, c: Chip): String {
        val words = text.substring(c.start, c.end)
        return when (c) {
            is Chip.Money -> {
                val r = if (c.rupees == Math.floor(c.rupees)) c.rupees.toLong().toString() else c.rupees.toString()
                "₹$r${c.upi?.let { " to $it" } ?: ""} \"$words\""
            }
            is Chip.When -> {
                val t = Calendar.getInstance().apply { timeInMillis = c.at }
                "${t.get(Calendar.YEAR)}-${pad(t.get(Calendar.MONTH) + 1)}-${pad(t.get(Calendar.DAY_OF_MONTH))}${if (c.time) " ${pad(t.get(Calendar.HOUR_OF_DAY))}:${pad(t.get(Calendar.MINUTE))}" else ""} \"$words\""
            }
        }
    }
}
