package app.parley.android.ui.thread

import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.chats.expenseSheet
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.RollText
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.deviceCurrency
import app.parley.android.ui.settings.formatPrice
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.MessageRow

// A bill split in the chat (components/parley/bill-card.tsx): what it was and what it came to, rolling over to each one's share; then
// each share as it is paid, one over the other, and the pile opening once everyone has. A share is paid by a message of its own
// (meta.billPaid), sealed like any other, so the chat keeps the count and Parley never has it, nor any money.

internal const val BILL_PEOPLE = 20
private val PAID = Color(0xFF4BE07A)

internal class Bill(val what: String, val cents: Long, val cur: String, val ids: List<String>) { val each get() = Math.round(cents.toDouble() / ids.size) }

internal fun billOf(m: MessageRow): Bill? {
    if (m.kind != "text" || m.deleted || m.waiting || !m.metaJson.contains("\"bill\"")) return null
    val b = runCatching { JSONObject(m.metaJson).optJSONObject("bill") }.getOrNull() ?: return null
    val ids = b.optJSONArray("ids")?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
    val cents = b.optLong("cents"); val cur = b.optString("cur")
    if (cents <= 0 || !cur.matches(Regex("[A-Z]{3}")) || ids.size !in 2..BILL_PEOPLE || ids.toSet().size != ids.size) return null
    return Bill(b.optString("what"), cents, cur, ids)
}

/** Who has paid towards each bill here, by the bill's id: who marked it, and whose share it was. */
internal fun paymentsIn(messages: List<MessageRow>): Map<String, List<Pair<String, String>>> = messages.filter { it.kind == "text" && !it.deleted && it.metaJson.contains("\"billPaid\"") }
    .mapNotNull { m -> runCatching { JSONObject(m.metaJson).optJSONObject("billPaid") }.getOrNull()?.let { it.optString("bill") to (m.senderId to it.optString("who")) } }
    .groupBy({ it.first }, { it.second })

internal val LocalBills = compositionLocalOf<Map<String, List<Pair<String, String>>>> { emptyMap() }

