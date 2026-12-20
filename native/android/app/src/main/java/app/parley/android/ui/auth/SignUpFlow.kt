package app.parley.android.ui.auth

import android.os.SystemClock
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.PhoneProof
import app.parley.android.data.SocialSignIn
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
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
                Modifier.fillMaxWidth().height(52.dp).clip(CircleShape)
                    .then(if (night) Modifier.border(1.dp, ink.copy(alpha = 0.22f), CircleShape) else Modifier.background(c.foreground.copy(alpha = 0.055f)))
                    .press(scaleTo = 0.97f, enabled = busy == null) { go(p) },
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

/**
 * Creating an account as the website does it: one question a screen (name, username, password, date of birth, and the phone
 * number when the server proves numbers), each with a big field and Next at the foot; then the recovery code. Made with Google
 * or Apple, there's no password to choose. The check that a person is doing it runs out of sight the whole time (BotCheckHost).
 */
@Composable
internal fun SignUp(bot: BotCheck, offer: PhoneProof.Config, social: SocialStart?, onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    val focus = LocalFocusManager.current
    val steps = remember(offer.required, social) { listOfNotNull("name", "handle", if (social == null) "password" else null, "birth", if (offer.required) "phone" else null) }
    var at by rememberSaveable { mutableStateOf(0) }
    val step = steps[at.coerceIn(0, steps.lastIndex)]
    val last = steps.lastIndex
    var name by rememberSaveable { mutableStateOf(social?.name.orEmpty()) }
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
    // Proving the number by text message (PhoneProof): the number, then its code.
    var phone by rememberSaveable { mutableStateOf("") }
    var sent by remember { mutableStateOf<PhoneProof.Sent.Code?>(null) }
    var sentTo by remember { mutableStateOf("") }
    var sentAt by remember { mutableLongStateOf(0L) }
    var smsCode by remember { mutableStateOf("") }
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(sent) { while (sent != null) { now = System.currentTimeMillis(); delay(1000) } }
    val resendIn = if (sent == null) 0 else maxOf(0, 30 - ((now - sentAt) / 1000).toInt())
    val region = Locale.getDefault().country.ifEmpty { null }

    // As it's typed: taken or not, and a few free ones to pick from when it is.
    LaunchedEffect(handle, step) {
        taken = false
        ideas = emptyList()
        // Nothing typed yet: a few free ones made from the name, to take with a tap.
        if (handle.isEmpty() && name.isNotBlank() && step == "handle") {
            delay(150)
            ideas = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.actionList("suggestHandles", JSONArray().put(name).put("").toString()) }?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
        }
        if (handle.length >= 3) {
            delay(350)
            taken = repo.handleTaken(handle)
            if (taken) ideas = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.actionList("suggestHandles", JSONArray().put(name).put(handle).toString()) }?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
        }
    }
    val r = recovery
    if (r != null) {
        RecoveryCode(r) { repo.finishSignUp() }
        return
    }
    val back = { error = null; if (sent != null) { sent = null; smsCode = "" } else if (at == 0) onBack() else at-- }
    androidx.activity.compose.BackHandler { back() }
    val age = ageGate(birth)
    val ok = when (step) {
        "name" -> name.isNotBlank()
        "handle" -> handle.length >= 3 && !taken
        "password" -> password.length >= 8
        // Always pressable: pressed with a problem, it says what's wrong (under 13, or no date yet).
        "birth" -> true
        else -> if (sent == null) PhoneProof.e164(phone, region) != null else smsCode.length == 6
    }
    suspend fun create(proof: String) {
        val input = JSONObject().put("name", name.trim()).put("handle", handle).put("password", if (social != null) "" else password)
            .put("phone", "").put("birthDate", birth).put("language", Locale.getDefault().language)
            .put("took", SystemClock.elapsedRealtime() - began)
        region?.let { input.put("region", it) }
        if (proof.isNotEmpty()) input.put("phoneProof", proof)
        social?.let { input.put("oauth", it.proof) }
        bot.await()?.let { input.put("botToken", it) }
        repo.signInAction("signUp", JSONArray().put(input), hold = true)
            .onSuccess { recovery = it.optString("recoveryCode") }
            .onFailure { e -> error = say((e as? uniffi.parley_core.EngineException.Failed)?.code ?: "failed") }
        bot.reset()
    }
    val sendCode: () -> Unit = {
        val to = PhoneProof.e164(phone, region)
        val activity = app.parley.android.MainActivity.current
        if (to != null && activity != null && !busy) {
            busy = true
            error = null
            scope.launch {
                when (val res = PhoneProof.send(activity, to, sent?.resend?.takeIf { sentTo == to })) {
                    is PhoneProof.Sent.Code -> { sent = res; sentTo = to; sentAt = System.currentTimeMillis(); smsCode = "" }
                    is PhoneProof.Sent.Done -> create(res.token)
                    is PhoneProof.Sent.Failed -> error = t(if (res.wrongNumber) "errors.auth.phoneInvalid" else "auth.code.sendFailed")
                    is PhoneProof.Sent.Auto -> error = t("auth.code.sendFailed")
                }
                busy = false
            }
        }
    }
    val next: () -> Unit = next@{
        if (busy) return@next
        if (step == "birth" && age != "ok") {
            birthShown = true
            return@next
        }
        if (!ok) return@next
        if (at < last) { error = null; at++; return@next }
        if (step == "phone" && sent == null) { sendCode(); return@next }
        focus.clearFocus()
        busy = true
        error = null
        scope.launch {
            val s = sent
            if (step == "phone" && s != null) {
                val token = PhoneProof.confirm(s.verificationId, smsCode)
                if (token == null) error = t("auth.code.wrong") else create(token)
            } else create("")
            busy = false
        }
    }
    val title = when (step) {
        "name" -> t("auth.step.name")
        "handle" -> t("auth.step.username")
        "password" -> t("auth.step.password")
        "birth" -> t("auth.step.birthDate")
        else -> if (sent == null) t("auth.step.phoneProof") else t("auth.step.code")
    }
    Column(Modifier.fillMaxSize().background(c.background).statusBarsPadding().navigationBarsPadding().imePadding().padding(horizontal = 20.dp)) {
        Box(Modifier.fillMaxWidth().height(56.dp)) {
            Box(Modifier.align(Alignment.CenterStart).size(40.dp).semantics { contentDescription = t("common.back") }.press { back() }, contentAlignment = Alignment.Center) {
                Icon(Lucide.chevronLeft, c.foreground.copy(alpha = 0.7f), size = 24.dp, stroke = 2f)
            }
            Box(Modifier.align(Alignment.Center)) { StepDots(at, steps.size) }
        }
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState())) {
            Spacer(Modifier.height(34.dp))
            Txt(title, P.type.largeTitle.copy(fontSize = 30.sp, lineHeight = 33.sp, letterSpacing = (-0.75).sp))
            Spacer(Modifier.height(20.dp))
            when (step) {
                "name" -> FloatField(name, { name = it.take(40) }, t("auth.field.name"), height = 64.dp, big = true, ime = ImeAction.Next, onDone = next, capitalize = true)
                "handle" -> {
                    // Letters and numbers only (capitals are taken as small letters), with its "@" in front.
                    FloatField(handle, { handle = it.trim().lowercase(Locale.ROOT).filter { ch -> ch in 'a'..'z' || ch in '0'..'9' }.take(24) }, t("auth.field.username"), height = 64.dp, big = true, onDone = next, prefix = "@")
                    Txt(if (taken) t("errors.auth.handleTaken") else t("auth.field.usernameHint"), P.type.footnote, color = if (taken) c.destructive else c.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
                    // Offered once the keyboard is down, so they never jump about under a thumb that's still typing.
                    val keysUp = androidx.compose.foundation.layout.WindowInsets.ime.getBottom(androidx.compose.ui.platform.LocalDensity.current) > 0
                    AnimatedVisibility((taken || handle.isEmpty()) && ideas.isNotEmpty() && !keysUp, enter = fadeIn(tween(200)) + expandVertically(tween(260)), exit = fadeOut(tween(120)) + shrinkVertically(tween(200))) {
                        Column(Modifier.padding(top = 14.dp)) {
                            Txt(t("auth.username.suggest"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, bottom = 8.dp))
                            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                for (idea in ideas) {
                                    Box(Modifier.height(38.dp).clip(CircleShape).background(c.field).border(1.dp, c.foreground.copy(alpha = 0.1f), CircleShape).press(scaleTo = 0.95f) { handle = idea }.padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
                                        Txt("@$idea", P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.Medium, maxLines = 1)
                                    }
                                }
                            }
                        }
                    }
                }
                "password" -> {
                    FloatField(password, { password = it }, t("auth.field.password"), height = 64.dp, big = true, password = true, onDone = next)
                    Txt(t("auth.field.passwordRule", "min" to 8), P.type.footnote, color = c.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
                }
                "birth" -> {
                    BirthDateField(birth, { birth = it; if (birthShown && ageGate(it) == "ok") birthShown = false }, invalid = birthShown && age != "ok", onDone = next)
                    val problem = when {
                        !birthShown || age == "ok" -> null
                        age == "tooYoung" -> t("errors.auth.tooYoung")
                        else -> t("errors.auth.birthDateNeeded")
                    }
                    Txt(problem ?: t("auth.field.birthDateHint"), P.type.footnote, color = if (problem != null) c.destructive else c.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
                }
                else -> {
                    if (sent == null) {
                        FloatField(phone, { phone = it.filter { ch -> ch.isDigit() || ch in "+ -()" }.take(24) }, t("auth.field.phoneIndia"), height = 64.dp, big = true, keyboard = KeyboardType.Phone, ime = ImeAction.Done, onDone = next)
                        Txt(t("auth.field.phoneProofHint"), P.type.footnote, color = c.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
                    } else {
                        FloatField(smsCode, { smsCode = it.filter(Char::isDigit).take(6) }, t("auth.field.smsCode"), height = 64.dp, big = true, keyboard = KeyboardType.Number, ime = ImeAction.Done, onDone = next)
                        Txt(t("auth.code.sentTo", "number" to sentTo), P.type.footnote, color = c.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
                        Txt(
                            if (resendIn > 0) t("auth.code.resend") + " (0:" + resendIn.toString().padStart(2, '0') + ")" else t("auth.code.resend"),
                            P.type.subhead, weight = FontWeight.Medium, color = if (resendIn > 0 || busy) c.mutedForeground else c.foreground,
                            modifier = Modifier.padding(top = 10.dp).clip(CircleShape).press(enabled = resendIn == 0 && !busy) { sendCode() }.padding(horizontal = 4.dp, vertical = 6.dp),
                        )
                    }
                }
            }
            Spacer(Modifier.height(8.dp))
            ErrorLine(error)
        }
        Box(
            Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 16.dp).height(56.dp).press(enabled = ok && !busy, scaleTo = 0.97f) { next() }
                .then(if (ok) Modifier.metal(c, CircleShape) else Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.07f))),
            contentAlignment = Alignment.Center,
        ) {
            if (busy) app.parley.android.ui.components.Spinner(c.metalText, 20.dp)
            else Txt(if (at < last || (step == "phone" && sent == null)) t("common.next") else t("auth.mode.signUp"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 25.5.sp), color = if (ok) c.metalText else c.foreground.copy(alpha = 0.66f))
        }
    }
}

