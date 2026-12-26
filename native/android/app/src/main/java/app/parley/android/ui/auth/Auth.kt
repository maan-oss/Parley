package app.parley.android.ui.auth

import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.contentDescription
import app.parley.android.data.t
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.shape.CircleShape
import app.parley.android.ui.components.press
import app.parley.android.ui.components.glass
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
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.widthIn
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
import androidx.compose.foundation.relocation.bringIntoViewRequester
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
import kotlinx.coroutines.flow.first
import java.util.Locale

private enum class Step { Welcome, SignIn, SignUp, Recover }

@Composable
fun AuthFlow() {
    var step by rememberSaveable { mutableStateOf(Step.Welcome) }
    // One background check for every screen here (BotCheckHost), and what the server says it offers (PhoneProof.config).
    val bot = rememberBotCheck()
    var offer by remember { mutableStateOf(app.parley.android.data.PhoneProof.Config()) }
    LaunchedEffect(Unit) { offer = app.parley.android.data.PhoneProof.config() }
    // Google or Apple said who this is but there's no Parley account for it yet: sign-up carries on from its name.
    var social by remember { mutableStateOf<SocialStart?>(null) }
    LaunchedEffect(step) { bot.use(if (step == Step.SignUp) "signup" else "signin") }
    val onSocial: (SocialStart) -> Unit = { social = it; step = Step.SignUp }
    var light by remember { mutableIntStateOf(4) }
    LaunchedEffect(step) { if (step != Step.SignUp) light = 4 }
    NightStage(light) {
    AnimatedContent(
        step,
        transitionSpec = {
            // One screen dims away and the next comes in on its own beats over the same black: nothing slides.
            fadeIn(tween(260, 140)) togetherWith fadeOut(tween(260))
        },
        label = "auth",
    ) { s ->
        when (s) {
            Step.Welcome -> Welcome(bot, offer, onSocial, onSignIn = { step = Step.SignIn }, onCreate = { social = null; step = Step.SignUp })
            Step.SignIn -> SignIn(bot, offer, onSocial, onCreate = { social = null; step = Step.SignUp }, onForgot = { step = Step.Recover }, onBack = { step = Step.Welcome })
            Step.SignUp -> SignUp(bot, offer, social, onLight = { light = it }, onBack = { social = null; step = Step.Welcome })
            Step.Recover -> Recover(bot, onBack = { step = Step.SignIn })
        }
    }
    BotCheckHost(bot)
    }
}

