package app.parley.android

import androidx.compose.ui.test.performSemanticsAction
import app.parley.android.ui.thread.PayWay
import app.parley.android.ui.thread.evenShares
import app.parley.android.ui.thread.payWay
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.ui.AppRoot
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.ParleyTheme
import com.github.takahirom.roborazzi.captureRoboImage
import kotlinx.coroutines.runBlocking
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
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

private fun clearBillSheet() = app.parley.android.ui.chats.InviteSheets.clear()
private fun openBillSheet(group: String, ids: List<String>) = app.parley.android.ui.thread.billSheet(group, ids)

/** His bookmarked videos and the channels, watched as they move, frame by frame. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class XScreenShots {
    @get:Rule val compose = createComposeRule()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"

    @org.junit.Before
    fun fresh() {
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats
        app.parley.android.ui.Tabs.opened.clear()
        app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Chats)
        app.parley.android.ui.components.Sheets.clear()
        clearBillSheet()
        app.parley.android.ui.components.Menus.clear()
        app.parley.android.ui.components.Toasts.clear()
        app.parley.android.ui.components.Overlays.close()
    }

    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { compose.onRoot().captureRoboImage("$shots/fail-${d.methodName}.png") } }
    }

    private fun shot(name: String) { compose.onRoot().captureRoboImage("$shots/$name.png") }
    private fun settle(ms: Long = 900) { androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications(); repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }
    private fun waitFor(what: String, check: () -> Boolean) {
        val until = System.currentTimeMillis() + 25_000
        while (System.currentTimeMillis() < until) { if (check()) return; compose.mainClock.advanceTimeBy(50); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(30) }
        error("never: $what")
    }
    /** A finger put down on a thing, a few frames, and lifted. */
    private fun tap(n: SemanticsNodeInteraction) {
        val at = n.fetchSemanticsNode().boundsInRoot.center
        // The clock by hand, or a busy page makes it a long press.
        val auto = compose.mainClock.autoAdvance; compose.mainClock.autoAdvance = false
        compose.onRoot().performTouchInput { down(at) }
        repeat(4) { i -> compose.mainClock.advanceTimeByFrame(); Thread.sleep(2); compose.onRoot().performTouchInput { moveTo(at + androidx.compose.ui.geometry.Offset(i * 0.7f, 0.5f)) } }
        compose.onRoot().performTouchInput { up() }
        compose.mainClock.autoAdvance = auto
    }
    private fun has(text: String) = compose.onAllNodesWithText(text, substring = true).fetchSemanticsNodes().isNotEmpty()

    private fun friend(name: String): Engine {
        val dir = File.createTempFile("friend", "").apply { delete(); mkdirs() }
        val e = Engine(dir.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking {
            e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null)
            e.start()
        }
        return e
    }

    /** Up, down, up, down in a moment, over a server that is slow and answers unevenly: what shows only ever goes where the finger put it. */
    @Test
    fun xThumbs() {
        val sent = mutableListOf<String>()
        val waits = longArrayOf(900, 120, 1400, 60, 500)
        // What the server holds, answering each time with everything it has.
        val held = linkedMapOf("\uD83D\uDC4D" to 6, "\uD83D\uDC4E" to 1)
        val mine = mutableSetOf<String>()
        fun answer() = held.map { (e, n) -> JSONObject().put("emoji", e).put("count", n + if (e in mine) 1 else 0).put("mine", e in mine) }
        compose.mainClock.autoAdvance = false
        compose.setContent {
            ParleyTheme(false) {
                val scope = androidx.compose.runtime.rememberCoroutineScope()
                var list by remember { mutableStateOf(answer()) }
                Box(Modifier.fillMaxSize().background(P.colors.background).padding(top = 90.dp, start = 40.dp)) {
                    app.parley.android.ui.updates.PostThumbs(list) { e ->
                        app.parley.android.ui.updates.ReactLines.press(scope, "post", list, e, { em, on ->
                            sent += em + if (on) "+" else "-"
                            kotlinx.coroutines.delay(waits[(sent.size - 1) % waits.size])
                            if (on) mine += em else mine -= em
                            answer()
                        }, { list = it }, {})
                    }
                }
            }
        }
        compose.mainClock.advanceTimeBy(100)
        val up = "\uD83D\uDC4D"; val down = "\uD83D\uDC4E"
        fun half(e: String) = compose.onNode(hasContentDescription(e, substring = true) and hasClickAction())
        fun on(e: String) = half(e).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Selected) == true
        val taps = mapOf(0 to up, 4 to down, 8 to up, 12 to down, 17 to up, 60 to down, 66 to up, 70 to down)
        var want: String? = null
        val states = mutableListOf<String>()
        var n = 0
        val x0 = half(down).fetchSemanticsNode().boundsInRoot.left
        for (f in 0 until 330) {
            taps[f]?.let { e -> half(e).performClick(); want = if (want == e) null else e }
            compose.mainClock.advanceTimeByFrame()
            states += (if (on(up)) "U" else "-") + if (on(down)) "D" else "-"
            if (f > 1 && taps[f] == null && taps[f - 1] == null) {
                assertEquals("frame $f up", want == up, on(up))
                assertEquals("frame $f down", want == down, on(down))
            }
            assertEquals("the other thumb moved at $f", x0, half(down).fetchSemanticsNode().boundsInRoot.left, 0.5f)
            if (f % 3 == 0 && f < 108) shot("x-thumb-%02d".format(n++))
        }
        println("THUMBS sent=$sent runs=" + states.fold(mutableListOf<String>()) { a, s -> if (a.lastOrNull() != s) a += s; a })
        assertTrue("too many sends: $sent", sent.size <= 5)
        assertEquals(setOf(down), mine)
    }

    /** A maker opens their channel's page from its name: the picture and name travel, frame by frame, there and back. */
    @Test
    fun xChannelPage() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val name = "Bondi Swim Club"
        val id = runBlocking { repo.action("createChannelAction", JSONArray().put(JSONObject().put("name", name).put("description", "Ocean swims every weekend, all levels welcome.").put("visibility", "discoverable")).toString()) }!!.getString("channelId")
        runBlocking {
            for (w in (1..4).map { "Lap night $it: warm up at six, then sets of four with a minute between them. Bring fins if you have them, and a friend." } + listOf("New caps are in. Say hello at the kiosk to pick yours up.", "Saturday swim moves to 7am. Water is 21 degrees, see you at the north end.")) repo.action("postToChannel", JSONArray().put(id).put(w).toString())
            repo.action("postToChannel", JSONArray().put(id).put("").put(JSONObject.NULL).put(JSONObject().put("question", "Which day suits you?").put("options", JSONArray().put("Friday").put("Saturday").put("Sunday")).put("multi", false).put("duration", JSONObject.NULL)).toString())
        }
        val ravi = friend("Ravi Kumar")
        runBlocking { ravi.callAction("followChannelAction", JSONArray().put(id).put(true).toString()) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(900)
        app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Updates)
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Updates
        waitFor("the channel") { has(name) }
        settle(700); tap(compose.onAllNodesWithText(name).onFirst())
        waitFor("its posts") { has("Which day suits you?") }
        settle(900)
        shot("x-ch-0")
        tap(compose.onNodeWithText("Saturday"))
        waitFor("a vote") { has("1 person") }
        settle(700)
        shot("x-ch-vote")
        compose.mainClock.autoAdvance = false
        tap(compose.onNodeWithContentDescription("Channel info"))
        repeat(16) { i -> compose.mainClock.advanceTimeByFrame(); compose.mainClock.advanceTimeByFrame(); shot("x-chin-%02d".format(i)); Thread.sleep(10) }
        settle(1200)
        shot("x-ch-info")
        tap(compose.onNodeWithContentDescription("Back"))
        repeat(12) { i -> compose.mainClock.advanceTimeByFrame(); compose.mainClock.advanceTimeByFrame(); shot("x-chout-%02d".format(i)); Thread.sleep(10) }
        compose.mainClock.autoAdvance = true
        settle(700)
        shot("x-ch-back")
        tap(compose.onNodeWithContentDescription("Channel info"))
        settle(1200)
        tap(compose.onNodeWithText("Followers"))
        waitFor("Ravi") { has("Ravi Kumar") }
        settle(700); shot("x-ch-followers")
        tap(compose.onNodeWithText("Ravi Kumar")); settle(700); shot("x-ch-follower-menu")
        tap(compose.onNodeWithText("Add admin")); settle(1500)
        app.parley.android.ui.components.Sheets.close(); settle(900)
        tap(compose.onNodeWithText("Admins"))
        waitFor("Ravi an admin") { has("Ravi Kumar") }
        settle(700); shot("x-ch-admins")
        app.parley.android.ui.components.Sheets.close(); settle(900)
        tap(compose.onNodeWithText("Insights")); waitFor("numbers") { has("Views") }; settle(1200); shot("x-ch-insights")
        app.parley.android.ui.components.Sheets.close(); settle(900)
        tap(compose.onNodeWithContentDescription("More")); settle(800); shot("x-ch-more")
        tap(compose.onNodeWithText("Edit channel")); settle(1100); shot("x-ch-edit")
        app.parley.android.ui.components.Sheets.close(); settle(900)
        tap(compose.onNodeWithText("Channel type")); settle(1100); shot("x-ch-type")
        app.parley.android.ui.components.Sheets.close(); settle(900)
        compose.onNodeWithText("Calendar").performScrollTo(); settle(300); tap(compose.onNodeWithText("Calendar")); settle(1100); shot("x-ch-calendar")
        app.parley.android.ui.components.Sheets.close(); settle(900)
        shot("x-ch-info-foot")
    }

    /** A channel followed, as the owner drew it: its bars, its search, the list, the steps, and its page with the picture melting. */
    @Test
    fun xFollower() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val id = JSONObject(runBlocking { ravi.callAction("createChannelAction", JSONArray().put(JSONObject().put("name", "Bondi Swim Club").put("description", "Ocean swims every weekend, all levels welcome.").put("visibility", "discoverable")).toString()) }).getString("channelId")
        runBlocking { for (w in listOf("Lap night: warm up at six, then sets of four with a minute between them.", "New caps are in. Say hello at the kiosk to pick yours up.", "Bring fins for lap night on Tuesday.", "The kiosk is closed on Sunday.", "Tide is low at noon, so swim early.", "Saturday swim moves to 7am. Water is 21 degrees, see you at the north end.")) ravi.callAction("postToChannel", JSONArray().put(id).put(w).toString()) }
        app.parley.android.ui.settings.Camera.pretend = null
        compose.setContent { ParleyTheme(false) { app.parley.android.ui.updates.ChannelScreen(androidx.compose.runtime.remember { app.parley.android.ui.nav.Navigator(kotlinx.coroutines.MainScope()) }, id) ; app.parley.android.ui.components.Sheets.Host() } }
        waitFor("the channel") { has("Bondi Swim Club") }
        settle(900); shot("k7-0-not-followed")
        tap(compose.onNodeWithText("Follow")); waitFor("posts") { has("Tide is low") }; settle(1200); shot("k7-1-feed")
        compose.mainClock.autoAdvance = false
        fun box(d: String) = compose.onNodeWithContentDescription(d).fetchSemanticsNode().boundsInRoot
        val back = box("Back")
        tap(compose.onNodeWithContentDescription("Search"))
        // Every 8 ms, or an empty frame between two steps would go unseen.
        for (i in 0 until 40) { compose.mainClock.advanceTimeBy(8, ignoreFrameDuration = true); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(4); shot("k7-2-open-%02d".format(i)) }
        settle(600)
        assertEquals("the back key moved", back, box("Close search"))
        compose.onNode(hasSetTextAction()).performTextInput("kiosk")
        waitFor("1 of 2") { has("1 of 2") }; settle(1200); shot("k7-3-found")
        tap(compose.onNodeWithContentDescription("Previous match")); waitFor("2 of 2") { has("2 of 2") }; settle(1000); shot("k7-3-second")
        tap(compose.onNodeWithText("Show as list"))
        for (i in 0 until 5) { settle(60); shot("k7-4-list-%02d".format(i)) }
        settle(600); shot("k7-4-list")
        tap(compose.onNodeWithText("Show as chat")); settle(1200)
        tap(compose.onNodeWithContentDescription("Close search"))
        for (i in 0 until 40) { compose.mainClock.advanceTimeBy(8, ignoreFrameDuration = true); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(4); shot("k7-5-close-%02d".format(i)) }
        settle(700)
        tap(compose.onNodeWithContentDescription("Channel info"))
        for (i in 0 until 14) { settle(50); shot("k7-6-info-%02d".format(i)) }
        settle(900); shot("k7-6-info")
        val at = compose.onRoot().fetchSemanticsNode().boundsInRoot.center
        compose.onRoot().performTouchInput { down(at) }
        for (i in 0 until 16) { compose.onRoot().performTouchInput { moveBy(androidx.compose.ui.geometry.Offset(0f, -28f)) }; settle(50); shot("k7-7-melt-%02d".format(i)) }
        for (i in 0 until 16) { compose.onRoot().performTouchInput { moveBy(androidx.compose.ui.geometry.Offset(0f, 34f)) }; settle(50) }
        compose.onRoot().performTouchInput { up() }; settle(900)
        tap(compose.onNodeWithContentDescription("Back"))
        for (i in 0 until 10) { settle(50); shot("k7-8-back-%02d".format(i)) }
        compose.mainClock.autoAdvance = true
    }

    /** The cards, one on each row, filmed as they open. */
    @Test
    fun xCards() {
        val cover = android.graphics.Bitmap.createBitmap(240, 240, android.graphics.Bitmap.Config.ARGB_8888).also { b ->
            val cv = android.graphics.Canvas(b); val p = android.graphics.Paint(1)
            p.shader = android.graphics.LinearGradient(0f, 0f, 240f, 240f, 0xFFEB6A4B.toInt(), 0xFF2B6F8F.toInt(), android.graphics.Shader.TileMode.CLAMP); cv.drawRect(0f, 0f, 240f, 240f, p)
            p.shader = null; p.color = 0xFFF8E3B0.toInt(); cv.drawCircle(150f, 95f, 52f, p); p.color = 0xFF16303C.toInt(); cv.drawRect(0f, 168f, 240f, 240f, p)
        }
        var open by mutableStateOf(false)
        var vote by mutableStateOf(0)
        var say by mutableStateOf<app.parley.android.ui.components.Say>(app.parley.android.ui.components.Say.Word("Install"))
        compose.mainClock.autoAdvance = false
        compose.setContent {
            ParleyTheme(false) {
                val c = P.colors
                androidx.compose.foundation.layout.Column(Modifier.fillMaxSize().background(c.background).padding(start = 14.dp, top = 30.dp), verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(12.dp)) {
                    app.parley.android.ui.thread.BubbleFace(false, true) { app.parley.android.ui.thread.SongCard(cover, "Golden Hour Drive", "Marlow Avenue", open, if (open) 0.35f else null, 192_000, "Play", onSeek = {}) {} }
                    app.parley.android.ui.thread.BubbleFace(false, true) {
                        androidx.compose.foundation.layout.Column(Modifier.padding(12.dp).width(268.dp)) {
                            val counts = listOf(listOf(1, 1, 0), listOf(1, 2, 0), listOf(1, 2, 1), listOf(1, 3, 1))[vote.coerceAtMost(3)]
                            listOf("Friday", "Saturday", "Sunday").forEachIndexed { i, d -> app.parley.android.ui.components.FillBar(d, on = i == 1 && vote > 0, share = counts[i].toFloat() / counts.sum(), value = "${counts[i]}") {} }
                        }
                    }
                    app.parley.android.ui.components.StateButton(say) {}
                }
            }
        }
        val steps = mapOf(2 to { open = true }, 8 to { vote = 1 }, 14 to { vote = 2 }, 20 to { vote = 3 }, 34 to { open = false })
        var n = 0
        for (f in 0 until 44) {
            steps[f]?.invoke()
            say = when { f < 3 -> app.parley.android.ui.components.Say.Word("Install"); f < 20 -> app.parley.android.ui.components.Say.Percent(((f - 3) * 0.06f).coerceAtMost(1f)); f < 26 -> app.parley.android.ui.components.Say.Word("Restart"); f < 36 -> app.parley.android.ui.components.Say.Ring((f - 26) / 9f); else -> app.parley.android.ui.components.Say.Word("Restart") }
            compose.mainClock.advanceTimeBy(80); Thread.sleep(6)
            shot("x-cards-%02d".format(n++))
        }
    }

    /** The notice of a new version, through everything it says. */
    @Test
    fun xUpdate() {
        compose.mainClock.autoAdvance = false
        compose.setContent { ParleyTheme(false) { Box(Modifier.fillMaxSize().background(P.colors.background)) { app.parley.android.ui.AppUpdateNotice() } } }
        val steps = listOf(app.parley.android.ui.AppUpdate.Step.Offered) + (0..10).map { app.parley.android.ui.AppUpdate.Step.Coming(it / 10f) } + listOf(app.parley.android.ui.AppUpdate.Step.Here, app.parley.android.ui.AppUpdate.Step.Here, app.parley.android.ui.AppUpdate.Step.Going, app.parley.android.ui.AppUpdate.Step.Going)
        var n = 0
        for (st in steps) {
            app.parley.android.ui.AppUpdate.step = st
            repeat(3) { compose.mainClock.advanceTimeBy(90); Thread.sleep(6); shot("x-update-%02d".format(n++)) }
            val coming = st is app.parley.android.ui.AppUpdate.Step.Coming || st == app.parley.android.ui.AppUpdate.Step.Going
            assertEquals("ready at $st", !coming, has("Update ready"))
            if (coming) assertTrue(!compose.onAllNodes(hasText("Restart") or hasContentDescription("Restart")).fetchSemanticsNodes().isNotEmpty())
        }
        app.parley.android.ui.AppUpdate.step = app.parley.android.ui.AppUpdate.Step.None
    }

    /** In a real chat: a friend types, and what they send grows out of the bubble: a poll, a plan's ticket with its bill, a place on the way. */
    @Test
    fun xInChat() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "Which day are we doing this?", null)
        waitFor("the chat") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.waiting } }
        repo.send(chat, "Any day but Monday", null)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        waitFor("the list") { has("Ravi Kumar") }
        settle(900)
        tap(compose.onAllNodesWithText("Ravi Kumar").onFirst())
        waitFor("open") { has("Any day but Monday") }
        settle(900)
        ravi.typing(chat, "typing")
        var told = System.currentTimeMillis()
        waitFor("typing") { if (System.currentTimeMillis() - told > 1500) { told = System.currentTimeMillis(); ravi.typing(chat, "typing") }; compose.onAllNodesWithContentDescription("typing", substring = true, ignoreCase = true).fetchSemanticsNodes().isNotEmpty() }
        settle(700)
        shot("x-chat-typing")
        ravi.typing(chat, "recording"); waitFor("recording") { compose.onAllNodesWithContentDescription("recording", substring = true, ignoreCase = true).fetchSemanticsNodes().isNotEmpty() }
        for (i in 0 until 8) { settle(250); shot("x-rec-%02d".format(i)) }
        ravi.typing(chat, "typing"); settle(900)
        ravi.sendText(chat, "Saturday works for me. I will bring the caps, you bring lunch, and we meet at the north end around seven.", null)
        compose.mainClock.autoAdvance = false
        waitFor("it came") { repo.engine.messages(chat, null, 20).any { it.body.startsWith("Saturday works") && !it.waiting } }
        repeat(18) { i -> compose.mainClock.advanceTimeByFrame(); compose.mainClock.advanceTimeByFrame(); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(15); shot("x-grow-%02d".format(i)) }
        compose.mainClock.autoAdvance = true
        ravi.shareLiveLocation(chat, -27.4698, 153.0251, 60u, null, JSONObject().put("lat", -27.4800).put("lng", 153.0400).put("name", "North end").toString())
        settle(2500); shot("x-chat-live")
        // Search comes out of the ⋯ key and goes back into it.
        compose.mainClock.autoAdvance = false
        tap(compose.onNodeWithContentDescription(app.parley.android.data.t("thread.moreOptions"))); settle(900)
        tap(compose.onNodeWithText("Search"))
        for (i in 0 until 10) { settle(50); shot("x-tfind-%02d".format(i)) }
        settle(700); shot("x-tfind-open")
        compose.onNodeWithContentDescription("Close search").performClick()
        for (i in 0 until 8) { settle(50); shot("x-tfindout-%02d".format(i)) }
        compose.mainClock.autoAdvance = true
    }

    /** A voice message's words lighting up as they are said; the copy key turning; a language the phone has in another region. */
    @Test
    fun xWords() {
        val T = app.parley.android.data.Transcribe
        assertEquals("en-US", T.match(listOf("de-DE", "en-US"), "en-AU"))
        assertEquals("en_AU", T.match(listOf("en-US", "en_AU"), "en-AU"))
        assertEquals(null, T.match(listOf("de-DE"), "en-AU"))
        // Minutes left, from how fast they have really come closer: nothing until that can be told.
        val way = app.parley.android.ui.thread.OnTheWay
        way.note("w", -27.46, 153.02, 3000.0, 0L); way.note("w", -27.461, 153.021, 2950.0, 20_000L)
        assertEquals(null, way.minutes("w"))
        way.note("w", -27.465, 153.025, 2400.0, 60_000L)
        assertEquals(4, way.minutes("w")); assertTrue(way.riding("w")); assertEquals(3, way.trail("w").size)
        var played by mutableStateOf<Float?>(null)
        compose.mainClock.autoAdvance = false
        val words = "Morning! The water is lovely, bring a towel and meet us at the north end around seven."
        compose.setContent { ParleyTheme(false) {
            androidx.compose.foundation.layout.Column(Modifier.fillMaxSize().background(P.colors.background).padding(start = 30.dp, top = 60.dp), verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(30.dp)) {
                app.parley.android.ui.thread.BubbleFace(false, true) { Box(Modifier.width(270.dp)) { app.parley.android.ui.thread.VoiceWordsOf("m", words, P.colors.foreground, played) } }
                app.parley.android.ui.components.CopyKey {}
                for (k in 0 until 8) app.parley.android.ui.thread.LitWords("Ravi is recording audio", at = k * 300L)
            }
        } }
        compose.mainClock.advanceTimeBy(100)
        T.open["m"] = true
        for (i in 0 until 24) {
            if (i == 6) compose.onNode(hasClickAction()).performClick()
            if (i > 6) played = (i - 6) / 17f
            compose.mainClock.advanceTimeBy(if (i in 6..14) 48 else 120); Thread.sleep(6); shot("x-words-%02d".format(i))
        }
        T.open.clear()
    }

    /** In a real chat, sent by a real friend: a song that plays, a poll voted in by touch, and a plan as a ticket with its bill settling. */
    @Test
    fun xChatCards() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "Dinner on Friday?", null)
        waitFor("the chat") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.waiting } }
        repo.send(chat, "Yes please", null)
        val art = "data:image/jpeg;base64," + android.util.Base64.encodeToString(File("/tmp/x/song/c.jpg").readBytes(), android.util.Base64.NO_WRAP)
        val meta = JSONObject().put("duration", 14).put("wave", JSONArray(List(28) { 0.3 + (it % 5) * 0.14 })).put("song", JSONObject().put("title", "Golden Hour Drive").put("artist", "Marlow Avenue").put("art", art))
        // The test runner has no sound of its own: its player is told how long the file is, and keeps the time.
        org.robolectric.shadows.ShadowMediaPlayer.setMediaInfoProvider { org.robolectric.shadows.ShadowMediaPlayer.MediaInfo(14_000, 0) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        waitFor("the list") { has("Ravi Kumar") }; settle(900)
        tap(compose.onAllNodesWithText("Ravi Kumar").onFirst()); waitFor("open") { has("Yes please") }; settle(900)

        ravi.sendFile(chat, "voice", File("/tmp/x/song/song.mp3").absolutePath, "audio/mpeg", meta.toString(), "", null, null, "")
        waitFor("the song") { has("Golden Hour Drive") }; settle(900); shot("x-real-song")
        compose.mainClock.autoAdvance = false
        tap(compose.onAllNodes(hasContentDescription("Play", substring = true) and hasClickAction()).onLast())
        for (i in 0 until 12) { settle(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("x-real-song-%02d".format(i)) }
        compose.mainClock.autoAdvance = true

        ravi.sendPoll(chat, "Which place?", listOf("The wharf", "The terrace", "Home"), false)
        waitFor("the poll") { has("Which place?") }; settle(1200); shot("x-real-poll")
        compose.mainClock.autoAdvance = false
        tap(compose.onNodeWithText("The terrace"))
        for (i in 0 until 14) { settle(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("x-real-poll-%02d".format(i)) }
        compose.mainClock.autoAdvance = true
        waitFor("the vote kept") { repo.engine.messages(chat, null, 20).any { m -> m.kind == "poll" && repo.engine.poll(m.id)?.toString().orEmpty().contains("mine=true") } || runCatching { compose.onNodeWithText("1 vote", substring = true).assertExists(); true }.getOrDefault(false) }

        val start = System.currentTimeMillis() + 3 * 86_400_000L
        val made = JSONObject(runBlocking { ravi.makePlan(JSONObject().put("v", 1).put("title", "Dinner at the wharf").put("tz", "Australia/Brisbane").put("currency", "AUD").put("times", JSONArray().put(JSONObject().put("start", start))).put("fixed", 0).put("cover", 19).toString(), "Ravi Kumar") })
        val id = made.getString("id"); val key = made.getString("key")
        val raviId = ravi.me()!!.id
        runBlocking {
            assertTrue(JSONObject(ravi.planAnswer(id, key, JSONObject().put("name", "Ravi Kumar").put("choice", "yes").put("can", JSONArray().put(0)).put("bring", JSONArray()).put("paid", JSONArray().put(JSONObject().put("what", "Dinner").put("cents", 9000))).toString())).optBoolean("ok"))
            assertTrue(JSONObject(repo.engine.planAnswer(id, key, JSONObject().put("name", "Maya Fernandes").put("choice", "yes").put("can", JSONArray().put(0)).put("bring", JSONArray()).put("settled", JSONArray().put(JSONObject().put("to", raviId).put("cents", 4500))).toString())).optBoolean("ok"))
        }
        ravi.sendText(chat, made.getString("link"), null)
        waitFor("the ticket") { has("Dinner at the wharf") }
        compose.mainClock.autoAdvance = false
        for (i in 0 until 24) { settle(150); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("x-real-plan-%02d".format(i)) }
        compose.mainClock.autoAdvance = true
        settle(1500); shot("x-real-plan")
    }

    /** "How far away are you?" answered from the card under it, a friend's live card coming closer, and a bill split, paid and settled in a group. */
    @Test
    fun wayAndBill() {
        for (w in listOf("How far away are you?", "where r u", "ETA?", "kitni der", "kya cho", "wo bist du", "你在哪")) assertTrue(w, app.parley.android.ui.thread.asksHowFar(w))
        for (w in listOf("Where are you from?", "I know where he is", "The beta is out", "Where are you going for lunch")) assertTrue(w, !app.parley.android.ui.thread.asksHowFar(w))
        assertEquals("Ferry Building", app.parley.android.ui.thread.placeNamedIn("Meet at the Ferry Building?"))
        val repo = ParleyApp.instance.repo
        val app: android.app.Application = ParleyApp.instance
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val lena = friend("Lena Brooks")
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "Meet at the Indiranagar?", null)
        waitFor("the chat") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20L).any { !it.waiting } }
        repo.send(chat, "On my way!", null)
        org.robolectric.Shadows.shadowOf(app).grantPermissions(android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION)
        val lm = org.robolectric.Shadows.shadowOf(app.getSystemService(android.location.LocationManager::class.java))
        lm.setProviderEnabled(android.location.LocationManager.GPS_PROVIDER, true)
        fun fix(lat: Double, lng: Double) = android.location.Location(android.location.LocationManager.GPS_PROVIDER).apply { latitude = lat; longitude = lng; accuracy = 12f; time = System.currentTimeMillis(); elapsedRealtimeNanos = android.os.SystemClock.elapsedRealtimeNanos() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        waitFor("the list") { has("Ravi Kumar") }; settle(900)
        tap(compose.onAllNodesWithText("Ravi Kumar").onFirst()); waitFor("open") { has("On my way!") }; settle(900)
        assertTrue("nothing offered yet", !has("Share ETA"))
        ravi.sendText(chat, "How far away are you?", null)
        waitFor("the offer") { has("Share ETA") }; settle(700); shot("way-01-offer")
        tap(compose.onNodeWithText("Share ETA")); settle(300)
        repeat(6) { lm.simulateLocation(fix(12.9352, 77.6245)); org.robolectric.shadows.ShadowLooper.idleMainLooper(); settle(100) }
        waitFor("only you") { has("Only you") }
        compose.mainClock.autoAdvance = false
        for (i in 0 until 8) { settle(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); shot("way-02-draw-$i") }
        compose.mainClock.autoAdvance = true
        for (i in 0 until 40) { settle(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(20) }
        shot("way-03-only-you")
        assertTrue("nothing sent yet", repo.engine.messages(chat, null, 20L).none { it.kind == "location" })
        tap(compose.onNodeWithText("Share until I arrive"))
        waitFor("sent") { repo.engine.messages(chat, null, 20L).any { it.kind == "location" && "\"dest\"" in it.metaJson } }
        for (i in 0 until 40) { settle(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(20) }
        assertTrue("the offer is gone", !has("Share ETA")); assertTrue(has("Stop sharing")); assertTrue(has("km to Indiranagar"))
        shot("way-04-own")
        val dest = JSONObject().put("lat", 12.9719).put("lng", 77.6412).put("name", "Indiranagar").toString()
        ravi.shareLiveLocation(chat, 12.9612, 77.6290, 60u, null, dest)
        waitFor("his") { repo.engine.messages(chat, null, 20L).count { it.kind == "location" && !it.waiting } == 2 }
        for (i in 0 until 40) { settle(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(20) }
        shot("way-05-his")

        val group = runBlocking { ravi.newGroup("Dinner crew", "", listOf(me, lena.me()!!.id)) }
        waitFor("the group") { runBlocking { repo.refresh(); lena.refresh() }; repo.engine.chats().any { it.id == group } && lena.chats().any { it.id == group } }
        val raviId = ravi.me()!!.id; val lenaId = lena.me()!!.id
        ravi.sendKind(group, "text", "Dinner: A\$129 · A\$43 each", JSONObject().put("bill", JSONObject().put("what", "Dinner").put("cents", 12900).put("cur", "AUD").put("ids", JSONArray(listOf(raviId, me, lenaId))).put("shares", JSONArray(listOf(4300, 4300, 4300))).put("pay", "paypal.me/ravik")).toString(), null)
        waitFor("the bill") { repo.engine.messages(group, null, 20L).any { "\"bill\"" in it.metaJson && !it.waiting } }
        val bill = repo.engine.messages(group, null, 20L).first { "\"bill\"" in it.metaJson }.id
        androidx.test.espresso.Espresso.pressBack()
        settle(900)
        waitFor("back") { has("Dinner crew") }
        tap(compose.onAllNodesWithText("Dinner crew").onFirst())
        waitFor("the card") { has("Pay $43") }; settle(300); shot("bill-01-total")
        settle(2600); shot("bill-02-each"); assertTrue(has("You owe Ravi"))
        // Pay goes to his own link with the amount filled in, and the key then asks if it's done.
        org.robolectric.Shadows.shadowOf(app).clearNextStartedActivities()
        tap(compose.onNodeWithText("Pay $43")); waitFor("gone to pay") { has("Mark as paid") }; settle(700); shot("bill-02b-went")
        assertEquals("https://paypal.me/ravik/43.00AUD", generateSequence { org.robolectric.Shadows.shadowOf(app).nextStartedActivity }.mapNotNull { it.dataString }.firstOrNull())
        tap(compose.onNodeWithText("Mark as paid"))
        waitFor("mine counted") { repo.engine.messages(group, null, 20L).any { "\"billPaid\"" in it.metaJson } }; settle(1200); shot("bill-03-mine")
        // Marked by mistake: taken back, and marked again.
        tap(compose.onNodeWithText("You paid them back")); waitFor("undo") { has("Undo") }; settle(700); shot("bill-03b-open")
        tap(compose.onNodeWithText("Undo")); waitFor("owing again") { has("You owe Ravi") }; settle(900); shot("bill-03c-undone")
        tap(compose.onNodeWithText("Mark as paid")); waitFor("paid again") { has("You paid them back") }; settle(900)
        waitFor("no key left") { !has("Mark as paid") }
        // Somebody else's word for it doesn't count; whoever sent the bill can say so.
        lena.sendKind(group, "text", "Thanks Ravi", JSONObject().put("billPaid", JSONObject().put("bill", bill).put("who", raviId)).toString(), null)
        settle(900); assertTrue("not settled", !has("All settled"))
        ravi.sendKind(group, "text", "Lena paid \$43 for Dinner", JSONObject().put("billPaid", JSONObject().put("bill", bill).put("who", lenaId)).toString(), null)
        waitFor("settled") { has("All settled") }; settle(1200); shot("bill-04-settled")
        // The sheet a bill is made on.
        openBillSheet(group, listOf(me, raviId, lenaId))
        settle(900)
        fun keys(w: String) = w.forEach { k -> tap(compose.onAllNodes(hasContentDescription(k.toString()) and hasClickAction()).onLast()) }
        keys("129"); settle(900); shot("bill-05-sheet")
        // Lena had the wine: her part is set, and what is left is shared by the rest.
        tap(compose.onAllNodes(hasContentDescription("Lena $43") and hasClickAction()).onLast()); settle(400)
        keys("50"); settle(900); shot("bill-06-uneven")
        val before = repo.engine.messages(group, null, 40L).count { "\"bill\"" in it.metaJson }
        tap(compose.onNodeWithText("Send"))
        waitFor("sent without a name") { repo.engine.messages(group, null, 40L).count { "\"bill\"" in it.metaJson } == before + 1 }
        val made = JSONObject(repo.engine.messages(group, null, 40L).last { "\"bill\"" in it.metaJson }.metaJson).getJSONObject("bill")
        assertEquals("[3950,3950,5000]", made.getJSONArray("shares").toString())
        waitFor("Ravi has it") { ravi.messages(group, null, 40L).any { !it.waiting && "\"bill\"" in it.metaJson && it.senderId == me } }
        settle(2600); shot("bill-07-own")
        assertEquals(listOf(34L, 33L, 33L), evenShares(100, 3))
        assertTrue(payWay("ravi@okaxis", 4350, "INR", "Ravi", "Dinner") is PayWay.Upi)
        assertTrue(payWay("http://pay.example/x", 4350, "AUD", "Ravi", "") is PayWay.Copy)
        assertTrue(payWay("ravi@bank.com.au", 4350, "AUD", "Ravi", "") is PayWay.Copy)
    }

    /** A tab gone to, a page opened and gone back from, a row that comes: each on the way. */
    @Test
    fun xPageMotion() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        waitFor("the tabs") { compose.onAllNodes(hasContentDescription("Settings")).fetchSemanticsNodes().isNotEmpty() }; settle(1500)
        fun film(name: String, n: Int = 8, step: Long = 48, go: () -> Unit) { compose.mainClock.autoAdvance = false; go(); for (i in 0 until n) { compose.mainClock.advanceTimeBy(step); shot("$name-$i") }; compose.mainClock.autoAdvance = true; settle(900) }
        film("pm-tab") { compose.onAllNodes(hasContentDescription("Settings")).onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick) }
        film("pm-page", 11) { compose.onAllNodesWithText("Privacy").onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick) }
        shot("pm-page-rest")
        film("pm-back") { androidx.test.espresso.Espresso.pressBack() }
        shot("pm-back-rest")
    }

    /** A friend's story: its keys over a photo, a dark card and a light one; the reaction, the heart and the reply used. */
    @Test
    fun xStoryKeys() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "Look at my story", null)
        waitFor("the chat") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.waiting } }
        repo.send(chat, "Looking", null)
        waitFor("answered") { ravi.messages(chat, null, 20).any { it.body == "Looking" } }
        val pic = ParleyApp.instance.assets.open("plan-covers/19.webp").use { android.graphics.BitmapFactory.decodeStream(it) }
        val jpg = java.io.ByteArrayOutputStream().also { pic.compress(android.graphics.Bitmap.CompressFormat.JPEG, 88, it) }.toByteArray()
        runBlocking {
            ravi.postStatus("photo", "", "", jpg, "image/jpeg", "{\"w\":${pic.width},\"h\":${pic.height}}")
            ravi.postStatus("text", "Sunrise swim done", "teal", ByteArray(0), "", "{}")
            ravi.postStatus("text", "Coffee first", "cream", ByteArray(0), "", "{}")
        }
        waitFor("his story") { runBlocking { repo.refresh() }; repo.engine.statusPeople().any { !it.mine && it.count >= 2 } }
        compose.mainClock.autoAdvance = false
        compose.setContent { ParleyTheme(false) { P.colors; app.parley.android.ui.updates.StatusViewer(remember { app.parley.android.ui.nav.Navigator(kotlinx.coroutines.MainScope()) }, ravi.me()!!.id) } }
        fun key(d: String) = compose.onNode(hasContentDescription(d, substring = true) and hasClickAction())
        waitFor("the story") { has("Coffee first") || has("Sunrise") || compose.onAllNodes(hasContentDescription("React to", substring = true)).fetchSemanticsNodes().isNotEmpty() }
        settle(700)
        // Held still, or it goes on to the next by itself.
        if (compose.onAllNodesWithContentDescription("Pause").fetchSemanticsNodes().isNotEmpty()) tap(key("Pause"))
        val end = compose.onRoot().fetchSemanticsNode().boundsInRoot
        val w = compose.density.run { 44.dp.toPx() }
        fun step(x: Float) { compose.onRoot().performTouchInput { down(androidx.compose.ui.geometry.Offset(end.width * x, end.height * 0.5f)) }; compose.mainClock.advanceTimeBy(48); compose.onRoot().performTouchInput { up() }; settle(900) }
        repeat(3) { step(0.08f) }
        for (i in 1..3) {
            for (d in listOf("React to", "React with")) key(d).fetchSemanticsNode().boundsInRoot.let { assertEquals("$d wide", w, it.width, 1.5f); assertEquals("$d tall", w, it.height, 1.5f) }
            key("Reply to").fetchSemanticsNode().boundsInRoot.let { assertEquals("reply tall", w, it.height, 1.5f) }
            shot("x-story-$i"); if (i < 3) step(0.92f)
        }
        tap(key("React with")); settle(250); shot("x-story-heart")
        settle(1200); shot("x-story-heart-on")
        assertTrue("the heart lights", compose.onAllNodes(hasContentDescription("you reacted", substring = true)).fetchSemanticsNodes().isNotEmpty())
        waitFor("the server has it") { runBlocking { repo.refresh(); repo.engine.statusesOf(ravi.me()!!.id) }.any { JSONObject(it.meta).optString("_myReaction").isNotEmpty() } }
        tap(compose.onAllNodes(hasContentDescription("eact", substring = true) and hasClickAction()).onFirst()); settle(700); shot("x-story-react")
        compose.onAllNodes(hasContentDescription("React", substring = true) and hasClickAction()).fetchSemanticsNodes().forEach { println("KEY " + it.config.getOrNull(SemanticsProperties.ContentDescription)) }
        step(0.5f)
        tap(key("Reply to")); for (i in 0 until 8) { settle(100); shot("x-story-reply-$i") }
        assertTrue("the reply field stays open", compose.onAllNodes(hasSetTextAction()).fetchSemanticsNodes().isNotEmpty())
        compose.onNode(hasSetTextAction()).performTextInput("Same here"); settle(500); shot("x-story-reply-words")
        compose.onNode(hasSetTextAction()).performImeAction(); settle(600); shot("x-story-replied")
        waitFor("Ravi has the reply") { ravi.messages(chat, null, 20).any { it.body == "Same here" } }
    }

    /** The archive of updates: kept as they are shared, there once their day is over, opened, shared again, deleted, cleared. */
    @Test
    fun xArchive() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Tyler Brooks", "tyler" + java.util.UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val e = repo.engine
        val photo = File("/home/claude/work/portrait.jpg").readBytes()
        runBlocking {
            e.postStatus("text", "First swim of the summer", "teal", ByteArray(0), "", """{"decor":[{"kind":"emoji","e":"\uD83C\uDF0A","x":0.5,"dy":0.35,"s":1.4,"r":0}]}""")
            e.postStatus("photo", "", "", photo, "image/jpeg", """{"caption":"At the pool","w":900,"h":1200}""")
            e.postStatus("voice", "", "violet", ByteArray(4000) { 3 }, "audio/mp4", """{"duration":7,"wave":[0.2,0.5,0.9,0.4,0.7,0.3,0.6,0.8,0.2,0.5]}""")
        }
        fun until(what: String, ok: () -> Boolean) { val end = System.currentTimeMillis() + 20_000; while (!ok()) { check(System.currentTimeMillis() < end) { "never: $what" }; Thread.sleep(100) } }
        val db = ParleyApp.instance.filesDir.walkTopDown().first { it.name == "parley.db" }
        fun kept() = ProcessBuilder("python3", "-c", "import sqlite3,sys;c=sqlite3.connect(sys.argv[1],timeout=9);print(c.execute(\"select count(*) from kv where ns='statusArchive'\").fetchone()[0])", db.path).start().inputStream.bufferedReader().readText().trim()
        until("all three are kept") { kept() == "3" }
        check(e.archiveList().isEmpty()) { "in the archive while still up" }
        // Their day over: a day, two and forty ago.
        ProcessBuilder("python3", "-c", "import sqlite3,sys,json;c=sqlite3.connect(sys.argv[1],timeout=9);\nfor n,(k,v) in enumerate(c.execute(\"select k,v from kv where ns='statusArchive'\").fetchall()):\n u=json.loads(v);u['createdAt']-={'voice':1,'text':2,'photo':40}[u['kind']]*86400000+60000;c.execute(\"update kv set v=? where ns='statusArchive' and k=?\",(json.dumps(u),k))\nc.commit()", db.path).start().waitFor()
        check(e.archiveList().size == 3) { "${e.archiveList().size} in the archive" }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(1500); compose.onNodeWithText("Updates").performClick(); settle(2500); shot("x-archive-row")
        compose.onAllNodesWithText("Archive").onLast().performClick(); settle(2500); shot("x-archive")
        compose.onAllNodes(hasContentDescription("Voice", substring = true)).onLast().performClick(); settle(1500); shot("x-archive-voice")
        compose.onAllNodesWithContentDescription("Close").onLast().performClick(); settle(1200)
        compose.onAllNodes(hasContentDescription("At the pool", substring = true)).onLast().performClick(); settle(2500); shot("x-archive-photo")
        compose.onAllNodesWithContentDescription("Delete from archive").onLast().performClick(); settle(900); shot("x-archive-ask")
        compose.onAllNodesWithText("Delete").onLast().performClick(); settle(1500); shot("x-archive-next")
        check(e.archiveList().size == 2) { "it wasn't deleted" }
        compose.onAllNodesWithContentDescription("Close").onLast().performClick(); settle(1200)
        compose.onAllNodes(hasContentDescription("First swim", substring = true)).onLast().performClick(); settle(1500); shot("x-archive-words")
        compose.onAllNodesWithText("Share again").onLast().performClick(); settle(2000); shot("x-archive-again")
        compose.onAllNodes(hasText("First swim of the summer")).fetchSemanticsNodes().let { check(it.isNotEmpty()) { "the words didn't come with it" } }
        e.archiveClear(); check(e.archiveList().isEmpty()) { "not cleared" }
    }

    /** Every menu starts from the very thing it belongs to: where that thing is now, not where it was when it was first laid out. */
    @Test
    fun xMenus() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val id = runBlocking { repo.action("createChannelAction", JSONArray().put(JSONObject().put("name", "Bondi Swim Club").put("description", "").put("visibility", "discoverable")).toString()) }!!.getString("channelId")
        runBlocking { for (w in listOf("Lap night: warm up at six, then sets of four with a minute between them.", "Bring fins.", "Kiosk is shut on Sunday.", "Tide is low at noon.", "Swim at 7am.")) repo.action("postToChannel", JSONArray().put(id).put(w).toString()) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(900)
        app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Updates)
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Updates
        waitFor("the channel") { has("Bondi Swim Club") }; settle(700)
        tap(compose.onAllNodesWithText("Bondi Swim Club").onFirst())
        waitFor("its posts") { has("Swim at 7am.") }; settle(1200)
        val M = app.parley.android.ui.components.Menus
        for (w in listOf("Swim at 7am.", "Bring fins.", "Kiosk is shut on Sunday.")) {
            val post = compose.onAllNodesWithText(w).onLast().fetchSemanticsNode().boundsInRoot
            compose.onAllNodesWithText(w, useUnmergedTree = true).onLast().performTouchInput { doubleClick() }; val a = M.spec?.anchor
            println("ANCHOR $w post=$post anchor=$a")
            compose.mainClock.autoAdvance = false
            for (i in 0 until 8) { compose.mainClock.advanceTimeByFrame(); compose.mainClock.advanceTimeByFrame(); shot("x-menu-${w.take(4).trim()}-$i") }
            settle(700); shot("x-menu-${w.take(4).trim()}-open")
            compose.mainClock.autoAdvance = true
            M.clear(); settle(300)
        }
    }
}
