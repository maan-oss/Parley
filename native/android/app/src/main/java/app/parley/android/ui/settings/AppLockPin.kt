package app.parley.android.ui.settings

import app.parley.android.ui.components.ground
import android.app.Activity
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.AppLock
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlin.math.roundToInt

// The app lock (app-lock.tsx): its settings, the PIN typed in steps on keys of its own, and the cover while it is locked.

/** One step of a PIN: its key, what it asks, the earlier step it must match, and how many digits it has (0: an older PIN, four to six). */
internal class PinStep(val key: String, val title: String, val confirms: String? = null, val digits: Int = 0)

/**
 * chat-sheets.tsx PinFlow: the dots for the digits typed, the error under them, and big round keys; no keyboard comes up. The button
 * comes with the last digit ([digits]: six for a new PIN; 0 when it isn't known, and then from the fourth). [send]: the last digit
 * sends it by itself, for a PIN that only opens something.
 */
@Composable
internal fun PinKeys(title: String, error: String?, busy: Boolean, submitLabel: String, big: Boolean = false, digits: Int = 0, send: Boolean = false, onSubmit: (String) -> Unit) {
    val c = P.colors
    var pin by remember(title) { mutableStateOf("") }
    val shake = remember { Animatable(0f) }
    val feel = LocalHapticFeedback.current
    val ready = if (digits > 0) pin.length == digits else pin.length >= 4
    LaunchedEffect(error) {
        if (error != null) {
            pin = ""
            feel.performHapticFeedback(HapticFeedbackType.LongPress)
            for (x in listOf(18f, -14f, 10f, -6f, 0f)) shake.animateTo(x, spring(stiffness = 3000f))
        }
    }
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        Txt(title, if (big) P.type.largeTitle.copy(fontSize = 28.sp, lineHeight = 34.sp, letterSpacing = (-0.56).sp) else P.type.headline.copy(fontSize = 18.sp), weight = if (big) null else FontWeight.SemiBold, align = TextAlign.Center)
        Spacer(Modifier.height(18.dp))
        Row(Modifier.offset { IntOffset(shake.value.roundToInt(), 0) }.semantics { contentDescription = t("info.native.digits", "count" to pin.length) }, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            repeat(if (digits > 0) digits else maxOf(4, pin.length)) { k ->
                val full by androidx.compose.animation.core.animateFloatAsState(if (k < pin.length) 1f else 0f, spring(dampingRatio = 0.55f, stiffness = 700f), label = "dot")
                Box(Modifier.size(14.dp).border(1.5.dp, c.mutedForeground.copy(alpha = 0.6f), CircleShape), contentAlignment = Alignment.Center) {
                    Box(Modifier.size(14.dp).graphicsLayer { scaleX = full; scaleY = full }.clip(CircleShape).background(c.foreground))
                }
            }
        }
        Box(Modifier.height(40.dp).semantics { liveRegion = LiveRegionMode.Polite }, contentAlignment = Alignment.Center) {
            if (error != null) Txt(error, P.type.subhead.copy(fontSize = 13.5.sp), color = c.danger, align = TextAlign.Center)
        }
        val keys = listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del")
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            keys.chunked(3).forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                    row.forEach { k ->
                        if (k.isEmpty()) { Spacer(Modifier.size(72.dp)); return@forEach }
                        val most = if (digits > 0) digits else 6
                        val enabled = !busy && if (k == "del") pin.isNotEmpty() else (most > pin.length)
                        Box(
                            Modifier.size(72.dp)
                                .semantics { contentDescription = if (k == "del") t("common.delete") else k }
                                .press(enabled = enabled, scaleTo = 0.9f) {
                                    if (k == "del") pin = pin.dropLast(1)
                                    else { pin += k; if (send && digits > 0 && pin.length == digits) onSubmit(pin) }
                                }
                                .then(if (k == "del") Modifier else Modifier.glass(c, CircleShape)),
                            contentAlignment = Alignment.Center,
                        ) {
                            if (k == "del") Icon(Lucide.delete, if (enabled) c.foreground else c.mutedForeground.copy(alpha = 0.4f), size = 26.dp)
                            else Txt(k, P.type.title.copy(fontSize = 30.sp), color = c.foreground)
                        }
                    }
                }
            }
        }
        // Its room is kept while it isn't there, so the keys never move.
        if (!(send && digits > 0)) Box(Modifier.padding(top = 20.dp).widthIn(max = 320.dp).fillMaxWidth().height(56.dp)) {
            androidx.compose.animation.AnimatedVisibility(ready || busy, enter = fadeIn(androidx.compose.animation.core.tween(200)) + androidx.compose.animation.scaleIn(spring(dampingRatio = 0.7f, stiffness = 500f), 0.9f), exit = fadeOut(androidx.compose.animation.core.tween(120)) + androidx.compose.animation.scaleOut(targetScale = 0.95f)) {
                app.parley.android.ui.auth.MainButton(submitLabel, busy = busy) { if (ready) onSubmit(pin) }
            }
        }
    }
}