/** Light status bar icons while a dark screen shows (the welcome), put back after. */
@Composable
internal fun LightBars() {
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

/**
 * The opening (the website's first-run.tsx): the mark alone and large on black, which draws in and goes; light comes in from the
 * top in rings and three lines of very large words stack up, each a beat after the last; the ways in spring up at the foot one
 * after the other, and the mark comes back small over the words. Come back to later, it is simply there.
 */
@Composable
private fun Welcome(bot: BotCheck, offer: app.parley.android.data.PhoneProof.Config, onSocial: (SocialStart) -> Unit, onSignIn: () -> Unit, onCreate: () -> Unit) {
    // Adding another account (accounts.tsx AddAccountLayer): a close at the top goes back to the account it was added from.
    val context = androidx.compose.ui.platform.LocalContext.current
    val adding = remember { app.parley.android.data.Accounts.addingFrom(context) != null }
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    var opened by rememberSaveable { mutableStateOf(false) }
    val lead = remember { if (opened || still) 0 else 560 }
    val big = remember { androidx.compose.animation.core.Animatable(if (lead == 0) 1f else 0f) }
    LaunchedEffect(Unit) {
        if (lead > 0) { delay(270); big.animateTo(1f, tween(340, easing = androidx.compose.animation.core.CubicBezierEasing(0.4f, 0f, 0.2f, 1f))) }
        opened = true
    }
    val words = t("auth.welcome.words").split('|')
    Box(Modifier.fillMaxSize().background(NIGHT)) {
        LightRings(wait = (lead - 160).coerceAtLeast(0).toLong())
        if (big.value < 1f) LogoMark(IVORY, 128.dp, Modifier.align(Alignment.Center).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - big.value; val k = 1f - 0.2f * big.value; scaleX = k; scaleY = k })
        Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding().padding(horizontal = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            if (adding) Row(Modifier.fillMaxWidth().padding(top = 10.dp).offset(x = (-8).dp), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier.size(40.dp).clip(CircleShape).semantics { contentDescription = t("common.close") }.press(scaleTo = 0.92f) { (context as? android.app.Activity)?.let { app.parley.android.data.Accounts.cancelAdd(it) } },
                    contentAlignment = Alignment.Center,
                ) { app.parley.android.ui.icons.Icon(Lucide.x, IVORY, size = 22.dp, stroke = 2f) }
                Txt(app.parley.android.data.t("settings.accounts.addTitle"), P.type.headline.copy(fontSize = 17.sp), color = IVORY, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp))
            }
            Spacer(Modifier.weight(1f))
            LogoMark(IVORY, 58.dp, Modifier.nightIn(lead + 420, 18.dp, 0.6f))
            Spacer(Modifier.height(34.dp))
            // As large as the longest line has room for.
            androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                val size = minOf(58f, maxWidth.value / (words.maxOf { it.length } * 0.56f))
                Column(Modifier.semantics(mergeDescendants = true) { contentDescription = words.joinToString(" ") }, horizontalAlignment = Alignment.CenterHorizontally) {
                    for ((i, w) in words.withIndex())
                        Txt(w, P.type.largeTitle.copy(fontSize = size.sp, lineHeight = (size * 1.06f).sp, letterSpacing = (-0.035f * size).sp), color = if ("Parley" in w) SKY else IVORY, weight = FontWeight.ExtraBold, maxLines = 1, align = TextAlign.Center, modifier = Modifier.nightIn(lead + i * 105))
                }
            }
            Spacer(Modifier.weight(1.15f))
            Box(Modifier.nightIn(lead + 330, 90.dp, 0.94f, 0.68f).fillMaxWidth().height(56.dp).press(scaleTo = 0.97f, onClick = onCreate).metal(P.colors, CircleShape), contentAlignment = Alignment.Center) {
                Txt(t("auth.mode.signUp"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 25.5.sp, letterSpacing = (-0.17).sp), color = P.colors.metalText)
            }
            // Google and Apple, when the server offers them.
            if (offer.providers.isNotEmpty()) Box(Modifier.nightIn(lead + 410, 90.dp, 0.94f, 0.68f).padding(top = 10.dp)) { SocialButtons(bot, offer, onSocial, night = true) }
            Box(Modifier.nightIn(lead + 490, 90.dp, 0.94f, 0.68f).padding(top = 10.dp).fillMaxWidth().height(56.dp).press(scaleTo = 0.97f, onClick = onSignIn).glass(P.colors, CircleShape), contentAlignment = Alignment.Center) {
                Txt(t("auth.mode.signIn"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 25.5.sp, letterSpacing = (-0.17).sp), color = IVORY)
            }
            Spacer(Modifier.height(18.dp))
        }
    }
}

internal val ERRORS get() = mapOf(
    "auth.mismatch" to t("errors.auth.mismatch"),
    "auth.codeWrong" to t("errors.auth.codeWrong"),
    "auth.botCheck" to t("errors.auth.botCheck"),
    "auth.tooManyAttempts" to t("errors.auth.tooManyAttempts", "count" to 15),
    "auth.linkFromApp" to t("auth.native.linkFromApp"),
    "auth.handleTaken" to t("errors.auth.handleTaken"),
    "auth.handleInvalid" to t("errors.auth.handleInvalid"),
    "auth.passwordShort" to t("errors.auth.passwordShort", "min" to app.parley.android.data.PasswordRule.MIN),
    "auth.passwordShortCase" to t("errors.auth.passwordShortCase"),
    "auth.passwordShortNumber" to t("errors.auth.passwordShortNumber"),
    "auth.passwordShortSymbol" to t("errors.auth.passwordShortSymbol"),
    "auth.passwordShortCommon" to t("errors.auth.passwordShortCommon"),
    "auth.passwordShortName" to t("errors.auth.passwordShortName"),
    "auth.nameMissing" to t("errors.auth.nameMissing"),
    "auth.birthDateNeeded" to t("errors.auth.birthDateNeeded"),
    "auth.tooYoung" to t("errors.auth.tooYoung"),
    "auth.phoneRequired" to t("errors.auth.phoneRequired"),
    "auth.phoneInvalid" to t("errors.auth.phoneInvalid"),
    "auth.recoveryWrong" to t("errors.auth.recoveryMismatch"),
    "auth.phoneUnproved" to t("errors.auth.phoneUnproved"),
    "auth.phoneTaken" to t("errors.auth.phoneTaken"),
    "auth.oauthFailed" to t("errors.auth.oauthFailed"),
    "auth.oauthTwoStep" to t("errors.auth.oauthTwoStep"),
    "auth.oauthTaken" to t("errors.auth.oauthTaken"),
    "network" to t("errors.network"),
)

