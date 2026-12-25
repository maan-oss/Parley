package app.parley.android.ui.auth

import android.os.SystemClock
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.horizontalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.R
import app.parley.android.data.PhoneProof
import app.parley.android.data.SocialSignIn
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar
import java.util.Locale

/** Google or Apple said who this is, and there's no Parley account for them yet: sign-up starts from here. */
data class SocialStart(val proof: String, val name: String)

// ----- Continue with Google, Continue with Apple -----

/**
 * The other ways in, when the server offers them (PhoneProof.Config.providers): one pill each, with the provider's own mark, as
 * their guidelines ask. Signs straight in when the account is tied to one already; otherwise sign-up carries on from its name.
 */
@Composable
internal fun SocialButtons(bot: BotCheck, offer: PhoneProof.Config, onSocial: (SocialStart) -> Unit, night: Boolean) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf<String?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    val ink = if (night) Color(0xFFF2EDE3) else c.foreground
    fun go(provider: String) {
        val activity = app.parley.android.MainActivity.current ?: return
        if (busy != null) return
        busy = provider
        error = null
        scope.launch {
            val proof = if (provider == "google") SocialSignIn.google(activity) else SocialSignIn.apple(activity)
            if (proof != null) {
                val args = JSONArray().put(JSONObject().put("proof", proof).put("language", Locale.getDefault().language).apply { bot.await()?.let { put("botToken", it) } })
                ParleyApp.instance.repo.signInAction("oauthSignIn", args)
                    .onSuccess { res -> if (res.optBoolean("needsAccount")) onSocial(SocialStart(proof, res.optString("name"))) }
                    .onFailure { e -> error = say((e as? uniffi.parley_core.EngineException.Failed)?.code ?: "failed") }
                bot.reset()
            }
            busy = null
        }
    }
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        for (p in offer.providers) {
            Row(
                Modifier.fillMaxWidth().height(56.dp).press(scaleTo = 0.97f, enabled = busy == null) { go(p) }
                    .glass(if (night) app.parley.android.ui.theme.Dark else c, CircleShape),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center,
            ) {
                if (busy == p) app.parley.android.ui.components.Spinner(ink, 18.dp)
                else {
                    if (p == "google") GoogleMark(Modifier.size(19.dp)) else AppleMark(ink, Modifier.size(19.dp))
                    Spacer(Modifier.width(10.dp))
                    Txt(t(if (p == "google") "auth.oauth.google" else "auth.oauth.apple"), P.type.headline.copy(fontSize = 16.sp, lineHeight = 22.sp), color = ink)
                }
            }
        }
        if (error != null) Txt(error!!, P.type.subhead, color = if (night) Color(0xFFFF8A7A) else c.destructive, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
    }
}

@Composable
private fun GoogleMark(modifier: Modifier) {
    // Google's "G" in its four colours (their sign-in branding), drawn from its 48-unit artwork.
    androidx.compose.foundation.Canvas(modifier) {
        val k = size.width / 48f
        fun draw(d: String, colour: Color) {
            val path = androidx.compose.ui.graphics.vector.PathParser().parsePathString(d).toPath()
            path.transform(androidx.compose.ui.graphics.Matrix().apply { scale(k, k) })
            drawPath(path, colour)
        }
        draw("M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z", Color(0xFFFFC107))
        draw("M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z", Color(0xFFFF3D00))
        draw("M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z", Color(0xFF4CAF50))
        draw("M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z", Color(0xFF1976D2))
    }
}

@Composable
private fun AppleMark(colour: Color, modifier: Modifier) {
    // Apple's mark in one colour (their sign-in branding), drawn from its 24-unit artwork.
    androidx.compose.foundation.Canvas(modifier) {
        val k = size.width / 24f
        val path = androidx.compose.ui.graphics.vector.PathParser().parsePathString(
            "M16.37 12.73c-.03-2.66 2.17-3.94 2.27-4-1.24-1.81-3.16-2.06-3.84-2.09-1.63-.17-3.19.96-4.02.96-.83 0-2.1-.94-3.46-.91-1.78.03-3.42 1.04-4.34 2.63-1.85 3.21-.47 7.96 1.33 10.56.88 1.27 1.93 2.7 3.3 2.65 1.33-.05 1.83-.86 3.43-.86 1.6 0 2.05.86 3.45.83 1.43-.03 2.33-1.3 3.2-2.58 1.01-1.47 1.42-2.9 1.45-2.97-.03-.01-2.77-1.06-2.8-4.22zM13.73 4.92c.73-.89 1.23-2.12 1.09-3.35-1.06.04-2.34.7-3.1 1.59-.68.79-1.28 2.05-1.12 3.26 1.18.09 2.39-.6 3.13-1.5z",
        ).toPath()
        path.transform(androidx.compose.ui.graphics.Matrix().apply { scale(k, k) })
        drawPath(path, colour)
    }
}

// ----- Creating an account -----

