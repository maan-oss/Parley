package app.parley.android

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.data.t
import app.parley.android.ui.AppRoot
import app.parley.android.ui.Tab
import app.parley.android.ui.Tabs
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.theme.ParleyTheme
import com.github.takahirom.roborazzi.captureRoboImage
import kotlinx.coroutines.runBlocking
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

/** The animated invites (InviteScene.kt): each found sealed, opened, and left open; and one made from a line. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class InviteShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } }
    }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/iv-$name.png")
    private fun friend(name: String): Engine {
        val e = Engine(File.createTempFile("friend", "").apply { delete(); mkdirs() }.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); e.start() }
        return e
    }
    private fun begin(tab: Tab) {
        Tabs.current = tab
        Tabs.opened.clear(); Tabs.opened.add(tab)
        Sheets.clear(); app.parley.android.ui.components.Menus.clear(); app.parley.android.ui.components.Toasts.clear(); app.parley.android.ui.chats.PlanOverlay.close()
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
    }
    private fun tap(n: SemanticsNodeInteraction) = n.performTouchInput { down(center); advanceEventTime(40); up() }
    private fun twice(n: SemanticsNodeInteraction) = n.performTouchInput { doubleClick() }
    private fun keys(px: Int) = compose.runOnUiThread {
        val v = compose.activity.window.decorView
        val i = androidx.core.view.WindowInsetsCompat.Builder()
            .setInsets(androidx.core.view.WindowInsetsCompat.Type.statusBars(), androidx.core.graphics.Insets.of(0, 100, 0, 0))
            .setInsets(androidx.core.view.WindowInsetsCompat.Type.navigationBars(), androidx.core.graphics.Insets.of(0, 0, 0, 120))
            .setInsets(androidx.core.view.WindowInsetsCompat.Type.ime(), androidx.core.graphics.Insets.of(0, 0, 0, px)).build()
        v.dispatchApplyWindowInsets(i.toWindowInsets()!!)
    }
    private fun waitFor(what: String, ok: () -> Boolean) { var n = 0; while (!ok()) { if (n++ > 200) error("never: $what"); settle(100) } }

    @Test fun sealedAndOpened() {
        compose.mainClock.autoAdvance = false
        begin(Tab.Chats)
        val f = friend("Hitarth Shah")
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(600)
        val names = listOf("Maya and Arjun's wedding", "Riya's haldi", "Diwali dinner", "Garba night", "Iftar with the family", "New Year's Eve on the rooftop", "Zoya turns 5")
        app.parley.android.ui.chats.InviteDraw.SCENES.forEachIndexed { i, scene ->
            val at = System.currentTimeMillis() + 86_400_000L * (3 + i)
            val plan = org.json.JSONObject().put("v", 1).put("title", names[i]).put("place", "Umaid Bhawan Palace").put("tz", "Australia/Sydney").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", at))).put("fixed", 0).put("bring", org.json.JSONArray()).put("cover", 52 + i).put("party", true)
            val made = org.json.JSONObject(runBlocking { f.makePlan(plan.toString(), "Hitarth Shah") })
            compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(made.getString("id"), made.getString("key"), null) }
            waitFor("$scene sealed") { compose.onAllNodesWithContentDescription("Hitarth invited you. Tap to open").fetchSemanticsNodes().isNotEmpty() }
            settle(1200)
            check(compose.onAllNodesWithText("Going").fetchSemanticsNodes().isEmpty()) { "$scene: nothing of it before it is opened" }
            shot("$scene-1-sealed")
            tap(compose.onNodeWithContentDescription("Hitarth invited you. Tap to open"))
            for (k in 0 until 3) { settle(450); shot("$scene-2-open-$k") }
            settle(2600)
            compose.onNodeWithText("Going").assertExists()
            compose.onNodeWithContentDescription("Music").assertExists()
            shot("$scene-3-open")
            compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.close() }
            settle(300)
            compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(made.getString("id"), made.getString("key"), null) }
            waitFor("$scene again") { compose.onAllNodesWithText("Going").fetchSemanticsNodes().isNotEmpty() }
            check(compose.onAllNodesWithText("Tap to open").fetchSemanticsNodes().isEmpty()) { "$scene: not sealed a second time" }
            compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.close() }
            settle(300)
        }
    }

    @Test fun fromALine() {
        compose.mainClock.autoAdvance = false
        begin(Tab.Chats)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(600)
        compose.runOnUiThread { app.parley.android.ui.chats.PlanSheet.open(app.parley.android.ui.nav.Navigator.here!!.get()!!) }
        settle(1500); shot("line-1")
        compose.onNodeWithContentDescription("Describe your event").performTextInput("Riya's haldi on Saturday at 11am at Green Park")
        settle(300)
        compose.onAllNodesWithContentDescription("Done").onFirst().performTouchInput { down(center); advanceEventTime(40); up() }
        settle(2600); shot("line-2")
        compose.onNodeWithText("Green Park").assertExists()
        tap(compose.onNodeWithText("Edit background")); settle(1600); shot("line-3-shelf")
    }
}