internal fun say(code: String) = ERRORS[code] ?: ERRORS.entries.firstOrNull { code.startsWith(it.key) }?.value ?: t("errors.network")

/**
 * The website's field (ui.tsx FloatField, globals.css .notched): an outline (ink at 22%, at 70% while typed in) with the field's
 * name inside, which glides up onto the outline, at three quarters of its size, once the field has words or the cursor. The
 * outline opens a gap round it there, so the name sits in the line, on what's behind the field, and reads clearly.
 */
@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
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
    prefix: String? = null,
    trailing: (@Composable () -> Unit)? = null,
) {
    val c = P.colors
    // More than one line (a note), or [grows] (an address: one line's height to start with, more as it is written): the field
    // grows with its words, and its name sits by the first line rather than the middle.
    val multi = lines > 1 || grows
    var focused by remember { mutableStateOf(false) }
    var shown by remember { mutableStateOf(false) }
    // Tapped, the field is brought into view once the keys are up (in a drawer or a scrolling page they come after the tap and
    // shrink the room, which used to leave a field low down under them).
    val seen = remember { androidx.compose.foundation.relocation.BringIntoViewRequester() }
    val bringScope = rememberCoroutineScope()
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
    Box(modifier.fillMaxWidth().padding(top = 9.dp).bringIntoViewRequester(seen)) {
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
            // A username's "@", in front of what is typed once the name has risen, so the field reads as the handle it makes.
            if (prefix != null && up > 0.01f) Txt(prefix, P.type.body.copy(fontSize = if (big) 20.sp else 16.sp, letterSpacing = if (big) (-0.2).sp else 0.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = up }.padding(end = 1.dp))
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
                modifier = Modifier.weight(1f).onFocusChanged { f ->
                    focused = f.isFocused
                    if (f.isFocused) bringScope.launch { repeat(3) { delay(160); runCatching { seen.bringIntoView() } } }
                },
            )
            if (password) Box(
                Modifier.size(32.dp).semantics { contentDescription = if (shown) t("auth.field.hidePassword") else t("auth.field.showPassword") }.press { shown = !shown },
                contentAlignment = Alignment.Center,
            ) { app.parley.android.ui.icons.Icon(if (shown) Lucide.eye else Lucide.eyeOff, c.mutedForeground, size = 20.dp) }
            trailing?.invoke()
        }
    }
    }
}

@Composable
internal fun ErrorLine(text: String?) {
    if (text != null) Txt(text, P.type.subhead, color = P.colors.destructive)
}

