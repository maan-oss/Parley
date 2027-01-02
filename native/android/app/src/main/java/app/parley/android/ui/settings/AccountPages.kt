package app.parley.android.ui.settings

import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.foundation.relocation.bringIntoViewRequester
import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.redGlass
import app.parley.android.ui.components.hinted
import app.parley.android.ui.remembered
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.togetherWith
import androidx.lifecycle.repeatOnLifecycle
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.FileProvider
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.PhoneProof
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Confirm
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
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.viewerSource
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

// Settings → Account (settings.tsx AccountSection) and the pieces Settings → Safety shares with it: the profile card, the
// username, phone and password, Security (two-step, passkeys, the recovery code, the alerts), Your data, and Delete account.

/** lib/i18n errors: a refusal's words in the person's language (errorText), or the network's when nothing came back. */
fun failText(res: JSONObject?): String {
    if (res == null) return t("errors.network")
    val code = res.optString("code")
    if (code.isNotEmpty()) {
        val vars = res.optJSONObject("vars")
        val pairs = vars?.keys()?.asSequence()?.map { it to vars.opt(it) }?.toList()?.toTypedArray() ?: emptyArray()
        return t("errors.$code", *pairs)
    }
    return res.optString("error").ifBlank { t("errors.network") }
}

private fun ok(res: JSONObject?) = res?.optBoolean("ok") == true

/** Whether two-step is on and the passkeys there are (account-security.tsx useSecurityStatus), asked once a screen shows them. */
object Security {
    var twoStep by mutableStateOf<Boolean?>(null)
    var passkeys by mutableStateOf<List<JSONObject>?>(null)
    private var who = ""

    suspend fun load() = coroutineScope {
        val repo = ParleyApp.instance.repo
        val me = repo.me.value?.id ?: ""
        if (me != who) { who = me; twoStep = null; passkeys = null }
        val a = async { repo.action("securityStatus", "[]") }
        val b = async { repo.action("passkeysList", "[]") }
        val ra = a.await()
        val rb = b.await()
        if (ra != null && ra.has("twoStep")) twoStep = ra.optBoolean("twoStep")
        rb?.optJSONArray("passkeys")?.let { arr -> passkeys = (0 until arr.length()).map { arr.getJSONObject(it) } }
    }
}

/** account-security.tsx RowPill: a short glass action at a row's end ("Set up"), 32 high. */
@Composable
fun RowPill(text: String, onClick: () -> Unit) {
    val c = P.colors
    Box(Modifier.height(32.dp).press(scaleTo = 0.96f, onClick = onClick).glass(c, CircleShape).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
        Txt(text, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), weight = FontWeight.Medium, maxLines = 1)
    }
}

/** account-security.tsx SheetIntro: what the sheet is for, under its mark. */
@Composable
fun SheetIntro(icon: LineIcon, text: String, art: String? = null) {
    val c = P.colors
    Column(Modifier.fillMaxWidth().padding(horizontal = 12.dp).padding(bottom = 4.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (art != null) SheetArt(art, 132.dp) else Icon(icon, c.foreground, size = 32.dp, stroke = 1.6f)
        Txt(text, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 23.5.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 340.dp))
    }
}

/** A refusal under a form, in red, folding in (account-security.tsx ErrorLine). */
@Composable
fun ErrorLine(text: String?) {
    app.parley.android.ui.components.Folds(text != null) {
        Txt(text ?: "", P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 19.sp), color = P.colors.danger, modifier = Modifier.padding(horizontal = 4.dp))
    }
}

/** ui.tsx field: a rounded box with a solid fill, 48 high, its words 15 (or as given). */
@Composable
fun SheetField(
    value: String,
    onChange: (String) -> Unit,
    placeholder: String,
    modifier: Modifier = Modifier,
    password: Boolean = false,
    keyboard: KeyboardType = KeyboardType.Text,
    height: Dp = 48.dp,
    center: Boolean = false,
    big: Boolean = false,
    invalid: Boolean = false,
    focus: FocusRequester? = null,
    onDone: (() -> Unit)? = null,
) {
    // By its name, as every other: only a code in the middle of its pill is written bare.
    if (!center) return app.parley.android.ui.components.NamedField(value, onChange, placeholder, modifier, password = password, keyboard = keyboard, wrong = invalid, focus = focus, ime = ImeAction.Done, onDone = { onDone?.invoke() })
    val c = P.colors
    val style = if (big) P.type.title.copy(fontSize = 22.sp, lineHeight = 28.sp, letterSpacing = 7.7.sp, fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace) else P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp)
    Box(
        modifier.fillMaxWidth().height(height).fieldGlass(c, wrong = invalid).padding(horizontal = 20.dp),
        contentAlignment = if (center) Alignment.Center else Alignment.CenterStart,
    ) {
        val hint = app.parley.android.ui.components.rememberHint()
        if (value.isEmpty()) hint.Show { Txt(placeholder, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp), color = c.mutedForeground, maxLines = 1, align = if (center) TextAlign.Center else null, modifier = Modifier.fillMaxWidth()) }
        BasicTextField(
            value, onChange, singleLine = true,
            textStyle = style.copy(color = c.foreground, textAlign = if (center) TextAlign.Center else TextAlign.Start),
            cursorBrush = SolidColor(c.foreground),
            visualTransformation = if (password) PasswordVisualTransformation() else VisualTransformation.None,
            keyboardOptions = KeyboardOptions(keyboardType = if (password) KeyboardType.Password else keyboard, imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions(onDone = { onDone?.invoke() }),
            modifier = Modifier.hinted(hint).fillMaxWidth().then(if (focus != null) Modifier.focusRequester(focus) else Modifier),
        )
    }
}

/** A field in a card of settings: the same pill, set in from the card's edge. */
@Composable
private fun CardField(value: String, onChange: (String) -> Unit, placeholder: String, modifier: Modifier = Modifier, password: Boolean = false, keyboard: KeyboardType = KeyboardType.Text, enabled: Boolean = true, lead: String? = null) =
    app.parley.android.ui.components.NamedField(value, onChange, placeholder, modifier.padding(horizontal = 10.dp, vertical = 5.dp), password = password, keyboard = keyboard, enabled = enabled, prefix = lead, ime = ImeAction.Done)

/** A field's save button comes in under it once there is a change to save, and folds away again (settings.tsx SaveReveal). */
@Composable
private fun SaveReveal(show: Boolean, content: @Composable () -> Unit) {
    app.parley.android.ui.components.Folds(show) {
        Box(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 4.dp, bottom = 12.dp)) { content() }
    }
}

// ----- Account -----

