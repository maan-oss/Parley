package app.parley.android.ui.chats

import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.nav.morphKey
import app.parley.android.ui.remembered
import androidx.compose.ui.graphics.graphicsLayer
import android.graphics.Bitmap
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.statusBars
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.edgeTop
import app.parley.android.ui.components.PresenceDot
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Card
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.GroupTitle
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.QrPlate
import app.parley.android.ui.components.RadioCard
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.settings.SettingRow
import app.parley.android.ui.settings.ToggleRow
import app.parley.android.ui.settings.bannerTone
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.Wallpapers
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.ChatRow
import uniffi.parley_core.Person

private const val SHORTCUT_LIMIT = 6
private const val MEMBERS_SHOWN = 10

private fun strings(o: JSONObject?, key: String): List<String> = o?.optJSONArray(key)?.let { a -> (0 until a.length()).map { a.optString(it) } } ?: emptyList()

/** lib/mute.ts muteSummary: "Muted always", "Muted until 9:40 pm", "Muted until Sat 9:40 pm", "Muted until 19 Oct", or Off. */
fun muteSummary(mutedUntil: Long, now: Long = System.currentTimeMillis()): String {
    if (mutedUntil == -1L) return t("info.mute.summaryAlways")
    if (mutedUntil <= now) return t("info.mute.summaryOff")
    val loc = app.parley.android.data.Fmt.javaLocale
    val time = app.parley.android.data.Fmt.clock(mutedUntil)
    if (android.text.format.DateUtils.isToday(mutedUntil)) return t("info.mute.summaryUntil", "time" to time)
    if (mutedUntil - now < 6 * 86_400_000L) return t("info.mute.summaryUntilDay", "day" to java.text.SimpleDateFormat("EEE", loc).format(java.util.Date(mutedUntil)), "time" to time)
    return t("info.mute.summaryUntilDate", "date" to java.text.SimpleDateFormat(android.text.format.DateFormat.getBestDateTimePattern(loc, "dMMM"), loc).format(java.util.Date(mutedUntil)))
}

/** group-admin.tsx permissionsSummary: which of edit info, send and add people only admins may do. */
private fun permissionsSummary(raw: JSONObject): String {
    val p = raw.optJSONObject("permissions") ?: JSONObject()
    val only = (if (p.optString("editInfo", "admins") == "admins") "e" else "") + (if (p.optString("send", "all") == "admins") "s" else "") + (if (p.optString("addMembers", "all") == "admins") "a" else "")
    return if (only.isEmpty()) t("groups.summary.none") else t("groups.summary.$only")
}

private fun mayInGroup(chat: ChatRow, raw: JSONObject, me: String, action: String): Boolean {
    if (chat.kind == "direct" || chat.exited) return false
    if (me in strings(raw, "admins")) return true
    if (chat.kind == "announcement") return false
    val defaults = mapOf("editInfo" to "admins", "send" to "all", "addMembers" to "all", "tags" to "all", "viral" to "all")
    return (raw.optJSONObject("permissions")?.optString(action, defaults[action]) ?: defaults[action]) == "all"
}