@Composable
internal fun BillCard(m: MessageRow, bill: Bill, stamp: @Composable () -> Unit) {
    val repo = ParleyApp.instance.repo
    val still = LocalReduceMotion.current
    val me = repo.me.value
    // A share is its own person's to mark, or the one's who sent the bill.
    val paid = LocalBills.current[m.id].orEmpty().filter { (by, who) -> (by == who || by == m.senderId) && who != m.senderId && who in bill.ids }.map { it.second }.distinct()
    val owing = bill.ids.filter { it != m.senderId && it !in paid }
    val settled = owing.isEmpty()
    // New, it shows the total for a moment and then rolls to a share.
    var turned by remember { mutableStateOf(System.currentTimeMillis() - m.createdAt > 15_000) }
    LaunchedEffect(Unit) { if (!turned) { delay(1700); turned = true } }
    var spread by remember { mutableStateOf(false) }
    val open = spread || settled
    fun personOf(id: String) = if (id == me?.id) Triple(me.name, me.hue, me.photo) else repo.person(id)?.let { Triple(it.name, it.hue, it.photo) } ?: Triple("?", 0, "")
    fun pay(who: String) {
        val name = personOf(who).first.trim().substringBefore(' ')
        val body = t("thread.bill.paid", "name" to name, "amount" to formatPrice(bill.each, bill.cur), "what" to bill.what)
        try { repo.engine.sendKind(m.chatId, "text", body, JSONObject().put("billPaid", JSONObject().put("bill", m.id).put("who", who)).toString(), null) } catch (e: Exception) { Toasts.show(t("errors.network")) }
    }
    val rows = paid.reversed().map { it to true } + if (open) owing.map { it to false } else emptyList()
    val tall = 46; val gap = 6
    val pile by animateDpAsState((if (open) (rows.size * (tall + gap) - gap).coerceAtLeast(0) else if (rows.isEmpty()) 0 else tall + minOf(2, rows.size - 1) * 5).dp, if (still) tween(1) else tween(420, easing = Motion.Push), label = "pile")
    Column(Modifier.width(270.dp).background(Color.Black).padding(start = 12.dp, end = 12.dp, top = 14.dp, bottom = 10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Column(Modifier.fillMaxWidth().semantics { role = Role.Button }.press(scaleTo = 0.98f) { spread = !spread }, horizontalAlignment = Alignment.CenterHorizontally) {
            Txt(bill.what, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.75f), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.padding(horizontal = 8.dp))
            RollText(formatPrice(if (turned) bill.each else bill.cents, bill.cur), P.type.title.copy(fontSize = 33.sp, lineHeight = 42.sp, letterSpacing = (-0.8).sp), Modifier.padding(top = 2.dp), color = Color.White, weight = FontWeight.SemiBold)
            Crossfade(if (!turned) 0 else if (!settled) 1 else 2, Modifier.height(18.dp), tween(if (still) 1 else 220), label = "words") { k ->
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    val ink = if (k == 2) PAID else Color.White.copy(alpha = 0.55f)
                    if (k == 2) Icon(Lucide.badgeCheck, ink, size = 14.dp, stroke = 2.4f)
                    Txt(t(when (k) { 0 -> "thread.bill.total"; 1 -> "thread.bill.each"; else -> "thread.bill.settled" }), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 18.sp), color = ink, weight = FontWeight.Medium)
                }
            }
        }
        // Everyone it is between: whoever has paid stands at full strength.
        AnimatedVisibility(!open, enter = expandVertically(tween(420, easing = Motion.Push)) + fadeIn(tween(200)), exit = shrinkVertically(tween(420, easing = Motion.Push)) + fadeOut(tween(200))) {
            Row(Modifier.padding(top = 10.dp, bottom = 2.dp), horizontalArrangement = Arrangement.spacedBy((-8).dp), verticalAlignment = Alignment.CenterVertically) {
                bill.ids.take(8).forEach { id ->
                    val p = personOf(id)
                    val a by animateFloatAsState(if (turned && id != m.senderId && id !in paid) 0.45f else 1f, tween(300), label = "face")
                    Box(Modifier.background(Color.Black, CircleShape).padding(2.dp)) {
                        Avatar(p.first, p.second, p.third, 28.dp)
                        Box(Modifier.size(28.dp).background(Color.Black.copy(alpha = 1f - a), CircleShape))
                    }
                }
                if (bill.ids.size > 8) Txt("+${bill.ids.size - 8}", P.type.caption.copy(fontSize = 12.5.sp), color = Color.White.copy(alpha = 0.6f), modifier = Modifier.padding(start = 14.dp))
            }
        }
        Box(Modifier.padding(top = if (rows.isEmpty()) 0.dp else 10.dp).fillMaxWidth().height(pile)) {
            rows.forEachIndexed { i, (id, isPaid) -> key(id) {
                val p = personOf(id)
                val at by animateFloatAsState(if (open) i * (tall + gap).toFloat() else minOf(i, 2) * 5f, if (still) tween(1) else Motion.springOf(0.46f, 0.12f), label = "at")
                val deep by animateFloatAsState(if (open) 0f else minOf(i, 3).toFloat(), if (still) tween(1) else Motion.springOf(0.46f), label = "deep")
                val came = remember { Animatable(if (still) 1f else 0f) }
                LaunchedEffect(Unit) { came.animateTo(1f, Motion.springOf(0.42f, 0.2f)) }
                Row(
                    Modifier.zIndex((rows.size - i).toFloat()).fillMaxWidth().height(tall.dp).graphicsLayer {
                        translationY = (at - 16f * (1f - came.value)) * density
                        val s = (1f - minOf(deep, 2f) * 0.045f) * (0.94f + 0.06f * came.value); scaleX = s; scaleY = s; transformOrigin = TransformOrigin(0.5f, 1f)
                        alpha = came.value.coerceIn(0f, 1f) * (3f - deep).coerceIn(0f, 1f)
                    }.background(Color(0xFF1A1A1C), RoundedCornerShape(15.dp)).border(0.75.dp, Color.White.copy(alpha = 0.11f), RoundedCornerShape(15.dp)).padding(start = 9.dp, end = if (!isPaid && m.mine) 8.dp else 11.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp),
                ) {
                    Avatar(p.first, p.second, p.third, 28.dp)
                    Txt(p.first, P.type.subhead.copy(fontSize = 14.sp), color = Color.White, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                    if (!isPaid && m.mine) Box(Modifier.height(30.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.14f)).semantics { role = Role.Button }.press(scaleTo = 0.95f, haptic = true) { pay(id) }.padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
                        Txt(t("chats.plan.markPaid"), P.type.caption.copy(fontSize = 12.5.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
                    } else Txt((if (isPaid) "+" else "") + formatPrice(bill.each, bill.cur), P.type.subhead.copy(fontSize = 14.sp, fontFeatureSettings = "tnum"), color = if (isPaid) PAID else Color.White.copy(alpha = 0.45f), weight = FontWeight.SemiBold)
                }
            } }
        }
        if (!m.mine && me != null && me.id in owing) Row(
            Modifier.padding(top = 12.dp).fillMaxWidth().height(44.dp).clip(CircleShape).background(Color.White).semantics { role = Role.Button }.press(scaleTo = 0.97f, haptic = true) { pay(me.id) },
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
        ) {
            Icon(Lucide.check, Color.Black, size = 17.dp, stroke = 2.6f)
            Txt(t("chats.plan.markPaid"), P.type.subhead.copy(fontSize = 14.5.sp), color = Color.Black, weight = FontWeight.SemiBold)
        }
        Box(Modifier.align(Alignment.End).padding(top = 8.dp)) { stamp() }
    }
}