/** Parts of the Account page that come with their own features (Bump to share, Chat backup), set where those live. */
object AccountExtras {
    var bump: (() -> Unit)? = null
    var backupRow: (@Composable (Navigator) -> Unit)? = { ChatBackupRow(it) }
}

@Composable
fun AccountScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val me by repo.me.collectAsStateWithLifecycle()
    // settings.tsx: a lock at the top once the profile is sealed, which says what that means.
    val sealed = remember(me) { runCatching { JSONObject(repo.engine.single("me")).optJSONObject("sealed") != null }.getOrDefault(false) }
    SettingsPage(nav, t("settings.section.account"), actions = {
        if (sealed) app.parley.android.ui.components.CircleButton(Lucide.lock, t("info.encryption.title")) {
            app.parley.android.ui.components.Sheets.show(t("info.encryption.title")) { _ -> Txt(t("settings.profile.sealedNote"), P.type.body.copy(fontSize = 15.sp, lineHeight = 22.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 28.dp)) }
        }
    }) {
        // The profile card: tap the banner, the photo, the name or the line to change it. Bump to share under it on a phone.
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
            ProfileCard()
            if (AccountExtras.bump != null) Button(t("settings.bump.open"), Modifier.fillMaxWidth(), ButtonKind.Glass) { AccountExtras.bump?.invoke() }
        }
        UsernameForm(me?.handle ?: "")
        PhoneForm()
        app.parley.android.ui.components.GroupTitle(t("settings.password.title"))
        Group { PasswordForm() }
        SecurityGroup()
        app.parley.android.ui.components.GroupTitle(t("settings.section.storage"))
        Group {
            DownloadDataRow(last = AccountExtras.backupRow == null)
            AccountExtras.backupRow?.invoke(nav)
        }
        // Deleting the account stands on its own at the foot of the page, away from everything else.
        Spacer(Modifier.height(16.dp))
        Group { SettingRow(Lucide.trash, t("settings.deleteAccount.row"), danger = true, chevron = false, last = true) { askDeleteAccount() } }
    }
}

// The banner's colour with no picture (banner-tone.ts): the person's hue as light falls across a wall, brighter at one corner,
// deeper at the other, with a neighbouring hue drifting in from the far side.
private fun hsl(h: Int, s: Float, l: Float): Color {
    val hh = ((h % 360) + 360) % 360
    val sat = s.coerceIn(0f, 1f)
    val lig = l.coerceIn(0f, 1f)
    return Color.hsl(hh.toFloat(), sat, lig)
}

fun Modifier.bannerTone(hue: Int, dark: Boolean): Modifier = drawBehind {
    val sat = if (dark) 0.32f else 0.55f
    val hi = if (dark) 0.30f else 0.88f
    val lo = if (dark) 0.22f else 0.70f
    drawRect(Brush.linearGradient(listOf(hsl(hue, sat, hi), hsl(hue, sat - 0.05f, lo)), start = androidx.compose.ui.geometry.Offset(0f, 0f), end = androidx.compose.ui.geometry.Offset(size.width, size.height * 0.58f)))
    drawRect(Brush.radialGradient(listOf(hsl(hue + 30, sat + 0.14f, lo), Color.Transparent), center = androidx.compose.ui.geometry.Offset(size.width, size.height), radius = size.width * 0.8f))
    drawRect(Brush.radialGradient(listOf(hsl(hue - 12, sat + 0.08f, hi + 0.02f), Color.Transparent), center = androidx.compose.ui.geometry.Offset(size.width * 0.08f, 0f), radius = size.width * 0.62f))
}