/** The website's info screen (info.tsx): a person's (Contact info) or a group's (Group info), the same page for both. */
@Composable
fun InfoScreen(nav: Navigator, chatId: String) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val chats by repo.chats.collectAsStateWithLifecycle()
    val settings by repo.settings.collectAsStateWithLifecycle()
    val meP by repo.me.collectAsStateWithLifecycle()
    val chat = chats.firstOrNull { it.id == chatId } ?: repo.chat(chatId)
    if (chat == null) {
        Box(Modifier.fillMaxSize().background(c.background).statusBarsPadding().padding(32.dp)) { Txt(t("info.gone"), P.type.body, color = c.mutedForeground) }
        return
    }
    val me = meP?.id ?: ""
    val raw = remember(chat.rawJson) { runCatching { JSONObject(chat.rawJson) }.getOrDefault(JSONObject()) }
    val isGroup = chat.kind != "direct"
    val selfChat = chat.kind == "direct" && chat.memberIds.all { it == me }
    val partner: Person? = if (!isGroup) chat.otherId?.let { repo.person(it) } else null
    val business = remember(partner?.id) { partner?.takeIf { !it.isMe }?.let { app.parley.android.ui.thread.businessOf(it.id) } }
    val shareUser: Person? = partner ?: if (selfChat) meP else null
    val blocked = chat.blocked
    val removed = remember(settings, partner, chats) { partner != null && runCatching { JSONArray(repo.engine.single("removedContacts")) }.getOrNull()?.let { a -> (0 until a.length()).any { a.optString(it) == partner.id } } == true }
    val info = remember(chats, chatId) { if (isGroup) repo.engine.groupInfo(chatId) else null }
    val admins = strings(raw, "admins")
    val amAdmin = isGroup && !chat.exited && me in admins
    val canSetPrivacy = !chat.exited && (chat.kind == "direct" || amAdmin)
    val canAddPeople = mayInGroup(chat, raw, me, "addMembers")
    val canEditInfo = mayInGroup(chat, raw, me, "editInfo")
    val canEditText = canEditInfo && chat.kind == "group"
    val encrypted = raw.has("nameCipher")
    val canInvite = chat.kind == "group" && !chat.exited && canAddPeople
    val privacy = raw.optBoolean("advancedPrivacy")
    val canExport = !privacy
    val first = partner?.name?.substringBefore(' ')?.ifEmpty { null } ?: chat.name
    val tags = remember(chats, chatId) { if (isGroup) runCatching { JSONObject(repo.engine.memberTags(chatId)) }.getOrDefault(JSONObject()) else JSONObject() }
    val canTagSelf = chat.kind == "group" && !chat.exited && encrypted && (me in admins || (raw.optJSONObject("permissions")?.optString("tags", "all") ?: "all") == "all")
    val mayTag = { target: String -> chat.kind == "group" && !chat.exited && encrypted && (me in admins || (target == me && canTagSelf)) }
    val shortcuts = remember(chats) { runCatching { JSONArray(repo.engine.single("shortcuts")).let { a -> (0 until a.length()).map { a.optString(it) } } }.getOrDefault(emptyList()) }
    val isShortcut = chat.id in shortcuts
    val banner by produceState(if (isGroup) "" else partner?.banner ?: (if (selfChat) meP?.banner else "") ?: "", chat.rawJson, partner?.banner) {
        value = if (isGroup) withContext(Dispatchers.IO) { repo.engine.chatBanner(chatId) } else (partner?.banner ?: if (selfChat) meP?.banner ?: "" else "")
    }
    val bandHue = if (isGroup) raw.optInt("bannerHue", chat.hue).let { if (raw.isNull("bannerHue") || !raw.has("bannerHue")) chat.hue else it } else chat.hue
    val starred by produceState(0, chat.id, chat.lastAt) { value = withContext(Dispatchers.IO) { runCatching { repo.engine.starred(chat.id).size }.getOrDefault(0) } }
    val shared by produceState(0, chat.id, chat.lastAt) { value = withContext(Dispatchers.IO) { runCatching { repo.engine.sharedCount(chat.id) }.getOrDefault(0) } }
    val strip by produceState(emptyList<String>(), chat.id, chat.lastAt) {
        value = withContext(Dispatchers.IO) { runCatching { repo.engine.shared(chat.id, "media").filter { it.kind == "image" || it.kind == "album" }.flatMap { m -> m.media.map { it.src } }.takeLast(4).reversed() }.getOrDefault(emptyList()) }
    }
    val hasMessages = chat.lastAt > 0
    val now = System.currentTimeMillis()
    val muted = chat.mutedUntil == -1L || chat.mutedUntil > now
    val members = remember(info) {
        val rank = { m: uniffi.parley_core.Member -> if (m.person.id == me) 0 else if (m.admin) 1 else 2 }
        info?.members?.sortedWith(compareBy<uniffi.parley_core.Member>({ rank(it) }, { it.person.name.lowercase() })) ?: emptyList()
    }
    val many = members.size > MEMBERS_SHOWN + 2
    val toggleShortcut = {
        if (!isShortcut && shortcuts.size >= SHORTCUT_LIMIT) Toasts.show(t("errors.chats.shortcutsFull", "max" to SHORTCUT_LIMIT))
        else {
            scope.launch { runCatching { repo.engine.act(JSONObject().put("type", "shortcut").put("chatId", chat.id).put("value", !isShortcut).toString()) } }
            Toasts.show(if (isShortcut) t("chats.shortcut.removed") else t("info.shortcutAdded"))
        }
    }
    val act = { op: JSONObject -> scope.launch { runCatching { repo.engine.act(op.toString()) }.onFailure { Toasts.show(t("errors.network")) } }; Unit }
    val openInvite = {
        scope.launch {
            val url = try { repo.engine.inviteLink(chat.id, false) } catch (e: Exception) { null }
            if (url == null) Toasts.show(t("errors.network")) else InviteLink.open(chat, url, encrypted)
        }
        Unit
    }
    // The pictures a group's editors change from here: the photo, and the banner over it.
    var pictureFor by remember { mutableStateOf("photo") }
    val putPicture = { field: String, bytes: ByteArray ->
        scope.launch {
            val ok = runCatching { repo.engine.setChatPicture(chat.id, field, bytes, "image/jpeg") }.isSuccess
            Toasts.show(
                when {
                    !ok -> t("errors.network")
                    field == "banner" -> t(if (bytes.isEmpty()) "settings.profile.bannerRemoved" else "settings.profile.bannerUpdated")
                    else -> t(if (bytes.isEmpty()) "info.photo.removed" else "info.photo.updated")
                },
            )
        }
        Unit
    }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) scope.launch {
            val jpeg = withContext(Dispatchers.Default) { if (pictureFor == "banner") app.parley.android.ui.settings.widePhoto(context, uri) else app.parley.android.ui.settings.squarePhotoOf(context, uri) }
            if (jpeg == null) Toasts.show(t("errors.network")) else putPicture(pictureFor, jpeg)
        }
    }
    val pictureMenu = { field: String ->
        pictureFor = field
        val has = if (field == "banner") banner.isNotEmpty() else chat.photo.isNotEmpty()
        Menus.show(
            MenuSpec(
                listOfNotNull(
                    MenuItem("gallery", t("media.photo.gallery"), Lucide.imagePlus) { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                    if (field == "banner") MenuItem("colour", t("info.banner.colour"), Lucide.palette) { BannerTone.open(raw.optInt("bannerHue", -1).takeIf { raw.has("bannerHue") && !raw.isNull("bannerHue") }, { hue -> act(JSONObject().put("type", "chatTone").put("chatId", chat.id).put("hue", hue ?: JSONObject.NULL)) }) { pictureFor = "banner"; pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) } } else null,
                    if (has) MenuItem("remove", t(if (field == "banner") "media.banner.remove" else "media.photo.remove"), Lucide.trash, danger = true, divider = true) {
                        if (field == "banner") Confirm.show(t("media.banner.remove"), t("media.banner.removeBody"), t("media.banner.removeAction"), danger = true) { putPicture("banner", ByteArray(0)) }
                        else Confirm.show(t("media.photo.removeGroup"), t("media.photo.removeBodyOther"), t("media.photo.removeAction"), danger = true) { putPicture("photo", ByteArray(0)) }
                    } else null,
                ),
                title = t(if (field == "banner") "media.banner.title" else "media.photo.group"),
            ),
        )
    }
    val editName = {
        TextEdit.open(t("info.editName"), t("info.editName"), info?.name ?: chat.name, 60, required = true, preview = Triple(chat.name, chat.hue, chat.photo)) { name ->
            scope.launch { runCatching { repo.engine.editGroup(chat.id, name, info?.description ?: "") }.onFailure { Toasts.show(t("errors.network")) } }
        }
    }
    val menu = {
        val items = mutableListOf(
            MenuItem("pin", if (chat.pinned) t("chats.row.unpin") else t("chats.row.pin"), if (chat.pinned) Lucide.pinOff else Lucide.pin, strip = true) { act(JSONObject().put("type", "chat").put("chatId", chat.id).put("patch", JSONObject().put("pinned", !chat.pinned))) },
            MenuItem("read", if (chat.unread > 0) t("chats.swipe.read") else t("chats.swipe.unread"), if (chat.unread > 0) Lucide.eye else Lucide.eyeOff, strip = true) {
                if (chat.unread > 0) act(JSONObject().put("type", "read").put("chatId", chat.id)) else act(JSONObject().put("type", "chat").put("chatId", chat.id).put("patch", JSONObject().put("unread", 1)))
            },
            MenuItem("shortcut", if (isShortcut) t("chats.shortcut.remove") else t("chats.shortcut.add"), Lucide.zap) { toggleShortcut() },
        )
        if (shareUser != null) items += MenuItem("share", t("info.share.contact"), Lucide.qrCode) { ShareContact.open(shareUser) }
        if (canInvite) items += MenuItem("invite", t("groups.invite.title"), Lucide.link2) { openInvite() }
        if (canExport) items += MenuItem("export", t("info.export"), Lucide.share) { ExportChat.open(chat) }
        if (isGroup && canEditInfo) items += MenuItem("banner", t("media.banner.title"), Lucide.imagePlus) { scope.launch { kotlinx.coroutines.delay(280); pictureMenu("banner") } }
        if (!chat.locked && !chat.exited) items += MenuItem("folder", t("chats.folders.addTo"), Lucide.folderInput) { FolderEditor.addTo(chat.id) }
        items += MenuItem("clear", t("info.clear.action"), Lucide.eraser, danger = true, divider = true) { Decisions.clear(chat, nav, hasMessages, privacy) }
        Menus.show(MenuSpec(items))
    }
    val actions = buildList {
        if (chat.kind == "group" && !chat.exited) {
            add(Triple(Lucide.phone, t("info.action.audio")) { app.parley.android.calls.CallPermissions.ask(false) { ok -> if (ok) app.parley.android.calls.GroupCalls.start(chat.id, false) } })
            add(Triple(Lucide.video, t("info.action.video")) { app.parley.android.calls.CallPermissions.ask(true) { ok -> if (ok) app.parley.android.calls.GroupCalls.start(chat.id, true) } })
        }
        if (partner != null && !blocked && !chat.exited) {
            add(Triple(Lucide.phone, t("info.action.audio")) { app.parley.android.calls.CallPermissions.ask(false) { ok -> if (ok) app.parley.android.calls.Calls.start(partner.id, false) } })
            add(Triple(Lucide.video, t("info.action.video")) { app.parley.android.calls.CallPermissions.ask(true) { ok -> if (ok) app.parley.android.calls.Calls.start(partner.id, true) } })
            add(Triple(Lucide.calendarClock, t("info.action.schedule")) { app.parley.android.ui.calls.scheduleSheet(null, presetUserId = partner.id) })
        }
        if (canAddPeople) add(Triple(Lucide.plus, t("groups.share.add")) { addPeople(chat, members.map { it.person.id }) })
        add(Triple(Lucide.search, t("common.search")) { nav.toThread(chat.id, find = true) })
    }

    // As Settings' own top (settings/SettingsHome.kt): the photo large in the middle, the name under it, floating keys at the two
    // ends. Scrolled, the photo is drawn into the camera and the name comes to stand between the keys; pulled down, a real photo
    // opens as wide as the screen. The banner (or the chat's own colour) lies behind the top and fades into the page.
    val pageScroll = rememberScrollState()
    val density = androidx.compose.ui.platform.LocalDensity.current
    val top = androidx.compose.foundation.layout.WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
    val behind = app.parley.android.ui.components.rememberGlassSource(c.background)
    val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
    fun scrolled() = pageScroll.value.toFloat()
    val pull = remember { app.parley.android.ui.settings.HeroPull(scope, { scrolled() <= 0.5f }) { feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove) } }
    val faceName = if (selfChat) meP?.name ?: chat.name else chat.name
    val facePhoto = if (selfChat) meP?.photo?.ifEmpty { null } ?: chat.photo else chat.photo
    val presence = if (chat.blocked || selfChat) "" else partner?.mode.orEmpty()
    val here = partner?.online == true && !chat.blocked && !selfChat
    val hero = 104.dp
    val photoTop = top + 74.dp
    val nameTop = photoTop + hero + 14.dp
    androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxSize().background(c.background)) {
        // As wide as this page, which on a tablet is less than the screen.
        val pageW = maxWidth
        val alone = !app.parley.android.ui.nav.LocalWide.current
        // It opens only once the large picture is here: pulled before that, it opened on nothing.
        val ready by produceState(false, facePhoto) { value = facePhoto.isNotEmpty() && repo.picture(facePhoto, maxSide = 1280) != null }
        val room = if (!ready || !alone) 0.dp else (minOf(pageW, 520.dp) - 18.dp - nameTop).coerceAtLeast(0.dp)
        pull.room = with(density) { room.toPx() }
        Box(Modifier.fillMaxSize().glassSource(behind)) {
            Box(Modifier.fillMaxWidth().height(top + 172.dp).graphicsLayer {
                val s = scrolled()
                translationY = -s * 0.5f
                alpha = (1f - (s - 40.dp.toPx()) / 130.dp.toPx()).coerceIn(0f, 1f) * (1f - pull.open).coerceIn(0f, 1f)
                compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen
            }.drawWithContent {
                drawContent()
                drawRect(Brush.verticalGradient(0.4f to Color.Black, 1f to Color.Transparent), blendMode = androidx.compose.ui.graphics.BlendMode.DstIn)
            }.bannerTone(bandHue, c.dark)) {
                if (banner.isNotEmpty()) {
                    val bmp by produceState<Bitmap?>(repo.cachedPicture(banner), banner) { if (value == null) value = repo.picture(banner, maxSide = 1500) }
                    bmp?.let { Image(it.remembered(), null, Modifier.matchParentSize(), contentScale = ContentScale.Crop) }
                }
            }
            if (alone) androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides androidx.compose.ui.unit.LayoutDirection.Ltr) {
                app.parley.android.ui.settings.MeltingPhoto(faceName, chat.hue, facePhoto, hero, photoTop, ::scrolled, pull) { with(density) { (nameTop + 34.dp).toPx() } + pull.room }
            }
            Column(Modifier.fillMaxSize().nestedScroll(pull).edgeTop(top).verticalScroll(pageScroll).navigationBarsPadding().padding(bottom = 40.dp)) {
            // Whoever may change the banner taps it, or picks it in ⋯.
            Box(Modifier.fillMaxWidth().height(photoTop).then(if (isGroup && canEditInfo) Modifier.press(scaleTo = 1f) { pictureMenu("banner") } else Modifier))
            Column(Modifier.fillMaxWidth().padding(start = 24.dp, end = 24.dp, bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Box(Modifier.size(hero).then(
                    when {
                        isGroup && canEditInfo -> Modifier.press(scaleTo = 1f) { pictureMenu("photo") }
                        ready && alone -> Modifier.press(scaleTo = 1f) { pull.settle(if (pull.open > 0.5f) 0f else 1f) }
                        else -> Modifier
                    },
                )) {
                    if (!alone) Avatar(faceName, chat.hue, facePhoto, hero, online = here, mode = presence)
                    // What sits on the photo's edge isn't part of the picture: gone as it starts to melt or open.
                    Box(Modifier.matchParentSize().graphicsLayer { alpha = (1f - scrolled() / 24.dp.toPx()).coerceIn(0f, 1f) * (1f - pull.open * 6f).coerceIn(0f, 1f) }) {
                        if (alone && (here || presence.isNotEmpty())) PresenceDot(presence, hero)
                        if (isGroup && canEditInfo) Box(Modifier.align(Alignment.BottomEnd).offset(10.dp, 10.dp).size(44.dp).clip(CircleShape).background(c.background).padding(4.dp).metal(c, CircleShape).press(scaleTo = 0.92f) { pictureMenu("photo") }, contentAlignment = Alignment.Center) {
                            Icon(Lucide.camera, c.metalText, size = 16.dp, stroke = 2f)
                        }
                    }
                }
                // The name's own room; the name itself is drawn once, over the page, and docks between the keys.
                Box(Modifier.fillMaxWidth().layout { m, k ->
                    val h = (46.dp.toPx() + pull.room * pull.open).toInt()
                    val p = m.measure(k.copy(minHeight = 0))
                    layout(p.width, h) { p.place(0, h - p.height) }
                }, contentAlignment = Alignment.Center) {
                    // The pencil right after the name: the same words, unseen, keep its place for it.
                    if (canEditText) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Spacer(Modifier.size(32.dp))
                    Txt(chat.name, P.type.title.copy(fontSize = 28.sp, lineHeight = 32.sp, letterSpacing = (-0.56).sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f, fill = false).graphicsLayer { alpha = 0f }.clearAndSetSemantics { })
                    Box(Modifier.size(32.dp).clip(CircleShape).glass(c, CircleShape).press(scaleTo = 0.92f) {
                        editName()
                    }, contentAlignment = Alignment.Center) { Icon(Lucide.pencil, c.mutedForeground, size = 14.dp, stroke = 1.9f) }
                    }
                }
                Txt(
                    if (isGroup) (if (chat.kind == "announcement") t("info.subtitle.channel", "count" to (raw.optInt("memberCount", members.size))) else t("info.subtitle.group", "count" to members.size)) else shareUser?.let { "@" + it.handle } ?: "",
                    P.type.subhead.copy(fontSize = 14.5.sp, lineHeight = 18.85.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp),
                )
                // Named by the person: their own name, as their profile has it, under the one given them.
                val cards by app.parley.android.data.ContactCards.cards.collectAsStateWithLifecycle()
                val ownName = remember(cards, partner?.id) { partner?.let { repo.profileName(it.id) } }
                if (ownName != null) Txt("~ $ownName", P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 1.dp))
                if (partner != null && !partner.online) Txt(app.parley.android.data.Fmt.lastSeenText(partner.online, partner.lastSeen), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 16.25.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 1.dp))
                if (business != null) Box(Modifier.padding(top = 2.dp)) { app.parley.android.ui.settings.BusinessPill(business) }
            }
            // The keys under the name: calls, schedule, add, search, as many across as there are.
            Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                actions.forEach { (icon, label, run) ->
                    Column(Modifier.weight(1f).glass(c, RoundedCornerShape(20.dp)).press(scaleTo = 0.96f) { run() }.padding(horizontal = 4.dp, vertical = 12.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(icon, c.foreground, size = 20.dp, stroke = 1.8f)
                        Txt(label, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), weight = FontWeight.Medium, maxLines = 1, align = TextAlign.Center)
                    }
                }
            }
            Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
                // About (a person) or the description (a group), as WhatsApp shows it under the buttons.
                if (partner != null && partner.about.isNotEmpty()) InfoCard {
                    Column(Modifier.padding(horizontal = 16.dp, vertical = 14.dp)) {
                        Txt(t("settings.account.about"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                        Txt(partner.about, P.type.body.copy(fontSize = 15.sp, lineHeight = 24.4.sp), modifier = Modifier.padding(top = 2.dp))
                    }
                }
                if (partner != null && !selfChat) ContactEdit.Rows(partner.id)
                // A business's public profile: its category and description, hours, address, website and email, and its catalogue.
                if (business != null && partner != null) Column {
                    app.parley.android.ui.settings.BusinessDetails(partner.id, business, preview = false, inset = false, onAsk = { item -> app.parley.android.ui.thread.askAbout(nav, partner.id, item) })
                }
                val description = info?.description ?: ""
                if (isGroup && (description.isNotEmpty() || canEditText)) InfoCard {
                    if (description.isNotEmpty()) Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 14.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Txt(t("info.descriptionLabel"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.weight(1f))
                            if (canEditText) Box(Modifier.size(28.dp).clip(CircleShape).press(scaleTo = 0.92f) { editDescription(chat, info?.name ?: chat.name, description) }, contentAlignment = Alignment.Center) { Icon(Lucide.pencil, c.mutedForeground, size = 14.dp) }
                        }
                        Txt(description, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 23.5.sp), modifier = Modifier.padding(top = 2.dp))
                    } else SettingRow(Lucide.plus, t("info.description.add"), chevron = false, last = true) { editDescription(chat, info?.name ?: chat.name, "") }
                }
                // The group's board: what it keeps at its top (Board.kt).
                if (chat.kind == "group" && encrypted && !chat.exited) BoardTile(chat.id)
                // Media, links and docs, with the latest photos under it; then Starred messages.
                InfoCard {
                    Column(Modifier.fillMaxWidth()) {
                        SettingRow(Lucide.images, t("info.media.title"), value = if (shared > 0) app.parley.android.data.Fmt.number(shared) else null, last = strip.isEmpty()) { nav.push(Route.SharedMedia(chat.id)) }
                        if (strip.isNotEmpty()) Row(Modifier.fillMaxWidth().padding(start = 52.dp, end = 16.dp, top = 2.dp, bottom = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            for (i in 0 until 4) Box(Modifier.weight(1f).aspectRatio(1f)) {
                                strip.getOrNull(i)?.let { src ->
                                    val bmp by produceState<Bitmap?>(repo.cachedPicture(src), src) { if (value == null) value = repo.picture(src, maxSide = 240) }
                                    Box(Modifier.fillMaxSize().clip(RoundedCornerShape(14.dp)).background(c.foreground.copy(alpha = 0.06f)).press(scaleTo = 0.96f) { nav.push(Route.SharedMedia(chat.id)) }) {
                                        bmp?.let { Image(it.remembered(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
                                    }
                                }
                            }
                        }
                        Box(Modifier.fillMaxWidth().padding(start = 54.dp).height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                        SettingRow(Lucide.star, t("chats.starred"), value = if (starred > 0) app.parley.android.data.Fmt.number(starred) else null, last = true) { nav.push(Route.Starred(chat.id)) }
                    }
                }
                // How this chat behaves for you.
                InfoCard(t("info.section.chat")) {
                    if (chat.screen.isEmpty() && !chat.exited && !selfChat) ToggleRow(t("chats.favorites.rowTitle"), on = chat.favorite, icon = Lucide.heart) { on ->
                        scope.launch { runCatching { repo.engine.setFavorite(chat.id, on) }.onFailure { Toasts.show(t("errors.network")) } }
                    }
                    SettingRow(if (muted) Lucide.bellOff else Lucide.bell, t("info.mute.title"), if (muted) muteSummary(chat.mutedUntil) else null) { askMute(chat) }
                    if (!chat.locked && !chat.exited) SettingRow(Lucide.folderInput, t("chats.folders.addTo")) { FolderEditor.addTo(chat.id) }
                    SettingRow(Lucide.bellRing, t("info.notify.title"), ChatNotify.summary(raw, settings)) { ChatNotify.open(chat.id) }
                    if (!selfChat) SettingRow(Lucide.imageDown, t("info.mediaDownload.title"), ChatNotify.mediaSummary(raw)) { ChatNotify.media(chat.id, raw.optString("mediaDownload", "default")) }
                    SettingRow(Lucide.timer, t("thread.disappearing.title"), if (chat.disappearing != "off") t("info.disappearing.rowOn", "length" to app.parley.android.ui.thread.disappearingLengthOf(chat.disappearing)) else null) { DisappearingSheet.open(chat) }
                    val wallLabel = Wallpapers.name(Wallpapers.chatWallpaper(chat.rawJson, settings))
                    val bubble = Wallpapers.chatBubble(chat.rawJson, settings)
                    val bubbleLabel = t("thread.wallpaper.bubble.${bubble.substringBefore('@').let { if (it == "auto") "auto" else "plain" }}")
                    SettingRow(Lucide.wallpaper, t("thread.wallpaper.title"), if (wallLabel == bubbleLabel) wallLabel else t("thread.wallpaper.summary", "wall" to wallLabel, "bubble" to bubbleLabel), last = true) { Wallpapers.open(chat.id, chat.rawJson) }
                }
                InfoCard(t("info.section.privacy")) {
                    if (chat.kind == "direct" && partner != null) {
                        // WhatsApp's Encryption row: what it means, and Verified once the safety number has been checked here.
                        @Suppress("UNUSED_VARIABLE") val tick = app.parley.android.ui.settings.Verified.tick.intValue
                        val checked = app.parley.android.ui.settings.Verified.of(partner.id) != null
                        SettingRow(if (checked) Lucide.badgeCheck else Lucide.shieldCheck, t("info.encryption.title"), if (checked) t("info.encryption.verified") else t("thread.intro.sealed")) { nav.push(Route.SafetyNumber(partner.id)) }
                    }
                    ToggleRow(t("info.lock.title"), on = chat.locked, icon = if (chat.locked) Lucide.lock else Lucide.lockOpen) { nav.push(Route.LockChat(chat.id, !chat.locked)) }
                    val rulesShown = amAdmin && chat.kind == "group"
                    ToggleRow(t("info.privacy.name"), if (!canSetPrivacy && chat.kind != "direct") t("info.privacy.adminsOnly") else null, privacy, icon = Lucide.shieldOff, enabled = canSetPrivacy, last = !rulesShown) { v -> act(JSONObject().put("type", "chatPrivacy").put("chatId", chat.id).put("value", v)) }
                    if (rulesShown) {
                        val approval = raw.optBoolean("joinApproval")
                        ToggleRow(t("info.joinApproval.title"), on = approval, icon = Lucide.userCheck) { v -> act(JSONObject().put("type", "joinApproval").put("chatId", chat.id).put("value", v)) }
                        if (approval) SettingRow(Lucide.userPlus, t("info.requests.title")) { JoinRequests.open(chat.id) }
                        SettingRow(Lucide.slidersHorizontal, t("info.permissions"), permissionsSummary(raw), last = true) { Permissions.open(chat.id) }
                    }
                }
                if (shareUser != null || canInvite || canExport) InfoCard(t("info.share.section")) {
                    if (shareUser != null) SettingRow(Lucide.qrCode, t("info.share.contact"), last = !canInvite && !canExport) { ShareContact.open(shareUser) }
                    if (canInvite) SettingRow(Lucide.link2, t("groups.invite.title"), last = !canExport) { openInvite() }
                    AnimatedVisibility(canExport, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) { SettingRow(Lucide.share, t("info.export"), last = true) { ExportChat.open(chat) } }
                }
                if (isGroup) InfoCard(t("info.members", "count" to if (chat.kind == "announcement") raw.optInt("memberCount", members.size) else members.size)) {
                    if (canTagSelf) SettingRow(Lucide.tag, t("groups.tags.yours"), tags.optString(me).ifEmpty { null }) { TextEdit.open(t("groups.tags.yours"), t("groups.tags.label"), tags.optString(me), 30, preview = Triple(meP?.name ?: "", meP?.hue ?: 0, meP?.photo ?: "")) { text -> saveTag(chat.id, me, text) } }
                    (if (many) members.take(MEMBERS_SHOWN) else members).forEach { m ->
                        MemberRow(m, tags.optString(m.person.id), me, chat.exited) { memberMenu(nav, chat, m, me, amAdmin, raw, tags.optString(m.person.id), mayTag(m.person.id)) }
                    }
                    if (many) SettingRow(Lucide.users, t("info.membersSeeAll", "count" to members.size), last = true) {
                        AllMembers.open(members) { m -> MemberRow(m, tags.optString(m.person.id), me, chat.exited) { memberMenu(nav, chat, m, me, amAdmin, raw, tags.optString(m.person.id), mayTag(m.person.id)) } }
                    }
                }
                // The groups you're both in, newest first, and a new group with them.
                if (partner != null && !selfChat) {
                    val common = chats.filter { g -> g.kind == "group" && !g.exited && g.screen.isEmpty() && !g.locked && partner.id in g.memberIds && me in g.memberIds }.sortedByDescending { it.lastAt }
                    var all by remember { mutableStateOf(false) }
                    InfoCard(if (common.isNotEmpty()) t("info.common.title", "count" to common.size) else t("info.common.none")) {
                        if (!blocked) Row(Modifier.fillMaxWidth().heightIn(min = 60.dp).press(scaleTo = 0.99f) { nav.push(Route.NewGroup) }.padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            Box(Modifier.size(42.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(Lucide.users, c.foreground, size = 20.dp, stroke = 1.8f) }
                            Txt(t("info.common.create", "name" to first), P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), modifier = Modifier.weight(1f))
                            Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.6f), size = 18.dp)
                        }
                        (if (all) common else common.take(4)).forEach { g ->
                            Row(Modifier.fillMaxWidth().heightIn(min = 60.dp).press(scaleTo = 0.99f) { nav.toThread(g.id) }.padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                                Avatar(g.name, g.hue, g.photo, 42.dp)
                                Column(Modifier.weight(1f)) {
                                    Txt(g.name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), maxLines = 1)
                                    val others = g.memberIds.filter { it != me && it != partner.id }.mapNotNull { repo.person(it)?.name?.substringBefore(' ') }
                                    val list = android.icu.text.ListFormatter.getInstance(app.parley.android.data.Fmt.javaLocale).format(listOf(first) + others.take(2))
                                    Txt(if (others.isEmpty()) t("info.common.justYou", "name" to first) else if (others.size > 2) t("info.common.withMore", "names" to list, "count" to others.size - 2) else list, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                                }
                            }
                        }
                        if (common.size > 4) Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).press(scaleTo = 0.99f) { all = !all }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally)) {
                            Txt(if (all) t("info.common.less") else t("info.common.all", "count" to common.size), P.type.subhead.copy(fontSize = 14.5.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                            val turn by animateFloatAsState(if (all) 180f else 0f, tween(200), label = "turn")
                            Icon(Lucide.chevronDown, c.mutedForeground, Modifier.graphicsLayer { rotationZ = turn }, size = 16.dp)
                        }
                    }
                }
                // What can't be undone comes last, in red. Each one asks first.
                InfoCard {
                    if (isGroup && !chat.exited) SettingRow(Lucide.logOut, t("info.exit.action"), danger = true, chevron = false) { Decisions.exit(chat, nav, admins, chat.memberIds.firstOrNull { it != me }?.let { repo.person(it)?.name?.substringBefore(' ') }) }
                    if (chat.kind == "direct" && partner != null && !selfChat && !blocked) SettingRow(if (removed) Lucide.userPlus else Lucide.userMinus, if (removed) t("info.contact.add") else t("info.contact.delete"), danger = !removed, chevron = false) {
                        val change = { v: Boolean -> act(JSONObject().put("type", "removeContact").put("userId", partner.id).put("value", v)); Toasts.show(t(if (v) "info.contact.deleted" else "info.contact.added", "name" to first)) }
                        if (removed) change(false) else Confirm.show(t("info.contact.deleteTitle", "name" to partner.name), t("info.contact.deleteBody"), t("info.contact.delete"), danger = true) { change(true) }
                    }
                    if (chat.kind == "direct" && partner != null && !selfChat) SettingRow(if (blocked) Lucide.userCheck else Lucide.userX, if (blocked) t("info.block.unblockName", "name" to first) else t("info.block.blockName", "name" to first), danger = !blocked, chevron = false) { Decisions.block(partner.id, partner.name, !blocked) }
                    if (!selfChat) SettingRow(Lucide.flag, if (isGroup) t("info.report.group") else t("info.report.contact"), danger = true, chevron = false) { ReportSheet.open(chat, null, nav) }
                    SettingRow(Lucide.eraser, t("info.clear.action"), danger = true, chevron = false) { Decisions.clear(chat, nav, hasMessages, privacy) }
                    SettingRow(Lucide.trash, if (isGroup && !chat.exited) t("info.delete.groupAction") else t("chats.row.delete"), danger = true, chevron = false, last = true) { Decisions.remove(chat, nav) }
                }
            }
            }
        }
        app.parley.android.ui.components.GlassOver(behind) {
            app.parley.android.ui.settings.HeroName(chat.name, nameTop, top + 8.dp, pageW, ::scrolled, { pull.room * pull.open }) { 1f }
            CircleButton(Lucide.chevronLeft, t("common.back"), Modifier.padding(start = 16.dp, top = top + 8.dp).morphKey("back", "chevron") { Icon(Lucide.chevronLeft, c.foreground, Modifier.offset(x = (-1).dp), size = 27.dp, stroke = 2f) }) { nav.pop() }
            Row(Modifier.align(Alignment.TopEnd).padding(end = 16.dp, top = top + 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                // Where the chat had its call key: Edit, a person's own details or a group's name. The one key grows into the other (KeyMorph).
                if ((partner != null && !selfChat) || canEditText) {
                    val face: @Composable () -> Unit = { Txt(t("thread.msg.edit"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.SemiBold, maxLines = 1) }
                    Box(
                        Modifier.height(44.dp).morphKey("call", "edit", face).liquidGlass(c, CircleShape).semantics { contentDescription = t(if (isGroup) "thread.msg.edit" else "info.contact.edit") }
                            .press(scaleTo = 0.94f) { if (isGroup) editName() else ContactEdit.open(partner!!.id) }.padding(horizontal = 16.dp),
                        contentAlignment = Alignment.Center,
                    ) { face() }
                }
                CircleButton(Lucide.ellipsis, t("common.more"), Modifier.morphKey("more", "ellipsis") { Icon(Lucide.ellipsis, c.foreground, size = 23.dp, stroke = 2f) }) { menu() }
            }
        }
    }
}

