package app.parley.android.ui.settings

import android.content.Intent
import androidx.compose.ui.layout.layout
import androidx.compose.ui.graphics.graphicsLayer
import android.net.Uri
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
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
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.R
import app.parley.android.data.AppLock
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
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// ----- Safety (settings.tsx SafetySection) -----

/** The ring that fills as the check-up's steps are done: 68 across, a 6 wide stroke round 26, the count in the middle. */
@Composable
private fun CheckRing(done: Int, total: Int) {
    val c = P.colors
    val part by animateFloatAsState(if (total == 0) 0f else done / total.toFloat(), tween(700, easing = CubicBezierEasing(0.22f, 1f, 0.36f, 1f)), label = "ring")
    Box(Modifier.size(68.dp), contentAlignment = Alignment.Center) {
        Canvas(Modifier.size(68.dp).rotate(-90f)) {
            val r = 26.dp.toPx()
            val w = 6.dp.toPx()
            val tl = Offset(size.width / 2 - r, size.height / 2 - r)
            drawCircle(c.foreground.copy(alpha = 0.08f), r, style = Stroke(w))
            if (part > 0f) drawArc(c.fresh, 0f, 360f * part, false, tl, Size(r * 2, r * 2), style = Stroke(w, cap = StrokeCap.Round))
        }
        Txt("$done/$total", P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.Bold)
    }
}

/** One step of the check-up: done (a metal tick), not done (a dashed ring), or not yet known (a faint disc); and what does it. */
@Composable
private fun CheckStep(done: Boolean?, title: String, hidden: Boolean, action: @Composable () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        val mark = Modifier.size(24.dp)
        when (done) {
            true -> Box(mark.metal(c, CircleShape, lifted = false), contentAlignment = Alignment.Center) { Icon(Lucide.check, c.metalText, size = 13.dp, stroke = 3f) }
            false -> Box(mark.drawBehind {
                drawCircle(c.foreground.copy(alpha = 0.3f), size.minDimension / 2 - 0.75.dp.toPx(), style = Stroke(1.5.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(3.dp.toPx(), 2.5.dp.toPx()))))
            })
            null -> Box(mark.clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)))
        }
        Txt(title, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.6.sp), color = if (done == true) c.mutedForeground else c.foreground, modifier = Modifier.weight(1f))
        val a by animateFloatAsState(if (hidden) 0f else 1f, tween(200), label = "act")
        Box(Modifier.graphicsAlphaOf(a)) { action() }
    }
}

private fun Modifier.graphicsAlphaOf(a: Float) = this.then(Modifier.alpha(a))

/** Settings → Safety: what keeps the account yours (a check-up), the app lock, and what keeps scams out. */
@Composable
fun SafetyScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val context = LocalContext.current
    val s by repo.settings.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) { Security.load() }
    val strict = s.optBoolean("strictMode")
    val passkeys = Security.passkeys?.size
    val lockOn = AppLock.enabled
    val lockDoes = lockDoes()
    // Shown once everything in it is known, all at once: rows never fill in one by one.
    val known = Security.twoStep != null && passkeys != null
    val steps: List<Triple<Boolean?, String, @Composable () -> Unit>> = listOf(
        Triple(Security.twoStep, t("settings.twoStep.title"), @Composable { if (Security.twoStep == false) RowPill(t("settings.twoStep.setUp")) { TwoStep.open() } }),
        Triple(passkeys?.let { it > 0 }, t("settings.passkeys.title"), @Composable { if (passkeys == 0) RowPill(t("settings.twoStep.setUp")) { Passkeys.open() } }),
        Triple(lockOn, t("settings.appLock.title"), @Composable { Switch(lockOn) { lockDoes.turn(it) } }),
        Triple(s.optBoolean("securityAlerts", true), t("settings.security.notify"), @Composable { Switch(s.optBoolean("securityAlerts", true), !strict) { repo.changeSettings(JSONObject().put("securityAlerts", it)) } }),
        Triple(s.optBoolean("verifiedHold"), t("settings.security.hold"), @Composable { Switch(s.optBoolean("verifiedHold"), !strict) { repo.changeSettings(JSONObject().put("verifiedHold", it)) } }),
    )
    val done = if (known) steps.count { it.first == true } else 0
    SettingsPage(nav, t("settings.section.safety")) {
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 32.dp).fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(20.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                CheckRing(done, steps.size)
                Txt(t("settings.safety.checkup"), P.type.title.copy(fontSize = 19.sp, lineHeight = 26.1.sp, letterSpacing = (-0.47).sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            }
            Spacer(Modifier.height(16.dp))
            steps.forEachIndexed { i, (isDone, title, action) ->
                if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.06f)))
                CheckStep(if (known) isDone else null, title, !known, action)
            }
        }
        AppLockGroup(optionsOnly = true)
        app.parley.android.ui.components.GroupTitle(t("settings.safety.protection"))
        Group {
            ToggleRow(t("settings.safety.scamChats"), on = s.optBoolean("scamShield", true), icon = Lucide.shieldCheck) { repo.changeSettings(JSONObject().put("scamShield", it)) }
            ToggleRow(t("settings.safety.sendGuard"), on = s.optBoolean("sendGuard", true), icon = Lucide.keyRound) { repo.changeSettings(JSONObject().put("sendGuard", it)) }
            SettingRow(Lucide.phoneOff, t("settings.privacy.callFiltering")) { nav.push(Route.Privacy) }
            SettingRow(Glyphs.strict, t("settings.strict.title"), last = true) { nav.push(Route.Privacy) }
        }
        Group { SettingRow(Lucide.smartphone, t("settings.section.devices"), last = true) { nav.push(Route.Devices) } }
    }
}

