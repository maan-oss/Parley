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

/** The evening list of 2 January: money and plans in the app's own drawers, looks everywhere, tabs that are never blank, and all of it under load. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class RoundShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } }
    }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/ro-$name.png")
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
        app.parley.android.ui.chats.BoardOverlay.close(); app.parley.android.ui.chats.PlanComposer.dismiss()
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
    }
    private fun tap(n: SemanticsNodeInteraction) = n.performTouchInput { down(center); advanceEventTime(40); up() }
    private fun twice(n: SemanticsNodeInteraction) = n.performTouchInput { doubleClick() }
    private fun keys(px: Int) = compose.runOnUiThread {
        val v = compose.activity.window.decorView
        val i = androidx.core.view.WindowInsetsCompat.Builder()
            .setInsets(androidx.core.view.WindowInsetsCompat.Type.statusBars(), androidx.core.graphics.Insets.of(0, 100, 0, 0))
            .setInsets(androidx.core.view.WindowInsetsCompat.Type.navigationBars(), androidx.core.graphics.Insets.of(0, 0, 0, if (compose.activity.resources.configuration.screenHeightDp < 700) 48 else 120))
            .setInsets(androidx.core.view.WindowInsetsCompat.Type.ime(), androidx.core.graphics.Insets.of(0, 0, 0, px)).build()
        v.dispatchApplyWindowInsets(i.toWindowInsets()!!)
    }
    private fun waitFor(what: String, ok: () -> Boolean) { var n = 0; while (!ok()) { if (n++ > 200) error("never: $what"); settle(100) } }


    private fun press(n: SemanticsNodeInteraction) = n.performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
    private fun tapAll(k: String) = k.forEach { d -> tap(compose.onAllNodes(hasText(d.toString()) or hasContentDescription(d.toString())).onLast()); settle(150) }
    private fun box(tag: String) = compose.onAllNodesWithTag(tag).onLast().fetchSemanticsNode().boundsInRoot
    /** Whether the page is nothing but its ground: every pixel of the middle near enough one colour. */
    private fun blank(): Boolean {
        val b = android.graphics.Bitmap.createBitmap(393, 852, android.graphics.Bitmap.Config.ARGB_8888)
        val v = compose.activity.window.decorView; val g = android.graphics.Canvas(b)
        compose.runOnUiThread { g.scale(393f / v.width, 852f / v.height); v.draw(g) }
        var lo = 255; var hi = 0
        for (y in 60 until 740 step 2) for (x in 10 until 383 step 2) { val p = b.getPixel(x, y); val l = (android.graphics.Color.red(p) + android.graphics.Color.green(p) * 2 + android.graphics.Color.blue(p)) / 4; if (l < lo) lo = l; if (l > hi) hi = l }
        return hi - lo < 60
    }

    /** Whatever is typed in whatever order, the parts come to exactly the total, and nobody's is below nothing. */
    @Test fun sharing() {
        val r = java.util.Random(7); var n = 0
        repeat(3000) {
            val others = (1..(1 + r.nextInt(6))).map { "p$it" }
            val s = app.parley.android.ui.thread.Sharing("me", others, null, listOf("AUD", "JPY", "INR", "KWD").random(kotlin.random.Random(it)))
            repeat(40) {
                when (r.nextInt(9)) {
                    0, 1, 2 -> s.type("0123456789.<"[r.nextInt(12)], null)
                    3, 4 -> s.type("0123456789.<"[r.nextInt(12)], s.ids[r.nextInt(s.ids.size)])
                    5 -> s.paidBy(s.everyone[r.nextInt(s.everyone.size)])
                    6 -> if (!s.pair) s.toggle(s.everyone[r.nextInt(s.everyone.size)], 30)
                    7 -> if (s.pair && r.nextBoolean()) s.all() else if (r.nextInt(4) == 0) s.even()
                    else -> if (r.nextInt(6) == 0) s.currency(listOf("AUD", "JPY", "INR").random(kotlin.random.Random(it)))
                }
                val sh = s.shares()
                check(sh.size == s.ids.size && sh.sum() == s.cents && sh.all { x -> x >= 0 }) { "$sh of ${s.cents}" }; n++
            }
        }
        // The plain cases, by hand.
        val s = app.parley.android.ui.thread.Sharing("me", listOf("a", "b"), null, "AUD")
        "100".forEach { s.type(it, null) }; check(s.shares() == listOf(3334L, 3333L, 3333L)) { s.shares() }
        "40".forEach { s.type(it, "a") }; check(s.shares() == listOf(3000L, 4000L, 3000L)) { s.shares() }
        "<<<".forEach { s.type(it, null) }; "120".forEach { s.type(it, null) }; check(s.shares() == listOf(4000L, 4000L, 4000L)) { "kept as the total is typed again: " + s.shares() }
        "900".forEach { s.type(it, "b") }; check(s.shares().sum() == 12000L && s.shareOf("b") == 12000L) { s.shares() }
        println("sums right $n times")
    }

    @Test fun money() = moneyWalk("", false)
    @Test @Config(sdk = [35], qualifiers = "w360dp-h640dp-xhdpi") fun moneySmall() = moneyWalk("small-", false)
    @Test fun moneyNight() = moneyWalk("dark-", true)

    private fun moneyWalk(d: String, dark: Boolean) {
        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        val pals = listOf("Ana Silva", "Ravi Kumar", "Leo Grant", "Mia Chen").map { friend(it) }
        val ids = pals.map { it.me()!!.id }; for (i in ids) runBlocking { repo.engine.openDirect(i) }
        val g = runBlocking { repo.engine.newGroup("Coast trip", "", ids) }
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(dark) { AppRoot() } }; settle(1000); keys(0)
        val nav = app.parley.android.ui.nav.Navigator.here!!.get()!!
        compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.Money()) }; settle(1800); shot(d + "money-empty")
        tap(compose.onAllNodesWithTag("money-add").onLast()); settle(1500); shot(d + "who")
        tap(compose.onAllNodesWithText("Ana Silva").onLast()); settle(1500)
        compose.onAllNodesWithText(t("chats.money.add")).onLast().assertExists(); compose.onAllNodesWithText(t("thread.bill.menu")).assertCountEquals(0)
        tapAll("48.5"); settle(600); shot(d + "add")
        // The amount, the keys and the button are on the screen together.
        val tall = compose.onRoot().fetchSemanticsNode().size.height
        val send = compose.onAllNodesWithText(t("thread.composer.send")).onLast().fetchSemanticsNode().boundsInRoot
        check(box("bill-amount").top > 0 && box("bill-amount").height > 20 && send.bottom < tall && send.height > 20) { "amount ${box("bill-amount")}, send $send of $tall" }
        tap(compose.onNodeWithTag("bill-full")); settle(600); tap(compose.onNodeWithTag("bill-payer")); settle(700); shot(d + "add-full")
        tap(compose.onNodeWithTag("bill-custom")); settle(700); shot(d + "add-custom"); tapAll("12"); settle(600); shot(d + "add-part")
        tap(compose.onNodeWithTag("bill-amount")); settle(500); tap(compose.onNodeWithTag("bill-payer")); settle(600); compose.onAllNodesWithText("$12", substring = true, useUnmergedTree = true).onLast(); shot(d + "add-swapped")
        compose.onAllNodesWithContentDescription(t("chats.plan.costWhat")).onLast().performTextInput("Dinner"); settle(600); keys(900); settle(900); shot(d + "add-words"); keys(0); settle(900); shot(d + "add-back")
        tap(compose.onAllNodesWithText(t("thread.composer.send")).onLast()); settle(2500); shot(d + "money-one")
        for ((i, c) in listOf(1 to 6200L, 2 to -3100L, 3 to 1500L)) { val meId = repo.me.value!!.id
            app.parley.android.ui.money.Book.log(ids[i], null, "x", org.json.JSONObject().put("bill", org.json.JSONObject().put("what", "Fuel").put("cents", kotlin.math.abs(c)).put("cur", app.parley.android.ui.settings.deviceCurrency()).put("ids", org.json.JSONArray(if (c > 0) listOf(meId, ids[i]) else listOf(ids[i], meId))).put("shares", org.json.JSONArray(listOf(0L, kotlin.math.abs(c)))))) }
        settle(4500); shot(d + "money-all")
        compose.onAllNodesWithTag("money-bubble").onFirst().performTouchInput { down(center) }; settle(900); compose.onAllNodesWithTag("money-bubble").onFirst().performTouchInput { up() }; settle(700); shot(d + "money-held")
        tap(compose.onAllNodesWithText(t("chats.money.settle")).onLast()); settle(1500); shot(d + "settle")
        tap(compose.onNodeWithTag("pay-custom")); settle(600); shot(d + "settle-custom"); tapAll("17.5"); settle(600); shot(d + "settle-typed")
        compose.onAllNodesWithText("17.50", substring = true).onLast().assertExists()
        compose.runOnUiThread { Sheets.clear() }; settle(500)
        compose.runOnUiThread { app.parley.android.ui.thread.billSheet(g, ids) }; settle(1500); tapAll("100"); settle(500); shot(d + "split-group"); if (d != "small-") { tap(compose.onNodeWithTag("bill-custom")); settle(500); tapAll("40"); settle(600); shot(d + "split-custom"); tap(compose.onNodeWithTag("bill-total")); settle(500) }
        val s2 = compose.onAllNodesWithText(t("thread.composer.send")).onLast().fetchSemanticsNode().boundsInRoot
        check(box("bill-amount").top > 0 && s2.bottom < tall) { "group: amount ${box("bill-amount")}, send $s2 of $tall" }
        compose.runOnUiThread { Sheets.clear() }; settle(500)
        compose.runOnUiThread { app.parley.android.ui.chats.expenseSheet("AUD", { }) { } }; settle(1400); tapAll("75"); settle(400); shot(d + "plan-expense")
    }

    /** Every drawer of a plan, in the app's own light and dark. */
    @Test fun plans() = planWalk("", false)
    @Test fun plansNight() = planWalk("dark-", true)
    private fun planWalk(d: String, dark: Boolean) {
        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        compose.setContent { ParleyTheme(dark) { AppRoot() } }; settle(800)
        compose.runOnUiThread { app.parley.android.ui.chats.PlanSheet.open(app.parley.android.ui.nav.Navigator.here!!.get()!!) }; settle(1400)
        val no = { compose.runOnUiThread { Sheets.close() }; settle(900) }
        tap(compose.onNodeWithText(t("chats.plan.dateTime"))); settle(1500); shot(d + "pl-time"); no()
        tap(compose.onNodeWithText(t("chats.plan.addBackground"))); settle(1800); shot(d + "pl-backgrounds"); no()
        tap(compose.onNodeWithText(t("thread.preview.location"))); settle(1500); shot(d + "pl-place"); no()
        compose.onNodeWithText(t("chats.plan.giftTitle")).performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.RequestFocus) { }; compose.onAllNodes(hasScrollAction()).onFirst().performTouchInput { swipeUp(durationMillis = 300) }; settle(900); tap(compose.onNodeWithText(t("chats.plan.giftTitle"))); settle(1500); shot(d + "pl-gifts"); no()
        compose.onNodeWithText(t("chats.plan.settings")).performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.RequestFocus) { }; compose.onAllNodes(hasScrollAction()).onFirst().performTouchInput { swipeUp(durationMillis = 300) }; settle(900); tap(compose.onNodeWithText(t("chats.plan.settings"))); settle(1500); shot(d + "pl-settings"); no()
        compose.runOnUiThread { app.parley.android.ui.chats.InviteStudio.open(app.parley.android.ui.chats.PlanDraft().also { it.title = "Maya turns thirty"; it.chosen = true }, null, null, {}, {}) }; settle(1800); shot(d + "pl-design")
        for ((k, w) in listOf("effects" to "calls.effects.title", "opening" to "chats.plan.opening", "text" to "status.compose.mode.text", "link" to "chats.plan.linkPreview")) { press(compose.onAllNodesWithText(t(w)).onLast()); settle(1300); shot(d + "pl-design-$k") }
    }

    private var looks = 0
    /** A look picked in Settings is every chat's, one with a background of its own too. */
    @Test fun looks() {
        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        val f = friend("Ravi Kumar"); val a = runBlocking { repo.engine.openDirect(f.me()!!.id) }
        repo.engine.sendText(a, "Hello", null)
        runBlocking { repo.engine.act("{\"type\":\"chat\",\"chatId\":\"$a\",\"patch\":{\"wallpaper\":\"doodle-sea\",\"bubble\":\"plain@#34c759\"}}"); repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(1200)
        compose.runOnUiThread { repo.openRequest.value = a }; settle(2500); shot("look-before")
        fun wall() = app.parley.android.ui.thread.Wallpapers.chatWallpaper(repo.chat(a)!!.rawJson, repo.settings.value)
        check(wall() == "doodle-sea") { wall() }
        // With the chat open.
        compose.runOnUiThread { app.parley.android.ui.thread.Wallpapers.everywhere(org.json.JSONObject().put("wallpaperDefault", "doodle-love").put("bubbleDefault", "plain@#e64a8b")) }
        waitFor("the chat in the new look: ") { if (looks++ % 40 == 39) println("LOOK " + repo.chat(a)!!.rawJson.take(900) + " | " + repo.settings.value.optString("wallpaperDefault") + " " + repo.settings.value.optString("bubbleDefault")); wall() == "doodle-love" && app.parley.android.ui.thread.Wallpapers.chatBubble(repo.chat(a)!!.rawJson, repo.settings.value) == "plain@#e64a8b" }
        settle(700); shot("look-after")
    }

    /** The five tabs, pages and drawers, as fast as they can be tapped: what is left is never an empty page. */
    @Test fun tabs() {
        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        for (n in listOf("Ana Silva", "Ravi Kumar", "Leo Grant")) { val f = friend(n); val c = runBlocking { repo.engine.openDirect(f.me()!!.id) }; repo.engine.sendText(c, "Hi $n", null) }
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(1500)
        val nav = app.parley.android.ui.nav.Navigator.here!!.get()!!
        val r = java.util.Random(11); var looked = 0
        repeat(70) { k ->
            repeat(1 + r.nextInt(4)) {
                compose.runOnUiThread {
                    when (r.nextInt(8)) {
                        0, 1, 2, 3 -> { val t = Tab.entries[r.nextInt(Tab.entries.size)]; if (t !in Tabs.opened) Tabs.opened.add(t); Tabs.current = t }
                        4 -> nav.push(app.parley.android.ui.nav.Route.Money())
                        5 -> Sheets.show("A drawer") { androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.height(200.dp)) }
                        6 -> Sheets.close()
                        else -> nav.pop()
                    }
                }
                settle(listOf(50, 50, 100, 200, 350)[r.nextInt(5)])
            }
            compose.runOnUiThread { Sheets.close(); while (nav.canPop && nav.stack.size > 1 && !nav.busy) nav.pop() }; settle(900)
            compose.runOnUiThread { nav.pop() }; settle(700)
            looked++
            if (blank()) { shot("blank-$k"); error("an empty ${Tabs.current} at $k") }
        }
        println("looked at $looked pages, none empty")
    }

    /** Twelve photographs on a plan, then a chat of four hundred messages: how long the slowest pieces of work hold the screen, and the memory pictures keep. */
    @Test fun load() {
        compose.mainClock.autoAdvance = false; begin(Tab.Chats)
        val f = friend("Ravi Kumar"); val a = runBlocking { repo.engine.openDirect(f.me()!!.id) }
        for (i in 1..400) repo.engine.sendText(a, "Message $i, with a few more words in it to fill a line or two of the chat.", null)
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; settle(1500)
        fun frames(what: String, n: Int, each: (Int) -> Unit) {
            val ms = ArrayList<Double>()
            repeat(n) { i -> val at = System.nanoTime(); compose.runOnUiThread { each(i) }; compose.mainClock.advanceTimeByFrame(); org.robolectric.shadows.ShadowLooper.idleMainLooper(); ms += (System.nanoTime() - at) / 1e6 }
            ms.sort(); println("LOAD $what: middle ${"%.1f".format(ms[n / 2])} ms, slowest in twenty ${"%.1f".format(ms[n * 19 / 20])} ms, slowest ${"%.1f".format(ms.last())} ms")
        }
        compose.runOnUiThread { repo.openRequest.value = a }; frames("chat of 400 opening", 60) { }; settle(1500); shot("load-chat")
        val rt = Runtime.getRuntime(); System.gc()
        println("LOAD memory ${(rt.totalMemory() - rt.freeMemory()) / 1_000_000} MB, bitmaps kept")
        compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.pop() }; settle(1000)
        frames("tabs to and fro", 120) { i -> if (i % 20 == 0) { val t = Tab.entries[(i / 20) % 5]; if (t !in Tabs.opened) Tabs.opened.add(t); Tabs.current = t } }
        // A plan with sixteen photographs of twelve megapixels' worth of detail each, opened, scrolled and with its drawers up.
        val at = System.currentTimeMillis() + 86_400_000L * 5
        val made = org.json.JSONObject(runBlocking { repo.engine.makePlan(org.json.JSONObject().put("v", 1).put("title", "Coast trip").put("tz", "Australia/Sydney").put("fixed", 0).put("bring", org.json.JSONArray()).put("cover", 3).put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", at))).toString(), "Maya Fernandes") })
        val id = made.getString("id"); val key = made.getString("key")
        repeat(16) { i ->
            val b = android.graphics.Bitmap.createBitmap(1600, 1200, android.graphics.Bitmap.Config.ARGB_8888); val g = android.graphics.Canvas(b); val p = android.graphics.Paint(); val r = java.util.Random(i.toLong())
            repeat(500) { p.color = android.graphics.Color.rgb(r.nextInt(256), r.nextInt(256), r.nextInt(256)); g.drawCircle(r.nextInt(1600).toFloat(), r.nextInt(1200).toFloat(), 20f + r.nextInt(120), p) }
            fun jpeg(w: Int) = java.io.ByteArrayOutputStream().also { android.graphics.Bitmap.createScaledBitmap(b, w, w * 3 / 4, true).compress(android.graphics.Bitmap.CompressFormat.JPEG, 84, it) }.toByteArray()
            runBlocking { repo.engine.planPhotoPut(id, key, jpeg(1600), jpeg(360), jpeg(1024), System.currentTimeMillis() - i * 100_000L) }
        }
        compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(id, key, null) }; frames("plan of 16 photographs opening", 60) { }; settle(3500); shot("load-plan")
        frames("the plan at rest", 60) { }
        repeat(3) { compose.onAllNodes(hasScrollAction()).onLast().performTouchInput { swipeUp(durationMillis = 250) }; settle(300) }; settle(900); shot("load-plan-down")
        frames("the plan, its photographs on screen", 60) { }
        compose.runOnUiThread { app.parley.android.ui.chats.expenseSheet("AUD", { }) { } }; frames("a drawer over it", 40) { }
        compose.runOnUiThread { Sheets.clear(); app.parley.android.ui.chats.PlanOverlay.close() }; settle(900)
        check(!blank()) { "a page after all that" }
    }
}
