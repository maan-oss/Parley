package app.parley.android.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.blur
import androidx.compose.ui.unit.dp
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
    // Each account starts on Chats: the tab kept across pages is let go when the account is.
    androidx.compose.runtime.LaunchedEffect(signedIn) { if (!signedIn) { Tabs.current = Tab.Chats; Tabs.opened.retainAll(listOf(Tab.Chats)) } }
    // Under a held thing's card the screen is frosted (held-veil: blur(24px)), as an iPhone's is.
    val frost by androidx.compose.animation.core.animateDpAsState(if (app.parley.android.ui.components.Menus.frosted) 24.dp else 0.dp, androidx.compose.animation.core.tween(200), label = "frost")
    Box(Modifier.fillMaxSize().background(P.colors.background)) {
        AnimatedContent(signedIn, modifier = if (frost > 0.dp) Modifier.blur(frost) else Modifier, transitionSpec = { fadeIn(tween(260)) togetherWith fadeOut(tween(200)) }, label = "root") { inside ->
            if (inside) SignedIn() else AuthFlow()
        }
        app.parley.android.ui.components.Overlays.current?.invoke()
        app.parley.android.ui.components.Sheets.Host()
        app.parley.android.ui.components.Menus.Host()
        if (signedIn && app.parley.android.data.AppLock.locked) LockCover()
        if (signedIn) app.parley.android.calls.CallOverlay()
        app.parley.android.calls.CallPermissions.Host()
        app.parley.android.ui.components.Toasts.Host()
    }
}

@Composable
private fun SignedIn() {
    val nav = rememberNavigator()
    val repo = ParleyApp.instance.repo
    val open by repo.openRequest.collectAsStateWithLifecycle()
    androidx.compose.runtime.LaunchedEffect(open) {
        open?.let {
            val focus = it.substringAfter('#', "").ifEmpty { null }
            nav.toThread(it.substringBefore('#'), focus)
            repo.openRequest.value = null
        }
    }
    // Alerts need the phone's permission (Android 13 and later): asked once, when there is a way to deliver them.
    val context = androidx.compose.ui.platform.LocalContext.current
    val ask = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestPermission()) { }
    androidx.compose.runtime.LaunchedEffect(Unit) {
        if (android.os.Build.VERSION.SDK_INT >= 33 && app.parley.android.push.Alerts.available(context) &&
            androidx.core.content.ContextCompat.checkSelfPermission(context, android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED
        ) ask.launch(android.Manifest.permission.POST_NOTIFICATIONS)
    }
    androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.nav.LocalNav provides nav) {
    NavHost(nav) { route ->
        when (route) {
            Route.Main -> MainScreen(nav)
            is Route.Thread -> ThreadScreen(nav, route.chatId)
            is Route.Starred -> app.parley.android.ui.thread.StarredScreen(nav, route.chatId)
            Route.LockedChats -> app.parley.android.ui.chats.LockedChatsScreen(nav)
            is Route.NewEvent -> app.parley.android.ui.thread.EventComposer(nav, route.chatId)
            is Route.Channel -> app.parley.android.ui.updates.ChannelScreen(nav, route.id)
            Route.ChannelsDirectory -> app.parley.android.ui.updates.ChannelsDirectoryScreen(nav)
            Route.NewChannel -> app.parley.android.ui.updates.NewChannelScreen(nav)
            is Route.ChannelComments -> app.parley.android.ui.updates.ChannelCommentsScreen(nav, route.postId)
            is Route.Gifs -> app.parley.android.ui.thread.GifPickerScreen(nav, route.chatId, route.replyTo)
            is Route.LockChat -> app.parley.android.ui.chats.LockChatScreen(nav, route.chatId, route.lock)
            is Route.Report -> app.parley.android.ui.chats.ReportScreen(nav, route.chatId)
            is Route.SharedMedia -> app.parley.android.ui.chats.SharedMediaScreen(nav, route.chatId)
            Route.Blocked -> app.parley.android.ui.chats.BlockedScreen(nav)
            Route.AppLock -> app.parley.android.ui.settings.AppLockScreen(nav)
            Route.Requests -> app.parley.android.ui.chats.RequestsScreen(nav)
            Route.Communities -> app.parley.android.ui.chats.CommunitiesScreen(nav)
            Route.Archived -> app.parley.android.ui.chats.ArchivedScreen(nav)
            Route.Safety -> app.parley.android.ui.settings.SafetyScreen(nav)
            Route.Appearance -> app.parley.android.ui.settings.AppearanceScreen(nav)
            Route.YourData -> app.parley.android.ui.settings.YourDataScreen(nav)
            is Route.SafetyNumber -> app.parley.android.ui.settings.SafetyNumberScreen(nav, route.userId)
            is Route.MessageInfo -> app.parley.android.ui.thread.MessageInfoScreen(nav, route.chatId, route.messageId)
            is Route.Timer -> app.parley.android.ui.settings.TimerScreen(nav, route.chatId)
            Route.NewChat -> NewChatScreen(nav)
            // info.tsx: a person's info is their chat's (Contact info); someone with no chat yet shows as before.
            is Route.Person -> {
                val repo = app.parley.android.ParleyApp.instance.repo
                val chats by repo.chats.collectAsStateWithLifecycle()
                val me = repo.me.value?.id
                val direct = chats.firstOrNull { it.kind == "direct" && (it.otherId == route.userId || (route.userId == me && it.memberIds.all { m -> m == me })) }
                if (direct != null) app.parley.android.ui.chats.InfoScreen(nav, direct.id) else PersonScreen(nav, route.userId)
            }
            Route.Profile -> ProfileScreen(nav)
            Route.Account -> app.parley.android.ui.settings.AccountScreen(nav)
            is Route.Forward -> app.parley.android.ui.thread.ForwardScreen(nav, route.messageId)
            is Route.NewPoll -> app.parley.android.ui.thread.PollComposer(nav, route.chatId)
            is Route.GroupInfo -> app.parley.android.ui.chats.InfoScreen(nav, route.chatId)
            is Route.EditGroup -> app.parley.android.ui.chats.EditGroupScreen(nav, route.chatId)
            is Route.AddMembers -> app.parley.android.ui.chats.AddMembersScreen(nav, route.chatId)
            Route.Username -> app.parley.android.ui.settings.UsernameScreen(nav)
            Route.Privacy -> app.parley.android.ui.settings.PrivacyScreen(nav)
            is Route.Visibility -> app.parley.android.ui.settings.VisibilityScreen(nav, route.setting, route.title)
            Route.Notifications -> app.parley.android.ui.settings.NotificationsScreen(nav)
            Route.ChatSettings -> app.parley.android.ui.settings.ChatSettingsScreen(nav)
            Route.Devices -> app.parley.android.ui.settings.DevicesScreen(nav)
            Route.DeleteAccount -> app.parley.android.ui.settings.AccountScreen(nav)
            Route.Help -> app.parley.android.ui.settings.HelpScreen(nav)
            is Route.Info -> InfoScreen(nav, route.title, route.body)
            is Route.Status -> app.parley.android.ui.updates.StatusViewer(nav, route.userId)
            Route.NewTextStatus -> app.parley.android.ui.updates.TextStatusComposer(nav)
            Route.NewGroup -> app.parley.android.ui.chats.NewGroupScreen(nav)
            is Route.NewPhotoStatus -> app.parley.android.ui.updates.PhotoStatusComposer(nav, android.net.Uri.parse(route.uri))
            is Route.NewVideoStatus -> app.parley.android.ui.updates.VideoStatusComposer(nav, android.net.Uri.parse(route.uri))
        }
    }
    }
}

