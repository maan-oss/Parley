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

/** Photos on the home screen, and the calendar: the widgets as they are drawn, and every page, with people really sending. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class HomeShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() { override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } } }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onAllNodes(isRoot()).onLast().captureRoboImage("$shots/ho-$name.png")
    private fun keep(name: String, b: android.graphics.Bitmap) = File(shots).apply { mkdirs() }.let { File(it, "ho-$name.png").outputStream().use { o -> b.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, o) } }
    private fun waitFor(what: String, ok: () -> Boolean) { var n = 0; while (!ok()) { if (n++ > 200) error("never: $what"); settle(100) } }
    private fun tap(n: SemanticsNodeInteraction) = n.performTouchInput { down(center); advanceEventTime(40); up() }
    private fun friend(name: String): Engine {
        val e = Engine(File.createTempFile("friend", "").apply { delete(); mkdirs() }.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); e.start() }
        return e
    }
    private fun picture(k: Int) = PlanCoverArt.of(k)!!.asAndroidBitmap().let { b -> val s = minOf(b.width, b.height); android.graphics.Bitmap.createScaledBitmap(android.graphics.Bitmap.createBitmap(b, (b.width - s) / 2, (b.height - s) / 2, s, s), 1080, 1080, true) }
    private fun Engine.home(chat: String, k: Int, line: String) { val b = picture(k); sendHomePhoto(chat, java.io.ByteArrayOutputStream().also { b.compress(android.graphics.Bitmap.CompressFormat.JPEG, 88, it) }.toByteArray(), "image/jpeg", 1080, 1080, app.parley.android.data.Photos.thumbOf(b), line) }
    private lateinit var pals: List<Engine>
    private lateinit var chats: List<String>

    private fun begin(dark: Boolean = false) {
        Tabs.current = Tab.Chats; Tabs.opened.clear(); Tabs.opened.add(Tab.Chats)
        Sheets.clear(); app.parley.android.ui.components.Popovers.close(); app.parley.android.ui.components.Menus.clear(); app.parley.android.ui.components.Toasts.clear()
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        if (dark) repo.changeSettings(JSONObject().put("theme", "dark"))
        pals = listOf("Hitarth Shah", "Lena Okafor", "Tom Birch").map { friend(it) }
        chats = pals.map { p -> runBlocking { repo.engine.openDirect(p.me()!!.id) } }
        chats.forEach { repo.send(it, "Hey, how was the trip?", null) }
        waitFor("the chats reach them") { pals.zip(chats).all { (p, c) -> runBlocking { p.refresh() }; p.chat(c) != null } }
    }
    @androidx.compose.runtime.Composable private fun Dressed() {
        val s by repo.settings.collectAsState()
        ParleyTheme(s.optString("theme", "light") == "dark") { app.parley.android.ui.theme.RevealHost { AppRoot() } }
    }
    private fun open(r: Route) {
        compose.setContent { Dressed() }; compose.waitForIdle()
        compose.runOnUiThread {
            val i = androidx.core.view.WindowInsetsCompat.Builder().setInsets(androidx.core.view.WindowInsetsCompat.Type.statusBars(), androidx.core.graphics.Insets.of(0, 100, 0, 0)).setInsets(androidx.core.view.WindowInsetsCompat.Type.navigationBars(), androidx.core.graphics.Insets.of(0, 0, 0, 60)).build()
            compose.activity.window.decorView.dispatchApplyWindowInsets(i.toWindowInsets()!!)
            repo.openPage.value = r
        }
        settle(2500)
    }
    private fun nav() = app.parley.android.ui.nav.Navigator.here!!.get()!!

    /** The widgets' own pictures, at the sizes a home screen gives them. */
    @Test fun widgets() {
        val d = 3f
        val art = WidgetArt(ParleyApp.instance, d)
        val face = { n: String, h: Int -> runBlocking { app.parley.android.push.ChatAlert.face(n, h, "") } }
        val s = listOf(WidgetArt.Shot(picture(24), "Lena", face("Lena Okafor", 200), "Sunday with these two"), WidgetArt.Shot(picture(37), "Hitarth", face("Hitarth Shah", 24)), WidgetArt.Shot(picture(45), "Tom", face("Tom Birch", 150)), WidgetArt.Shot(picture(30), "Ana", face("Ana", 330)), WidgetArt.Shot(picture(50), "Dev", face("Dev", 280)))
        fun px(dp: Int) = (dp * d).toInt()
        // The real one, in every size a launcher might give it, and in one it did not say it would.
        fun live(name: String, w: Int, h: Int, said: Pair<Int, Int> = w to h, shots: List<WidgetArt.Shot>, people: List<android.graphics.Bitmap> = emptyList()) {
            val v = app.parley.android.home.HomeScreen.photoViews(ParleyApp.instance, px(said.first), px(said.second), shots, people).apply(compose.activity, android.widget.FrameLayout(compose.activity))
            v.measure(android.view.View.MeasureSpec.makeMeasureSpec(px(w), android.view.View.MeasureSpec.EXACTLY), android.view.View.MeasureSpec.makeMeasureSpec(px(h), android.view.View.MeasureSpec.EXACTLY)); v.layout(0, 0, px(w), px(h))
            keep(name, android.graphics.Bitmap.createBitmap(px(w), px(h), android.graphics.Bitmap.Config.ARGB_8888).also { b -> val g = android.graphics.Canvas(b); g.clipPath(android.graphics.Path().apply { addRoundRect(0f, 0f, px(w).toFloat(), px(h).toFloat(), 72f, 72f, android.graphics.Path.Direction.CW) }); v.draw(g) })
        }
        val two = listOf(face("Lena Okafor", 200), face("Hitarth Shah", 110))
        live("v-square", 170, 180, shots = s.take(1)); live("v-wide", 360, 180, shots = s); live("v-wide-one", 360, 180, shots = s.take(1)); live("v-big", 360, 376, shots = s); live("v-tall", 150, 260, shots = s)
        live("v-lied", 350, 216, 160 to 160, s.take(1)); live("v-empty", 350, 216, 160 to 160, emptyList(), two); live("v-none", 170, 180, shots = emptyList()); live("v-small", 110, 110, shots = s.take(1))
        keep("w-square", art.photos(px(170), px(180), s.take(1))); keep("w-plain", art.photos(px(170), px(180), s.drop(1).take(1)))
        keep("w-wide", art.photos(px(360), px(180), s)); keep("w-wide-one", art.photos(px(360), px(180), s.take(1))); keep("w-big", art.photos(px(360), px(376), s))
        keep("w-empty", art.empty(px(170), px(180), false, emptyList())); keep("w-empty-dark", art.empty(px(170), px(180), true, listOf(face("Lena Okafor", 200), face("Tom Birch", 150))))
        val n = listOf(WidgetArt.Next(0xFFE0653A.toInt(), "Dinner at Nonna’s", "7:00 pm"), WidgetArt.Next(0xFF2E9BD6.toInt(), "Beach weekend", "Saturday, 9:00 am", picture(30)), WidgetArt.Next(0xFF3FA66B.toInt(), "Mum’s birthday", "Mon 5 Jan, All day"), WidgetArt.Next(0xFF9A6BE0.toInt(), "Dentist", "Tue 6 Jan, 3:15 pm"))
        keep("n-square", art.next(px(170), px(180), false, "Thursday", "31", n, "Nothing on")); keep("n-dark", art.next(px(170), px(180), true, "Thursday", "31", n.drop(1), "Nothing on"))
        keep("n-wide", art.next(px(360), px(180), false, "Thursday", "31", n, "Nothing on")); keep("n-free", art.next(px(170), px(180), false, "Thursday", "31", emptyList(), "Nothing on")); keep("n-big", art.next(px(360), px(376), true, "Thursday", "31", n, "Nothing on"))
    }

    @Test fun homePhotos() {
        begin()
        open(Route.HomePhotos); settle(800); shot("page-new")
        // Someone not chosen sends one: it is in the chat, and nowhere on the home screen.
        pals[0].home(chats[0], 24, "Sunday with these two")
        waitFor("the photo comes") { runBlocking { repo.refresh() }; HomePhotos.all().size == 1 }
        assertTrue(HomePhotos.showing().isEmpty())
        compose.runOnUiThread { nav().toThread(chats[0]) }; settle(2500); shot("chat-let")
        tap(compose.onNodeWithText(t("chats.home.let"), useUnmergedTree = true)); settle(900)
        assertEquals(listOf(pals[0].me()!!.id), HomePhotos.load()); assertEquals(1, HomePhotos.showing().size)
        shot("chat-tag")
        HomePhotos.add(pals[1].me()!!.id); HomePhotos.add(pals[2].me()!!.id)
        pals[1].home(chats[1], 37, ""); pals[2].home(chats[2], 45, "Made it")
        waitFor("the rest") { runBlocking { repo.refresh() }; HomePhotos.all().size == 3 }
        assertEquals(3, HomePhotos.showing().size)
        compose.runOnUiThread { nav().pop() }; settle(900)
        settle(2500); shot("page"); compose.onNodeWithTag("home-photos").performTouchInput { swipeUp() }; settle(900); shot("page-low")
        // The camera: taken, a line on it, sent, and it is in both chats, marked.
        ShotCamera.pretend = PlanCoverArt.of(50)!!.asAndroidBitmap()
        try {
            tap(compose.onNodeWithTag("home-camera-key")); settle(1500); shot("camera")
            tap(compose.onNodeWithContentDescription(t("media.attach.camera")).let { compose.onAllNodesWithContentDescription(t("media.attach.camera")).onLast() }); settle(1500)
            compose.onNodeWithTag("home-line").performTextInput("Golden hour"); settle(700); shot("camera-line")
            tap(compose.onAllNodesWithText("Tom", useUnmergedTree = true).onLast()); settle(500)
            compose.mainClock.autoAdvance = false
            tap(compose.onNodeWithTag("home-send"))
            for (i in 0 until 6) { compose.mainClock.advanceTimeBy(110); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(20); shot("send-$i") }
            compose.mainClock.autoAdvance = true
        } finally { ShotCamera.pretend = null }
        settle(2500)
        waitFor("it goes to the two chosen") { listOf(0, 1).all { i -> runBlocking { pals[i].refresh() }; pals[i].homePhotos(9).any { !it.mine && it.body == "Golden hour" } } }
        runBlocking { pals[2].refresh() }; assertTrue(pals[2].homePhotos(9).none { !it.mine })
        // Looked at, and a heart given: its sender sees it.
        val of = HomePhotos.all().first { it.senderId == pals[1].me()!!.id }
        compose.runOnUiThread { nav().push(Route.HomeViewer(of.id)) }; settle(2500); shot("viewer")
        compose.mainClock.autoAdvance = false; tap(compose.onNodeWithTag("home-heart")); repeat(5) { compose.mainClock.advanceTimeBy(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(20) }; shot("viewer-heart"); compose.mainClock.autoAdvance = true
        waitFor("the heart gets there") { runBlocking { pals[1].refresh() }; pals[1].homePhotos(9).first { it.mine }.reactions.isNotEmpty() }
        // The one it was sent from, blocked: gone from the home screen.
        runBlocking { repo.engine.block(pals[2].me()!!.id, true) }; waitFor("blocked") { HomePhotos.showing().none { it.senderId == pals[2].me()!!.id } }
    }

    private fun dates() {
        val now = System.currentTimeMillis(); val today = dayOf(now); val h = 3_600_000L
        val zone = java.util.TimeZone.getDefault().id
        fun ev(e: Engine, c: Int, title: String, at: Long, more: JSONObject.() -> Unit = {}) = e.sendEventWith(chats[c], JSONObject().put("title", title).put("startsAt", at).put("tz", zone).apply(more).toString())
        ev(pals[0], 0, "Dinner at Nonna’s", today + 23 * h) { put("place", "12 Grey St"); put("details", "Table’s under Shah. The gnocchi is the thing to get.") }
        ev(repo.engine, 1, "Lena’s birthday", addDays(today, 3)) { put("allDay", true); put("repeat", "yearly"); put("remind", -540) }
        ev(pals[2], 2, "Climbing", addDays(today, 1) + 18 * h) { put("repeat", "weekly"); put("eventEnds", addDays(today, 1) + 20 * h) }
        ev(repo.engine, 1, "Byron", addDays(today, 8)) { put("allDay", true); put("eventEnds", addDays(today, 12)); put("place", "Byron Bay") }
        ev(repo.engine, 0, "Dentist", addDays(today, 5) + 15 * h)
        ev(repo.engine, 2, "Flat inspection", addDays(today, 5) + 10 * h)
        val plan = JSONObject(repo.engine.let { e -> runBlocking { e.makePlan(JSONObject().put("title", "Beach day").put("cover", 30).put("times", org.json.JSONArray().put(JSONObject().put("start", addDays(today, 2) + 11 * h))).put("place", "Burleigh Heads").toString(), "Maya Fernandes") } })
        println("plan: $plan")
        val link = plan.optString("link").ifEmpty { app.parley.android.ui.chats.planPageLink(plan.optString("id"), plan.optString("key")) }
        repo.send(chats[1], "Come! $link", null)
        waitFor("the dates come") { runBlocking { repo.refresh() }; repo.engine.datesIn(null).size == 7 && repo.engine.datesIn(null).none { it.ticks == "sending" } }
    }

    @Test fun calendar() {
        begin(); dates()
        open(Route.Calendar()); settle(2500); shot("cal")
        compose.onNodeWithTag("calendar-days").performTouchInput { swipe(androidx.compose.ui.geometry.Offset(width / 2f, height * 0.6f), androidx.compose.ui.geometry.Offset(width / 2f, 0f - 500f), 500) }; settle(1200); shot("cal-week")
        compose.onNodeWithTag("calendar-days").performTouchInput { swipe(androidx.compose.ui.geometry.Offset(width / 2f, height * 0.2f), androidx.compose.ui.geometry.Offset(width / 2f, height * 0.95f), 500) }; settle(900)
        compose.onNodeWithTag("calendar-days").performTouchInput { swipe(androidx.compose.ui.geometry.Offset(width / 2f, height * 0.2f), androidx.compose.ui.geometry.Offset(width / 2f, height * 0.95f), 500) }; settle(1200)
        compose.onNodeWithTag("calendar-month").performTouchInput { swipeLeft() }; settle(1500); shot("cal-next")
        tap(compose.onNodeWithContentDescription(t("calls.schedule.today"))); settle(1500)
        tap(compose.onAllNodesWithText("Dinner at Nonna’s", useUnmergedTree = true).onFirst()); settle(1500); shot("event")
        tap(compose.onAllNodesWithText(t("thread.event.going"), useUnmergedTree = true).onLast()); settle(1800); shot("event-going")
        val dinner = repo.engine.datesIn(chats[0]).first { it.metaJson.contains("Nonna") }
        waitFor("the answer") { repo.engine.event(dinner.id)?.mine == "yes" }
        compose.runOnUiThread { Sheets.clear() }; settle(900)
        tap(compose.onNodeWithContentDescription(t("thread.event.new"))); settle(1600); shot("new-event")
        compose.runOnUiThread { Sheets.clear() }; settle(900)
        // Its maker moves one: the other side has the new day, keeps the answer it gave, and the reminder set here goes along.
        val dentist = repo.engine.datesIn(chats[0]).first { it.metaJson.contains("Dentist") }
        waitFor("the friend has it") { runBlocking { pals[0].refresh() }; pals[0].event(dentist.id) != null }
        runBlocking { pals[0].rsvp(dentist.id, "yes") }
        val at = addDays(dayOf(System.currentTimeMillis()), 6) + 16 * 3_600_000L
        runBlocking { assertEquals(null, app.parley.android.ui.thread.remindEvent(dentist, "Dentist", app.parley.android.data.EventTimes.of(JSONObject(dentist.metaJson)), 60, null)) }
        waitFor("the reminder") { repo.reminderOf(dentist.id) != null }
        repo.engine.changeEvent(dentist.id, JSONObject(dentist.metaJson).put("startsAt", at).put("title", "Dentist, moved").toString())
        waitFor("moved there too") { runBlocking { pals[0].refresh() }; pals[0].event(dentist.id)?.let { it.startsAt == at && it.title == "Dentist, moved" && it.mine == "yes" } == true }
        waitFor("the reminder moves") { settle(200); repo.reminderOf(dentist.id)?.optLong("at") == at - 3_600_000L }
        shot("cal-moved")
        runBlocking { repo.refresh() }; assertEquals(at, repo.engine.event(dentist.id)!!.startsAt)
        // Someone else's event can't be changed.
        repo.engine.changeEvent(dinner.id, JSONObject(dinner.metaJson).put("title", "Mine now").toString()); assertEquals("Dinner at Nonna’s", repo.engine.event(dinner.id)!!.title)
        val next = HomeScreen.coming(System.currentTimeMillis()).map { it.title }; println("next: $next"); assertTrue(next.first() == "Dinner at Nonna’s" || next.first() == "Climbing")
    }

    @Test fun calendarDark() { begin(true); dates(); open(Route.Calendar()); settle(2500); shot("cal-dark"); tap(compose.onAllNodesWithText("Lena’s birthday", useUnmergedTree = true).onFirst()); settle(1500); shot("event-dark") }

    @Config(sdk = [35], qualifiers = "w900dp-h1200dp-xhdpi")
    @Test fun calendarWide() { begin(); dates(); open(Route.Calendar()); settle(2500); shot("cal-wide") }
}
