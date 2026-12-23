package app.parley.android.ui.settings

import androidx.compose.ui.semantics.selected
import androidx.compose.ui.unit.sp
import androidx.compose.ui.unit.IntOffset
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.glass
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.draw.drawBehind
import app.parley.android.data.t
import androidx.lifecycle.repeatOnLifecycle
import app.parley.android.ui.components.softShadow
import androidx.compose.foundation.layout.heightIn
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.components.ActionSheet
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.BackHeader
import app.parley.android.ui.components.Divider
import app.parley.android.ui.components.Field
import app.parley.android.ui.components.Overlays
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.SheetAction
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream

// ----- Pieces the settings screens share -----

/** A page of settings: a back arrow with the title beside it, then the groups, scrolling under it. */
@Composable
fun SettingsPage(nav: Navigator, title: String, content: @Composable () -> Unit) {
    val scroll = rememberScrollState()
    // Scrolled, the page's name goes over onto a small pill in the middle of its row (morphTitle), as every tab's does.
    val morph = app.parley.android.ui.components.rememberTitleMorph(scroll)
    app.parley.android.ui.components.PillPage(header = { BackHeader(title, onBack = { nav.pop() }, morph = { morph.value }) }) { top, fade ->
        Column(Modifier.fillMaxSize().then(fade).verticalScroll(scroll).navigationBarsPadding().imePadding().padding(top = top + 4.dp, bottom = 28.dp)) { content() }
    }
}

/** An on/off switch: the app's one (GlassControls.kt). With no [onChange] it only shows `on`, crossing over as that changes. */
@Composable
fun Toggle(on: Boolean, modifier: Modifier = Modifier, onChange: ((Boolean) -> Unit)? = null) = app.parley.android.ui.components.GlassSwitch(on, onChange, modifier)

/** A setting that is on or off (ui.tsx Row with a Switch at its end): the whole row flips it. */
@Composable
fun ToggleRow(title: String, sub: String? = null, on: Boolean, last: Boolean = false, icon: app.parley.android.ui.icons.LineIcon? = null, enabled: Boolean = true, onChange: (Boolean) -> Unit) {
    val c = P.colors
    val rule = c.foreground.copy(alpha = 0.07f)
    val start = if (icon != null) 54.dp else 16.dp
    Row(
        Modifier.fillMaxWidth().semantics {
            role = Role.Switch
            stateDescription = if (on) "On" else t("settings.chatBackup.rowOff")
        }.heightIn(min = 60.dp)
            .then(if (last) Modifier else Modifier.drawBehind { drawLine(rule, androidx.compose.ui.geometry.Offset(start.toPx(), size.height - 0.5.dp.toPx()), androidx.compose.ui.geometry.Offset(size.width, size.height - 0.5.dp.toPx()), 1.dp.toPx()) })
            .press(scaleTo = 0.99f, enabled = enabled) { onChange(!on) }.padding(horizontal = 16.dp, vertical = 12.dp)
            .graphicsLayer { alpha = if (enabled) 1f else 0.5f },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        if (icon != null) Box(Modifier.width(24.dp).height(36.dp), contentAlignment = Alignment.Center) { Icon(icon, c.foreground, size = 22.dp, stroke = 1.8f) }
        Column(Modifier.weight(1f)) {
            Txt(title, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp))
            if (sub != null) Txt(sub, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
        }
        Toggle(on, onChange = if (enabled) onChange else null)
    }
}

/** One of a few answers to a question: the chosen one carries a tick. */
@Composable
fun ChoiceRows(options: List<Pair<String, String>>, chosen: String, onChoose: (String) -> Unit) {
    val c = P.colors
    options.forEachIndexed { k, (value, label) ->
        Column {
            Row(
                Modifier.fillMaxWidth().semantics { role = Role.RadioButton; stateDescription = if (value == chosen) t("chats.group.selected") else "" }
                    .press(scaleTo = 0.99f) { if (value != chosen) onChoose(value) }.padding(horizontal = 16.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Txt(label, P.type.bodyMedium, modifier = Modifier.weight(1f))
                if (value == chosen) Icon(Lucide.check, c.foreground, size = 20.dp, stroke = 2.4f)
            }
            if (k < options.lastIndex) Divider(start = 16.dp)
        }
    }
}

private val VISIBILITY get() = listOf("everyone" to t("settings.visibility.everyone"), "contacts" to t("settings.visibility.contacts"), "nobody" to t("settings.visibility.nobody"))
private fun visibilityLabel(v: String) = VISIBILITY.firstOrNull { it.first == v }?.second ?: t("settings.visibility.contacts")

// ----- Profile -----

/** Your photo, name and about line, changed here. The photo and about line go sealed, for the people your choices let in. */
@Composable
fun ProfileScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val me by repo.me.collectAsStateWithLifecycle()
    var name by remember(me?.name) { mutableStateOf(me?.name ?: "") }
    var about by remember(me?.about) { mutableStateOf(me?.about ?: "") }
    var saving by remember { mutableStateOf(false) }
    var photoBusy by remember { mutableStateOf(false) }
    val changed = name.trim() != (me?.name ?: "") || about.trim() != (me?.about ?: "")
    val setPhoto = { bytes: ByteArray ->
        photoBusy = true
        scope.launch {
            val ok = repo.setPhoto(bytes)
            photoBusy = false
            if (!ok) Toasts.show(t("settings.native.photoFailed"))
        }
        Unit
    }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) scope.launch {
            val jpeg = withContext(Dispatchers.Default) { squarePhoto(context, uri) }
            if (jpeg == null) Toasts.show(t("errors.qr.photoUnreadable")) else setPhoto(jpeg)
        }
    }
    SettingsPage(nav, t("settings.family.parent.profileGroup")) {
        Column(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Box(
                Modifier.size(128.dp).semantics { contentDescription = t("media.photo.changeProfile"); role = Role.Button }.press(scaleTo = 0.96f) {
                    Overlays.show {
                        ActionSheet(
                            null,
                            listOfNotNull(
                                SheetAction(t("settings.native.choosePhoto"), Lucide.image) { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                                if (!me?.photo.isNullOrEmpty()) SheetAction(t("settings.wallpaper.remove"), Lucide.trash, danger = true) { setPhoto(ByteArray(0)) } else null,
                            ),
                        ) { Overlays.close() }
                    }
                },
            ) {
                Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 128.dp)
                Box(Modifier.align(Alignment.BottomEnd).size(38.dp).clip(CircleShape).background(P.colors.foreground).border(3.dp, P.colors.background, CircleShape), contentAlignment = Alignment.Center) {
                    if (photoBusy) Spinner(P.colors.background, 16.dp) else Icon(Lucide.camera, P.colors.background, size = 17.dp, stroke = 2f)
                }
            }
            Spacer(Modifier.height(8.dp))
            Txt("@" + (me?.handle ?: ""), P.type.subhead, color = P.colors.mutedForeground)
        }
        app.parley.android.ui.components.GroupTitle(t("settings.account.name"))
        Field(name, { if (it.length <= 40) name = it }, t("auth.field.name"), Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Next)
        app.parley.android.ui.components.GroupTitle(t("settings.account.about"))
        Field(about, { if (it.length <= 140) about = it }, "A line about you", Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Done)
        Txt(t("settings.profile.sealedNote"), P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 10.dp))
        if (changed) {
            PrimaryButton(t("common.save"), Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp), enabled = name.isNotBlank() && !saving, busy = saving) {
                saving = true
                scope.launch {
                    val ok = repo.setProfile(name.trim(), about.trim())
                    saving = false
                    if (!ok) Toasts.show(t("settings.native.profileFailed"))
                }
            }
        }
        Group {
            SettingRow(Lucide.atSign, t("settings.username.title"), "@" + (me?.handle ?: ""), last = true) { nav.push(Route.Username) }
        }
    }
}

/** A picked photo as a profile wants it: the middle square, 640 pixels, a JPEG of at most about 500 KB. */
private fun squarePhoto(context: android.content.Context, uri: Uri): ByteArray? = try {
    val src: Bitmap = if (Build.VERSION.SDK_INT >= 28) {
        ImageDecoder.decodeBitmap(ImageDecoder.createSource(context.contentResolver, uri)) { d, info, _ ->
            d.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
            val m = maxOf(info.size.width, info.size.height)
            if (m > 2048) d.setTargetSampleSize(m / 2048)
        }
    } else context.contentResolver.openInputStream(uri)!!.use { BitmapFactory.decodeStream(it) }
    val side = minOf(src.width, src.height)
    val sq = Bitmap.createBitmap(src, (src.width - side) / 2, (src.height - side) / 2, side, side)
    val out = Bitmap.createScaledBitmap(sq, 640, 640, true)
    var q = 88
    var bytes: ByteArray
    do {
        val b = ByteArrayOutputStream()
        out.compress(Bitmap.CompressFormat.JPEG, q, b)
        bytes = b.toByteArray()
        q -= 8
    } while (bytes.size > 500_000 && q > 40)
    bytes
} catch (e: Exception) {
    null
}