/** The website's sign-in: the mark and the name, the two fields, Forgot your password?, Sign in, and Create account at the foot. */
@Composable
private fun SignIn(bot: BotCheck, offer: app.parley.android.data.PhoneProof.Config, onSocial: (SocialStart) -> Unit, onCreate: () -> Unit, onForgot: () -> Unit, onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    var handle by rememberSaveable { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    var needsCode by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    androidx.activity.compose.BackHandler(onBack = onBack)
    val ready = handle.length >= 3 && password.length >= 8 && (!needsCode || code.length == 6)
    val go = {
        if (ready && !busy) {
            busy = true
            error = null
            scope.launch {
                when (val r = repo.signIn(handle, password, code.ifEmpty { null }, bot.await())) {
                    null -> {}
                    "code" -> needsCode = true
                    else -> error = say(r)
                }
                bot.reset()
                busy = false
            }
        }
    }
    // On the same layout as creating an account: a picture, what this is, the fields, and Sign in at the foot over the keyboard.
    Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding().imePadding().padding(horizontal = 20.dp)) {
        StepTop(0, 0, onBack)
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()), horizontalAlignment = Alignment.CenterHorizontally) {
            // The mark, small, as the opening left it; it steps aside for the keyboard.
            androidx.compose.animation.AnimatedVisibility(!keysUp()) { LogoMark(IVORY, 58.dp, Modifier.nightIn(40, 18.dp, 0.6f).padding(top = 26.dp)) }
            Spacer(Modifier.height(22.dp))
            WaveTitle(t("auth.welcomeBack"), TITLE)
            Spacer(Modifier.height(18.dp))
            FloatField(handle, { handle = it.trim().lowercase(Locale.ROOT); error = null }, t("auth.field.username"), height = 64.dp, big = true)
            Spacer(Modifier.height(5.dp))
            FloatField(password, { password = it; error = null }, t("auth.field.password"), height = 64.dp, big = true, password = true, ime = if (needsCode) ImeAction.Next else ImeAction.Go, onDone = go)
            if (needsCode) {
                Spacer(Modifier.height(5.dp))
                FloatField(code, { code = it.filter(Char::isDigit).take(6); error = null }, t("auth.field.twoStep"), height = 64.dp, big = true, keyboard = KeyboardType.Number, ime = ImeAction.Go, onDone = go)
            }
            error?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.destructive, modifier = Modifier.fillMaxWidth().padding(start = 4.dp, end = 4.dp, top = 8.dp)) }
            SmallGlass(t("auth.link.forgot"), Modifier.padding(top = 14.dp), onClick = onForgot)
            if (offer.providers.isNotEmpty()) {
                Spacer(Modifier.height(10.dp))
                SocialButtons(bot, offer, onSocial, night = false)
            }
            Spacer(Modifier.height(16.dp))
        }
        // Always metal; pressed before it's filled in, it says what's missing.
        MainButton(t("auth.mode.signIn"), Modifier.padding(top = 8.dp), busy = busy) {
            when {
                handle.length < 3 -> error = t("auth.check.username")
                password.isEmpty() -> error = t("auth.check.password")
                needsCode && code.length < 6 -> error = t("auth.check.twoStep")
                else -> go()
            }
        }
        if (!keysUp()) GlassWide(t("auth.mode.signUp"), Modifier.padding(top = 12.dp), onClick = onCreate)
        Spacer(Modifier.height(if (keysUp()) 12.dp else 20.dp))
    }
}

/** A question's words, on every screen here. */
private val TITLE @Composable get() = P.type.largeTitle.copy(fontSize = 28.sp, lineHeight = 34.sp, letterSpacing = (-0.56).sp, lineBreak = androidx.compose.ui.text.style.LineBreak.Heading)

@Composable
private fun keysUp(): Boolean = androidx.compose.foundation.layout.WindowInsets.ime.getBottom(androidx.compose.ui.platform.LocalDensity.current) > 0

/** How far along a few pages are (ui.tsx StepDots): a circle for each, the one being answered drawn out into a small pill. */
@Composable
internal fun StepDots(at: Int, count: Int) {
    val c = P.colors
    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
        for (k in 0 until count) {
            val wide by androidx.compose.animation.core.animateDpAsState(if (k == at) 24.dp else 8.dp, tween(420, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)), label = "wide")
            val ink by androidx.compose.animation.animateColorAsState(if (k <= at) c.foreground else c.foreground.copy(alpha = 0.2f), tween(420), label = "ink")
            Box(Modifier.width(wide).height(8.dp).clip(CircleShape).background(ink))
        }
    }
}