/** chat-sheets.tsx PinSheet: the steps one after another in a drawer; the last sends them all. */
internal fun pinSheet(title: String, steps: List<PinStep>, submitLabel: String, onSubmit: (Map<String, String>) -> String?, onDone: () -> Unit) {
    Sheets.show(title) { close ->
        var at by remember { mutableStateOf(0) }
        var got by remember { mutableStateOf(mapOf<String, String>()) }
        var error by remember { mutableStateOf<String?>(null) }
        var busy by remember { mutableStateOf(false) }
        Box(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 28.dp), contentAlignment = Alignment.Center) {
            val step = steps[at]
            PinKeys(step.title, error, busy, if (at == steps.lastIndex) submitLabel else t("common.next"), digits = step.digits, send = steps.size == 1) { pin ->
                error = null
                // The PINs tried first (123456, 000000) are turned down as they are chosen, not after they are typed again.
                if (steps.any { it.confirms == step.key } && app.parley.android.data.PasswordRule.easyPin(pin)) { error = t("errors.pin.easy"); return@PinKeys }
                val confirms = step.confirms
                if (confirms != null && got[confirms] != pin) {
                    // A mismatch starts the choice again.
                    error = t("errors.pin.mismatch"); got = emptyMap(); at = steps.indexOfFirst { it.key == confirms }.coerceAtLeast(0)
                    return@PinKeys
                }
                val next = got + (step.key to pin)
                if (at < steps.lastIndex) { got = next; at += 1; return@PinKeys }
                busy = true
                val problem = onSubmit(next)
                busy = false
                if (problem != null) { error = problem; got = emptyMap(); at = 0 } else { close(); onDone() }
            }
        }
    }
}

/** What turns the lock on, changes it and turns it off (app-lock.tsx AppLockSettings), for Privacy and Safety's check-up. */
internal class LockDoes(val turn: (Boolean) -> Unit, val face: (Boolean) -> Unit, val changePin: () -> Unit, val biometric: (Boolean) -> Unit, val canBiometric: Boolean)

@Composable
internal fun lockDoes(): LockDoes {
    val context = LocalContext.current
    val activity = context as? Activity
    val lock = AppLock
    val canBiometric = lock.possible(context)
    val faceOnDevice = {
        activity?.let { a -> lock.confirm(a) { ok -> if (ok) { lock.setFace(context); Toasts.show(t("settings.appLock.on")) } } }
        Unit
    }
    val setPin = { toPin: Boolean ->
        pinSheet(
            if (toPin) t("settings.appLock.change") else t("settings.appLock.setTitle"),
            listOf(PinStep("pin", t("settings.appLock.newPin"), digits = 6), PinStep("again", t("settings.appLock.again"), confirms = "pin", digits = 6)),
            if (toPin) t("common.done") else t("settings.appLock.turnOn"),
            onSubmit = { v -> lock.setPin(context, v["pin"] ?: "") },
            onDone = { Toasts.show(t("settings.appLock.on")) },
        )
    }
    val turnOff = {
        if (lock.hasPin) pinSheet(t("settings.appLock.turnOff"), listOf(PinStep("pin", t("info.pin.enter"), digits = lock.digits)), t("settings.appLock.turnOff"),
            onSubmit = { v -> lock.checkPin(context, v["pin"] ?: "") ?: run { lock.turnOff(context); null } },
            onDone = { Toasts.show(t("settings.appLock.off")) })
        // A face lock: the phone's own lock says it is them.
        else activity?.let { a -> lock.confirm(a) { ok -> if (ok) { lock.turnOff(context); Toasts.show(t("settings.appLock.off")) } } }
        Unit
    }
    return LockDoes(
        turn = { v -> if (v) { if (canBiometric) faceOnDevice() else setPin(false) } else turnOff() },
        face = { v -> if (v) { if (canBiometric) faceOnDevice() } else setPin(true) },
        changePin = {
            pinSheet(t("settings.appLock.change"), listOf(PinStep("current", t("settings.appLock.currentPin"), digits = lock.digits), PinStep("next", t("settings.appLock.newPin"), digits = 6), PinStep("again", t("settings.appLock.again"), confirms = "next", digits = 6)),
                t("settings.appLock.change"),
                onSubmit = { v -> lock.checkPin(context, v["current"] ?: "") ?: lock.setPin(context, v["next"] ?: "") },
                onDone = { Toasts.show(t("settings.appLock.changed")) })
        },
        // Turning it on asks for the face or fingerprint once, so it's known to work before it's relied on.
        biometric = { v -> if (!v) lock.setBiometric(context, false) else activity?.let { a -> lock.confirm(a) { ok -> if (ok) lock.setBiometric(context, true) } } },
        canBiometric = canBiometric,
    )
}