/** lib/age.ts ageGate: "ok", "missing" (none, or not a real day) or "tooYoung" (under 13, or a day still to come). */
internal fun ageGate(iso: String, now: Calendar = Calendar.getInstance()): String {
    val m = Regex("^(\\d{4})-(\\d{2})-(\\d{2})$").matchEntire(iso) ?: return "missing"
    val (y, mo, d) = m.destructured.toList().map { it.toInt() }
    val born = Calendar.getInstance().apply { isLenient = false; clear(); set(y, mo - 1, d) }
    if (runCatching { born.timeInMillis }.isFailure || born.get(Calendar.YEAR) != y || born.get(Calendar.MONTH) != mo - 1 || born.get(Calendar.DAY_OF_MONTH) != d) return "missing"
    if (born.after(now)) return "tooYoung"
    val thisMonth = now.get(Calendar.MONTH) + 1
    val thisDay = now.get(Calendar.DAY_OF_MONTH)
    val came = thisMonth > mo || (thisMonth == mo && thisDay >= d)
    val years = now.get(Calendar.YEAR) - y - if (came) 0 else 1
    return if (years >= 13) "ok" else "tooYoung"
}

/** The website's SignupPhoto: a round place for a photo, with what it is for beside it. It can be left out. */
@Composable
private fun PhotoPick(photo: ByteArray?, onPhoto: (ByteArray) -> Unit) {
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val pick = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) scope.launch {
            val jpeg = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { app.parley.android.ui.settings.squarePhotoOf(context, uri) }
            if (jpeg == null) app.parley.android.ui.components.Toasts.show(t("errors.media.photoUnreadableTry")) else onPhoto(jpeg)
        }
    }
    val shown = remember(photo) { photo?.let { android.graphics.BitmapFactory.decodeByteArray(it, 0, it.size)?.let { b -> b.asImageBitmap() } } }
    Column(
        Modifier.clip(RoundedCornerShape(24.dp)).press(scaleTo = 0.97f) { pick.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageOnly)) }.padding(horizontal = 12.dp, vertical = 2.dp),
        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Box(Modifier.size(116.dp).glass(c, CircleShape), contentAlignment = Alignment.Center) {
            if (shown != null) androidx.compose.foundation.Image(shown, null, Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
            else Icon(Lucide.camera, c.foreground.copy(alpha = 0.6f), size = 34.dp, stroke = 1.6f)
        }
        Txt(t(if (photo != null) "media.photo.changeProfile" else "media.photo.addProfile"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.SemiBold)
    }
}

/**
 * The code from a text message (auth-screen.tsx CodeBoxes): six boxes drawn over one real field, so the keyboard's own offer of the
 * code, a paste and a screen reader all have the one field to deal with.
 */
@Composable
internal fun CodeBoxes(value: String, onChange: (String) -> Unit, label: String, wrong: Boolean, enabled: Boolean = true) {
    val c = P.colors
    var focused by remember { mutableStateOf(false) }
    val here = remember { FocusRequester() }
    LaunchedEffect(Unit) { runCatching { here.requestFocus() } }
    androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides androidx.compose.ui.unit.LayoutDirection.Ltr) {
        BasicTextField(
            value, { onChange(it.filter(Char::isDigit).take(6)) },
            Modifier.fillMaxWidth().focusRequester(here).onFocusChanged { focused = it.isFocused }.semantics { contentDescription = label; contentType = androidx.compose.ui.autofill.ContentType.SmsOtpCode },
            enabled = enabled, singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword, imeAction = ImeAction.Done),
            cursorBrush = SolidColor(Color.Transparent), textStyle = P.type.body.copy(color = Color.Transparent),
            decorationBox = { field ->
                Box {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        for (i in 0 until 6) {
                            val on = focused && i == value.length.coerceAtMost(5)
                            Box(
                                Modifier.weight(1f).height(56.dp).clip(RoundedCornerShape(16.dp)).background(c.field)
                                    .border(1.dp, if (wrong) c.destructive else c.foreground.copy(alpha = if (on) 0.7f else 0.22f), RoundedCornerShape(16.dp)),
                                contentAlignment = Alignment.Center,
                            ) { value.getOrNull(i)?.let { Txt("$it", P.type.title.copy(fontSize = 24.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold) } }
                        }
                    }
                    Box(Modifier.size(1.dp)) { field() }
                }
            },
        )
    }
}

/**
 * phone-field.tsx: the country on a row of its own, and under it its calling code and the number. A number pasted or filled in whole
 * ("+61 412 345 678") is taken apart into the two. `bare` leaves out the outline, for a card that has one (Settings).
 */