/** ui.tsx Switch on its own (the check-up's): the row's toggle without the row. */
@Composable
private fun Switch(on: Boolean, enabled: Boolean = true, onChange: (Boolean) -> Unit) {
    Box(Modifier.graphicsAlphaOf(if (enabled) 1f else 0.4f).press(enabled = enabled, scaleTo = 0.94f) { onChange(!on) }) { Toggle(on) }
}

// ----- Linked devices (settings.tsx DevicesSection, device-link.tsx) -----

/** device-name.tsx deviceName: the server's "Chrome on Linux", with its joining words and fallbacks in the person's language. */
fun deviceName(label: String): String {
    val m = Regex("^(.+) on (.+)$").find(label) ?: return label
    val browser = if (m.groupValues[1] == "Browser") t("settings.devices.browser") else m.groupValues[1]
    val os = if (m.groupValues[2] == "Unknown device") t("settings.devices.unknownOs") else m.groupValues[2]
    return t("settings.devices.label", "browser" to browser, "os" to os)
}

/** device-logo.tsx DeviceLogo: the browser's mark at 40, the system's at 22 over its corner; one alone at full size; else a laptop. */
@Composable
private fun DeviceLogo(device: String) {
    val c = P.colors
    val parts = device.split(" on ")
    val browser = mapOf("Chrome" to R.drawable.device_chrome, "Safari" to R.drawable.device_safari, "Firefox" to R.drawable.device_firefox, "Edge" to R.drawable.device_edge)[parts.getOrNull(0)]
    val apple = if (c.dark) R.drawable.device_apple_dark else R.drawable.device_apple
    val system = mapOf("iPhone" to apple, "iPad" to apple, "Mac" to apple, "Android" to R.drawable.device_android, "Windows" to R.drawable.device_windows, "Linux" to R.drawable.device_linux)[parts.getOrNull(1)]
    val main = browser ?: system
    Box(Modifier.size(40.dp), contentAlignment = Alignment.Center) {
        if (main != null) Image(painterResource(main), null, Modifier.size(40.dp)) else Icon(Lucide.laptop, c.foreground, size = 28.dp, stroke = 1.6f)
        // The system's mark whole over the corner, cut out of the browser's by a 1.5 rim of the card's colour round its own
        // outline (device-logo.tsx CUT), never cropped to a circle.
        if (browser != null && system != null) Box(Modifier.align(Alignment.BottomEnd).offset(6.dp, 6.dp).size(22.dp)) {
            val mark = painterResource(system)
            val rim = androidx.compose.ui.graphics.ColorFilter.tint(c.card, androidx.compose.ui.graphics.BlendMode.SrcIn)
            listOf(1.5f to 0f, -1.5f to 0f, 0f to 1.5f, 0f to -1.5f, 1.1f to 1.1f, -1.1f to 1.1f, 1.1f to -1.1f, -1.1f to -1.1f).forEach { (dx, dy) ->
                Image(mark, null, Modifier.matchParentSize().offset(dx.dp, dy.dp), colorFilter = rim)
            }
            Image(mark, null, Modifier.matchParentSize())
        }
    }
}

