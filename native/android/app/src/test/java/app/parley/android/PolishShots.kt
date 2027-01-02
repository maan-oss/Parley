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
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.unit.dp
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import uniffi.parley_core.Engine
import uniffi.parley_core.EngineEvent
import uniffi.parley_core.EngineListener
import java.io.File
import java.util.UUID

/** The list of 2 January: searches, links, calls, the QR code, and the plan designer. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class PolishShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } }
    }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/po-$name.png")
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
        app.parley.android.ui.chats.BoardOverlay.close(); app.parley.android.ui.chats.PlanComposer.dismiss(); app.parley.android.ui.components.Overlays.close()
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

    private fun said(w: String) = compose.onAllNodes(hasText(w) or hasContentDescription(w)).onLast()
    private fun press(n: SemanticsNodeInteraction) = n.performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
    private fun step(name: String, n: Int, ms: Long = 48) = repeat(n) { compose.mainClock.advanceTimeBy(ms); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("$name-$it") }
    private fun clip() = (compose.activity.getSystemService(android.content.Context.CLIPBOARD_SERVICE) as android.content.ClipboardManager).primaryClip?.getItemAt(0)?.text?.toString()
    private fun top(n: SemanticsNodeInteraction) = n.fetchSemanticsNode().boundsInRoot.top

    /** Both drawers' searches lift the same way, and sit at the same height under their name. */
    @Test fun searches() {
        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        for (n in listOf("Ana Silva", "Ravi Kumar", "Leo Grant")) { val f = friend(n); runBlocking { repo.engine.openDirect(f.me()!!.id) } }
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(1500)
        tap(compose.onNodeWithContentDescription("New chat")); settle(1600); shot("new-0")
        val newX = top(said(t("common.close")))
        tap(said(t("chats.new.search"))); step("new-lift", 4, 64); settle(900); shot("new-1")
        said(t("common.cancel")).assertExists()
        tap(said(t("common.cancel"))); settle(900)
        compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.pop() }; settle(1500)
        compose.runOnUiThread { Tabs.opened.add(Tab.Calls); Tabs.current = Tab.Calls }; settle(1200)
        tap(said(t("calls.header.newCall"))); settle(1600); shot("call-0")
        val callX = top(said(t("common.close")))
        println("close keys: new chat $newX, call someone $callX")
        val field = said(t("common.search")); val at = top(field)
        tap(field); step("call-lift", 4, 64); settle(900); shot("call-1")
        said(t("common.cancel")).assertExists()
        check(top(said(t("common.search"))) < at - 30) { "the search goes up" }
        tap(said(t("common.cancel"))); settle(1000); shot("call-2")
        check(kotlin.math.abs(top(said(t("common.search"))) - at) < 3) { "and comes back down" }
    }

    /** Green for answered, red for not. */
    @Test fun calls() {
        compose.mainClock.autoAdvance = false; begin(Tab.Calls)
        for ((n, ok) in listOf("Ana Silva" to true, "Ravi Kumar" to false, "Leo Grant" to false)) {
            val f = friend(n); val me = repo.me.value!!.id
            runBlocking { f.openDirect(me); repo.engine.openDirect(f.me()!!.id) }
            if (n == "Leo Grant") { val c = runBlocking { f.placeCall(me, "voice") }; Thread.sleep(500); f.hangUp(c.callId) }
            else { val c = runBlocking { repo.engine.placeCall(f.me()!!.id, "voice") }; Thread.sleep(400); runBlocking { runCatching { f.answerCall(c.callId, ok, null) } }; Thread.sleep(1200); repo.engine.hangUp(c.callId) }
            Thread.sleep(700)
        }
        waitFor("three calls") { runBlocking { repo.refresh() }; repo.engine.calls().size >= 3 }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(3500); shot("calls")
        println("calls: " + repo.engine.calls().joinToString { it.result + "/" + it.direction })
    }

    /** Copying turns the key; the same notice again swells where it is. */
    @Test fun links() {
        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        val f = friend("Ravi Kumar"); runBlocking { repo.engine.openDirect(f.me()!!.id); repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(1500)

        compose.runOnUiThread { app.parley.android.ui.chats.InviteSheet.open() }
        waitFor("my link") { settle(100); compose.onAllNodesWithText("localhost", substring = true).fetchSemanticsNodes().isNotEmpty() || compose.onAllNodesWithText("parleymessenger.com", substring = true).fetchSemanticsNodes().isNotEmpty() }
        settle(1200); shot("invite-0")
        tap(said(t("common.copy"))); step("invite-copy", 4, 80); settle(400); shot("invite-1")
        check(clip()!!.contains("/add/")) { "the whole link is copied: ${clip()}" }
        settle(2200); said(t("common.copy")).assertExists()
        compose.runOnUiThread { Sheets.clear() }; settle(600)
        compose.runOnUiThread { app.parley.android.ui.chats.ShareContact.open(f.me()!!) }; settle(1500); shot("contact-0")
        tap(said(t("chats.plan.copyLink"))); settle(600); shot("contact-1")
        check(clip()!!.contains("/new/chat?q=")) { clip()!! }
        compose.runOnUiThread { Sheets.clear() }; settle(600)
        val toasts = app.parley.android.ui.components.Toasts
        compose.runOnUiThread { toasts.show(t("common.copied")) }; settle(900); val first = toasts.list.single().id
        repeat(4) { compose.runOnUiThread { toasts.show(t("common.copied")) }; settle(150); if (it == 1) shot("toast-again") }
        check(toasts.list.single().id == first) { "one notice, the same one" }
        settle(3000); check(toasts.list.size == 1) { "its time started over" }
        settle(2500); check(toasts.list.isEmpty()) { "and then it goes" }
    }

    /** Saved for real: the picture written is read back, and the code in it is the one shown. */
    @Test fun qrSave() {
        compose.mainClock.autoAdvance = false; begin(Tab.Settings)
        val out = java.io.ByteArrayOutputStream()
        val uri = android.net.Uri.parse("content://media/external/images/media/77")
        val kept = ArrayList<android.content.ContentValues>()
        org.robolectric.shadows.ShadowContentResolver.registerProviderInternal("media", object : android.content.ContentProvider() {
            override fun onCreate() = true
            override fun query(u: android.net.Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?) = null
            override fun getType(u: android.net.Uri) = "image/png"
            override fun insert(u: android.net.Uri, v: android.content.ContentValues?): android.net.Uri { kept.add(android.content.ContentValues(v)); return uri }
            override fun delete(u: android.net.Uri, s: String?, a: Array<String>?) = 0
            override fun update(u: android.net.Uri, v: android.content.ContentValues?, s: String?, a: Array<String>?): Int { kept.add(android.content.ContentValues(v)); return 1 }
        })
        org.robolectric.Shadows.shadowOf(compose.activity.contentResolver).registerOutputStream(uri, out)
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(1500)

        compose.runOnUiThread { app.parley.android.ui.settings.QrCodeSheet.open(app.parley.android.ui.nav.Navigator.here!!.get()!!) }
        settle(3500); shot("qr-0")
        tap(compose.onNodeWithContentDescription(t("settings.qr.saveImage")))
        waitFor("saved") { compose.onAllNodesWithText(t("settings.qr.imageSaved")).fetchSemanticsNodes().isNotEmpty() }
        settle(350); shot("qr-1")
        val png = out.toByteArray(); check(png.size > 5000) { "a picture of ${png.size} bytes" }
        val read = app.parley.android.ui.settings.QrCodeSheet.decodeQr(android.graphics.BitmapFactory.decodeByteArray(png, 0, png.size))
        File("$shots/po-qr-saved.png").writeBytes(png)
        println("saved ${png.size} bytes as ${kept.first()}, reads $read")
        check(read != null && read.startsWith("http")) { "the code reads: $read" }
        compose.runOnUiThread { app.parley.android.ui.components.Overlays.close() }
    }

    /** A plan with things missing says which, goes on once they are there; a background never starts the invite again. */
    @Test fun plan() {

        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(800)
        compose.runOnUiThread { app.parley.android.ui.chats.PlanSheet.open(app.parley.android.ui.nav.Navigator.here!!.get()!!) }
        settle(1400); shot("plan-0")
        tap(compose.onNodeWithText(t("chats.plan.preview"))); step("plan-ask", 3, 64); settle(900); shot("plan-1-missing")
        compose.onAllNodesWithText(t("chats.plan.missing")).assertCountEquals(2)
        compose.onNodeWithContentDescription(t("chats.plan.name")).performTextInput("Maya turns thirty"); settle(700); shot("plan-2-named")
        compose.onAllNodesWithText(t("chats.plan.missing")).assertCountEquals(1)
        tap(compose.onNodeWithText(t("chats.plan.dateTime"))); step("plan-drawer", 7, 48); settle(900)
        tap(compose.onAllNodesWithContentDescription(t("common.save")).onLast()); settle(1200); shot("plan-3-time")
        compose.onAllNodesWithText(t("chats.plan.missing")).assertCountEquals(0)
        tap(compose.onNodeWithText(t("chats.plan.addBackground"))); settle(1600); shot("plan-4-backgrounds")
        press(compose.onAllNodesWithContentDescription(t("settings.search.suggested") + " 3").onLast()); settle(1500)
        shot("plan-5-after")
        compose.runOnUiThread { app.parley.android.ui.chats.InviteSheets.clear() }; settle(1200); shot("plan-6-chosen")
        tap(compose.onNodeWithText(t("chats.plan.design"))); settle(1500); shot("plan-7-design")
        press(compose.onNodeWithText(t("calls.effects.title"))); step("plan-tab", 7, 48); settle(700); shot("plan-8-effects")
        press(compose.onNodeWithText(t("chats.plan.linkPreview"))); step("plan-link", 5, 64); settle(1500); shot("plan-9-link")
        press(compose.onNodeWithText(t("chats.plan.opening"))); settle(900); shot("plan-10-opening")
    }

    private fun open(chat: String) { compose.runOnUiThread { repo.openRequest.value = chat }; settle(2600) }
    private fun hold(n: SemanticsNodeInteraction) { n.performTouchInput { down(center) }; settle(700); n.performTouchInput { up() }; settle(900) }

    /** Message yourself: nobody to delete for, or to ask. The delete drawer, and a place held. */
    @Test fun myself() {
        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        val f = friend("Ravi Kumar"); val d = runBlocking { repo.engine.openDirect(f.me()!!.id) }
        repo.engine.sendText(d, "Sunday at the wharf?", null)
        repo.engine.sendKind(d, "location", "", "{\"place\":\"Howard Smith Wharves\",\"lat\":-27.4625,\"lng\":153.0352}", null)
        val self = runBlocking { repo.engine.openDirect(repo.me.value!!.id) }
        repo.engine.sendText(self, "Buy rope", null)
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(1200)
        open(self)
        hold(compose.onAllNodesWithText("Buy rope", substring = true, useUnmergedTree = true).onLast()); shot("self-menu")
        press(compose.onAllNodesWithText(t("common.delete")).onLast()); settle(1300); shot("self-delete")
        compose.onAllNodesWithText(t("thread.msg.deleteForEveryone")).assertCountEquals(0)
        compose.runOnUiThread { Sheets.clear() }; settle(600)
        tap(compose.onNodeWithContentDescription(t("thread.composer.attach"))); settle(1300); shot("self-attach")
        compose.onAllNodesWithText(t("thread.askLocation.menu")).assertCountEquals(0)
        compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.pop() }; settle(1200)
        open(d)
        hold(compose.onAllNodesWithText("Sunday at the wharf?", substring = true, useUnmergedTree = true).onLast()); press(compose.onAllNodesWithText(t("common.delete")).onLast()); settle(1300); shot("other-delete")
        compose.onAllNodesWithText(t("thread.msg.deleteForEveryone")).onLast().assertExists()
        compose.runOnUiThread { Sheets.clear() }; settle(600)
        val place = compose.onAllNodesWithText("Howard Smith Wharves", substring = true, useUnmergedTree = true).onLast()
        place.performTouchInput { down(Offset(center.x, center.y - 200f)) }; step("place-hold", 5, 90); settle(800); shot("place-held"); place.performTouchInput { up() }; settle(500)
    }

    /** What is being typed stays as a sticker goes; the send, its flight and Undo; the keys' focus stays. */
    @Test fun sends() {
        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        val f = friend("Ravi Kumar"); val d = runBlocking { repo.engine.openDirect(f.me()!!.id) }
        repo.engine.sendText(d, "Hello", null); runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(1200); open(d)
        val box = { compose.onAllNodesWithContentDescription(t("thread.composer.placeholder")).onLast() }
        box().performTextInput("I'll bring the"); settle(1800)
        repo.engine.sendKind(d, "sticker", "", "{\"sticker\":\"hi\"}", null)
        settle(7000); shot("sticker-and-words")
        box().assertTextContains("I'll bring the")
        box().performTextInput(" ropes and the long boards too, and something to eat"); settle(300)
        press(compose.onAllNodesWithContentDescription(t("thread.composer.send")).onLast())
        step("flight", 12, 50); settle(900); shot("flight-done")
        compose.onAllNodesWithContentDescription(t("settings.chats.undoSend")).onLast().assertExists()
        box().assertIsFocused()
        // A poll: says what is missing, and goes with two answers.
        compose.runOnUiThread { app.parley.android.ui.thread.pollSheet(d) }; settle(1400); shot("poll-0")
        tap(compose.onAllNodesWithText(t("thread.poll.send")).onLast()); settle(900); shot("poll-1")
        compose.onAllNodesWithContentDescription(t("thread.poll.question")).onLast().performTextInput("Where?")
        compose.onAllNodesWithContentDescription(t("thread.poll.option", "n" to 1)).onLast().performTextInput("Wharf")
        compose.onAllNodesWithContentDescription(t("thread.poll.option", "n" to 2)).onLast().performTextInput("Park"); settle(700); shot("poll-2")
        tap(compose.onAllNodesWithText(t("thread.poll.send")).onLast()); settle(1500)
        check(repo.engine.messages(d, null, 20).any { it.kind == "poll" }) { "the poll went" }
    }

    /** A channel's comments: one written, changed, taken out and brought back, and taken out for good. */
    @Test fun comments() {
        compose.mainClock.autoAdvance = false; begin(Tab.Updates)
        val id = runBlocking { repo.action("createChannelAction", org.json.JSONArray().put(org.json.JSONObject().put("name", "Bondi Swim Club").put("description", "Ocean swims").put("visibility", "link")).toString()) }!!.getString("channelId")
        runBlocking { repo.action("postToChannel", org.json.JSONArray().put(id).put("High tide at six tomorrow.").put(org.json.JSONObject.NULL).put(org.json.JSONObject.NULL).toString()) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(2500); shot("updates")
        compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.push(app.parley.android.ui.nav.Route.Channel(id)) }; step("channel", 6, 60); settle(1800); shot("channel-open")
        val post = org.json.JSONObject(runBlocking { repo.engine.callAction("channelView", "[\"$id\"]") }).getJSONObject("view").getJSONArray("posts").getJSONObject(0).getString("id")
        compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.push(app.parley.android.ui.nav.Route.ChannelComments(post)) }; settle(2000)
        compose.onNode(hasSetTextAction()).performTextInput("See you thre"); settle(300)
        compose.runOnUiThread { }; runBlocking { repo.action("commentOnPost", org.json.JSONArray().put(post).put("See you thre").toString()) }
        compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.pop() }; settle(900)
        compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.push(app.parley.android.ui.nav.Route.ChannelComments(post)) }
        waitFor("the comment") { compose.onAllNodesWithTag("comment").fetchSemanticsNodes().isNotEmpty() }; settle(800)
        tap(compose.onAllNodesWithTag("comment").onLast()); settle(900); shot("comment-menu")
        press(compose.onAllNodesWithText(t("thread.msg.edit")).onLast()); settle(900); shot("comment-editing")
        compose.onNode(hasSetTextAction()).performTextReplacement("See you there"); settle(300)
        tap(compose.onAllNodesWithTag("comment-send").onLast())
        waitFor("changed") { compose.onAllNodesWithText("See you there", substring = true, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty() && compose.onAllNodesWithText(t("thread.edited"), substring = true, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty() }
        settle(1200); shot("comment-edited")
        fun there() = org.json.JSONObject(runBlocking { repo.engine.callAction("channelComments", "[\"$post\"]") }).getJSONObject("thread").getJSONArray("comments").length()
        fun delete() { tap(compose.onAllNodesWithTag("comment").onLast()); settle(900); press(compose.onAllNodesWithText(t("common.delete")).onLast()); settle(900) }
        delete(); shot("comment-deleted"); tap(compose.onAllNodesWithText(t("chats.plan.undo")).onLast()); settle(7000); check(there() == 1) { "undone: still there" }
        delete(); settle(7500); Thread.sleep(6000); settle(500); check(there() == 0) { "gone for good" }
    }

    /** A group: made, its page in its picture's colour, its picture pulled open; a person with no photo pulled open too; the board. */
    @Test fun group() {
        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        val f = friend("Ravi Kumar"); val d = runBlocking { repo.engine.openDirect(f.me()!!.id) }
        val g = runBlocking { repo.engine.newGroup("Saturday football", "Five-a-side", listOf(f.me()!!.id)) }
        val art = android.graphics.Bitmap.createBitmap(512, 512, android.graphics.Bitmap.Config.ARGB_8888).apply { eraseColor(0xFF1E8E5A.toInt()); android.graphics.Canvas(this).drawCircle(256f, 256f, 130f, android.graphics.Paint().apply { color = 0xFFF2D14B.toInt() }) }
        val jpeg = java.io.ByteArrayOutputStream().also { art.compress(android.graphics.Bitmap.CompressFormat.JPEG, 90, it) }.toByteArray()
        runBlocking { repo.engine.setChatPicture(g, "photo", jpeg, "image/jpeg"); repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(1500)
        val nav = app.parley.android.ui.nav.Navigator.here!!.get()!!
        for ((n, chat) in listOf("group" to g, "person" to d)) {
            compose.runOnUiThread { nav.push((if (n == "group") app.parley.android.ui.nav.Route.GroupInfo(chat) else app.parley.android.ui.nav.Route.Person(f.me()!!.id))) }; settle(3000); shot("$n-info")
            compose.onRoot().performTouchInput { down(Offset(center.x, height * 0.55f)); repeat(14) { moveBy(Offset(0f, 46f), 16) } }; settle(300); shot("$n-pulled"); compose.onRoot().performTouchInput { up() }; settle(900); shot("$n-open")
            compose.runOnUiThread { nav.pop() }; settle(1200)
        }
        val key = org.json.JSONObject(runBlocking { repo.engine.boardMake(g) }).optString("key")
        fun put(o: String) = runBlocking { repo.engine.boardAdd(g, key, org.json.JSONObject(o).put("v", 1).toString()) }
        put("{kind:'note',text:'Kick-off is 9 sharp. Bring both shirts.',tone:1}"); put("{kind:'list',title:'Who is bringing what',lines:['Balls','Bibs','Water'],tone:2}"); put("{kind:'note',title:'Subs',text:'Five dollars a game.',tone:5}"); put("{kind:'note',text:'Park behind the club.',tone:3}"); put("{kind:'date',title:'Grand final',when:${System.currentTimeMillis() + 4 * 86_400_000L},place:'Victoria Park',tone:4}")
        compose.runOnUiThread { app.parley.android.ui.chats.BoardOverlay.show(g) }; waitFor("the board") { compose.onAllNodesWithText("Grand final").fetchSemanticsNodes().isNotEmpty() }; settle(2500); shot("board")
        compose.onRoot().performTouchInput { down(Offset(center.x, height * 0.8f)); repeat(12) { moveBy(Offset(0f, -70f), 16) }; up() }; settle(1500); shot("board-down")
    }

    @Test fun covers() {
        compose.mainClock.autoAdvance = false
        compose.setContent { ParleyTheme(false) { androidx.compose.foundation.layout.Column(androidx.compose.ui.Modifier.padding(40.dp)) { for (s in listOf(48, 72, 200)) { app.parley.android.ui.updates.SongCover("Long way home", null, s.dp, 12.dp); androidx.compose.foundation.layout.Spacer(androidx.compose.ui.Modifier.height(20.dp)) } } } }
        settle(400); shot("gold")
    }
}