@Composable
internal fun PhoneField(country: String?, digits: String, onChange: (country: String?, digits: String) -> Unit, invalid: Boolean = false, bare: Boolean = false, enabled: Boolean = true, onDone: () -> Unit = {}) {
    val c = P.colors
    var focused by remember { mutableStateOf(false) }
    val shape = RoundedCornerShape(20.dp)
    var field by remember { mutableStateOf(androidx.compose.ui.text.input.TextFieldValue(app.parley.android.data.Dial.spaced(country, digits))) }
    // The number changed from outside (another country picked, a whole one taken apart): written again as its country writes it.
    val written = app.parley.android.data.Dial.spaced(country, digits)
    if (field.text.filter(Char::isDigit) != digits) field = androidx.compose.ui.text.input.TextFieldValue(written, androidx.compose.ui.text.TextRange(written.length))
    Column(
        if (bare) Modifier.fillMaxWidth() else Modifier.fillMaxWidth().clip(shape).background(c.field).border(1.dp, if (invalid) c.destructive else c.foreground.copy(alpha = if (focused) 0.7f else 0.22f), shape),
    ) {
        Row(
            Modifier.fillMaxWidth().height(56.dp).press(scaleTo = 1f, enabled = enabled) {
                app.parley.android.ui.components.Sheets.show(t("auth.phone.country")) { close -> CountryList(country) { onChange(it, digits); close() } }
            }.padding(horizontal = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Txt(country?.let { app.parley.android.data.Dial.name(it) } ?: t("auth.phone.pickCountry"), P.type.body.copy(fontSize = if (bare) 16.sp else 18.sp), color = if (country == null) c.mutedForeground else c.foreground, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
            Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.7f), size = 19.dp)
        }
        Box(Modifier.fillMaxWidth().padding(start = 16.dp).height(1.dp).background(c.foreground.copy(alpha = 0.09f)))
        androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides androidx.compose.ui.unit.LayoutDirection.Ltr) {
            Row(Modifier.fillMaxWidth().height(if (bare) 56.dp else 62.dp).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                val style = P.type.body.copy(fontSize = if (bare) 17.sp else 20.sp, fontWeight = FontWeight.Medium, fontFeatureSettings = "tnum", color = c.foreground)
                Txt("+" + (app.parley.android.data.Dial.codes[country] ?: ""), style, maxLines = 1)
                Box(Modifier.padding(horizontal = 14.dp).width(1.dp).height(26.dp).background(c.foreground.copy(alpha = 0.12f)))
                Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                    if (field.text.isEmpty()) Txt(t("auth.field.phoneIndia"), style, color = c.mutedForeground.copy(alpha = 0.7f), maxLines = 1)
                    BasicTextField(
                        field,
                        { v ->
                            val raw = v.text
                            val whole = if (raw.trim().startsWith("+")) app.parley.android.data.Dial.split(raw, country) else null
                            if (whole != null) onChange(whole.first, whole.second.take(15))
                            else {
                                val typed = raw.filter(Char::isDigit).take(15)
                                // Spaced as its country writes it while typing goes on at the end; an edit in the middle is left as it is typed.
                                val atEnd = v.selection.end >= raw.length && typed.length > digits.length
                                field = if (atEnd) app.parley.android.data.Dial.spaced(country, typed).let { androidx.compose.ui.text.input.TextFieldValue(it, androidx.compose.ui.text.TextRange(it.length)) }
                                else v.copy(text = raw.filter { it.isDigit() || it in " ()-" })
                                onChange(country, typed)
                            }
                        },
                        Modifier.fillMaxWidth().onFocusChanged { focused = it.isFocused }.semantics { contentDescription = t("auth.field.phoneIndia"); contentType = androidx.compose.ui.autofill.ContentType.PhoneNumber },
                        enabled = enabled, singleLine = true, textStyle = style, cursorBrush = SolidColor(c.foreground),
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone, imeAction = ImeAction.Done),
                        keyboardActions = androidx.compose.foundation.text.KeyboardActions(onDone = { onDone() }),
                    )
                }
            }
        }
    }
}