/** What a device is called: the name its owner gave it, else its own ("Chrome on Windows"). */
private fun calledOf(d: JSONObject): String = d.optString("name").takeIf { it.isNotBlank() && it != "null" } ?: deviceName(d.optString("device"))

/** One linked device: its name, to change, what is known of it, and the way to sign it out (settings.tsx DeviceSheet). */
private fun deviceSheet(d: JSONObject, last: String, onChanged: () -> Unit) = Sheets.show(t("settings.section.devices")) { close ->
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val own = deviceName(d.optString("device"))
    var field by remember { mutableStateOf(androidx.compose.ui.text.input.TextFieldValue(calledOf(d))) }
    val name = field.text
    var was by remember { mutableStateOf(name) }
    val focus = remember { androidx.compose.ui.focus.FocusRequester() }
    val board = androidx.compose.ui.platform.LocalSoftwareKeyboardController.current
    val keys = androidx.compose.ui.platform.LocalFocusManager.current
    val id = d.optString("id")
    val save = {
        val next = field.text.trim().ifEmpty { own }
        if (next != field.text) field = androidx.compose.ui.text.input.TextFieldValue(next)
        if (next != was) {
            was = next
            repo.scope.launch {
                val res = repo.action("nameDevice", JSONArray().put(id).put(if (next == own) "" else next).toString())
                if (res?.optBoolean("ok") != true) Toasts.show(failText(res)) else onChanged()
            }
        }
    }
    Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 6.dp, bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Box(Modifier.size(72.dp), contentAlignment = Alignment.Center) { Box(Modifier.graphicsLayer { scaleX = 1.7f; scaleY = 1.7f }) { DeviceLogo(d.optString("device")) } }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            androidx.compose.foundation.text.BasicTextField(
                field, { if (it.text.length <= 40) field = it }, singleLine = true,
                textStyle = P.type.title.copy(fontSize = 21.sp, lineHeight = 27.sp, letterSpacing = (-0.3).sp, fontWeight = FontWeight.SemiBold, color = c.foreground, textAlign = androidx.compose.ui.text.style.TextAlign.Center),
                cursorBrush = androidx.compose.ui.graphics.SolidColor(c.foreground),
                keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.Words, imeAction = androidx.compose.ui.text.input.ImeAction.Done),
                keyboardActions = androidx.compose.foundation.text.KeyboardActions(onDone = { keys.clearFocus(); save() }),
                modifier = Modifier.focusRequester(focus).width(androidx.compose.foundation.layout.IntrinsicSize.Min).widthIn(min = 60.dp, max = 270.dp).onFocusChanged { if (!it.isFocused && name != was) save() }.semantics { contentDescription = t("settings.profile.editName") },
            )
            Box(Modifier.size(36.dp).semantics { contentDescription = t("thread.msg.edit") }.press(scaleTo = 0.9f) {
                field = field.copy(selection = androidx.compose.ui.text.TextRange(field.text.length))
                runCatching { focus.requestFocus() }
                board?.show()
            }, contentAlignment = Alignment.Center) { Icon(Lucide.pencil, c.mutedForeground, size = 16.dp, stroke = 2f) }
        }
        // As wide as the drawer allows: the group's own margins are taken back.
        Box(Modifier.layout { m, cons -> val by = 20.dp.roundToPx(); val p = m.measure(cons.copy(minWidth = 0, maxWidth = cons.maxWidth + 2 * by)); layout(cons.maxWidth, p.height) { p.place((cons.maxWidth - p.width) / 2, 0) } }) { Group {
            val facts = listOfNotNull(
                t("settings.devices.platform") to own, t("settings.devices.lastUsed") to last, t("settings.devices.signedIn") to app.parley.android.data.Fmt.dayTime(d.optLong("createdAt")),
                d.optString("ip").takeIf { it.isNotEmpty() && it != "null" }?.let { t("settings.devices.address") to it },
            )
            facts.forEachIndexed { i, (label, value) ->
                if (i > 0) Box(Modifier.fillMaxWidth().padding(start = 16.dp).height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Txt(label, P.type.body.copy(fontSize = 15.5.sp), maxLines = 1)
                    Txt(value, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.End, maxLines = 1, modifier = Modifier.weight(1f))
                }
            }
        } }
        if (!d.optBoolean("current")) Button(t("settings.home.signOut"), Modifier.fillMaxWidth(), app.parley.android.ui.components.ButtonKind.Danger) {
            close()
            repo.scope.launch {
                val res = repo.action("removeDevice", JSONArray().put(id).toString())
                if (res?.optBoolean("ok") != true) Toasts.show(failText(res)) else { Toasts.show(t("settings.devices.signedOut")); onChanged() }
            }
        }
    }
}

