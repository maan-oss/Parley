package app.parley.android.ui

import androidx.lifecycle.repeatOnLifecycle
import app.parley.android.ui.thread.takesTouches
import app.parley.android.ui.components.ground
import app.parley.android.ui.components.glassSource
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
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.ui.draw.drawWithContent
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
    androidx.compose.runtime.LaunchedEffect(signedIn) { if (!signedIn) { app.parley.android.ui.chats.ListFilter.now = ""; Tabs.current = Tab.Chats; Tabs.opened.retainAll(listOf(Tab.Chats)); app.parley.android.ui.chats.PlanOverlay.close()
            app.parley.android.ui.chats.BoardOverlay.close() } }
    // A menu's glass looks through to the whole app; kept only while one is up, so nothing is drawn twice otherwise.
    val behind = app.parley.android.ui.components.rememberGlassSource(P.colors.background)
    val menu = app.parley.android.ui.components.Menus.up || app.parley.android.ui.components.Popovers.up || app.parley.android.ui.components.Dialogs.open || app.parley.android.ui.components.Toasts.list.isNotEmpty()
    Box(Modifier.fillMaxSize().ground(P.colors).then(app.parley.android.ui.components.Popovers.guard).then(app.parley.android.ui.components.Menus.touches)) {
        // While a call is folded away, the app stands in a coloured frame with the call across its top (Frame.kt).
        val callShown = signedIn && app.parley.android.calls.callBarShown()
        // Or what is still playing after its chat was left (MiniPlayer.kt), on the app's own ground.
        val saysOn = signedIn && !callShown && app.parley.android.ui.components.MiniPlayer.shown()
        val barShown = callShown || saysOn
        val plain = remember { booleanArrayOf(false) }
        if (barShown) plain[0] = saysOn
        // Everything a menu, a question or a notice can lie over, drawers included.
        Box(Modifier.fillMaxSize().then(if (menu) Modifier.glassSource(behind) else Modifier)) {
        // A drawer is glass over everything else (Sheets.kt), so what it is over is kept while one is up.
        val page = app.parley.android.ui.components.rememberGlassSource(P.colors.background)
        Box(Modifier.fillMaxSize().then(if (app.parley.android.ui.components.Sheets.showing) Modifier.glassSource(page) else Modifier)) {
        // A plan's page, once open, hides everything under it: that isn't drawn meanwhile, nor any of its glass.
        val under = androidx.compose.runtime.remember { androidx.compose.runtime.derivedStateOf { app.parley.android.ui.chats.PlanOverlay.covers } }
        androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.components.LocalUnder provides under) {
        app.parley.android.ui.components.Framed(barShown, { if (plain[0]) app.parley.android.ui.components.MiniPlayer.Bar() else app.parley.android.calls.CallBarHost() }, plain = plain[0]) {
        AnimatedContent(signedIn, modifier = Modifier.drawWithContent { if (!under.value) drawContent() }, transitionSpec = { fadeIn(tween(260)) togetherWith fadeOut(tween(200)) }, label = "root") { inside ->
            if (inside) SignedIn() else AuthFlow()
        }
        }
        }
        app.parley.android.ui.components.Overlays.current?.let { over -> androidx.compose.foundation.layout.Box(Modifier.fillMaxSize().takesTouches()) { over() } }
        if (signedIn) app.parley.android.ui.chats.PlanOverlay.Host()
        if (signedIn) app.parley.android.ui.chats.PlanComposer.Host()
        if (signedIn) app.parley.android.ui.chats.BoardOverlay.Host()
        if (signedIn) app.parley.android.ui.chats.Earlier.Host()
        }
        app.parley.android.ui.components.GlassOver(page) { app.parley.android.ui.components.Sheets.Host() }
        }
        app.parley.android.ui.components.GlassOver(behind) {
            app.parley.android.ui.components.Menus.Host()
            app.parley.android.ui.components.Popovers.Host()
            app.parley.android.ui.components.Dialogs.Host()
        }
        if (signedIn) app.parley.android.ui.thread.StickerMaker.Host()
        if (signedIn && app.parley.android.data.AppLock.locked) app.parley.android.ui.settings.AppLockCover()
        // India's SIM rule (data/SimCheck.kt), once its three days are over. A call still rings over it, as over the lock.
        if (signedIn && app.parley.android.data.SimCheck.covered) app.parley.android.ui.auth.SimCover()
        if (signedIn) app.parley.android.calls.CallOverlay()
        if (signedIn && !app.parley.android.data.AppLock.locked) app.parley.android.ui.components.GlassOver(behind) { app.parley.android.ui.thread.DueCallbacks(Modifier.align(androidx.compose.ui.Alignment.TopCenter)) }
        app.parley.android.calls.CallPermissions.Host()
        if (signedIn && !app.parley.android.data.AppLock.locked) AppUpdateNotice(Modifier.align(androidx.compose.ui.Alignment.TopCenter))
        app.parley.android.ui.components.GlassOver(behind) { app.parley.android.ui.components.Toasts.Host() }
    }
}

