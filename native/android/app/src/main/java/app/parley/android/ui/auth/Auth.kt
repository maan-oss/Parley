package app.parley.android.ui.auth

import androidx.compose.ui.semantics.contentDescription
import app.parley.android.data.t
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.shape.CircleShape
import app.parley.android.ui.components.press
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.LogoMark
import android.annotation.SuppressLint
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import app.parley.android.ParleyApp
import app.parley.android.R
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Field
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.SecondaryButton
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.util.Locale

private enum class Step { Welcome, SignIn, SignUp, Recover }

@Composable
fun AuthFlow() {
    var step by rememberSaveable { mutableStateOf(Step.Welcome) }
    AnimatedContent(
        step,
        transitionSpec = {
            val forward = targetState.ordinal > initialState.ordinal
            (slideInHorizontally(tween(380)) { if (forward) it else -it / 3 } + fadeIn(tween(240))) togetherWith (slideOutHorizontally(tween(380)) { if (forward) -it / 3 else it } + fadeOut(tween(200)))
        },
        label = "auth",
    ) { s ->
        when (s) {
            Step.Welcome -> Welcome(onSignIn = { step = Step.SignIn }, onCreate = { step = Step.SignUp })
            Step.SignIn -> SignIn(onCreate = { step = Step.SignUp }, onForgot = { step = Step.Recover }, onBack = { step = Step.Welcome })
            Step.SignUp -> SignUp(onBack = { step = Step.Welcome })
            Step.Recover -> Recover(onBack = { step = Step.SignIn })
        }
    }
}

/** Light status bar icons while a dark screen shows (the welcome), put back after. */
@Composable
private fun LightBars() {
    val view = androidx.compose.ui.platform.LocalView.current
    val dark = P.colors.dark
    androidx.compose.runtime.DisposableEffect(Unit) {
        val window = (view.context as? android.app.Activity)?.window
        val bars = window?.let { androidx.core.view.WindowCompat.getInsetsController(it, view) }
        bars?.isAppearanceLightStatusBars = false
        bars?.isAppearanceLightNavigationBars = false
        onDispose { bars?.isAppearanceLightStatusBars = !dark; bars?.isAppearanceLightNavigationBars = !dark }
    }
}

// The website's welcome (components/parley/auth-screen.tsx): the warm near-black page whatever the theme, the mark and the
// name in ivory, the line under them, and Create account as an ivory pill with Sign in under it.
private val NIGHT = androidx.compose.ui.graphics.Color(0xFF141311)
private val IVORY = androidx.compose.ui.graphics.Color(0xFFF2EDE3)

