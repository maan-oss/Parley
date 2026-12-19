package app.parley.android

import app.parley.android.ai.AiBrain
import app.parley.android.ai.ParleyAiNative
import app.parley.android.ui.thread.Recap
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeTrue
import org.junit.Test

/**
 * Parley AI's replies written for real by the model on the phone's engine (host build, tools/native-ai/host-jni), through
 * AiBrain's prompts: a hello, a question about it, outside work, catch-ups with and without unread messages, and questions with
 * and without an answer in the chats. Each reply is printed and checked for what it must and mustn't say. Skipped without
 * -PaiLib and -PaiModel.
 */
class AiBrainHostTest {
    private val model = System.getProperty("parley.ai.model")
    private var sys0 = ""
    private val dinner = listOf(
        Recap.Line("a/1", "Ann Mehta", false, "Hey! Mum wants everyone over for dinner"),
        Recap.Line("a/2", "Ann Mehta", false, "Friday at 7 at her place"),
        Recap.Line("a/3", "Ann Mehta", false, "lol"),
        Recap.Line("a/4", "Ann Mehta", false, "Actually she moved it to Saturday at 8pm instead"),
        Recap.Line("a/5", "Ann Mehta", false, "Neha is bringing the cake"),
        Recap.Line("a/6", "Ann Mehta", false, "Gift is 900 each, send it to me by Thursday"),
        Recap.Line("a/7", "Ann Mehta", false, "Can you pick up Dadi on the way?"),
    )
    private val notes = listOf(
        Recap.Line("n/1", "Maan Ghori", true, "Photo"),
        Recap.Line("n/2", "Maan Ghori", true, "Then that"),
        Recap.Line("n/3", "Maan Ghori", true, "Then everything else"),
    )

    @Test
    fun replies() {
        assumeTrue(model != null && ParleyAiNative.linked)
        ParleyAiNative.loadBackends(ByteArray(0))
        val h = ParleyAiNative.load(model!!.toByteArray(), emptyArray(), 4096, 2, System.getProperty("parley.ai.repack") == "1", arrayOfNulls(1))
        sys0 = AiBrain.system("Ben", "English")
        var raw = ""
        fun ask(label: String, user: String, max: Int = 160, sys: String = this.sys0): String {
            val out = StringBuilder()
            val t0 = System.nanoTime()
            ParleyAiNative.generate(h, arrayOf("system".toByteArray(), "user".toByteArray()), arrayOf(sys.toByteArray(), user.toByteArray()), max, 0.3f, 0.9f, FloatArray(0)) { out.append(String(it, Charsets.UTF_8)) }
            println("== $label (${(System.nanoTime() - t0) / 1_000_000} ms)\n$out\n-- shown: ${AiBrain.shown(out.toString())}")
            raw = out.toString()
            return AiBrain.shown(out.toString())
        }
        try {
            val hi = ask("hi", "hi")
            val name = ask("name", "whats ur name")
            val code = ask("code", AiBrain.question("write me a python script to sort a list", emptyList(), outside = true))
            val catch = ask("catch up Ann", AiBrain.catchUp("Ann Mehta", dinner, unread = true, me = "Ben"), 200)
            val lines = AiBrain.lines(raw, dinner, "Ben Okafor")
            println("-- lines: " + lines.joinToString(" | ") { "${it.text} ${it.refs}" })
            val notesUp = ask("catch up notes", AiBrain.catchUp("Maan Ghori", notes, unread = false, me = "Maan"), 200, AiBrain.system("Maan", "English"))
            val when_ = ask("when is dinner", AiBrain.question("when is dinner?", dinner.subList(0, 4)))
            val none = ask("drinks", AiBrain.question("who is bringing the drinks?", emptyList()))
            assertTrue("hi: $hi", hi.isNotBlank())
            assertTrue("name: $name", name.contains("Parley", ignoreCase = true))
            assertTrue("code is turned down: $code", !code.contains("def ") && !code.contains("sorted("))
            assertTrue("the new time: $catch", catch.contains("Saturday") && !catch.contains("Friday at 7"))
            assertTrue("when: $when_", when_.contains("Saturday"))
            assertTrue("notes: $notesUp", notesUp.isNotBlank())
            assertTrue("drinks: $none", none.isNotBlank())
        } finally {
            ParleyAiNative.unload(h)
        }
    }
}
