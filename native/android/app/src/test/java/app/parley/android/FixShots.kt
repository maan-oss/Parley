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

/** The list of 28 December, seen as it moves. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class FixShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } }
    }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/fx-$name.png")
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

    @Test fun composer() {
        val (r, _) = chat()
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle(); keys(0)
        compose.runOnUiThread { repo.openRequest.value = r }
        settle(3000)
        compose.mainClock.autoAdvance = false
        shot("composer-0")
        tap(compose.onAllNodesWithContentDescription(t("thread.composer.placeholder")).onLast())
        for ((n, k) in listOf(120, 300, 500, 700, 850, 950, 1000).withIndex()) { keys(k); compose.mainClock.advanceTimeBy(32); org.robolectric.shadows.ShadowLooper.idleMainLooper(); if (n % 2 == 0) shot("composer-1-$n") }
        settle(1500); shot("composer-2-keys")
        tap(compose.onAllNodesWithContentDescription(t("thread.composer.emoji")).onLast())
        for ((n, k) in listOf(900, 700, 500, 300, 100, 0).withIndex()) { keys(k); compose.mainClock.advanceTimeBy(48); org.robolectric.shadows.ShadowLooper.idleMainLooper(); if (n % 2 == 0) shot("composer-3-$n") }
        settle(1500); shot("composer-4-emoji")
        tap(compose.onAllNodesWithContentDescription(t("thread.composer.keyboard")).onLast())
        for ((n, k) in listOf(120, 300, 500, 700, 850, 950, 1000).withIndex()) { keys(k); compose.mainClock.advanceTimeBy(48); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("composer-5-$n") }
        settle(1500); shot("composer-6-keys")
        compose.mainClock.autoAdvance = true
    }

    private fun open(r: String) {
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle(); keys(0)
        compose.runOnUiThread { repo.openRequest.value = r }
        settle(3000)
    }
    private fun frames(name: String, n: Int, ms: Long = 32) { for (i in 0 until n) { compose.mainClock.advanceTimeBy(ms); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(6); shot("$name-%02d".format(i)) } }

    @Test fun menus() {
        val (r, _) = chat()
        open(r)
        compose.mainClock.autoAdvance = false
        tap(compose.onAllNodesWithContentDescription(t("thread.moreOptions")).onLast())
        frames("menu-a", 12); settle(900); shot("menu-b")
        tap(compose.onAllNodesWithText(t("info.contactInfo"), useUnmergedTree = true).onLast())
        frames("menu-c", 12); settle(1200); shot("menu-d")
        compose.mainClock.autoAdvance = true
    }

    @Test fun billing() {
        val (r, _) = chat()
        open(r)
        fun has(w: String) = compose.onAllNodesWithText(w, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()
        tap(compose.onAllNodesWithText(t("thread.bill.menu"), useUnmergedTree = true).onLast()); settle(900); shot("bill-open")
        tap(compose.onAllNodesWithText(t("chats.plan.markPaid"), useUnmergedTree = true).onLast()); settle(700); shot("bill-paid")
        waitFor("undo") { has(t("chats.plan.undo")) }
        tap(compose.onAllNodesWithText(t("chats.plan.undo"), useUnmergedTree = true).onLast())
        waitFor("back") { has(t("chats.plan.markPaid")) }
        // It stays undone, however the message was doing on its way.
        repeat(40) { settle(150); check(has(t("chats.plan.markPaid"))) { "paid again at $it" }; if (it == 1 || it == 8) shot("bill-undo-$it") }
        shot("bill-undone")
    }

    @Test fun finding() {
        val (r, _) = chat()
        open(r)
        tap(compose.onAllNodesWithContentDescription(t("thread.moreOptions")).onLast()); settle(900)
        tap(compose.onAllNodesWithText(t("common.search"), useUnmergedTree = true).onLast()); settle(1800); shot("find")
    }

    @Test @Config(sdk = [35], qualifiers = "w360dp-h780dp-xxhdpi") fun emoji() {
        val (r, _) = chat()
        open(r)
        tap(compose.onAllNodesWithContentDescription(t("thread.composer.emoji")).onLast()); settle(1500); shot("emoji-0")
        tap(compose.onAllNodesWithContentDescription(t("thread.emoji.insert", "emoji" to "\uD83D\uDE00")).onFirst()); settle(900); shot("emoji-1")
        tap(compose.onAllNodesWithText(t("thread.emoji.gifs"), useUnmergedTree = true).onLast()); settle(900); shot("emoji-2")
    }

    @Test fun archive() {
        begin(Tab.Updates)
        val e = repo.engine
        runBlocking { e.postStatus("text", "First swim", "teal", ByteArray(0), "", "{}"); e.postStatus("text", "Second", "violet", ByteArray(0), "", "{}") }
        val db = ParleyApp.instance.filesDir.walkTopDown().first { it.name == "parley.db" }
        settle(3000)
        ProcessBuilder("python3", "-c", "import sqlite3,sys,json;c=sqlite3.connect(sys.argv[1],timeout=9);\nfor n,(k,v) in enumerate(c.execute(\"select k,v from kv where ns='statusArchive'\").fetchall()):\n u=json.loads(v);u['createdAt']-=86400000*(n+2);c.execute(\"update kv set v=? where ns='statusArchive' and k=?\",(json.dumps(u),k))\nc.commit()", db.path).start().waitFor()
        check(e.archiveList().size == 2) { "${e.archiveList().size}" }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(2500); shot("arch-row")
        tap(compose.onAllNodesWithText(t("status.archive.title"), useUnmergedTree = true).onLast()); settle(1500); shot("arch-grid")
        tap(compose.onAllNodesWithContentDescription(t("status.archive.settings")).onLast()); settle(900)
        tap(compose.onAllNodesWithText(t("status.archive.clear"), useUnmergedTree = true).onLast()); settle(900); shot("arch-ask")
        tap(compose.onAllNodesWithText(t("status.archive.clearConfirm"), useUnmergedTree = true).onLast()); settle(1200); shot("arch-cleared")
        compose.onAllNodesWithText(t("status.archive.emptyTitle"), useUnmergedTree = true).onLast().assertExists()
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(1200); shot("arch-gone")
        check(compose.onAllNodesWithText(t("status.archive.title"), useUnmergedTree = true).fetchSemanticsNodes().isEmpty()) { "the row is still there" }
    }

    @Test fun channelType() {
        begin(Tab.Updates)
        val id = runBlocking { repo.action("createChannelAction", org.json.JSONArray().put(org.json.JSONObject().put("name", "Bondi Swim Club").put("description", "").put("visibility", "link")).toString()) }!!.getString("channelId")
        compose.setContent { ParleyTheme(false) { app.parley.android.ui.updates.ChannelScreen(androidx.compose.runtime.remember { app.parley.android.ui.nav.Navigator(kotlinx.coroutines.MainScope()) }, id); app.parley.android.ui.components.Sheets.Host() } }
        waitFor("the channel") { compose.onAllNodesWithContentDescription("Channel info").fetchSemanticsNodes().isNotEmpty() }; settle(500); tap(compose.onAllNodesWithContentDescription("Channel info").onLast()); settle(1500)
        compose.onAllNodesWithText(t("channels.create.type"), useUnmergedTree = true).onLast().performScrollTo().performClick(); settle(1200); shot("type-private")
        compose.onAllNodesWithText(t("channels.create.public"), useUnmergedTree = true).onLast().performClick(); settle(900); shot("type-public")
    }

    private fun step(name: String, n: Int, ms: Long = 16) { for (i in 0 until n) { compose.mainClock.advanceTimeBy(ms, ignoreFrameDuration = true); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(4); shot("$name-%02d".format(i)) } }

    @Test fun moves() {
        val (r, _) = chat()
        open(r)
        compose.mainClock.autoAdvance = false
        // The menu, out and back.
        tap(compose.onAllNodesWithContentDescription(t("thread.moreOptions")).onLast())
        step("mv-open", 26); settle(700)
        compose.runOnUiThread { app.parley.android.ui.components.Menus.close() }; step("mv-shut", 26); settle(700)
        // Contact info and back: every frame of the keys.
        tap(compose.onAllNodesWithText("Hitarth Shah").onFirst()); step("mv-info", 34); settle(900)
        tap(compose.onAllNodesWithContentDescription("Back", substring = true).onLast()); step("mv-back", 30); settle(900)
        // Search out of the menu, and back.
        tap(compose.onAllNodesWithContentDescription(t("thread.moreOptions")).onLast()); settle(900)
        tap(compose.onAllNodesWithText(t("common.search"), useUnmergedTree = true).onLast()); step("mv-find", 26); settle(900)
        tap(compose.onAllNodesWithContentDescription(t("thread.search.close")).onLast()); step("mv-found", 26); settle(900); shot("mv-found-end")
        // A message tapped.
        twice(compose.onAllNodesWithText("Message 5 with a few more words in it", useUnmergedTree = true).onLast()); step("mv-msg", 26); settle(900); shot("mv-msg-end")
        compose.runOnUiThread { app.parley.android.ui.components.Menus.close() }; step("mv-msgout", 20); settle(700); shot("mv-msgout-end")
        // Chosen, all of them, then none.
        compose.onAllNodesWithText("Message 5 with a few more words in it", useUnmergedTree = true).onLast().performTouchInput { down(center) }; settle(900); compose.onRoot().performTouchInput { up() }; settle(900)
        tap(compose.onAllNodesWithContentDescription(t("common.more")).onLast()); settle(900); shot("mv-pick-1")
        tap(compose.onAllNodesWithText(t("settings.manage.selectAll"), useUnmergedTree = true).onLast()); settle(900); shot("mv-pick-2")
        compose.mainClock.autoAdvance = true
    }

    /** Hung up before the server had placed it, a call doesn't ring on; and one answered on another device stops ringing here. */
    @Test fun callsLetGo() {
        val (r, f) = chat()
        // (Both have written: his calls and hers ring.)
        val said = f.sendText(r, "Hi", null); waitFor("his words") { repo.engine.messages(r, null, 9).any { it.id == said } }
        val heard = java.util.Collections.synchronizedList(ArrayList<org.json.JSONObject>())
        f.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) { if (event is EngineEvent.Call) heard += org.json.JSONObject(event.json) } })
        val calls = app.parley.android.calls.Calls
        calls.start(f.me()!!.id, false); calls.hangUp()
        waitFor("it over there") { heard.any { it.optString("kind") == "ended" } || heard.none { it.optString("kind") == "ring" } && calls.view.value.let { it == null || it.phase == app.parley.android.calls.Calls.Phase.Ended } }
        settle(3000)
        val rang = heard.filter { it.optString("kind") == "ring" }.map { it.optString("callId") }
        check(rang.all { id -> heard.any { it.optString("kind") == "ended" && it.optString("callId") == id } }) { "still ringing over there: $heard" }
        check(calls.view.value.let { it == null || it.phase == app.parley.android.calls.Calls.Phase.Ended }) { "still in a call here" }
        settle(2000)
        val ring = org.json.JSONObject().put("kind", "ring").put("callId", "c-1").put("media", "voice").put("from", org.json.JSONObject().put("id", f.me()!!.id).put("name", "Hitarth Shah").put("hue", 1).put("photo", ""))
        calls.onEvent(ring.toString()); waitFor("ringing") { calls.view.value?.phase == app.parley.android.calls.Calls.Phase.Incoming }
        calls.onEvent(org.json.JSONObject().put("kind", "live").put("callId", "c-1").put("on", "unknown").toString()); settle(500)
        check(calls.view.value?.phase == app.parley.android.calls.Calls.Phase.Incoming) { "it stopped for a device that didn't say" }
        calls.onEvent(org.json.JSONObject().put("kind", "live").put("callId", "c-1").put("on", "elsewhere").toString())
        waitFor("quiet") { calls.view.value == null }
    }

    /** Someone who asks why: said first, then it rings with the words; missed calls stand in the chat and can be put down to be called back. */
    @Test fun screened() {
        val (r, f) = chat()
        runBlocking { f.setSettings(org.json.JSONObject().put("callScreening", "ask").put("silenceUnknownCalls", false).toString()) }
        val heard = java.util.Collections.synchronizedList(ArrayList<org.json.JSONObject>())
        f.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) { if (event is EngineEvent.Call) heard += org.json.JSONObject(event.json) } })
        open(r)
        val calls = app.parley.android.calls.Calls
        calls.start(f.me()!!.id, false)
        waitFor("asked why") { calls.view.value?.screening == "screen" }
        settle(1500); shot("sc-ask")
        check(heard.none { it.optString("kind") == "ring" }) { "it rang before the words" }
        val words = "Hi, it's Meera from the flat downstairs, about the parcel"
        compose.onAllNodes(androidx.compose.ui.test.hasContentDescription(t("calls.screening.label"))).onLast().performTextInput(words); settle(500); shot("sc-typed")
        tap(compose.onAllNodesWithContentDescription(t("calls.screening.send")).onLast())
        waitFor("rings with the words") { heard.any { it.optString("kind") == "ring" && it.optString("reason") == words } }
        settle(400); calls.hangUp(); settle(2500)
        // The call this person made, and one missed, among the messages.
        val said = f.sendText(r, "Sorry, was in a meeting", null); waitFor("his words") { repo.engine.messages(r, null, 9).any { it.id == said } }
        val back = runBlocking { f.placeCall(repo.engine.me()!!.id, "video") }; waitFor("it rings here") { calls.view.value?.phase == app.parley.android.calls.Calls.Phase.Incoming }
        f.hangUp(back.callId); waitFor("missed here") { repo.engine.calls().any { it.direction == "in" && it.result == "missed" } }
        settle(4000)
        val missed = compose.onAllNodesWithText(t("calls.bubble.missedVideo"), useUnmergedTree = true)
        check(missed.fetchSemanticsNodes().isNotEmpty()) { "no missed call in the chat" }
        check(compose.onAllNodesWithText(t("calls.bubble.voice"), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()) { "no call of mine in the chat" }
        shot("sc-chat")
        tap(compose.onAllNodesWithText(t("calls.callback.remind"), useUnmergedTree = true).onLast()); settle(1500); shot("sc-remind")
        tap(compose.onAllNodesWithText(t("calls.callback.in30"), useUnmergedTree = true).onLast()); settle(1500)
        waitFor("kept with the account") { org.json.JSONArray(repo.engine.single("callbacks")).length() == 1 }
        settle(800); shot("sc-set")
        // Its time comes.
        val due = org.json.JSONObject(repo.callbacks.value.first().toString()).put("at", System.currentTimeMillis() - 1000)
        compose.runOnUiThread { repo.callbacks.value = listOf(due) }; settle(1500)
        compose.onAllNodesWithText(t("calls.callback.dueTitle", "name" to "Hitarth Shah"), useUnmergedTree = true).onFirst().assertExists(); shot("sc-due")
        tap(compose.onAllNodesWithContentDescription(t("calls.callback.dismiss")).onLast()); settle(1200)
        waitFor("taken off") { org.json.JSONArray(repo.engine.single("callbacks")).length() == 0 }
        // The other side of it: their words on the ring here.
        val ring = org.json.JSONObject().put("kind", "ring").put("callId", "c-2").put("media", "voice").put("reason", words).put("from", org.json.JSONObject().put("id", "nobody").put("name", "Meera Iyer").put("hue", 210))
        calls.onEvent(ring.toString()); waitFor("ringing") { calls.view.value?.phase == app.parley.android.calls.Calls.Phase.Incoming }
        settle(1500); shot("sc-ring")
        calls.onEvent(org.json.JSONObject().put("kind", "ended").put("callId", "c-2").put("reason", "missed").toString()); settle(2500)
    }

    /** A call link tapped in a chat opens here: whose it is, who is in it, Join; and a link that no longer works says so. */
    @Test fun callLinks() {
        val (r, f) = chat()
        fun by(name: String, vararg a: Any) = org.json.JSONObject(runBlocking { f.callAction(name, org.json.JSONArray(a.toList()).toString()) })
        val made = by("newCallLink", "video", true, org.json.JSONObject.NULL, org.json.JSONObject())
        val (token, id) = made.getString("token") to made.getString("linkId")
        check(by("joinCallLink", id, true, "t-friend").optBoolean("ok")) { "he isn't in his own call" }
        val url = app.parley.android.ui.calls.callLinkUrl(token)
        check(app.parley.android.ui.calls.callLinkToken(url) == token); check(app.parley.android.ui.calls.callLinkToken("https://parleymessenger.com.evil.io/call-link/x") == null)
        open(r)
        compose.runOnUiThread { app.parley.android.ui.thread.LinkGuard.open(url, true) }; settle(2500); shot("cl-lobby")
        compose.onAllNodesWithText(t("calls.lobby.theirs", "name" to "Hitarth Shah"), useUnmergedTree = true).onFirst().assertExists()
        compose.onAllNodesWithText(t("calls.lobby.one", "name" to "Hitarth"), useUnmergedTree = true).onFirst().assertExists()
        compose.onAllNodesWithText(t("calls.lobby.askToJoin"), useUnmergedTree = true).onFirst().assertExists()
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(600)
        compose.runOnUiThread { app.parley.android.ui.calls.callLobby("nothing-like-it") }; settle(2500); shot("cl-invalid")
        compose.onAllNodesWithText(t("calls.lobby.invalidTitle"), useUnmergedTree = true).onFirst().assertExists()
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(600)
        val g = app.parley.android.calls.GroupCalls
        val v = app.parley.android.calls.GroupCalls.View("", id, t("calls.lobby.theirs", "name" to "Hitarth Shah"), 280, true, app.parley.android.calls.GroupCalls.Phase.Joining, host = "Hitarth Shah", waiting = true, note = t("calls.waitRoom.waiting", "name" to "Hitarth"))
        g.preview(v); settle(1200); shot("cl-waiting")
        g.preview(v.copy(callId = "g", chatName = t("calls.lobby.yours"), phase = app.parley.android.calls.GroupCalls.Phase.Live, since = System.currentTimeMillis() - 65_000, waiting = false, note = "", asking = listOf(f.me()!!.id, "someone"))); settle(1200); shot("cl-asking")
        g.preview(null); settle(800)
    }

    /** Words typed and not sent stay in the chat, show in the list, and wait while another message is edited. */
    @Test fun drafts() {
        val (r, _) = chat()
        val mine = repo.engine.sendText(r, "Sent already", null)
        waitFor("sent") { repo.engine.messages(r, null, 20).any { it.id == mine && it.ticks != "sending" } }
        open(r)
        val box = { compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onLast() }
        fun boxed() = box().fetchSemanticsNode().config[androidx.compose.ui.semantics.SemanticsProperties.EditableText].text
        box().performTextInput("Half a thought"); settle(1500)
        waitFor("kept") { repo.engine.chat(r)?.draft == "Half a thought" }
        // Edit takes the box, and gives it back.
        twice(compose.onAllNodesWithText("Sent already", useUnmergedTree = true).onLast()); settle(900)
        tap(compose.onAllNodesWithText(t("thread.msg.edit"), useUnmergedTree = true).onLast()); settle(1500)
        check(boxed() == "Sent already") { "editing: ${boxed()}" }; shot("dr-edit")
        tap(compose.onAllNodesWithContentDescription(t("thread.composer.saveEdit")).onLast()); settle(1500)
        check(boxed() == "Half a thought") { "after the edit: ${boxed()}" }
        // Left at once after more words: they are kept too, and show in the list.
        box().performTextInput(" and more"); settle(100)
        val all = boxed()
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; settle(1800); shot("dr-list")
        waitFor("kept on leaving") { repo.engine.chat(r)?.draft == all }
        compose.onAllNodesWithText(all, useUnmergedTree = true).onFirst().assertExists()
        // Back in, they are there; sent, they are gone.
        tap(compose.onAllNodesWithText("Hitarth Shah", useUnmergedTree = true).onFirst()); settle(1800)
        check(boxed() == all) { "back in: ${boxed()}" }; shot("dr-back")
        tap(compose.onAllNodesWithContentDescription(t("thread.composer.send")).onLast()); settle(1800)
        waitFor("gone once sent") { repo.engine.chat(r)?.draft == "" }
        check(boxed().isEmpty()) { "after sending: ${boxed()}" }
    }

    @Test fun lists() {
        val (r, f) = chat()
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(3500)
        compose.mainClock.autoAdvance = false
        tap(compose.onAllNodesWithText(t("chats.filter.unread")).onFirst()); step("ls-unread", 26); settle(600)
        tap(compose.onAllNodesWithText(t("chats.filter.all")).onFirst()); step("ls-all", 26); settle(600)
        tap(compose.onAllNodesWithText(t("chats.search.placeholder")).onFirst()); step("ls-find", 26); settle(700); compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }; step("ls-found", 26); settle(700)
        // A tab held.
        val bar = compose.onAllNodesWithText(t("chats.nav.updates")).onLast()
        bar.performTouchInput { down(center) }; step("ls-tab", 3, 120); bar.performTouchInput { up() }; settle(900)
        compose.mainClock.autoAdvance = true
    }

    @Test fun callsPick() {
        begin(Tab.Calls)
        for (n in listOf("Ana Silva", "Ravi Kumar", "Leo Grant")) {
            val f = friend(n); val me = repo.me.value!!.id
            runBlocking { f.openDirect(me); repo.engine.openDirect(f.me()!!.id) }
            val c = runBlocking { repo.engine.placeCall(f.me()!!.id, "voice") }
            runBlocking { runCatching { f.answerCall(c.callId, false, null) } }
            repo.engine.hangUp(c.callId); Thread.sleep(700)
        }
        waitFor("three calls") { runBlocking { repo.refresh() }; repo.engine.calls().size >= 3 }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(3500); shot("cp-0")
        tap(compose.onAllNodesWithContentDescription(t("calls.header.options")).onLast()); settle(900); shot("cp-1")
        tap(compose.onAllNodesWithText(t("settings.manage.selectAll"), useUnmergedTree = true).onLast()); settle(1200); shot("cp-2")
        tap(compose.onAllNodesWithContentDescription(t("common.more")).onLast()); settle(900); shot("cp-3")
        tap(compose.onAllNodesWithText(t("settings.manage.selectNone"), useUnmergedTree = true).onLast()); settle(900); shot("cp-4")
        tap(compose.onAllNodesWithContentDescription("Ravi Kumar").onLast()); settle(700); shot("cp-5")
        tap(compose.onAllNodesWithContentDescription(t("common.delete")).onLast())
        waitFor("two left") { runBlocking { repo.refresh() }; repo.engine.calls().size == 2 }; settle(1200); shot("cp-6"); check(compose.onAllNodesWithText("Ravi Kumar").fetchSemanticsNodes().isEmpty()) { "still shown" }
    }

    /** The phone's own ringtones, as its media store lists them. */
    class Media : android.content.ContentProvider() {
        override fun onCreate() = true
        override fun query(u: android.net.Uri, p: Array<out String>?, s: String?, a: Array<out String>?, o: String?): android.database.Cursor =
            android.database.MatrixCursor(arrayOf("_id", "title", "title", "title_key")).apply { (if ("internal" in u.toString()) listOf("Bright morning", "Hey hey", "Pixel dust", "Shooting star", "Zen too") else emptyList()).forEachIndexed { i, n -> addRow(arrayOf<Any>(i + 11L, n, "content://media/internal/audio/media", n)) } }
        override fun getType(u: android.net.Uri): String? = null
        override fun insert(u: android.net.Uri, v: android.content.ContentValues?): android.net.Uri? = null
        override fun delete(u: android.net.Uri, s: String?, a: Array<out String>?) = 0
        override fun update(u: android.net.Uri, v: android.content.ContentValues?, s: String?, a: Array<out String>?) = 0
    }

    // Every ringtone is there to be heard, the picker's list picks and plays, the phone's own can be used, and a call rings once.
    @Test fun ringtones() {
        org.robolectric.Robolectric.buildContentProvider(Media::class.java).create("media")
        org.robolectric.Shadows.shadowOf(ParleyApp.instance as android.app.Application).grantPermissions(android.Manifest.permission.POST_NOTIFICATIONS)
        begin(Tab.Chats)
        val rings = app.parley.android.calls.Rings
        for (n in rings.NAMES) {
            val p = rings.pcm(n) ?: error("no sound: $n")
            check(p.data.any { kotlin.math.abs(it.toInt()) > 8000 }) { "too quiet: $n" }
            // It goes round with no jump: from its last sample to its first is no further than between any two others.
            check(kotlin.math.abs(p.data.last() - p.data.first()) <= (1 until p.data.size).maxOf { kotlin.math.abs(p.data[it] - p.data[it - 1]) }) { "a click at the seam: $n ${p.data.first()} ${p.data.last()}" }
        }
        runBlocking { app.parley.android.ui.settings.RING_COVERS.keys.forEach { repo.picture("/ringtones/still/$it.webp", maxSide = 512) } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.runOnUiThread { app.parley.android.ui.settings.RingtoneSheet.open(repo) }
        settle(1500); shot("ring-1-list")
        tap(compose.onNodeWithText("Ripple")); waitFor("ripple kept") { repo.settings.value.optString("ringtone") == "ripple" }
        check(rings.chosen() == "ripple")
        settle(300); shot("ring-2-picked")
        fun channelSound(): android.net.Uri? {
            val nm = compose.activity.getSystemService(android.app.NotificationManager::class.java)
            app.parley.android.push.Ring.show(compose.activity, org.json.JSONObject().put("tag", "call-x").put("name", "Hitarth Shah").put("ring", "1"))
            val n = nm.activeNotifications.firstOrNull { it.tag == "call-x" } ?: error("no call alert")
            check(n.notification.flags and android.app.Notification.FLAG_INSISTENT != 0)
            check(nm.notificationChannels.count { it.id.startsWith("calls-ring-") } == 1)
            return nm.getNotificationChannel(n.notification.channelId).sound.also { nm.cancel("call-x", 1) }
        }
        channelSound().toString().let { u -> check(compose.activity.resources.getResourceEntryName(u.substringAfterLast('/').toInt()) == "ring_ripple") { u + " " + compose.activity.resources.getResourceEntryName(u.substringAfterLast('/').toInt()) } }
        rings.stopPreview()
        compose.onNodeWithText("From this phone").performScrollTo(); settle(300)
        tap(compose.onNodeWithText("From this phone")); settle(1500); shot("ring-3-phone")
        tap(compose.onNodeWithText("Pixel dust")); settle(500)
        check(rings.chosen().startsWith("phone:content://media/internal/audio/media/13")) { rings.chosen() }
        check(channelSound().toString().startsWith("content://media/internal/audio/media/13"))
        check(repo.settings.value.optString("ringtone") == "ripple") { "the account's stays as it was" }
        shot("ring-4-phone-picked")
        tap(compose.onNodeWithText("Back")); settle(1200); compose.onNodeWithText("Pixel dust").assertExists(); shot("ring-5-back")
        tap(compose.onNodeWithText("Telephone")); waitFor("telephone kept") { repo.settings.value.optString("ringtone") == "telephone" }
        check(rings.chosen() == "telephone")

        // A call out of sight: the alert rings and the app doesn't; on screen the app does and the alert goes.
        val ringer = app.parley.android.calls.Ringer
        val nm = compose.activity.getSystemService(android.app.NotificationManager::class.java)
        // (What ParleyApp does as the app comes and goes: the test's own process has no such moments.)
        fun onScreen(yes: Boolean) { ParleyApp::class.java.getDeclaredField("foreground").apply { isAccessible = true }.setBoolean(ParleyApp.instance, yes); if (yes) ringer.shown() }
        onScreen(true)
        ringer.start("call-y"); check(ringer.sounding) { "rings on screen" }
        check(ringer.hush() && !ringer.sounding) { "a volume key silences it" }
        ringer.stop()
        onScreen(false)
        app.parley.android.push.Ring.show(ParleyApp.instance, org.json.JSONObject().put("tag", "call-z").put("name", "Hitarth Shah").put("ring", "1"))
        ringer.start("call-z"); Thread.sleep(3500); check(!ringer.sounding) { "rang twice" }
        check(nm.activeNotifications.any { it.tag == "call-z" })
        onScreen(true)
        waitFor("rings on screen") { ringer.sounding }
        check(nm.activeNotifications.none { it.tag == "call-z" }) { "the alert goes" }
        ringer.stop(); check(!ringer.sounding)
        // With no alert come for it, the app rings after all.
        onScreen(false)
        ringer.start("call-w"); check(!ringer.sounding); Thread.sleep(3500); check(ringer.sounding) { "silent without an alert" }
        ringer.stop()
        onScreen(true)
    }
}