/** ui.tsx Group with mb-0 on the info page: its title over a card of rows, the space between groups set by the page. */
@Composable
private fun InfoCard(title: String? = null, content: @Composable ColumnScope.() -> Unit) {
    Column {
        if (title != null) Txt(title, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 16.dp, end = 16.dp, bottom = 8.dp))
        Card { Column(content = content) }
    }
}

/** A member in the list: picture 42, name (You for yourself), their tag and @handle, and Admin on the end. */
@Composable
private fun MemberRow(m: uniffi.parley_core.Member, tag: String, me: String, exited: Boolean, onOpen: () -> Unit) {
    val c = P.colors
    val isMe = m.person.id == me
    Row(
        Modifier.fillMaxWidth().heightIn(min = 60.dp).then(if (isMe || exited) Modifier else Modifier.press(scaleTo = 0.99f) { onOpen() }).padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Avatar(m.person.name, m.person.hue, m.person.photo, 42.dp)
        Column(Modifier.weight(1f)) {
            Txt(if (isMe) t("common.you") else m.person.name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), maxLines = 1)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                if (tag.isNotEmpty()) Box(Modifier.widthIn(max = 160.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)).padding(horizontal = 8.dp, vertical = 1.dp)) {
                    Txt(tag, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.foreground.copy(alpha = 0.8f), weight = FontWeight.Medium, maxLines = 1)
                }
                Txt("@" + m.person.handle, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, maxLines = 1)
            }
        }
        if (m.admin) Box(Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)).padding(horizontal = 10.dp, vertical = 4.dp)) {
            Txt(t("info.admin"), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 15.sp), color = c.foreground.copy(alpha = 0.75f), weight = FontWeight.SemiBold)
        }
    }
}

