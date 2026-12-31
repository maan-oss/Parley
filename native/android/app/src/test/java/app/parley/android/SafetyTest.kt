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

/** What keeps the app safe, tried for real: a server that lies about someone's keys (/tmp/liar.mjs on 3101), and the files it leaves on the phone. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class SafetyTest {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val repo get() = ParleyApp.instance.repo
    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
    private fun shot(name: String) = compose.onAllNodes(isRoot()).onLast().captureRoboImage("$shots/sf-$name.png")
    private fun place() = File.createTempFile("friend", "").apply { delete(); mkdirs() }
    private fun Engine.join(name: String): Pair<String, String> { val h = name.lowercase() + UUID.randomUUID().toString().take(8); setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} }); runBlocking { signUp(name, h, "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); start() }; return h to "Correct horse 7 battery!" }

    @Test fun aLyingServerIsFound() {
        val lie = File("/tmp/lie").apply { delete() }
        try {
            val tom = Engine(place().absolutePath, "http://localhost:3100").apply { join("Tom") }
            val dir = place(); val key = ByteArray(32) { it.toByte() }
            val me = Engine.withKey(dir.absolutePath, "http://localhost:3101", key); val (handle, word) = me.join("Maya")
            val id = tom.me()!!.id
            // Keys are only told to people who share a chat.
            val chat = runBlocking { me.openDirect(id) }
            // Tom's phone puts its keys up as it starts.
            var first: Long? = null; for (n in 0..40) { first = runBlocking { me.directoryCheck(id) }; if (first != null) break; Thread.sleep(250) }
            assert(first!! > 0) { "an honest server's keys are found" }
            org.junit.Assert.assertNull(runBlocking { me.directoryAudit() })
            lie.writeText("keys")
            org.junit.Assert.assertEquals("swapped keys are caught", 0L, runBlocking { me.directoryCheck(id) })
            lie.delete()
            assert(runBlocking { me.directoryCheck(id) }!! > 0)
            // A second device on the account that the account's own list leaves out.
            Engine(place().absolutePath, "http://localhost:3100").apply { setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} }); runBlocking { signIn(handle, word, null, null); start() } }
            lie.writeText("ghost")
            var told: String? = null; for (n in 0..40) { told = runBlocking { me.directoryAudit() }; if (told != null) break; Thread.sleep(250) }
            org.junit.Assert.assertEquals("unknownDevice", told)
            org.junit.Assert.assertNull("and said once", runBlocking { me.directoryAudit() })
            lie.delete()

            // Nothing of it can be read off the phone's disk.
            me.sendText(chat, "meet me at the harbour", null)
            Thread.sleep(1500)
            val disk = dir.walkTopDown().filter { it.isFile }.map { it.readBytes().toString(Charsets.ISO_8859_1) }.joinToString("")
            for (words in listOf("harbour", "SQLite format", handle, "pickle")) assert(!disk.contains(words)) { "found on the disk: $words" }
            me.destroy()
            val again = Engine.withKey(dir.absolutePath, "http://localhost:3101", key)
            assert(again.signedIn() && again.messages(chat, null, 20).any { it.body == "meet me at the harbour" })
        } finally { lie.delete() }
    }

    @Test fun safetyPage() {
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val tom = Engine(place().absolutePath, "http://localhost:3100").apply { join("Tom") }
        runBlocking { repo.engine.openDirect(tom.me()!!.id) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }; compose.waitForIdle()
        compose.runOnUiThread { repo.openPage.value = Route.SafetyNumber(tom.me()!!.id) }
        settle(3500); shot("safety")
        compose.onAllNodesWithTag("directory-ok").onLast().assertExists()
        // Camera said no to: what to do about it.
        org.robolectric.Shadows.shadowOf(ParleyApp.instance).denyPermissions(android.Manifest.permission.CAMERA)
        app.parley.android.home.HomePhotos.add(tom.me()!!.id)
        compose.runOnUiThread { repo.openPage.value = Route.HomeCamera() }; settle(2500); shot("camera")
    }
}
