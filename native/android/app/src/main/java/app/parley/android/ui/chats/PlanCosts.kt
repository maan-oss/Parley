package app.parley.android.ui.chats

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandHorizontally
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.BiasAlignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asComposeRenderEffect
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.formatPrice
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

// A plan's costs, as plan-costs.tsx and plan-expense.tsx have them: what each person paid (in their own answer, so nobody writes
// over anyone else), split between everyone going, and who pays whom to settle up. An expense is added on a keypad of its own;
// one cost is split with chosen people by dropping them into it, the cost dividing like thick ink into a drop each. Parley never
// holds the money: marking a payment as made only counts it, and can be undone.

private const val COSTS_MAX = 20
private const val COST_CHARS = 60
private val COST_KINDS = listOf("food", "drinks", "transport", "stay", "activities", "shopping", "other")

internal class Transfer(val from: String, val to: String, val cents: Long)
internal class Split(val total: Long, val heads: Int, val each: Long, val transfers: List<Transfer>)

private fun objs(a: JSONArray?): List<JSONObject> = (0 until (a?.length() ?: 0)).mapNotNull { a!!.optJSONObject(it) }
private fun strs(a: JSONArray?): List<String> = (0 until (a?.length() ?: 0)).map { a!!.optString(it) }
private val Person.paid: List<JSONObject> get() = objs(answer.optJSONArray("paid"))
private val Person.settled: List<JSONObject> get() = objs(answer.optJSONArray("settled"))

/** lib/plan-costs.ts splitCosts, step for step: every phone and browser works out the same split to the cent. */
internal fun splitCosts(people: List<Person>): Split {
    val paid = LinkedHashMap<String, Long>()
    for (p in people) { val sum = p.paid.sumOf { it.optLong("cents") }; if (sum != 0L) paid[p.who] = sum }
    val total = paid.values.sum()
    if (total == 0L) return Split(0, 0, 0, emptyList())
    val share = HashMap<String, Long>()
    fun shareOut(amount: Long, sharing: List<Pair<String, Int>>) {
        val heads = sharing.sumOf { it.second }
        if (heads == 0 || amount == 0L) return
        val exact = sharing.map { (who, h) -> who to amount.toDouble() * h / heads }
        var left = amount - exact.sumOf { floor(it.second).toLong() }
        val extra = HashSet<String>()
        for (e in exact.sortedWith(compareByDescending<Pair<String, Double>> { it.second - floor(it.second) }.thenBy { it.first })) {
            if (left <= 0) break
            extra += e.first; left--
        }
        for ((who, x) in exact) share[who] = (share[who] ?: 0L) + floor(x).toLong() + if (who in extra) 1 else 0
    }
    var pot = 0L
    for (p in people) for (c in p.paid) {
        val with = strs(c.optJSONArray("with"))
        if (with.isNotEmpty()) shareOut(c.optLong("cents"), (listOf(p.who) + with.filter { it != p.who }).map { it to 1 }) else pot += c.optLong("cents")
    }
    val going = people.filter { it.choice == "yes" }
    val sharing = if (going.isNotEmpty()) going.map { it.who to it.heads } else paid.keys.map { it to 1 }
    val heads = sharing.sumOf { it.second }
    shareOut(pot, sharing)
    val balance = LinkedHashMap<String, Long>()
    fun add(who: String, n: Long) { balance[who] = (balance[who] ?: 0L) + n }
    paid.forEach { (who, n) -> add(who, n) }
    share.forEach { (who, n) -> add(who, -n) }
    for (p in people) for (s in p.settled) { add(p.who, s.optLong("cents")); add(s.optString("to"), -s.optLong("cents")) }
    class Due(val who: String, var n: Long)
    val order = compareByDescending<Due> { it.n }.thenBy { it.who }
    val owing = balance.filter { it.value < 0 }.map { Due(it.key, -it.value) }.sortedWith(order)
    val owed = balance.filter { it.value > 0 }.map { Due(it.key, it.value) }.sortedWith(order)
    val out = mutableListOf<Transfer>()
    var i = 0; var j = 0
    while (i < owing.size && j < owed.size) {
        val cents = min(owing[i].n, owed[j].n)
        if (cents > 0) out += Transfer(owing[i].who, owed[j].who, cents)
        owing[i].n -= cents; owed[j].n -= cents
        if (owing[i].n == 0L) i++
        if (owed[j].n == 0L) j++
    }
    return Split(total, heads, if (heads > 0) pot / heads else 0, out)
}

private fun minor(currency: String): Int = runCatching { java.util.Currency.getInstance(currency).defaultFractionDigits.coerceAtLeast(0) }.getOrDefault(2)

/** A cost's picture: its sort's object (assets/objects, the website's own). */
@Composable
private fun CostIcon(kind: String, size: Dp) {
    val context = LocalContext.current
    val img = remember(kind) {
        val name = if (kind in COST_KINDS) kind else "other"
        runCatching { context.assets.open("objects/cost-$name.webp").use { android.graphics.BitmapFactory.decodeStream(it) }.asImageBitmap() }.getOrNull()
    }
    if (img != null) Image(img, null, Modifier.size(size)) else Box(Modifier.size(size))
}