@Composable
fun DevicesScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    val devices = remember { mutableStateListOf<JSONObject>() }
    var loaded by remember { mutableStateOf(false) }
    suspend fun reload() {
        val arr = repo.action("getDevices", "[]")?.optJSONArray("devices") ?: return
        devices.clear()
        for (k in 0 until arr.length()) devices.add(arr.getJSONObject(k))
        loaded = true
    }
    LaunchedEffect(Unit) { reload() }
    val dateTime = { at: Long -> app.parley.android.data.Fmt.dateTime(at) }
    val clock = { at: Long -> app.parley.android.data.Fmt.clock(at) }
    val others = devices.count { !it.optBoolean("current") }
    SettingsPage(nav, t("settings.section.devices")) {
        val fresh = newSignIn()
        app.parley.android.ui.components.Folds(fresh != null) {
            val s = fresh ?: return@Folds
            app.parley.android.ui.chats.NewSignInCard(s, Modifier, null) { app.parley.android.ui.chats.SignInNotices.seen(s.optString("id")) }
        }
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp).fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Icon(Lucide.qrCode, c.foreground, size = 30.dp, stroke = 1.6f)
            Txt(t("settings.devices.title"), P.type.headline.copy(fontSize = 16.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold)
            Button(t("calls.device.title"), Modifier.fillMaxWidth()) { LinkDevice.open { scope.launch { reload() } } }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.devices.signedIn"))
        Group {
            if (!loaded) app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Rows, 2)
            devices.forEachIndexed { k, d ->
                val seen = d.optLong("lastSeen")
                val last = if (d.optBoolean("current")) t("settings.mode.online").replaceFirstChar { it.titlecase(app.parley.android.data.Fmt.javaLocale) } else if (android.text.format.DateUtils.isToday(seen)) clock(seen) else app.parley.android.data.Fmt.dayTime(seen)
                val rule = c.foreground.copy(alpha = 0.07f)
                Row(
                    Modifier.fillMaxWidth().heightIn(min = 64.dp)
                        .then(if (k == devices.lastIndex) Modifier else Modifier.drawBehind { drawLine(rule, Offset(70.dp.toPx(), size.height - 0.5.dp.toPx()), Offset(size.width, size.height - 0.5.dp.toPx()), 1.dp.toPx()) })
                        .press(scaleTo = 0.99f) { deviceSheet(d, last) { scope.launch { reload() } } }.padding(horizontal = 14.dp, vertical = 11.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    DeviceLogo(d.optString("device"))
                    Column(Modifier.weight(1f)) {
                        Txt(calledOf(d), P.type.bodyMedium.copy(fontSize = 16.sp, lineHeight = 21.sp), maxLines = 1)
                        Txt(if (d.optBoolean("current")) last else t("settings.devices.lastUsed") + ": " + last, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1)
                    }
                    Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.6f), size = 18.dp, stroke = 2f)
                }
            }
        }
        if (others > 0) Group {
            SettingRow(Lucide.logOut, t("settings.devices.signOutAll"), danger = true, chevron = false, last = true) {
                Confirm.show(t("settings.devices.othersTitle"), t("settings.devices.othersBody"), t("settings.devices.othersAction"), danger = true) {
                    scope.launch {
                        val res = repo.action("signOutOtherDevices", "[]")
                        Toasts.show(if (res?.optBoolean("ok") == true) t("settings.devices.othersDone") else failText(res))
                        reload()
                    }
                }
            }
        }
    }
}