/** Your username: checked as you type, changed when it's free. */
@Composable
fun UsernameScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val me by repo.me.collectAsStateWithLifecycle()
    var handle by remember { mutableStateOf(me?.handle ?: "") }
    var note by remember { mutableStateOf<String?>(null) }
    var free by remember { mutableStateOf(false) }
    var saving by remember { mutableStateOf(false) }
    var next by remember { mutableStateOf<Long?>(null) }
    LaunchedEffect(Unit) {
        val s = repo.action("usernameStatus", "[]")
        next = s?.optLong("nextChangeAt")?.takeIf { it > System.currentTimeMillis() }
    }
    LaunchedEffect(handle) {
        free = false
        val h = handle.trim().lowercase()
        if (h == me?.handle) { note = null; return@LaunchedEffect }
        if (!Regex("^[a-z0-9]{3,24}$").matches(h)) { note = t("auth.field.usernameHint"); return@LaunchedEffect }
        delay(300)
        val taken = repo.engine.handleTaken(h)
        free = !taken
        note = if (taken) t("errors.auth.handleTaken") else t("settings.native.handleFree")
    }
    SettingsPage(nav, t("settings.username.title")) {
        app.parley.android.ui.components.GroupTitle(t("settings.username.title"))
        Field(handle, { handle = it.lowercase().filter { ch -> ch.isLetterOrDigit() || ch == '_' || ch == '.' }.take(30) }, "username", Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Done, lead = Lucide.atSign)
        note?.let { Txt(it, P.type.footnote, color = if (free) P.colors.foreground else P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp)) }
        next?.let { Txt(t("settings.username.wait", "date" to app.parley.android.data.Fmt.date(it)), P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp)) }
        Txt(t("settings.native.handleNote"), P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp))
        PrimaryButton(t("settings.username.change"), Modifier.fillMaxWidth().padding(16.dp), enabled = free && !saving, busy = saving) {
            saving = true
            scope.launch {
                val res = repo.action("changeUsername", JSONArray().put(handle.trim().lowercase()).toString())
                saving = false
                if (res?.optBoolean("ok") == true) nav.pop() else Toasts.show(app.parley.android.ui.settings.failText(res))
            }
        }
    }
}

// ----- Privacy, notifications, chats -----

