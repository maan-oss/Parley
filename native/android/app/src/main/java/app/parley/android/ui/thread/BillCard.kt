package app.parley.android.ui.thread

import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.ime
import androidx.compose.ui.focus.onFocusChanged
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
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.rememberInfiniteTransition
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
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.money.LocalBook
import app.parley.android.ui.money.Payer
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.testTag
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

/** `ids`: everyone in it, whoever paid first. `shares`: what each one's part is, in the same order. `pay`: how to pay them back. */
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
    return app.parley.android.data.Ledger.billOf(b)?.let { Bill(it.what, it.cents, it.cur, it.ids, it.shares, it.pay) }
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
    val book = LocalBook.current
    // Whoever paid it is owed the shares, and what is left of each is worked out with everything else between the two (data/Ledger.kt).
    val payer = bill.ids[0]
    val paidIt = payer == me?.id
    val off = m.id in book.ledger.gone
    val shares = book.ledger.shares[m.id]
    fun left(id: String): Long = if (off) 0L else shares?.firstOrNull { it.from == id }?.left ?: bill.of(id)
    val marks = LocalBills.current[m.id].orEmpty().filter { (it.by == it.who || it.by == payer || it.by == m.senderId) && it.who != payer && it.who in bill.ids }
    val paid = bill.ids.filter { it != payer && bill.of(it) > 0 && left(it) == 0L }
    val owing = if (off) emptyList() else bill.ids.filter { it != payer && left(it) > 0 }
    val settled = owing.isEmpty()
    val inIt = me != null && !paidIt && me.id in bill.ids && bill.of(me.id) > 0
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
        val amount = formatPrice(left(who), bill.cur)
        val body = if (bill.what.isEmpty()) "${first(who)}: +$amount" else t("thread.bill.paid", "name" to first(who), "amount" to amount, "what" to bill.what)
        try { repo.engine.sendKind(m.chatId, "text", body, JSONObject().put("billPaid", JSONObject().put("bill", m.id).put("who", who)).toString(), null) } catch (e: Exception) { Toasts.show(t("errors.network")) }
    }
    fun pay() {
        val cents = left(me!!.id)
        fun copy(text: String) {
            context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("Parley", text))
            Toasts.show(t("chats.plan.payCopied", "name" to first(payer), "amount" to formatPrice(cents, bill.cur)))
        }
        when (val way = payWay(bill.pay, cents, bill.cur, personOf(payer).first, bill.what.ifEmpty { "Parley" })) {
            is PayWay.Link -> LinkGuard.open(way.url, true)
            // UPI apps refuse a payment to a person that another app starts (lib/plan-gifts.ts): the ID is copied to paste there.
            is PayWay.Upi -> copy(bill.pay)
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
            Row(Modifier.alpha(if (off) 0.45f else 1f), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Txt(bill.what.ifEmpty { t("thread.bill.menu") }, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.72f), weight = FontWeight.Medium, maxLines = 1)
                    val shown = if (!turned) bill.cents else if (inIt) left(me!!.id).takeIf { it > 0 } ?: bill.of(me.id) else if (bill.even) bill.each else bill.cents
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
                val say = if (off) 5 else if (!turned) 0 else if (settled) 4 else if (owe) 1 else if (inIt) 2 else if (bill.even) 3 else 0
                androidx.compose.animation.AnimatedContent(
                    say, Modifier.weight(1f), label = "words",
                    // One goes before the other comes: crossed, the two were read on top of each other.
                    transitionSpec = { androidx.compose.animation.ContentTransform(fadeIn(tween(if (still) 1 else 140, if (still) 0 else 90)), fadeOut(tween(if (still) 1 else 90)), sizeTransform = null) },
                ) { k ->
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        val ink = if (k == 4 || k == 2) PAID else Color.White.copy(alpha = 0.6f)
                        if (k == 4) Icon(Lucide.badgeCheck, ink, size = 14.dp, stroke = 2.4f)
                        Txt(
                            when (k) { 0 -> t("thread.bill.total"); 1 -> t("chats.plan.youOwe", "name" to first(payer)); 2 -> t("chats.plan.paidBack"); 3 -> t("thread.bill.each"); 5 -> t("chats.money.taken"); else -> t("thread.bill.settled") },
                            P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = ink, weight = FontWeight.Medium, maxLines = 1,
                        )
                    }
                }
                stamp()
            }
        }
        AnimatedVisibility(open, enter = opens, exit = shuts) {
            Column(Modifier.padding(top = 9.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                bill.ids.filter { it != payer && bill.of(it) > 0 }.forEach { id ->
                    val p = personOf(id)
                    val done = id in paid
                    val undo = marks.filter { it.who == id && it.by == me?.id }
                    val rest = left(id)
                    val some = rest > 0 && rest < bill.of(id)
                    // Between this person and them, a part of it can be paid too: tapped, the amount can be typed.
                    val ours = !done && !off && (paidIt || id == me?.id)
                    val part = {
                        val other = if (paidIt) id else payer
                        val o = personOf(other)
                        paySheet(app.parley.android.ui.money.Payer(other, o.first, o.second, o.third), bill.cur, if (paidIt) rest else -rest, bill.pay, m.chatId)
                    }
                    Row(Modifier.fillMaxWidth().heightIn(min = 46.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                        Row(Modifier.weight(1f).press(enabled = ours, scaleTo = 0.98f) { part() }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                            Avatar(p.first, p.second, p.third, 28.dp)
                            // What theirs comes to is under their name, so the key beside it has room for its words.
                            Column(Modifier.weight(1f)) {
                                Txt(p.first.trim().substringBefore(' '), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 18.sp), color = Color.White, weight = FontWeight.Medium, maxLines = 1)
                                Txt(if (some) t("chats.money.left", "amount" to shortPrice(rest, bill.cur)) else shortPrice(bill.of(id), bill.cur), P.type.subhead.copy(fontSize = 13.sp, lineHeight = 17.sp, fontFeatureSettings = "tnum"), color = if (done) PAID else Color.White.copy(alpha = 0.66f), weight = FontWeight.SemiBold, maxLines = 1)
                                if (some) {
                                    val f by animateFloatAsState((bill.of(id) - rest).toFloat() / bill.of(id), tween(500), label = "part")
                                    Box(Modifier.padding(top = 4.dp, bottom = 2.dp).fillMaxWidth().height(3.dp).background(Color.White.copy(alpha = 0.14f), CircleShape)) { Box(Modifier.fillMaxWidth(f).height(3.dp).background(PAID, CircleShape)) }
                                }
                            }
                        }
                        // Marked by mistake, whoever marked it takes it back.
                        val words = if (ours) t(if (paidIt) "chats.plan.markPaid" else "chats.money.part") else if (done && undo.isNotEmpty()) t("chats.plan.undo") else null
                        if (words != null) Box(
                            Modifier.height(32.dp).widthIn(max = 116.dp).semantics { role = Role.Button }.press(scaleTo = 0.95f, haptic = true) { if (!ours) undo.forEach { repo.delete(it.id, true) } else if (paidIt) mark(id) else part() }.glass(Stage, CircleShape).padding(horizontal = 11.dp),
                            contentAlignment = Alignment.Center,
                        ) { Txt(words, P.type.caption.copy(fontSize = 12.5.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1) }
                    }
                }
            }
        }
        AnimatedVisibility(owe, enter = opens, exit = shuts) {
            val payable = bill.pay.isNotEmpty()
            val ask = payable && !went
            val cents = formatPrice(left(me?.id.orEmpty()), bill.cur)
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

/** The bill sheet from a chat: between everyone in it, and sent there. */
internal fun billSheet(chatId: String, others: List<String>) {
    val repo = ParleyApp.instance.repo
    val people = others.filter { it != repo.me.value?.id }.mapNotNull { id -> repo.person(id)?.let { Payer(id, it.name, it.hue, it.photo) } }
    billSheet(people, t("thread.bill.menu")) { meta, body -> app.parley.android.ui.money.Book.log(people[0].id, chatId, body, meta) }
}

/** The number being typed, large, in its own place at the top: it never leaves the screen while its keys are used. */
@Composable
internal fun BigAmount(words: String, faint: Boolean, tag: String, onTap: () -> Unit) {
    val c = P.colors
    val k = if (androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp < 680) 0.78f else 1f
    Box(Modifier.testTag(tag).semantics { role = Role.Button }.press(scaleTo = 0.98f) { onTap() }) {
        RollingText(words, P.type.title.copy(fontSize = 50.sp * k * app.parley.android.ui.chats.amountFit(words, 11), lineHeight = 58.sp * k, letterSpacing = (-1.6).sp), if (faint) c.foreground.copy(alpha = 0.28f) else c.foreground, fromLeft = true)
    }
}

/** How tall the money keys are: everything in the drawer on the screen at once, on a small phone too. */
@Composable
internal fun padKey(): androidx.compose.ui.unit.Dp { val h = androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp; return if (h < 680) 34.dp else if (h < 760) 43.dp else 48.dp }

/** Whether words are being typed: the money keys step aside for the phone's own, and come back with them put away. */
@Composable
internal fun rememberWords(): androidx.compose.runtime.MutableState<Boolean> {
    val words = remember { mutableStateOf(false) }
    val focus = androidx.compose.ui.platform.LocalFocusManager.current
    val d = androidx.compose.ui.platform.LocalDensity.current
    val ime = androidx.compose.foundation.layout.WindowInsets.ime
    LaunchedEffect(Unit) {
        var was = false
        androidx.compose.runtime.snapshotFlow { ime.getBottom(d) > 0 }.collect { up -> if (was && !up) focus.clearFocus(); was = up }
    }
    return words
}

/**
 * What it came to, who paid and who it is between (Sharing.kt does the sums). Between two people one tap makes it all the other's,
 * and a line says what that leaves; in a group each face is in or out, and a tap on someone's amount sets theirs.
 */
internal fun billSheet(people: List<Payer>, title: String = t("chats.money.add"), edit: Bill? = null, onSend: (JSONObject, String) -> Unit) {
    val repo = ParleyApp.instance.repo
    val mine = repo.me.value ?: return
    if (people.isEmpty()) return
    val faces = listOf(Payer(mine.id, mine.name, mine.hue, mine.photo)) + people
    val s = Sharing(mine.id, people.map { it.id }, edit, deviceCurrency())
    val pair = s.pair
    var target by mutableStateOf<String?>(null)
    // Any amount: what someone owes is typed, rather than worked out.
    var custom by mutableStateOf(edit != null && !edit.even && !s.whole)
    var what by mutableStateOf(edit?.what.orEmpty())
    var sent = false
    InviteSheets.show(title) { close ->
        val c = P.colors
        val focus = androidx.compose.ui.platform.LocalFocusManager.current
        val context = androidx.compose.ui.platform.LocalContext.current
        val kept = remember { context.getSharedPreferences("parley.pay", android.content.Context.MODE_PRIVATE) }
        var pay by remember { mutableStateOf(edit?.pay ?: kept.getString("to:" + mine.id, "").orEmpty()) }
        var payOpen by remember { mutableStateOf(false) }
        var words by rememberWords()
        val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
        val cur = s.cur; val payer = s.payer; val cents = s.cents
        val ids = s.ids; val shares = s.shares()
        val high = androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp
        val roomy = high >= 760
        fun shareOf(id: String) = ids.indexOf(id).let { if (it < 0) 0L else shares[it] }
        fun name(id: String) = if (id == mine.id) t("common.you") else faces.firstOrNull { it.id == id }?.first.orEmpty()
        Column(Modifier.fillMaxWidth().padding(bottom = 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            val who = target
            val typed = if (who == null) s.total else s.typedFor(who)
            BigAmount(if (typed.isEmpty()) formatPrice(if (who == null) 0L else shareOf(who), cur) else app.parley.android.ui.chats.moneyWords(typed, cur), typed.isEmpty(), "bill-amount") { target = null; focus.clearFocus() }
            // The currency and who paid; while one person's part is typed, whose it is.
            var at by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
            val by = faces.first { it.id == payer }
            Crossfade(who, Modifier.padding(top = 4.dp).height(38.dp), tween(180), label = "whose") { w ->
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                    if (w != null) Box(Modifier.height(38.dp).testTag("bill-total").semantics { role = Role.Button }.press(scaleTo = 0.97f) { target = null }.padding(horizontal = 14.dp), contentAlignment = Alignment.Center) { Txt(name(w) + "  /  " + formatPrice(cents, cur), P.type.subhead.copy(fontSize = 15.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.SemiBold, maxLines = 1) }
                    else Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        CurrencyPicker(cur) { s.currency(it) }
                        Row(
                            Modifier.height(34.dp).testTag("bill-payer").boundsInto { at = it }.semantics { role = Role.Button }.press(scaleTo = 0.96f, haptic = true) {
                                if (pair) { val part = if (custom) s.typedFor(if (payer == mine.id) people[0].id else mine.id) else ""; s.paidBy(if (payer == mine.id) people[0].id else mine.id); if (custom) { s.even(); part.forEach { s.type(it, if (s.payer == mine.id) people[0].id else mine.id) } } }
                                else Menus.show(MenuSpec(faces.map { f -> MenuItem(f.id, if (f.id == mine.id) t("common.you") else f.name, checked = f.id == payer) { s.paidBy(f.id) } }, anchor = at))
                            }.glass(c, CircleShape).padding(start = 5.dp, end = 12.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(7.dp),
                        ) {
                            PayerFace(by, 24.dp)
                            Txt(if (payer == mine.id) t("chats.money.paidByYou") else t("chats.money.paidBy", "name" to by.first), P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.SemiBold, maxLines = 1)
                            Icon(if (pair) Lucide.arrowRightLeft else Lucide.chevronDown, c.mutedForeground, size = 14.dp, stroke = 2.2f)
                        }
                    }
                }
            }
            if (pair) {
                val debtor = if (payer == mine.id) people[0].id else mine.id
                Ways(if (custom) 2 else if (s.whole) 1 else 0, listOf("bill-even" to t("chats.money.equally"), "bill-full" to t("chats.money.full"), "bill-custom" to t("channels.info.custom")), Modifier.padding(start = 16.dp, end = 16.dp, top = 12.dp)) { k ->
                    target = null; custom = k == 2; focus.clearFocus()
                    if (k == 1) s.all() else s.even()
                    if (custom && cents > 0) target = debtor
                }
                // What it leaves between them; the amount tapped, the keys set it.
                val other = people[0]; val owes = if (payer == mine.id) other.id else mine.id
                val lit = target != null
                Row(
                    Modifier.padding(top = 8.dp).height(40.dp).testTag("bill-owes").alpha(if (cents > 0) 1f else 0.35f).semantics { role = Role.Button }.press(enabled = cents > 0, scaleTo = 0.97f, haptic = true) { custom = true; target = if (lit) null else owes; focus.clearFocus() }.padding(horizontal = 8.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Txt(if (payer == mine.id) t("chats.money.owesYou", "name" to other.first) else t("chats.plan.youOwe", "name" to other.first), P.type.body.copy(fontSize = 15.5.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                    Box(Modifier.height(30.dp).then(if (lit) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape)).padding(horizontal = 11.dp), contentAlignment = Alignment.Center) {
                        RollText(formatPrice(shareOf(owes), cur), P.type.subhead.copy(fontSize = 15.sp, fontFeatureSettings = "tnum"), color = if (lit) c.metalText else c.foreground, weight = FontWeight.SemiBold)
                    }
                }
            } else {
            if (roomy) Ways(if (custom) 1 else 0, listOf("bill-even" to t("chats.money.equally"), "bill-custom" to t("channels.info.custom")), Modifier.padding(start = 16.dp, end = 16.dp, top = 12.dp)) { k ->
                target = null; custom = k == 1; focus.clearFocus(); s.even()
                if (custom && cents > 0) target = ids.getOrNull(1)
            }
            Row(Modifier.fillMaxWidth().padding(top = 8.dp).horizontalScroll(rememberScrollState()).padding(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                faces.forEach { p ->
                    val id = p.id
                    val on = id in ids
                    val fixed = id == payer
                    val a by animateFloatAsState(if (on) 1f else 0.4f, tween(200), label = "on")
                    Column(Modifier.width(78.dp).padding(vertical = 4.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Column(
                            Modifier.semantics { selected = on; role = Role.Checkbox; contentDescription = p.name }.press(enabled = !fixed, scaleTo = 0.95f, haptic = true) { if (target == id) target = null; s.toggle(id, BILL_PEOPLE) },
                            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(3.dp),
                        ) {
                            Box {
                                Box(Modifier.alpha(a)) { PayerFace(p, 44.dp) }
                                if (!fixed) androidx.compose.animation.AnimatedVisibility(on, Modifier.align(Alignment.BottomEnd).offset(4.dp, 2.dp), enter = fadeIn(tween(120)) + androidx.compose.animation.scaleIn(Motion.springOf(0.3f, 0.3f), 0.4f), exit = fadeOut(tween(100)) + androidx.compose.animation.scaleOut(tween(120), 0.4f)) {
                                    Box(Modifier.size(18.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.check, c.metalText, size = 11.dp, stroke = 3.2f) }
                                }
                            }
                            Txt(name(id), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = c.foreground.copy(alpha = if (on) 1f else 0.5f), maxLines = 1, align = TextAlign.Center)
                        }
                        // What theirs comes to; tapped, the keys set it.
                        val lit = target == id
                        Box(
                            Modifier.alpha(if (on && cents > 0) 1f else 0f).height(28.dp).widthIn(max = 76.dp).semantics { role = Role.Button; contentDescription = name(id) + " " + formatPrice(shareOf(id), cur) }
                                .press(enabled = on && cents > 0, scaleTo = 0.94f, haptic = true) { custom = true; target = if (lit) null else id; focus.clearFocus() }.then(if (lit) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape)).padding(horizontal = 9.dp),
                            contentAlignment = Alignment.Center,
                        ) { RollText(shortPrice(shareOf(id), cur), P.type.caption.copy(fontSize = 12.5.sp), color = if (lit) c.metalText else if (s.own(id)) c.foreground else c.mutedForeground, weight = FontWeight.SemiBold) }
                    }
                }
            }
            }
            Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp)) {
                val asks = payer == mine.id && people.any { !it.outside }
                // On a short phone the button stands beside the words, so all of it is on the screen at once.
                val tight = androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp < 680
                val send: () -> Unit = send@{
                    if (sent) return@send
                    sent = true
                    val named = what.trim().replace(Regex("\\s+"), " ")
                    val to = if (payer == mine.id) pay.trim().replace(Regex("\\s+"), " ") else ""
                    if (payer == mine.id) kept.edit().putString("to:" + mine.id, to).apply()
                    val bill = Bill(named, cents, cur, ids, shares, to)
                    val sum = formatPrice(cents, cur)
                    val body = (if (named.isEmpty()) "" else "$named: ") + if (bill.even) t("chats.plan.costsEach", "total" to sum, "each" to formatPrice(bill.each, cur)) else sum
                    val names = people.filter { it.outside }
                    onSend(
                        JSONObject().put("bill", JSONObject().put("what", named).put("cents", cents).put("cur", cur).put("ids", JSONArray(ids)).put("shares", JSONArray(bill.shares)).apply {
                            if (to.isNotEmpty()) put("pay", to)
                            if (names.isNotEmpty()) put("names", JSONObject().apply { names.forEach { put(it.id, it.name) } })
                        }), body,
                    )
                    close()
                }
                Column(Modifier.fillMaxWidth().onFocusChanged { words = it.hasFocus }) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(Modifier.weight(1f)) { InviteField(what, { what = it }, t("chats.plan.costWhat"), max = 60) }
                        // How they can pay you back, kept from the last time: opened only to change it.
                        if (asks) app.parley.android.ui.components.CircleButton(Lucide.banknoteUp, t("chats.plan.payToHint"), Modifier.testTag("bill-pay"), size = 50.dp, dark = payOpen) { payOpen = !payOpen }
                        if (tight) Box(Modifier.width(92.dp)) { InviteButton(t(if (edit != null || people.all { it.outside }) "common.done" else "thread.composer.send"), enabled = s.ready, onClick = send) }
                    }
                    app.parley.android.ui.components.Folds(asks && payOpen) { Box(Modifier.padding(top = 8.dp)) { InviteField(pay, { pay = it }, t("chats.plan.payToHint"), max = PAY_CHARS, capitalize = false) } }
                }
                app.parley.android.ui.components.Folds(!words) { MoneyPad(s.digits, Modifier.padding(top = 10.dp), if (!pair && roomy && high < 830) 42.dp else padKey()) { feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove); s.type(it, target) } }
                if (!tight) Spacer(Modifier.height(10.dp))
                if (!tight) InviteButton(t(if (edit != null || people.all { it.outside }) "common.done" else "thread.composer.send"), enabled = s.ready, onClick = send)
            }
        }
    }
}

/** Paid, in a drawer: the green that reads on its ground. */
@Composable private fun paidInk() = if (P.colors.dark) PAID else app.parley.android.ui.theme.oklch(0.55, 0.15, 152.0)

/** One of a few, the picked one under a key of metal that slides between them. */
@Composable
private fun Ways(at: Int, all: List<Pair<String, String>>, modifier: Modifier, onPick: (Int) -> Unit) {
    val slid by animateFloatAsState(at.toFloat(), Motion.springOf(0.32f, 0.1f), label = "way")
    val rtl = androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl
    Box(modifier.widthIn(max = (124 * all.size).dp).fillMaxWidth().height(38.dp).glass(P.colors, CircleShape).padding(3.dp)) {
        Box(Modifier.fillMaxWidth(1f / all.size).height(32.dp).graphicsLayer { translationX = (if (rtl) -1 else 1) * slid * size.width }.metal(P.colors, CircleShape))
        Row {
            all.forEachIndexed { k, (tag, words) -> Box(Modifier.weight(1f).height(32.dp).testTag(tag).semantics { selected = k == at; role = Role.RadioButton }.press(scaleTo = 0.97f, haptic = true) { onPick(k) }.padding(horizontal = 6.dp), contentAlignment = Alignment.Center) {
                Txt(words, P.type.subhead.copy(fontSize = 13.5.sp), color = if (k == at) P.colors.metalText else P.colors.foreground.copy(alpha = 0.75f), weight = FontWeight.SemiBold, maxLines = 1)
            } }
        }
    }
}

/** A face; for someone who isn't on Parley, the letter of their name in a ring of dashes. */
@Composable
internal fun PayerFace(p: Payer, size: androidx.compose.ui.unit.Dp) {
    if (!p.outside) return Avatar(p.name, p.hue, p.photo, size)
    val ink = P.colors.foreground
    Box(
        Modifier.size(size).drawBehind {
            drawCircle(ink.copy(alpha = 0.06f))
            drawCircle(ink.copy(alpha = 0.38f), radius = this.size.minDimension / 2 - 1.dp.toPx(), style = androidx.compose.ui.graphics.drawscope.Stroke(1.6.dp.toPx(), pathEffect = androidx.compose.ui.graphics.PathEffect.dashPathEffect(floatArrayOf(3.5.dp.toPx(), 3.dp.toPx()))))
        },
        contentAlignment = Alignment.Center,
    ) { Txt(p.name.trim().take(1).uppercase(), P.type.headline.copy(fontSize = (size.value * 0.4f).sp, lineHeight = (size.value * 0.5f).sp), color = ink, weight = FontWeight.SemiBold) }
}

/** Money given back, all of it or a part: which way it went, how much, and a log entry saying so. Parley moves no money itself. */
internal fun paySheet(person: Payer, cur: String, net: Long, pay: String, chatId: String?) {
    val mine = ParleyApp.instance.repo.me.value ?: return
    val me = Payer(mine.id, mine.name, mine.hue, mine.photo)
    var typed by mutableStateOf(""); var custom by mutableStateOf(false); var theirs by mutableStateOf(net >= 0)
    val owed = kotlin.math.abs(net)
    var sent = false
    InviteSheets.show(t("chats.money.settle")) { close ->
        val context = androidx.compose.ui.platform.LocalContext.current
        val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
        val still = LocalReduceMotion.current
        val digits = minor(cur)
        fun centsOf(s: String) = s.toBigDecimalOrNull()?.movePointRight(digits)?.toLong() ?: 0L
        val cents = if (typed.isEmpty() && !custom) owed else centsOf(typed)
        val amount = formatPrice(cents, cur)
        val left = if ((net >= 0) == theirs) owed - cents else null
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            // Who gave it to who: tapped, the other way round.
            Row(Modifier.padding(top = 6.dp).testTag("pay-way").semantics { role = Role.Button; contentDescription = t(if (theirs) "chats.money.theyPaid" else "chats.money.youPaid", "name" to person.first, "amount" to amount) }.press(scaleTo = 0.97f, haptic = true) { theirs = !theirs }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                PayerFace(person, 58.dp)
                val turn by animateFloatAsState(if (theirs) 0f else 180f, if (still) tween(1) else Motion.springOf(0.42f, 0.2f), label = "turn")
                val flow = if (still) 0f else rememberInfiniteTransition(label = "flow").animateFloat(0f, 1f, androidx.compose.animation.core.infiniteRepeatable(tween(700, easing = androidx.compose.animation.core.LinearEasing)), label = "dots").value
                val rtl = androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl
                val line = P.colors.foreground
                androidx.compose.foundation.Canvas(Modifier.size(56.dp, 24.dp).graphicsLayer { rotationZ = turn; if (rtl) scaleX = -1f }) {
                    val y = size.height / 2; val step = 7.6.dp.toPx(); val r = 1.3.dp.toPx(); val end = 44.dp.toPx()
                    var x = r + flow * step
                    while (x < end) { drawCircle(line.copy(alpha = minOf(1f, x / step, (end - x) / step + 0.35f)), r, androidx.compose.ui.geometry.Offset(x, y)); x += step }
                    val tip = 52.dp.toPx(); val w = 7.dp.toPx(); val h = 6.5.dp.toPx(); val pen = 2.4.dp.toPx()
                    drawLine(line, androidx.compose.ui.geometry.Offset(tip - w, y - h), androidx.compose.ui.geometry.Offset(tip, y), pen, androidx.compose.ui.graphics.StrokeCap.Round)
                    drawLine(line, androidx.compose.ui.geometry.Offset(tip - w, y + h), androidx.compose.ui.geometry.Offset(tip, y), pen, androidx.compose.ui.graphics.StrokeCap.Round)
                }
                PayerFace(me, 58.dp)
            }
            Box(Modifier.padding(top = 14.dp)) { RollingText(if (typed.isEmpty()) formatPrice(cents, cur) else app.parley.android.ui.chats.moneyWords(typed, cur), P.type.title.copy(fontSize = 48.sp, lineHeight = 56.sp, letterSpacing = (-1.4).sp), P.colors.foreground, fromLeft = true) }
            Txt(if (left == null || owed == 0L || left < 0) "" else if (left > 0) t("chats.money.left", "amount" to formatPrice(left, cur)) else t("thread.bill.settled"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 20.sp), color = if (left == 0L) paidInk() else P.colors.foreground.copy(alpha = 0.65f), weight = FontWeight.Medium, modifier = Modifier.height(20.dp))
            if (owed > 1) {
                val half = (owed + 1) / 2
                Ways(if (custom) 2 else if (cents == half) 1 else 0, listOf("pay-all" to t("chats.money.all"), "pay-half" to t("chats.money.half"), "pay-custom" to t("channels.info.custom")), Modifier.padding(top = 10.dp)) { k ->
                    custom = k == 2
                    typed = if (k == 1) java.math.BigDecimal.valueOf(half, digits).let { x -> if (x.stripTrailingZeros().scale() <= 0) x.stripTrailingZeros() else x }.toPlainString() else ""
                }
            }
            MoneyPad(digits, Modifier.padding(top = 12.dp, bottom = 12.dp), padKey() + 2.dp) { k -> feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove); typed = typedMoney(if (custom) typed else "", k, digits); custom = true }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                if (pay.isNotEmpty() && !theirs) {
                    val way = payWay(pay, cents, cur, person.name, "Parley")
                    Row(Modifier.height(52.dp).semantics { role = Role.Button }.press(scaleTo = 0.97f, haptic = true) {
                        if (way is PayWay.Link) LinkGuard.open(way.url, true) else {
                            context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("Parley", pay))
                            Toasts.show(t("chats.plan.payCopied", "name" to person.first, "amount" to amount))
                        }
                    }.glass(P.colors, CircleShape).padding(horizontal = 20.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                        Icon(if (way is PayWay.Link) Lucide.arrowUpRight else Lucide.copy, P.colors.foreground, size = 17.dp, stroke = 2.2f)
                        Txt(t("chats.money.pay"), P.type.headline.copy(fontSize = 16.sp), color = P.colors.foreground, weight = FontWeight.SemiBold, maxLines = 1)
                    }
                }
                Box(Modifier.weight(1f)) {
                    InviteButton(t(if (theirs) "chats.money.theyPaid" else "chats.money.youPaid", "name" to person.first, "amount" to amount), enabled = cents > 0) {
                        if (sent) return@InviteButton
                        sent = true
                        val from = if (theirs) person else me; val to = if (theirs) me else person
                        val meta = JSONObject().put("paid", JSONObject().put("from", from.id).put("to", to.id).put("cents", cents).put("cur", cur).apply { if (person.outside) put("names", JSONObject().put(person.id, person.name)) })
                        app.parley.android.ui.money.Book.log(person.id, chatId, t("chats.money.sent", "from" to from.first, "to" to to.first, "amount" to amount), meta)
                        close()
                    }
                }
            }
        }
    }
}

