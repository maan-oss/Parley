package app.parley.android.ui.chats

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.formatPrice
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

// Cards and gifts on an invite, as the website has them (lib/plan-gifts.ts, plan-gift.tsx): an envelope a guest designs, with a note, a
// drawing, and money if they like, which goes from their bank to the host's outside Parley. Here: what one is, and the tile on the plan's
// page. The envelope is Letter.kt; making and opening one, GiftStage.kt; the book and the card for the venue, GiftBook.kt.

internal val UPI_ID = Regex("^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,30}$")
internal const val GIFT_WORDS = 240
internal const val GIFT_THANKS = 160
internal const val GIFT_NAME = 60
internal const val GIFT_DRAWING = 4200
internal const val GIFT_WAYS = 3
internal const val GIFT_AIMS = 4
internal const val GIFT_CENTS_MAX = 100_000_000_000L

private fun line(s: String, max: Int) = s.replace(Regex("\\s+"), " ").trim().take(max)
internal fun JSONArray?.lines(n: Int, max: Int): List<String> = if (this == null) emptyList() else (0 until length()).map { line(optString(it), max) }.filter { it.isNotEmpty() }.distinct().take(n)

/** How a plan's maker is paid (PlanBody.gifts): with no way to be, guests send notes alone. */
internal class GiftsTo(val ways: List<String> = emptyList(), val name: String = "", val cur: String = "", val aims: List<String> = emptyList()) {
    companion object {
        fun of(plan: JSONObject): GiftsTo? = plan.optJSONObject("gifts")?.let { g -> GiftsTo(g.optJSONArray("ways").lines(GIFT_WAYS, 200), line(g.optString("name"), GIFT_NAME), g.optString("cur").takeIf { it.matches(Regex("[A-Z]{3}")) }.orEmpty(), g.optJSONArray("aims").lines(GIFT_AIMS, 40)) }
    }
    val currency: String get() = cur.ifEmpty { app.parley.android.ui.settings.deviceCurrency() }
    val upi: String? get() = if (cur == "INR") ways.firstOrNull { UPI_ID.matches(it) } else null
    /** The code a UPI app reads (lib/plan-gifts.ts upiCode): without an amount, whoever scans it types their own. */
    fun code(cents: Long? = null): String? = upi?.let { u -> "upi://pay?pa=$u&pn=" + android.net.Uri.encode(name.take(40).ifEmpty { u }) + (if (cents != null && cents > 0) "&am=" + String.format(java.util.Locale.ROOT, "%.2f", cents / 100.0) else "") + "&cu=INR" }
}

internal data class GiftKept(val id: String, val who: String, val at: Long, val name: String, val cents: Long, val cur: String, val look: LetterLook, val words: String, val aim: String, val drawing: String, val cash: Boolean, val opened: Boolean, val got: Boolean, val thanks: String) {
    /** Nothing for a note alone. */
    val price: String get() = if (cents > 0) giftPrice(cents, cur) else ""
    val lines: List<CardLine> by lazy { drawingLines(drawing) }
    fun reply(opened: Boolean = this.opened, got: Boolean = this.got, thanks: String = this.thanks): GiftKept = copy(opened = opened, got = got, thanks = thanks)
    fun replyJson(): String = JSONObject().apply { if (opened) put("opened", true); if (got) put("got", true); if (thanks.isNotBlank()) put("thanks", thanks.trim().take(GIFT_THANKS)) }.toString()

    companion object {
        private val DRAWN = Regex("^[0-9a-z;:,]+$")
        fun of(o: JSONObject): GiftKept? {
            val g = o.optJSONObject("gift") ?: return null
            val r = o.optJSONObject("reply") ?: JSONObject()
            val name = line(g.optString("name"), GIFT_NAME); val cents = g.optLong("cents", -1); val cur = g.optString("cur")
            if (name.isEmpty() || cents < 0 || cents > GIFT_CENTS_MAX || !cur.matches(Regex("[A-Z]{3}"))) return null
            return GiftKept(o.optString("id"), o.optString("who"), o.optLong("at"), name, cents, cur, LetterArt.of(g.optJSONObject("look")), g.optString("words").trim().take(GIFT_WORDS), line(g.optString("aim"), 40), g.optString("drawing").takeIf { it.length <= GIFT_DRAWING && DRAWN.matches(it) }.orEmpty(), g.optBoolean("cash"), r.optBoolean("opened"), r.optBoolean("got"), line(r.optString("thanks"), GIFT_THANKS))
        }
        fun list(page: JSONObject): List<GiftKept> = page.optJSONArray("gifts")?.let { a -> (0 until a.length()).mapNotNull { i -> a.optJSONObject(i)?.let(::of) } }.orEmpty()
    }
}