/** phone-field.tsx CountryList: every country by its name here, with its calling code; found by either. */
@Composable
private fun CountryList(value: String?, onPick: (String) -> Unit) {
    val c = P.colors
    fun fold(s: String) = java.text.Normalizer.normalize(s, java.text.Normalizer.Form.NFD).replace(Regex("\\p{M}"), "").lowercase()
    val all = remember {
        val order = java.text.Collator.getInstance()
        app.parley.android.data.Dial.codes.map { (iso, code) -> Triple(iso, app.parley.android.data.Dial.name(iso), code) }.sortedWith { a, b -> order.compare(a.second, b.second) }
    }
    var q by remember { mutableStateOf("") }
    val needle = fold(q.trim())
    val digits = needle.filter(Char::isDigit)
    val shown = if (needle.isEmpty()) all else all.filter { fold(it.second).contains(needle) || (digits.isNotEmpty() && it.third.startsWith(digits)) || it.first.lowercase() == needle }
    Column(Modifier.fillMaxWidth().height((androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp * 0.8f).dp)) {
        app.parley.android.ui.components.SearchField(q, { q = it }, t("auth.phone.search"), Modifier.padding(start = 20.dp, end = 20.dp, bottom = 8.dp))
        if (shown.isEmpty()) Txt(t("auth.phone.none"), P.type.subhead, color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(32.dp))
        androidx.compose.foundation.lazy.LazyColumn(Modifier.fillMaxWidth().weight(1f), contentPadding = androidx.compose.foundation.layout.PaddingValues(bottom = 28.dp)) {
            items(shown.size, key = { shown[it].first }) { i ->
                val (iso, name, code) = shown[i]
                Row(Modifier.fillMaxWidth().height(52.dp).press(scaleTo = 0.99f) { onPick(iso) }.padding(horizontal = 24.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Txt(name, P.type.body.copy(fontSize = 16.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                    Txt("+$code", P.type.body.copy(fontSize = 15.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground)
                    if (iso == value) app.parley.android.ui.components.PickMark(true)
                }
            }
        }
    }
}

/** The top of every screen here: Back, and how far along this is in the middle of the same row. */
@Composable
internal fun StepTop(at: Int, count: Int, onBack: (() -> Unit)?) {
    Box(Modifier.fillMaxWidth().padding(top = 12.dp).height(44.dp), contentAlignment = Alignment.Center) {
        if (onBack != null) app.parley.android.ui.components.CircleButton(Lucide.chevronLeft, t("common.back"), Modifier.align(Alignment.CenterStart)) { onBack() }
        if (count > 0) StepDots(at, count)
    }
}

/** What is wrong with a field, or what it is for, on the line under it. */
@Composable
private fun Under(hint: String?, problem: String? = null) {
    val c = P.colors
    if (problem ?: hint != null) Txt(problem ?: hint!!, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = if (problem != null) c.destructive else c.mutedForeground, modifier = Modifier.fillMaxWidth().padding(start = 4.dp, end = 4.dp, top = 6.dp))
}

/**
 * Creating an account as the website does it (auth-screen.tsx), a screen at a time: the phone number where one is needed (and the code
 * texted to it, on a screen of its own), the date of birth, so someone too young has given nothing else, the name and photo, the
 * username, and the password, which makes the account; then the recovery code. Every screen stands on one layout: Back and how far
 * along this is at the top, a picture, the question, its field, and one button at the foot that rides over the keyboard. Only what is
 * between them moves. What has been answered is kept if Android closes the app half way (not the password).
 */
@Composable
internal fun SignUp(bot: BotCheck, offer: PhoneProof.Config, social: SocialStart?, onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    val focus = LocalFocusManager.current
    val context = LocalContext.current
    val region = remember { Locale.getDefault().country.ifEmpty { null } }
    // An account made from India needs its number (app/actions.ts signUp), proved by a text message or not.
    val numbered = offer.required || region == "IN"
    val steps = remember(numbered, social) { listOfNotNull(if (numbered) "phone" else null, "birth", "name", "handle", if (social == null) "password" else null) }
    var step by rememberSaveable { mutableStateOf("") }
    if (step !in steps) step = steps.first()
    val at = steps.indexOf(step)
    val last = steps.lastIndex
    var first by rememberSaveable { mutableStateOf(social?.name.orEmpty().trim().substringBefore(' ')) }
    var family by rememberSaveable { mutableStateOf(social?.name.orEmpty().trim().substringAfter(' ', "")) }
    val name = listOf(first.trim(), family.trim()).filter { it.isNotEmpty() }.joinToString(" ")
    var photo by remember { mutableStateOf<ByteArray?>(null) }
    var handle by rememberSaveable { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var birth by rememberSaveable { mutableStateOf("") }
    var birthShown by remember { mutableStateOf(false) }
    var taken by remember { mutableStateOf(false) }
    var ideas by remember { mutableStateOf(emptyList<String>()) }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var recovery by remember { mutableStateOf<String?>(null) }
    // When the first screen opened: a form finished faster than anyone can type is a script's (app/actions.ts signUp).
    val began = remember { SystemClock.elapsedRealtime() }
    // Proving the number by text message (PhoneProof): the number, then its code, then the proof kept for the account.
    var country by rememberSaveable { mutableStateOf(app.parley.android.data.Dial.here(context)) }
    var digits by rememberSaveable { mutableStateOf("") }
    var proved by remember { mutableStateOf<Pair<String, String>?>(null) }
    var sent by remember { mutableStateOf<PhoneProof.Sent.Code?>(null) }
    var sentTo by remember { mutableStateOf("") }
    var sentAt by remember { mutableLongStateOf(0L) }
    var smsCode by remember { mutableStateOf("") }
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(sent) { while (sent != null) { now = System.currentTimeMillis(); delay(1000) } }
    val resendIn = if (sent == null) 0 else maxOf(0, 30 - ((now - sentAt) / 1000).toInt())
    val number = app.parley.android.data.Dial.codes[country]?.let { PhoneProof.e164(digits, country) }

    // As it's typed: taken or not, and a few free ones to pick from when it is.
    LaunchedEffect(handle, step) {
        taken = false
        if (step != "handle") return@LaunchedEffect
        suspend fun free(typed: String) = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.actionList("suggestHandles", JSONArray().put(name).put(typed).toString()) }?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
        // Nothing typed yet: a few free ones made from the name, to take with a tap.
        if (handle.isEmpty() && name.isNotBlank()) { delay(150); ideas = free("") }
        if (handle.length >= 3) {
            delay(400)
            taken = repo.handleTaken(handle)
            ideas = if (taken) free(handle) else emptyList()
        }
    }
    val r = recovery
    if (r != null) {
        RecoveryCode(r) { repo.finishSignUp(photo) }
        return
    }
    val back = { error = null; if (sent != null) { sent = null; smsCode = "" } else if (at == 0) onBack() else step = steps[at - 1] }
    androidx.activity.compose.BackHandler { back() }
    val age = ageGate(birth)
    val ok = when (step) {
        "phone" -> if (sent == null) number != null else smsCode.length == 6
        // Always pressable: pressed with a problem, it says what's wrong (under 13, or no date yet).
        "birth" -> true
        "name" -> first.isNotBlank()
        "handle" -> handle.length >= 3 && !taken
        else -> app.parley.android.data.PasswordRule.check(password, listOf(handle, "$first $family")).ok
    }
    suspend fun create() {
        val input = JSONObject().put("name", name.take(40)).put("handle", handle).put("password", if (social != null) "" else password)
            .put("phone", if (numbered && !offer.required) number.orEmpty() else "").put("birthDate", birth).put("language", Locale.getDefault().language)
            .put("took", SystemClock.elapsedRealtime() - began)
        region?.let { input.put("region", it) }
        proved?.let { input.put("phoneProof", it.second) }
        social?.let { input.put("oauth", it.proof) }
        bot.await()?.let { input.put("botToken", it) }
        repo.signInAction("signUp", JSONArray().put(input), hold = true)
            .onSuccess { recovery = it.optString("recoveryCode") }
            .onFailure { e ->
                val code = (e as? uniffi.parley_core.EngineException.Failed)?.code ?: "failed"
                error = say(code)
                // Said on the screen it is about.
                if (code.startsWith("auth.phone") && numbered) { proved = null; step = "phone" }
                if (code == "auth.handleTaken") { step = "handle"; taken = true }
            }
        bot.reset()
    }
    // On to the next screen: with the keyboard up it stays up, for the next screen's first field; otherwise it isn't raised.
    val keysUp = androidx.compose.foundation.layout.WindowInsets.ime.getBottom(androidx.compose.ui.platform.LocalDensity.current) > 0
    var keep by remember { mutableStateOf(false) }
    val opening = remember { FocusRequester() }
    LaunchedEffect(step) { if (keep) { delay(60); runCatching { opening.requestFocus() }; keep = false } }
    fun on() { error = null; keep = keysUp; if (at < last) step = steps[at + 1] }
    fun sendCode() {
        val to = number ?: return
        val standIn = PhoneProof.standIn
        val activity = app.parley.android.MainActivity.current
        if (busy || (activity == null && standIn == null)) return
        busy = true
        error = null
        scope.launch {
            when (val res = standIn?.invoke(to) ?: PhoneProof.send(activity!!, to, sent?.resend?.takeIf { sentTo == to })) {
                is PhoneProof.Sent.Code -> { sent = res; sentTo = to; sentAt = System.currentTimeMillis(); smsCode = "" }
                is PhoneProof.Sent.Done -> { proved = to to res.token; sent = null; on() }
                is PhoneProof.Sent.Failed -> error = t(if (res.wrongNumber) "errors.auth.phoneInvalid" else "auth.code.sendFailed")
                is PhoneProof.Sent.Auto -> error = t("auth.code.sendFailed")
            }
            busy = false
        }
    }
    fun checkCode() {
        val s = sent ?: return
        if (busy || smsCode.length < 6) return
        busy = true
        error = null
        scope.launch {
            val token = PhoneProof.confirm(s.verificationId, smsCode)
            if (token == null) { error = t("auth.code.wrong"); smsCode = "" } else { proved = sentTo to token; sent = null; smsCode = ""; on() }
            busy = false
        }
    }
    val next: () -> Unit = next@{
        if (busy) return@next
        if (step == "birth" && age != "ok") { birthShown = true; return@next }
        if (!ok) return@next
        when {
            step == "phone" && offer.required && sent != null -> checkCode()
            step == "phone" && offer.required && proved?.first != number -> sendCode()
            at < last -> on()
            else -> {
                focus.clearFocus()
                busy = true
                error = null
                scope.launch { create(); busy = false }
            }
        }
    }
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    Column(Modifier.fillMaxSize().background(c.background).statusBarsPadding().navigationBarsPadding().imePadding(), horizontalAlignment = Alignment.CenterHorizontally) {
        Column(Modifier.widthIn(max = 460.dp).fillMaxSize().padding(horizontal = 20.dp)) {
            StepTop(at, steps.size, back)
            androidx.compose.animation.AnimatedContent(
                step to (sent != null),
                Modifier.weight(1f),
                transitionSpec = {
                    val way = if (steps.indexOf(targetState.first) * 2 + (if (targetState.second) 1 else 0) >= steps.indexOf(initialState.first) * 2 + (if (initialState.second) 1 else 0)) 1 else -1
                    val shift = if (still) 0 else 1
                    (androidx.compose.animation.slideInHorizontally(tween(300, easing = androidx.compose.animation.core.CubicBezierEasing(0.05f, 0.7f, 0.1f, 1f))) { it / 12 * way * shift } + fadeIn(tween(220, 60)))
                        .togetherWith(androidx.compose.animation.slideOutHorizontally(tween(150)) { -it / 12 * way * shift } + fadeOut(tween(120)))
                },
                label = "step",
            ) { (screen, coding) ->
                Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), horizontalAlignment = Alignment.CenterHorizontally) {
                    // The name's picture is the person's own.
                    if (screen == "name") { Spacer(Modifier.height(20.dp)); Box(Modifier.beat(0)) { PhotoPick(photo) { photo = it } }; Spacer(Modifier.height(16.dp)) }
                    else StepArt(when (screen) { "phone" -> if (coding) "code" else "phone"; "birth" -> "birthday"; "handle" -> "username"; else -> "password" }, away = keysUp)
                    Txt(
                        when (screen) {
                            "phone" -> t(if (coding) "auth.step.code" else "auth.step.phoneProof")
                            "birth" -> t("auth.step.birthDate")
                            "name" -> t("auth.step.name")
                            "handle" -> t("auth.step.username")
                            else -> t("auth.step.password")
                        },
                        P.type.largeTitle.copy(fontSize = 28.sp, lineHeight = 34.sp, letterSpacing = (-0.56).sp, lineBreak = androidx.compose.ui.text.style.LineBreak.Heading), align = TextAlign.Center, modifier = Modifier.beat(1),
                    )
                    // Only what the question can't be answered without: that a text is coming, and the number it went to.
                    if (screen == "phone" && (coding || offer.required)) Txt(
                        if (coding) app.parley.android.data.Dial.shown(sentTo) else t("auth.field.phoneProofHint"),
                        P.type.body.copy(fontSize = 16.sp, lineHeight = 24.sp, lineBreak = androidx.compose.ui.text.style.LineBreak.Heading), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.beat(2).padding(top = 8.dp).widthIn(max = 330.dp),
                    )
                    Spacer(Modifier.height(19.dp))
                    Column(Modifier.fillMaxWidth().beat(3), horizontalAlignment = Alignment.CenterHorizontally) {
                        when (screen) {
                            "phone" -> if (coding) {
                                Spacer(Modifier.height(9.dp))
                                CodeBoxes(smsCode, { smsCode = it; error = null; if (it.length == 6) checkCode() }, t("auth.field.smsCode"), wrong = error != null, enabled = !busy)
                                Under(null, error)
                                androidx.compose.foundation.layout.FlowRow(Modifier.padding(top = 18.dp), horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    SmallGlass(t("auth.code.change"), enabled = !busy) { back() }
                                    SmallGlass(if (resendIn > 0) t("auth.code.resend") + " (0:" + resendIn.toString().padStart(2, '0') + ")" else t("auth.code.resend"), enabled = resendIn == 0 && !busy) { sendCode() }
                                }
                            } else {
                                Spacer(Modifier.height(9.dp))
                                PhoneField(country, digits, { a, b -> country = a; digits = b; error = null }, invalid = error != null, onDone = next)
                                Under(null, error)
                            }
                            "birth" -> {
                                BirthDateField(birth, { birth = it; birthShown = ageGate(it) == "tooYoung" }, invalid = birthShown && age != "ok", onDone = next, opening = opening)
                                Under(null, if (!birthShown || age == "ok") null else t(if (age == "tooYoung") "errors.auth.tooYoung" else "errors.auth.birthDateNeeded"))
                            }
                            "name" -> {
                                    FloatField(first, { first = it.take(maxOf(1, 40 - family.length - 1)) }, t("auth.field.firstName"), Modifier.focusRequester(opening), height = 64.dp, big = true, capitalize = true)
                                Spacer(Modifier.height(5.dp))
                                    FloatField(family, { family = it.take(maxOf(1, 40 - first.length - 1)) }, t("auth.field.lastName"), height = 64.dp, big = true, ime = ImeAction.Done, onDone = next, capitalize = true)
                            }
                            "handle" -> {
                                // Letters and numbers only (capitals are taken as small letters), with its "@" in front.
                                FloatField(handle, { handle = it.trim().lowercase(Locale.ROOT).filter { ch -> ch in 'a'..'z' || ch in '0'..'9' }.take(24); error = null }, t("auth.field.username"), Modifier.focusRequester(opening), height = 64.dp, big = true, onDone = next, prefix = "@", ime = ImeAction.Done)
                                Under(if (handle.isEmpty() || handle.length >= 3) null else t("auth.field.addMore", "count" to 3 - handle.length), if (taken) t("errors.auth.handleTaken") else null)
                                // Offered once the keyboard is down, so they never jump about under a thumb that's still typing.
                                AnimatedVisibility((taken || handle.isEmpty()) && ideas.isNotEmpty() && !keysUp, enter = fadeIn(tween(200)) + expandVertically(tween(260)), exit = fadeOut(tween(120)) + shrinkVertically(tween(200))) {
                                    androidx.compose.foundation.layout.FlowRow(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                        for (idea in ideas) {
                                            SmallGlass("@$idea") { handle = idea }
                                        }
                                    }
                                }
                            }
                            else -> {
                                    FloatField(password, { password = it; error = null }, t("auth.field.password"), Modifier.focusRequester(opening), height = 64.dp, big = true, password = true, ime = ImeAction.Done, onDone = next)
                                    PasswordChecks(password, listOf(handle, "$first $family"), Modifier.padding(top = 18.dp))
                            }
                        }
                    }
                    if (screen != "phone" && error != null) { Spacer(Modifier.height(10.dp)); ErrorLine(error) }
                    Spacer(Modifier.height(16.dp))
                }
            }
            if (at == last && !keysUp) Legal(context)
            MainButton(if (at < last) t("common.next") else t("auth.mode.signUp"), Modifier.padding(top = 8.dp, bottom = if (keysUp) 12.dp else 20.dp), ready = if (step == "birth") age == "ok" else ok, can = ok, busy = busy) { next() }
        }
    }
}

/**
 * The one main button of a screen here: ink metal once the answer is in, and until then the same glass every other button has. Going
 * from one to the other the metal comes up through the glass. [can]: it can be pressed before then too, to be told what is missing.
 */
@Composable
internal fun MainButton(text: String, modifier: Modifier = Modifier, ready: Boolean = true, busy: Boolean = false, can: Boolean = ready, onClick: () -> Unit) {
    val c = P.colors
    val lit by androidx.compose.animation.core.animateFloatAsState(if (ready) 1f else 0f, tween(260), label = "ready")
    Box(modifier.fillMaxWidth().height(56.dp).press(enabled = can && !busy, scaleTo = 0.97f, onClick = onClick), contentAlignment = Alignment.Center) {
        if (lit < 1f) Box(Modifier.fillMaxSize().glass(c, CircleShape))
        if (lit > 0f) Box(Modifier.fillMaxSize().graphicsLayer { alpha = lit }.metal(c, CircleShape))
        val ink = androidx.compose.ui.graphics.lerp(c.foreground.copy(alpha = 0.66f), c.metalText, lit)
        androidx.compose.animation.Crossfade(busy, animationSpec = tween(160), label = "busy") { b ->
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                if (b) app.parley.android.ui.components.Spinner(ink, 20.dp) else Txt(text, P.type.headline.copy(fontSize = 17.sp, lineHeight = 25.5.sp), color = ink)
            }
        }
    }
}

/** The second button of a screen, as wide as the main one: glass. */
@Composable
internal fun GlassWide(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val c = P.colors
    Box(modifier.fillMaxWidth().height(56.dp).press(scaleTo = 0.97f, onClick = onClick).glass(c, CircleShape), contentAlignment = Alignment.Center) {
        Txt(text, P.type.headline.copy(fontSize = 17.sp, lineHeight = 25.5.sp))
    }
}

/** A small button: a pill of the same glass. */
@Composable
internal fun SmallGlass(text: String, modifier: Modifier = Modifier, enabled: Boolean = true, onClick: () -> Unit) {
    val c = P.colors
    Box(modifier.height(42.dp).press(enabled = enabled, scaleTo = 0.95f, onClick = onClick).glass(c, CircleShape).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
        Txt(text, P.type.subhead.copy(fontSize = 14.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold, color = if (enabled) c.foreground else c.mutedForeground, maxLines = 1)
    }
}

/** The terms and the privacy policy, to read before the account is made. */
@Composable
private fun Legal(context: android.content.Context) {
    val c = P.colors
    val style = P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp, textDecoration = androidx.compose.ui.text.style.TextDecoration.Underline)
    androidx.compose.foundation.layout.FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(18.dp, Alignment.CenterHorizontally)) {
        for ((key, page) in listOf("settings.help.terms" to "/terms", "settings.help.privacy" to "/privacy"))
            Txt(t(key), style, color = c.mutedForeground, modifier = Modifier.press { app.parley.android.ui.thread.openLink(context, app.parley.android.BuildConfig.SERVER + page) }.padding(vertical = 6.dp))
    }
}

