package app.parley.android.ui.thread

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.SafetyRules
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.settings.Verified
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import uniffi.parley_core.ChatRow
import uniffi.parley_core.MessageRow

// ----- Ask before a private number leaves (send-guard.tsx) -----

/** True when the words were held back and asked about; `go` sends them all the same. The words stay in the box until then. */
internal fun sendGuard(chat: ChatRow?, messages: List<MessageRow>, body: String, go: () -> Unit): Boolean {
    if (!ParleyApp.instance.repo.settings.value.optBoolean("sendGuard", true)) return false
    // A short number reads as a one-time code only where a code is at risk: a request, or a chat where they asked for one.
    val risky = chat?.screen?.isNotEmpty() == true || "codes" in SafetyRules.signals(messages.filter { !it.mine && it.kind == "text" && !it.deleted }.sortedBy { it.createdAt }.takeLast(20).map { it.body })
    val kind = SafetyRules.privateIn(body, risky) ?: return false
    Sheets.show(t("thread.guard.$kind")) { close ->
        val c = P.colors
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(c.danger.copy(alpha = 0.07f)).padding(horizontal = 14.dp, vertical = 12.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Icon(Lucide.shieldAlert, c.danger, Modifier.padding(top = 2.dp), size = 17.dp)
                Txt(t("thread.guard.body"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.foreground.copy(alpha = 0.85f), modifier = Modifier.weight(1f))
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("thread.guard.send"), Modifier.weight(1f), ButtonKind.Glass) { close(); go() }
                Button(t("thread.guard.keep"), Modifier.weight(1f)) { close() }
            }
        }
    }
    return true
}

// ----- Kept on this phone: what was trusted, and which new safety numbers were sent past -----

private object Trust {
    private val prefs get() = ParleyApp.instance.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE)
    val tick = mutableIntStateOf(0)
    fun has(key: String) = prefs.getBoolean(key, false)
    fun put(key: String) { prefs.edit().putBoolean(key, true).apply(); tick.intValue++ }
}

// ----- Hold messages on a new safety number (key-hold.tsx) -----

/** Whether this verified contact's safety number has changed since, with the setting on and nothing checked or sent past yet: the new number, or null. */
@Composable
internal fun heldNumber(other: String?, on: Boolean, changes: Int): String? {
    val tick = Verified.tick.intValue + Trust.tick.intValue
    val held by produceState<String?>(null, other, on, changes, tick) {
        val was = other?.takeIf { on }?.let { Verified.of(it) }
        value = if (other == null || was == null) null else withContext(Dispatchers.IO) { runCatching { ParleyApp.instance.repo.engine.safetyNumber(listOf(other)) }.getOrNull() }
            ?.filter(Char::isDigit)?.takeIf { it.length == 60 && it != was && !Trust.has("released:$other:$it") }
    }
    return held
}