/**
 * A number that turns over to its new figures (RollingText): each figure that changed rolls up, or down when it falls, the rest
 * stay where they are. Counted from the right, so the ones keep their place as it grows; from the left for one being typed.
 */
@Composable
private fun RollingText(text: String, style: TextStyle, color: Color, weight: FontWeight = FontWeight.Bold, fromLeft: Boolean = false) {
    Row(Modifier.clearAndSetSemantics { contentDescription = text }) {
        text.forEachIndexed { i, ch ->
            key(if (fromLeft) i else text.length - i) {
                AnimatedContent(
                    ch,
                    transitionSpec = {
                        val up = targetState >= initialState
                        (slideInVertically(spring(0.78f, 420f)) { if (up) it else -it } + fadeIn(tween(120)))
                            .togetherWith(slideOutVertically(spring(1f, 420f)) { if (up) -it else it } + fadeOut(tween(120)))
                            .using(SizeTransform(clip = true) { _, _ -> spring(1f, 700f) })
                    },
                    label = "figure",
                ) { c -> Txt(c.toString(), style.copy(fontFeatureSettings = "tnum"), color = color, weight = weight, maxLines = 1) }
            }
        }
    }
}

private fun hueFor(p: Person?, who: String, makerId: String, makerHue: Int) = if (who == makerId) makerHue else planHue(who)
private fun photoOf(who: String): String = runCatching { ParleyApp.instance.repo.person(who)?.photo }.getOrNull().orEmpty()