internal fun giftJson(name: String, cents: Long, cur: String, look: LetterLook, words: String = "", aim: String = "", drawing: String = "", cash: Boolean = false): JSONObject =
    JSONObject().put("name", name.trim().take(GIFT_NAME)).put("cents", cents).put("cur", cur).put("look", look.json()).apply {
        if (words.isNotBlank()) put("words", words.trim().take(GIFT_WORDS)); if (aim.isNotEmpty() && cents > 0) put("aim", aim); if (drawing.isNotEmpty()) put("drawing", drawing); if (cash) put("cash", true)
    }

/** An amount as it is typed ("1,10,000", "20,50", "12.5"), as lib/money.ts amountFromText reads one; null for none. */
internal fun typedAmount(typed: String): Double? {
    var s = typed.map { if (it.isDigit()) Character.digit(it, 10).toString() else it.toString() }.joinToString("").filter { it in "0123456789.," }
    s = if (Regex(",\\d{1,2}$").containsMatchIn(s) && !Regex("\\.\\d*,").containsMatchIn(s)) s.replace(".", "").replace(',', '.') else s.replace(",", "")
    return s.toDoubleOrNull()?.takeIf { it > 0 }
}

/** A gift's amount as it is read: whole, never shortened, and rupees by their own sign wherever the phone is set for ("₹11,000", not "INR 11K"). */
internal fun giftPrice(cents: Long, cur: String): String = formatPrice(cents, cur).let { if (cur == "INR") it.replace(Regex("INR[\\s\\u00a0]*"), "\u20b9") else it }

/** How much smaller an amount is written so the whole of it fits (lib/money.ts amountFit): full size up to `room` characters. An amount is never cut or rounded. */
internal fun amountFit(text: String, room: Int): Float = minOf(1f, room.toFloat() / maxOf(1, text.length))

/** How many of a currency make about a dollar's worth of gift, where one of it is worth far less (lib/plan-gifts.ts GIFT_SCALE). */
private val GIFT_SCALE = mapOf("KRW" to 1000, "VND" to 10000, "IDR" to 5000, "CLP" to 500, "COP" to 2000, "PYG" to 5000, "UGX" to 2000, "TZS" to 1000, "ISK" to 100, "XAF" to 200, "XOF" to 200, "NGN" to 500, "HUF" to 200, "LKR" to 100, "PKR" to 100, "NPR" to 50, "BDT" to 50, "KES" to 50, "RUB" to 50, "PHP" to 20, "THB" to 20, "TRY" to 20, "EGP" to 20, "MXN" to 10, "CZK" to 20, "TWD" to 20, "SEK" to 10, "NOK" to 10, "DKK" to 10, "ZAR" to 10, "HKD" to 10, "CNY" to 5, "UAH" to 20, "PLN" to 5, "AED" to 5, "QAR" to 5, "SAR" to 5)

/** Amounts to pick from, in whole units (lib/plan-gifts.ts giftAmounts): rupees with the one over that a gift is given with, round numbers elsewhere. */
internal fun giftAmounts(cur: String): List<Long> =
    if (cur == "INR") listOf(101, 251, 501, 1100, 2100, 5100)
    else if (cur == "JPY") listOf(3000, 5000, 10000, 20000, 30000, 50000)
    else listOf(20L, 50, 100, 150, 200, 300).map { it * (GIFT_SCALE[cur] ?: if (app.parley.android.ui.settings.minorDigits(cur) == 0) 1000 else 1) }

/** How each of a few lies in the pile: across, down, and turned. */
private val LIE = listOf(Triple(0, 0, -3f), Triple(-34, -14, 8f), Triple(38, -10, -11f), Triple(-14, -30, -6f), Triple(22, -34, 13f))

