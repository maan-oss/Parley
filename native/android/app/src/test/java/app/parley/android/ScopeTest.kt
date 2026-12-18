package app.parley.android

import app.parley.android.ai.Scope
import app.parley.android.ui.thread.Recap
import java.io.File
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import androidx.test.ext.junit.runners.AndroidJUnit4

/** What Parley AI takes typed words to be (ai/Scope.kt) against the website's (lib/assistant/scope.ts) on e2e/scope-cases.json. */
@RunWith(AndroidJUnit4::class)
@Config(sdk = [35])
class ScopeTest {
    private val doc = JSONObject(generateSequence(File("").absoluteFile) { it.parentFile }.map { File(it, "e2e/scope-cases.json") }.first { it.exists() }.readText())

    private fun subjects(key: String) = doc.getJSONArray(key).let { a -> (0 until a.length()).map { a.getJSONObject(it).let { o -> Scope.Subject(o.getString("id"), o.getString("kind"), o.getString("name")) } } }

    private val lines = doc.getJSONArray("lines").let { a -> (0 until a.length()).map { j -> a.getJSONArray(j).let { Recap.Line("m$j", it.getString(0), it.getBoolean(1), it.getString(2)) } } }

    @Test
    fun intents() {
        val chats = subjects("chats")
        val people = subjects("people")
        val cases = doc.getJSONArray("intents")
        for (i in 0 until cases.length()) {
            val c = cases.getJSONObject(i)
            val text = c.getString("text")
            val got = when (val r = Scope.intent(text, chats, people)) {
                is Scope.Intent.Hello -> "hello" to null
                is Scope.Intent.Outside -> "outside" to null
                is Scope.Intent.CatchUp -> "catchup" to r.subject?.id
                is Scope.Intent.Ask -> "ask" to r.subject?.id
            }
            assertEquals(text, c.getString("kind") to (if (c.isNull("subject")) null else c.getString("subject")), got)
        }
    }

    @Test
    fun finds() {
        val cases = doc.getJSONArray("finds")
        for (i in 0 until cases.length()) {
            val c = cases.getJSONObject(i)
            val want = c.getJSONArray("ids").let { a -> (0 until a.length()).map { a.getString(it) } }
            assertEquals(c.getString("question"), want, Scope.findLines(c.getString("question"), lines, 3).map { it.id })
        }
    }

    @Test
    fun planAsItStands() {
        // "when is dinner?" finds the plan; the change to it comes along, and the two read as one point.
        val found = Scope.findLines("when is dinner?", lines, 3)
        val asked = Recap.withChanges(found, lines)
        assertEquals(listOf("m0", "m1"), asked.map { it.id })
        val tidy = Recap.tidy(asked.map { Recap.Point(it.text, listOf(it.id)) }, lines, "Me")
        assertEquals(listOf("Mum wants everyone over for dinner on Saturday at 8pm"), tidy.map { it.text })
    }
}