// ----- Date of birth -----

/**
 * auth-screen.tsx BirthDateField: the day, month and year typed in the order this phone writes dates (day first in Australia
 * and India, month first in the US, year first in Japan), each part moving on to the next once it's full; and a calendar
 * button at the end that opens wheels for the three, in the same order, and closes again when it's pressed again.
 */
@Composable
internal fun BirthDateField(iso: String, onChange: (String) -> Unit, invalid: Boolean, onDone: () -> Unit) {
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
    val focusers = remember { mapOf('d' to FocusRequester(), 'M' to FocusRequester(), 'y' to FocusRequester()) }
    var focused by remember { mutableStateOf(false) }
    var picking by remember { mutableStateOf(false) }
    val focus = LocalFocusManager.current
    val line = if (invalid) c.destructive else c.foreground.copy(alpha = if (focused || picking) 0.7f else 0.22f)
    Column(Modifier.fillMaxWidth().padding(top = 9.dp)) {
        Box(Modifier.fillMaxWidth().height(64.dp).clip(RoundedCornerShape(18.dp)).background(c.field).border(1.dp, line, RoundedCornerShape(18.dp))) {
            Row(Modifier.fillMaxSize().padding(start = 16.dp, end = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                for ((i, part) in order.withIndex()) {
                    if (i > 0) Txt(sep, P.type.body.copy(fontSize = 20.sp), color = c.foreground.copy(alpha = 0.25f), weight = FontWeight.Medium, modifier = Modifier.padding(horizontal = 4.dp))
                    val len = if (part == 'y') 4 else 2
                    val value = parts[part].orEmpty()
                    Box(Modifier.width(if (part == 'y') 62.dp else 32.dp)) {
                        if (value.isEmpty()) Txt(holders[part].orEmpty(), P.type.body.copy(fontSize = 20.sp, fontFeatureSettings = "tnum"), color = c.foreground.copy(alpha = 0.25f), weight = FontWeight.Medium)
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
                Box(Modifier.padding(horizontal = 12.dp).fillMaxWidth().height(40.dp).clip(RoundedCornerShape(14.dp)).background(c.foreground.copy(alpha = 0.06f)))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                    for (part in order) when (part) {
                        'd' -> app.parley.android.ui.calls.Wheel(t("calls.schedule.day"), (1..daysIn).toList(), d, { app.parley.android.data.Fmt.number(it) }) { set(it, mo, y) }
                        'M' -> app.parley.android.ui.calls.Wheel(t("auth.field.birthDate"), (1..12).toList(), mo, { months[it - 1] }, wide = true) { set(d, it, y) }
                        else -> app.parley.android.ui.calls.Wheel(t("auth.field.birthDate"), (nowYear downTo nowYear - 110).toList(), y, { "$it" }, wide = true) { set(d, mo, it) }
                    }
                }
            }
        }
    }
}
