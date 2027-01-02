package app.parley.android.ui.auth

import app.parley.android.ui.components.fieldGlass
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
internal fun SocialButtons(bot: BotCheck, offer: PhoneProof.Config, onSocial: (SocialStart) -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf<String?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    val ink = c.foreground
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
                    .glass(c, CircleShape),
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
        if (error != null) Txt(error!!, P.type.subhead, color = c.destructive, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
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
                                Modifier.weight(1f).height(58.dp).fieldGlass(c, wrong = wrong, lit = on),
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
 * ("+61 412 345 678") is taken apart into the two. `line` puts the country in front of the number, on the one line. `bare` leaves out the outline, for a card that has one (Settings).
 */
@Composable
internal fun PhoneField(country: String?, digits: String, onChange: (country: String?, digits: String) -> Unit, invalid: Boolean = false, bare: Boolean = false, enabled: Boolean = true, line: Boolean = false, onDone: () -> Unit = {}) {
    val c = P.colors
    var focused by remember { mutableStateOf(false) }
    var field by remember { mutableStateOf(androidx.compose.ui.text.input.TextFieldValue(app.parley.android.data.Dial.spaced(country, digits))) }
    // The number changed from outside (another country picked, a whole one taken apart): written again as its country writes it.
    val written = app.parley.android.data.Dial.spaced(country, digits)
    if (field.text.filter(Char::isDigit) != digits) field = androidx.compose.ui.text.input.TextFieldValue(written, androidx.compose.ui.text.TextRange(written.length))
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        if (!line) Row(
            Modifier.fillMaxWidth().height(if (bare) 52.dp else 58.dp).fieldGlass(c, lit = false).press(scaleTo = 1f, enabled = enabled) {
                app.parley.android.ui.components.Sheets.show(t("auth.phone.country")) { close -> CountryList(country) { onChange(it, digits); close() } }
            }.padding(horizontal = 22.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Txt(country?.let { app.parley.android.data.Dial.name(it) } ?: t("auth.phone.pickCountry"), P.type.body.copy(fontSize = if (bare) 16.sp else 18.sp), color = if (country == null) c.mutedForeground else c.foreground, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
            Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.7f), size = 19.dp)
        }
        androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides androidx.compose.ui.unit.LayoutDirection.Ltr) {
            Row(Modifier.fillMaxWidth().height(if (bare) 52.dp else 58.dp).fieldGlass(c, wrong = invalid).padding(horizontal = 22.dp), verticalAlignment = Alignment.CenterVertically) {
                val style = P.type.body.copy(fontSize = if (bare || line) 17.sp else 20.sp, fontWeight = FontWeight.Medium, fontFeatureSettings = "tnum", color = c.foreground)
                if (line) Row(
                    Modifier.height(44.dp).semantics { contentDescription = t("auth.phone.country") }.press(enabled = enabled) {
                        app.parley.android.ui.components.Sheets.push(t("auth.phone.country")) { close -> CountryList(country) { onChange(it, digits); close() } }
                    },
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp),
                ) {
                    Txt(listOfNotNull(country, app.parley.android.data.Dial.codes[country]?.let { "+$it" }).joinToString(" ").ifEmpty { "+" }, style, maxLines = 1)
                    Icon(Lucide.chevronDown, c.mutedForeground, size = 15.dp, stroke = 2.2f)
                } else Txt("+" + (app.parley.android.data.Dial.codes[country] ?: ""), style, maxLines = 1)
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

/** The top of every screen here: Back, and a circle for each question, the one being answered drawn out. */
@Composable
internal fun StepTop(at: Int, count: Int, onBack: (() -> Unit)?) {
    Row(Modifier.fillMaxWidth().padding(top = 12.dp, end = 4.dp).height(44.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
        if (onBack != null) app.parley.android.ui.components.CircleButton(Lucide.chevronLeft, t("common.back")) { onBack() }
        // In the middle of the screen, whether or not Back is beside them.
        if (count > 0) Box(Modifier.weight(1f).padding(start = if (onBack == null) 60.dp else 0.dp, end = 56.dp), contentAlignment = Alignment.Center) { StepDots(at, count) }
    }
}

/** A question, small over its large answer. */
private val QUESTION @Composable get() = P.type.title.copy(fontSize = 20.sp, lineHeight = 26.sp, letterSpacing = (-0.3).sp, fontWeight = FontWeight.Bold, lineBreak = androidx.compose.ui.text.style.LineBreak.Heading)

/** What is wrong with a field, or what it is for, on the line under it. */
@Composable
private fun Under(hint: String?, problem: String? = null) {
    val c = P.colors
    if (problem ?: hint != null) Txt(problem ?: hint!!, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = if (problem != null) c.destructive else c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(start = 4.dp, end = 4.dp, top = 6.dp))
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
    // A phone with an Indian SIM is in India whatever its language is set to.
    val region = remember { if (app.parley.android.data.Dial.here(context) == "IN") "IN" else Locale.getDefault().country.ifEmpty { null } }
    // An account made from India needs its number (app/actions.ts signUp), proved by a text message or not.
    val numbered = offer.required || region == "IN"
    // An Indian number is tied to its SIM (data/SimCheck.kt), so the SIM comes right after it.
    var simmed by rememberSaveable { mutableStateOf(false) }
    val steps = remember(numbered, social, simmed) { listOfNotNull(if (numbered) "phone" else null, if (numbered && simmed) "sim" else null, "birth", "name", "handle", if (social == null) "password" else null) }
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
    val indian = app.parley.android.data.Sims.indian(number)
    if (step != "sim" && simmed != indian) simmed = indian
    var sims by remember { mutableStateOf<List<app.parley.android.data.Sim>?>(null) }
    var sim by rememberSaveable { mutableStateOf<String?>(null) }
    fun readSims() {
        sims = app.parley.android.data.Sims.list(context).filter { app.parley.android.data.Sims.fits(it, number.orEmpty()) }.also { l -> if (l.none { it.id == sim }) sim = l.singleOrNull()?.id }
    }
    val allowSims = rememberSimAccess { if (it) readSims() }
    LaunchedEffect(step) { if (step == "sim" && app.parley.android.data.Sims.allowed(context)) readSims() }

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
    // The lights behind go on to their next place at each question.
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
        // Not allowed yet: the button asks. No SIM that fits: it looks again.
        "sim" -> sims.isNullOrEmpty() || sim != null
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
        if (indian) sim?.let { input.put("sim", it) }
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
    val keysUp = app.parley.android.ui.components.keysAreUp()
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
            step == "sim" && sims == null -> allowSims()
            step == "sim" && sim == null -> readSims()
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
    Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding().imePadding(), horizontalAlignment = Alignment.CenterHorizontally) {
        Column(Modifier.widthIn(max = 460.dp).fillMaxSize().padding(horizontal = 20.dp)) {
            StepTop(at, steps.size, back)
            androidx.compose.animation.AnimatedContent(
                step to (sent != null),
                Modifier.weight(1f),
                transitionSpec = {
                    // The last answer dims where it is and the next question comes in on its own beats: nothing slides.
                    fadeIn(tween(if (still) 160 else 60, 120)).togetherWith(fadeOut(tween(if (still) 120 else 180)))
                },
                label = "step",
            ) { (screen, coding) ->
                Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), horizontalAlignment = Alignment.CenterHorizontally) {
                    // The name's picture is the person's own.
                    Spacer(Modifier.height(if (screen == "name" || keysUp) 14.dp else 30.dp))
                    if (screen == "name") { Box(Modifier.nightIn(0, 14.dp, 0.8f)) { PhotoPick(photo) { photo = it } }; Spacer(Modifier.height(18.dp)) }
                    WaveTitle(
                        when (screen) {
                            "phone" -> t(if (coding) "auth.step.code" else "auth.step.phoneProof")
                            "sim" -> t(if (sims == null) "auth.sim.allowPhone" else if (sims!!.isEmpty()) "auth.sim.missingTitle" else "auth.sim.pick")
                            "birth" -> t("auth.step.birthDate")
                            "name" -> t("auth.step.name")
                            "handle" -> t("auth.step.username")
                            else -> t("auth.step.password")
                        },
                        QUESTION,
                    )
                    // Only what the question can't be answered without: that a text is coming, and the number it went to.
                    if (screen == "phone" && (coding || offer.required)) Txt(
                        if (coding) app.parley.android.data.Dial.shown(sentTo) else t("auth.field.phoneProofHint"),
                        P.type.body.copy(fontSize = 15.sp, lineHeight = 22.sp, lineBreak = androidx.compose.ui.text.style.LineBreak.Heading), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.beat(2).padding(top = 6.dp).widthIn(max = 330.dp),
                    )
                    if (screen == "sim") Txt(t(if (sims == null) "auth.sim.noPermission" else if (sims!!.isEmpty()) "auth.sim.missingBody" else "auth.sim.pickHint"), P.type.body.copy(fontSize = 15.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.beat(2).padding(top = 6.dp).widthIn(max = 330.dp))
                    Spacer(Modifier.height(12.dp))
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
                            "sim" -> sims?.let { l -> Spacer(Modifier.height(9.dp)); SimRows(l, sim) { sim = it } }
                            "birth" -> {
                                BirthWheels(birth) { birth = it; birthShown = false }
                                Under(null, if (!birthShown || age == "ok") null else t(if (age == "tooYoung") "errors.auth.tooYoung" else "errors.auth.birthDateNeeded"))
                            }
                            "name" -> {
                                HugeField(first, { first = it.take(maxOf(1, 40 - family.length - 1)) }, t("auth.field.firstName"), Modifier.focusRequester(opening), capitalize = true)
                                HugeField(family, { family = it.take(maxOf(1, 40 - first.length - 1)) }, t("auth.field.lastName"), ime = ImeAction.Done, onDone = next, capitalize = true)
                            }
                            "handle" -> {
                                // Letters and numbers only (capitals are taken as small letters), with its "@" in front.
                                HugeField(handle, { handle = it.trim().lowercase(Locale.ROOT).filter { ch -> ch in 'a'..'z' || ch in '0'..'9' }.take(24); error = null }, t("auth.field.username"), Modifier.focusRequester(opening), onDone = next, prefix = "@", ime = ImeAction.Done)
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
                                    HugeField(password, { password = it; error = null }, t("auth.field.password"), Modifier.focusRequester(opening), password = true, ime = ImeAction.Done, onDone = next)
                                    PasswordChecks(password, listOf(handle, "$first $family"), Modifier.padding(top = 18.dp))
                            }
                        }
                    }
                    if (screen != "phone" && error != null) { Spacer(Modifier.height(10.dp)); ErrorLine(error) }
                    Spacer(Modifier.height(16.dp))
                }
            }
            if (at == last && !keysUp) Legal(context)
            MainButton(if (step == "sim" && sims.isNullOrEmpty()) t(if (sims == null) "auth.sim.allowPhone" else "auth.sim.check") else if (at < last) t("common.next") else t("auth.mode.signUp"), on = true, modifier = Modifier.padding(top = 8.dp, bottom = if (keysUp) 12.dp else 20.dp), ready = if (step == "birth") age == "ok" else ok, can = ok, busy = busy) { next() }
        }
    }
}