@Composable
private fun Welcome(onSignIn: () -> Unit, onCreate: () -> Unit) {
    LightBars()
    val rise = remember { androidx.compose.animation.core.Animatable(0f) }
    LaunchedEffect(Unit) { rise.animateTo(1f, tween(700, easing = androidx.compose.animation.core.CubicBezierEasing(0.22f, 1f, 0.36f, 1f))) }
    // Adding another account (accounts.tsx AddAccountLayer): a close at the top goes back to the account it was added from.
    val context = androidx.compose.ui.platform.LocalContext.current
    val adding = remember { app.parley.android.data.Accounts.addingFrom(context) != null }
    Column(Modifier.fillMaxSize().background(NIGHT).statusBarsPadding().navigationBarsPadding().padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        if (adding) Row(Modifier.fillMaxWidth().padding(top = 10.dp).offset(x = (-12).dp), verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier.size(40.dp).clip(CircleShape).semantics { contentDescription = t("common.close") }.press(scaleTo = 0.92f) { (context as? android.app.Activity)?.let { app.parley.android.data.Accounts.cancelAdd(it) } },
                contentAlignment = Alignment.Center,
            ) { app.parley.android.ui.icons.Icon(Lucide.x, IVORY, size = 22.dp, stroke = 2f) }
            Txt(app.parley.android.data.t("settings.accounts.addTitle"), P.type.headline.copy(fontSize = 17.sp), color = IVORY, weight = androidx.compose.ui.text.font.FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp))
        }
        Spacer(Modifier.weight(1.15f))
        Column(
            Modifier.graphicsLayer { alpha = rise.value; translationY = (1f - rise.value) * 24f * density },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            LogoMark(IVORY, 120.dp)
            Spacer(Modifier.height(28.dp))
            Txt(t("settings.plus.iconDefault"), P.type.largeTitle.copy(fontSize = 52.sp, lineHeight = 52.sp, letterSpacing = (-1.82).sp), color = IVORY)
            Spacer(Modifier.height(16.dp))
            Txt(t("auth.welcome.tagline"), P.type.body.copy(fontSize = 16.sp, lineHeight = 23.2.sp), color = IVORY.copy(alpha = 0.55f), align = TextAlign.Center, modifier = Modifier.width(273.dp))
        }
        Spacer(Modifier.weight(1f))
        Box(
            Modifier.fillMaxWidth().height(56.dp).press(scaleTo = 0.97f, onClick = onCreate).clip(CircleShape).background(IVORY),
            contentAlignment = Alignment.Center,
        ) { Txt(t("auth.mode.signUp"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 25.5.sp, letterSpacing = (-0.17).sp), color = NIGHT) }
        Box(Modifier.fillMaxWidth().height(56.dp).press(scaleTo = 0.97f, onClick = onSignIn), contentAlignment = Alignment.Center) {
            Txt(t("auth.mode.signIn"), P.type.bodyMedium.copy(fontSize = 17.sp, lineHeight = 25.5.sp, letterSpacing = (-0.17).sp), color = IVORY.copy(alpha = 0.7f))
        }
        Spacer(Modifier.height(8.dp))
    }
}

private val ERRORS get() = mapOf(
    "auth.mismatch" to t("errors.auth.mismatch"),
    "auth.codeWrong" to t("errors.auth.codeWrong"),
    "auth.botCheck" to t("errors.auth.botCheck"),
    "auth.tooManyAttempts" to t("errors.auth.tooManyAttempts", "count" to 15),
    "auth.linkFromApp" to t("auth.native.linkFromApp"),
    "auth.handleTaken" to t("errors.auth.handleTaken"),
    "auth.handleInvalid" to t("errors.auth.handleInvalid"),
    "auth.passwordShort" to t("errors.auth.passwordShort", "min" to 8),
    "auth.nameMissing" to t("errors.auth.nameMissing"),
    "auth.birthDateNeeded" to t("errors.auth.birthDateNeeded"),
    "auth.tooYoung" to t("errors.auth.tooYoung"),
    "auth.phoneRequired" to t("errors.auth.phoneRequired"),
    "auth.phoneInvalid" to t("errors.auth.phoneInvalid"),
    "auth.recoveryWrong" to t("errors.auth.recoveryMismatch"),
    "network" to t("errors.network"),
)

private fun say(code: String) = ERRORS[code] ?: ERRORS.entries.firstOrNull { code.startsWith(it.key) }?.value ?: t("errors.network")

/**
 * The website's field (ui.tsx FloatField, globals.css .notched): an outline (ink at 22%, at 70% while typed in) with the field's
 * name inside, which glides up onto the outline, at three quarters of its size, once the field has words or the cursor. The
 * outline opens a gap round it there, so the name sits in the line, on what's behind the field, and reads clearly.
 */
