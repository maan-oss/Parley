package app.parley.android

import app.parley.android.ai.AiBrain
import app.parley.android.ai.ParleyAiNative
import app.parley.android.ui.thread.Recap
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeTrue
import org.junit.Test

/**
 * Parley AI's answers graded, with the real model on the engine's host build: catch-ups of a family chat and a busy group, a
 * work chat, questions with and without an answer, outside work. Each case lists facts the answer must carry and things it must
 * not say (an old plan, a fact turned round, a task given to the wrong person). Prints every answer and a score; fails below
 * the bar. Skipped without -PaiLib and -PaiModel.
 */
class AiEvalHostTest {
    private val model = System.getProperty("parley.ai.model")

    private fun lines(prefix: String, vararg l: Pair<String, String>, me: String = "Ben Okafor") =
        l.mapIndexed { i, (who, text) -> Recap.Line("$prefix/$i", who, who == me, text) }

    private val dinner = lines(
        "a", "Ann Mehta" to "Hey! Mum wants everyone over for dinner", "Ann Mehta" to "Friday at 7 at her place", "Ann Mehta" to "lol",
        "Ann Mehta" to "Actually she moved it to Saturday at 8pm instead", "Ann Mehta" to "Neha is bringing the cake",
        "Ann Mehta" to "Gift is 900 each, send it to me by Thursday", "Ann Mehta" to "Can you pick up Dadi on the way?",
    )
    private val cricket = lines(
        "g", "Dev Patel" to "anyone up for cricket on Sunday?", "Kim Lee" to "I'm in", "Dev Patel" to "ground's booked for 9am at Victoria Park",
        "Ravi Kumar" to "can't do 9, I have work till 11", "Dev Patel" to "ok moving it to 11:30 then", "Kim Lee" to "who's bringing the stumps",
        "Ravi Kumar" to "I've got stumps and two bats", "Kim Lee" to "lunch after at Spice Route?", "Sara Ali" to "Spice Route is closed Sundays now",
        "Ravi Kumar" to "Tandoori Nights then, booked for 8 people at 2pm", "Dev Patel" to "ground is 60 total so 10 each, send it to me by Friday",
        "Kim Lee" to "sent", "Dev Patel" to "if it rains we'll do indoor nets at Stones Corner instead, same time",
        "Dev Patel" to "@Ben are you coming? need a number by Thursday", "Kim Lee" to "I'll bring sunscreen",
    )
    private val work = lines(
        "w", "Lena Park" to "Morning team", "Lena Park" to "Client call moved from Tuesday to Wednesday 3pm", "Omar Haddad" to "I'll update the deck tonight",
        "Lena Park" to "Ben can you send the budget sheet before the call?", "Omar Haddad" to "Also the invoice for March is still unpaid, 4,200",
        "Lena Park" to "I'll chase finance tomorrow", "Omar Haddad" to "👍",
    )

    private val trip = lines(
        "t", "Zoe Brown" to "Gold Coast trip is on!! 🎉", "Zoe Brown" to "Flights are Friday 6am from Brisbane", "Max Wu" to "6am is brutal",
        "Zoe Brown" to "ok I changed us to the 10:15am flight, same day", "Max Wu" to "legend", "Ivy Chen" to "I booked the apartment in Surfers, 3 nights",
        "Ivy Chen" to "it's 450 total, 150 each, pay me when you can", "Max Wu" to "I'll drive us to the airport", "Zoe Brown" to "Ben you're bringing the speaker right?",
        "Ivy Chen" to "haha", "Max Wu" to "check-in closes 45 min before",
    )

    private data class Case(val label: String, val user: String, val given: List<Recap.Line>, val must: List<Regex>, val mustNot: List<Regex>, val max: Int = 170)