/** profile-card.tsx ProfileCard, your own, editable in place: the banner, the photo over its lower edge, the name, @handle, line. */
@Composable
fun ProfileCard() {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val me by repo.me.collectAsStateWithLifecycle()
    val dark = c.background.luminance() < 0.5f
    var busy by remember { mutableStateOf<String?>(null) }
    var target by remember { mutableStateOf("photo") }
    // What has been picked (or taken away) is shown at once, and stays if the server takes it.
    val picked = remember { androidx.compose.runtime.mutableStateMapOf<String, String>() }
    val photoNow = picked["photo"] ?: me?.photo.orEmpty(); val bannerNow = picked["banner"] ?: me?.banner.orEmpty()
    val save = { field: String, bytes: ByteArray ->
        busy = field
        if (bytes.isEmpty()) picked[field] = ""
        scope.launch {
            val done = if (field == "banner") repo.setBanner(bytes) else repo.setPhoto(bytes)
            busy = null
            if (done) picked[field]?.let { repo.pickedIs(it, (if (field == "banner") repo.me.value?.banner else repo.me.value?.photo).orEmpty()) }
            else Toasts.show(t("errors.network"))
            picked -= field
        }
        Unit
    }
    val took = remember { mutableStateOf<Uri?>(null) }
    val handle = { uri: Uri ->
        scope.launch {
            val field = target
            quickLook(context, uri, field != "banner")?.let { picked[field] = repo.showPicked(it) }
            val jpeg = withContext(Dispatchers.Default) { if (field == "banner") widePhoto(context, uri) else squarePhotoOf(context, uri) }
            if (jpeg == null) { picked -= field; Toasts.show(t("errors.network")) } else save(field, jpeg)
        }
        Unit
    }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri -> if (uri != null) handle(uri) }
    val camera = rememberLauncherForActivityResult(ActivityResultContracts.TakePicture()) { ok -> took.value?.let { if (ok) handle(it) } }
    val shoot = {
        val file = File(File(context.cacheDir, "camera").apply { mkdirs() }, "take-${System.currentTimeMillis()}.jpg")
        val uri = FileProvider.getUriForFile(context, context.packageName + ".files", file)
        took.value = uri
        try { camera.launch(uri) } catch (e: Exception) { Toasts.show(t("errors.network")) }
    }
    // The picture opened whole: from its own Preview, or a tap on it anywhere but the camera. With none there yet, a tap asks for one, as
    // the camera does.
    val look = { field: String ->
        val src = if (field == "banner") bannerNow else photoNow
        app.parley.android.ui.components.Overlays.show { app.parley.android.ui.thread.PhotoViewer(src) { app.parley.android.ui.components.Overlays.close() } }
    }
    // Asked for by the photo itself, its menu hangs from the photo.
    var face by remember { mutableStateOf<androidx.compose.ui.geometry.Rect?>(null) }
    val menu = { field: String, from: androidx.compose.ui.geometry.Rect? ->
        target = field
        val has = (if (field == "banner") bannerNow else photoNow).isNotEmpty()
        app.parley.android.ui.components.Menus.show(
            app.parley.android.ui.components.MenuSpec(
                listOfNotNull(
                    app.parley.android.ui.components.MenuItem("camera", t("media.photo.take"), Lucide.camera) { shoot() },
                    app.parley.android.ui.components.MenuItem("gallery", t("media.photo.gallery"), Lucide.imagePlus) { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                    if (has) app.parley.android.ui.components.MenuItem("view", t("chats.plan.preview"), Lucide.eye) { look(field) } else null,
                    if (has) app.parley.android.ui.components.MenuItem("remove", t(if (field == "banner") "media.banner.remove" else "media.photo.remove"), Lucide.trash, danger = true) {
                        if (field == "banner") Confirm.show(t("media.banner.remove"), t("media.banner.removeBody"), t("media.banner.removeAction"), danger = true) { save("banner", ByteArray(0)) }
                        else Confirm.show(t("media.photo.removeProfile"), t("media.photo.removeBodyProfile"), t("media.photo.removeAction"), danger = true) { save("photo", ByteArray(0)) }
                    } else null,
                ),
                title = t(if (field == "banner") "media.banner.title" else "media.photo.profile"),
                anchor = from,
            ),
        )
    }
    Column(Modifier.fillMaxWidth()) {
        // The banner: three to one, rounded 22, its own picture or the person's colours; its camera key at the end corner.
        Box(Modifier.fillMaxWidth().aspectRatio(3f).clip(RoundedCornerShape(22.dp)).bannerTone(me?.hue ?: 0, dark).viewerSource(bannerNow, 22.dp).press(scaleTo = 0.99f) { if (bannerNow.isEmpty()) menu("banner", null) else look("banner") }) {
            val banner = bannerNow
            var bmp by remember(banner) { mutableStateOf<Bitmap?>(if (banner.isNotEmpty()) repo.cachedPicture(banner) else null) }
            LaunchedEffect(banner) { if (banner.isNotEmpty() && bmp == null) bmp = repo.picture(banner, maxSide = 1500) }
            bmp?.let { Image(it.remembered(), null, contentScale = ContentScale.Crop, modifier = Modifier.matchParentSize()) }
            Box(Modifier.align(Alignment.BottomEnd).padding(10.dp), contentAlignment = Alignment.Center) {
                if (busy == "banner") Box(Modifier.size(44.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Spinner(c.metalText, 17.dp) }
                else app.parley.android.ui.components.CircleButton(Lucide.camera, t("media.photo.take"), dark = true) { menu("banner", null) }
            }
        }
        // The photo comes up over the banner's foot by 42, in a ring of the page's colour.
        Column(
            Modifier.fillMaxWidth().layout { m, k -> val p = m.measure(k); val up = 42.dp.roundToPx(); layout(p.width, p.height - up) { p.place(0, -up) } }.padding(horizontal = 16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            // ring-[5px] ring-background: drawn outside the photo, taking no room.
            Box(Modifier.size(100.dp).drawBehind { drawCircle(c.background, size.minDimension / 2 + 5.dp.toPx()) }) {
                Box(Modifier.size(100.dp).onGloballyPositioned { face = it.boundsInWindow() }.viewerSource(photoNow, 50.dp).press(scaleTo = 0.96f) { if (photoNow.isEmpty()) menu("photo", face) else look("photo") }) {
                    app.parley.android.ui.components.Avatar(me?.name ?: "", me?.hue ?: 0, photoNow, 100.dp)
                }
                if (busy == "photo") Box(Modifier.align(Alignment.BottomEnd).offset(x = 10.dp, y = 10.dp).size(50.dp).clip(CircleShape).background(c.background), contentAlignment = Alignment.Center) { Box(Modifier.size(44.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Spinner(c.metalText, 17.dp) } }
                else app.parley.android.ui.components.CameraKey(t("media.photo.take"), Modifier.align(Alignment.BottomEnd).offset(x = 10.dp, y = 10.dp), 42.dp) { menu("photo", null) }
            }
            Spacer(Modifier.height(14.dp))
            EditableLine(me?.name ?: "", t("settings.profile.editName"), null, P.type.title.copy(fontSize = 26.sp, lineHeight = 32.5.sp, letterSpacing = (-0.52).sp), FontWeight.Bold, c.foreground, 40) { name ->
                if (name.isBlank()) Toasts.show(t("setup.profile.nameMissing"))
                else scope.launch { if (repo.setProfile(name, me?.about ?: "")) Toasts.show(t("settings.account.profileSaved")) else Toasts.show(t("errors.network")) }
            }
            Spacer(Modifier.height(6.dp))
            Txt("@" + (me?.handle ?: ""), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 20.sp), color = c.mutedForeground)
            Spacer(Modifier.height(6.dp))
            EditableLine(me?.about ?: "", t("settings.profile.editAbout"), t("settings.profile.addAbout"), P.type.body.copy(fontSize = 15.sp, lineHeight = 24.4.sp), FontWeight.Normal, c.mutedForeground, 139) { about ->
                scope.launch { if (repo.setProfile(me?.name ?: "", about)) Toasts.show(t("settings.account.profileSaved")) else Toasts.show(t("errors.network")) }
            }
        }
    }
}

private fun Color.luminance(): Float = 0.2126f * red + 0.7152f * green + 0.0722f * blue

/** profile-card.tsx EditableLine: the words with a pencil until tapped, then a field; Done or leaving it saves. */
@Composable
private fun EditableLine(value: String, label: String, placeholder: String?, style: androidx.compose.ui.text.TextStyle, weight: FontWeight, color: Color, max: Int, onCommit: (String) -> Unit) {
    val c = P.colors
    var editing by remember { mutableStateOf(false) }
    // The cursor waits at the end of what is there.
    var typed by remember(value) { mutableStateOf(androidx.compose.ui.text.input.TextFieldValue(value, androidx.compose.ui.text.TextRange(value.length))) }
    val draft = typed.text
    val focus = remember { FocusRequester() }
    var focused by remember { mutableStateOf(false) }
    val finish = {
        editing = false
        val next = draft.trim()
        if (next != value) onCommit(next) else typed = androidx.compose.ui.text.input.TextFieldValue(value, androidx.compose.ui.text.TextRange(value.length))
    }
    if (!editing) {
        Row(
            Modifier.clip(RoundedCornerShape(12.dp)).press(scaleTo = 0.98f) { typed = androidx.compose.ui.text.input.TextFieldValue(value, androidx.compose.ui.text.TextRange(value.length)); editing = true }.padding(horizontal = 8.dp, vertical = 2.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            val empty = value.isEmpty()
            Txt(
                if (empty) placeholder ?: "" else value, style, color = color, weight = weight, align = TextAlign.Center,
                modifier = Modifier.weight(1f, fill = false).then(if (empty) Modifier.drawBehind {
                    drawLine(c.foreground.copy(alpha = 0.3f), androidx.compose.ui.geometry.Offset(0f, size.height), androidx.compose.ui.geometry.Offset(size.width, size.height), 1.dp.toPx(), pathEffect = androidx.compose.ui.graphics.PathEffect.dashPathEffect(floatArrayOf(4f, 4f)))
                } else Modifier),
            )
            Icon(Lucide.pencil, c.mutedForeground.copy(alpha = 0.6f), size = 14.dp, stroke = 1.9f)
        }
    } else {
        val keys = androidx.compose.ui.platform.LocalSoftwareKeyboardController.current
        val seen = remember { androidx.compose.foundation.relocation.BringIntoViewRequester() }
        var box by remember { mutableStateOf(androidx.compose.ui.unit.IntSize.Zero) }
        val room = with(androidx.compose.ui.platform.LocalDensity.current) { 30.dp.toPx() }
        LaunchedEffect(Unit) {
            androidx.compose.runtime.withFrameNanos { }; runCatching { focus.requestFocus() }; keys?.show()
            // As the keys come up the page gets shorter: kept clear of them, with a little under it.
            repeat(3) { kotlinx.coroutines.delay(160); runCatching { seen.bringIntoView(androidx.compose.ui.geometry.Rect(0f, 0f, box.width.toFloat(), box.height + room)) } }
        }
        BasicTextField(
            typed, { if (it.text.length <= max) typed = it }, singleLine = true,
            textStyle = style.copy(color = color, fontWeight = weight, textAlign = TextAlign.Center),
            cursorBrush = SolidColor(c.foreground),
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions(onDone = { finish() }),
            decorationBox = { inner -> Box(contentAlignment = Alignment.Center) { if (draft.isEmpty() && placeholder != null) Txt(placeholder, style, color = c.mutedForeground, align = TextAlign.Center); inner() } },
            modifier = Modifier.widthIn(max = 340.dp).fillMaxWidth().bringIntoViewRequester(seen).onSizeChanged { box = it }.focusRequester(focus).onFocusChanged { f -> if (focused && !f.isFocused && editing) finish(); focused = f.isFocused },
        )
    }
}

/** A picked or taken picture as a profile photo: the middle square, 1080, as sharp as fits what the server takes (512 KB). */
/** A picked picture at the size of the screen, to show at once; [square]: its middle, as a photo will have it. */
suspend fun quickLook(context: android.content.Context, uri: Uri, square: Boolean): Bitmap? = withContext(Dispatchers.IO) {
    runCatching {
        val whole = android.graphics.ImageDecoder.decodeBitmap(android.graphics.ImageDecoder.createSource(context.contentResolver, uri)) { d, info, _ ->
            d.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
            val k = 1280f / maxOf(info.size.width, info.size.height)
            if (k < 1f) d.setTargetSize((info.size.width * k).toInt().coerceAtLeast(1), (info.size.height * k).toInt().coerceAtLeast(1))
        }
        if (!square) whole else { val n = minOf(whole.width, whole.height); Bitmap.createBitmap(whole, (whole.width - n) / 2, (whole.height - n) / 2, n, n) }
    }.getOrNull()
}

fun squarePhotoOf(context: android.content.Context, uri: Uri): ByteArray? = cropTo(context, uri, 1f, 1080)

/** A picked or taken picture as a banner: all of it, its longer side 2048 at most. The page shows its middle, three to one; opened, it is whole. */
fun widePhoto(context: android.content.Context, uri: Uri): ByteArray? = cropTo(context, uri, 0f, 2048, most = 500_000)

/** A picked picture whole, for a channel's post: at most 1600 wide. */
fun wholePhoto(context: android.content.Context, uri: Uri): ByteArray? = cropTo(context, uri, 0f, 1600)

private fun cropTo(context: android.content.Context, uri: Uri, aspect: Float, width: Int, most: Int = 0): ByteArray? = try {
    val src: Bitmap = if (android.os.Build.VERSION.SDK_INT >= 28) {
        android.graphics.ImageDecoder.decodeBitmap(android.graphics.ImageDecoder.createSource(context.contentResolver, uri)) { d, info, _ ->
            d.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
            val m = maxOf(info.size.width, info.size.height)
            if (m > 3000) d.setTargetSampleSize(m / 3000)
        }
    } else context.contentResolver.openInputStream(uri)!!.use { android.graphics.BitmapFactory.decodeStream(it) }
    val w: Int
    val h: Int
    @Suppress("NAME_SHADOWING") val aspect = if (aspect > 0f) aspect else src.width / src.height.toFloat()
    if (src.width / src.height.toFloat() > aspect) { h = src.height; w = (h * aspect).toInt() } else { w = src.width; h = (w / aspect).toInt() }
    var cut = Bitmap.createBitmap(src, (src.width - w) / 2, (src.height - h) / 2, w, h)
    // [most] given, [width] is the longer side's.
    var outW = if (most > 0) (w * minOf(1f, width / maxOf(w, h).toFloat())).toInt() else minOf(width, w)
    // Down by halves first: one long step would skip rows and leave fine detail jagged.
    while (cut.width > outW * 2) cut = Bitmap.createScaledBitmap(cut, cut.width / 2, (cut.height / 2).coerceAtLeast(1), true)
    val limit = if (most > 0) most else if (aspect > 1f) 900_000 else 500_000
    var q = 90
    var bytes: ByteArray
    while (true) {
        val out = Bitmap.createScaledBitmap(cut, outW.coerceAtLeast(1), (outW / aspect).toInt().coerceAtLeast(1), true)
        val b = java.io.ByteArrayOutputStream()
        out.compress(Bitmap.CompressFormat.JPEG, q, b)
        bytes = b.toByteArray()
        if (bytes.size <= limit) break
        // Still too heavy at a fair quality: a little smaller rather than visibly rougher.
        if (q > 68) q -= 6 else if (outW > 480) outW = (outW * 0.85f).toInt() else break
    }
    bytes
} catch (e: Exception) {
    null
}

/** settings.tsx UsernameForm: once every 14 days; a name that can't be, or is taken, says so in red where the rule was. */
@Composable
private fun UsernameForm(handle: String) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var value by remember(handle) { mutableStateOf(handle) }
    var wait by remember { mutableStateOf<Long?>(null) }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(Unit) { wait = repo.load("usernameStatus").optLong("nextChangeAt").takeIf { it > System.currentTimeMillis() } }
    val clean = value.trim().removePrefix("@")
    val dirty = clean != handle
    val valid = Regex("^[a-z0-9]{3,24}$").matches(clean)
    val until = wait?.let { java.text.SimpleDateFormat(android.text.format.DateFormat.getBestDateTimePattern(app.parley.android.data.Fmt.javaLocale, "dMMMM"), app.parley.android.data.Fmt.javaLocale).format(java.util.Date(it)) }
    val problem = error ?: if (dirty && clean.isNotEmpty() && !valid) t("settings.username.invalid") else null
    app.parley.android.ui.components.GroupTitle(t("settings.username.title"))
    Group {
        Column {
            CardField(value, { value = it.lowercase().replace(Regex("\\s"), "").take(25); error = null }, "", Modifier.padding(vertical = 5.dp), enabled = wait == null, lead = "@")
            app.parley.android.ui.components.Folds(until != null || problem != null) {
                Txt(
                    if (until != null) t("settings.username.wait", "date" to until) else problem ?: "",
                    P.type.footnote.copy(fontSize = 13.sp, lineHeight = 21.sp),
                    color = if (problem != null && until == null) P.colors.danger else P.colors.mutedForeground,
                    modifier = Modifier.padding(start = 16.dp, end = 16.dp, bottom = 12.dp),
                )
            }
            SaveReveal(busy || (dirty && wait == null)) {
                Button(if (busy) t("settings.account.saving") else t("settings.username.change"), Modifier.fillMaxWidth(), enabled = !busy && dirty && valid) {
                    busy = true
                    scope.launch {
                        val res = repo.action("changeUsername", JSONArray().put(clean).toString())
                        busy = false
                        if (!ok(res)) { error = failText(res); return@launch }
                        wait = res?.optLong("nextChangeAt")?.takeIf { it > 0 }
                        Toasts.show(t("settings.username.changed", "handle" to "@" + (res?.optString("handle") ?: clean)))
                    }
                }
            }
        }
    }
}

/**
 * settings.tsx PhoneForm: saved or removed. Where numbers are proved by a text message (PhoneProof), a new one gets its code first and
 * is saved once that is right, as at sign-up.
 */
@Composable
private fun PhoneForm() {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val c = P.colors
    val activity = LocalContext.current as? android.app.Activity
    val settings by repo.settings.collectAsStateWithLifecycle()
    val phone = remember(settings) { repo.myPhone() }
    // Kept as its country and the digits after the calling code; `value` is the two as one number.
    val context = LocalContext.current
    val kept = remember(phone) { if (phone.isEmpty()) null else app.parley.android.data.Dial.split(phone, app.parley.android.data.Dial.here(context)) }
    var country by remember(phone) { mutableStateOf(kept?.first ?: app.parley.android.data.Dial.here(context)) }
    var digits by remember(phone) { mutableStateOf(kept?.second.orEmpty()) }
    val value = if (digits.isEmpty()) "" else "+" + app.parley.android.data.Dial.codes[country].orEmpty() + digits
    val changed = value.filter(Char::isDigit) != phone.filter(Char::isDigit)
    val proving by PhoneProof.on.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) { PhoneProof.config() }
    // A place for a number only where it does something: where numbers are proved, where one is kept already, and in India.
    if (!proving && phone.isEmpty() && java.util.Locale.getDefault().country != "IN") return
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var sent by remember { mutableStateOf<PhoneProof.Sent.Code?>(null) }
    var sentTo by remember { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    val region = remember { java.util.Locale.getDefault().country.ifBlank { null } }
    suspend fun save(proof: String?) {
        val res = repo.action("setPhone", JSONArray().put(value).put(region ?: JSONObject.NULL).apply { if (proof != null) put(proof) }.toString())
        if (!ok(res)) { error = failText(res); return }
        sent = null; code = ""
        // Another number, another SIM: an Indian one is looked for at once.
        app.parley.android.data.SimCheck.look(fresh = true)
        Toasts.show(t(if (value.isNotBlank()) "settings.phone.saved" else "settings.phone.removed"))
    }
    suspend fun send(again: Boolean) {
        val to = PhoneProof.e164(digits, country)
        if (to == null) { error = t("errors.auth.phoneInvalid"); return }
        if (activity == null) return
        when (val res = PhoneProof.send(activity, to, sent?.resend?.takeIf { again && sentTo == to })) {
            is PhoneProof.Sent.Code -> { sent = res; sentTo = to; code = "" }
            is PhoneProof.Sent.Done -> save(res.token)
            is PhoneProof.Sent.Failed -> error = t(if (res.wrongNumber) "errors.auth.phoneInvalid" else "auth.code.sendFailed")
            is PhoneProof.Sent.Auto -> error = t("auth.code.sendFailed")
        }
    }
    suspend fun check() {
        val s = sent ?: return
        val token = PhoneProof.confirm(s.verificationId, code)
        if (token == null) { error = t("auth.code.wrong"); code = "" } else save(token)
    }
    fun run(what: suspend () -> Unit) { if (!busy) { busy = true; error = null; scope.launch { try { what() } finally { busy = false } } } }
    app.parley.android.ui.components.GroupTitle(t("settings.phone.title"))
    Group {
        Column {
            Box(Modifier.padding(10.dp)) { app.parley.android.ui.auth.PhoneField(country, digits, { a, b -> country = a; digits = b; error = null; sent = null }, bare = true, enabled = !busy) }
            app.parley.android.ui.components.Folds(sent != null) {
                Column {
                    Box(Modifier.fillMaxWidth().padding(start = 16.dp).height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    Box(Modifier.padding(16.dp)) { app.parley.android.ui.auth.CodeBoxes(code, { code = it; error = null; if (it.length == 6) run { check() } }, t("auth.field.smsCode"), wrong = error != null, enabled = !busy) }
                    Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Txt(t("auth.code.sentTo", "number" to sentTo), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, modifier = Modifier.weight(1f))
                        Txt(t("auth.code.resend"), P.type.footnote.copy(fontSize = 13.sp), weight = FontWeight.SemiBold, modifier = Modifier.press(enabled = !busy) { run { send(true) } }.padding(vertical = 6.dp))
                    }
                }
            }
            error?.let { Box(Modifier.padding(start = 12.dp, end = 12.dp, bottom = 12.dp)) { ErrorLine(it) } }
            SaveReveal(busy || changed) {
                Button(if (busy) t("settings.account.saving") else if (sent != null) t("common.next") else t("settings.phone.save"), Modifier.fillMaxWidth(), enabled = !busy && changed && (sent == null || code.length == 6)) {
                    run { if (sent != null) check() else if (value.isNotBlank() && PhoneProof.config().required) send(false) else save(null) }
                }
            }
        }
    }
}

/** settings.tsx PasswordForm: three rows of the card, a line between them; Change password comes in once something is typed. */
@Composable
private fun PasswordForm() {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val c = P.colors
    val me by repo.me.collectAsStateWithLifecycle()
    val own = listOf(me?.handle ?: "", me?.name ?: "")
    var current by remember { mutableStateOf("") }
    var next by remember { mutableStateOf("") }
    var again by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val valid = current.isNotEmpty() && app.parley.android.data.PasswordRule.check(next, own).ok && next == again
    Column(Modifier.padding(vertical = 5.dp)) {
        CardField(current, { current = it; error = null }, t("settings.password.current"), password = true)
        CardField(next, { next = it; error = null }, t("settings.password.new"), password = true)
        CardField(again, { again = it; error = null }, t("settings.password.confirm"), password = true)
        SaveReveal(next.isNotEmpty()) { app.parley.android.ui.auth.PasswordChecks(next, own) }
        error?.let { Box(Modifier.padding(start = 12.dp, end = 12.dp, bottom = 12.dp)) { ErrorLine(it) } }
        SaveReveal(busy || current.isNotEmpty() || next.isNotEmpty() || again.isNotEmpty()) {
            Button(if (busy) t("settings.password.changing") else t("settings.password.change"), Modifier.fillMaxWidth(), enabled = valid && !busy) {
                if (next != again) { error = t("settings.password.mismatch"); return@Button }
                busy = true
                scope.launch {
                    val res = repo.action("changePassword", JSONArray().put(JSONObject().put("current", current).put("next", next)).toString())
                    busy = false
                    if (!ok(res)) { error = failText(res); return@launch }
                    current = ""; next = ""; again = ""
                    Toasts.show(t("settings.password.changed"))
                }
            }
        }
    }
}

/** settings.tsx SecurityGroup: two-step, passkeys and the recovery code, each opening its own sheet, then the alerts. */
@Composable
private fun SecurityGroup() {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) { Security.load() }
    val strict = s.optBoolean("strictMode")
    val count = Security.passkeys?.size
    app.parley.android.ui.components.GroupTitle(t("settings.security.title"))
    Group {
        SettingRow(
            Lucide.lockKeyhole, t("settings.twoStep.title"),
            value = if (Security.twoStep == true) t("settings.security.on") else null,
            trailing = if (Security.twoStep == false) ({ RowPill(t("settings.twoStep.setUp")) { TwoStep.open() } }) else null,
        ) { TwoStep.open() }
        SettingRow(Lucide.fingerprint, t("settings.passkeys.title"), value = when (count) { null -> null; 0 -> t("settings.security.off"); else -> count.toString() }) { Passkeys.open() }
        SettingRow(Lucide.lifeBuoy, t("settings.recovery.title")) { Recovery.open() }
        ToggleRow(t("settings.security.notify"), on = s.optBoolean("securityAlerts", true), icon = Lucide.shieldCheck, enabled = !strict) { repo.changeSettings(JSONObject().put("securityAlerts", it)) }
        ToggleRow(t("settings.security.hold"), if (strict) t("settings.strict.heldShortOn") else null, s.optBoolean("verifiedHold"), last = true, icon = Lucide.badgeCheck, enabled = !strict) { repo.changeSettings(JSONObject().put("verifiedHold", it)) }
    }
}

/** settings.tsx DownloadDataRow: the account's data as a ZIP into Downloads; the button's words give way to a spinner, a tick. */
@Composable
internal fun DownloadDataRow(last: Boolean) {
    val repo = ParleyApp.instance.repo
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var step by remember { mutableStateOf("idle") }
    LaunchedEffect(step) { if (step == "done") { kotlinx.coroutines.delay(4000); step = "idle" } }
    val start = {
        if (step != "busy") {
            step = "busy"
            scope.launch {
                val saved = try {
                    val zip = repo.engine.exportData()
                    withContext(Dispatchers.IO) { saveToDownloads(context, "parley-data-${java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.ROOT).format(java.util.Date())}.zip", "application/zip", zip) }
                } catch (e: Exception) { false }
                step = if (saved) "done" else "idle"
                if (!saved) Toasts.show(t("errors.network"))
            }
        }
        Unit
    }
    SettingRow(
        Lucide.download, t("settings.data.download"),
        sub = when (step) { "busy" -> t("settings.data.preparing"); "done" -> t("settings.data.started"); else -> null },
        chevron = false, last = last,
        trailing = {
            Box(Modifier.height(32.dp).press(enabled = step != "busy", scaleTo = 0.96f) { start() }.glass(P.colors, CircleShape).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
                Txt(t("settings.data.downloadAction"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), weight = FontWeight.Medium, color = P.colors.foreground.copy(alpha = if (step == "idle") 1f else 0f))
                when (step) {
                    "busy" -> Spinner(P.colors.foreground, 15.dp)
                    "done" -> Icon(Lucide.check, P.colors.foreground, size = 16.dp, stroke = 2.4f)
                }
            }
        },
    ) { start() }
}

/** Writes a file into the phone's Downloads (MediaStore on Android 10 and later, the folder itself before). */
fun saveToDownloads(context: android.content.Context, name: String, mime: String, bytes: ByteArray): Boolean = try {
    if (android.os.Build.VERSION.SDK_INT >= 29) {
        val values = android.content.ContentValues().apply {
            put(android.provider.MediaStore.Downloads.DISPLAY_NAME, name)
            put(android.provider.MediaStore.Downloads.MIME_TYPE, mime)
            put(android.provider.MediaStore.Downloads.IS_PENDING, 1)
        }
        val resolver = context.contentResolver
        val uri = resolver.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)!!
        resolver.openOutputStream(uri)!!.use { it.write(bytes) }
        values.clear(); values.put(android.provider.MediaStore.Downloads.IS_PENDING, 0)
        resolver.update(uri, values, null, null)
        true
    } else {
        @Suppress("DEPRECATION")
        val dir = android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_DOWNLOADS)
        File(dir.apply { mkdirs() }, name).writeBytes(bytes)
        true
    }
} catch (e: Exception) {
    false
}

