package app.parley.android

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTouchInput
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

/** The edges of pages and of glass, on the real screens: what scrolls shows through under the keys and the bars, and no shadow is cut. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class EdgesScreenShots {
    @get:Rule val compose = createComposeRule()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo

    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { compose.onRoot().captureRoboImage("$shots/e-fail-${d.methodName}.png") } }
    }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/e-$name.png")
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
    private fun up(by: Float = 0.5f) {
        compose.onRoot().performTouchInput { down(Offset(width * 0.5f, height * 0.75f)); repeat(12) { moveBy(Offset(0f, -height * by / 12)) }; repeat(6) { advanceEventTime(30); moveBy(Offset(0f, 0f)) }; up() }
        settle(900)
    }

    private fun pages(dark: Boolean) {
        val k = if (dark) "d" else "l"
        begin(Tab.Chats)
        val names = listOf("Ravi Kumar", "Lena Brooks")
        val chats = names.map { n -> runBlocking { repo.engine.openDirect(friend(n).me()!!.id) } }
        repeat(18) { repo.send(chats[0], if (it % 3 == 2) "Yes" else "Message $it, long enough to reach across most of the chat", null) }
        repo.send(chats[1], "See you there", null)
        repeat(14) { runBlocking { repo.engine.newGroup("Group ${'A' + it}", "", emptyList()) } }
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(dark) { AppRoot() } }
        compose.waitForIdle()
        settle(1500)
        compose.mainClock.autoAdvance = false
        shot("$k-chats-top")
        up(0.36f); shot("$k-chats-scrolled")
        compose.runOnUiThread { repo.openRequest.value = chats[0] }
        settle(2500); shot("$k-chat")
        compose.onRoot().performTouchInput { down(Offset(width * 0.5f, height * 0.4f)); repeat(12) { moveBy(Offset(0f, height * 0.018f)) }; repeat(6) { advanceEventTime(30); moveBy(Offset(0f, 0f)) }; up() }
        settle(900); shot("$k-chat-scrolled")
        compose.onAllNodesWithContentDescription(t("thread.moreOptions")).onLast().performTouchInput { down(center); up() }
        settle(1200); shot("$k-chat-menu")
        compose.onAllNodesWithText(t("common.search")).onLast().performTouchInput { down(center); up() }
        settle(1200); shot("$k-chat-search")
        compose.mainClock.autoAdvance = true
    }

    private fun settings(dark: Boolean) {
        val k = if (dark) "d" else "l"
        begin(Tab.Settings)
        compose.setContent { ParleyTheme(dark) { AppRoot() } }
        compose.waitForIdle(); settle(1200)
        compose.mainClock.autoAdvance = false
        up(0.42f); shot("$k-settings-scrolled")
        up(1.6f); up(1.6f); shot("$k-settings-end")
        compose.mainClock.autoAdvance = true
    }

    private fun connect(dark: Boolean) {
        val k = if (dark) "d" else "l"
        begin(Tab.Connect)
        compose.setContent { ParleyTheme(dark) { AppRoot() } }
        compose.waitForIdle(); settle(1200)
        compose.runOnUiThread { app.parley.android.ui.connect.openMeetSetupForTest() }
        settle(1500)
        listOf("हिन्दी", "ગુજરાતી", "English").forEach { compose.onAllNodesWithText(it).onLast().performScrollTo().performClick(); settle(500) }
        shot("$k-languages")
        compose.onNodeWithText("Next").performClick(); settle(1200)
        listOf(0, 1, 2, 3, 4, 5, 6, 7).forEach { i -> val key = listOf("cricket", "football", "badminton", "tennis", "running", "yoga", "hiking", "cycling")[i]; compose.onAllNodesWithText(t("meet.interest.$key")).onLast().performClick(); settle(200) }
        settle(800)
        shot("$k-interests")
        compose.mainClock.autoAdvance = false
        compose.onAllNodesWithText(t("meet.speak.interests.search")).onLast().performClick()
        for (i in 0..5) { compose.mainClock.advanceTimeBy(64); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("$k-lift-$i") }
        settle(900); shot("$k-lifted")
        compose.onAllNodesWithText("Cancel").onLast().performClick()
        for (i in 0..5) { compose.mainClock.advanceTimeBy(64); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("$k-drop-$i") }
        settle(900); shot("$k-dropped")
        compose.mainClock.autoAdvance = true
        compose.runOnUiThread { Sheets.clear() }
        settle(400)
        compose.runOnUiThread { app.parley.android.ui.chats.FolderEditor.open(null, "", emptySet(), null) }
        settle(1500); shot("$k-folder")
        compose.runOnUiThread { Sheets.clear() }
    }

    private fun plan(dark: Boolean) {
        val k = if (dark) "d" else "l"
        begin(Tab.Chats)
        val start = System.currentTimeMillis() + 3 * 86_400_000L
        val plan = org.json.JSONObject().put("title", "Mia turns 30").put("details", "Dinner, then dancing.").put("tz", "Australia/Brisbane").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", start))).put("fixed", 0)
            .put("bring", org.json.JSONArray(listOf("Cake", "Balloons", "Ice"))).put("cover", 19).put("party", true).put("place", "The Terrace")
        val made = org.json.JSONObject(runBlocking { repo.engine.makePlan(plan.toString(), "Maya Fernandes") })
        compose.setContent { ParleyTheme(dark) { AppRoot() } }
        compose.waitForIdle()
        compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(made.optString("id"), made.optString("key"), null) }
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Send a note").fetchSemanticsNodes().isNotEmpty() }
        settle(2000)
        compose.mainClock.autoAdvance = false
        shot("$k-plan"); up(0.5f); shot("$k-plan-scrolled")
        compose.mainClock.autoAdvance = true
        compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.close() }
    }

    @Test fun edgePagesLight() = pages(false)
    @Test fun edgePagesDark() = pages(true)
    @Test fun edgeSettingsLight() = settings(false)
    @Test fun edgeSettingsDark() = settings(true)
    @Test fun edgeConnectLight() = connect(false)
    @Test fun edgeConnectDark() = connect(true)
    @Test fun edgePlanLight() = plan(false)
}