/** info.tsx memberItems: message them, their tag, make or dismiss as admin, remove. */
private fun memberMenu(nav: Navigator, chat: ChatRow, m: uniffi.parley_core.Member, me: String, amAdmin: Boolean, raw: JSONObject, tag: String, mayTag: Boolean) {
    val repo = ParleyApp.instance.repo
    val id = m.person.id
    val firstName = m.person.name.substringBefore(' ').ifEmpty { t("info.them") }
    val items = mutableListOf(MenuItem("message", t("info.member.message", "name" to firstName), Lucide.messageCircle) { messagePerson(nav, id) })
    if (mayTag) {
        items += MenuItem("tag", if (tag.isNotEmpty()) t("groups.tags.edit") else t("groups.tags.set"), Lucide.tag) { TextEdit.open(t("groups.tags.forName", "name" to firstName), t("groups.tags.label"), tag, 30, preview = Triple(m.person.name, m.person.hue, m.person.photo)) { saveTag(chat.id, id, it) } }
        if (tag.isNotEmpty()) items += MenuItem("untag", t("groups.tags.clear"), Lucide.eraser) { saveTag(chat.id, id, "") }
    }
    val maker = raw.optString("createdBy")
    if (amAdmin && chat.kind == "group" && !(maker == id && id != me)) {
        val change = { kind: String, value: Boolean -> repo.scope.launch { runCatching { repo.engine.groupChange(chat.id, kind, id, value) }.onFailure { Toasts.show(t("errors.network")) } }; Unit }
        items += if (m.admin) MenuItem("dismiss", t("info.member.dismiss"), Lucide.shieldOff) { Confirm.show(t("info.member.dismissTitle", "name" to firstName), t("info.member.dismissBody", "name" to firstName), t("info.member.dismiss")) { change("admin", false) } }
        else MenuItem("promote", t("info.member.promote"), Lucide.shieldCheck) { Confirm.show(t("info.member.promoteTitle", "name" to firstName), t("info.member.promoteBody"), t("info.member.promoteAction")) { change("admin", true) } }
        items += MenuItem("remove", t("info.member.remove", "name" to firstName), Lucide.userMinus, danger = true, divider = true) {
            Confirm.show(t("info.member.removeTitle", "name" to firstName, "group" to chat.name), t("info.member.removeBody", "name" to firstName), t("info.member.removeAction"), danger = true) { change("removeMember", false) }
        }
    }
    Menus.show(MenuSpec(items))
}