/** A payment in the chat: who gave it to who, how much, and what is left between them. */
@Composable
internal fun PaidCard(m: MessageRow, paid: app.parley.android.data.MoneyPaid, top: (@Composable () -> Unit)? = null, stamp: @Composable () -> Unit) {
    val me = ParleyApp.instance.repo.me.value?.id
    val book = LocalBook.current
    val names = remember(m.metaJson) { runCatching { JSONObject(m.metaJson).getJSONObject("paid").optJSONObject("names") }.getOrNull() }
    fun person(id: String) = book.person(id).let { if (it.outside && names?.has(id) == true) Payer(id, names.optString(id), it.hue, "", true) else it }
    val from = person(paid.from); val to = person(paid.to)
    val line = book.ledger.pairs.firstOrNull { it.cur == paid.cur && setOf(it.a, it.b) == setOf(paid.from, paid.to) }?.lines?.firstOrNull { it.id == m.id }
    val off = m.id in book.ledger.gone
    val left = kotlin.math.abs(line?.after ?: 0L)
    val other = if (paid.from == me) paid.to else if (paid.to == me) paid.from else null
    Column(
        Modifier.width(BILL_WIDTH).background(CARD).press(enabled = other != null, scaleTo = 0.985f) { app.parley.android.ui.nav.Navigator.here?.get()?.push(app.parley.android.ui.nav.Route.Money(with = other)) }.testTag("paid-card")
            .padding(start = 13.dp, end = 11.dp, top = if (top == null) 10.dp else 6.dp, bottom = 9.dp),
    ) {
        top?.invoke()
        Row(Modifier.alpha(if (off) 0.45f else 1f), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Txt(t("chats.money.paidTo", "from" to from.first, "to" to to.first), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.72f), weight = FontWeight.Medium, maxLines = 1)
                Txt(shortPrice(paid.cents, paid.cur), P.type.title.copy(fontSize = 28.sp, lineHeight = 34.sp, letterSpacing = (-0.6).sp, textDecoration = if (off) androidx.compose.ui.text.style.TextDecoration.LineThrough else null), color = PAID, weight = FontWeight.SemiBold, maxLines = 1)
            }
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.theme.LocalPalette provides app.parley.android.ui.theme.Dark) {
                    PayerFace(from, 26.dp)
                    Icon(Lucide.chevronRight, Color.White.copy(alpha = 0.55f), size = 15.dp, stroke = 2.4f)
                    PayerFace(to, 26.dp)
                }
            }
        }
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Txt(if (off) t("chats.money.taken") else if (line == null) "" else if (left > 0) t("chats.money.left", "amount" to shortPrice(left, paid.cur)) else t("thread.bill.settled"), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = if (line != null && left == 0L && !off) PAID else Color.White.copy(alpha = 0.6f), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
            stamp()
        }
    }
}
