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
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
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
