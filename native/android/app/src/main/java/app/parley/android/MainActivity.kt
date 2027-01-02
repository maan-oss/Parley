package app.parley.android

import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.first
import androidx.lifecycle.lifecycleScope
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.foundation.layout.ime
import androidx.compose.ui.graphics.toArgb
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ui.AppRoot
import app.parley.android.ui.theme.Dark
import app.parley.android.ui.theme.Light
import app.parley.android.ui.theme.ParleyTheme

class MainActivity : ComponentActivity() {
    companion object {
        /** The app's window while it is open (switching accounts starts the app again from it). */
        var current: MainActivity? = null
            private set
    }

    override fun onDestroy() {
        if (current === this) current = null
        super.onDestroy()
    }

    /** Another app over this one (a document, the camera) can end it while it is away: it comes back to the chat it was in, not to the start. */
    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        val at = app.parley.android.ui.nav.Navigator.here?.get()?.stack?.lastOrNull { it is app.parley.android.ui.nav.Route.Thread } as? app.parley.android.ui.nav.Route.Thread
        if (at != null && ParleyApp.instance.repo.chat(at.chatId)?.locked != true) outState.putString("chat", at.chatId)
    }

    override fun onNewIntent(intent: android.content.Intent) {
        super.onNewIntent(intent)
        // The newest is the one kept, so Android doesn't hand an old one back when it makes the window again.
        setIntent(android.content.Intent())
        handle(intent)
    }

    /** An alert that was tapped opens its chat. */
    private fun handle(intent: android.content.Intent?) {
        // A chat export (or a contacts file) shared to Parley or opened with it: the imported chats take it.
        if (intent?.action == android.content.Intent.ACTION_SEND || intent?.action == android.content.Intent.ACTION_VIEW) {
            @Suppress("DEPRECATION")
            val file = (if (intent.action == android.content.Intent.ACTION_SEND) intent.getParcelableExtra<android.net.Uri>(android.content.Intent.EXTRA_STREAM) else intent.data)
            if (file != null && file.scheme == "content") {
                app.parley.android.ui.settings.ImportFlow.shared.value = file
                return
            }
        }
        // A ring tapped from the call screen Android showed: the ring goes, and Parley answers the call once it rings here.
        // Only from Parley's own alerts: any app on the phone can open this window, and none may answer a call or join one with it.
        val ours = intent != null && app.parley.android.data.KeyBox.signed(this, intent)
        if (ours) intent?.getStringExtra("ringCall")?.let { callId ->
            androidx.core.app.NotificationManagerCompat.from(this).cancel("call-$callId", 1)
            intent.getStringExtra("acceptCall")?.let { app.parley.android.calls.Calls.acceptWhenRung(it) }
            overLock(true)
            return
        }
        if (ours) intent?.getStringExtra("joinGroup")?.let { chatId ->
            androidx.core.app.NotificationManagerCompat.from(this).cancel("group-call-$chatId", 1)
            app.parley.android.calls.GroupCalls.joinWhenLive(chatId)
        }
        val url = intent?.getStringExtra("url") ?: return
        // A plan it was told about (PlanWatch): opened with the key this phone kept.
        if (url.startsWith("/plan/")) {
            val id = url.removePrefix("/plan/").substringBefore('#').substringBefore('?')
            app.parley.android.ui.chats.PlanWatches.key(this, id)?.let { app.parley.android.ui.chats.PlanOverlay.show(id, it, null) }
            return
        }
        // A widget: "/home-photos", "/home-photos/camera", "/home-photos/<message>", "/calendar" or "/calendar/<day in ms>".
        if (url.startsWith("/home-photos") || url.startsWith("/calendar")) {
            val rest = url.substringAfter('/', "").substringAfter('/', "")
            ParleyApp.instance.repo.openPage.value = when {
                url.startsWith("/calendar") -> app.parley.android.ui.nav.Route.Calendar(day = rest.toLongOrNull() ?: 0L)
                rest == "camera" -> app.parley.android.ui.nav.Route.HomeCamera()
                rest.isNotEmpty() -> app.parley.android.ui.nav.Route.HomeViewer(rest)
                else -> app.parley.android.ui.nav.Route.HomePhotos
            }
            return
        }
        // "/chats/<id>", or "/chats/<id>#m-<message>" (a reminder about a message): the chat, at that message.
        val chat = url.removePrefix("/chats/").takeIf { url.startsWith("/chats/") && it.isNotEmpty() } ?: return
        ParleyApp.instance.repo.openRequest.value = android.net.Uri.decode(chat.substringBefore('#')) + chat.substringAfter("#m-", "").let { if (it.isEmpty()) "" else "#$it" }
    }

    /**
     * Over the phone's lock screen while a call answered or ringing from there goes on, and no longer: kept, whoever picked up the
     * locked phone afterwards had Parley, and its chats, open in front of them.
     */
    private fun overLock(on: Boolean) {
        if (android.os.Build.VERSION.SDK_INT < 27) return
        setShowWhenLocked(on)
        setTurnScreenOn(on)
        lockWatch?.cancel()
        lockWatch = if (!on) null else lifecycleScope.launch {
            // The ring reaches the app a moment after it opens; with none (it was over already) there is nothing to show.
            kotlinx.coroutines.withTimeoutOrNull(15_000) { app.parley.android.calls.Calls.view.first { it != null } }
            app.parley.android.calls.Calls.view.first { it == null || it.phase == app.parley.android.calls.Calls.Phase.Ended }
            overLock(false)
        }
    }
    private var lockWatch: kotlinx.coroutines.Job? = null

    /** A volume key while a call rings silences it, as with the phone's own calls. */
    override fun onKeyDown(keyCode: Int, event: android.view.KeyEvent?): Boolean =
        if ((keyCode == android.view.KeyEvent.KEYCODE_VOLUME_DOWN || keyCode == android.view.KeyEvent.KEYCODE_VOLUME_UP) && app.parley.android.calls.Ringer.hush()) true else super.onKeyDown(keyCode, event)

    private var fast = true
    override fun onStart() {
        super.onStart()
        app.parley.android.ui.theme.FastScreen.ask(window, fast)
        app.parley.android.data.AppLock.back()
    }

    override fun onStop() {
        super.onStop()
        app.parley.android.data.AppLock.away()
    }

    @Deprecated("The screen lock on Android 8 answers here")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: android.content.Intent?) {
        @Suppress("DEPRECATION") super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == app.parley.android.data.AppLock.OLD_REQUEST) app.parley.android.data.AppLock.onOldResult(resultCode == RESULT_OK)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        current = this
        installSplashScreen()
        super.onCreate(savedInstanceState)
        app.parley.android.data.AppLock.load(this)
        app.parley.android.data.SimCheck.load(this)
        // With app lock on, the recent apps screen shows no chats.
        if (android.os.Build.VERSION.SDK_INT >= 33) setRecentsScreenshotEnabled(!app.parley.android.data.AppLock.enabled)
        // Once: the window made again (or opened again from the recent apps) comes with the same alert, already seen to. It would open
        // its chat again, or join its call again.
        if (savedInstanceState == null && (intent.flags and android.content.Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) handle(intent)
        savedInstanceState?.getString("chat")?.let { if (ParleyApp.instance.repo.openRequest.value == null) ParleyApp.instance.repo.openRequest.value = it }
        setContent {
            // The account's Appearance (as on the website): light by default, dark, or the phone's own; and the text size.
            val settings by ParleyApp.instance.repo.settings.collectAsStateWithLifecycle()
            val system = isSystemInDarkTheme()
            // On a schedule: dark between its two times (minutes into the day), on this phone's clock.
            val minuteState = androidx.compose.runtime.remember { androidx.compose.runtime.mutableIntStateOf(0) }
            LaunchedEffect(Unit) { while (true) { val c = java.util.Calendar.getInstance(); minuteState.intValue = c.get(java.util.Calendar.HOUR_OF_DAY) * 60 + c.get(java.util.Calendar.MINUTE); app.parley.android.data.rest(30_000) } }
            val dark = when (settings.optString("theme", "light")) {
                "dark" -> true
                "auto" -> system
                "schedule" -> settings.optJSONObject("darkHours")?.let { h -> val minute = minuteState.intValue; val from = h.optInt("from", 21 * 60); val to = h.optInt("to", 7 * 60); if (from < to) minute in from until to else minute >= from || minute < to } ?: system
                else -> false
            }
            // Block screenshots (Privacy): the window is secure, so nothing of Parley shows in a screenshot, a recording or
            // recent apps. A view once photo makes it secure for itself, and leaves it so when this is on.
            val secure = settings.optBoolean("blockScreenshots")
            app.parley.android.ui.theme.PowerSave.Follow(settings)
            val saving = app.parley.android.ui.theme.PowerSave.on
            val shape = androidx.compose.ui.platform.LocalConfiguration.current
            LaunchedEffect(saving, shape) { fast = !saving; app.parley.android.ui.theme.FastScreen.ask(window, fast) }
            // Remove old media (Your data): once Parley has settled after it opens, then once a day while it stays open.
            val cleanup = settings.optString("mediaCleanup", "off")
            LaunchedEffect(cleanup) {
                if (cleanup == "off") return@LaunchedEffect
                while (true) { kotlinx.coroutines.delay(20_000); runCatching { app.parley.android.data.DeviceMedia.cleanUpIfDue(applicationContext, cleanup) }; kotlinx.coroutines.delay(60 * 60_000L) }
            }
            // Storage limit (Manage storage), looked at the same way: this phone's own.
            LaunchedEffect(Unit) {
                while (true) { kotlinx.coroutines.delay(26_000); runCatching { app.parley.android.data.DeviceMedia.makeRoom(applicationContext) }; kotlinx.coroutines.delay(60 * 60_000L) }
            }
            LaunchedEffect(secure) {
                app.parley.android.ui.thread.ScreenSecurity.on = secure
                if (secure) window.addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE) else window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE)
            }
            val black = dark && settings.optBoolean("darkBlack")
            val scale = settings.optDouble("textScale", 1.0).toFloat().coerceIn(0.85f, 1.4f)
            val base = androidx.compose.ui.platform.LocalDensity.current
            LaunchedEffect(dark) {
                // The bars stay transparent: the app draws behind them, and their icons follow the theme.
                val bar = if (dark) SystemBarStyle.dark(0) else SystemBarStyle.light(0, Light.foreground.toArgb())
                enableEdgeToEdge(statusBarStyle = bar, navigationBarStyle = if (dark) SystemBarStyle.dark(0) else SystemBarStyle.light(0, Dark.background.toArgb()))
                if (android.os.Build.VERSION.SDK_INT >= 29) window.isNavigationBarContrastEnforced = false
            }
            app.parley.android.ui.theme.TextSized(base, scale) {
                // Haptics (Appearance): off means no taps you can feel anywhere, so the whole app gets a quiet one.
                val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
                val quiet = androidx.compose.runtime.remember { object : androidx.compose.ui.hapticfeedback.HapticFeedback { override fun performHapticFeedback(hapticFeedbackType: androidx.compose.ui.hapticfeedback.HapticFeedbackType) {} } }
                androidx.compose.runtime.CompositionLocalProvider(
                    androidx.compose.ui.platform.LocalHapticFeedback provides if (settings.optBoolean("haptics", true)) feel else quiet,
                    app.parley.android.ui.theme.LocalReduceMotion provides (settings.optBoolean("reduceMotion") || app.parley.android.ui.theme.PowerSave.motion),
                ) {
                    // The keyboard put away with the phone's Back: the box it was typing into lets go too, so no cursor or lit
                    // outline is left behind waiting for a tap somewhere else.
                    val focusManager = androidx.compose.ui.platform.LocalFocusManager.current
                    val imeInsets = androidx.compose.foundation.layout.WindowInsets.ime
                    val dens = androidx.compose.ui.platform.LocalDensity.current
                    val keysUp by androidx.compose.runtime.remember(dens) { androidx.compose.runtime.derivedStateOf { imeInsets.getBottom(dens) > 0 } }
                    val wasUp = androidx.compose.runtime.remember { booleanArrayOf(false) }
                    LaunchedEffect(keysUp) {
                        if (wasUp[0] && !keysUp) focusManager.clearFocus()
                        wasUp[0] = keysUp
                    }
                    ParleyTheme(dark, black, settings.optBoolean("highContrast"), app.parley.android.ui.theme.PlusColours.live.value ?: settings.optString("plusTheme").ifEmpty { null }) {
                        // Arabic, Hebrew, Persian, Pashto and Urdu read from the right, whatever language the phone itself is in.
                        val lang by app.parley.android.ParleyApp.instance.repo.language.collectAsStateWithLifecycle()
                        val way = if (app.parley.android.data.languageInfo(lang).rtl) androidx.compose.ui.unit.LayoutDirection.Rtl else androidx.compose.ui.unit.LayoutDirection.Ltr
                        androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides way) { app.parley.android.ui.theme.RevealHost { AppRoot() } }
                    }
                }
            }
        }
    }
}