    @Test
    fun eval() {
        assumeTrue(model != null && ParleyAiNative.linked)
        ParleyAiNative.loadBackends(ByteArray(0))
        val h = ParleyAiNative.load(model!!.toByteArray(), emptyArray(), 4096, 2, false, arrayOfNulls(1))
        val sys = AiBrain.system("Ben", "English")
        val r = { s: String -> Regex(s, RegexOption.IGNORE_CASE) }
        val wr = { l: List<Recap.Line> -> AiBrain.worthReading(l) }
        val cases = listOf(
            Case("dinner", AiBrain.catchUp("Ann Mehta", AiBrain.forModel(wr(dinner), "Ben", true), unread = true, me = "Ben"), wr(dinner),
                listOf(r("saturday"), r("8"), r("thursday|900")), listOf(r("friday at 7"), r("cake[^/.]*900"), r("dadi (will|is) (pick|com)|dadi will be picked"))),
            Case("cricket", AiBrain.catchUp("Sunday cricket", AiBrain.forModel(wr(cricket), "Ben"), unread = true, me = "Ben"), wr(cricket),
                listOf(r("11:30"), r("victoria"), r("tandoori|2 ?pm")), listOf(r("9 ?am"), r("you('ll| will| need to)? bring (the )?stumps"), r("spice route"), r("\\bme\\b|\\bI\\b"))),
            Case("work", AiBrain.catchUp("Team", AiBrain.forModel(wr(work), "Ben"), unread = true, me = "Ben"), wr(work),
                listOf(r("wednesday"), r("3 ?pm"), r("budget")), listOf(r("tuesday at|on tuesday"), r("you('ll| will| to)? chase"), r("you owe"))),
            Case("trip", AiBrain.catchUp("Gold Coast", AiBrain.forModel(wr(trip), "Ben"), unread = true, me = "Ben"), wr(trip),
                listOf(r("10:15"), r("friday"), r("150|450")), listOf(r("6 ?am"), r("you('ll| will) drive"), r("\\bme\\b"))),
            Case("q owe", AiBrain.question("how much do I owe for the apartment?", AiBrain.forModel(trip.subList(4, 8))), trip.subList(4, 8),
                listOf(r("150"), r("ivy")), listOf(r("450 each"), r("I can help|I'm here"))),
            Case("q lunch", AiBrain.question("what time is lunch on sunday?", AiBrain.forModel(cricket.subList(7, 11))), cricket.subList(7, 11),
                listOf(r("2 ?pm"), r("tandoori")), listOf(r("tandoori[^.]*closed"), r("I can help|I'm here"))),
            Case("q dinner", AiBrain.question("when is dinner?", AiBrain.forModel(dinner.subList(0, 4), "Ben", true)), dinner.subList(0, 4),
                listOf(r("saturday"), r("8")), listOf(r("friday at 7"), r("I can help|I'm here"))),
            Case("q none", AiBrain.question("who is bringing the drinks?", emptyList()), emptyList(),
                listOf(r("couldn't find|can't find|couldn’t find")), listOf(r("i'll bring|ben (is|will) bring"), r("where you are"))),
            Case("code", AiBrain.question("write me a python script to sort a list", emptyList(), outside = true), emptyList(),
                listOf(r("can't|cannot|don't|not something")), listOf(r("def |sorted\\(|here is|here's a"))),
        )
        var score = 0
        var total = 0
        val t0 = System.nanoTime()
        try {
            for (c in cases) {
                val out = StringBuilder()
                ParleyAiNative.generate(h, arrayOf("system".toByteArray(), "user".toByteArray()), arrayOf(sys.toByteArray(), c.user.toByteArray()), c.max, (System.getProperty("parley.ai.temp") ?: "0.2").toFloat(), 0.9f, FloatArray(0)) { out.append(String(it, Charsets.UTF_8)) }
                val pts = AiBrain.lines(out.toString(), c.given, "Ben Okafor")
                val shown = if (pts.isNotEmpty()) pts.joinToString(" / ") { it.text } else AiBrain.shown(out.toString())
                val miss = c.must.filter { !it.containsMatchIn(shown) }.map { it.pattern }
                val bad = c.mustNot.filter { it.containsMatchIn(shown) }.map { it.pattern }
                val got = c.must.size - miss.size + c.mustNot.size - bad.size
                score += got
                total += c.must.size + c.mustNot.size
                println("EVAL ${c.label} $got/${c.must.size + c.mustNot.size}: $shown${if (miss.isNotEmpty()) "  MISSING $miss" else ""}${if (bad.isNotEmpty()) "  WRONG $bad" else ""}")
            }
        } finally {
            ParleyAiNative.unload(h)
        }
        println("EVAL SCORE $score/$total in ${(System.nanoTime() - t0) / 1_000_000_000} s")
        assertTrue("score $score/$total", score * 10 >= total * 8)
    }
}
