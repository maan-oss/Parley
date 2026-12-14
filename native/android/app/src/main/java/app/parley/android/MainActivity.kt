package app.parley.android

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.graphics.toArgb
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ui.AppRoot
import app.parley.android.ui.theme.Dark
import app.parley.android.ui.theme.Light
import app.parley.android.ui.theme.ParleyTheme

class MainActivity : ComponentActivity() {
    override fun onNewIntent(intent: android.content.Intent) {
        super.onNewIntent(intent)
        handle(intent)
    }

    /** An alert that was tapped opens its chat. */
    private fun handle(intent: android.content.Intent?) {
        // A ring tapped from the call screen Android showed: the ring goes, and Parley answers the call once it rings here.
        intent?.getStringExtra("ringCall")?.let { callId ->
            androidx.core.app.NotificationManagerCompat.from(this).cancel("call-$callId", 1)
            intent.getStringExtra("acceptCall")?.let { app.parley.android.calls.Calls.acceptWhenRung(it) }
            if (android.os.Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true) }
            return
        }
        intent?.getStringExtra("joinGroup")?.let { chatId ->
            androidx.core.app.NotificationManagerCompat.from(this).cancel("group-call-$chatId", 1)
            app.parley.android.calls.GroupCalls.joinWhenLive(chatId)
        }
        val url = intent?.getStringExtra("url") ?: return
        val chat = url.removePrefix("/chats/").takeIf { url.startsWith("/chats/") && it.isNotEmpty() } ?: return
        ParleyApp.instance.repo.openRequest.value = android.net.Uri.decode(chat)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        handle(intent)
        setContent {
            val dark = isSystemInDarkTheme()
            LaunchedEffect(dark) {
                // The bars stay transparent: the app draws behind them, and their icons follow the theme.
                val bar = if (dark) SystemBarStyle.dark(0) else SystemBarStyle.light(0, Light.foreground.toArgb())
                enableEdgeToEdge(statusBarStyle = bar, navigationBarStyle = if (dark) SystemBarStyle.dark(0) else SystemBarStyle.light(0, Dark.background.toArgb()))
                window.isNavigationBarContrastEnforced = false
            }
            ParleyTheme(dark) { AppRoot() }
        }
    }
}