@Composable
fun PrivacyScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    val shown = mapOf("everyone" to t("settings.visibility.everyone"), "contacts" to t("settings.visibility.contacts"), "nobody" to t("settings.visibility.nobody"))
    val strict = s.optBoolean("strictMode")
    val held = { go: () -> Unit -> { if (strict) app.parley.android.ui.components.Toasts.show(t("settings.strict.held")) else go() } }
    val set = { patch: JSONObject -> repo.changeSettings(patch) }
    // settings.tsx PrivacySection: strict mode, then what others see, messages, groups, calls, and who is blocked.
    SettingsPage(nav, t("settings.section.privacy")) {
        Column(Modifier.padding(horizontal = 16.dp)) {
            StrictCard(strict) { on -> if (on) askStrict(s) else { set(strictOff(s)); app.parley.android.ui.components.Toasts.show(t("settings.strict.turnedOff")) } }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.privacy.seen"))
        Group {
            SettingRow(Lucide.clock, t("settings.privacy.lastSeen"), shown[s.optString("lastSeen", "contacts")]) { held { pickVisibility(t("settings.privacy.lastSeen"), "lastSeen", s) }() }
            SettingRow(Lucide.circleUserRound, t("settings.privacy.photo"), shown[s.optString("photoVisibility", "contacts")]) { held { pickVisibility(t("settings.privacy.photo"), "photoVisibility", s) }() }
            SettingRow(Lucide.info, t("settings.privacy.about"), shown[s.optString("aboutVisibility", "contacts")]) { held { pickVisibility(t("settings.privacy.about"), "aboutVisibility", s) }() }
            // As Signal keeps it: the number proved at sign-up is never shown, and finds this account only when this is on.
            ToggleRow(t("settings.privacy.findByNumber"), t("settings.privacy.findByNumberSub"), on = s.optBoolean("findByNumber"), icon = Lucide.smartphone) { set(JSONObject().put("findByNumber", it)) }
            SettingRow(Lucide.circleDashed, t("status.privacy.title"), statusAudienceLabel(s), last = true) { pickStatusAudience(s) }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.privacy.messages"))
        Group {
            SettingRow(Lucide.lock, t("settings.privacy.messagesQuestion"), shown[s.optString("messagesFrom", "everyone")]) { held { pickVisibility(t("settings.privacy.messagesQuestion"), "messagesFrom", s) }() }
            ToggleRow(t("settings.privacy.readReceipts"), on = s.optBoolean("readReceipts", true), icon = Lucide.check) { set(JSONObject().put("readReceipts", it)) }
            ToggleRow(t("settings.privacy.typing"), on = s.optBoolean("typingIndicator", true), icon = Lucide.messageCircle, last = true) { set(JSONObject().put("typingIndicator", it)) }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.privacy.groups"))
        Group {
            SettingRow(Lucide.users, t("settings.privacy.groupsQuestion"), shown[s.optString("groupsAdd", "everyone")], last = true) { held { pickVisibility(t("settings.privacy.groupsQuestion"), "groupsAdd", s) }() }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.privacy.calls"))
        Group {
            val filtering = s.optString("callScreening").takeIf { it in setOf("never", "ask", "silence") } ?: if (s.optBoolean("silenceUnknownCalls")) "silence" else "never"
            val filterShown = mapOf("never" to t("settings.privacy.filterNever"), "ask" to t("settings.privacy.filterAsk"), "silence" to t("settings.privacy.silenceCalls"))
            SettingRow(Lucide.phoneOff, t("settings.privacy.callFiltering"), filterShown[filtering]) {
                held {
                    app.parley.android.ui.components.Sheets.show(t("settings.privacy.callFiltering")) { close ->
                        app.parley.android.ui.components.RadioCard(listOf("never", "ask", "silence").map { Triple(it, filterShown[it]!!, null) }, filtering) { v ->
                            set(JSONObject().put("callScreening", v).put("silenceUnknownCalls", v == "silence")); close()
                        }
                    }
                }()
            }
            ToggleRow(t("settings.privacy.protectIp"), on = s.optBoolean("protectCallIp"), icon = Lucide.shieldCheck, enabled = !strict) { set(JSONObject().put("protectCallIp", it)) }
            ToggleRow(t("settings.privacy.cameraEffects"), on = s.optBoolean("allowCameraEffects", true), icon = Lucide.wandSparkles) { set(JSONObject().put("allowCameraEffects", it)) }
            // Signal's screen security: no screenshots or screen recordings of Parley, and a blank card in recent apps.
            ToggleRow(t("settings.privacy.blockScreenshots"), on = s.optBoolean("blockScreenshots"), icon = Lucide.cameraOff, last = true) { set(JSONObject().put("blockScreenshots", it)) }
        }
        val blockedIds = remember(s) { repo.engine.blocked() }
        app.parley.android.ui.components.GroupTitle(if (blockedIds.isNotEmpty()) t("settings.privacy.blocked", "count" to blockedIds.size) else t("settings.privacy.blockedTitle"))
        Group {
            if (blockedIds.isEmpty()) SettingRow(Lucide.ban, t("settings.privacy.noneBlocked"), chevron = false, last = true) {}
            blockedIds.forEachIndexed { i, id ->
                val p = repo.person(id)
                val name = p?.name ?: t("settings.privacy.unknownPerson")
                Row(Modifier.fillMaxWidth().heightIn(min = 60.dp).padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                    app.parley.android.ui.components.Avatar(name, p?.hue ?: 0, p?.photo ?: "", 36.dp)
                    Spacer(Modifier.width(14.dp))
                    Txt(name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), maxLines = 1, modifier = Modifier.weight(1f))
                    app.parley.android.ui.components.Button(t("settings.privacy.unblock"), kind = app.parley.android.ui.components.ButtonKind.Glass, small = true) {
                        repo.scope.launch { runCatching { repo.engine.block(id, false) }; app.parley.android.ui.components.Toasts.show(t("settings.privacy.unblocked")) }
                    }
                }
                if (i < blockedIds.lastIndex) Divider(start = 66.dp)
            }
        }
    }
}

/** Everyone, my contacts or nobody, in a sheet (PickerSheet with Choices). */
private fun pickVisibility(title: String, key: String, s: JSONObject) {
    val repo = ParleyApp.instance.repo
    app.parley.android.ui.components.Sheets.show(title) { close ->
        app.parley.android.ui.components.RadioCard(listOf("everyone", "contacts", "nobody").map { Triple(it, t("settings.visibility.$it"), null) }, s.optString(key, "contacts")) { v ->
            repo.changeSettings(JSONObject().put(key, v)); close()
        }
    }
}

/** status-privacy.tsx: who sees your updates, in a few words ("My contacts", "Hidden from Cy", "Shared with 3 people"). */
/** A few people in words: one or two by first name ("Ana and Cy"), more as a count. */
internal fun peopleWords(list: List<String>): String {
    val repo = ParleyApp.instance.repo
    val names = list.mapNotNull { repo.person(it)?.name?.substringBefore(' ') }
    return if (list.size in 1..2 && names.size == list.size) app.parley.android.ui.chats.nameList(names) else t("status.privacy.people", "count" to list.size)
}

private fun statusAudienceLabel(s: JSONObject): String {
    val repo = ParleyApp.instance.repo
    fun ids(k: String) = s.optJSONArray(k)?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
    fun who(list: List<String>): String {
        val names = list.mapNotNull { repo.person(it)?.name?.substringBefore(' ') }
        return if (list.size in 1..2 && names.size == list.size) app.parley.android.ui.chats.nameList(names) else t("status.privacy.people", "count" to list.size)
    }
    return when (s.optString("statusAudience")) {
        "except" -> if (ids("statusExcept").isNotEmpty()) t("status.privacy.exceptSub", "who" to who(ids("statusExcept"))) else t("settings.visibility.contacts")
        "only" -> if (ids("statusOnly").isNotEmpty()) t("status.privacy.onlySub", "who" to who(ids("statusOnly"))) else t("status.privacy.onlyNone")
        else -> t("settings.visibility.contacts")
    }
}

/** status-privacy.tsx: My contacts, My contacts except…, or Only share with…, the last two with the people picked. */
internal fun pickStatusAudience(s: JSONObject) {
    val repo = ParleyApp.instance.repo
    fun ids(k: String) = s.optJSONArray(k)?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
    app.parley.android.ui.components.Sheets.show(t("status.privacy.title")) { close ->
        app.parley.android.ui.components.RadioCard(
            listOf(Triple("contacts", t("settings.visibility.contacts"), null), Triple("except", t("status.privacy.except"), null), Triple("only", t("status.privacy.only"), null)),
            s.optString("statusAudience", "contacts"),
        ) { v ->
            close()
            when (v) {
                "contacts" -> repo.changeSettings(JSONObject().put("statusAudience", "contacts"))
                "except" -> app.parley.android.ui.components.PersonPicker.showMany(t("status.privacy.hideFrom"), ids("statusExcept")) { picked -> repo.changeSettings(JSONObject().put("statusAudience", "except").put("statusExcept", org.json.JSONArray(picked))) }
                else -> app.parley.android.ui.components.PersonPicker.showMany(t("status.privacy.shareWith"), ids("statusOnly")) { picked -> repo.changeSettings(JSONObject().put("statusAudience", "only").put("statusOnly", org.json.JSONArray(picked))) }
            }
        }
        Txt(t("status.privacy.note"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 21.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(start = 36.dp, end = 36.dp, bottom = 20.dp).offset(y = (-14).dp))
    }
}

private val STRICT_KEYS = listOf("lastSeen", "photoVisibility", "aboutVisibility", "groupsAdd", "messagesFrom", "callScreening", "silenceUnknownCalls", "protectCallIp", "linkPreviews", "securityAlerts", "mediaStrangersTap", "verifiedHold")

/** lib/strict-mode.ts strictOn: every way in tightened to contacts, strangers' calls silent, the settings it changed kept to put back. */
private fun strictOn(s: JSONObject, relay: Boolean): JSONObject {
    val before = JSONObject()
    for (k in STRICT_KEYS) if (s.has(k)) before.put(k, s.get(k))
    before.put("verifiedHold", s.optBoolean("verifiedHold"))
    val tight = { v: String -> if (v == "contacts" || v == "nobody") v else "contacts" }
    return JSONObject().put("strictMode", true).put("strictBefore", before)
        .put("lastSeen", tight(s.optString("lastSeen", "contacts"))).put("photoVisibility", tight(s.optString("photoVisibility", "contacts")))
        .put("aboutVisibility", tight(s.optString("aboutVisibility", "contacts"))).put("groupsAdd", tight(s.optString("groupsAdd", "everyone")))
        .put("messagesFrom", tight(s.optString("messagesFrom", "everyone"))).put("callScreening", "silence").put("silenceUnknownCalls", true)
        .apply { if (relay) put("protectCallIp", true) }
        .put("linkPreviews", false).put("securityAlerts", true).put("mediaStrangersTap", true).put("verifiedHold", true)
}

/** strictOff: each setting back to what it was before. */
private fun strictOff(s: JSONObject): JSONObject {
    val before = s.optJSONObject("strictBefore") ?: JSONObject()
    val back = JSONObject()
    for (k in STRICT_KEYS) if (before.has(k)) back.put(k, before.get(k))
    return back.put("strictMode", false).put("strictBefore", JSONObject())
}

/** settings.tsx StrictCard: the shield in a tile (metal while on), "Strict mode", what it does while on, and its switch. */
@Composable
private fun StrictCard(on: Boolean, onChange: (Boolean) -> Unit) {
    val c = P.colors
    Row(
        Modifier.padding(bottom = 24.dp).fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).heightIn(min = 64.dp).press(scaleTo = 0.99f) { onChange(!on) }.padding(start = 10.dp, end = 14.dp, top = 12.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Box(Modifier.size(38.dp).clip(RoundedCornerShape(12.dp)).then(if (on) Modifier.metal(c, RoundedCornerShape(12.dp)) else Modifier.background(c.foreground.copy(alpha = 0.06f))), contentAlignment = Alignment.Center) {
            Icon(app.parley.android.ui.icons.Glyphs.strict, if (on) c.metalText else c.foreground, size = 20.dp, stroke = 1.9f)
        }
        Column(Modifier.weight(1f)) {
            Txt(t("settings.strict.title"), P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp))
            if (on) Txt(t("settings.strict.onSub"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
        }
        Toggle(on, onChange = onChange)
    }
}

/** StrictSheet: what strict mode does, line by line, then Turn on. */
private fun askStrict(s: JSONObject) {
    val repo = ParleyApp.instance.repo
    app.parley.android.ui.components.Sheets.show(t("settings.strict.askTitle")) { close ->
        val c = P.colors
        val lines = listOf(
            Lucide.messageCircle to "settings.strict.lineMessages", Lucide.eyeOff to "settings.strict.lineProfile", Lucide.users to "settings.strict.lineGroups",
            Lucide.phoneOff to "settings.strict.lineCalls", Lucide.link2Off to "settings.strict.lineLinks", Lucide.imageOff to "settings.strict.lineMedia",
            Lucide.bellRing to "settings.strict.lineAlerts", Lucide.badgeCheck to "settings.strict.lineVerified",
        )
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp)) {
            Txt(t("settings.strict.offNote"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 22.75.sp), color = c.mutedForeground, modifier = Modifier.padding(bottom = 16.dp))
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                lines.forEachIndexed { i, (icon, key) ->
                    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(icon, c.mutedForeground, size = 17.dp, stroke = 1.9f)
                        Spacer(Modifier.width(12.dp))
                        Txt(t(key), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.9.sp))
                    }
                    if (i < lines.lastIndex) Divider(start = 0.dp)
                }
            }
            Spacer(Modifier.height(20.dp))
            app.parley.android.ui.components.Button(t("settings.strict.turnOn"), Modifier.fillMaxWidth()) {
                repo.changeSettings(strictOn(s, false))
                app.parley.android.ui.components.Toasts.show(t("settings.strict.turnedOn"))
                close()
            }
        }
    }
}

/** Everyone, my contacts or nobody, for one part of the profile. */
@Composable
fun VisibilityScreen(nav: Navigator, key: String, title: String) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    SettingsPage(nav, title) {
        app.parley.android.ui.components.GroupTitle(t("settings.native.whoSees"))
        Group { ChoiceRows(VISIBILITY, s.optString(key, "contacts")) { repo.changeSettings(JSONObject().put(key, it)) } }
        if (key == "lastSeen") Txt(t("settings.native.lastSeenNote"), P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp))
    }
}