/** Forgot your password: the username, the recovery code saved at sign-up, and a new password; then the new code, shown once. */
@Composable
private fun Recover(bot: BotCheck, onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    var handle by rememberSaveable { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var fresh by remember { mutableStateOf<String?>(null) }
    androidx.activity.compose.BackHandler(onBack = onBack)
    fresh?.let { RecoveryCode(it) { repo.finishSignUp() }; return }
    val ok = handle.length >= 3 && code.isNotBlank() && app.parley.android.data.PasswordRule.check(password, listOf(handle)).ok
    Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding().imePadding().padding(horizontal = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        // The same layout as creating an account (SignUpFlow.kt): Back and the mark, the question, the fields, the button at the foot.
        StepTop(0, 0, onBack)
        Spacer(Modifier.height(28.dp))
        WaveTitle(t("auth.recover.title"), TITLE)
        Spacer(Modifier.height(20.dp))
        FloatField(handle, { handle = it.trim().lowercase(Locale.ROOT) }, t("auth.field.username"))
        Spacer(Modifier.height(6.dp))
        FloatField(code, { code = it.trim() }, t("auth.field.recoveryCode"))
        Spacer(Modifier.height(6.dp))
        FloatField(password, { password = it }, t("auth.field.newPassword"), password = true, ime = ImeAction.Done)
        if (password.isNotEmpty()) PasswordChecks(password, listOf(handle), Modifier.padding(top = 14.dp))
        Spacer(Modifier.height(8.dp))
        ErrorLine(error)
        Spacer(Modifier.weight(1f))
        MainButton(t("auth.submit.reset"), Modifier.padding(bottom = 16.dp), ready = ok, busy = busy) {
            busy = true
            error = null
            scope.launch {
                repo.recover(handle, code, password, bot.await()).onSuccess { fresh = it }.onFailure { e -> error = say((e as? uniffi.parley_core.EngineException.Failed)?.code ?: "failed") }
                bot.reset()
                busy = false
            }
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
internal fun RecoveryCode(code: String, onDone: () -> Unit) {
    val c = P.colors
    val clip = LocalClipboardManager.current
    Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding().padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(Modifier.height(64.dp))
        WaveTitle(t("auth.recovery.title"), TITLE)
        Txt(t("auth.recovery.body"), P.type.body.copy(fontSize = 16.sp, lineHeight = 24.sp, lineBreak = androidx.compose.ui.text.style.LineBreak.Heading), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 8.dp).widthIn(max = 330.dp))
        Spacer(Modifier.height(28.dp))
        Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(c.card).border(1.dp, c.border, RoundedCornerShape(20.dp)).padding(vertical = 26.dp), contentAlignment = Alignment.Center) {
            Txt(code, P.type.title.copy(fontFamily = FontFamily.Monospace, fontSize = 24.sp, letterSpacing = 1.sp), weight = FontWeight.SemiBold)
        }
        Spacer(Modifier.height(12.dp))
        SecondaryButton(t("auth.native.copyCode"), Modifier.fillMaxWidth()) { clip.setText(AnnotatedString(code)) }
        Spacer(Modifier.weight(1f))
        HoldButton(t("auth.recovery.continue"), t("auth.recovery.hold"), onDone)
    }
}

/**
 * ui.tsx HoldButton: held for a second, not tapped, for what shouldn't be passed by accident; it fills as it is held. A tap that lets
 * go too soon shows what it wants: the fill sets off and falls back, the button gives, and the line under it steps forward.
 */
@Composable
private fun HoldButton(text: String, hint: String, onConfirm: () -> Unit) {
    val c = P.colors
    val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
    val scope = rememberCoroutineScope()
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val fill = remember { androidx.compose.animation.core.Animatable(0f) }
    val told = remember { androidx.compose.animation.core.Animatable(0f) }
    val done by androidx.compose.runtime.rememberUpdatedState(onConfirm)
    val ink = c.metalText.copy(alpha = 0.2f)
    Box(
        Modifier.fillMaxWidth().height(56.dp).graphicsLayer { val k = 1f - 0.025f * fill.value.coerceIn(0f, 0.38f) / 0.38f; scaleX = k; scaleY = k }
            .semantics(mergeDescendants = true) { role = androidx.compose.ui.semantics.Role.Button; onClick { done(); true } }
            .pointerInput(Unit) {
                awaitEachGesture {
                    awaitFirstDown().consume()
                    val run = scope.launch {
                        fill.animateTo(1f, androidx.compose.animation.core.tween(((1f - fill.value) * 1000).toInt(), easing = androidx.compose.animation.core.LinearEasing))
                        feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress)
                        done()
                    }
                    val up = waitForUpOrCancellation()
                    if (run.isCompleted) return@awaitEachGesture
                    run.cancel()
                    scope.launch {
                        if (up != null && !still && fill.value < 0.38f) fill.animateTo(0.38f, androidx.compose.animation.core.tween(260))
                        fill.animateTo(0f, androidx.compose.animation.core.tween(320))
                    }
                    if (up != null) scope.launch {
                        feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove)
                        told.animateTo(1f, androidx.compose.animation.core.tween(260)); told.animateTo(0f, androidx.compose.animation.core.tween(1100))
                    }
                }
            }
            .metal(c, CircleShape).clip(CircleShape)
            .drawBehind { val w = size.width * fill.value; drawRect(ink, androidx.compose.ui.geometry.Offset(if (layoutDirection == androidx.compose.ui.unit.LayoutDirection.Rtl) size.width - w else 0f, 0f), androidx.compose.ui.geometry.Size(w, size.height)) },
        contentAlignment = Alignment.Center,
    ) { Txt(text, P.type.headline.copy(fontSize = 17.sp), color = c.metalText) }
    Spacer(Modifier.height(10.dp))
    Txt(hint, P.type.footnote, color = androidx.compose.ui.graphics.lerp(c.mutedForeground, c.foreground, told.value), align = TextAlign.Center, modifier = Modifier.fillMaxWidth().graphicsLayer { val k = if (still) 1f else 1f + 0.07f * told.value; scaleX = k; scaleY = k })
}

