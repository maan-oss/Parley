package app.parley.android.ui.settings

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
                    Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 72.dp)
                    Spacer(Modifier.width(16.dp))
                    Column(Modifier.weight(1f)) {
                        Txt(me?.name ?: "", P.type.title, maxLines = 1)
                        Txt(me?.about?.ifEmpty { "Add an about line" } ?: "", P.type.subhead, color = P.colors.mutedForeground, maxLines = 1)
                        Txt("@" + (me?.handle ?: ""), P.type.subhead, color = P.colors.mutedForeground, maxLines = 1)
                    }
                    Icon(Lucide.qrCode, P.colors.foreground, size = 22.dp)
                }
            }
        }
        item(key = "starred") {
            Group { SettingRow(Lucide.star, "Starred messages", last = true) { nav.push(Route.Starred(null)) } }
        }
        item(key = "main") {
            Group {
                SettingRow(Lucide.user, "Account") { nav.push(Route.Account) }
                SettingRow(Lucide.sparkles, "Parley Plus", "Manage it on the web for now") { nav.push(Route.Info("Parley Plus", "Parley Plus works in this app too. Buying and managing it comes to the native app next; for now it's under Settings on parleymessenger.com.")) }
                SettingRow(Lucide.lock, "Privacy") { nav.push(Route.Privacy) }
                SettingRow(Lucide.messageCircle, "Chats") { nav.push(Route.ChatSettings) }
                SettingRow(Lucide.bell, "Notifications", last = true) { nav.push(Route.Notifications) }
            }
        }
        item(key = "device") {
            Group {
                SettingRow(Lucide.smartphone, "This device", if (online) "Connected" else "Connecting…") { nav.push(Route.Info("This device", deviceText(repo.engine.deviceId()))) }
                SettingRow(Lucide.circleQuestionMark, "Help", last = true) { nav.push(Route.Info("Help", "Questions or something not working? Tell us from Settings, Help on parleymessenger.com.")) }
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
    Card(Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) { Column { content() } }
}

@Composable
fun SettingRow(icon: LineIcon, title: String, sub: String? = null, danger: Boolean = false, last: Boolean = false, onClick: () -> Unit) {
    val c = P.colors
    Column {
        Row(Modifier.fillMaxWidth().press(scaleTo = 0.985f, onClick = onClick).padding(horizontal = 16.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, if (danger) c.destructive else c.foreground, size = 22.dp)
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) {
                Txt(title, P.type.bodyMedium, color = if (danger) c.destructive else c.foreground)
                if (sub != null) Txt(sub, P.type.footnote, color = c.mutedForeground)
            }
            if (!danger) Icon(Lucide.chevronRight, c.mutedForeground, size = 18.dp)
        }
        if (!last) Divider(start = 52.dp)
    }
}