@Composable
fun NotificationsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val s by repo.settings.collectAsStateWithLifecycle()
    val n = s.optJSONObject("notifications") ?: JSONObject()
    val set = { k: String, v: Boolean -> repo.changeSettings(JSONObject().put("notifications", JSONObject(n.toString()).put(k, v).apply { if (k == "previews") put("previewsChosen", true) })) }
    // The phone's own permission for alerts, read again whenever this page comes back to the front.
    var allowed by remember { mutableStateOf(androidx.core.app.NotificationManagerCompat.from(context).areNotificationsEnabled()) }
    val lifecycle = androidx.lifecycle.compose.LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(Unit) {
        lifecycle.repeatOnLifecycle(androidx.lifecycle.Lifecycle.State.RESUMED) { allowed = androidx.core.app.NotificationManagerCompat.from(context).areNotificationsEnabled() }
    }
    val ask = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestPermission()) { ok ->
        allowed = ok
        app.parley.android.ui.components.Toasts.show(if (ok) t("settings.notify.pushOn") else t("settings.notify.stayOff"))
    }
    val allow = {
        if (android.os.Build.VERSION.SDK_INT >= 33) ask.launch(android.Manifest.permission.POST_NOTIFICATIONS)
        else context.startActivity(android.content.Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, context.packageName).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
    }
    // settings.tsx NotificationsSection: this phone's alerts, what they're for, how they look, the message tone, the ringtone.
    SettingsPage(nav, t("settings.section.notifications")) {
        Group {
            SettingRow(Lucide.bell, t("settings.notify.phone"), if (allowed) null else t("settings.notify.blocked"), chevron = false, value = if (allowed) t("settings.notify.on") else null, trailingButton = if (allowed) null else (t("settings.notify.allow") to allow)) { if (!allowed) allow() }
            ToggleRow(t("settings.notify.closed"), null, on = allowed, icon = Lucide.smartphone) { allow() }
            SettingRow(Lucide.bellRing, t("settings.notify.testAlert"), if (allowed) null else t("settings.notify.testAlertOff"), chevron = false, last = true, trailingButton = t("settings.notify.testAlertSend") to {
                if (allowed) {
                    app.parley.android.push.Alerts.show(context, JSONObject().put("title", "Parley").put("body", t("settings.notify.testBody")).put("tag", "test"))
                    app.parley.android.ui.components.Toasts.show(t("settings.notify.testSent"))
                }
            }) {}
        }
        app.parley.android.ui.components.GroupTitle(t("settings.notify.sendFor"))
        Group {
            ToggleRow(t("settings.notify.messages"), on = n.optBoolean("messages", true), icon = Lucide.messageCircle) { set("messages", it) }
            ToggleRow(t("settings.notify.groups"), on = n.optBoolean("groups", true), icon = Lucide.users) { set("groups", it) }
            ToggleRow(t("settings.notify.calls"), on = n.optBoolean("calls", true), icon = Lucide.phone) { set("calls", it) }
            ToggleRow(t("settings.notify.reactions"), on = n.optBoolean("reactions", true), icon = Lucide.smilePlus) { set("reactions", it) }
            ToggleRow(t("settings.notify.status"), on = n.optBoolean("status", true), last = true, icon = Lucide.circleDashed) { set("status", it) }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.notify.style"))
        Group {
            ToggleRow(t("settings.notify.previews"), on = n.optBoolean("previews", true), icon = Lucide.eye) { set("previews", it) }
            ToggleRow(t("settings.notify.sounds"), on = n.optBoolean("sounds", true), icon = Lucide.volume2) { set("sounds", it) }
            ToggleRow(t("settings.notify.appSounds"), on = n.optBoolean("appSounds", true), icon = Lucide.audioLines) { set("appSounds", it) }
            ToggleRow(t("settings.notify.outgoingSound"), on = n.optBoolean("outgoingSound", true), last = true, icon = app.parley.android.ui.icons.Glyphs.send) { set("outgoingSound", it) }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.notify.tone"))
        Group {
            val tones = listOf("glass", "pop", "chime", "drop", "silent")
            val current = s.optString("tone", "glass")
            Column(Modifier.graphicsLayer { alpha = if (n.optBoolean("sounds", true)) 1f else 0.6f }) {
                tones.forEachIndexed { i, tone ->
                    val name = t("settings.tone.$tone")
                    Row(Modifier.fillMaxWidth().padding(end = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Row(
                            Modifier.weight(1f).press(scaleTo = 0.99f) { repo.changeSettings(JSONObject().put("tone", tone)); Tones.play(tone) }.padding(start = 16.dp, top = 12.dp, bottom = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            app.parley.android.ui.components.PickMark(current == tone)
                            Spacer(Modifier.width(14.dp))
                            Column {
                                Txt(name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp))
                                Txt(t("settings.tone.${tone}Hint"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
                            }
                        }
                        Box(Modifier.size(32.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)).semantics { contentDescription = t("settings.notify.play", "tone" to name) }.press(scaleTo = 0.92f) { Tones.play(tone) }, contentAlignment = Alignment.Center) {
                            Icon(Lucide.play, c.foreground, size = 14.dp, stroke = 1.8f)
                        }
                    }
                    if (i < tones.lastIndex) Divider(start = 0.dp)
                }
            }
        }
        Group {
            val ring = s.optString("ringtone", "classic").takeIf { app.parley.android.calls.Rings.isChoice(it) } ?: "classic"
            val ownSounds by OwnSounds.list.collectAsStateWithLifecycle()
            LaunchedEffect(Unit) { OwnSounds.refresh() }
            val ringName = if (app.parley.android.calls.Rings.isSound(ring)) ownSounds.firstOrNull { "sound:${it.id}" == ring }?.name?.ifBlank { null } ?: t("settings.ringtone.yourSound") else t("settings.ringtone.$ring")
            SettingRow(Lucide.phoneIncoming, t("settings.ringtone.title"), value = ringName, last = true) { RingtoneSheet.open(repo) }
        }
    }
}

/** Settings → Notifications → Ringtone: the wall in a drawer, shown again when a ringtone of one's own has been made. */
object RingtoneSheet {
    fun open(repo: app.parley.android.data.Repo) {
        app.parley.android.ui.components.Sheets.show(t("settings.ringtone.title")) { close ->
            val settings by repo.settings.collectAsStateWithLifecycle()
            val ring = settings.optString("ringtone", "classic").takeIf { app.parley.android.calls.Rings.isChoice(it) } ?: "classic"
            // Plus's ringtones are Plus's: the others show, chosen only with it.
            val plus = remember { app.parley.android.ui.settings.hasPlus() }
            RingtoneWall(ring, plus, onLocked = { close(); PlusOffer.open("ringtones", plusNow = false) }, reopen = { open(repo) }) { v -> repo.changeSettings(JSONObject().put("ringtone", v)) }
        }
    }
}

/** tone-preview.ts: each message tone, drawn on this phone's tone generator (two bright taps, a blip, three notes, a drop). */
object Tones {
    fun play(tone: String) {
        if (tone == "silent") return
        Thread {
            runCatching {
                val g = android.media.ToneGenerator(android.media.AudioManager.STREAM_NOTIFICATION, 70)
                val seq = when (tone) {
                    "pop" -> listOf(android.media.ToneGenerator.TONE_PROP_BEEP to 90)
                    "chime" -> listOf(android.media.ToneGenerator.TONE_DTMF_1 to 110, android.media.ToneGenerator.TONE_DTMF_5 to 110, android.media.ToneGenerator.TONE_DTMF_9 to 160)
                    "drop" -> listOf(android.media.ToneGenerator.TONE_DTMF_9 to 70, android.media.ToneGenerator.TONE_DTMF_1 to 110)
                    else -> listOf(android.media.ToneGenerator.TONE_DTMF_D to 70, android.media.ToneGenerator.TONE_DTMF_D to 90)
                }
                for ((k, ms) in seq) { g.startTone(k, ms); Thread.sleep(ms + 40L) }
                g.release()
            }
        }.start()
    }
}

@Composable
fun ChatSettingsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    val set = { patch: JSONObject -> repo.changeSettings(patch) }
    val timers = listOf("off", "24h", "7d", "90d")
    val timerName = { v: String -> t("settings.timer.$v") }
    val startsWith = { v: String -> t("settings.chats.timerOn", "length" to timerName(v).lowercase(app.parley.android.data.Fmt.javaLocale)) }
    val callLogs = listOf("off" to t("settings.chats.callLogKeep"), "24h" to t("settings.chats.callLogDay"), "7d" to t("settings.chats.callLogWeek"), "90d" to t("settings.chats.callLogQuarter"))
    // settings.tsx ChatsSection, as a phone shows it (Enter sends is a computer keyboard's choice).
    SettingsPage(nav, t("settings.section.chats")) {
        app.parley.android.ui.components.GroupTitle(t("settings.chats.listOpensOn"))
        app.parley.android.ui.components.Segmented(
            listOf("all" to t("chats.filter.all"), "unread" to t("chats.filter.unread"), "groups" to t("chats.filter.groups"), "personal" to t("chats.filter.personal")),
            s.optString("listFilter", "all"), Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp),
        ) { set(JSONObject().put("listFilter", it)) }
        // Chat backup has a page of its own, near the top, where it is found (settings.tsx ChatsSection).
        Group { ChatBackupRow(nav) }
        // Parley AI has a page of its own (assistant-settings.tsx): the model, Wi-Fi only downloads, the chat in Chats.
        app.parley.android.ai.AiSettingsRow(nav)
        app.parley.android.ui.components.GroupTitle(t("settings.chats.newChats"))
        Group {
            val v = s.optString("defaultDisappearing", "7d")
            SettingRow(Lucide.timer, t("settings.chats.timer"), if (v == "off") t("settings.timer.off") else startsWith(v), last = true) {
                app.parley.android.ui.components.Sheets.show(t("settings.chats.timer")) { close ->
                    app.parley.android.ui.components.RadioCard(timers.map { Triple(it, timerName(it), null) }, v) { pick ->
                        set(JSONObject().put("defaultDisappearing", pick)); close()
                        app.parley.android.ui.components.Toasts.show(if (pick == "off") t("settings.chats.timerOff") else startsWith(pick))
                    }
                }
            }
        }
        Group { ToggleRow(t("settings.chats.fullQuality"), on = s.optBoolean("fullQualityPhotos"), icon = Lucide.image, last = true) { set(JSONObject().put("fullQualityPhotos", it)) } }
        Group {
            val keep = s.optString("callLogKeep", "off")
            SettingRow(Lucide.history, t("settings.chats.callLog"), callLogs.firstOrNull { it.first == keep }?.second ?: t("settings.chats.callLogKeep"), last = true) {
                app.parley.android.ui.components.Sheets.show(t("settings.chats.callLog")) { close ->
                    app.parley.android.ui.components.RadioCard(callLogs.map { Triple(it.first, it.second, null) }, keep) { pick ->
                        set(JSONObject().put("callLogKeep", pick)); close()
                        app.parley.android.ui.components.Toasts.show(if (pick == "off") t("settings.chats.callLogOff") else t("settings.chats.callLogOn", "length" to (callLogs.first { it.first == pick }.second).lowercase(app.parley.android.data.Fmt.javaLocale)))
                    }
                }
            }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.chats.archive"))
        Group { ToggleRow(t("settings.chats.keepArchived"), on = s.optBoolean("keepArchived", true), icon = Lucide.archive, last = true) { set(JSONObject().put("keepArchived", it)) } }
        Group { ToggleRow(t("settings.chats.showUpdates"), on = s.optBoolean("showUpdates", true), icon = Lucide.circleDashed, last = true) { set(JSONObject().put("showUpdates", it)) } }
        Group {
            ToggleRow(t("settings.chats.enterSends"), on = s.optBoolean("enterToSend"), icon = Lucide.cornerDownLeft) { set(JSONObject().put("enterToSend", it)) }
            ToggleRow(t("settings.chats.voiceTranscripts"), on = s.optBoolean("voiceTranscripts", true), icon = Lucide.mic, last = true) { set(JSONObject().put("voiceTranscripts", it)) }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.chats.links"))
        Group {
            val strict = s.optBoolean("strictMode")
            ToggleRow(t("settings.chats.linkPreviews"), if (strict) t("settings.strict.heldShort") else null, s.optBoolean("linkPreviews", true), icon = Lucide.link2, enabled = !strict, last = true) { set(JSONObject().put("linkPreviews", it)) }
        }
        LockedChatsSettings(nav, s)
        app.parley.android.ui.components.GroupTitle(t("settings.chats.history"))
        Group {
            SettingRow(Lucide.trash2, t("settings.chats.clearAll"), danger = true, chevron = false, last = true) {
                app.parley.android.ui.components.Confirm.show(t("settings.chats.clearAllTitle"), t("settings.chats.clearAllBody"), t("settings.chats.clearAllAction"), danger = true) {
                    repo.scope.launch {
                        for (c in repo.chats.value) runCatching { repo.engine.chatOp(c.id, "clear") }
                        app.parley.android.ui.components.Toasts.show(t("settings.chats.cleared"))
                    }
                }
            }
        }
    }
}

/** settings.tsx LockedChatsSettings: open them, show or hide their row in Chats, change the PIN, or turn chat lock off. */
@Composable
private fun LockedChatsSettings(nav: Navigator, s: JSONObject) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val count = chats.count { it.locked }
    var hasPin by remember { mutableStateOf<Boolean?>(null) }
    LaunchedEffect(Unit) { hasPin = repo.action("chatLockStatus", "[]")?.optBoolean("hasPin") }
    app.parley.android.ui.components.GroupTitle(t("chats.locked"))
    Group {
        SettingRow(Lucide.lock, t("chats.locked"), if (count > 0) t("settings.locked.count", "count" to count) else if (hasPin == true) t("settings.locked.none") else null, chevron = count > 0) { if (count > 0) nav.push(Route.LockedChats) }
        ToggleRow(t("settings.locked.show"), on = s.optBoolean("lockedChatsInList"), icon = Lucide.eye, last = hasPin != true) { repo.changeSettings(JSONObject().put("lockedChatsInList", it)) }
        if (hasPin == true) {
            SettingRow(Lucide.keyRound, t("settings.locked.changePin"), chevron = false) { changePin() }
            SettingRow(Lucide.lockOpen, t("settings.locked.turnOff"), danger = true, chevron = false, last = true) { turnOffLock { hasPin = false } }
        }
    }
}

/** Change PIN: the current one, then the new one twice. */
private fun changePin() {
    val repo = ParleyApp.instance.repo
    app.parley.android.ui.components.Sheets.show(t("settings.locked.changePin")) { close ->
        var step by remember { mutableStateOf(0) }
        var current by remember { mutableStateOf("") }
        var next by remember { mutableStateOf("") }
        var error by remember { mutableStateOf<String?>(null) }
        var busy by remember { mutableStateOf(false) }
        val scope = androidx.compose.runtime.rememberCoroutineScope()
        when (step) {
            0 -> app.parley.android.ui.chats.PinPad(t("settings.locked.currentPin"), "", error, busy) { pin -> current = pin; error = null; step = 1 }
            1 -> app.parley.android.ui.chats.PinPad(t("settings.locked.newPin"), t("settings.locked.newPinHint"), error, busy) { pin -> next = pin; error = null; step = 2 }
            else -> app.parley.android.ui.chats.PinPad(t("settings.locked.newPinAgain"), "", error, busy) { pin ->
                if (pin != next) { error = t("settings.locked.newPinAgain"); step = 1; return@PinPad }
                busy = true
                scope.launch {
                    val res = repo.action("changeChatLockPin", org.json.JSONArray().put(current).put(next).toString())
                    busy = false
                    if (res?.optBoolean("ok") == true) { app.parley.android.ui.components.Toasts.show(t("settings.locked.pinChanged")); close() }
                    else { error = t("errors.network"); step = 0 }
                }
            }
        }
    }
}

/** Turn off chat lock: the PIN once more; every locked chat goes back to Chats. */
private fun turnOffLock(done: () -> Unit) {
    val repo = ParleyApp.instance.repo
    app.parley.android.ui.components.Sheets.show(t("settings.locked.turnOff")) { close ->
        var error by remember { mutableStateOf<String?>(null) }
        var busy by remember { mutableStateOf(false) }
        val scope = androidx.compose.runtime.rememberCoroutineScope()
        app.parley.android.ui.chats.PinPad(t("settings.locked.currentPin"), t("settings.locked.turnOffHint"), error, busy) { pin ->
            busy = true
            scope.launch {
                val res = repo.action("turnOffChatLock", org.json.JSONArray().put(pin).toString())
                busy = false
                if (res?.optBoolean("ok") == true) { repo.refresh(); app.parley.android.ui.components.Toasts.show(t("settings.locked.turnedOff")); done(); close() }
                else error = t("errors.network")
            }
        }
    }
}

// ----- Disappearing messages -----

val TIMERS get() = listOf("off" to t("settings.chatBackup.rowOff"), "24h" to t("settings.timer.24h"), "7d" to t("settings.timer.7d"), "90d" to t("settings.timer.90d"))

fun timerLabel(timer: String): String = TIMERS.firstOrNull { it.first == timer }?.second ?: t("settings.chatBackup.rowOff")

/**
 * How long messages last: in one chat (the person's own side of it, as on the website), or for chats started from now on.
 * Starred messages stay.
 */
@Composable
fun TimerScreen(nav: Navigator, chatId: String?) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val chats by repo.chats.collectAsStateWithLifecycle()
    val s by repo.settings.collectAsStateWithLifecycle()
    var chosen by remember(chats, s, chatId) {
        mutableStateOf(if (chatId == null) s.optString("defaultDisappearing", "7d").ifEmpty { "7d" } else chats.firstOrNull { it.id == chatId }?.disappearing ?: "off")
    }
    SettingsPage(nav, if (chatId == null) t("settings.native.defaultTimer") else t("thread.disappearing.title")) {
        Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(Lucide.clock, P.colors.foreground, size = 40.dp, stroke = 1.6f)
            Spacer(Modifier.height(12.dp))
            Txt(
                if (chatId == null) t("settings.native.defaultTimerNote")
                else t("settings.native.timerNote"),
                P.type.subhead,
                color = P.colors.mutedForeground,
                align = androidx.compose.ui.text.style.TextAlign.Center,
            )
        }
        Group {
            ChoiceRows(TIMERS, chosen) { value ->
                val was = chosen
                chosen = value
                if (chatId == null) repo.changeSettings(JSONObject().put("defaultDisappearing", value))
                else scope.launch {
                    val ok = try { repo.engine.setChatTimer(chatId, value); true } catch (e: Exception) { false }
                    if (!ok) { chosen = was; app.parley.android.ui.components.Toasts.show(t("info.native.changeFailed")) }
                }
            }
        }
    }
}