private fun messagePerson(nav: Navigator, id: String) {
    val repo = ParleyApp.instance.repo
    val direct = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == id }
    if (direct != null) return nav.toThread(direct.id)
    repo.scope.launch {
        val chatId = runCatching { repo.engine.openDirect(id) }.getOrNull()
        if (chatId == null) Toasts.show(t("errors.network")) else nav.toThread(chatId)
    }
}

private fun saveTag(chatId: String, userId: String, text: String) {
    val repo = ParleyApp.instance.repo
    val cipher = try { repo.engine.memberTagCipher(chatId, text) } catch (e: Exception) { Toasts.show(t("groups.tags.noKey")); return }
    repo.scope.launch {
        runCatching { repo.engine.act(JSONObject().put("type", "memberTag").put("chatId", chatId).put("userId", userId).put("cipher", cipher).toString()) }
            .onSuccess { Toasts.show(if (cipher.isNotEmpty()) t("groups.tags.saved") else t("groups.tags.cleared")) }
            .onFailure { Toasts.show(t("errors.network")) }
    }
}

private fun editDescription(chat: ChatRow, name: String, description: String) {
    val repo = ParleyApp.instance.repo
    TextEdit.open(t("info.editDescription"), t("info.descriptionLabel"), description, 300, multiline = true, preview = Triple(chat.name, chat.hue, chat.photo)) { text ->
        repo.scope.launch {
            runCatching { repo.engine.editGroup(chat.id, name, text) }
                .onSuccess { Toasts.show(if (text.isNotEmpty()) t("info.descriptionSaved") else t("info.descriptionRemoved")) }
                .onFailure { Toasts.show(t("errors.network")) }
        }
    }
}

