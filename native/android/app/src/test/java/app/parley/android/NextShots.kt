package app.parley.android

import androidx.compose.ui.geometry.Offset
import androidx.compose.foundation.layout.*
import androidx.compose.ui.unit.dp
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

/** The night list of 28 December: what moves in a chat, what is deleted, starred, voted on and opened. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class NextShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } }
    }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/nx-$name.png")
    private fun friend(name: String): Engine {
        val e = Engine(File.createTempFile("friend", "").apply { delete(); mkdirs() }.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); e.start() }
        return e
    }
    private fun begin(tab: Tab) {
        Tabs.current = tab
        Tabs.opened.clear(); Tabs.opened.add(tab)
        Sheets.clear(); app.parley.android.ui.components.Popovers.close(); app.parley.android.ui.components.Menus.clear(); app.parley.android.ui.components.Toasts.clear(); app.parley.android.ui.chats.PlanOverlay.close()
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


    private fun open(r: String) {
        compose.setContent { Dressed() }
        compose.waitForIdle(); keys(0)
        compose.runOnUiThread { repo.openRequest.value = r }
        settle(3000)
    }

    private fun shade(w: Int, h: Int, a: Int, b: Int): Pair<ByteArray, String> {
        val bmp = android.graphics.Bitmap.createBitmap(w, h, android.graphics.Bitmap.Config.ARGB_8888)
        val p = android.graphics.Paint().apply { shader = android.graphics.LinearGradient(0f, 0f, w.toFloat(), h.toFloat(), a, b, android.graphics.Shader.TileMode.CLAMP) }
        android.graphics.Canvas(bmp).apply { drawRect(0f, 0f, w.toFloat(), h.toFloat(), p); drawCircle(w * 0.7f, h * 0.3f, h * 0.14f, android.graphics.Paint().apply { color = -0x1 }) }
        return java.io.ByteArrayOutputStream().also { bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 90, it) }.toByteArray() to app.parley.android.data.Photos.thumbOf(bmp)
    }
    private lateinit var pal: Engine
    private fun chat(more: (Engine, String) -> Unit = { _, _ -> }): String {
        begin(Tab.Chats)
        pal = friend("Hitarth Shah")
        val r = runBlocking { repo.engine.openDirect(pal.me()!!.id) }
        repeat(5) { repo.send(r, "Message $it with a few more words in it", null) }
        more(repo.engine, r)
        runBlocking { repo.refresh() }
        return r
    }
    private fun rows(r: String) = repo.engine.messages(r, null, 60)

    @Test fun colours() {
        val r = chat { e, r ->
            val first = e.messages(r, null, 60).first { it.body.startsWith("Message 1") }
            e.sendText(r, "A reply with a link in it, https://parleymessenger.com, and more", first.id)
            e.sendPoll(r, "Pizza or tacos?", listOf("Pizza", "Tacos"), false)
            e.sendEvent(r, "Dinner at Nonna's", System.currentTimeMillis() + 86_400_000, 0L, "12 Grey St", "")
        }
        open(r)
        for ((i, b) in listOf("default", "plain@#0a84ff", "plain@#f2b705", "plain@#af8cf0", "plain@#e53935", "plain@#8e8e93").withIndex()) { compose.runOnUiThread { repo.changeSettings(org.json.JSONObject().put("bubbleDefault", b)) }; settle(900); shot("co-$i") }
        for ((i, w) in listOf("sage", "sky", "peach", "lavender", "glass-rose", "photo-teal").withIndex()) { compose.runOnUiThread { repo.changeSettings(org.json.JSONObject().put("bubbleDefault", "auto").put("wallpaperDefault", w)) }; settle(1200); shot("co-w$i") }
    }

    /** Held: More opened, then each choice, frame by frame. */
    @Test fun lifted() {
        val r = chat(); open(r)
        fun menu() { compose.onAllNodesWithText("Message 3 with a few more words in it", useUnmergedTree = true).onLast().performTouchInput { doubleClick() } }
        fun back() { compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(1000) }
        fun pick(w: String) = tap(compose.onAllNodesWithText(w, useUnmergedTree = true).onLast())
        compose.mainClock.autoAdvance = false
        menu(); step("li-in", 9, 48); settle(600)
        pick(t("common.more")); step("li-more", 7, 48); settle(600)
        pick(t("thread.msg.info")); step("li-info", 10, 48); settle(900); shot("li-info-end"); back()
        menu(); settle(1000); pick(t("common.delete")); step("li-del", 9, 48); settle(700); shot("li-del-up")
        pick(t("thread.msg.deleteForMe")); step("li-gone", 8, 48); settle(900); shot("li-gone-end")
        check(!has("Message 3 with a few more words in it")) { "still there" }
        compose.mainClock.autoAdvance = true
    }

    @Test fun star() {
        val r = chat(); open(r)
        fun menu() { compose.onAllNodesWithText("Message 4 with a few more words in it", useUnmergedTree = true).onLast().performTouchInput { doubleClick() }; settle(1200) }
        compose.mainClock.autoAdvance = false
        menu(); tap(compose.onAllNodesWithText(t("thread.msg.star"), useUnmergedTree = true).onLast()); step("st-on", 14, 32); settle(2500); shot("st-end")
        check(rows(r).first { it.body.startsWith("Message 4") }.starred) { "not starred" }
        settle(4000); check(rows(r).first { it.body.startsWith("Message 4") }.starred) { "the star went again" }
        compose.mainClock.autoAdvance = true
    }

    @Test fun photo() {
        val (b, th) = shade(900, 1200, -0x8b5cf6, -0x22d3ee)
        val r = chat { _, _ -> val pr = runBlocking { pal.openDirect(repo.me.value!!.id) }; pal.sendPhoto(pr, b, "image/jpeg", 900, 1200, th, "", null) }
        waitFor("the photo") { rows(r).any { it.kind == "image" } }
        open(r); settle(2500); compose.onRoot().performTouchInput { click(Offset(width * 0.25f, height * 0.7f)) }; settle(3000); shot("ph-0")
        compose.mainClock.autoAdvance = false
        compose.onRoot().performTouchInput { click(Offset(width * 0.25f, height * 0.7f)) }
        step("ph-in", 14, 32); settle(900); shot("ph-open")
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; step("ph-out", 12, 32); settle(700); shot("ph-end")
        compose.mainClock.autoAdvance = true
    }

    @Test fun emoji() {
        val r = chat(); open(r)
        compose.runOnUiThread { app.parley.android.ui.thread.ComposerWords.focus[r]?.invoke() }; settle(500)
        compose.onAllNodes(hasSetTextAction()).onFirst().performTextInput("\uD83D\uDE02"); settle(400)
        compose.mainClock.autoAdvance = false
        tap(compose.onAllNodesWithContentDescription(t("thread.composer.send")).onLast()); step("em", 12, 32); settle(900); shot("em-end")
        compose.onAllNodes(hasSetTextAction()).onFirst().performTextInput("Hello there, how was the match last night"); settle(400)
        tap(compose.onAllNodesWithContentDescription(t("thread.composer.send")).onLast()); step("sd", 16, 32); settle(900)
        compose.mainClock.autoAdvance = true
    }

    @Test fun stickers() {
        val r = chat(); app.parley.android.ui.thread.EmojiSet.tab = "stickers"; open(r)
        tap(compose.onAllNodesWithContentDescription(t("thread.composer.emoji")).onLast()); settle(5000); shot("sk-0")
        fun bar(w: String) { tap(compose.onAllNodesWithContentDescription(w).onFirst()); settle(3500) }
        bar(t("thread.gif.trending")); shot("sk-trend"); bar(t("thread.emoji.hearts")); shot("sk-love")
    }

    @Test fun schedule() {
        val r = chat(); open(r)
        compose.onAllNodes(hasSetTextAction()).onFirst().performTextInput("See you at the park"); settle(400)
        compose.runOnUiThread { app.parley.android.ui.thread.scheduleFromMenu(r, true, null) {} }; settle(1500); shot("sc-0")
        tap(compose.onAllNodesWithText(t("thread.schedule.date"), useUnmergedTree = true).onLast()); settle(200)
        compose.mainClock.autoAdvance = false
        tap(compose.onAllNodesWithText(t("thread.schedule.online"), useUnmergedTree = true).onLast()); step("sc-on", 10, 48); settle(900); shot("sc-online")
        compose.mainClock.autoAdvance = true
    }

    @Test fun bill() {
        val r = chat(); open(r)
        compose.runOnUiThread { app.parley.android.ui.thread.billSheet(r, listOf(pal.me()!!.id)) }; settle(1500); shot("bl-0")
        tap(compose.onAllNodesWithContentDescription(t("chats.plan.payToHint")).onLast()); settle(400); keys(1000); settle(900); shot("bl-keys")
        keys(0); settle(600); shot("bl-back")
    }

    /** What is composed again on each frame while something moves: it should be next to nothing. Written to nx-busy.txt. */
    @OptIn(androidx.compose.runtime.InternalComposeTracingApi::class)
    @Test fun busy() {
        val r = chat(); open(r)
        val seen = HashMap<String, Int>()
        var on = false
        androidx.compose.runtime.Composer.setTracer(object : androidx.compose.runtime.CompositionTracer {
            override fun isTraceInProgress() = on
            override fun traceEventStart(key: Int, dirty1: Int, dirty2: Int, info: String) { seen[info] = (seen[info] ?: 0) + 1 }
            override fun traceEventEnd() {}
        })
        val out = StringBuilder()
        compose.mainClock.autoAdvance = false
        fun watch(name: String, frames: Int = 24, go: () -> Unit) {
            settle(400); go()
            repeat(4) { compose.mainClock.advanceTimeBy(16, ignoreFrameDuration = true); org.robolectric.shadows.ShadowLooper.idleMainLooper() }
            seen.clear(); on = true
            val t = System.nanoTime()
            repeat(frames) { compose.mainClock.advanceTimeBy(16, ignoreFrameDuration = true); org.robolectric.shadows.ShadowLooper.idleMainLooper() }
            on = false
            out.append("== $name ${(System.nanoTime() - t) / 1_000_000 / frames} ms a frame, ${seen.values.sum()} composed\n")
            seen.entries.sortedByDescending { it.value }.take(14).forEach { out.append("   ${it.value} ${it.key.substringAfter("app.parley.android.").take(110)}\n") }
            settle(900)
        }
        fun last(w: String) = tap(compose.onAllNodesWithText(w, useUnmergedTree = true).onLast())
        fun key(w: String) = tap(compose.onAllNodesWithContentDescription(w).onLast())
        watch("emoji opens") { key(t("thread.composer.emoji")) }
        watch("emoji closes") { compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() } }
        watch("plus opens") { key(t("thread.composer.attach")) }
        watch("plus closes") { compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() } }
        watch("message held") { compose.onAllNodesWithText("Message 3 with a few more words in it", useUnmergedTree = true).onLast().performTouchInput { doubleClick() } }
        watch("more opens") { last(t("common.more")) }
        watch("remind drawer") { last(t("chats.reminder.menu")) }
        watch("drawer closes") { compose.runOnUiThread { Sheets.close() } }
        watch("the menu") { key(t("thread.moreOptions")) }
        watch("menu closes") { compose.runOnUiThread { app.parley.android.ui.components.Menus.close() } }
        watch("sending") { compose.runOnUiThread { repo.send(r, "On its way", null) } }
        watch("back to chats") { compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() } }
        File("$shots/nx-busy.txt").writeText(out.toString())
        compose.mainClock.autoAdvance = true
    }

    @Test fun swipe() {
        begin(Tab.Calls); var gone = false
        compose.setContent { ParleyTheme(false, false, false, null) { androidx.compose.foundation.layout.Column(androidx.compose.ui.Modifier.fillMaxSize().padding(top = 80.dp)) {
            repeat(4) { i -> app.parley.android.ui.components.SwipeAway(true, onGone = { gone = true }) { androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.fillMaxWidth().height(72.dp).padding(20.dp)) { app.parley.android.ui.components.Txt("Call number $i", app.parley.android.ui.theme.P.type.body, app.parley.android.ui.theme.P.colors.foreground) } } }
        } } }; settle(500)
        compose.mainClock.autoAdvance = false
        val row = compose.onNodeWithText("Call number 1")
        row.performTouchInput { down(Offset(width * 0.9f, centerY)) }
        for (i in 0 until 9) { row.performTouchInput { moveBy(Offset(-90f, 0f), 16) }; step("sw$i", 1) }
        check(!gone) { "gone before it was let go" }
        row.performTouchInput { up() }; step("sw-up", 10, 32); settle(700)
        check(gone) { "pulled far and still there" }
        compose.mainClock.autoAdvance = true
    }

    @Test fun audience() {
        begin(Tab.Updates); val f = friend("Ana Silva")
        runBlocking { repo.engine.newGroup("Beach crew", "", listOf(f.me()!!.id)); repo.refresh() }
        compose.setContent { Dressed() }; keys(0); settle(2500)
        compose.runOnUiThread { app.parley.android.ui.updates.audienceSheet(app.parley.android.ui.updates.ShareChoice()) }; settle(2500); shot("au")
    }

    @Test fun album() {
        val r = chat { _, _ -> val pr = runBlocking { pal.openDirect(repo.me.value!!.id) }
            pal.sendAlbum(pr, (0..3).map { k -> shade(800, 1000, -0x8b5cf6 + k * 0x3020, -0x22d3ee * (k + 1) or -0x1000000).let { (b, t) -> uniffi.parley_core.AlbumPhoto(b, "image/jpeg", 800, 1000, t) } }, "", null) }
        waitFor("the album") { rows(r).any { it.kind == "album" } }
        open(r); settle(2500); compose.onRoot().performTouchInput { click(Offset(width * 0.2f, height * 0.7f)) }; settle(3000); shot("al-0")
        compose.mainClock.autoAdvance = false
        compose.onRoot().performTouchInput { click(Offset(width * 0.2f, height * 0.7f)) }; step("al-in", 12, 32); settle(900); shot("al-open")
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; step("al-out", 10, 32); settle(700); shot("al-end")
        compose.mainClock.autoAdvance = true
    }

    @Test fun event() {
        val r = chat(); open(r)
        compose.runOnUiThread { app.parley.android.ui.thread.eventSheet(r) }; settle(1500); shot("ev-0")
        compose.mainClock.autoAdvance = false
        val day = compose.onAllNodesWithText(t("calls.schedule.starts"), useUnmergedTree = true).onLast().fetchSemanticsNode().boundsInRoot
        compose.onRoot().performTouchInput { down(Offset(width * 0.56f, day.center.y)); advanceEventTime(40); up() }; step("ev-cal", 8, 48); settle(700)
        tap(compose.onAllNodesWithContentDescription(t("thread.schedule.nextMonth")).onLast()); step("ev-mon", 8, 48)
        compose.mainClock.autoAdvance = true
    }

    // ----- 29 December: tabs held, a finger down a menu, panels that go under glass, pure black -----

    private fun look(dark: Boolean, black: Boolean) { compose.runOnUiThread { repo.changeSettings(org.json.JSONObject().put("theme", if (dark) "dark" else "light").put("darkBlack", black)) }; settle(900) }

    @Test fun tabsHeld() {
        chat(); compose.setContent { Dressed() }; compose.waitForIdle(); keys(0); settle(2500)
        for ((i, l) in listOf(false to false, true to true).withIndex()) {
            look(l.first, l.second)
            compose.mainClock.autoAdvance = false
            val y = 852f * 3 - 120f - 90f
            compose.onRoot().performTouchInput { down(Offset(width * 0.2f, y)) }; step("tb-$i-dn", 6, 48)
            for (k in 1..6) { compose.onRoot().performTouchInput { moveTo(Offset(width * (0.2f + 0.09f * k), y)) }; settle(50); if (k % 2 == 0) shot("tb-$i-mv$k") }
            settle(600); shot("tb-$i-over"); compose.onRoot().performTouchInput { up() }; step("tb-$i-up", 8, 48)
            compose.mainClock.autoAdvance = true
            compose.runOnUiThread { Tabs.current = Tab.Chats }; settle(700)
        }
    }

    @Test fun menuFinger() {
        chat(); compose.runOnUiThread { }; Tabs.current = Tab.Updates; Tabs.opened.add(Tab.Updates); compose.setContent { Dressed() }; compose.waitForIdle(); keys(0); settle(3000); shot("mf-page")
        compose.mainClock.autoAdvance = false
        fun more() = tap(compose.onAllNodesWithContentDescription(t("common.more")).onFirst())
        more(); step("mf-in", 12, 32); settle(700); shot("mf-up")
        val a = compose.onAllNodesWithText(t("status.privacyButton"), useUnmergedTree = true).onLast().fetchSemanticsNode().boundsInRoot
        val b = compose.onAllNodesWithText(t("channels.create.title"), useUnmergedTree = true).onLast().fetchSemanticsNode().boundsInRoot
        compose.onRoot().performTouchInput { down(a.center) }; settle(150); shot("mf-on1")
        for (k in 1..5) { compose.onRoot().performTouchInput { moveTo(a.center + (b.center - a.center) * (k / 5f)) }; settle(50); shot("mf-sl$k") }
        settle(400); shot("mf-on2"); compose.onRoot().performTouchInput { up() }; step("mf-out", 10, 32)
        compose.mainClock.autoAdvance = true
        waitFor("the new channel drawer") { Sheets.open }; settle(1200); shot("mf-channel")
    }

    @Test fun panels() {
        val r = chat(); app.parley.android.ui.thread.EmojiSet.tab = "emoji"; open(r)
        tap(compose.onAllNodesWithContentDescription(t("thread.composer.emoji")).onLast()); settle(3000); shot("pn-emoji")
        fun up(by: Float = 0.2f) { compose.onRoot().performTouchInput { swipe(Offset(width * 0.5f, height * 0.85f), Offset(width * 0.5f, height * (0.85f - by)), 300) }; settle(900) }
        fun down(by: Float = 0.2f) { compose.onRoot().performTouchInput { swipe(Offset(width * 0.5f, height * 0.65f), Offset(width * 0.5f, height * (0.65f + by)), 300) }; settle(200) }
        up(); up(); shot("pn-emoji-s")
        tap(compose.onAllNodesWithText(t("thread.emoji.stickers"), useUnmergedTree = true).onLast()); settle(9000); shot("pn-stick"); up(); shot("pn-stick-s")
        tap(compose.onAllNodesWithText(t("thread.emoji.gifs"), useUnmergedTree = true).onLast()); settle(1500)
        tap(compose.onAllNodesWithText(t("thread.gif.trending"), useUnmergedTree = true).onLast()); settle(4500); shot("pn-gif"); up(); up(); shot("pn-gif-s"); down(); shot("pn-gif-b1"); down(); shot("pn-gif-b2")
        look(true, true); settle(500); shot("pn-gif-black")
    }

    @Test fun black() {
        chat(); compose.setContent { Dressed() }; compose.waitForIdle(); keys(0); settle(2000); look(true, true); shot("bk-chats")
        compose.runOnUiThread { Tabs.current = Tab.Settings; Tabs.opened.add(Tab.Settings) }; settle(1500); shot("bk-settings")
        val nav = app.parley.android.ui.nav.Navigator.here!!.get()!!
        compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.Devices) }; settle(2500); shot("bk-devices")
        tap(compose.onAllNodesWithText(t("settings.mode.online").replaceFirstChar { it.titlecase() }, substring = true, useUnmergedTree = true).onFirst()); settle(1500); shot("bk-device")
        compose.runOnUiThread { Sheets.close() }; settle(800); look(false, false); shot("bk-devices-day")
        compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.Appearance); repo.changeSettings(org.json.JSONObject().put("messageSize", 19)) }; settle(1500)
        tap(compose.onAllNodesWithContentDescription(t("common.more")).onLast()); settle(1200); shot("bk-reset")
    }

    /** Photos and videos picked together: one album, there and back, its video whole at the other end. */
    @Test fun mixed() {
        val clip = File("/tmp/clip-test.mp4").readBytes()
        fun part(k: Int, video: Boolean): uniffi.parley_core.AlbumPhoto {
            val (b, th) = shade(900, 900, -0x8b5cf6 + k * 0x3020, -0x22d3ee * (k + 1) or -0x1000000)
            val f = if (video) File.createTempFile("clip", ".mp4").apply { writeBytes(clip) } else null
            return uniffi.parley_core.AlbumPhoto(b, "image/jpeg", 900, 900, th, f?.absolutePath ?: "", if (video) 4.0 else 0.0)
        }
        val r = chat { e, r -> e.sendAlbum(r, listOf(part(0, false), part(1, true), part(2, false), part(3, true)), "Saturday", null) }
        val back = runBlocking { pal.openDirect(repo.me.value!!.id) }
        waitFor("it at the other end") { pal.messages(back, null, 20).any { it.kind == "album" } }
        val got = pal.messages(back, null, 20).single { it.kind == "album" }
        check(got.media.map { it.clip.isNotEmpty() } == listOf(false, true, false, true)) { "clips ${got.media}" }
        check(pal.messages(back, null, 20).none { it.kind == "video" }) { "a video of its own" }
        val out = File.createTempFile("got", ".mp4"); runBlocking { pal.saveMedia(got.media[1].clip, out.absolutePath) }
        check(out.readBytes().contentEquals(clip)) { "not the same video" }
        pal.sendAlbum(back, listOf(part(4, true), part(5, false)), "", null)
        waitFor("the other's album") { rows(r).any { it.kind == "album" && !it.mine } }
        open(r); settle(3000); shot("mx-chat")
        compose.onAllNodesWithContentDescription(t("thread.composer.emoji")).onLast().let { tap(it) }; settle(2500); shot("mx-panel")
        compose.onRoot().performTouchInput { swipe(Offset(width * 0.5f, height * 0.85f), Offset(width * 0.5f, height * 0.6f), 300) }; settle(1200); shot("mx-panel-s")
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(1500)
        compose.onRoot().performTouchInput { click(Offset(width * 0.7f, height * 0.5f)) }; settle(2500); shot("mx-open")
    }

    /** The account page: its pictures open whole, nothing behind them answers, and a field stays clear of the keys. */
    @Test fun account() {
        chat { _, r -> run { listOf("\uD83D\uDE02", "\uD83D\uDE02\u2764\uFE0F", "\uD83D\uDE02\u2764\uFE0F\uD83D\uDD25").forEach { repo.send(r, it, null) } } }.let { open(it); shot("ac-jumbo") }
        val nav = app.parley.android.ui.nav.Navigator.here!!.get()!!
        compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.Account) }; settle(2500); shot("ac-page")
        val w = compose.onRoot().fetchSemanticsNode().size.width.toFloat(); val h = compose.onRoot().fetchSemanticsNode().size.height.toFloat()
        val cams = compose.onAllNodesWithContentDescription(t("media.photo.take"))
        val cam = cams[1].fetchSemanticsNode().boundsInRoot
        val band = cams[0].fetchSemanticsNode().boundsInRoot
        val face = Offset(w / 2, cam.top - 60f)
        compose.onRoot().performTouchInput { click(face) }; settle(900); shot("ac-face-menu")
        check(app.parley.android.ui.components.Menus.spec != null) { "no menu from the empty photo" }
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(900)
        // A picture that isn't three to one, as a phone takes them.
        val pic = File.createTempFile("pic", ".jpg"); val b = android.graphics.Bitmap.createBitmap(3000, 2250, android.graphics.Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(b).apply {
            val p = android.graphics.Paint(3); p.shader = android.graphics.LinearGradient(0f, 0f, 0f, 2250f, -0xe0a060, -0x204070, android.graphics.Shader.TileMode.CLAMP); drawPaint(p); p.shader = null
            p.color = -1; drawCircle(2300f, 500f, 220f, p); p.color = -0xd0b090; drawPath(android.graphics.Path().apply { moveTo(0f, 2250f); lineTo(900f, 900f); lineTo(1600f, 1800f); lineTo(2200f, 1200f); lineTo(3000f, 2250f); close() }, p)
            p.color = -1; p.textSize = 60f; drawText("fine print to stay sharp", 200f, 2150f, p); drawText("top edge", 200f, 90f, p)
        }
        pic.outputStream().use { b.compress(android.graphics.Bitmap.CompressFormat.JPEG, 95, it) }
        val uri = android.net.Uri.fromFile(pic)
        val wide = app.parley.android.ui.settings.widePhoto(compose.activity, uri)!!; val face2 = app.parley.android.ui.settings.squarePhotoOf(compose.activity, uri)!!
        fun dim(x: ByteArray) = android.graphics.BitmapFactory.decodeByteArray(x, 0, x.size).let { it.width to it.height }
        check(dim(wide) == (2048 to 1536) && wide.size <= 512 * 1024) { "banner ${dim(wide)} ${wide.size}" }
        check(dim(face2) == (1080 to 1080) && face2.size <= 512 * 1024) { "photo ${dim(face2)} ${face2.size}" }
        check(runBlocking { repo.setBanner(wide) && repo.setPhoto(face2) }) { "not taken by the server" }
        settle(2500); shot("ac-set")
        compose.onRoot().performTouchInput { click(Offset(w * 0.3f, band.top - 20f)) }; settle(2500); shot("ac-banner")
        check(app.parley.android.ui.components.Overlays.current != null) { "banner not opened" }
        compose.onRoot().performTouchInput { click(cam.center) }; settle(700)
        compose.onRoot().performTouchInput { click(Offset(w / 2, h * 0.72f)) }; settle(900); shot("ac-banner-after")
        check(app.parley.android.ui.components.Menus.spec == null) { "the camera behind answered" }
        check(app.parley.android.ui.components.Overlays.current != null) { "closed by a tap" }
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(1200)
        compose.onRoot().performTouchInput { click(face) }; settle(2000); shot("ac-photo")
        check(app.parley.android.ui.components.Overlays.current != null) { "photo not opened" }
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(1200)
        // The lowest field in sight, then the keys over where it was.
        val f = compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).fetchSemanticsNodes().filter { it.boundsInRoot.bottom < h - 150 && it.boundsInRoot.height > 20 }.maxByOrNull { it.boundsInRoot.bottom } ?: error("no field")
        compose.onRoot().performTouchInput { click(f.boundsInRoot.center) }; settle(300); keys(1000); settle(1500); shot("ac-field"); compose.onRoot().performTouchInput { swipe(Offset(w / 2, h * 0.5f), Offset(w / 2, h * 0.3f), 300) }; settle(600); shot("ac-field-2")
        val on = compose.onAllNodes(androidx.compose.ui.test.isFocused()).fetchSemanticsNodes().maxByOrNull { it.boundsInRoot.top }!!.boundsInRoot
        check(on.bottom < h - 1000 && on.top > 100) { "field at $on of $h" }
        // The keys going: what was under them is there already, all the way down.
        for (k in listOf(1000, 700, 400, 0)) { keys(k); settle(100); shot("ac-shut-$k") }
        // From the very foot of the page too.
        keys(1000); settle(300)
        repeat(6) { compose.onRoot().performTouchInput { swipe(Offset(w / 2, h * 0.5f), Offset(w / 2, h * 0.15f), 200) }; settle(400) }
        for (k in listOf(1000, 500, 0)) { keys(k); settle(100); shot("ac-foot-$k") }
    }

    /** New contact's lowest field, over the keys; then the keys going. */
    @Test fun contactKeys() {
        chat(); compose.setContent { Dressed() }; compose.waitForIdle(); keys(0); settle(2000)
        val nav = app.parley.android.ui.nav.Navigator.here!!.get()!!
        compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.NewContact) }; settle(2500)
        val h = compose.onRoot().fetchSemanticsNode().size.height.toFloat()
        val f = compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).fetchSemanticsNodes().filter { it.boundsInRoot.bottom < h - 150 && it.boundsInRoot.height > 20 }.maxByOrNull { it.boundsInRoot.bottom }!!
        shot("ck-0"); compose.onRoot().performTouchInput { click(f.boundsInRoot.center) }; settle(300); for (k in listOf(300, 700, 1000)) { keys(k); settle(60) }; settle(1500); shot("ck-1000")
        val on = compose.onAllNodes(androidx.compose.ui.test.isFocused()).fetchSemanticsNodes().maxByOrNull { it.boundsInRoot.top }!!.boundsInRoot
        check(on.bottom < h - 1000 && on.top > 100) { "field at $on of $h" }
        for (k in listOf(600, 0)) { keys(k); settle(100); shot("ck-shut-$k") }
    }
}