/** settings.tsx DeleteAccountRow's sheet: what it does, the password, Keep account or Delete. */
internal fun askDeleteAccount() {
    val repo = ParleyApp.instance.repo
    Sheets.show(t("settings.deleteAccount.title")) { close ->
        val scope = rememberCoroutineScope()
        var password by remember { mutableStateOf("") }
        var busy by remember { mutableStateOf(false) }
        var error by remember { mutableStateOf<String?>(null) }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Txt(t("settings.deleteAccount.body"), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 23.5.sp), color = P.colors.mutedForeground)
            SheetField(password, { password = it; error = null }, t("settings.twoStep.yourPassword"), password = true, invalid = error != null)
            ErrorLine(error)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("settings.deleteAccount.keep"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                Button(if (busy) t("settings.deleteAccount.deleting") else t("common.delete"), Modifier.weight(1f), ButtonKind.Destructive, enabled = password.isNotEmpty() && !busy) {
                    busy = true
                    scope.launch {
                        val res = repo.action("deleteAccount", JSONArray().put(password).toString())
                        if (!ok(res)) { busy = false; error = failText(res); return@launch }
                        close()
                        repo.signedOutHere()
                    }
                }
            }
        }
    }
}

// ----- Two-step, passkeys, the recovery code (account-security.tsx) -----