/** Adds people to the group: the person picker, then each added (info.tsx addPeople). */
private fun addPeople(chat: ChatRow, have: List<String>) {
    val repo = ParleyApp.instance.repo
    app.parley.android.ui.components.PersonPicker.show(t("info.action.addPeople"), t("info.addNoMatch")) { p ->
        if (p.id in have) return@show
        repo.scope.launch {
            val added = runCatching { repo.engine.addMembers(chat.id, listOf(p.id)) }.getOrNull()
            when {
                added == null -> Toasts.show(t("errors.network"))
                added.isEmpty() -> Toasts.show(t("errors.network"))
                else -> Toasts.show(t("info.addedTo", "name" to p.name.substringBefore(' '), "group" to chat.name))
            }
        }
    }
}

/** group-admin.tsx GroupTextSheet: a field with its count, Cancel and Save (with a tick); a name can't be left empty. */
object TextEdit {
    fun open(title: String, label: String, initial: String, max: Int, multiline: Boolean = false, required: Boolean = false, preview: Triple<String, Int, String>? = null, onSave: (String) -> Unit) =
        Sheets.show(title) { close ->
            val c = P.colors
            var value by remember { mutableStateOf(initial) }
            val clean = if (multiline) value.trim() else value.replace(Regex("\\s+"), " ").trim()
            val changed = clean != initial.trim()
            val valid = !required || clean.isNotEmpty()
            val focus = remember { androidx.compose.ui.focus.FocusRequester() }
            Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                if (preview != null) Row(Modifier.padding(start = 4.dp, end = 4.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Avatar(preview.first, preview.second, preview.third, 40.dp)
                    Txt(preview.first, P.type.bodyMedium.copy(fontSize = 15.sp), weight = FontWeight.SemiBold, maxLines = 1)
                }
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(c.card).border(1.dp, if (required && !valid) c.danger.copy(alpha = 0.6f) else c.foreground.copy(alpha = 0.1f), RoundedCornerShape(20.dp)).padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row {
                        Txt(label, P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.weight(1f))
                        Txt("${value.length}/$max", P.type.footnote.copy(fontSize = 12.5.sp), color = if (value.length >= max) c.foreground else c.mutedForeground, weight = if (value.length >= max) FontWeight.SemiBold else FontWeight.Medium)
                    }
                    BasicTextField(
                        value, { value = it.take(max) }, singleLine = !multiline, minLines = if (multiline) 4 else 1,
                        textStyle = P.type.body.copy(fontSize = 16.sp, lineHeight = 22.sp, color = c.foreground), cursorBrush = SolidColor(c.foreground),
                        modifier = Modifier.fillMaxWidth().focusRequester(focus),
                    )
                }
                if (required && !valid) Txt(t("groups.admin.nameRequired"), P.type.footnote.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 4.dp))
                Row(Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                    Button(t("common.save"), Modifier.weight(1f), icon = Lucide.check, enabled = changed && valid) { onSave(clean); close() }
                }
            }
        }

}

/** info.tsx MembersSheet: every member, in the same rows. */
object AllMembers {
    fun open(members: List<uniffi.parley_core.Member>, row: @Composable (uniffi.parley_core.Member) -> Unit) = Sheets.show(t("info.members", "count" to members.size)) { _ ->
        var q by remember { mutableStateOf("") }
        val shown = members.filter { q.isBlank() || it.person.name.contains(q, true) || it.person.handle.contains(q, true) }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            app.parley.android.ui.components.SearchField(q, { q = it }, t("info.membersSearch"))
            if (q.isNotBlank()) Txt(if (shown.isEmpty()) t("info.membersNoMatch", "query" to q) else t("info.membersFound", "count" to shown.size), P.type.footnote.copy(fontSize = 13.sp), color = P.colors.mutedForeground)
            Card { Column { shown.forEach { row(it) } } }
        }
    }
}

/** pickers.tsx DisappearingSheet: Off, 24 hours, 7 days, 90 days, one ticked; the sheet goes a moment after a pick. */
object DisappearingSheet {
    fun open(chat: ChatRow) = Sheets.show(t("thread.disappearing.title")) { close ->
        val repo = ParleyApp.instance.repo
        val scope = rememberCoroutineScope()
        var picked by remember { mutableStateOf(chat.disappearing) }
        val options = listOf("off" to t("thread.disappearing.off")) + listOf("24h", "7d", "90d").map { it to app.parley.android.ui.thread.disappearingLengthOf(it) }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            RadioCard(options.map { Triple(it.first, it.second, null) }, picked) { v ->
                if (v == chat.disappearing) return@RadioCard close()
                picked = v
                scope.launch {
                    runCatching { repo.engine.setChatTimer(chat.id, v) }
                    Toasts.show(if (v == "off") t("thread.disappearing.offToast") else t("thread.disappearing.onToast", "length" to options.first { it.first == v }.second))
                    kotlinx.coroutines.delay(260)
                    close()
                }
            }
            Txt(t("thread.disappearing.note"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
        }
    }
}

/** banner-tone-sheet.tsx: seven colours round the wheel, a tile to put up a picture, and Automatic (the group's own). */
object BannerTone {
    private val HUES = listOf(18, 44, 96, 168, 205, 240, 330)
    fun open(current: Int?, onPick: (Int?) -> Unit, onUpload: () -> Unit) = Sheets.show(t("info.banner.colour")) { close ->
        val c = P.colors
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 20.dp)) {
            (HUES.map<Int, Int?> { it } + listOf(null)).chunked(4).forEach { row ->
                Row(Modifier.fillMaxWidth().padding(bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    row.forEach { hue ->
                        Box(Modifier.weight(1f).aspectRatio(1.5f)) {
                            if (hue != null) Box(Modifier.fillMaxSize().then(if (current == hue) Modifier.border(2.dp, c.foreground, RoundedCornerShape(18.dp)).padding(4.dp) else Modifier).clip(RoundedCornerShape(16.dp)).bannerTone(hue, c.dark).press(scaleTo = 0.96f) { close(); onPick(hue) })
                            else Column(
                                Modifier.fillMaxSize().clip(RoundedCornerShape(16.dp)).background(c.foreground.copy(alpha = 0.03f)).border(1.5.dp, c.foreground.copy(alpha = 0.2f), RoundedCornerShape(16.dp)).press(scaleTo = 0.96f) { close(); onUpload() },
                                horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically),
                            ) {
                                Icon(Lucide.imagePlus, c.foreground.copy(alpha = 0.8f), size = 18.dp, stroke = 1.8f)
                                Txt(t("media.photo.upload"), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 13.sp), color = c.foreground.copy(alpha = 0.8f), weight = FontWeight.Medium, align = TextAlign.Center, maxLines = 2)
                            }
                        }
                    }
                }
            }
            Button(t("info.banner.colourAuto"), Modifier.fillMaxWidth().padding(top = 2.dp), ButtonKind.Glass) { close(); onPick(null) }
        }
    }
}

/** info.tsx ShareContactSheet: the person's card with its QR code, the link with Copy, and ways to send it. */
object ShareContact {
    fun open(user: Person) = Sheets.show(t("info.share.contact")) { _ ->
        val c = P.colors
        val context = LocalContext.current
        val url = "https://parleymessenger.com/new/chat?q=" + java.net.URLEncoder.encode(user.handle, "UTF-8")
        // The key that copies says so itself; a toast is only for the ones that don't.
        val copy = { text: String, done: String? ->
            context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText(t("settings.plus.iconDefault"), text))
            if (done != null) Toasts.show(done)
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            // The card: their name at the top and the code big in the middle, ringed with a fine line, their picture whole in it.
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(28.dp)).padding(start = 20.dp, end = 20.dp, top = 20.dp, bottom = 22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Txt(user.name, P.type.title.copy(fontSize = 20.sp, lineHeight = 25.sp), weight = FontWeight.Bold, maxLines = 1, align = TextAlign.Center)
                Txt("@" + user.handle, P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 2.dp))
                Box(Modifier.padding(top = 18.dp).widthIn(max = 300.dp).fillMaxWidth(0.86f).border(1.5.dp, c.foreground.copy(alpha = 0.16f), RoundedCornerShape(26.dp)).padding(10.dp)) {
                    QrPlate(url) {
                        androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Avatar(user.name, user.hue, user.photo, maxWidth) }
                    }
                }
            }
            LinkField(url) { copy(url, null) }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                ShareTile(Lucide.messageCirclePlus, t("info.share.send"), Modifier.weight(1f)) {
                    ChatPicker.pick(t("info.share.sendTitle", "name" to user.name.substringBefore(' '))) { chatId, name ->
                        ParleyApp.instance.repo.scope.launch {
                            val ok = runCatching { ParleyApp.instance.repo.engine.sendKind(chatId, "contact", "", JSONObject().put("contactId", user.id).toString(), null) }.isSuccess
                            Toasts.show(if (ok) t("info.share.sent", "chat" to name) else t("errors.network"))
                        }
                    }
                }
                ShareTile(Lucide.atSign, t("info.share.copyUsername"), Modifier.weight(1f)) { copy("@" + user.handle, t("info.share.usernameCopied")) }
                ShareTile(Lucide.share2, t("info.share.more"), Modifier.weight(1f)) {
                    val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, t("info.share.text", "name" to user.name) + "\n" + url)
                    runCatching { context.startActivity(android.content.Intent.createChooser(send, null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
                }
            }
        }
    }
}