@Composable
private fun SignedIn() {
    val nav = rememberNavigator()
    val repo = ParleyApp.instance.repo
    val open by repo.openRequest.collectAsStateWithLifecycle()
    app.parley.android.ui.settings.DirectoryWatch(nav)
    // The SIM this account is tied to, where it is (an Indian number): looked for now, on coming back, and hourly while open.
    val front = androidx.lifecycle.compose.LocalLifecycleOwner.current
    androidx.compose.runtime.LaunchedEffect(front) {
        front.lifecycle.repeatOnLifecycle(androidx.lifecycle.Lifecycle.State.STARTED) {
            while (true) { app.parley.android.data.SimCheck.look(); kotlinx.coroutines.delay(3_600_000L) }
        }
    }
    // Closed and opened again, Parley starts on Chats, as it is meant to: what was open the last time isn't kept (and what an older
    // version kept is let go).
    androidx.compose.runtime.LaunchedEffect(Unit) {
        ParleyApp.instance.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE).let { p -> if (p.contains("resume-at")) p.edit().remove("resume-tab").remove("resume-at").remove("resume-chat").apply() }
        // Made here if nothing has made it yet: made inside a read-only look, its state can't be read (a crash).
        app.parley.android.ui.Tabs.current
    }
    // Bump to share sits under the profile card on the account page (bump.tsx BumpButton).
    androidx.compose.runtime.LaunchedEffect(Unit) { app.parley.android.ui.settings.AccountExtras.bump = { app.parley.android.ui.settings.Bump.open() } }
    androidx.compose.runtime.LaunchedEffect(open) {
        open?.let {
            val focus = it.substringAfter('#', "").ifEmpty { null }
            nav.toThread(it.substringBefore('#'), focus)
            repo.openRequest.value = null
        }
    }
    // A widget on the home screen opens what it shows (home/HomeScreen.kt): a photo, the camera, or a day of the calendar.
    val page by repo.openPage.collectAsStateWithLifecycle()
    androidx.compose.runtime.LaunchedEffect(page) {
        page?.let { p ->
            repo.openPage.value = null
            if (nav.stack.last().key == p.key) return@let
            if (p is Route.HomeViewer || p is Route.HomeCamera) { while (nav.stack.last() is Route.HomeViewer || nav.stack.last() is Route.HomeCamera) nav.stack.removeAt(nav.stack.lastIndex) }
            nav.push(p)
        }
    }
    // A chat export shared to Parley (WhatsApp's Export chat, say) opens the imported chats, which bring it in.
    val sharedFile by app.parley.android.ui.settings.ImportFlow.shared.collectAsStateWithLifecycle()
    androidx.compose.runtime.LaunchedEffect(sharedFile != null) {
        if (sharedFile != null && nav.stack.last() !is Route.Imports) nav.push(Route.Imports)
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
            Route.ParleyAi -> app.parley.android.ai.AiChatScreen(nav)
            is Route.Starred -> app.parley.android.ui.thread.StarredScreen(nav, route.chatId)
            Route.LockedChats -> app.parley.android.ui.chats.LockedChatsScreen(nav)
            is Route.Channel -> app.parley.android.ui.updates.ChannelScreen(nav, route.id)
            Route.ChannelsDirectory -> app.parley.android.ui.updates.ChannelsDirectoryScreen(nav)
            is Route.ChannelComments -> app.parley.android.ui.updates.ChannelCommentsScreen(nav, route.postId)
            is Route.LockChat -> app.parley.android.ui.chats.LockChatScreen(nav, route.chatId, route.lock)
            is Route.Report -> app.parley.android.ui.chats.ReportScreen(nav, route.chatId)
            is Route.SharedMedia -> app.parley.android.ui.chats.SharedMediaScreen(nav, route.chatId)
            Route.Blocked -> app.parley.android.ui.chats.BlockedScreen(nav)
            Route.AppLock -> app.parley.android.ui.settings.AppLockScreen(nav)
            Route.Requests -> app.parley.android.ui.chats.RequestsScreen(nav)
            is Route.Money -> app.parley.android.ui.money.MoneyScreen(nav, route.with, route.chatId)
            is Route.Calendar -> app.parley.android.ui.calendar.CalendarScreen(nav, route.chatId, route.day)
            Route.HomePhotos -> app.parley.android.home.HomePhotosScreen(nav)
            is Route.HomeCamera -> app.parley.android.home.HomeCameraScreen(nav, route.to)
            is Route.HomeViewer -> app.parley.android.home.HomeViewerScreen(nav, route.messageId)
            Route.Communities -> app.parley.android.ui.chats.CommunitiesScreen(nav)
            Route.Archived -> app.parley.android.ui.chats.ArchivedScreen(nav)
            Route.Safety -> app.parley.android.ui.settings.SafetyScreen(nav)
            Route.Appearance -> app.parley.android.ui.settings.AppearanceScreen(nav)
            Route.MeetSettings -> app.parley.android.ui.connect.MeetSettingsScreen(nav)
            Route.YourData -> app.parley.android.ui.settings.YourDataScreen(nav)
            is Route.ManageStorage -> app.parley.android.ui.settings.ManageStorageScreen(nav, route.view)
            Route.Family -> app.parley.android.ui.settings.FamilyScreen(nav)
            Route.Business -> app.parley.android.ui.settings.BusinessScreen(nav)
            Route.Plus -> app.parley.android.ui.settings.PlusScreen(nav)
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
                if (direct != null) app.parley.android.ui.chats.InfoScreen(nav, direct.id) else Box(Modifier.padding(end = if (app.parley.android.ui.nav.LocalStrip.current) app.parley.android.ui.nav.RailWidth else 0.dp)) { PersonScreen(nav, route.userId) }
            }
            Route.Profile -> ProfileScreen(nav)
            Route.Account -> app.parley.android.ui.settings.AccountScreen(nav)
            is Route.Forward -> app.parley.android.ui.thread.ForwardScreen(nav, route.messageId)
            is Route.NewChannelPoll -> app.parley.android.ui.thread.PollComposer(nav, "", route.channelId)
            is Route.NewPoll -> app.parley.android.ui.thread.PollComposer(nav, route.chatId)
            is Route.GroupInfo -> app.parley.android.ui.chats.InfoScreen(nav, route.chatId)
            is Route.EditGroup -> app.parley.android.ui.chats.EditGroupScreen(nav, route.chatId)
            is Route.AddMembers -> app.parley.android.ui.chats.AddMembersScreen(nav, route.chatId)
            Route.Username -> app.parley.android.ui.settings.UsernameScreen(nav)
            Route.Privacy -> app.parley.android.ui.settings.PrivacyScreen(nav)
            is Route.Visibility -> app.parley.android.ui.settings.VisibilityScreen(nav, route.setting, route.title)
            Route.Notifications -> app.parley.android.ui.settings.NotificationsScreen(nav)
            Route.ChatSettings -> app.parley.android.ui.settings.ChatSettingsScreen(nav)
            Route.AiSettings -> app.parley.android.ai.AiSettingsScreen(nav)
            Route.ChatBackup -> app.parley.android.ui.settings.ChatBackupScreen(nav)
            Route.Imports -> app.parley.android.ui.settings.ImportsScreen(nav)
            is Route.ImportedChat -> app.parley.android.ui.settings.ImportedChatScreen(nav, route.id)
            Route.Devices -> app.parley.android.ui.settings.DevicesScreen(nav)
            Route.DeleteAccount -> app.parley.android.ui.settings.AccountScreen(nav)
            Route.Help -> app.parley.android.ui.settings.HelpScreen(nav)
            is Route.Info -> InfoScreen(nav, route.title, route.body)
            is Route.Status -> app.parley.android.ui.updates.StatusViewer(nav, route.userId)
            Route.StatusArchive -> app.parley.android.ui.updates.ArchiveScreen(nav)
            is Route.ArchivedUpdate -> app.parley.android.ui.updates.ArchivedUpdateScreen(nav, route.id)
            Route.NewTextStatus -> app.parley.android.ui.updates.TextStatusComposer(nav)
            Route.NewContact -> app.parley.android.ui.chats.NewContactScreen(nav)
            Route.NewGroup -> app.parley.android.ui.chats.NewGroupScreen(nav)
            Route.NewBroadcast -> app.parley.android.ui.chats.NewBroadcastScreen(nav)
            is Route.BroadcastInfo -> app.parley.android.ui.chats.BroadcastInfoScreen(nav, route.listId)
            is Route.NewPhotoStatus -> app.parley.android.ui.updates.PhotoStatusComposer(nav, android.net.Uri.parse(route.uri))
            is Route.NewVideoStatus -> app.parley.android.ui.updates.VideoStatusEditor(nav, android.net.Uri.parse(route.uri))
            is Route.NewCollage -> app.parley.android.ui.updates.CollageComposer(nav, route.uris.map { android.net.Uri.parse(it) })
        }
    }
    }
}




/** Whether this is the app's first screen since it started (the only time Parley goes back to where it was). */

