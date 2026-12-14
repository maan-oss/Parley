package app.parley.android.ui.settings

import androidx.compose.ui.graphics.compositeOver
import androidx.compose.foundation.layout.size
import androidx.compose.ui.draw.clip
import app.parley.android.ui.components.GroupTitle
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
import androidx.compose.ui.draw.drawBehind
import app.parley.android.data.t
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.foundation.layout.offset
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
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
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
    TitledList(t("settings.title"), bottom = TabBarClearance) {
        // Who is signed in, at a glance (settings.tsx): p 20, the picture at 76, the name 18, the about line 14, the handle 13.
        item(key = "me") {
            Card(Modifier.padding(horizontal = 16.dp)) { Column {
                Row(Modifier.fillMaxWidth().press(scaleTo = 0.98f) { nav.push(Route.Account) }.padding(20.dp), verticalAlignment = Alignment.CenterVertically) {
                    Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 76.dp)
                    Spacer(Modifier.width(16.dp))
                    Column(Modifier.weight(1f)) {
                        Txt(me?.name ?: "", P.type.headline.copy(fontSize = 18.sp, lineHeight = 22.5.sp, letterSpacing = 0.sp), weight = FontWeight.SemiBold, maxLines = 1)
                        Spacer(Modifier.height(4.dp))
                        Txt(me?.about?.ifEmpty { null } ?: t("settings.home.aboutEmpty"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 21.sp), color = P.colors.mutedForeground, maxLines = 1)
                        Spacer(Modifier.height(2.dp))
                        Txt("@" + (me?.handle ?: ""), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = P.colors.mutedForeground, maxLines = 1)
                    }
                    // The QR code beside the name: your own code to share, and the camera to scan someone else's (qr-code.tsx).
                    Box(
                        Modifier.size(40.dp).offset(x = 4.dp).clip(androidx.compose.foundation.shape.CircleShape)
                            .semantics { contentDescription = t("settings.qr.open"); role = androidx.compose.ui.semantics.Role.Button }
                            .press(scaleTo = 0.92f) { app.parley.android.ui.chats.QrCodeSheet.open(nav) },
                        contentAlignment = Alignment.Center,
                    ) { Icon(Lucide.qrCode, P.colors.foreground, size = 24.dp, stroke = 1.7f) }
                }
                // Your other accounts on this phone, or adding one, without signing out of this one (accounts.tsx).
                AccountsCardRow()
            } }
        }
        // The website's Settings, in its order and words (components/parley/settings.tsx, SettingsHome).
        item(key = "main") {
            Spacer(Modifier.height(24.dp))
            // What sync keeps of the account: Plus (shown only to an account that has it: the phone apps never sell it), the
            // family link and the shop's profile. Read again whenever sync says the account changed.
            val singles = remember(me, app.parley.android.ui.settings.FamilyState.tick) {
                val plusOn = runCatching { repo.engine.single("plusOn") == "true" }.getOrDefault(false)
                val plus = runCatching { org.json.JSONObject(repo.engine.single("plus")) }.getOrNull()
                val business = runCatching { org.json.JSONObject(repo.engine.single("me")).optJSONObject("business") }.getOrNull()
                Triple(plusOn && plus?.optBoolean("plus") == true, familySubtitle(familyView()), business)
            }
            Group {
                SettingRow(Lucide.user, t("settings.section.account")) { nav.push(Route.Account) }
                if (singles.first) SettingRow(Lucide.sparkles, t("settings.section.plus"), sub = t("settings.plus.rowActive")) { nav.push(Route.Plus) }
                SettingRow(Lucide.lock, t("settings.section.privacy")) { nav.push(Route.Privacy) }
                SettingRow(Lucide.shieldCheck, t("settings.section.safety")) { nav.push(Route.Safety) }
                SettingRow(Lucide.compass, t("meet.section.title")) { app.parley.android.ui.Tabs.asked = app.parley.android.ui.Tab.Connect }
                SettingRow(Lucide.shieldHouse, t("settings.section.family"), sub = singles.second, last = true) { nav.push(Route.Family) }
            }
            // Business tools: free for every shop, so it sits with the account rows rather than behind a separate app.
            Group {
                val b = singles.third
                SettingRow(Lucide.store, t("settings.section.business"), sub = b?.let { t("settings.home.businessOn", "category" to t("settings.business.category.${it.optString("category")}")) }, last = true) { nav.push(Route.Business) }
            }
        }
        item(key = "chats") {
            Group {
                SettingRow(Lucide.messageCircle, t("settings.section.chats")) { nav.push(Route.ChatSettings) }
                SettingRow(Lucide.bell, t("settings.section.notifications")) { nav.push(Route.Notifications) }
                SettingRow(Lucide.database, t("settings.section.storage"), last = true) { nav.push(Route.YourData) }
            }
        }
        item(key = "look") {
            Group { SettingRow(Lucide.palette, t("settings.section.appearance"), last = true) { nav.push(Route.Appearance) } }
        }
        item(key = "help") {
            Group {
                SettingRow(Lucide.circleHelp, t("settings.section.help")) { nav.push(Route.Help) }
                SettingRow(Lucide.smartphone, t("settings.section.devices")) { nav.push(Route.Devices) }
                SettingRow(Lucide.userPlus, t("settings.home.invite"), chevron = false, last = true) { app.parley.android.ui.chats.InviteSheet.open() }
            }
        }
        item(key = "out") {
            Group {
                SettingRow(Lucide.logOut, t("settings.home.signOut"), danger = true, last = true) {
                    app.parley.android.ui.components.Confirm.show(t("settings.home.signOutTitle"), t("settings.home.signOutBody"), t("settings.home.signOutAction"), danger = true) {
                        scope.launch {
                            repo.signOut()
                            // With other accounts on this phone, the app goes on in the next one (accounts.tsx signOutHere).
                            app.parley.android.MainActivity.current?.let { app.parley.android.data.Accounts.afterSignOut(it) }
                        }
                    }
                }
            }
        }
    }
}