/** Off: turning it on, a page at a time (what it does; the key; the six digits; on). On: turning it off asks for the password. */
object TwoStep {
    fun open() {
        if (Security.twoStep == true) Sheets.show(t("settings.twoStep.title")) { close -> TurnOff(close) }
        else Sheets.show(t("settings.twoStep.title")) { close -> Setup(close) }
    }

    @Composable
    private fun TurnOff(close: () -> Unit) {
        val repo = ParleyApp.instance.repo
        val scope = rememberCoroutineScope()
        var password by remember { mutableStateOf("") }
        var busy by remember { mutableStateOf(false) }
        var error by remember { mutableStateOf<String?>(null) }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            SheetIntro(Lucide.lockKeyhole, t("settings.twoStep.turnedOn"))
            SheetField(password, { password = it; error = null }, t("settings.twoStep.yourPassword"), password = true, invalid = error != null)
            ErrorLine(error)
            Button(t("settings.twoStep.turnOffButton"), Modifier.fillMaxWidth(), ButtonKind.Destructive, enabled = password.isNotEmpty() && !busy, busy = busy) {
                busy = true
                scope.launch {
                    val res = repo.action("disableTwoStep", JSONArray().put(password).toString())
                    busy = false
                    if (!ok(res)) { error = failText(res); return@launch }
                    Security.twoStep = false
                    Toasts.show(t("settings.twoStep.turnedOff"))
                    close()
                }
            }
        }
    }

    @Composable
    private fun Setup(close: () -> Unit) {
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        var step by remember { mutableStateOf(0) }
        var secret by remember { mutableStateOf<JSONObject?>(null) }
        var code by remember { mutableStateOf("") }
        var busy by remember { mutableStateOf(false) }
        var error by remember { mutableStateOf<String?>(null) }
        val focus = remember { FocusRequester() }
        LaunchedEffect(Unit) {
            val res = repo.action("setupTwoStep", "[]")
            if (ok(res)) secret = res else error = failText(res)
        }
        val digits = code.replace(Regex("\\s"), "")
        val confirm = {
            if (digits.length >= 6 && !busy) {
                busy = true
                error = null
                scope.launch {
                    val res = repo.action("confirmTwoStep", JSONArray().put(digits).toString())
                    busy = false
                    if (!ok(res)) { error = failText(res); return@launch }
                    Security.twoStep = true
                    step = 3
                }
            }
        }
        val screenH = androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp
        Column(Modifier.fillMaxWidth().height(minOf(screenH * 0.78f, 520f).dp - 72.dp)) {
            Box(Modifier.fillMaxWidth().padding(top = 4.dp, bottom = 12.dp).graphicsAlpha(if (step == 3) 0f else 1f), contentAlignment = Alignment.Center) { app.parley.android.ui.auth.StepDots(minOf(step, 2), 3) }
            androidx.compose.animation.AnimatedContent(
                step, Modifier.weight(1f).fillMaxWidth(),
                transitionSpec = {
                    val way = if (targetState > initialState) 1 else -1
                    (androidx.compose.animation.slideInHorizontally(androidx.compose.animation.core.tween(360, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f))) { it * way })
                        .togetherWith(androidx.compose.animation.slideOutHorizontally(androidx.compose.animation.core.tween(360, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f))) { -it * way })
                },
                label = "two-step",
            ) { at ->
                Box(Modifier.fillMaxWidth().padding(horizontal = 20.dp), contentAlignment = Alignment.Center) {
                    when (at) {
                        0 -> Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                            SheetArt("lock")
                            Txt(t("settings.tips.twoStep"), P.type.body.copy(fontSize = 16.sp, lineHeight = 26.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 320.dp))
                        }
                        1 -> Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                            val sx = secret
                            if (sx != null) {
                                Txt(t("settings.twoStep.setupText"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.6.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 300.dp))
                                Row(
                                    Modifier.fillMaxWidth().height(48.dp).metal(c, CircleShape).press(scaleTo = 0.97f) {
                                        try { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(sx.optString("uri"))).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
                                        catch (e: Exception) { Toasts.show(t("settings.twoStep.setupText")) }
                                    },
                                    horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Icon(Lucide.externalLink, c.metalText, size = 17.dp, stroke = 2f)
                                    Txt(t("settings.twoStep.openApp"), P.type.headline.copy(fontSize = 15.5.sp), color = c.metalText, weight = FontWeight.SemiBold)
                                }
                                Row(Modifier.fillMaxWidth().glass(c, CircleShape).padding(start = 18.dp, end = 6.dp, top = 6.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Txt(sx.optString("secret"), P.type.footnote.copy(fontSize = 13.5.sp, letterSpacing = 1.35.sp, fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace), maxLines = 1, modifier = Modifier.weight(1f))
                                    CopyKey(sx.optString("secret"))
                                }
                            } else if (error == null) Spinner(c.foreground)
                            ErrorLine(error)
                        }
                        2 -> Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                            Txt(t("settings.twoStep.codeLabel"), P.type.title.copy(fontSize = 20.sp, lineHeight = 25.sp, letterSpacing = (-0.24).sp), weight = FontWeight.Bold, align = TextAlign.Center)
                            SheetField(code, { code = it.replace(Regex("[^\\d\\s]"), "").take(8); error = null }, t("settings.twoStep.codePlaceholder"), keyboard = KeyboardType.Number, height = 56.dp, center = true, big = true, invalid = error != null, focus = focus) { confirm() }
                            ErrorLine(error)
                        }
                        else -> Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                            val pop = remember { androidx.compose.animation.core.Animatable(0.5f) }
                            LaunchedEffect(Unit) { kotlinx.coroutines.delay(180); pop.animateTo(1f, app.parley.android.ui.theme.Motion.webSpring) }
                            Box(Modifier.size(72.dp).androidx_scale(pop.value).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.shieldCheck, c.metalText, size = 34.dp, stroke = 1.8f) }
                            Txt(t("settings.twoStep.turnedOn"), P.type.title.copy(fontSize = 20.sp, lineHeight = 25.sp), weight = FontWeight.Bold, align = TextAlign.Center)
                        }
                    }
                }
            }
            // Back and Next stay at the foot the whole way; Back folds away on the first page and the last.
            Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 20.dp)) {
                AnimatedVisibility(step in 1..2, enter = androidx.compose.animation.expandHorizontally() + fadeIn(), exit = androidx.compose.animation.shrinkHorizontally() + fadeOut()) {
                    Row { Button(t("common.back"), kind = ButtonKind.Glass) { step -= 1; error = null }; Spacer(Modifier.width(10.dp)) }
                }
                when (step) {
                    0 -> Button(t("common.next"), Modifier.weight(1f)) { step = 1 }
                    1 -> Button(t("common.next"), Modifier.weight(1f), enabled = secret != null) { step = 2; error = null }
                    2 -> Button(t("settings.twoStep.turnOn"), Modifier.weight(1f), enabled = digits.length >= 6 && !busy, busy = busy) { confirm() }
                    else -> Button(t("common.done"), Modifier.weight(1f)) { close() }
                }
            }
        }
    }
}

