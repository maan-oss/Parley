package app.parley.android

import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.ui.AppRoot
import app.parley.android.ui.theme.ParleyTheme
import app.parley.android.ui.theme.PlusColours
import app.parley.android.ui.theme.RevealHost
import com.github.takahirom.roborazzi.captureRoboImage
import kotlinx.coroutines.async
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import java.util.UUID

/** Settings, watched as it moves: every frame of the photo melting, the theme switches, the status picker, the code, the drawers. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class SettingsScreenShots {
    @get:Rule val compose = createComposeRule()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"

    @org.junit.Before
    fun onSettings() {
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Settings
        app.parley.android.ui.Tabs.opened.clear()
        app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Settings)
        app.parley.android.ui.components.Sheets.clear()
        app.parley.android.ui.components.Menus.clear()
        app.parley.android.ui.components.Toasts.clear()
        app.parley.android.ui.components.Overlays.close()
        app.parley.android.ui.settings.Camera.pretend = null
    }

    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) { runCatching { compose.onRoot().captureRoboImage("$shots/fail-${d.methodName}.png") } }
    }

    private fun shot(name: String) { compose.onRoot().captureRoboImage("$shots/$name.png") }
    private fun settle(ms: Long = 900) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }

    /** `n` pictures, `step` ms apart. */
    private fun film(name: String, n: Int, step: Long = 32) {
        compose.mainClock.autoAdvance = false
        repeat(n) { i -> shot("$name-%02d".format(i)); compose.mainClock.advanceTimeBy(step); Thread.sleep(12) }
        compose.mainClock.autoAdvance = true
    }

    private fun signUp(photo: Boolean = true, plus: Boolean = false) {
        app.parley.android.ui.settings.settingsTipsOn = false
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Tyler Brooks", "tyler" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        if (photo) File("/home/claude/work/portrait.jpg").takeIf { it.exists() }?.let { f -> runBlocking { check(repo.setPhoto(f.readBytes())) } }
        if (plus) {
            val me = repo.engine.me()!!.id
            val now = System.currentTimeMillis()
            val sql = "INSERT INTO subscriptions (id, user_id, customer_id, price_id, billing_interval, status, period_end, cancel_at_end, started, event_created, updated_at) VALUES ('test:$me', '$me', 'cus_test', 'price_test', 'monthly', 'active', ${now + 30L * 86_400_000}, false, $now, $now, $now)"
            ProcessBuilder("psql", "postgres://e2e:e2e-local-only@localhost:5432/parley_e2e", "-c", sql).redirectErrorStream(true).start().waitFor()
            runBlocking { repo.refresh() }
        }
    }

    private fun openRow(what: String) {
        compose.onNode(hasScrollToNodeAction()).performScrollToNode(hasText(what))
        settle(300)
        compose.onAllNodesWithText(what).onFirst().performClick()
    }

    private fun app() {
        val repo = ParleyApp.instance.repo
        compose.setContent {
            val s by repo.settings.collectAsState()
            val dark = s.optString("theme", "light") == "dark"
            ParleyTheme(dark, dark && s.optBoolean("darkBlack"), s.optBoolean("highContrast"), PlusColours.live.value ?: s.optString("plusTheme").ifEmpty { null }) {
                val lang by repo.language.collectAsState()
                val way = if (app.parley.android.data.languageInfo(lang).rtl) androidx.compose.ui.unit.LayoutDirection.Rtl else androidx.compose.ui.unit.LayoutDirection.Ltr
                androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides way) { RevealHost { AppRoot() } }
            }
        }
        settle(1500)
    }

    @Test
    fun settingsMelt() {
        val d = 3f
        app.parley.android.ui.settings.Camera.pretend = app.parley.android.ui.settings.CameraHole(393 * d / 2, 15 * d, 6 * d, 6 * d, true)
        signUp(); app()
        shot("s1-rest")
        // A slow drag up, 9 dp at a time.
        compose.onRoot().performTouchInput { down(androidx.compose.ui.geometry.Offset(60 * d, 700 * d)) }
        for (i in 0 until 24) {
            compose.onRoot().performTouchInput { moveBy(androidx.compose.ui.geometry.Offset(0f, -9 * d)) }
            compose.mainClock.advanceTimeByFrame()
            shot("s1-up-%02d".format(i))
        }
        compose.onRoot().performTouchInput { up() }
        settle()
        compose.onRoot().performTouchInput { swipeDown(startY = 300 * d, endY = 780 * d) }
        settle(900)
        shot("s1-back")
        compose.onRoot().performTouchInput { down(androidx.compose.ui.geometry.Offset(200 * d, 420 * d)) }
        for (i in 0 until 14) {
            compose.onRoot().performTouchInput { moveBy(androidx.compose.ui.geometry.Offset(0f, 14 * d)) }
            compose.mainClock.advanceTimeByFrame(); compose.mainClock.advanceTimeByFrame()
            shot("s1-down-%02d".format(i))
        }
        compose.onRoot().performTouchInput { up() }
        settle()
        shot("s1-open")
        compose.onRoot().performTouchInput { down(androidx.compose.ui.geometry.Offset(200 * d, 620 * d)); repeat(6) { moveBy(androidx.compose.ui.geometry.Offset(0f, -20 * d)) }; up() }
        settle()
        shot("s1-closed")
    }

    /** The status tray: opening out of the dot, a finger sliding along it, and folding back. */
    @Test
    fun settingsStatus() {
        signUp(); app()
        val dot = compose.onNodeWithContentDescription("Online").fetchSemanticsNode().boundsInRoot.center
        compose.mainClock.autoAdvance = false
        compose.onRoot().performTouchInput { down(dot); up() }
        film("s2-open", 10)
        settle(400)
        shot("s2-tray")
        compose.mainClock.autoAdvance = false
        compose.onRoot().performTouchInput { down(androidx.compose.ui.geometry.Offset(dot.x, dot.y + 13 * 3)); moveBy(androidx.compose.ui.geometry.Offset(39 * 3f, 0f)) }
        film("s2-focus", 5, 48)
        compose.mainClock.autoAdvance = false
        compose.onRoot().performTouchInput { moveBy(androidx.compose.ui.geometry.Offset(39 * 3f, 0f)) }
        film("s2-dnd", 6, 64)
        compose.mainClock.autoAdvance = false
        compose.onRoot().performTouchInput { up() }
        film("s2-close", 8)
        settle(3000)
        shot("s2-done")
    }

    /** A question in Help opens as More does in a menu: its room and its words on one spring. */
    @Test
    fun settingsQuestions() {
        signUp(photo = false); app()
        compose.runOnUiThread { app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Settings }; settle(1500)
        openRow("Help and about"); settle(1500); shot("s13-shut")
        compose.onAllNodesWithText(app.parley.android.data.t("settings.help.q2")).onLast().performClick()
        film("s13-open", 8, 40); settle(900); shot("s13-rest")
    }

    /** All six switches between Light, Dark and Automatic, then as fast as a finger goes; a picture every other frame. */
    @Test
    fun settingsTheme() {
        signUp(photo = false); app()
        openRow("Appearance")
        settle(1200)
        fun tap(what: String) = compose.onAllNodesWithText(what).onLast().performClick()
        for ((from, to) in listOf("Light" to "Dark", "Dark" to "Light", "Light" to "Automatic", "Automatic" to "Dark", "Dark" to "Automatic", "Automatic" to "Light")) {
            compose.mainClock.autoAdvance = false
            tap(to)
            film("s4-$from-$to", 12, 48)
            settle(900)
            println("THEME $from to $to: " + ParleyApp.instance.repo.settings.value.optString("theme") + " " + compose.onAllNodesWithText(to).fetchSemanticsNodes().map { it.boundsInRoot })
        }
        compose.mainClock.autoAdvance = false
        for ((i, w) in listOf("Dark", "Automatic", "Dark", "Light", "Dark").withIndex()) { tap(w); repeat(3) { k -> repeat(4) { compose.mainClock.advanceTimeByFrame(); Thread.sleep(12) }; shot("s4-fast-$i$k-$w") } }
        film("s4-fast-end", 8, 96)
    }

    /** The QR screen: growing out of its key, a new code over the old one's dust, the colours, night, the scanner, and back. */
    @Test
    fun settingsQr() {
        signUp(); app()
        fun hold(run: () -> Unit) { compose.mainClock.autoAdvance = false; run() }
        fun tap(label: String) = compose.onAllNodesWithContentDescription(label).onLast().performClick()
        hold { tap("QR code") }
        film("s3-a-open", 10, 48)
        settle(1600)
        shot("s3-b-code")
        // Opened again, a new code is there at once; at its end it breaks away into the next.
        hold { tap("Close") }
        film("s3-c-close", 10, 48)
        settle(1500)
        hold { tap("QR code") }
        film("s3-n-again", 10, 48)
        settle(600)
        compose.mainClock.autoAdvance = false
        app.parley.android.ui.settings.ageCodeForTest = true
        for (i in 0 until 24) { Thread.sleep(40); compose.mainClock.advanceTimeBy(64); if (i % 2 == 0) shot("s3-d-dust-%02d".format(i / 2)) }
        settle(1200)
        hold { tap("Colours") }
        film("s3-e-colours", 10, 48)
        settle(500)
        hold { tap("#c9373f") }
        film("s3-f-red", 8, 64)
        hold { tap("#63a45e") }; compose.mainClock.advanceTimeBy(160)
        hold { tap("#d69a12") }
        film("s3-g-fast", 6, 96)
        settle(600)
        hold { compose.onRoot().performTouchInput { down(androidx.compose.ui.geometry.Offset(30f, 700f)); up() } }
        film("s3-h-shut", 8, 48)
        settle(500)
        hold { tap("Dark colours") }
        film("s3-i-night", 8, 64)
        settle(500)
        // The scanner, looking at a picture of a code on a table.
        val bmp = android.graphics.Bitmap.createBitmap(900, 1950, android.graphics.Bitmap.Config.ARGB_8888)
        val cv = android.graphics.Canvas(bmp)
        cv.drawColor(0xFF9C8B78.toInt()); cv.rotate(8f, 450f, 975f)
        val paint = android.graphics.Paint().apply { color = android.graphics.Color.WHITE }
        cv.drawRect(230f, 1040f, 640f, 1450f, paint); paint.color = android.graphics.Color.BLACK
        val m = com.google.zxing.qrcode.encoder.Encoder.encode("https://example.com/hello", com.google.zxing.qrcode.decoder.ErrorCorrectionLevel.M).matrix
        // Drawn straight first and then laid down at an angle, as a printed one lies.
        val flat = android.graphics.Bitmap.createBitmap(m.width * 14, m.height * 14, android.graphics.Bitmap.Config.ARGB_8888).apply { eraseColor(android.graphics.Color.WHITE) }
        for (y in 0 until flat.height) for (x in 0 until flat.width) if (m.get(x / 14, y / 14).toInt() == 1) flat.setPixel(x, y, android.graphics.Color.BLACK)
        cv.drawBitmap(flat, null, android.graphics.RectF(270f, 1080f, 600f, 1410f), android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG or android.graphics.Paint.ANTI_ALIAS_FLAG))
        app.parley.android.ui.settings.QrCamera.pretend = bmp
        println("SCAN table=" + app.parley.android.ui.settings.QrCodeSheet.decode(bmp)?.let { it.text + " " + it.resultPoints.joinToString { p -> "${p.x},${p.y}" } })
        // The picture that Save and Share make reads as a code, in the lightest and darkest colours.
        for (hex in listOf(0xd69a12, 0x1c1c1e, 0x9aa0aa)) {
            val png = app.parley.android.ui.settings.drawPicture(app.parley.android.ui.settings.qrShape("https://parleymessenger.com/add/abcdefghijklmnopqrstuvwx")!!, app.parley.android.ui.settings.qrLook(hex, false))
            if (hex == 0xd69a12) File("$shots/s3-picture.png").writeBytes(png)
            check(app.parley.android.ui.settings.QrCodeSheet.decodeQr(android.graphics.BitmapFactory.decodeByteArray(png, 0, png.size)) != null) { "the saved picture doesn't read" }
        }
        hold { compose.onNodeWithText("Scan QR").performClick() }
        film("s3-j-scan", 16, 64)
        for (i in 0 until 14) { Thread.sleep(120); compose.mainClock.advanceTimeBy(80); shot("s3-k-found-%02d".format(i)) }
        settle(800)
        shot("s3-l-result")
        compose.onNodeWithText("Scan again").performClick()
        settle(500)
        hold { tap("Back") }
        film("s3-m-back", 8, 48)
        app.parley.android.ui.settings.QrCamera.pretend = null
    }

    /** Chat theme and Chat colour, each its own drawer; the mixer and the drawer growing and shrinking as one. */
    @Test
    fun settingsDrawers() {
        signUp(photo = false, plus = true); app()
        openRow("Appearance"); settle(1200)
        shot("s5-appearance")
        compose.onAllNodesWithText("Background").onFirst().performScrollTo().performClick()
        settle(2500); shot("s5-themes")
        compose.onRoot().performTouchInput { swipeUp() }; settle(1200); shot("s5-themes-2")
        repeat(3) { compose.onRoot().performTouchInput { swipeUp() } }; settle(1200); shot("s5-themes-3")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(600)
        compose.onAllNodesWithText("Chat colour").onFirst().performScrollTo().performClick()
        settle(1200); shot("s6-colour")
        compose.mainClock.autoAdvance = false
        compose.onNodeWithContentDescription("Custom colour").performClick()
        film("s7-grow", 12, 40); settle(500); shot("s7-open")
        compose.mainClock.autoAdvance = false
        compose.onNodeWithText("Done").performClick()
        film("s7-shrink", 12, 40); settle(400)
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(600)
        for (k in listOf("colours", "ringtones", "lists", "stickers", "portrait")) {
            compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open(k) }; settle(1500); Thread.sleep(3500); settle(1500); shot("s11-$k")
            compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(600)
        }
    }

    /** Every Plus drawer without Plus: the phone in use, at four moments each (PlusDemo.kt). */
    @Test
    fun plusInUse() {
        signUp(photo = false); app()
        for (k in listOf("focus", "reactions", "tags", "pins", "lists", "stickers", "moving", "colours", "ringtones", "portrait")) {
            compose.mainClock.autoAdvance = false
            compose.runOnUiThread { app.parley.android.ui.settings.PlusOffer.open(k) }
            // Its pictures are fetched in real time, so the first turn of it is only to get them.
            repeat(4) { compose.mainClock.advanceTimeBy(400); Thread.sleep(500) }
            repeat(6) { i -> compose.mainClock.advanceTimeBy(1200); Thread.sleep(60); shot("use-$k-$i") }
            compose.mainClock.autoAdvance = true
            compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(600)
        }
    }

    /** With Plus: a focus time made in its drawer and running over the chats, the folder on a chat's row, and the six reactions. */
    @Test
    fun plusUseful() {
        // The phone in each drawer never stops, so the clock is moved by hand, with real time for what is asked for.
        fun wait(ms: Long) { repeat((ms / 250).toInt() + 2) { compose.mainClock.advanceTimeBy(250); Thread.sleep(250) } }
        signUp(photo = false, plus = true)
        val repo = ParleyApp.instance.repo
        runBlocking { repo.engine.newGroup("Design team", "", emptyList()) }
        runBlocking { repo.engine.setOwnList("folders", """[{"id":"f-work-1","name":"Work","chatIds":[],"rules":{"groups":true}}]"""); repo.refresh() }
        app()
        compose.mainClock.autoAdvance = false; wait(1500)
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("focus") }; wait(1500); shot("useful-1-focus")
        repeat(20) { if (compose.onAllNodesWithText("New focus time").fetchSemanticsNodes().isEmpty()) wait(500) }
        compose.onNodeWithText("New focus time").performScrollTo().performClick(); wait(1200); shot("useful-2-new")
        compose.onNodeWithText("Save").performClick(); wait(1500); shot("useful-3-saved")
        val times = repo.settings.value.optJSONArray("focusTimes")
        check(times != null && times.length() == 1 && times.getJSONObject(0).getString("folderId") == "f-work-1") { "the focus time was not kept: $times" }
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("reactions") }; wait(1500); shot("useful-4-reactions")
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("tags") }; wait(1500); shot("useful-5-tags")
        // All day, every day, so it runs whenever this does; and the tags on.
        val all = org.json.JSONObject(times.getJSONObject(0).toString()).put("days", org.json.JSONArray((0..6).toList())).put("from", 0).put("to", 1439)
        compose.runOnUiThread { repo.changeSettings(org.json.JSONObject().put("focusTimes", org.json.JSONArray().put(all)).put("focusZone", "UTC").put("folderTags", true).put("reactionPicks", org.json.JSONArray(listOf("🔥", "🎉", "😂", "👀", "🙏", "💯")))); app.parley.android.ui.components.Sheets.clear() }
        wait(1200)
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("reactions") }; wait(1500); shot("useful-6-own")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear(); app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats; app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Chats) }
        wait(2000); shot("useful-7-chats")
        compose.onNodeWithContentDescription("End focus").performClick(); wait(1200); shot("useful-8-ended")
        check(repo.settings.value.optLong("focusPaused") > System.currentTimeMillis()) { "ending it did not hold" }
    }

    @Test
    fun settingsPlus() {
        signUp(photo = false, plus = true); app()
        for (u in listOf("/stickers/still/plus-hi.webp?r=17", "/ringtones/still/marimba.webp", "/stickers/plus-hi.webp?r=17", "/stickers/still/plus-laughing.webp?r=17", "/stickers/still/plus-bao-hi.webp?r=17", "/stickers/still/plus-cool.webp?r=17")) println("PIC $u " + runBlocking { val t0 = System.nanoTime(); val r = runCatching { ParleyApp.instance.repo.engine.media(u).size }; val b = ParleyApp.instance.repo.picture(u, 512); "$r bmp=${b?.width} ${(System.nanoTime() - t0) / 1_000_000}ms" })
        for (k in listOf("ringtones", "stickers")) { compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open(k) }; repeat(8) { settle(500); Thread.sleep(400) }; shot("s11-$k"); compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(600) }
        openRow("Parley Plus"); settle(1500); Thread.sleep(3000); settle(1500); shot("s11-plus")
        compose.onRoot().performTouchInput { swipeUp() }; settle(900); shot("s11-plus-2")
    }

    /** The language page, and the app in one of each kind of script. */
    @Test
    fun settingsLanguage() {
        signUp(photo = false); app()
        openRow("Appearance"); settle(900)
        compose.runOnUiThread { app.parley.android.ui.settings.pickLanguage() }; settle(1500); shot("s10-list")
        compose.onAllNodes(hasSetTextAction()).onLast().performTextInput("franc"); settle(600); shot("s10-search")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(500)
        for (l in app.parley.android.data.LANGUAGES) {
            app.parley.android.data.Words.use(l.code)
            check(app.parley.android.data.Words.language == l.code) { "no words for ${l.code}" }
        }
        app.parley.android.data.Words.use("en")
        for ((name, code) in listOf("\u0627\u0644\u0639\u0631\u0628\u064a\u0629" to "ar", "\u0a97\u0ac1\u0a9c\u0ab0\u0abe\u0aa4\u0ac0" to "gu", "English" to "en")) {
            compose.runOnUiThread { app.parley.android.ui.settings.pickLanguage() }; settle(1200)
            compose.onAllNodes(hasSetTextAction()).onLast().performTextInput(name); settle(500)
            compose.onAllNodesWithText(name).onLast().performClick(); settle(1800)
            check(ParleyApp.instance.repo.language.value == code) { "$name picked ${ParleyApp.instance.repo.language.value}" }
            shot("s10-in-$code")
        }
    }

    /** Appearance: all it offers, each part changing the chat over it, a chat in each style, and the themes' own page. */
    @Test
    fun settingsAppearance() {
        val repo = ParleyApp.instance.repo
        signUp(photo = false, plus = true); app()
        openRow("Appearance"); settle(1500); shot("s12-page-0")
        // Brings what's asked for into the middle of the page: along its own row, then up or down the page.
        fun find(n: () -> SemanticsNodeInteraction): SemanticsNodeInteraction {
            runCatching { n().performScrollTo() }; settle(200)
            repeat(12) {
                val y = n().fetchSemanticsNode().positionInRoot.y
                if (y in 500f..1900f) return n()
                compose.onRoot().performTouchInput { val up = y > 1900f; swipe(androidx.compose.ui.geometry.Offset(20f, if (up) 1700f else 900f), androidx.compose.ui.geometry.Offset(20f, if (up) 900f else 1700f), 500) }
                settle(500)
            }
            return n()
        }
        fun text(w: String) = find { compose.onAllNodesWithText(w).onLast() }
        fun drag(label: String, to: Float) {
            find { compose.onAllNodesWithContentDescription(label).onLast() }
            compose.onAllNodesWithContentDescription(label).onLast().performTouchInput { down(centerLeft + androidx.compose.ui.geometry.Offset(4f, 0f)); moveTo(androidx.compose.ui.geometry.Offset(width * to, centerY)) }
            settle(200); shot("s12-hold-" + label.take(9).trim().replace(' ', '-'))
            compose.onAllNodesWithContentDescription(label).onLast().performTouchInput { up() }; settle(500)
        }
        drag("Message text size", 0.5f)
        println("SIZE " + repo.settings.value.opt("messageSize"))
        shot("s12-size")
        drag("Message corners", 0.1f)
        println("CORNERS " + repo.settings.value.opt("bubbleCorners"))
        text("Background"); settle(300); shot("s12-corners")
        text("Colour theme").performClick(); settle(1500); shot("s12-themes")
        compose.mainClock.autoAdvance = false
        text("Sunset").performClick(); film("s12-flood", 8, 80); settle(900)
        compose.onAllNodesWithContentDescription("Switch to night mode").onLast().performClick(); settle(1500); shot("s12-night")
        text("Deep sea").performClick(); settle(1500)
        compose.onAllNodesWithText("Apply").onLast().performClick(); settle(1800); shot("s12-applied")
        check(repo.settings.value.optString("wallpaperDefault") == "doodle-sea") { repo.settings.value.toString() }
        drag("Text size", 0.7f)
        text("English"); settle(300); shot("s12-foot")
        for (k in listOf("dark", "light")) { compose.runOnUiThread { repo.changeSettings(org.json.JSONObject().put("textScale", 1.0).put("theme", k).put("highContrast", true)) }; settle(900); shot("s12-contrast-$k") }
        compose.runOnUiThread { app.parley.android.ui.settings.pickLanguage() }; settle(1500); shot("s12-language")
    }

    /** The themes' page alone: a card tapped floods the preview, then another before it has finished, night and back. */
    @Test
    fun settingsThemes() {
        signUp(photo = false); app()
        openRow("Appearance"); settle(1200)
        compose.onAllNodesWithText("Colour theme").onLast().performScrollTo().performClick(); settle(1500)
        fun card(w: String) { val n = compose.onAllNodesWithText(w); println("CARD $w " + n.fetchSemanticsNodes().map { it.boundsInRoot }); n.onLast().performClick() }
        compose.mainClock.autoAdvance = false
        card("Classic"); film("s13-classic", 8, 64); settle(800)
        compose.mainClock.autoAdvance = false
        card("Ocean"); compose.mainClock.advanceTimeBy(150); card("Classic"); film("s13-fast", 8, 64); settle(800); shot("s13-after")
        compose.onAllNodesWithContentDescription("Switch to night mode").onLast().performClick(); compose.mainClock.autoAdvance = false; film("s13-night", 8, 64)
    }

    /** Every page of Settings, top and further down, for judging margins and spacing. */
    @Test
    fun settingsPages() {
        signUp(); app(); shot("k9-home")
        for (w in listOf("Account", "Privacy", "Safety", "Family", "Business tools", "Chats", "Notifications", "Your data", "Help and about", "Linked devices")) {
            if (w in listOf("Your data", "Help and about", "Linked devices")) { compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(20f, 2000f), androidx.compose.ui.geometry.Offset(20f, 700f), 600) }; settle(900); compose.onAllNodesWithText(w).onFirst().performClick() } else openRow(w)
            settle(1500); val n = w.replace(' ', '-'); shot("k9-$n-1")
            compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(20f, 2100f), androidx.compose.ui.geometry.Offset(20f, 500f), 600) }; settle(900); shot("k9-$n-2")
            compose.onAllNodesWithContentDescription("Back").onLast().performClick(); settle(900)
            compose.onNode(hasScrollToNodeAction()).performScrollToIndex(0); settle(400)
        }
    }

    /** A message sent in each bubble style: how it comes down. */
    @Test
    fun settingsLanding() {
        val repo = ParleyApp.instance.repo
        signUp(photo = false, plus = true); app()
        val me = repo.engine.me()!!.id
        val chat = runBlocking { repo.engine.openDirect(me) }
        repo.openRequest.value = chat; settle(2000)
        for (st in listOf("soft", "glass", "pill", "sticker", "pop")) {
            repo.changeSettings(org.json.JSONObject().put("bubbleDefault", "$st@#2aabee").put("wallpaperDefault", "doodle-sea")); settle(1500)
            compose.onAllNodes(hasSetTextAction()).onLast().performTextInput("See you at nine"); settle(400)
            compose.mainClock.autoAdvance = false
            compose.onAllNodesWithContentDescription("Send").onLast().performClick()
            for (i in 0 until 90) { compose.mainClock.advanceTimeByFrame(); Thread.sleep(8); if (app.parley.android.ui.thread.SendFlight.landed != null) break }
            println("LANDED $st " + (app.parley.android.ui.thread.SendFlight.landed != null))
            film("s14-$st", 7, 64); settle(900)
        }
    }

    /** The recovery code's button: a tap shows it wants a hold and goes nowhere; held, it goes on. */
    @Test
    fun settingsHold() {
        var done = 0
        compose.setContent { ParleyTheme(false, false, false, null) { app.parley.android.ui.auth.RecoveryCode("ABCD-EFGH-JKLM") { done++ } } }
        settle(500); compose.mainClock.autoAdvance = false
        val b = compose.onNodeWithText("I\u2019ve saved it")
        b.performTouchInput { down(center) }; compose.mainClock.advanceTimeBy(60); b.performTouchInput { up() }
        film("s15-tap", 7, 96); settle(1500); check(done == 0) { "a tap went on" }
        compose.mainClock.autoAdvance = false
        b.performTouchInput { down(center) }; compose.mainClock.advanceTimeBy(500); shot("s15-held"); compose.mainClock.advanceTimeBy(700); b.performTouchInput { up() }; settle(300)
        check(done == 1) { "held, it went on $done times" }
    }

    private fun friend(name: String): uniffi.parley_core.Engine {
        val dir = File.createTempFile("friend", "").apply { delete(); mkdirs() }
        val e = uniffi.parley_core.Engine(dir.absolutePath, System.getProperty("parley.server") ?: "http://localhost:3100")
        e.setListener(object : uniffi.parley_core.EngineListener { override fun onEvent(event: uniffi.parley_core.EngineEvent) {} })
        runBlocking { e.signUp(name, name.lowercase().filter { it.isLetter() } + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null); e.start() }
        return e
    }

    private fun scrollPage(up: Boolean = false) { compose.onRoot().performTouchInput { if (up) swipe(androidx.compose.ui.geometry.Offset(20f, 500f), androidx.compose.ui.geometry.Offset(20f, 2100f), 300) else swipe(androidx.compose.ui.geometry.Offset(20f, 1700f), androidx.compose.ui.geometry.Offset(20f, 900f), 500) }; settle(700) }
    private fun words(what: String) = compose.onAllNodesWithText(what).onLast()
    /** A row of Settings' home that can lie under the tab bar: brought clear of it first. */
    private fun low(what: String) { compose.onNode(hasScrollToNodeAction()).performScrollToNode(hasText(what)); settle(300); compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(20f, 1400f), androidx.compose.ui.geometry.Offset(20f, 1050f), 500) }; settle(700); compose.onAllNodesWithText(what).onFirst().performClick() }
    /** Turns a row's switch: the finger comes down on the switch, at the row's end. */
    private fun turn(what: String) {
        val row = words(what).fetchSemanticsNode().boundsInRoot
        compose.onAllNodes(androidx.compose.ui.test.isRoot()).onFirst().performTouchInput { val at = androidx.compose.ui.geometry.Offset(width - 130f, row.center.y); down(at); up() }
    }
    private fun back() { compose.onAllNodesWithContentDescription("Back").onLast().performClick(); settle(900) }

    /** What only the website's Settings had: each row used, each choice checked in the settings it saves. */
    @Test
    fun settingsSame() {
        val repo = ParleyApp.instance.repo
        fun s() = repo.settings.value
        signUp()
        val me = repo.engine.me()!!.id
        for (n in listOf("Ravi Kumar", "Ana Silva")) { val f = friend(n); val chat = runBlocking { f.openDirect(me) }; f.sendText(chat, "Hello", null); Thread.sleep(600); runBlocking { repo.engine.openDirect(f.me()!!.id) } }
        runBlocking { repo.refresh() }
        app()
        // Privacy.
        openRow("Privacy"); settle(1500); shot("p1-privacy")
        words("Never show I\u2019m online to").performClick(); settle(1200); shot("p2-hidden")
        words("Ravi Kumar").performClick(); settle(500); shot("p2-hidden-picked"); words("Done").performClick(); settle(1200); shot("p2-hidden-done")
        check(s().optJSONArray("hiddenFrom")?.length() == 1) { "hidden from wasn't saved" }
        turn("Count views of my photo"); settle(2500); shot("p3-views"); check(s().optBoolean("photoViews")) { "photo views is off" }
        turn("Updates"); settle(1200); shot("p4-updates")
        compose.onAllNodesWithText("My contacts except", substring = true).onLast().performClick(); settle(900); words("Ana Silva").performClick(); settle(300); words("Done").performClick(); settle(1200); shot("p4-updates-except")
        check(s().optString("statusAudience") == "except") { "updates' privacy wasn't saved" }
        app.parley.android.ui.components.Sheets.clear(); app.parley.android.ui.components.Toasts.clear(); settle(900)
        compose.onAllNodesWithText("Strict mode").onFirst().performClick(); settle(1500); shot("p5-strict"); words("Turn on").performClick(); settle(1800); shot("p5-strict-on"); check(s().optBoolean("strictMode")) { "strict mode is off" }
        compose.onAllNodesWithText("Strict mode").onFirst().performClick(); settle(1200)
        app.parley.android.data.AppLock.setPin(ParleyApp.instance, "482163")
        scrollPage(); scrollPage(); shot("p6-lock"); settle(1500); shot("p6-lock-later"); scrollPage(); shot("p6-end")
        app.parley.android.data.AppLock.turnOff(ParleyApp.instance); settle(600); back()
        // Notifications.
        openRow("Notifications"); settle(1200); scrollPage(); turn("Groups: mentions and replies only"); settle(700); shot("p7-notify")
        check(s().optBoolean("groupsMentionsOnly")) { "mentions only is off" }; back()
        // Appearance's menu.
        openRow("Appearance"); settle(1200)
        compose.onAllNodesWithContentDescription("More").onLast().performClick(); settle(700); shot("p8-menu")
        compose.mainClock.autoAdvance = false; words("Switch to night mode").performClick(); film("p8-night", 12, 64); settle(900); shot("p8-dark")
        check(s().optString("theme") == "dark") { "night didn't come on" }
        repo.changeSettings(org.json.JSONObject().put("messageSize", 20)); settle(500)
        compose.onAllNodesWithContentDescription("More").onLast().performClick(); settle(700); shot("p8-menu-reset")
        words("Reset").performClick(); settle(900); check(s().optInt("messageSize") == app.parley.android.ui.theme.MESSAGE_SIZE) { "the look wasn't reset" }
        repo.changeSettings(org.json.JSONObject().put("theme", "light")); settle(500); back()
    }

    /** Power saving: what it turns down, what the person keeps on, and Automatic by this phone's battery. And every sound the app makes is a sound. */
    @Test
    fun settingsPower() {
        val save = app.parley.android.ui.theme.PowerSave
        val settings = androidx.compose.runtime.mutableStateOf(org.json.JSONObject())
        val context = ParleyApp.instance
        fun battery(at: Int, plugged: Int) { context.sendStickyBroadcast(android.content.Intent(android.content.Intent.ACTION_BATTERY_CHANGED).putExtra("level", at).putExtra("scale", 100).putExtra("plugged", plugged)); org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.waitForIdle() }
        fun now(json: String): String { settings.value = org.json.JSONObject(json); compose.waitForIdle(); return listOf(save.on, save.motion, save.glass, save.loops).joinToString("") { if (it) "1" else "0" } }
        fun same(what: String, got: String, want: String) = check(got == want) { "$what: $got, not $want" }
        compose.setContent { save.Follow(settings.value) }
        battery(80, 0)
        same("off", now("{}"), "0000")
        same("on", now("""{"powerSaving":"on"}"""), "1111")
        same("on, glass kept", now("""{"powerSaving":"on","powerKeep":["glass"]}"""), "1101")
        same("automatic at 80", now("""{"powerSaving":"auto","powerSavingAt":20}"""), "0000")
        battery(15, 0); same("automatic at 15", now("""{"powerSaving":"auto","powerSavingAt":20 }"""), "1111")
        battery(15, 1); same("automatic at 15, charging", now("""{"powerSaving":"auto", "powerSavingAt":20}"""), "0000")
        now("{}")
        val sounds = app.parley.android.data.Sounds
        val notes = sounds.javaClass.declaredMethods
        val render = notes.first { it.name == "render" }.apply { isAccessible = true }
        for ((kind, names) in listOf("tone" to listOf("glass", "pop", "chime", "drop"), "app" to listOf("send", "success", "error", "record", "delete"))) {
            val make = notes.first { it.name == kind && it.parameterTypes.size == 1 }.apply { isAccessible = true }
            for (n in names) {
                val pcm = render.invoke(sounds, make.invoke(sounds, n), 0.9) as ShortArray
                val top = pcm.maxOf { kotlin.math.abs(it.toInt()) } / 32767.0
                println("SHOW sound $n ${pcm.size / 44} ms, loudest %.2f".format(top))
                check(pcm.size > 2_000 && top in 0.05..0.95) { "$n: ${pcm.size} samples, loudest $top" }
            }
        }
    }

    /** Quick action: chosen in Settings, then a message pulled the other way in a chat, once for each choice. */
    @Test
    fun settingsQuick() {
        val repo = ParleyApp.instance.repo
        signUp(photo = false)
        val me = repo.engine.me()!!.id
        val f = friend("Ravi Kumar"); val chat = runBlocking { f.openDirect(me) }; f.sendText(chat, "Lunch at one?", null); Thread.sleep(1500)
        runBlocking { repo.engine.openDirect(f.me()!!.id); repo.refresh() }
        app(); openRow("Chats"); settle(1200); shot("q1-page")
        fun choose(w: String) { compose.onAllNodesWithText(w).onFirst().performClick(); settle(500) }
        for (w in listOf("Heart", "Star", "Copy", "Off", "Forward")) { choose(w); shot("q1-$w") }
        check(repo.settings.value.optString("quickSwipe") == "forward") { "the choice wasn't saved" }
        repo.openRequest.value = chat; settle(2500); shot("q2-chat")
        val at = words("Lunch at one?").fetchSemanticsNode().boundsInRoot.center
        fun pull(name: String, by: Float) {
            compose.mainClock.autoAdvance = false
            compose.onRoot().performTouchInput { down(at) }
            for (i in 1..12) { compose.onRoot().performTouchInput { moveBy(androidx.compose.ui.geometry.Offset(by / 12, 0f)) }; compose.mainClock.advanceTimeByFrame(); compose.waitForIdle(); if (i % 3 == 0) shot("q3-$name-%02d".format(i)) }
            compose.onRoot().performTouchInput { up() }; compose.mainClock.autoAdvance = true; settle(1500); shot("q3-$name-after")
        }
        for (q in listOf("react", "star", "copy", "off")) { repo.changeSettings(org.json.JSONObject().put("quickSwipe", q)); settle(600); pull(q, 260f) }
        val row = repo.engine.messages(chat, null, 50).first { it.body == "Lunch at one?" }
        println("SHOW quick starred=${row.starred} reactions=${row.reactions.size}")
        check(row.starred) { "the pull didn't star it" }; check(row.reactions.isNotEmpty()) { "the pull didn't react" }
        // The other way is still the reply.
        pull("reply", -260f)
        repo.changeSettings(org.json.JSONObject().put("quickSwipe", "forward")); settle(600); pull("forward", 260f)
    }

    private fun jpeg(seed: Int, w: Int = 900, h: Int = 600): Pair<ByteArray, android.graphics.Bitmap> {
        val b = android.graphics.Bitmap.createBitmap(w, h, android.graphics.Bitmap.Config.ARGB_8888)
        val r = java.util.Random(seed.toLong()); val cv = android.graphics.Canvas(b); val p = android.graphics.Paint()
        cv.drawColor(android.graphics.Color.HSVToColor(floatArrayOf((seed * 67f) % 360f, 0.4f, 0.8f)))
        repeat(60) { p.color = android.graphics.Color.HSVToColor(180, floatArrayOf((seed * 67f + r.nextInt(80)) % 360f, 0.6f, 0.9f)); cv.drawCircle(r.nextInt(w).toFloat(), r.nextInt(h).toFloat(), 20f + r.nextInt(90), p) }
        val out = java.io.ByteArrayOutputStream(); b.compress(android.graphics.Bitmap.CompressFormat.JPEG, 90, out); return out.toByteArray() to b
    }
    private fun until(what: String, ms: Long = 20_000, ok: () -> Boolean) { val end = System.currentTimeMillis() + ms; while (!ok()) { check(System.currentTimeMillis() < end) { "timed out: $what" }; settle(200); Thread.sleep(100) } }

    /** Photos held back until tapped, what this phone keeps, copies found and let go, old media removed, and power saving. */
    @Test
    fun settingsStore() {
        val repo = ParleyApp.instance.repo
        val media = app.parley.android.data.DeviceMedia
        val ctx = ParleyApp.instance
        signUp(photo = false); val me = repo.engine.me()!!.id
        val f = friend("Ravi Kumar"); val chat = runBlocking { f.openDirect(me) }; f.sendText(chat, "Photos from Sunday", null); Thread.sleep(800)
        runBlocking { repo.engine.openDirect(f.me()!!.id); repo.refresh() }
        repo.changeSettings(org.json.JSONObject().put("mediaAutoDownload", org.json.JSONObject().put("photos", "never").put("audio", "never").put("videos", "never").put("documents", "never")))
        app()
        fun photo(seed: Int) = jpeg(seed).let { (b, bmp) -> runBlocking { f.sendPhoto(chat, b, "image/jpeg", 900, 600, app.parley.android.data.Photos.thumbOf(bmp), "", null) } }
        photo(1); photo(2); photo(2); photo(3)
        until("photos arrive") { repo.engine.shared(chat, "media").size == 4 }
        repo.openRequest.value = chat; settle(3000); shot("t1-held")
        check(runBlocking { media.list(ctx) }.none { it.chatId == chat }) { "a photo loaded by itself" }
        // Nor do the lists of them: the contact's page, and all that was shared.
        val held = androidx.compose.ui.test.hasContentDescription("Tap to load", substring = true)
        compose.onAllNodesWithText("Ravi Kumar", useUnmergedTree = true).onFirst().performTouchInput { down(center); up() }; settle(3000); Thread.sleep(1500); settle(600); shot("t1-page")
        compose.onAllNodesWithText(app.parley.android.data.t("info.media.title"), useUnmergedTree = true).onFirst().performTouchInput { down(center); up() }; settle(3000); Thread.sleep(1500); settle(600); shot("t1-all")
        check(runBlocking { media.list(ctx) }.none { it.chatId == chat }) { "a list of shared photos loaded them" }
        repeat(2) { androidx.test.espresso.Espresso.pressBack(); settle(1200) }
        // One well inside the page: the first may lie under the header.
        val at = compose.onAllNodes(held).fetchSemanticsNodes().let { l -> val mid = l.map { it.boundsInRoot.center.y }.sorted().let { it[it.size / 2] }; l.indexOfFirst { it.boundsInRoot.center.y == mid } }
        compose.onAllNodes(held)[at].performTouchInput { down(center); up() }
        until("the tapped photo loads") { runBlocking { media.list(ctx) }.count { it.chatId == chat } == 1 }
        settle(900); shot("t1-one")
        // Allowed again, the rest load as they are seen.
        repo.changeSettings(org.json.JSONObject().put("mediaAutoDownload", org.json.JSONObject().put("photos", "cellular").put("audio", "wifi").put("videos", "wifi").put("documents", "wifi")))
        runBlocking { for (m in repo.engine.shared(chat, "media")) repo.picture(m.media.first().src) }
        until("all load") { runBlocking { media.list(ctx) }.count { it.chatId == chat } == 4 }
        compose.onAllNodesWithContentDescription("Back to chats").onLast().performClick(); settle(1200)
        app.parley.android.ui.Tabs.asked = app.parley.android.ui.Tab.Settings; settle(1200)
        low("Your data"); settle(2500); shot("t2-data")
        words("Manage storage").performClick(); settle(3500); shot("t3-manage"); scrollPage(); shot("t3-manage-2")
        words("Duplicates").performClick(); settle(1800); shot("t4-dupes"); words("Keep one, delete the rest").performClick()
        until("the copy goes") { runBlocking { media.list(ctx) }.count { it.chatId == chat } == 3 }
        settle(1200); shot("t4-dupes-done"); back()
        words("Biggest files").performClick(); settle(1800); shot("t5-biggest"); back()
        words("Ravi Kumar").performClick(); settle(1500)
        compose.onAllNodes(androidx.compose.ui.test.hasContentDescription("Photo, ", substring = true)).onFirst().performClick(); settle(900); shot("t6-picked")
        words("Delete").performClick(); settle(900); shot("t6-ask"); words("Delete from this device").performClick()
        until("the picked one goes") { runBlocking { media.list(ctx) }.count { it.chatId == chat } == 2 }
        settle(900); shot("t6-after"); back(); back()
        // Old media: the two left are made forty days old.
        runBlocking { media.list(ctx) }.forEach { it.files.forEach { x -> x.setLastModified(System.currentTimeMillis() - 40L * 86_400_000) } }
        scrollPage(up = true)
        compose.onAllNodesWithText("Remove old media", substring = true).onLast().performClick(); settle(900); words("After 30 days").performClick()
        until("old media goes") { runBlocking { media.list(ctx) }.none { it.chatId == chat } }
        settle(900); shot("t7-cleaned")
        // Power saving, from the row to what it turns down.
        scrollPage()
        compose.onAllNodesWithText("Automatic").onLast().performClick(); settle(1200); shot("t8-power")
        check(repo.settings.value.optString("powerSaving") == "auto") { "power saving wasn't saved" }
        turn("Keep movement"); settle(500); shot("t8-keep")
        check(repo.settings.value.optJSONArray("powerKeep")?.toString()?.contains("motion") == true) { "what to keep wasn't saved" }
        repo.changeSettings(org.json.JSONObject().put("powerSaving", "on")); settle(700); shot("t8-on")
    }

    /** The scam card for a stranger who asks for a code, a card number asked about before it goes, and a channel run from Settings. */
    @Test
    fun settingsGuard() {
        val repo = ParleyApp.instance.repo
        val rules = app.parley.android.data.SafetyRules
        check(rules.reasons(listOf("Sir please tell the O T P you received")) == listOf("secret")) { "spelled out code" }
        check(rules.reasons(listOf("This is your bank. Your account will be blocked within 24 hours")) == listOf("official")) { "bank threat" }
        for (fine in listOf("Hey, are we still on for lunch on Saturday?", "I was at the bank and the queue was huge", "Can you pin the address in the group?", "Sorry, I'm at the bank right now, call you after", "You won the bet, I owe you a coffee")) check(rules.reasons(listOf(fine)).isEmpty()) { "warned about: $fine" }
        check(rules.privateIn("4111 1111 1111 1111", false) == "card" && rules.privateIn("my password is hunter22", false) == "password" && rules.privateIn("482913", true) == "code" && rules.privateIn("482913", false) == null && rules.privateIn("Call me on 0412 345 678", false) == null) { "private numbers" }
        check(rules.copiedName("x", "B\u0435n Carter", listOf("y" to "Ben Carter"))?.first == "y") { "copied name" }
        signUp(photo = false); val me = repo.engine.me()!!.id
        val f = friend("Dev Malik"); val chat = runBlocking { f.openDirect(me) }
        f.sendText(chat, "Hello, this is your bank. Share the OTP or your account will be blocked", null)
        app(); until("the request arrives") { runBlocking { repo.refresh() }; repo.chats.value.any { it.id == chat } && repo.engine.messages(chat, null, 5).any { it.body.startsWith("Hello, this") } }
        repo.openRequest.value = chat; settle(3000); shot("u1-scam")
        words("Trust this chat").performClick(); settle(900); shot("u1-trusted")
        compose.onAllNodesWithContentDescription("Back to chats").onLast().performClick(); settle(1200)
        val g = friend("Ana Silva"); val c2 = runBlocking { repo.engine.openDirect(g.me()!!.id) }
        repo.openRequest.value = c2; settle(2500)
        compose.onAllNodes(hasSetTextAction()).onLast().performTextInput("It is 4111 1111 1111 1111"); settle(500)
        compose.onAllNodesWithContentDescription("Send").onLast().performClick(); settle(1500); shot("u2-guard")
        check(repo.engine.messages(c2, null, 5).none { it.body.contains("4111") }) { "it went without asking" }
        words("Don\u2019t send").performClick(); settle(900); shot("u2-kept")
        compose.onAllNodesWithContentDescription("Send").onLast().performClick(); settle(1200); words("Send anyway").performClick(); settle(1500); shot("u2-sent")
        check(repo.engine.messages(c2, null, 5).any { it.body.contains("4111") }) { "Send anyway didn't send" }
        // Her number checked, then changed: the box gives way to the ask.
        app.parley.android.ui.settings.Verified.set(g.me()!!.id, "0".repeat(60)); repo.changeSettings(org.json.JSONObject().put("verifiedHold", true)); run { val until = System.currentTimeMillis() + 25_000; while (System.currentTimeMillis() < until && compose.onAllNodesWithText("Send anyway").fetchSemanticsNodes().isEmpty()) { settle(500) } }; shot("u3-held")
        words("Send anyway").performClick(); settle(1500); shot("u3-released")
    }

    /** Your channels and its drawer, Connect as a page of rows, the devices, and the Updates tab put away. */
    @Test
    fun settingsRows() {
        val repo = ParleyApp.instance.repo
        signUp(photo = false)
        val made = runBlocking { repo.action("createChannelAction", org.json.JSONArray().put(org.json.JSONObject().put("name", "Harbour swimmers").put("description", "Sunday swims").put("visibility", "discoverable")).toString()) }
        println("SHOW channel $made")
        app(); openRow("Chats"); settle(2500); shot("v1-chats")
        words("Your channels").performClick(); settle(1200); shot("v1-list"); words("Harbour swimmers").performClick(); settle(1200); shot("v1-channel")
        words("Channel type").performClick(); settle(1800); shot("v1-type")
        words("Create poll").performClick(); settle(1800); shot("v1-poll")
        val box = compose.onAllNodes(hasSetTextAction())
        box[0].performTextInput("Bondi or Bronte?"); box[1].performTextInput("Bondi"); box[2].performTextInput("Bronte"); settle(500); words("Send poll").performScrollTo().performClick(); settle(3000); shot("v1-polled")
        back(); app.parley.android.ui.components.Sheets.clear(); settle(500); back()
        low("Connect"); settle(1500); shot("v2-connect")
        words("Interests").performClick(); settle(1200); shot("v2-interests"); app.parley.android.ui.components.Sheets.clear(); settle(700)
        words("Languages").performClick(); settle(1200); shot("v2-languages"); app.parley.android.ui.components.Sheets.clear(); settle(700)
        compose.onAllNodesWithText("What others see", substring = true).onLast().performClick(); settle(1200); shot("v2-about"); app.parley.android.ui.components.Sheets.clear(); settle(700); back()
        repo.changeSettings(org.json.JSONObject().put("showUpdates", false)); settle(900); shot("v3-tabs")
    }

    /** Account's lock, and the last row of Notifications. */
    @Test
    fun settingsAccount() {
        signUp(); app(); openRow("Account"); settle(1800); shot("w1-account")
        compose.onAllNodesWithContentDescription("Encryption").onLast().performClick(); settle(900); shot("w1-lock")
        app.parley.android.ui.components.Sheets.clear(); settle(600); back(); openRow("Notifications"); settle(1200); scrollPage(); shot("w2-notify")
    }

    /** An album held back: a tap loads all of it, and the next opens it. */
    @Test
    fun settingsAlbum() {
        val repo = ParleyApp.instance.repo
        signUp(photo = false); val me = repo.engine.me()!!.id
        val f = friend("Ravi Kumar"); val chat = runBlocking { f.openDirect(me) }; f.sendText(chat, "From the weekend", null); Thread.sleep(800)
        runBlocking { repo.engine.openDirect(f.me()!!.id); repo.refresh() }
        repo.changeSettings(org.json.JSONObject().put("mediaAutoDownload", org.json.JSONObject().put("photos", "never").put("audio", "never").put("videos", "never").put("documents", "never")))
        app()
        f.sendAlbum(chat, (1..6).map { k -> jpeg(k, 900, 900).let { (b, bmp) -> uniffi.parley_core.AlbumPhoto(b, "image/jpeg", 900, 900, app.parley.android.data.Photos.thumbOf(bmp)) } }, "", null)
        until("the album arrives") { repo.engine.shared(chat, "media").any { it.media.size == 6 } }
        repo.openRequest.value = chat; settle(3000); shot("x1-held")
        words("+2").performTouchInput { down(center); up() }
        until("all six load") { runBlocking { app.parley.android.data.DeviceMedia.list(ParleyApp.instance) }.count { it.chatId == chat } >= 4 }
        settle(1200); shot("x1-loaded")
        words("+2").performTouchInput { down(center); up() }
        until("the album opens") { compose.onAllNodesWithText("4 of 6", substring = true).fetchSemanticsNodes().isNotEmpty() }
        settle(900); shot("x1-open")
    }

    /** Manage storage's limit: what goes to make room, what stays, and that nothing goes that the server hasn't got. */
    @Test
    fun settingsLimit() {
        fun sql(q: String) = ProcessBuilder("psql", "postgres://e2e:e2e-local-only@localhost:5432/parley_e2e", "-Atc", q).redirectErrorStream(true).start().let { p -> p.inputStream.bufferedReader().readText().trim().also { p.waitFor() } }
        val repo = ParleyApp.instance.repo; val ctx = ParleyApp.instance; val store = app.parley.android.data.DeviceMedia
        signUp(photo = false); val me = repo.engine.me()!!.id
        val f = friend("Ravi Kumar"); val chat = runBlocking { f.openDirect(me) }; f.sendText(chat, "From the weekend", null); Thread.sleep(800)
        runBlocking { repo.engine.openDirect(f.me()!!.id); repo.refresh() }
        app()
        // The first is large, so it goes in parts, as what can leave the server does.
        for (k in 1..5) { val (b, bmp) = jpeg(k, 1200, 900); f.sendPhoto(chat, if (k == 1) b + ByteArray(13 shl 20) else b, "image/jpeg", 1200, 900, app.parley.android.data.Photos.thumbOf(bmp), "", null); until("photo $k arrives", 120_000) { repo.engine.shared(chat, "media").size == k } }
        // Off the main thread, which they come back to.
        fun <T> away(run: suspend () -> T): T { val d = kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.Dispatchers.IO).async { runCatching { run() } }; until("done", 60_000) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); d.isCompleted }; return runBlocking { d.await() }.getOrThrow() }
        fun list(): List<app.parley.android.data.DeviceMedia.Item> = away { store.list(ctx) }.filter { it.chatId == chat }.sortedBy { it.sentAt }
        val all = repo.engine.shared(chat, "media").sortedBy { it.createdAt }
        until("they are sent whole") { repo.engine.shared(chat, "media").all { m -> m.media.all { it.src.startsWith("/media/") } } }
        for (m in all) runBlocking { repo.picture(m.media[0].src, 900) }
        until("they are kept here") { list().size == 5 }
        val ids = all.map { it.media[0].src.removePrefix("/media/") }
        // Kept long ago, the first longest; the third starred, the fifth from today; the first's bytes have left the server.
        list().forEachIndexed { i, it -> if (i < 4) it.files.forEach { x -> x.setLastModified(System.currentTimeMillis() - (60 - i) * 86_400_000L) } }
        runBlocking { repo.engine.star(all[2].id, true) }; until("starred") { list()[2].kept }
        sql("UPDATE media SET gone_at = 1 WHERE id = '${ids[0]}'")
        low("Your data"); settle(1500); words("Manage storage").performClick(); settle(3000); shot("y1-manage")
        words("Storage limit").performScrollTo(); settle(500); shot("y1-limit")
        compose.onNodeWithContentDescription("Storage limit").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.SetProgress) { it(2f) }; until("it is the limit") { store.limit(ctx) == 6L shl 30 }; settle(500); shot("y1-moved")
        org.junit.Assert.assertEquals(5, list().size)
        val sizes = list().map { it.bytes }
        away { store.setLimit(ctx, sizes[2] + sizes[4] + 1000) }
        org.junit.Assert.assertTrue(away { store.overBy(ctx, store.limit(ctx)) } > 0)
        // On mobile data nothing is sent back: the one the server hasn't got stays, and it says what more could go.
        val first = away { store.makeRoom(ctx, send = false) }
        org.junit.Assert.assertEquals("on mobile data", listOf(ids[0], ids[2], ids[4]), list().map { it.src.removePrefix("/media/") })
        org.junit.Assert.assertTrue(first.freed > 0 && first.left > 0)
        val made = away { store.makeRoom(ctx, send = true) }
        val left = list().map { it.src.removePrefix("/media/") }
        println("LIMIT freed ${made.freed} left ${made.left} of ${sizes.sum()}")
        org.junit.Assert.assertEquals("the starred one and today's stay", listOf(ids[2], ids[4]), left)
        org.junit.Assert.assertEquals("what went is the server's to keep, the first sent back to it", "3", sql("SELECT COUNT(*) FROM media WHERE id IN ('${ids[0]}','${ids[1]}','${ids[3]}') AND gone_at IS NULL AND held_at IS NOT NULL"))
        org.junit.Assert.assertEquals("", sql("SELECT held_at FROM media WHERE id = '${ids[2]}'"))
        settle(1500); shot("y1-after")
        // It comes back whole from the server.
        store.wanted(ctx, all[0].media[0].src)
        org.junit.Assert.assertNotNull(runBlocking { repo.picture(all[0].media[0].src, 900) })
        until("back here") { list().size == 3 }
        // Unreachable, nothing goes.
        list().forEach { it.files.forEach { x -> x.setLastModified(System.currentTimeMillis() - 60 * 86_400_000L) } }
        sql("DELETE FROM media WHERE id = '${ids[4]}'")
        away { store.setLimit(ctx, 1000); store.makeRoom(ctx, send = true) }
        org.junit.Assert.assertEquals("a file the server hasn't got stays", listOf(ids[2], ids[4]), list().map { it.src.removePrefix("/media/") })
    }
}