/** Appearance (the website's): light, dark or automatic, and the size of the words. */
@Composable
fun AppearanceScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    val set = { patch: JSONObject -> repo.changeSettings(patch) }
    val theme = s.optString("theme", "light")
    val system = androidx.compose.foundation.isSystemInDarkTheme()
    val dark = P.colors.dark
    val hours = s.optJSONObject("darkHours") ?: JSONObject().put("from", 21 * 60).put("to", 7 * 60)
    val clockOf = { m: Int -> app.parley.android.data.Fmt.clock(java.util.Calendar.getInstance().apply { set(java.util.Calendar.HOUR_OF_DAY, m / 60); set(java.util.Calendar.MINUTE, m % 60) }.timeInMillis) }
    // settings.tsx AppearanceSection: the theme, pure black and a dark schedule, text size, motion and contrast, haptics, language.
    SettingsPage(nav, t("settings.section.appearance")) {
        // What the choices below look like, as WhatsApp, Telegram and Signal show it: two messages on the chat theme, in the
        // chat colour and at the text size picked, changing as they're picked.
        AppearancePreview(s)
        app.parley.android.ui.components.GroupTitle(t("settings.appearance.theme"))
        app.parley.android.ui.components.Segmented(
            listOf("light" to t("settings.appearance.themeLight"), "dark" to t("settings.appearance.themeDark"), "auto" to t("settings.appearance.themeAuto")),
            if (theme == "schedule") "auto" else theme, Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp),
        ) { v ->
            // Only where the colours will truly turn is there anything to open out: Light to Automatic by day is the same page.
            val next = when (v) { "dark" -> true; "light" -> false; else -> system }
            app.parley.android.ui.theme.ThemeReveal.run(turns = next != dark) { set(JSONObject().put("theme", v)) }
        }
        // One card under the choice, always there: the chat theme stays put, pure black joins it for Dark and Automatic, and
        // Automatic's schedule, then its hours, join at the card's foot.
        Group {
            val auto = theme == "auto" || theme == "schedule"
            val wide: @Composable (Boolean, @Composable () -> Unit) -> Unit = { on, row ->
                androidx.compose.animation.AnimatedVisibility(on, enter = androidx.compose.animation.expandVertically(Motion.springOf(0.34f)) + androidx.compose.animation.fadeIn(), exit = androidx.compose.animation.shrinkVertically(Motion.springOf(0.3f)) + androidx.compose.animation.fadeOut()) { row() }
            }
            SettingRow(Lucide.wallpaper, t("settings.chats.theme"), app.parley.android.ui.thread.Wallpapers.name(s.optString("wallpaperDefault", "default")), last = theme == "light") {
                app.parley.android.ui.thread.Wallpapers.open()
            }
            wide(theme != "light") { ToggleRow(t("settings.appearance.black"), on = s.optBoolean("darkBlack"), icon = Lucide.moonStar, last = !auto) { v -> app.parley.android.ui.theme.ThemeReveal.run(turns = dark) { set(JSONObject().put("darkBlack", v)) } } }
            wide(auto) { ToggleRow(
                t("settings.appearance.schedule"),
                if (theme == "schedule") t("settings.appearance.scheduleSub", "from" to clockOf(hours.optInt("from")), "to" to clockOf(hours.optInt("to"))) else t("settings.appearance.scheduleOff"),
                theme == "schedule", icon = Lucide.clock3, last = theme != "schedule",
            ) { on -> set(if (on) JSONObject().put("theme", "schedule").put("darkHours", hours) else JSONObject().put("theme", "auto")) } }
            wide(theme == "schedule") {
                Column {
                    for ((k, label) in listOf("from" to t("settings.appearance.darkFrom"), "to" to t("settings.appearance.darkTo"))) {
                        TimeRow(label, hours.optInt(k), last = k == "to") { v ->
                            if (v != hours.optInt(if (k == "from") "to" else "from")) set(JSONObject().put("darkHours", JSONObject(hours.toString()).put(k, v)))
                        }
                    }
                }
            }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.section.chats"))
        Group {
            val plus = hasPlus()
            val bubble = s.optString("bubbleDefault", app.parley.android.ui.thread.Wallpapers.DEFAULT_BUBBLE)
            val colour = bubble.substringAfter('@', "").takeIf { it.length == 7 }
            SettingRow(Lucide.messageCircle, t("settings.appearance.chatColour"), if (bubble == "auto") t("thread.wallpaper.bubble.auto") else if (colour == null) t("thread.wallpaper.default") else colour.uppercase(), last = !plus) {
                app.parley.android.ui.thread.Wallpapers.open(startTab = "chat")
            }
            // Parley Plus's own colour, bubbles and header, for an account that has it (the phone app never sells Plus).
            if (plus) {
                SettingRow(Lucide.palette, t("settings.section.plusColour")) { PlusDrawers.open("colours") }
                SettingRow(Lucide.messageSquare, t("settings.plus.row.bubbles")) { PlusDrawers.open("bubbles") }
                SettingRow(Lucide.panelTop, t("settings.plus.chatStyle"), last = true) { PlusDrawers.open("portrait") }
            }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.a11y.textSize"))
        val scale = s.optDouble("textScale", 1.0)
        app.parley.android.ui.components.Segmented(
            listOf("0.9" to t("settings.a11y.sizeSmall"), "1" to t("settings.a11y.sizeDefault"), "1.12" to t("settings.a11y.sizeLarger"), "1.25" to t("settings.a11y.sizeLargest")),
            if (scale >= 1.2) "1.25" else if (scale >= 1.1) "1.12" else if (scale < 0.95) "0.9" else "1", Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp),
        ) { set(JSONObject().put("textScale", it.toDouble())) }
        app.parley.android.ui.components.GroupTitle(t("settings.a11y.motion"))
        Group {
            ToggleRow(t("settings.a11y.reduceMotion"), on = s.optBoolean("reduceMotion"), icon = Lucide.zap) { set(JSONObject().put("reduceMotion", it)) }
            ToggleRow(t("settings.a11y.highContrast"), on = s.optBoolean("highContrast"), icon = Lucide.contrast) { set(JSONObject().put("highContrast", it)) }
            ToggleRow(t("settings.appearance.pictureList"), on = s.optBoolean("pictureList", false), icon = Lucide.layoutGrid) { set(JSONObject().put("pictureList", it)) }
            ToggleRow(t("settings.a11y.haptics"), on = s.optBoolean("haptics", true), icon = Lucide.vibrate, last = true) { set(JSONObject().put("haptics", it)) }
        }
        Group {
            val lang by repo.language.collectAsStateWithLifecycle()
            val info = app.parley.android.data.languageInfo(lang)
            SettingRow(Lucide.globe, t("common.language"), info.native, last = true) { pickLanguage() }
        }
    }
}