@Composable
fun FloatField(
    value: String,
    onChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    height: androidx.compose.ui.unit.Dp = 56.dp,
    big: Boolean = false,
    password: Boolean = false,
    keyboard: KeyboardType = KeyboardType.Text,
    ime: ImeAction = ImeAction.Next,
    onDone: () -> Unit = {},
    lines: Int = 1,
    capitalize: Boolean = false,
    grows: Boolean = false,
) {
    val c = P.colors
    // More than one line (a note), or [grows] (an address: one line's height to start with, more as it is written): the field
    // grows with its words, and its name sits by the first line rather than the middle.
    val multi = lines > 1 || grows
    var focused by remember { mutableStateOf(false) }
    var shown by remember { mutableStateOf(false) }
    val ease = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)
    val up by androidx.compose.animation.core.animateFloatAsState(if (focused || value.isNotEmpty()) 1f else 0f, tween(280, easing = ease), label = "label")
    val line by androidx.compose.animation.animateColorAsState(c.foreground.copy(alpha = if (focused) 0.7f else 0.22f), tween(280, easing = ease), label = "line")
    val ink by androidx.compose.animation.animateColorAsState(if (focused) c.foreground else c.mutedForeground, tween(280), label = "ink")
    val radius = if (big) 18.dp else 16.dp
    val labelSize = if (big) 20f else 16f
    var labelW by remember { mutableIntStateOf(0) }
    val density = androidx.compose.ui.platform.LocalDensity.current
    // The name, risen, stands half above the outline: the field keeps that room inside its own bounds, so a list or a drawer
    // that clips at its top edge never cuts the name in half.
    Box(modifier.fillMaxWidth().padding(top = 9.dp)) {
    Box(
        Modifier.fillMaxWidth().then(if (multi) Modifier.heightIn(min = height) else Modifier.height(height))
            .drawBehind {
                val r = radius.toPx()
                val stroke = 1.dp.toPx()
                drawRoundRect(c.field, cornerRadius = androidx.compose.ui.geometry.CornerRadius(r))
                // The gap in the outline for the name, opening as it rises (the legend's width on the website).
                val gapStart = 11.dp.toPx()
                val gapW = (labelW * 0.75f + 10.dp.toPx()) * up
                clipRect(gapStart, -stroke * 2, gapStart + gapW, stroke * 2, androidx.compose.ui.graphics.ClipOp.Difference) {
                    drawRoundRect(line, topLeft = androidx.compose.ui.geometry.Offset(stroke / 2, stroke / 2), size = androidx.compose.ui.geometry.Size(size.width - stroke, size.height - stroke), cornerRadius = androidx.compose.ui.geometry.CornerRadius(r), style = androidx.compose.ui.graphics.drawscope.Stroke(stroke))
                }
            },
    ) {
        Txt(
            label,
            P.type.body.copy(fontSize = labelSize.sp, lineHeight = (labelSize * 1.25f).sp),
            color = ink,
            maxLines = 1,
            modifier = Modifier.align(if (multi) Alignment.TopStart else Alignment.CenterStart).padding(start = 16.dp, end = 16.dp, top = if (multi) 16.dp else 0.dp)
                .onSizeChanged { labelW = it.width }
                .graphicsLayer {
                    val k = 1f - 0.25f * up
                    scaleX = k; scaleY = k
                    transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0f, 0.5f)
                    translationY = -up * (if (multi) 16.dp.toPx() + size.height / 2f else size.height / 2f + (height.toPx() - size.height) / 2f)
                }
                // Risen, it is the name alone, sitting in the gap the outline opens for it: no pill or ground of its own.
        )
        Row(
            Modifier.align(if (multi) Alignment.TopStart else Alignment.CenterStart).fillMaxWidth().padding(start = 16.dp, end = 12.dp, top = if (multi) 16.dp else 0.dp, bottom = if (multi) 14.dp else 0.dp),
            verticalAlignment = if (multi) Alignment.Top else Alignment.CenterVertically,
        ) {
            androidx.compose.foundation.text.BasicTextField(
                value = value,
                onValueChange = onChange,
                singleLine = !multi,
                minLines = if (multi) lines else 1,
                textStyle = P.type.body.copy(fontSize = if (big) 20.sp else 16.sp, fontWeight = if (big) FontWeight.Medium else FontWeight.Normal, letterSpacing = if (big) (-0.2).sp else 0.sp, color = c.foreground),
                cursorBrush = androidx.compose.ui.graphics.SolidColor(c.foreground),
                visualTransformation = if (password && !shown) androidx.compose.ui.text.input.PasswordVisualTransformation() else androidx.compose.ui.text.input.VisualTransformation.None,
                keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(
                    capitalization = if (capitalize) androidx.compose.ui.text.input.KeyboardCapitalization.Sentences else androidx.compose.ui.text.input.KeyboardCapitalization.None,
                    keyboardType = if (password) KeyboardType.Password else keyboard,
                    imeAction = if (multi) ImeAction.Default else ime,
                    autoCorrectEnabled = capitalize,
                ),
                keyboardActions = androidx.compose.foundation.text.KeyboardActions(onDone = { onDone() }, onGo = { onDone() }),
                modifier = Modifier.weight(1f).onFocusChanged { focused = it.isFocused },
            )
            if (password) Box(
                Modifier.size(32.dp).semantics { contentDescription = if (shown) t("auth.field.hidePassword") else t("auth.field.showPassword") }.press { shown = !shown },
                contentAlignment = Alignment.Center,
            ) { app.parley.android.ui.icons.Icon(if (shown) Lucide.eye else Lucide.eyeOff, c.mutedForeground, size = 20.dp) }
        }
    }
    }
}

