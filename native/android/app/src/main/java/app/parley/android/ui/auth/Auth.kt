package app.parley.android.ui.auth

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

private enum class Step { Welcome, SignIn, SignUp }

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
            Step.SignIn -> SignIn(onBack = { step = Step.Welcome })
            Step.SignUp -> SignUp(onBack = { step = Step.Welcome })
        }
    }
}

@Composable
private fun Welcome(onSignIn: () -> Unit, onCreate: () -> Unit) {
    val c = P.colors
    Column(Modifier.fillMaxSize().background(c.background).statusBarsPadding().navigationBarsPadding().padding(24.dp)) {
        Spacer(Modifier.weight(1f))
        Box(Modifier.size(96.dp).clip(RoundedCornerShape(26.dp)).align(Alignment.CenterHorizontally)) {
            Image(painterResource(R.mipmap.ic_launcher_background), null, Modifier.fillMaxSize())
            Image(painterResource(R.mipmap.ic_launcher_foreground), null, Modifier.fillMaxSize())
        }
        Spacer(Modifier.height(28.dp))
        Txt("Parley", P.type.largeTitle.copy(fontSize = 44.sp, lineHeight = 50.sp), modifier = Modifier.align(Alignment.CenterHorizontally))
        Spacer(Modifier.height(10.dp))
        Txt(
            "Talk to the people you care about. Every message and call is end-to-end encrypted.",
            P.type.callout,
            color = c.mutedForeground,
            align = TextAlign.Center,
            modifier = Modifier.align(Alignment.CenterHorizontally).padding(horizontal = 16.dp),
        )
        Spacer(Modifier.weight(1.2f))
        PrimaryButton("Create account", Modifier.fillMaxWidth(), onClick = onCreate)
        Spacer(Modifier.height(12.dp))
        SecondaryButton("Sign in", Modifier.fillMaxWidth(), onClick = onSignIn)
        Spacer(Modifier.height(8.dp))
    }
}

private val ERRORS = mapOf(
    "auth.mismatch" to "That username and password don't match.",
    "auth.codeWrong" to "That code isn't right. Try the newest one.",
    "auth.botCheck" to "The check that you're a person didn't pass. Try again.",
    "auth.tooManyAttempts" to "Too many tries. Wait a few minutes and try again.",
    "auth.linkFromApp" to "This account signs in from its own phone.",
    "auth.handleTaken" to "That username is taken.",
    "auth.handleInvalid" to "Usernames use 3 to 30 letters, numbers, dots or underscores.",
    "auth.passwordShort" to "Use at least 8 characters.",
    "auth.nameMissing" to "Add your name.",
    "auth.birthDateNeeded" to "Add your date of birth.",
    "auth.tooYoung" to "You're too young for an account.",
    "auth.phoneRequired" to "Add your mobile number.",
    "auth.phoneInvalid" to "That number doesn't look right.",
    "network" to "No connection. Check your internet and try again.",
)

private fun say(code: String) = ERRORS[code] ?: ERRORS.entries.firstOrNull { code.startsWith(it.key) }?.value ?: "Something went wrong ($code). Try again."

@Composable
private fun FormPage(title: String, onBack: () -> Unit, content: @Composable () -> Unit) {
    Column(Modifier.fillMaxSize().background(P.colors.background).statusBarsPadding().imePadding().navigationBarsPadding()) {
        Row(Modifier.padding(start = 8.dp, top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            CircleButton(Lucide.chevronLeft, "Back", iconSize = 22.dp, onClick = onBack)
            Spacer(Modifier.size(10.dp))
            Txt(title, P.type.title)
        }
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) { content() }
    }
}

@Composable
private fun ErrorLine(text: String?) {
    if (text != null) Txt(text, P.type.subhead, color = P.colors.destructive)
}

