package app.parley.android.ui.thread

import app.parley.android.ui.chats.InviteButton
import app.parley.android.ui.chats.InviteField
import app.parley.android.ui.chats.InviteSheets
import app.parley.android.ui.chats.MoneyPad
import app.parley.android.ui.chats.RollingText
import app.parley.android.ui.chats.CurrencyPicker
import app.parley.android.ui.chats.inviteGroup
import app.parley.android.ui.chats.minor
import app.parley.android.ui.chats.typedMoney
import app.parley.android.ui.components.Stage
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.foundation.layout.widthIn
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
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
import androidx.compose.foundation.layout.heightIn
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
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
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

// A bill split in the chat (components/parley/bill-card.tsx): what it was, what you owe and to whom, and one key that pays it: it opens the
// payer's own link or UPI app with the amount filled in, or copies their PayID, and then becomes Mark as paid. Tapped, the card opens to
// everyone's share. A share is paid by a message of its own (meta.billPaid), sealed like any other, so the chat keeps the count and Parley
// never has it, nor any money.

internal const val BILL_PEOPLE = 20
private const val PAY_CHARS = 100
private val PAID = Color(0xFF4BE07A)
private val CARD = Color(0xFF0B0B0C)
internal val BILL_WIDTH = 236.dp

/** `ids`: everyone in it, the one who paid first. `shares`: what each one's part is, in the same order. `pay`: how to pay them back. */
internal class Bill(val what: String, val cents: Long, val cur: String, val ids: List<String>, val shares: List<Long>, val pay: String = "") {
    fun of(id: String): Long = shares.getOrElse(ids.indexOf(id)) { 0L }
    /** Everyone's part is the same but for the odd cent. */
    val even: Boolean get() = shares.max() - shares.min() < ids.size
    val each: Long get() = shares[1]
}

/** A sum between `n` people to the cent: whoever paid takes what doesn't divide. */
internal fun evenShares(cents: Long, n: Int): List<Long> { val each = cents / n; return List(n) { if (it == 0) cents - each * (n - 1) else each } }

internal fun billOf(m: MessageRow): Bill? {
    if (m.kind != "text" || m.deleted || m.waiting || !m.metaJson.contains("\"bill\"")) return null
    val b = runCatching { JSONObject(m.metaJson).optJSONObject("bill") }.getOrNull() ?: return null
    val ids = b.optJSONArray("ids")?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
    val cents = b.optLong("cents"); val cur = b.optString("cur")
    if (cents <= 0 || !cur.matches(Regex("[A-Z]{3}")) || ids.size !in 2..BILL_PEOPLE || ids.toSet().size != ids.size) return null
    val said = b.optJSONArray("shares")?.let { a -> (0 until a.length()).map { a.optLong(it, -1L) } }
    val shares = said?.takeIf { it.size == ids.size && it.all { n -> n >= 0 } && it.sum() == cents } ?: evenShares(cents, ids.size)
    return Bill(b.optString("what").trim(), cents, cur, ids, shares, b.optString("pay").trim().take(PAY_CHARS))
}

/** A share said to be paid: who said so, whose it is, and the message that says it. */
internal class BillPaid(val by: String, val who: String, val id: String)

internal fun paymentsIn(messages: List<MessageRow>): Map<String, List<BillPaid>> = messages.filter { it.kind == "text" && !it.deleted && it.metaJson.contains("\"billPaid\"") }
    .mapNotNull { m -> runCatching { JSONObject(m.metaJson).optJSONObject("billPaid") }.getOrNull()?.let { it.optString("bill") to BillPaid(m.senderId, it.optString("who"), m.id) } }
    .groupBy({ it.first }, { it.second })

internal val LocalBills = compositionLocalOf<Map<String, List<BillPaid>>> { emptyMap() }

/** How someone is paid back, read from what they wrote (lib/plan-costs.ts payWay): a link, a UPI app, or details to copy. */
internal sealed class PayWay { class Link(val url: String) : PayWay(); class Upi(val url: String) : PayWay(); class Copy(val text: String) : PayWay() }

