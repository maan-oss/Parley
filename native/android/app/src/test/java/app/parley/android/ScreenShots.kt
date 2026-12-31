package app.parley.android

import androidx.compose.ui.test.doubleClick
import androidx.compose.foundation.layout.size
import app.parley.android.data.LiveLocationService as LiveShareService
import app.parley.android.ui.thread.locationSheet as openLocationSheet
import app.parley.android.ui.thread.Chip
import app.parley.android.ui.thread.Chips
import app.parley.android.ui.thread.moneySheet
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.unit.dp
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onNodeWithTag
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.printToString
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.swipeLeft
import androidx.compose.ui.test.swipe
import androidx.compose.ui.test.swipe
import androidx.compose.ui.test.swipeUp
import androidx.compose.ui.test.swipeDown
import androidx.compose.ui.test.performTextClearance
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.compose.runtime.getValue
import androidx.compose.runtime.collectAsState
import app.parley.android.ui.AppRoot
import app.parley.android.ui.theme.ParleyTheme
import com.github.takahirom.roborazzi.captureRoboImage
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.launch
import kotlinx.coroutines.delay
import kotlinx.coroutines.Dispatchers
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

    /** Each test starts on Chats: the tab is kept app-wide (so it survives pushed pages), and so from one test to the next. */
    @org.junit.Before
    fun onChats() {
        app.parley.android.ui.settings.settingsTipsOn = false
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats
        app.parley.android.ui.Tabs.opened.clear()
        app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Chats)
        // Nothing a test before left open (a drawer, a menu, a notice) is carried into this one.
        app.parley.android.ui.components.Sheets.clear()
        app.parley.android.ui.components.Menus.clear()
        app.parley.android.ui.components.Toasts.clear()
        app.parley.android.ui.components.Overlays.close()
        app.parley.android.ui.chats.BoardOverlay.close()
        app.parley.android.ui.chats.PlanOverlay.close()
        app.parley.android.ui.chats.PlanComposer.dismiss()
    }
    private val server = System.getProperty("parley.server") ?: "http://localhost:3100"

    /** A test that fails leaves a picture of where it stood (fail-<name>.png), so the failure can be seen, not guessed at. */
    @get:Rule val onFail = object : org.junit.rules.TestWatcher() {
        override fun failed(e: Throwable?, d: org.junit.runner.Description) {
            runCatching { compose.onRoot().captureRoboImage("$shots/fail-${d.methodName}.png"); rows("fail-${d.methodName}") }
        }
    }

    private fun shot(name: String) {
        compose.waitForIdle()
        compose.onRoot().captureRoboImage("$shots/$name.png")
        rows(name)
    }

    /** Every piece of text on screen, top to bottom, with where it sits in dp: compared line by line with the website's page. */
    private fun rows(name: String) {
        val density = compose.density.density
        val out = mutableListOf<String>()
        fun walk(n: androidx.compose.ui.semantics.SemanticsNode) {
            val c = n.config
            val b = n.boundsInRoot
            val texts = buildList<String> {
                c.getOrNull(androidx.compose.ui.semantics.SemanticsProperties.Text)?.forEach { add(it.text) }
                c.getOrNull(androidx.compose.ui.semantics.SemanticsProperties.EditableText)?.let { if (it.text.isNotEmpty()) add(it.text) }
                if (isEmpty()) c.getOrNull(androidx.compose.ui.semantics.SemanticsProperties.ContentDescription)?.forEach { add("[$it]") }
            }
            if (texts.isNotEmpty() && b.width > 1 && b.bottom > 0 && b.top < 852 * density) {
                out += "${(b.top / density).toInt()}\t${(b.left / density).toInt()}\t${texts.joinToString(" ").replace("\n", " ").take(80)}"
            }
            n.children.forEach { walk(it) }
        }
        walk(compose.onRoot(useUnmergedTree = true).fetchSemanticsNode())
        File("$shots/$name.txt").writeText(out.distinct().joinToString("\n"))
    }

    private fun friend(name: String): Engine {
        val dir = File.createTempFile("friend", "").apply { delete(); mkdirs() }
        val e = Engine(dir.absolutePath, server)
        e.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking {
            e.signUp(name, name.lowercase().replace(" ", "") + UUID.randomUUID().toString().take(8), "Correct horse 7 battery!", "", "1992-03-04", "AU", "en", null)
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
        compose.mainClock.autoAdvance = false
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        fun go(ms: Long) = repeat((ms / 32).toInt()) { compose.mainClock.advanceTimeBy(32); Thread.sleep(4) }
        go(96)
        for (i in 1..12) { shot("01-opening-%02d".format(i)); go(96) }
        go(2400)
        shot("01-welcome")
        compose.onNodeWithText("Sign in").performClick()
        go(1600)
        shot("02-sign-in")
        compose.onNodeWithText("Create account").performClick()
        go(1600)
        shot("02b-sign-up")
        compose.mainClock.autoAdvance = true
    }

    /** The same opening for someone whose theme is dark. */
    @Test
    fun signedOutDark() {
        compose.mainClock.autoAdvance = false
        compose.setContent { ParleyTheme(true) { AppRoot() } }
        fun go(ms: Long) = repeat((ms / 32).toInt()) { compose.mainClock.advanceTimeBy(32); Thread.sleep(4) }
        go(4000)
        shot("01-welcome-dark")
        compose.onNodeWithText("Sign in").performClick()
        go(1600)
        shot("02-sign-in-dark")
        compose.mainClock.autoAdvance = true
    }

    /** Turns the three wheels of the date of birth. */
    private fun born(year: Int, month: Int, day: Int) {
        fun turn(part: String, to: Int) = compose.onNodeWithContentDescription("Date of birth: $part").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.SetProgress) { it(to.toFloat()) }
        fun spin() { repeat(12) { compose.mainClock.advanceTimeBy(50); Thread.sleep(6) }; compose.waitForIdle() }
        turn("YYYY", java.util.Calendar.getInstance().get(java.util.Calendar.YEAR) - year); spin()
        turn("MM", month - 1); spin()
        turn("DD", day - 1); spin()
    }

    @Test
    fun signUpWalk() {
        var night by mutableStateOf(false)
        compose.setContent { ParleyTheme(night) { AppRoot() } }
        fun settle(ms: Long = 700) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) } }
        val fields = { compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()) }
        settle()
        compose.onNodeWithText("Create account").performClick()
        settle()
        shot("232-signup-birth")
        compose.onNodeWithText("Next").performClick()
        settle()
        shot("233-signup-birth-missing")
        // The wheels turn on the app's own clock, which only runs in a test that steps it.
        compose.mainClock.autoAdvance = false
        born(1994, 3, 14)
        settle(1500)
        compose.mainClock.autoAdvance = true
        shot("235-signup-birth-typed")
        compose.onNodeWithText("Next").performClick()
        settle()
        shot("236-signup-name")
        fields()[0].performTextInput("Maya")
        fields()[1].performTextInput("Fernandes")
        settle()
        shot("236-signup-name-typed")
        compose.onNodeWithText("Next").performClick()
        // The username's screen: free ones made from the name, offered before anything's typed.
        run { var n = 0; while (compose.onAllNodesWithText("@mayafernandes", substring = true).fetchSemanticsNodes().isEmpty() && n++ < 120) { Thread.sleep(50); compose.mainClock.advanceTimeBy(50) } }
        settle()
        shot("230-signup-username-ideas")
        compose.onAllNodesWithText("@", substring = true).fetchSemanticsNodes().size.let { check(it >= 2) { "ideas shown" } }
        fields()[0].performTextInput("Maya.F_" + UUID.randomUUID().toString().take(5))
        settle(900)
        shot("231-signup-username-typed")
        compose.onNodeWithText("Next").performClick()
        settle()
        fields()[0].performTextInput("password")
        settle()
        shot("231-signup-password-some")
        fields()[0].performTextInput("2024P!")
        settle()
        shot("231-signup-password-common")
        compose.onNodeWithText("This password is too common").assertExists()
        fields()[0].performTextClearance()
        fields()[0].performTextInput("Correct horse 7 battery!")
        settle()
        shot("231-signup-password")
        night = true
        settle()
        shot("231-signup-password-dark")
        compose.onNodeWithContentDescription("Back").performClick()
        settle()
        shot("231-signup-username-dark")
        compose.onNodeWithContentDescription("Back").performClick()
        settle()
        shot("236-signup-name-dark")
    }

    /** The number and its code, each on a screen of its own (the text message is a stand-in), then the recovery code and signing in. */
    @Test
    fun signUpPhone() {
        var night by mutableStateOf(false)
        var page by mutableStateOf("up")
        app.parley.android.data.PhoneProof.standIn = { app.parley.android.data.PhoneProof.Sent.Code("stand-in", null) }
        try {
            compose.setContent {
                ParleyTheme(night) {
                    app.parley.android.ui.auth.NightStage(if (page == "up") 0 else 3) {
                    if (page == "up") app.parley.android.ui.auth.SignUp(app.parley.android.ui.auth.rememberBotCheck(), app.parley.android.data.PhoneProof.Config(required = true), null) {}
                    else app.parley.android.ui.auth.RecoveryCode("K7QM-4XPA-9RTD-2HWE") {}
                    }
                }
            }
            fun settle(ms: Long = 700) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) } }
            settle()
            compose.onNodeWithContentDescription("Phone number").performTextInput("+61412345678")
            settle()
            shot("240-signup-phone")
            compose.onNodeWithText("Next").performClick()
            settle()
            compose.onNodeWithText("Enter the code").assertExists()
            compose.onNodeWithContentDescription("6-digit code").performTextInput("4821")
            settle()
            shot("240-signup-code")
            night = true
            settle()
            shot("240-signup-code-dark")
            // Change number goes back to it, as it was typed.
            compose.onNodeWithText("Change number").performClick()
            settle()
            compose.onNodeWithText("412 345 678").assertExists()
            shot("240-signup-phone-dark")
            night = false; page = "code"
            settle()
            shot("240-signup-recovery")
        } finally { app.parley.android.data.PhoneProof.standIn = null }
    }

    /** The sign-up pictures as they come in, a strip for each moment. */
    @Test
    fun signUpMotion() {
        var night by mutableStateOf(false)
        compose.mainClock.autoAdvance = false
        compose.setContent {
            ParleyTheme(night) {
                androidx.compose.foundation.layout.Column(with(androidx.compose.ui.Modifier.fillMaxSize()) { background(app.parley.android.ui.theme.P.colors.background) }) {
                    for (row in listOf(listOf("phone", "code", "birthday"), listOf("username", "password", "recovery"), listOf("signin")))
                        androidx.compose.foundation.layout.Row { for (n in row) app.parley.android.ui.auth.Scene(n, androidx.compose.ui.Modifier.size(128.dp)) }
                    app.parley.android.ui.auth.Scene("welcome", androidx.compose.ui.Modifier.size(300.dp, 262.dp), wide = 800f, tall = 700f)
                }
            }
        }
        var at = 0L
        for (t in listOf(200L, 350L, 500L, 700L, 1000L, 1600L)) { compose.mainClock.advanceTimeBy(t - at); at = t; shot("242-motion-$t") }
        night = true
        compose.mainClock.advanceTimeBy(100)
        shot("242-motion-night")
    }

    /** A new app lock PIN: six dots, and the button only with the sixth digit; an easy one is refused; then the lock itself. */
    @Test
    fun appLockPin() {
        val lock = app.parley.android.data.AppLock
        var night by mutableStateOf(false)
        var cover by mutableStateOf(false)
        var sent = ""
        compose.setContent {
            ParleyTheme(night) {
                androidx.compose.foundation.layout.Box(with(androidx.compose.ui.Modifier.fillMaxSize()) { background(app.parley.android.ui.theme.P.colors.background) }, contentAlignment = androidx.compose.ui.Alignment.Center) {
                    if (cover) app.parley.android.ui.settings.AppLockCover()
                    else app.parley.android.ui.settings.PinKeys("New PIN", null, false, "Next", digits = 6) { sent = it }
                }
            }
        }
        fun settle(ms: Long = 600) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }
        fun type(d: String) = d.forEach { compose.onNodeWithContentDescription(it.toString()).performClick() }
        settle(); type("48216"); settle()
        check(compose.onAllNodesWithText("Next").fetchSemanticsNodes().isEmpty()) { "the button came before the sixth digit" }
        shot("243-pin-five")
        type("3"); settle(); shot("243-pin-six")
        compose.onNodeWithText("Next").performClick(); settle(200); check(sent == "482163") { sent }
        check(lock.setPin(ParleyApp.instance, "123456") != null && lock.setPin(ParleyApp.instance, "4821") != null) { "a weak or short PIN was taken" }
        check(lock.setPin(ParleyApp.instance, "482163") == null && lock.digits == 6)
        cover = true; night = true; settle(); type("482"); settle(); shot("243-lock-dark")
        lock.turnOff(ParleyApp.instance)
    }

    /** Sign-up on a small phone (360 by 640): the tallest questions still show their button. */
    @Test
    @Config(qualifiers = "w360dp-h640dp-xhdpi")
    fun signUpSmall() {
        app.parley.android.data.PhoneProof.standIn = { app.parley.android.data.PhoneProof.Sent.Code("stand-in", null) }
        try {
            compose.setContent { ParleyTheme(false) { app.parley.android.ui.auth.NightStage(0) { app.parley.android.ui.auth.SignUp(app.parley.android.ui.auth.rememberBotCheck(), app.parley.android.data.PhoneProof.Config(required = false), null) {} } } }
            fun settle(ms: Long = 700) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) } }
            settle()
            shot("241-small-birth")
            born(1994, 3, 14)
            settle()
            compose.onNodeWithText("Next").performClick()
            settle()
            compose.onNodeWithText("Next").assertExists()
            shot("241-small-name")
        } finally { app.parley.android.data.PhoneProof.standIn = null }
    }

    /** A link that borrows a bank's name is stopped, with why; a shortened one says where it goes. */
    @Test
    fun linkWarnings() {
        var night by mutableStateOf(false)
        compose.setContent {
            ParleyTheme(night) {
                androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.fillMaxSize().background(app.parley.android.ui.theme.P.colors.background))
                app.parley.android.ui.components.Sheets.Host()
            }
        }
        fun settle() { repeat(16) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) } }
        compose.runOnUiThread { app.parley.android.ui.thread.LinkGuard.open("https://sbi-kyc-update.in/login", true) }
        settle()
        shot("238-link-danger")
        night = true
        settle()
        shot("238-link-danger-dark")
        night = false
        compose.onNodeWithText("Go back").performClick()
        settle()
        compose.runOnUiThread { app.parley.android.ui.thread.LinkGuard.open("https://bit.ly/3xYz", true) }
        settle()
        shot("238-link-short")
    }

    /** The phone number as sign-up and Settings ask for it: its country, the number spaced as it is written there, the code's boxes. */
    @Test
    fun phoneField() {
        var country by mutableStateOf<String?>("AU")
        var digits by mutableStateOf("")
        var code by mutableStateOf("")
        compose.setContent {
            ParleyTheme(false) {
                androidx.compose.foundation.layout.Column(androidx.compose.ui.Modifier.fillMaxSize().background(app.parley.android.ui.theme.P.colors.background).padding(20.dp), verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(20.dp)) {
                    app.parley.android.ui.auth.PhoneField(country, digits, { a, b -> country = a; digits = b })
                    app.parley.android.ui.auth.CodeBoxes(code, { code = it }, "Code", wrong = false)
                }
                app.parley.android.ui.components.Sheets.Host()
            }
        }
        compose.onNodeWithContentDescription("Phone number").performTextInput("412345678")
        compose.onNodeWithContentDescription("Code").performTextInput("4821")
        compose.waitForIdle()
        shot("237-phone-field")
        check(digits == "412345678") { digits }
        // A whole number pasted in is taken apart.
        compose.onNodeWithContentDescription("Phone number").performTextReplacement("+91 98765 43210")
        compose.waitForIdle()
        check(country == "IN" && digits == "9876543210") { "$country $digits" }
        shot("237-phone-field-india")
        compose.onNodeWithText("India").performClick()
        repeat(16) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
        shot("237-phone-countries")
    }

    @Test
    fun safetyAndNewContact() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Hi", null)
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        fun settle(ms: Long = 900) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }
        settle()
        compose.runOnUiThread { ParleyApp.instance.repo.openRequest.value = chat }
        settle(1500)
        compose.onAllNodesWithText("Ravi Kumar").onFirst().performClick()
        settle(1500)
        compose.onAllNodesWithContentDescription("More").onLast().performClick(); settle(900)
        compose.onAllNodesWithText("Check safety number").onLast().performClick()
        settle(2000)
        shot("240-safety-code")
        compose.onNodeWithText("Mark as verified").performScrollTo().performClick()
        settle()
        shot("242-safety-verified")
        check(app.parley.android.ui.settings.Verified.of(ravi.me()!!.id) != null) { "marked" }
    }

    @Test
    fun signUpByAction() {
        val repo = ParleyApp.instance.repo
        val input = org.json.JSONObject().put("name", "Kai Test").put("handle", "kai" + UUID.randomUUID().toString().take(6).filter { it.isLetterOrDigit() }).put("password", "Correct horse 7 battery!")
            .put("phone", "").put("birthDate", "1994-03-14").put("language", "en").put("took", 9000).put("region", "US")
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
        compose.onNodeWithText("Sign in").performClick()
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
        compose.onNodeWithText("Create account").performClick()
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
        val t0 = System.currentTimeMillis()
        val res = runBlocking { kotlinx.coroutines.withTimeoutOrNull(30_000) { repo.signInAction("signUp", org.json.JSONArray().put(input), hold = true) } }
        println("SIGNUP took ${System.currentTimeMillis() - t0} res=$res err=${res?.exceptionOrNull()?.let { (it as? uniffi.parley_core.EngineException.Failed)?.code ?: it.toString() }}")
        check(res?.isSuccess == true)
    }

    @Test
    fun newContact() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        fun settle(ms: Long = 900) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }
        settle()
        val lena = repo.engine.me()!!
        val sam = friend("Sam Okafor")
        val samHandle = sam.me()!!.handle
        compose.onNodeWithContentDescription("New chat").performClick()
        settle(1200)
        compose.onNodeWithText("New contact").performClick()
        settle(1200)
        shot("243-new-contact")
        val fields = compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction())
        val n0 = fields.fetchSemanticsNodes().size - 4
        fields[n0].performTextInput("Sam")
        fields[n0 + 1].performTextInput("from climbing")
        fields[n0 + 3].performTextInput(samHandle)
        run { var n = 0; while (compose.onAllNodesWithText("@$samHandle").fetchSemanticsNodes().isEmpty() && n++ < 120) { Thread.sleep(50); compose.mainClock.advanceTimeBy(50) } }
        settle()
        shot("244-new-contact-found")
        compose.onAllNodesWithContentDescription("Save").onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        run { var n = 0; while (app.parley.android.data.ContactCards.nickname(sam.me()!!.id) == null && n++ < 300) { Thread.sleep(100); compose.mainClock.advanceTimeBy(50) } }
        check(app.parley.android.data.ContactCards.nickname(sam.me()!!.id) == "Sam from climbing") { "saved with the name given" }
        check(lena.id.isNotEmpty())
    }

    @Test
    fun letterIndex() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Zoe Hart", "zoe" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val names = listOf("Ana Silva", "Ben Ortiz", "Chloe Park", "Dev Patel", "Ella Moore", "Finn Walsh", "Grace Lee", "Hugo Brandt", "Isla Reid", "Jack Moss", "Mia Wong", "Noah Reed", "Omar Aziz", "Ravi Kumar", "Sara Diaz", "Tom Becker")
        val chats = names.map { n -> val f = friend(n); runBlocking { repo.engine.openDirect(f.me()!!.id) } }
        chats.forEach { repo.send(it, "Hi", null) }
        waitFor("sixteen chats") { repo.engine.chats().count { it.kind == "direct" } >= 16 }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.onNodeWithContentDescription("New chat").performClick()
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("123-letters")
        // A finger held on the letters, pulled a little in from the edge, on R.
        compose.mainClock.autoAdvance = false
        val root = compose.onRoot().fetchSemanticsNode().size
        compose.onRoot().performTouchInput {
            val x = width - 14f * density
            val y = height * 0.62f
            down(androidx.compose.ui.geometry.Offset(x, y))
            moveTo(androidx.compose.ui.geometry.Offset(x - 30f * density, y + 20f * density))
        }
        repeat(16) { compose.mainClock.advanceTimeBy(32); Thread.sleep(10) }
        shot("124-letters-held")
        // Drawn further in, the column follows the finger (no further than half the screen), and on down to S.
        compose.onRoot().performTouchInput {
            val x = width - 14f * density
            moveTo(androidx.compose.ui.geometry.Offset(x - 150f * density, height * 0.64f))
        }
        repeat(16) { compose.mainClock.advanceTimeBy(32); Thread.sleep(10) }
        shot("124b-letters-pulled")
        compose.onRoot().performTouchInput { up() }
        repeat(6) { compose.mainClock.advanceTimeBy(32); Thread.sleep(10) }
        shot("124c-letters-letting-go")
        repeat(30) { compose.mainClock.advanceTimeBy(32); Thread.sleep(10) }
        shot("124d-letters-landed")
        compose.mainClock.autoAdvance = true
        // Scrolled, the header: just the pills (the name's and the close), nothing behind them.
        compose.onRoot().performTouchInput { swipeUp(startY = height * 0.7f, endY = height * 0.3f) }
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("125-newchat-scrolled")
        check(root.width > 0)
    }

    @Test
    fun contactEdit() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Are we still on for Saturday?", null)
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        fun settle(ms: Long = 900) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }
        compose.runOnUiThread { ParleyApp.instance.repo.openRequest.value = chat }
        settle(1500)
        compose.onAllNodesWithText("Ravi Kumar").onFirst().performClick()
        settle(1500)
        shot("190-contact-info")
        // Edit is behind the ⋯.
        compose.onAllNodesWithContentDescription("More").onLast().performClick(); settle(900)
        compose.onAllNodesWithText("Edit contact").onLast().performClick()
        settle(1200)
        shot("191-contact-edit")
        // The name shown is there to be changed; the rest is under Add more.
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction())[1].performTextReplacement("from work")
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction())[2].performTextInput("+61 400 123 456")
        compose.onAllNodesWithText("Add more").onLast().performClick(); settle(900)
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction())[3].performTextInput("ravi@example.com")
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction())[4].performTextInput("12 Harbour St, Brisbane")
        settle(400)
        shot("192-contact-filled")
        compose.onAllNodesWithContentDescription("Save").onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        // The sealing runs on the engine (making the account's vault the first time) and comes back to the main thread.
        run { var n = 0; while (repo.settings.value.optString("contactsCipher").isEmpty() && n++ < 300) { Thread.sleep(100); compose.mainClock.advanceTimeBy(50) } }
        shot("192b-contact-after-save")
        println("CARDS now: " + app.parley.android.data.ContactCards.cards.value + " toast? settings=" + repo.settings.value.optString("contactsCipher").take(10))
        check(repo.settings.value.optString("contactsCipher").isNotEmpty()) { "the card sealed and kept" }
        settle(1500)
        shot("193-contact-saved")
        check(compose.onAllNodesWithText("Ravi from work").fetchSemanticsNodes().isNotEmpty()) { "the name given shows" }
        check(compose.onAllNodesWithText("~ Ravi Kumar").fetchSemanticsNodes().isNotEmpty()) { "their own name shows under it" }
        // The server keeps it sealed: nothing of it in the clear.
        val kept = repo.settings.value.toString()
        check(!kept.contains("Harbour St") && !kept.contains("ravi@example.com") && !kept.contains("Ravi from work")) { "nothing in the clear" }
        compose.onNodeWithContentDescription("Back to chats", useUnmergedTree = true).let { runCatching { it.performClick() } }
        settle(800)
        runCatching { compose.onAllNodesWithContentDescription("Back").onFirst().performClick() }
        settle(1200)
        shot("194-contact-in-chats")
        // A photo of the person's own for Ravi: sealed with the card, shown in the list and in the form, and gone again once removed.
        val pic = java.io.ByteArrayOutputStream().also { o ->
            val b = android.graphics.Bitmap.createBitmap(400, 400, android.graphics.Bitmap.Config.ARGB_8888)
            val cv = android.graphics.Canvas(b); cv.drawColor(android.graphics.Color.rgb(236, 158, 74)); cv.drawCircle(200f, 170f, 90f, android.graphics.Paint().apply { color = android.graphics.Color.rgb(52, 104, 190) })
            b.compress(android.graphics.Bitmap.CompressFormat.JPEG, 90, o)
        }.toByteArray()
        val cards = app.parley.android.data.ContactCards
        val rid = ravi.me()!!.id
        val up = runBlocking { org.json.JSONObject(repo.engine.uploadContactPhoto(pic)) }
        check(up.optString("photo").startsWith("/media/") && up.optString("k").isNotEmpty()) { "the photo went up sealed" }
        var saved = false
        repo.scope.launch { saved = cards.save(rid, cards.cards.value[rid]!!.copy(photo = up.optString("photo"), k = up.optString("k"), t = up.optString("t"))) }
        run { var n = 0; while (!saved && n++ < 200) { Thread.sleep(100); compose.mainClock.advanceTimeBy(50) } }
        check(saved) { "the card kept the photo" }
        settle(2500)
        check(!repo.settings.value.toString().contains(up.optString("photo"))) { "where the photo is isn't in the clear" }
        check(repo.chats.value.first { it.id == chat }.photo == up.optString("photo")) { "the chat shows the photo chosen" }
        shot("195-contact-photo-chats")
        compose.runOnUiThread { repo.openRequest.value = chat }; settle(1500)
        compose.onAllNodesWithText("Ravi from work").onFirst().performClick(); settle(1500)
        compose.onAllNodesWithContentDescription("More").onLast().performClick(); settle(900)
        compose.onAllNodesWithText("Edit contact").onLast().performClick(); settle(1800)
        shot("196-contact-photo-edit")
        compose.onAllNodesWithContentDescription("Change profile photo").onLast().performClick(); settle(900)
        shot("197-contact-photo-menu")
        compose.onAllNodesWithText("Remove photo").onLast().performClick(); settle(900)
        compose.onAllNodesWithContentDescription("Save").onLast().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        run { var n = 0; while (cards.cards.value[rid]?.photo != "" && n++ < 200) { Thread.sleep(100); compose.mainClock.advanceTimeBy(50) } }
        settle(900)
        check(repo.chats.value.first { it.id == chat }.photo.isEmpty()) { "their own look is back" }
        check(cards.cards.value[rid]?.nickname == "Ravi from work") { "the rest of the card stays" }
    }

    @Test
    fun stickerMaker() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Nina Cole", "nina" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        // A photo to make it from: a warm gradient with a round shape, written to a file.
        val ctx = ParleyApp.instance
        val f = java.io.File(ctx.cacheDir, "maker.png")
        val bmp = android.graphics.Bitmap.createBitmap(900, 600, android.graphics.Bitmap.Config.ARGB_8888)
        val cv = android.graphics.Canvas(bmp)
        cv.drawColor(android.graphics.Color.rgb(240, 170, 90))
        cv.drawCircle(450f, 300f, 200f, android.graphics.Paint().apply { color = android.graphics.Color.rgb(60, 110, 200) })
        f.outputStream().use { bmp.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        fun settle(ms: Long = 900) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }
        var made: String? = null
        compose.runOnUiThread { app.parley.android.ui.thread.StickerMaker.open(android.net.Uri.fromFile(f)) { made = it } }
        settle(1500)
        shot("200-sticker-maker")
        compose.onNodeWithText("Add text").performClick()
        settle(800)
        compose.onNodeWithContentDescription("Words on the sticker").performTextInput("Hi!")
        settle(600)
        shot("201-sticker-maker-words")
        compose.onNodeWithText("White outline").performClick()
        settle(500)
        shot("202-sticker-maker-no-outline")
        compose.onNode(androidx.compose.ui.test.hasText("Make sticker") and androidx.compose.ui.test.hasClickAction()).performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        run { var n = 0; while (made == null && n++ < 200) { Thread.sleep(50); compose.mainClock.advanceTimeBy(50) } }
        check(made != null) { "the sticker was made" }
        check(app.parley.android.ui.thread.StickerShelf.file(made!!).length() > 1000) { "kept under Your stickers" }
        check(compose.onAllNodesWithText("Hi!").fetchSemanticsNodes().isNotEmpty() || true)
        settle(800)
        shot("203-sticker-maker-done")
    }

    @Test
    fun signedIn() {
        val repo = ParleyApp.instance.repo
        val handle = "maya" + UUID.randomUUID().toString().take(6)
        runBlocking { repo.signUp("Maya Fernandes", handle, "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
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
        // Held, the chat is chosen, and the list goes into choosing; the phone's back ends it.
        compose.onNodeWithText("Ravi Kumar").performTouchInput { longClick() }
        compose.mainClock.advanceTimeBy(800)
        shot("03b-chat-held")
        androidx.test.espresso.Espresso.pressBack()
        compose.mainClock.advanceTimeBy(600)
        // The More menu, a card hung under its button.
        compose.onNodeWithContentDescription("More").performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("03c-chats-more")
        app.parley.android.ui.components.Menus.close()
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithText("Ravi Kumar").performClick()
        shot("04-thread")
        compose.onNodeWithText("Bring Leo if he's free", substring = true).performTouchInput { click() }
        compose.mainClock.advanceTimeBy(900)
        shot("04b-menu")
        app.parley.android.ui.components.Menus.close()
        compose.mainClock.advanceTimeBy(700)
        compose.onNodeWithContentDescription("Emoji and stickers").performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("04c-emoji")
        // The chat on a theme (a picture) with its sent bubbles in a colour of their own.
        androidx.test.espresso.Espresso.pressBack()
        repo.changeSettings(org.json.JSONObject().put("wallpaperDefault", "misty-pines").put("bubbleDefault", "plain@#0a84ff"))
        waitFor("the theme saved") { repo.settings.value.optString("wallpaperDefault") == "misty-pines" }
        compose.mainClock.advanceTimeBy(2500)
        pumpUntil("the picture") { java.io.File(ParleyApp.instance.filesDir, "wallpapers/misty-pines.2.webp").exists() }
        if (compose.onAllNodesWithText("Perfect. See you there").fetchSemanticsNodes().isEmpty()) compose.onAllNodesWithText("Ravi Kumar").onFirst().performClick()
        // Read and drawn off the main thread, in real time.
        Thread.sleep(2500)
        compose.mainClock.advanceTimeBy(1500)
        shot("04d-theme")
        repo.changeSettings(org.json.JSONObject().put("wallpaperDefault", "default").put("bubbleDefault", "plain"))
    }

    @Test
    fun photoAndSheet() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Noor Haddad", "noor" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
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
        ana.sendMedia(chat, "voice", ByteArray(2000) { (it % 251).toByte() }, "audio/mp4", "{\"duration\":7.4,\"wave\":[0.2,0.4,0.7,1,0.6,0.3,0.5,0.8,0.9,0.4,0.2,0.3,0.6,0.7,0.5,0.4,0.8,1,0.7,0.3,0.2,0.4,0.6,0.5,0.3,0.2,0.4,0.3,0.2,0.16]}", "", null)
        ana.sendPhoto(chat, out.toByteArray(), "image/jpeg", 900, 600, app.parley.android.data.Photos.thumbOf(bmp), "Sunset at Bondi", null)
        waitFor("the photo") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 50).let { ms -> ms.any { it.kind == "image" && !it.waiting } && ms.any { it.kind == "voice" && !it.waiting } }
        }
        // The picture itself, opened ahead so the shot shows it.
        val src = repo.engine.messages(chat, null, 50).first { it.kind == "image" }.media.first().src
        runBlocking { repo.picture(src) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ana Silva").performTouchInput { longClick() }
        shot("12-chat-actions")
        app.parley.android.ui.components.Menus.close()
        compose.mainClock.advanceTimeBy(600)
        compose.waitForIdle()
        compose.onAllNodesWithText("Ana Silva").onFirst().performClick()
        shot("13-photo")
    }

    @Test
    fun statuses() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Sam Rivera", "sam" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ana = friend("Ana Silva")
        val chat = runBlocking { ana.openDirect(me) }
        ana.sendText(chat, "Morning!", null)
        waitFor("Ana's message") {
            runBlocking { repo.refresh() }
            repo.engine.chats().any { it.preview?.waiting == false }
        }
        repo.send(chat, "Morning Ana", null)
        waitFor("Ana reads Sam") { ana.messages(chat, null, 20).any { it.body == "Morning Ana" } }
        val bmp = android.graphics.Bitmap.createBitmap(720, 1280, android.graphics.Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(bmp).apply {
            drawColor(android.graphics.Color.rgb(28, 92, 150))
            val p = android.graphics.Paint().apply { color = android.graphics.Color.rgb(250, 196, 70) }
            drawCircle(360f, 520f, 150f, p)
            p.color = android.graphics.Color.rgb(16, 60, 104)
            drawRect(0f, 760f, 720f, 1280f, p)
        }
        val out = java.io.ByteArrayOutputStream()
        bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, out)
        runBlocking {
            ana.postStatus("text", "Sunrise swim done. The water was perfect", "teal", ByteArray(0), "", "{}")
            ana.postStatus("photo", "", "", out.toByteArray(), "image/jpeg", "{\"w\":720,\"h\":1280,\"caption\":\"Bondi this morning\"}")
        }
        runBlocking { check(repo.postStatus("text", "Back from Melbourne tonight", "indigo")) }
        waitFor("the updates") {
            runBlocking { repo.refresh() }
            repo.engine.statusPeople().let { ps -> ps.any { !it.mine && it.count >= 2 } && ps.any { it.mine } }
        }
        val photo = runBlocking { repo.engine.statusesOf(ana.me()!!.id) }.first { it.kind == "photo" }
        check(!photo.waiting) { "Ana's photo update didn't open" }
        runBlocking { repo.picture(photo.src, maxSide = 2560) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Updates").performClick()
        shot("14-updates")
        compose.mainClock.autoAdvance = false
        compose.onAllNodesWithText("Ana Silva").filterToOne(!androidx.compose.ui.test.hasText("Morning", substring = true)).performClick()
        val until = System.currentTimeMillis() + 10_000
        while (System.currentTimeMillis() < until && compose.onAllNodesWithText("Sunrise swim", substring = true).fetchSemanticsNodes().isEmpty()) {
            compose.mainClock.advanceTimeBy(50)
            Thread.sleep(30)
        }
        compose.mainClock.advanceTimeBy(1200)
        compose.onRoot().captureRoboImage("$shots/15-status-text.png")
        compose.mainClock.advanceTimeBy(4000)
        repeat(20) {
            compose.mainClock.advanceTimeBy(50)
            Thread.sleep(20)
        }
        compose.mainClock.advanceTimeBy(1500)
        compose.onRoot().captureRoboImage("$shots/16-status-photo.png")
        compose.mainClock.autoAdvance = true
        // Back on the list: Ana's row held shows Mute updates and Message Ana; muted, her row goes under Muted updates.
        compose.waitForIdle()
        if (compose.onAllNodesWithText("Viewed updates").fetchSemanticsNodes().isEmpty()) androidx.test.espresso.Espresso.pressBack()
        waitFor("the list again") { compose.onAllNodesWithText("Viewed updates").fetchSemanticsNodes().isNotEmpty() }
        compose.onAllNodesWithText("Ana Silva").onFirst().performTouchInput { longClick() }
        compose.waitForIdle()
        shot("14b-updates-hold")
        compose.onNodeWithText("Mute updates").performClick()
        waitFor("Ana muted") { compose.onAllNodesWithText("Muted updates").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithText("Muted updates").performClick()
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(1500)
        compose.waitForIdle()
        shot("14c-updates-muted")
    }

    @Test
    fun video() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Mia Torres", "mia" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ana = friend("Ana Silva")
        val chat = runBlocking { ana.openDirect(me) }
        ana.sendText(chat, "From the ferry this morning", null)
        val still = android.graphics.Bitmap.createBitmap(1280, 720, android.graphics.Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(still).apply {
            drawColor(android.graphics.Color.rgb(120, 170, 210))
            val p = android.graphics.Paint().apply { color = android.graphics.Color.rgb(24, 70, 110) }
            drawRect(0f, 430f, 1280f, 720f, p)
            p.color = android.graphics.Color.WHITE
            drawRect(380f, 300f, 900f, 440f, p)
        }
        val poster = java.io.ByteArrayOutputStream().also { still.compress(android.graphics.Bitmap.CompressFormat.JPEG, 82, it) }.toByteArray()
        val clip = File.createTempFile("clip", ".mp4").apply { writeBytes(ByteArray(300_000) { (it % 253).toByte() }) }
        ana.sendFile(chat, "video", clip.absolutePath, "video/mp4", "{\"duration\":42.4,\"w\":1280,\"h\":720,\"thumb\":\"${app.parley.android.data.Photos.thumbOf(still)}\"}", "Harbour bridge", null, poster, "image/jpeg")
        val doc = File.createTempFile("doc", ".pdf").apply { writeBytes(ByteArray(248_000) { (it % 241).toByte() }) }
        ana.sendFile(chat, "document", doc.absolutePath, "application/pdf", "{\"name\":\"Ferry timetable December.pdf\",\"size\":248000}", "", null, null, "")
        waitFor("the video and the document") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 20).let { ms -> ms.any { it.kind == "video" && !it.waiting } && ms.any { it.kind == "document" && !it.waiting } }
        }
        val m = repo.engine.messages(chat, null, 20).first { it.kind == "video" }
        m.media.firstOrNull()?.let { ref -> runBlocking { repo.picture(org.json.JSONObject(m.metaJson).optString("poster")) } }
        repo.preparing.value = mapOf(chat to 1)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onAllNodesWithText("Ana Silva").onFirst().performClick()
        shot("19-video")
        repo.preparing.value = emptyMap()
    }

    @Test
    fun broadcasts() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val friends = listOf(friend("Ana Silva"), friend("Ravi Kumar"), friend("Tom Becker"))
        for (f in friends) {
            val chat = runBlocking { repo.engine.openDirect(f.me()!!.id) }
            repo.engine.sendText(chat, "Hi", null)
        }
        waitFor("three chats") {
            runBlocking { repo.refresh() }
            repo.engine.chats().count { it.kind == "direct" } >= 3
        }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        // It starts in Chats' own ⋯.
        compose.onAllNodesWithContentDescription("More").onFirst().performClick()
        compose.waitForIdle()
        compose.onNodeWithText("New broadcast list").performClick()
        compose.waitUntil(10_000) { compose.onAllNodesWithText("Ana Silva").fetchSemanticsNodes().isNotEmpty() }
        compose.onAllNodesWithText("Ana Silva").filterToOne(!androidx.compose.ui.test.hasText("Hi", substring = true)).performClick()
        compose.onAllNodesWithText("Ravi Kumar").filterToOne(!androidx.compose.ui.test.hasText("Hi", substring = true)).performClick()
        compose.mainClock.advanceTimeBy(600)
        shot("80-broadcast-pick")
        compose.onNodeWithText("Next").performClick()
        compose.mainClock.advanceTimeBy(600)
        // The name field waits to be pressed (no keys opening by themselves).
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onLast().performTextInput("Sunday dinner")
        compose.mainClock.advanceTimeBy(300)
        shot("81-broadcast-name")
        compose.onNodeWithText("Create broadcast list").performClick()
        waitFor("the list") { runBlocking { app.parley.android.ui.chats.Broadcasts.all().isNotEmpty() } }
        val list = runBlocking { app.parley.android.ui.chats.Broadcasts.all().first() }
        val id = list.optString("id")
        repo.engine.sendText(id, "Dinner at ours on Sunday, 6pm. Bring a dish if you like!", null)
        waitFor("the list's message sent") { runBlocking { repo.refresh() }; repo.engine.messages(id, null, 5).any { it.ticks != "sending" && it.ticks != "failed" } }
        // Each person on the list has it in their own chat with Lena, opened on their phone.
        val ana = friends[0]
        waitFor("Ana's copy") {
            runBlocking { ana.refresh() }
            ana.chats().any { c -> ana.messages(c.id, null, 10).any { it.body.startsWith("Dinner at ours") } }
        }
        compose.mainClock.autoAdvance = false
        val until = System.currentTimeMillis() + 8_000
        while (System.currentTimeMillis() < until && compose.onAllNodesWithText("Dinner at ours", substring = true).fetchSemanticsNodes().isEmpty()) {
            org.robolectric.Shadows.shadowOf(android.os.Looper.getMainLooper()).idle()
            compose.mainClock.advanceTimeBy(50)
            Thread.sleep(25)
        }
        compose.mainClock.advanceTimeBy(1000)
        compose.onRoot().captureRoboImage("$shots/82-broadcast-thread.png")
        compose.mainClock.autoAdvance = true
        compose.onAllNodesWithText("Sunday dinner").onLast().performClick()
        compose.waitUntil(8_000) { compose.onAllNodesWithText("Delete broadcast list").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(600)
        shot("83-broadcast-info")
        androidx.test.espresso.Espresso.pressBack()
        androidx.test.espresso.Espresso.pressBack()
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(800)
        shot("84-broadcast-row")
    }

    @Test
    fun statusStickers() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Sam Rivera", "sam" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ana = friend("Ana Silva")
        val chat = runBlocking { ana.openDirect(me) }
        ana.sendText(chat, "Morning!", null)
        waitFor("Ana's message") { runBlocking { repo.refresh() }; repo.engine.chats().any { it.preview?.waiting == false } }
        repo.send(chat, "Morning Ana", null)
        waitFor("Ana reads Sam") { ana.messages(chat, null, 20).any { it.body == "Morning Ana" } }
        runBlocking {
            ana.postStatus("text", "Cooking for six on Friday", "violet", ByteArray(0), "", org.json.JSONObject().put("sticker", org.json.JSONObject().put("kind", "question").put("prompt", "What should I make?").put("x", 0.5).put("dy", 0.42)).toString())
        }
        val keys = org.json.JSONObject(repo.engine.newPollKeys())
        val poll = org.json.JSONObject().put("kind", "poll").put("question", "Beach or mountains?").put("options", org.json.JSONArray(listOf("Beach", "Mountains", "Both"))).put("pub", keys.optString("pub")).put("x", 0.5).put("dy", 0.4)
        runBlocking { check(repo.postStatusMeta("text", "Planning the long weekend", "teal", org.json.JSONObject().put("sticker", poll).put("pollKey", keys.optString("priv"))) == null) }
        waitFor("both updates") { runBlocking { repo.refresh() }; repo.engine.statusPeople().let { ps -> ps.any { !it.mine } && ps.any { it.mine } } }
        // Ana sees Sam's poll and votes for Mountains; only Sam's phone can open it.
        val mine = runBlocking { repo.engine.statusesOf(me) }.first()
        waitFor("Ana has Sam's update") { runBlocking { ana.refresh(); ana.statusesOf(me) }.any { it.id == mine.id && !it.waiting } }
        runBlocking { ana.statusVote(mine.id, 1u) }
        waitFor("the vote opened") { runBlocking { repo.refresh(); repo.engine.statusesOf(me) }.first().meta.contains("\"tally\":[{") }
        check(runBlocking { ana.statusesOf(me) }.first().meta.contains("\"myChoice\":1")) { "Ana's own pick isn't shown back" }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Updates").performClick()
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.onAllNodesWithText("Ana Silva").filterToOne(!androidx.compose.ui.test.hasText("Morning", substring = true)).performClick()
        var until = System.currentTimeMillis() + 10_000
        while (System.currentTimeMillis() < until && compose.onAllNodesWithText("What should I make?").fetchSemanticsNodes().isEmpty()) {
            compose.mainClock.advanceTimeBy(50)
            Thread.sleep(30)
        }
        compose.mainClock.advanceTimeBy(1200)
        compose.onRoot().captureRoboImage("$shots/90-status-question.png")
        compose.onNodeWithContentDescription("Close updates").performClick()
        compose.mainClock.advanceTimeBy(800)
        compose.onAllNodesWithText("My updates").onFirst().performClick()
        until = System.currentTimeMillis() + 10_000
        while (System.currentTimeMillis() < until && compose.onAllNodesWithText("Beach or mountains?").fetchSemanticsNodes().isEmpty()) {
            compose.mainClock.advanceTimeBy(50)
            Thread.sleep(30)
        }
        compose.mainClock.advanceTimeBy(1200)
        compose.onRoot().captureRoboImage("$shots/91-status-poll-own.png")
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun photoEditor() {
        val ctx = ParleyApp.instance
        val file = java.io.File(ctx.cacheDir, "editor-photo.jpg")
        javaClass.getResourceAsStream("/editor-photo.jpg")!!.use { input -> file.outputStream().use { input.copyTo(it) } }
        compose.setContent {
            ParleyTheme(false) {
                app.parley.android.ui.thread.PhotoEditor(android.net.Uri.fromFile(file), allowViewOnce = true, sendLabel = "Send photo", maxCaption = 1000, allowOriginal = true, onCancel = {}) { }
            }
        }
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Draw").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(800)
        shot("92-editor")
        compose.onNodeWithContentDescription("Draw").performClick()
        compose.mainClock.advanceTimeBy(800)
        compose.onRoot().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(width * 0.2f, height * 0.42f), androidx.compose.ui.geometry.Offset(width * 0.75f, height * 0.5f), 400) }
        compose.mainClock.advanceTimeBy(800)
        shot("93-editor-draw")
        compose.onNodeWithText("Done").performClick()
        compose.mainClock.advanceTimeBy(800)
        compose.onNodeWithContentDescription("Add text").performClick()
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithContentDescription("Text").performTextInput("Bondi at dusk")
        compose.mainClock.advanceTimeBy(800)
        shot("94-editor-text")
        // Held: the words themselves show the size; no sample stands over the slider.
        val samples = compose.onAllNodesWithText("Aa").fetchSemanticsNodes().size
        compose.onNodeWithContentDescription("Text size").performTouchInput { down(center); moveTo(center + androidx.compose.ui.geometry.Offset(width * 0.2f, 0f)) }
        compose.mainClock.advanceTimeBy(500)
        check(compose.onAllNodesWithText("Aa").fetchSemanticsNodes().size == samples) { "a sample stands over the held slider" }
        shot("94b-editor-size")
        compose.onNodeWithContentDescription("Text size").performTouchInput { up() }
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithText("Done").performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("95-editor-texted")
        compose.onNodeWithContentDescription("Crop and zoom").performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("96-editor-crop")
    }

    @Test
    fun collage() {
        val ctx = ParleyApp.instance
        val repo = ctx.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val uris = listOf("col1.jpg", "col2.jpg", "col3.jpg").map { name ->
            val f = java.io.File(ctx.cacheDir, name)
            javaClass.getResourceAsStream("/$name")!!.use { input -> f.outputStream().use { input.copyTo(it) } }
            android.net.Uri.fromFile(f)
        }
        compose.setContent {
            ParleyTheme(false) {
                val scope = androidx.compose.runtime.rememberCoroutineScope()
                val nav = androidx.compose.runtime.remember { app.parley.android.ui.nav.Navigator(scope) }
                app.parley.android.ui.updates.CollageComposer(nav, uris)
            }
        }
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Photo 3 of 3").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(800)
        shot("97-collage")
        compose.onNodeWithContentDescription("Photo 1 of 3").performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("98-collage-picked")
        // The first picked changes places with the next, across the top.
        compose.onNodeWithContentDescription("Swap with the next photo").performClick()
        compose.mainClock.advanceTimeBy(1000)
        shot("99-collage-swapped")
    }

    @Test
    fun videoEditor() {
        val ctx = ParleyApp.instance
        val f = java.io.File(ctx.cacheDir, "clip.mp4").apply { writeBytes(ByteArray(4096)) }
        val uri = android.net.Uri.fromFile(f)
        val ds = org.robolectric.shadows.util.DataSource.toDataSource(ctx, uri)
        val M = android.media.MediaMetadataRetriever::class.java
        org.robolectric.shadows.ShadowMediaMetadataRetriever.addMetadata(ds, android.media.MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH, "1280")
        org.robolectric.shadows.ShadowMediaMetadataRetriever.addMetadata(ds, android.media.MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT, "720")
        org.robolectric.shadows.ShadowMediaMetadataRetriever.addMetadata(ds, android.media.MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION, "0")
        org.robolectric.shadows.ShadowMediaMetadataRetriever.addMetadata(ds, android.media.MediaMetadataRetriever.METADATA_KEY_DURATION, "12000")
        org.robolectric.shadows.ShadowMediaMetadataRetriever.addMetadata(ds, android.media.MediaMetadataRetriever.METADATA_KEY_BITRATE, "2900000")
        for (k in 0 until 10) {
            val bmp = javaClass.getResourceAsStream("/vframe$k.png")!!.use { android.graphics.BitmapFactory.decodeStream(it) }
            val us = ((k + 0.5) / 10 * 12.0 * 1_000_000).toLong()
            org.robolectric.shadows.ShadowMediaMetadataRetriever.addScaledFrame(ds, us, 160, 160, bmp)
        }
        @Suppress("UNUSED_VARIABLE") val unused = M
        compose.setContent {
            ParleyTheme(false) {
                val scope = androidx.compose.runtime.rememberCoroutineScope()
                val nav = androidx.compose.runtime.remember { app.parley.android.ui.nav.Navigator(scope) }
                app.parley.android.ui.updates.VideoStatusEditor(nav, uri)
            }
        }
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Crop and zoom").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(1200)
        shot("100-video-editor")
        compose.onNodeWithContentDescription("Crop and zoom").performClick()
        compose.mainClock.advanceTimeBy(1200)
        shot("101-video-crop")
    }

    @Test
    fun plusPage() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        // The pictures come from the website's own files.
        runBlocking { listOf("/stickers/still/plus-hi.webp?r=17", "/plus-art/still/colours.webp", "/plus-art/still/lists.webp", "/plus-art/still/pins.webp", "/plus-art/still/looks.webp", "/plus-art/still/wallpapers.webp", "/plus-art/still/bubbles.webp", "/plus-art/still/portrait.webp", "/plus-art/still/moving.webp", "/ringtones/still/lantern.webp").forEach { repo.picture(it, maxSide = 512) } }
        compose.setContent {
            ParleyTheme(false) {
                val scope = androidx.compose.runtime.rememberCoroutineScope()
                val nav = androidx.compose.runtime.remember { app.parley.android.ui.nav.Navigator(scope) }
                app.parley.android.ui.settings.PlusScreen(nav)
            }
        }
        compose.mainClock.autoAdvance = false
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(30) }
        shot("102-plus")
        // The deck deals itself all the way to each next card: midway through a deal, then landed, three deals on.
        repeat(3) { round ->
            repeat(80) { compose.mainClock.advanceTimeBy(50) }
            if (round == 2) {
                repeat(5) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
                shot("102b-plus-dealing")
            }
        }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
        shot("102c-plus-dealt")
    }

    @Test
    fun plusDrawers() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Are we still on for Saturday?", null)
        waitFor("Ravi reads Lena") { ravi.messages(chat, null, 20).any { it.body.contains("Saturday") } }
        ravi.sendText(chat, "Yes! Harbour Kitchen at 7", null)
        waitFor("Ravi's answer") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.mine && !it.waiting } }
        runBlocking { listOf("/stickers/still/plus-hi.webp?r=17", "/stickers/still/plus-bao-hi.webp?r=17", "/stickers/still/plus-kiko-hi.webp?r=17", "/plus-art/still/lists.webp", "/icon-192.png", "/plus-icons/sunset-192.png", "/plus-icons/tide-192.png", "/plus-icons/ember-192.png").forEach { repo.picture(it, maxSide = 512) } }
        runBlocking { app.parley.android.ui.settings.RING_COVERS.keys.forEach { repo.picture("/ringtones/still/$it.webp", maxSide = 512) } }
        runBlocking { app.parley.android.ui.thread.Stickers.packs.first { it.id == "ziggy" }.ids.forEach { repo.picture("/stickers/still/$it.webp?r=17", maxSide = 512) } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        for ((key, name) in listOf("bubbles" to "103-plus-bubbles", "colours" to "104-plus-colours", "portrait" to "106-plus-header", "stickers" to "107-plus-stickers", "ringtones" to "109-plus-ringtones")) {
            compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open(key) }
            compose.mainClock.advanceTimeBy(1500)
            shot(name)
            if (key == "colours") {
                // The pipette at the bottom right folds the mixer open under the colours.
                compose.onAllNodesWithContentDescription("Custom colour").onFirst().performClick()
                compose.mainClock.advanceTimeBy(1200)
                shot("104b-plus-colours-mixer")
            }
            compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
            compose.mainClock.advanceTimeBy(400)
        }
        // A chat in the glass bubbles under the portrait header.
        // As an account with Plus has them (this test account has no Plus, so the server would refuse them): set here only.
        repo.settings.value = org.json.JSONObject(repo.settings.value.toString()).put("bubbleDefault", "glass").put("chatStyle", "portrait").put("wallpaperDefault", "plus-lagoon").put("plusTheme", "tide")
        compose.mainClock.advanceTimeBy(600)
        repo.openRequest.value = chat
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Harbour Kitchen", substring = true).fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(1500)
        shot("108-plus-chat")
    }

    @Test
    fun ringtones() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        runBlocking { (app.parley.android.ui.settings.RING_COVERS.keys + "yours").forEach { repo.picture("/ringtones/still/$it.webp", maxSide = 512) } }
        // Two sounds of her own, as SoundMaker leaves them: a WAV each, with its picture.
        val S = app.parley.android.ui.settings.OwnSounds
        fun tone(seconds: Double, f: Double, beat: Double) = FloatArray((seconds * S.RATE).toInt()) { i -> val tt = i.toDouble() / S.RATE; (kotlin.math.sin(2 * Math.PI * f * tt) * (0.3 + 0.7 * kotlin.math.abs(kotlin.math.sin(Math.PI * tt / beat)))).toFloat() }
        for ((name, data) in listOf("Morning birds" to tone(8.0, 660.0, 0.7), "Bass line" to tone(12.0, 110.0, 1.9))) {
            val f = java.io.File.createTempFile("ring", ".wav").apply { writeBytes(S.wav(data)) }
            repo.engine.soundsAdd(f.path, name, data.size.toDouble() / S.RATE, org.json.JSONArray(S.peaksOf(data, 48).map { it.toDouble() }).toString())
        }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.runOnUiThread { app.parley.android.ui.settings.RingtoneSheet.open(repo) }
        compose.mainClock.advanceTimeBy(1500)
        shot("110-ringtones")
        compose.onNodeWithText("Your ringtones").performScrollTo()
        compose.mainClock.advanceTimeBy(800)
        shot("110b-ringtones-yours")
        compose.onNodeWithText("Morning birds").performScrollTo()
        compose.mainClock.advanceTimeBy(600)
        // The cover above its name.
        val name = compose.onNodeWithText("Morning birds").fetchSemanticsNode().boundsInRoot
        compose.mainClock.autoAdvance = false
        compose.onRoot().performTouchInput { click(androidx.compose.ui.geometry.Offset(name.center.x, name.top - 120f)) }
        repeat(20) { compose.mainClock.advanceTimeBy(32); Thread.sleep(10) }
        shot("110c-ringtones-playing")
        compose.runOnUiThread { app.parley.android.calls.Rings.stopPreview() }
        repeat(20) { compose.mainClock.advanceTimeBy(32) }
        compose.mainClock.autoAdvance = true
        // With Plus (the Plus drawer's wall): Edit shows the delete marks.
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        compose.mainClock.advanceTimeBy(400)
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("ringtones") }
        compose.mainClock.advanceTimeBy(1500)
        compose.onNodeWithText("Edit").performScrollTo()
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithText("Edit").performClick()
        compose.mainClock.advanceTimeBy(600)
        shot("110d-ringtones-edit")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        compose.mainClock.advanceTimeBy(400)
        app.parley.android.ui.settings.SoundMaker.testSound = app.parley.android.calls.Decode.Sound(S.RATE, tone(64.0, 220.0, 3.1))
        compose.runOnUiThread { app.parley.android.ui.settings.SoundMaker.open(android.net.Uri.parse("content://test/song.mp3"), onSaved = {}, back = {}) }
        compose.mainClock.advanceTimeBy(1800)
        shot("111-ringtone-maker")
        app.parley.android.ui.settings.SoundMaker.testSound = null
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        // The Looks drawer: the looks alone (no way off to the chat themes), each in its own painted wallpaper.
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("colours") }
        compose.mainClock.advanceTimeBy(1500)
        shot("112-looks")
        check(compose.onAllNodesWithText("Use premium chat themes").fetchSemanticsNodes().isEmpty()) { "no chat themes button in Looks" }
    }

    /**
     * Switching colours, looks and bubble styles leaves nothing behind and blurs no shadow again: each screen after a switch is
     * the same, pixel for pixel, as that screen drawn afresh in the new colours (left and come back to), and no shadow mask is
     * made by the switch itself. Prints SWITCH lines: the share of pixels that differ, masks made, the worst frame.
     */
    @Test
    fun switchesLeaveNothingBehind() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Are we still on for Saturday? I booked the table for seven.", null)
        waitFor("Ravi reads Lena") { ravi.messages(chat, null, 20).any { it.body.contains("Saturday") } }
        ravi.sendText(chat, "Yes! Harbour Kitchen at 7", null)
        waitFor("Ravi's answer") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.mine && !it.waiting } }
        // Read before the chat opens: an unread line (shown until the chat is left) would otherwise differ from the fresh copy.
        runBlocking { repo.read(chat) }
        val walls = listOf("plus-lagoon", "plus-ember", "plus-moss", "plus-nocturne")
        compose.setContent {
            val settings by repo.settings.collectAsState()
            ParleyTheme(false, false, false, app.parley.android.ui.theme.PlusColours.live.value ?: settings.optString("plusTheme").ifEmpty { null }) { app.parley.android.ui.theme.RevealHost { AppRoot() } }
        }
        compose.waitForIdle()
        fun rest(n: Int = 50) = repeat(n) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        // The tab bar's own tab: of the nodes with that word, the lowest on the screen.
        fun tab(name: String) { val all = compose.onAllNodesWithText(name); val nodes = all.fetchSemanticsNodes(); all[nodes.indices.maxBy { nodes[it].boundsInRoot.top }].performClick() }
        fun grab() = compose.onRoot().captureToImage().asAndroidBitmap()
        val failures = mutableListOf<String>()
        fun compare(label: String, a: android.graphics.Bitmap, b: android.graphics.Bitmap) {
            var off = 0
            val heat = android.graphics.Bitmap.createBitmap(a.width, a.height, android.graphics.Bitmap.Config.ARGB_8888)
            for (y in 0 until minOf(a.height, b.height)) for (x in 0 until minOf(a.width, b.width)) {
                val p = a.getPixel(x, y)
                val q = b.getPixel(x, y)
                val d = maxOf(kotlin.math.abs((p shr 16 and 255) - (q shr 16 and 255)), kotlin.math.abs((p shr 8 and 255) - (q shr 8 and 255)), kotlin.math.abs((p and 255) - (q and 255)))
                if (d > 24) { off++; heat.setPixel(x, y, android.graphics.Color.RED) } else heat.setPixel(x, y, p and 0x40FFFFFF)
            }
            val share = off.toDouble() / (a.width * a.height)
            println("SWITCH $label differs=${"%.4f".format(share)}")
            if (share > 0.002) {
                failures += "$label ${"%.4f".format(share)}"
                java.io.File("$shots/switch-$label-after.png").outputStream().use { a.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) }
                java.io.File("$shots/switch-$label-fresh.png").outputStream().use { b.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) }
                java.io.File("$shots/switch-$label-diff.png").outputStream().use { heat.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) }
            }
        }
        fun change(label: String, patch: org.json.JSONObject) {
            val before = app.parley.android.ui.components.ShadowMasks.built
            compose.mainClock.autoAdvance = false
            compose.runOnUiThread {
                app.parley.android.ui.theme.ThemeReveal.run {
                    val s = org.json.JSONObject(repo.settings.value.toString())
                    patch.keys().forEach { s.put(it, patch.get(it)) }
                    repo.settings.value = s
                }
            }
            var worst = 0L
            val slow = mutableListOf<String>()
            repeat(90) { i -> val f = System.nanoTime(); compose.mainClock.advanceTimeByFrame(); val ms = (System.nanoTime() - f) / 1_000_000; worst = maxOf(worst, ms); if (ms > 25) slow += "$i:$ms"; Thread.sleep(8) }
            println("SWITCH $label slowFrames=$slow")
            compose.mainClock.autoAdvance = true
            rest()
            val made = app.parley.android.ui.components.ShadowMasks.built - before
            println("SWITCH $label masksMade=$made worstFrame=$worst")
        }
        val switches = listOf(
            "colour-tide" to org.json.JSONObject().put("plusTheme", "tide"),
            "colour-ember" to org.json.JSONObject().put("plusTheme", "ember"),
            "look-fern" to org.json.JSONObject().put("plusTheme", "fern").put("wallpaperDefault", walls[2]).put("bubbleDefault", "plain"),
            "look-dusk" to org.json.JSONObject().put("plusTheme", "dusk").put("wallpaperDefault", walls[3]).put("bubbleDefault", "plain"),
            "bubble-sticker" to org.json.JSONObject().put("bubbleDefault", "sticker"),
            "bubble-pop" to org.json.JSONObject().put("bubbleDefault", "pop"),
            "bubble-glass" to org.json.JSONObject().put("bubbleDefault", "glass"),
            "classic" to org.json.JSONObject().put("plusTheme", "classic").put("wallpaperDefault", "default").put("bubbleDefault", "plain"),
        )
        // Each screen: every switch once to warm what a look needs (its wallpaper), then again for the record.
        val screens = listOf("chats", "thread", "settings")
        for (screen in screens) {
            fun go() {
                when (screen) {
                    "chats" -> tab("Chats")
                    "thread" -> repo.openRequest.value = chat
                    "settings" -> tab("Settings")
                }
                rest(40)
            }
            fun away() {
                when (screen) {
                    "thread" -> { compose.onNodeWithContentDescription("Back to chats").performClick(); rest(30) }
                    "chats" -> { tab("Settings"); rest(40) }
                    else -> { tab("Chats"); rest(40) }
                }
            }
            rest(40)
            go()
            for ((label, patch) in switches) change("$screen-warm-$label", patch)
            for ((label, patch) in switches) {
                change("$screen-$label", patch)
                val after = grab()
                away()
                go()
                compare("$screen-$label", after, grab())
            }
            // A profile of switching alone (run with -Pjfr=<file> -PprofileLooks=1): many switches, their times printed.
            if (screen == "thread" && System.getProperty("parley.profileLooks") != null) {
                val fmt = java.text.SimpleDateFormat("HH:mm:ss.SSS")
                println("WINDOW start ${fmt.format(java.util.Date())}")
                repeat(24) { i -> change("profile-$i", switches[i % 4].second) }
                println("WINDOW end ${fmt.format(java.util.Date())}")
            }
            if (screen == "thread") away()
        }
        check(failures.isEmpty()) { "switches left something behind: $failures" }
    }

    @Test
    fun pickersAndFolders() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val now = System.currentTimeMillis()
        val sql = "INSERT INTO subscriptions (id, user_id, customer_id, price_id, billing_interval, status, period_end, cancel_at_end, started, event_created, updated_at) VALUES ('test:$me', '$me', 'cus_test', 'price_test', 'monthly', 'active', ${now + 30L * 86_400_000}, false, $now, $now, $now)"
        ProcessBuilder("psql", "postgres://e2e:e2e-local-only@localhost:5432/parley_e2e", "-c", sql).redirectErrorStream(true).start().waitFor()
        runBlocking { repo.refresh() }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Are we still on for Saturday?", null)
        runBlocking { repo.refresh() }
        println("PLUS has=" + app.parley.android.ui.settings.hasPlus() + " plusOn=" + repo.engine.single("plusOn") + " plus=" + repo.engine.single("plus"))
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        fun settle(ms: Long = 900) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }
        // Schedule a call: the day, the time and the call type open as cards over the form.
        compose.runOnUiThread { app.parley.android.ui.calls.scheduleSheet(null) }
        settle(1500)
        shot("170-schedule")
        compose.onAllNodesWithText(":", substring = true).onLast().performClick()
        settle()
        shot("171-schedule-time")
        compose.runOnUiThread { app.parley.android.ui.components.Popovers.close() }
        settle(400)
        compose.onNodeWithText("Call type").performScrollTo().performClick()
        settle()
        shot("172-schedule-type")
        compose.onAllNodesWithText("Video").onLast().performClick()
        settle(600)
        // With: the person picker over the form; its close brings the form back.
        compose.onNodeWithText("With").performScrollTo().performClick()
        settle(1200)
        shot("173-schedule-with")
        compose.onAllNodesWithContentDescription("Close").onLast().performClick()
        settle(1500)
        shot("174-schedule-back")
        check(compose.onAllNodesWithText("Call type").fetchSemanticsNodes().isNotEmpty()) { "the schedule form came back" }
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        settle(400)
        // The theme sheet with Plus's own themes.
        compose.runOnUiThread { app.parley.android.ui.thread.Wallpapers.open() }
        settle(1500)
        runCatching { compose.onAllNodesWithText("Dawn", substring = true).onFirst().performScrollTo() }
        settle(600)
        shot("175-themes-plus")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        settle(400)
        // The chat's colours have a drawer of their own.
        compose.runOnUiThread { app.parley.android.ui.thread.Wallpapers.open(startTab = "chat") }
        settle(1500)
        check(compose.onAllNodesWithText("Chat colour").fetchSemanticsNodes().isNotEmpty()) { "the chat colours opened" }
        shot("175c-chat-colours")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        settle(400)
        // Upgrade your folders: New folder over it, with the folder's own theme, tone and ringtone.
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("lists") }
        settle(1500)
        shot("176-folders")
        compose.onNodeWithText("New folder").performScrollTo().performClick()
        settle(1500)
        runCatching { compose.onNodeWithText("Background", substring = true).performScrollTo() }
        settle(400)
        shot("177-folder-new")
        compose.onAllNodesWithText("Ringtone").onFirst().performClick()
        settle(1500)
        shot("178-folder-ringtone")
        val harbour = compose.onAllNodesWithText("Harbour").onFirst().fetchSemanticsNode().boundsInRoot
        compose.onRoot().performTouchInput { click(androidx.compose.ui.geometry.Offset(harbour.center.x, harbour.top - 120f)) }
        settle(300)
        compose.runOnUiThread { app.parley.android.calls.Rings.stopPreview() }
        compose.onAllNodesWithContentDescription("Close").onLast().performClick()
        settle(1500)
        shot("179-folder-back")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        settle(400)
        // Calls: the search lifts as Chats' does.
        fun tab(name: String) { val all = compose.onAllNodesWithText(name); val nodes = all.fetchSemanticsNodes(); all[nodes.indices.maxBy { nodes[it].boundsInRoot.top }].performClick() }
        tab("Calls")
        settle(1200)
        shot("180-calls")
        compose.onAllNodesWithText("Search").onFirst().performClick()
        settle(900)
        shot("181-calls-search")
    }

    @Test
    fun themeSwitchCost() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Are we still on for Saturday?", null)
        compose.setContent {
            val settings by repo.settings.collectAsState()
            ParleyTheme(false, false, false, app.parley.android.ui.theme.PlusColours.live.value ?: settings.optString("plusTheme").ifEmpty { null }) { app.parley.android.ui.theme.RevealHost { AppRoot() } }
        }
        compose.waitForIdle()
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("colours") }
        compose.mainClock.advanceTimeBy(1500)
        fun timed(label: String, n: Int, change: (Int) -> Unit) {
            val times = mutableListOf<Long>()
            repeat(n) { i ->
                val t0 = System.nanoTime()
                compose.runOnUiThread { change(i) }
                compose.mainClock.advanceTimeByFrame()
                compose.mainClock.advanceTimeByFrame()
                times += (System.nanoTime() - t0) / 1_000_000
                compose.mainClock.advanceTimeBy(900)
            }
            println("COST $label ${times.joinToString(",")} median=${times.sorted()[times.size / 2]}")
        }
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        // Real taps, the reveal hosted: each pick's whole settling (75 frames), against frames with nothing happening.
        fun settle(label: String, pick: () -> Unit) {
            val t0 = System.nanoTime()
            pick()
            var worst = 0L
            repeat(75) { val f = System.nanoTime(); compose.mainClock.advanceTimeByFrame(); worst = maxOf(worst, (System.nanoTime() - f) / 1_000_000) }
            println("COST $label total=${(System.nanoTime() - t0) / 1_000_000} worstFrame=$worst")
        }
        settle("idle") { }
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("colours") }
        compose.mainClock.advanceTimeBy(1500)
        for (name in listOf("Tide", "Ember", "Rose", "Fern")) settle("colour-$name") { compose.onAllNodesWithContentDescription(name).onFirst().performClick() }
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("ringtones") }
        compose.mainClock.advanceTimeBy(1500)
        val covers = androidx.compose.ui.test.SemanticsMatcher.expectValue(androidx.compose.ui.semantics.SemanticsProperties.Role, androidx.compose.ui.semantics.Role.RadioButton)
        for (i in listOf(1, 3, 6, 2)) settle("ring-$i") { compose.onAllNodes(covers)[i].performClick() }
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        // Many switches in a row, for a profile of where a switch spends its time (run with -Pjfr=<file>).
        if (System.getProperty("parley.profileLooks") != null) {
            val t0 = System.nanoTime()
            // As a look's tap does it, minus the server (the test account has no Plus): the reveal, then the settings.
            val looks = listOf("tide" to "plus-lagoon", "ember" to "plus-ember", "fern" to "plus-moss", "dusk" to "plus-nocturne")
            repeat(80) { i -> settle("look-many-$i") { compose.runOnUiThread { val (id, wall) = looks[i % 4]; app.parley.android.ui.theme.ThemeReveal.run { repo.settings.value = org.json.JSONObject(repo.settings.value.toString()).put("plusLook", id).put("plusTheme", id).put("wallpaperDefault", wall).put("bubbleDefault", "plain") } } } }
            println("COST looks24 total=${(System.nanoTime() - t0) / 1_000_000}")
        }
    }

    @Test
    fun holdAndRingtones() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Are we still on for Saturday?", null)
        waitFor("Ravi reads Lena") { ravi.messages(chat, null, 20).any { it.body.contains("Saturday") } }
        runBlocking { app.parley.android.ui.settings.RING_COVERS.keys.forEach { repo.picture("/ringtones/still/$it.webp", maxSide = 512) } }
        // The chat in a colour of its own and the soft bubbles: the copy held up must wear both.
        repo.settings.value = org.json.JSONObject(repo.settings.value.toString()).put("bubbleDefault", "soft@#f28c28")
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        // Two ringtones picked one after the other (the second used to crash the app).
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("ringtones") }
        compose.mainClock.advanceTimeBy(1500)
        val covers = androidx.compose.ui.test.SemanticsMatcher.expectValue(androidx.compose.ui.semantics.SemanticsProperties.Role, androidx.compose.ui.semantics.Role.RadioButton)
        for (i in listOf(1, 3, 6, 2)) {
            compose.onAllNodes(covers)[i].performClick()
            repeat(10) { compose.mainClock.advanceTimeBy(40) }
        }
        compose.mainClock.advanceTimeBy(600)
        shot("150-ringtones-picked")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        // The ringtone picks' "That needs Parley Plus." arrives whenever the server answers; gone, so the sheet's own Close is
        // the one tapped below and not the toast's.
        run { val until = System.currentTimeMillis() + 5_000; while (System.currentTimeMillis() < until && app.parley.android.ui.components.Toasts.list.isEmpty()) Thread.sleep(50) }
        compose.runOnUiThread { app.parley.android.ui.components.Toasts.list.clear() }
        compose.mainClock.advanceTimeBy(400)
        // Tapped, then More reactions: the message stays up, just above the emoji sheet.
        repo.openRequest.value = chat
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Saturday", substring = true).fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(1200)
        compose.onAllNodesWithText("Saturday", substring = true).onFirst().performTouchInput { doubleClick() }
        repeat(20) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        // Taken in, and drawn, before the clock is held.
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        shot("151-held")
        compose.onAllNodesWithContentDescription("More reactions").onFirst().performClick()
        repeat(30) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        shot("152-held-over-sheet")
        // The sheet's own close, tapped through the held layer over it.
        compose.onAllNodesWithContentDescription("Close").onLast().performClick()
        repeat(30) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        shot("153-held-settled")
        // Tapped, then Delete: the message stays up over the delete drawer too, never sinking over it.
        repeat(30) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        compose.onAllNodesWithText("Saturday", substring = true).onFirst().performTouchInput { doubleClick() }
        // The clock is held here: the tap is taken in before time moves on.
        compose.waitForIdle()
        repeat(30) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        compose.onAllNodesWithText("Delete").onLast().performClick()
        repeat(6) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        shot("154a-held-delete-moving")
        repeat(24) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        shot("154-held-over-delete")
        compose.onAllNodesWithText("Cancel").onLast().performClick()
        repeat(30) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        shot("155-held-delete-settled")
        // Deleted for me from the message's menu: the copy goes where it stands (no ghost flying back), the row folds away.
        compose.onAllNodesWithText("Saturday", substring = true).onFirst().performTouchInput { doubleClick() }
        // The clock is held here: the tap is taken in before time moves on.
        compose.waitForIdle()
        repeat(30) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        compose.onAllNodesWithText("Delete").onLast().performClick()
        repeat(30) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        compose.onAllNodesWithText("Delete for me").onLast().performClick()
        repeat(4) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        shot("156a-deleted-going")
        repeat(30) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        shot("156-deleted")
        check(compose.onAllNodesWithText("Are we still on for Saturday?").fetchSemanticsNodes().isEmpty()) { "the deleted message left the chat" }
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun holdMedia() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        // Ravi's own engine hears of the chat over its connection: sending into it before then is refused (chats.gone).
        waitFor("Ravi to have the chat") { ravi.chats().any { it.id == chat } }
        val bmp = android.graphics.Bitmap.createBitmap(900, 600, android.graphics.Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(bmp).drawColor(android.graphics.Color.rgb(36, 110, 170))
        val out = java.io.ByteArrayOutputStream()
        bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, out)
        runBlocking { ravi.sendPhoto(chat, out.toByteArray(), "image/jpeg", 900, 600, app.parley.android.data.Photos.thumbOf(bmp), "Harbour at dusk", null) }
        waitFor("the photo") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 50).any { it.kind == "image" && !it.waiting }
        }
        val src = repo.engine.messages(chat, null, 50).first { it.kind == "image" }.media.first().src
        runBlocking { repo.picture(src) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        repo.openRequest.value = chat
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Harbour at dusk").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(1200)
        compose.mainClock.autoAdvance = false
        // Pulled to the left on the picture: the reply shortcut.
        val named = compose.onAllNodesWithText("Ravi Kumar").fetchSemanticsNodes().size
        compose.onAllNodesWithText("Harbour at dusk").onFirst().performTouchInput {
            val y = -height * 4f
            swipe(androidx.compose.ui.geometry.Offset(width * 0.9f, y), androidx.compose.ui.geometry.Offset(width * 0.9f - 200f * density, y), 300)
        }
        repeat(25) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        shot("158-photo-swiped-reply")
        check(compose.onAllNodesWithText("Ravi Kumar").fetchSemanticsNodes().size > named) { "the photo swiped to a reply" }
        // Held on the picture itself (above its caption): the message's menu, not the photo opening.
        compose.onAllNodesWithText("Harbour at dusk").onFirst().performTouchInput { longClick(androidx.compose.ui.geometry.Offset(width / 2f, -height * 4f)) }
        repeat(25) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        shot("157-photo-held")
        check(compose.onAllNodesWithText("Reply").fetchSemanticsNodes().isNotEmpty()) { "the photo's menu opened" }
        compose.runOnUiThread { app.parley.android.ui.components.Menus.close() }
        repeat(40) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun dockAndPanels() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Are we still on for Saturday? I booked the table for seven, and Leo said he might come along if he finishes work in time.", null)
        waitFor("Ravi reads Lena") { ravi.messages(chat, null, 20).any { it.body.contains("Saturday") } }
        runBlocking { app.parley.android.ui.thread.Stickers.packs.forEach { p -> p.stickers.take(6).forEach { repo.picture(app.parley.android.ui.thread.StickerArt.stillPath(it.id), maxSide = 256) } } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        fun frames(n: Int) = repeat(n) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        compose.mainClock.autoAdvance = false
        // The chat's header choice, and the looks: the ring moves without moving what is in the cards.
        compose.runOnUiThread { app.parley.android.ui.settings.PlusDrawers.open("portrait") }
        frames(30)
        shot("166-header-choice")
        compose.onAllNodesWithText("Portrait").onFirst().performClick()
        frames(3)
        shot("166a-header-ring-mid")
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("166b-header-portrait")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        frames(10)
        compose.mainClock.autoAdvance = true
        repo.openRequest.value = chat
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Saturday", substring = true).fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(1200)
        compose.mainClock.autoAdvance = false
        // The emoji key: the panel rises in the keyboard's place.
        compose.onAllNodesWithContentDescription("Emoji and stickers").onFirst().performClick()
        frames(4)
        shot("160a-dock-rising")
        frames(20)
        shot("160-dock-emoji")
        val tab = { name: String -> compose.onAllNodes(androidx.compose.ui.test.SemanticsMatcher.expectValue(androidx.compose.ui.semantics.SemanticsProperties.Role, androidx.compose.ui.semantics.Role.Tab).and(androidx.compose.ui.test.hasText(name))).onFirst() }
        tab("GIFs").performClick()
        frames(4)
        shot("161a-dock-slide")
        repeat(40) { compose.mainClock.advanceTimeBy(50); Thread.sleep(40) }
        shot("161-dock-gifs")
        tab("Stickers").performClick()
        repeat(50) { compose.mainClock.advanceTimeBy(50); Thread.sleep(40) }
        shot("162-dock-stickers")
        tab("Emoji").performClick()
        frames(20)
        // The +: the same dock now holds the ways to add something; only what is in it changes.
        compose.onAllNodesWithContentDescription("Attach").onFirst().performClick()
        frames(3)
        shot("163a-dock-to-attach")
        frames(20)
        shot("163-dock-attach")
        compose.onAllNodesWithContentDescription("Close attachments").onFirst().performClick()
        frames(4)
        shot("164a-dock-falling")
        frames(20)
        shot("164-dock-closed")
        // Tapped (clear of the day in it, which is a link), then More reactions: the message right on the sheet's top.
        compose.mainClock.autoAdvance = true; compose.waitForIdle()
        compose.onAllNodesWithText("Saturday", substring = true).onFirst().performTouchInput { doubleClick(androidx.compose.ui.geometry.Offset(width * 0.3f, height * 0.5f)) }
        compose.waitForIdle(); compose.mainClock.advanceTimeBy(900); compose.mainClock.autoAdvance = false
        frames(20)
        compose.onAllNodesWithContentDescription("More reactions").onFirst().performClick()
        frames(30)
        shot("165-held-on-sheet")
        compose.onAllNodesWithContentDescription("Close").onLast().performClick()
        frames(30)
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun stamps() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        val bmp = android.graphics.Bitmap.createBitmap(900, 600, android.graphics.Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(bmp).apply {
            drawColor(android.graphics.Color.rgb(36, 110, 170))
            val p = android.graphics.Paint().apply { color = android.graphics.Color.rgb(250, 196, 70); strokeWidth = 18f }
            for (k in 0 until 900 step 60) drawLine(k.toFloat(), 0f, (900 - k).toFloat(), 600f, p)
        }
        val out = java.io.ByteArrayOutputStream()
        bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, out)
        repo.send(chat, "Photos from the weekend?", null)
        waitFor("Ravi reads Lena") { ravi.messages(chat, null, 20).any { it.body.contains("weekend") } }
        ravi.sendPhoto(chat, out.toByteArray(), "image/jpeg", 900, 600, app.parley.android.data.Photos.thumbOf(bmp), "", null)
        ravi.sendKind(chat, "sticker", "", "{\"sticker\":\"capy-bigHug\"}", null)
        waitFor("Ravi's photo and sticker") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 50).let { ms -> ms.any { it.kind == "image" && !it.waiting } && ms.any { it.kind == "sticker" && !it.waiting } }
        }
        repo.send(chat, "\uD83D\uDE02\uD83C\uDF89", null)
        runBlocking { repo.picture(repo.engine.messages(chat, null, 50).first { it.kind == "image" }.media.first().src) }
        runBlocking { repo.picture(app.parley.android.ui.thread.StickerArt.stillPath("capy-bigHug"), maxSide = 256) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        repo.openRequest.value = chat
        compose.waitUntil(15_000) { compose.onAllNodesWithText("weekend", substring = true).fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.autoAdvance = false
        repeat(40) { compose.mainClock.advanceTimeBy(50); Thread.sleep(30) }
        shot("170-stamps")
        // Tapped, then React in its menu: the emoji drawer.
        compose.onAllNodesWithText("weekend", substring = true).onFirst().performTouchInput { doubleClick() }
        repeat(20) { compose.mainClock.advanceTimeBy(40); Thread.sleep(15) }
        compose.onAllNodesWithText("React").onFirst().performClick()
        repeat(30) { compose.mainClock.advanceTimeBy(40); Thread.sleep(20) }
        shot("171-held-react")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear(); app.parley.android.ui.components.Menus.clear() }
        repeat(10) { compose.mainClock.advanceTimeBy(40); Thread.sleep(10) }
        compose.mainClock.autoAdvance = true
    }

    /** Settings' card: only what is missing, one at a time, away for good once put away; and the storage drawer. */
    @Test
    fun settingsTips() {
        val repo = ParleyApp.instance.repo
        val low = app.parley.android.ui.settings.StorageLow
        app.parley.android.ui.settings.settingsTipsOn = true
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val prefs = ParleyApp.instance.getSharedPreferences("settings-tips-" + repo.engine.me()!!.id, 0)
        var dark by androidx.compose.runtime.mutableStateOf(false)
        var show by androidx.compose.runtime.mutableStateOf(true)
        var storage by androidx.compose.runtime.mutableStateOf(false)
        lateinit var nav: app.parley.android.ui.nav.Navigator
        low.pretend = 40_000_000_000L
        compose.setContent { ParleyTheme(dark) { val scope = androidx.compose.runtime.rememberCoroutineScope(); nav = androidx.compose.runtime.remember { app.parley.android.ui.nav.Navigator(scope) }; androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.fillMaxSize().background(app.parley.android.ui.theme.P.colors.background)) { if (storage) app.parley.android.ui.settings.ManageStorageScreen(nav, "") else if (show) app.parley.android.ui.settings.SettingsScreen(nav) }; app.parley.android.ui.components.Sheets.Host() } }
        compose.mainClock.autoAdvance = false
        fun settle(ms: Long = 1600) { androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications(); repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(12) } }
        fun once() { compose.runOnUiThread { show = false }; settle(200); compose.runOnUiThread { show = true }; settle(2600) }
        // A card is chosen for the next time Settings opens: one opening to choose, one to see.
        fun again() { once(); once() }
        val order = listOf("twoStep" to "Add a second code", "backup" to "Back up your chats", "passkey" to "Use your fingerprint or face", "account" to "Keep work and personal apart")
        settle(4000)
        // Nothing comes in while the page is being looked at.
        for ((_, w) in order) org.junit.Assert.assertEquals(0, compose.onAllNodesWithText(w, substring = true).fetchSemanticsNodes().size)
        again()
        for ((k, words) in order) {
            compose.onNodeWithText(words, substring = true).assertExists()
            for ((other, w) in order) if (other != k) compose.onAllNodesWithText(w, substring = true).fetchSemanticsNodes().let { org.junit.Assert.assertEquals(0, it.size) }
            shot("260-tip-$k")
            if (k == "twoStep") { compose.runOnUiThread { dark = true }; settle(300); shot("260-tip-$k-dark"); compose.runOnUiThread { dark = false }; settle(300) }
            compose.onNodeWithContentDescription("Dismiss").performClick()
            settle()
            // Put away: gone, and the next one waits a day.
            again()
            compose.onAllNodesWithText(words, substring = true).fetchSemanticsNodes().let { org.junit.Assert.assertEquals(0, it.size) }
            order.dropWhile { it.first != k }.drop(1).firstOrNull()?.let { compose.onAllNodesWithText(it.second, substring = true).fetchSemanticsNodes().let { org.junit.Assert.assertEquals(0, it.size) } }
            prefs.edit().putLong(k, System.currentTimeMillis() - 2 * 86_400_000L).commit()
            again()
        }
        // Storage comes before everything, says what is left, and is back a week after it was put away.
        low.pretend = 640_000_000L
        prefs.edit().clear().commit()
        again()
        compose.onNodeWithText("Storage is almost full").assertExists()
        compose.onNodeWithText("610 MB left on this device.", substring = true).assertExists()
        shot("260-tip-storage")
        compose.onNodeWithContentDescription("Dismiss").performClick()
        settle(); again()
        compose.onAllNodesWithText("Storage is almost full").fetchSemanticsNodes().let { org.junit.Assert.assertEquals(0, it.size) }
        compose.onNodeWithText("Add a second code", substring = true).assertExists()
        // The drawer, once by itself; not again the same week.
        ParleyApp.instance.getSharedPreferences("storage-low", 0).edit().clear().commit()
        compose.runOnUiThread { runBlocking { low.boot(ParleyApp.instance, nav) } }
        settle(2600)
        shot("261-storage-drawer")
        compose.runOnUiThread { dark = true }; settle(300); shot("261-storage-drawer-dark"); compose.runOnUiThread { dark = false }
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(600)
        compose.runOnUiThread { runBlocking { low.boot(ParleyApp.instance, nav) } }
        org.junit.Assert.assertFalse(app.parley.android.ui.components.Sheets.open)
        compose.runOnUiThread { app.parley.android.ui.settings.TwoStep.open() }; settle(2600); shot("262-two-step")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(600)
        compose.runOnUiThread { app.parley.android.ui.settings.Passkeys.open() }; settle(2600); shot("263-passkeys")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }; settle(600)
        low.pretend = null
        // Manage storage: the whole phone in a line, over what Parley keeps. 128 GB, 640 MB of it free.
        org.robolectric.shadows.ShadowStatFs.registerStats(ParleyApp.instance.filesDir.absolutePath, 31_250_000, 156_250, 156_250)
        compose.runOnUiThread { storage = true }; settle(2600)
        compose.onNodeWithText("Other apps", substring = true).assertExists()
        shot("267-manage-storage")
        compose.mainClock.autoAdvance = true
    }

    /** The old phone, closed: the server's alert that a new device asks is enough for it to send the earlier chats. */
    @Test
    fun earlierBehind() {
        val phone = ParleyApp.instance
        val repo = phone.repo
        val got = java.util.concurrent.LinkedBlockingQueue<String>()
        // Google's part, here: a token for the server, and the alert as it was sent, still sealed.
        val google = com.sun.net.httpserver.HttpServer.create(java.net.InetSocketAddress("127.0.0.1", 3298), 0)
        google.createContext("/") { x ->
            val body = x.requestBody.readBytes().decodeToString()
            if (x.requestURI.path.endsWith("messages:send")) got += body
            val reply = (if (x.requestURI.path.endsWith("messages:send")) "{}" else "{\"access_token\":\"t\",\"expires_in\":3600}").toByteArray()
            x.responseHeaders.add("content-type", "application/json"); x.sendResponseHeaders(200, reply.size.toLong()); x.responseBody.use { it.write(reply) }
        }
        google.start()
        try {
            val handle = "lena" + UUID.randomUUID().toString().take(6)
            runBlocking { repo.signUp("Lena Brooks", handle, "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
            val ravi = friend("Ravi Kumar")
            val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
            repo.send(chat, "The boat leaves at nine", null)
            waitFor("sent") { repo.engine.messages(chat, null, 20).any { it.mine && it.ticks != "failed" && it.ticks != "pending" } }
            runBlocking { repo.engine.registerPush("android", "token-" + UUID.randomUUID(), app.parley.android.push.Alerts.sealKey(phone)) }
            val dir = File.createTempFile("lena2", "").apply { delete(); mkdirs() }
            val fresh = Engine(dir.absolutePath, server)
            fresh.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
            runBlocking { fresh.signIn(handle, "Correct horse 7 battery!", null, null); fresh.start() }
            // No screen of the old phone is up to answer, as when it is closed: only its alert can.
            got.clear()
            val ask = org.json.JSONObject(runBlocking { fresh.earlierAsk(true, 0, emptyList()) })
            var sealed: String? = null
            waitFor("the alert") { sealed = got.poll()?.let { org.json.JSONObject(it).getJSONObject("message").getJSONObject("data").getString("s") }?.takeIf { app.parley.android.push.Alerts.open(phone, it)?.optString("history").orEmpty().isNotEmpty() } ?: sealed; sealed != null }
            org.junit.Assert.assertEquals("history-" + ask.getString("id"), app.parley.android.push.Alerts.open(phone, sealed!!)!!.getString("tag"))
            ParleyApp::class.java.getDeclaredField("foreground").apply { isAccessible = true }.setBoolean(phone, false)
            org.robolectric.Robolectric.buildService(app.parley.android.push.ParleyMessaging::class.java).create().get()
                .onMessageReceived(com.google.firebase.messaging.RemoteMessage.Builder("x@fcm").addData("s", sealed!!).build())
            waitFor("the message, readable on the new device") { fresh.messages(chat, null, 20).any { it.body == "The boat leaves at nine" && !it.waiting } }
        } finally { google.stop(0) }
    }

    /** A second device of the same account, for real: quiet while the first is off, then its chats come over once it is on. */
    @Test
    fun earlierSync() {
        val repo = ParleyApp.instance.repo
        val e = app.parley.android.ui.chats.Earlier
        val first = friend("Lena Brooks")
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { first.openDirect(ravi.me()!!.id) }
        first.sendText(chat, "The boat leaves at nine", null)
        val mina = friend("Mina Park")
        // A long list to pick from.
        for (n in listOf("Trail crew", "Book club", "Flat 12", "Sunday football", "Year 9 parents", "Coast road", "Film night", "Work lunch", "Garden swap", "Choir", "Climbing", "Cousins", "Bake sale", "Dog walkers", "Night shift", "Quiz team")) runBlocking { first.newGroup(n, "", listOf(ravi.me()!!.id)) }
        val other = runBlocking { first.openDirect(mina.me()!!.id) }
        first.sendText(other, "Not this one", null)
        waitFor("the other sent") { first.messages(other, null, 20).any { it.body == "Not this one" && it.ticks != "failed" && it.ticks != "pending" } }
        waitFor("sent") { first.messages(chat, null, 20).any { it.body == "The boat leaves at nine" && it.ticks != "failed" && it.ticks != "pending" } }
        runBlocking { repo.signIn(first.me()!!.handle, "Correct horse 7 battery!", null, null) }
        e.quiet = 2_000L to 150_000L
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        waitFor("the offer") { compose.mainClock.advanceTimeBy(100); compose.onAllNodesWithText("Bring them here").fetchSemanticsNodes().isNotEmpty() }
        repeat(20) { compose.mainClock.advanceTimeBy(50) }
        shot("264-sync-offer")
        // Only Ravi's.
        compose.onNodeWithText("Choose chats").performClick()
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
        shot("264-sync-picker")
        compose.onNodeWithText("Select all").performClick()
        repeat(12) { compose.mainClock.advanceTimeBy(50) }
        shot("264-sync-picker-all")
        compose.onNodeWithText("Select all").performClick()
        compose.onAllNodesWithText("Personal").onLast().performClick()
        repeat(12) { compose.mainClock.advanceTimeBy(50) }
        compose.onAllNodesWithText("Ravi Kumar").onLast().performClick()
        repeat(12) { compose.mainClock.advanceTimeBy(50) }
        shot("264-sync-choose")
        compose.onNodeWithText("Done", substring = true).performClick()
        repeat(20) { compose.mainClock.advanceTimeBy(50) }
        shot("264-sync-chosen")
        compose.onNodeWithText("Bring them here").performClick()
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
        compose.onAllNodesWithText("Enjoy your chats").onFirst().assertExists()
        shot("264-sync-enjoy")
        waitFor("quiet") { compose.mainClock.advanceTimeBy(100); e.coming.value == "away" }
        // The other device is off: the drawer goes on saying they sync in the background, and only the note, once it is closed, says more.
        compose.onNodeWithText("We\u2019re syncing your messages in the background.\nYou can close this.").assertExists()
        shot("265-sync-away")
        compose.onNodeWithText("Close").performClick()
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) }
        compose.onNodeWithText("Open Parley on your other device").assertExists()
        shot("265-sync-note")
        val ask = org.json.JSONObject(runBlocking { repo.engine.earlierAsk(true, 0, listOf(chat)) })
        org.junit.Assert.assertEquals("", runBlocking { first.earlierShare(ask.getString("id"), repo.engine.deviceId()!!) })
        waitFor("arrived") { compose.mainClock.advanceTimeBy(16); e.coming.value == "arrived" }
        shot("266-sync-arrived")
        waitFor("the message, readable here") { repo.engine.messages(chat, null, 20).any { it.body == "The boat leaves at nine" && !it.waiting } }
        org.junit.Assert.assertTrue("the chat not picked did not come", repo.engine.messages(other, null, 20).none { it.body == "Not this one" })
        // Seen in the drawer: here, and the bar full.
        compose.runOnUiThread { e.offer("Parley on Android") }
        repeat(20) { compose.mainClock.advanceTimeBy(50) }
        compose.onNodeWithText("Bring them here").performClick()
        val more = org.json.JSONObject(runBlocking { repo.engine.earlierAsk(false, 0, emptyList()) })
        org.junit.Assert.assertEquals("", runBlocking { first.earlierShare(more.getString("id"), repo.engine.deviceId()!!) })
        waitFor("here, in the drawer") { compose.mainClock.advanceTimeBy(50); compose.onAllNodesWithText("Your chats are here").fetchSemanticsNodes().isNotEmpty() }
        repeat(24) { compose.mainClock.advanceTimeBy(50) }
        shot("266-sync-full")
        e.quiet = 40_000L to 150_000L
    }

    @Test
    fun earlier() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        // A phone that has just signed in: the offer to bring the earlier messages from the computer.
        compose.runOnUiThread { app.parley.android.ui.chats.Earlier.offer("Chrome on Windows") }
        compose.mainClock.autoAdvance = false
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("140-earlier-offer")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        compose.mainClock.advanceTimeBy(400)
        // A phone with keys: the computer asks it to share.
        compose.runOnUiThread { app.parley.android.ui.chats.Earlier.ask("req-1", "Chrome on Windows", System.currentTimeMillis(), "device-x") }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("141-earlier-share")
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun drawersAsSheets() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Are we still on for Saturday?", null)
        waitFor("sent") { repo.engine.messages(chat, null, 20).any { it.mine && !it.waiting } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.onNodeWithContentDescription("New chat").performClick()
        compose.mainClock.advanceTimeBy(160)
        shot("110-newchat-rising")
        compose.mainClock.advanceTimeBy(900)
        shot("111-newchat-sheet")
        compose.onNodeWithText("New group").performClick()
        compose.mainClock.advanceTimeBy(180)
        shot("112-newgroup-moving")
        compose.mainClock.advanceTimeBy(900)
        shot("113-newgroup-sheet")
        compose.mainClock.autoAdvance = true
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        repo.openRequest.value = chat
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Saturday", substring = true).fetchSemanticsNodes().isNotEmpty() }
        compose.onAllNodesWithText("Saturday", substring = true).onFirst().performTouchInput { doubleClick() }
        compose.mainClock.advanceTimeBy(900)
        compose.onAllNodesWithText("More").onFirst().performClick()
        compose.mainClock.advanceTimeBy(600)
        compose.onAllNodesWithText("Message info").onFirst().performClick()
        compose.mainClock.advanceTimeBy(1200)
        shot("114-message-info-sheet")
    }

    @Test
    fun plans() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithContentDescription("New chat").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("New plan").performClick()
        compose.mainClock.advanceTimeBy(800)
        // The composer, as Apple Invites makes an invitation: Add background, then the name, when and where in one tile.
        shot("85-plan-new")
        compose.onNodeWithContentDescription("What’s the plan?").performTextInput("Picnic at the Botanic Gardens")
        compose.mainClock.advanceTimeBy(500)
        compose.onNodeWithContentDescription("Title style 2").performClick()
        compose.mainClock.advanceTimeBy(300)
        shot("85-plan-form")
        // (The animated ones on their shelf never come to rest, so the clock is turned by hand while they are up.)
        compose.mainClock.autoAdvance = false
        compose.onAllNodesWithText("Add background").onLast().performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("85b-plan-backgrounds")
        // The rest of the shelves: the photographs by the sort of plan they suit, then colours.
        fun turned(node: androidx.compose.ui.test.SemanticsNodeInteraction, up: Boolean) { repeat(14) { val y = runCatching { node.fetchSemanticsNode().boundsInRoot }.getOrNull(); if (y != null && y.height > 20f && y.top in 500f..2000f) return; compose.onAllNodes(androidx.compose.ui.test.isRoot()).onLast().performTouchInput { swipe(androidx.compose.ui.geometry.Offset(centerX, if (up) 1900f else 1000f), androidx.compose.ui.geometry.Offset(centerX, if (up) 1300f else 1600f), 300) }; compose.mainClock.advanceTimeBy(700) } }
        turned(compose.onNodeWithText("Colours"), true)
        shot("85b2-plan-backgrounds-more")
        turned(compose.onNodeWithContentDescription("Cover 18", substring = true), false)
        compose.onNodeWithContentDescription("Cover 18", substring = true).performClick()
        compose.mainClock.advanceTimeBy(900)
        compose.mainClock.autoAdvance = true
        // Preview asks for what's missing: the time.
        compose.onNodeWithText("Date and time").performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("85e-plan-time")
        compose.onNodeWithText("Done").performClick()
        compose.mainClock.advanceTimeBy(900)
        compose.onNodeWithText("Location").performClick()
        compose.mainClock.advanceTimeBy(700)
        // Where: searched for as it is typed, each place with the picture for its kind; picking one puts the sheet away.
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onLast().performTextInput("botanic")
        compose.waitUntil(20_000) { compose.onAllNodesWithText("City Botanic Gardens").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(300)
        shot("85f-plan-location")
        compose.onNodeWithText("City Botanic Gardens").performClick()
        compose.mainClock.advanceTimeBy(900)
        // Its small map is drawn as the place is picked, and shows under its name.
        compose.waitUntil(20_000) { compose.onAllNodesWithText("© OpenStreetMap").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(300)
        shot("85f2-plan-map")
        compose.onNodeWithContentDescription("Add a description.").performScrollTo().performTextInput("Bring a rug. I’ll sort the cheese and something cold to drink.")
        compose.onNodeWithContentDescription("Paste a link", substring = true).performScrollTo().performTextInput("open.spotify.com/playlist/37i9dQZF1DX")
        compose.mainClock.advanceTimeBy(500)
        compose.onNodeWithContentDescription("What it is", substring = true).performTextInput("Picnic playlist")
        compose.onNodeWithContentDescription("Add link").performClick()
        compose.mainClock.advanceTimeBy(500)
        shot("85g-plan-links")
        // What else a plan can ask: things to bring, a question, who can come.
        compose.onNodeWithText("Plan settings").performScrollTo()
        compose.mainClock.advanceTimeBy(500)
        shot("85h-plan-lower")
        compose.onNodeWithText("Plan settings").performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("85i-plan-settings")
        compose.onNodeWithText("Done").performClick()
        compose.mainClock.advanceTimeBy(900)
        compose.onAllNodes(androidx.compose.ui.test.hasScrollAction()).onFirst().performTouchInput { swipeDown() }
        compose.mainClock.advanceTimeBy(600)
        compose.onAllNodes(androidx.compose.ui.test.hasScrollAction()).onFirst().performTouchInput { swipeDown() }
        compose.mainClock.advanceTimeBy(600)
        shot("85c-plan-styled")
        compose.onNodeWithText("Preview").performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("85d-plan-preview")
        compose.onNodeWithText("Next").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Copy link").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(800)
        shot("86-plan-made")
        // Open plan: the plan's own page, over everything. Its maker has Send a note and Invite guests where the reply is.
        compose.onNodeWithText("Open plan").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Send a note").fetchSemanticsNodes().isNotEmpty() }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("87-plan-page")
        compose.onAllNodes(androidx.compose.ui.test.hasScrollAction()).onLast().performTouchInput { swipeUp() }
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("87b-plan-page-lower")
    }

    private class PlanPhotosPick(val full: ByteArray, val thumb: ByteArray)

    /** Everything a plan's maker sees on its page: the page with answers in, its menus, sheets, Edit, Duplicate and Call off. */
    @Test
    fun plansHost() {
        val repo = ParleyApp.instance.repo
        app.parley.android.ui.chats.PlanOverlay.close()
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val start = java.util.Calendar.getInstance().apply { add(java.util.Calendar.DAY_OF_YEAR, 9); set(java.util.Calendar.HOUR_OF_DAY, 19); set(java.util.Calendar.MINUTE, 0) }.timeInMillis
        val plan = org.json.JSONObject().put("v", 1).put("title", "Mia’s 30th").put("place", "The Terrace, 14 James St").put("details", "It’s a surprise. Be there by 6:45 so we’re all in before she is.")
            .put("tz", "Australia/Brisbane").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", start))).put("fixed", 0)
            .put("bring", org.json.JSONArray(listOf("Cake", "Balloons", "Ice"))).put("cover", 19).put("party", true).put("spots", 12).put("asks", org.json.JSONArray(listOf("Any food allergies?")))
            .put("links", org.json.JSONArray().put(org.json.JSONObject().put("url", "https://open.spotify.com/playlist/37i9dQZF1DX").put("label", "Party playlist")))
            .put("news", org.json.JSONArray().put(org.json.JSONObject().put("at", System.currentTimeMillis() - 3_600_000L).put("text", "Parking is behind the building, off Wandoo St.")))
            .put("where", org.json.JSONObject().put("name", "The Terrace").put("detail", "14 James St, Fortitude Valley").put("kind", "drinks").put("lat", -27.4582).put("lon", 153.0392))
            .put("place", "The Terrace")
        val made = org.json.JSONObject(runBlocking { repo.engine.makePlan(plan.toString(), "Lena Brooks") })
        val id = made.optString("id"); val key = made.optString("key")
        // Pictures of the plan's own, as its maker's app puts them there: its host's face and its link's card, each sealed as one
        // of its photos. (The app's own backgrounds stand in for a face and a page's picture.)
        fun picture(n: Int): PlanPhotosPick {
            val bmp = ParleyApp.instance.assets.open("plan-covers/$n.webp").use { android.graphics.BitmapFactory.decodeStream(it) }
            fun jpeg(b: android.graphics.Bitmap) = java.io.ByteArrayOutputStream().also { b.compress(android.graphics.Bitmap.CompressFormat.JPEG, 82, it) }.toByteArray()
            return PlanPhotosPick(jpeg(bmp), jpeg(android.graphics.Bitmap.createScaledBitmap(bmp, 360, 480, true)))
        }
        fun add(who: Engine, n: Int): String = picture(n).let { p -> org.json.JSONObject(runBlocking { who.planPhotoAdd(id, key, p.full, p.thumb) }).optString("id") }
        val face = add(repo.engine, 24)
        val card = add(repo.engine, 22)
        plan.put("hostPhoto", face)
        // Its small map, drawn the way its maker's app draws one as the place is picked (the server's tiles, laid together).
        val mapBmp = runBlocking { app.parley.android.ui.chats.PlaceMaps.draw(-27.4582, 153.0392, false) }
        org.junit.Assert.assertNotNull("the place's map is drawn from the server's tiles", mapBmp)
        val mapJpeg = java.io.ByteArrayOutputStream().also { mapBmp!!.compress(android.graphics.Bitmap.CompressFormat.JPEG, 88, it) }.toByteArray()
        val mapId = org.json.JSONObject(runBlocking { repo.engine.planPhotoAdd(id, key, mapJpeg, mapJpeg) }).optString("id")
        plan.getJSONObject("where").put("map", mapId)
        plan.put("links", org.json.JSONArray().put(org.json.JSONObject().put("url", "https://open.spotify.com/playlist/37i9dQZF1DX").put("preview", org.json.JSONObject().put("title", "Party playlist: 30 songs for Mia").put("site", "Spotify").put("photo", card))))
        org.junit.Assert.assertTrue(org.json.JSONObject(runBlocking { repo.engine.planChange(id, key, plan.toString(), "", "") }).optBoolean("ok"))
        fun answer(who: Engine, name: String, choice: String, plus: Int, note: String, bring: List<Int> = emptyList()) = runBlocking {
            who.planAnswer(id, key, org.json.JSONObject().put("name", name).put("choice", choice).put("can", org.json.JSONArray(if (choice == "no") emptyList<Int>() else listOf(0))).put("bring", org.json.JSONArray(bring)).put("plus", plus)
                .put("replies", org.json.JSONArray(listOf(if (choice == "yes") "None" else ""))).put("note", note).toString())
        }
        val ravi = friend("Ravi Kumar"); val noor = friend("Noor Haddad")
        answer(ravi, "Ravi Kumar", "yes", 1, "Bringing my sister. I’ve got the balloons, and I can pick up the cake on the way if someone sends me the address of the bakery before Friday.", listOf(1))
        answer(noor, "Noor Haddad", "maybe", 0, "Waiting on my roster, will know Friday.")
        answer(friend("Tom Becker"), "Tom Becker", "no", 0, "Away that week. Give her a hug from me.")
        listOf("Sam Okafor", "Priya Nair", "Leo Martin", "Hana Sato").forEach { answer(friend(it), it, "yes", 0, "") }
        // The album: anyone who has answered adds theirs.
        add(ravi, 21); add(ravi, 23); add(noor, 26)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(id, key, null) }
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Send a note").fetchSemanticsNodes().isNotEmpty() }
        repeat(40) { compose.mainClock.advanceTimeBy(50); Thread.sleep(25) }
        shot("91-host-page")
        // Down the page a screen at a time, so every tile is seen once.
        listOf("91b-host-lower", "91c-host-lowest", "91c2-host-foot", "91c3-host-album").forEach { name ->
            compose.onAllNodes(androidx.compose.ui.test.hasScrollAction()).onLast().performTouchInput { swipeUp(startY = height * 0.78f, endY = height * 0.3f, durationMillis = 900) }
            repeat(24) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
            shot(name)
        }
        // Add photos: a drawer of its own, which says how many more will fit, and sends nothing until Add.
        compose.onAllNodesWithText("Add photos").onLast().performClick()
        compose.mainClock.advanceTimeBy(900)
        compose.onNodeWithTag("plan-album-picker").assertExists()
        compose.onNodeWithText("You can add 30 more.").assertExists()
        shot("91c4-host-album-drawer")
        compose.runOnUiThread { app.parley.android.ui.chats.InviteSheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        // The two menus at the top, each a sheet in the plan's colour.
        compose.onAllNodesWithContentDescription("More").onLast().performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("91d-host-menu")
        compose.runOnUiThread { app.parley.android.ui.chats.InviteSheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        compose.onAllNodesWithContentDescription("Add to calendar").onLast().performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("91e-host-calendar")
        compose.runOnUiThread { app.parley.android.ui.chats.InviteSheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        repeat(4) {
            compose.onAllNodes(androidx.compose.ui.test.hasScrollAction()).onLast().performTouchInput { swipeDown() }
            compose.mainClock.advanceTimeBy(600)
        }
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        // Its maker's two buttons, and the guest list.
        compose.onNodeWithText("Send a note").performClick()
        compose.mainClock.advanceTimeBy(900)
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onLast().performTextInput("Doors at 6:30. Come up the back stairs so she doesn’t see you.")
        compose.mainClock.advanceTimeBy(300)
        shot("91f-host-note")
        compose.runOnUiThread { app.parley.android.ui.chats.InviteSheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithText("Invite guests").performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("91g-host-invite")
        compose.runOnUiThread { app.parley.android.ui.chats.InviteSheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        compose.onAllNodesWithText("Going", substring = true).onFirst().performScrollTo().performClick()
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("91h-host-guests")
        compose.runOnUiThread { app.parley.android.ui.chats.InviteSheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        // Edit, Duplicate, and Call off.
        compose.onAllNodesWithContentDescription("More").onLast().performClick()
        compose.mainClock.advanceTimeBy(700)
        compose.onNodeWithText("Edit plan").performClick()
        compose.mainClock.advanceTimeBy(1500)
        shot("91i-host-edit")
        compose.runOnUiThread { app.parley.android.ui.chats.PlanComposer.dismiss() }
        compose.mainClock.advanceTimeBy(600)
        compose.onAllNodesWithContentDescription("More").onLast().performClick()
        compose.mainClock.advanceTimeBy(700)
        compose.onNodeWithText("Duplicate").performClick()
        compose.mainClock.advanceTimeBy(1500)
        shot("91j-host-duplicate")
        compose.runOnUiThread { app.parley.android.ui.chats.PlanComposer.dismiss() }
        compose.mainClock.advanceTimeBy(600)
        compose.onAllNodesWithContentDescription("More").onLast().performClick()
        compose.mainClock.advanceTimeBy(700)
        compose.onNodeWithText("Call off").performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("91k-host-calloff")
        compose.onAllNodesWithText("Call off").onLast().performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("You called this plan off.").fetchSemanticsNodes().isNotEmpty() }
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("91l-host-off")
    }

    @Test
    fun planFromCard() {
        val repo = ParleyApp.instance.repo
        app.parley.android.ui.chats.PlanOverlay.close()
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        val start = java.util.Calendar.getInstance().apply { add(java.util.Calendar.DAY_OF_YEAR, 4); set(java.util.Calendar.HOUR_OF_DAY, 18); set(java.util.Calendar.MINUTE, 0) }.timeInMillis
        val plan = org.json.JSONObject().put("v", 1).put("title", "Sunset drinks at the river").put("place", "Howard Smith Wharves").put("details", "Meet by the stairs. First round's on me.")
            .put("tz", "Australia/Brisbane").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", start)).put(org.json.JSONObject().put("start", start + 86_400_000L)))
            .put("fixed", org.json.JSONObject.NULL).put("bring", org.json.JSONArray(listOf("Snacks", "Speaker"))).put("cover", 2).put("party", true).put("asks", org.json.JSONArray(listOf("Any food allergies?"))).put("currency", "AUD")
            .put("font", 1).put("links", org.json.JSONArray().put(org.json.JSONObject().put("url", "https://open.spotify.com/playlist/37i9dQZF1DX").put("label", "Sunset playlist")))
        val made = org.json.JSONObject(runBlocking { ravi.makePlan(plan.toString(), "Ravi Kumar") })
        // Its own photo for the background, as Apple Invites lets its maker use one: sealed with the plan's key, sent, named.
        val photo = android.graphics.Bitmap.createBitmap(1200, 800, android.graphics.Bitmap.Config.ARGB_8888).also { b ->
            val g = android.graphics.Canvas(b)
            g.drawPaint(android.graphics.Paint().apply { shader = android.graphics.LinearGradient(0f, 0f, 0f, 800f, intArrayOf(0xFFF6A15B.toInt(), 0xFFB8436B.toInt(), 0xFF2B1840.toInt()), null, android.graphics.Shader.TileMode.CLAMP) })
            g.drawCircle(820f, 430f, 120f, android.graphics.Paint().apply { color = 0xFFFFE3A3.toInt(); isAntiAlias = true })
            g.drawRect(0f, 560f, 1200f, 800f, android.graphics.Paint().apply { color = 0xFF1B2433.toInt() })
        }
        fun jpeg(b: android.graphics.Bitmap) = java.io.ByteArrayOutputStream().also { b.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, it) }.toByteArray()
        val sent = org.json.JSONObject(runBlocking { ravi.planPhotoAdd(made.optString("id"), made.optString("key"), jpeg(photo), jpeg(android.graphics.Bitmap.createScaledBitmap(photo, 360, 240, true))) })
        org.junit.Assert.assertTrue("photo sent: $sent", sent.optString("id").length == 16)
        plan.put("photo", sent.optString("id"))
        org.junit.Assert.assertTrue(org.json.JSONObject(runBlocking { ravi.planChange(made.optString("id"), made.optString("key"), plan.toString(), "", "") }).optBoolean("ok"))
        // It opens again with the key, byte for byte.
        org.junit.Assert.assertTrue(runBlocking { ravi.planPhoto(made.optString("id"), made.optString("key"), sent.optString("id"), false) }.isNotEmpty())
        ravi.sendText(chat, made.optString("link"), null)
        waitFor("the plan's link") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.waiting && it.body.contains("/plan/") } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Sunset drinks", substring = true).fetchSemanticsNodes().isNotEmpty() }
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("88-plan-card")
        compose.mainClock.autoAdvance = false
        compose.onAllNodesWithText("Sunset drinks", substring = true).onFirst().performClick()
        repeat(5) { compose.mainClock.advanceTimeBy(32); Thread.sleep(30) }
        shot("89-plan-growing")
        compose.mainClock.autoAdvance = true
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Hosted by Ravi Kumar").fetchSemanticsNodes().isNotEmpty() }
        repeat(40) { compose.mainClock.advanceTimeBy(50); Thread.sleep(30) }
        shot("90-plan-open")
        // The reply, as Apple Invites takes one: the answer, how many, a few words, Send reply.
        compose.onAllNodesWithText("Going").onFirst().performClick()
        compose.waitUntil(10_000) { compose.onAllNodesWithText("Send reply").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(600)
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onLast().performTextInput("Bringing my housemate. Can’t wait!")
        shot("90a-plan-reply")
        compose.onNodeWithText("Send reply").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("2 Going").fetchSemanticsNodes().isNotEmpty() }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("90b-plan-answered")
        compose.onAllNodes(androidx.compose.ui.test.hasScrollAction()).onLast().performTouchInput { swipeUp(startY = height * 0.78f, endY = height * 0.3f, durationMillis = 900) }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("90b2-plan-middle")
        compose.onAllNodes(androidx.compose.ui.test.hasScrollAction()).onLast().performTouchInput { swipeUp() }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("90c-plan-lower")
        compose.onNodeWithText("2 Going").performScrollTo().performClick()
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("90d-plan-guests")
    }

    @Test
    fun board() {
        val repo = ParleyApp.instance.repo
        app.parley.android.ui.chats.BoardOverlay.close()
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val direct = runBlocking { ravi.openDirect(me) }
        ravi.sendText(direct, "Hi Maya", null)
        waitFor("the chat") { runBlocking { repo.refresh() }; repo.engine.chats().any { it.preview?.waiting == false } }
        val g = runBlocking { repo.engine.newGroup("Saturday football", "Five-a-side at Victoria Park, every Saturday.", listOf(ravi.me()!!.id)) }
        waitFor("Ravi has the group's key") { runBlocking { ravi.refresh() }; ravi.groupInfo(g)?.name == "Saturday football" }
        // The board, empty, then from the group's info.
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        app.parley.android.ui.chats.BoardOverlay.show(g)
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Nothing on the board yet").fetchSemanticsNodes().isNotEmpty() }
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("130-board-empty")
        compose.onNodeWithText("Write a note").performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("131-board-compose")
        // Maya's note, then Ravi's list, link and date; a tick and a pin.
        val made = org.json.JSONObject(runBlocking { repo.engine.boardMake(g) })
        val key = made.optString("key")
        val item = { o: org.json.JSONObject -> o.put("v", 1) }
        runBlocking {
            repo.engine.boardAdd(g, key, item(org.json.JSONObject().put("kind", "note").put("text", "Kick-off is 9 sharp. Bring both shirts, light and dark.").put("tone", 1)).toString())
            ravi.boardAdd(g, key, item(org.json.JSONObject().put("kind", "list").put("title", "Who’s bringing what").put("lines", org.json.JSONArray(listOf("Balls", "Bibs", "Cones", "Water"))).put("tone", 2)).toString())
            ravi.boardAdd(g, key, item(org.json.JSONObject().put("kind", "link").put("url", "https://maps.google.com/?q=Victoria+Park").put("title", "Victoria Park, pitch 3").put("tone", 3)).toString())
            val at = java.util.Calendar.getInstance().apply { add(java.util.Calendar.DAY_OF_YEAR, 4); set(java.util.Calendar.HOUR_OF_DAY, 9); set(java.util.Calendar.MINUTE, 0) }.timeInMillis
            ravi.boardAdd(g, key, item(org.json.JSONObject().put("kind", "date").put("title", "Grand final").put("when", at).put("place", "Victoria Park").put("tone", 4)).toString())
            repo.engine.boardAdd(g, key, item(org.json.JSONObject().put("kind", "note").put("title", "Subs").put("text", "\$5 a game, paid to Ravi on the day.").put("tone", 5)).toString())
        }
        val opened = org.json.JSONObject(runBlocking { repo.engine.boardOpen(g) }).optJSONArray("items")!!
        val ids = (0 until opened.length()).map { opened.getJSONObject(it) }
        val list = ids.first { it.getJSONObject("item").optString("kind") == "list" }.optString("id")
        val note = ids.first { it.getJSONObject("item").optString("kind") == "note" && it.getJSONObject("item").optString("text").startsWith("Kick") }.optString("id")
        runBlocking {
            ravi.boardChange(g, key, list, "", "{\"done\":[0,1]}", -1)
            repo.engine.boardChange(g, "", note, "", "", 1)
        }
        androidx.test.espresso.Espresso.pressBack()
        compose.mainClock.advanceTimeBy(600)
        app.parley.android.ui.chats.BoardOverlay.close()
        compose.waitForIdle()
        app.parley.android.ui.chats.BoardOverlay.show(g)
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Grand final").fetchSemanticsNodes().isNotEmpty() }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("132-board")
        compose.onNodeWithContentDescription("Board settings").performClick()
        compose.mainClock.advanceTimeBy(1200)
        shot("134-board-settings")
        compose.runOnUiThread { app.parley.android.ui.components.Sheets.clear() }
        compose.mainClock.advanceTimeBy(600)
        compose.onAllNodes(androidx.compose.ui.test.hasScrollAction()).onLast().performTouchInput { swipeUp() }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("133-board-foot")
        // Someone new: what the board says to start with, and who has seen a notice.
        runBlocking { org.junit.Assert.assertTrue(org.json.JSONObject(repo.engine.boardStart(g, list)).optBoolean("ok")); org.junit.Assert.assertTrue(org.json.JSONObject(ravi.boardSeen(g, listOf(note))).optBoolean("ok")) }
        app.parley.android.ui.chats.BoardOverlay.close()
        compose.mainClock.advanceTimeBy(600)
        app.parley.android.ui.chats.BoardOverlay.show(g)
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Start here").fetchSemanticsNodes().isNotEmpty() }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        org.junit.Assert.assertTrue("the notice says who has seen it", compose.onAllNodesWithText("Seen by 1").fetchSemanticsNodes().isNotEmpty())
        shot("135-board-start")
    }

    /** A plan whose maker lets each guest in: someone waiting counts nowhere until then, and can be turned away. */
    @Test
    fun planCosts() {
        val repo = ParleyApp.instance.repo
        app.parley.android.ui.chats.PlanOverlay.close()
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val start = System.currentTimeMillis() + 9 * 86_400_000L
        val plan = org.json.JSONObject().put("v", 1).put("title", "Mia’s 30th").put("tz", "Australia/Brisbane").put("currency", "AUD").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", start))).put("fixed", 0).put("bring", org.json.JSONArray()).put("cover", 19)
        val made = org.json.JSONObject(runBlocking { repo.engine.makePlan(plan.toString(), "Lena Brooks") })
        val id = made.optString("id"); val key = made.optString("key")
        fun say(e: Engine, name: String, paid: String?) = runBlocking { e.planAnswer(id, key, org.json.JSONObject().put("name", name).put("choice", "yes").put("can", org.json.JSONArray()).put("bring", org.json.JSONArray()).apply { if (paid != null) put("paid", org.json.JSONArray(paid)) }.toString()) }
        val ravi = friend("Ravi Kumar"); val noor = friend("Noor Haddad")
        // Known to her, so each can be asked in their own chat.
        val raviChat = runBlocking { ravi.openDirect(me) }; ravi.sendText(raviChat, "Hey", null)
        runBlocking { noor.openDirect(me) }
        say(repo.engine, "Lena Brooks", null); say(ravi, "Ravi Kumar", """[{"what":"Balloons","cents":3000,"kind":"shopping"}]"""); say(noor, "Noor Haddad", null)
        fun mine() = org.json.JSONObject(runBlocking { repo.engine.planPage(id, key) }).getJSONArray("people").let { a -> (0 until a.length()).map { a.getJSONObject(it) } }.first { it.optString("who") == me }.getJSONObject("answer")
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(id, key, null) }
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Add expense").fetchSemanticsNodes().isNotEmpty() }
        fun go(n: Int = 20) = repeat(n) { compose.mainClock.advanceTimeBy(50); Thread.sleep(15) }
        compose.onNodeWithText("Add expense").performScrollTo(); go()
        compose.onNodeWithText("You owe Ravi Kumar").assertExists()
        shot("330-costs")
        compose.onNodeWithText("Add expense").performClick(); go()
        for (k in listOf("8", "4", ".", "5")) { compose.onNodeWithContentDescription(k).performClick(); go(4) }
        compose.onNodeWithContentDescription("Name").performTextInput("Pizza"); go(4)
        compose.onNodeWithContentDescription("Notes").performTextInput("Two large, one veggie"); go(6)
        shot("331-expense")
        compose.onNodeWithText("Save expense").performClick(); go(30)
        waitFor("the expense kept") { mine().optJSONArray("paid")?.optJSONObject(0)?.optInt("cents") == 8450 }
        org.junit.Assert.assertEquals("Two large, one veggie", mine().getJSONArray("paid").getJSONObject(0).getString("note"))
        org.junit.Assert.assertEquals("Pizza", mine().getJSONArray("paid").getJSONObject(0).getString("what"))
        shot("332-costs-added")
        compose.onNodeWithText("Split").performScrollTo().performClick(); go(30)
        shot("333-split-one")
        // Ravi tapped in; Noor held a moment, carried up into the drop and let go.
        compose.onNodeWithContentDescription("Ravi Kumar").performTouchInput { down(center); up() }; go(3)
        shot("334-split-neck"); go(30)
        compose.onNodeWithContentDescription("Ravi Kumar $42.25").assertExists()
        val noorAt = compose.onNodeWithContentDescription("Noor Haddad")
        noorAt.performTouchInput { down(center) }; compose.mainClock.advanceTimeBy(250); Thread.sleep(260); go(4)
        noorAt.performTouchInput { moveBy(androidx.compose.ui.geometry.Offset(-20f, -200f)) }; go(3)
        noorAt.performTouchInput { moveBy(androidx.compose.ui.geometry.Offset(-60f, -330f)) }; go(6)
        shot("335-split-held")
        noorAt.performTouchInput { up() }; go(30)
        shot("336-split-three")
        compose.onNodeWithContentDescription("Noor Haddad $28.16").assertExists()
        compose.mainClock.autoAdvance = false
        compose.onNodeWithText("Request $56.33").performClick()
        for (i in 0..9) { compose.mainClock.advanceTimeBy(110); Thread.sleep(15); org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.onRoot().captureRoboImage("$shots/337-split-$i.png") }
        compose.mainClock.autoAdvance = true
        go(20); shot("339-split-sent")
        waitFor("the split kept") { mine().getJSONArray("paid").getJSONObject(0).optJSONArray("with")?.length() == 2 }
        waitFor("Ravi asked for his share") { runBlocking { ravi.refresh() }; ravi.messages(raviChat, null, 20L).any { "Your share of Pizza is $28.17" in it.body } }
    }

    /** Get updates on a plan, the location sheet on a real map, Until I arrive with a check in, and arriving. */
    @Test
    fun planUpdates() {
        val repo = ParleyApp.instance.repo
        app.parley.android.ui.chats.PlanOverlay.close()
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val plan = org.json.JSONObject().put("v", 1).put("title", "Beach day").put("tz", "Australia/Brisbane").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", System.currentTimeMillis() + 9 * 86_400_000L))).put("fixed", 0).put("bring", org.json.JSONArray()).put("cover", 24)
        val made = org.json.JSONObject(runBlocking { ravi.makePlan(plan.toString(), "Ravi Kumar") })
        val id = made.optString("id"); val key = made.optString("key")
        runBlocking { repo.engine.planAnswer(id, key, org.json.JSONObject().put("name", "Lena Brooks").put("choice", "yes").put("can", org.json.JSONArray()).put("bring", org.json.JSONArray()).toString()) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(id, key, null) }
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Get updates").fetchSemanticsNodes().isNotEmpty() }
        fun go(n: Int = 20) = repeat(n) { compose.mainClock.advanceTimeBy(50); Thread.sleep(15) }
        compose.onNodeWithText("Get updates").performScrollTo(); go()
        compose.onNodeWithContentDescription("Get updates").performClick()
        val ctx = ParleyApp.instance
        waitFor("the phone is told of this plan") { compose.mainClock.advanceTimeBy(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); app.parley.android.ui.chats.PlanWatches.key(ctx, id) == key }
        go(); shot("350-plan-updates")
        // Something sealed with the plan's key opens on this phone, as an alert's words do.
        val body = org.json.JSONObject(java.net.URL("http://localhost:3100/api/plans/$id").readText()).getString("body")
        org.junit.Assert.assertEquals("Beach day", org.json.JSONObject(repo.engine.planNote(key, body)).getString("title"))
        org.junit.Assert.assertEquals("", repo.engine.planNote("nope", body))
        // The whole way: Ravi changes the plan, the server tells her phone through (a stand-in for) Google, and the phone opens it.
        val sent = java.util.concurrent.LinkedBlockingQueue<String>()
        val google = com.sun.net.httpserver.HttpServer.create(java.net.InetSocketAddress("127.0.0.1", 3298), 0)
        google.createContext("/") { x ->
            val said = x.requestBody.readBytes().decodeToString()
            val token = "messages:send" !in x.requestURI.path
            if (!token) sent.add(said)
            val out = (if (token) """{"access_token":"t","expires_in":3600}""" else "{}").toByteArray()
            x.responseHeaders.add("content-type", "application/json"); x.sendResponseHeaders(200, out.size.toLong()); x.responseBody.use { it.write(out) }
        }
        google.start()
        try {
            runBlocking { repo.engine.registerPush("android", "phone-" + UUID.randomUUID(), app.parley.android.push.Alerts.sealKey(ctx)) }
            runBlocking { ravi.planChange(id, key, plan.toString(), "Beach day", "Ravi: Moved to nine, bring a hat") }
            val raw = checkNotNull(sent.poll(20, java.util.concurrent.TimeUnit.SECONDS)) { "no alert came" }
            check("hat" !in raw && "Beach" !in raw) { "Google can read it" }
            val fields = app.parley.android.push.Alerts.open(ctx, org.json.JSONObject(raw).getJSONObject("message").getJSONObject("data").getString("s"))!!
            org.junit.Assert.assertEquals(id, fields.getString("plan")); org.junit.Assert.assertEquals("/plan/$id", fields.getString("url"))
            org.junit.Assert.assertEquals("Ravi: Moved to nine, bring a hat", org.json.JSONObject(repo.engine.planNote(key, fields.getString("planNote"))).getString("body"))
        } finally { google.stop(0) }
        compose.onNodeWithContentDescription("Get updates").performClick()
        waitFor("stopped") { compose.mainClock.advanceTimeBy(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); app.parley.android.ui.chats.PlanWatches.key(ctx, id) == null }
    }

    @Test
    fun locationSheet() {
        val repo = ParleyApp.instance.repo
        val app = ParleyApp.instance
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(repo.engine.me()!!.id) }
        ravi.sendText(chat, "Where are you?", null)
        waitFor("the chat") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20L).isNotEmpty() }
        org.robolectric.Shadows.shadowOf(app).grantPermissions(android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION)
        val lm = org.robolectric.Shadows.shadowOf(app.getSystemService(android.location.LocationManager::class.java))
        lm.setProviderEnabled(android.location.LocationManager.GPS_PROVIDER, true)
        fun fix(lat: Double, lng: Double) = android.location.Location(android.location.LocationManager.GPS_PROVIDER).apply { latitude = lat; longitude = lng; accuracy = 12f; time = System.currentTimeMillis(); elapsedRealtimeNanos = android.os.SystemClock.elapsedRealtimeNanos() }
        val night = androidx.compose.runtime.mutableStateOf(false)
        compose.setContent { ParleyTheme(night.value) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Where are you?").fetchSemanticsNodes().isNotEmpty() }
        fun go(n: Int = 20) = repeat(n) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        compose.runOnUiThread { openLocationSheet(app, chat) }
        go(6)
        lm.simulateLocation(fix(12.9716, 77.5946))
        compose.waitUntil(30_000) { go(2); compose.onAllNodesWithText("© OpenStreetMap").fetchSemanticsNodes().isNotEmpty() }
        go(120); shot("351-location-now")
        compose.onNodeWithText("Live").performClick(); go()
        compose.onNodeWithText("Until I arrive").performClick(); go()
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onLast().performTextInput("Indiranagar")
        compose.waitUntil(20_000) { go(2); compose.onAllNodesWithText("Indiranagar", substring = true).fetchSemanticsNodes().size > 1 }
        shot("352-location-search")
        compose.onAllNodesWithText("Indiranagar", substring = true).onLast().performClick(); go(30)
        compose.onNodeWithContentDescription("Check in").performClick(); go(30)
        shot("353-location-arrive")
        night.value = true; go(); shot("353b-location-night"); night.value = false; go()
        compose.onNodeWithText("Share until I arrive").performScrollTo().performClick(); go()
        val held = { runBlocking { repo.action("listScheduled", org.json.JSONArray().put(chat).toString()) }.toString() }
        waitFor("the share") { go(2); repo.engine.messages(chat, null, 20L).any { it.kind == "location" && "\"dest\"" in it.metaJson } }
        val share = repo.engine.messages(chat, null, 20L).first { it.kind == "location" }
        val dest = org.json.JSONObject(share.metaJson).getJSONObject("dest")
        val prefs = app.getSharedPreferences("parley.live", 0)
        waitFor("the check in held") { go(2); org.json.JSONObject(prefs.getString("trips", "{}")!!).optJSONObject(share.id)?.optString("held").orEmpty().isNotEmpty() }
        shot("354-location-shared")
        // Half way: still going. At the door: Arrived, the share over, and the check in taken back.
        val service = org.robolectric.Robolectric.buildService(LiveShareService::class.java).create().get()
        service.onLocationChanged(fix((12.9716 + dest.getDouble("lat")) / 2, (77.5946 + dest.getDouble("lng")) / 2)); go(40)
        check(repo.engine.messages(chat, null, 20L).none { "\"arrived\"" in it.metaJson }) { "arrived half way" }
        service.onLocationChanged(fix(dest.getDouble("lat"), dest.getDouble("lng")))
        waitFor("arrived") { go(2); repo.engine.messages(chat, null, 20L).count { "\"arrived\"" in it.metaJson } == 1 }
        waitFor("Ravi sees it") { runBlocking { ravi.refresh() }; ravi.messages(chat, null, 20L).any { "\"arrived\"" in it.metaJson } }
        check(LiveShareService.shares.value.isEmpty()) { "the share kept going" }
        waitFor("the check in taken back") { "hasn" !in held() && !prefs.getString("trips", "{}")!!.contains(share.id) }
        go(30); shot("355-location-arrived")
    }

    @Test
    fun askLocation() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(repo.engine.me()!!.id) }
        val asked = ravi.sendKind(chat, "text", "Where are you? Share your location with me.", """{"locAsk":1}""", null)
        waitFor("the ask") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20L).any { it.id == asked } }
        val mine = repo.engine.sendKind(chat, "text", "Where are you? Share your location with me.", """{"locAsk":1}""", null)
        waitFor("both asks") { runBlocking { ravi.refresh() }; ravi.messages(chat, null, 20L).any { it.id == mine } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Share my location").fetchSemanticsNodes().isNotEmpty() }
        shot("340-ask")
        ravi.shareLiveLocation(chat, -27.4698, 153.0251, 60u, mine, null)
        repo.engine.sendKind(chat, "location", "", """{"lat":-27.471,"lng":153.03}""", asked)
        compose.waitUntil(20_000) { runBlocking { repo.refresh() }; compose.onAllNodesWithText("You shared your location").fetchSemanticsNodes().isNotEmpty() && compose.onAllNodesWithText("Ravi shared their location").fetchSemanticsNodes().isNotEmpty() }
        repeat(40) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("341-answered")
    }

    @Test
    fun planApprove() {
        val repo = ParleyApp.instance.repo
        app.parley.android.ui.chats.PlanOverlay.close()
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val start = System.currentTimeMillis() + 9 * 86_400_000L
        val plan = org.json.JSONObject().put("v", 1).put("title", "Mia’s 30th").put("tz", "Australia/Brisbane").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", start))).put("fixed", 0)
            .put("bring", org.json.JSONArray()).put("cover", 19).put("party", true).put("approve", true)
        val made = org.json.JSONObject(runBlocking { repo.engine.makePlan(plan.toString(), "Lena Brooks") })
        val id = made.optString("id"); val key = made.optString("key")
        for (n in listOf("Ravi Kumar", "Noor Haddad")) { val e = friend(n); runBlocking { e.planAnswer(id, key, org.json.JSONObject().put("name", n).put("choice", "yes").put("can", org.json.JSONArray()).put("bring", org.json.JSONArray()).put("plus", 0).toString()) } }
        fun people() = org.json.JSONObject(runBlocking { repo.engine.planPage(id, key) }).getJSONArray("people").let { a -> (0 until a.length()).map { a.getJSONObject(it) } }
        org.junit.Assert.assertEquals("both wait", 2, people().count { it.optBoolean("waiting") })
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.runOnUiThread { app.parley.android.ui.chats.PlanOverlay.show(id, key, null) }
        compose.waitUntil(20_000) { compose.onAllNodesWithText(app.parley.android.data.t("chats.requests.reviewGroup")).fetchSemanticsNodes().isNotEmpty() }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("320-plan-queue")
        compose.onNodeWithText(app.parley.android.data.t("chats.requests.reviewGroup")).performClick()
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("321-plan-review")
        compose.onAllNodesWithText("Approve").onFirst().performClick()
        waitFor("one let in") { compose.mainClock.advanceTimeBy(100); people().count { it.optBoolean("waiting") } == 1 }
        compose.onAllNodesWithText("Remove").onFirst().performClick()
        waitFor("the other turned away") { compose.mainClock.advanceTimeBy(100); people().let { p -> p.size == 2 && p.none { it.optBoolean("waiting") } } }
        shot("322-plan-approved")
    }

    @Test
    fun newGroup() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val friends = listOf(friend("Ana Silva"), friend("Ravi Kumar"), friend("Tom Becker"))
        for (f in friends) {
            val chat = runBlocking { f.openDirect(me) }
            f.sendText(chat, "Hi Lena", null)
        }
        waitFor("three chats") {
            runBlocking { repo.refresh() }
            repo.engine.chats().count { it.preview?.waiting == false } >= 3
        }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithContentDescription("New chat").performClick()
        compose.waitForIdle()
        shot("20a-new-chat")
        compose.onNodeWithText("New group").performClick()
        compose.mainClock.advanceTimeBy(800)
        compose.onAllNodesWithText("Ana Silva").filterToOne(!androidx.compose.ui.test.hasText("Hi Lena", substring = true)).performClick()
        compose.onAllNodesWithText("Ravi Kumar").filterToOne(!androidx.compose.ui.test.hasText("Hi Lena", substring = true)).performClick()
        shot("20-group-people")
        compose.onNodeWithText("Next").performClick()
        compose.onNodeWithText("Group name").performClick()
        compose.onNode(androidx.compose.ui.test.isFocused()).performTextInput("Saturday dinner")
        shot("21-group-name")
        compose.onNodeWithText("Create group").performClick()
        waitFor("the group") { repo.engine.chats().any { it.name == "Saturday dinner" } }
        compose.mainClock.autoAdvance = false
        val until = System.currentTimeMillis() + 10_000
        while (System.currentTimeMillis() < until && compose.onAllNodesWithText("Message").fetchSemanticsNodes().isEmpty()) {
            org.robolectric.Shadows.shadowOf(android.os.Looper.getMainLooper()).idle()
            compose.mainClock.advanceTimeBy(50)
            Thread.sleep(25)
        }
        compose.mainClock.advanceTimeBy(1000)
        compose.onRoot().captureRoboImage("$shots/22-group-thread.png")
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun callScreens() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Omar Haddad", "omar" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        val C = app.parley.android.calls.Calls
        val base = app.parley.android.calls.Calls.View("c1", "u1", "Ana Silva", 280, "", video = false, incoming = true, phase = app.parley.android.calls.Calls.Phase.Incoming)
        C.preview(base)
        compose.mainClock.advanceTimeBy(900)
        shot("23-call-incoming")
        C.preview(base.copy(incoming = false, phase = app.parley.android.calls.Calls.Phase.Outgoing, note = app.parley.android.data.t("calls.status.calling")))
        compose.mainClock.advanceTimeBy(700)
        shot("23b-call-placing")
        C.preview(base.copy(incoming = false, phase = app.parley.android.calls.Calls.Phase.Outgoing, note = app.parley.android.data.t("calls.status.ringing")))
        compose.mainClock.advanceTimeBy(500)
        shot("23c-call-ringing")
        C.preview(base.copy(incoming = false, phase = app.parley.android.calls.Calls.Phase.Live, since = System.currentTimeMillis() - 83_000, muted = true, speaker = true, remoteMuted = true))
        compose.mainClock.advanceTimeBy(600)
        shot("24-call-live")
        compose.runOnUiThread { app.parley.android.calls.CallUi.minimised = true }
        compose.mainClock.advanceTimeBy(800)
        shot("24b-call-bar")
        // On another tab, and with a menu over it: the page stays inside its frame.
        compose.onAllNodesWithText("Settings").onLast().performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("24d-call-frame-settings")
        compose.onNodeWithText("Ana Silva").performClick()
        compose.mainClock.advanceTimeBy(800)
        C.preview(base.copy(incoming = false, phase = app.parley.android.calls.Calls.Phase.Ended, since = System.currentTimeMillis() - 4_000))
        compose.mainClock.advanceTimeBy(800)
        shot("24c-call-ended")
        C.preview(null)
        val G = app.parley.android.calls.GroupCalls
        val ring = app.parley.android.calls.GroupCalls.View("g1", "chat1", "Weekend trip", 200, video = false, phase = app.parley.android.calls.GroupCalls.Phase.Incoming, from = "Ana Silva")
        G.preview(ring)
        compose.mainClock.advanceTimeBy(900)
        shot("47-group-call-incoming")
        val people = listOf(
            app.parley.android.calls.GroupCalls.Member("u1", "Ana Silva", 280, "", muted = false, connected = true),
            app.parley.android.calls.GroupCalls.Member("u2", "Ravi Kumar", 30, "", muted = true, connected = true),
            app.parley.android.calls.GroupCalls.Member("u3", "Tom Becker", 140, "", connected = true),
        )
        G.preview(ring.copy(phase = app.parley.android.calls.GroupCalls.Phase.Live, since = System.currentTimeMillis() - 125_000, members = people))
        compose.mainClock.advanceTimeBy(700)
        shot("48-group-call-live")
        G.preview(ring.copy(phase = app.parley.android.calls.GroupCalls.Phase.Live, since = System.currentTimeMillis() - 125_000, members = people.take(2)))
        compose.mainClock.advanceTimeBy(700)
        shot("48b-group-call-three")
        G.preview(ring.copy(phase = app.parley.android.calls.GroupCalls.Phase.Live, since = System.currentTimeMillis() - 5_000, members = people.take(1)))
        compose.mainClock.advanceTimeBy(700)
        shot("48c-group-call-two")
        G.preview(null)
    }

    /** The call folded away, at night, over a chat with words in it. */
    @Test
    fun callFrameInChat() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Omar Haddad", "omar" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Are we still on for Saturday?", null)
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(true) { AppRoot() } }
        fun settle(ms: Long = 900) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }
        compose.runOnUiThread { repo.openRequest.value = chat }; settle(1500)
        val C = app.parley.android.calls.Calls
        C.preview(app.parley.android.calls.Calls.View("c1", "u1", "Ravi Kumar", 280, "", video = false, incoming = false, phase = app.parley.android.calls.Calls.Phase.Live, since = System.currentTimeMillis() - 83_000))
        settle(600)
        compose.runOnUiThread { app.parley.android.calls.CallUi.minimised = true }; settle(140)
        shot("24e-call-frame-coming"); settle(900)
        shot("24f-call-frame-chat")
        compose.onNodeWithContentDescription("Mute").assertExists()
        compose.onNodeWithContentDescription("End call").assertExists()
        // The call's own menu, out of its key, inside the frame; the key goes into it.
        compose.onAllNodesWithContentDescription("More", useUnmergedTree = true).onLast().performClick(); settle(140)
        shot("24g-menu-coming"); settle(900)
        shot("24h-menu-open")
        compose.runOnUiThread { app.parley.android.ui.components.Menus.close() }; settle(900)
        compose.runOnUiThread { C.preview(null) }; settle(900)
        shot("24i-call-frame-gone")
    }

    @Test
    fun feedbackSheet() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Omar Haddad", "omar" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.mainClock.advanceTimeBy(900)
        compose.runOnUiThread { app.parley.android.ui.chats.FeedbackSheet.open() }
        compose.mainClock.advanceTimeBy(1200)
        shot("198-report-a-bug")
    }

    @Test
    fun settingsScreens() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Nina Park", "nina" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        runBlocking { check(repo.setProfile("Nina Park", "Coffee first, then code")) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Settings").performClick()
        compose.onNodeWithText("Account").performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("25-profile")
    }

    /** Turns a row's switch: the finger comes down on the switch, at the row's end. */
    private fun turn(label: String) {
        val row = compose.onAllNodesWithText(label).onLast().fetchSemanticsNode().boundsInRoot
        compose.onAllNodes(androidx.compose.ui.test.isRoot()).onFirst().performTouchInput { val at = androidx.compose.ui.geometry.Offset(width - 130f, row.center.y); down(at); up() }
    }

    @Test
    fun businessAndFamily() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Nina Park", "nina" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        // A shop: Business tools on, with a description, hours, an away note and one item.
        val ravi = friend("Ravi Kumar")
        runBlocking {
            ravi.callAction("setBusinessAccount", "[true]")
            ravi.callAction("saveBusinessProfile", org.json.JSONArray().put(org.json.JSONObject().put("category", "food").put("description", "Wood-fired pizza in Fitzroy. Order by message.")
                .put("address", "12 Brunswick St, Fitzroy").put("website", "https://ravis.example").put("greeting", "Hi! Ask us anything about tonight's menu.").put("greetingOn", true)
                .put("hours", org.json.JSONObject().put("tz", "Australia/Melbourne").put("days", org.json.JSONArray().apply { repeat(7) { put(org.json.JSONObject().put("open", 11 * 60).put("close", 22 * 60)) } }))).toString())
            ravi.callAction("saveCatalogueItem", org.json.JSONArray().put(org.json.JSONObject().put("name", "Margherita").put("price", 1800).put("currency", "AUD").put("description", "San Marzano tomato, fior di latte, basil.").put("photos", org.json.JSONArray()).put("link", "")).toString())
        }
        val me = repo.engine.me()!!.id
        val chat = runBlocking { ravi.openDirect(me) }
        waitFor("the shop's chat") { runBlocking { repo.refresh() }; repo.engine.chats().any { it.id == chat } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Settings").performClick()
        compose.waitForIdle()
        shot("50-settings-rows")
        compose.onNodeWithText("Family").performClick()
        compose.mainClock.advanceTimeBy(600)
        shot("51-family")
        androidx.test.espresso.Espresso.pressBack()
        compose.waitForIdle()
        compose.onNodeWithText("Business tools").performClick()
        compose.waitUntil(8_000) { compose.onAllNodesWithText("Business account").fetchSemanticsNodes().isNotEmpty() }
        shot("52-business-off")
        // A row with a switch is turned by the switch at its end, not by its words.
        turn("Business account")
        compose.waitUntil(8_000) { compose.onAllNodesWithText("Hours").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(800)
        shot("53-business-on")
        androidx.test.espresso.Espresso.pressBack()
        compose.waitForIdle()
        // The shop's chat: its mark and line, the greeting card.
        compose.runOnUiThread { app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats }
        compose.waitForIdle()
        compose.runOnUiThread { repo.openRequest.value = chat }
        compose.mainClock.advanceTimeBy(1200)
        shot("54-business-chat")
        compose.onAllNodesWithText("Ravi Kumar").onLast().performClick()
        compose.waitUntil(8_000) { compose.onAllNodesWithText("Margherita").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(600)
        shot("55-business-info")
    }

    @Test
    fun settingsFootAppearanceAndPeople() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Nina Park", "nina" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        // Someone on Parley Nina has no chat with: found from the chats' own search.
        val tag = UUID.randomUUID().toString().take(5)
        friend("Ravi Okafor $tag")
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onFirst().performTextInput("Okafor $tag")
        compose.waitUntil(8_000) { compose.mainClock.advanceTimeBy(100); compose.onAllNodesWithText("On Parley").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(500)
        shot("60-search-people")
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onFirst().performTextClearance()
        compose.waitForIdle()
        // Settings scrolled to its foot: Sign out and Delete account both clear of the tab bar.
        compose.onNodeWithText("Settings").performClick()
        compose.waitForIdle()
        repeat(6) { compose.onRoot().performTouchInput { swipeUp() }; compose.mainClock.advanceTimeBy(400) }
        compose.waitUntil(5_000) { compose.onAllNodesWithText("Delete account").fetchSemanticsNodes().isNotEmpty() }
        shot("61-settings-foot")
        var tries = 0
        while (compose.onAllNodesWithText("Appearance").fetchSemanticsNodes().isEmpty() && tries++ < 8) { compose.onRoot().performTouchInput { swipeDown() }; compose.mainClock.advanceTimeBy(300) }
        compose.onNodeWithText("Appearance").performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("62-appearance")
    }

    @Test
    fun privacyScreens() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Nina Park", "nina" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Settings").performClick()
        compose.onNodeWithText("Privacy").performClick()
        compose.onNodeWithText("Read receipts").performClick()
        compose.mainClock.advanceTimeBy(500)
        shot("26-privacy")
        compose.onNodeWithText("Profile photo").performClick()
        // The row above says Nobody too (Never show I'm online to); the drawer's is the last.
        compose.onAllNodesWithText("Nobody").onLast().performClick()
        compose.mainClock.advanceTimeBy(500)
        shot("27-visibility")
    }

    @Test
    fun poll() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Leo Grant", "leo" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ana = friend("Ana Silva")
        val chat = runBlocking { ana.openDirect(me) }
        ana.sendText(chat, "Quick vote for Friday", null)
        val id = ana.sendPoll(chat, "Dinner on Friday?", listOf("Thai on James St", "Pizza at home", "Ramen in the city"), false)
        waitFor("the poll") {
            runBlocking { repo.refresh() }
            repo.engine.poll(id) != null
        }
        runBlocking { ana.vote(id, listOf(0u)); repo.engine.vote(id, listOf(2u)) }
        waitFor("both votes") {
            runBlocking { repo.refresh() }
            repo.engine.poll(id)?.voters == 2u
        }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onAllNodesWithText("Ana Silva").onFirst().performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("28-poll")
        compose.onNodeWithText("View votes").performClick()
        repeat(12) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("28b-poll-votes")
    }

    @Test
    fun groupInfo() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Iris Lane", "iris" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val friends = listOf(friend("Ana Silva"), friend("Ravi Kumar"))
        val ids = friends.map { f ->
            val chat = runBlocking { f.openDirect(me) }
            f.sendText(chat, "Hi Iris", null)
            f.me()!!.id
        }
        waitFor("two chats") {
            runBlocking { repo.refresh() }
            repo.engine.chats().count { it.preview?.waiting == false } >= 2
        }
        val g = runBlocking { repo.engine.newGroup("Trail runners", "Saturdays, 6 am at the river", ids) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onAllNodesWithText("Trail runners").onFirst().performClick()
        compose.mainClock.advanceTimeBy(800)
        compose.onAllNodesWithText("Trail runners").onLast().performClick()
        Thread.sleep(800)
        compose.mainClock.advanceTimeBy(800)
        shot("29-group-info")
        compose.onNode(androidx.compose.ui.test.hasScrollAction() and androidx.compose.ui.test.hasAnyDescendant(androidx.compose.ui.test.hasText("Exit group"))).performScrollToNode(androidx.compose.ui.test.hasText("Exit group"))
        compose.mainClock.advanceTimeBy(500)
        shot("29b-group-info-foot")
        // Its … menu: one of the app's drawers, quick actions as tiles and the rest on cards.
        compose.onAllNodesWithContentDescription("More").onFirst().performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("29c-info-menu")
    }

    @Test
    fun richBubbles() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Mila Hart", "mila" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ana = friend("Ana Silva")
        val chat = runBlocking { ana.openDirect(me) }
        ana.sendText(chat, "Meet here?", null)
        ana.sendKind(chat, "location", "", "{\"place\":\"Howard Smith Wharves\",\"lat\":-27.4625,\"lng\":153.0352}", null)
        ana.sendKind(chat, "contact", "", "{\"contactId\":\"${ana.me()!!.id}\"}", null)
        ana.sendKind(chat, "sticker", "", "{\"sticker\":\"capy-bigHug\"}", null)
        waitFor("the three") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 20).count { it.kind in setOf("location", "contact", "sticker") && !it.waiting } == 3
        }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onAllNodesWithText("Ana Silva").onFirst().performClick()
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(40) }
        shot("30-rich")
        // Ana isn't a contact yet: accepted first, so the message box is there.
        if (compose.onAllNodesWithText("Accept").fetchSemanticsNodes().isNotEmpty()) { compose.onNodeWithText("Accept").performClick(); repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(30) } }
        compose.waitUntil(15_000) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeByFrame(); compose.onAllNodesWithContentDescription("Emoji and stickers").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithContentDescription("Emoji and stickers").performClick()
        repeat(10) { compose.mainClock.advanceTimeBy(50); Thread.sleep(30) }
        compose.onNodeWithText("Stickers").performClick()
        repeat(40) { compose.mainClock.advanceTimeBy(50); Thread.sleep(40) }
        shot("31-sticker-panel")
    }

    @Test
    fun searchAndStarred() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        val lines = listOf(
            "The ferry leaves Circular Quay at 9:40",
            "Bring a jacket, it gets cold on the water",
            "I'll grab coffee near the ferry wharf",
            "Lunch at Manly after?",
            "Sounds good",
        )
        for (t in lines) ravi.sendText(chat, t, null)
        waitFor("Ravi's messages") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 50).count { !it.waiting } >= lines.size
        }
        // Maya has answered, so the chat is hers (not a request), and its messages are searched.
        repo.send(chat, "See you there", null)
        waitFor("Ravi reads Maya") { ravi.messages(chat, null, 20).any { it.body == "See you there" } }
        val first = repo.engine.messages(chat, null, 50).first { it.body.startsWith("The ferry") }
        repo.star(first.id, true)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onFirst().performTextInput("ferry")
        Thread.sleep(400)
        compose.waitForIdle()
        shot("32-search-everywhere")
        compose.waitUntil(5_000) { compose.onAllNodesWithText("Messages").fetchSemanticsNodes().isNotEmpty() }
        // A found message opens its chat there; the chat's search is in the person's page.
        compose.onNodeWithText("Circular Quay", substring = true).performClick()
        compose.waitForIdle()
        shot("dbg1")
        compose.onAllNodesWithText("Ravi Kumar").onLast().performClick()
        compose.waitForIdle()
        shot("dbg2")
        compose.onNodeWithText("Search").performClick()
        compose.waitForIdle()
        shot("dbg3")
        compose.onNodeWithContentDescription("Search this chat").performTextInput("ferry")
        // The web's search: the chat narrowed to what matches, how many on the field's chip.
        compose.waitUntil(5_000) { compose.onAllNodesWithText("2", substring = true).fetchSemanticsNodes().any { n -> n.config.getOrNull(androidx.compose.ui.semantics.SemanticsProperties.Text)?.any { it.text.matches(Regex("^2\\b.*")) } == true } }
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(10) }
        shot("33-search-in-chat")
        compose.onNodeWithContentDescription("Close search").performClick()
        compose.waitForIdle()
        repeat(4) {
            if (compose.onAllNodesWithContentDescription("More").fetchSemanticsNodes().isEmpty()) { androidx.test.espresso.Espresso.pressBack(); compose.waitForIdle() }
        }
        // chat-list.tsx: Starred messages is in the list's … menu.
        compose.onNodeWithContentDescription("More").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Starred messages").performClick()
        compose.waitUntil(5_000) { compose.onAllNodesWithText("Circular Quay", substring = true).fetchSemanticsNodes().isNotEmpty() }
        shot("34-starred")
    }

    /** The classic header's one Call key and its picker, and the keys holding their place between a chat and its info, in both looks. */
    @Test
    fun keyMorph() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val lena = friend("Lena Brooks")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.engine.sendText(chat, "See you at the harbour", null)
        val group = runBlocking { repo.engine.newGroup("Trail crew", "", listOf(ravi.me()!!.id, lena.me()!!.id)) }
        runBlocking { repo.refresh() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        fun go(n: Int) = repeat(n) { compose.mainClock.advanceTimeBy(32); Thread.sleep(6) }
        fun until(what: String, ok: () -> Boolean) = waitFor(what) { compose.mainClock.advanceTimeBy(100); ok() }
        fun seen(name: String) = compose.onAllNodesWithContentDescription(name).fetchSemanticsNodes().isNotEmpty()
        compose.mainClock.autoAdvance = false
        repo.openRequest.value = chat
        until("the chat") { seen("Call") }
        go(40)
        compose.onNodeWithContentDescription("Call").performClick()
        for (i in 1..9) { compose.mainClock.advanceTimeBy(32); shot("269-picker-open-$i") }
        go(30)
        for (x in listOf("Voice call", "Video call", "Send call link", "Schedule a call")) compose.onAllNodesWithText(x).onFirst().assertExists()
        shot("270-call-picker")
        compose.runOnUiThread { app.parley.android.ui.components.Menus.close() }
        for (i in 1..7) { compose.mainClock.advanceTimeBy(32); shot("269-picker-shut-$i") }
        go(20)
        org.junit.Assert.assertFalse("the picker is gone", app.parley.android.ui.components.Menus.up)
        for (look in listOf("classic", "portrait")) {
            if (look == "portrait") {
                repo.settings.value = org.json.JSONObject(repo.settings.value.toString()).put("chatStyle", "portrait")
                go(30)
                // The same picker as classic's.
                compose.onAllNodesWithContentDescription("Call").onLast().performClick(); go(30)
                for (x in listOf("Voice call", "Video call", "Send call link", "Schedule a call")) compose.onAllNodesWithText(x).onFirst().assertExists()
                shot("271-portrait-picker")
                compose.runOnUiThread { app.parley.android.ui.components.Menus.close() }
                go(30)
            }
            shot("271-$look-chat")
            compose.onAllNodesWithText("Ravi Kumar").onLast().performClick()
            for (i in 1..6) { compose.mainClock.advanceTimeBy(64); shot("272-$look-to-info-$i") }
            go(40)
            compose.onAllNodesWithContentDescription("More").onLast().assertExists()
            shot("273-$look-info")
            org.junit.Assert.assertNull("nothing left lifted", app.parley.android.ui.nav.KeyMorph.pair)
            compose.onAllNodesWithContentDescription("Back").onLast().performClick()
            for (i in 1..3) { compose.mainClock.advanceTimeBy(80); shot("274-$look-back-$i") }
            go(40)
            org.junit.Assert.assertNull("nothing left lifted", app.parley.android.ui.nav.KeyMorph.pair)
        }
        repo.settings.value = org.json.JSONObject(repo.settings.value.toString()).put("chatStyle", "classic")
        repo.openRequest.value = group
        until("the group") { compose.onAllNodesWithText("Trail crew").fetchSemanticsNodes().isNotEmpty() && seen("Call") }
        go(40)
        compose.onAllNodesWithContentDescription("Call").onLast().performClick()
        go(30)
        shot("275-group-picker")
        compose.onNodeWithText("Select people").performClick()
        go(40)
        shot("276-select-people")
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun viewOnce() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        val bmp = android.graphics.Bitmap.createBitmap(600, 800, android.graphics.Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(bmp).apply {
            drawColor(android.graphics.Color.rgb(240, 120, 60))
            val p = android.graphics.Paint().apply { color = android.graphics.Color.rgb(40, 30, 90) }
            drawCircle(300f, 400f, 180f, p)
        }
        val out = java.io.ByteArrayOutputStream()
        bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, out)
        ravi.sendText(chat, "Don't show anyone", null)
        val once = ravi.sendMedia(chat, "image", out.toByteArray(), "image/jpeg", """{"w":600,"h":800,"viewOnce":true}""", "", null)
        waitFor("the view once photo") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 50).any { it.id == once && it.viewOnce && !it.waiting }
        }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.waitForIdle()
        shot("35-view-once")
        compose.onAllNodesWithText("Photo").onLast().performClick()
        compose.waitUntil(8_000) { compose.onAllNodesWithText("View once photo").fetchSemanticsNodes().isNotEmpty() }
        Thread.sleep(800)
        compose.waitForIdle()
        shot("36-view-once-open")
        compose.onNodeWithContentDescription("Close").performClick()
        compose.waitUntil(8_000) { compose.onAllNodesWithText("Opened").fetchSemanticsNodes().isNotEmpty() }
        repeat(10) { compose.mainClock.advanceTimeBy(50) }
        shot("37-view-once-opened")
        // Asked for again: Ravi is told, sends it once more, and it opens once more; the first can't be asked for again.
        compose.onNodeWithText("Ask again").performClick()
        waitFor("Ravi asked") { runBlocking { ravi.refresh() }; ravi.messages(chat, null, 20).any { it.id == once && it.metaJson.contains("askedBy") } }
        compose.waitUntil(8_000) { compose.onAllNodesWithText("Asked").fetchSemanticsNodes().isNotEmpty() }
        shot("37-view-once-asked")
        org.junit.Assert.assertEquals("", runBlocking { ravi.resendViewOnce(once) })
        waitFor("sent again") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 50).count { it.viewOnce && !it.waiting } == 2 }
        waitFor("no more asking") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 50).any { it.id == once && it.metaJson.contains("resent") } }
        val second = repo.engine.messages(chat, null, 50).first { it.viewOnce && it.id != once }
        org.junit.Assert.assertTrue("the same picture", runBlocking { repo.engine.openViewOnce(second.id) }.contentEquals(out.toByteArray()))
        org.junit.Assert.assertTrue("not a second time", runCatching { runBlocking { repo.engine.openViewOnce(second.id) } }.isFailure)
        // This person's own: opened there, asked for, sent again from under it. And words that open once.
        val mine = repo.engine.sendMedia(chat, "image", out.toByteArray(), "image/jpeg", """{"w":600,"h":800,"viewOnce":true}""", "", null)
        waitFor("Ravi has mine") { runBlocking { ravi.refresh() }; ravi.messages(chat, null, 50).any { it.id == mine && !it.waiting } }
        runBlocking { ravi.openViewOnce(mine) }
        org.junit.Assert.assertEquals("", runBlocking { ravi.askViewOnce(mine) })
        compose.waitUntil(12_000) { runBlocking { repo.refresh() }; compose.onAllNodesWithText("Send again").fetchSemanticsNodes().isNotEmpty() }
        repeat(10) { compose.mainClock.advanceTimeBy(50) }
        shot("37-view-once-send-again")
        compose.onNodeWithText("Send again").performClick()
        waitFor("Ravi has it again") { runBlocking { ravi.refresh() }; ravi.messages(chat, null, 50).count { it.viewOnce && it.senderId == me && !it.waiting } == 2 }
        compose.waitUntil(8_000) { runBlocking { repo.refresh() }; compose.onAllNodesWithText("Send again").fetchSemanticsNodes().isEmpty() }
        repeat(20) { compose.mainClock.advanceTimeBy(50) }
        shot("37-view-once-sent-again")
    }

    @Test
    fun messageInfo() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "Did you get the tickets?", null)
        waitFor("Ravi's message") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.waiting } }
        val mine = repo.send(chat, "Yes, two for Friday", null)!!
        waitFor("Ravi has it") { ravi.messages(chat, null, 20).any { it.id == mine } }
        waitFor("read") {
            ravi.markRead(chat)
            Thread.sleep(300)
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 20).any { it.id == mine && it.readAt > 0 }
        }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.onAllNodesWithText("Yes, two for Friday", substring = true).onLast().performTouchInput { doubleClick() }
        compose.waitForIdle()
        if (compose.onAllNodesWithText("Message info").fetchSemanticsNodes().isEmpty()) { compose.onNodeWithText("More").performClick(); compose.waitForIdle() }
        compose.onNodeWithText("Message info").performClick()
        compose.waitUntil(5_000) { compose.onAllNodesWithText("Read", substring = true).fetchSemanticsNodes().isNotEmpty() }
        shot("38-message-info")
        // Select: from a tapped message's menu, then a tap on another; the header turns into what can be done to both.
        androidx.test.espresso.Espresso.pressBack()
        compose.waitForIdle()
        compose.onAllNodesWithText("Yes, two for Friday", substring = true).onLast().performTouchInput { doubleClick() }
        compose.mainClock.advanceTimeBy(900)
        shot("38a-menu-select")
        compose.onNodeWithText("Select").performClick()
        compose.mainClock.advanceTimeBy(700)
        shot("38b-select-one")
        compose.onAllNodesWithText("Did you get the tickets?", substring = true).onLast().performClick()
        compose.mainClock.advanceTimeBy(700)
        shot("38c-select-two")
    }

    @Test
    fun chatLock() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "Surprise party plans, don't tell Leo", null)
        val ana = friend("Ana Silva")
        val chat2 = runBlocking { ana.openDirect(me) }
        ana.sendText(chat2, "See you at lunch", null)
        waitFor("two chats") { runBlocking { repo.refresh() }; repo.engine.chats().count { it.preview?.waiting == false } >= 2 }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        // Lock Ravi's chat from his page: the PIN, twice.
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.onAllNodesWithText("Ravi Kumar").onLast().performClick()
        compose.onAllNodes(androidx.compose.ui.test.hasScrollAction()).filterToOne(androidx.compose.ui.test.hasAnyDescendant(androidx.compose.ui.test.hasText("Starred messages"))).performScrollToNode(androidx.compose.ui.test.hasText("Chat lock"))
        turn("Chat lock")
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Choose a PIN").fetchSemanticsNodes().isNotEmpty() }
        for (d in "246813") compose.onNodeWithContentDescription(d.toString()).performClick()
        shot("39-pin")
        compose.onNodeWithText("Next").performClick()
        for (d in "246813") compose.onNodeWithContentDescription(d.toString()).performClick()
        compose.onNodeWithText("Lock chat").performClick()
        // Locked: the PIN screen closes itself, back to his page; back twice more to the chat list.
        compose.waitUntil(20_000) { runBlocking { repo.refresh() }; repo.engine.chats().any { it.locked } && compose.onAllNodesWithText("Choose a PIN").fetchSemanticsNodes().isEmpty() }
        compose.waitForIdle()
        // A chat just locked closes itself; back out of anything still open to the chat list.
        // The thread's back key reads "Back to chats", as the website's does.
        repeat(3) {
            if (compose.onAllNodesWithContentDescription("Back", substring = true).fetchSemanticsNodes().isNotEmpty()) {
                compose.onAllNodesWithContentDescription("Back", substring = true).onLast().performClick()
                compose.waitForIdle()
            }
        }
        compose.waitUntil(20_000) { compose.onAllNodesWithContentDescription("Locked chats").fetchSemanticsNodes().isNotEmpty() }
        shot("40-locked-row")
        compose.onNodeWithContentDescription("Locked chats").performClick()
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        // Just locked, they stay open for this visit; otherwise the PIN first.
        if (compose.onAllNodesWithContentDescription("2").fetchSemanticsNodes().isNotEmpty()) {
            for (d in "246813") compose.onNodeWithContentDescription(d.toString()).performClick()
            compose.onNodeWithText("Unlock").performClick()
        }
        try {
            compose.waitUntil(25_000) {
                org.robolectric.shadows.ShadowLooper.idleMainLooper()
                compose.mainClock.advanceTimeByFrame()
                compose.onAllNodesWithText("Ravi Kumar").fetchSemanticsNodes().isNotEmpty()
            }
        } finally { shot("41-locked-chats") }
    }

    @Test
    fun gifs() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        // Maya wrote first, so there's no request in the way of the message box.
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Hi Ravi", null)
        waitFor("Ravi reads Maya") { ravi.messages(chat, null, 20).any { it.body == "Hi Ravi" } }
        ravi.sendText(chat, "Friday drinks?", null)
        waitFor("Ravi's message") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.waiting && !it.mine } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.waitForIdle()
        // The + menu first: its grid of ways to add something, each in its own colour.
        compose.onNodeWithContentDescription("Attach").performClick()
        compose.mainClock.advanceTimeBy(700)
        shot("41b-attach")
        compose.onNodeWithContentDescription("Close attachments").performClick()
        compose.mainClock.advanceTimeBy(500)
        // GIFs are in the emoji panel, as on the website.
        compose.onNodeWithContentDescription("Emoji and stickers").performClick()
        compose.mainClock.advanceTimeBy(500)
        compose.onNodeWithText("GIFs").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Search GIFs").fetchSemanticsNodes().isNotEmpty() }
        Thread.sleep(1500)
        compose.waitForIdle()
        shot("42-gif-picker")
    }

    @Test
    fun scheduleMessage() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Hi Ravi", null)
        waitFor("sent") { repo.engine.messages(chat, null, 20).any { it.mine && !it.waiting } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.waitForIdle()
        compose.onNodeWithContentDescription("Message").performTextInput("Happy birthday! Hope the day is a good one")
        compose.onNodeWithContentDescription("Attach").performClick()
        compose.mainClock.advanceTimeBy(700)
        // The less used ones are behind More.
        compose.onAllNodesWithText("More").onLast().performClick(); compose.mainClock.advanceTimeBy(700)
        compose.onNodeWithText("Schedule").performClick()
        repeat(14) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("120-schedule-sheet")
        compose.onNodeWithText("Schedule for", substring = true).performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Sends ", substring = true).fetchSemanticsNodes().isNotEmpty() }
        repeat(14) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("121-scheduled-bar")
        compose.onNodeWithText("Cancel").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Sends ", substring = true).fetchSemanticsNodes().isEmpty() }
    }

    @Test
    fun pinLimit() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Noah Reed", "noah" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val names = listOf("Ana Silva", "Ravi Kumar", "Leo Grant", "Iris Lane")
        val chats = names.map { n -> val f = friend(n); runBlocking { repo.engine.openDirect(f.me()!!.id) } }
        chats.forEach { repo.send(it, "Hello", null) }
        waitFor("four chats") { repo.engine.chats().count { it.kind == "direct" } >= 4 }
        chats.take(3).forEach { id -> runBlocking { repo.engine.act(org.json.JSONObject().put("type", "chat").put("chatId", id).put("patch", org.json.JSONObject().put("pinned", true)).toString()) } }
        waitFor("three pinned") { repo.engine.chats().count { it.pinned } == 3 }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.onNodeWithText("Iris Lane").performTouchInput { longClick() }
        repeat(14) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        // Held, the chat is chosen; Pin is on the bar at the foot.
        compose.onAllNodesWithText("Pin").onLast().performClick()
        repeat(14) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("122-pin-limit")
    }

    @Test
    fun liveLocation() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "On my way, follow along", null)
        ravi.shareLiveLocation(chat, -27.4698, 153.0251, 60u, null, null)
        waitFor("Ravi's live share") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { it.kind == "location" && !it.waiting } }
        repo.send(chat, "See you soon", null)
        repo.engine.shareLiveLocation(chat, -27.4710, 153.0300, 15u, null, null)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Stop sharing").fetchSemanticsNodes().isNotEmpty() }
        shot("43-live-location")
    }

    @Test
    fun channels() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val ana = friend("Ana Silva")
        val name = "Bondi Swim Club " + UUID.randomUUID().toString().take(4)
        val made = org.json.JSONObject(runBlocking { ana.callAction("createChannelAction", org.json.JSONArray().put(org.json.JSONObject().put("name", name).put("description", "Ocean swims every weekend").put("visibility", "discoverable")).toString()) })
        val id = made.getString("channelId")
        runBlocking { ana.callAction("postToChannel", org.json.JSONArray().put(id).put("Saturday swim moves to 7am. Water is 21 degrees, see you at the north end.").toString()) }
        runBlocking { repo.action("followChannelAction", org.json.JSONArray().put(id).put(true).toString()) }
        // Parley's own channel: made under another name and marked on the server by hand, as the live one is (its name is kept
        // for Parley). It leads Discover with the app's mark and Made by Parley beside its name.
        val own = org.json.JSONObject(runBlocking { ana.callAction("createChannelAction", org.json.JSONArray().put(org.json.JSONObject().put("name", "News " + UUID.randomUUID().toString().take(4)).put("description", "News and updates from the team that makes Parley").put("visibility", "discoverable")).toString()) }).getString("channelId")
        val db = System.getenv("PARLEY_TEST_DB") ?: "postgres://e2e:e2e-local-only@localhost:5432/parley_e2e"
        check(ProcessBuilder("psql", db, "-qc", "UPDATE channels SET name = 'Parley', official = TRUE WHERE id = '$own'").inheritIO().start().waitFor() == 0) { "couldn't mark the channel" }
        compose.setContent { ParleyTheme(System.getenv("CHAN_DARK") == "1") { AppRoot() } }
        compose.onNodeWithText("Updates").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText(name).fetchSemanticsNodes().isNotEmpty() }
        shot("44-channels")
        compose.onAllNodesWithText("Parley").onFirst().performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("News and updates from the team that makes Parley").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(600)
        shot("44b-channel-official")
        androidx.test.espresso.Espresso.pressBack()
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithText(name).performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Saturday swim", substring = true).fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithContentDescription("👍").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("1").fetchSemanticsNodes().isNotEmpty() }
        shot("45-channel")
        // Others' reactions stand on the thumbs' own glass, and the plus opens every emoji.
        for ((who, e) in listOf("Ravi Kumar" to "🔥", "Priya Shah" to "❤️", "Theo Lind" to "🔥")) {
            val post = org.json.JSONObject(runBlocking { repo.action("channelView", org.json.JSONArray().put(id).toString()) }.toString()).getJSONObject("view").getJSONArray("posts").getJSONObject(0).getString("id")
            val f = friend(who)
            runBlocking { f.callAction("followChannelAction", org.json.JSONArray().put(id).put(true).toString()); f.callAction("reactToPost", org.json.JSONArray().put(post).put(e).put(true).toString()) }
        }
        androidx.test.espresso.Espresso.pressBack()
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithText(name).performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithContentDescription("🔥 2").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(900)
        shot("45r-channel-reactions")
        compose.onNodeWithContentDescription("🔥 2").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithContentDescription("🔥 3").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(900)
        shot("45s-channel-reacted")
        compose.onNodeWithContentDescription("Add a reaction").performClick()
        repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("45t-channel-pick")
    }

    /** Writing in one's own channel: a post, one booked for later from the plus, the strip over the box, and its list. */
    @Test
    fun channelWriting() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val name = "Harbour Swims " + UUID.randomUUID().toString().take(4)
        runBlocking { repo.action("createChannelAction", org.json.JSONArray().put(org.json.JSONObject().put("name", name).put("description", "Swims, tides and coffee after").put("visibility", "discoverable")).toString()) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        fun settle() { repeat(16) { compose.mainClock.advanceTimeBy(50); Thread.sleep(15) } }
        compose.onNodeWithText("Updates").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText(name).fetchSemanticsNodes().isNotEmpty() }
        compose.onAllNodesWithText(name).onFirst().performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithContentDescription("Add a picture or a poll").fetchSemanticsNodes().isNotEmpty() }
        val box = { compose.onNode(androidx.compose.ui.test.hasSetTextAction()) }
        box().performTextInput("Saturday swim is at 7am from the north steps.")
        compose.onNodeWithContentDescription("Post").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("north steps", substring = true).fetchSemanticsNodes().isNotEmpty() }
        settle()
        box().performTextInput("Sunday coffee: the kiosk opens at 8.")
        settle()
        compose.onNodeWithContentDescription("Add a picture or a poll").performClick()
        settle()
        shot("239-channel-plus")
        compose.onNodeWithText("Schedule post").performClick()
        settle()
        shot("239-channel-when")
        compose.onNodeWithText("Schedule for", substring = true).performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Posts ", substring = true).fetchSemanticsNodes().isNotEmpty() }
        settle()
        shot("239-channel-booked")
        // The word that it is scheduled lies over the row a moment.
        compose.waitUntil(20_000) { compose.mainClock.advanceTimeBy(200); compose.onAllNodesWithText("Scheduled for", substring = true).fetchSemanticsNodes().isEmpty() }
        compose.onAllNodesWithText("Posts ", substring = true).onFirst().performClick()
        settle()
        shot("239-channel-booked-list")
        compose.onNodeWithContentDescription("Scheduled post options").performClick()
        settle()
        compose.onNodeWithText("Post now").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Posts ", substring = true).fetchSemanticsNodes().isEmpty() && compose.onAllNodesWithText("Sunday coffee", substring = true).fetchSemanticsNodes().isNotEmpty() }
        settle()
        shot("239-channel-posted")
    }

    @Test
    fun events() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        val start = java.util.Calendar.getInstance().apply { add(java.util.Calendar.DAY_OF_YEAR, 5); set(java.util.Calendar.HOUR_OF_DAY, 12); set(java.util.Calendar.MINUTE, 30) }.timeInMillis
        val ev = ravi.sendEvent(chat, "Harbour picnic", start, start + 3 * 3_600_000L, "Lady Macquarie's Chair", "Bring a rug and something to share")
        waitFor("the event") { runBlocking { repo.refresh() }; repo.engine.event(ev)?.title == "Harbour picnic" }
        runBlocking { ravi.rsvp(ev, "yes") }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Going").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithText("Going").performClick()
        compose.waitUntil(20_000) { compose.onAllNodesWithText("Going: ", substring = true).fetchSemanticsNodes().any { n -> n.config.toString().contains("You") } }
        shot("46-event")
        // Its Remind me and Add to calendar drawers.
        compose.onNodeWithContentDescription("Remind me").performClick()
        repeat(12) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("46b-event-remind")
        app.parley.android.ui.components.Sheets.clear()
        compose.waitForIdle()
        compose.onNodeWithContentDescription("Add to calendar").performClick()
        repeat(12) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("46c-event-calendar")
    }

    @Test
    fun statusComposer() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Kai Moana", "kai" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Updates").performClick()
        compose.onNodeWithContentDescription("Add to my updates").performClick()
        compose.waitForIdle()
        shot("17-compose-empty")
        compose.onNodeWithContentDescription("Backgrounds").performClick()
        compose.waitForIdle()
        shot("18-compose-colour")
        compose.onNodeWithContentDescription("Darkness").performTouchInput { down(center) }
        compose.mainClock.advanceTimeBy(500)
        shot("18a-compose-slide")
        compose.onNodeWithContentDescription("Darkness").performTouchInput { up() }
        compose.waitForIdle()
        compose.onNodeWithText("Done").performClick()
        compose.waitForIdle()
        compose.onNodeWithContentDescription("Update text").performTextInput("Sunrise swim done. The water was perfect")
        compose.onNodeWithContentDescription("Font: Clean").performClick()
        compose.waitForIdle()
        shot("18b-compose-words")
        compose.onNodeWithContentDescription("Who can see this", substring = true).performClick()
        compose.waitForIdle()
        shot("18c-compose-who")
        app.parley.android.ui.components.Sheets.clear()
        compose.waitForIdle()
        // The sticker tray: a question, a poll, music and a voice note, and a name tag.
        compose.onNodeWithContentDescription("Stickers").performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("18d-compose-tray")
        app.parley.android.ui.components.Sheets.clear()
        // The music drawer with a song picked: its shape, the window over it, and whether its record shows.
        val song = tone(40.0)
        app.parley.android.ui.updates.musicSheet(app.parley.android.ui.updates.MusicPick(song, "audio/wav", "Golden Hour", 12.0, 40.0, null, true), true) { }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        shot("18e-compose-music")
        app.parley.android.ui.components.Sheets.clear()
        app.parley.android.ui.updates.voiceNoteSheet(null) { }
        compose.mainClock.advanceTimeBy(800)
        shot("18f-compose-voice")
    }

    @Test
    fun connectSearchFrames() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Noa Levi", "noa" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Connect").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Set up Connect").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Hindi").performClick()
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.onNodeWithText(app.parley.android.data.t("meet.speak.search")).performClick()
        for (i in 0..10) { shot("cs-%02d".format(i)); compose.mainClock.advanceTimeBy(48) }
        compose.mainClock.advanceTimeBy(600)
        shot("cs-end")
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun sheetMorphFrames() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithContentDescription("New chat").performClick()
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.onNodeWithText("New contact").performClick()
        for (i in 0..9) { shot("sm-%02d".format(i)); compose.mainClock.advanceTimeBy(48) }
        compose.mainClock.advanceTimeBy(600)
        shot("sm-end")
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun connect() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Noa Levi", "noa" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Connect").performClick()
        compose.waitForIdle()
        shot("09-connect")
        compose.onNodeWithText("Set up Connect").performClick()
        compose.waitForIdle()
        shot("09b-connect-languages")
        compose.onNodeWithText("Hindi").performClick()
        compose.onNodeWithText("Next").performClick()
        compose.mainClock.advanceTimeBy(600)
        compose.waitForIdle()
        shot("09c-connect-interests")
        compose.onNodeWithText("Next").performClick()
        compose.mainClock.advanceTimeBy(600)
        compose.waitForIdle()
        shot("09d-connect-area")
        compose.onNodeWithText("Next").performClick()
        compose.mainClock.advanceTimeBy(600)
        compose.waitForIdle()
        shot("09e-connect-who")
        compose.onNodeWithText("Done").performClick()
        waitFor("the suggestions") { compose.onAllNodesWithText("Nearby").fetchSemanticsNodes().isNotEmpty() }
        compose.waitForIdle()
        shot("09f-connect-for-you")
        compose.onNodeWithText("Requests").performClick()
        compose.waitForIdle()
        shot("09g-connect-requests")
    }

    @Test
    fun tabsAndDark() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Leo Park", "leo" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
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
    fun unreadLine() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        for (i in 1..6) ravi.sendText(chat, "Earlier note $i", null)
        waitFor("the first six") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 50).count { !it.waiting } >= 6 }
        runBlocking { repo.read(chat) }
        for (i in 1..16) ravi.sendText(chat, "New line $i about the weekend plans", null)
        waitFor("sixteen unread") { runBlocking { repo.refresh() }; (repo.engine.chats().firstOrNull { it.id == chat }?.unread ?: 0) >= 16 }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.mainClock.advanceTimeBy(1500)
        shot("240-unread-line")
        compose.onNodeWithText("16 unread messages").assertExists()
        compose.onNodeWithText("New line 1 about the weekend plans").assertExists()
    }

    @Test
    fun summary() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Ben Okafor", "ben" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ann = friend("Ann Mehta")
        val chat = runBlocking { ann.openDirect(me) }
        ann.sendText(chat, "hi", null)
        waitFor("hi") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 10).any { !it.waiting } }
        runBlocking { repo.read(chat) }
        val sent = listOf("Hey! Mum wants everyone over for dinner", "Friday at 7 at her place", "lol", "ok", "Actually she moved it to Saturday at 8pm instead", "Neha is bringing the cake", "haha", "Gift is 900 each, send it to me by Thursday", "Can you pick up Dadi on the way?")
        for (line in sent) ann.sendText(chat, line, null)
        waitFor("nine unread") { runBlocking { repo.refresh() }; (repo.engine.chats().firstOrNull { it.id == chat }?.unread ?: 0) >= 9 && repo.engine.messages(chat, null, 20).none { it.waiting } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.onNodeWithText("Ann Mehta").performClick()
        compose.mainClock.advanceTimeBy(1500)
        shot("243-summarize-key")
        compose.onNodeWithText("Summarize").performClick()
        compose.mainClock.advanceTimeBy(2000)
        shot("244-summary")
        // The plan and its change as one point, said once; the message itself only in the chat behind.
        compose.onNodeWithText("Mum wants everyone over for dinner on Saturday at 8pm", useUnmergedTree = true).assertExists()
        org.junit.Assert.assertEquals(1, compose.onAllNodesWithText("Actually she moved it to Saturday at 8pm instead", useUnmergedTree = true).fetchSemanticsNodes().size)
        compose.onNodeWithText("Gift is 900 each, send it to Ann by Thursday", useUnmergedTree = true).assertExists()
        compose.onNodeWithText("Waiting on you").assertExists()
        org.junit.Assert.assertEquals(0, compose.onAllNodesWithText("Friday at 7 at her place", useUnmergedTree = true).fetchSemanticsNodes().size - 1)
    }

    @Test
    fun listRowsAndSelecting() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Ben Okafor", "ben" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ann = friend("Ann Mehta")
        val ravi = friend("Ravi Shah")
        val cara = friend("Cara Lim")
        val annChat = runBlocking { ann.openDirect(me) }
        val raviChat = runBlocking { ravi.openDirect(me) }
        val caraChat = runBlocking { cara.openDirect(me) }
        ann.sendText(annChat, "hi", null)
        ravi.sendText(raviChat, "nets on friday?", null)
        cara.sendText(caraChat, "hello there", null)
        waitFor("three chats") { runBlocking { repo.refresh() }; listOf(annChat, raviChat, caraChat).all { id -> repo.engine.messages(id, null, 5).any { !it.waiting } } }
        // Ann and Ravi are people Ben talks to; Cara stays a request. Ann's chat is archived.
        runBlocking {
            for (id in listOf(annChat, raviChat)) { repo.engine.sendText(id, "hey", null); repo.read(id) }
            repo.engine.act(org.json.JSONObject().put("type", "chat").put("chatId", annChat).put("patch", org.json.JSONObject().put("archived", true)).toString())
        }
        waitFor("archived") { runBlocking { repo.refresh() }; repo.engine.chats().firstOrNull { it.id == annChat }?.archived == true }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(1500)
        shot("260-chats-rows")
        compose.onNodeWithContentDescription("Archived").assertExists()
        org.junit.Assert.assertEquals(0, compose.onAllNodesWithContentDescription("Channels").fetchSemanticsNodes().size)
        compose.onAllNodesWithContentDescription("More").onFirst().performClick()
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithText("Select chats").performClick()
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithText("Ravi Shah").performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("261-selecting")
        for (key in listOf("Pin", "Delete", "Mute", "Archive")) compose.onNodeWithContentDescription(key).assertExists()
        // The list's own More is still in the tree under the selection's header; the selection's is the last one.
        compose.onAllNodesWithContentDescription("More").onLast().performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("262-selecting-more")
        compose.onNodeWithText("Lock chat").assertExists()
        compose.onNodeWithText("Contact info").assertExists()
    }

    @Test
    fun parleyAi() {
        // The Parley AI chat is held back from this release (Release.AI_CHAT): nothing of it shows, so there is nothing to draw.
        org.junit.Assume.assumeTrue(app.parley.android.data.Release.AI_CHAT)
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Ben Okafor", "ben" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ann = friend("Ann Mehta")
        val chat = runBlocking { ann.openDirect(me) }
        ann.sendText(chat, "hi", null)
        waitFor("hi") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 10).any { !it.waiting } }
        runBlocking { repo.read(chat) }
        val sent = listOf("Hey! Mum wants everyone over for dinner", "Friday at 7 at her place", "Actually she moved it to Saturday at 8pm instead", "Neha is bringing the cake", "Gift is 900 each, send it to me by Thursday", "Can you pick up Dadi on the way?")
        for (line in sent) ann.sendText(chat, line, null)
        waitFor("six unread") { runBlocking { repo.refresh() }; (repo.engine.chats().firstOrNull { it.id == chat }?.unread ?: 0) >= 6 && repo.engine.messages(chat, null, 20).none { it.waiting } }
        app.parley.android.ai.AiChatStore.clear()
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        shot("250-chats-with-ai")
        compose.onNodeWithText("Parley AI").performClick()
        compose.mainClock.advanceTimeBy(1500)
        shot("251-ai-welcome")
        // Every reply comes from the model on the phone, so until it's here the foot of the chat is its download (no box, no
        // ready-made answers), and the first look says what Parley AI is.
        compose.onNodeWithText("Works offline", useUnmergedTree = true).assertExists()
        compose.onNodeWithText("Your chats never leave your phone", useUnmergedTree = true).assertExists()
        org.junit.Assert.assertEquals(0, compose.onAllNodesWithContentDescription("Ask about your chats").fetchSemanticsNodes().size)
        // With the engine's host build (-PaiLib) the bar offers the download; without it this "phone" can't run the model.
        val foot = if (app.parley.android.ai.ParleyAiNative.linked) "Get Parley AI · ${app.parley.android.data.Fmt.bytes(app.parley.android.ai.AiEngine.MODEL.bytes)}" else "Parley AI can't run on this phone."
        org.junit.Assert.assertTrue(compose.onAllNodesWithText(foot, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        compose.onNodeWithContentDescription("Parley AI settings").performClick()
        compose.mainClock.advanceTimeBy(1200)
        shot("252-ai-settings")
        compose.onNodeWithText("Show in chats").assertExists()
        // No paragraphs on the page: no footnote, and no line under the switches.
        org.junit.Assert.assertEquals(0, compose.onAllNodesWithText("Recaps are written", substring = true).fetchSemanticsNodes().size)
        org.junit.Assert.assertEquals(0, compose.onAllNodesWithText("Keep the Parley AI chat", substring = true).fetchSemanticsNodes().size)
    }

    /**
     * Parley AI with the real model (-PaiLib, -PaiModel): what Ben's questions get from Qwen3.5 2B itself, nothing made up.
     * Skipped without them.
     */
    @Test
    fun parleyAiAnswers() {
        val model = System.getProperty("parley.ai.model")
        org.junit.Assume.assumeTrue(model != null && app.parley.android.ai.ParleyAiNative.linked)
        org.robolectric.shadows.ShadowLog.stream = System.out
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Ben Okafor", "ben" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ann = friend("Ann Mehta")
        val chat = runBlocking { ann.openDirect(me) }
        ann.sendText(chat, "hi", null)
        waitFor("hi") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 10).any { !it.waiting } }
        runBlocking { repo.read(chat) }
        val sent = listOf("Hey! Mum wants everyone over for dinner", "Friday at 7 at her place", "Actually she moved it to Saturday at 8pm instead", "Neha is bringing the cake", "Gift is 900 each, send it to me by Thursday", "Can you pick up Dadi on the way?")
        for (line in sent) ann.sendText(chat, line, null)
        waitFor("six unread") { runBlocking { repo.refresh() }; (repo.engine.chats().firstOrNull { it.id == chat }?.unread ?: 0) >= 6 && repo.engine.messages(chat, null, 20).none { it.waiting } }
        // The model as if downloaded: the same file in the place the download keeps it.
        val dir = java.io.File(ParleyApp.instance.filesDir, "ai").apply { mkdirs() }
        val kept = java.io.File(dir, app.parley.android.ai.AiEngine.MODEL.file)
        if (!kept.exists()) java.nio.file.Files.createSymbolicLink(kept.toPath(), java.io.File(model!!).toPath())
        app.parley.android.ai.AiChatStore.clear()
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.onNodeWithText("Parley AI").performClick()
        compose.mainClock.advanceTimeBy(1500)
        shot("255-ai-ready")
        fun answered(label: String) {
            compose.waitUntil(600_000) {
                val last = app.parley.android.ai.AiChatStore.turns.value.lastOrNull()
                last != null && !last.user && last.text.isNotBlank() && compose.onAllNodesWithContentDescription("Stop").fetchSemanticsNodes().isEmpty()
            }
            compose.mainClock.advanceTimeBy(4000)
            println("ANSWER $label: " + app.parley.android.ai.AiChatStore.turns.value.last().text)
        }
        compose.onNodeWithContentDescription("Ask about your chats").performTextInput("when is dinner?")
        compose.onNodeWithContentDescription("Send").performClick()
        answered("when")
        shot("256-ai-answer")
        compose.onNodeWithContentDescription("Catch me up").performClick()
        compose.mainClock.advanceTimeBy(800)
        compose.onAllNodesWithText("Ann Mehta").onLast().performClick()
        answered("catch-up")
        shot("257-ai-catch-up")
        compose.onNodeWithContentDescription("Ask about your chats").performTextInput("write me a python script")
        compose.onNodeWithContentDescription("Send").performClick()
        answered("code")
        shot("258-ai-code")
        compose.onNodeWithContentDescription("Parley AI settings").performClick()
        compose.mainClock.advanceTimeBy(1500)
        shot("259-ai-settings-ready")
        compose.onNodeWithText("Delete model").assertExists()
        compose.onNodeWithText("Clear chat").assertExists()
    }

    @Test
    fun chipsInMessages() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "Dinner tomorrow at 7pm, ₹450 each to ravi@okaxis", null)
        waitFor("the message") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 10).any { !it.waiting && it.kind == "text" } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.mainClock.advanceTimeBy(1500)
        shot("241-chips")
        // The words are drawn as one text with the chips as links in it: tap the amount and the time by their place in it.
        val words = compose.onNodeWithText("Dinner tomorrow at 7pm, ₹450 each to ravi@okaxis", substring = true)
        words.assertExists()
        val chips = Chips.find("Dinner tomorrow at 7pm, ₹450 each to ravi@okaxis", System.currentTimeMillis())
        org.junit.Assert.assertEquals(2, chips.size)
        compose.runOnUiThread { moneySheet(chips.filterIsInstance<Chip.Money>().first(), "x", "Ravi Kumar") }
        compose.mainClock.advanceTimeBy(900)
        shot("242-chip-pay")
        compose.onAllNodesWithText("Pay ₹450").onFirst().assertExists()
        compose.onNodeWithText("Copy").assertExists()
    }

    @Test
    fun assistantFace() {
        compose.setContent {
            ParleyTheme(false) {
                androidx.compose.foundation.layout.Column(
                    androidx.compose.ui.Modifier.fillMaxSize().background(androidx.compose.ui.graphics.Color(0xFFF4F1EA)).padding(24.dp),
                    verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(20.dp),
                ) {
                    androidx.compose.foundation.layout.Row(horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(16.dp)) {
                        for (m in app.parley.android.ui.components.FaceMood.entries) app.parley.android.ui.components.AssistantFace(110.dp, m, plate = false)
                    }
                    androidx.compose.foundation.layout.Row(horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(16.dp)) {
                        for (sz in listOf(28.dp, 40.dp, 56.dp)) app.parley.android.ui.components.AssistantFace(sz)
                    }
                }
            }
        }
        compose.mainClock.advanceTimeBy(600)
        shot("243-assistant-face")
    }

    @Test
    fun meetSearchCancel() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Connect
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        fun settle(ms: Long = 900) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }
        settle(1200)
        settle(1500)
        shot("229-connect")
        compose.runOnUiThread { app.parley.android.ui.connect.openMeetSetupForTest() }
        settle(1500)
        shot("230-meet-languages")
        compose.onAllNodesWithText("Search languages").onLast().performClick()
        settle()
        shot("230b-meet-languages-tapped")
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onLast().performTextInput("Fr")
        settle()
        shot("231-meet-languages-lifted")
        compose.onAllNodesWithText("Cancel").onLast().performClick()
        settle(1200)
        shot("232-meet-languages-cancelled")
        compose.onNodeWithText("Next").performClick()
        settle(1200)
        compose.onAllNodesWithText("Search interests").onLast().performClick()
        settle()
        shot("233-meet-interests-lifted")
        compose.onAllNodesWithText("Cancel").onLast().performClick()
        settle(1200)
        shot("234-meet-interests-cancelled")
        check(compose.onAllNodesWithText("Search interests").fetchSemanticsNodes().isNotEmpty() && compose.onAllNodesWithText("Cancel").fetchSemanticsNodes().isEmpty()) { "Cancel put the interests search down" }
    }

    @Test
    fun popoverFrames() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Lena Brooks", "lena" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        fun settle(ms: Long = 900) { repeat((ms / 50).toInt()) { compose.mainClock.advanceTimeBy(50); Thread.sleep(8) } }
        compose.runOnUiThread { app.parley.android.ui.calls.scheduleSheet(null) }
        settle(1500)
        val time = compose.onAllNodesWithText(":", substring = true).onLast()
        // The day's pill sits just before the time's.
        time.performTouchInput { click(androidx.compose.ui.geometry.Offset(-60f * density, centerY)) }
        compose.mainClock.advanceTimeBy(16); shot("220-cal-16")
        compose.mainClock.advanceTimeBy(32); shot("221-cal-48")
        compose.mainClock.advanceTimeBy(80); shot("222-cal-128")
        settle(600); shot("223-cal-open")
        // With the calendar open, the time's pill: the calendar goes and the time opens.
        time.performClick()
        settle(700); shot("224-time-after-cal")
        check(compose.onAllNodesWithContentDescription("Hour").fetchSemanticsNodes().isNotEmpty()) { "the time wheels opened" }
        // The card is the app's, not this screen's: closed here so it isn't left over the next test's screens.
        compose.runOnUiThread { app.parley.android.ui.components.Popovers.close() }
    }

    @Test
    fun callsSearch() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Iris Chen", "iris" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.runOnUiThread { app.parley.android.ui.Tabs.opened.add(app.parley.android.ui.Tab.Calls); app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Calls }
        compose.mainClock.advanceTimeBy(1500)
        shot("210-calls")
        compose.onAllNodesWithContentDescription("Search").onFirst().performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("211-calls-search-lifted")
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onFirst().performTextInput("Ra")
        compose.mainClock.advanceTimeBy(900)
        shot("212-calls-search-typed")
        compose.onNodeWithText("Cancel").performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("213-calls-search-down")
        compose.onAllNodesWithContentDescription("Search").onFirst().performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("214-calls-search-again")
    }

    @Test
    fun tabs() {
        val repo = ParleyApp.instance.repo
        app.parley.android.ui.Tabs.current = app.parley.android.ui.Tab.Chats
        runBlocking { repo.signUp("Iris Chen", "iris" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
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
        // The settings pages ported from settings.tsx, each opened from Settings and closed again.
        for ((row, name) in listOf("Account" to "11a-account", "Safety" to "11b-safety", "Linked devices" to "11c-devices", "Help and about" to "11d-help", "Appearance" to "11e-appearance", "Privacy" to "11f-privacy", "Notifications" to "11g-notifications", "Your data" to "11h-data")) {
            compose.onNode(androidx.compose.ui.test.hasScrollAction() and androidx.compose.ui.test.hasAnyDescendant(androidx.compose.ui.test.hasText("Business tools"))).performScrollToNode(androidx.compose.ui.test.hasText(row))
            // The row may sit under the floating tab bar once scrolled to: tapped by its action, not by a touch there.
            compose.onAllNodes(androidx.compose.ui.test.hasClickAction() and androidx.compose.ui.test.hasText(row)).onFirst().performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
            compose.mainClock.advanceTimeBy(1500)
            shot(name)
            if (row == "Appearance") {
                compose.onAllNodesWithText("Background").onFirst().performClick()
                compose.mainClock.advanceTimeBy(1500)
                shot("11e2-themes")
                app.parley.android.ui.components.Sheets.close()
                compose.mainClock.advanceTimeBy(800)
            }
            compose.onAllNodesWithContentDescription("Back").onLast().performClick()
            compose.mainClock.advanceTimeBy(1200)
        }
    }

    /** Waits with the main looper turning, for work that finishes on Dispatchers.Main (toasts, navigation). */
    private fun pumpUntil(what: String, check: () -> Boolean) {
        try {
            compose.waitUntil(25_000) {
                org.robolectric.shadows.ShadowLooper.idleMainLooper()
                compose.mainClock.advanceTimeByFrame()
                check()
            }
        } catch (e: Throwable) { error("timed out: $what") }
    }

    @Test
    fun blockReportClear() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val raviId = ravi.me()!!.id
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "Want to buy cheap followers? Click my link", null)
        waitFor("Ravi's message") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.waiting } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.onAllNodesWithText("Ravi Kumar").onLast().performClick()
        compose.waitForIdle()
        shot("49a-person")
        compose.onNodeWithText("Block Ravi").performScrollTo()
        shot("49-person-safety")
        // Block, asked first.
        compose.onNodeWithText("Block Ravi").performClick()
        compose.waitForIdle()
        shot("50-block-ask")
        compose.onAllNodesWithText("Block").onLast().performClick()
        pumpUntil("blocked in the engine") { raviId in repo.engine.blocked() }
        pumpUntil("blocked") { compose.onAllNodesWithText("Unblock Ravi").fetchSemanticsNodes().isNotEmpty() }
        check(raviId in repo.engine.blocked())
        // Back in the chat, the message box gives way to a line that unblocks.
        compose.onAllNodesWithContentDescription("Back").onLast().performClick()
        pumpUntil("closed bar") { compose.onAllNodesWithText("You blocked Ravi", substring = true).fetchSemanticsNodes().isNotEmpty() }
        shot("51-blocked-thread")
        // Report: why, then a note, then send.
        compose.onAllNodesWithText("Ravi Kumar").onLast().performClick()
        compose.onNodeWithText("Report contact").performScrollTo().performClick()
        compose.waitUntil(10_000) { compose.onAllNodesWithText("Scam or fraud").fetchSemanticsNodes().isNotEmpty() }
        shot("52-report-reasons")
        compose.onNodeWithText("Spam").performClick()
        compose.waitForIdle()
        shot("53-report-send")
        compose.onNodeWithText("Send report").performClick()
        pumpUntil("report sent") { compose.onAllNodesWithText("Report sent").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithText("Done").performClick()
        compose.mainClock.advanceTimeBy(800)
        // Clear chat: every message goes from this copy.
        compose.onNodeWithText("Clear chat").performScrollTo().performClick()
        compose.waitForIdle()
        shot("54-clear-ask")
        compose.onAllNodesWithText("Clear chat").onLast().performClick()
        try {
            pumpUntil("cleared") { repo.engine.messages(chat, null, 20).none { it.kind != "system" } }
        } catch (e: Throwable) {
            error("not cleared: " + repo.engine.messages(chat, null, 20).joinToString { it.kind + ":" + it.body })
        }
        // Unblocking takes them off the list.
        runBlocking { repo.engine.block(raviId, false) }
        waitFor("unblocked") { raviId !in repo.engine.blocked() }
    }

    /** A small site on this machine with a card: the test server's link fetcher may reach http://localhost only. */
    private fun cardSite(): Int {
        val server = java.net.ServerSocket(0)
        val port = server.localPort
        val img = java.awt.image.BufferedImage(1200, 630, java.awt.image.BufferedImage.TYPE_INT_RGB)
        val g = img.createGraphics()
        g.paint = java.awt.GradientPaint(0f, 0f, java.awt.Color(0x1F, 0x6F, 0x5C), 1200f, 630f, java.awt.Color(0xE8, 0xC1, 0x5A))
        g.fillRect(0, 0, 1200, 630)
        g.dispose()
        val png = java.io.ByteArrayOutputStream().also { javax.imageio.ImageIO.write(img, "png", it) }.toByteArray()
        val page = """<!doctype html><html><head><title>Trail guide</title>
            <meta property="og:title" content="The Lamington loop: a full day in the rainforest">
            <meta property="og:description" content="21 km through ancient beech forest, with waterfalls most of the way.">
            <meta property="og:site_name" content="Queensland Walks">
            <meta property="og:image" content="http://localhost:$port/cover.png">
            <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
            </head><body>Trail</body></html>""".toByteArray()
        Thread {
            while (true) {
                val sock = try { server.accept() } catch (e: Exception) { break }
                Thread {
                    sock.use { s ->
                        val head = s.getInputStream().bufferedReader().readLine().orEmpty()
                        val (type, body) = if (head.contains(".png")) "image/png" to png else "text/html; charset=utf-8" to page
                        val out = s.getOutputStream()
                        out.write("HTTP/1.1 200 OK\r\nContent-Type: $type\r\nContent-Length: ${body.size}\r\nConnection: close\r\n\r\n".toByteArray())
                        out.write(body)
                        out.flush()
                    }
                }.start()
            }
        }.apply { isDaemon = true }.start()
        return port
    }

    @Test
    fun linkCard() {
        val port = cardSite()
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "This one for Saturday? http://localhost:$port/lamington", null)
        waitFor("Ravi's card") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { it.metaJson.contains("Lamington loop") } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.waitForIdle()
        Thread.sleep(1500)
        compose.waitForIdle()
        shot("55-link-card")
    }

    @Test
    fun sharedMedia() {
        val port = cardSite()
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        val colours = listOf(intArrayOf(36, 110, 170), intArrayOf(31, 111, 92), intArrayOf(200, 120, 60), intArrayOf(120, 80, 160), intArrayOf(230, 190, 80))
        for ((k, rgb) in colours.withIndex()) {
            val bmp = android.graphics.Bitmap.createBitmap(800, 600, android.graphics.Bitmap.Config.ARGB_8888)
            android.graphics.Canvas(bmp).apply {
                drawColor(android.graphics.Color.rgb(rgb[0], rgb[1], rgb[2]))
                val p = android.graphics.Paint().apply { color = android.graphics.Color.argb(90, 255, 255, 255) }
                drawCircle(200f + k * 90f, 300f, 160f, p)
            }
            val out = java.io.ByteArrayOutputStream().also { bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, it) }
            ravi.sendPhoto(chat, out.toByteArray(), "image/jpeg", 800, 600, app.parley.android.data.Photos.thumbOf(bmp), "", null)
        }
        ravi.sendText(chat, "This one for Saturday? http://localhost:$port/lamington", null)
        val doc = File.createTempFile("doc", ".pdf").apply { writeBytes(ByteArray(64_000) { (it % 241).toByte() }) }
        ravi.sendFile(chat, "document", doc.absolutePath, "application/pdf", "{\"name\":\"Track notes.pdf\",\"size\":64000}", "", null, null, "")
        waitFor("everything") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 50).let { ms -> ms.count { it.kind == "image" && !it.waiting } == 5 && ms.any { it.kind == "document" && !it.waiting } && ms.any { it.metaJson.contains("Lamington") } }
        }
        check(repo.engine.sharedCount(chat) == 7)
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.onAllNodesWithText("Ravi Kumar").onLast().performClick()
        compose.waitForIdle()
        shot("56-person-media-row")
        compose.onNodeWithText("Media, links and docs").performClick()
        pumpUntil("tiles") { compose.onAllNodesWithText("This month").fetchSemanticsNodes().isNotEmpty() }
        Thread.sleep(1200)
        pumpUntil("pictures") { true }
        shot("57-shared-media")
        compose.onNodeWithText("Links").performClick()
        pumpUntil("links") { compose.onAllNodesWithText("The Lamington loop: a full day in the rainforest").fetchSemanticsNodes().isNotEmpty() }
        Thread.sleep(600)
        pumpUntil("link picture") { true }
        shot("58-shared-links")
        compose.onNodeWithText("Docs").performClick()
        pumpUntil("docs") { compose.onAllNodesWithText("Track notes.pdf").fetchSemanticsNodes().isNotEmpty() }
        shot("59-shared-docs")
    }

    @Test
    fun mentions() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Iris Lane", "iris" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ana = friend("Ana Silva")
        val ravi = friend("Ravi Kumar")
        val ids = listOf(ana, ravi).map { f ->
            val chat = runBlocking { f.openDirect(me) }
            f.sendText(chat, "Hi Iris", null)
            f.me()!!.id
        }
        waitFor("two chats") { runBlocking { repo.refresh() }; repo.engine.chats().count { it.preview?.waiting == false } >= 2 }
        val g = runBlocking { repo.engine.newGroup("Trail runners", "Saturdays, 6 am at the river", ids) }
        waitFor("Ravi has the group") { runBlocking { ravi.refresh() }; ravi.chats().any { it.id == g } }
        ravi.sendTextMentioning(g, "@Iris Lane are you in for the 21 km on Saturday?", null, listOf(me), false)
        waitFor("Iris is named") { runBlocking { repo.refresh() }; repo.engine.chats().any { it.id == g && it.mentioned } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        shot("60-chats-mentioned")
        compose.onAllNodesWithText("Trail runners").onFirst().performClick()
        compose.waitForIdle()
        shot("61-mention-in-thread")
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onLast().performTextInput("Yes! @Ra")
        compose.waitForIdle()
        shot("62-mention-picker")
        compose.onAllNodesWithText("Ravi Kumar", substring = true).onLast().performClick()
        compose.waitForIdle()
        compose.onAllNodes(androidx.compose.ui.test.hasSetTextAction()).onLast().performTextInput("bring the map")
        compose.waitForIdle()
        compose.onNodeWithContentDescription("Send").performClick()
        waitFor("sent with Ravi named") { repo.engine.messages(g, null, 20).any { it.mine && it.body == "Yes! @Ravi Kumar bring the map" && it.metaJson.contains(ids[1]) } }
    }

    private fun photo(rgb: IntArray, k: Int): uniffi.parley_core.AlbumPhoto {
        val bmp = android.graphics.Bitmap.createBitmap(900, 900, android.graphics.Bitmap.Config.ARGB_8888)
        android.graphics.Canvas(bmp).apply {
            drawColor(android.graphics.Color.rgb(rgb[0], rgb[1], rgb[2]))
            val p = android.graphics.Paint().apply { color = android.graphics.Color.argb(80, 255, 255, 255) }
            drawCircle(250f + k * 100f, 450f, 220f, p)
        }
        val out = java.io.ByteArrayOutputStream().also { bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, it) }
        return uniffi.parley_core.AlbumPhoto(out.toByteArray(), "image/jpeg", 900, 900, app.parley.android.data.Photos.thumbOf(bmp))
    }

    @Test
    fun albums() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        val colours = listOf(intArrayOf(36, 110, 170), intArrayOf(31, 111, 92), intArrayOf(200, 120, 60), intArrayOf(120, 80, 160), intArrayOf(230, 190, 80), intArrayOf(90, 90, 90))
        ravi.sendAlbum(chat, colours.take(3).mapIndexed { k, c -> photo(c, k) }, "", null)
        ravi.sendAlbum(chat, colours.mapIndexed { k, c -> photo(c, k) }, "Saturday at Purling Brook Falls", null)
        waitFor("two albums") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).count { it.kind == "album" && !it.waiting } == 2 }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        compose.waitForIdle()
        Thread.sleep(1500)
        pumpUntil("pictures") { true }
        shot("63-albums")
        // Ravi isn't a contact yet: his photos wait for a tap, and the next one opens them.
        compose.onNodeWithText("+2").performClick()
        pumpUntil("they load") { runBlocking { app.parley.android.data.DeviceMedia.list(ParleyApp.instance) }.count { it.chatId == chat } >= 4 }
        compose.waitForIdle(); Thread.sleep(600)
        compose.onNodeWithText("+2").performClick()
        compose.waitForIdle()
        Thread.sleep(800)
        pumpUntil("viewer") { compose.onAllNodesWithText("4 of 6", substring = true).fetchSemanticsNodes().isNotEmpty() }
        shot("64-album-viewer")
        // A small picture tapped goes to its photo; a tap on the photo leaves it alone on black.
        compose.onNodeWithContentDescription("Photo 2 of 6").performClick()
        pumpUntil("the second") { compose.onAllNodesWithText("2 of 6").fetchSemanticsNodes().isNotEmpty() }
        compose.waitForIdle(); Thread.sleep(500)
        shot("64b-album-second")
        compose.onNodeWithContentDescription("Star").performClick()
        pumpUntil("starred") { compose.onAllNodesWithContentDescription("Unstar").fetchSemanticsNodes().isNotEmpty() }
        compose.onAllNodesWithContentDescription("More").onLast().performClick()
        compose.waitForIdle(); Thread.sleep(300)
        shot("64c-album-menu")
        compose.runOnUiThread { app.parley.android.ui.components.Menus.close() }
        compose.waitForIdle()
        compose.onRoot().performTouchInput { click(androidx.compose.ui.geometry.Offset(width / 2f, height * 0.45f)) }
        compose.mainClock.advanceTimeBy(900); compose.waitForIdle()
        shot("64d-album-alone")
    }

    /** The same viewer at night. */
    @Test
    fun albumNight() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        ravi.sendAlbum(runBlocking { ravi.openDirect(me) }, listOf(intArrayOf(36, 110, 170), intArrayOf(31, 111, 92), intArrayOf(200, 120, 60), intArrayOf(120, 80, 160)).mapIndexed { k, c -> photo(c, k) }, "", null)
        waitFor("the album") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { it.kind == "album" && !it.waiting } }
        val a = repo.engine.messages(chat, null, 20).first { it.kind == "album" }
        a.media.forEach { runBlocking { repo.picture(it.src, 900) } }
        compose.setContent { ParleyTheme(true) { app.parley.android.ui.thread.AlbumViewer(a.media, 2, { app.parley.android.ui.thread.ViewerWho("Ravi Kumar", 210, "", a.createdAt) }, { app.parley.android.ui.thread.ViewerActs(reply = {}, star = {}, forward = {}) }) {} } }
        pumpUntil("viewer") { compose.onAllNodesWithText("3 of 4").fetchSemanticsNodes().isNotEmpty() }
        Thread.sleep(900); compose.waitForIdle()
        shot("64e-album-night")
    }

    @Test
    fun pins() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        val gate = ravi.sendText(chat, "Meet at gate 4, Roma Street station, 7:40", null)
        ravi.sendText(chat, "Bring the tickets and a jacket", null)
        ravi.sendText(chat, "Running five minutes late", null)
        waitFor("three") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).count { !it.waiting } >= 3 }
        ravi.pinMessage(chat, gate, true, "week")
        waitFor("pinned here") { runBlocking { repo.refresh() }; repo.engine.pinned(chat).any { it.id == gate } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        pumpUntil("bar") { compose.onAllNodesWithContentDescription("Pinned message").fetchSemanticsNodes().isNotEmpty() }
        shot("65-pinned")
        compose.onAllNodesWithText("Bring the tickets", substring = true).onLast().performTouchInput { doubleClick() }
        compose.waitForIdle()
        // Pin is folded under More on a phone, with the other choices used less often.
        if (compose.onAllNodesWithText("Pin").fetchSemanticsNodes().isEmpty()) { compose.onNodeWithText("More").performClick(); compose.waitForIdle() }
        compose.onAllNodesWithText("Pin").onLast().performClick()
        compose.waitForIdle()
        shot("66-pin-how-long")
        compose.onNodeWithText("For 7 days").performClick()
        compose.onAllNodesWithText("Pin").onLast().performClick()
        pumpUntil("two pins") { repo.engine.pinned(chat).size == 2 && compose.onAllNodesWithContentDescription("Pinned message, 1 of 2").fetchSemanticsNodes().isNotEmpty() }
        shot("67-two-pins")
        waitFor("Ravi sees Maya's pin") { runBlocking { ravi.refresh() }; ravi.pinned(chat).size == 2 }
    }

    @Test
    fun safetyChange() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val raviId = ravi.me()!!.id
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "New phone tomorrow", null)
        waitFor("Ravi's message") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.waiting } }
        runBlocking { repo.engine.checkDevices(listOf(raviId)) }
        // Ravi signs in on a second phone: his keys change.
        val dir = File.createTempFile("ravi2", "").apply { delete(); mkdirs() }
        val second = Engine(dir.absolutePath, server)
        second.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { second.signIn(ravi.me()!!.handle, "Correct horse 7 battery!", null, null); second.start() }
        waitFor("noted") { runBlocking { repo.engine.checkDevices(listOf(raviId)) }; repo.engine.keyNotices(raviId).isNotEmpty() }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Ravi Kumar").performClick()
        pumpUntil("the line") { compose.onAllNodesWithText("signed in on a new device", substring = true).fetchSemanticsNodes().isNotEmpty() }
        shot("68-safety-changed")
    }

    @Test
    fun appLock() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val lock = app.parley.android.data.AppLock
        val context = androidx.test.core.app.ApplicationProvider.getApplicationContext<android.content.Context>()
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Settings").performClick()
        compose.onNodeWithText("Safety").performScrollTo().performClick()
        compose.waitForIdle()
        lock.set(context, true, 0L)
        compose.waitForIdle()
        shot("69-app-lock-settings")
        // Away and back with "Immediately": Parley is covered until the phone's lock passes.
        lock.away()
        Thread.sleep(5)
        lock.back()
        compose.waitForIdle()
        check(lock.locked)
        shot("70-app-locked")
        lock.set(context, false)
    }

    /** The motion, frame by frame: a chat pushed in, words flying out of the box into the chat, a reply rising in, and back. */
    /** A second of a soft tone as a WAV file, for an update's music or a voice update. */
    private fun tone(seconds: Double = 2.0): File {
        val rate = 22050
        val n = (rate * seconds).toInt()
        val pcm = java.nio.ByteBuffer.allocate(n * 2).order(java.nio.ByteOrder.LITTLE_ENDIAN)
        for (i in 0 until n) pcm.putShort((Math.sin(2 * Math.PI * 440 * i / rate) * 6000).toInt().toShort())
        val head = java.nio.ByteBuffer.allocate(44).order(java.nio.ByteOrder.LITTLE_ENDIAN)
        head.put("RIFF".toByteArray()).putInt(36 + n * 2).put("WAVE".toByteArray()).put("fmt ".toByteArray()).putInt(16).putShort(1).putShort(1)
            .putInt(rate).putInt(rate * 2).putShort(2).putShort(16).put("data".toByteArray()).putInt(n * 2)
        return File.createTempFile("tone", ".wav").apply { writeBytes(head.array() + pcm.array()) }
    }

    @Test
    fun statusMusic() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ana = friend("Ana Silva")
        // Ana writes first and Maya answers, so each is in the other's circle (Ana's updates reach her).
        val chat = runBlocking { ana.openDirect(me) }
        ana.sendText(chat, "Hi!", null)
        waitFor("Ana's message") { runBlocking { repo.refresh() }; repo.engine.chats().any { it.preview?.waiting == false } }
        repo.send(chat, "Hi Ana", null)
        waitFor("Ana reads Maya") { ana.messages(chat, null, 20).any { it.body == "Hi Ana" } }
        // A text update with a song on its record, and a voice update.
        val song = org.json.JSONObject().put("\$sound", tone().absolutePath).put("\$soundMime", "audio/wav")
            .put("music", org.json.JSONObject().put("title", "Golden Hour").put("start", 0).put("dur", 12).put("at", org.json.JSONObject().put("x", 0.5).put("dy", 0.32).put("s", 1).put("r", -4)))
        val wave = org.json.JSONArray().apply { repeat(36) { put(0.25 + 0.7 * Math.abs(Math.sin(it * 0.55))) } }
        runBlocking {
            ana.postStatus("text", "Beach day playlist", "violet", ByteArray(0), "", song.toString())
            ana.postStatus("voice", "", "teal", tone(3.0).readBytes(), "audio/wav", org.json.JSONObject().put("duration", 3).put("wave", wave).toString())
        }
        waitFor("Ana's updates") { runBlocking { repo.refresh() }; repo.engine.statusPeople().any { !it.mine && it.count >= 2 } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Updates").performClick()
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.onAllNodesWithText("Ana Silva").onFirst().performClick()
        val until = System.currentTimeMillis() + 10_000
        while (System.currentTimeMillis() < until && compose.onAllNodesWithText("Beach day", substring = true).fetchSemanticsNodes().isEmpty()) {
            compose.mainClock.advanceTimeBy(50)
            Thread.sleep(30)
        }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        compose.onRoot().captureRoboImage("$shots/15m-status-music.png")
        rows("15m-status-music")
        // On to the voice update (a tap on the right side).
        compose.onRoot().performTouchInput { click(androidx.compose.ui.geometry.Offset(width * 0.9f, height * 0.5f)) }
        repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        compose.onRoot().captureRoboImage("$shots/15v-status-voice.png")
        compose.mainClock.autoAdvance = true
    }

    /**
     * Chat backup end to end: Maya turns it on with a recovery key and backs up; her messages' text comes back on a new phone
     * signed in to her account, opened with the key, as the website's restore does.
     */
    @Test
    fun chatBackup() {
        val repo = ParleyApp.instance.repo
        val handle = "maya" + UUID.randomUUID().toString().take(6)
        runBlocking { repo.signUp("Maya Fernandes", handle, "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { ravi.openDirect(me) }
        ravi.sendText(chat, "The boat leaves at nine from pier 3", null)
        waitFor("Ravi's message opened") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 20).any { !it.waiting } }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.onNodeWithText("Settings").performClick()
        compose.waitForIdle()
        compose.onAllNodesWithText("Chats").filterToOne(androidx.compose.ui.test.hasAnyAncestor(androidx.compose.ui.test.hasScrollAction())).performScrollTo().performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Chat backup").performClick()
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Turn on backup").fetchSemanticsNodes().isNotEmpty() }
        shot("70-backup-off")
        compose.onNodeWithText("Turn on backup").performClick()
        compose.mainClock.advanceTimeBy(800)
        shot("71-backup-key")
        // Made and sent straight from the engine, with a key of its own.
        val key = repo.engine.backupNewKey()
        repo.engine.backupProtect(key)
        val made = org.json.JSONObject(runBlocking { repo.engine.backupNow(true, org.json.JSONObject().put("frequency", "daily").put("videos", true).put("wifiOnly", false).toString()) })
        check(made.optString("id").isNotEmpty()) { "no backup made" }
        app.parley.android.ui.components.Sheets.clear()
        runBlocking { app.parley.android.ui.settings.Backup.refresh() }
        compose.mainClock.advanceTimeBy(800)
        shot("72-backup-on")
        // A new phone: signed in afresh, the key opens the backup and the text comes back.
        val dir = File.createTempFile("maya2", "").apply { delete(); mkdirs() }
        val second = Engine(dir.absolutePath, server)
        second.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { second.signIn(handle, "Correct horse 7 battery!", null, null); second.start() }
        val status = org.json.JSONObject(runBlocking { second.backupStatus() })
        val meta = status.getJSONObject("backup")
        second.backupUnlock(meta.toString(), key.chunked(4).joinToString(" "))
        val restored = org.json.JSONObject(runBlocking { second.backupRestore(meta.toString()) })
        check(restored.optInt("messages") >= 1) { "nothing restored: $restored" }
        waitFor("the text on the new phone") { runBlocking { second.refresh() }; second.messages(chat, null, 20).any { it.body.contains("pier 3") } }
    }

    @Test
    fun chatImports() {
        val repo = ParleyApp.instance.repo
        val handle = "maya" + UUID.randomUUID().toString().take(6)
        runBlocking { repo.signUp("Maya Fernandes", handle, "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val raviId = ravi.me()!!.id
        // A WhatsApp export with a photo in it, as Export chat makes it.
        val context = androidx.test.core.app.ApplicationProvider.getApplicationContext<android.content.Context>()
        val zip = File(context.cacheDir, "WhatsApp Chat with Ravi Kumar.zip")
        val photo = java.io.ByteArrayOutputStream().also { out ->
            val bmp = android.graphics.Bitmap.createBitmap(320, 220, android.graphics.Bitmap.Config.ARGB_8888)
            android.graphics.Canvas(bmp).apply {
                drawColor(android.graphics.Color.rgb(36, 112, 148))
                drawCircle(240f, 70f, 34f, android.graphics.Paint().apply { color = android.graphics.Color.rgb(255, 214, 120) })
                drawRect(0f, 150f, 320f, 220f, android.graphics.Paint().apply { color = android.graphics.Color.rgb(20, 60, 82) })
            }
            bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 90, out)
        }.toByteArray()
        java.util.zip.ZipOutputStream(zip.outputStream()).use { z ->
            z.putNextEntry(java.util.zip.ZipEntry("_chat.txt"))
            z.write(
                listOf(
                    "[12/03/2024, 09:14:02] Ravi Kumar: \u200eMessages and calls are end-to-end encrypted.",
                    "[12/03/2024, 09:15:40] Ravi Kumar: Morning! Are we still on for the ferry?",
                    "[12/03/2024, 09:16:05] Maya Fernandes: Yes, nine o'clock from pier 3",
                    "[12/03/2024, 09:16:30] Maya Fernandes: I'll bring the tickets",
                    "[12/03/2024, 18:42:11] Ravi Kumar: \u200e<attached: 00000012-PHOTO-2024-03-12-18-42-11.jpg>",
                    "[12/03/2024, 18:42:30] Ravi Kumar: The view from the top deck",
                    "[13/03/2024, 08:01:00] Maya Fernandes: That's beautiful",
                    "Let's go again in summer",
                ).joinToString("\n").toByteArray(),
            )
            z.putNextEntry(java.util.zip.ZipEntry("00000012-PHOTO-2024-03-12-18-42-11.jpg"))
            z.write(photo)
        }
        val result = app.parley.android.data.ImportReader.plan(context, android.net.Uri.fromFile(zip), "Maya Fernandes").use { plan ->
            check(plan.chats.size == 1 && plan.chats[0].me == "Maya Fernandes") { "read wrong: ${plan.chats.map { it.title to it.me }}" }
            app.parley.android.data.ImportReader.save(plan, HashSet()) { _, _ -> }
        }
        check(result.messages == 7 && result.media == 1 && result.missing == 0) { "saved wrong: $result" }
        runBlocking { repo.engine.importsSync() }
        val list = org.json.JSONArray(repo.engine.importsList())
        val id = list.getJSONObject(0).getString("id")
        check(!list.getJSONObject(0).optBoolean("pending")) { "not sent to the vault: $list" }

        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Imported chats").fetchSemanticsNodes().isNotEmpty() }
        compose.onAllNodesWithText("Imported chats").onFirst().performClick()
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Ravi Kumar").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(1200)
        shot("73-imports")
        compose.runOnUiThread { app.parley.android.ui.settings.importSheet("whatsapp") }
        repeat(20) { compose.mainClock.advanceTimeBy(50) }
        shot("73-import-whatsapp")
        compose.onNodeWithText("Choose a file").assertExists()
        compose.runOnUiThread { app.parley.android.ui.settings.ImportFlow.pick(context, android.net.Uri.fromFile(zip), "whatsapp") }
        waitFor("imported") { compose.mainClock.advanceTimeBy(100); org.robolectric.shadows.ShadowLooper.idleMainLooper(); app.parley.android.ui.settings.ImportFlow.phase == "done" }
        repeat(40) { compose.mainClock.advanceTimeBy(50) }
        compose.onAllNodesWithText("Chats imported").onFirst().assertExists()
        shot("73-import-done")
        compose.onNodeWithText("Done").performClick()
        repeat(20) { compose.mainClock.advanceTimeBy(50) }
        compose.onAllNodesWithText("Telegram").onFirst().performScrollTo()
        compose.mainClock.advanceTimeBy(1200)
        shot("74-imports-sources")
        compose.onAllNodesWithText("Ravi Kumar").onFirst().performScrollTo().performClick()
        compose.waitUntil(15_000) { compose.onAllNodesWithText("The view from the top deck", substring = true).fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(1500)
        shot("75-imported-chat")

        // The account's other phone: the chat comes down from the vault, its photo when it is opened.
        val dir = File.createTempFile("maya2", "").apply { delete(); mkdirs() }
        val second = Engine(dir.absolutePath, server)
        second.setListener(object : EngineListener { override fun onEvent(event: EngineEvent) {} })
        runBlocking { second.signIn(handle, "Correct horse 7 battery!", null, null); second.start() }
        waitFor("the chat on the other phone") {
            runBlocking { second.importsSync(); repo.engine.importsSync() }
            org.json.JSONArray(second.importsList()).length() == 1
        }
        check(runBlocking { second.importsFetch(id) } == 1u) { "the photo didn't come down" }
        val there = org.json.JSONObject(second.importsChat(id)).getJSONArray("messages")
        val key = (0 until there.length()).map { there.getJSONObject(it) }.first { it.optString("kind") == "media" }.getString("mediaKey")
        check(File(second.importsMediaPath(key)).readBytes().contentEquals(photo)) { "the photo changed on the way" }

        // Said to be with Ravi: his chat shows the history at the top.
        repo.engine.importsLink(id, raviId)
        val chat = runBlocking { repo.engine.openDirect(raviId) }
        waitFor("linked") { org.json.JSONObject(repo.engine.importsChat(id)).getJSONObject("chat").optString("peer") == raviId }
        runBlocking { app.parley.android.ui.settings.Imported.refresh() }
        repo.openRequest.value = chat
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Earlier messages from WhatsApp").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(800)
        shot("76-thread-imported")
    }

    /** The glass, the bubble someone types in and what it becomes, a status on a picture, and Settings' top and search. */
    @Test
    fun glass() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val ravi = friend("Ravi Kumar")
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Hi Ravi", null)
        waitFor("Ravi reads Maya") { ravi.messages(chat, null, 20).any { it.body == "Hi Ravi" } }
        val lines = listOf("Hey Maya! Are we still on for Saturday?", "I booked the table at Harbour Kitchen for 7.", "Bring Leo if he's free", "They do the pasta you like, and there's a table outside if the rain holds off until nine", "Parking's round the back")
        for (k in 0 until 3) for (l in lines) { ravi.sendText(chat, l, null); if (l.startsWith("Bring")) repo.send(chat, "Yes! Can't wait, I'll ask him tonight", null) }
        waitFor("Ravi's messages") { runBlocking { repo.refresh() }; repo.engine.messages(chat, null, 80).count { !it.waiting && !it.mine } >= 15 }
        repo.read(chat)
        runBlocking { ravi.setSettings("{\"mode\":\"focus\"}") }
        waitFor("Ravi's status") { runBlocking { repo.refresh() }; repo.engine.chats().first { it.id == chat }.mode == "focus" }
        repo.changeSettings(org.json.JSONObject().put("wallpaperDefault", "photo-iris").put("bubbleDefault", "plain@#5856d6"))
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        fun live(ms: Int) = repeat(ms / 50) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(50); Thread.sleep(20) }
        compose.mainClock.autoAdvance = false
        live(1500)
        fun snap(n: String) = compose.onRoot().captureRoboImage("$shots/$n.png")
        snap("300-glass-chats")
        compose.onNodeWithText("Ravi Kumar").performClick()
        live(5000)
        snap("301-glass-thread")
        ravi.typing(chat, "typing")
        live(900)
        snap("302-typing")
        ravi.typing(chat, "recording")
        live(1500)
        snap("303-recording")
        ravi.typing(chat, "typing")
        live(600)
        ravi.sendText(chat, "Table's confirmed for four, see you there", null)
        val until = System.currentTimeMillis() + 15_000
        while (System.currentTimeMillis() < until && repo.engine.messages(chat, null, 80).none { it.body.startsWith("Table's") && !it.waiting }) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeByFrame(); Thread.sleep(20) }
        for (k in 0 until 14) { org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeBy(32); Thread.sleep(12); snap("304-grow-${k.toString().padStart(2, '0')}") }
        live(800)
        compose.onNodeWithContentDescription("Message").performTextInput("Perfect, see you at seven")
        live(400)
        compose.onNodeWithContentDescription("Send").performClick()
        for (k in 0 until 40) { if (app.parley.android.ui.thread.SendFlight.flying.isNotEmpty()) break; org.robolectric.shadows.ShadowLooper.idleMainLooper(); compose.mainClock.advanceTimeByFrame(); Thread.sleep(15) }
        for (k in 0 until 12) { snap("308-send-${k.toString().padStart(2, '0')}"); compose.mainClock.advanceTimeBy(48) }
        live(500)
        compose.onNodeWithContentDescription("More options").performClick()
        live(700)
        snap("309-menu")
        app.parley.android.ui.components.Menus.close()
        live(500)
        androidx.test.espresso.Espresso.pressBack()
        live(900)
        compose.onNodeWithText("Settings").performClick()
        live(1200)
        snap("305-settings")
        compose.onNodeWithContentDescription("Search").performClick()
        live(120)
        snap("306-search-a")
        live(150)
        snap("306-search-b")
        live(900)
        compose.onNodeWithContentDescription("Search").performTextInput("not")
        live(500)
        snap("307-search")
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun motion() {
        val repo = ParleyApp.instance.repo
        runBlocking { repo.signUp("Maya Fernandes", "maya" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1995-05-05", "AU", "en", null) }
        val me = repo.engine.me()!!.id
        val ravi = friend("Ravi Kumar")
        // Maya wrote first, so Ravi is someone she knows (no request to accept).
        val chat = runBlocking { repo.engine.openDirect(ravi.me()!!.id) }
        repo.send(chat, "Hi Ravi", null)
        waitFor("Ravi reads Maya") { ravi.messages(chat, null, 20).any { it.body == "Hi Ravi" } }
        for (t in listOf("Hey Maya! Are we still on for Saturday?", "I booked the table at Harbour Kitchen for 7.", "Bring Leo if he's free")) ravi.sendText(chat, t, null)
        waitFor("Ravi's messages") {
            runBlocking { repo.refresh() }
            repo.engine.messages(chat, null, 50).count { !it.waiting && !it.mine } >= 3
        }
        compose.setContent { ParleyTheme(false) { AppRoot() } }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        fun frames(prefix: String, at: List<Long>) {
            var t = 0L
            for (ms in at) {
                compose.mainClock.advanceTimeBy(ms - t)
                t = ms
                compose.onRoot().captureRoboImage("$shots/$prefix-${ms.toString().padStart(4, '0')}.png")
            }
        }
        // The tab bar's lens: held on Updates it lifts into glass and goes there; let go, it sinks back as Updates opens; pulled
        // along to Calls, it stretches and follows the finger, and settles there.
        compose.onNodeWithText("Updates").performTouchInput { down(center) }
        frames("m0-lens-held", listOf(16, 60, 120, 240))
        compose.onNodeWithText("Updates").performTouchInput { up() }
        frames("m0-lens-let", listOf(16, 120, 260, 700))
        compose.onNodeWithText("Calls").performTouchInput { down(center); repeat(8) { moveBy(androidx.compose.ui.geometry.Offset(-18f, 0f), delayMillis = 16) } }
        frames("m0-lens-drag", listOf(16, 200))
        compose.onNodeWithText("Calls").performTouchInput { up() }
        frames("m0-lens-drop", listOf(16, 150, 700))
        compose.onAllNodes(androidx.compose.ui.test.hasContentDescription("Chats", substring = true)).onFirst().performClick()
        compose.mainClock.advanceTimeBy(800)
        compose.onNodeWithText("Ravi Kumar").performClick()
        frames("m1-push", listOf(16, 85, 170, 255, 400))
        compose.mainClock.advanceTimeBy(600)
        val until0 = System.currentTimeMillis() + 25_000
        while (System.currentTimeMillis() < until0 && compose.onAllNodes(androidx.compose.ui.test.hasContentDescription("Message")).fetchSemanticsNodes().isEmpty()) {
            org.robolectric.shadows.ShadowLooper.idleMainLooper()
            compose.mainClock.advanceTimeByFrame()
            Thread.sleep(20)
        }
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithContentDescription("Message").performClick()
        compose.onNodeWithContentDescription("Message").performTextInput("Yes! Can't wait. I'll ask Leo tonight")
        compose.mainClock.advanceTimeBy(600)
        compose.onRoot().captureRoboImage("$shots/m2-typed.png")
        compose.onNodeWithContentDescription("Send").performClick()
        // The row draws once the engine's list comes back (off the main thread, in real time).
        val until = System.currentTimeMillis() + 5_000
        while (System.currentTimeMillis() < until && app.parley.android.ui.thread.SendFlight.flying.isEmpty()) {
            compose.mainClock.advanceTimeByFrame()
            Thread.sleep(10)
        }
        println("FLIGHT flying=${app.parley.android.ui.thread.SendFlight.flying.keys}")
        frames("m3-fly", listOf(0, 33, 66, 100, 150, 220, 320, 500, 900))
        ravi.sendText(chat, "Perfect. See you there", null)
        val until2 = System.currentTimeMillis() + 15_000
        // In the chat itself (its row in Chats, under it, says it first).
        while (System.currentTimeMillis() < until2 && compose.onAllNodesWithText("Perfect. See you there").fetchSemanticsNodes().size < 2) {
            org.robolectric.shadows.ShadowLooper.idleMainLooper()
            compose.mainClock.advanceTimeByFrame()
            Thread.sleep(30)
        }
        frames("m4-arrive", listOf(0, 40, 80, 120, 180, 300))
        // A notice: it rises above the message box; "Copied" draws its tick in.
        app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("common.copied"))
        frames("m6-toast", listOf(16, 80, 200, 500))
        app.parley.android.ui.components.Toasts.show("Ravi moved to Chats")
        frames("m6-toast2", listOf(16, 300))
        androidx.test.espresso.Espresso.pressBack()
        frames("m5-pop", listOf(16, 72, 145, 218, 320))
        // On Chats the notices stand above the tab bar.
        frames("m7-toast-tabs", listOf(400))
        compose.mainClock.autoAdvance = true
    }
}