/** settings.tsx AppearancePreview: a message in and one out on the chat theme, in the chat colour and the text size picked. */
@Composable
private fun AppearancePreview(s: JSONObject) {
    val c = P.colors
    val wall = s.optString("wallpaperDefault", "default").ifEmpty { "default" }
    val choice = s.optString("bubbleDefault", app.parley.android.ui.thread.Wallpapers.DEFAULT_BUBBLE).ifEmpty { app.parley.android.ui.thread.Wallpapers.DEFAULT_BUBBLE }
    val pal = app.parley.android.ui.thread.Wallpapers.bubblePalette(c, choice, wall, null)
    val text = P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp)
    val stamp = P.type.footnote.copy(fontSize = 11.sp, lineHeight = 13.sp)
    val now = remember { System.currentTimeMillis() }
    Box(
        Modifier.padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 24.dp).fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(c.background)
            .border(1.dp, c.foreground.copy(alpha = 0.08f), RoundedCornerShape(22.dp)).semantics(mergeDescendants = true) {},
    ) {
        app.parley.android.ui.thread.Wallpapers.Layer(wall, Modifier.matchParentSize(), maxSide = 720)
        Column(Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Box(Modifier.fillMaxWidth(0.82f).wrapContentWidth(Alignment.Start)) {
                Column(Modifier.clip(RoundedCornerShape(18.dp, 18.dp, 18.dp, 6.dp)).background(pal.bubbleIn).padding(horizontal = 12.dp, vertical = 7.dp)) {
                    Txt(t("settings.appearance.previewIn").replace(Regex("\\p{So}"), "").trim(), text, color = c.foreground)
                    Txt(app.parley.android.data.Fmt.clock(now - 60_000), stamp, color = c.mutedForeground, modifier = Modifier.align(Alignment.End))
                }
            }
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterEnd) {
                Box(Modifier.fillMaxWidth(0.82f), contentAlignment = Alignment.CenterEnd) {
                    Column(Modifier.clip(RoundedCornerShape(18.dp, 18.dp, 6.dp, 18.dp)).background(pal.bubbleOut).padding(horizontal = 12.dp, vertical = 7.dp)) {
                        Txt(t("settings.appearance.previewOut").replace(Regex("\\p{So}"), "").trim(), text, color = pal.bubbleOutText)
                        Row(Modifier.align(Alignment.End), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                            Txt(app.parley.android.data.Fmt.clock(now), stamp, color = pal.bubbleOutText.copy(alpha = 0.7f))
                            Icon(Lucide.checkCheck, pal.readOnOut, size = 14.dp, stroke = 2.2f)
                        }
                    }
                }
            }
        }
    }
}