private fun Modifier.graphicsAlpha(a: Float) = this.then(Modifier.alpha(a))
private fun Modifier.androidx_scale(k: Float) = this.then(Modifier.scale(k))

/** account-security.tsx CopyButton: Copy, then a tick for a moment. */
@Composable
private fun CopyKey(text: String) {
    val c = P.colors
    val context = LocalContext.current
    var ticked by remember { mutableStateOf(false) }
    LaunchedEffect(ticked) { if (ticked) { kotlinx.coroutines.delay(1600); ticked = false } }
    Row(
        Modifier.height(36.dp).press(scaleTo = 0.96f) {
            val cm = context.getSystemService(android.content.ClipboardManager::class.java)
            cm?.setPrimaryClip(android.content.ClipData.newPlainText(t("settings.plus.iconDefault"), text))
            ticked = true
        }.glass(c, CircleShape).padding(horizontal = 14.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Icon(if (ticked) Lucide.check else Lucide.copy, c.foreground, size = 15.dp, stroke = if (ticked) 2.4f else 1.9f)
        Txt(t(if (ticked) "common.copied" else "common.copy"), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 18.sp), weight = FontWeight.Medium)
    }
}

/** The account's passkeys, each with when it was added and last used, removable; a new one is added in the browser. */
object Passkeys {
    fun open() = Sheets.show(t("settings.passkeys.title")) { _ -> Body() }

