package app.parley.android.ui.settings

import androidx.compose.ui.graphics.compositeOver
import androidx.compose.foundation.layout.size
import androidx.compose.ui.draw.clip
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.glass
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.BuildConfig
import app.parley.android.ParleyApp
import app.parley.android.ui.TabBarClearance
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.BackHeader
import app.parley.android.ui.components.Card
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Divider
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.SecondaryButton
import app.parley.android.ui.components.TitledList
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch

@Composable
fun SettingsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val me by repo.me.collectAsStateWithLifecycle()
    val online by repo.online.collectAsStateWithLifecycle()
    val scope = rememberCoroutineScope()
    TitledList("Settings", bottom = TabBarClearance) {
        item(key = "me") {
            Card(Modifier.padding(horizontal = 16.dp, vertical = 6.dp)) {
                Row(Modifier.fillMaxWidth().press(scaleTo = 0.98f) { nav.push(Route.Profile) }.padding(18.dp), verticalAlignment = Alignment.CenterVertically) {
                    Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 76.dp)
                    Spacer(Modifier.width(16.dp))
                    Column(Modifier.weight(1f)) {
                        Txt(me?.name ?: "", P.type.headline.copy(fontSize = 18.sp, lineHeight = 22.5.sp, letterSpacing = 0.sp), maxLines = 1)
                        Spacer(Modifier.height(4.dp))
                        Txt(me?.about?.ifEmpty { "Add an about line" } ?: "", P.type.subhead.copy(lineHeight = 21.sp), color = P.colors.mutedForeground, maxLines = 1)
                        Txt("@" + (me?.handle ?: ""), P.type.footnote.copy(lineHeight = 19.5.sp), color = P.colors.mutedForeground, maxLines = 1)
                    }
                    Icon(Lucide.qrCode, P.colors.foreground, size = 22.dp)
                }
            }
        }
        // The website's Settings, in its order (components/parley/settings.tsx).
        item(key = "main") {
            Group {
                SettingRow(Lucide.user, "Account") { nav.push(Route.Account) }
                SettingRow(Lucide.sparkles, "Parley Plus") { nav.push(Route.Info("Parley Plus", "Parley Plus works in this app too. Buying and managing it comes to the native app next; for now it's under Settings on parleymessenger.com.")) }
                SettingRow(Lucide.lock, "Privacy") { nav.push(Route.Privacy) }
                SettingRow(Lucide.shieldCheck, "Safety") { nav.push(Route.Safety) }
                SettingRow(Lucide.hand, "Connect", last = true) { app.parley.android.ui.Tabs.asked = app.parley.android.ui.Tab.Connect }
            }
        }
        item(key = "chats") {
            Group {
                SettingRow(Lucide.messageCircle, "Chats") { nav.push(Route.ChatSettings) }
                SettingRow(Lucide.bell, "Notifications") { nav.push(Route.Notifications) }
                SettingRow(Lucide.database, "Your data", last = true) { nav.push(Route.YourData) }
            }
        }
        item(key = "look") {
            Group { SettingRow(Lucide.palette, "Appearance", last = true) { nav.push(Route.Appearance) } }
        }
        item(key = "help") {
            val context = androidx.compose.ui.platform.LocalContext.current
            Group {
                SettingRow(Lucide.circleQuestionMark, "Help and about") { nav.push(Route.Info("Help and about", "Parley ${BuildConfig.VERSION_NAME}, native.\n\nQuestions or something not working? Tell us from Settings, Help on parleymessenger.com.\n\n" + deviceText(repo.engine.deviceId()))) }
                SettingRow(Lucide.laptop, "Linked devices", if (online) "This phone is connected" else "Connecting…") { nav.push(Route.Devices) }
                SettingRow(Lucide.userPlus, "Invite a friend", last = true) {
                    // The phone's own share sheet, with a link to this person on Parley.
                    val text = "Let's talk on Parley. Find me as @${me?.handle ?: ""}: https://parleymessenger.com"
                    context.startActivity(android.content.Intent.createChooser(android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, text), "Invite a friend").addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
                }
            }
        }
        item(key = "out") {
            Group {
                SettingRow(Lucide.logOut, "Sign out", danger = true, last = true) { scope.launch { repo.signOut() } }
            }
        }
        item(key = "version") {
            Txt("Parley ${BuildConfig.VERSION_NAME}, native", P.type.footnote, color = P.colors.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(20.dp))
        }
    }
}

private const val ENCRYPTION = "Every message, reaction and call key is sealed on this phone before it leaves, with Olm and Megolm (the double ratchet), and sealed again with ML-KEM-1024, so it stays closed even to a future quantum computer. Parley's servers carry only sealed copies. This app's encryption is the same Rust code the website uses, compiled for the phone."

private fun deviceText(id: String?) = "This phone is a device of its own on your account, with its own keys.\n\nDevice: ${id ?: "setting up"}\n\nMessages sent before this device existed are sealed to your other devices. Open Parley on one of them to share them here."