@Composable
private fun ErrorLine(text: String?) {
    if (text != null) Txt(text, P.type.subhead, color = P.colors.destructive)
}

/** The website's sign-in: the mark and the name, the two fields, Forgot your password?, Sign in, and Create account at the foot. */
@Composable
private fun SignIn(onCreate: () -> Unit, onForgot: () -> Unit, onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    var handle by rememberSaveable { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    var needsCode by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val bot = rememberBotCheck()
    androidx.activity.compose.BackHandler(onBack = onBack)
    val ready = handle.length >= 3 && password.length >= 8 && (!needsCode || code.length == 6) && bot.ready
    val go = {
        if (ready && !busy) {
            busy = true
            error = null
            scope.launch {
                when (val r = repo.signIn(handle, password, code.ifEmpty { null }, bot.token)) {
                    null -> {}
                    "code" -> needsCode = true
                    else -> error = say(r)
                }
                bot.reset()
                busy = false
            }
        }
    }
    Column(Modifier.fillMaxSize().background(c.background).statusBarsPadding().navigationBarsPadding().padding(horizontal = 20.dp)) {
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()), horizontalAlignment = Alignment.CenterHorizontally) {
            Spacer(Modifier.height(112.dp))
            LogoMark(c.foreground, 96.dp)
            Spacer(Modifier.height(24.dp))
            Txt(t("settings.plus.iconDefault"), P.type.largeTitle.copy(fontSize = 34.sp, lineHeight = 34.sp, letterSpacing = (-1.02).sp))
            Spacer(Modifier.height(34.dp))
            FloatField(handle, { handle = it.trim().lowercase(Locale.ROOT) }, t("auth.field.username"))
            Spacer(Modifier.height(6.dp))
            FloatField(password, { password = it }, t("auth.field.password"), password = true, ime = if (needsCode) ImeAction.Next else ImeAction.Go, onDone = go)
            if (needsCode) {
                Spacer(Modifier.height(6.dp))
                FloatField(code, { code = it.filter(Char::isDigit).take(6) }, "6-digit code from your app", keyboard = KeyboardType.Number, ime = ImeAction.Go, onDone = go)
            }
            Box(Modifier.fillMaxWidth().padding(vertical = 4.dp), contentAlignment = Alignment.CenterEnd) {
                Txt(t("auth.link.forgot"), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 20.sp), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.press(onClick = onForgot).padding(vertical = 4.dp))
            }
            BotCheckView(bot)
            ErrorLine(error)
            Spacer(Modifier.height(6.dp))
            // Always metal, as on the website; pressed before it's filled in, it says what's missing.
            Box(
                Modifier.fillMaxWidth().height(48.dp).press(enabled = !busy, scaleTo = 0.97f) {
                    when {
                        handle.length < 3 -> error = t("auth.check.username")
                        password.isEmpty() -> error = t("auth.check.password")
                        needsCode && code.length < 6 -> error = t("auth.check.twoStep")
                        else -> go()
                    }
                }.metal(c, CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                if (busy) app.parley.android.ui.components.Spinner(c.metalText, 20.dp)
                else Txt(t("auth.mode.signIn"), P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 23.sp), color = c.metalText)
            }
        }
        Box(
            Modifier.fillMaxWidth().padding(bottom = 16.dp).height(48.dp).press(scaleTo = 0.97f, onClick = onCreate).clip(CircleShape).background(c.foreground.copy(alpha = 0.055f)),
            contentAlignment = Alignment.Center,
        ) { Txt(t("auth.mode.signUp"), P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 23.sp)) }
    }
}

