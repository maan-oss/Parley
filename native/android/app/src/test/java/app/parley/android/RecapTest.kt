package app.parley.android

import app.parley.android.ui.thread.Recap
import org.json.JSONObject
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import androidx.test.ext.junit.runners.AndroidJUnit4
import java.io.File

/** The app's summary of unread messages (Recap.kt) against the website's (lib/assistant/recap.ts) on e2e/recap-cases.json. */
@RunWith(AndroidJUnit4::class)
@Config(sdk = [35])
class RecapTest {
    @Test
    fun sameAsTheWebsite() {
        val file = generateSequence(File("").absoluteFile) { it.parentFile }.map { File(it, "e2e/recap-cases.json") }.first { it.exists() }
        val doc = JSONObject(file.readText())
        val me = doc.getString("me")
        val cases = doc.getJSONArray("cases")
        val wrong = ArrayList<String>()
        for (i in 0 until cases.length()) {
            val c = cases.getJSONObject(i)
            val raw = c.getJSONArray("lines")
            val lines = (0 until raw.length()).map { j -> raw.getJSONArray(j).let { Recap.Line("m$j", it.getString(0), it.getBoolean(1), it.getString(2)) } }
            val r = Recap.quick(lines, me)
            val want = c.getJSONArray("points").let { a -> (0 until a.length()).map { a.getString(it) } } to c.getJSONArray("asks").let { a -> (0 until a.length()).map { a.getString(it) } }
            val got = r.points.map { it.refs[0] } to r.asks.map { it.refs[0] }
            if (got != want) wrong.add("case $i\n  want $want\n  got  $got")
            // And the tidied words, as the summary shows them.
            val wantWords = c.getJSONArray("tidy").let { a -> (0 until a.length()).map { a.getString(it) } } to c.getJSONArray("tidyAsks").let { a -> (0 until a.length()).map { a.getString(it) } }
            val gotWords = Recap.tidy(r.points, lines, me).map { it.text } to Recap.tidy(r.asks, lines, me).map { it.text }
            if (gotWords != wantWords) wrong.add("case $i words\n  want $wantWords\n  got  $gotWords")
        }
        assertTrue(wrong.joinToString("\n"), wrong.isEmpty())
    }
}
