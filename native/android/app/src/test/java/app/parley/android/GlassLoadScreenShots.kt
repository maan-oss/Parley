package app.parley.android

import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.ui.AppRoot
import app.parley.android.ui.components.GlassLoad
import app.parley.android.ui.theme.ParleyTheme
import com.github.takahirom.roborazzi.captureRoboImage
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import uniffi.parley_core.Engine
import uniffi.parley_core.EngineEvent
import uniffi.parley_core.EngineListener
import java.io.File
import java.util.UUID

/** How many live blurs each page draws at once, on the real screens: a page never has more than two of its own. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class GlassLoadScreenShots {
    @get:Rule val compose = createComposeRule()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"

    private fun live(ms: Int) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(12) }

    private val out = StringBuilder()
    private fun load(page: String, most: Int) {
        live(1500)
        compose.onRoot().captureRoboImage("$shots/load-$page.png")
        val said = GlassLoad.report(compose.density.density)
        out.append("$page: $said\n")
        File("$shots/load-${if (page == "settings") page else "pages"}.txt").writeText(out.toString())
        assertTrue("$page: $said", said.substringBefore(' ').toInt() <= most)
    }

    @Test
    fun loadOfPages() {
        val repo = ParleyApp.instance.repo
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats
        app.parley.android.ui.Tabs.opened.clear(); app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Chats)
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val ravi = Engine(File.createTempFile("friend", "").apply { delete(); mkdirs() }.absolutePath, server)
        ravi.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { ravi.signUp("Ravi Kumar", "ravi" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); ravi.start() }
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repeat(14) { repo.send(chat, "Message $it, long enough to reach across most of the chat", null) }
        repo.changeSettings(org.json.JSONObject().put("wallpaperDefault", "photo-iris"))
        val start = System.currentTimeMillis() + 3 * 86_400_000L
        val plan = org.json.JSONObject().put("title", "Mia turns 30").put("note", "Dinner, then dancing.").put("tz", "Australia/Brisbane")
            .put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", start))).put("fixed", 0).put("bring", org.json.JSONArray(listOf("Cake", "Balloons", "Ice"))).put("cover", 19).put("party", true).put("place", "The Terrace")
        val made = org.json.JSONObject(runBlocking { repo.engine.makePlan(plan.toString(), "Maya Fernandes") })
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        load("chats", 2)
        compose.onNodeWithText("Ravi Kumar").performClick()
        live(2500)
        load("chat", 2)
        compose.runOnUiThread { app.parley.android.ui.components.Toasts.show("Ravi moved to Archive") }
        // Here a frame is only drawn as its picture is taken, and the notice looks at the page before it settles where to stand.
        repeat(12) { compose.mainClock.advanceTimeByFrame(); org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.onRoot().captureRoboImage("$shots/load-frame.png"); Thread.sleep(20) }
        load("chat-notice", 3)
        val at = compose.onNodeWithText("Ravi moved to Archive").fetchSemanticsNode().boundsInRoot
        assertTrue("the notice covers words at ${at.top / compose.density.density}", at.bottom / compose.density.density < 130f)
        compose.runOnUiThread { app.parley.android.ui.components.Toasts.clear(); app.parley.android.ui.chats.PlanOverlay.show(made.optString("id"), made.optString("key"), null) }
        val until = System.currentTimeMillis() + 20_000
        while (System.currentTimeMillis() < until && compose.onAllNodesWithText("Mia turns 30").fetchSemanticsNodes().isEmpty()) live(100)
        load("plan", 2)
        compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.close() }
        live(600)
        // The chat is drawn again as the plan goes.
        load("chat-after", 3)
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun loadOfSettings() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        app.parley.android.ui.components.Toasts.clear()
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Settings
        app.parley.android.ui.Tabs.opened.clear(); app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Settings)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        load("settings", 2)
    }
}
