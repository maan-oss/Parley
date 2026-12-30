package app.parley.android

import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.ui.chats.InviteRead
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import java.io.File
import java.time.LocalDateTime
import java.time.ZoneId

/** An event described in a line, read as the website reads it (e2e/invite-words-cases.json). */
@RunWith(AndroidJUnit4::class)
@Config(sdk = [35])
class InviteReadTest {
    @Test
    fun sameAsTheWebsite() {
        val doc = JSONObject(generateSequence(File("").absoluteFile) { it.parentFile }.map { File(it, "e2e/invite-words-cases.json") }.first { it.exists() }.readText())
        fun at(s: String) = LocalDateTime.parse(s).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
        val cases = doc.getJSONArray("cases")
        val wrong = (0 until cases.length()).map { cases.getJSONObject(it) }.mapNotNull { c ->
            val g = InviteRead.read(c.getString("say"), at(doc.getString("now")))!!
            val want = listOf(c.getString("title"), c.optString("start").takeIf { it.isNotEmpty() }?.let(::at), c.optString("place").takeIf { it.isNotEmpty() }, c.getInt("scene"))
            val got = listOf(g.title, g.start, g.place, g.cover - 52)
            if (want == got) null else "${c.getString("say")}\n  want $want\n  got  $got"
        }
        assertEquals(wrong.joinToString("\n"), 0, wrong.size)
    }
}