@Composable
fun PersonScreen(nav: Navigator, userId: String) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val person = remember(chats, userId) { repo.person(userId) }
    var safety by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(userId) { safety = try { repo.engine.safetyNumber(listOf(userId)) } catch (e: Exception) { null } }
    val chat = chats.firstOrNull { it.otherId == userId }
    Column(Modifier.fillMaxSize().background(P.colors.background)) {
        BackHeader("", onBack = { nav.pop() })
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).navigationBarsPadding().padding(bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Avatar(person?.name ?: "", person?.hue ?: 0, person?.photo ?: "", 120.dp)
            Spacer(Modifier.height(14.dp))
            Txt(person?.name ?: "", P.type.title)
            Txt(
                "@" + (person?.handle ?: "") + "  " + if (person?.online == true) "online" else When.lastSeen(person?.lastSeen),
                P.type.subhead,
                color = P.colors.mutedForeground,
            )
            Spacer(Modifier.height(18.dp))
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Action(Lucide.messageCircle, "Message") { chat?.let { nav.toThread(it.id) } }
                Action(Lucide.phone, "Voice") { app.parley.android.calls.CallPermissions.ask(false) { ok -> if (ok) app.parley.android.calls.Calls.start(userId, false) } }
                Action(Lucide.video, "Video") { app.parley.android.calls.CallPermissions.ask(true) { ok -> if (ok) app.parley.android.calls.Calls.start(userId, true) } }
                if (chat != null) Action(Lucide.search, "Search") { nav.toThread(chat.id, find = true) }
            }
            if (chat != null) {
                val shared by androidx.compose.runtime.produceState(0, chat.id, chat.lastAt) { value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.sharedCount(chat.id) } }
                Group {
                    SettingRow(Lucide.image, "Media, links and docs", if (shared > 0) shared.toString() else "None yet") { nav.push(Route.SharedMedia(chat.id)) }
                    SettingRow(Lucide.star, "Starred messages") { nav.push(Route.Starred(chat.id)) }
                    SettingRow(Lucide.clock, "Disappearing messages", timerLabel(chat.disappearing)) { nav.push(Route.Timer(chat.id)) }
                    SettingRow(Lucide.lockKeyhole, if (chat.locked) "Unlock chat" else "Lock chat", if (chat.locked) null else "Hide it behind your PIN", last = true) { nav.push(Route.LockChat(chat.id, !chat.locked)) }
                }
            }
            if (!person?.about.isNullOrEmpty()) {
                Group { Txt(person!!.about, P.type.body, modifier = Modifier.padding(16.dp)) }
            }
            Group {
                Column(Modifier.padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Lucide.lock, P.colors.foreground, size = 20.dp)
                        Spacer(Modifier.width(10.dp))
                        Txt("Safety number", P.type.bodyMedium)
                    }
                    Spacer(Modifier.height(10.dp))
                    val s = safety
                    Txt(
                        if (s == null) "Working it out…" else s.chunked(5).chunked(4).joinToString("\n") { it.joinToString("  ") },
                        P.type.callout.copy(fontFamily = FontFamily.Monospace, fontSize = 15.sp, lineHeight = 24.sp),
                        color = P.colors.foreground,
                    )
                    Spacer(Modifier.height(8.dp))
                    Txt("Compare these numbers with ${person?.name?.substringBefore(' ') ?: "them"} in person. If they match, your chat is sealed between your devices and theirs.", P.type.footnote, color = P.colors.mutedForeground)
                }
            }
            if (person != null && !person.isMe) {
                val first = person.name.substringBefore(' ').ifEmpty { person.name }
                val blocked = chat?.blocked ?: (userId in remember(chats) { repo.engine.blocked() })
                Group {
                    if (chat != null) SettingRow(Lucide.eraser, "Clear chat", danger = true) { app.parley.android.ui.chats.askClear(chat.id) }
                    SettingRow(Lucide.ban, if (blocked) "Unblock $first" else "Block $first", danger = !blocked) { app.parley.android.ui.chats.askBlock(userId, person.name, !blocked) }
                    if (chat != null) SettingRow(Lucide.flag, "Report $first", danger = true) { nav.push(Route.Report(chat.id)) }
                    if (chat != null) SettingRow(Lucide.trash, "Delete chat", danger = true, last = true) { app.parley.android.ui.chats.askDelete(chat, nav) }
                }
            }
        }
    }
}

@Composable
private fun androidx.compose.foundation.layout.RowScope.Action(icon: LineIcon, label: String, onClick: () -> Unit) {
    Column(Modifier.weight(1f).press(scaleTo = 0.95f, onClick = onClick).padding(vertical = 4.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.fillMaxWidth().height(58.dp).background(P.colors.card, androidx.compose.foundation.shape.RoundedCornerShape(18.dp)), contentAlignment = Alignment.Center) {
            Icon(icon, P.colors.foreground, size = 22.dp)
        }
        Spacer(Modifier.height(6.dp))
        Txt(label, P.type.footnote)
    }
}

@Composable
fun InfoScreen(nav: Navigator, title: String, body: String) {
    Column(Modifier.fillMaxSize().background(P.colors.background)) {
        BackHeader(title, onBack = { nav.pop() })
        Card(Modifier.padding(16.dp)) { Txt(body, P.type.callout, modifier = Modifier.padding(18.dp)) }
    }
}