/**
 * Settings → Linked devices → Link a new device (device-link.tsx LinkDeviceSheet): a QR code and six digits for two minutes;
 * when the new browser uses them, this asks whether to let it sign in. Closing the sheet takes the code back.
 */
object LinkDevice {
    private const val CODE_MS = 120_000L

    fun open(onLinked: () -> Unit) = Sheets.show(t("calls.device.title")) { close -> Body(close, onLinked) }

    @Composable
    private fun Body(close: () -> Unit, onLinked: () -> Unit) {
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val scope = rememberCoroutineScope()
        val me by repo.me.collectAsStateWithLifecycle()
        // loading, code, asked, allowing, linked, denied, closed, error
        var phase by remember { mutableStateOf("loading") }
        var code by remember { mutableStateOf<JSONObject?>(null) }
        var device by remember { mutableStateOf("") }
        var at by remember { mutableLongStateOf(0L) }
        var why by remember { mutableStateOf("") }
        var round by remember { mutableStateOf(0) }
        val current = remember { mutableStateOf<String?>(null) }
        var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
        LaunchedEffect(Unit) { while (true) { app.parley.android.data.rest(1000); now = System.currentTimeMillis() } }
        LaunchedEffect(round) {
            phase = "loading"
            val res = repo.action("startDeviceLink", "[]")
            if (res?.optBoolean("ok") != true) { why = failText(res); phase = "error"; return@LaunchedEffect }
            current.value = res.optString("id")
            code = res
            phase = "code"
        }
        DisposableEffect(Unit) { onDispose { current.value?.let { id -> repo.scope.launch { repo.action("cancelDeviceLink", JSONArray().put(id).toString()) } } } }
        LaunchedEffect(Unit) {
            repo.linkEvents.collect { e ->
                if (e.optString("id") != current.value) return@collect
                when (e.optString("kind")) {
                    "claimed" -> { device = e.optString("device"); at = e.optLong("at"); phase = "asked" }
                    "linked" -> { current.value = null; device = e.optString("device"); phase = "linked"; onLinked() }
                    else -> when (e.optString("reason")) {
                        "cancelled" -> { why = t("calls.device.stoppedWaiting"); phase = "closed" }
                        "expired" -> { why = t("calls.device.timedOut"); phase = "closed" }
                    }
                }
            }
        }
        // Allowed, but the new browser never came back for its session.
        LaunchedEffect(phase) {
            if (phase != "allowing") return@LaunchedEffect
            val id = current.value
            delay(30_000)
            if (current.value == id && phase == "allowing") { current.value = null; why = t("calls.device.unfinished"); phase = "closed" }
        }
        val decide = { allow: Boolean ->
            val id = current.value
            if (id != null) {
                phase = if (allow) "allowing" else "denied"
                scope.launch {
                    val res = repo.action("decideDeviceLink", JSONArray().put(id).put(allow).toString())
                    if (res?.optBoolean("ok") != true) { current.value = null; why = failText(res); phase = "closed" } else if (!allow) current.value = null
                }
            }
        }
        val again = { round += 1 }
        val cx = code
        val expired = phase == "code" && cx != null && cx.optLong("expiresAt") <= now
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
            when {
                phase == "loading" -> app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Block)
                phase == "code" && cx != null && !expired -> {
                    val qr = cx.optJSONObject("qr")
                    Box(Modifier.align(Alignment.CenterHorizontally).widthIn(max = 232.dp).fillMaxWidth(0.64f).aspectRatio(1f).clip(RoundedCornerShape(22.dp)).background(c.card).padding(6.dp)) {
                        if (qr != null) QrPlate(qr.optInt("size"), qr.optString("cells"))
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Txt(t("calls.device.orTypeHere"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                        CodeCells(cx.optString("code"))
                    }
                    val left = (cx.optLong("expiresAt") - now).coerceIn(0, CODE_MS)
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        val part by animateFloatAsState(left / CODE_MS.toFloat(), tween(1000, easing = LinearEasing), label = "left")
                        Box(Modifier.fillMaxWidth().height(4.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.1f))) {
                            Box(Modifier.fillMaxHeight().fillMaxWidth(part).metal(c, CircleShape, lifted = false))
                        }
                        val sx = Math.ceil(left / 1000.0).toLong()
                        Txt(t("calls.device.expiresIn", "time" to "${sx / 60}:${"%02d".format(sx % 60)}"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(t("calls.device.step1", "action" to t("auth.link.withCode")), t("calls.device.step2"), t("calls.device.step3")).forEachIndexed { i, line ->
                            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                Txt("${i + 1}", P.type.subhead.copy(fontSize = 14.sp, lineHeight = 19.25.sp), weight = FontWeight.SemiBold, modifier = Modifier.width(16.dp))
                                Txt(line, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 19.25.sp), color = c.mutedForeground)
                            }
                        }
                    }
                }
                expired -> Column(Modifier.fillMaxWidth().padding(vertical = 32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Box(Modifier.size(64.dp).glass(c, RoundedCornerShape(22.dp)), contentAlignment = Alignment.Center) { Icon(Lucide.qrCode, c.mutedForeground, size = 28.dp, stroke = 1.5f) }
                    Txt(t("calls.device.expiredTitle"), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
                    Button(t("calls.device.newCode")) { again() }
                }
                phase == "asked" || phase == "allowing" -> Column(Modifier.padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
                    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                        Icon(if (Regex("iPhone|Android").containsMatchIn(device)) Lucide.smartphone else Lucide.laptop, c.foreground, size = 40.dp, stroke = 1.5f)
                        Txt(t("calls.device.ask", "name" to (me?.name ?: "")), P.type.title.copy(fontSize = 19.sp, lineHeight = 26.sp, letterSpacing = (-0.19).sp), weight = FontWeight.SemiBold, align = TextAlign.Center, modifier = Modifier.widthIn(max = 300.dp))
                    }
                    Row(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(18.dp)).padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Txt(deviceName(device), P.type.bodyMedium.copy(fontSize = 15.sp, lineHeight = 20.sp), modifier = Modifier.weight(1f))
                        Txt(t("calls.device.askedAt", "time" to app.parley.android.data.Fmt.clock(at)), P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground)
                    }
                    Txt(t("calls.device.askText", "deny" to t("calls.device.deny")), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 21.9.sp), color = c.mutedForeground)
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(t("calls.device.deny"), Modifier.weight(1f), ButtonKind.Glass, enabled = phase != "allowing") { decide(false) }
                        Button(if (phase == "allowing") t("calls.device.allowing") else t("calls.device.allow"), Modifier.weight(1f), enabled = phase != "allowing") { decide(true) }
                    }
                }
                phase == "linked" -> Outcome(Lucide.check, t("calls.device.linked", "device" to deviceName(device)), null) { Button(t("common.done")) { close() } }
                phase == "denied" -> Outcome(Lucide.shieldX, t("calls.device.refused"), t("calls.device.refusedText", "device" to deviceName(device))) { Button(t("common.done"), kind = ButtonKind.Glass) { close() } }
                else -> Outcome(Lucide.shieldX, if (phase == "error") t("calls.device.makeFailed") else t("calls.device.nothingLinked"), why) {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(t("common.close"), kind = ButtonKind.Glass) { close() }
                        Button(t("calls.device.newCode")) { again() }
                    }
                }
            }
        }
    }

    @Composable
    private fun Outcome(icon: LineIcon, title: String, text: String?, action: @Composable () -> Unit) {
        val c = P.colors
        Column(Modifier.fillMaxWidth().padding(vertical = 32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Icon(icon, c.foreground, size = 36.dp, stroke = 1.6f)
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Txt(title, P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
                if (!text.isNullOrEmpty()) Txt(text, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 22.75.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 4.dp).widthIn(max = 300.dp))
            }
            action()
        }
    }

    /** link-with-code.tsx CodeCells: six glass cells, 56 high, three, a gap of 10, three. */
    @Composable
    private fun CodeCells(code: String) {
        val c = P.colors
        Row(Modifier.fillMaxWidth().widthIn(max = 320.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            for (i in 0 until 6) {
                if (i == 3) Spacer(Modifier.width(10.dp))
                Box(Modifier.weight(1f).height(58.dp).glass(c, CircleShape), contentAlignment = Alignment.Center) {
                    Txt(code.getOrNull(i)?.toString() ?: "", P.type.title.copy(fontSize = 26.sp, lineHeight = 30.sp), weight = FontWeight.SemiBold)
                }
            }
        }
    }

    /** device-link.tsx QrPlate: rounded ink modules on a light plate (dark on light in the dark theme too), finders drawn. */
    @Composable
    private fun QrPlate(size: Int, cells: String) {
        val ink = Color(0xFF1F1D1A)
        Canvas(Modifier.fillMaxWidth().aspectRatio(1f)) {
            val quiet = 3
            val dim = size + quiet * 2
            val u = this.size.width / dim
            drawRoundRect(Color(0xFFFBF8F2), cornerRadius = CornerRadius(2.4f * u))
            fun finder(x: Int, y: Int) = listOf(0 to 0, 1 to 0, 0 to 1).any { (fx, fy) ->
                val ox = if (fx == 1) size - 7 else 0
                val oy = if (fy == 1) size - 7 else 0
                x in ox until ox + 7 && y in oy until oy + 7
            }
            for (y in 0 until size) for (x in 0 until size) {
                if (cells.getOrNull(y * size + x) != '1' || finder(x, y)) continue
                drawRoundRect(ink, Offset((x + quiet + 0.03f) * u, (y + quiet + 0.03f) * u), Size(0.94f * u, 0.94f * u), CornerRadius(0.22f * u))
            }
            for ((fx, fy) in listOf(0 to 0, 1 to 0, 0 to 1)) {
                val ox = (if (fx == 1) size - 7 else 0) + quiet
                val oy = (if (fy == 1) size - 7 else 0) + quiet
                drawRoundRect(ink, Offset((ox + 0.5f) * u, (oy + 0.5f) * u), Size(6 * u, 6 * u), CornerRadius(1.7f * u), style = Stroke(u))
                drawRoundRect(ink, Offset((ox + 2f) * u, (oy + 2f) * u), Size(3 * u, 3 * u), CornerRadius(0.9f * u))
            }
        }
    }
}

