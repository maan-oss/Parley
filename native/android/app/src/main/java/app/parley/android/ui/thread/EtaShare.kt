package app.parley.android.ui.thread

import android.content.Context
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Where
import app.parley.android.data.t
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import app.parley.android.ui.components.glass
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.MessageRow

// "How far away are you?" (components/parley/eta-share.tsx): Share ETA comes up under the message. Tapped, it opens into the card they
// would get, seen only here, with one key to share it until you arrive. The words are read on this phone only, and nothing goes to
// anyone before that key.

/** Words that ask how long someone still needs, in the languages people write to each other in here (lib/how-far.ts, the same list). */
private val ASKS = listOf(
    Regex("""\bhow far(?: away)?\s*(?:are|r|you|u|off|out)\b""", RegexOption.IGNORE_CASE),
    Regex("""\bwhere\s*(?:(?:are|r)\s*(?:you|u)|(?:you|u)\s*at|(?:you|u))\b(?!\s+(?:guys\s+|all\s+)?(?:from|going|working|living|staying|headed))""", RegexOption.IGNORE_CASE),
    Regex("""\bwya\b|\bwru\b|\beta\s*\?|\b(?:what'?s|whats|what is) (?:your|ur) eta\b""", RegexOption.IGNORE_CASE),
    Regex("""\bhow long (?:till|til|until|before|'?ll|will)\b.*\b(?:you|u|here|there)\b""", RegexOption.IGNORE_CASE),
    Regex("""\b(?:are|r) (?:you|u) (?:close|near|nearby|almost here|on (?:your|ur|the) way)\b""", RegexOption.IGNORE_CASE),
    Regex("""\bwhen (?:will|are|do|r) (?:you|u)\b.*\b(?:here|there|arriv\w*|get(?:ting)? here)\b""", RegexOption.IGNORE_CASE),
    // Hindi and Gujarati, in either script and as they are typed in Latin letters.
    Regex("""\bkah?a+n?\s+(?:ho|hai|h|pahun?ch\w*|tak)\b|\bkitn[aei]\s+(?:der|time|door|dur|minute)\b|कहाँ|कहां|कितनी देर|कितना समय|कितनी दूर""", RegexOption.IGNORE_CASE),
    Regex("""\bk[iy]?a+[ny]?\s+(?:che|cho|chhe|chho|pahoch\w*)\b|\bketl[iu]\s+(?:var|vaar|dur|time)\b|ક્યાં|કેટલી વાર|કેટલે""", RegexOption.IGNORE_CASE),
    Regex("""d[oó]nde (?:est[aá]s|vas|andas|vienes)|cu[aá]nto te (?:falta|queda)|por d[oó]nde vas""", RegexOption.IGNORE_CASE),
    Regex("""onde (?:voc[eê]|vc|c[eê]|tu)? ?(?:est[aá]s?|t[aá]|anda)\b|cad[eê] (?:voc[eê]|vc)|(?:falta|demora) muito|quanto (?:tempo )?falta""", RegexOption.IGNORE_CASE),
    Regex("""(?:t'?es|tu es|vous [eê]tes) o[uù]|o[uù] (?:es[- ]tu|[eê]tes[- ]vous|t'?es)|tu arrives quand|t'?es loin|dans combien de temps""", RegexOption.IGNORE_CASE),
    Regex("""wo bist du|wo seid ihr|wie weit bist du|wann bist du (?:da|hier)|wie lange (?:brauchst|noch)""", RegexOption.IGNORE_CASE),
    Regex("""dove sei|quanto (?:ti )?manca|a che punto sei|waar ben je|hoe ver ben je|hoe lang nog|gdzie jeste[sś]|daleko jeste[sś]""", RegexOption.IGNORE_CASE),
    Regex("""neredesin|nerdesin|ne kadar kald[ıi]|di ?mana|sampai mana|masih lama|(?:bạn|em|anh|chị) (?:đang )?ở đâu|bao lâu nữa|nasaan ka|malayo ka pa""", RegexOption.IGNORE_CASE),
    Regex("""где ты|ты где|скоро будешь|далеко ещ[её]|де ти|ти де""", RegexOption.IGNORE_CASE),
    Regex("""(?:وين|فين|أين|اين) ?(?:انت|أنت|إنت|وصلت|صرت)|كم باقي|باقي كم|کہاں ہو|کتنی دیر|کجایی|چقدر مونده"""),
    Regex("""到哪|在哪|还有多久|還有多久|多久到|几点到|幾點到|今どこ|どこにいる|あとどのくらい|あとどれくらい|何分で着|어디야|어디쯤|언제 도착|얼마나 걸려|ถึงไหน|อยู่ไหน|อยู่ที่ไหน|อีกนานไหม"""),
)

