package app.parley.android

import app.parley.android.ui.thread.Chip
import app.parley.android.ui.thread.Chips
import app.parley.android.ui.thread.moneySheet
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.unit.dp
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.click
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.centerRight
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.onLast
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.filterToOne
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.printToString
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.test.swipe
import androidx.compose.ui.test.swipe
import androidx.compose.ui.test.swipeUp
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.runtime.collectAsState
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
import uniffi.parley_core.AlbumPhoto
import org.json.JSONObject
import uniffi.parley_core.EngineEvent
import uniffi.parley_core.EngineListener
import java.io.File
import java.util.UUID

/**
 * The Play listing's pictures: the real app, drawn by Robolectric from the real engine against the local test server, with a
 * cast of demo people (fictional faces made for the listing) who write to the account from engines of their own. One test per
 * screen size; pictures go to /home/claude/work/store/raw/<size>-<name>.png.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class StoreShots {
    @get:Rule val compose = createComposeRule()
    private val out = System.getProperty("parley.store") ?: "/home/claude/work/store/raw"
    private val src = "/home/claude/work/store"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"

    @org.junit.Before
    fun fresh() {
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats
        app.parley.android.ui.Tabs.opened.clear()
        app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Chats)
        app.parley.android.ui.components.Sheets.clear()
        app.parley.android.ui.components.Menus.clear()
        app.parley.android.ui.components.Toasts.clear()
        app.parley.android.ui.components.Overlays.close()
    }

    private var size = "phone"
    private fun shot(name: String) {
        if (timePlan != null) { retime(); settle(900) }
        compose.waitForIdle()
        compose.onRoot().captureRoboImage("$out/$size-$name.png")
    }
    private fun settle(ms: Long = 900) { androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications(); org.robolectric.shadows.ShadowLooper.idleMainLooper(); repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) } }
    private fun bytes(f: String) = File("$src/$f").readBytes()
    private fun prep(f: String): AlbumPhoto {
        val b = bytes(f)
        val bmp = android.graphics.BitmapFactory.decodeByteArray(b, 0, b.size)
        return AlbumPhoto(b, "image/jpeg", bmp.width, bmp.height, app.parley.android.data.Photos.thumbOf(bmp))
    }

    private fun friend(name: String, face: String): Engine {
        val dir = File.createTempFile("friend", "").apply { delete(); mkdirs() }
        val e = Engine(dir.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking {
            e.signUp(name, name.lowercase().filter { it.isLetter() }.take(8) + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null)
            e.start()
            e.setPhoto(bytes("people/$face.jpg"), "image/jpeg")
            // Their photo and when they were last here, seen by Sofia (a demo cast shows its faces).
            e.setSettings(JSONObject().put("photoVisibility", "everyone").put("aboutVisibility", "everyone").put("lastSeen", "everyone").toString())
        }
        return e
    }

    /**
     * Times as a real phone has them: the demo's messages are all written in the same minute, so each chat's are moved back to
     * when they would have been sent. [last]: the minute (before 9:41 today) its newest message came, and the minutes between two.
     */
    private fun times(last: Map<String, Pair<Int, Int>>) {
        val cal = java.util.Calendar.getInstance().apply { set(java.util.Calendar.HOUR_OF_DAY, 9); set(java.util.Calendar.MINUTE, 41); set(java.util.Calendar.SECOND, 0); if (timeInMillis > System.currentTimeMillis()) add(java.util.Calendar.DAY_OF_YEAR, -1) }
        timePlan = JSONObject().apply { for ((id, v) in last) put(id, org.json.JSONArray(listOf(cal.timeInMillis - v.first * 60_000L, v.second * 60_000L))) }
        retime()
    }
    private var timePlan: JSONObject? = null
    private var timeKept = ""

    /** Puts the times in this phone's own store, the same ones each time: a sync since may have brought the first ones back. */
    private fun retime() {
        val plan = timePlan ?: return
        val py = """
import sqlite3, json, sys
db, plan, kept = sys.argv[1] + '/parley.db', json.loads(sys.argv[2]), json.loads(sys.argv[3] or '{}')
c = sqlite3.connect(db, timeout=20)
for chat, (end, gap) in plan.items():
    ids = [r[0] for r in c.execute("SELECT id FROM messages WHERE chat_id = ? ORDER BY created_at DESC, rowid DESC", (chat,))]
    if not any(i in kept for i in ids):
        for n, i in enumerate(ids): kept[i] = end - n * gap - (n * n * 37000 % 110000 if n else 0)
    for i in ids:
        if i in kept: c.execute("UPDATE messages SET created_at = ?, raw = json_set(raw, '$.createdAt', ?), opened = CASE WHEN opened IS NULL THEN NULL ELSE json_set(opened, '$.createdAt', ?) END WHERE id = ?", (kept[i], kept[i], kept[i], i))
c.commit(); print(json.dumps(kept))
"""
        val out = ProcessBuilder("python3", "-c", py, app.parley.android.data.Accounts.dir(ParleyApp.instance), plan.toString(), timeKept).redirectErrorStream(true).start().inputStream.bufferedReader().readText().trim()
        check(out.startsWith("{")) { out }
        timeKept = out
        val repo = ParleyApp.instance.repo
        repo.onEvent(EngineEvent.ChatsChanged)
        for (id in plan.keys()) repo.onEvent(EngineEvent.MessagesChanged(id))
    }

    private class Demo(val mum: String, val group: String, val marcus: Engine, val people: Map<String, Engine>)

    /** Signs Sofia up, and her people write to her, oldest first, so the list reads newest at the top. */
    private fun seed(): Demo {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Sofia Reyes", "sofia" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1997-04-12", "AU", "en", null) }
        runBlocking { repo.engine.setPhoto(bytes("people/sofia.jpg"), "image/jpeg") }
        // Robolectric's phone reads as roaming, where nothing loads by itself: the pictures are wanted here.
        runBlocking { repo.engine.setSettings(JSONObject().put("mediaRoaming", org.json.JSONArray(listOf("photos", "audio", "videos", "documents"))).toString()) }
        val me = repo.engine.me()!!.id
        // Parley Plus, so her chat with Mum can wear a Plus painting.
        val now = System.currentTimeMillis()
        val sql = "INSERT INTO subscriptions (id, user_id, customer_id, price_id, billing_interval, status, period_end, cancel_at_end, started, event_created, updated_at) VALUES ('test:$me', '$me', 'cus_test', 'price_test', 'monthly', 'active', ${now + 30L * 86_400_000}, false, $now, $now, $now)"
        ProcessBuilder("psql", "postgres://e2e:e2e-local-only@localhost:5432/parley_e2e", "-c", sql).redirectErrorStream(true).start().waitFor()
        val cast = linkedMapOf(
            "Mum" to "mum", "Marcus Johnson" to "marcus", "Amara Okafor" to "amara", "Jack Wilson" to "jack", "Sarah Mitchell" to "sarah",
            "Omar Haddad" to "omar", "Dad" to "dad", "Mia Chen" to "mia", "Priya Nair" to "priya",
        )
        val people = cast.mapValues { (name, face) -> friend(name, face) }
        // Sofia writes first in every chat, so each is one she started (none waits as a request).
        fun direct(name: String, vararg lines: String, mine: String? = null, opener: String = "Hey! 👋") {
            val e = people.getValue(name)
            val own = runBlocking { repo.engine.openDirect(e.me()!!.id) }
            repo.send(own, opener, null); Thread.sleep(250)
            runBlocking { e.refresh() }
            val chat = runBlocking { e.openDirect(me) }
            for (l in lines) { e.sendText(chat, l, null); Thread.sleep(120) }
            if (mine != null) { val c = runBlocking { repo.engine.openDirect(e.me()!!.id) }; repo.send(c, mine, null); Thread.sleep(120) }
        }
        direct("Priya Nair", "Haha yes, the last one is perfect", mine = "Sending you the rest tonight", opener = "Look how these came out")
        direct("Mia Chen", "Yoga at 7 tomorrow?", mine = "I'll be there!", opener = "Missed you at class today")
        direct("Dad", "Call me when you're free, mija", opener = "Hi Dad, how was the game?")
        direct("Omar Haddad", "The slides look great. Sending my notes tonight", mine = "Thank you!", opener = "Here's the deck for Monday")
        direct("Sarah Mitchell", "Thanks for today, that went really well", opener = "Great meeting you today")
        direct("Jack Wilson", "Surf this weekend? Waves look good Saturday", opener = "Are you back from the coast?")
        direct("Amara Okafor", "Booked the cabin for all of us 🎉", opener = "Did you find a place for the trip?")
        // The group: Marcus, Jack, Priya and Mia, planning the next trip.
        val ids = listOf("Marcus Johnson", "Jack Wilson", "Priya Nair", "Mia Chen").map { people.getValue(it).me()!!.id }
        val group = runBlocking { repo.engine.newGroup("Trail crew", "", ids) }
        Thread.sleep(600)
        runBlocking { repo.engine.setChatPicture(group, "photo", bytes("trip2.jpg"), "image/jpeg") }
        Thread.sleep(800)
        listOf("Marcus Johnson", "Jack Wilson", "Priya Nair", "Mia Chen").forEach { runBlocking { people.getValue(it).refresh() } }
        val marcus = people.getValue("Marcus Johnson")
        marcus.sendAlbum(group, listOf(prep("trip1.jpg"), prep("trip2.jpg"), prep("trip3.jpg"), prep("trip4.jpg")), "Day 3. We made it to the lake", null)
        Thread.sleep(400)
        people.getValue("Jack Wilson").sendText(group, "That water is unreal 😍", null); Thread.sleep(150)
        val pollId = people.getValue("Priya Nair").sendPoll(group, "Where next?", listOf("The coast road", "Back to the mountains", "A long weekend in the city"), false)
        Thread.sleep(600)
        listOf("Marcus Johnson", "Jack Wilson", "Mia Chen").forEach { runBlocking { people.getValue(it).refresh() } }
        runBlocking { marcus.vote(pollId, listOf(1u)); people.getValue("Jack Wilson").vote(pollId, listOf(0u)); people.getValue("Mia Chen").vote(pollId, listOf(1u)) }
        Thread.sleep(300)
        people.getValue("Mia Chen").sendMedia(group, "voice", bytes("voice.m4a"), "audio/mp4", "{\"duration\":9,\"wave\":[0.2,0.4,0.6,0.8,0.5,0.3,0.7,0.95,0.7,0.45,0.25,0.5,0.8,1,0.65,0.4,0.6,0.85,0.5,0.3,0.45,0.75,0.6,0.4,0.25,0.45,0.65,0.5,0.3,0.2]}", "", null)
        Thread.sleep(300)
        people.getValue("Jack Wilson").sendText(group, "I'm in for the mountains", null); Thread.sleep(150)
        direct("Marcus Johnson", "Did you see the sunrise pic? Unreal", opener = "Home safe?")
        // Mum, last: a photo of dinner, Sofia's answer, and a question still to read.
        val mumE = people.getValue("Mum")
        val mine0 = runBlocking { repo.engine.openDirect(mumE.me()!!.id) }
        repo.send(mine0, "Hi Mum! How was your week?", null); Thread.sleep(250)
        runBlocking { mumE.refresh() }
        val mumChat = runBlocking { mumE.openDirect(me) }
        val food = prep("food.jpg")
        mumE.sendPhoto(mumChat, food.bytes, food.mime, food.width, food.height, food.thumb, "Made your favourite today", null); Thread.sleep(400)
        val mine = runBlocking { repo.engine.openDirect(mumE.me()!!.id) }
        repo.send(mine, "Mum that looks amazing 😍 Save me some!", null); Thread.sleep(300)
        mumE.sendText(mumChat, "Dinner on Sunday? Bring Marcus too", null); Thread.sleep(150)
        mumE.sendText(mumChat, "Dad is making his famous flan", null)
        runBlocking { repo.engine.act(JSONObject().put("type", "chat").put("chatId", mine).put("patch", JSONObject().put("wallpaper", "plus-blossom")).toString()) }
        // Updates: a sunrise from the trip, one from Amara and Jack's words. Sofia's phone syncs between them, so it has fresh
        // one-time keys for each to be sealed to.
        fun update(e: Engine, kind: String, text: String, bg: String, f: String?, caption: String = "") {
            runBlocking { repo.refresh() }
            Thread.sleep(1500)
            runBlocking {
                if (f == null) e.postStatus(kind, text, bg, ByteArray(0), "", "{}")
                else { val st = prep(f); val m = JSONObject().put("w", st.width).put("h", st.height).put("thumb", st.thumb); if (caption.isNotEmpty()) m.put("caption", caption); e.postStatus("photo", "", "", st.bytes, st.mime, m.toString()) }
            }
        }
        update(people.getValue("Jack Wilson"), "text", "Saturday surf, who's in?", "teal", null)
        update(people.getValue("Amara Okafor"), "photo", "", "", "trip1.jpg")
        update(marcus, "photo", "", "", "status.jpg", "Worth the 4am start")
        // Sofia's own sunrise: her own updates always open on her phone.
        runBlocking {
            val st = prep("status.jpg")
            repo.engine.postStatus("photo", "", "", st.bytes, st.mime, JSONObject().put("w", st.width).put("h", st.height).put("thumb", st.thumb).put("caption", "Worth the 4am start").toString())
        }
        // The updates opened on Sofia's phone, their pictures fetched, before anything is drawn.
        val until = System.currentTimeMillis() + 45_000
        while (System.currentTimeMillis() < until) {
            runBlocking { repo.refresh() }
            val ok = listOf(marcus, people.getValue("Amara Okafor"), people.getValue("Jack Wilson")).all { e -> runBlocking { repo.engine.statusesOf(e.me()!!.id) }.any { !it.waiting } }
            if (ok) break
            Thread.sleep(500)
        }
        for (e in listOf(marcus, people.getValue("Amara Okafor"))) runBlocking { repo.engine.statusesOf(e.me()!!.id) }.filter { it.kind == "photo" && !it.waiting }.forEach { runBlocking { kotlinx.coroutines.withTimeoutOrNull(8000) { repo.picture(it.src, maxSide = 2560) } } }
        runBlocking { repo.engine.statusesOf(me) }.filter { it.kind == "photo" }.forEach { runBlocking { kotlinx.coroutines.withTimeoutOrNull(8000) { repo.picture(it.src, maxSide = 2560) } } }
        // Each of them hands Sofia their profile key now she is a contact (the engine does it when settings are saved), so
        // their faces open on her phone.
        // Not everyone is here at once, and most chats have been read.
        val here = setOf("Mum", "Marcus Johnson", "Jack Wilson")
        for ((n, e) in people) runBlocking { e.setSettings(JSONObject().put("photoVisibility", "everyone").put("aboutVisibility", "everyone").put("lastSeen", if (n in here) "everyone" else "nobody").toString()) }
        for (n in listOf("Marcus Johnson", "Jack Wilson", "Sarah Mitchell", "Omar Haddad", "Dad", "Mia Chen", "Priya Nair")) repo.read(runBlocking { repo.engine.openDirect(people.getValue(n).me()!!.id) })
        Thread.sleep(2500)
        runBlocking { repo.refresh() }
        Thread.sleep(1500)
        runBlocking { repo.refresh() }
        return Demo(mine, group, marcus, people)
    }

    private fun photoOf(e: Engine): String = ParleyApp.instance.repo.person(e.me()!!.id)?.photo.orEmpty()

    private var dark by androidx.compose.runtime.mutableStateOf(false)
    private fun app() {
        compose.setContent {
            val settings by ParleyApp.instance.repo.settings.collectAsState()
            ParleyTheme(dark, false, false, app.parley.android.ui.theme.PlusColours.live.value ?: settings.optString("plusTheme").ifEmpty { null }) {
                // As MainActivity has it: Parley's own text size over the phone's.
                app.parley.android.ui.theme.TextSized(androidx.compose.ui.platform.LocalDensity.current, settings.optDouble("textScale", 1.0).toFloat()) { app.parley.android.ui.theme.RevealHost { AppRoot() } }
            }
        }
        settle(2500)
    }

    private fun open(chat: String) {
        compose.runOnUiThread { ParleyApp.instance.repo.openRequest.value = chat }
        settle(2200)
    }

    private fun calls(d: Demo) {
        val C = app.parley.android.calls.Calls
        val marcus = d.marcus.me()!!.id
        C.preview(app.parley.android.calls.Calls.View("c1", marcus, "Marcus Johnson", 30, photoOf(d.marcus), video = false, incoming = false, phase = app.parley.android.calls.Calls.Phase.Live, since = System.currentTimeMillis() - 754_000, speaker = true))
        settle(1200)
        shot("4-call")
        C.preview(null)
        settle(600)
        val G = app.parley.android.calls.GroupCalls
        val members = listOf("Marcus Johnson", "Jack Wilson", "Priya Nair").map { n -> val e = d.people.getValue(n); app.parley.android.calls.GroupCalls.Member(e.me()!!.id, n, 200, photoOf(e), video = true, connected = true) }
        G.preview(app.parley.android.calls.GroupCalls.View("g1", d.group, "Trail crew", 200, video = true, cameraOn = true, phase = app.parley.android.calls.GroupCalls.Phase.Live, from = "Marcus Johnson", since = System.currentTimeMillis() - 1_342_000, members = members))
        settle(1200)
        shot("5-groupcall")
        G.preview(null)
        settle(600)
    }

    private fun story() {
        val d = seed()
        val r = ParleyApp.instance.repo
        for ((n, e) in d.people) println("PHOTO $n: '" + r.person(e.me()!!.id)?.photo + "' engine='" + runCatching { r.engine.person(e.me()!!.id)?.photo }.getOrNull() + "'")
        val at = { n: String -> runBlocking { r.engine.openDirect(d.people.getValue(n).me()!!.id) } }
        times(mapOf(
            d.mum to (3 to 4), at("Marcus Johnson") to (12 to 9), d.group to (26 to 3), at("Amara Okafor") to (49 to 14), at("Jack Wilson") to (83 to 21),
            at("Sarah Mitchell") to (15 * 60 + 7 to 18), at("Omar Haddad") to (17 * 60 + 32 to 25), at("Dad") to (19 * 60 + 4 to 40), at("Mia Chen") to (39 * 60 to 11), at("Priya Nair") to (66 * 60 to 8),
        ))
        println("GROUP: " + r.chats.value.firstOrNull { it.id == d.group }?.let { it.toString().take(400) })
        app()
        settle(3000)
        shot("1-chats")
        open(d.mum)
        shot("2-chat")
        open(d.group)
        shot("3-group")
        calls(d)
        repeat(3) { runCatching { compose.onAllNodesWithContentDescription("Back to chats").onFirst().performClick() }; settle(700) }
        compose.runOnUiThread { app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Updates }
        settle(2000)
        Thread.sleep(3000)
        settle(2500)
        shot("6-updates")
        compose.mainClock.autoAdvance = false
        runCatching { compose.onAllNodesWithText("Marcus Johnson").onFirst().performClick() }
        // As ScreenShots does: until the caption is on screen, then the picture's time to come in.
        val seen = System.currentTimeMillis() + 40_000
        while (System.currentTimeMillis() < seen && compose.onAllNodesWithText("Worth the 4am start", substring = true).fetchSemanticsNodes().isEmpty()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(60) }
        println("CAPTION seen=" + compose.onAllNodesWithText("Worth the 4am start", substring = true).fetchSemanticsNodes().isNotEmpty())
        // The photo is fetched and opened off the main thread: real time for it, with the clock moving so it's drawn.
        repeat(120) { compose.mainClock.advanceTimeBy(50); Thread.sleep(50) }
        compose.mainClock.advanceTimeBy(800)
        compose.onRoot().captureRoboImage("$out/$size-6b-status.png")
        compose.mainClock.autoAdvance = true
        compose.waitForIdle()
        androidx.test.espresso.Espresso.pressBack()
        settle(1500)
        // The backgrounds, over Mum's chat.
        compose.runOnUiThread { app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats }
        settle(800)
        open(d.mum)
        compose.runOnUiThread { val c = ParleyApp.instance.repo.chats.value.first { it.id == d.mum }; app.parley.android.ui.thread.Wallpapers.open(c.id, c.rawJson) }
        settle(2500)
        shot("7-themes")
        app.parley.android.ui.components.Sheets.clear()
        settle(800)
        repeat(2) { runCatching { compose.onAllNodesWithContentDescription("Back to chats").onFirst().performClick() }; settle(700) }
        // Every language Parley speaks.
        compose.runOnUiThread { app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Settings }
        settle(1500)
        compose.runOnUiThread { app.parley.android.ui.settings.pickLanguage() }
        settle(2000)
        shot("8-language")
        app.parley.android.ui.components.Sheets.clear()
        settle(800)
        // The same chats at night.
        compose.runOnUiThread { app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats; dark = true }
        settle(2500)
        shot("9-dark")
        open(d.group)
        shot("9b-dark-group")
    }

    /** The update viewer on its own, with just Sofia and Marcus (as ScreenShots' own status test): a full cast keeps the engine too busy. */
    private fun moment() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Sofia Reyes", "sofia" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1997-04-12", "AU", "en", null) }
        runBlocking { repo.engine.setPhoto(bytes("people/sofia.jpg"), "image/jpeg") }
        // Robolectric's phone reads as roaming, where nothing loads by itself: the pictures are wanted here.
        runBlocking { repo.engine.setSettings(JSONObject().put("mediaRoaming", org.json.JSONArray(listOf("photos", "audio", "videos", "documents"))).toString()) }
        val me = repo.engine.me()!!.id
        val marcus = friend("Marcus Johnson", "marcus")
        val chat = runBlocking { repo.engine.openDirect(marcus.me()!!.id) }
        repo.send(chat, "Home safe?", null)
        val until0 = System.currentTimeMillis() + 20_000
        while (System.currentTimeMillis() < until0 && run { runBlocking { marcus.refresh() }; marcus.chats() }.none { it.kind == "direct" }) Thread.sleep(300)
        val back = runBlocking { marcus.openDirect(me) }
        marcus.sendText(back, "Did you see the sunrise pic? Unreal", null)
        runBlocking { marcus.setSettings(JSONObject().put("photoVisibility", "everyone").put("lastSeen", "everyone").toString()) }
        val st = prep("status.jpg")
        runBlocking { marcus.postStatus("photo", "", "", st.bytes, st.mime, JSONObject().put("w", st.width).put("h", st.height).put("thumb", st.thumb).put("caption", "Worth the 4am start").toString()) }
        val until = System.currentTimeMillis() + 30_000
        var photo: uniffi.parley_core.StatusView? = null
        while (System.currentTimeMillis() < until) {
            runBlocking { repo.refresh() }
            photo = runBlocking { repo.engine.statusesOf(marcus.me()!!.id) }.firstOrNull { it.kind == "photo" && !it.waiting }
            if (photo != null) break
            Thread.sleep(400)
        }
        println("MOMENT photo=" + (photo != null))
        photo?.let { runBlocking { repo.picture(it.src, maxSide = 2560) } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(1500)
        compose.runOnUiThread { app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Updates }
        settle(1500)
        compose.mainClock.autoAdvance = false
        compose.onAllNodesWithText("Marcus Johnson").onFirst().performClick()
        val seen = System.currentTimeMillis() + 20_000
        while (System.currentTimeMillis() < seen && compose.onAllNodesWithText("Worth the 4am start", substring = true).fetchSemanticsNodes().isEmpty()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(30) }
        compose.mainClock.advanceTimeBy(1200)
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        compose.onRoot().captureRoboImage("$out/$size-6b-status.png")
        compose.mainClock.autoAdvance = true
    }

    /** A plan Marcus made, open on Sofia's phone, with the crew's answers in. */
    private fun plan() {
        val repo = ParleyApp.instance.repo
        app.parley.android.ui.chats.PlanOverlay.close()
        runBlocking { repo.signUp("Sofia Reyes", "sofia" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1997-04-12", "AU", "en", null) }
        runBlocking { repo.engine.setPhoto(bytes("people/sofia.jpg"), "image/jpeg") }
        val host = friend("Marcus Johnson", "marcus")
        val start = java.util.Calendar.getInstance(java.util.TimeZone.getTimeZone("Australia/Brisbane")).apply { set(2027, java.util.Calendar.JANUARY, 16, 18, 0, 0) }.timeInMillis
        val plan = JSONObject().put("v", 1).put("title", "Campfire weekend").put("details", "Bring a warm jacket. I\u2019ve got the tents, the wood and far too many marshmallows.")
            .put("tz", "Australia/Brisbane").put("times", org.json.JSONArray().put(JSONObject().put("start", start))).put("fixed", 0).put("bring", org.json.JSONArray()).put("cover", 23).put("place", "Lakeside camp")
        val made = JSONObject(runBlocking { host.makePlan(plan.toString(), "Marcus Johnson") })
        val id = made.optString("id"); val key = made.optString("key")
        fun face(e: Engine, f: String): String { val p = prep("people/$f.jpg"); return JSONObject(runBlocking { e.planPhotoAdd(id, key, p.bytes, p.bytes) }).optString("id") }
        plan.put("hostPhoto", face(host, "marcus"))
        runBlocking { host.planChange(id, key, plan.toString(), "", "") }
        fun answer(e: Engine, name: String) = runBlocking {
            e.planAnswer(id, key, JSONObject().put("name", name).put("choice", "yes").put("can", org.json.JSONArray(listOf(0))).put("bring", org.json.JSONArray()).put("plus", 0).put("replies", org.json.JSONArray()).put("note", "").toString())
        }
        // Friends of hers, so their own faces show.
        val pals = listOf("Amara Okafor" to "amara", "Jack Wilson" to "jack", "Priya Nair" to "priya", "Mia Chen" to "mia").map { (n, f) -> friend(n, f).also { e -> answer(e, n) } }
        for (e in pals + host) repo.send(runBlocking { repo.engine.openDirect(e.me()!!.id) }, "See you Saturday", null)
        Thread.sleep(1500)
        for (e in pals + host) runBlocking { e.refresh(); e.setSettings(JSONObject().put("photoVisibility", "everyone").put("lastSeen", "everyone").toString()) }
        val until = System.currentTimeMillis() + 30_000
        while (System.currentTimeMillis() < until && (pals + host).any { photoOf(it).isEmpty() }) { runBlocking { repo.refresh() }; Thread.sleep(400) }
        answer(repo.engine, "Sofia Reyes")
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        settle(1200)
        compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(id, key, null) }
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Campfire weekend").fetchSemanticsNodes().isNotEmpty() }
        repeat(160) { compose.mainClock.advanceTimeBy(50); Thread.sleep(60) }
        shot("10-plan")
        app.parley.android.ui.chats.PlanOverlay.close()
    }

    /** View once: a photo still to open from Marcus, and one of Sofia's he has asked to see again. */
    private fun once() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Sofia Reyes", "sofia" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1997-04-12", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val marcus = friend("Marcus Johnson", "marcus")
        val own = runBlocking { repo.engine.openDirect(marcus.me()!!.id) }
        val wait = { what: String, ok: () -> Boolean -> val until = System.currentTimeMillis() + 30_000; while (System.currentTimeMillis() < until && !ok()) { runBlocking { repo.refresh(); marcus.refresh() }; Thread.sleep(250) }; println("ONCE $what=" + ok()) }
        repo.send(own, "Found the ring. Do not tell her", null)
        wait("said") { marcus.chats().any { it.kind == "direct" } }
        val chat = runBlocking { marcus.openDirect(me) }
        marcus.sendText(chat, "No way. Show me", null)
        wait("asked") { repo.engine.messages(own, null, 20).any { it.body == "No way. Show me" } }
        val p = prep("trip3.jpg")
        val meta = JSONObject().put("w", p.width).put("h", p.height).put("viewOnce", true).toString()
        val mine = repo.engine.sendMedia(own, "image", p.bytes, p.mime, meta, "", null)
        wait("got") { marcus.messages(chat, null, 20).any { it.id == mine && !it.waiting } }
        runBlocking { marcus.openViewOnce(mine) }
        marcus.sendText(chat, "It\u2019s perfect. She\u2019ll cry", null)
        runBlocking { marcus.askViewOnce(mine) }
        val his = marcus.sendMedia(chat, "image", p.bytes, p.mime, meta, "", null)
        marcus.sendText(chat, "And this is the place. Look before she\u2019s home", null)
        wait("his") { repo.engine.messages(own, null, 20).any { it.id == his && !it.waiting } && repo.engine.messages(own, null, 20).any { it.id == mine && it.metaJson.contains("askedBy") } }
        runBlocking { repo.engine.act(JSONObject().put("type", "chat").put("chatId", own).put("patch", JSONObject().put("wallpaper", "desert-dunes")).toString()) }
        // Now that she is a contact, his face opens on her phone.
        runBlocking { marcus.setSettings(JSONObject().put("photoVisibility", "everyone").put("lastSeen", "everyone").toString()) }
        Thread.sleep(2000)
        wait("face") { photoOf(marcus).isNotEmpty() }
        runBlocking { repo.refresh() }
        app()
        open(own)
        shot("11-once")
    }
    /** A bill split between friends, and Marcus on his way with a song for it: the two newest cards in a chat. */
    private fun cards() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Sofia Reyes", "sofia" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1997-04-12", "AU", "en", null) }
        runBlocking { repo.engine.setPhoto(bytes("people/sofia.jpg"), "image/jpeg") }
        runBlocking { repo.engine.setSettings(JSONObject().put("mediaRoaming", org.json.JSONArray(listOf("photos", "audio", "videos", "documents"))).toString()) }
        val me = repo.engine.me()!!.id
        val marcus = friend("Marcus Johnson", "marcus"); val priya = friend("Priya Nair", "priya"); val mia = friend("Mia Chen", "mia")
        val all = listOf(marcus, priya, mia)
        fun wait(what: String, ok: () -> Boolean) { val until = System.currentTimeMillis() + 40_000; while (System.currentTimeMillis() < until && !ok()) { runBlocking { repo.refresh(); all.forEach { it.refresh() } }; Thread.sleep(250) }; check(ok()) { what } }
        // Sofia writes first to each, so they are contacts and their faces open.
        val direct = all.map { e -> runBlocking { repo.engine.openDirect(e.me()!!.id) }.also { repo.send(it, "Coffee by the wharf?", null) } }
        wait("contacts") { all.all { e -> e.chats().any { it.kind == "direct" } } }
        val ids = all.map { it.me()!!.id }
        val group = runBlocking { repo.engine.newGroup("Friday dinner", "", ids) }
        Thread.sleep(500); runBlocking { repo.engine.setChatPicture(group, "photo", bytes("table-s.jpg"), "image/jpeg") }
        wait("the group") { all.all { e -> e.chats().any { it.id == group } } }
        priya.sendText(group, "Last night was perfect", null); Thread.sleep(200)
        val food = prep("table.jpg")
        // A tablet lies on its side: the photo would push the bill off it.
        if (size == "phone") mia.sendPhoto(group, food.bytes, food.mime, food.width, food.height, food.thumb, "", null); Thread.sleep(300)
        repo.send(group, "Same time next week?", null); Thread.sleep(300)
        val people = listOf(ids[0], me, ids[1], ids[2])
        marcus.sendKind(group, "text", "Dinner: \$172 \u00b7 \$43 each", JSONObject().put("bill", JSONObject().put("what", "Dinner").put("cents", 17200).put("cur", "AUD").put("ids", org.json.JSONArray(people)).put("shares", org.json.JSONArray(listOf(4300, 4300, 4300, 4300))).put("pay", "paypal.me/marcusj")).toString(), null)
        wait("the bill") { all.all { e -> e.messages(group, null, 20).any { "\"bill\"" in it.metaJson && !it.waiting } } }
        val bill = repo.engine.messages(group, null, 20).first { "\"bill\"" in it.metaJson }.id
        priya.sendKind(group, "text", "Priya paid \$43 for Dinner", JSONObject().put("billPaid", JSONObject().put("bill", bill).put("who", ids[1])).toString(), null)
        wait("her share") { repo.engine.messages(group, null, 20).any { "\"billPaid\"" in it.metaJson && !it.waiting } }
        // Marcus, later: on his way, live, with something to listen to.
        val own = direct[0]; val chat = runBlocking { marcus.openDirect(me) }
        marcus.sendText(chat, "Leaving now, save me a seat", null)
        wait("said") { repo.engine.messages(own, null, 20).any { it.body.startsWith("Leaving") } }
        repo.send(own, "How far away are you?", null); Thread.sleep(400)
        val dest = JSONObject().put("lat", -27.4790).put("lng", 153.0265).put("name", "the wharf").toString()
        marcus.shareLiveLocation(chat, -27.4700, 153.0420, 60u, null, dest)
        val art = "data:image/jpeg;base64," + android.util.Base64.encodeToString(bytes("cover.jpg"), android.util.Base64.NO_WRAP)
        val song = JSONObject().put("duration", 212).put("wave", org.json.JSONArray(List(28) { 0.3 + (it % 5) * 0.14 })).put("song", JSONObject().put("title", "Low Tide").put("artist", "Paper Boats").put("art", art))
        // On a tablet the map alone, whole.
        if (size == "phone") marcus.sendMedia(chat, "voice", bytes("voice.m4a"), "audio/mp4", song.toString(), "", null)
        wait("the song") { repo.engine.messages(own, null, 20).count { !it.waiting } >= if (size == "phone") 5 else 4 }
        runBlocking { repo.engine.act(JSONObject().put("type", "chat").put("chatId", group).put("patch", JSONObject().put("wallpaper", "desert-dunes")).toString()) }
        for (e in all) runBlocking { e.setSettings(JSONObject().put("photoVisibility", "everyone").put("lastSeen", "everyone").toString()) }
        Thread.sleep(2500)
        wait("faces") { all.all { photoOf(it).isNotEmpty() } }
        times(mapOf(group to (2 to 6), own to (1 to 3), direct[1] to (15 * 60 to 5), direct[2] to (16 * 60 to 5)))
        app(); open(group)
        // The bill has turned from the total to each one's share.
        for (i in 0 until 60) { settle(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(20) }
        shot("12-bill")
        open(own)
        for (i in 0 until 60) { settle(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); Thread.sleep(20) }
        shot("13-way")
    }
    /** A chat's bars and pills over a light and a dark picture, and in Portrait: one glass, top to bottom. */
    @Test fun bars() {
        size = "look"
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Sofia Reyes", "sofia" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1997-04-12", "AU", "en", null) }
        val marcus = friend("Marcus Johnson", "marcus")
        val own = runBlocking { repo.engine.openDirect(marcus.me()!!.id) }
        for (w in listOf("Landed. The light here is unreal", "Did you bring the long lens?", "Meet you at the lake at six", "Coffee is on me", "And bring a jacket, it is cold up here after dark", "Last one there carries the tent", "See you soon")) { repo.send(own, w, null); Thread.sleep(150) }
        Thread.sleep(1200)
        app()
        for (wall in listOf("desert-dunes", "milky-way-lake", "default")) {
            runBlocking { repo.engine.act(JSONObject().put("type", "chat").put("chatId", own).put("patch", JSONObject().put("wallpaper", wall)).toString()) }
            Thread.sleep(400); open(own); settle(1500); shot(wall)
        }
        // Scrolled away and back up to them, the note and the day keep their words and their glass.
        for (i in 1..14) { repo.send(own, "Line $i of the packing list, long enough to fill most of a row", null); Thread.sleep(100) }
        settle(2500); shot("scroll-0")
        repeat(3) { compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(center.x, 700f), androidx.compose.ui.geometry.Offset(center.x, 2100f), 300) }; settle(600); shot("scroll-${it + 1}") }
        compose.runOnUiThread { dark = true }; settle(1500); shot("night")
    }

    /** The name's way to the top and back, the tabs changing, choosing chats, a menu opened out into its drawer, and an update's stickers. */
    @Test fun moves() {
        size = "mv"
        val d = seed(); val repo = ParleyApp.instance.repo
        app()
        fun film(name: String, n: Int = 7, step: Long = 48, go: () -> Unit) { compose.mainClock.autoAdvance = false; go(); for (i in 0 until n) { compose.mainClock.advanceTimeBy(step); shot("$name-$i") }; settle(900); compose.mainClock.autoAdvance = true; settle(300) }
        fun key(x: Float = 1064f, y: Float = 100f) { compose.onRoot().performTouchInput { down(androidx.compose.ui.geometry.Offset(x, y)); up() }; settle(1000) }
        fun up(far: Float) = compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(center.x, if (far > 0) 1900f else 700f), androidx.compose.ui.geometry.Offset(center.x, (if (far > 0) 1900f else 700f) - far), 260) }
        film("title", 9, 40) { up(420f) }; shot("title-rest"); film("title-back", 9, 40) { up(-900f) }; shot("title-back-rest")
        settle(3500)
        film("tab") { compose.runOnUiThread { app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Calls } }; shot("tab-rest")
        film("tab-back") { compose.runOnUiThread { app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats } }
        // Choosing chats: … offers, it never chooses.
        compose.onAllNodesWithContentDescription("More").onFirst().performClick(); settle(900); shot("chats-menu")
        compose.onAllNodesWithText("Select chats").onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick); settle(1500); shot("select-on")
        key(); shot("select-menu")
        check(compose.onAllNodesWithText("Select all").fetchSemanticsNodes().isNotEmpty()) { "no menu while choosing" }
        app.parley.android.ui.components.Menus.clear(); settle(300)
        androidx.test.espresso.Espresso.pressBack(); settle(900)
        open(d.group)
        key(1098f); shot("thread-menu")
        film("grow", 9, 48) { compose.onAllNodesWithText("More").onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick) }; shot("grow-rest")
        film("grow-close", 7, 40) { app.parley.android.ui.components.Menus.close() }
        compose.runOnUiThread { repo.openRequest.value = null }
        app.parley.android.ui.updates.stickerTray("ink", false) {}; settle(1500); shot("stickers")
        app.parley.android.ui.components.Sheets.clear(); settle(700)
        open(d.mum); compose.onAllNodesWithText("Mum").onFirst().performClick(); settle(1500); shot("info-0")
        for (i in 1..5) { compose.onRoot().performTouchInput { down(androidx.compose.ui.geometry.Offset(center.x, 1900f)); for (k in 1..6) { moveTo(androidx.compose.ui.geometry.Offset(center.x, 1900f - k * 22f)); advanceEventTime(30) }; advanceEventTime(200); up() }; settle(300); shot("info-$i") }
    }

    /** The app on anything bigger or squarer than a phone (Rail.kt): every tab, a page of each, drawers, menus, and the keys pressed where they stand. */
    private fun big() {
        val d = seed(); val repo = ParleyApp.instance.repo
        app(); settle(1500)
        val two = app.parley.android.ui.nav.WindowForm.now.two
        val rail = app.parley.android.ui.nav.WindowForm.now != app.parley.android.ui.nav.Form.Tablet
        fun press(words: String, by: String = "text") { (if (by == "text") compose.onAllNodesWithText(words).onFirst() else compose.onAllNodesWithContentDescription(words, substring = true).onFirst()).performTouchInput { down(center); advanceEventTime(60); up() }; settle(1300) }
        fun tab(name: String) = press(name, "label")
        shot("a-chats")
        press("Mum"); shot("b-chat")
        if (two) { press("Trail crew"); shot("b2-other"); check(compose.onAllNodesWithContentDescription("Back to chats").fetchSemanticsNodes().isEmpty()) { "a back key beside the list" }; press("Mum") }
        press("More options", "label"); shot("c-menu"); compose.runOnUiThread { app.parley.android.ui.components.Menus.close() }; settle(700)
        compose.onAllNodesWithText("Mum").onLast().performTouchInput { down(center); up() }; settle(1500); shot("d-info")
        press("Back", "label"); shot("d2-back")
        check(compose.onAllNodesWithText("Contact info").fetchSemanticsNodes().isEmpty()) { "Back in the strip did nothing" }
        if (!two) press("Back to chats", "label")
        tab("Updates"); shot("e-updates")
        tab("Connect"); shot("f-connect")
        tab("Calls"); shot("g-calls")
        tab("Settings"); shot("h-settings")
        if (size == "side") return
        press("Privacy"); shot("i-privacy")
        if (two) { press("Safety"); shot("i2-safety") }
        tab("Chats"); shot("j-chats-again")
        if (two) check(compose.onAllNodesWithText("Two-step verification", substring = true).fetchSemanticsNodes().isEmpty()) { "a settings page stayed over the chats" }
        tab("Settings"); shot("k-settings-again")
        check(compose.onAllNodesWithText(if (two) "Two-step verification" else "Last seen online", substring = true).fetchSemanticsNodes().isNotEmpty()) { "the page left on Settings was gone" }
        tab("Chats")
        compose.runOnUiThread { app.parley.android.ui.settings.pickLanguage() }; settle(1500); shot("l-drawer"); app.parley.android.ui.components.Sheets.clear(); settle(700)
        press("New chat", "label"); shot("m-newchat"); androidx.test.espresso.Espresso.pressBack(); settle(1200)
        compose.runOnUiThread { dark = true }; settle(1200); open(d.group); shot("n-night")
        tab("Calls"); shot("o-night-calls")
        println("BIG $size ok rail=$rail " + repo.chats.value.size)
    }
    @Config(qualifiers = "w673dp-h841dp-xhdpi") @Test fun bigFold() { size = "fold"; big() }
    @Config(qualifiers = "w841dp-h673dp-xhdpi") @Test fun bigFoldWide() { size = "foldwide"; big() }
    @Config(qualifiers = "w466dp-h620dp-xhdpi") @Test fun bigCover() { size = "cover"; big() }
    @Config(qualifiers = "w1280dp-h800dp-xhdpi") @Test fun bigTablet() { size = "tablet"; big() }
    @Config(qualifiers = "w800dp-h1280dp-xhdpi") @Test fun bigTabletUp() { size = "tabletup"; big() }
    @Config(qualifiers = "w852dp-h393dp-xxhdpi") @Test fun bigSide() { size = "side"; big() }

    /** What was asked for on 26 Dec at night: a page opened again starts at its top, Edit is behind ⋯, the event drawer fits, dark. */
    @Test fun fixes() {
        size = "fx"
        val d = seed(); val repo = ParleyApp.instance.repo
        app()
        fun film(name: String, n: Int = 6, step: Long = 48, go: () -> Unit) { compose.mainClock.autoAdvance = false; go(); for (i in 0 until n) { compose.mainClock.advanceTimeBy(step); shot("$name-$i") }; compose.mainClock.autoAdvance = true; settle(700) }
        fun tap(x: Float, y: Float) { compose.onRoot().performTouchInput { down(androidx.compose.ui.geometry.Offset(x, y)); up() }; settle(1000) }
        fun drag() = compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(center.x, 1900f), androidx.compose.ui.geometry.Offset(center.x, 600f), 300) }
        fun act(words: String) { compose.onAllNodesWithText(words).onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick); settle(1100) }
        val dan = repo.chats.value.first { it.id == d.mum }.otherId!!
        open(d.mum)
        for (night in listOf(false, true)) {
            compose.runOnUiThread { dark = night }; settle(900)
            val n = if (night) "night" else "day"
            app.parley.android.ui.thread.eventSheet(d.mum); settle(1500); shot("$n-event")
            compose.onAllNodesWithText("Ends").onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick); settle(1200); shot("$n-event-ends")
            app.parley.android.ui.components.Sheets.clear(); settle(700)
            app.parley.android.ui.thread.locationSheet(ParleyApp.instance, d.mum); settle(1500); compose.onAllNodesWithText("Live").onFirst().performTouchInput { down(center); up() }; settle(1200); shot("$n-live"); film("$n-place", 5) { act("Until I arrive") }; shot("$n-place-rest")
            app.parley.android.ui.components.Sheets.clear(); settle(700)
        }
        compose.onAllNodesWithText("Mum").onFirst().performClick(); settle(1500); shot("info-night")
        for (i in 1..2) { drag(); settle(700) }; shot("info-far")
        androidx.test.espresso.Espresso.pressBack(); settle(1200)
        compose.onAllNodesWithText("Mum").onFirst().performClick(); settle(1500); shot("info-again")
        compose.onAllNodesWithText("Favourite").onFirst().assertExists()
        tap(1064f, 130f); shot("info-menu")
        act("Edit contact"); shot("edit")
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onFirst().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.SetText) { it(androidx.compose.ui.text.AnnotatedString("Mama")) }; settle(400)
        compose.onAllNodesWithContentDescription("Save").onLast().performClick(); settle(3500); shot("edit-saved")
        check(repo.person(dan)?.name == "Mama") { "the name given wasn't kept: ${repo.person(dan)?.name}" }
        compose.runOnUiThread { repo.openRequest.value = null }
        androidx.test.espresso.Espresso.pressBack(); settle(900); androidx.test.espresso.Espresso.pressBack(); settle(1200)
        for (t in app.parley.android.ui.Tab.entries) { compose.runOnUiThread { app.parley.android.ui.Tabs.current = t }; settle(1800); shot("night-" + t.name) }
        act("Account"); settle(1500); shot("night-account")
    }

    /** Every place words are typed into (components/FieldGlass.kt): at rest, given the cursor, filled in, and refused; day and night. */
    @Test fun fields() {
        size = "fd"
        val d = seed(); val repo = ParleyApp.instance.repo
        app()
        val nav = app.parley.android.ui.nav.Navigator.here!!.get()!!
        fun type(n: Int, words: String) { compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction())[n].performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.SetText) { it(androidx.compose.ui.text.AnnotatedString(words)) }; settle(500) }
        fun wake(n: Int) { compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction())[n].performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.RequestFocus); settle(700) }
        fun call(file: String, name: String, vararg a: Any?) = Class.forName("app.parley.android.ui.$file").declaredMethods.first { it.name == name || it.name.startsWith("$name-") }.apply { isAccessible = true }.invoke(null, *a)
        fun sheet(name: String, first: String? = null, open: () -> Unit) {
            compose.runOnUiThread { open() }; settle(1500); shot(name)
            // The chats' own search is the first field on the screen, under the drawer.
            if (first != null) { type(1, first); wake(1); shot("$name-in") }
            app.parley.android.ui.components.Sheets.clear(); settle(800)
        }
        fun page(name: String, r: app.parley.android.ui.nav.Route, first: String? = null) {
            compose.runOnUiThread { nav.push(r) }; settle(1600); shot(name)
            if (first != null) { type(0, first); wake(0); shot("$name-in") }
            compose.runOnUiThread { nav.pop() }; settle(1300)
        }
        for (night in listOf(false, true)) {
            compose.runOnUiThread { dark = night }; settle(900)
            val n = if (night) "n" else "d"
            sheet("$n-feedback", "The new menus feel great. Could photos open faster?") { app.parley.android.ui.chats.FeedbackSheet.open() }
            sheet("$n-event", "Dinner at ours") { app.parley.android.ui.thread.eventSheet(d.mum) }
            sheet("$n-board", "Tent") { app.parley.android.ui.chats.composeSheet(d.group, "list", null) }
            sheet("$n-hours") { call("settings.BusinessScreenKt", "hoursSheet", null) }
            sheet("$n-rename", "Trail friends") { app.parley.android.ui.chats.textSheet("Name", "Trail", 40) {} }
            sheet("$n-sticker", "Where next?") { app.parley.android.ui.updates.stickerSheet(null, "poll", {}, {}) }
            sheet("$n-family", "123") { app.parley.android.ui.settings.joinSheet(null) }
            sheet("$n-language", "Gu") { app.parley.android.ui.settings.pickLanguage() }
            sheet("$n-bill") { app.parley.android.ui.thread.billSheet(d.group, listOf(repo.chats.value.first { it.id == d.mum }.otherId!!)) }
            page("$n-poll", app.parley.android.ui.nav.Route.NewPoll(d.group), "Where should we go in March?")
            page("$n-contact", app.parley.android.ui.nav.Route.NewContact, "Aunt Rose")
            page("$n-channel", app.parley.android.ui.nav.Route.NewChannel, "Trail notes")
            page("$n-account", app.parley.android.ui.nav.Route.Account)
            compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.Account) }; settle(1500)
            compose.onAllNodesWithText("Current password", substring = true).onFirst().performScrollTo(); settle(700); shot("$n-password")
            compose.runOnUiThread { nav.pop() }; settle(1300)
        }
    }

    /** The app's text size: the slider held and let go keeps what it was let go on, and at the largest and smallest nothing is cut or runs over. */
    @Test fun texts() {
        size = "tx"
        val d = seed(); val repo = ParleyApp.instance.repo
        app()
        val nav = app.parley.android.ui.nav.Navigator.here!!.get()!!
        fun page(name: String, r: app.parley.android.ui.nav.Route) { compose.runOnUiThread { nav.push(r) }; settle(1600); shot(name); compose.runOnUiThread { nav.pop() }; settle(1300) }
        fun sheet(name: String, open: () -> Unit) { compose.runOnUiThread { open() }; settle(1500); shot(name); app.parley.android.ui.components.Sheets.clear(); settle(800) }
        val slider = "App text size"
        compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.Appearance) }; settle(1600); shot("look")
        val names = compose.onAllNodes(androidx.compose.ui.test.SemanticsMatcher.keyIsDefined(androidx.compose.ui.semantics.SemanticsActions.SetProgress)).fetchSemanticsNodes().map { it.config.getOrNull(androidx.compose.ui.semantics.SemanticsProperties.ContentDescription) }
        println("SLIDERS $names")
        val s = compose.onAllNodes(androidx.compose.ui.test.SemanticsMatcher.keyIsDefined(androidx.compose.ui.semantics.SemanticsActions.SetProgress)).onLast()
        s.performScrollTo(); settle(700)
        s.performTouchInput { down(androidx.compose.ui.geometry.Offset(width * 0.42f, height / 2f)); for (i in 1..8) moveBy(androidx.compose.ui.geometry.Offset(width * 0.06f, 0f)) }; settle(700); shot("held")
        val was = s.fetchSemanticsNode().boundsInRoot.top
        s.performTouchInput { up() }; settle(1500); shot("let-go")
        val moved = kotlin.math.abs(s.fetchSemanticsNode().boundsInRoot.top - was)
        println("MOVED $moved"); check(moved < 60f) { "the slider went $moved from under the finger" }
        val kept = repo.settings.value.optDouble("textScale", 1.0)
        println("KEPT $kept")
        check(kept > 1.2) { "the size let go on wasn't kept: $kept" }
        compose.runOnUiThread { nav.pop() }; settle(1500)
        check(repo.settings.value.optDouble("textScale", 1.0) == kept) { "leaving the page lost it" }
        for ((n, k) in listOf("big" to 1.4, "small" to 0.85, "one" to 1.0)) for (night in if (n == "one") listOf(false, true) else listOf(false)) {
            compose.runOnUiThread { dark = night; repo.changeSettings(org.json.JSONObject().put("textScale", k)) }; settle(1500)
            val at = if (night) "$n-night" else n
            shot("$at-chats")
            compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.Thread(d.group)) }; settle(2200); shot("$at-group"); compose.runOnUiThread { nav.pop() }; settle(1300)
            page("$at-info", app.parley.android.ui.nav.Route.GroupInfo(d.group))
            page("$at-look", app.parley.android.ui.nav.Route.Appearance)
            if (n == "one") continue
            page("$at-account", app.parley.android.ui.nav.Route.Account)
            page("$at-poll", app.parley.android.ui.nav.Route.NewPoll(d.group))
            sheet("$at-event") { app.parley.android.ui.thread.eventSheet(d.mum) }
            for (tab in listOf(app.parley.android.ui.Tab.Updates, app.parley.android.ui.Tab.Calls, app.parley.android.ui.Tab.Settings)) { compose.runOnUiThread { app.parley.android.ui.Tabs.current = tab }; settle(1800); shot("$at-${tab.name}") }
            compose.runOnUiThread { app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats }; settle(1200)
        }
    }

    /** Every way a menu comes up, by day and night: from a key, a row, a message (with its reactions), a short choice, a picker; caught on the way out of the key too. */
    @Test fun menus() {
        size = "mn"
        val d = seed(); app()
        val nav = app.parley.android.ui.nav.Navigator.here!!.get()!!
        val M = app.parley.android.ui.components.Menus
        fun up(name: String, open: () -> Unit) {
            open(); settle(1300)
            check(M.up || app.parley.android.ui.components.Popovers.up) { "no menu: $name" }
            check(!app.parley.android.ui.components.Sheets.open) { "a drawer came up: $name" }
            shot((if (dark) "n-" else "d-") + name)
            compose.runOnUiThread { M.close(); app.parley.android.ui.components.Popovers.close() }
            var n = 0; while (M.up && n < 12) { androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications(); org.robolectric.shadows.ShadowLooper.idleMainLooper(); settle(200); n++ }; println("GONE $name after ${n * 200} leaving ${M.leaving}")
            check(!M.up) { "it didn't go: $name" }
        }
        val chat = app.parley.android.ParleyApp.instance.repo.chats.value.first { it.id == d.mum }
        for (night in listOf(false, true)) {
            compose.runOnUiThread { dark = night }; settle(900)
            up("chats") { compose.onAllNodesWithContentDescription("More").onFirst().performClick() }
            if (!night) {
                compose.mainClock.autoAdvance = false
                compose.onAllNodesWithContentDescription("More").onFirst().performClick()
                for (i in 0..13) { compose.mainClock.advanceTimeBy(32); Thread.sleep(6); shot("film-%02d".format(i)) }
                settle(900); compose.runOnUiThread { M.close() }
                for (i in 0..11) { compose.mainClock.advanceTimeBy(32); Thread.sleep(6); shot("film-x%02d".format(i)) }
                settle(1200)
            }
            up("mute") { compose.runOnUiThread { app.parley.android.ui.chats.askMute(chat) } }
            up("timer") { compose.runOnUiThread { app.parley.android.ui.chats.DisappearingSheet.open(chat) } }
            compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.Thread(d.mum)) }; settle(2200)
            up("thread") { compose.onAllNodesWithContentDescription("More options").onLast().performClick() }
            up("message") { compose.runOnUiThread { M.show(app.parley.android.ui.components.MenuSpec(listOf("Reply" to app.parley.android.ui.icons.Lucide.reply, "Copy" to app.parley.android.ui.icons.Lucide.copy, "Delete" to app.parley.android.ui.icons.Lucide.trash2).map { (n, i) -> app.parley.android.ui.components.MenuItem(n, n, i, danger = n == "Delete", divider = n == "Delete") {} }, anchor = androidx.compose.ui.geometry.Rect(40f, 900f, 700f, 1050f), fromStart = true, top = { app.parley.android.ui.thread.ReactionBar(null, {}) {} })) } }
            compose.runOnUiThread { nav.pop() }; settle(1300)
        }
    }

    @Test fun cardsPhone() { size = "phone"; cards() }
    @Config(qualifiers = "w1280dp-h800dp-xhdpi")
    @Test fun cardsTab10() { size = "tab10"; cards() }
    @Config(qualifiers = "w960dp-h600dp-xhdpi")
    @Test fun cardsTab7() { size = "tab7"; cards() }

    @Test fun oncePhone() { size = "phone"; once() }

    @Test fun planPhone() { size = "phone"; plan() }
    @Config(qualifiers = "w1280dp-h800dp-xhdpi")
    @Test fun planTab10() { size = "tab10"; plan() }
    @Config(qualifiers = "w960dp-h600dp-xhdpi")
    @Test fun planTab7() { size = "tab7"; plan() }

    @Test fun momentPhone() { size = "phone"; moment() }
    @Config(qualifiers = "w1280dp-h800dp-xhdpi")
    @Test fun momentTab10() { size = "tab10"; moment() }
    @Config(qualifiers = "w960dp-h600dp-xhdpi")
    @Test fun momentTab7() { size = "tab7"; moment() }

    @Test fun phone() { size = "phone"; story() }

    @Config(qualifiers = "w1280dp-h800dp-xhdpi")
    @Test fun tablet10() { size = "tab10"; story() }

    @Config(qualifiers = "w960dp-h600dp-xhdpi")
    @Test fun tablet7() { size = "tab7"; story() }
}