@Composable
private fun ShareTile(icon: LineIcon, label: String, modifier: Modifier, onClick: () -> Unit) {
    val c = P.colors
    Column(modifier.heightIn(min = 76.dp).glass(c, RoundedCornerShape(20.dp)).press(scaleTo = 0.96f, onClick = onClick).padding(horizontal = 6.dp, vertical = 12.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterVertically)) {
        Icon(icon, c.foreground, size = 20.dp, stroke = 1.8f)
        // One line each: a long word is set a touch smaller rather than broken over two.
        androidx.compose.foundation.text.BasicText(label, style = P.type.footnote.copy(fontSize = 13.sp, lineHeight = 15.6.sp, fontWeight = FontWeight.Medium, color = c.foreground, textAlign = TextAlign.Center), maxLines = 1, autoSize = androidx.compose.foundation.text.TextAutoSize.StepBased(minFontSize = 10.sp, maxFontSize = 13.sp))
    }
}

/** info.tsx LinkField: the address on a field's face, and Copy on the end. */
@Composable
private fun LinkField(url: String, onCopy: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().clip(CircleShape).background(c.card).border(1.dp, c.foreground.copy(alpha = 0.1f), CircleShape).padding(start = 16.dp, end = 6.dp, top = 6.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Icon(Lucide.link2, c.mutedForeground, size = 15.dp)
        Txt(url, P.type.footnote.copy(fontSize = 13.5.sp), maxLines = 1, modifier = Modifier.weight(1f))
        app.parley.android.ui.components.CopyKey { onCopy() }
    }
}

/** info.tsx InviteSheet: the group's card with its QR code, the link and ways to send it, and Reset link. */
object InviteLink {
    fun open(chat: ChatRow, url: String, encrypted: Boolean) = Sheets.show(t("groups.invite.title")) { _ ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        var link by remember { mutableStateOf(url) }
        var busy by remember { mutableStateOf(false) }
        val message = { if (encrypted) t("groups.invite.linkMessage", "url" to link) else t("groups.invite.message", "name" to chat.name, "url" to link) }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(26.dp)).padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Avatar(chat.name, chat.hue, chat.photo, 52.dp)
                Txt(chat.name, P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.padding(top = 8.dp))
                Txt(t("info.subtitle.group", "count" to chat.memberIds.size), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground)
                Box(Modifier.padding(top = 14.dp).widthIn(max = 200.dp).fillMaxWidth(0.54f).clip(RoundedCornerShape(22.dp)).border(1.dp, c.foreground.copy(alpha = 0.1f), RoundedCornerShape(22.dp)).padding(6.dp)) {
                    QrPlate(link) { Avatar(chat.name, chat.hue, chat.photo, app.parley.android.ui.components.LocalQrHole.current) }
                }
            }
            LinkField(link) {
                context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText(t("settings.plus.iconDefault"), link))
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                ShareTile(Lucide.send, t("info.share.send"), Modifier.weight(1f)) {
                    ChatPicker.pick(t("groups.invite.title")) { chatId, name ->
                        repo.scope.launch { Toasts.show(if (repo.send(chatId, message(), null) != null) t("info.share.sent", "chat" to name) else t("errors.network")) }
                    }
                }
                ShareTile(Lucide.share2, t("info.share.more"), Modifier.weight(1f)) {
                    runCatching { context.startActivity(android.content.Intent.createChooser(android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, message()), null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
                }
            }
            Box(Modifier.fillMaxWidth().padding(top = 4.dp), contentAlignment = Alignment.Center) {
                Button(t("groups.invite.reset"), kind = ButtonKind.Danger, small = true, icon = Lucide.rotateCw, enabled = !busy) {
                    busy = true
                    scope.launch {
                        val next = runCatching { repo.engine.inviteLink(chat.id, true) }.getOrNull()
                        busy = false
                        if (next == null) Toasts.show(t("errors.network")) else { link = next; Toasts.show(t("groups.invite.resetDone")) }
                    }
                }
            }
        }
    }
}

/** join-requests.tsx: who is waiting to join, each with Decline and Approve. */
object JoinRequests {
    fun open(chatId: String) = Sheets.show(t("info.requests.title")) { _ ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val scope = rememberCoroutineScope()
        val list = remember { mutableStateListOf<JSONObject>() }
        var loaded by remember { mutableStateOf(false) }
        var busy by remember { mutableStateOf(false) }
        suspend fun load() {
            val res = repo.action("joinRequests", JSONArray().put(chatId).toString())
            if (res?.optBoolean("ok") != true) { Toasts.show(app.parley.android.ui.settings.failText(res)); return }
            val arr = res.optJSONArray("requests") ?: JSONArray()
            list.clear(); for (i in 0 until arr.length()) list.add(arr.getJSONObject(i)); loaded = true
        }
        LaunchedEffect(Unit) { load() }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (loaded && list.isEmpty()) Txt(t("info.requests.empty"), P.type.subhead.copy(fontSize = 14.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(vertical = 24.dp))
            list.forEach { r ->
                val u = r.optJSONObject("user") ?: JSONObject()
                Row(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp)).padding(horizontal = 14.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Avatar(u.optString("name"), u.optInt("hue"), u.optString("photo"), 40.dp)
                    Txt(u.optString("name"), P.type.bodyMedium.copy(fontSize = 15.sp), maxLines = 1, modifier = Modifier.weight(1f))
                    val decide = { approve: Boolean ->
                        busy = true
                        scope.launch {
                            runCatching { repo.engine.decideJoinRequest(chatId, u.optString("id"), approve) }.onFailure { Toasts.show(t("errors.network")) }
                            busy = false
                            load()
                        }
                        Unit
                    }
                    Button(t("info.requests.decline"), kind = ButtonKind.Glass, small = true, enabled = !busy) { decide(false) }
                    Button(t("info.requests.approve"), small = true, enabled = !busy) { decide(true) }
                }
            }
        }
    }
}

/** group-admin.tsx GroupPermissionsSheet: each rule (who may edit info, send, add people, tag, forward many times), and slow mode. */
object Permissions {
    private val RULES = listOf(
        Triple("editInfo", "groups.admin.editInfo", Lucide.pencil),
        Triple("send", "groups.admin.send", Lucide.messageSquare),
        Triple("addMembers", "groups.admin.addMembers", Lucide.userPlus),
        Triple("tags", "groups.admin.tags", Lucide.tag),
        Triple("viral", "groups.admin.viral", Lucide.forward),
    )
    private val DEFAULTS = mapOf("editInfo" to "admins", "send" to "all", "addMembers" to "all", "tags" to "all", "viral" to "all")
    private val SLOW = listOf(0, 10, 30, 60, 300, 900, 3600)