private val PAY_LINK = Regex("^(?:https?://)?(?:www\\.)?([a-z0-9-]+\\.)+[a-z]{2,}/\\S*$", RegexOption.IGNORE_CASE)
private val PAY_UPI = Regex("^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,30}$")

internal fun payWay(to: String, cents: Long, cur: String, name: String, note: String): PayWay {
    val digits = minor(cur)
    val amount = java.math.BigDecimal.valueOf(cents, digits).toPlainString()
    if (PAY_LINK.matches(to)) {
        val url = android.net.Uri.parse(if (to.startsWith("http", true)) to else "https://$to")
        if (!url.scheme.equals("https", true)) return PayWay.Copy(to)
        // PayPal.me takes the amount and currency after the name.
        val host = url.host.orEmpty().lowercase().removePrefix("www.")
        if (host == "paypal.me" && url.pathSegments.size == 1) return PayWay.Link("https://paypal.me/${android.net.Uri.encode(url.pathSegments[0])}/$amount$cur")
        return PayWay.Link(url.toString())
    }
    if (cur == "INR" && PAY_UPI.matches(to)) return PayWay.Upi(
        android.net.Uri.Builder().scheme("upi").authority("pay").appendQueryParameter("pa", to).appendQueryParameter("pn", name.take(40)).appendQueryParameter("am", amount).appendQueryParameter("cu", "INR").appendQueryParameter("tn", note.take(40)).build().toString(),
    )
    return PayWay.Copy(to)
}

/** A sum that has to fit: as it is up to nine characters, then the language's own short way ("$11.11M", "₹1.11Cr"), never rounded up. */
internal fun shortPrice(cents: Long, cur: String): String {
    val full = formatPrice(cents, cur)
    if (full.length <= 9 || cents < 1_000_000L) return full
    return runCatching {
        val f = android.icu.text.CompactDecimalFormat.getInstance(app.parley.android.data.Fmt.javaLocale, android.icu.text.CompactDecimalFormat.CompactStyle.SHORT)
        f.maximumFractionDigits = 2
        f.roundingMode = java.math.RoundingMode.DOWN.ordinal
        val n = f.format(cents / Math.pow(10.0, minor(cur).toDouble()))
        val one = formatPrice(Math.pow(10.0, minor(cur).toDouble()).toLong(), cur)
        one.replace(Regex("\\p{Nd}+"), java.util.regex.Matcher.quoteReplacement(n)).takeIf { it.length < full.length } ?: full
    }.getOrDefault(full)
}

private fun bills(context: android.content.Context) = context.getSharedPreferences("parley.bills", android.content.Context.MODE_PRIVATE)