@Composable
internal fun PlanCosts(
    plan: JSONObject, people: List<Person>, me: String, makerId: String, makerHue: Int, off: Boolean, accent: Color, tint: Color, modifier: Modifier,
    onAnswer: ((JSONObject) -> Unit)?, onCurrency: (String) -> Unit,
) {
    val c = P.colors
    val currency = plan.optString("currency").ifEmpty { "USD" }
    val money = { n: Long -> formatPrice(n, currency) }
    val mine = people.firstOrNull { it.who == me }
    val live = !off && onAnswer != null && mine != null
    val split = remember(people) { splitCosts(people) }
    val costs = people.flatMap { p -> p.paid.mapIndexed { i, x -> Triple(p, i, x) } }
    if (costs.isEmpty() && !live) return
    val nameOf = { who: String -> if (who == me) t("common.you") else people.firstOrNull { it.who == who }?.name ?: "?" }
    val hue = { who: String -> hueFor(null, who, makerId, makerHue) }
    // The newest answer, for a sheet that saves some time after it was opened.
    val paidNow by rememberUpdatedState(mine?.paid.orEmpty())
    val settled = mine?.settled.orEmpty()
    val savePaid = { list: List<JSONObject> -> onAnswer?.invoke(JSONObject().put("paid", JSONArray(list))); Unit }
    val saveSettled = { list: List<JSONObject> -> onAnswer?.invoke(JSONObject().put("settled", JSONArray(list))); Unit }

    Column(modifier.padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            TileHead(Lucide.receipt, t("chats.plan.costs"), accent, Modifier.weight(1f))
            if (split.total > 0) RollingText(
                if (split.heads > 1 && split.each > 0) t("chats.plan.costsEach", "total" to money(split.total), "each" to money(split.each)) else money(split.total),
                P.type.footnote.copy(fontSize = 13.sp), c.mutedForeground, FontWeight.Medium,
            )
        }
        costs.forEach { (p, i, x) ->
            val with = strs(x.optJSONArray("with"))
            Row(Modifier.fillMaxWidth().padding(top = 6.dp).padding(vertical = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.size(40.dp)) {
                    CostIcon(x.optString("kind"), 40.dp)
                    Avatar(p.name, hue(p.who), photoOf(p.who), 18.dp, Modifier.align(Alignment.BottomEnd).offset(4.dp, 4.dp))
                }
                Column(Modifier.weight(1f)) {
                    Txt(x.optString("what"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.Medium, maxLines = 1)
                    Txt(
                        if (with.isEmpty()) nameOf(p.who) else nameOf(p.who) + " · " + t("chats.plan.splitN", "count" to with.size + 1),
                        P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, maxLines = 1,
                    )
                }
                Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Txt(money(x.optLong("cents")), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold)
                    if (p.who == me && live && people.size > 1) Box(
                        Modifier.height(28.dp).clip(CircleShape).background(Color.White).semantics { role = Role.Button }.press(scaleTo = 0.94f) {
                            val others = people.filter { it.who != me }.map { SplitPerson(it.who, it.name, hue(it.who), photoOf(it.who)) }
                            splitSheet(x.optString("what"), x.optLong("cents"), currency, me, others, with, plan.optString("title")) { ids ->
                                savePaid(paidNow.mapIndexed { j, y -> if (j != i) y else JSONObject(y.toString()).apply { remove("with"); if (ids.isNotEmpty()) put("with", JSONArray(ids)) } })
                            }
                        }.padding(horizontal = 12.dp),
                        contentAlignment = Alignment.Center,
                    ) { Txt(t("chats.plan.split"), P.type.footnote.copy(fontSize = 12.5.sp), color = Color(0xFF111111), weight = FontWeight.SemiBold) }
                }
                if (p.who == me && live) Box(
                    Modifier.size(24.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.12f)).semantics { contentDescription = t("common.delete"); role = Role.Button }
                        .press(scaleTo = 0.88f) { savePaid(paidNow.filterIndexed { j, _ -> j != i }) },
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.x, Color.White.copy(alpha = 0.8f), size = 12.dp, stroke = 2.8f) }
            }
        }

        // Settling up: the fewest payments that make everyone square.
        AnimatedVisibility(split.transfers.isNotEmpty(), enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
            Column(Modifier.padding(top = 10.dp).fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Color.White.copy(alpha = 0.08f)).padding(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                split.transfers.forEach { x ->
                    val fromMe = x.from == me
                    val toMe = x.to == me
                    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(if (fromMe) Color.White.copy(alpha = 0.08f) else Color.Transparent).padding(horizontal = 10.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            val strong = fromMe || toMe
                            Txt(
                                if (fromMe) t("chats.plan.youOwe", "name" to nameOf(x.to)) else if (toMe) t("chats.plan.owesYou", "name" to nameOf(x.from)) else t("chats.plan.owes", "from" to nameOf(x.from), "to" to nameOf(x.to)),
                                P.type.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp), color = if (strong) c.foreground else c.mutedForeground, weight = if (strong) FontWeight.SemiBold else FontWeight.Normal, maxLines = 1, modifier = Modifier.weight(1f),
                            )
                            Txt(money(x.cents), P.type.body.copy(fontSize = 14.5.sp, fontFeatureSettings = "tnum"), color = if (strong) c.foreground else c.mutedForeground, weight = if (strong) FontWeight.SemiBold else FontWeight.Normal)
                        }
                        if (fromMe && live) Row(
                            Modifier.fillMaxWidth().height(40.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.14f)).semantics { role = Role.Button }
                                .press(scaleTo = 0.97f) { saveSettled(settled + JSONObject().put("to", x.to).put("cents", x.cents)) },
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                        ) {
                            Icon(Lucide.check, c.foreground, size = 14.dp, stroke = 2.4f)
                            Txt(t("chats.plan.markPaid"), P.type.subhead.copy(fontSize = 13.5.sp), weight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        }

        // What this person has paid back.
        settled.forEachIndexed { i, x ->
            val to = x.optString("to")
            Row(Modifier.fillMaxWidth().padding(top = 6.dp).padding(vertical = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Avatar(nameOf(to), hue(to), photoOf(to), 40.dp)
                Column(Modifier.weight(1f)) {
                    Txt(nameOf(to), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.Medium, maxLines = 1)
                    Txt(t("chats.plan.paidBack"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                }
                Column(horizontalAlignment = Alignment.End) {
                    Txt(money(x.optLong("cents")), P.type.body.copy(fontSize = 15.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.SemiBold)
                    if (live) Txt(t("chats.plan.undo"), P.type.footnote.copy(fontSize = 12.5.sp), weight = FontWeight.SemiBold, modifier = Modifier.semantics { role = Role.Button }.press(scaleTo = 0.94f) { saveSettled(settled.filterIndexed { j, _ -> j != i }) }.padding(vertical = 4.dp))
                }
            }
        }

        if (live && (mine?.paid?.size ?: 0) < COSTS_MAX) Row(
            Modifier.padding(top = 6.dp).height(44.dp).semantics { role = Role.Button }.press(scaleTo = 0.97f) {
                expenseSheet(currency, if (me == makerId) onCurrency else null) { cost -> savePaid(paidNow + cost) }
            }.padding(end = 8.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Icon(Lucide.plus, c.foreground, size = 17.dp, stroke = 2f)
            Txt(t("chats.plan.addExpense"), P.type.body.copy(fontSize = 14.5.sp), weight = FontWeight.Medium)
        }
    }
}

// ----- Adding an expense -----

private val CURRENCIES = listOf(
    "INR", "USD", "EUR", "GBP", "AUD", "CAD", "NZD", "SGD", "AED", "SAR", "QAR", "KWD", "BHD", "OMR", "PKR", "BDT", "LKR", "NPR",
    "IDR", "MYR", "PHP", "THB", "VND", "JPY", "KRW", "CNY", "HKD", "TWD", "BRL", "MXN", "ARS", "COP", "CLP", "PEN", "NGN", "KES",
    "GHS", "ZAR", "EGP", "MAD", "TRY", "ILS", "RUB", "UAH", "PLN", "CZK", "HUF", "RON", "SEK", "NOK", "DKK", "CHF",
)

private fun expenseSheet(startCurrency: String, onCurrency: ((String) -> Unit)?, onSave: (JSONObject) -> Unit) {
    var typed by mutableStateOf("")
    var kind by mutableStateOf("food")
    var what by mutableStateOf("")
    var saved by mutableStateOf(false)
    var currency by mutableStateOf(startCurrency)
    InviteSheets.show(t("chats.plan.addExpense")) { close ->
        val digits = minor(currency)
        val feel = LocalHapticFeedback.current
        val scope = rememberCoroutineScope()
        val point = java.text.DecimalFormatSymbols.getInstance(app.parley.android.data.Fmt.javaLocale).decimalSeparator
        val cents = typed.toBigDecimalOrNull()?.movePointRight(digits)?.toLong() ?: 0L
        // The amount as it will be written, with the decimals typed so far.
        val shown = remember(typed, currency) {
            val whole = typed.substringBefore('.').ifEmpty { "0" }
            val frac = if ('.' in typed) typed.substringAfter('.') else null
            formatPrice((whole.toLongOrNull() ?: 0L) * Math.pow(10.0, digits.toDouble()).toLong(), currency) + (if (frac != null) point + frac else "")
        }
        fun press(k: Char) {
            feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
            typed = when {
                k == '<' -> typed.dropLast(1)
                k == '.' -> if (digits == 0 || '.' in typed) typed else typed.ifEmpty { "0" } + "."
                '.' in typed && typed.substringAfter('.').length >= digits -> typed
                '.' !in typed && typed.length >= 8 -> typed
                typed == "0" -> k.toString()
                else -> typed + k
            }
        }
        val names = COST_KINDS.associateWith { t("chats.plan.kind.$it") }
        Column(Modifier.fillMaxWidth().padding(bottom = 16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Box(Modifier.padding(top = 10.dp, bottom = 12.dp)) {
                RollingText(shown, P.type.title.copy(fontSize = 52.sp, lineHeight = 60.sp, letterSpacing = (-1.5).sp), if (typed.isEmpty()) Color.White.copy(alpha = 0.3f) else Color.White, fromLeft = true)
            }
            // Its maker sets the currency for the whole plan.
            if (onCurrency != null) {
                var listing by remember { mutableStateOf(false) }
                Row(
                    Modifier.height(36.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.12f)).semantics { contentDescription = t("chats.plan.currency") + " " + currency; role = Role.Button }.press(scaleTo = 0.95f) { listing = !listing }.padding(horizontal = 14.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) { Txt(currency, P.type.subhead.copy(fontSize = 13.5.sp), color = Color.White, weight = FontWeight.SemiBold); Icon(Lucide.chevronDown, Color.White.copy(alpha = 0.7f), size = 14.dp, stroke = 2.2f) }
                AnimatedVisibility(listing) {
                    Row(Modifier.padding(top = 10.dp).horizontalScroll(rememberScrollState()).padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        (listOf(currency) + CURRENCIES.filter { it != currency }).forEach { code ->
                            Box(Modifier.height(40.dp).clip(CircleShape).background(if (code == currency) Color.White else Color.White.copy(alpha = 0.1f)).semantics { selected = code == currency }.press(scaleTo = 0.95f) { currency = code; typed = typed.substringBefore('.'); listing = false }.padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
                                Txt(code, P.type.subhead.copy(fontSize = 13.5.sp), color = if (code == currency) Color(0xFF111111) else Color.White, weight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            } else Txt(currency, P.type.subhead.copy(fontSize = 13.sp), color = Color.White.copy(alpha = 0.6f), weight = FontWeight.SemiBold)
            Row(Modifier.padding(top = 14.dp).horizontalScroll(rememberScrollState()).padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                COST_KINDS.forEach { k ->
                    val on = k == kind
                    val grow by animateFloatAsState(if (on) 1.12f else 1f, spring(0.55f, 420f), label = "kind")
                    Column(
                        Modifier.size(78.dp, 86.dp).clip(RoundedCornerShape(20.dp)).background(Color.White.copy(alpha = if (on) 0.16f else 0.08f)).border(2.dp, if (on) Color.White else Color.Transparent, RoundedCornerShape(20.dp))
                            .semantics { selected = on; role = Role.RadioButton }.press(scaleTo = 0.94f, haptic = true) { kind = k },
                        verticalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterVertically), horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Box(Modifier.graphicsLayer { scaleX = grow; scaleY = grow }) { CostIcon(k, 38.dp) }
                        Txt(names[k].orEmpty(), P.type.caption.copy(fontSize = 12.5.sp), color = Color.White.copy(alpha = if (on) 1f else 0.7f), weight = if (on) FontWeight.SemiBold else FontWeight.Medium, maxLines = 1)
                    }
                }
            }
            Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                InviteField(what, { what = it }, t("calls.schedule.note"), max = COST_CHARS)
                Box(Modifier.height(4.dp))
                listOf("123", "456", "789", (if (digits > 0) "." else " ") + "0<").forEach { line ->
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        line.forEach { k ->
                            val label = if (k == '<') t("chats.plan.deleteDigit") else if (k == '.') point.toString() else app.parley.android.data.Fmt.number(k.digitToIntOrNull() ?: 0)
                            if (k == ' ') Box(Modifier.weight(1f)) else Box(
                                Modifier.weight(1f).height(52.dp).clip(RoundedCornerShape(16.dp)).background(if (k.isDigit()) Color.White.copy(alpha = 0.1f) else Color.Transparent)
                                    .semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.95f) { press(k) },
                                contentAlignment = Alignment.Center,
                            ) {
                                if (k == '<') Icon(Lucide.delete, Color.White, size = 24.dp, stroke = 1.9f)
                                else Txt(label, P.type.title.copy(fontSize = 24.sp), color = Color.White, weight = FontWeight.Medium, modifier = Modifier.clearAndSetSemantics { })
                            }
                        }
                    }
                }
                Box(Modifier.height(4.dp))
                InviteButton(if (saved) t("chats.plan.saved") else t("chats.plan.saveExpense"), enabled = cents > 0) {
                    if (saved) return@InviteButton
                    saved = true
                    feel.performHapticFeedback(HapticFeedbackType.LongPress)
                    val cost = JSONObject().put("what", what.trim().replace(Regex("\\s+"), " ").ifEmpty { names[kind].orEmpty() }.take(COST_CHARS)).put("cents", cents).put("kind", kind)
                    if (currency != startCurrency) onCurrency?.invoke(currency)
                    onSave(cost)
                    scope.launch { delay(420); close() }
                }
            }
        }
    }
}

// ----- Splitting a cost -----

internal class SplitPerson(val who: String, val name: String, val hue: Int, val photo: String)

private class Spot(val id: String, val x: Float, val y: Float, val r: Float)

/** Where the drops sit: you alone in the middle; one to your right, the next to your left; from three, a ring round you. In dp. */
private fun spotsOf(ids: List<String>, w: Float, h: Float): List<Spot> {
    val cx = w / 2; val cy = h / 2
    return when (ids.size) {
        1 -> listOf(Spot(ids[0], cx, cy, min(82f, h * 0.3f)))
        2 -> min(70f, w * 0.205f).let { r -> listOf(Spot(ids[0], cx - r * 0.93f, cy, r), Spot(ids[1], cx + r * 0.93f, cy, r)) }
        3 -> min(59f, w * 0.168f).let { r -> listOf(Spot(ids[0], cx, cy, r), Spot(ids[1], cx + r * 1.86f, cy, r), Spot(ids[2], cx - r * 1.86f, cy, r)) }
        else -> {
            val ring = ids.size - 1
            val r = minOf(if (ring <= 3) 51f else 47f, (h - 8) / (if (ring <= 3) 5.1f else 5.6f), if (ring <= 5) 60f else 250f / ring)
            val far = max(r * 1.84f, (r * 0.93f) / sin(PI / ring).toFloat())
            val dy = if (ring == 3) r * 0.3f else 0f
            listOf(Spot(ids[0], cx, cy + dy, r)) + ids.drop(1).mapIndexed { i, id ->
                val a = (-PI / 2 + i.toDouble() / ring * PI * 2).toFloat()
                Spot(id, cx + cos(a) * far, cy + dy + sin(a) * far, r)
            }
        }
    }
}

private class Drop(var x: Float, var y: Float, var r: Float) { var vx = 0f; var vy = 0f; var vr = 0f }

/** The request on its way up out of the drawer, and what it says once it's there (SentPill). */
private object SplitSent {
    class Gone(val x: Float, val y: Float, val people: List<SplitPerson>, val amount: String)
    var now by mutableStateOf<Gone?>(null)
}

private val INK = Color(0xFFF6F4EE)
private val ON_INK = Color(0xFF17161A)

private fun splitSheet(what: String, cents: Long, currency: String, me: String, people: List<SplitPerson>, value: List<String>, planTitle: String, onSave: (List<String>) -> Unit) {
    var picked by mutableStateOf(value.filter { v -> people.any { it.who == v } })
    var melting by mutableStateOf(false)
    var left by mutableStateOf(false)
    InviteSheets.show(t("chats.plan.splitTitle", "amount" to formatPrice(cents, currency))) { close ->
        val density = LocalDensity.current
        val feel = LocalHapticFeedback.current
        val scope = rememberCoroutineScope()
        val still = !android.animation.ValueAnimator.areAnimatorsEnabled()
        val shares = remember(picked) { val n = picked.size + 1; val base = cents / n; val left = (cents - base * n).toInt(); List(n) { base + if (it < left) 1 else 0 } }
        val ids = listOf(me) + picked
        var outer by remember { mutableStateOf<LayoutCoordinates?>(null) }
        var stage by remember { mutableStateOf<LayoutCoordinates?>(null) }
        var wide by remember { mutableFloatStateOf(340f) }
        val tall = 280f
        val spots = remember(ids, wide) { spotsOf(ids, wide, tall) }
        val drops = remember { LinkedHashMap<String, Drop>() }
        var frame by remember { mutableIntStateOf(0) }
        // Who is in the hand, and where (in the stage's dp), and whether they're over a drop.
        var held by remember { mutableStateOf<String?>(null) }
        var hand by remember { mutableStateOf(Offset.Zero) }
        var near by remember { mutableStateOf(false) }
        var lip by remember { mutableFloatStateOf(0f) }
        val dropped = remember { arrayOfNulls<Offset>(1) }
        fun nearAny(p: Offset) = drops.values.any { hypot(it.x - p.x, it.y - p.y) < it.r + 40f }
        val toggle = { who: String ->
            feel.performHapticFeedback(HapticFeedbackType.LongPress)
            picked = if (who in picked) picked - who else picked + who
        }

        // The jelly: every drop a round on a loose, slow spring to where it sits. Runs only while something moves.
        LaunchedEffect(spots, melting, held != null && near) {
            for (s in spots) if (s.id !in drops) {
                val src = drops[me]
                val from = dropped[0]
                val start = from ?: src?.let { Offset(it.x + (s.x - it.x) * 0.12f, it.y + (s.y - it.y) * 0.12f) } ?: Offset(s.x, s.y)
                drops[s.id] = Drop(start.x, start.y, if (src != null) 24f else if (still) s.r else 8f)
                if (src != null) { src.vx -= (s.x - src.x) * 2.2f; src.vr -= 90f }
            }
            dropped[0] = null
            var last = 0L
            while (true) {
                val moving = withFrameNanos { now ->
                    var dt = if (last == 0L) 1f / 60 else min(0.04f, (now - last) / 1e9f)
                    last = now
                    var go = false
                    while (dt > 0f) {
                        val s = min(dt, 1f / 120); dt -= s
                        val src = drops[me]
                        for ((id, b) in drops) {
                            val spot = spots.firstOrNull { it.id == id }
                            val tx: Float; val ty: Float; val tr: Float
                            if (melting) { tx = wide / 2; ty = tall / 2; tr = if (id == me) 62f else 34f }
                            else if (spot != null) { tx = spot.x; ty = spot.y; tr = spot.r }
                            else { tx = src?.x ?: b.x; ty = src?.y ?: b.y; tr = 0f }
                            val stiff = if (still) 900f else if (melting) 95f else 62f
                            val drag = if (still) 60f else if (melting) 15f else 7.4f
                            b.vx += ((tx - b.x) * stiff - b.vx * drag) * s
                            b.vy += ((ty - b.y) * stiff - b.vy * drag) * s
                            b.vr += ((tr - b.r) * 95f - b.vr * 8.5f) * s
                            b.x += b.vx * s; b.y += b.vy * s; b.r = max(0f, b.r + b.vr * s)
                            if (abs(b.vx) + abs(b.vy) + abs(b.vr) > 0.8f || abs(tr - b.r) > 0.15f) go = true
                        }
                    }
                    drops.entries.removeAll { (id, b) -> spots.none { it.id == id } && b.r < 2f }
                    val lipTo = if (held != null && near) 34f else 0f
                    lip += (lipTo - lip) * 0.22f
                    if (abs(lipTo - lip) > 0.3f) go = true else lip = lipTo
                    frame++
                    go
                }
                if (!moving) break
            }
        }

        Box(Modifier.fillMaxWidth().onGloballyPositioned { outer = it }) {
            Column(Modifier.fillMaxWidth().padding(bottom = 16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Txt(what, P.type.subhead.copy(fontSize = 14.5.sp), color = Color.White.copy(alpha = 0.6f), maxLines = 1, modifier = Modifier.padding(horizontal = 20.dp))
                Box(Modifier.fillMaxWidth().padding(horizontal = 20.dp).height(tall.dp).onGloballyPositioned { stage = it; wide = with(density) { it.size.width.toDp().value } }) {
                    // Blurred, then the see-through pulled back hard, so drops near each other run together (Android 12 and newer;
                    // before that they are plain rounds on necks).
                    val goo = remember(density) {
                        if (android.os.Build.VERSION.SDK_INT < 31) null else {
                            val b = 9f * density.density
                            val hard = android.graphics.ColorMatrix(floatArrayOf(1f, 0f, 0f, 0f, 0f, 0f, 1f, 0f, 0f, 0f, 0f, 0f, 1f, 0f, 0f, 0f, 0f, 0f, 28f, -13f * 255f))
                            android.graphics.RenderEffect.createColorFilterEffect(android.graphics.ColorMatrixColorFilter(hard), android.graphics.RenderEffect.createBlurEffect(b, b, android.graphics.Shader.TileMode.DECAL)).asComposeRenderEffect()
                        }
                    }
                    if (!left) Canvas(Modifier.fillMaxSize().graphicsLayer { renderEffect = goo; clip = false }) {
                        frame
                        val d = density.density
                        val src = drops[me]
                        for ((id, b) in drops) {
                            if (src != null && id != me) {
                                // The neck to the one it came out of: thick while close, thinning as it is drawn out, then gone.
                                val gap = hypot(b.x - src.x, b.y - src.y) - src.r - b.r
                                val neck = max(0f, min(b.r, src.r) * 1.15f * (1 - max(0f, gap + b.r * 0.55f) / max(1f, b.r * 0.85f)))
                                if (neck > 0f) drawLine(INK, Offset(src.x * d, src.y * d), Offset(b.x * d, b.y * d), neck * d, StrokeCap.Round)
                            }
                            // Stretched along its way by its speed, its volume kept.
                            val k = min(0.2f, hypot(b.vx, b.vy) / 1700f)
                            rotate(atan2(b.vy, b.vx) * 180f / PI.toFloat(), Offset(b.x * d, b.y * d)) {
                                val rx = b.r * (1 + k) * d; val ry = b.r * (1 - k * 0.8f) * d
                                drawOval(INK, Offset(b.x * d - rx, b.y * d - ry), Size(rx * 2, ry * 2))
                            }
                        }
                        if (lip > 0.4f) drawCircle(INK, lip * d, Offset(hand.x * d, hand.y * d))
                    }
                    val face by animateFloatAsState(if (melting) 0f else 1f, tween(140), label = "faces")
                    ids.forEachIndexed { i, id ->
                        key(id) {
                            val r = spots[i].r
                            val p = people.firstOrNull { it.who == id }
                            val amount = formatPrice(shares[i], currency)
                            val come = remember { Animatable(if (i == 0) 1f else 0f) }
                            LaunchedEffect(Unit) { delay(if (i == 0) 0 else 120); come.animateTo(1f, tween(220)) }
                            Column(
                                Modifier.size((r * 2).dp).graphicsLayer {
                                    frame
                                    val b = drops[id]
                                    translationX = ((b?.x ?: spots[i].x) - r) * density.density; translationY = ((b?.y ?: spots[i].y) - r) * density.density
                                    val k = min(1.08f, (b?.r ?: r) / r); scaleX = k; scaleY = k; alpha = face * come.value
                                }.then(if (p == null) Modifier else Modifier.semantics { contentDescription = "${p.name} $amount" }.press(scaleTo = 1f) { if (!melting) toggle(id) }),
                                verticalArrangement = Arrangement.spacedBy(5.dp, Alignment.CenterVertically), horizontalAlignment = Alignment.CenterHorizontally,
                            ) {
                                if (p == null) Txt(t("chats.plan.youPay"), P.type.footnote.copy(fontSize = max(11f, r * 0.2f).sp), color = ON_INK.copy(alpha = 0.6f), weight = FontWeight.Medium, maxLines = 1)
                                else Avatar(p.name, p.hue, p.photo, (r * 0.62f).dp)
                                val size = min(r * 0.5f, r * 1.45f / max(3f, amount.length * 0.58f))
                                RollingText(amount, P.type.title.copy(fontSize = size.sp, lineHeight = (size * 1.15f).sp, letterSpacing = (-0.5).sp), ON_INK)
                            }
                        }
                    }
                }
                Txt(t("chats.plan.splitHint"), P.type.subhead.copy(fontSize = 14.sp), color = Color.White.copy(alpha = 0.6f), modifier = Modifier.padding(top = 4.dp, bottom = 12.dp))
                Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    people.forEach { p ->
                        val on = p.who in picked
                        val lifted = held == p.who
                        val at = remember { arrayOfNulls<LayoutCoordinates>(1) }
                        val inNow by rememberUpdatedState(on)
                        val busy by rememberUpdatedState(melting)
                        val fade by animateFloatAsState(if (lifted) 0.2f else if (on) 0.35f else 1f, tween(200), label = "row")
                        Column(
                            Modifier.width(64.dp).onGloballyPositioned { at[0] = it }
                                .semantics { contentDescription = p.name; selected = on; role = Role.Checkbox; onClick { if (!busy) toggle(p.who); true } }
                                .pointerInput(p.who) {
                                    awaitEachGesture {
                                        val down = awaitFirstDown()
                                        fun onStage(x: Offset): Offset {
                                            val s = stage ?: return Offset.Zero
                                            val me0 = at[0]?.takeIf { it.isAttached } ?: return Offset.Zero
                                            return s.localPositionOf(me0, x) / density.density
                                        }
                                        // A quick tap puts them in (or takes them out); held a moment, they come up into the hand;
                                        // moved at once, the row scrolls.
                                        var tapped = false
                                        val moved = withTimeoutOrNull(180) {
                                            while (true) {
                                                val ch = awaitPointerEvent().changes.firstOrNull { it.id == down.id } ?: return@withTimeoutOrNull true
                                                if (!ch.pressed) { tapped = true; ch.consume(); return@withTimeoutOrNull true }
                                                if (ch.isConsumed || (ch.position - down.position).getDistance() > viewConfiguration.touchSlop) return@withTimeoutOrNull true
                                            }
                                            @Suppress("UNREACHABLE_CODE") true
                                        }
                                        if (tapped) { if (!busy) toggle(p.who); return@awaitEachGesture }
                                        if (moved != null || inNow || busy) return@awaitEachGesture
                                        feel.performHapticFeedback(HapticFeedbackType.LongPress)
                                        hand = onStage(down.position); near = false; held = p.who
                                        var let = false
                                        while (true) {
                                            val ch = awaitPointerEvent().changes.firstOrNull { it.id == down.id } ?: break
                                            hand = onStage(ch.position)
                                            val n = nearAny(hand)
                                            if (n != near) { near = n; if (n) feel.performHapticFeedback(HapticFeedbackType.TextHandleMove) }
                                            ch.consume()
                                            if (!ch.pressed) { let = true; break }
                                        }
                                        if (let && near) { dropped[0] = hand; toggle(p.who) }
                                        near = false; held = null
                                    }
                                },
                            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Avatar(p.name, p.hue, p.photo, 56.dp, Modifier.alpha(fade))
                            Txt(p.name.trim().split(" ").first(), P.type.footnote.copy(fontSize = 13.sp), color = Color.White.copy(alpha = if (on || lifted) 0.4f else 1f), weight = FontWeight.Medium, maxLines = 1)
                        }
                    }
                }
                Box(Modifier.padding(start = 16.dp, end = 16.dp, top = 18.dp)) {
                    val owed = formatPrice(shares.drop(1).sum(), currency)
                    InviteButton(
                        if (picked.isNotEmpty()) t("chats.plan.splitRequest") + " " + owed else if (value.isNotEmpty()) t("chats.plan.splitEveryone") else t("chats.plan.splitAdd"),
                        enabled = !melting && (picked.isNotEmpty() || value.isNotEmpty()),
                    ) {
                        if (melting) return@InviteButton
                        feel.performHapticFeedback(HapticFeedbackType.LongPress)
                        if (picked.isEmpty()) { onSave(emptyList()); close(); return@InviteButton }
                        val chosen = picked
                        val asks = chosen.mapIndexed { i, w -> w to shares[i + 1] }.filter { it.first !in value }
                        melting = true
                        scope.launch {
                            delay(if (still) 60 else 560)
                            // Now one drop: it leaves the drawer from exactly where it is.
                            val mid = stage?.takeIf { it.isAttached }?.let { it.positionInWindow() + Offset(it.size.width / 2f, it.size.height / 2f) } ?: Offset.Zero
                            left = true
                            SplitSent.now = SplitSent.Gone(mid.x, mid.y, chosen.mapNotNull { w -> people.firstOrNull { it.who == w } }, owed)
                            onSave(chosen)
                            // Each of them on Parley who wasn't in it before is asked for their share in their own chat.
                            val repo = ParleyApp.instance.repo
                            repo.scope.launch(kotlinx.coroutines.Dispatchers.IO) {
                                for ((w, share) in asks) runCatching {
                                    if (repo.person(w) == null) return@runCatching
                                    val chat = repo.engine.openDirect(w)
                                    repo.engine.sendText(chat, t("chats.plan.splitMessage", "what" to what, "share" to formatPrice(share, currency), "total" to formatPrice(cents, currency), "plan" to planTitle), null)
                                }
                            }
                            close()
                        }
                    }
                }
            }
            // The one in the hand, over everything on the sheet.
            val up = people.firstOrNull { it.who == held }
            val s = stage; val o = outer
            if (up != null && s != null && o != null && s.isAttached && o.isAttached) {
                val size by animateFloatAsState(if (near) 0.76f else 1.08f, spring(0.55f, 420f), label = "held")
                val base = o.localPositionOf(s, Offset.Zero)
                Avatar(up.name, up.hue, up.photo, 60.dp, Modifier.zIndex(2f).offset { IntOffset((base.x + (hand.x - 30) * density.density).roundToInt(), (base.y + (hand.y - 30) * density.density).roundToInt()) }.graphicsLayer { scaleX = size; scaleY = size }.border(3.dp, Color.White, CircleShape))
            }
        }
    }
}

/** The drop on its way up from the drawer, drawn long and thin by its speed, opening at the top as a pill that says it has gone. */
@Composable
internal fun SplitSentPill(top: Dp) {
    val gone = SplitSent.now ?: return
    val density = LocalDensity.current
    key(gone) {
        val fly = remember { Animatable(0f) }
        val leave = remember { Animatable(0f) }
        var there by remember { mutableStateOf(false) }
        var home by remember { mutableStateOf<Offset?>(null) }
        val feel = LocalHapticFeedback.current
        LaunchedEffect(Unit) {
            fly.animateTo(1f, tween(620, easing = FastOutSlowInEasing))
            feel.performHapticFeedback(HapticFeedbackType.LongPress)
            there = true
            delay(3000)
            leave.animateTo(1f, tween(260))
            if (SplitSent.now === gone) SplitSent.now = null
        }
        Box(Modifier.fillMaxWidth().zIndex(9f).padding(top = top + 12.dp, start = 16.dp, end = 16.dp), contentAlignment = BiasAlignment(0f, -1f)) {
            Row(
                Modifier.onGloballyPositioned { if (home == null) home = it.positionInWindow() + Offset(it.size.width / 2f, it.size.height / 2f) }
                    .graphicsLayer {
                        val f = fly.value; val h = home ?: Offset(gone.x, gone.y)
                        // Thin and long halfway, a little flat as it lands.
                        val mid = sin(f * PI).toFloat()
                        val k = 124f / 52f * (1 - f) + f
                        translationX = (gone.x - h.x) * (1 - f); translationY = (gone.y - h.y) * (1 - f) - leave.value * 90.dp.toPx()
                        scaleX = k * (1 - 0.5f * mid); scaleY = k * (1 + 0.35f * mid)
                        alpha = 1f - leave.value
                    }
                    .clip(CircleShape).background(INK).height(52.dp).widthIn(min = 52.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                AnimatedVisibility(there, enter = expandHorizontally(spring(0.8f, 380f)) + fadeIn(tween(240, 80))) {
                    Row(Modifier.padding(start = 10.dp, end = 20.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(horizontalArrangement = Arrangement.spacedBy((-8).dp)) { gone.people.take(3).forEach { Avatar(it.name, it.hue, it.photo, 32.dp, Modifier.border(2.dp, INK, CircleShape)) } }
                        Txt(t("chats.plan.requestSent"), P.type.headline.copy(fontSize = 15.5.sp), color = ON_INK, weight = FontWeight.SemiBold, maxLines = 1)
                        Txt(gone.amount, P.type.headline.copy(fontSize = 15.5.sp, fontFeatureSettings = "tnum"), color = ON_INK.copy(alpha = 0.6f), weight = FontWeight.Medium, maxLines = 1)
                    }
                }
            }
        }
    }
}