/** The tile on the plan's page: for a guest, the way to send one and what became of theirs; for its maker, the post waiting to be opened, and the book. */
@Composable
internal fun GiftTile(id: String, key: String, to: GiftsTo?, list: List<GiftKept>, me: String, isMaker: Boolean, host: String, planTitle: String, day: Long, link: String, myName: String, off: Boolean, accent: Color, modifier: Modifier, onChanged: () -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    val engine = ParleyApp.instance.repo.engine
    val context = androidx.compose.ui.platform.LocalContext.current
    // What its maker just did shows at once; the server's word follows.
    var ahead by remember { mutableStateOf<Map<String, GiftKept>>(emptyMap()) }
    val shown = list.map { g -> ahead[g.id]?.let { a -> g.reply(a.opened || g.opened, a.got, a.thanks.ifEmpty { g.thanks }) } ?: g }
    // An alert for a new envelope is sealed with the plan's key: its maker's phone keeps it (Alerts.kt).
    LaunchedEffect(isMaker, to != null) { if (isMaker && to != null && PlanWatches.key(context, id) == null) PlanWatches.set(context, id, key) }
    suspend fun give(g: JSONObject): Boolean {
        val note = if (isMaker) "" to "" else planTitle to t("chats.plan.giftFromName", "name" to g.optString("name"))
        val ok = withContext(Dispatchers.IO) { runCatching { JSONObject(engine.planGift(id, key, g.toString(), note.first, note.second)).optBoolean("ok") }.getOrDefault(false) }
        if (ok) onChanged()
        return ok
    }
    suspend fun reply(g: GiftKept): Boolean {
        ahead = ahead + (g.id to g)
        val ok = withContext(Dispatchers.IO) { runCatching { JSONObject(engine.planGiftReply(id, key, g.id, g.replyJson())).optBoolean("ok") }.getOrDefault(false) }
        if (!ok) ahead = ahead - g.id
        onChanged()
        return ok
    }
    fun drop(g: GiftKept) { scope.launch { withContext(Dispatchers.IO) { runCatching { engine.planGiftReply(id, key, g.id, "") } }; onChanged() } }
    val title = t("chats.plan.giftTitle")
    val mark = remember(day) { val d = java.util.Date(if (day > 0) day else System.currentTimeMillis()); Postmark(java.text.SimpleDateFormat("d", app.parley.android.data.Fmt.javaLocale).format(d), java.text.SimpleDateFormat("MMM", app.parley.android.data.Fmt.javaLocale).format(d).uppercase(app.parley.android.data.Fmt.javaLocale).removeSuffix(".")) }
    GiftStages.keep(shown)

    if (isMaker) {
        if (to == null && list.isEmpty()) return
        val fresh = shown.filter { !it.cash && !it.opened }
        val open = { g: GiftKept -> GiftStages.open(g.id, title, host, mark) { reply(it) } }
        Column(modifier.padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 16.dp).testTag("gift-maker"), verticalArrangement = Arrangement.spacedBy(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            TileHead(Lucide.mail, title, accent)
            if (fresh.isNotEmpty()) Column(Modifier.testTag("gift-fresh").press(scaleTo = 0.98f, haptic = true) { open(fresh.first()) }.semantics { contentDescription = t("chats.plan.giftToOpen", "count" to fresh.size) }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.height(200.dp).fillMaxWidth(), contentAlignment = Alignment.Center) {
                    fresh.take(5).withIndex().reversed().forEach { (i, g) ->
                        val (x, y, r) = LIE[i]
                        Letter(g.look, 218.dp, Modifier.graphicsLayer { translationX = x.dp.toPx(); translationY = (y + 16).dp.toPx(); rotationZ = r }, to = host, from = g.name, mark = mark, pose = remember(g.id) { LetterPose(mark = 1f) })
                    }
                }
                Txt(t("chats.plan.giftToOpen", "count" to fresh.size), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold)
            }
            else if (list.isEmpty()) Txt(t("chats.plan.giftNone"), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, align = TextAlign.Center)
            GiftKey(t("chats.plan.giftBook"), Lucide.bookHeart, Modifier.fillMaxWidth().testTag("gift-book"), end = if (list.isEmpty()) "" else Fmt.number(list.size)) {
                GiftBook.show(to, planTitle, link, onOpen = open, onAdd = { give(it) }, onRemove = { drop(it) })
            }
        }
        return
    }
    val mine = shown.filter { it.who == me }
    if (mine.isEmpty() && (to == null || off)) return
    val start = { if (to != null) GiftStages.give(to, t("chats.plan.giftSend"), host, mine.lastOrNull()?.name ?: myName, mark) { give(it) } }
    Column(modifier.padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 16.dp).testTag("gift-guest"), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        TileHead(Lucide.mail, title, accent)
        if (mine.isEmpty()) {
            Box(Modifier.fillMaxWidth().height(146.dp).press(scaleTo = 0.98f) { start() }, contentAlignment = Alignment.Center) {
                val sets = LetterArt.sets
                Letter(sets[1], 150.dp, Modifier.graphicsLayer { translationX = -104.dp.toPx(); translationY = 10.dp.toPx(); rotationZ = -13f }.wrap(150.dp), to = host)
                Letter(sets[2], 150.dp, Modifier.graphicsLayer { translationX = 106.dp.toPx(); translationY = 4.dp.toPx(); rotationZ = 12f }.wrap(150.dp), to = host)
                Letter(sets[0], 184.dp, Modifier.graphicsLayer { rotationZ = -2.5f }, to = host)
            }
            Txt(t(if (to?.ways?.isNotEmpty() == true) "chats.plan.giftAsk" else "chats.plan.giftAskNote", "name" to host), P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp))
        } else mine.forEach { g ->
            val pose = remember(g.id, g.opened) { if (g.opened) LetterPose(turn = 1f, flap = 1f, crack = 1f) else LetterPose(turn = 1f) }
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(Modifier.padding(top = if (g.opened) 56.dp else 0.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Letter(g.look, 104.dp, pose = pose, opens = g.opened) { if (g.opened) Box(Modifier.matchParentSize().background(CREAM)) }
                    Column(Modifier.weight(1f)) {
                        if (g.cents > 0) Txt(g.price, P.type.title.copy(fontSize = 21.sp * amountFit(g.price, 12), lineHeight = 26.sp, letterSpacing = (-0.4).sp), weight = FontWeight.Bold)
                        else Txt(g.words.ifEmpty { t("chats.plan.giftJustNote") }, P.type.body.copy(fontSize = 16.sp, lineHeight = 22.sp), weight = FontWeight.Bold, maxLines = 1)
                        val green = Color(0xFF7EE2A0)
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (g.got) Icon(Lucide.check, green, size = 15.dp, stroke = 2.6f)
                            Txt(t(if (g.got) "chats.plan.giftGotBy" else if (g.opened) "chats.plan.giftOpenedBy" else "chats.plan.giftYours", "name" to host), P.type.footnote.copy(fontSize = 14.sp, lineHeight = 19.sp), color = if (g.got) green else c.mutedForeground)
                        }
                    }
                    // Sent by mistake: taken back while nobody has opened it.
                    if (!g.opened && !g.got) Box(Modifier.size(40.dp).semantics { contentDescription = t("common.delete") }.press(scaleTo = 0.9f) { drop(g) }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 17.dp, stroke = 2.1f) }
                }
                if (g.thanks.isNotEmpty()) Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(Color.White.copy(alpha = 0.1f)).padding(horizontal = 16.dp, vertical = 12.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Icon(Lucide.handHeart, accent, size = 19.dp, stroke = 1.9f)
                    Txt(g.thanks, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), modifier = Modifier.weight(1f))
                }
            }
        }
        if (to != null && !off) Box(Modifier.testTag("gift-give")) { if (mine.isEmpty()) InviteButton(t("chats.plan.giftSend")) { start() } else GiftKey(t("chats.plan.giftSend"), null, Modifier.fillMaxWidth(), tall = 48.dp) { start() } }
    }
}

/** An envelope wider than its place: it keeps its own size and runs off the edge. */
private fun Modifier.wrap(w: Dp): Modifier = this.requiredSize(w, w * 0.6667f)

@Composable
internal fun GiftKey(label: String, icon: app.parley.android.ui.icons.LineIcon?, modifier: Modifier = Modifier, end: String = "", tall: Dp = 46.dp, onClick: () -> Unit) {
    Row(modifier.height(tall).clip(CircleShape).background(Color.White.copy(alpha = 0.14f)).press(scaleTo = 0.98f, onClick = onClick).padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)) {
        if (icon != null) Icon(icon, Color.White, size = 17.dp, stroke = 2f)
        Txt(label, P.type.subhead.copy(fontSize = 15.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
        if (end.isNotEmpty()) Txt(end, P.type.subhead.copy(fontSize = 15.sp), color = Color.White.copy(alpha = 0.6f))
    }
}
