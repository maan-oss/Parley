package app.parley.android.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.auth.AuthFlow
import app.parley.android.ui.chats.NewChatScreen
import app.parley.android.ui.nav.NavHost
import app.parley.android.ui.nav.Route
import app.parley.android.ui.nav.rememberNavigator
import app.parley.android.ui.settings.InfoScreen
import app.parley.android.ui.settings.PersonScreen
import app.parley.android.ui.settings.ProfileScreen
import app.parley.android.ui.thread.ThreadScreen
import app.parley.android.ui.theme.P

@Composable
fun AppRoot() {
    val repo = ParleyApp.instance.repo
    val signedIn by repo.signedIn.collectAsStateWithLifecycle()
    Box(Modifier.fillMaxSize().background(P.colors.background)) {
        AnimatedContent(signedIn, transitionSpec = { fadeIn(tween(260)) togetherWith fadeOut(tween(200)) }, label = "root") { inside ->
            if (inside) SignedIn() else AuthFlow()
        }
    }
}

@Composable
private fun SignedIn() {
    val nav = rememberNavigator()
    NavHost(nav) { route ->
        when (route) {
            Route.Main -> MainScreen(nav)
            is Route.Thread -> ThreadScreen(nav, route.chatId)
            Route.NewChat -> NewChatScreen(nav)
            is Route.Person -> PersonScreen(nav, route.userId)
            Route.Profile -> ProfileScreen(nav)
            is Route.Info -> InfoScreen(nav, route.title, route.body)
        }
    }
}
