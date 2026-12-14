package app.parley.android.ui.settings

import androidx.compose.ui.draw.dropShadow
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
import app.parley.android.ui.components.SectionLabel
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
    Column(Modifier.fillMaxSize().background(P.colors.background)) {
        BackHeader(title, onBack = { nav.pop() })
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).navigationBarsPadding().imePadding().padding(bottom = 28.dp)) { content() }
    }
}

/** An on/off switch drawn the iOS way: a pill whose knob slides across, filling with the app's ink when on. */
@Composable
fun Toggle(on: Boolean, modifier: Modifier = Modifier) {
    val c = P.colors
    // The website's switch: an ink-tinted track off, metal on; a white knob with a soft shadow that slides across.
    val track by animateColorAsState(if (on) c.metalMid else c.foreground.copy(alpha = 0.2f), label = "track")
    val x by animateDpAsState(if (on) 20.dp else 0.dp, spring(dampingRatio = 0.72f, stiffness = 700f), label = "knob")
    Box(modifier.size(width = 51.dp, height = 31.dp).clip(CircleShape).background(track).padding(2.dp)) {
        Box(
            Modifier.offset(x = x).size(27.dp)
                .dropShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 3.dp, color = androidx.compose.ui.graphics.Color.Black.copy(alpha = 0.18f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
                .clip(CircleShape).background(if (c.dark && on) c.metalText else androidx.compose.ui.graphics.Color.White),
        )
    }
}

/** A setting that is on or off: the whole row flips it. */
@Composable
fun ToggleRow(title: String, sub: String? = null, on: Boolean, last: Boolean = false, icon: app.parley.android.ui.icons.LineIcon? = null, onChange: (Boolean) -> Unit) {
    val c = P.colors
    Column {
        Row(
            Modifier.fillMaxWidth().semantics {
                role = Role.Switch
                stateDescription = if (on) "On" else "Off"
            }.heightIn(min = 60.dp).press(scaleTo = 0.99f) { onChange(!on) }.padding(horizontal = 17.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (icon != null) {
                Icon(icon, c.foreground, size = 22.dp, stroke = 1.8f)
                Spacer(Modifier.width(16.dp))
            }
            Column(Modifier.weight(1f)) {
                Txt(title, P.type.bodyMedium)
                if (sub != null) Txt(sub, P.type.footnote, color = c.mutedForeground)
            }
            Spacer(Modifier.width(12.dp))
            Toggle(on)
        }
        if (!last) Divider(start = if (icon != null) 55.dp else 17.dp)
    }
}

/** One of a few answers to a question: the chosen one carries a tick. */
@Composable
fun ChoiceRows(options: List<Pair<String, String>>, chosen: String, onChoose: (String) -> Unit) {
    val c = P.colors
    options.forEachIndexed { k, (value, label) ->
        Column {
            Row(
                Modifier.fillMaxWidth().semantics { role = Role.RadioButton; stateDescription = if (value == chosen) "Selected" else "" }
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

private val VISIBILITY = listOf("everyone" to "Everyone", "contacts" to "My contacts", "nobody" to "Nobody")
private fun visibilityLabel(v: String) = VISIBILITY.firstOrNull { it.first == v }?.second ?: "My contacts"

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
            if (!ok) Toasts.show("Your photo couldn't be changed. Check your connection and try again.")
        }
        Unit
    }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) scope.launch {
            val jpeg = withContext(Dispatchers.Default) { squarePhoto(context, uri) }
            if (jpeg == null) Toasts.show("That photo couldn't be opened.") else setPhoto(jpeg)
        }
    }
    SettingsPage(nav, "Profile") {
        Column(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Box(
                Modifier.size(128.dp).semantics { contentDescription = "Change profile photo"; role = Role.Button }.press(scaleTo = 0.96f) {
                    Overlays.show {
                        ActionSheet(
                            null,
                            listOfNotNull(
                                SheetAction("Choose a photo", Lucide.image) { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                                if (!me?.photo.isNullOrEmpty()) SheetAction("Remove photo", Lucide.trash, danger = true) { setPhoto(ByteArray(0)) } else null,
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
        SectionLabel("Name")
        Field(name, { if (it.length <= 40) name = it }, "Your name", Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Next)
        SectionLabel("About")
        Field(about, { if (it.length <= 140) about = it }, "A line about you", Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Done)
        Txt("Your photo and about line are encrypted. Only the people your privacy choices let in can see them.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 10.dp))
        if (changed) {
            PrimaryButton("Save", Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp), enabled = name.isNotBlank() && !saving, busy = saving) {
                saving = true
                scope.launch {
                    val ok = repo.setProfile(name.trim(), about.trim())
                    saving = false
                    if (!ok) Toasts.show("Your profile couldn't be saved. Check your connection and try again.")
                }
            }
        }
        Group {
            SettingRow(Lucide.atSign, "Username", "@" + (me?.handle ?: ""), last = true) { nav.push(Route.Username) }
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
        if (!Regex("^[a-z0-9_.]{3,30}$").matches(h)) { note = "3 to 30 letters, numbers, dots or underscores."; return@LaunchedEffect }
        delay(300)
        val taken = repo.engine.handleTaken(h)
        free = !taken
        note = if (taken) "That username is taken." else "That username is free."
    }
    SettingsPage(nav, "Username") {
        SectionLabel("Username")
        Field(handle, { handle = it.lowercase().filter { ch -> ch.isLetterOrDigit() || ch == '_' || ch == '.' }.take(30) }, "username", Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Done, lead = Lucide.atSign)
        note?.let { Txt(it, P.type.footnote, color = if (free) P.colors.foreground else P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp)) }
        next?.let { Txt("You can change it again ${When.lastSeen(it).removePrefix("last seen ")}.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp)) }
        Txt("People find you by your name or username. Changing it doesn't change your chats.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp))
        PrimaryButton("Change username", Modifier.fillMaxWidth().padding(16.dp), enabled = free && !saving, busy = saving) {
            saving = true
            scope.launch {
                val res = repo.action("changeUsername", JSONArray().put(handle.trim().lowercase()).toString())
                saving = false
                if (res?.optBoolean("ok") == true) nav.pop() else Toasts.show("That username couldn't be set. Try another.")
            }
        }
    }
}

// ----- Privacy, notifications, chats -----

@Composable
fun PrivacyScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    SettingsPage(nav, "Privacy") {
        SectionLabel("Who can see my")
        Group {
            SettingRow(Lucide.clock, "Last seen and online", visibilityLabel(s.optString("lastSeen"))) { nav.push(Route.Visibility("lastSeen", "Last seen and online")) }
            SettingRow(Lucide.user, "Profile photo", visibilityLabel(s.optString("photoVisibility"))) { nav.push(Route.Visibility("photoVisibility", "Profile photo")) }
            SettingRow(Lucide.info, "About", visibilityLabel(s.optString("aboutVisibility")), last = true) { nav.push(Route.Visibility("aboutVisibility", "About")) }
        }
        Group {
            ToggleRow("Read receipts", "When off, you won't send or see blue ticks. Groups always send them.", s.optBoolean("readReceipts", true), icon = Lucide.checkCheck) { repo.changeSettings(JSONObject().put("readReceipts", it)) }
            ToggleRow("Typing indicator", "Show others when you're typing, and see when they are.", s.optBoolean("typingIndicator", true), last = true, icon = Lucide.messageCircleMore) { repo.changeSettings(JSONObject().put("typingIndicator", it)) }
        }
        Group {
            val blocked = remember(s) { repo.engine.blocked().size }
            SettingRow(Lucide.ban, "Blocked", if (blocked == 0) "None" else if (blocked == 1) "1 person" else "$blocked people") { nav.push(Route.Blocked) }

            SettingRow(Lucide.shieldCheck, "Encryption", "End-to-end, post-quantum", last = true) { nav.push(Route.Info("Encryption", ENCRYPTION_TEXT)) }
        }
    }
}

/** Everyone, my contacts or nobody, for one part of the profile. */
@Composable
fun VisibilityScreen(nav: Navigator, key: String, title: String) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    SettingsPage(nav, title) {
        SectionLabel("Who can see it")
        Group { ChoiceRows(VISIBILITY, s.optString(key, "contacts")) { repo.changeSettings(JSONObject().put(key, it)) } }
        if (key == "lastSeen") Txt("If you don't share your last seen, you won't see other people's.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp))
    }
}

@Composable
fun NotificationsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    val n = s.optJSONObject("notifications") ?: JSONObject()
    val set = { k: String, v: Boolean -> repo.changeSettings(JSONObject().put("notifications", JSONObject(n.toString()).put(k, v).apply { if (k == "previews") put("previewsChosen", true) })) }
    SettingsPage(nav, "Notifications") {
        SectionLabel("Alerts")
        Group {
            ToggleRow("Messages", on = n.optBoolean("messages", true), icon = Lucide.messageCircle) { set("messages", it) }
            ToggleRow("Groups", on = n.optBoolean("groups", true), icon = Lucide.users) { set("groups", it) }
            ToggleRow("Calls", on = n.optBoolean("calls", true), icon = Lucide.phone) { set("calls", it) }
            ToggleRow("Reactions", on = n.optBoolean("reactions", true), icon = Lucide.heart) { set("reactions", it) }
            ToggleRow("Mentions in updates", on = n.optBoolean("status", true), last = true, icon = Lucide.atSign) { set("status", it) }
        }
        Group {
            ToggleRow("Show previews", "The message itself in the alert, opened on this phone.", n.optBoolean("previews", true), icon = Lucide.eye) { set("previews", it) }
            ToggleRow("Sounds", on = n.optBoolean("sounds", true), last = true, icon = Lucide.volume2) { set("sounds", it) }
        }
        Txt("Alerts are sealed end to end: Parley's server sends them without being able to read them.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 6.dp))
    }
}

@Composable
fun ChatSettingsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    SettingsPage(nav, "Chats") {
        Group {
            ToggleRow("Enter key sends", "The keyboard's return key sends instead of starting a new line.", s.optBoolean("enterToSend", false), icon = Lucide.keyboard) { repo.changeSettings(JSONObject().put("enterToSend", it)) }
            ToggleRow("Keep chats archived", "Archived chats stay archived when a new message comes.", s.optBoolean("keepArchived", true), icon = Lucide.archive) { repo.changeSettings(JSONObject().put("keepArchived", it)) }
            ToggleRow("Full quality photos", "Photos go up as they were taken, not made smaller.", s.optBoolean("fullQualityPhotos", false), icon = Lucide.image) { repo.changeSettings(JSONObject().put("fullQualityPhotos", it)) }
            ToggleRow("Link previews", "A card with the page's title and picture, for links you send and get. Parley's server fetches the page for the link alone.", s.optBoolean("linkPreviews", true), last = true, icon = Lucide.link) { repo.changeSettings(JSONObject().put("linkPreviews", it)) }
        }
        Group {
            SettingRow(Lucide.clock, "Default message timer", timerLabel(s.optString("defaultDisappearing", "7d")), last = true) { nav.push(Route.Timer(null)) }
        }
    }
}

// ----- Disappearing messages -----

val TIMERS = listOf("off" to "Off", "24h" to "24 hours", "7d" to "7 days", "90d" to "90 days")

fun timerLabel(timer: String): String = TIMERS.firstOrNull { it.first == timer }?.second ?: "Off"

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
    SettingsPage(nav, if (chatId == null) "Default message timer" else "Disappearing messages") {
        Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(Lucide.clock, P.colors.foreground, size = 40.dp, stroke = 1.6f)
            Spacer(Modifier.height(12.dp))
            Txt(
                if (chatId == null) "Chats you start from now on begin with this timer. Each chat can still have its own."
                else "Messages in this chat go once they're older than the time you choose. Starred messages stay. It changes what this phone and your other devices keep, not what the other person keeps.",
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
                    if (!ok) { chosen = was; app.parley.android.ui.components.Toasts.show("The timer couldn't be changed. Check your connection.") }
                }
            }
        }
    }
}

// ----- Account -----

@Composable
fun AccountScreen(nav: Navigator) {
    SettingsPage(nav, "Account") {
        Group {
            SettingRow(Lucide.user, "Profile") { nav.push(Route.Profile) }
            SettingRow(Lucide.atSign, "Username") { nav.push(Route.Username) }
            SettingRow(Lucide.smartphone, "Devices", "Where you're signed in", last = true) { nav.push(Route.Devices) }
        }
        Group {
            SettingRow(Lucide.trash, "Delete account", danger = true, last = true) { nav.push(Route.DeleteAccount) }
        }
    }
}

/** Where this account is signed in, each one removable, and this phone marked. */
@Composable
fun DevicesScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val devices = remember { mutableStateListOf<JSONObject>() }
    var loaded by remember { mutableStateOf(false) }
    suspend fun load() {
        val res = repo.action("getDevices", "[]")
        val arr = res?.optJSONArray("devices") ?: JSONArray()
        devices.clear()
        for (k in 0 until arr.length()) devices.add(arr.getJSONObject(k))
        loaded = true
    }
    LaunchedEffect(Unit) { load() }
    SettingsPage(nav, "Devices") {
        if (!loaded) Box(Modifier.fillMaxWidth().padding(40.dp), contentAlignment = Alignment.Center) { Spinner(P.colors.foreground) }
        else Group {
            devices.forEachIndexed { k, d ->
                val current = d.optBoolean("current")
                Column {
                    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(if (d.optString("device").contains("Android", true) || d.optString("device").contains("iPhone", true)) Lucide.smartphone else Lucide.monitor, P.colors.foreground, size = 22.dp)
                        Spacer(Modifier.width(14.dp))
                        Column(Modifier.weight(1f)) {
                            Txt(d.optString("device").ifBlank { "A device" }, P.type.bodyMedium, maxLines = 1)
                            Txt(if (current) "This phone" else "Last active " + When.short(d.optLong("lastSeen")), P.type.footnote, color = P.colors.mutedForeground)
                        }
                        if (!current) Txt("Sign out", P.type.subhead, color = P.colors.destructive, modifier = Modifier.press {
                            scope.launch {
                                repo.action("removeDevice", JSONArray().put(d.optString("id")).toString())
                                load()
                            }
                        }.padding(8.dp))
                    }
                    if (k < devices.lastIndex) Divider(start = 52.dp)
                }
            }
        }
        if (devices.size > 1) Group {
            SettingRow(Lucide.logOut, "Sign out of all other devices", danger = true, last = true) {
                scope.launch {
                    repo.action("signOutOtherDevices", "[]")
                    load()
                }
            }
        }
    }
}

/** Deleting the account, for good, behind its password. */
@Composable
fun DeleteAccountScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var password by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var problem by remember { mutableStateOf<String?>(null) }
    SettingsPage(nav, "Delete account") {
        Txt(
            "This deletes your account, your profile and your messages from Parley's server, on every device. It can't be undone.",
            P.type.body,
            modifier = Modifier.padding(horizontal = 22.dp, vertical = 10.dp),
        )
        SectionLabel("Your password")
        Field(password, { password = it }, "Password", Modifier.fillMaxWidth().padding(horizontal = 16.dp), password = true, ime = ImeAction.Done)
        problem?.let { Txt(it, P.type.subhead, color = P.colors.destructive, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp)) }
        Spacer(Modifier.height(12.dp))
        Box(
            Modifier.fillMaxWidth().padding(horizontal = 16.dp).height(52.dp).clip(RoundedCornerShape(16.dp)).background(if (password.isNotEmpty()) P.colors.destructive else P.colors.muted)
                .press(enabled = password.isNotEmpty() && !busy) {
                    busy = true
                    problem = null
                    scope.launch {
                        val res = repo.action("deleteAccount", JSONArray().put(password).toString())
                        busy = false
                        if (res?.optBoolean("ok") != true) problem = "That password isn't right, or the account couldn't be deleted. Try again."
                    }
                },
            contentAlignment = Alignment.Center,
        ) {
            if (busy) Spinner(P.colors.background, 20.dp) else Txt("Delete my account", P.type.headline, color = if (password.isNotEmpty()) androidx.compose.ui.graphics.Color.White else P.colors.mutedForeground)
        }
    }
}

const val ENCRYPTION_TEXT = "Every message, reaction and call key is sealed on this phone before it leaves, with Olm and Megolm (the double ratchet), and sealed again with ML-KEM-1024, so it stays closed even to a future quantum computer. Your photo and about line are sealed too, under a key only the people you let in hold. Parley's servers carry only sealed copies."

/** App lock: on or off, and how long Parley may be away before it asks again. This phone's own setting. */
@Composable
fun AppLockScreen(nav: Navigator) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val lock = app.parley.android.data.AppLock
    SettingsPage(nav, "App lock") {
        Group {
            ToggleRow("Lock Parley", "Ask for your fingerprint, face or screen lock to open Parley. Calls can still be answered.", lock.enabled, last = true, icon = Lucide.lockKeyhole) { on ->
                if (on && !lock.possible(context)) app.parley.android.ui.components.Toasts.show("Set a screen lock on this phone first.")
                else {
                    lock.set(context, on)
                    if (android.os.Build.VERSION.SDK_INT >= 33) (context as? android.app.Activity)?.setRecentsScreenshotEnabled(!on)
                }
            }
        }
        if (lock.enabled) {
            SectionLabel("Lock after")
            Group { ChoiceRows(lock.AFTER.map { it.first.toString() to it.second }, lock.after.toString()) { lock.set(context, true, it.toLong()) } }
        }
        Txt("This is set on this phone only. Your other devices keep their own.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp))
    }
}

/** Safety (the website's): app lock, security notifications and linked devices. */
@Composable
fun SafetyScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    val lock = app.parley.android.data.AppLock
    SettingsPage(nav, "Safety") {
        SectionLabel("App lock")
        Group { SettingRow(Lucide.lockKeyhole, "App lock", if (lock.enabled) lock.AFTER.firstOrNull { it.first == lock.after }?.second ?: "On" else "Off", last = true) { nav.push(Route.AppLock) } }
        SectionLabel("Encryption")
        Group {
            ToggleRow("Security notifications", "Say in a chat when the person's safety number changes, as when they sign in on a new phone.", s.optBoolean("securityAlerts", true), last = true, icon = Lucide.shieldCheck) { repo.changeSettings(JSONObject().put("securityAlerts", it)) }
        }
        Group {
            SettingRow(Lucide.ban, "Blocked") { nav.push(Route.Blocked) }
            SettingRow(Lucide.laptop, "Linked devices", last = true) { nav.push(Route.Devices) }
        }
    }
}

/** Appearance (the website's): light, dark or automatic, and the size of the words. */
@Composable
fun AppearanceScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    SettingsPage(nav, "Appearance") {
        SectionLabel("Theme")
        app.parley.android.ui.components.Segmented(listOf("light" to "Light", "dark" to "Dark", "auto" to "Automatic"), s.optString("theme", "light").let { if (it == "schedule") "auto" else it }, Modifier.padding(horizontal = 16.dp, vertical = 4.dp)) {
            repo.changeSettings(JSONObject().put("theme", it))
        }
        SectionLabel("Text size")
        val scale = s.optDouble("textScale", 1.0)
        app.parley.android.ui.components.Segmented(listOf("1" to "Default", "1.12" to "Larger", "1.25" to "Largest"), if (scale >= 1.2) "1.25" else if (scale >= 1.1) "1.12" else "1", Modifier.padding(horizontal = 16.dp, vertical = 4.dp)) {
            repo.changeSettings(JSONObject().put("textScale", it.toDouble()))
        }
        Txt("Set on your account, so your other devices look the same.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 10.dp))
    }
}

/** Your data: what this phone keeps, and clearing the copies of media it can fetch again. */
@Composable
fun YourDataScreen(nav: Navigator) {
    val context = androidx.compose.ui.platform.LocalContext.current
    var size by remember { mutableStateOf<Long?>(null) }
    var tick by remember { mutableStateOf(0) }
    LaunchedEffect(tick) { size = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { context.cacheDir.walkBottomUp().filter { it.isFile }.sumOf { it.length() } } }
    SettingsPage(nav, "Your data") {
        SectionLabel("This phone")
        Group {
            SettingRow(Lucide.hardDrive, "Saved media", size?.let { app.parley.android.data.Documents.sizeText(it) } ?: "Working it out…", last = true) {}
        }
        Group {
            SettingRow(Lucide.trash, "Clear saved media", danger = true, last = true) {
                context.cacheDir.listFiles()?.forEach { it.deleteRecursively() }
                tick++
                app.parley.android.ui.components.Toasts.show("Saved media cleared. It downloads again when you open it.")
            }
        }
        Txt("Messages stay. Photos, videos and voice messages are fetched again, still end-to-end encrypted, when you open them.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp))
    }
}