@Composable
internal fun BillCard(m: MessageRow, bill: Bill, top: (@Composable () -> Unit)? = null, stamp: @Composable () -> Unit) {
    val repo = ParleyApp.instance.repo
    val context = androidx.compose.ui.platform.LocalContext.current
    val still = LocalReduceMotion.current
    val me = repo.me.value
    // A share is its own person's to mark, or the one's who sent the bill.
    val marks = LocalBills.current[m.id].orEmpty().filter { (it.by == it.who || it.by == m.senderId) && it.who != m.senderId && it.who in bill.ids }
    val paid = marks.map { it.who }.distinct()
    val owing = bill.ids.filter { it != m.senderId && it !in paid && bill.of(it) > 0 }
    val settled = owing.isEmpty()
    val inIt = me != null && me.id != m.senderId && me.id in bill.ids && bill.of(me.id) > 0
    val owe = inIt && me!!.id in owing
    // New, it shows the total for a moment and then rolls to a share.
    var turned by remember { mutableStateOf(System.currentTimeMillis() - m.createdAt > 15_000) }
    LaunchedEffect(Unit) { if (!turned) { delay(1700); turned = true } }
    var open by remember { mutableStateOf(false) }
    // Gone off to pay it: the next thing to say is that it's done.
    var went by remember(m.id) { mutableStateOf(bills(context).getBoolean(m.id, false)) }
    fun personOf(id: String) = if (id == me?.id) Triple(me.name, me.hue, me.photo) else repo.person(id)?.let { Triple(it.name, it.hue, it.photo) } ?: Triple("?", 0, "")
    fun first(id: String) = personOf(id).first.trim().substringBefore(' ')
    fun mark(who: String) {
        val amount = formatPrice(bill.of(who), bill.cur)
        val body = if (bill.what.isEmpty()) "${first(who)}: +$amount" else t("thread.bill.paid", "name" to first(who), "amount" to amount, "what" to bill.what)
        try { repo.engine.sendKind(m.chatId, "text", body, JSONObject().put("billPaid", JSONObject().put("bill", m.id).put("who", who)).toString(), null) } catch (e: Exception) { Toasts.show(t("errors.network")) }
    }
    fun pay() {
        val cents = bill.of(me!!.id)
        fun copy(text: String) {
            context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("Parley", text))
            Toasts.show(t("chats.plan.payCopied", "name" to first(m.senderId), "amount" to formatPrice(cents, bill.cur)))
        }
        when (val way = payWay(bill.pay, cents, bill.cur, personOf(m.senderId).first, bill.what.ifEmpty { "Parley" })) {
            is PayWay.Link -> LinkGuard.open(way.url, true)
            // No UPI app here: the ID is copied instead.
            is PayWay.Upi -> try { context.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(way.url)).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) { copy(bill.pay) }
            is PayWay.Copy -> copy(way.text)
        }
        went = true
        bills(context).edit().putBoolean(m.id, true).apply()
    }
    val grow = if (still) tween<androidx.compose.ui.unit.IntSize>(1) else tween(420, easing = Motion.Push)
    val opens = expandVertically(grow) + fadeIn(tween(220, 60)); val shuts = shrinkVertically(grow) + fadeOut(tween(140))
    Column(Modifier.width(BILL_WIDTH).background(CARD).padding(start = 13.dp, end = 11.dp, top = if (top == null) 10.dp else 6.dp, bottom = 9.dp)) {
        top?.invoke()
        Column(Modifier.fillMaxWidth().semantics { role = Role.Button }.press(scaleTo = 0.985f) { open = !open }) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Txt(bill.what.ifEmpty { t("thread.bill.menu") }, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.72f), weight = FontWeight.Medium, maxLines = 1)
                    val shown = if (!turned) bill.cents else if (inIt) bill.of(me!!.id) else if (bill.even) bill.each else bill.cents
                    RollText(shortPrice(shown, bill.cur), P.type.title.copy(fontSize = 28.sp, lineHeight = 34.sp, letterSpacing = (-0.6).sp), color = Color.White, weight = FontWeight.SemiBold)
                }
                // Everyone it is between: whoever has paid stands at full strength in a green ring.
                Row(horizontalArrangement = Arrangement.spacedBy((-9).dp), verticalAlignment = Alignment.CenterVertically) {
                    val few = if (bill.ids.size > 4) 3 else 4
                    bill.ids.take(few).forEach { id ->
                        val p = personOf(id)
                        val done = id in paid
                        val a by animateFloatAsState(if (turned && id in owing) 0.45f else 1f, tween(300), label = "face")
                        val ring by androidx.compose.animation.animateColorAsState(if (done) PAID else CARD, tween(300), label = "ring")
                        Box(Modifier.background(CARD, CircleShape).border(1.75.dp, ring, CircleShape).padding(2.5.dp)) {
                            Avatar(p.first, p.second, p.third, 26.dp)
                            Box(Modifier.size(26.dp).background(CARD.copy(alpha = 1f - a), CircleShape))
                        }
                    }
                    if (bill.ids.size > few) Box(Modifier.size(31.dp).background(CARD, CircleShape).padding(2.dp).background(Color(0xFF2A2A2D), CircleShape), contentAlignment = Alignment.Center) { Txt("+${bill.ids.size - few}", P.type.caption.copy(fontSize = 11.5.sp), color = Color.White, weight = FontWeight.SemiBold) }
                }
            }
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                val say = if (!turned) 0 else if (settled) 4 else if (owe) 1 else if (inIt) 2 else if (bill.even) 3 else 0
                androidx.compose.animation.AnimatedContent(
                    say, Modifier.weight(1f), label = "words",
                    // One goes before the other comes: crossed, the two were read on top of each other.
                    transitionSpec = { androidx.compose.animation.ContentTransform(fadeIn(tween(if (still) 1 else 140, if (still) 0 else 90)), fadeOut(tween(if (still) 1 else 90)), sizeTransform = null) },
                ) { k ->
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        val ink = if (k == 4 || k == 2) PAID else Color.White.copy(alpha = 0.6f)
                        if (k == 4) Icon(Lucide.badgeCheck, ink, size = 14.dp, stroke = 2.4f)
                        Txt(
                            when (k) { 0 -> t("thread.bill.total"); 1 -> t("chats.plan.youOwe", "name" to first(m.senderId)); 2 -> t("chats.plan.paidBack"); 3 -> t("thread.bill.each"); else -> t("thread.bill.settled") },
                            P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = ink, weight = FontWeight.Medium, maxLines = 1,
                        )
                    }
                }
                stamp()
            }
        }
        AnimatedVisibility(open, enter = opens, exit = shuts) {
            Column(Modifier.padding(top = 9.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                bill.ids.filter { it != m.senderId && bill.of(it) > 0 }.forEach { id ->
                    val p = personOf(id)
                    val done = marks.lastOrNull { it.who == id }
                    Row(Modifier.fillMaxWidth().heightIn(min = 44.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                        Avatar(p.first, p.second, p.third, 28.dp)
                        // What theirs comes to is under their name, so the key beside it has room for its words.
                        Column(Modifier.weight(1f)) {
                            Txt(p.first.trim().substringBefore(' '), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 18.sp), color = Color.White, weight = FontWeight.Medium, maxLines = 1)
                            Txt(shortPrice(bill.of(id), bill.cur), P.type.subhead.copy(fontSize = 13.sp, lineHeight = 17.sp, fontFeatureSettings = "tnum"), color = if (done != null) PAID else Color.White.copy(alpha = 0.66f), weight = FontWeight.SemiBold, maxLines = 1)
                        }
                        // Marked by mistake, whoever marked it takes it back.
                        val words = if (done == null && m.mine) t("chats.plan.markPaid") else if (done != null && done.by == me?.id) t("chats.plan.undo") else null
                        if (words != null) Box(
                            Modifier.height(32.dp).widthIn(max = 128.dp).semantics { role = Role.Button }.press(scaleTo = 0.95f, haptic = true) { if (done == null) mark(id) else marks.filter { it.who == id && it.by == me?.id }.forEach { repo.delete(it.id, true) } }.glass(Stage, CircleShape).padding(horizontal = 11.dp),
                            contentAlignment = Alignment.Center,
                        ) { Txt(words, P.type.caption.copy(fontSize = 12.5.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1) }
                    }
                }
            }
        }
        AnimatedVisibility(owe, enter = opens, exit = shuts) {
            val payable = bill.pay.isNotEmpty()
            val ask = payable && !went
            val cents = formatPrice(bill.of(me?.id.orEmpty()), bill.cur)
            Row(Modifier.padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(
                    Modifier.weight(1f).height(42.dp).semantics { role = Role.Button }.press(scaleTo = 0.97f, haptic = true) { if (ask) pay() else mark(me!!.id) }.metal(Stage, CircleShape).padding(horizontal = 12.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Crossfade(ask, animationSpec = tween(if (still) 1 else 220), label = "key") { a ->
                        Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { Txt(if (a) t("thread.chip.payTitle", "amount" to cents) else t("chats.plan.markPaid"), P.type.subhead.copy(fontSize = 14.5.sp), color = Stage.metalText, weight = FontWeight.SemiBold, maxLines = 1) }
                    }
                }
                // Not gone through: once more.
                if (payable && went) Box(
                    Modifier.size(42.dp).semantics { role = Role.Button; contentDescription = t("thread.chip.payTitle", "amount" to cents) }.press(scaleTo = 0.92f) { pay() }.glass(Stage, CircleShape),
                    contentAlignment = Alignment.Center,
                ) { Icon(if (payWay(bill.pay, 100, bill.cur, "", "") is PayWay.Copy) Lucide.copy else Lucide.arrowUpRight, Color.White, size = 17.dp, stroke = 2.1f) }
            }
        }
    }
}

/**
 * What it came to, who it is between and how they pay you back. It starts even; a tap on someone's amount sets theirs, and what is left
 * is shared by the rest. Whoever sends it is the one who paid.
 */
internal fun billSheet(chatId: String, others: List<String>) {
    val repo = ParleyApp.instance.repo
    val mine = repo.me.value ?: return
    val people = others.filter { it != mine.id && repo.person(it) != null }
    if (people.isEmpty()) return
    // A small group starts with everyone in it; a large one with nobody.
    val picked = mutableStateListOf<String>().apply { if (people.size <= 8) addAll(people) }
    // Amounts set by hand, as typed, the oldest first.
    val set = mutableStateMapOf<String, String>()
    val order = ArrayList<String>()
    var total by mutableStateOf(""); var target by mutableStateOf<String?>(null)
    var cur by mutableStateOf(deviceCurrency())
    var what by mutableStateOf("")
    var sent = false
    InviteSheets.show(t("thread.bill.menu"), still = true) { close ->
        val focus = androidx.compose.ui.platform.LocalFocusManager.current
        val context = androidx.compose.ui.platform.LocalContext.current
        val kept = remember { context.getSharedPreferences("parley.pay", android.content.Context.MODE_PRIVATE) }
        var pay by remember { mutableStateOf(kept.getString("to:" + mine.id, "").orEmpty()) }
        val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
        val digits = minor(cur)
        fun centsOf(typed: String) = typed.toBigDecimalOrNull()?.movePointRight(digits)?.toLong() ?: 0L
        val cents = centsOf(total)
        val ids = listOf(mine.id) + people.filter { it in picked }
        val free = ids.filter { it !in set }
        val rest = cents - ids.sumOf { id -> set[id]?.let(::centsOf) ?: 0L }
        val fits = rest >= 0 && (free.isNotEmpty() || rest == 0L)
        val between = if (free.isNotEmpty() && rest > 0) free.zip(evenShares(rest, free.size)).toMap() else emptyMap()
        fun shareOf(id: String) = set[id]?.let(::centsOf) ?: between[id] ?: 0L
        fun name(id: String) = if (id == mine.id) t("common.you") else repo.person(id)?.name.orEmpty().trim().substringBefore(' ')
        fun type(k: Char) {
            feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove)
            val who = target
            if (who == null) { total = typedMoney(total, k, digits); return }
            val now = typedMoney(set[who].orEmpty(), k, digits)
            if (now.isEmpty()) { set -= who; order -= who; return }
            set[who] = now
            if (who !in order) order += who
            // Somebody has to take what is left: the one set longest ago goes back to sharing it.
            if (ids.all { it in set }) order.firstOrNull { it != who }?.let { set -= it; order -= it }
        }
        Column(Modifier.fillMaxWidth().padding(bottom = 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            val who = target
            val typed = if (who == null) total else set[who].orEmpty()
            val large = if (typed.isEmpty()) formatPrice(if (who == null) 0L else shareOf(who), cur) else app.parley.android.ui.chats.moneyWords(typed, cur)
            Box(Modifier.semantics { role = Role.Button }.press(scaleTo = 0.98f) { target = null; focus.clearFocus() }) {
                RollingText(large, P.type.title.copy(fontSize = 44.sp, lineHeight = 52.sp, letterSpacing = (-1.3).sp), if (!fits) Color(0xFFFF6961) else if (typed.isEmpty()) Color.White.copy(alpha = 0.3f) else Color.White, fromLeft = true)
            }
            Crossfade(who, Modifier.height(36.dp), tween(180), label = "whose") { w ->
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                    if (w == null) CurrencyPicker(cur) { c -> cur = c; total = total.substringBefore('.'); set.clear(); order.clear() }
                    else Txt(name(w), P.type.subhead.copy(fontSize = 14.sp), color = Color.White.copy(alpha = 0.7f), weight = FontWeight.SemiBold)
                }
            }
            Row(Modifier.fillMaxWidth().padding(top = 8.dp).horizontalScroll(rememberScrollState()).padding(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                (listOf(mine.id) + people).forEach { id ->
                    val p = if (id == mine.id) Triple(mine.name, mine.hue, mine.photo) else repo.person(id)!!.let { Triple(it.name, it.hue, it.photo) }
                    val on = id == mine.id || id in picked
                    val fixed = id == mine.id || people.size == 1
                    val a by animateFloatAsState(if (on) 1f else 0.4f, tween(200), label = "on")
                    Column(Modifier.width(78.dp).padding(vertical = 4.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Column(
                            Modifier.semantics { selected = on; role = Role.Checkbox; contentDescription = p.first }.press(enabled = !fixed, scaleTo = 0.95f, haptic = true) {
                                if (on) { picked -= id; set -= id; order -= id; if (target == id) target = null } else if (picked.size < BILL_PEOPLE - 1) picked += id
                            },
                            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(3.dp),
                        ) {
                            Box {
                                Box(Modifier.alpha(a)) { Avatar(p.first, p.second, p.third, 40.dp) }
                                if (!fixed) androidx.compose.animation.AnimatedVisibility(on, Modifier.align(Alignment.BottomEnd).offset(4.dp, 2.dp), enter = fadeIn(tween(120)) + androidx.compose.animation.scaleIn(Motion.springOf(0.3f, 0.3f), 0.4f), exit = fadeOut(tween(100)) + androidx.compose.animation.scaleOut(tween(120), 0.4f)) {
                                    Box(Modifier.size(18.dp).metal(Stage, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.check, Stage.metalText, size = 11.dp, stroke = 3.2f) }
                                }
                            }
                            Txt(name(id), P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp), color = Color.White.copy(alpha = if (on) 1f else 0.5f), maxLines = 1, align = TextAlign.Center)
                        }
                        // What theirs comes to; tapped, the keys set it.
                        val lit = target == id
                        Box(
                            Modifier.alpha(if (on && cents > 0) 1f else 0f).height(26.dp).widthIn(max = 76.dp).semantics { role = Role.Button; contentDescription = name(id) + " " + formatPrice(shareOf(id), cur) }
                                .press(enabled = on && cents > 0, scaleTo = 0.94f, haptic = true) { target = if (lit) null else id; focus.clearFocus() }.then(if (lit) Modifier.metal(Stage, CircleShape) else Modifier.glass(Stage, CircleShape)).padding(horizontal = 9.dp),
                            contentAlignment = Alignment.Center,
                        ) { RollText(shortPrice(shareOf(id), cur), P.type.caption.copy(fontSize = 12.sp), color = if (lit) Stage.metalText else if (id in set) Color.White else Color.White.copy(alpha = 0.75f), weight = FontWeight.SemiBold) }
                    }
                }
            }
            Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp)) {
                Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    InviteField(what, { what = it }, t("chats.plan.costWhat"), max = 60)
                    InviteField(pay, { pay = it }, t("chats.plan.payToHint"), max = PAY_CHARS, capitalize = false)
                }
                MoneyPad(digits, Modifier.padding(top = 8.dp, bottom = 10.dp), 46.dp) { type(it) }
                InviteButton(t("thread.composer.send"), enabled = cents > 0 && ids.size > 1 && fits && ids.drop(1).any { shareOf(it) > 0 }) {
                    if (sent) return@InviteButton
                    val named = what.trim().replace(Regex("\\s+"), " ")
                    val to = pay.trim().replace(Regex("\\s+"), " ")
                    kept.edit().putString("to:" + mine.id, to).apply()
                    val bill = Bill(named, cents, cur, ids, ids.map(::shareOf), to)
                    val sum = formatPrice(cents, cur)
                    val body = (if (named.isEmpty()) "" else "$named: ") + if (bill.even) t("chats.plan.costsEach", "total" to sum, "each" to formatPrice(bill.each, cur)) else sum
                    val meta = JSONObject().put("bill", JSONObject().put("what", named).put("cents", cents).put("cur", cur).put("ids", JSONArray(ids)).put("shares", JSONArray(bill.shares)).apply { if (to.isNotEmpty()) put("pay", to) })
                    try { repo.engine.sendKind(chatId, "text", body, meta.toString(), null); sent = true; close() } catch (e: Exception) { Toasts.show(t("errors.network")) }
                }
            }
        }
    }
}