/** The step dots at the top of creating an account: the current one long, the rest small. */
@Composable
internal fun StepDots(at: Int, count: Int) {
    val c = P.colors
    Row(horizontalArrangement = Arrangement.spacedBy(7.dp), verticalAlignment = Alignment.CenterVertically) {
        for (k in 0 until count) {
            val w by androidx.compose.animation.core.animateDpAsState(if (k == at) 26.dp else 7.dp, label = "dot")
            Box(Modifier.width(w).height(7.dp).clip(CircleShape).background(if (k <= at) c.foreground else c.foreground.copy(alpha = 0.15f)))
        }
    }
}

/**
 * Creating an account as the website does it: one question a screen (name, username, password, date of birth), each with a big
 * field and Next at the foot; then the recovery code.
 */
@Composable
private fun SignUp(onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    var at by rememberSaveable { mutableIntStateOf(0) }
    var name by rememberSaveable { mutableStateOf("") }
    var handle by rememberSaveable { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var birth by rememberSaveable { mutableStateOf("") }
    var taken by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var recovery by remember { mutableStateOf<String?>(null) }
    val bot = rememberBotCheck()
    // Proving the number by text message (PhoneProof), when the server asks for it: a fifth screen, the number, then its code.
    var proving by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { proving = app.parley.android.data.PhoneProof.required() }
    val last = if (proving) 4 else 3
    var phone by rememberSaveable { mutableStateOf("") }
    var sent by remember { mutableStateOf<app.parley.android.data.PhoneProof.Sent.Code?>(null) }
    var sentTo by remember { mutableStateOf("") }
    var sentAt by remember { mutableLongStateOf(0L) }
    var smsCode by remember { mutableStateOf("") }
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(sent) { while (sent != null) { now = System.currentTimeMillis(); delay(1000) } }
    val resendIn = if (sent == null) 0 else maxOf(0, 30 - ((now - sentAt) / 1000).toInt())
    val region = Locale.getDefault().country.ifEmpty { null }
    LaunchedEffect(handle) {
        taken = false
        if (handle.length >= 3) {
            delay(350)
            taken = repo.handleTaken(handle)
        }
    }
    val r = recovery
    if (r != null) {
        RecoveryCode(r) { repo.finishSignUp() }
        return
    }
    val back = { error = null; if (sent != null) { sent = null; smsCode = "" } else if (at == 0) onBack() else at-- }
    androidx.activity.compose.BackHandler { back() }
    val ok = when (at) {
        0 -> name.isNotBlank()
        1 -> handle.length >= 3 && !taken
        2 -> password.length >= 8
        3 -> birth.length == 10 && (proving || bot.ready)
        else -> if (sent == null) app.parley.android.data.PhoneProof.e164(phone, region) != null else smsCode.length == 6 && bot.ready
    }
    // The account is made with the number's proof (Firebase's token, in the engine's phone field), or none.
    suspend fun create(proof: String) {
        val res = repo.signUp(name.trim(), handle, password, birth, region, Locale.getDefault().language, bot.token, holdUntilSaved = true, phone = proof)
        res.onSuccess { recovery = it }.onFailure { e -> error = say((e as? uniffi.parley_core.EngineException.Failed)?.code ?: "failed") }
        bot.reset()
    }
    val sendCode: () -> Unit = {
        val to = app.parley.android.data.PhoneProof.e164(phone, region)
        val activity = app.parley.android.MainActivity.current
        if (to != null && activity != null && !busy) {
            busy = true
            error = null
            scope.launch {
                when (val r = app.parley.android.data.PhoneProof.send(activity, to, sent?.resend?.takeIf { sentTo == to })) {
                    is app.parley.android.data.PhoneProof.Sent.Code -> { sent = r; sentTo = to; sentAt = System.currentTimeMillis(); smsCode = "" }
                    is app.parley.android.data.PhoneProof.Sent.Done -> create(r.token)
                    is app.parley.android.data.PhoneProof.Sent.Failed -> error = t(if (r.wrongNumber) "errors.auth.phoneInvalid" else "auth.code.sendFailed")
                    is app.parley.android.data.PhoneProof.Sent.Auto -> error = t("auth.code.sendFailed")
                }
                busy = false
            }
        }
    }
    val next = {
        if (ok && !busy) {
            if (at < last) { error = null; at++ }
            else if (proving && sent == null) sendCode()
            else {
                busy = true
                error = null
                scope.launch {
                    val s = sent
                    if (proving && s != null) {
                        val token = app.parley.android.data.PhoneProof.confirm(s.verificationId, smsCode)
                        if (token == null) error = t("auth.code.wrong") else create(token)
                    } else create("")
                    busy = false
                }
            }
        }
    }
    Column(Modifier.fillMaxSize().background(c.background).statusBarsPadding().navigationBarsPadding().padding(horizontal = 20.dp)) {
        Box(Modifier.fillMaxWidth().height(56.dp)) {
            Box(Modifier.align(Alignment.CenterStart).size(40.dp).semantics { contentDescription = t("common.back") }.press { back() }, contentAlignment = Alignment.Center) {
                app.parley.android.ui.icons.Icon(Lucide.chevronLeft, c.foreground.copy(alpha = 0.7f), size = 24.dp, stroke = 2f)
            }
            Box(Modifier.align(Alignment.Center)) { StepDots(at, last + 1) }
        }
        Spacer(Modifier.height(34.dp))
        Txt(
            when (at) { 0 -> t("auth.step.name"); 1 -> t("auth.step.username"); 2 -> t("auth.step.password"); 3 -> t("auth.step.birthDate"); else -> if (sent == null) t("auth.step.phoneProof") else t("auth.step.code") },
            P.type.largeTitle.copy(fontSize = 30.sp, lineHeight = 33.sp, letterSpacing = (-0.75).sp),
        )
        Spacer(Modifier.height(20.dp))
        when (at) {
            0 -> FloatField(name, { name = it.take(40) }, t("auth.field.name"), height = 64.dp, big = true, ime = ImeAction.Next, onDone = next)
            1 -> {
                FloatField(handle, { handle = it.trim().lowercase(Locale.ROOT).filter { ch -> ch.isLetterOrDigit() || ch == '.' || ch == '_' }.take(24) }, t("auth.field.username"), height = 64.dp, big = true, onDone = next)
                Txt(if (taken) t("errors.auth.handleTaken") else "3–24 letters, numbers, dots or underscores", P.type.footnote, color = if (taken) c.destructive else c.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
            }
            2 -> {
                FloatField(password, { password = it }, t("auth.field.password"), height = 64.dp, big = true, password = true, onDone = next)
                Txt(t("auth.field.passwordRule", "min" to 8), P.type.footnote, color = c.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
            }
            3 -> {
                FloatField(birth, { v -> birth = formatDate(v) }, t("auth.field.birthDate") + " (YYYY-MM-DD)", height = 64.dp, big = true, keyboard = KeyboardType.Number, ime = ImeAction.Done, onDone = next)
                Txt(t("auth.field.birthDateHint"), P.type.footnote, color = c.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
                if (!proving) BotCheckView(bot)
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
                    BotCheckView(bot)
                }
            }
        }
        Spacer(Modifier.height(8.dp))
        ErrorLine(error)
        Spacer(Modifier.weight(1f))
        Box(
            Modifier.fillMaxWidth().padding(bottom = 16.dp).height(56.dp).press(enabled = ok && !busy, scaleTo = 0.97f) { next() }
                .then(if (ok) Modifier.metal(c, CircleShape) else Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.07f))),
            contentAlignment = Alignment.Center,
        ) {
            if (busy) app.parley.android.ui.components.Spinner(c.metalText, 20.dp)
            else Txt(if (at < last || (proving && sent == null)) t("common.next") else t("auth.mode.signUp"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 25.5.sp), color = if (ok) c.metalText else c.foreground.copy(alpha = 0.66f))
        }
    }
}

/** Forgot your password: the username, the recovery code saved at sign-up, and a new password; then the new code, shown once. */
@Composable
private fun Recover(onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    var handle by rememberSaveable { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var fresh by remember { mutableStateOf<String?>(null) }
    val bot = rememberBotCheck()
    androidx.activity.compose.BackHandler(onBack = onBack)
    fresh?.let { RecoveryCode(it) { repo.finishSignUp() }; return }
    val ok = handle.length >= 3 && code.isNotBlank() && password.length >= 8 && bot.ready
    Column(Modifier.fillMaxSize().background(c.background).statusBarsPadding().navigationBarsPadding().padding(horizontal = 20.dp)) {
        Box(Modifier.fillMaxWidth().height(56.dp)) {
            Box(Modifier.align(Alignment.CenterStart).size(40.dp).semantics { contentDescription = t("common.back") }.press(onClick = onBack), contentAlignment = Alignment.Center) {
                app.parley.android.ui.icons.Icon(Lucide.chevronLeft, c.foreground.copy(alpha = 0.7f), size = 24.dp, stroke = 2f)
            }
        }
        Spacer(Modifier.height(20.dp))
        Txt(t("auth.recover.title"), P.type.largeTitle.copy(fontSize = 30.sp, lineHeight = 33.sp, letterSpacing = (-0.75).sp))
        Spacer(Modifier.height(8.dp))
        Txt(t("auth.recover.nameFirst"), P.type.subhead, color = c.mutedForeground)
        Spacer(Modifier.height(20.dp))
        FloatField(handle, { handle = it.trim().lowercase(Locale.ROOT) }, t("auth.field.username"))
        Spacer(Modifier.height(6.dp))
        FloatField(code, { code = it.trim() }, t("auth.field.recoveryCode"))
        Spacer(Modifier.height(6.dp))
        FloatField(password, { password = it }, t("auth.field.newPasswordHint", "min" to 8), password = true, ime = ImeAction.Done)
        BotCheckView(bot)
        Spacer(Modifier.height(8.dp))
        ErrorLine(error)
        Spacer(Modifier.weight(1f))
        Box(
            Modifier.fillMaxWidth().padding(bottom = 16.dp).height(56.dp).press(enabled = ok && !busy, scaleTo = 0.97f) {
                busy = true
                error = null
                scope.launch {
                    repo.recover(handle, code, password, bot.token).onSuccess { fresh = it }.onFailure { e -> error = say((e as? uniffi.parley_core.EngineException.Failed)?.code ?: "failed") }
                    bot.reset()
                    busy = false
                }
            }.then(if (ok) Modifier.metal(c, CircleShape) else Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.07f))),
            contentAlignment = Alignment.Center,
        ) {
            if (busy) app.parley.android.ui.components.Spinner(c.metalText, 20.dp)
            else Txt(t("auth.submit.reset"), P.type.headline.copy(fontSize = 17.sp), color = if (ok) c.metalText else c.foreground.copy(alpha = 0.66f))
        }
    }
}