internal fun asksHowFar(text: String): Boolean = text.trim().let { w -> w.length > 2 && w.length < 90 && ASKS.any { it.containsMatchIn(w) } }

/** Names of places in a message's words (lib/place-names.ts): after "at", "to", "near" or "from", one to four words starting with a capital. */
private val NOT_PLACE = Regex("^(?:I|Me|You|Him|Her|Us|Them|It|Home|Work|Night|Noon|Midnight|Lunch|Dinner|Breakfast|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Least|Last|First|All|Once|The)$")
private val PLACE = Regex("\\b(?:at|to|near|from)\\s+(?:the\\s+)?((?:[A-Z][\\p{L}'’&.-]+)(?:\\s+(?:[A-Z][\\p{L}'’&.-]+|&|of|on|the)){0,3})")
internal fun placeNamedIn(text: String): String? = PLACE.findAll(text).mapNotNull { m ->
    val name = m.groupValues[1].replace(Regex("\\s+(?:&|of|on|the)$"), "").removeSuffix(".").trim()
    name.takeIf { it.length >= 3 && !NOT_PLACE.matches(it) }
}.lastOrNull()

/** Where they are meeting, from the chat's own last words: the newest place sent as a pin, or named, which is then looked up. */
internal fun meetingPlace(messages: List<MessageRow>, now: Long): Pair<Spot?, String>? {
    for (m in messages.asReversed().take(40)) {
        if (now - m.createdAt > 86_400_000L) return null
        if (m.deleted || m.waiting) continue
        if (m.kind == "location") {
            val i = runCatching { JSONObject(m.metaJson) }.getOrNull() ?: continue
            if (i.has("live") || i.has("arrived") || !i.has("lat") || !i.has("lng")) continue
            val place = i.optString("place")
            return Spot(i.optDouble("lat"), i.optDouble("lng"), if (place == "My current location") "" else place, "") to place
        }
        if (m.kind == "text") placeNamedIn(m.body)?.let { return null to it }
    }
    return null
}

/**
 * Roughly how long the way there takes, from the distance as the crow flies, and whether by car: there is no road map to ask, and asking
 * a company for a route would tell it where someone is.
 */
internal fun roughWay(meters: Double): Pair<Int, Boolean> {
    if (meters <= 1000) return maxOf(1, Math.round(meters / 80).toInt()) to false
    return maxOf(1, Math.round(if (meters <= 10_000) meters / 500 + 2 else 22 + (meters - 10_000) / 1200).toInt()) to true
}

/** The message being answered: the newest one in the chat, someone else's, asking how far you are. */
internal fun askedJustNow(messages: List<MessageRow>, now: Long): MessageRow? {
    val m = messages.lastOrNull() ?: return null
    if (m.mine || m.kind != "text" || m.deleted || m.waiting || m.viewOnce || isLocationAsk(m) || now - m.createdAt > 45 * 60_000L) return null
    return m.takeIf { asksHowFar(it.body) }
}

private sealed class EtaStep {
    data object Offer : EtaStep()
    data object Finding : EtaStep()
    class Ready(val at: android.location.Location, val dest: Spot, val away: Double) : EtaStep()
}