@Composable
fun Group(content: @Composable () -> Unit) {
    Card(Modifier.padding(horizontal = 16.dp, vertical = 12.dp)) { Column { content() } }
}

@Composable
fun SettingRow(icon: LineIcon, title: String, sub: String? = null, danger: Boolean = false, last: Boolean = false, value: String? = null, onClick: () -> Unit) {
    val c = P.colors
    Column {
        // The website's row: 60 high, the icon at 22 with 16 after it, the words at 15.5.
        Row(Modifier.fillMaxWidth().heightIn(min = 60.dp).press(scaleTo = 0.985f, onClick = onClick).padding(horizontal = 17.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, if (danger) c.destructive else c.foreground, size = 22.dp, stroke = 1.8f)
            Spacer(Modifier.width(16.dp))
            Column(Modifier.weight(1f)) {
                Txt(title, P.type.bodyMedium, color = if (danger) c.destructive else c.foreground)
                if (sub != null) Txt(sub, P.type.footnote, color = c.mutedForeground)
            }
            if (value != null) { Txt(value, P.type.subhead.copy(lineHeight = 21.sp), color = c.mutedForeground); Spacer(Modifier.width(8.dp)) }
            if (!danger) Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.6f), size = 18.dp)
        }
        if (!last) Divider(start = 55.dp)
    }
}

@Composable
fun PersonScreen(nav: Navigator, userId: String) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val chats by repo.chats.collectAsStateWithLifecycle()
    val person = remember(chats, userId) { repo.person(userId) }
    val chat = chats.firstOrNull { it.otherId == userId }
    val first = person?.name?.substringBefore(' ')?.ifEmpty { null } ?: person?.name ?: ""
    val starred by androidx.compose.runtime.produceState(0, chat?.id, chat?.lastAt) { value = chat?.let { kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.starred(it.id).size } } ?: 0 }
    val shared by androidx.compose.runtime.produceState(0, chat?.id, chat?.lastAt) { value = chat?.let { kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.sharedCount(it.id) } } ?: 0 }
    val blocked = chat?.blocked ?: (userId in remember(chats) { repo.engine.blocked() })
    // The website's Contact info: a banner in the person's colours with their picture over its edge, their name and handle,
    // four keys, then the chat's things in cards.
    Column(Modifier.fillMaxSize().background(c.background)) {
        app.parley.android.ui.components.BackHeader("Contact info", onBack = { nav.pop() })
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).navigationBarsPadding().padding(bottom = 28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Box(Modifier.fillMaxWidth().padding(horizontal = 16.dp).height(172.dp)) {
                val (a, b) = app.parley.android.ui.theme.hueColors(person?.hue ?: 0)
                Box(
                    Modifier.fillMaxWidth().height(120.dp).clip(androidx.compose.foundation.shape.RoundedCornerShape(24.dp))
                        .background(androidx.compose.ui.graphics.Brush.linearGradient(listOf(a.copy(alpha = 0.22f).compositeOverCompat(c.card), b.copy(alpha = 0.6f).compositeOverCompat(c.card))))
                        .background(androidx.compose.ui.graphics.Brush.verticalGradient(0.5f to androidx.compose.ui.graphics.Color.Transparent, 1f to androidx.compose.ui.graphics.Color.Black.copy(alpha = 0.12f))),
                )
                Box(Modifier.align(Alignment.BottomCenter).size(116.dp).clip(androidx.compose.foundation.shape.CircleShape).background(c.background), contentAlignment = Alignment.Center) {
                    Avatar(person?.name ?: "", person?.hue ?: 0, person?.photo ?: "", 104.dp)
                }
            }
            Spacer(Modifier.height(10.dp))
            Txt(person?.name ?: "", P.type.title, align = TextAlign.Center, modifier = Modifier.padding(horizontal = 24.dp))
            Txt("@" + (person?.handle ?: ""), P.type.callout, color = c.mutedForeground)
            Txt(if (person?.online == true) "online" else When.lastSeen(person?.lastSeen), P.type.caption.copy(fontSize = 12.5.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.Normal), color = c.mutedForeground)
            Spacer(Modifier.height(26.dp))
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Action(Lucide.phone, "Audio") { app.parley.android.calls.CallPermissions.ask(false) { ok -> if (ok) app.parley.android.calls.Calls.start(userId, false) } }
                Action(Lucide.video, "Video") { app.parley.android.calls.CallPermissions.ask(true) { ok -> if (ok) app.parley.android.calls.Calls.start(userId, true) } }
                Action(Lucide.messageCircle, "Message") { chat?.let { nav.toThread(it.id) } ?: scopeOpen(nav, userId) }
                Action(Lucide.search, "Search") { chat?.let { nav.toThread(it.id, find = true) } }
            }
            Spacer(Modifier.height(8.dp))
            if (chat != null) {
                Group {
                    SettingRow(Lucide.image, "Media, links and docs", value = if (shared > 0) shared.toString() else "None") { nav.push(Route.SharedMedia(chat.id)) }
                    SettingRow(Lucide.star, "Starred messages", value = if (starred > 0) starred.toString() else "None", last = true) { nav.push(Route.Starred(chat.id)) }
                }
                SectionLabel("Chat settings", Modifier.fillMaxWidth())
                Group {
                    app.parley.android.ui.settings.ToggleRow("Favourite", null, chat.favorite, icon = Lucide.heart) { on -> repo.scope.launch { try { repo.engine.setFavorite(chat.id, on) } catch (e: Exception) { app.parley.android.ui.components.Toasts.show("That couldn't be changed.") } } }
                    app.parley.android.ui.settings.ToggleRow("Mute notifications", null, chat.muted, icon = Lucide.bell) { on -> repo.engine.setChat(chat.id, null, null, on) }
                    SettingRow(Lucide.clock, "Disappearing messages", if (chat.disappearing == "off") "Off" else "Messages go after ${timerLabel(chat.disappearing).lowercase()}", last = true) { nav.push(Route.Timer(chat.id)) }
                }
                SectionLabel("Privacy and security", Modifier.fillMaxWidth())
                Group {
                    SettingRow(Lucide.lock, "Encryption", "Messages and calls are end-to-end encrypted. Tap to check.") { nav.push(Route.SafetyNumber(userId)) }
                    SettingRow(Lucide.lockKeyhole, if (chat.locked) "Unlock chat" else "Chat lock", if (chat.locked) null else "Hide it behind your PIN", last = true) { nav.push(Route.LockChat(chat.id, !chat.locked)) }
                }
            }
            if (person != null && !person.isMe) {
                Group {
                    SettingRow(Lucide.ban, if (blocked) "Unblock $first" else "Block $first", danger = !blocked) { app.parley.android.ui.chats.askBlock(userId, person.name, !blocked) }
                    if (chat != null) SettingRow(Lucide.flag, "Report contact", danger = true) { nav.push(Route.Report(chat.id)) }
                    if (chat != null) SettingRow(Lucide.eraser, "Clear chat", danger = true) { app.parley.android.ui.chats.askClear(chat.id) }
                    if (chat != null) SettingRow(Lucide.trash, "Delete chat", danger = true, last = true) { app.parley.android.ui.chats.askDelete(chat, nav) }
                }
            }
        }
    }
}