@Composable
private fun SignIn(onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var handle by rememberSaveable { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    var needsCode by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val bot = rememberBotCheck()
    FormPage("Sign in", onBack) {
        Field(handle, { handle = it.trim().lowercase(Locale.ROOT) }, "Username", Modifier.fillMaxWidth(), lead = Lucide.atSign)
        Field(password, { password = it }, "Password", Modifier.fillMaxWidth(), password = true, lead = Lucide.keyRound, ime = if (needsCode) ImeAction.Next else ImeAction.Done)
        if (needsCode) Field(code, { code = it.filter(Char::isDigit).take(6) }, "6-digit code from your authenticator", Modifier.fillMaxWidth(), keyboard = KeyboardType.Number, lead = Lucide.shieldCheck, ime = ImeAction.Done)
        BotCheckView(bot)
        ErrorLine(error)
        Spacer(Modifier.height(4.dp))
        PrimaryButton(
            "Sign in",
            Modifier.fillMaxWidth(),
            enabled = handle.length >= 3 && password.length >= 8 && (!needsCode || code.length == 6) && bot.ready,
            busy = busy,
        ) {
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
}

@Composable
private fun SignUp(onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var name by rememberSaveable { mutableStateOf("") }
    var handle by rememberSaveable { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var birth by rememberSaveable { mutableStateOf("") }
    var taken by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var recovery by remember { mutableStateOf<String?>(null) }
    val bot = rememberBotCheck()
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
    FormPage("Create account", onBack) {
        Field(name, { name = it.take(40) }, "Your name", Modifier.fillMaxWidth(), lead = Lucide.user)
        Field(handle, { handle = it.trim().lowercase(Locale.ROOT).filter { ch -> ch.isLetterOrDigit() || ch == '.' || ch == '_' }.take(30) }, "Username", Modifier.fillMaxWidth(), lead = Lucide.atSign)
        if (taken) Txt("That username is taken.", P.type.footnote, color = P.colors.destructive)
        Field(password, { password = it }, "Password (8 or more characters)", Modifier.fillMaxWidth(), password = true, lead = Lucide.keyRound)
        Field(birth, { v -> birth = formatDate(v) }, "Date of birth (YYYY-MM-DD)", Modifier.fillMaxWidth(), keyboard = KeyboardType.Number, lead = Lucide.calendarClock, ime = ImeAction.Done)
        Txt("Your date of birth is only checked, never kept.", P.type.footnote, color = P.colors.mutedForeground)
        BotCheckView(bot)
        ErrorLine(error)
        PrimaryButton(
            "Create account",
            Modifier.fillMaxWidth(),
            enabled = name.isNotBlank() && handle.length >= 3 && !taken && password.length >= 8 && birth.length == 10 && bot.ready,
            busy = busy,
        ) {
            busy = true
            error = null
            scope.launch {
                val res = repo.signUp(name.trim(), handle, password, birth, Locale.getDefault().country.ifEmpty { null }, Locale.getDefault().language, bot.token, holdUntilSaved = true)
                res.onSuccess { recovery = it }.onFailure { e -> error = say((e as? uniffi.parley_core.EngineException.Failed)?.code ?: "failed") }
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
private fun RecoveryCode(code: String, onDone: () -> Unit) {
    val c = P.colors
    val clip = LocalClipboardManager.current
    Column(Modifier.fillMaxSize().background(c.background).statusBarsPadding().navigationBarsPadding().padding(24.dp)) {
        Spacer(Modifier.height(24.dp))
        Txt("Your recovery code", P.type.largeTitle.copy(fontSize = 30.sp))
        Spacer(Modifier.height(10.dp))
        Txt("If you forget your password, this code gets you back in. Keep it somewhere safe. It's shown only once.", P.type.callout, color = c.mutedForeground)
        Spacer(Modifier.height(28.dp))
        Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(c.card).border(1.dp, c.border, RoundedCornerShape(20.dp)).padding(vertical = 26.dp), contentAlignment = Alignment.Center) {
            Txt(code, P.type.title.copy(fontFamily = FontFamily.Monospace, fontSize = 24.sp, letterSpacing = 1.sp), weight = FontWeight.SemiBold)
        }
        Spacer(Modifier.height(12.dp))
        SecondaryButton("Copy code", Modifier.fillMaxWidth()) { clip.setText(AnnotatedString(code)) }
        Spacer(Modifier.weight(1f))
        PrimaryButton("I've saved it", Modifier.fillMaxWidth(), onClick = onDone)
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
