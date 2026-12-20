package app.parley.android.ui.settings

import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.ui.graphics.Color
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.layout.widthIn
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
                if (singles.first) SettingRow(Lucide.gem, t("settings.section.plus"), sub = t("settings.plus.rowActive")) { nav.push(Route.Plus) }
                SettingRow(Lucide.lock, t("settings.section.privacy")) { nav.push(Route.Privacy) }
                SettingRow(Lucide.shieldCheck, t("settings.section.safety")) { nav.push(Route.Safety) }
                SettingRow(Lucide.compass, t("meet.section.title")) { app.parley.android.ui.connect.meetSettingsSheet() }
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
                SettingRow(Lucide.logOut, t("settings.home.signOut"), danger = true) {
                    app.parley.android.ui.components.Confirm.show(t("settings.home.signOutTitle"), t("settings.home.signOutBody"), t("settings.home.signOutAction"), danger = true) {
                        scope.launch {
                            repo.signOut()
                            // With other accounts on this phone, the app goes on in the next one (accounts.tsx signOutHere).
                            app.parley.android.MainActivity.current?.let { app.parley.android.data.Accounts.afterSignOut(it) }
                        }
                    }
                }
                // Where people look for it (WhatsApp keeps it in Account; Settings' foot is where it's found first): the same sheet as
                // Account's own row, which asks for the password and says what goes.
                SettingRow(Lucide.trash, t("settings.deleteAccount.row"), danger = true, chevron = false, last = true) { askDeleteAccount() }
            }
        }
    }
}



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
        app.parley.android.ui.components.BackHeader(t("info.contactInfo"), onBack = { nav.pop() })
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
                Action(Lucide.phone, t("settings.autoDownload.audio")) { app.parley.android.calls.CallPermissions.ask(false) { ok -> if (ok) app.parley.android.calls.Calls.start(userId, false) } }
                Action(Lucide.video, t("calls.video")) { app.parley.android.calls.CallPermissions.ask(true) { ok -> if (ok) app.parley.android.calls.Calls.start(userId, true) } }
                Action(Lucide.messageCircle, t("calls.incoming.message")) { chat?.let { nav.toThread(it.id) } ?: scopeOpen(nav, userId) }
                Action(Lucide.search, t("common.search")) { chat?.let { nav.toThread(it.id, find = true) } }
            }
            Spacer(Modifier.height(8.dp))
            if (chat != null) {
                Group {
                    SettingRow(Lucide.image, t("info.media.title"), value = if (shared > 0) shared.toString() else t("settings.storage.none")) { nav.push(Route.SharedMedia(chat.id)) }
                    SettingRow(Lucide.star, t("chats.starred"), value = if (starred > 0) starred.toString() else t("settings.storage.none"), last = true) { nav.push(Route.Starred(chat.id)) }
                }
                GroupTitle(t("chats.menu.settings"), Modifier.fillMaxWidth())
                Group {
                    app.parley.android.ui.settings.ToggleRow(t("chats.favorites.rowTitle"), null, chat.favorite, icon = Lucide.heart) { on -> repo.scope.launch { try { repo.engine.setFavorite(chat.id, on) } catch (e: Exception) { app.parley.android.ui.components.Toasts.show(t("info.native.changeFailed")) } } }
                    app.parley.android.ui.settings.ToggleRow(t("info.mute.title"), null, chat.muted, icon = Lucide.bell) { on -> repo.engine.setChat(chat.id, null, null, on) }
                    SettingRow(Lucide.clock, t("thread.disappearing.title"), if (chat.disappearing == "off") t("settings.chatBackup.rowOff") else t("info.disappearing.rowOn", "length" to timerLabel(chat.disappearing).lowercase()), last = true) { nav.push(Route.Timer(chat.id)) }
                }
                GroupTitle(t("info.section.privacy"), Modifier.fillMaxWidth())
                Group {
                    SettingRow(Lucide.lock, t("info.encryption.title"), t("thread.intro.sealed")) { nav.push(Route.SafetyNumber(userId)) }
                    SettingRow(Lucide.lockKeyhole, if (chat.locked) t("info.lock.unlockAction") else t("info.lock.title"), if (chat.locked) null else t("info.native.lockHint"), last = true) { nav.push(Route.LockChat(chat.id, !chat.locked)) }
                }
            }
            if (person != null && !person.isMe) {
                Group {
                    SettingRow(Lucide.ban, if (blocked) t("info.block.unblockName", "name" to first) else t("info.block.blockName", "name" to first), danger = !blocked) { app.parley.android.ui.chats.askBlock(userId, person.name, !blocked) }
                    if (chat != null) SettingRow(Lucide.flag, t("info.report.contact"), danger = true) { nav.push(Route.Report(chat.id)) }
                    if (chat != null) SettingRow(Lucide.eraser, t("assistant.chatClear"), danger = true) { app.parley.android.ui.chats.askClear(chat.id) }
                    if (chat != null) SettingRow(Lucide.trash, t("chats.row.delete"), danger = true, last = true) { app.parley.android.ui.chats.askDelete(chat, nav) }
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

/** Safety numbers this phone has checked with each person (safety-number.tsx setVerified): kept on this phone alone. */
object Verified {
    private val prefs get() = ParleyApp.instance.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE)
    val tick = androidx.compose.runtime.mutableIntStateOf(0)
    fun of(userId: String): String? = prefs.getString("verified:$userId", null)
    fun set(userId: String, digits: String?) {
        prefs.edit().apply { if (digits == null) remove("verified:$userId") else putString("verified:$userId", digits) }.apply()
        tick.intValue++
    }
    /** What a safety number's QR code holds (lib/e2e/key-notices.ts safetyQr): the same on both phones for the same two. */
    fun qr(digits: String) = "parley-safety:1:$digits"
    fun fromQr(text: String): String? = text.trim().removePrefix("parley-safety:1:").takeIf { text.trim().startsWith("parley-safety:1:") && Regex("^\\d{60}$").matches(it) }
}

/**
 * A person's safety number, as WhatsApp's Verify security code lays it out on the iPhone: the code on a white plate in the
 * middle (cameras read dark on light best, whatever the theme), the sixty digits under it in three lines to read out or compare,
 * a line on what it's for, then Scan code to point the camera at theirs. What the code holds is only the number (nothing about
 * either account), so showing it to someone gives nothing away. A match marks them verified on this phone, shown as a quiet
 * badge at the top; marking by hand, after comparing the digits, is a plain line under the button, as Signal has it.
 */
@Composable
fun SafetyNumberScreen(nav: Navigator, userId: String) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val person = remember(userId) { repo.person(userId) }
    val first = person?.name?.substringBefore(' ').orEmpty()
    var safety by remember { mutableStateOf<String?>(null) }
    var failed by remember { mutableStateOf(false) }
    LaunchedEffect(userId) { safety = try { kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.safetyNumber(listOf(userId)) } } catch (e: Exception) { failed = true; null } }
    val digits = safety?.filter(Char::isDigit)
    @Suppress("UNUSED_VARIABLE") val tick = Verified.tick.intValue
    val verified = digits != null && Verified.of(userId) == digits
    var result by remember { mutableStateOf<Boolean?>(null) }
    var reading by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val context = androidx.compose.ui.platform.LocalContext.current
    val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
    fun check(bmp: android.graphics.Bitmap?) {
        if (bmp == null || digits == null) return
        reading = true
        scope.launch {
            val text = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { app.parley.android.ui.chats.QrCodeSheet.decodeQr(bmp) }
            reading = false
            val theirs = text?.let { Verified.fromQr(it) }
            result = theirs == digits
            feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress)
            if (theirs == digits) Verified.set(userId, digits)
        }
    }
    val camera = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.TakePicturePreview()) { check(it) }
    val photo = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) scope.launch {
            val bmp = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { context.contentResolver.openInputStream(uri)?.use { android.graphics.BitmapFactory.decodeStream(it) } }.getOrNull() }
            check(bmp)
        }
    }
    SettingsPage(nav, t("info.encryption.title")) {
        Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            // Whose number it is, and whether it has been checked here.
            app.parley.android.ui.components.Avatar(person?.name ?: "", person?.hue ?: 0, person?.photo ?: "", 56.dp)
            Txt(person?.name.orEmpty(), P.type.headline.copy(fontSize = 18.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 10.dp), maxLines = 1)
            androidx.compose.animation.AnimatedVisibility(verified) {
                Row(Modifier.padding(top = 8.dp).clip(androidx.compose.foundation.shape.CircleShape).background(c.foreground.copy(alpha = 0.07f)).padding(start = 8.dp, end = 12.dp, top = 5.dp, bottom = 5.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Icon(Lucide.badgeCheck, c.foreground, size = 16.dp, stroke = 2f)
                    Txt(t("info.encryption.verified"), P.type.footnote.copy(fontSize = 13.sp), weight = FontWeight.SemiBold)
                }
            }
            Spacer(Modifier.height(22.dp))
            // The code: the white plate whatever the theme, as large as the screen allows.
            Box(Modifier.fillMaxWidth().widthIn(max = 280.dp).aspectRatio(1f).clip(RoundedCornerShape(28.dp)).background(Color(0xFFFBF8F2)).padding(18.dp), contentAlignment = Alignment.Center) {
                if (digits == null) Txt(if (failed) t("info.encryption.failed") else t("info.encryption.working"), P.type.subhead, color = Color(0xFF6B655A), align = androidx.compose.ui.text.style.TextAlign.Center)
                else app.parley.android.ui.components.QrPlate(Verified.qr(digits), Modifier.fillMaxSize().semantics { contentDescription = t("info.encryption.qrLabel", "name" to first) })
            }
            // The digits, twelve groups of five in three lines, to compare or read aloud.
            if (digits != null) Txt(
                digits.chunked(5).chunked(4).joinToString("\n") { it.joinToString("   ") },
                P.type.callout.copy(fontFamily = FontFamily.Monospace, fontSize = 17.sp, lineHeight = 28.sp, letterSpacing = 0.5.sp),
                align = androidx.compose.ui.text.style.TextAlign.Center,
                modifier = Modifier.padding(top = 20.dp).clip(RoundedCornerShape(14.dp)).press(scaleTo = 0.98f) {
                    context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("safety", digits))
                    app.parley.android.ui.components.Toasts.show(t("common.copied"))
                }.padding(horizontal = 10.dp, vertical = 6.dp),
            )
            Txt(t("info.encryption.explainScan", "name" to first), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 20.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.padding(top = 14.dp))
            // A scan's answer, in place of nothing until there is one.
            androidx.compose.animation.AnimatedVisibility(result != null) {
                val r = result == true
                Row(Modifier.padding(top = 18.dp).fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(if (r) c.foreground.copy(alpha = 0.06f) else c.danger.copy(alpha = 0.1f)).padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Icon(if (r) Lucide.shieldCheck else Lucide.shieldAlert, if (r) c.foreground else c.danger, size = 26.dp, stroke = 1.8f)
                    Column(Modifier.weight(1f)) {
                        Txt(t(if (r) "info.encryption.scan.match" else "info.encryption.scan.mismatch"), P.type.bodyMedium.copy(fontSize = 15.sp), weight = FontWeight.SemiBold, color = if (r) c.foreground else c.danger)
                        Txt(t(if (r) "info.encryption.scan.matchBody" else "info.encryption.scan.mismatchBody", "name" to first), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground)
                    }
                }
            }
            Spacer(Modifier.height(24.dp))
            app.parley.android.ui.components.PrimaryButton(if (result == null) t("info.encryption.scanCode") else t("info.encryption.scanAgain"), Modifier.fillMaxWidth(), busy = reading, enabled = digits != null) { result = null; camera.launch(null) }
            Row(Modifier.padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Txt(t("settings.qr.fromPhoto"), P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.Medium, modifier = Modifier.clip(RoundedCornerShape(10.dp)).press(scaleTo = 0.97f) {
                    photo.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageOnly))
                }.padding(horizontal = 10.dp, vertical = 10.dp))
                if (digits != null) Txt(if (verified) t("info.encryption.unverify") else t("info.encryption.markVerified"), P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.Medium, color = if (verified) c.mutedForeground else c.foreground, modifier = Modifier.clip(RoundedCornerShape(10.dp)).press(scaleTo = 0.97f) {
                    Verified.set(userId, if (verified) null else digits)
                }.padding(horizontal = 10.dp, vertical = 10.dp))
            }
            Spacer(Modifier.height(24.dp))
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
