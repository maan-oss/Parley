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

/** The list of 2 January: what moves, seen as it moves, and how much is done on each frame of it. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class SmoothShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } }
    }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/sm-$name.png")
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

    private fun open(r: String) {
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle(); keys(0)
        compose.runOnUiThread { repo.openRequest.value = r }
        settle(3000)
    }
    private fun nav() = app.parley.android.ui.nav.Navigator.here!!.get()!!
    private fun go(r: app.parley.android.ui.nav.Route) { compose.runOnUiThread { nav().push(r) }; settle(1800) }
    private fun back() { compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(1200) }
    private fun frames(name: String, n: Int, ms: Long = 32) { for (i in 0 until n) { compose.mainClock.advanceTimeBy(ms); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(6); shot("$name-%02d".format(i)) } }
    private fun desc(s: String) = compose.onAllNodesWithContentDescription(s).onLast()
    private val load get() = app.parley.android.ui.components.GlassLoad

    /** A page sliding in over a chat full of glass: its glass is drawn a few times as it comes and is settled, not on every frame. */
    @Test fun slide() {
        val (r, _) = chat(); open(r)
        compose.mainClock.autoAdvance = false
        tap(desc(t("thread.moreOptions"))); frames("menu", 8, 40); settle(900); shot("menu-open")
        val rows = compose.onAllNodesWithText(t("info.contactInfo"), useUnmergedTree = true)
        load.drawn = 0
        tap(rows.onLast())
        var n = 0
        for (i in 0 until 48) { compose.mainClock.advanceTimeByFrame(); org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.onRoot().fetchSemanticsNode(); if (i % 6 == 2) shot("slide-%02d".format(n++)) }
        val drew = load.drawn
        settle(1200); shot("slide-end")
        File("$shots/sm-slide.txt").writeText("glass drawn $drew times over 48 frames of a page coming")
        // Scrolled: the picture goes into the camera.
        app.parley.android.ui.settings.Camera.pretend = app.parley.android.ui.settings.CameraHole(compose.onRoot().fetchSemanticsNode().size.width / 2f, 52f, 30f, 30f, true)
        back(); go(app.parley.android.ui.nav.Route.LockChat(r, true)); back()
        app.parley.android.ui.settings.Camera.pretend = null
    }

    /** The picture at the top of a profile, drawn into the camera; let go of half way, it goes one way or the other. */
    @Test fun melts() {
        begin(Tab.Settings)
        app.parley.android.ui.settings.Camera.pretend = app.parley.android.ui.settings.CameraHole(393 * 3 / 2f, 54f, 32f, 32f, true)
        try {
            val b = android.graphics.Bitmap.createBitmap(900, 900, android.graphics.Bitmap.Config.ARGB_8888)
            android.graphics.Canvas(b).apply { val p = android.graphics.Paint(3); p.shader = android.graphics.LinearGradient(0f, 0f, 900f, 900f, 0xFFFFB36B.toInt(), 0xFF3A6BD8.toInt(), android.graphics.Shader.TileMode.CLAMP); drawPaint(p); p.shader = null; p.color = -1; drawCircle(450f, 380f, 150f, p); drawOval(200f, 560f, 700f, 1000f, p) }
            runBlocking { repo.setPhoto(java.io.ByteArrayOutputStream().also { b.compress(android.graphics.Bitmap.CompressFormat.JPEG, 90, it) }.toByteArray()) }
            compose.setContent { ParleyTheme(false) { AppRoot() } }; compose.waitForIdle(); keys(0); settle(2500)
            compose.mainClock.autoAdvance = false
            shot("melt-00")
            compose.onRoot().performTouchInput { down(Offset(width / 2f, height * 0.6f)); moveBy(Offset(0f, -40f)) }
            for (i in 1..11) { compose.onRoot().performTouchInput { moveBy(Offset(0f, -32f)) }; settle(60); shot("melt-%02d".format(i)) }
            compose.onRoot().performTouchInput { up() }; settle(1500); shot("melt-12-let-go")
        } finally { app.parley.android.ui.settings.Camera.pretend = null }
    }

    /** Turned on and then thought better of: with no PIN given, the chat is not locked and its switch says so. */
    @Test fun lockLetGo() {
        val (r, _) = chat(); open(r)
        tap(desc(t("thread.moreOptions"))); settle(900); tap(compose.onAllNodesWithText(t("info.contactInfo"), useUnmergedTree = true).onLast()); settle(1800)
        fun row() = compose.onAllNodes(hasText(t("info.lock.title")) and isToggleable()).onLast()
        row().performScrollTo(); settle(500); row().assertIsOff(); shot("lock-0")
        row().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick); settle(1800); shot("lock-1-pin")
        compose.onAllNodesWithText(t("info.lock.choose")).onLast().assertExists()
        back(); settle(600); shot("lock-2-back")
        row().assertIsOff()
    }

    /** The drawer of emoji, stickers and GIFs: one kind of bar, and the arrow that makes it as tall as the chat. */
    @Test fun drawer() {
        val (r, _) = chat(); app.parley.android.ui.thread.EmojiSet.tab = "emoji"; open(r)
        tap(desc(t("thread.composer.emoji"))); settle(2500); shot("dr-emoji")
        compose.mainClock.autoAdvance = false
        tap(desc(t("thread.text.more"))); frames("dr-grow", 6, 60); settle(1500); shot("dr-emoji-big")
        tap(compose.onAllNodesWithText(t("thread.emoji.stickers"), useUnmergedTree = true).onLast()); settle(5000); shot("dr-stickers-big")
        tap(compose.onAllNodesWithText(t("thread.emoji.gifs"), useUnmergedTree = true).onLast()); settle(2500); shot("dr-gifs-big")
        tap(desc(t("thread.text.less"))); settle(1500); shot("dr-gifs")
        tap(compose.onAllNodesWithText(t("thread.emoji.stickers"), useUnmergedTree = true).onLast()); settle(1500); shot("dr-stickers")
    }

    /** A day and a time picked on a new event, with the keys up and down. */
    @Test fun event() {
        begin(Tab.Chats); friend("Hitarth Shah")
        compose.setContent { ParleyTheme(false) { AppRoot() } }; compose.waitForIdle(); keys(0); settle(1500)
        go(app.parley.android.ui.nav.Route.Calendar())
        compose.mainClock.autoAdvance = false
        tap(desc(t("thread.event.new"))); settle(1500); shot("ev-form")
        val day = android.icu.text.DateFormat.getInstanceForSkeleton("EEEdMMM", app.parley.android.data.Fmt.javaLocale).format(java.util.Date())
        tap(compose.onAllNodesWithText(day, substring = true).onLast()); frames("ev-day", 7, 32); settle(900); shot("ev-day-open")
        tap(desc(t("thread.schedule.nextMonth"))); frames("ev-next", 4, 60); settle(700); shot("ev-next-open")
        val later = java.util.Calendar.getInstance().apply { add(java.util.Calendar.MONTH, 1); set(java.util.Calendar.DAY_OF_MONTH, 17) }
        desc(android.icu.text.DateFormat.getInstanceForSkeleton("EEEEdMMMM", app.parley.android.data.Fmt.javaLocale).format(later.time)).performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick); settle(900); shot("ev-picked")
        compose.onAllNodesWithText("17", substring = true).onLast().assertExists()
        tap(compose.onAllNodes(hasText(":00", substring = true)).onLast()); settle(900); shot("ev-time")
        back(); tap(compose.onAllNodesWithContentDescription(t("thread.event.place")).onLast()); keys(1000); settle(1200); shot("ev-keys")
    }

    /** A channel's own edit page has everything that can be changed about it. */
    @Test fun channel() {
        begin(Tab.Updates)
        val id = runBlocking { repo.action("createChannelAction", org.json.JSONArray().put(org.json.JSONObject().put("name", "Bondi Swim Club").put("description", "Ocean swims at 6").put("visibility", "link")).toString()) }!!.getString("channelId")
        compose.setContent { ParleyTheme(false) { app.parley.android.ui.updates.ChannelScreen(androidx.compose.runtime.remember { app.parley.android.ui.nav.Navigator(kotlinx.coroutines.MainScope()) }, id); Sheets.Host(); app.parley.android.ui.components.Menus.Host() } }
        waitFor("the channel") { compose.onAllNodesWithContentDescription("Channel info").fetchSemanticsNodes().isNotEmpty() }; settle(500); tap(desc("Channel info")); settle(1500)
        tap(desc(t("common.more"))); settle(900); tap(compose.onAllNodesWithText(t("channels.info.edit"), useUnmergedTree = true).onLast()); settle(1800); shot("ch-edit")
        compose.onAllNodesWithText(t("channels.create.public"), useUnmergedTree = true).onLast().performClick(); settle(900)
        compose.onAllNodesWithText(t("common.save")).onLast().performScrollTo(); settle(600); shot("ch-edit-low")
        compose.onAllNodesWithText(t("common.save")).onLast().performClick(); settle(2500); shot("ch-saved")
        check(!Sheets.open) { "not saved" }
    }

    /** The camera on one's own picture: its menu comes out of it and goes back. */
    @Test fun cameraKey() {
        begin(Tab.Settings); compose.setContent { ParleyTheme(false) { AppRoot() } }; compose.waitForIdle(); keys(0); settle(1500)
        go(app.parley.android.ui.nav.Route.Account)
        compose.mainClock.autoAdvance = false
        tap(compose.onAllNodesWithContentDescription(t("media.photo.take")).onLast()); frames("cam", 8, 32); settle(900); shot("cam-open")
        compose.runOnUiThread { app.parley.android.ui.components.Menus.close() }; frames("cam-shut", 9, 32)
    }

    /** What a menu leads to that has no such key: the menu goes, at once, where it is. */
    @Test fun leads() {
        begin(Tab.Chats); compose.setContent { ParleyTheme(false) { AppRoot() } }; compose.waitForIdle(); keys(0); settle(1500)
        compose.mainClock.autoAdvance = false
        tap(desc(t("common.more"))); settle(1200)
        tap(compose.onAllNodesWithText(t("chats.calendar.title"), useUnmergedTree = true).onLast()); frames("leads", 8, 32); settle(1200); shot("leads-end")
    }
}
