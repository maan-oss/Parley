package app.parley.android

import androidx.compose.ui.test.doubleClick
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.performTextInput
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.ui.AppRoot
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
import kotlin.math.abs

/**
 * Lists B, C, D and E (search, the chat list, messages, calls, new chat): each driven with real touches on a clock stepped one
 * frame at a time, and what moves is measured on every frame, so a jump, a pause or a step back fails the test.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class ChatsScreenShots {
    @get:Rule val compose = createComposeRule()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"

    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { compose.onRoot().captureRoboImage("$shots/fail-${d.methodName}.png") } }
    }

    @org.junit.Before
    fun onChats() {
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats
        app.parley.android.ui.Tabs.opened.clear()
        app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Chats)
        app.parley.android.ui.components.Sheets.clear()
        app.parley.android.ui.components.Menus.clear()
        app.parley.android.ui.components.Toasts.clear()
        app.parley.android.ui.components.Overlays.close()
        app.parley.android.ui.chats.ChatsView.view = "chats"
    }

    private fun friend(name: String): Engine {
        val dir = File.createTempFile("friend", "").apply { delete(); mkdirs() }
        val e = Engine(dir.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); e.start() }
        return e
    }
    private fun signUp() = runBlocking { ParleyApp.instance.repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
    private fun waitFor(what: String, check: () -> Boolean) { val end = System.currentTimeMillis() + 25_000; while (System.currentTimeMillis() < end) { if (check()) return; Thread.sleep(60) }; error("timed out: $what") }

    // ----- the clock, one frame at a time -----
    private fun frame(n: Int = 1) = repeat(n) { compose.mainClock.advanceTimeByFrame(); Thread.sleep(2); org.robolectric.shadows.ShadowLooper.idleMainLooper() }
    private fun settle(ms: Int = 900) = frame(ms / 16)
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/$name.png")
    private val d get() = compose.density.density

    private fun walk(n: SemanticsNode, f: (SemanticsNode) -> Unit) { f(n); n.children.forEach { walk(it, f) } }
    private fun find(ok: (SemanticsNode) -> Boolean): SemanticsNode? { var out: SemanticsNode? = null; walk(compose.onRoot(useUnmergedTree = true).fetchSemanticsNode()) { if (ok(it) && it.boundsInRoot.width > 0 && it.layoutInfo.isPlaced) out = it }; return out }
    private fun text(s: String) = find { n -> n.config.getOrNull(SemanticsProperties.Text)?.any { it.text == s } == true }
    private fun says(s: String) = find { n -> n.config.getOrNull(SemanticsProperties.ContentDescription)?.contains(s) == true }
    private fun x(n: SemanticsNode?) = n?.let { it.positionInRoot.x / d } ?: Float.NaN
    private fun y(n: SemanticsNode?) = n?.let { it.positionInRoot.y / d } ?: Float.NaN
    private fun tapAt(x: Float, y: Float) { compose.onRoot().performTouchInput { down(Offset(x * d, y * d)) }; frame(3); compose.onRoot().performTouchInput { up() } }
    private fun tap(n: SemanticsNode?) { val b = n!!.boundsInRoot; tapAt(b.center.x / d, b.center.y / d) }
    /** A finger put down, held and lifted. */
    private fun hold(n: SemanticsNode?, ms: Int = 640) { val b = n!!.boundsInRoot; compose.onRoot().performTouchInput { down(b.center) }; frame(ms / 16); compose.onRoot().performTouchInput { up() } }
    private fun drag(x: Float, from: Float, to: Float, frames: Int = 14) {
        compose.onRoot().performTouchInput { down(Offset(x * d, from * d)) }
        for (k in 1..frames) { frame(); compose.onRoot().performTouchInput { moveTo(Offset(x * d, (from + (to - from) * k / frames) * d)) } }
        frame(8) // no fling
        compose.onRoot().performTouchInput { up() }
    }
    /** What a thing does on every frame from now until [frames] have gone by. */
    private fun trace(frames: Int, at: () -> Float): List<Float> = (0 until frames).map { frame(); at() }
    /** One clean move: never back the way it came by more than [slack], and no single step out of proportion. */
    private fun oneMove(what: String, t: List<Float>, slack: Float = 1f, most: Float = 0.34f) {
        // What has gone altogether (its page taken away once it is off) has no place to be read.
        val v = t.dropWhile { it.isNaN() }.takeWhile { !it.isNaN() }
        println("TRACE $what " + v.joinToString(" ") { "%.1f".format(it) })
        val whole = v.last() - v.first()
        val dir = if (whole >= 0) 1 else -1
        for (i in 1 until v.size) {
            val step = (v[i] - v[i - 1]) * dir
            check(step >= -slack) { "$what goes back by ${-step} at frame $i" }
            check(step <= maxOf(3f, abs(whole) * most)) { "$what jumps by $step at frame $i of a move of $whole" }
        }
    }

    /** An account with enough chats to scroll: one friend, and groups with them. */
    private fun many(n: Int = 14): Pair<Engine, String> {
        val repo = ParleyApp.instance.repo
        signUp()
        val ravi = friend("Ravi Kumar")
        val direct = runBlocking { ravi.openDirect(repo.engine.me()!!.id) }
        for (i in 1..n) runBlocking { repo.engine.newGroup("Group ${('A' + i - 1)}", "", listOf(ravi.me()!!.id)) }
        ravi.sendText(direct, "See you at seven", null)
        waitFor("chats") { runBlocking { repo.refresh() }; repo.engine.chats().size >= n + 1 }
        return ravi to direct
    }
    private fun start() { compose.mainClock.autoAdvance = false; compose.setContent { focus = androidx.compose.ui.platform.LocalFocusManager.current; ParleyTheme(false) { AppRoot() } }; settle(2400) }
    private var focus: androidx.compose.ui.focus.FocusManager? = null

    // ----- B: search -----
    private fun searchThere(field: String, below: String, name: String, under: String) {
        val title0 = y(text(name)); val field0 = y(says(field)); val under0 = y(text(below))
        check(!field0.isNaN() && !under0.isNaN()) { "field and what is under it show: $field0 $under0" }
        // B1: opened from the top and cancelled, all of it is back exactly where it was.
        val row0 = y(text(under))
        tap(says(field))
        oneMove("$name rows rise", trace(60) { y(text(under)) }); settle(200)
        check(text("Cancel") != null) { "lifted" }
        shot("b1-$name-open")
        tap(text("Cancel"))
        // The field and the rows under what folds, both on every frame: the rows once dropped 109 in one.
        val ys = mutableListOf<Float>(); val rows = mutableListOf<Float>()
        for (i in 0 until 70) { frame(); ys += y(says(field)); rows += y(text(under)); 
            if (i in 3..13) { shot("b1-$name-cancelling-$i"); val a = text(below); println("TRACE fold $i '$below' " + (if (a == null) "none" else "y ${a.positionInRoot.y / d} h ${a.boundsInRoot.height / d}")) } }
        oneMove("$name field back", ys)
        oneMove("$name rows back", rows)
        check(abs(y(text(under)) - row0) < 1f) { "$name row ${y(text(under))} was $row0" }
        settle(600)
        shot("b1-$name-cancelled")
        check(abs(y(says(field)) - field0) < 1f) { "$name field ${y(says(field))} was $field0" }
        check(abs(y(text(below)) - under0) < 1f) { "$name under it ${y(text(below))} was $under0" }
        check(abs(y(text(name)) - title0) < 1f) { "$name title" }
        // Again after typing and scrolling the results.
        tap(says(field)); settle(700)
        drag(200f, 700f, 420f); settle(500)
        tap(text("Cancel")); settle(1400)
        check(abs(y(text(below)) - under0) < 1f) { "$name after scrolling the results: ${y(text(below))} was $under0" }
        // B2: the keys put away, it stays a search.
        tap(says(field)); settle(700)
        compose.runOnUiThread { focus!!.clearFocus() }
        settle(1200)
        shot("b2-$name-keys-down")
        check(text("Cancel") != null) { "$name still searching with the keys down" }
        tap(text("Cancel")); settle(1200)
        // B3: it tucks away with the scroll and comes back at the top.
        val h0 = y(says(field))
        drag(200f, 720f, 300f); settle(700)
        shot("b3-$name-scrolled")
        check(says(field) == null || y(says(field)) < h0 - 30f || says(field)!!.boundsInRoot.height < 6f) { "$name field tucked: ${y(says(field))}" }
        drag(200f, 260f, 800f); settle(200); drag(200f, 260f, 800f); settle(900)
        shot("b3-$name-top")
        check(abs(y(says(field)) - field0) < 1f) { "$name back at the top ${y(says(field))} was $field0" }
    }

    @Test fun chatsSearch() { many(); start(); shot("c0-chats"); searchThere("Search chats", "All", "Chats", "Group K") }

    @Test fun callsAndTheirSearch() {
        many(2)
        start()
        compose.runOnUiThread { app.parley.android.ui.Tabs.opened.clear(); app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Calls); app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Calls }; settle(1500)
        shot("d1-calls")
        check(text("New call link") == null) { "New call link only in the menu" }
        tap(says("Call log options")); settle(700)
        shot("d1-calls-menu")
        check(text("New call link") != null) { "New call link in the menu" }
        tapAt(40f, 700f); settle(600)
        val field = "Search"
        val f0 = y(says(field))
        val all0 = y(text("All"))
        tap(says(field)); settle(900)
        check(text("Cancel") != null)
        compose.runOnUiThread { focus!!.clearFocus() }; settle(900)
        check(text("Cancel") != null) { "still searching with the keys down" }
        tap(text("Cancel")); oneMove("calls field back", trace(70) { y(says(field)) }); settle(500)
        shot("b1-calls-cancelled")
        check(abs(y(says(field)) - f0) < 1f && abs(y(text("All")) - all0) < 1f) { "back where it was" }
    }

    // ----- C1, C2: choosing chats -----
    @Test fun choosingChats() {
        many(); start()
        val name = "Group M"
        val x0 = x(text(name)); val y0 = y(text(name))
        val b = text(name)!!.boundsInRoot.center
        compose.onRoot().performTouchInput { down(b) }
        // K1: Communities and the like close up as the circles come, the rows rising with them, and open again after.
        val go = mutableListOf<Float>(); val rise = mutableListOf<Float>()
        repeat(75) { frame(); go += x(text(name)); rise += y(text(name)) }
        compose.onRoot().performTouchInput { up() }
        settle(500)
        shot("c1-held")
        check(app.parley.android.ui.components.Menus.spec == null) { "no preview, no menu" }
        check(says("Cancel selection") != null) { "choosing" }
        oneMove("circles in", go)
        check(x(text(name)) > x0 + 20f) { "moved over for the circles" }
        oneMove("rows rise", rise)
        check(y(text(name)) < y0 - 30f) { "the rows rose: ${y(text(name))} was $y0" }
        check(text("Communities") == null) { "Communities is gone" }
        // A second one, then out again: one clean move back.
        tap(text("Group L")); settle(500)
        shot("c1-two")
        tap(says("Cancel selection"))
        val back = mutableListOf<Float>(); val fall = mutableListOf<Float>()
        for (i in 0 until 75) { frame(); back += x(text(name)); fall += y(text(name)); if (i in listOf(4, 8, 12)) shot("c2-closing-$i") }
        oneMove("rows come down", fall)
        check(abs(y(text(name)) - y0) < 1f) { "back at $y0: ${y(text(name))}" }
        check(text("Communities") != null) { "Communities is back" }
        oneMove("circles out", back)
        shot("c2-closed")
        check(abs(x(text(name)) - x0) < 0.6f) { "back at $x0: ${x(text(name))}" }
    }

    // ----- C3: a deleted message leaves nothing -----
    @Test fun deletedLeavesNothing() {
        val repo = ParleyApp.instance.repo
        signUp()
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(repo.engine.me()!!.id) }
        ravi.sendText(chat, "Keep this one", null)
        Thread.sleep(400)
        val bad = ravi.sendText(chat, "Wrong chat sorry", null)
        waitFor("both") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { it.id == bad && !it.waiting } }
        val mine = repo.engine.sendText(chat, "Answer to it", bad)
        waitFor("answer") { repo.engine.messages(chat, null, 20).any { it.id == mine && it.ticks != "sending" } }
        val gone = repo.engine.sendText(chat, "Mine, deleted too", null)
        waitFor("sent") { repo.engine.messages(chat, null, 20).any { it.id == gone && it.ticks != "sending" } }
        ravi.deleteMessage(bad, true)
        repo.engine.deleteMessage(gone, true)
        waitFor("gone") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).none { it.id == bad || it.id == gone } }
        check(repo.engine.messages(chat, null, 20).none { it.deleted }) { "no marker handed out" }
        check(repo.engine.messages(chat, null, 20).first { it.id == mine }.reply == null) { "nothing quoted of it" }
        check(repo.engine.search("Wrong chat").isEmpty()) { "not found" }
        start()
        shot("c3-list")
        check(text("Answer to it") != null) { "the list shows the one before it" }
        // Searched for: the words of it are nowhere, those of the one left are.
        fun finds(q: String): Boolean {
            tap(says("Search chats")); settle(600)
            compose.onAllNodes(hasSetTextAction())[0].performTextInput(q)
            repeat(25) { Thread.sleep(40); frame(3) }
            shot("c3-search-${q.take(5)}")
            var hit = false
            walk(compose.onRoot(useUnmergedTree = true).fetchSemanticsNode()) { n -> if (n.config.getOrNull(SemanticsProperties.EditableText) == null && n.config.getOrNull(SemanticsProperties.Text)?.any { it.text.contains(q) && !it.text.contains("“") } == true) hit = true }
            tap(text("Cancel")); settle(900)
            return hit
        }
        check(finds("Answer to")) { "a message still there is found" }
        check(!finds("Wrong chat")) { "a deleted one is not" }
        tap(text("Ravi Kumar")); settle(1400)
        shot("c3-thread")
        val words = mutableListOf<String>()
        walk(compose.onRoot(useUnmergedTree = true).fetchSemanticsNode()) { n -> n.config.getOrNull(SemanticsProperties.Text)?.forEach { words += it.text } }
        check(words.none { it.contains("deleted", true) }) { "no word of it: $words" }
    }

    // ----- C4, C5: every kind of message -----
    private fun picture(w: Int, h: Int, k: Int): Pair<ByteArray, String> {
        val bmp = android.graphics.Bitmap.createBitmap(w, h, android.graphics.Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(bmp).apply {
            drawColor(android.graphics.Color.HSVToColor(floatArrayOf((k * 67f) % 360, 0.45f, 0.72f)))
            drawCircle(w * 0.6f, h * 0.45f, h * 0.28f, android.graphics.Paint().apply { color = android.graphics.Color.argb(90, 255, 255, 255) })
        }
        val out = java.io.ByteArrayOutputStream().also { bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, it) }
        return out.toByteArray() to app.parley.android.data.Photos.thumbOf(bmp)
    }
    private val note = "{\"duration\":7.4,\"wave\":[0.2,0.4,0.7,1,0.6,0.3,0.5,0.8,0.9,0.4,0.2,0.3,0.6,0.7,0.5,0.4,0.8,1,0.7,0.3,0.2,0.4,0.6,0.5,0.3,0.2,0.4,0.3,0.2,0.16]}"
    private fun voice(e: Engine, chat: String) = e.sendMedia(chat, "voice", ByteArray(2000) { (it % 251).toByte() }, "audio/mp4", note, "", null)
    private fun file(e: Engine, chat: String): String {
        val doc = File.createTempFile("timetable", ".pdf").apply { writeBytes(ByteArray(4000) { 7 }) }
        return e.sendFile(chat, "document", doc.absolutePath, "application/pdf", "{\"name\":\"Ferry timetable December.pdf\",\"size\":248000}", "", null, null, "")
    }
    private fun everyKind(e: Engine, chat: String, who: String) {
        fun pic(w: Int, h: Int, k: Int, words: String) = picture(w, h, k).let { (b, t) -> e.sendPhoto(chat, b, "image/jpeg", w, h, t, words, null) }
        fun next() = Thread.sleep(140)
        e.sendText(chat, "Hi", null); next()
        pic(900, 600, 1, "Dusk"); next()
        pic(600, 900, 2, "A longer caption that needs more than one line under the photo"); next()
        pic(900, 700, 3, ""); next()
        e.sendAlbum(chat, (0..3).map { k -> picture(700, 700, k + 4).let { (b, t) -> uniffi.parley_core.AlbumPhoto(b, "image/jpeg", 700, 700, t) } }, "Beach", null); next()
        e.sendAlbum(chat, (0..1).map { k -> picture(700, 700, k + 8).let { (b, t) -> uniffi.parley_core.AlbumPhoto(b, "image/jpeg", 700, 700, t) } }, "", null); next()
        e.sendKind(chat, "location", "", "{\"place\":\"Howard Smith Wharves\",\"lat\":-27.4625,\"lng\":153.0352}", null); next()
        e.sendKind(chat, "contact", "", "{\"contactId\":\"$who\"}", null); next()
        e.sendPoll(chat, "Where to?", listOf("Bay", "Hills"), false); next()
        voice(e, chat); next()
        file(e, chat); next()
        val head = e.sendText(chat, "ok", null); next()
        e.sendText(chat, "yes", head); next()
        e.sendText(chat, "Look at this https://example.com", null); next()
    }

    @Test fun everyMessage() {
        val repo = ParleyApp.instance.repo
        signUp()
        val ravi = friend("Ravi Kumar")
        val me = repo.engine.me()!!.id
        val chat = runBlocking { ravi.openDirect(me) }
        waitFor("chat") { runBlocking { repo.refresh() }; repo.engine.chats().any { it.id == chat } }
        everyKind(ravi, chat, ravi.me()!!.id)
        everyKind(repo.engine, chat, ravi.me()!!.id)
        waitFor("all of them") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 80).let { l -> l.size >= 28 && l.none { it.waiting || it.ticks == "sending" } } }
        start()
        tap(text("Ravi Kumar")); settle(1800)
        // C5: the stamp of every bubble ends at the bubble's far right (3 to 14 in from its edge), wherever its words stop.
        val seen = mutableSetOf<String>()
        val wrong = linkedSetOf<String>()
        for (page in 0..12) {
            repeat(10) { Thread.sleep(60); frame(3) }
            shot("c5-kinds-$page")
            val bubbles = mutableListOf<Pair<String, SemanticsNode>>()
            walk(compose.onRoot(useUnmergedTree = true).fetchSemanticsNode()) { n -> n.config.getOrNull(SemanticsProperties.TestTag)?.takeIf { it.startsWith("bubble:") }?.let { bubbles += it.removePrefix("bubble:") to n } }
            bubbles.forEach { (id, bubble) ->
                val m = repo.engine.messages(chat, null, 80).firstOrNull { it.id == id } ?: return@forEach
                var stamp: SemanticsNode? = null
                walk(bubble) { if (it.config.getOrNull(SemanticsProperties.TestTag) == "stamp") stamp = it }
                val s = stamp ?: return@forEach
                val gap = ((bubble.positionInRoot.x + bubble.size.width) - (s.positionInRoot.x + s.size.width)) / d
                if (seen.add(id)) println("STAMP ${m.kind} mine=${m.mine} '${m.body.take(12)}' gap=%.1f".format(gap))
                if (gap !in 0f..18f) wrong += "${m.kind} mine=${m.mine} '${m.body.take(20)}' $gap"
            }
            drag(200f, 260f, 760f); settle(300)
        }
        check(wrong.isEmpty()) { "stamps short of the bubble's right: $wrong" }
        check(seen.size >= 24) { "measured ${seen.size}" }
    }

    @Test fun holdAMessage() {
        val repo = ParleyApp.instance.repo
        signUp()
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(repo.engine.me()!!.id) }
        waitFor("chat") { runBlocking { repo.refresh() }; repo.engine.chats().any { it.id == chat } }
        val (b, th) = picture(900, 600, 1)
        ravi.sendPhoto(chat, b, "image/jpeg", 900, 600, th, "Dusk", null); Thread.sleep(200)
        val said = voice(ravi, chat); Thread.sleep(200)
        val paper = file(ravi, chat); Thread.sleep(200)
        ravi.sendText(chat, "Dinner at eight?", null)
        waitFor("four") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).count { !it.waiting && it.kind != "system" } >= 4 }
        start()
        tap(text("Ravi Kumar")); settle(1600)
        fun chosen(what: String, n: SemanticsNode?, shotName: String) {
            val p = n!!.boundsInRoot.center
            compose.onRoot().performTouchInput { down(p) }; val t = trace(60) { x(text("Dinner at eight?")) }
            compose.onRoot().performTouchInput { up() }; settle(400)
            shot(shotName)
            check(app.parley.android.ui.components.Menus.spec == null) { "$what: no preview" }
            check(says("Cancel selection") != null || says("Done") != null) { "$what: choosing" }
            oneMove("$what circles in", t)
            tap(says("Cancel selection") ?: says("Done"))
            oneMove("$what circles out", trace(60) { x(text("Dinner at eight?")) }); settle(300)
        }
        chosen("text", text("Dinner at eight?"), "c4-held-text")
        val dusk = text("Dusk")!!.boundsInRoot
        // The photo itself, above its caption.
        val p = Offset(dusk.left + 60 * d, dusk.top - 90 * d)
        compose.onRoot().performTouchInput { down(p) }; frame(45); compose.onRoot().performTouchInput { up() }; settle(500)
        shot("c4-held-photo")
        check(app.parley.android.ui.components.Menus.spec == null && says("Cancel selection") != null) { "photo: choosing, nothing opened" }
        tap(says("Cancel selection")); settle(700)
        for ((what, id) in listOf("voice" to said, "file" to paper)) {
            val at = find { it.config.getOrNull(SemanticsProperties.TestTag) == "bubble:$id" } ?: error("no $what bubble")
            chosen(what, at, "c4-held-$what")
        }
        // Two taps: the menu, with the reactions over it.
        val at8 = text("Dinner at eight?")!!.boundsInRoot.center; compose.onRoot().performTouchInput { doubleClick(at8) }; settle(800)
        shot("c4-tapped")
        check(y(text("Delete")) + 20 < 852f - 12f) { "all of the menu is on the screen: Delete at ${y(text("Delete"))}" }
        for (w in listOf("Reply", "Copy", "Forward", "Star", "Select", "Delete")) check(text(w) != null) { "$w in a tapped message's menu" }
    }

    // ----- E -----
    @Test fun newChatAndContact() {
        val repo = ParleyApp.instance.repo
        signUp()
        for (n in listOf("Ana Silva", "Ben Ortiz", "Chloe Park", "Ravi Kumar")) { val f = friend(n); val id = runBlocking { repo.engine.openDirect(f.me()!!.id) }; repo.send(id, "Hi", null) }
        waitFor("people") { runBlocking { repo.refresh() }; repo.engine.chats().size >= 4 }
        start()
        tap(says("New chat")); settle(1300)
        shot("e1-new-chat")
        for (gone in listOf("Scan QR code", "From your phone’s contacts", "Invite someone")) check(text(gone) == null) { "$gone is off this page" }
        // E2: New contact comes in and goes out in one move, with New chat still drawn behind it all the way.
        tap(text("New contact"))
        val into = trace(50) { x(text("First name")) }
        settle(400); shot("e2-new-contact")
        oneMove("new contact in", into)
        tap(says("Back") ?: says("Close"))
        val seen = mutableListOf<Boolean>()
        val out = (0 until 45).map { i -> frame(); if (i in 8..30) shot("e2-leaving-%02d".format(i)); seen += text("New group") != null; x(text("First name")).let { v -> if (v > 392f) Float.NaN else v } }
        oneMove("new contact out", out)
        check(seen.all { it }) { "New chat drawn behind on every frame: $seen" }
        settle(500); shot("e2-back")
        // Used: a name, a username typed, the person found, kept, and there under Your contacts.
        val sam = friend("Sam Okafor")
        tap(text("New contact")); settle(900)
        val fields = compose.onAllNodes(hasSetTextAction())
        // First name, last name, number, username.
        val n0 = fields.fetchSemanticsNodes().size - 4
        fields[n0].performTextInput("Sam"); frame(4)
        fields[n0 + 1].performTextInput("from climbing"); frame(4)
        fields[n0 + 3].performTextInput(sam.me()!!.handle)
        for (i in 0 until 200) { frame(4); Thread.sleep(40); if (text("@" + sam.me()!!.handle) != null) break }
        settle(400)
        tap(text("Add more")); settle(700)
        shot("e2-filled")
        tap(says("Save"))
        val t0 = System.currentTimeMillis()
        for (i in 0 until 600) { frame(4); Thread.sleep(40); if (text("New group") != null && says("Save") == null && text("Sam from climbing") != null) break }
        println("TRACE saving a contact took ${System.currentTimeMillis() - t0} ms, name kept ${app.parley.android.data.ContactCards.nickname(sam.me()!!.id)}, chat ${repo.engine.chats().any { it.otherId == sam.me()!!.id }}, toast ${app.parley.android.ui.components.Toasts}, texts ${listOf("Save", "New group", "Sam from climbing", "Sam Okafor").map { text(it) != null }}")
        settle(900)
        shot("e2-saved")
        check(text("Sam from climbing") != null) { "kept, and under Your contacts by the name given" }
        // Someone who isn't on Parley: kept by name and number, with an Invite, and opened again from there.
        tap(text("New contact")); settle(900)
        val again = compose.onAllNodes(hasSetTextAction()); val m0 = again.fetchSemanticsNodes().size - 4
        again[m0].performTextInput("Aunt"); frame(4); again[m0 + 1].performTextInput("Rose"); frame(4)
        again[m0 + 2].performTextInput("+61 412 345 678"); settle(900); shot("e3-outside")
        tap(says("Save"))
        for (i in 0 until 400) { frame(4); Thread.sleep(40); if (text("Not on Parley yet") != null && text("Aunt Rose") != null && says("Save") == null) break }
        settle(900); shot("e3-outside-listed")
        val kept = app.parley.android.data.ContactCards.cards.value.entries.single { app.parley.android.data.ContactCards.outside(it.key) }.value
        check(kept.nickname == "Aunt Rose" && kept.phone.filter(Char::isDigit) == "61412345678") { "kept: $kept" }
        check(text("Invite") != null) { "with an Invite" }
        tap(text("Aunt Rose")); settle(1300); shot("e3-outside-edit")
        tap(text("Delete contact")); settle(1000); shot("e3-outside-delete")
        compose.onAllNodesWithText("Delete").onLast().performClick()
        for (i in 0 until 300) { frame(4); Thread.sleep(40); if (app.parley.android.data.ContactCards.cards.value.keys.none { app.parley.android.data.ContactCards.outside(it) }) break }
        check(app.parley.android.data.ContactCards.cards.value.keys.none { app.parley.android.data.ContactCards.outside(it) }) { "deleted" }
    }

    // 201: the search opening, looked at every 8 ms, so a blink of a single drawn frame shows.
    @Test fun openingFilm() {
        many(); start()
        tap(says("Search chats"))
        for (k in 0 until 60) { compose.mainClock.advanceTimeBy(8, ignoreFrameDuration = true); Thread.sleep(2); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("film-open-%02d".format(k)) }
    }

    @Test fun groupAndBroadcastPages() {
        val repo = ParleyApp.instance.repo
        signUp()
        for (n in listOf("Ana Silva", "Ben Ortiz", "Chloe Park")) { val f = friend(n); val id = runBlocking { repo.engine.openDirect(f.me()!!.id) }; repo.send(id, "Hi", null) }
        waitFor("people") { runBlocking { repo.refresh() }; repo.engine.chats().size >= 3 }
        start()
        tap(says("New chat")); settle(1300)
        tap(text("New group")); settle(1200); shot("k9-group")
        tap(text("Ana Silva")); settle(500); tap(text("Ben Ortiz")); settle(700); shot("k9-group-picked")
        tap(text("Next") ?: says("Next")); settle(1200); shot("k9-group-2")
        tap(says("Back")); settle(900); shot("k9-back-1"); tap(says("Back")); settle(1100); shot("k9-back-2"); tap(says("Close")); settle(1200)
        tap(says("More")); settle(800); tap(text("New broadcast list")); settle(1300); shot("k9-broadcast")
        tap(text("Ana Silva")); settle(700); shot("k9-broadcast-picked")
        (text("Next") ?: says("Next"))?.let { tap(it); settle(1200); shot("k9-broadcast-2") }
    }

    // ----- K8: the info page's picture melts into the camera -----
    private fun hero(what: String, open: () -> Unit) {
        app.parley.android.ui.settings.Camera.pretend = app.parley.android.ui.settings.CameraHole(393 * d / 2, 15 * d, 6 * d, 6 * d, true)
        try {
            open(); settle(1600); repeat(20) { Thread.sleep(50); frame(2) }
            shot("k8-$what-rest")
            // Scrolled a little at a time, looked at each time.
            compose.onRoot().performTouchInput { down(Offset(200 * d, 700 * d)) }
            for (k in 1..26) {
                compose.onRoot().performTouchInput { moveTo(Offset(200 * d, (700 - k * 10) * d)) }; frame(2)
                if (k in 3..14) shot("k8-$what-up-%02d".format(k))
            }
            frame(8); compose.onRoot().performTouchInput { up() }; settle(500)
            shot("k8-$what-docked")
            drag(200f, 300f, 800f); settle(200); drag(200f, 300f, 800f); settle(900)
            shot("k8-$what-back")
            // Pulled down from the top: the picture opens.
            compose.onRoot().performTouchInput { down(Offset(200 * d, 400 * d)) }
            for (k in 1..12) { compose.onRoot().performTouchInput { moveTo(Offset(200 * d, (400 + k * 18) * d)) }; frame(2) }
            compose.onRoot().performTouchInput { up() }; settle(900)
            shot("k8-$what-open")
        } finally { app.parley.android.ui.settings.Camera.pretend = null }
    }

    @Test fun infoMelts() {
        val repo = ParleyApp.instance.repo
        signUp()
        val ravi = friend("Ravi Kumar")
        runBlocking { ravi.setPhoto(File("/home/claude/work/portrait.jpg").readBytes(), "image/jpeg"); ravi.setSettings(org.json.JSONObject().put("photoVisibility", "everyone").toString()) }
        println("TRACE ravi photo '${ravi.me()!!.photo}'")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Hello", null)
        waitFor("theirs") { runBlocking { ravi.refresh() }; ravi.chats().any { it.id == chat } }
        Thread.sleep(500); ravi.sendText(chat, "Hi Maya", null)
        val group = runBlocking { repo.engine.newGroup("Ferry crew", "Who's on which boat, and when.", listOf(ravi.me()!!.id)) }
        runBlocking { repo.engine.setChatPicture(group, "photo", File("/home/claude/work/portrait.jpg").readBytes(), "image/jpeg") }
        waitFor("chat") { runBlocking { repo.refresh() }; repo.engine.chats().any { it.id == chat } && repo.engine.chats().any { it.id == group && it.photo.isNotEmpty() } }
        run { val end = System.currentTimeMillis() + 8000; while (System.currentTimeMillis() < end && repo.engine.chats().none { it.id == chat && it.photo.isNotEmpty() }) { runBlocking { repo.refresh() }; Thread.sleep(200) } }
        println("TRACE photos " + repo.engine.chats().map { it.name + "=" + it.photo.take(30) })
        start()
        tap(text("Ravi Kumar")); settle(1400)
        hero("contact") { tap(text("Ravi Kumar")) }
        compose.runOnUiThread { repo.openRequest.value = group }; settle(2000)
        hero("group") { tap(text("Ferry crew")) }
    }
}
