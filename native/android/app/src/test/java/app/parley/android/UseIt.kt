package app.parley.android

import android.graphics.Bitmap
import android.graphics.Canvas
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.*
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.ui.AppRoot
import app.parley.android.ui.theme.ParleyTheme
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import uniffi.parley_core.Engine
import uniffi.parley_core.EngineEvent
import uniffi.parley_core.EngineListener
import com.github.takahirom.roborazzi.captureRoboImage
import java.io.File
import java.util.UUID

/**
 * The app used as a person uses it: tapped, held, dragged and typed into, the clock stepped a frame at a time. Each filmed move
 * leaves a strip of pictures (native/shots/use/) and a line in use.log with where things were on every frame.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w412dp-h915dp-xhdpi")
class UseIt {
    @get:Rule val compose = createComposeRule()
    private val out = File((System.getProperty("parley.shots") ?: "build/shots") + "/use").apply { mkdirs() }
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    private var tag = ""
    private fun log(s: String) { File(out, "$tag.log").appendText(s + "\n") }

    private fun begin(name: String) {
        tag = name; File(out, "$name.log").delete()
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats
        app.parley.android.ui.Tabs.opened.clear(); app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Chats)
        app.parley.android.ui.components.Sheets.clear(); app.parley.android.ui.components.Menus.clear()
        app.parley.android.ui.components.Toasts.clear(); app.parley.android.ui.components.Overlays.close()
        app.parley.android.ui.chats.BoardOverlay.close(); app.parley.android.ui.chats.PlanOverlay.close(); app.parley.android.ui.chats.PlanComposer.dismiss()
        runBlocking { repo.signUp("Tessa Quinn", "tessa" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
    }

    private fun friend(name: String): Engine {
        val dir = File.createTempFile("friend", "").apply { delete(); mkdirs() }
        val e = Engine(dir.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); e.start() }
        return e
    }

    private fun open() { compose.setContent {
        val st by repo.settings.collectAsState(); val dark = st.optString("theme", "light") == "dark"
        ParleyTheme(dark, dark && st.optBoolean("darkBlack"), false, app.parley.android.ui.theme.PlusColours.live.value ?: st.optString("plusTheme").ifEmpty { null }) { app.parley.android.ui.theme.RevealHost { AppRoot() } }
    }; compose.mainClock.autoAdvance = false; settle(1500); still("start") }
    private fun settle(ms: Long = 900) { repeat((ms / 48).toInt()) { compose.mainClock.advanceTimeBy(48); Thread.sleep(6) } }

    private fun picture(scale: Float = 1f): Bitmap {
        // Drawn to a file as the other tests do: captureToImage leaves out layers that are fading, and shows flicker that isn't there.
        val f = File(out, ".frame.png"); compose.onAllNodes(isRoot()).onFirst().captureRoboImage(f.absolutePath)
        val b = android.graphics.BitmapFactory.decodeFile(f.absolutePath)
        val s = 412f / b.width * scale
        return Bitmap.createScaledBitmap(b, (b.width * s).toInt(), (b.height * s).toInt(), true)
    }
    private fun save(b: Bitmap, name: String) { File(out, "$name.jpg").outputStream().use { b.compress(Bitmap.CompressFormat.JPEG, 82, it) } }

    private fun still(name: String) {
        runCatching { save(picture(), "$tag-$name") }.onFailure { log("no picture $name: $it") }
        log("## $name\n" + texts().joinToString(" | "))
    }

    private fun texts(): List<String> {
        val d = compose.density.density; val l = mutableListOf<String>()
        fun walk(n: SemanticsNode) {
            val b = n.boundsInRoot; val c = n.config
            val t = c.getOrNull(SemanticsProperties.Text)?.joinToString(" ") { it.text } ?: c.getOrNull(SemanticsProperties.ContentDescription)?.joinToString(" ")?.let { "[$it]" }
            if (!t.isNullOrBlank() && b.width > 1 && b.height > 1) l += "${t.replace('\n', ' ').take(44)}@${(b.left / d).toInt()},${(b.top / d).toInt()},${(b.width / d).toInt()}x${(b.height / d).toInt()}"
            n.children.forEach { walk(it) }
        }
        runCatching { compose.onAllNodes(isRoot(), true).fetchSemanticsNodes().forEach { walk(it) } }
        return l.distinct().take(90)
    }

    private fun words(t: String, sub: Boolean = false) = hasText(t, sub) or hasContentDescription(t, sub)
    private fun has(t: String, sub: Boolean = false) = compose.onAllNodes(words(t, sub)).fetchSemanticsNodes().isNotEmpty()

    /** Runs [act], then steps [frames] frames of 16ms: positions of [track] each frame, a picture every [every]. */
    private fun film(name: String, frames: Int = 45, every: Int = 3, track: Map<String, SemanticsMatcher> = emptyMap(), act: () -> Unit) {
        val d = compose.density.density; val pos = track.keys.associateWith { mutableListOf<String>() }; val pics = mutableListOf<Bitmap>()
        fun look() = track.forEach { (k, m) -> val b = runCatching { compose.onAllNodes(m, true).fetchSemanticsNodes().firstOrNull()?.boundsInRoot }.getOrNull(); pos[k]!! += if (b == null) "-" else "%.1f,%.1f".format(b.left / d, b.top / d) }
        runCatching { pics += picture(.4f) }; look(); act()
        for (i in 1..frames) { compose.mainClock.advanceTimeByFrame(); if (i % 4 == 0) Thread.sleep(4); look(); if (i % every == 0) runCatching { pics += picture(.4f) } }
        if (pics.isNotEmpty()) {
            val w = pics[0].width + 4; val h = pics[0].height + 4; val n = 8
            val s = Bitmap.createBitmap(w * n, h * ((pics.size + n - 1) / n), Bitmap.Config.ARGB_8888); val c = Canvas(s); c.drawColor(0xff888888.toInt())
            pics.forEachIndexed { i, p -> c.drawBitmap(p, (i % n * w).toFloat(), (i / n * h).toFloat(), null) }
            save(s, "$tag-$name-film")
        }
        log("## film $name (16ms a frame, picture every $every)"); pos.forEach { (k, v) -> log("$k: " + v.joinToString(" ")) }
    }

    private fun step(name: String, f: () -> Unit) = try { f() } catch (e: Throwable) { log("!! $name: ${e.toString().take(260).replace('\n', ' ')}"); still("err-$name") }
    private fun tap(m: SemanticsMatcher, last: Boolean = false) { compose.onAllNodes(m).let { if (last) it.onLast() else it.onFirst() }.performTouchInput { click() } }
    private fun tap(t: String, last: Boolean = false, sub: Boolean = false) = tap(words(t, sub), last)
    private fun back() { compose.runOnUiThread { androidx.test.core.app.ActivityScenario::class.java }; androidx.test.espresso.Espresso.pressBackUnconditionally(); settle(900) }
    private fun hold(m: SemanticsMatcher, last: Boolean = false) {
        val n = compose.onAllNodes(m).let { if (last) it.onLast() else it.onFirst() }
        n.performTouchInput { down(center) }; repeat(36) { compose.mainClock.advanceTimeByFrame() }; n.performTouchInput { up() }
    }

    /** Scrolls down a list drawn row by row until [n] is on it. */
    private fun reach(n: String) {
        var k = 0
        while (compose.onAllNodes(hasText(n)).fetchSemanticsNodes().isEmpty() && k++ < 8) { compose.onAllNodes(isRoot()).onFirst().performTouchInput { swipe(Offset(width / 2f, height * .7f), Offset(width / 2f, height * .45f), 250) }; settle(700) }
        runCatching { compose.onAllNodes(hasText(n)).onFirst().performScrollTo() }; settle(400)
        // Clear of the tab bar, so the tap lands on the row.
        var j = 0
        while (j++ < 4 && (compose.onAllNodes(hasText(n)).fetchSemanticsNodes().firstOrNull()?.boundsInRoot?.bottom ?: 0f) / compose.density.density > 780f) { compose.onAllNodes(isRoot()).onFirst().performTouchInput { swipe(Offset(width / 2f, height * .7f), Offset(width / 2f, height * .55f), 300) }; settle(600) }
    }

    /** The chat with Ben, opened again if the last step left it. */
    private fun thread() { app.parley.android.ui.components.Menus.clear(); app.parley.android.ui.components.Sheets.clear(); app.parley.android.ui.components.Overlays.close(); settle(400); if (!has("Attach", true)) { tap("Ben Ortiz"); settle(1500) } }

    private fun leaveSelect() { for (k in listOf("Cancel selection", "Cancel", "Done", "Close", "Back")) if (has(k)) { tap(k, true); return }; error("no key closes select: " + texts().take(40)) }

    /** Back to the list from wherever the last step left off. */
    private fun home(mark: String) {
        app.parley.android.ui.components.Menus.clear(); app.parley.android.ui.components.Sheets.clear(); app.parley.android.ui.components.Overlays.close(); settle(500)
        var n = 0; while (n++ < 4 && !has(mark)) back()
    }

    @Test fun lists() {
        begin("lists")
        val names = listOf("Ana Silva", "Ben Ortiz", "Chloe Park", "Dev Patel", "Ella Moore", "Finn Walsh", "Grace Lee", "Hugo Brandt", "Isla Reid", "Jack Moss", "Mia Wong", "Noah Reed", "Omar Aziz")
        for (n in names) { val f = friend(n); val c = runBlocking { repo.engine.openDirect(f.me()!!.id) }; repo.send(c, "Hi ${n.substringBefore(' ')}, are we on for Saturday?", null) }
        runCatching { val cara = friend("Cara Lim"); val c = runBlocking { cara.openDirect(repo.engine.me()!!.id) }; cara.sendText(c, "hello there", null)
            val ana = repo.engine.chats().first { it.name == "Ana Silva" }; runBlocking { repo.engine.act(org.json.JSONObject().put("type", "chat").put("chatId", ana.id).put("patch", org.json.JSONObject().put("archived", true)).toString()) }
            val e = System.currentTimeMillis() + 15000; while (System.currentTimeMillis() < e && !(repo.engine.chats().any { it.name == "Cara Lim" } && repo.engine.chats().any { it.archived })) { runBlocking { repo.refresh() }; Thread.sleep(100) } }.onFailure { log("setup: $it") }
        open(); still("chats")
        val row = hasText("Noah Reed"); val tr = mapOf("title" to hasText("Chats"), "field" to words("Search", true), "row" to row, "filter" to hasText("Unread"), "comm" to hasText("Communities"))
        step("b1") { film("b1-open", track = tr) { tap("Search", sub = true) }; still("b1-search"); film("b1-cancel", track = tr) { tap("Cancel", true) }; still("b1-after") }
        home("Calls"); step("b2") { tap("Search", sub = true); settle(); log("in search before the keyboard goes: " + has("Cancel")); film("b2-kb", track = tr) { compose.runOnUiThread { repoKeyboardClose() } }; still("b2-kb-closed"); if (has("Cancel")) { tap("Cancel", true); settle() } }
        step("b3") { film("b3-down", 60, track = tr) { compose.onAllNodes(isRoot()).onFirst().performTouchInput { swipe(Offset(width / 2f, height * .75f), Offset(width / 2f, height * .4f), 250) } }; still("b3-scrolled"); film("b3-up", 60, track = tr) { compose.onAllNodes(isRoot()).onFirst().performTouchInput { swipe(Offset(width / 2f, height * .3f), Offset(width / 2f, height * .85f), 250) } }; still("b3-back") }
        step("c1") { film("c1-down", 40, 2, tr) { compose.onAllNodes(row).onFirst().performTouchInput { down(center) } }; still("c1-holding"); film("c1-up", 30, 2, tr) { compose.onAllNodes(isRoot()).onFirst().performTouchInput { up() } }; still("c1-held") }
        step("c2") { film("c2-close", 50, 2, track = tr) { leaveSelect() }; still("c2-after") }
        home("Calls"); step("more") { film("more", 30) { tap("More") }; still("more-open"); back() }
        home("Calls"); step("newchat") { film("newchat", 40) { tap("New chat") }; still("e1-newchat"); film("e2-open", 45) { tap("New contact") }; still("e2-contact"); film("e2-leave", 50, 2) { androidx.test.espresso.Espresso.pressBackUnconditionally() }; still("e2-after"); back() }
        home("Calls"); step("calls") { tap("Calls", true); settle(1500); still("d1-calls"); film("calls-search") { tap("Search") }; compose.runOnUiThread { repoKeyboardClose() }; settle(); still("calls-kb-closed"); if (has("Cancel")) film("calls-cancel") { tap("Cancel", true) }; still("calls-after"); tap("More"); settle(); still("calls-more") }
    }

    /** What closing the keyboard does to a field that listens for it: the window's keyboard goes, the field keeps its focus. */
    private fun repoKeyboardClose() {
        val a = androidx.test.runner.lifecycle.ActivityLifecycleMonitorRegistry.getInstance().getActivitiesInStage(androidx.test.runner.lifecycle.Stage.RESUMED).firstOrNull() ?: return
        val v = a.window.decorView
        for (shown in listOf(true, false)) {
            val i = androidx.core.view.WindowInsetsCompat.Builder().setInsets(androidx.core.view.WindowInsetsCompat.Type.ime(), androidx.core.graphics.Insets.of(0, 0, 0, if (shown) 600 else 0)).setVisible(androidx.core.view.WindowInsetsCompat.Type.ime(), shown).build()
            v.dispatchApplyWindowInsets(i.toWindowInsets()!!)
        }
    }

    private fun jpg(c: Int, w: Int = 900, h: Int = 700): uniffi.parley_core.AlbumPhoto {
        val b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); val cv = Canvas(b); cv.drawColor(c); val p = android.graphics.Paint().apply { color = 0x55ffffff; strokeWidth = 40f }; for (i in 0..8) cv.drawLine(i * 120f, 0f, i * 120f + 300f, h.toFloat(), p)
        return uniffi.parley_core.AlbumPhoto(java.io.ByteArrayOutputStream().also { b.compress(Bitmap.CompressFormat.JPEG, 85, it) }.toByteArray(), "image/jpeg", w, h, app.parley.android.data.Photos.thumbOf(b))
    }

    @Test fun chat() {
        begin("chat"); val ben = friend("Ben Ortiz"); val chat = runBlocking { repo.engine.openDirect(ben.me()!!.id) }
        repeat(8) { repo.send(chat, "Message number ${it + 1}, about the ferry on Saturday", null) }; repo.send(chat, "Delete me", null); repo.send(chat, "ok", null)
        val end = System.currentTimeMillis() + 20000; while (System.currentTimeMillis() < end && !runCatching { ben.messages(chat, null, 30).any { it.body == "ok" } }.getOrDefault(false)) Thread.sleep(80)
        runBlocking { ben.sendText(chat, "Yes! Nine works for me", null) }
        runCatching { ben.sendAlbum(chat, listOf(jpg(0xff246eaa.toInt()), jpg(0xff1f6f5c.toInt()), jpg(0xffc8783c.toInt())), "Three from the ferry", null); ben.sendAlbum(chat, listOf(jpg(0xff246eaa.toInt()), jpg(0xff1f6f5c.toInt())), "", null) }.onFailure { log("album: $it") }
        val e2 = System.currentTimeMillis() + 20000; while (System.currentTimeMillis() < e2 && repo.engine.messages(chat, null, 30).count { it.kind == "album" && !it.waiting } < 2) { runBlocking { repo.refresh() }; Thread.sleep(100) }
        open(); step("open") { film("open", 45) { tap("Ben Ortiz") }; settle(1500); still("thread") }
        step("attach") { film("attach", 45, 2) { tap("Attach", sub = true) }; still("attach-open"); back(); still("attach-back") }
        step("emoji") { film("emoji", 45, 2) { tap("Emoji", sub = true) }; still("emoji-open"); back() }
        step("tapmsg") { film("tapmsg", 30) { compose.onAllNodes(words("Nine works", true)).onFirst().performTouchInput { doubleClick() } }; still("msg-tapped"); back() }
        runCatching { thread() }; step("holdmsg") { film("holdmsg", 40, 2, mapOf("msg" to hasText("Nine works", true))) { hold(hasText("Nine works", true)) }; still("msg-held"); film("unhold", 40, 2, mapOf("msg" to hasText("Nine works", true))) { leaveSelect() }; still("msg-unheld") }
        runCatching { thread() }; step("holdalbum") { val m = hasText("Three from the ferry", true); film("holdalbum", 40, 2) { hold(m) }; still("album-held"); back() }
        runCatching { thread() }; step("delete") { hold(hasText("Delete me")); settle(); tap("Delete", true); settle(); still("delete-ask"); film("delete", 45, 2) { tap(if (has("Delete for everyone")) "Delete for everyone" else "Delete for me", true) }; settle(1500); still("deleted"); log("deleted words here: " + texts().filter { it.contains("delet", true) }) }
        runCatching { thread() }; step("info") { film("info", 45) { tap("Ben Ortiz") }; settle(1200); still("info"); back() }
        step("list") { back(); settle(); still("list-after"); log("deleted words list: " + texts().filter { it.contains("delet", true) }) }
    }

    @Test fun settings() {
        begin("settings"); open(); repeat(3) { if (app.parley.android.ui.Tabs.current != app.parley.android.ui.Tab.Settings) { log("tap Settings"); tap("Settings", true); settle(1500) } }; still("home")
        step("melt") { film("melt", 40, 2) { compose.onAllNodes(isRoot()).onFirst().performTouchInput { swipe(Offset(width / 2f, height * .7f), Offset(width / 2f, height * .45f), 500) } }; still("melt-half"); compose.onAllNodes(isRoot()).onFirst().performTouchInput { swipe(Offset(width / 2f, height * .3f), Offset(width / 2f, height * .9f), 300) }; settle(); film("pull", 30, 2) { compose.onAllNodes(isRoot()).onFirst().performTouchInput { down(Offset(width / 2f, height * .3f)); repeat(16) { moveBy(Offset(0f, 30f)) } } }; compose.onAllNodes(isRoot()).onFirst().performTouchInput { up() }; settle(); still("pulled") }
        step("status") { film("status", 30, 2) { tap("Online") }; still("status-open"); if (has("Do Not Disturb")) { film("dnd", 40, 2) { tap("Do Not Disturb", true) }; settle(); still("dnd"); tap("Do Not Disturb"); settle(); still("dnd-open"); back() } }
        step("qr") { film("qr", 50, 2) { tap("QR", sub = true) }; settle(1500); still("qr"); back() }
        for (n in listOf("Account", "Parley Plus", "Privacy", "Safety", "Connect", "Family", "Business tools", "Chats", "Notifications", "Your data", "Appearance", "Help and about", "Linked devices")) step("page-$n") {
            home("Settings")
            reach(n); tap(hasText(n)); settle(1500); still("page-" + n.replace(' ', '_'))
            compose.onAllNodes(isRoot()).onFirst().performTouchInput { swipe(Offset(width / 2f, height * .85f), Offset(width / 2f, height * .05f), 200) }; settle(900); still("page-" + n.replace(' ', '_') + "-end"); back()
        }
    }

    /** Which tab opens for each tap, tapped as a finger does (down, five frames, up). */
    @Test fun tabTaps() {
        begin("tabTaps"); open()
        for (n in listOf("Settings", "Calls", "Settings", "Chats", "Updates", "Settings", "Connect", "Settings")) {
            val m = compose.onAllNodes(hasContentDescription(n)).onLast()
            m.performTouchInput { down(center) }; repeat(5) { compose.mainClock.advanceTimeByFrame() }; m.performTouchInput { up() }
            var f = 0; while (app.parley.android.ui.Tabs.current.name != n && f++ < 90) compose.mainClock.advanceTimeByFrame()
            log("$n -> ${app.parley.android.ui.Tabs.current.name} after $f frames")
            settle(700)
        }
        still("end")
        fun one(why: String, n: String) { val m = compose.onAllNodes(hasContentDescription(n)).onLast(); m.performTouchInput { down(center) }; repeat(5) { compose.mainClock.advanceTimeByFrame() }; m.performTouchInput { up() }; settle(1200); log("$why: $n -> ${app.parley.android.ui.Tabs.current.name}") }
        one("again", "Calls")
        app.parley.android.ui.components.Menus.clear(); settle(500); one("menus cleared", "Settings")
        app.parley.android.ui.components.Sheets.clear(); settle(500); one("sheets cleared", "Calls")
        app.parley.android.ui.components.Overlays.close(); settle(500); one("overlays closed", "Settings")
        compose.onAllNodes(hasContentDescription("Connect")).onLast().performTouchInput { click() }; settle(1200); log("click(): Connect -> ${app.parley.android.ui.Tabs.current.name}")
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { down(Offset(width * .9f, height * .955f)); up() }; settle(1200); log("root tap at Settings -> ${app.parley.android.ui.Tabs.current.name}")
    }

    private fun waitText(t: String, ms: Long = 15000, sub: Boolean = true): Boolean { val e = System.currentTimeMillis() + ms; while (System.currentTimeMillis() < e) { if (has(t, sub)) return true; compose.mainClock.advanceTimeBy(48); Thread.sleep(40) }; return has(t, sub) }
    private fun dragUp(px: Float, frames: Int = 40) { val r = compose.onAllNodes(isRoot()).onFirst(); val d = compose.density.density; r.performTouchInput { down(Offset(width / 2f, height * .7f)) }; film("drag-$px", frames, 2) { }; }
    private fun plus() {
        val me = repo.engine.me()!!.id; val now = System.currentTimeMillis()
        val sql = "INSERT INTO subscriptions (id, user_id, customer_id, price_id, billing_interval, status, period_end, cancel_at_end, started, event_created, updated_at) VALUES ('test:$me', '$me', 'cus_test', 'price_test', 'monthly', 'active', ${now + 30L * 86_400_000}, false, $now, $now, $now)"
        ProcessBuilder("psql", "postgres://e2e:e2e-local-only@localhost:5432/parley_e2e", "-c", sql).redirectErrorStream(true).start().waitFor(); runBlocking { repo.refresh() }
    }
    /** The page pushed up a little on each frame, a picture every second one, then let go. */
    private fun slowScroll(name: String, by: Float, n: Int = 44) {
        val r = compose.onAllNodes(isRoot()).onFirst(); val pics = mutableListOf<Bitmap>(); r.performTouchInput { down(Offset(width / 2f, height * (if (by < 0) .75f else .3f))) }
        for (i in 0 until n) { r.performTouchInput { moveBy(Offset(0f, by)) }; compose.mainClock.advanceTimeByFrame(); if (i % 2 == 0) pics += picture(.4f) }
        r.performTouchInput { up() }; settle(700)
        val w = pics[0].width + 4; val h = pics[0].height + 4; val s = Bitmap.createBitmap(w * 8, h * ((pics.size + 7) / 8), Bitmap.Config.ARGB_8888); val c = Canvas(s); c.drawColor(0xff888888.toInt())
        pics.forEachIndexed { i, p -> c.drawBitmap(p, (i % 8 * w).toFloat(), (i / 8 * h).toFloat(), null) }; save(s, "$tag-$name-film")
    }

    @Test fun channel() {
        begin("channel"); val ravi = friend("Ravi Kumar"); val name = "Bondi Swim " + UUID.randomUUID().toString().take(4)
        val id = org.json.JSONObject(runBlocking { ravi.callAction("createChannelAction", org.json.JSONArray().put(org.json.JSONObject().put("name", name).put("description", "Ocean swims every weekend, all levels welcome.").put("visibility", "discoverable")).toString()) }).getString("channelId")
        runBlocking { for (w in listOf("Lap night: warm up at six, then sets of four.", "New caps are in at the kiosk.", "Bring fins on Tuesday.", "The kiosk is closed on Sunday.", "Tide is low at noon, so swim early.", "Saturday swim moves to 7am, meet at the kiosk.")) ravi.callAction("postToChannel", org.json.JSONArray().put(id).put(w).toString()); repo.action("followChannelAction", org.json.JSONArray().put(id).put(true).toString()) }
        app.parley.android.ui.settings.Camera.pretend = null
        open(); tap("Updates", true); settle(1500); waitText(name); still("updates")
        step("open") { film("open", 40, 2) { tap(name) }; waitText("Tide is low"); settle(1200); still("feed") }
        step("thumbs") { fun st(w: String) = log("thumbs $w: " + compose.onAllNodes(hasContentDescription("\uD83D\uDC4D", true) or hasContentDescription("\uD83D\uDC4E", true)).fetchSemanticsNodes().filter { n -> n.config.getOrNull(SemanticsProperties.Selected) == true }.map { n -> "" + n.config.getOrNull(SemanticsProperties.ContentDescription) + n.config.getOrNull(SemanticsProperties.Selected) + n.boundsInRoot })
            st("before"); fun seen(e: String) = compose.onAllNodes(hasContentDescription(e, true)).let { l -> l[l.fetchSemanticsNodes().indices.filter { i -> l.fetchSemanticsNodes()[i].boundsInRoot.let { b -> b.height > 20f && b.bottom < 820f * compose.density.density } }.maxBy { i -> l.fetchSemanticsNodes()[i].boundsInRoot.top }] }
            val up = seen("\uD83D\uDC4D"); val dn = seen("\uD83D\uDC4E")
            film("thumb-one", 60, 3) { up.performTouchInput { down(center) }; repeat(4) { compose.mainClock.advanceTimeByFrame() }; up.performTouchInput { up() } }; settle(1500); st("one up"); still("thumb-one")
            film("thumbs", 90, 3) { for (n in listOf(dn, up, dn, up, dn)) { n.performTouchInput { down(center) }; repeat(3) { compose.mainClock.advanceTimeByFrame() }; n.performTouchInput { up() }; repeat(6) { compose.mainClock.advanceTimeByFrame() } } }; settle(1500); st("ends down"); still("thumbs") }
        step("search") { film("search", 40, 2) { tap(hasContentDescription("Search"), true) }; settle(); compose.onAllNodes(hasSetTextAction()).onLast().performTextInput("kiosk"); waitText("1 of"); settle(); still("search"); tap("Show as list"); settle(1200); still("list"); tap("Show as chat"); settle(); film("search-close", 40, 2) { tap("Close search", true) }; settle(); still("search-closed") }
        step("info") { film("info", 50, 2) { tap("Channel info") }; settle(1500); still("info"); slowScroll("melt", -14f); still("info-scrolled"); film("back-scrolled", 40, 2) { androidx.test.espresso.Espresso.pressBackUnconditionally() }; settle(); still("back"); tap("Channel info"); settle(1500); film("back-top", 40, 2) { tap("Back", true) } }
        step("more") { tap("More", true, true); settle(); still("more") }
    }

    @Test fun people() {
        begin("people"); val ben = friend("Ben Ortiz"); runCatching { runBlocking { ben.setPhoto(File("/home/claude/work/portrait.jpg").readBytes(), "image/jpeg"); ben.setSettings(org.json.JSONObject().put("photoVisibility", "everyone").toString()); check(repo.setPhoto(File("/home/claude/work/portrait.jpg").readBytes())) } }.onFailure { log("photo: $it") }
        val chat = runBlocking { repo.engine.openDirect(ben.me()!!.id) }; repo.send(chat, "Hello", null); val group = runBlocking { repo.engine.newGroup("Ferry crew", "Who is on which boat", listOf(ben.me()!!.id)) }
        runCatching { runBlocking { repo.engine.setChatPicture(group, "photo", File("/home/claude/work/portrait.jpg").readBytes(), "image/jpeg") } }
        val e = System.currentTimeMillis() + 12000; while (System.currentTimeMillis() < e && !repo.engine.chats().any { it.id == chat && it.photo.isNotEmpty() }) { runBlocking { repo.refresh() }; Thread.sleep(100) }
        open(); val hole = { val d = compose.density.density; app.parley.android.ui.settings.Camera.pretend = app.parley.android.ui.settings.CameraHole(206 * d, 15 * d, 6 * d, 6 * d, true) }; hole()
        for (who in listOf("Ferry crew", "Ben Ortiz")) step(who) { home(who); tap(who); settle(1500); film("info-$who", 40, 2) { tap(who) }; settle(1800); still("info-$who"); slowScroll("melt-$who", -14f); still("melted-$who"); compose.onAllNodes(isRoot()).onFirst().performTouchInput { swipe(Offset(width / 2f, height * .3f), Offset(width / 2f, height * .95f), 250) }; settle(); slowScroll("pull-$who", 14f); still("pulled-$who"); back(); back() }
        step("me") { home("Settings"); still("before-me"); tap("Settings", true); settle(1500); slowScroll("melt-me", -14f); compose.onAllNodes(isRoot()).onFirst().performTouchInput { swipe(Offset(width / 2f, height * .3f), Offset(width / 2f, height * .95f), 250) }; settle(); slowScroll("pull-me", 14f); still("pulled-me") }
        app.parley.android.ui.settings.Camera.pretend = null
    }

    @Test fun cards() {
        begin("cards"); val ben = friend("Ben Ortiz"); val chat = runBlocking { ben.openDirect(repo.engine.me()!!.id) }; ben.sendText(chat, "Which day?", null)
        val e = System.currentTimeMillis() + 15000; while (System.currentTimeMillis() < e && repo.engine.messages(chat, null, 5).none { !it.waiting }) { runBlocking { repo.refresh() }; Thread.sleep(100) }
        repo.send(chat, "Any day but Monday", null); open(); tap("Ben Ortiz"); settle(1500); still("thread")
        step("rec") { ben.typing(chat, "recording"); waitText("recording"); film("rec", 48, 3) {}; still("rec") }
        step("grow") { ben.typing(chat, "typing"); waitText("typing"); settle(500); still("typing"); ben.sendText(chat, "Saturday works for me. I will bring the caps, you bring lunch, and we meet at the north end around seven.", null); val t = System.currentTimeMillis() + 10000; while (System.currentTimeMillis() < t && repo.engine.messages(chat, null, 20).none { it.body.startsWith("Saturday works") && !it.waiting }) Thread.sleep(30); org.robolectric.shadows.ShadowLooper.idleMainLooper(); film("grow", 48, 2) {}; still("grown") }
        step("live") { ben.shareLiveLocation(chat, -27.4698, 153.0251, 60u, null, org.json.JSONObject().put("lat", -27.48).put("lng", 153.04).put("name", "North end").toString()); settle(3000); Thread.sleep(1500); settle(1500); still("live") }
        step("copy") { tap("Any day but Monday"); settle(); film("copy", 48, 2) { tap("Copy") }; still("copied") }
        step("find") { tap(if (has("Chat options")) "Chat options" else "More options", true); settle(); film("find", 40, 2) { tap("Search", true) }; settle(); still("find"); film("find-close", 40, 2) { tap("Close search") } }
    }

    @Test fun stories() {
        begin("stories"); open(); tap("Updates", true); settle(1500)
        step("text") { film("text", 45, 3) { tap("My updates", sub = true) }; settle(1200); still("text"); compose.onAllNodes(hasSetTextAction()).onFirst().performTextInput("Sunrise swim done"); settle(); still("text-typed"); if (has("Backgrounds")) { tap("Backgrounds"); settle(); still("text-colour") } }
    }

    @Test fun album() {
        begin("album"); val ben = friend("Ben Ortiz")
        val start = System.currentTimeMillis() - 86_400_000L; val plan = org.json.JSONObject().put("v", 1).put("title", "Dolomites").put("place", "Cortina").put("tz", "Australia/Brisbane").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", start))).put("fixed", 0).put("cover", 19)
        val made = org.json.JSONObject(runBlocking { repo.engine.makePlan(plan.toString(), "Tessa Quinn") }); val id = made.optString("id"); val key = made.optString("key")
        fun jpeg(n: Int, w: Int, h: Int) = ParleyApp.instance.assets.open("plan-covers/$n.webp").use { android.graphics.BitmapFactory.decodeStream(it) }.let { Bitmap.createScaledBitmap(it, w, h, true) }.let { b -> java.io.ByteArrayOutputStream().also { b.compress(Bitmap.CompressFormat.JPEG, 82, it) }.toByteArray() }
        runBlocking { ben.planAnswer(id, key, org.json.JSONObject().put("name", "Ben Ortiz").put("choice", "yes").put("can", org.json.JSONArray(listOf(0))).put("bring", org.json.JSONArray()).put("plus", 0).put("replies", org.json.JSONArray()).put("note", "").toString()); for (n in 20..27) (if (n % 2 == 0) ben else repo.engine).planPhotoAdd(id, key, jpeg(n, 900, 1200), jpeg(n, 360, 480)) }
        open(); compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(id, key, null) }; waitText("Dolomites"); settle(2500); Thread.sleep(1500); settle(1500); still("plan")
        step("album") { val m = hasText("lbum", true) and hasClickAction(); log("album keys: " + compose.onAllNodes(hasText("hoto", true) or hasText("lbum", true)).fetchSemanticsNodes().map { n -> n.config.getOrNull(SemanticsProperties.Text).toString().take(40) }); runCatching { compose.onAllNodes(hasText("Photos")).onFirst().performScrollTo() }; settle(); still("plan-lower"); val t = compose.onAllNodes(m).fetchSemanticsNodes().isNotEmpty(); if (t) { compose.mainClock.autoAdvance = true; compose.onAllNodes(m).onFirst().performScrollTo(); compose.mainClock.autoAdvance = false; settle(); compose.onAllNodes(m).onFirst().performTouchInput { click() } } else compose.onAllNodes(hasText("Photos")).onFirst().performTouchInput { click(Offset(centerX, bottom + 120f)) }; settle(3000); Thread.sleep(800); settle(1500); still("album")
            val r = compose.onAllNodes(isRoot()).onFirst(); r.performTouchInput { down(Offset(width / 2f, height * .5f)) }; film("hold", 60, 4) {}; still("album-held"); r.performTouchInput { up() }; film("letgo", 60, 4) {}; still("album-after") }
    }

    @Test fun plusLooks() {
        begin("plusLooks"); plus(); open(); tap("Settings", true); settle(1500)
        step("page") { reach("Parley Plus"); tap(hasText("Parley Plus")); settle(2500); still("plus"); compose.onAllNodes(isRoot()).onFirst().performTouchInput { swipe(Offset(width / 2f, height * .85f), Offset(width / 2f, height * .1f), 250) }; settle(); still("plus-end") }
        step("colour") { reach("colour"); compose.onAllNodes(hasText("colour", true) and hasClickAction()).onLast().performTouchInput { click() }; settle(1500); still("colour"); film("colour-pick", 40, 2) { compose.onAllNodes(isRoot()).onLast().performTouchInput { click(Offset(width * .46f, height * .705f)) } }; settle(); still("colour-after") }
        app.parley.android.ui.components.Sheets.clear(); settle(); home("Appearance")
        step("bubbles") { still("before-bubbles"); tap("Settings", true); settle(); reach("Parley Plus"); tap(hasText("Parley Plus")); settle(1500); reach("Style your bubbles"); tap(hasText("Style your bubbles")); settle(2500); still("bubbles") }
    }

    @Test fun looks() {
        begin("looks"); open(); repeat(3) { if (app.parley.android.ui.Tabs.current != app.parley.android.ui.Tab.Settings) { log("tap Settings"); tap("Settings", true); settle(1500) } }; reach("Appearance"); tap(hasText("Appearance")); settle(1500); still("appearance")
        for (k in listOf("Dark", "Automatic", "Light", "Automatic", "Dark", "Light").withIndex()) step("theme") { film("theme${k.index}-${k.value}", 48, 2) { tap(k.value) } }
        step("fast") { film("fast", 60, 3) { for (k in listOf("Dark", "Automatic", "Light", "Dark", "Light", "Dark")) { tap(k); repeat(5) { compose.mainClock.advanceTimeByFrame() } } }; settle(2500); still("fast-end"); log("theme kept: " + repo.settings.value.optString("theme")); tap("Light"); settle(2000) }
        for (n in listOf("Background", "Chat colour", "Language")) step(n) {
            reach(n); film(n.replace(' ', '_'), 45) { tap(hasText(n)) }; settle(1800); still(n.replace(' ', '_'))
            if (n == "Night mode") { for ((i, k) in listOf("Always on", "Automatic", "Off", "Always on", "Off").withIndex()) film("night$i-" + k.replace(' ', '_'), 48, 2) { tap(k, true) } }
            if (n == "Chat colour" && has("Custom colour")) { film("custom", 45, 2) { tap("Custom colour", true) }; still("custom") }
            back(); app.parley.android.ui.components.Sheets.clear(); settle()
        }
    }

    @Test fun rest() {
        begin("rest"); open()
        for (n in listOf("Updates", "Connect", "Calls")) step(n) { film("tab-$n", 30) { tap(n, true) }; settle(1500); still(n); if (has("More")) { tap("More"); settle(); still("$n-more"); app.parley.android.ui.components.Menus.clear(); settle() } }
        step("channel") { tap("Updates", true); settle(); still("updates"); tap("New channel", sub = true); settle(1500); still("channel-new") }
        app.parley.android.ui.components.Sheets.clear(); settle()
        step("plan") { tap("Chats", true); settle(); tap("New chat"); settle(1200); film("plan", 45) { tap("New plan") }; settle(1500); still("plan-new"); if (has("Preview")) { tap("Preview"); settle(); still("plan-preview") }; tap("Date and time", sub = true); settle(1500); still("plan-time") }
    }
}