private const val ENCRYPTION = "Every message, reaction and call key is sealed on this phone before it leaves, with Olm and Megolm (the double ratchet), and sealed again with ML-KEM-1024, so it stays closed even to a future quantum computer. Parley's servers carry only sealed copies. This app's encryption is the same Rust code the website uses, compiled for the phone."

private fun deviceText(id: String?) = "This phone is a device of its own on your account, with its own keys.\n\nDevice: ${id ?: "setting up"}\n\nMessages sent before this device existed are sealed to your other devices. Open Parley on one of them to share them here."

@Composable
fun Group(content: @Composable () -> Unit) {
    // ui.tsx Group: a card of rows, 24 under it (mb-6).
    Card(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp)) { Column { content() } }
}

@Composable
fun SettingRow(icon: LineIcon, title: String, sub: String? = null, danger: Boolean = false, last: Boolean = false, value: String? = null, chevron: Boolean = true, trailingButton: Pair<String, () -> Unit>? = null, trailing: (@Composable () -> Unit)? = null, subLines: Int = 2, titleColor: androidx.compose.ui.graphics.Color? = null, onClick: () -> Unit) {
    val c = P.colors
    Column {
        // ui.tsx Row: at least 60 high, px 16, py 12, 14 between its parts; the icon 22 in a 24 x 36 box; the words 15.5 medium.
        // The line between rows takes no room (globals.css inset-rows: a 1 px rule at foreground 7%, from the words' start).
        val rule = c.foreground.copy(alpha = 0.07f)
        Row(
            Modifier.fillMaxWidth().heightIn(min = 60.dp)
                .then(if (last) Modifier else Modifier.drawBehind { drawLine(rule, androidx.compose.ui.geometry.Offset(54.dp.toPx(), size.height - 0.5.dp.toPx()), androidx.compose.ui.geometry.Offset(size.width, size.height - 0.5.dp.toPx()), 1.dp.toPx()) })
                .press(scaleTo = 0.985f, onClick = onClick).padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Box(Modifier.width(24.dp).height(36.dp), contentAlignment = Alignment.Center) { Icon(icon, if (danger) c.danger else c.foreground, size = 22.dp, stroke = 1.8f) }
            Column(Modifier.weight(1f)) {
                Txt(title, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), color = titleColor ?: if (danger) c.danger else c.foreground)
                if (sub != null) Txt(sub, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, maxLines = subLines, modifier = Modifier.padding(top = 2.dp))
            }
            if (value != null) Txt(value, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 21.sp), color = c.mutedForeground)
            if (trailingButton != null) app.parley.android.ui.components.Button(trailingButton.first, small = true, onClick = trailingButton.second)
            trailing?.invoke()
            if (chevron && !danger && trailingButton == null && trailing == null) Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.6f), Modifier.offset(x = 4.dp), size = 18.dp)
        }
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
                GroupTitle("Chat settings", Modifier.fillMaxWidth())
                Group {
                    app.parley.android.ui.settings.ToggleRow("Favourite", null, chat.favorite, icon = Lucide.heart) { on -> repo.scope.launch { try { repo.engine.setFavorite(chat.id, on) } catch (e: Exception) { app.parley.android.ui.components.Toasts.show("That couldn't be changed.") } } }
                    app.parley.android.ui.settings.ToggleRow("Mute notifications", null, chat.muted, icon = Lucide.bell) { on -> repo.engine.setChat(chat.id, null, null, on) }
                    SettingRow(Lucide.clock, "Disappearing messages", if (chat.disappearing == "off") "Off" else "Messages go after ${timerLabel(chat.disappearing).lowercase()}", last = true) { nav.push(Route.Timer(chat.id)) }
                }
                GroupTitle("Privacy and security", Modifier.fillMaxWidth())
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
