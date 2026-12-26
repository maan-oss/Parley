package app.parley.android.ui.chats

import app.parley.android.ui.components.ground
import app.parley.android.ui.components.moves
import app.parley.android.ui.components.metal
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import app.parley.android.data.t
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.components.BackHeader
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.roundToInt

/** What the server said to a PIN: null when it was right, otherwise the words to show (wrong, wait, not set). */
private fun pinError(res: JSONObject?): String? = when {
    res == null -> t("info.native.changeFailed")
    res.optBoolean("ok") -> null
    else -> app.parley.android.ui.settings.failText(res)
}

/** A PIN on a page of its own: the lock's mark, then the app lock's own keys (AppLockPin.kt). [digits]: six for a new one. */
@Composable
fun PinPad(title: String, error: String?, busy: Boolean, digits: Int = 0, submitLabel: String = t("common.next"), onSubmit: (String) -> Unit) {
    val c = P.colors
    Column(Modifier.fillMaxSize().navigationBarsPadding().verticalScroll(rememberScrollState()).padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(Modifier.height(20.dp))
        Box(Modifier.size(56.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.lockKeyhole, c.metalText, size = 25.dp) }
        Spacer(Modifier.height(18.dp))
        app.parley.android.ui.settings.PinKeys(title, error, busy, submitLabel, big = true, digits = digits) { pin ->
            onSubmit(pin)
        }
        Spacer(Modifier.height(24.dp))
    }
}

/** Locked chats: the PIN first, every time; then the chats, each opening as any chat does. */
@Composable
fun LockedChatsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val chats by repo.chats.collectAsStateWithLifecycle()
    val typing by repo.typing.collectAsStateWithLifecycle()
    var open by rememberSaveable { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxSize().ground(P.colors)) {
        BackHeader(if (open) t("chats.locked") else "", onBack = { nav.pop() })
        if (!open) {
            PinPad(t("info.pin.enter"), error, busy, submitLabel = t("info.lock.unlock")) { pin ->
                busy = true
                error = null
                scope.launch {
                    val res = repo.action("openLockedChats", JSONArray().put(pin).toString())
                    busy = false
                    val e = pinError(res)
                    if (e == null) open = true else error = e
                }
            }
        } else {
            val locked = chats.filter { it.locked }
            LazyColumn(Modifier.fillMaxSize()) {
                items(locked, key = { it.id }) { chat -> androidx.compose.foundation.layout.Column(moves()) { ChatRowItem(chat, typing[chat.id].orEmpty(), onHold = {}) { nav.push(Route.Thread(chat.id)) } } }
                item(key = "foot") {
                    Txt(
                        t("info.native.lockedAbout"),
                        P.type.footnote,
                        color = P.colors.mutedForeground,
                        align = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 32.dp, vertical = 20.dp),
                    )
                }
            }
        }
    }
}

/**
 * Locks or unlocks one chat. Locking with no PIN yet asks for a new one twice; with a PIN already set it locks at once.
 * Unlocking asks for the PIN.
 */
@Composable
fun LockChatScreen(nav: Navigator, chatId: String, lock: Boolean) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var hasPin by remember { mutableStateOf<Boolean?>(null) }
    var first by remember { mutableStateOf<String?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { hasPin = repo.action("chatLockStatus", "[]")?.optBoolean("hasPin") }
    val done = { what: String ->
        Toasts.show(what)
        nav.pop()
    }
    LaunchedEffect(hasPin) {
        // A PIN is set already: locking needs nothing more.
        if (lock && hasPin == true) {
            busy = true
            val res = repo.action("lockChat", JSONArray().put(chatId).toString())
            busy = false
            if (res?.optBoolean("ok") == true) done(t("info.lock.done")) else error = pinError(res)
        }
    }
    Column(Modifier.fillMaxSize().ground(P.colors)) {
        BackHeader("", onBack = { nav.pop() })
        when {
            hasPin == null || (lock && hasPin == true) -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                if (error != null) Txt(error!!, P.type.callout, color = P.colors.destructive, align = TextAlign.Center, modifier = Modifier.padding(32.dp)) else Spinner(P.colors.foreground)
            }
            lock && first == null -> PinPad(t("info.lock.choose"), error, busy, digits = 6) { pin ->
                error = null
                if (app.parley.android.data.PasswordRule.easyPin(pin)) error = t("errors.pin.easy") else first = pin
            }
            lock -> PinPad(t("settings.appLock.again"), error, busy, digits = 6, submitLabel = t("info.lock.lockAction")) { pin ->
                if (pin != first) {
                    first = null
                    error = t("errors.pin.mismatch")
                    return@PinPad
                }
                busy = true
                scope.launch {
                    val res = repo.action("lockChat", JSONArray().put(chatId).put(pin).toString())
                    busy = false
                    if (res?.optBoolean("ok") == true) done(t("info.lock.done")) else error = pinError(res)
                }
            }
            else -> PinPad(t("info.pin.enter"), error, busy, submitLabel = t("info.lock.unlockAction")) { pin ->
                busy = true
                error = null
                scope.launch {
                    val res = repo.action("unlockChat", JSONArray().put(chatId).put(pin).toString())
                    busy = false
                    val e = pinError(res)
                    if (e == null) done(t("info.lock.unlocked")) else error = e
                }
            }
        }
    }
}