/** In the message box's place while it is held: check the new number, or send anyway. */
@Composable
internal fun KeyHoldPanel(name: String, partner: String, number: String, onCheck: () -> Unit) = Column(
    Modifier.padding(start = 12.dp, end = 12.dp, bottom = 8.dp).fillMaxWidth().glass(P.colors, RoundedCornerShape(24.dp), floating = true).semantics { contentDescription = t("thread.keyHold.panel") }.padding(start = 12.dp, end = 12.dp, top = 14.dp, bottom = 12.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
) {
    Row(Modifier.padding(horizontal = 4.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Badge(Lucide.shieldAlert)
        Column(Modifier.weight(1f)) {
            Txt(t("thread.keyHold.title", "name" to name), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold)
            Txt(t("thread.keyHold.explain", "name" to name), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(top = 2.dp))
        }
    }
    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Button(t("thread.keyHold.check"), Modifier.weight(1f), icon = Lucide.shieldCheck, onClick = onCheck)
        Button(t("thread.keyHold.sendAnyway"), Modifier.weight(1f), ButtonKind.Glass) { Trust.put("released:$partner:$number") }
    }
}

@Composable
private fun Badge(icon: LineIcon) = Box(Modifier.size(36.dp).metal(P.colors, CircleShape, lifted = false), contentAlignment = Alignment.Center) { Icon(icon, P.colors.metalText, size = 16.dp, stroke = 2f) }

// ----- Warn me about scam chats (scam-warning.tsx, thread.tsx risk) -----

internal sealed interface ChatRisk {
    class Scam(val reasons: List<String>) : ChatRisk
    class Copy(val id: String, val name: String) : ChatRisk
    class Takeover(val since: Long) : ChatRisk
}

/** What this chat's card warns about, or null: worked out on this phone from words it has already opened. */
internal fun riskOf(chat: ChatRow, messages: List<MessageRow>, keyChanges: List<Long>): ChatRisk? {
    val repo = ParleyApp.instance.repo
    val other = chat.otherId ?: return null
    if (chat.kind != "direct" || other == repo.me.value?.id || !repo.settings.value.optBoolean("scamShield", true)) return null
    val shared = repo.chats.value.any { it.kind == "group" && other in it.memberIds }
    val raw = runCatching { org.json.JSONObject(chat.rawJson) }.getOrDefault(org.json.JSONObject())
    // A stranger: they wrote first while they weren't a contact (a request now, or one that was said yes to).
    if (!shared && (chat.screen.isNotEmpty() || raw.optString("met") == "request")) {
        val known = repo.chats.value.filter { it.id != chat.id && it.screen.isEmpty() && it.kind in setOf("direct", "group") }
            .flatMap { listOfNotNull(it.otherId) + if (it.kind == "group") it.memberIds else emptyList() }.distinct().filter { it != other && it != repo.me.value?.id }
            .mapNotNull { id -> repo.person(id)?.let { id to it.name } }
        SafetyRules.copiedName(other, repo.person(other)?.name ?: chat.name, known)?.let { return ChatRisk.Copy(it.first, it.second) }
        return SafetyRules.strangerReasons(other, messages.sortedBy { it.createdAt }).takeIf { it.isNotEmpty() }?.let { ChatRisk.Scam(it) }
    }
    val last = keyChanges.maxOrNull() ?: return null
    if (System.currentTimeMillis() - last > SafetyRules.TAKEOVER_MS) return null
    val asks = SafetyRules.signals(messages.filter { it.senderId == other && !it.deleted && it.kind == "text" && it.createdAt >= last }.map { it.body })
    return if (asks.any { it in setOf("money", "pay", "codes", "app", "screen", "moneyRequest") }) ChatRisk.Takeover(last) else null
}

/** A card of its own under the header: what they did, and the ways out that fit it. */
@Composable
internal fun ScamWarning(nav: Navigator, chat: ChatRow, risk: ChatRisk, onHeight: (Int) -> Unit, modifier: Modifier = Modifier) {
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { onHeight(0) } }
    val repo = ParleyApp.instance.repo
    val other = chat.otherId ?: return
    @Suppress("UNUSED_VARIABLE") val tick = Trust.tick.intValue
    val key = "trusted:${chat.id}" + if (risk is ChatRisk.Takeover) ":${risk.since}" else ""
    if (remember(key, tick) { Trust.has(key) }) return androidx.compose.runtime.LaunchedEffect(key) { onHeight(0) }
    val c = P.colors
    val name = repo.person(other)?.name ?: chat.name
    val first = name.substringBefore(' ').ifEmpty { name }
    val newNumber = risk is ChatRisk.Scam && "newNumber" in risk.reasons
    val reasons = if (risk is ChatRisk.Scam) risk.reasons.filter { it != "newNumber" }.take(3) else emptyList()
    val title = when (risk) {
        is ChatRisk.Copy -> t("thread.scam.copyTitle", "name" to risk.name)
        is ChatRisk.Takeover -> t("thread.scam.takeoverTitle", "name" to first)
        is ChatRisk.Scam -> t(if (newNumber) "thread.scam.newNumberTitle" else "thread.scam.title")
    }
    val body = when (risk) {
        is ChatRisk.Copy -> t("thread.scam.copyBody", "name" to risk.name)
        is ChatRisk.Takeover -> t("thread.scam.takeoverBody")
        is ChatRisk.Scam -> t(if (newNumber) "thread.scam.newNumberBody" else "thread.scam.tip")
    }
    Column(modifier.padding(horizontal = 12.dp).fillMaxWidth().onSizeChanged { onHeight(it.height) }.glass(c, RoundedCornerShape(22.dp), floating = true).semantics { contentDescription = title }.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(Modifier.padding(bottom = 4.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Badge(if (risk is ChatRisk.Copy) Lucide.userX else Lucide.shieldAlert)
            Column(Modifier.weight(1f)) {
                Txt(title, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 19.sp), weight = FontWeight.SemiBold)
                reasons.forEach { r ->
                    Row(Modifier.padding(top = 3.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(Modifier.offset(y = 7.dp).size(5.dp).clip(CircleShape).background(c.danger))
                        Txt(t("thread.scam.reason.$r"), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 18.5.sp))
                    }
                }
                Txt(body, P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 18.5.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 4.dp))
            }
        }
        val half = Modifier.fillMaxWidth()
        when (risk) {
            is ChatRisk.Takeover -> {
                Button(t("thread.scam.call", "name" to first), half) { app.parley.android.calls.CallPermissions.ask(false) { ok -> if (ok) app.parley.android.calls.Calls.start(other, false) } }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(t("thread.scam.checkNumber"), Modifier.weight(1f), ButtonKind.Glass) { nav.push(Route.SafetyNumber(other)) }
                    Button(t("thread.scam.itsThem"), Modifier.weight(1f), ButtonKind.Ghost) { Trust.put(key) }
                }
            }
            else -> {
                if (risk is ChatRisk.Copy) Button(t("thread.scam.copyOpen", "name" to risk.name.substringBefore(' ').ifEmpty { risk.name }), half) { repo.scope.launch { runCatching { nav.toThread(repo.engine.openDirect(risk.id)) } } }
                // While they are still a request, Block and Report are at the foot of the chat already.
                if (chat.screen.isEmpty()) Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(t("thread.scam.block"), Modifier.weight(1f), ButtonKind.Glass) { repo.scope.launch { repo.block(other, true) } }
                    Button(t("thread.scam.report"), Modifier.weight(1f), ButtonKind.Glass) { nav.push(Route.Report(chat.id)) }
                }
                Button(t("thread.scam.trust"), half, ButtonKind.Ghost) { Trust.put(key) }
            }
        }
    }
}