// ----- The check that a person is signing in (Cloudflare Turnstile), in the background -----
// One check for the whole of signing in and creating an account (bot-check.ts on the website): it runs out of sight from the
// first screen, so its token is ready by the last. Only when Cloudflare isn't sure and wants a tick does it come up, as a card
// over the screen, and it goes again once ticked.

class BotCheck {
    var siteKey by mutableStateOf<String?>(null)
    var loaded by mutableStateOf(false)
    var token by mutableStateOf<String?>(null)
    var generation by mutableIntStateOf(0)
    /** The form it is for ("signup", "signin"): the server refuses a token made for another (lib/server/turnstile.ts). */
    var action by mutableStateOf("signin")
    /** Cloudflare wants a tick: the card shows. */
    var asking by mutableStateOf(false)
    val ready get() = loaded && (siteKey == null || !token.isNullOrEmpty())
    fun reset() {
        if (siteKey != null) {
            token = null
            asking = false
            generation++
        }
    }
    fun use(form: String) {
        if (action != form) { action = form; reset() }
    }
    /** The token for a try, waiting up to eight seconds for a check still running. Null when the check is off. */
    suspend fun await(): String? {
        if (siteKey == null) return null
        kotlinx.coroutines.withTimeoutOrNull(8000) { androidx.compose.runtime.snapshotFlow { token }.first { !it.isNullOrEmpty() } }
        return token
    }
}

@Composable
internal fun rememberBotCheck(): BotCheck {
    val check = remember { BotCheck() }
    LaunchedEffect(Unit) {
        check.siteKey = ParleyApp.instance.repo.botSiteKey()
        check.loaded = true
    }
    return check
}

