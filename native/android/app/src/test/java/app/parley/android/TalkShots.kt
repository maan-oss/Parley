package app.parley.android

import android.graphics.BitmapFactory
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.data.Aac
import app.parley.android.data.NoteTake
import app.parley.android.data.VoiceTake
import app.parley.android.data.t
import app.parley.android.ui.AppRoot
import app.parley.android.ui.components.Menus
import app.parley.android.ui.theme.ParleyTheme
import app.parley.android.ui.thread.Moments
import app.parley.android.ui.thread.RecPhase
import app.parley.android.ui.thread.RecordState
import com.github.takahirom.roborazzi.captureRoboImage
import kotlinx.coroutines.runBlocking
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import uniffi.parley_core.Engine
import uniffi.parley_core.EngineEvent
import uniffi.parley_core.EngineListener
import uniffi.parley_core.MessageRow
import java.io.File
import java.util.UUID

/** Saying things: the key held, slid away and locked, a voice and a round video paused, cut, gone on with and sent, the send key held, and Undo. With someone at the other end. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class TalkShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() { override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } } }

    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    /** As settle, in the clock's own time: what is recorded is as long as it takes. */
    private fun live(ms: Int) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(java.time.Duration.ofMillis(50).toMillis(), java.util.concurrent.TimeUnit.MILLISECONDS); compose.mainClock.advanceTimeBy(50); Thread.sleep(50) }
    private fun shot(name: String) = compose.onAllNodes(isRoot()).onLast().captureRoboImage("$shots/talk-$name.png")
    private fun waitFor(what: String, ok: () -> Boolean) { var n = 0; while (!ok()) { if (n++ > 200) error("never: $what"); settle(100) } }
    private fun tap(n: SemanticsNodeInteraction) { n.performTouchInput { down(center); advanceEventTime(40); up() }; settle(700) }
    private fun said(w: String) = compose.onAllNodesWithContentDescription(w).onLast()
    private fun res(name: String) = File(javaClass.classLoader!!.getResource(name)!!.toURI())
    private fun friend(name: String): Engine {
        val e = Engine(File.createTempFile("friend", "").apply { delete(); mkdirs() }.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); e.start() }
        return e
    }
    private lateinit var pal: Engine
    private lateinit var chat: String
    private val rs get() = RecordState.of(chat)
    private fun last(e: Engine = repo.engine): MessageRow? = e.messages(chat, null, 50).lastOrNull { it.kind != "system" }

    @androidx.compose.runtime.Composable private fun Dressed() {
        val s by repo.settings.collectAsState()
        ParleyTheme(s.optString("theme", "light") == "dark") { app.parley.android.ui.theme.RevealHost { AppRoot() } }
    }

    private fun begin(dark: Boolean = false) {
        VoiceTake.pretend = res("voice/a.aac")
        NoteTake.pretend = BitmapFactory.decodeFile(res("vframe3.png").path)
        NoteTake.pretendClip = res("voice/a.aac")
        org.robolectric.Shadows.shadowOf(ParleyApp.instance).grantPermissions(android.Manifest.permission.RECORD_AUDIO, android.Manifest.permission.CAMERA)
        app.parley.android.ui.chats.BoardOverlay.close();
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        if (dark) repo.changeSettings(JSONObject().put("theme", "dark"))
        pal = friend("Hitarth Shah")
        chat = runBlocking { repo.engine.openDirect(pal.me()!!.id) }
        repo.engine.sendText(chat, "Are you on your way?", null)
        waitFor("hello") { pal.messages(chat, null, 5).isNotEmpty() }
        pal.sendText(chat, "Nearly there, five minutes", null)
        waitFor("answer") { repo.engine.messages(chat, null, 9).size > 1 }
        compose.setContent { Dressed() }; compose.waitForIdle(); settle(600)
        compose.mainClock.autoAdvance = false
        compose.runOnUiThread { repo.openRequest.value = chat }
        settle(2200)
    }

    @Test fun aac() {
        val a = Aac.read(res("voice/a.aac").readBytes())!!; val b = Aac.read(res("voice/b.aac").readBytes())!!
        assertEquals(3.0, a.seconds, 0.1)
        val both = Aac.Track(a.frames + b.frames, a.profile, a.rateIndex, a.channels)
        File(shots).mkdirs()
        File(shots, "talk-joined.m4a").writeBytes(Aac.m4a(both))
        File(shots, "talk-cut.m4a").writeBytes(Aac.m4a(Aac.cut(both, 2.5, 4.0)))
        // Cut off anywhere, it still reads up to there.
        val bytes = res("voice/a.aac").readBytes()
        assertTrue(Aac.read(bytes.copyOf(bytes.size - 77))!!.frames.size >= a.frames.size - 2)
        assertEquals(a.frames.size, Aac.read(Aac.adts(a))!!.frames.size)
    }

    @Test fun voice() = voiceWalk(false)
    @Test fun voiceNight() = voiceWalk(true)
    private fun voiceWalk(dark: Boolean) {
        val d = if (dark) "dark-" else ""
        begin(dark)
        shot("${d}rest")
        val key = t("thread.voice.record")
        // A tap turns it to the camera, and back.
        tap(said(key)); shot("${d}tapped"); assertTrue(rs.note)
        tap(said(t("thread.videoNote.record"))); assertFalse(rs.note)
        settle(2200)
        // Held, it records; let go, it is sent.
        val count = repo.engine.messages(chat, null, 50).size
        said(key).performTouchInput { down(center) }
        live(1300); shot("${d}held")
        assertEquals(RecPhase.Held, rs.phase)
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { moveBy(Offset(-150f, 0f)) }
        live(200); shot("${d}sliding")
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { moveBy(Offset(150f, -150f)) }
        live(200); shot("${d}locking")
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { moveBy(Offset(0f, 150f)); up() }
        waitFor("sent") { last()?.kind == "voice" }
        settle(900); shot("${d}sent")
        assertEquals(count + 1, repo.engine.messages(chat, null, 50).size)
        waitFor("it got there") { last(pal)?.kind == "voice" }
        // Undo: gone from both, and nothing left in its place.
        tap(said(t("settings.chats.undoSend")))
        waitFor("gone here") { last()?.kind != "voice" }
        waitFor("gone there") { pal.messages(chat, null, 50).none { it.kind == "voice" || it.deleted } }
        // Slid all the way, it is dropped.
        said(key).performTouchInput { down(center) }; live(900)
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { moveBy(Offset(-500f, 0f)) }
        live(300); assertEquals(RecPhase.Idle, rs.phase)
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { up() }; settle(600)
        assertEquals(count, repo.engine.messages(chat, null, 50).size)
        // Slid up, it locks; paused, it is heard and cut; gone on with; and sent to be opened once.
        said(key).performTouchInput { down(center) }; live(900)
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { moveBy(Offset(0f, -400f)) }; live(100)
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { up() }
        live(1200); assertEquals(RecPhase.Locked, rs.phase); shot("${d}locked")
        tap(said(t("thread.voice.pauseRecording"))); settle(600); assertEquals(RecPhase.Review, rs.phase); shot("${d}review")
        compose.runOnUiThread { rs.from = 0.22f; rs.to = 0.8f }; settle(300); shot("${d}cut")
        tap(said(t("thread.voice.keepRecording"))); live(700); assertEquals(RecPhase.Locked, rs.phase)
        tap(said(t("thread.voice.pauseRecording"))); settle(500)
        tap(said(t("media.viewOnce.title"))); settle(300); shot("${d}once")
        tap(said(t("thread.composer.send")))
        waitFor("once sent") { last()?.viewOnce == true }
        settle(900); shot("${d}once-sent")
        waitFor("once there") { last(pal)?.viewOnce == true }
        val got = last(pal)!!
        assertFalse("nothing of it shows before it is opened", got.metaJson.contains("wave"))
        val bytes = runBlocking { pal.openViewOnce(got.id) }
        assertTrue(bytes.size > 1000)
        File(shots, "talk-once.m4a").writeBytes(bytes)
        assertTrue("only once", runCatching { runBlocking { pal.openViewOnce(got.id) } }.isFailure)
    }

    @Test fun kept() {
        begin()
        said(t("thread.voice.record")).performTouchInput { down(center) }; live(1500)
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { moveBy(Offset(0f, -400f)) }; live(100)
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { up() }; live(300)
        // Out of the chat while it records, and in again.
        compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.pop() }; settle(1500)
        assertEquals(RecPhase.Idle, rs.phase)
        compose.runOnUiThread { repo.openRequest.value = chat }; settle(2200); shot("kept")
        assertEquals(RecPhase.Review, rs.phase)
        tap(said(t("thread.composer.send")))
        waitFor("sent") { last()?.kind == "voice" }
        assertTrue(JSONObject(last()!!.metaJson).getDouble("duration") > 1.0)
    }

    @Test fun note() = noteWalk(false)
    @Test fun noteNight() = noteWalk(true)
    private fun noteWalk(dark: Boolean) {
        val d = if (dark) "dark-" else ""
        begin(dark)
        tap(said(t("thread.voice.record"))); settle(2000)
        said(t("thread.videoNote.record")).performTouchInput { down(center) }
        live(1400); shot("${d}note-held")
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { moveBy(Offset(0f, -400f)) }; live(100)
        compose.onAllNodes(isRoot()).onFirst().performTouchInput { up() }; live(900); shot("${d}note-locked")
        tap(said(t("thread.videoNote.both"))); live(300); shot("${d}note-both")
        tap(said(t("thread.videoNote.light"))); live(600); shot("${d}note-light")
        tap(said(t("thread.voice.pauseRecording"))); settle(900); shot("${d}note-review")
        assertEquals(RecPhase.Review, rs.phase)
        tap(said(t("thread.composer.send")))
        waitFor("sent") { last()?.kind == "video" }
        settle(1200); shot("${d}note-sent")
        assertTrue(last()!!.metaJson.contains("\"videoNote\":true"))
        waitFor("there") { last(pal)?.kind == "video" }
        compose.runOnUiThread { rs.note = false }
    }

    /** Two said one after the other: played in the chat, out of it, and answered part way. */
    @Test fun playing() {
        begin()
        val m4a = Aac.m4a(Aac.read(res("voice/a.aac").readBytes())!!)
        val meta = JSONObject().put("duration", 3).put("wave", org.json.JSONArray(List(30) { 0.2 + 0.7 * Math.abs(Math.sin(it * 0.6)) })).toString()
        pal.sendMedia(chat, "voice", m4a, "audio/mp4", meta, "", null); pal.sendMedia(chat, "voice", m4a, "audio/mp4", meta, "", null)
        waitFor("both") { repo.engine.messages(chat, null, 50).count { it.kind == "voice" } == 2 }
        val (a, b) = repo.engine.messages(chat, null, 50).filter { it.kind == "voice" }
        val p = app.parley.android.data.VoicePlayer
        assertEquals("the next said", b.id, p.nextAfter(repo.engine.messages(chat, null, 50), a.id)?.id)
        assertNull("and no further", p.nextAfter(repo.engine.messages(chat, null, 50), b.id))
        compose.runOnUiThread { p.toggle(a) }
        waitFor("playing") { p.now.value?.playing == true }
        settle(400); shot("playing")
        compose.runOnUiThread { app.parley.android.ui.nav.Navigator.here!!.get()!!.pop() }; settle(1500); shot("mini")
        assertTrue(p.now.value != null)
        tap(said(t("common.close"))); assertNull(p.now.value); settle(600); shot("mini-gone")
    }

    @Test fun sending() {
        begin()
        compose.onNode(hasSetTextAction()).performTextInput("Save me a seat by the window"); settle(700)
        said(t("thread.composer.send")).performTouchInput { down(center) }; live(700)
        shot("send-menu")
        said(t("thread.composer.send")).performTouchInput { up() }
        assertTrue(Menus.up)
        tap(compose.onAllNodesWithText(t("thread.send.silent")).onLast())
        waitFor("quiet") { last()?.body == "Save me a seat by the window" }
        settle(700); shot("quiet-sent")
        waitFor("quiet there") { last(pal)?.body == "Save me a seat by the window" }
        assertTrue(last(pal)!!.metaJson.contains("\"silent\":true"))
        // Taken back, the words are in the box again.
        tap(said(t("settings.chats.undoSend"))); waitFor("back") { compose.onAllNodes(hasSetTextAction() and hasText("Save me a seat by the window")).fetchSemanticsNodes().isNotEmpty() }
        waitFor("gone there") { pal.messages(chat, null, 50).none { it.body.startsWith("Save me") || it.deleted } }
        // An answer to a moment of a voice message.
        pal.sendMedia(chat, "voice", Aac.m4a(Aac.read(res("voice/a.aac").readBytes())!!), "audio/mp4", JSONObject().put("duration", 63).put("wave", org.json.JSONArray(List(30) { 0.2 + 0.7 * Math.abs(Math.sin(it * 0.6)) })).toString(), "", null)
        waitFor("voice here") { last()?.kind == "voice" }
        val v = last()!!
        repo.send(chat, "Wait, which street?", v.id, moment = 42)
        waitFor("answer there") { last(pal)?.let { Moments.of(it.metaJson) } == 42 }
        settle(1200); shot("moment")
        assertNotNull(last(pal)!!.reply); assertNull(Moments.take(chat))
    }
}