private fun formatDate(typed: String): String {
    val d = typed.filter(Char::isDigit).take(8)
    return buildString {
        for ((i, ch) in d.withIndex()) {
            if (i == 4 || i == 6) append('-')
            append(ch)
        }
    }
}

@Composable
private fun RecoveryCode(code: String, onDone: () -> Unit) {
    val c = P.colors
    val clip = LocalClipboardManager.current
    Column(Modifier.fillMaxSize().background(c.background).statusBarsPadding().navigationBarsPadding().padding(24.dp)) {
        Spacer(Modifier.height(24.dp))
        Txt(t("auth.recovery.title"), P.type.largeTitle.copy(fontSize = 30.sp))
        Spacer(Modifier.height(10.dp))
        Txt(t("auth.recovery.body"), P.type.callout, color = c.mutedForeground)
        Spacer(Modifier.height(28.dp))
        Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(c.card).border(1.dp, c.border, RoundedCornerShape(20.dp)).padding(vertical = 26.dp), contentAlignment = Alignment.Center) {
            Txt(code, P.type.title.copy(fontFamily = FontFamily.Monospace, fontSize = 24.sp, letterSpacing = 1.sp), weight = FontWeight.SemiBold)
        }
        Spacer(Modifier.height(12.dp))
        SecondaryButton(t("auth.native.copyCode"), Modifier.fillMaxWidth()) { clip.setText(AnnotatedString(code)) }
        Spacer(Modifier.weight(1f))
        PrimaryButton(t("auth.recovery.continue"), Modifier.fillMaxWidth(), onClick = onDone)
    }
}

