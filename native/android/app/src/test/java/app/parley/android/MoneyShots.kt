package app.parley.android

import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.data.addDays
import app.parley.android.data.dayOf
import app.parley.android.data.t
import app.parley.android.home.HomePhotos
import app.parley.android.home.HomeScreen
import app.parley.android.home.WidgetArt
import app.parley.android.ui.AppRoot
import app.parley.android.ui.Tab
import app.parley.android.ui.Tabs
import app.parley.android.ui.chats.PlanCoverArt
import app.parley.android.ui.chats.ShotCamera
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.ParleyTheme
import com.github.takahirom.roborazzi.captureRoboImage
import androidx.compose.ui.graphics.asAndroidBitmap
import kotlinx.coroutines.runBlocking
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

/** Who owes who: the sums, held to the same cases as the website's, and the pages as they are used, with people really sending. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class MoneyShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() { override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } } }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onAllNodes(isRoot()).onLast().captureRoboImage("$shots/mo-$name.png")
    private fun waitFor(what: String, ok: () -> Boolean) { var n = 0; while (!ok()) { if (n++ > 200) error("never: $what"); settle(100) } }
    private fun tap(n: SemanticsNodeInteraction) { n.performTouchInput { down(center); advanceEventTime(40); up() }; settle(900) }
    private fun words(w: String) = compose.onAllNodes(hasText(w, substring = true) or hasContentDescription(w, substring = true)).fetchSemanticsNodes().isNotEmpty()
    private fun type(keys: String) = keys.forEach { k -> compose.onAllNodes(hasClickActionOrText(k)).onLast().performTouchInput { down(center); advanceEventTime(30); up() }; settle(150) }
    private fun hasClickActionOrText(k: Char) = hasText(k.toString()) or hasContentDescription(k.toString())
    private fun friend(name: String): Engine {
        val e = Engine(File.createTempFile("friend", "").apply { delete(); mkdirs() }.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); e.start() }
        return e
    }
    @androidx.compose.runtime.Composable private fun Dressed() {
        val s by repo.settings.collectAsState()
        ParleyTheme(s.optString("theme", "light") == "dark") { app.parley.android.ui.theme.RevealHost { AppRoot() } }
    }
    private fun open(r: Route) { compose.runOnUiThread { repo.openPage.value = r }; settle(1800) }
    private fun bill(e: Engine, chat: String, what: String, cents: Long, ids: List<String>, shares: List<Long>, pay: String = "") =
        e.sendKind(chat, "text", "$what: \$${cents / 100}", JSONObject().put("bill", JSONObject().put("what", what).put("cents", cents).put("cur", "AUD").put("ids", org.json.JSONArray(ids)).put("shares", org.json.JSONArray(shares)).apply { if (pay.isNotEmpty()) put("pay", pay) }).toString(), null)
    private fun paid(e: Engine, chat: String, from: String, to: String, cents: Long) = e.sendKind(chat, "text", "Paid \$${cents / 100}", JSONObject().put("paid", JSONObject().put("from", from).put("to", to).put("cents", cents).put("cur", "AUD")).toString(), null)

    @Test fun sums() {
        val f = generateSequence(File("").absoluteFile) { it.parentFile }.map { File(it, "e2e/ledger-cases.json") }.first { it.exists() }
        val all = org.json.JSONArray(f.readText())
        for (i in 0 until all.length()) {
            val c = all.getJSONObject(i); val list = c.getJSONArray("items")
            val items = (0 until list.length()).map { k ->
                val x = list.getJSONObject(k)
                app.parley.android.data.MoneyIn(
                    x.getString("id"), "c", x.getLong("at"), x.getString("by"), x.optJSONObject("bill")?.let { app.parley.android.data.Ledger.billOf(it) },
                    x.optJSONObject("mark")?.let { it.getString("bill") to it.getString("who") }, x.optJSONObject("paid")?.let { app.parley.android.data.Ledger.paidOf(it) }, x.optString("off").ifEmpty { null },
                )
            }
            val l = app.parley.android.data.Ledger.of(items)
            org.junit.Assert.assertEquals(c.getString("name"), c.getJSONArray("pairs").let { a -> (0 until a.length()).map { a.getString(it) } }, l.pairs.map { "${it.a} ${it.b} ${it.cur} ${it.net} back ${it.back}" }.sorted())
            for (id in c.getJSONObject("left").keys()) org.junit.Assert.assertEquals(c.getString("name"), c.getJSONObject("left").getJSONArray(id).let { a -> (0 until a.length()).map { a.getString(it) } }, l.shares[id]!!.map { "${it.from}>${it.to} ${it.left}/${it.cents}" })
        }
    }

    @Test fun pages() = walk(false)
    @Test fun night() = walk(true)

    private fun walk(dark: Boolean) {
        val d = if (dark) "dark-" else ""
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        if (dark) repo.changeSettings(JSONObject().put("theme", "dark"))
        val pals = listOf("Hitarth Shah", "Lena Okafor", "Tom Birch", "Priya Nair", "Marcus Bell").map { friend(it) }
        val me = repo.me.value!!.id; val ids = pals.map { it.me()!!.id }
        val chats = pals.map { p -> runBlocking { repo.engine.openDirect(p.me()!!.id) } }
        compose.setContent { Dressed() }; compose.waitForIdle(); settle(600)
        compose.runOnUiThread {
            val i = androidx.core.view.WindowInsetsCompat.Builder().setInsets(androidx.core.view.WindowInsetsCompat.Type.statusBars(), androidx.core.graphics.Insets.of(0, 100, 0, 0)).setInsets(androidx.core.view.WindowInsetsCompat.Type.navigationBars(), androidx.core.graphics.Insets.of(0, 0, 0, 60)).build()
            compose.activity.window.decorView.dispatchApplyWindowInsets(i.toWindowInsets()!!)
        }
        if (!dark) { tap(compose.onAllNodes(hasContentDescription("More")).onFirst()); settle(900); shot("menu"); compose.runOnUiThread { app.parley.android.ui.components.Menus.clear() }; settle(600) }
        if (!dark) { open(Route.Money()); shot("empty"); compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.pop() }; settle(900) }
        for ((k, p) in pals.withIndex()) { repo.engine.sendText(chats[k], "Hey", null); waitFor("hello $k") { p.messages(chats[k], null, 5).isNotEmpty() }; p.sendText(chats[k], "Hi Maya", null) }
        bill(repo.engine, chats[0], "Dinner at Nonna’s", 18400, listOf(me, ids[0]), listOf(9200, 9200)); settle(200)
        bill(repo.engine, chats[1], "Concert tickets", 15800, listOf(me, ids[1]), listOf(7900, 7900))
        bill(pals[2], chats[2], "Petrol", 6400, listOf(ids[2], me), listOf(3200, 3200), "paypal.me/tombirch")
        bill(repo.engine, chats[3], "Groceries", 4850, listOf(me, ids[3]), listOf(2425, 2425))
        bill(repo.engine, chats[4], "Taxi", 1800, listOf(me, ids[4]), listOf(0, 1800))
        waitFor("the bill at Hitarth's") { pals[0].messages(chats[0], null, 10).any { it.metaJson.contains("\"bill\"") } }
        paid(pals[0], chats[0], ids[0], me, 3000)
        app.parley.android.ui.money.Book.log("x:" + UUID.randomUUID(), null, "Ladder: \$40", JSONObject().put("bill", JSONObject().put("what", "Ladder").put("cents", 4000).put("cur", "AUD").put("ids", org.json.JSONArray(listOf(me, "x:12345678-aaaa"))).put("shares", org.json.JSONArray(listOf(0, 4000))).put("names", JSONObject().put("x:12345678-aaaa", "Uncle Ray"))))
        fun said() = app.parley.android.ui.money.Book.read().mine
        runCatching { waitFor("all in") { said().let { m -> m.size == 6 && m.first { it.id == ids[0] }.net == 6200L } } }.onFailure { error("never all in: " + said().map { "${repo.person(it.id)?.name} ${it.net}" } + " chats " + repo.chats.value.map { "${it.name}/${it.screen}/${it.kind}" } + " rows " + repo.engine.moneyIn(null).size + " signed in " + repo.engine.signedIn()) }
        open(Route.Money()); shot(d + "all")
        assert(words("Uncle Ray") && words("Hitarth"))
        tap(compose.onAllNodesWithTag("money-row").onFirst())
        settle(1200); shot(d + "one")
        assert(words("owes you"))
        // A part of it, from here.
        tap(compose.onAllNodesWithTag("money-settle").onLast()); shot(d + "settle")
        if (!dark) {
            tap(compose.onNodeWithTag("pay-half")); shot("half")
            tap(compose.onAllNodes(hasText("paid you", substring = true)).onLast())
            waitFor("half of it") { app.parley.android.ui.money.Book.read().mine.maxOf { it.net } < 7900L || app.parley.android.ui.money.Book.read().mine.any { it.back > 0 && it.net == 3950L } }
            settle(1500); shot("after")
            compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.pop() }; settle(1200)
            open(Route.Money(with = ids[2])); shot("i-owe")
            tap(compose.onAllNodesWithTag("money-settle").onLast()); shot("i-pay")
            tap(compose.onAllNodes(hasContentDescription("Close")).onLast())
            // A new one: who with, who paid, all of it or half.
            compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.pop() }; settle(1200)
            tap(compose.onAllNodesWithTag("money-add").onLast()); settle(600); shot("who")
            tap(compose.onAllNodesWithTag("money-pick").onFirst()); settle(900)
            tap(compose.onNodeWithTag("bill-full")); tap(compose.onNodeWithTag("bill-payer")); shot("add")
            tap(compose.onAllNodes(hasContentDescription("Close")).onLast())
        }
        if (dark) tap(compose.onAllNodes(hasContentDescription("Close")).onLast())
        compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.toThread(chats[0]) }; settle(3000); shot(d + "chat")
        compose.onAllNodesWithTag("paid-card").onLast().assertExists()
    }
}