/** The check itself: out of sight (no room at all) until Cloudflare wants a tick, then a card in the middle of the screen. */
@SuppressLint("SetJavaScriptEnabled")
@Composable
internal fun BotCheckHost(check: BotCheck) {
    val key = check.siteKey ?: return
    val c = P.colors
    val dark = c.dark
    val gen = check.generation
    val action = check.action
    Box(Modifier.fillMaxSize().then(if (check.asking) Modifier.background(androidx.compose.ui.graphics.Color.Black.copy(alpha = 0.35f)) else Modifier), contentAlignment = Alignment.Center) {
        Box(
            if (check.asking) Modifier.padding(24.dp).fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(c.card).padding(vertical = 18.dp, horizontal = 12.dp)
            else Modifier.size(1.dp).graphicsLayer { alpha = 0f },
            contentAlignment = Alignment.Center,
        ) {
            AndroidView(
                factory = { ctx ->
                    WebView(ctx).apply {
                        settings.javaScriptEnabled = true
                        settings.domStorageEnabled = true
                        setBackgroundColor(0)
                        addJavascriptInterface(object {
                            @JavascriptInterface
                            fun token(t: String) { post { check.token = t; if (t.isNotEmpty()) check.asking = false } }
                            @JavascriptInterface
                            fun asking(on: Boolean) { post { check.asking = on } }
                        }, "Parley")
                    }
                },
                update = { web ->
                    val tag = "$gen/$action/$dark"
                    if (web.tag != tag) {
                        web.tag = tag
                        val html = """
                            <!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
                            <script src="https://challenges.cloudflare.com/turnstile/v0/api.js?onload=ready&render=explicit" async defer></script>
                            <style>html,body{margin:0;background:transparent;display:flex;justify-content:center}</style></head>
                            <body><div id="w"></div><script>
                            function ready(){turnstile.render('#w',{sitekey:'$key',action:'$action',appearance:'interaction-only',theme:'${if (dark) "dark" else "light"}',size:'flexible',
                            callback:function(t){Parley.token(t)},'expired-callback':function(){Parley.token('')},'error-callback':function(){Parley.token('')},
                            'before-interactive-callback':function(){Parley.asking(true)},'after-interactive-callback':function(){Parley.asking(false)}})}
                            </script></body></html>
                        """.trimIndent()
                        web.loadDataWithBaseURL(app.parley.android.BuildConfig.SERVER + "/", html, "text/html", "utf-8", null)
                    }
                },
                modifier = if (check.asking) Modifier.fillMaxWidth().height(70.dp) else Modifier.size(1.dp),
            )
        }
    }
}

/** password-checks.tsx: what a new password still needs, each with a round mark that ticks itself as it is met. */
@Composable
internal fun PasswordChecks(password: String, own: List<String>, modifier: Modifier = Modifier) {
    val c = P.colors
    val k = remember(password, own) { app.parley.android.data.PasswordRule.check(password, own) }
    Column(modifier.fillMaxWidth().padding(horizontal = 4.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        for ((met, words) in listOf(k.long to t("auth.field.passwordRule", "min" to app.parley.android.data.PasswordRule.MIN), k.cases to t("errors.auth.passwordShortCase"), k.number to t("errors.auth.passwordShortNumber"), k.symbol to t("errors.auth.passwordShortSymbol"))) {
            val full by androidx.compose.animation.core.animateFloatAsState(if (met) 1f else 0f, androidx.compose.animation.core.spring(dampingRatio = 0.6f, stiffness = 500f), label = "met")
            Row(Modifier.semantics(mergeDescendants = true) { selected = met }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.size(20.dp).border(1.5.dp, c.foreground.copy(alpha = 0.3f * (1f - full.coerceIn(0f, 1f))), CircleShape), contentAlignment = Alignment.Center) {
                    if (full > 0.02f) Box(Modifier.size(20.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = full; scaleY = full; alpha = full.coerceIn(0f, 1f) }.metal(c, CircleShape, lifted = false), contentAlignment = Alignment.Center) {
                        app.parley.android.ui.icons.Icon(Lucide.check, c.metalText, size = 13.dp, stroke = 3f)
                    }
                }
                Txt(words, P.type.subhead.copy(fontSize = 14.5.sp), weight = FontWeight.Medium, color = androidx.compose.ui.graphics.lerp(c.mutedForeground, c.foreground, full.coerceIn(0f, 1f)))
            }
        }
        // All four met and still no good: why.
        if (k.full && k.easy != null) Row(Modifier.semantics(mergeDescendants = true) { liveRegion = androidx.compose.ui.semantics.LiveRegionMode.Polite }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            app.parley.android.ui.icons.Icon(Lucide.circleAlert, c.danger, size = 20.dp)
            Txt(t(if (k.easy == "name") "errors.auth.passwordShortName" else "errors.auth.passwordShortCommon"), P.type.subhead.copy(fontSize = 14.5.sp), weight = FontWeight.Medium, color = c.danger)
        }
    }
}