/** What it was, how much and, in a group, who it is between. Whoever sends it is the one who paid. */
internal fun billSheet(chatId: String, others: List<String>) {
    val repo = ParleyApp.instance.repo
    val me = repo.me.value?.id ?: return
    val people = others.filter { it != me && repo.person(it) != null }
    // A small group starts with everyone in it; a large one with nobody.
    val picked = mutableStateListOf<String>().apply { if (people.size <= 8) addAll(people) }
    expenseSheet(
        deviceCurrency(), null, title = t("thread.bill.menu"), saveLabel = t("thread.composer.send"), ready = { picked.isNotEmpty() },
        people = if (people.size < 2) null else ({
            Row(Modifier.fillMaxWidth().padding(top = 14.dp).horizontalScroll(rememberScrollState()).padding(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                people.forEach { id ->
                    val p = repo.person(id)!!
                    val on = id in picked
                    val a by animateFloatAsState(if (on) 1f else 0.4f, tween(200), label = "on")
                    Column(
                        Modifier.width(66.dp).semantics { selected = on; role = Role.Checkbox; contentDescription = p.name }.press(scaleTo = 0.95f, haptic = true) { if (on) picked -= id else if (picked.size < BILL_PEOPLE - 1) picked += id }.padding(vertical = 6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Box {
                            Box(Modifier.alpha(a)) { Avatar(p.name, p.hue, p.photo, 42.dp) }
                            androidx.compose.animation.AnimatedVisibility(on, Modifier.align(Alignment.BottomEnd).offset(4.dp, 2.dp), enter = fadeIn(tween(120)) + androidx.compose.animation.scaleIn(Motion.springOf(0.3f, 0.3f), 0.4f), exit = fadeOut(tween(100)) + androidx.compose.animation.scaleOut(tween(120), 0.4f)) {
                                Box(Modifier.size(19.dp).background(Color.White, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.check, Color.Black, size = 12.dp, stroke = 3.2f) }
                            }
                        }
                        Txt(p.name.trim().substringBefore(' '), P.type.caption.copy(fontSize = 12.sp), color = Color.White.copy(alpha = if (on) 1f else 0.5f), maxLines = 1, align = TextAlign.Center)
                    }
                }
            }
        }),
    ) { cost ->
        val ids = listOf(me) + (if (people.size < 2) people else picked.toList())
        val bill = Bill(cost.optString("what"), cost.optLong("cents"), deviceCurrency(), ids)
        val body = bill.what + ": " + t("chats.plan.costsEach", "total" to formatPrice(bill.cents, bill.cur), "each" to formatPrice(bill.each, bill.cur))
        val meta = JSONObject().put("bill", JSONObject().put("what", bill.what).put("cents", bill.cents).put("cur", bill.cur).put("ids", JSONArray(ids)))
        try { repo.engine.sendKind(chatId, "text", body, meta.toString(), null) } catch (e: Exception) { Toasts.show(t("errors.network")) }
    }
}