/** `allow` asks for the phone's location when it isn't allowed yet, then goes on; `elsewhere` opens the location sheet, to say where. */
@Composable
internal fun EtaShareRow(ask: MessageRow, messages: List<MessageRow>, indent: Boolean, allow: (() -> Unit) -> Unit, elsewhere: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val still = LocalReduceMotion.current
    var step by remember(ask.id) { mutableStateOf<EtaStep>(EtaStep.Offer) }
    fun begin() {
        val to = meetingPlace(messages, System.currentTimeMillis()) ?: return elsewhere()
        step = EtaStep.Finding
        scope.launch {
            val at = Where.now(context)
            var dest = to.first
            if (at != null && dest == null) {
                val near = JSONObject().put("lat", Math.round(at.latitude * 10) / 10.0).put("lng", Math.round(at.longitude * 10) / 10.0)
                dest = repo.action("findDestination", JSONArray().put(to.second).put(near).toString())?.optJSONArray("places")?.optJSONObject(0)?.let { Spot(it.optDouble("lat"), it.optDouble("lng"), it.optString("label"), it.optString("detail")) }
            }
            val away = if (at != null && dest != null) metersBetween(at.latitude, at.longitude, dest.lat, dest.lng) else 0.0
            if (at == null || dest == null || away <= ARRIVE_WITHIN) { step = EtaStep.Offer; elsewhere() } else step = EtaStep.Ready(at, dest, away)
        }
    }
    Box(Modifier.fillMaxWidth().padding(start = if (indent) 48.dp else 12.dp, end = 12.dp, top = 6.dp, bottom = 4.dp)) { AnimatedContent(
        step, contentKey = { it is EtaStep.Ready },
        transitionSpec = {
            val from = TransformOrigin(0f, 0f)
            if (still) fadeIn(tween(1)) togetherWith fadeOut(tween(1)) using SizeTransform(false) { _, _ -> tween(1) }
            else (fadeIn(tween(200)) + scaleIn(spring(0.78f, 260f), 0.42f, from)) togetherWith (fadeOut(tween(140)) + scaleOut(tween(180), 0.8f, from)) using SizeTransform(false) { _, _ -> spring(0.86f, 320f) }
        }, contentAlignment = Alignment.TopStart, label = "eta",
    ) { s ->
        if (s is EtaStep.Ready) Column(Modifier.width(276.dp)) {
            Row(Modifier.align(Alignment.CenterHorizontally).padding(bottom = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Icon(Lucide.lock, c.mutedForeground, size = 11.dp, stroke = 2.4f)
                Txt(t("thread.eta.onlyYou"), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 15.sp), color = c.mutedForeground, weight = FontWeight.Medium)
            }
            val me = repo.me.value
            WayCard(
                "eta-${ask.id}", s.at.latitude to s.at.longitude, s.dest.lat to s.dest.lng, WayPerson(me?.name.orEmpty(), me?.hue ?: 0, me?.photo.orEmpty()), running = true, fresh = true,
                name = me?.name.orEmpty().trim().substringBefore(' '), state = null,
                line = if (s.dest.name.isNotEmpty()) t("thread.location.toGoPlace", "distance" to distance(s.away), "place" to s.dest.name) else t("thread.location.toGo", "distance" to distance(s.away)),
                modifier = Modifier.clip(RoundedCornerShape(22.dp)), chip = { EtaChip("eta-${ask.id}", 0L, s.away) },
            )
            Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(Modifier.size(44.dp).glass(c, CircleShape).semantics { contentDescription = t("common.cancel"); role = Role.Button }.press(scaleTo = 0.9f) { step = EtaStep.Offer }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.foreground, size = 18.dp, stroke = 2.2f) }
                Row(
                    Modifier.weight(1f).height(44.dp).clip(CircleShape).background(Color(0xFF1583F0)).semantics { role = Role.Button }.press(scaleTo = 0.97f, haptic = true) { shareWay(context, ask.chatId, s.at, s.dest) }.padding(horizontal = 14.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                ) {
                    Icon(Lucide.arrowUp, Color.White, size = 18.dp, stroke = 2.6f)
                    Txt(t("thread.location.shareUntilArrive"), P.type.body.copy(fontSize = 15.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
                }
            }
        } else {
            val ink = if (c.dark) Color(0xFF5EB1FF) else Color(0xFF0A78E6)
            Row(
                Modifier.height(40.dp).glass(c, CircleShape).semantics { role = Role.Button }.press(scaleTo = 0.96f, haptic = true) { if (step == EtaStep.Offer) allow { begin() } }.padding(start = 14.dp, end = 16.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                if (step == EtaStep.Finding) Spinner(ink, 16.dp) else Icon(Lucide.navigation, ink, size = 16.dp, stroke = 2f, filled = true)
                Txt(t("thread.place.shareEta"), P.type.subhead.copy(fontSize = 14.5.sp), color = ink, weight = FontWeight.SemiBold)
            }
        }
    } }
}
