package app.parley.android

import app.parley.android.data.LinkCheck
import org.junit.Assert.assertEquals
import org.junit.Test

/** The app's reading of a link's address gives the website's answers (link-cases.txt is written from lib/link-check.ts). */
class LinkCheckTest {
    @Test
    fun sameAsTheWebsite() {
        val cases = javaClass.getResource("/link-cases.txt")!!.readText().removeSuffix("\n").lines()
        val wrong = cases.mapNotNull { line ->
            val (url, level, signs) = line.split("\t")
            val s = LinkCheck.signals(url)
            val got = LinkCheck.verdict(s) + " " + s.joinToString(",") { "${it.code}:${it.weight}:${it.brand}" }
            if (got == "$level $signs") null else "$url: website $level $signs, app $got"
        }
        assertEquals("", wrong.joinToString("\n"))
    }
}