    fun open(chatId: String) = Sheets.show(t("info.permissions")) { _ ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val chats by repo.chats.collectAsStateWithLifecycle()
        val chat = chats.firstOrNull { it.id == chatId } ?: return@show
        val raw = runCatching { JSONObject(chat.rawJson) }.getOrDefault(JSONObject())
        val rules = raw.optJSONObject("permissions") ?: JSONObject()
        val act = { op: JSONObject -> repo.scope.launch { runCatching { repo.engine.act(op.toString()) } }; Unit }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            RULES.filter { it.first != "tags" || raw.has("nameCipher") }.forEach { (action, key, icon) ->
                Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(16.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                        Icon(icon, c.foreground, size = 24.dp, stroke = 1.8f)
                        Column(Modifier.weight(1f)) {
                            Txt(t(key), P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.sp))
                            Txt(t("${key}Text"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
                        }
                    }
                    val now = rules.optString(action, DEFAULTS[action])
                    Pills(listOf("all" to t("groups.admin.everyone"), "admins" to t("groups.admin.onlyAdmins")), now) { v ->
                        if (v != now) act(JSONObject().put("type", "groupPermissions").put("chatId", chatId).put("patch", JSONObject().put(action, v)).put("message", JSONObject.NULL))
                    }
                }
            }
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(16.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Icon(Lucide.timer, c.foreground, size = 24.dp, stroke = 1.8f)
                    Txt(t("groups.slowMode.label"), P.type.bodyMedium.copy(fontSize = 15.5.sp), modifier = Modifier.weight(1f))
                }
                val slow = raw.optInt("slowSeconds", 0).takeIf { it in SLOW } ?: 0
                val narrow = android.icu.text.MeasureFormat.getInstance(app.parley.android.data.Fmt.javaLocale, android.icu.text.MeasureFormat.FormatWidth.NARROW)
                val label = { s: Int ->
                    if (s == 0) t("groups.slowMode.off")
                    else if (s >= 3600) narrow.format(android.icu.util.Measure(s / 3600, android.icu.util.MeasureUnit.HOUR))
                    else if (s >= 60) narrow.format(android.icu.util.Measure(s / 60, android.icu.util.MeasureUnit.MINUTE))
                    else narrow.format(android.icu.util.Measure(s, android.icu.util.MeasureUnit.SECOND))
                }
                Pills(SLOW.map { it.toString() to label(it) }, slow.toString(), small = true) { v ->
                    if (v != slow.toString()) act(JSONObject().put("type", "slowMode").put("chatId", chatId).put("seconds", v.toInt()))
                }
            }
        }
    }

    /** A row of choices on a faint pill, the chosen one on metal (the rule's radiogroup). */
    @Composable
    private fun Pills(options: List<Pair<String, String>>, chosen: String, small: Boolean = false, onPick: (String) -> Unit) {
        val c = P.colors
        Row(Modifier.padding(top = 14.dp).fillMaxWidth().clip(CircleShape).background(c.foreground.copy(alpha = 0.05f)).padding(4.dp), horizontalArrangement = Arrangement.spacedBy(if (small) 2.dp else 4.dp)) {
            options.forEach { (v, label) ->
                val on = v == chosen
                Box(Modifier.weight(1f).height(36.dp).then(if (on) Modifier.metal(c, CircleShape) else Modifier.clip(CircleShape)).press(scaleTo = 0.96f) { onPick(v) }, contentAlignment = Alignment.Center) {
                    Txt(label, P.type.footnote.copy(fontSize = if (small) 12.5.sp else 13.5.sp), color = if (on) c.metalText else c.mutedForeground, weight = FontWeight.Medium, maxLines = 1)
                }
            }
        }
    }
}

/** chat-notify.tsx and chat-media.tsx: this chat's message tone and vibration, and whether its media loads by itself. */
object ChatNotify {
    private val TONES = listOf("glass", "pop", "chime", "drop")
    private val VIBRATIONS = listOf("default" to "info.notify.vibrateDefault", "off" to "info.notify.vibrateOff", "short" to "info.notify.vibrateShort", "long" to "info.notify.vibrateLong")

    private fun toneName(tone: String) = t("settings.tone.$tone")

    fun summary(raw: JSONObject, settings: JSONObject): String {
        val own = raw.optString("tone", "default").ifEmpty { "default" }
        val app = settings.optString("tone", "glass")
        val tone = when { own == "silent" -> t("info.notify.silent"); own != "default" -> toneName(own); app == "glass" -> toneName(app); else -> t("info.notify.default", "name" to toneName(app)) }
        val v = raw.optString("vibrate", "default")
        val vib = VIBRATIONS.firstOrNull { it.first == v && v != "default" && own != "silent" }
        return if (vib != null) t("info.notify.summary", "tone" to tone, "vibration" to t(vib.second)) else tone
    }

    fun mediaSummary(raw: JSONObject): String = when (raw.optString("mediaDownload", "default")) {
        "always" -> t("info.mediaDownload.rowAlways"); "never" -> t("info.mediaDownload.rowNever"); else -> t("info.mediaDownload.rowDefault")
    }

    fun open(chatId: String) = Sheets.show(t("info.notify.title")) { _ ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val context = LocalContext.current
        val chats by repo.chats.collectAsStateWithLifecycle()
        val settings by repo.settings.collectAsStateWithLifecycle()
        val chat = chats.firstOrNull { it.id == chatId } ?: return@show
        val raw = runCatching { JSONObject(chat.rawJson) }.getOrDefault(JSONObject())
        val set = { patch: JSONObject -> repo.scope.launch { runCatching { repo.engine.act(JSONObject().put("type", "chat").put("chatId", chatId).put("patch", patch).toString()) } }; Unit }
        val appTone = settings.optString("tone", "glass")
        val plain = appTone == "glass"
        val choices = buildList {
            add(Triple("default", if (plain) toneName(appTone) else t("info.notify.default", "name" to toneName(appTone)), if (plain) t("settings.tone.${appTone}Hint") else null))
            TONES.filter { !(plain && it == "glass") }.forEach { add(Triple(it, toneName(it), t("settings.tone.${it}Hint"))) }
            add(Triple("silent", t("info.notify.silent"), null))
        }
        val current = raw.optString("tone", "default").ifEmpty { "default" }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Column {
                Txt(t("info.notify.tone"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, bottom = 8.dp))
                RadioCard(choices, current) { v ->
                    set(JSONObject().put("tone", v))
                    app.parley.android.ui.settings.Tones.play(if (v == "default") appTone else v)
                }
            }
            val silent = current == "silent"
            Column(Modifier.then(if (silent) Modifier.androidxAlpha(0.45f) else Modifier)) {
                Txt(t("info.notify.vibrate"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, bottom = 8.dp))
                Segmented(VIBRATIONS.map { it.first to t(it.second) }, raw.optString("vibrate", "default")) { v ->
                    if (silent) return@Segmented
                    set(JSONObject().put("vibrate", v))
                    if (v == "short" || v == "long") buzz(context, v)
                }
                Txt(t("info.notify.vibrateHint"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
            }
            Txt(t("info.notify.note"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
        }
    }

    fun media(chatId: String, now: String) = Sheets.show(t("info.mediaDownload.title")) { close ->
        val repo = ParleyApp.instance.repo
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 20.dp)) {
            RadioCard(listOf(Triple("default", t("info.mediaDownload.default"), null), Triple("always", t("info.mediaDownload.always"), null), Triple("never", t("info.mediaDownload.never"), null)), now) { v ->
                if (v != now) repo.scope.launch { runCatching { repo.engine.act(JSONObject().put("type", "chat").put("chatId", chatId).put("patch", JSONObject().put("mediaDownload", v)).toString()) } }
                close()
            }
        }
    }

    private fun Modifier.androidxAlpha(a: Float) = this.then(Modifier.alpha(a))

    /** chat-notify.tsx VIBRATION_PATTERNS: a short buzz or a long one, felt as it is picked. */
    private fun buzz(context: android.content.Context, v: String) {
        val vib = context.getSystemService(android.os.Vibrator::class.java) ?: return
        val pattern = if (v == "long") longArrayOf(0, 400) else longArrayOf(0, 120)
        runCatching { vib.vibrate(android.os.VibrationEffect.createWaveform(pattern, -1)) }
    }
}

/** pickers.tsx ForwardSheet with one pick: the chats, newest first, with a search; a tap picks one. */
object ChatPicker {
    fun pick(title: String, onPick: (chatId: String, name: String) -> Unit) = Sheets.show(title) { close ->
        val repo = ParleyApp.instance.repo
        val chats by repo.chats.collectAsStateWithLifecycle()
        var q by remember { mutableStateOf("") }
        val shown = chats.filter { !it.exited && !it.blocked && it.screen.isEmpty() && !it.locked && (q.isBlank() || it.name.contains(q, true)) }.sortedByDescending { it.lastAt }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            app.parley.android.ui.components.SearchField(q, { q = it }, t("common.search"))
            Card {
                Column {
                    shown.take(60).forEach { ch ->
                        Row(Modifier.fillMaxWidth().heightIn(min = 60.dp).press(scaleTo = 0.99f) { close(); onPick(ch.id, ch.name) }.padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            Avatar(ch.name, ch.hue, ch.photo, 42.dp)
                            Txt(ch.name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), maxLines = 1, modifier = Modifier.weight(1f))
                        }
                    }
                }
            }
        }
    }
}
