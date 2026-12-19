package app.parley.android

import app.parley.android.ai.ParleyAiNative
import app.parley.android.ui.thread.Recap
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeTrue
import org.junit.Test

/**
 * The native app's AI engine run for real, through the same JNI calls the phone makes (ParleyAiNative), with the same prompt and
 * the same reading of the answer as Summary.kt. Needs a host build of the engine (tools/native-ai/host-jni) and a model:
 *   ./gradlew testDebugUnitTest --tests app.parley.android.AiHostTest -PaiLib=<dir> -PaiModel=<gguf>
 * Skipped without them.
 */
class AiHostTest {
    private val model = System.getProperty("parley.ai.model")

    private val lines = listOf(
        Recap.Line("m0", "Ann Mehta", false, "Hey! Mum wants everyone over for dinner"),
        Recap.Line("m1", "Ann Mehta", false, "Friday at 7 at her place"),
        Recap.Line("m2", "Ann Mehta", false, "lol"),
        Recap.Line("m3", "Ann Mehta", false, "Actually she moved it to Saturday at 8pm instead"),
        Recap.Line("m4", "Ann Mehta", false, "Neha is bringing the cake"),
        Recap.Line("m5", "Ann Mehta", false, "Gift is 900 each, send it to me by Thursday"),
        Recap.Line("m6", "Ann Mehta", false, "Can you pick up Dadi on the way?"),
    )

    private fun run(handle: Long, system: String, user: String, max: Int): Pair<String, DoubleArray?> {
        val out = StringBuilder()
        val stats = ParleyAiNative.generate(
            handle, arrayOf("system".toByteArray(), "user".toByteArray()), arrayOf(system.toByteArray(), user.toByteArray()),
            max, 0.2f, 0.9f, FloatArray(0),
        ) { out.append(String(it, Charsets.UTF_8)) }
        return out.toString() to stats
    }

    @Test
    fun summarisesForReal() {
        assumeTrue(model != null && ParleyAiNative.linked)
        assertTrue(ParleyAiNative.loadBackends(ByteArray(0)) > 0)
        val handle = ParleyAiNative.load(model!!.toByteArray(), emptyArray(), 8192, 2, false, arrayOfNulls(1))
        assertTrue(handle != 0L)
        try {
            val (system, user) = Recap.buildPrompt(lines, "Ben Okafor", "English", false)
            val t0 = System.nanoTime()
            val (answer, stats) = run(handle, system, user, 320)
            val ms = (System.nanoTime() - t0) / 1e6
            val points = Recap.groundRecap(Recap.parseAnswer(answer, lines), lines, "Ben Okafor")
            println("ANSWER (${ms.toInt()} ms, prompt ${stats?.get(0)?.toInt()} tok, reply ${stats?.get(1)?.toInt()} tok):\n$answer")
            println("POINTS:\n" + points.joinToString("\n") { "- ${it.text} ${it.refs}" })
            assertTrue("a reply came back", answer.isNotBlank())
            assertTrue("it has points", points.isNotEmpty())
            val all = points.joinToString(" ") { it.text }
            assertTrue("the new time, not the old one: $all", all.contains("Saturday") && !all.contains("Friday at 7"))

            // Words outside English and emoji cross the JNI boundary whole, both ways.
            val (hi, _) = run(handle, "Repeat the user's words exactly, nothing else.", "नमस्ते 🎉 કેમ છો", 24)
            println("ECHO: $hi")
            assertTrue("no broken text: $hi", !hi.contains('\uFFFD'))

            // Stop mid-reply: it returns with what was written.
            val stopper = Thread { Thread.sleep(400); ParleyAiNative.cancel(handle) }
            stopper.start()
            val (cut, _) = run(handle, system, user, 320)
            stopper.join()
            assertTrue("stopped early: ${cut.length} vs ${answer.length}", cut.length < answer.length)
        } finally {
            ParleyAiNative.unload(handle)
        }
        assertEquals(true, ParleyAiNative.linked)
    }
}
