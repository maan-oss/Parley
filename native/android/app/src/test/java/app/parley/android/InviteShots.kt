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

/** The animated invites (InviteScene.kt): each found sealed, opened, and left open; and one made from a line. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class InviteShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } }
    }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/iv-$name.png")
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

    @Test fun sealedAndOpened() {
        compose.mainClock.autoAdvance = false
        begin(Tab.Chats)
        val f = friend("Hitarth Shah")
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(600)
        val names = listOf("Maya and Arjun's wedding", "Riya's haldi", "Diwali dinner", "Garba night", "Iftar with the family", "New Year's Eve on the rooftop", "Zoya turns 5")
        app.parley.android.ui.chats.InviteDraw.SCENES.forEachIndexed { i, scene ->
            val at = System.currentTimeMillis() + 86_400_000L * (3 + i)
            val plan = org.json.JSONObject().put("v", 1).put("title", names[i]).put("place", "Umaid Bhawan Palace").put("tz", "Australia/Sydney").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", at))).put("fixed", 0).put("bring", org.json.JSONArray()).put("cover", 52 + i).put("party", true)
            val made = org.json.JSONObject(runBlocking { f.makePlan(plan.toString(), "Hitarth Shah") })
            compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(made.getString("id"), made.getString("key"), null) }
            waitFor("$scene sealed") { compose.onAllNodesWithContentDescription("Hitarth invited you. Tap to open").fetchSemanticsNodes().isNotEmpty() }
            settle(1200)
            check(compose.onAllNodesWithText("Going").fetchSemanticsNodes().isEmpty()) { "$scene: nothing of it before it is opened" }
            shot("$scene-1-sealed")
            tap(compose.onNodeWithContentDescription("Hitarth invited you. Tap to open"))
            for (k in 0 until 3) { settle(450); shot("$scene-2-open-$k") }
            settle(2600)
            compose.onNodeWithText("Going").assertExists()
            compose.onNodeWithContentDescription("Music").assertExists()
            shot("$scene-3-open")
            compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.close() }
            settle(300)
            compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(made.getString("id"), made.getString("key"), null) }
            waitFor("$scene again") { compose.onAllNodesWithText("Going").fetchSemanticsNodes().isNotEmpty() }
            check(compose.onAllNodesWithText("Tap to open").fetchSemanticsNodes().isEmpty()) { "$scene: not sealed a second time" }
            compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.close() }
            settle(300)
        }
    }

    @Test fun fromALine() {
        compose.mainClock.autoAdvance = false
        begin(Tab.Chats)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(600)
        compose.runOnUiThread { app.parley.android.ui.chats.PlanSheet.open(app.parley.android.ui.nav.Navigator.here!!.get()!!) }
        settle(1500); shot("line-1")
        compose.onNodeWithContentDescription("Describe your event").performTextInput("Riya's haldi on Saturday at 11am at Green Park")
        settle(300)
        compose.onAllNodesWithContentDescription("Done").onFirst().performTouchInput { down(center); advanceEventTime(40); up() }
        settle(2600); shot("line-2")
        compose.onNodeWithText("Green Park").assertExists()
        tap(compose.onNodeWithText("Design")); settle(1600); shot("line-3-studio")
    }

    /** Photos of me (PlanMe.kt), with real faces from outside the repo: found, asked about, kept first; stars; the camera that takes many. */
    @Test fun photosOfMe() {
        val from = File("/home/claude/work/face/alb")
        org.junit.Assume.assumeTrue(File(from, "yes.txt").exists())
        compose.mainClock.autoAdvance = false
        begin(Tab.Chats)
        val plan = org.json.JSONObject().put("v", 1).put("title", "Maya and Arjun's wedding").put("tz", "Australia/Sydney").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", System.currentTimeMillis() - 86_400_000L))).put("fixed", 0).put("bring", org.json.JSONArray()).put("cover", 24)
        val made = org.json.JSONObject(runBlocking { repo.engine.makePlan(plan.toString(), "Maya Fernandes") })
        val id = made.getString("id"); val key = made.getString("key")
        val friends = listOf(repo.engine, friend("Asha Patel"), friend("Rohan Mehta"))
        runBlocking { friends.drop(1).forEachIndexed { i, e -> e.planAnswer(id, key, org.json.JSONObject().put("name", listOf("Asha Patel", "Rohan Mehta")[i]).put("choice", "yes").put("can", org.json.JSONArray()).put("bring", org.json.JSONArray()).toString()) } }
        val count = from.listFiles()!!.count { it.name.matches(Regex("p\\d+\\.jpg")) }
        val yes = File(from, "yes.txt").readText().trim().split(Regex("\\s+")).map { it.toInt() }.toSet()
        val mine = HashSet<String>()
        var last = 0L
        from.listFiles()!!.filter { it.name.matches(Regex("p\\d+\\.jpg")) }.sorted().forEachIndexed { i, f ->
            val b = android.graphics.BitmapFactory.decodeFile(f.path)
            fun jpeg(edge: Int) = java.io.ByteArrayOutputStream().also { val k = edge.toFloat() / maxOf(b.width, b.height); android.graphics.Bitmap.createScaledBitmap(b, (b.width * k).toInt(), (b.height * k).toInt(), true).compress(android.graphics.Bitmap.CompressFormat.JPEG, 84, it) }.toByteArray()
            last = System.currentTimeMillis() - (count - i) * 1_500_000L
            val sent = org.json.JSONObject(runBlocking { friends[i % 3].planPhotoPut(id, key, f.readBytes(), jpeg(360), jpeg(1024), last) }).getString("id")
            if (i in yes) mine += sent
        }
        val page = org.json.JSONObject(runBlocking { repo.engine.planPage(id, key) }).getJSONArray("photos")
        check((0 until page.length()).any { page.getJSONObject(it).getLong("at") == last }) { "each photo stands at when it was taken" }
        app.parley.android.ui.chats.ShotCamera.pretend = android.graphics.BitmapFactory.decodeFile(File(from, "selfie.png").path)
        val context = androidx.test.core.app.ApplicationProvider.getApplicationContext<android.content.Context>()
        app.parley.android.ui.chats.FaceMatch.forget(context)
        context.getSharedPreferences("albums-opened", 0).edit().putBoolean(id, true).commit()
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(600)
        compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(id, key, null) }
        waitFor("the plan") { compose.onAllNodesWithText("Album · $count").fetchSemanticsNodes().isNotEmpty() }
        settle(1500)
        // Add photos: the drawer with its camera, which takes one after another.
        compose.onAllNodesWithText("Add photos").onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        settle(1500); shot("me-01-add")
        compose.onNodeWithTag("plan-album-camera").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        settle(900)
        fun top(name: String) = compose.onAllNodes(isRoot()).onLast().captureRoboImage("$shots/iv-$name.png")
        repeat(3) { compose.onNodeWithContentDescription("Camera").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick); settle(if (it == 2) 120 else 700) }
        top("me-02-camera"); settle(900); top("me-03-takes")
        waitFor("the photos written") { compose.onAllNodesWithTag("plan-camera-done").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithTag("plan-camera-done").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        settle(1400); shot("me-04-taken")
        compose.onNodeWithTag("plan-album-add").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        waitFor("27 photos") { compose.onAllNodesWithText("Album · ${count + 3}").fetchSemanticsNodes().isNotEmpty() }
        settle(3200)
        val all = org.json.JSONObject(runBlocking { repo.engine.planPage(id, key) }).getJSONArray("photos")
        // The three just taken show the person too.
        (0 until all.length()).map { all.getJSONObject(it) }.filter { p -> (0 until page.length()).none { page.getJSONObject(it).getString("id") == p.getString("id") } }.also { check(it.size == 3) }.forEach { check(it.has("meta")) { "when it was taken goes with it" }; mine += it.getString("id") }
        compose.onNodeWithText("Album · ${count + 3}").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        settle(2200); shot("me-05-people")
        tap(compose.onNodeWithContentDescription("Star, Rohan")); settle(1500); shot("me-06-starred")
        compose.onNodeWithContentDescription("Unstar, Rohan").assertExists()
        compose.onNodeWithText("Photos of me").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        settle(1300); shot("me-07-selfie")
        compose.onNodeWithContentDescription("Take a selfie to find yourself").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        waitFor("the look") { compose.onAllNodesWithTag("me-look").fetchSemanticsNodes().isNotEmpty() }
        for (k in 1..4) { settle(700); shot("me-08-look-$k") }
        waitFor("my album") { app.parley.android.ui.chats.FaceMatch.album(context, id) != null && compose.onAllNodesWithTag("me-look").fetchSemanticsNodes().isEmpty() }
        shot("me-09-landing"); settle(1800); shot("me-10-mine")
        val got = app.parley.android.ui.chats.FaceMatch.album(context, id)!!
        println("PHOTOS OF ME: found ${got.mine.count { it in mine }} of ${mine.size}, wrong ${got.mine.count { it !in mine }}, asks ${got.maybe.size}")
        check(got.mine.count { it in mine } >= mine.size - 2 && got.mine.all { it in mine }) { "finds the photos they are in and no others" }
        check(got.seen.size == count + 3)
        if (got.maybe.isNotEmpty()) {
            compose.onNodeWithText("Is this you?").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick); settle(1500); shot("me-11-ask")
            repeat(got.maybe.size) { i -> tap(compose.onNodeWithText(if (got.maybe[i].id in mine) "Yes" else "Not me")); settle(700) }
            settle(900)
            check(app.parley.android.ui.chats.FaceMatch.album(context, id)!!.maybe.isEmpty())
        }
        compose.onNodeWithContentDescription("Photos of me").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        settle(1800); shot("me-12-one")
        compose.onNodeWithContentDescription("Save all").assertExists()
        tap(compose.onAllNodesWithContentDescription("More").onLast()); settle(900); shot("me-13-menu")
        compose.onNodeWithText("Forget my face").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        settle(1500)
        check(app.parley.android.ui.chats.FaceMatch.me(context) == null && app.parley.android.ui.chats.FaceMatch.album(context, id) == null) { "forgotten" }
        compose.onNodeWithText("Photos of me").assertExists()
        app.parley.android.ui.chats.ShotCamera.pretend = null
    }

    /** The design of an invite (InviteStudio.kt): each kind of thing chosen, the invite made with it, and met by a guest. */
    @Test fun studio() {
        compose.mainClock.autoAdvance = false
        begin(Tab.Chats)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(600)
        compose.runOnUiThread { app.parley.android.ui.chats.PlanSheet.open(app.parley.android.ui.nav.Navigator.here!!.get()!!) }
        settle(1200)
        compose.onNodeWithContentDescription("Describe your event").performTextInput("Maya and Arjun's wedding, 14 February 6pm, at Umaid Bhawan Palace, Jodhpur")
        settle(300)
        tap(compose.onAllNodesWithContentDescription("Done").onFirst()); settle(1600)
        tap(compose.onNodeWithText("Design")); settle(1600); shot("studio-01-background")
        fun tab(name: String) { compose.onNodeWithText(name).performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick); settle(1100) }
        fun pick(name: String) { compose.onAllNodesWithContentDescription(name).onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick) }
        tab("Effects"); shot("studio-02-effects")
        pick("Effects 10"); pick("Colour 2"); settle(1400); shot("studio-03-effect")
        tab("Opening"); shot("studio-04-openings")
        pick("Opening 1"); settle(800); shot("studio-05-envelope")
        settle(700); shot("studio-05b-breaking"); settle(500); shot("studio-05c-flap"); settle(3000)
        compose.onNodeWithContentDescription("Maya invited you").performTextInput("Maya & Arjun are getting married"); pick("Colour 10"); settle(900)
        pick("Opening 1"); settle(900); shot("studio-06-words"); settle(4200)
        tab("Music"); shot("studio-07-music")
        val song = File.createTempFile("song", ".wav").apply { writeBytes(app.parley.android.ui.settings.OwnSounds.wav(FloatArray(22_050 * 70) { i -> (0.4 * kotlin.math.sin(i * 0.08) * (0.4 + 0.6 * kotlin.math.abs(kotlin.math.sin(i / 60000.0)))).toFloat() })) }
        compose.runOnUiThread { app.parley.android.ui.chats.InviteStudio.testSong = Triple(song, "Our song", 70.0) }
        settle(1500); shot("studio-08-cutting")
        tap(compose.onNodeWithText("Add music")); waitFor("the song kept") { compose.onAllNodesWithText("Choose another").fetchSemanticsNodes().isNotEmpty() }
        settle(600); shot("studio-09-song")
        tab("Text"); pick("Colour 2"); pick("Title style 5"); settle(1200); shot("studio-10-text")
        tab("Link preview"); compose.onNodeWithContentDescription("Show the name and time").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        pick("Link preview 3")
        settle(400); waitFor("the link's picture") { compose.onAllNodesWithContentDescription("Link preview").fetchSemanticsNodes().isNotEmpty() }
        settle(2500); shot("studio-11-link")
        pick("Link preview 2"); settle(3000); shot("studio-12-link")
        tap(compose.onAllNodesWithText("Done").onFirst()); settle(900); shot("studio-13-form")
        tap(compose.onNodeWithText("Preview")); settle(1500); shot("studio-14-preview")
        tap(compose.onNodeWithText("Next")); waitFor("made") { compose.onAllNodesWithText("Open plan").fetchSemanticsNodes().isNotEmpty() || compose.onAllNodesWithText("Open plan").fetchSemanticsNodes().isNotEmpty() }
        settle(900); shot("studio-15-made")
        tap(compose.onNodeWithText("Open plan")); waitFor("sealed") { compose.onAllNodesWithContentDescription("Maya & Arjun are getting married. Tap to open").fetchSemanticsNodes().isNotEmpty() }
        settle(1300); shot("studio-16-sealed")
        tap(compose.onNodeWithContentDescription("Maya & Arjun are getting married. Tap to open"))
        for (k in 0 until 5) { settle(400); shot("studio-17-open-$k") }
        settle(3000); shot("studio-18-open")
        compose.onNode(hasContentDescription("Music") and isSelected()).assertExists("its own song plays")
        compose.onNodeWithContentDescription("Music").assertExists()
        compose.onRoot().performTouchInput { down(Offset(center.x, height * 0.22f)); advanceEventTime(30); up() }
        settle(450); shot("studio-19-toss")
    }

    /** Invites as awkward as they come: a bright photo, a name far too long, other scripts; sealed and open. */
    private fun looks(size: String, cases: List<Pair<String, org.json.JSONObject>>, photo: Boolean) {
        compose.mainClock.autoAdvance = false
        begin(Tab.Chats)
        // A test before this one may have left the form open over everything.
        app.parley.android.ui.chats.PlanComposer::class.java.getDeclaredMethod("setCurrent", *app.parley.android.ui.chats.PlanComposer::class.java.declaredMethods.first { it.name == "setCurrent" }.parameterTypes).apply { isAccessible = true }.invoke(app.parley.android.ui.chats.PlanComposer, null)
        val f = friend("Hitarth Shah")
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(600)
        for ((name, body) in cases) {
            val plan = org.json.JSONObject(body.toString()).put("v", 1).put("place", "Umaid Bhawan Palace, Circuit House Road, Jodhpur").put("tz", "Australia/Sydney").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", System.currentTimeMillis() + 9 * 86_400_000L))).put("fixed", 0).put("bring", org.json.JSONArray())
            val made = org.json.JSONObject(runBlocking { f.makePlan(plan.toString(), "Hitarth Shah") })
            val id = made.getString("id"); val key = made.getString("key")
            if (photo) {
                val b = android.graphics.Bitmap.createBitmap(900, 1500, android.graphics.Bitmap.Config.ARGB_8888).apply { eraseColor(0xFFFDF6EA.toInt()); android.graphics.Canvas(this).drawCircle(450f, 520f, 260f, android.graphics.Paint().apply { color = -1 }) }
                fun jpeg(x: android.graphics.Bitmap) = java.io.ByteArrayOutputStream().also { x.compress(android.graphics.Bitmap.CompressFormat.JPEG, 88, it) }.toByteArray()
                plan.put("photo", org.json.JSONObject(runBlocking { f.planPhotoAdd(id, key, jpeg(b), jpeg(android.graphics.Bitmap.createScaledBitmap(b, 360, 600, true))) }).getString("id"))
                runBlocking { f.planChange(id, key, plan.toString(), "", "") }
            }
            compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(id, key, null) }
            val tap = hasContentDescription("Tap to open", substring = true)
            waitFor("$name sealed") { compose.onAllNodes(tap).fetchSemanticsNodes().isNotEmpty() }
            settle(4000); shot("look-$size-$name-1")
            tap(compose.onNode(tap)); settle(900); shot("look-$size-$name-2"); settle(4000); shot("look-$size-$name-3")
            compose.onNodeWithText("Going").assertExists()
            compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.close() }
            settle(300)
        }
    }
    private fun j(s: String) = org.json.JSONObject(s)
    @Test fun brightPhoto() = looks("phone", listOf(
        "envelope" to j("""{"title":"Asha & Dev","cover":8,"fx":"petals","open":"envelope","font":10,"ink":1}"""),
        "balloons" to j("""{"title":"Zoya turns 5","cover":8,"fx":"balloons","open":"balloons","shade":"#1f9aa8","font":9}"""),
        "lamp" to j("""{"title":"Diwali at ours","cover":8,"fx":"sky","open":"lamp","font":8,"ink":1}"""),
    ), true)
    @Test @Config(sdk = [35], qualifiers = "w320dp-h568dp-xhdpi") fun smallPhone() = looks("small", listOf(
        "long" to j("""{"title":"Annual general meeting, awards night and farewell dinner for everyone in the Brisbane office","cover":47,"fx":"confetti","open":"envelope","shade":"#23232a","hello":"You are warmly invited to the best night of the year, really","wax":"AGMX","font":2}"""),
        "hindi" to j("""{"title":"माया और अर्जुन की शादी में आपका स्वागत है","cover":30,"fx":"mandala","open":"spin","font":7,"ink":1,"hello":"आप सादर आमंत्रित हैं"}"""),
        "gujarati" to j("""{"title":"મહેંદી રાત","cover":12,"fx":"wedding","open":"curtain","shade":"#7a48d6","font":9,"ink":3}"""),
    ), false)
}