/**
 * The one main button of a screen here: ink metal once the answer is in, and until then the same glass every other button has. Going
 * from one to the other the metal comes up through the glass. [can]: it can be pressed before then too, to be told what is missing.
 */
@Composable
internal fun MainButton(text: String, modifier: Modifier = Modifier, ready: Boolean = true, busy: Boolean = false, can: Boolean = ready, on: Boolean = false, onClick: () -> Unit) {
    val c = P.colors
    val lit by androidx.compose.animation.core.animateFloatAsState(if (ready) 1f else 0f, tween(260), label = "ready")
    Box(modifier.fillMaxWidth().height(56.dp).press(enabled = can && !busy, scaleTo = 0.97f, onClick = onClick), contentAlignment = Alignment.Center) {
        if (lit < 1f) Box(Modifier.fillMaxSize().glass(c, CircleShape))
        if (lit > 0f) Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = lit }.metal(c, CircleShape))
        val ink = androidx.compose.ui.graphics.lerp(c.foreground.copy(alpha = 0.66f), c.metalText, lit)
        androidx.compose.animation.Crossfade(busy, animationSpec = tween(160), label = "busy") { b ->
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                if (b) app.parley.android.ui.components.Spinner(ink, 20.dp)
                else Row(verticalAlignment = Alignment.CenterVertically) {
                    Txt(text, P.type.headline.copy(fontSize = 17.sp, lineHeight = 25.5.sp), color = ink)
                    // The way on, once the answer is in.
                    if (on) AnimatedVisibility(ready, enter = fadeIn(tween(220)) + androidx.compose.animation.expandHorizontally(androidx.compose.animation.core.spring(0.7f, 500f)), exit = fadeOut(tween(120)) + androidx.compose.animation.shrinkHorizontally(tween(200))) { Icon(Lucide.chevronRight, ink, Modifier.padding(start = 6.dp), size = 20.dp, stroke = 2.4f) }
                }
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
 * Three wheels, the day, the month and the year, in the order this phone writes dates (day first in Australia and India, month first
 * in the US, year first in Japan). They start on a year nobody old enough was born in, so the date is always one that was chosen.
 */
@Composable
internal fun BirthWheels(iso: String, onChange: (String) -> Unit) {
    val context = LocalContext.current
    val order = remember { runCatching { android.text.format.DateFormat.getDateFormatOrder(context).map { it } }.getOrNull()?.takeIf { it.size == 3 } ?: listOf('d', 'M', 'y') }
    val nowYear = remember { Calendar.getInstance().get(Calendar.YEAR) }
    // Read as each wheel lands, not as it was drawn: two wheels can be turning at once, and neither may put the other back.
    var y by remember { mutableStateOf(iso.take(4).toIntOrNull() ?: (nowYear - 10)) }
    var m by remember { mutableStateOf(iso.drop(5).take(2).toIntOrNull() ?: 6) }
    var d by remember { mutableStateOf(iso.drop(8).toIntOrNull() ?: 15) }
    fun daysIn(year: Int, month: Int) = Calendar.getInstance().apply { clear(); set(year, month - 1, 1) }.getActualMaximum(Calendar.DAY_OF_MONTH)
    val give = { d = d.coerceAtMost(daysIn(y, m)); onChange("%04d-%02d-%02d".format(Locale.ROOT, y, m, d)) }
    val months = remember { java.text.DateFormatSymbols.getInstance(Locale.getDefault()).shortMonths }
    val label = t("auth.field.birthDate")
    Row(Modifier.padding(top = 2.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        for (part in order) when (part) {
            'd' -> app.parley.android.ui.calls.Wheel("$label: DD", (1..daysIn(y, m)).toList(), d, { app.parley.android.data.Fmt.number(it) }, loop = true, width = 74.dp, figure = 32.dp, plain = true) { d = it; give() }
            'M' -> app.parley.android.ui.calls.Wheel("$label: MM", (1..12).toList(), m, { months[it - 1] }, loop = true, width = 92.dp, figure = 32.dp, plain = true) { m = it; give() }
            else -> app.parley.android.ui.calls.Wheel("$label: YYYY", (nowYear downTo nowYear - 110).toList(), y, { "$it" }, width = 112.dp, figure = 32.dp, plain = true) { y = it; give() }
        }
    }
}