/**
 * app-lock.tsx AppLockSettings: on or off, face unlock (the phone's own lock) or a PIN, and how long Parley may be away.
 * [optionsOnly]: under Safety's check-up, which has the switch already: only what the lock offers, and nothing while it is off.
 */
@Composable
internal fun AppLockGroup(optionsOnly: Boolean = false) {
    val context = LocalContext.current
    val lock = AppLock
    val does = lockDoes()
    app.parley.android.ui.components.Folds(!optionsOnly || lock.enabled) {
        Column {
            app.parley.android.ui.components.GroupTitle(t("settings.appLock.title"))
            Group {
                if (!optionsOnly) ToggleRow(t("settings.appLock.title"), on = lock.enabled, icon = Lucide.shieldCheck, last = !lock.enabled) { does.turn(it) }
                app.parley.android.ui.components.Folds(lock.enabled) {
                    Column {
                        ToggleRow(t("settings.appLock.faceTitle"), on = lock.method == "face", icon = Lucide.scanFace, enabled = does.canBiometric || lock.method == "face") { does.face(it) }
                        if (lock.hasPin) SettingRow(Lucide.keyRound, t("settings.appLock.change"), chevron = false) { does.changePin() }
                        if (lock.method == "pin" && does.canBiometric) ToggleRow(t("settings.appLock.biometric"), on = lock.biometric, icon = Lucide.fingerprint) { does.biometric(it) }
                        SettingRow(Lucide.timer, t("settings.appLock.after"), sub = AppLock.label(lock.after), chevron = false, last = true) {
                            val list = AppLock.AFTER
                            lock.setAfter(context, list[(list.indexOf(lock.after).coerceAtLeast(0) + 1) % list.size])
                        }
                    }
                }
            }
        }
    }
}

/** The lock on a page of its own, for a link to it. */
@Composable
fun AppLockScreen(nav: Navigator) = SettingsPage(nav, t("settings.appLock.title")) { AppLockGroup() }

/** app-lock.tsx LockScreen: whose Parley is locked, then the PIN on its own keys, or the phone's own lock. */
@Composable
fun AppLockCover() {
    val c = P.colors
    val context = LocalContext.current
    val activity = context as? Activity
    val me by ParleyApp.instance.repo.me.collectAsStateWithLifecycle()
    var error by remember { mutableStateOf<String?>(null) }
    val lifecycle = androidx.lifecycle.compose.LocalLifecycleOwner.current.lifecycle
    val resumed by lifecycle.currentStateFlow.collectAsStateWithLifecycle()
    // The phone's own lock is asked as soon as Parley is in front: for a face lock, and for a PIN with fingerprint or face on.
    LaunchedEffect(resumed) {
        if (resumed.isAtLeast(androidx.lifecycle.Lifecycle.State.RESUMED) && (AppLock.method == "face" || AppLock.biometric)) activity?.let { AppLock.ask(it) }
    }
    androidx.activity.compose.BackHandler { activity?.moveTaskToBack(true) }
    // Another app's window over this one could watch the PIN go in, or put its own keys in the way: none is let show here.
    androidx.compose.runtime.DisposableEffect(activity) {
        if (android.os.Build.VERSION.SDK_INT >= 31) runCatching { activity?.window?.setHideOverlayWindows(true) }
        onDispose { if (android.os.Build.VERSION.SDK_INT >= 31) runCatching { activity?.window?.setHideOverlayWindows(false) } }
    }
    Column(
        Modifier.fillMaxSize().ground(c).clickable(interactionSource = null, indication = null) {}.statusBarsPadding().navigationBarsPadding().padding(horizontal = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.height(48.dp))
        Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 76.dp)
        Spacer(Modifier.height(24.dp))
        if (AppLock.method == "pin") {
            PinKeys(t("settings.appLock.enter"), error, false, t("settings.appLock.unlock"), big = true, digits = AppLock.digits, send = true) { pin ->
                error = AppLock.checkPin(context, pin)
                if (error == null) AppLock.unlock()
            }
            if (AppLock.biometric) Button(t("settings.appLock.useBiometric"), Modifier.padding(top = 12.dp).widthIn(max = 320.dp).fillMaxWidth(), ButtonKind.Ghost, icon = Lucide.fingerprint) { activity?.let { AppLock.ask(it) } }
        } else {
            Txt(t("settings.appLock.lockedTitle"), P.type.largeTitle.copy(fontSize = 24.sp, lineHeight = 30.sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
            Spacer(Modifier.weight(1f))
            Button(t("settings.appLock.unlock"), Modifier.widthIn(max = 320.dp).fillMaxWidth().height(52.dp), icon = Lucide.scanFace) { activity?.let { AppLock.ask(it) } }
            Spacer(Modifier.height(32.dp))
        }
    }
}
