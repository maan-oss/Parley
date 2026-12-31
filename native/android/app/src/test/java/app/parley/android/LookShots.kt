package app.parley.android

import androidx.compose.foundation.layout.requiredWidth
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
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
import kotlinx.coroutines.launch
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

/** The evening list of 28 December: how the look is chosen, and what moves. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class LookShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } }
    }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/lk-$name.png")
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
    private fun keys(px: Int) = compose.runOnUiThread {
        val v = compose.activity.window.decorView
        val i = androidx.core.view.WindowInsetsCompat.Builder()
            .setInsets(androidx.core.view.WindowInsetsCompat.Type.statusBars(), androidx.core.graphics.Insets.of(0, 100, 0, 0))
            .setInsets(androidx.core.view.WindowInsetsCompat.Type.navigationBars(), androidx.core.graphics.Insets.of(0, 0, 0, 120))
            .setInsets(androidx.core.view.WindowInsetsCompat.Type.ime(), androidx.core.graphics.Insets.of(0, 0, 0, px)).build()
        v.dispatchApplyWindowInsets(i.toWindowInsets()!!)
    }
    private fun waitFor(what: String, ok: () -> Boolean) { var n = 0; while (!ok()) { if (n++ > 200) error("never: $what"); settle(100) } }

    private fun chat(): Pair<String, Engine> {
        begin(Tab.Chats)
        repo.changeSettings(org.json.JSONObject().put("wallpaperDefault", "photo-iris"))
        val f = friend("Hitarth Shah")
        val r = runBlocking { repo.engine.openDirect(f.me()!!.id) }
        repeat(6) { repo.send(r, "Message $it with a few more words in it", null) }
        val me = repo.me.value!!.id
        repo.engine.sendKind(r, "text", "bill", org.json.JSONObject().put("bill", org.json.JSONObject().put("what", "").put("cents", 2222222200L).put("cur", "AUD").put("ids", org.json.JSONArray(listOf(me, f.me()!!.id))).put("shares", org.json.JSONArray(listOf(1111111100L, 1111111100L)))).toString(), null)
        runBlocking { repo.refresh() }
        return r to f
    }


    private fun step(name: String, n: Int, ms: Long = 16) { for (i in 0 until n) { compose.mainClock.advanceTimeBy(ms, ignoreFrameDuration = true); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(4); shot("$name-%02d".format(i)) } }
    /** The app as MainActivity dresses it: every choice of the look, live. */
    @androidx.compose.runtime.Composable private fun Dressed() {
        val s by repo.settings.collectAsState()
        val theme = s.optString("theme", "light")
        val dark = theme == "dark"
        ParleyTheme(dark, dark && s.optBoolean("darkBlack"), s.optBoolean("highContrast"), app.parley.android.ui.theme.PlusColours.live.value ?: s.optString("plusTheme").ifEmpty { null }) { app.parley.android.ui.theme.RevealHost { AppRoot() } }
    }
    private fun has(w: String) = compose.onAllNodesWithText(w, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()
    private fun appearance() {
        compose.setContent { Dressed() }; compose.waitForIdle(); keys(0); settle(2000)
        toLook()
    }
    private fun toLook() {
        repeat(4) { if (!has(t("settings.section.appearance"))) { compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(width * 0.5f, height * 0.7f), androidx.compose.ui.geometry.Offset(width * 0.5f, height * 0.35f), 400) }; settle(700) } }
        compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(width * 0.5f, height * 0.7f), androidx.compose.ui.geometry.Offset(width * 0.5f, height * 0.55f), 400) }; settle(700)
        tap(compose.onAllNodesWithText(t("settings.section.appearance"), useUnmergedTree = true).onLast()); settle(1500)
    }

    /** Each switch turned on, one after another: only the one touched may change, and what it changes shows at once. */
    @Test fun toggles() {
        begin(Tab.Settings); appearance()
        val rows = listOf("settings.a11y.reduceMotion" to "reduceMotion", "settings.appearance.pictureList" to "pictureList", "settings.a11y.highContrast" to "highContrast", "settings.a11y.haptics" to "haptics")
        compose.onAllNodesWithText(t("settings.a11y.haptics"), useUnmergedTree = true).onLast().performScrollTo(); settle(600)
        fun turn(row: String) { val n = compose.onAllNodes(hasText(t(row)) and SemanticsMatcher.keyIsDefined(androidx.compose.ui.semantics.SemanticsActions.OnClick)).onLast(); n.performTouchInput { val p = androidx.compose.ui.geometry.Offset(right - 48f * density, centerY); down(p); advanceEventTime(50); up() } }
        var before = repo.settings.value.toString()
        shot("tg-0")
        for ((i, k) in listOf(2, 1, 0, 3, 2, 1, 0, 3).withIndex()) {
            val (row, key) = rows[k]
            turn(row); settle(150); shot("tg-${i + 1}a-$key"); settle(1500); shot("tg-${i + 1}b-$key")
            val a = org.json.JSONObject(before); val b = repo.settings.value
            val changed = (a.keys().asSequence() + b.keys().asSequence()).toSet().filter { a.opt(it)?.toString() != b.opt(it)?.toString() }
            check(changed == listOf(key)) { "$key changed $changed" }
            before = b.toString()
        }
    }

    @Test fun sliders() {
        begin(Tab.Settings); appearance()
        compose.mainClock.autoAdvance = false
        val s = compose.onNodeWithContentDescription(t("settings.appearance.messageSize"))
        s.performTouchInput { down(androidx.compose.ui.geometry.Offset(width * 0.55f, centerY)); moveBy(androidx.compose.ui.geometry.Offset(12f, 0f)) }
        for (i in 0 until 22) { s.performTouchInput { moveBy(androidx.compose.ui.geometry.Offset(width * 0.026f, 0f), 0) }; compose.mainClock.advanceTimeBy(32); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("sl-%02d".format(i)) }
        s.performTouchInput { up() }; step("sl-up", 12); settle(800); shot("sl-end")
        // And tapped somewhere along it: it goes there.
        s.performTouchInput { down(androidx.compose.ui.geometry.Offset(width * 0.2f, centerY)); advanceEventTime(40); up() }; step("sl-tap", 14)
        compose.mainClock.autoAdvance = true
    }

    @Test fun background() {
        begin(Tab.Settings); appearance()
        tap(compose.onAllNodesWithText(t("settings.appearance.chatColour"), useUnmergedTree = true).onLast()); settle(1200); shot("bg-colour")
        val custom = compose.onAllNodesWithContentDescription(t("thread.wallpaper.customColour")).onLast(); tap(custom); settle(1200); shot("bg-mix")
        compose.mainClock.autoAdvance = false
        compose.onRoot().performTouchInput { down(androidx.compose.ui.geometry.Offset(width * 0.5f, height * 0.72f)) }; step("bg-hold", 3, 160); compose.onRoot().performTouchInput { up() }; settle(900)
        compose.mainClock.autoAdvance = true
        compose.runOnUiThread { Sheets.close() }; settle(900)
        tap(compose.onAllNodesWithText(t("settings.chats.theme"), useUnmergedTree = true).onLast()); settle(1500); shot("bg-0")
        for (i in 1..3) { compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(width * 0.5f, height * 0.8f), androidx.compose.ui.geometry.Offset(width * 0.5f, height * (if (i == 1) 0.7f else 0.45f)), 400) }; settle(900); shot("bg-$i") }
    }

    /** A page of every kind, scrolled a little and a lot: what goes up under its top. */
    @Test fun tops() {
        val (r, _) = chat()
        repeat(20) { repo.send(r, "Line $it that is long enough to run on under the top of the chat and be read there", null) }
        for (n in 0 until 9) runBlocking { repo.engine.openDirect(friendId("Person $n")) }
        runBlocking { repo.refresh() }
        open(r)
        fun up(by: Float) { compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(width * 0.5f, height * 0.75f), androidx.compose.ui.geometry.Offset(width * 0.5f, height * (0.75f - by)), 500) }; settle(900) }
        fun back() { compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(1200) }
        compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(width * 0.5f, height * 0.4f), androidx.compose.ui.geometry.Offset(width * 0.5f, height * 0.7f), 500) }; settle(900); shot("tp-chat")
        tap(compose.onAllNodesWithText("Hitarth Shah").onFirst()); settle(1500); up(0.35f); shot("tp-info-1"); up(0.3f); shot("tp-info-2"); back(); back()
        shot("tp-chats-0"); up(0.12f); shot("tp-chats-1"); up(0.3f); shot("tp-chats-2")
        compose.runOnUiThread { if (Tab.Settings !in Tabs.opened) Tabs.opened.add(Tab.Settings); Tabs.current = Tab.Settings }; settle(1500); up(0.2f); shot("tp-settings-1"); up(0.3f); shot("tp-settings-2")
        toLook(); up(0.1f); shot("tp-look-1"); up(0.3f); shot("tp-look-2")
    }
    private fun friendId(n: String) = friend(n).me()!!.id

    private fun open(r: String) {
        compose.setContent { Dressed() }
        compose.waitForIdle(); keys(0)
        compose.runOnUiThread { repo.openRequest.value = r }
        settle(3000)
    }

    @Test fun info() {
        val (r, _) = chat(); open(r)
        compose.mainClock.autoAdvance = false
        tap(compose.onAllNodesWithContentDescription(t("thread.moreOptions")).onLast()); settle(1200)
        tap(compose.onAllNodesWithText(t("info.contactInfo"), useUnmergedTree = true).onLast()); step("in", 44); settle(900); shot("in-end")
        compose.mainClock.autoAdvance = true
    }

    @Test fun held() {
        val (_, _) = chat()
        compose.setContent { Dressed() }; keys(0); settle(3500)
        compose.mainClock.autoAdvance = false
        val bar = compose.onAllNodesWithText(t("chats.nav.updates")).onLast()
        bar.performTouchInput { down(center) }; step("hd", 3, 160); bar.performTouchInput { up() }; settle(900)
        compose.runOnUiThread { repo.changeSettings(org.json.JSONObject().put("theme", "dark")) }; settle(900)
        bar.performTouchInput { down(center) }; step("hd-d", 3, 160); bar.performTouchInput { up() }; settle(900)
        compose.mainClock.autoAdvance = true
    }

    private fun px(x: Float, y: Float): Int { val f = File("$shots/lk-probe.png"); compose.onRoot().captureRoboImage(f.path); val b = android.graphics.BitmapFactory.decodeFile(f.path); return b.getPixel((b.width * x).toInt(), (b.height * y).toInt()) }

    /** Every choice of the look, made with a finger in Settings, reaches an open chat, and one chat's own choice stays its own. */
    @Test fun reaches() {
        val (r, f) = chat()
        repo.changeSettings(org.json.JSONObject().put("wallpaperDefault", "default"))
        val other = runBlocking { friend("Ravi Kumar").me()!!.id.let { repo.engine.openDirect(it) } }; repo.send(other, "Hello there", null)
        open(r)
        fun look() { compose.runOnUiThread { repo.openRequest.value = r }; settle(2200) }
        fun back() { compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(900) }
        shot("rc-0")
        fun settings() { back(); compose.runOnUiThread { if (Tab.Settings !in Tabs.opened) Tabs.opened.add(Tab.Settings); Tabs.current = Tab.Settings }; settle(1200); if (!has(t("settings.appearance.messageSize"))) toLook() }
        fun mine() = repo.settings.value
        fun tile(name: String) = compose.onAllNodesWithText(name, useUnmergedTree = true).onFirst().performTouchInput { val p = androidx.compose.ui.geometry.Offset(centerX, -60f * density); down(p); advanceEventTime(50); up() }
        // The chat colour.
        settings(); tap(compose.onAllNodesWithText(t("settings.appearance.chatColour"), useUnmergedTree = true).onLast()); settle(1200)
        compose.onRoot().performTouchInput { click(androidx.compose.ui.geometry.Offset(width * 0.255f, height * 0.795f)) }; settle(700); shot("rc-1-colour")
        val colour = mine().optString("bubbleDefault"); check(colour.contains("@#")) { "no colour kept: $colour" }
        compose.runOnUiThread { Sheets.close() }; settle(900); shot("rc-1-row")
        look(); shot("rc-1-chat")
        // The background, picked in the drawer.
        settings(); tap(compose.onAllNodesWithText(t("settings.chats.theme"), useUnmergedTree = true).onLast()); settle(1400)
        tile(t("thread.wallpaper.coral")); settle(900)
        check(mine().optString("wallpaperDefault") == "photo-coral") { mine().optString("wallpaperDefault") }
        check(mine().optString("bubbleDefault") == colour) { "the background changed the colour" }
        shot("rc-2-drawer"); compose.runOnUiThread { Sheets.close() }; settle(900); look(); shot("rc-2-chat")
        // A colour theme.
        settings(); tap(compose.onAllNodesWithText(t("settings.appearance.colourTheme"), useUnmergedTree = true).onLast()); settle(1500)
        tap(compose.onAllNodesWithText(t("settings.appearance.themeOcean"), useUnmergedTree = true).onFirst()); settle(1500); shot("rc-3-page")
        tap(compose.onAllNodesWithText(t("settings.appearance.apply"), useUnmergedTree = true).onLast()); settle(2500)
        check(mine().optString("wallpaperDefault") == "doodle-sea") { mine().toString() }
        look(); shot("rc-3-chat")
        // One chat's own background and colour: only there.
        tap(compose.onAllNodesWithContentDescription(t("thread.moreOptions")).onLast()); settle(1200)
        tap(compose.onAllNodesWithText(t("thread.wallpaper.title"), useUnmergedTree = true).onLast()); settle(1500); shot("rc-4-drawer")
        tile(t("thread.wallpaper.blush")); settle(1500)
        shot("rc-4-picked"); waitFor("the chat's own: " + repo.chats.value.first { it.id == r }.rawJson.take(600)) { repo.scope.launch { repo.refresh() }; org.robolectric.shadows.ShadowLooper.idleMainLooper(100, java.util.concurrent.TimeUnit.MILLISECONDS); Thread.sleep(80); repo.chats.value.first { it.id == r }.rawJson.contains("photo-silk") }
        check(mine().optString("wallpaperDefault") == "doodle-sea")
        tap(compose.onAllNodesWithText(t("settings.appearance.chatColour"), useUnmergedTree = true).onLast()); settle(1200); shot("rc-4-colour")
        compose.runOnUiThread { Sheets.close() }; settle(700); compose.runOnUiThread { Sheets.close() }; settle(1200); shot("rc-4-chat")
        back(); compose.runOnUiThread { repo.openRequest.value = other }; settle(2200); shot("rc-5-other")
        // High contrast over all of it, and off again.
        repo.changeSettings(org.json.JSONObject().put("highContrast", true)); settle(1200); shot("rc-6-contrast")
        repo.changeSettings(org.json.JSONObject().put("highContrast", false)); settle(1200); shot("rc-7-off")
    }

    /** Switched one after another while the first is still on its way to the server, nothing goes back (the server's copy comes in between). */
    @Test fun keepsEach() {
        begin(Tab.Settings)
        val keys = listOf("highContrast", "pictureList", "reduceMotion", "darkBlack")
        for (round in 0 until 3) for (k in keys) {
            val on = !repo.settings.value.optBoolean(k)
            repo.changeSettings(org.json.JSONObject().put(k, on))
            val want = keys.associateWith { repo.settings.value.optBoolean(it) }
            repeat(14) { Thread.sleep(30); org.robolectric.shadows.ShadowLooper.idleMainLooper(40, java.util.concurrent.TimeUnit.MILLISECONDS); if (it % 5 == 2) runBlocking { runCatching { repo.refresh() } }; check(keys.associateWith { repo.settings.value.optBoolean(it) } == want) { "round $round $k: $want became ${repo.settings.value}" } }
        }
        waitFor("all of them on the server: " + keys.map { it + " " + org.json.JSONObject(repo.engine.settings()).opt(it) + "/" + repo.settings.value.opt(it) }) { Thread.sleep(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(200, java.util.concurrent.TimeUnit.MILLISECONDS); val now = org.json.JSONObject(repo.engine.settings()); keys.all { now.optBoolean(it) == repo.settings.value.optBoolean(it) } }
        val kept = org.json.JSONObject(repo.engine.settings())
        for (k in keys) check(kept.optBoolean(k) == repo.settings.value.optBoolean(k)) { "$k not kept" }
    }


    /** His recording of 28 December: a short chat stands still while the + menu, the keys and the emoji panel come and go, and the + menu always has its tiles. */
    @Test fun still() {
        val (r, _) = chat(); open(r)
        val short = runBlocking { repo.engine.openDirect(friendId("Quiet Person")) }; compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(900)
        compose.runOnUiThread { repo.openRequest.value = short }; settle(2500)
        fun pill() = compose.onAllNodes(hasContentDescription(t("thread.intro.disappearing", "length" to "@").substringBefore("@").trim(), substring = true), useUnmergedTree = true).onLast().fetchSemanticsNode().positionInRoot.y
        val at = pill(); compose.mainClock.autoAdvance = false
        fun watch(what: String, n: Int) { for (i in 0 until n) { compose.mainClock.advanceTimeByFrame(); org.robolectric.shadows.ShadowLooper.idleMainLooper(); check(kotlin.math.abs(pill() - at) < 1.5f) { "$what: frame $i moved the pill ${pill() - at}" } } }
        for (round in 0..2) {
            tap(compose.onAllNodesWithContentDescription(t("thread.composer.attach")).onLast()); watch("+ menu up", 40); settle(400)
            check(has(t("media.attach.gallery")) && has(t("media.attach.camera"))) { "the + menu came up empty" }; if (round == 1) shot("st-tray")
            tap(compose.onAllNodesWithContentDescription(t("thread.composer.emoji")).onLast()); watch("emoji panel", 40); settle(400)
            compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; watch("away", 40); settle(400)
        }
        compose.mainClock.autoAdvance = true
    }

    /** Once does nothing, twice opens its menu. */
    @Test fun twice() {
        val (r, _) = chat(); open(r)
        val m = compose.onAllNodesWithText("Message 2 with a few more words in it", useUnmergedTree = true).onLast()
        tap(m); settle(900); check(app.parley.android.ui.components.Menus.spec == null) { "one tap opened it" }
        m.performTouchInput { doubleClick() }; settle(1200); check(app.parley.android.ui.components.Menus.spec != null) { "two taps did not" }; shot("tw-open")
    }

    /** A slider with stops (GlassControls.kt), under a finger: with it between the stops, gliding to the nearest when let go, and to wherever else it is touched. */
    @Test fun sliderStops() {
        compose.mainClock.autoAdvance = false
        var v by androidx.compose.runtime.mutableStateOf(10f)
        val told = ArrayList<Float>(); var done = 0
        compose.setContent { ParleyTheme(false) { androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.width(361)) { app.parley.android.ui.components.GlassSlider(v, { v = it; told += it }, range = 0f..10f, steps = 10, label = "Steps", onDone = { done++ }) } } }
        settle(500)
        val node = compose.onNodeWithContentDescription("Steps")
        fun at() = node.fetchSemanticsNode().config[app.parley.android.ui.components.SliderAt]()
        fun film(ms: Int) = (0 until ms / 16).map { compose.mainClock.advanceTimeBy(16); at() }
        org.junit.Assert.assertEquals(1f, at(), 0.01f)
        val d = 3f; val rail = (361f - 37f) * d
        fun x(f: Float) = 18.5f * d + rail * f
        // Taken by its knob and drawn to between the fourth stop and the fifth.
        node.performTouchInput { down(Offset(x(1f), height / 2f)) }
        val drawn = ArrayList<Float>()
        for (i in 1..30) { node.performTouchInput { moveTo(Offset(x(1f - 0.56f * i / 30), height / 2f)) }; drawn += film(16) }
        drawn += film(400)
        org.junit.Assert.assertEquals("under the finger, between two stops", 0.44f, at(), 0.006f)
        org.junit.Assert.assertTrue("it moves evenly with the finger", drawn.zipWithNext().maxOf { (a, b) -> kotlin.math.abs(a - b) } < 0.05f)
        org.junit.Assert.assertEquals("each stop passed is told, once", (9 downTo 4).map { it.toFloat() }, told)
        node.performTouchInput { up() }
        val rest = film(900)
        org.junit.Assert.assertEquals(0.4f, at(), 0.003f); org.junit.Assert.assertEquals(4f, v); org.junit.Assert.assertEquals(1, done)
        org.junit.Assert.assertTrue("it glides to the stop and nowhere else", rest.all { it in 0.397f..0.445f })
        // Touched far from it.
        node.performTouchInput { down(Offset(x(0.9f), height / 2f)); up() }
        val gone = film(1200)
        org.junit.Assert.assertEquals(0.9f, at(), 0.003f); org.junit.Assert.assertEquals(9f, v)
        org.junit.Assert.assertTrue("it goes there, and isn't just there", gone.count { it in 0.43f..0.87f } >= 4 && gone.zipWithNext().all { (a, b) -> b >= a - 0.004f })
        println("SLIDER on the way: " + gone.filter { it in 0.41f..0.89f }.joinToString { "%.2f".format(it) })
    }
    private fun androidx.compose.ui.Modifier.width(n: Int) = this.then(androidx.compose.ui.Modifier.requiredWidth(androidx.compose.ui.unit.Dp(n.toFloat())))
}