    @Composable
    private fun Body() {
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        var error by remember { mutableStateOf<String?>(null) }
        // Back from the browser where one was added: asked again.
        val owner = androidx.lifecycle.compose.LocalLifecycleOwner.current
        LaunchedEffect(owner) { owner.lifecycle.repeatOnLifecycle(androidx.lifecycle.Lifecycle.State.RESUMED) { Security.load() } }
        val day = { at: Long -> app.parley.android.data.Fmt.date(at) }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            SheetIntro(Lucide.fingerprint, t("settings.tips.passkey"), art = "passkey")
            val list = Security.passkeys
            if (!list.isNullOrEmpty()) Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                list.forEachIndexed { i, p ->
                    if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                        Icon(Lucide.keyRound, c.mutedForeground, size = 20.dp, stroke = 1.8f)
                        Column(Modifier.weight(1f)) {
                            Txt(p.optString("name"), P.type.bodyMedium.copy(fontSize = 15.sp, lineHeight = 20.sp), maxLines = 1)
                            val used = p.optLong("lastUsedAt")
                            Txt(
                                t("settings.passkeys.addedOn", "date" to day(p.optLong("createdAt"))) + " · " + (if (used > 0) t("settings.passkeys.lastUsed", "date" to day(used)) else t("settings.passkeys.neverUsed")),
                                P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground,
                            )
                        }
                        Box(Modifier.height(32.dp).redGlass(c, CircleShape).press(scaleTo = 0.96f) {
                            Confirm.show(t("settings.passkeys.removeTitle"), t("settings.passkeys.removeText"), t("settings.passkeys.remove"), danger = true) {
                                scope.launch {
                                    val res = repo.action("passkeyRemove", JSONArray().put(p.optString("id")).toString())
                                    if (!ok(res)) { error = failText(res); return@launch }
                                    Security.passkeys = Security.passkeys?.filter { it.optString("id") != p.optString("id") }
                                    Toasts.show(t("settings.passkeys.removed"))
                                }
                            }
                        }.padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
                            Txt(t("settings.passkeys.remove"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.danger, weight = FontWeight.SemiBold)
                        }
                    }
                }
            }
            ErrorLine(error)
            // A passkey is made by the browser's own prompt for parleymessenger.com; it is saved to the phone's password manager.
            Button(t("settings.passkeys.add"), Modifier.fillMaxWidth(), enabled = list != null) {
                try { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://parleymessenger.com/settings/account#passkeys")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) {}
            }
        }
    }
}

