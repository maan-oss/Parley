package app.parley.android

import app.parley.android.ai.AiBrain
import app.parley.android.ai.ParleyAiNative
import app.parley.android.ui.thread.Recap
import org.junit.Assume.assumeTrue
import org.junit.Test

/**
 * How long Parley AI takes, on the engine's host build with the real model: a catch-up on a busy group chat (40 messages),
 * asked twice, and a question after it. Prints prompt and reply tokens and times. Skipped without -PaiLib and -PaiModel.
 * -Pai.repack=1 loads the weights repacked for the processor.
 */
class AiSpeedHostTest {
    private val model = System.getProperty("parley.ai.model")

    private val group = listOf(
        "Priya Shah" to "morning all", "Dev Patel" to "anyone up for cricket on Sunday?", "Priya Shah" to "depends on the weather tbh",
        "Kim Lee" to "I'm in", "Dev Patel" to "ground's booked for 9am at Victoria Park", "Ravi Kumar" to "can't do 9, I have work till 11",
        "Dev Patel" to "ok moving it to 11:30 then", "Priya Shah" to "11:30 works", "Kim Lee" to "who's bringing the stumps",
        "Ravi Kumar" to "I've got stumps and two bats", "Dev Patel" to "legend", "Sara Ali" to "can I bring my brother? he's 15",
        "Dev Patel" to "yeah sure the more the better", "Priya Shah" to "lol", "Kim Lee" to "also lunch after? the Indian place on Main St?",
        "Sara Ali" to "Spice Route? they're closed Sundays now", "Kim Lee" to "oh no", "Ravi Kumar" to "Tandoori Nights then, booking for 8 people at 2pm",
        "Dev Patel" to "perfect", "Priya Shah" to "how much is the ground", "Dev Patel" to "60 total so 10 each, send it to me by Friday",
        "Kim Lee" to "sent", "Sara Ali" to "sent!", "Priya Shah" to "will send tonight", "Ravi Kumar" to "haha", "Dev Patel" to "Ravi you still owe from last time too",
        "Ravi Kumar" to "ok ok sending 20", "Kim Lee" to "is it going to rain? forecast says 60%",
        "Dev Patel" to "if it rains we'll do indoor nets at Stones Corner instead, same time", "Priya Shah" to "good plan",
        "Sara Ali" to "my brother says thanks", "Kim Lee" to "👍", "Dev Patel" to "@Ben are you coming? need a number by Thursday",
        "Priya Shah" to "Ben please reply lol", "Ravi Kumar" to "also can someone bring sunscreen", "Kim Lee" to "I'll bring it",
        "Dev Patel" to "ok final: Sunday 11:30 Victoria Park, lunch Tandoori Nights 2pm", "Sara Ali" to "see you all there",
        "Priya Shah" to "can't wait", "Kim Lee" to "🏏",
    ).mapIndexed { i, (who, text) -> Recap.Line("g/$i", who, false, text) }

    @Test
    fun speed() {
        assumeTrue(model != null && ParleyAiNative.linked)
        ParleyAiNative.loadBackends(ByteArray(0))
        val t0 = System.nanoTime()
        val h = ParleyAiNative.load(model!!.toByteArray(), emptyArray(), 4096, 2, System.getProperty("parley.ai.repack") == "1", arrayOfNulls(1))
        println("LOAD ${(System.nanoTime() - t0) / 1_000_000} ms")
        val sys = AiBrain.system("Ben", "English")
        fun run(label: String, user: String, max: Int) {
            val out = StringBuilder()
            var first = 0L
            val s = System.nanoTime()
            val st = ParleyAiNative.generate(h, arrayOf("system".toByteArray(), "user".toByteArray()), arrayOf(sys.toByteArray(), user.toByteArray()), max, 0.3f, 0.9f, FloatArray(0)) {
                if (first == 0L) first = System.nanoTime()
                out.append(String(it, Charsets.UTF_8))
            }!!
            val total = (System.nanoTime() - s) / 1_000_000
            println("SPEED $label: prompt ${st[0].toInt()} tok in ${st[2].toInt()} ms (${"%.1f".format(st[0] / st[2] * 1000)}/s), reply ${st[1].toInt()} tok in ${st[3].toInt()} ms (${"%.1f".format(st[1] / st[3] * 1000)}/s), first words ${(first - s) / 1_000_000} ms, total $total ms")
            println("ANSWER $label: ${out.toString().replace("\n", " / ")}")
        }
        try {
            run("catch-up 1", AiBrain.catchUp("Sunday cricket", AiBrain.worthReading(group), unread = true, me = "Ben"), 170)
            run("catch-up 2", AiBrain.catchUp("Sunday cricket", AiBrain.worthReading(group), unread = true, me = "Ben"), 170)
            run("question", AiBrain.question("what time is lunch?", group.subList(14, 22)), 160)
        } finally {
            ParleyAiNative.unload(h)
        }
    }
}
