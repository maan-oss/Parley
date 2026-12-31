package app.parley.android

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.data.PdfPages
import app.parley.android.data.t
import app.parley.android.ui.AppRoot
import app.parley.android.ui.Tab
import app.parley.android.ui.Tabs
import app.parley.android.ui.theme.ParleyTheme
import com.github.takahirom.roborazzi.captureRoboImage
import kotlinx.coroutines.runBlocking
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

/** Ask your PDFs in the app (ai/PdfAsk.kt, ai/PdfAnswer.kt, ui/pdf/PdfScreen.kt): PDFs a friend sent, asked about with no model here. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class PdfShots {
    @get:Rule val compose = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"
    private val repo get() = ParleyApp.instance.repo
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { shot("fail-${d.methodName}") } }
    }
    private fun settle(ms: Int = 1000) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(8) }
    private fun shot(name: String) = compose.onRoot().captureRoboImage("$shots/pdf-$name.png")
    private fun waitFor(what: String, ok: () -> Boolean) { var n = 0; while (!ok()) { if (n++ > 300) error("never: $what"); settle(100) } }
    private fun friend(name: String): Engine {
        val e = Engine(File.createTempFile("friend", "").apply { delete(); mkdirs() }.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); e.start() }
        return e
    }
    /** Android's PdfRenderer isn't here: poppler draws in its place. */
    private class Poppler(private val f: File) : PdfPages.Pages {
        private fun run(vararg a: String) = ProcessBuilder(*a).redirectErrorStream(true).start().let { p -> p.inputStream.readBytes().also { p.waitFor() } }
        override val sizes = Regex("Page +\\d+ size: +([\\d.]+) x ([\\d.]+)").findAll(String(run("pdfinfo", "-f", "1", "-l", "99", f.path))).map { it.groupValues[1].toDouble().toInt() to it.groupValues[2].toDouble().toInt() }.toList()
        override fun draw(page: Int, wide: Int, tall: Int): android.graphics.Bitmap {
            val out = File.createTempFile("page", "")
            run("pdftoppm", "-png", "-singlefile", "-f", "${page + 1}", "-l", "${page + 1}", "-scale-to-x", "$wide", "-scale-to-y", "$tall", f.path, out.path)
            return android.graphics.BitmapFactory.decodeFile("${out.path}.png").also { File("${out.path}.png").delete(); out.delete() }
        }
        override fun close() {}
    }
    private fun click(n: SemanticsNodeInteraction) = n.performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
    private fun there(tag: String) = compose.onAllNodesWithTag(tag).fetchSemanticsNodes().size
    private fun says(tag: String) = compose.onAllNodesWithTag(tag).fetchSemanticsNodes().last().config[androidx.compose.ui.semantics.SemanticsProperties.Text].joinToString("") { it.text }

    @Test fun asks() {
        PdfPages.stand = { f -> Poppler(f).also { require(it.sizes.isNotEmpty()) } }
        Tabs.current = Tab.Chats; Tabs.opened.clear(); Tabs.opened.add(Tab.Chats)
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val f = friend("Ravi Kumar"); val chat = runBlocking { f.openDirect(me) }; f.sendText(chat, "Everything for the house", null); Thread.sleep(800)
        runBlocking { repo.engine.openDirect(f.me()!!.id); repo.refresh() }
        val dir = File("/home/claude/parley/native/pdf/samples")
        val names = listOf("School newsletter", "Flight to Ahmedabad", "Electricity bill December", "Lease - 14 Banksia St")
        for (n in names) { val file = File(dir, "$n.pdf"); f.sendFile(chat, "document", file.path, "application/pdf", org.json.JSONObject().put("name", "$n.pdf").put("size", file.length()).toString(), "", null, null, ""); Thread.sleep(1500) }
        app.parley.android.ai.AiChatStore.clear()
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        waitFor("the PDFs are here") { repo.engine.shared(chat, "docs").size == names.size }
        lateinit var nav: app.parley.android.ui.nav.Navigator
        waitFor("a way about") { runCatching { nav = app.parley.android.ui.nav.Navigator.here!!.get()!!; true }.getOrDefault(false) }
        compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.ParleyAi) }
        settle(2500); shot("0-roaming")
        // Roaming: nothing is fetched unasked. Asked to, it looks in them all.
        compose.onNodeWithContentDescription(t("thread.ai.placeholder")).performTextReplacement("how much is year 4 camp"); settle(200)
        click(compose.onNodeWithContentDescription(t("thread.composer.send")))
        val more = t("thread.ai.pdfMore", "count" to "4")
        waitFor("it offers to look in them") { compose.onAllNodesWithText(more).fetchSemanticsNodes().isNotEmpty() }; settle(600); shot("0-more")
        assertTrue("nothing was fetched", File(ParleyApp.instance.cacheDir, "docs").walk().none { it.isFile })
        click(compose.onNodeWithText(more)); waitFor("it is found") { there("pdf-found") > 0 }; settle(4500)
        assertEquals("$310", says("pdf-answer")); shot("0-found")
        app.parley.android.ai.AiChatStore.clear()
        val cm = compose.activity.getSystemService(android.net.ConnectivityManager::class.java)
        val caps = org.robolectric.shadows.ShadowNetworkCapabilities.newInstance()
        org.robolectric.Shadows.shadowOf(caps).addTransportType(android.net.NetworkCapabilities.TRANSPORT_WIFI)
        org.robolectric.Shadows.shadowOf(cm).setNetworkCapabilities(cm.activeNetwork, caps)
        compose.runOnUiThread { nav.pop() }; settle(1200)
        compose.runOnUiThread { nav.push(app.parley.android.ui.nav.Route.ParleyAi) }
        waitFor("the hand of PDFs") { compose.onAllNodesWithText(t("thread.ai.pdfHint")).fetchSemanticsNodes().isNotEmpty() }
        settle(1500); shot("1-welcome")

        fun ask(q: String, frames: String? = null) {
            val before = there("pdf-found")
            compose.onNodeWithContentDescription(t("thread.ai.placeholder")).performTextReplacement(q); settle(200)
            if (frames != null) compose.mainClock.autoAdvance = false
            click(compose.onNodeWithContentDescription(t("thread.composer.send")))
            if (frames != null) {
                waitFor("it looks") { there("pdf-looking") > 0 }
                settle(400); shot("$frames-0")
                waitFor("it is found") { there("pdf-found") > before }
                for (i in 1..9) { shot("$frames-$i"); settle(200) }
                compose.mainClock.autoAdvance = true
            }
            settle(3500)
        }
        ask("When is the rent due?", "2-rent")
        assertEquals("Every second Friday", says("pdf-answer")); shot("3-rent")
        ask("how much is the electricity bill")
        assertEquals("$286.40", says("pdf-answer")); shot("4-bill")
        ask("what time does the flight leave Sydney")
        assertEquals("10:35", says("pdf-answer")); shot("5-flight")
        ask("can I have a dog in the house?")
        println("ROWS3 " + app.parley.android.ai.AiChatStore.turns.value.takeLast(2).map { it.text + "|" + it.pdfs.size + "|" + it.more }); shot("6-dog")
        assertTrue(says("pdf-answer").startsWith("One cat or one dog")); shot("6-dog")
        ask("when does my passport expire")
        compose.onNodeWithText(t("thread.ai.notFound")).assertExists(); shot("7-none")
        ask("how much is the bond")
        assertEquals("$2,560", says("pdf-answer"))

        // Into the PDF, at the place; and asked there.
        click(compose.onAllNodesWithTag("pdf-found").onLast()); waitFor("the pages") { there("pdf-pages") > 0 }
        settle(2600); shot("8-reader")
        click(compose.onNodeWithTag("pdf-ask")); settle(900); shot("9-asking")
        compose.onNodeWithContentDescription(t("thread.pdf.ask")).performTextReplacement("how much notice to leave"); settle(300)
        compose.onNodeWithContentDescription(t("thread.pdf.ask")).performImeAction()
        waitFor("it says") { there("pdf-said") > 0 }; settle(2600)
        compose.onNodeWithText("14 days").assertExists(); compose.onNodeWithText("Page 3 of 3").assertExists(); shot("10-asked")
        click(compose.onNodeWithContentDescription(t("common.close"))); settle(800)
        val pages = compose.onNodeWithTag("pdf-pages")
        pages.performTouchInput { doubleClick() }; settle(700)
        pages.performTouchInput { swipeDown() }; settle(1500); shot("11-back")
        app.parley.android.ai.AiChatStore.clear()
        PdfPages.stand = null
    }
}