// ----- The check that a person is signing in (Cloudflare Turnstile), only when the server asks for it -----

class BotCheck {
    var siteKey by mutableStateOf<String?>(null)
    var loaded by mutableStateOf(false)
    var token by mutableStateOf<String?>(null)
    var generation by mutableIntStateOf(0)
    val ready get() = loaded && (siteKey == null || !token.isNullOrEmpty())
    fun reset() {
        if (siteKey != null) {
            token = null
            generation++
        }
    }
}

@Composable
private fun rememberBotCheck(): BotCheck {
    val check = remember { BotCheck() }
    LaunchedEffect(Unit) {
        check.siteKey = ParleyApp.instance.repo.botSiteKey()
        check.loaded = true
    }
    return check
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun BotCheckView(check: BotCheck) {
    val key = check.siteKey ?: return
    val dark = P.colors.dark
    val gen = check.generation
    Box(Modifier.fillMaxWidth().height(70.dp), contentAlignment = Alignment.Center) {
        AndroidView(
            factory = { ctx ->
                WebView(ctx).apply {
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    setBackgroundColor(0)
                    addJavascriptInterface(object {
                        @JavascriptInterface
                        fun token(t: String) {
                            post { check.token = t }
                        }
                    }, "Parley")
                }
            },
            update = { web ->
                if (web.tag != gen) {
                    web.tag = gen
                    val html = """
                        <!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
                        <script src="https://challenges.cloudflare.com/turnstile/v0/api.js?onload=ready&render=explicit" async defer></script>
                        <style>html,body{margin:0;background:transparent;display:flex;justify-content:center}</style></head>
                        <body><div id="w"></div><script>
                        function ready(){turnstile.render('#w',{sitekey:'$key',theme:'${if (dark) "dark" else "light"}',size:'flexible',
                        callback:function(t){Parley.token(t)},'expired-callback':function(){Parley.token('')},'error-callback':function(){Parley.token('')}})}
                        </script></body></html>
                    """.trimIndent()
                    web.loadDataWithBaseURL(app.parley.android.BuildConfig.SERVER + "/", html, "text/html", "utf-8", null)
                }
            },
            modifier = Modifier.fillMaxWidth().height(70.dp),
        )
    }
}