/** settings.tsx TimeRow: a time of day in a row of its own, 56 high, its time in a small field that opens the wheels. */
@Composable
private fun TimeRow(label: String, minutes: Int, last: Boolean, onChange: (Int) -> Unit) {
    val c = P.colors
    val rule = c.foreground.copy(alpha = 0.07f)
    val clock = app.parley.android.data.Fmt.clock(java.util.Calendar.getInstance().apply { set(java.util.Calendar.HOUR_OF_DAY, minutes / 60); set(java.util.Calendar.MINUTE, minutes % 60) }.timeInMillis)
    val key = "time/$label"
    val open = app.parley.android.ui.calls.OpenPicker.key == key
    Column(Modifier.fillMaxWidth().then(if (last) Modifier else Modifier.drawBehind { drawLine(rule, androidx.compose.ui.geometry.Offset(16.dp.toPx(), size.height), androidx.compose.ui.geometry.Offset(size.width, size.height), 1.dp.toPx()) })) {
        Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(label, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), modifier = Modifier.weight(1f))
            Box(
                Modifier.height(36.dp).clip(RoundedCornerShape(12.dp)).background(c.card).border(if (open) 2.dp else 1.dp, c.foreground.copy(alpha = if (open) 0.2f else 0.1f), RoundedCornerShape(12.dp))
                    .press(scaleTo = 0.96f) { app.parley.android.ui.calls.togglePicker(key) }.padding(horizontal = 12.dp),
                contentAlignment = Alignment.Center,
            ) { Txt(clock, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp, fontFeatureSettings = "tnum")) }
        }
        Box(Modifier.padding(start = 12.dp, end = 12.dp)) { app.parley.android.ui.calls.MinutesCard(key, minutes, label, onChange) }
        if (open) Spacer(Modifier.height(12.dp))
    }
}

/** The language list (a drawer over the screen); internal so the store pictures can open it. */
internal fun pickLanguage() = app.parley.android.ui.components.Sheets.show(t("common.language")) { close -> LanguageList(close) }

/** Without accents or case, so "francais" finds Français. */
private fun foldWord(s: String) = java.text.Normalizer.normalize(s, java.text.Normalizer.Form.NFD).replace(Regex("\\p{M}"), "").lowercase()

/**
 * language-picker.tsx: every language Parley speaks, by its own name with its name in yours under it. The ones this phone is set to
 * come first, then all of them in order. The search stays put over the list, which keeps its height as it narrows.
 */
@Composable
private fun LanguageList(close: () -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val all = app.parley.android.data.LANGUAGES
    var q by remember { mutableStateOf("") }
    var chosen by remember { mutableStateOf(repo.language.value) }
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val config = androidx.compose.ui.platform.LocalConfiguration.current
    val phone = remember {
        (0 until config.locales.size()).mapNotNull { i ->
            val l = config.locales[i]
            val tag = l.toLanguageTag().lowercase()
            all.firstOrNull { tag == it.code.lowercase() || tag == it.locale.lowercase() }
                ?: (if (l.language == "zh") all.firstOrNull { it.code == if (l.script == "Hant" || l.country in setOf("TW", "HK", "MO")) "zh-TW" else "zh-CN" } else null)
                ?: all.firstOrNull { it.code.substringBefore('-').lowercase() == when (l.language) { "iw" -> "he"; "in" -> "id"; "tl" -> "fil"; "no" -> "nb"; else -> l.language } }
        }.plus(all.filter { it.code == repo.language.value }).distinct()
    }
    val named = remember { all.sortedBy { it.name }.map { it to app.parley.android.data.languageHere(it.code, it.name) } }
    val needle = foldWord(q.trim())
    val shown = if (needle.isEmpty()) named else named.filter { (l, here) -> listOf(l.native, l.name, here, l.code).any { foldWord(it).contains(needle) } }
    fun pick(code: String) {
        if (chosen == code) return close()
        chosen = code
        scope.launch {
            // The mark is seen to move before the words under it change.
            kotlinx.coroutines.delay(180)
            close()
            app.parley.android.data.Words.use(code)
            app.parley.android.data.ParleyAppPrefs.saveLanguage(code)
            repo.language.value = code
            repo.changeSettings(JSONObject().put("language", code))
        }
    }
    Column(Modifier.fillMaxWidth().height((config.screenHeightDp * 0.8f).dp)) {
        app.parley.android.ui.components.SearchField(q, { q = it }, t("common.languageSearch"), Modifier.padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 8.dp))
        if (shown.isEmpty()) Txt(t("common.languageNone", "query" to q.trim()), P.type.subhead, color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(32.dp))
        androidx.compose.foundation.lazy.LazyColumn(Modifier.fillMaxWidth().weight(1f), contentPadding = androidx.compose.foundation.layout.PaddingValues(bottom = 28.dp)) {
            fun rows(list: List<Pair<app.parley.android.data.Language, String>>, at: String) = items(list.size, key = { at + list[it].first.code }) { i ->
                val (l, here) = list[i]
                Row(
                    Modifier.fillMaxWidth().heightIn(min = 58.dp).press(scaleTo = 0.99f) { pick(l.code) }.semantics { selected = l.code == chosen }.padding(horizontal = 24.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(Modifier.weight(1f)) {
                        Txt(l.native, P.type.bodyMedium.copy(fontSize = 16.sp, lineHeight = 21.5.sp))
                        if (here != l.native) Txt(here, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground)
                    }
                    app.parley.android.ui.components.PickMark(l.code == chosen)
                }
            }
            fun title(key: String) = item(key = key) { Txt(t(key), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = androidx.compose.ui.text.font.FontWeight.SemiBold, modifier = Modifier.padding(start = 24.dp, end = 24.dp, top = 14.dp, bottom = 4.dp)) }
            if (needle.isEmpty()) {
                title("common.languageSuggested")
                rows(named.filter { it.first in phone }.sortedBy { phone.indexOf(it.first) }, "s:")
                title("common.languageAll")
                rows(named.filter { it.first !in phone }, "a:")
            } else rows(shown, "q:")
        }
    }
}

