package app.parley.android

import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeUp
import android.graphics.Bitmap
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.data.Sim
import app.parley.android.data.SimCheck
import app.parley.android.data.Sims
import app.parley.android.ui.AppRoot
import app.parley.android.ui.theme.ParleyTheme
import com.github.takahirom.roborazzi.captureRoboImage
import kotlinx.coroutines.runBlocking
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.util.UUID

/** India's SIM rule on the phone (data/SimCheck.kt), against the test server: making the account, the daily look, the three days. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class SimShots {
    @get:Rule val compose = createComposeRule()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val jio = Sim("4", 0, false, "Jio")
    private val airtel = Sim("7", 1, true, "Airtel")
    private val pw = "Correct horse 7 battery!"
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/$name.png")
    private fun settle(ms: Long = 900) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(12); org.robolectric.shadows.ShadowLooper.idleMainLooper() } }
    private fun until(what: String, ok: () -> Boolean) { val end = System.currentTimeMillis() + 25_000; while (System.currentTimeMillis() < end) { if (ok()) return; settle(100) }; error("timed out: $what") }
    private fun seen(s: String) = compose.onAllNodesWithText(s).fetchSemanticsNodes().isNotEmpty()
    private val prefs get() = ParleyApp.instance.getSharedPreferences("sim-check", android.content.Context.MODE_PRIVATE)

    private fun make(number: String, sim: String?) = runBlocking {
        val input = JSONObject().put("name", "Asha Patel").put("handle", "asha" + UUID.randomUUID().toString().take(7)).put("password", pw).put("phone", number).put("birthDate", "1994-03-14").put("language", "en").put("region", "IN").put("took", 9000)
        if (sim != null) input.put("sim", sim)
        ParleyApp.instance.repo.signInAction("signUp", JSONArray().put(input))
    }
    private fun indian() = "+919" + (100_000_000..999_999_999).random()

    @org.junit.After fun off() { Sims.standIn = null; SimCheck.forget(ParleyApp.instance) }

    /** The server makes no account with an Indian number unless the app names its SIM. */
    @Test @Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
    fun serverAsks() {
        val e = make(indian(), null).exceptionOrNull() as uniffi.parley_core.EngineException.Failed
        check(e.code == "auth.simNeeded") { "refused with ${e.code}" }
        check(make(indian(), "4").isSuccess) { "made with its SIM" }
    }

    /** The step at sign-up: not allowed yet, two SIMs to pick from, one that says another number left out. */
    @Test @Config(sdk = [35], qualifiers = "en-rIN-w393dp-h852dp-xxhdpi")
    fun signUpStep() {
        var allowed: List<Sim>? = null
        Sims.standIn = { allowed }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle()
        compose.onNodeWithText("Create account").performClick()
        settle()
        compose.onAllNodes(hasSetTextAction()).onFirst().performTextInput("9876543210")
        settle()
        compose.onNodeWithText("Next").performClick()
        until("the phone permission is asked for") { seen("Parley needs phone access to see which SIM is in this phone. Allow it, then try again.") }
        settle()
        shot("900-sim-allow")
        allowed = listOf(jio, airtel, Sim("9", 2, false, "Vi", "919000000001"))
        compose.onAllNodesWithText("Allow phone access").let { it[it.fetchSemanticsNodes().lastIndex] }.performClick()
        until("the SIMs are listed") { seen("Jio") && seen("Airtel") }
        check(!seen("Vi")) { "a SIM with another number is left out" }
        settle()
        shot("901-sim-pick")
        compose.onNodeWithText("Airtel").performClick()
        settle()
        shot("902-sim-picked")
        compose.onNodeWithText("Next").performClick()
        until("on to the birthday") { seen("When’s your birthday?") }
    }

    /** One SIM: tied without a question. Gone: a line over the chats, then after three days the cover; back, or moved with the password, and it is clear. */
    @Test @Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
    fun theDailyLook() {
        var here = listOf(jio)
        Sims.standIn = { here }
        check(make(indian(), null).isFailure)
        val number = indian()
        check(make(number, "4").isSuccess)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        runBlocking { SimCheck.look(fresh = true) }
        check(SimCheck.need == null) { "its SIM is here: ${SimCheck.need}" }
        here = emptyList()
        runBlocking { SimCheck.look(fresh = true) }
        check(SimCheck.need == SimCheck.Need.Missing && !SimCheck.covered) { "missing, and not covered yet" }
        until("said over the chats") { seen("Put your SIM back in this phone") }
        check(SimCheck.endsAt - System.currentTimeMillis() in 3 * 24 * 3_600_000L - 60_000L..3 * 24 * 3_600_000L) { "three days to go" }
        until("a clock that says so, and runs") { compose.onAllNodesWithText("2d 23:59:", substring = true).fetchSemanticsNodes().isNotEmpty() }
        settle()
        shot("903-sim-line")
        // The last seconds of it, with Parley open: it covers itself as the clock runs out, with no look at the SIM between.
        prefs.edit().putLong("since", System.currentTimeMillis() - 3 * 24 * 3_600_000L + 4_000L).apply()
        runBlocking { SimCheck.look(fresh = true) }
        check(!SimCheck.covered) { "four seconds left" }
        until("covered as the clock runs out") { SimCheck.covered }
        check(SimCheck.covered) { "covered after three days" }
        settle()
        shot("904-sim-cover")
        // Another SIM in its place: the password takes it on.
        here = listOf(airtel)
        runBlocking { SimCheck.look(fresh = true) }
        check(SimCheck.covered) { "another SIM doesn't open it" }
        check(runBlocking { SimCheck.change("7", "not the password") } != null && SimCheck.covered) { "nor does a wrong password" }
        check(runBlocking { SimCheck.change("7", pw) } == null && SimCheck.need == null && !SimCheck.covered) { "the password does" }
        runBlocking { SimCheck.look(fresh = true) }
        check(SimCheck.need == null) { "and it stays on the new one" }
        here = listOf(jio, airtel)
        runBlocking { SimCheck.look(fresh = true) }
        check(SimCheck.need == null)
        settle()
        check(!seen("Put your SIM back in this phone")) { "the line has gone" }
    }

    /** An account with no Indian number is never asked. */
    @Test @Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
    fun nobodyElse() {
        Sims.standIn = { null }
        runBlocking { ParleyApp.instance.repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), pw, "1995-05-05", "AU", "en", null); SimCheck.look(fresh = true) }
        check(SimCheck.need == null && !SimCheck.covered)
    }

    /** The eight free packs: every sticker's file is on the server, and the panel has a tab and a heading for each. */
    @Test @Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
    fun stickers() {
        runBlocking {
            val repo = ParleyApp.instance.repo
            repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), pw, "1995-05-05", "AU", "en", null)
            val free = app.parley.android.ui.thread.Stickers.free
            check(free.size == 8 && free.sumOf { it.stickers.size } == 84) { "${free.size} packs" }
            for (st in free.flatMap { it.stickers }) {
                check(app.parley.android.data.t("media.sticker.name." + st.name) != "media.sticker.name." + st.name) { "${st.name} has a name" }
                for (f in listOf("/stickers/${st.id}.webp?r=18", "/stickers/still/${st.id}.webp?r=18", "/stickers/live/${st.id}.webp?r=18")) check(repo.engine.media(f).size > 1000) { f }
            }
        }
        compose.setContent { ParleyTheme(false) { androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.fillMaxSize()) { app.parley.android.ui.thread.StickerPage(onPick = {}, onCreate = {}, playing = false) } } }
        settle(6000)
        shot("905-stickers")
        for (k in 1..4) { compose.onRoot().performTouchInput { swipeUp(durationMillis = 500) }; settle(3000); shot("905-stickers-$k") }
    }

    /** A sticker as the chat and the panel show it: fetched, then drawn anew for every moment of the clock, an 1/120 s step included. */
    @Test @Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
    fun stickerMoves() {
        runBlocking { ParleyApp.instance.repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), pw, "1995-05-05", "AU", "en", null) }
        val tick = androidx.compose.runtime.mutableLongStateOf(1L)
        val m = androidx.compose.ui.Modifier
        compose.setContent { ParleyTheme(false) { androidx.compose.foundation.layout.Box(m.fillMaxSize()) { app.parley.android.ui.thread.StickerArtwork("waddle-dancing", tick, m.size(150.dp), side = 150.dp) } } }
        settle(6000)
        fun look(at: Long): Bitmap { tick.longValue = 1L + at; settle(300); return compose.onRoot().captureToImage().asAndroidBitmap() }
        fun far(a: Bitmap, b: Bitmap): Int { var n = 0; for (x in 0 until 450) for (y in 0 until 450) if (a.getPixel(x, y) != b.getPixel(x, y)) n++; return n }
        val rest = look(0)
        val next = look(400_000_000L)
        val step = look(408_333_333L)
        check(far(rest, next) > 5000) { "it moves: ${far(rest, next)}" }
        check(far(next, step) > 500) { "and on each frame of a 120 Hz screen: ${far(next, step)}" }
        check(far(rest, look(app.parley.android.ui.thread.StickerRig.LOOP_NANOS)) < 50) { "and comes back to where it began" }
        shot("907-sticker-live")
    }
}