// ----- Date of birth -----

/**
 * auth-screen.tsx BirthDateField: the day, month and year typed in the order this phone writes dates (day first in Australia
 * and India, month first in the US, year first in Japan), each part moving on to the next once it's full; and a calendar
 * button at the end that opens wheels for the three, in the same order, and closes again when it's pressed again.
 */
@Composable
internal fun BirthDateField(iso: String, onChange: (String) -> Unit, invalid: Boolean, onDone: () -> Unit, opening: FocusRequester? = null) {
    val c = P.colors
    val context = LocalContext.current
    val order = remember { runCatching { android.text.format.DateFormat.getDateFormatOrder(context).map { it } }.getOrNull()?.takeIf { it.size == 3 } ?: listOf('d', 'M', 'y') }
    val sep = remember {
        val pattern = (java.text.DateFormat.getDateInstance(java.text.DateFormat.SHORT, Locale.getDefault()) as? java.text.SimpleDateFormat)?.toPattern().orEmpty()
        pattern.firstOrNull { !it.isLetter() && it != '\'' && !it.isWhitespace() }?.toString() ?: "/"
    }
    val holders = remember {
        val gen = android.icu.text.DateTimePatternGenerator.getInstance(Locale.getDefault())
        fun first(field: Int) = gen.getAppendItemName(field).trim().firstOrNull()?.uppercaseChar()
        val d = first(android.icu.text.DateTimePatternGenerator.DAY)
        val m = first(android.icu.text.DateTimePatternGenerator.MONTH)
        val y = first(android.icu.text.DateTimePatternGenerator.YEAR)
        val latin = listOf(d, m, y).all { it != null && Character.UnicodeScript.of(it.code) in setOf(Character.UnicodeScript.LATIN, Character.UnicodeScript.CYRILLIC, Character.UnicodeScript.GREEK) }
        if (latin) mapOf('d' to "$d$d", 'M' to "$m$m", 'y' to "$y$y$y$y") else mapOf('d' to "DD", 'M' to "MM", 'y' to "YYYY")
    }
    val parts = remember { mutableMapOf<Char, String>() }
    var day by remember { mutableStateOf(iso.takeIf { it.length == 10 }?.substring(8, 10).orEmpty()) }
    var month by remember { mutableStateOf(iso.takeIf { it.length == 10 }?.substring(5, 7).orEmpty()) }
    var year by remember { mutableStateOf(iso.takeIf { it.length == 10 }?.substring(0, 4).orEmpty()) }
    parts['d'] = day; parts['M'] = month; parts['y'] = year
    val give = { d: String, m: String, y: String -> onChange(if (d.length == 2 && m.length == 2 && y.length == 4) "$y-$m-$d" else "") }
    val focusers = remember { order.withIndex().associate { (i, p) -> p to ((if (i == 0) opening else null) ?: FocusRequester()) } }
    var focused by remember { mutableStateOf(false) }
    var picking by remember { mutableStateOf(false) }
    val focus = LocalFocusManager.current
    val line = if (invalid) c.destructive else c.foreground.copy(alpha = if (focused || picking) 0.7f else 0.22f)
    Column(Modifier.fillMaxWidth().padding(top = 9.dp)) {
        Box(Modifier.fillMaxWidth().height(64.dp).clip(RoundedCornerShape(18.dp)).background(c.field).border(1.dp, line, RoundedCornerShape(18.dp))) {
            Row(Modifier.fillMaxSize().padding(start = 16.dp, end = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                for ((i, part) in order.withIndex()) {
                    if (i > 0) Txt(sep, P.type.body.copy(fontSize = 20.sp), color = c.foreground.copy(alpha = 0.25f), weight = FontWeight.Medium, modifier = Modifier.padding(horizontal = 7.dp))
                    val len = if (part == 'y') 4 else 2
                    val value = parts[part].orEmpty()
                    // As wide as what it shows, so the marks between stand evenly.
                    Box(Modifier.width(androidx.compose.foundation.layout.IntrinsicSize.Max)) {
                        if (value.length < len) Txt(holders[part].orEmpty(), P.type.body.copy(fontSize = 20.sp, fontFeatureSettings = "tnum"), color = c.foreground.copy(alpha = if (value.isEmpty()) 0.25f else 0f), weight = FontWeight.Medium, maxLines = 1)
                        BasicTextField(
                            value = value,
                            onValueChange = { raw ->
                                val v = raw.filter(Char::isDigit).take(len)
                                when (part) { 'd' -> day = v; 'M' -> month = v; else -> year = v }
                                give(if (part == 'd') v else day, if (part == 'M') v else month, if (part == 'y') v else year)
                                // Full: on to the next part; the last one full, the keyboard goes.
                                if (v.length == len) order.getOrNull(i + 1)?.let { focusers[it]?.requestFocus() } ?: focus.clearFocus()
                            },
                            singleLine = true,
                            textStyle = P.type.body.copy(fontSize = 20.sp, fontWeight = FontWeight.Medium, fontFeatureSettings = "tnum", color = c.foreground),
                            cursorBrush = SolidColor(c.foreground),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number, imeAction = if (i == 2) ImeAction.Done else ImeAction.Next),
                            keyboardActions = androidx.compose.foundation.text.KeyboardActions(onDone = { onDone() }, onNext = { order.getOrNull(i + 1)?.let { focusers[it]?.requestFocus() } }),
                            modifier = Modifier.fillMaxWidth().focusRequester(focusers.getValue(part)).onFocusChanged { if (it.isFocused) { focused = true; picking = false } else focused = false }
                                .semantics { contentDescription = t("auth.field.birthDate") + ": " + holders[part] },
                        )
                    }
                }
                Spacer(Modifier.weight(1f))
                // The calendar: pressed again, it closes (as every control that opens something does).
                Box(
                    Modifier.size(48.dp).clip(CircleShape).background(if (picking) c.foreground.copy(alpha = 0.1f) else Color.Transparent)
                        .semantics { contentDescription = t("auth.field.birthDatePick") }
                        .press(scaleTo = 0.92f) { focus.clearFocus(); picking = !picking },
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.calendarDays, c.foreground.copy(alpha = 0.75f), size = 21.dp, stroke = 1.8f) }
            }
        }
        AnimatedVisibility(picking, enter = fadeIn(tween(200)) + expandVertically(tween(300)), exit = fadeOut(tween(140)) + shrinkVertically(tween(240))) {
            val nowYear = Calendar.getInstance().get(Calendar.YEAR)
            val y = year.toIntOrNull()?.takeIf { it in nowYear - 110..nowYear } ?: (nowYear - 18)
            val mo = month.toIntOrNull()?.takeIf { it in 1..12 } ?: 1
            val daysIn = Calendar.getInstance().apply { clear(); set(y, mo - 1, 1) }.getActualMaximum(Calendar.DAY_OF_MONTH)
            val d = (day.toIntOrNull()?.takeIf { it in 1..31 } ?: 1).coerceAtMost(daysIn)
            val months = java.text.DateFormatSymbols.getInstance(Locale.getDefault()).shortMonths
            // Opening fills the date in, so what the wheels show is what is chosen.
            LaunchedEffect(Unit) {
                if (iso.isEmpty()) { day = "%02d".format(d); month = "%02d".format(mo); year = "$y"; give(day, month, year) }
            }
            val set = { nd: Int, nm: Int, ny: Int ->
                val max = Calendar.getInstance().apply { clear(); set(ny, nm - 1, 1) }.getActualMaximum(Calendar.DAY_OF_MONTH)
                day = "%02d".format(nd.coerceAtMost(max)); month = "%02d".format(nm); year = "$ny"
                give(day, month, year)
            }
            Box(Modifier.padding(top = 10.dp).fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(c.card).border(1.dp, c.foreground.copy(alpha = 0.08f), RoundedCornerShape(20.dp)).padding(vertical = 12.dp), contentAlignment = Alignment.Center) {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                    for (part in order) when (part) {
                        'd' -> app.parley.android.ui.calls.Wheel(t("calls.schedule.day"), (1..daysIn).toList(), d, { app.parley.android.data.Fmt.number(it) }, loop = true, width = 60.dp, figure = 34.dp) { set(it, mo, y) }
                        'M' -> app.parley.android.ui.calls.Wheel(t("auth.field.birthDate"), (1..12).toList(), mo, { months[it - 1] }, loop = true, width = 86.dp, figure = 34.dp) { set(d, it, y) }
                        else -> app.parley.android.ui.calls.Wheel(t("auth.field.birthDate"), (nowYear downTo nowYear - 110).toList(), y, { "$it" }, width = 96.dp, figure = 34.dp) { set(d, mo, it) }
                    }
                }
            }
        }
    }
}