/** A new recovery code for the password: shown once, in a sheet that closes only from "I've saved it". */
object Recovery {
    fun open() = Sheets.show(t("settings.recovery.title")) { close -> Ask(close) }

    @Composable
    private fun Ask(close: () -> Unit) {
        val repo = ParleyApp.instance.repo
        val scope = rememberCoroutineScope()
        var password by remember { mutableStateOf("") }
        var busy by remember { mutableStateOf(false) }
        var error by remember { mutableStateOf<String?>(null) }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            SheetIntro(Lucide.lifeBuoy, t("settings.recovery.about"))
            SheetField(password, { password = it; error = null }, t("settings.twoStep.yourPassword"), password = true, invalid = error != null)
            ErrorLine(error)
            Button(t("settings.recovery.createCode"), Modifier.fillMaxWidth(), enabled = password.isNotEmpty() && !busy, busy = busy) {
                busy = true
                scope.launch {
                    val res = repo.action("regenerateRecoveryCode", JSONArray().put(password).toString())
                    busy = false
                    if (!ok(res)) { error = failText(res); return@launch }
                    close()
                    Toasts.show(t("settings.recovery.created"))
                    val code = res?.optString("recoveryCode") ?: ""
                    Sheets.show(app.parley.android.ui.components.SheetSpec(t("settings.recovery.sheetTitle"), held = true) { done -> Shown(code, done) })
                }
            }
        }
    }

    @Composable
    private fun Shown(code: String, done: () -> Unit) {
        val c = P.colors
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Txt(t("settings.recovery.sheetText"), P.type.body.copy(fontSize = 14.sp, lineHeight = 22.75.sp), color = c.mutedForeground)
            Box(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(16.dp)).padding(vertical = 16.dp), contentAlignment = Alignment.Center) {
                Txt(code, P.type.title.copy(fontSize = 20.sp, lineHeight = 26.sp, letterSpacing = 2.4.sp, fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace), align = TextAlign.Center)
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f), contentAlignment = Alignment.Center) { CopyKey(code) }
                Button(t("settings.recovery.saved"), Modifier.weight(1f), icon = Lucide.check) { done() }
            }
        }
    }
}
