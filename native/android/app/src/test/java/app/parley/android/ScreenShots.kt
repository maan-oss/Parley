package app.parley.android

import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.longClick
import androidx.test.ext.junit.runners.AndroidJUnit4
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
import uniffi.parley_core.EngineEvent
import uniffi.parley_core.EngineListener
import java.io.File
import java.util.UUID

/**
 * The real screens, drawn by Robolectric from the real engine against a local Parley server: a fresh account, with friends who
 * write to it from engines of their own. Pictures go to native/shots/.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class ScreenShots {
    @get:Rule val compose = createComposeRule()

    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"

    private fun shot(name: String) {
        compose.waitForIdle()
        compose.onRoot().captureRoboImage("$shots/$name.png")
    }

    private fun friend(name: String): Engine {
        val dir = File.createTempFile("friend", "").apply { delete(); mkdirs() }
        val e = Engine(dir.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking {
            e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(5), "correct horse battery", "", "1992-03-04", "AU", "en", null)
            e.start()
        }
        return e
    }

    private fun waitFor(what: String, check: () -> Boolean) {
        val until = System.currentTimeMillis() + 20_000
        while (System.currentTimeMillis() < until) {
            if (check()) return
            Thread.sleep(50)
        }
        error("timed out: $what")
    }

    @Test
    fun signedOut() {
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        shot("01-welcome")
        compose.onNodeWithText("Sign in").performClick()
        shot("02-sign-in")
    }

    @Test
    fun signedIn() {
        val repo = ParleyApp.instance.repo
        val handle = "maya" + UUID.randomUUID().toString().take(6)
        runBlocking { repo.signUp("Maya Fernandes", handle, "correct horse battery", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat1 = runBlocking { ravi.openDirect(me) }
        for (t in listOf("Hey Maya! Are we still on for Saturday?", "I booked the table at Harbour Kitchen for 7.", "Bring Leo if he's free")) ravi.sendText(chat1, t, null)
        val ana = friend("Ana Silva")
        val chat2 = runBlocking { ana.openDirect(me) }
        ana.sendText(chat2, "The photos from the beach came out so well", null)
        val tom = friend("Tom Becker")
        val chat3 = runBlocking { tom.openDirect(me) }
        tom.sendText(chat3, "Sent you the invoice, no rush", null)
        waitFor("three chats with their messages") {
            runBlocking { repo.refresh() }
            repo.engine.chats().count { it.preview?.waiting == false } >= 3
        }
        // Maya answers Ravi, and Ravi reacts.
        val sent = repo.send(chat1, "Yes! Can't wait. I'll ask Leo tonight", null)!!
        waitFor("Ravi reads Maya") { ravi.messages(chat1, null, 50).any { it.body.startsWith("Yes!") } }
        ravi.react(sent, "❤️")
        ravi.sendText(chat1, "Perfect. See you there", sent)
        waitFor("the reply and reaction") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat1, null, 50).let { ms -> ms.any { it.body == "Perfect. See you there" } && ms.any { it.id == sent && it.reactions.isNotEmpty() } }
        }
        // A photo from Ana, sealed and uploaded by her engine.
        val bmp = android.graphics.Bitmap.createBitmap(900, 600, android.graphics.Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(bmp).apply {
            drawColor(android.graphics.Color.rgb(36, 110, 170))
            val p = android.graphics.Paint().apply { color = android.graphics.Color.rgb(250, 196, 70); strokeWidth = 18f }
            for (k in 0 until 900 step 60) drawLine(k.toFloat(), 0f, (900 - k).toFloat(), 600f, p)
        }
        val out = java.io.ByteArrayOutputStream()
        bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, out)
        ana.sendPhoto(chat2, out.toByteArray(), "image/jpeg", 900, 600, app.parley.android.data.Photos.thumbOf(bmp), "Sunset at Bondi", null)
        waitFor("Ana's photo") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat2, null, 50).any { it.kind == "image" && !it.waiting }
        }
        ravi.typing(chat1, "typing")
        Thread.sleep(600)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        shot("03-chats")
        compose.onNodeWithText("Ravi Kumar").performClick()
        shot("04-thread")
        compose.onNodeWithText("Bring Leo if he's free", substring = true).performTouchInput { longClick() }
        shot("04b-menu")
    }

    @Test
    fun photoAndSheet() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Noor Haddad", "noor" + UUID.randomUUID().toString().take(6), "correct horse battery", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ana = friend("Ana Silva")
        val chat = runBlocking { ana.openDirect(me) }
        val bmp = android.graphics.Bitmap.createBitmap(900, 600, android.graphics.Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(bmp).apply {
            drawColor(android.graphics.Color.rgb(36, 110, 170))
            val p = android.graphics.Paint().apply { color = android.graphics.Color.rgb(250, 196, 70); strokeWidth = 18f }
            for (k in 0 until 900 step 60) drawLine(k.toFloat(), 0f, (900 - k).toFloat(), 600f, p)
        }
        val out = java.io.ByteArrayOutputStream()
        bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, out)
        ana.sendText(chat, "Look at this sky", null)
        ana.sendPhoto(chat, out.toByteArray(), "image/jpeg", 900, 600, app.parley.android.data.Photos.thumbOf(bmp), "Sunset at Bondi", null)
        waitFor("the photo") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 50).any { it.kind == "image" && !it.waiting }
        }
        // The picture itself, opened ahead so the shot shows it.
        val src = repo.engine.messages(chat, null, 50).first { it.kind == "image" }.media.first().src
        runBlocking { repo.picture(src) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ana Silva").performTouchInput { longClick() }
        shot("12-chat-actions")
        compose.onNodeWithText("Cancel").performClick()
        compose.mainClock.advanceTimeBy(600)
        compose.waitForIdle()
        compose.onAllNodesWithText("Ana Silva").onFirst().performClick()
        shot("13-photo")
    }

    @Test
    fun tabsAndDark() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Leo Park", "leo" + UUID.randomUUID().toString().take(6), "correct horse battery", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val zoe = friend("Zoe Adams")
        val chat = runBlocking { zoe.openDirect(me) }
        zoe.sendText(chat, "Did you see the game last night?", null)
        waitFor("Zoe's message") {
            runBlocking { repo.refresh() }
            repo.engine.chats().any { it.preview?.waiting == false }
        }
        compose.setContent { ParleyTheme(true) { AppRoot() } }
        shot("05-chats-dark")
        compose.onNodeWithText("Zoe Adams").performClick()
        shot("06-thread-dark")
    }

    @Test
    fun tabs() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Iris Chen", "iris" + UUID.randomUUID().toString().take(6), "correct horse battery", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        shot("07-chats-empty")
        compose.onNodeWithText("Updates").performClick()
        shot("08-updates")
        compose.onNodeWithText("Connect").performClick()
        shot("09-connect")
        compose.onNodeWithText("Calls").performClick()
        shot("10-calls")
        compose.onNodeWithText("Settings").performClick()
        shot("11-settings")
    }
}
