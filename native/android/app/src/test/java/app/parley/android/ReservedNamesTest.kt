package app.parley.android

import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.data.ReservedNames
import java.io.File
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config

/** Names kept for Parley (ReservedNames.kt) against the website's (lib/reserved-names.ts) on e2e/reserved-names.json. */
@RunWith(AndroidJUnit4::class)
@Config(sdk = [35])
class ReservedNamesTest {
    @Test
    fun sameAsTheWebsite() {
        val doc = JSONObject(generateSequence(File("").absoluteFile) { it.parentFile }.map { File(it, "e2e/reserved-names.json") }.first { it.exists() }.readText())
        for ((key, want) in listOf("reserved" to true, "allowed" to false)) {
            val a = doc.getJSONArray(key)
            for (i in 0 until a.length()) assertEquals(a.getString(i), want, ReservedNames.reserved(a.getString(i)))
        }
    }
}