/** Your data: what this phone keeps, and clearing the copies of media it can fetch again. */
@Composable
fun YourDataScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val context = androidx.compose.ui.platform.LocalContext.current
    val s by repo.settings.collectAsStateWithLifecycle()
    val set = { patch: JSONObject -> repo.changeSettings(patch) }
    var kept by remember { mutableStateOf<Long?>(null) }
    var tick by remember { mutableStateOf(0) }
    LaunchedEffect(tick) { kept = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { context.cacheDir.walkBottomUp().filter { it.isFile }.sumOf { it.length() } } }
    val kinds = listOf("photos", "audio", "videos", "documents")
    val auto = s.optJSONObject("mediaAutoDownload") ?: JSONObject()
    val on = { kind: String, network: String ->
        if (network == "roaming") (s.optJSONArray("mediaRoaming")?.let { a -> (0 until a.length()).any { a.optString(it) == kind } } ?: false)
        else when (auto.optString(kind, if (kind == "photos") "cellular" else "wifi")) { "cellular" -> true; "wifi" -> network == "wifi"; "mobileOnly" -> network == "mobile"; else -> false }
    }
    val listOf = { network: String ->
        val list = kinds.filter { on(it, network) }
        when (list.size) { 0 -> t("settings.autoDownload.none"); kinds.size -> t("settings.autoDownload.all"); else -> list.joinToString(", ") { t("settings.autoDownload.$it") } }
    }
    // settings.tsx StorageSection: this device's media, what downloads by itself where, quality, the network, and what's saved.
    SettingsPage(nav, t("settings.section.storage")) {
        app.parley.android.ui.components.GroupTitle(t("settings.storage.device"))
        Group {
            SettingRow(Lucide.hardDrive, t("settings.storage.manage"), kept?.let { if (it > 0) t("settings.storage.manageSub", "size" to app.parley.android.data.Fmt.bytes(it)) else t("settings.storage.manageSubNone") } ?: "\u00a0") {
                app.parley.android.ui.components.Confirm.show(t("settings.storage.manage"), t("settings.storage.manageSub", "size" to app.parley.android.data.Fmt.bytes(kept ?: 0)), t("common.delete"), danger = true) {
                    context.cacheDir.listFiles()?.forEach { it.deleteRecursively() }
                    tick++
                }
            }
            val cleanup = s.optString("mediaCleanup", "off")
            SettingRow(Lucide.history, t("settings.cleanup.title"), t("settings.cleanup.$cleanup"), last = true) {
                app.parley.android.ui.components.Sheets.show(t("settings.cleanup.title")) { close ->
                    app.parley.android.ui.components.RadioCard(listOf("off", "30d", "90d", "1y").map { Triple(it, t("settings.cleanup.$it"), null) }, cleanup) { v -> set(JSONObject().put("mediaCleanup", v)); close() }
                }
            }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.autoDownload.title"))
        Group {
            for ((network, icon) in listOf("mobile" to Lucide.signal, "wifi" to Lucide.wifi, "roaming" to Lucide.globe)) {
                SettingRow(icon, t("settings.autoDownload.$network"), listOf(network)) {
                    app.parley.android.ui.components.Sheets.show(t("settings.autoDownload.$network")) { _ ->
                        var picked by remember { mutableStateOf(kinds.filter { on(it, network) }) }
                        Column(Modifier.padding(start = 20.dp, end = 20.dp, bottom = 24.dp).fillMaxWidth().glass(P.colors, RoundedCornerShape(22.dp))) {
                            kinds.forEachIndexed { i, k ->
                                Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).press(scaleTo = 0.99f) {
                                    picked = if (k in picked) picked - k else picked + k
                                    if (network == "roaming") set(JSONObject().put("mediaRoaming", org.json.JSONArray(picked)))
                                    else {
                                        val other = if (network == "wifi") "mobile" else "wifi"
                                        val mob = if (network == "mobile") k in picked else on(k, other)
                                        val wifi = if (network == "wifi") k in picked else on(k, other)
                                        val choice = if (mob && wifi) "cellular" else if (wifi) "wifi" else if (mob) "mobileOnly" else "never"
                                        set(JSONObject().put("mediaAutoDownload", JSONObject(auto.toString()).put(k, choice)))
                                    }
                                }.padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Column(Modifier.weight(1f)) {
                                        Txt(t("settings.autoDownload.$k"), P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp))
                                        if (k == "audio" || k == "documents") Txt(t("settings.autoDownload.${k}Sub"), P.type.footnote.copy(fontSize = 13.sp), color = P.colors.mutedForeground)
                                    }
                                    app.parley.android.ui.components.PickMark(k in picked)
                                }
                                if (i < kinds.lastIndex) Divider(start = 16.dp)
                            }
                        }
                        Txt(if (network == "roaming") t("settings.autoDownload.roamingNote") else t("settings.autoDownload.sheetNote"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 21.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(start = 36.dp, end = 36.dp, bottom = 20.dp).offset(y = (-14).dp))
                    }
                }
            }
            val strict = s.optBoolean("strictMode")
            ToggleRow(t("settings.autoDownload.strangers"), if (strict) t("settings.strict.held") else null, s.optBoolean("mediaStrangersTap"), icon = Lucide.userX, enabled = !strict, last = true) { set(JSONObject().put("mediaStrangersTap", it)) }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.quality.title"))
        Group {
            val q = s.optString("mediaQuality", "standard")
            SettingRow(Lucide.imageUp, t("settings.quality.row"), t("settings.quality.$q"), last = true) {
                app.parley.android.ui.components.Sheets.show(t("settings.quality.title")) { close ->
                    app.parley.android.ui.components.RadioCard(listOf("standard", "hd").map { Triple(it, t("settings.quality.$it"), null) }, q) { v -> set(JSONObject().put("mediaQuality", v)); close() }
                }
            }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.storage.network"))
        Group { ToggleRow(t("settings.storage.lessData"), on = s.optBoolean("lessDataCalls"), icon = Lucide.phone, last = true) { set(JSONObject().put("lessDataCalls", it)) } }
        // settings.tsx PowerSaving: off, on, or on by itself when the battery runs low.
        app.parley.android.ui.components.GroupTitle(t("settings.storage.power"))
        val power = s.optString("powerSaving", "off")
        app.parley.android.ui.components.Segmented(
            listOf("off" to t("settings.storage.powerOff"), "on" to t("settings.storage.powerOn"), "auto" to t("settings.storage.powerAuto")), power,
            Modifier.padding(start = 16.dp, end = 16.dp, bottom = if (power == "auto") 8.dp else 24.dp),
        ) { set(JSONObject().put("powerSaving", it)) }
        if (power == "auto") {
            val bm = context.getSystemService(android.os.BatteryManager::class.java)
            val level = bm?.getIntProperty(android.os.BatteryManager.BATTERY_PROPERTY_CAPACITY) ?: -1
            if (level in 0..20) Txt(t("settings.storage.powerAutoNow", "percent" to java.text.NumberFormat.getPercentInstance(app.parley.android.data.Fmt.javaLocale).format(level / 100.0)), P.type.footnote.copy(fontSize = 12.5.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(start = 20.dp, end = 20.dp, bottom = 24.dp))
            else Spacer(Modifier.height(16.dp))
        }
        // What the network has carried for Parley on this phone (lib/usage.ts), from the day counting began or was reset.
        app.parley.android.ui.components.GroupTitle(t("settings.storage.usage"))
        Group {
            val usage = app.parley.android.data.Usage
            LaunchedEffect(Unit) { while (true) { usage.refresh(context); kotlinx.coroutines.delay(5000) } }
            val rows = listOf(
                t("settings.storage.sent") to usage.sent, t("settings.storage.received") to usage.received,
                t("settings.storage.mediaSent") to usage.mediaSent, t("settings.storage.mediaReceived") to usage.mediaReceived,
            )
            rows.forEach { (label, value) ->
                Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Txt(label, P.type.body.copy(fontSize = 15.sp), weight = androidx.compose.ui.text.font.FontWeight.Medium, modifier = Modifier.weight(1f))
                    Txt(app.parley.android.data.Fmt.bytes(value), P.type.subhead.copy(fontSize = 14.sp, fontFeatureSettings = "tnum"), color = P.colors.mutedForeground)
                }
                Divider(start = 16.dp)
            }
            SettingRow(Lucide.rotateCcw, t("settings.storage.resetUsage"), chevron = false, last = true) { usage.reset(context) }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.storage.saved"))
        Group {
            val chats by repo.chats.collectAsStateWithLifecycle()
            val counts = remember(chats.size) { runCatching { JSONObject(repo.engine.savedCounts()) }.getOrDefault(JSONObject()) }
            val docs = counts.optLong("docs")
            val rows = listOf(
                t("settings.storage.chats") to app.parley.android.data.Fmt.number(chats.size),
                t("settings.storage.texts") to app.parley.android.data.Fmt.number(counts.optLong("texts")),
                t("settings.storage.media") to app.parley.android.data.Fmt.number(counts.optLong("media")),
                t("settings.storage.documents") to if (docs > 0) t("settings.storage.documentsValue", "count" to app.parley.android.data.Fmt.number(docs), "size" to app.parley.android.data.Fmt.bytes(counts.optLong("docBytes"))) else t("settings.storage.none"),
                t("settings.storage.statuses") to t("settings.storage.statusesValue", "mine" to counts.optInt("statusesMine"), "others" to counts.optInt("statusesOthers")),
                t("settings.storage.calls") to app.parley.android.data.Fmt.number(repo.engine.calls().size),
            )
            rows.forEachIndexed { i, (label, value) ->
                Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Txt(label, P.type.body.copy(fontSize = 15.sp), weight = androidx.compose.ui.text.font.FontWeight.Medium, modifier = Modifier.weight(1f))
                    Txt(value, P.type.subhead.copy(fontSize = 14.sp, fontFeatureSettings = "tnum"), color = P.colors.mutedForeground)
                }
                if (i < rows.lastIndex) Divider(start = 16.dp)
            }
        }
        // Chats brought in from other apps are read on the website for now; the row opens it there.
        Group { SettingRow(Lucide.fileUp, t("settings.import.row.title"), last = true) { nav.push(Route.Imports) } }
        Group { DownloadDataRow(last = true) }
    }
}