// ----- Help (settings.tsx HelpSection) -----

@Composable
fun HelpScreen(nav: Navigator) {
    val c = P.colors
    val context = LocalContext.current
    var open by remember { mutableStateOf<Int?>(null) }
    val web = { path: String -> try { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://parleymessenger.com$path")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) {} }
    SettingsPage(nav, t("settings.section.help")) {
        // A phone has no keyboard to list, so the first group has the one row.
        Group { SettingRow(Lucide.bug, t("chats.feedback.title"), chevron = false, last = true) { app.parley.android.ui.chats.FeedbackSheet.open() } }
        Group {
            SettingRow(Lucide.fileText, t("settings.help.privacy")) { web("/privacy") }
            SettingRow(Lucide.scrollText, t("settings.help.terms"), last = true) { web("/terms") }
        }
        app.parley.android.ui.components.GroupTitle(t("settings.help.questions"))
        Group {
            Column {
                for (i in 1..6) {
                    val shown = open == i - 1
                    // globals.css inset-rows: a 1 px rule at foreground 7% between questions, from the words' start.
                    if (i > 1) Box(Modifier.fillMaxWidth().padding(start = 16.dp).height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    Row(
                        Modifier.fillMaxWidth().heightIn(min = 52.dp).press(scaleTo = 0.99f) { open = if (shown) null else i - 1 }.padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Txt(t("settings.help.q$i"), P.type.bodyMedium.copy(fontSize = 15.sp, lineHeight = 20.6.sp), modifier = Modifier.weight(1f))
                        val turn by animateFloatAsState(if (shown) 180f else 0f, tween(200), label = "turn")
                        Icon(Lucide.chevronDown, c.mutedForeground.copy(alpha = 0.6f), Modifier.graphicsLayer { rotationZ = turn }, size = 18.dp)
                    }
                    app.parley.android.ui.components.Folds(shown) {
                        Txt(t("settings.help.a$i"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 22.75.sp), color = c.mutedForeground, modifier = Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp))
                    }
                }
            }
        }
    }
}
