package app.parley.android.ui.chats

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
    res == null -> "Couldn't check that. Check your connection."
    res.optBoolean("ok") -> null
    else -> res.optString("error").ifBlank { "That PIN didn't work." }
}

/**
 * A PIN pad as the phone's own lock screen has it: dots for the digits typed, big round keys, and no keyboard. 4 to 6 digits;
 * OK sends them. A wrong PIN shakes the dots and says why.
 */
@Composable
fun PinPad(title: String, sub: String, error: String?, busy: Boolean, onSubmit: (String) -> Unit) {
    val c = P.colors
    var pin by remember { mutableStateOf("") }
    val shake = remember { Animatable(0f) }
    val feel = LocalHapticFeedback.current
    LaunchedEffect(error) {
        if (error != null) {
            pin = ""
            feel.performHapticFeedback(HapticFeedbackType.LongPress)
            for (x in listOf(18f, -14f, 10f, -6f, 0f)) shake.animateTo(x, spring(stiffness = 3000f))
        }
    }
    Column(Modifier.fillMaxSize().navigationBarsPadding().padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(Modifier.height(28.dp))
        Box(Modifier.size(56.dp).clip(CircleShape).background(c.card), contentAlignment = Alignment.Center) { Icon(Lucide.lockKeyhole, c.foreground, size = 26.dp) }
        Spacer(Modifier.height(16.dp))
        Txt(title, P.type.title, align = TextAlign.Center)
        Spacer(Modifier.height(6.dp))
        Txt(error ?: sub, P.type.subhead, color = if (error != null) c.destructive else c.mutedForeground, align = TextAlign.Center, modifier = Modifier.height(44.dp))
        Spacer(Modifier.height(10.dp))
        Row(Modifier.offset { IntOffset(shake.value.roundToInt(), 0) }.semantics { contentDescription = "${pin.length} digits" }, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            repeat(maxOf(4, pin.length)) { k ->
                Box(Modifier.size(14.dp).clip(CircleShape).then(if (k < pin.length) Modifier.background(c.foreground) else Modifier.border(1.5.dp, c.mutedForeground, CircleShape)))
            }
        }
        Spacer(Modifier.weight(1f))
        val keys = listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "ok", "0", "del")
        Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
            keys.chunked(3).forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(26.dp)) {
                    row.forEach { k ->
                        when (k) {
                            "ok" -> Key(enabled = pin.length >= 4 && !busy, label = "OK", busy = busy) { onSubmit(pin) }
                            "del" -> Key(enabled = pin.isNotEmpty() && !busy, icon = true, label = "Delete") { pin = pin.dropLast(1) }
                            else -> Key(enabled = pin.length < 6 && !busy, label = k) { pin += k }
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(24.dp))
    }
}

@Composable
private fun Key(enabled: Boolean, label: String, icon: Boolean = false, busy: Boolean = false, onClick: () -> Unit) {
    val c = P.colors
    val digit = label.length == 1
    Box(
        Modifier
            .size(76.dp)
            .clip(CircleShape)
            .background(if (digit) c.card else c.background)
            .semantics { contentDescription = label }
            .press(enabled = enabled, scaleTo = 0.9f, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        when {
            busy && label == "OK" -> Spinner(c.foreground)
            icon -> Icon(Lucide.delete, if (enabled) c.foreground else c.mutedForeground.copy(alpha = 0.4f), size = 26.dp)
            digit -> Txt(label, P.type.title.copy(fontSize = 30.sp), color = c.foreground)
            else -> Txt(label, P.type.headline, color = if (enabled) c.foreground else c.mutedForeground.copy(alpha = 0.4f))
        }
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
    Column(Modifier.fillMaxSize().background(P.colors.background)) {
        BackHeader(if (open) "Locked chats" else "", onBack = { nav.pop() })
        if (!open) {
            PinPad("Locked chats", "Enter your chat lock PIN.", error, busy) { pin ->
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
                items(locked, key = { it.id }) { chat -> ChatRowItem(chat, typing[chat.id].orEmpty(), onHold = {}) { nav.push(Route.Thread(chat.id)) } }
                item(key = "foot") {
                    Txt(
                        "Locked chats stay off your chat list, and their alerts don't say who wrote or what. Unlock one from its info.",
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
            if (res?.optBoolean("ok") == true) done("Chat locked. Find it in Locked chats.") else error = pinError(res)
        }
    }
    Column(Modifier.fillMaxSize().background(P.colors.background)) {
        BackHeader("", onBack = { nav.pop() })
        when {
            hasPin == null || (lock && hasPin == true) -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                if (error != null) Txt(error!!, P.type.callout, color = P.colors.destructive, align = TextAlign.Center, modifier = Modifier.padding(32.dp)) else Spinner(P.colors.foreground)
            }
            lock && first == null -> PinPad("Choose a PIN", "4 to 6 digits. One PIN opens every locked chat.", error, busy) { pin ->
                error = null
                first = pin
            }
            lock -> PinPad("Enter it again", "The same PIN, once more.", error, busy) { pin ->
                if (pin != first) {
                    first = null
                    error = "Those PINs don't match. Choose your PIN again."
                    return@PinPad
                }
                busy = true
                scope.launch {
                    val res = repo.action("lockChat", JSONArray().put(chatId).put(pin).toString())
                    busy = false
                    if (res?.optBoolean("ok") == true) done("Chat locked. Find it in Locked chats.") else error = pinError(res)
                }
            }
            else -> PinPad("Unlock chat", "Enter your chat lock PIN.", error, busy) { pin ->
                busy = true
                error = null
                scope.launch {
                    val res = repo.action("unlockChat", JSONArray().put(chatId).put(pin).toString())
                    busy = false
                    val e = pinError(res)
                    if (e == null) done("Chat unlocked.") else error = e
                }
            }
        }
    }
}