private fun scopeOpen(nav: Navigator, userId: String) {
    val repo = ParleyApp.instance.repo
    repo.scope.launch {
        val id = repo.openDirect(userId) ?: return@launch
        kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Main) { nav.toThread(id) }
    }
}

private fun androidx.compose.ui.graphics.Color.compositeOverCompat(under: androidx.compose.ui.graphics.Color) = this.compositeOver(under)

/** A person's safety number, to compare with them in person (the website's Encryption sheet). */
@Composable
fun SafetyNumberScreen(nav: Navigator, userId: String) {
    val repo = ParleyApp.instance.repo
    val person = remember(userId) { repo.person(userId) }
    var safety by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(userId) { safety = try { repo.engine.safetyNumber(listOf(userId)) } catch (e: Exception) { null } }
    SettingsPage(nav, "Encryption") {
        Group {
            Column(Modifier.padding(18.dp)) {
                Txt("Safety number", P.type.headline)
                Spacer(Modifier.height(10.dp))
                val s = safety
                Txt(
                    if (s == null) "Working out the number…" else s.chunked(5).chunked(4).joinToString("\n") { it.joinToString("  ") },
                    P.type.callout.copy(fontFamily = FontFamily.Monospace, fontSize = 16.sp, lineHeight = 26.sp),
                )
                Spacer(Modifier.height(10.dp))
                Txt("Compare these numbers with ${person?.name?.substringBefore(' ') ?: "them"} on their phone. If they match, only the two of you can read this chat.", P.type.subhead, color = P.colors.mutedForeground)
            }
        }
    }
}

@Composable
private fun androidx.compose.foundation.layout.RowScope.Action(icon: LineIcon, label: String, onClick: () -> Unit) {
    Column(
        Modifier.weight(1f).height(72.dp).press(scaleTo = 0.95f, onClick = onClick).glass(P.colors, androidx.compose.foundation.shape.RoundedCornerShape(20.dp)),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Icon(icon, P.colors.foreground, size = 22.dp, stroke = 1.8f)
        Spacer(Modifier.height(6.dp))
        Txt(label, P.type.footnote, weight = androidx.compose.ui.text.font.FontWeight.Medium)
    }
}

@Composable
fun InfoScreen(nav: Navigator, title: String, body: String) {
    Column(Modifier.fillMaxSize().background(P.colors.background)) {
        BackHeader(title, onBack = { nav.pop() })
        Card(Modifier.padding(16.dp)) { Txt(body, P.type.callout, modifier = Modifier.padding(18.dp)) }
    }
}
