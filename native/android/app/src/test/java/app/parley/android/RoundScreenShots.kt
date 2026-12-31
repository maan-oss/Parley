package app.parley.android

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.performTextInput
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

/** The things changed on 24 December, seen as they move: tabs, the composer, menus, settings. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class RoundScreenShots {
    @get:Rule val compose = createComposeRule()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo

    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { compose.onRoot().captureRoboImage("$shots/r-fail-${d.methodName}.png") } }
    }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/r-$name.png")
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

    private fun frames(name: String, n: Int = 5, step: Long = 64) { for (i in 0 until n) { compose.mainClock.advanceTimeBy(step); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("$name-$i") } }

    private fun tabs(dark: Boolean) {
        val k = if (dark) "d" else "l"
        begin(Tab.Chats)
        val r = runBlocking { repo.engine.openDirect(friend("Ravi Kumar").me()!!.id) }
        repeat(20) { repo.send(r, "Message $it", null) }
        repeat(3) { runBlocking { repo.engine.newGroup("Group ${'A' + it}", "", emptyList()) } }
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(dark) { AppRoot() } }
        compose.waitForIdle(); settle(1500)
        compose.mainClock.autoAdvance = false
        compose.onAllNodesWithText(t("chats.filter.groups")).onLast().performTouchInput { down(center); up() }
        frames("$k-filter")
        settle(800); shot("$k-filter-done")
        compose.runOnUiThread { repo.openRequest.value = r }
        settle(2500)
        compose.onAllNodesWithContentDescription(t("thread.composer.attach")).onLast().performTouchInput { down(center); up() }
        settle(1200); shot("$k-plus")
        compose.onAllNodesWithText(t("common.more")).onLast().performTouchInput { down(center); up() }
        settle(1000); shot("$k-plus-more")
        compose.onAllNodesWithContentDescription(t("thread.composer.closeAttach")).onLast().performTouchInput { down(center); up() }
        settle(900)
        compose.onAllNodesWithContentDescription(t("thread.composer.emoji")).onLast().performTouchInput { down(center); up() }
        settle(1800); shot("$k-emoji")
        compose.onAllNodesWithText(t("thread.emoji.stickers")).onLast().performTouchInput { down(center); up() }
        settle(1200); shot("$k-stickers")
        compose.mainClock.autoAdvance = true
    }
    @Test fun roundTabsLight() = tabs(false)
    @Test fun roundTabsDark() = tabs(true)

    @Test fun roundVoice() {
        begin(Tab.Chats)
        org.robolectric.Shadows.shadowOf(ParleyApp.instance).grantPermissions(android.Manifest.permission.RECORD_AUDIO)
        val r = runBlocking { repo.engine.openDirect(friend("Ravi Kumar").me()!!.id) }
        repeat(6) { repo.send(r, "Message $it", null) }
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.runOnUiThread { repo.openRequest.value = r }
        settle(2500)
        compose.mainClock.autoAdvance = false
        app.parley.android.data.VoiceTake.pretend = java.io.File(javaClass.classLoader!!.getResource("voice/a.aac")!!.toURI())
        // As a screen reader starts it: locked.
        compose.onAllNodesWithContentDescription(t("thread.voice.record")).onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        frames("voice", 6)
        settle(1500); shot("voice-on")
        compose.onAllNodesWithContentDescription(t("thread.voice.cancel")).onLast().performTouchInput { down(center); up() }
        frames("voice-off", 4)
        compose.mainClock.autoAdvance = true
    }

    @Test fun roundInfoMenu() {
        begin(Tab.Chats)
        val f = friend("Ravi Kumar").me()!!
        val r = runBlocking { repo.engine.openDirect(f.id) }
        repo.send(r, "Hello", null)
        runBlocking { repo.refresh() }
        lateinit var nav: app.parley.android.ui.nav.Navigator
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.runOnUiThread { repo.openRequest.value = r }
        settle(2000)
        compose.onAllNodesWithText("Ravi Kumar").onLast().performClick()
        settle(2000); shot("info")
        compose.onAllNodesWithContentDescription(t("common.more")).onLast().performClick()
        settle(1200); shot("info-menu")
    }

    @Test fun roundChatsSettings() {
        begin(Tab.Settings)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle(); settle(1200)
        compose.onAllNodesWithText(t("settings.section.chats")).fetchSemanticsNodes().let { all -> val i = all.indices.maxBy { all[it].boundsInRoot.width }; compose.onAllNodesWithText(t("settings.section.chats"))[i].performClick() }
        settle(1500); shot("set-chats")
        up(0.6f); shot("set-chats2")
    }

    @Test fun roundFindClose() {
        begin(Tab.Chats)
        val r = runBlocking { repo.engine.openDirect(friend("Ravi Kumar").me()!!.id) }
        repeat(20) { repo.send(r, if (it % 5 == 0) "Dinner on Friday $it" else "Message $it", null) }
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.runOnUiThread { repo.openRequest.value = r }
        settle(2500)
        compose.mainClock.autoAdvance = false
        compose.onAllNodesWithContentDescription(t("thread.moreOptions")).onLast().performTouchInput { down(center); up() }
        settle(1200)
        compose.onAllNodesWithText(t("common.search")).onLast().performTouchInput { down(center); up() }
        frames("find-open", 5, 80)
        settle(1000)
        compose.onAllNodesWithText(t("thread.search.placeholder")).onLast().performTouchInput { down(center); up() }
        settle(300)
        compose.onNode(androidx.compose.ui.test.hasSetTextAction() and androidx.compose.ui.test.isFocused()).performTextInput("Dinner")
        settle(1200); shot("find-on")
        compose.onAllNodesWithContentDescription(t("thread.search.close")).onLast().performTouchInput { down(center); up() }
        frames("find-close", 8, 64)
        settle(900); shot("find-off")
        compose.mainClock.autoAdvance = true
    }

    private fun plus(dark: Boolean) {
        val k = if (dark) "d" else "l"
        begin(Tab.Settings)
        compose.setContent { ParleyTheme(dark) {
            val scope = androidx.compose.runtime.rememberCoroutineScope()
            val nav = androidx.compose.runtime.remember { app.parley.android.ui.nav.Navigator(scope) }
            app.parley.android.ui.settings.PlusScreen(nav)
        } }
        compose.mainClock.autoAdvance = false
        settle(2200); shot("$k-plus-page-0")
        for (n in 1..5) {
            compose.onRoot().performTouchInput { down(Offset(width * 0.75f, height * 0.35f)); repeat(8) { advanceEventTime(16); moveBy(Offset(-width * 0.06f, 0f)) }; if (n == 1) up() else up() }
            if (n == 1) { compose.mainClock.advanceTimeBy(48); shot("$k-plus-page-swipe") }
            settle(1500); shot("$k-plus-page-$n")
        }
        up(0.5f); shot("$k-plus-page-rows")
        compose.mainClock.autoAdvance = true
    }
    @Test fun roundPlusLight() = plus(false)
    @Test fun roundPlusDark() = plus(true)
}