/** Parley covered while app lock waits: nothing of the chats shows until the phone's fingerprint, face or screen lock passes. */
@Composable
private fun LockCover() {
    val activity = androidx.compose.ui.platform.LocalContext.current as? android.app.Activity
    val lifecycle = androidx.lifecycle.compose.LocalLifecycleOwner.current.lifecycle
    val resumed by lifecycle.currentStateFlow.collectAsStateWithLifecycle()
    // Asked as soon as Parley is in front.
    androidx.compose.runtime.LaunchedEffect(resumed) {
        if (resumed.isAtLeast(androidx.lifecycle.Lifecycle.State.RESUMED)) activity?.let { app.parley.android.data.AppLock.ask(it) }
    }
    androidx.activity.compose.BackHandler { activity?.moveTaskToBack(true) }
    androidx.compose.foundation.layout.Column(
        Modifier.fillMaxSize().background(P.colors.background).pointerInputBlock(),
        horizontalAlignment = androidx.compose.ui.Alignment.CenterHorizontally,
        verticalArrangement = androidx.compose.foundation.layout.Arrangement.Center,
    ) {
        Box(Modifier.size(76.dp).clip(androidx.compose.foundation.shape.CircleShape).background(P.colors.card), contentAlignment = androidx.compose.ui.Alignment.Center) {
            app.parley.android.ui.icons.Icon(app.parley.android.ui.icons.Lucide.lockKeyhole, P.colors.foreground, size = 32.dp)
        }
        androidx.compose.foundation.layout.Spacer(Modifier.height(18.dp))
        app.parley.android.ui.components.Txt("Parley is locked", P.type.title)
        androidx.compose.foundation.layout.Spacer(Modifier.height(6.dp))
        app.parley.android.ui.components.Txt("Unlock with your fingerprint, face or screen lock.", P.type.subhead, color = P.colors.mutedForeground)
        androidx.compose.foundation.layout.Spacer(Modifier.height(28.dp))
        app.parley.android.ui.components.PrimaryButton("Unlock", Modifier.padding(horizontal = 48.dp).fillMaxWidth()) { activity?.let { app.parley.android.data.AppLock.ask(it) } }
    }
}

/** Takes every touch, so nothing under the cover can be reached. */
private fun Modifier.pointerInputBlock(): Modifier = this.then(Modifier.clickable(interactionSource = null, indication = null) {})
