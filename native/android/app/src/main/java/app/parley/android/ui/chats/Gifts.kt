package app.parley.android.ui.chats

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.FastOutLinearInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.GenericShape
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
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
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
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import kotlin.math.max
import kotlin.math.roundToInt

// Shagun on an invite, as the website has it (lib/plan-gifts.ts, plan-gift.tsx, gift-envelope.tsx): a gift of money in an envelope, given
// here, paid outside Parley, and opened by the plan's maker. Here: what a gift is, the envelope itself, and the tile on the plan's page.
// Giving and opening are GiftStage.kt; the book and the card for the venue, GiftBook.kt.

internal val UPI_ID = Regex("^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,30}$")
internal const val GIFT_WORDS = 160
internal const val GIFT_NAME = 60
internal const val GIFT_CENTS_MAX = 1_000_000_000L

/** An envelope's picture, its own colour, the screen's behind it (deep enough for white words), and what is written on it. */
internal class EnvelopeLook(val id: String, val colour: Color, val stage: Color, val ink: Color)
internal val ENVELOPES = listOf(
    EnvelopeLook("red", Color(0xFFA51212), Color(0xFFA51212), Color(0xFFFFE3A3)),
    EnvelopeLook("marigold", Color(0xFFE3A510), Color(0xFF9A5A08), Color(0xFF5A2A00)),
    EnvelopeLook("lotus", Color(0xFF0A4A25), Color(0xFF0A4A25), Color(0xFFFFE3A3)),
    EnvelopeLook("peacock", Color(0xFF0A2250), Color(0xFF123070), Color(0xFFFFE3A3)),
    EnvelopeLook("rose", Color(0xFFD9A9A1), Color(0xFF8C4C56), Color(0xFF5A2430)),
    EnvelopeLook("ivory", Color(0xFFEADFC8), Color(0xFF775D36), Color(0xFF5A4216)),
)

/** Where a plan's gifts go (PlanBody.gifts). */
internal class GiftsTo(val upi: String, val name: String, val other: String) {
    companion object {
        fun of(plan: JSONObject): GiftsTo? = plan.optJSONObject("gifts")?.let { g ->
            GiftsTo(g.optString("upi").trim().takeIf { UPI_ID.matches(it) }.orEmpty(), g.optString("name").trim().take(GIFT_NAME), g.optString("other").trim().take(200)).takeIf { it.upi.isNotEmpty() || it.other.isNotEmpty() }
        }
    }
    /** The code a UPI app reads (lib/plan-gifts.ts upiCode): without an amount, whoever scans it types their own. */
    fun code(cents: Long? = null): String = "upi://pay?pa=$upi&pn=" + android.net.Uri.encode(name.take(40).ifEmpty { upi }) + (if (cents != null) "&am=" + String.format(java.util.Locale.ROOT, "%.2f", cents / 100.0) else "") + "&cu=INR"
    val title: String get() = t(if (upi.isEmpty()) "chats.plan.giftEnvelope" else "chats.plan.giftTitle")
}

internal data class GiftKept(val id: String, val who: String, val at: Long, val name: String, val cents: Long, val cur: String, val env: Int, val words: String, val cash: Boolean, val opened: Boolean, val got: Boolean, val thanks: String) {
    val price: String get() = giftPrice(cents, cur)
    fun reply(opened: Boolean = this.opened, got: Boolean = this.got, thanks: String = this.thanks): GiftKept = copy(opened = opened, got = got, thanks = thanks)
    fun replyJson(): String = JSONObject().apply { if (opened) put("opened", true); if (got) put("got", true); if (thanks.isNotBlank()) put("thanks", thanks.trim().take(GIFT_WORDS)) }.toString()

    companion object {
        private fun line(s: String, max: Int) = s.replace(Regex("\\s+"), " ").trim().take(max)
        fun of(o: JSONObject): GiftKept? {
            val g = o.optJSONObject("gift") ?: return null
            val r = o.optJSONObject("reply") ?: JSONObject()
            val name = line(g.optString("name"), GIFT_NAME); val cents = g.optLong("cents"); val cur = g.optString("cur")
            if (name.isEmpty() || cents <= 0 || cents > GIFT_CENTS_MAX || !cur.matches(Regex("[A-Z]{3}"))) return null
            return GiftKept(o.optString("id"), o.optString("who"), o.optLong("at"), name, cents, cur, g.optInt("env").takeIf { it in ENVELOPES.indices } ?: 0, line(g.optString("words"), GIFT_WORDS), g.optBoolean("cash"), r.optBoolean("opened"), r.optBoolean("got"), line(r.optString("thanks"), GIFT_WORDS))
        }
        fun list(page: JSONObject): List<GiftKept> = page.optJSONArray("gifts")?.let { a -> (0 until a.length()).mapNotNull { i -> a.optJSONObject(i)?.let(::of) } }.orEmpty()
    }
}

internal fun giftJson(name: String, cents: Long, cur: String, env: Int, words: String, cash: Boolean = false): JSONObject =
    JSONObject().put("name", name.trim().take(GIFT_NAME)).put("cents", cents).put("cur", cur).put("env", env).apply { if (words.isNotBlank()) put("words", words.trim().take(GIFT_WORDS)); if (cash) put("cash", true) }

/** An amount as it is typed ("1,10,000", "20,50", "12.5"), as lib/money.ts amountFromText reads one; null for none. */
internal fun typedAmount(typed: String): Double? {
    var s = typed.map { if (it.isDigit()) Character.digit(it, 10).toString() else it.toString() }.joinToString("").filter { it in "0123456789.," }
    s = if (Regex(",\\d{1,2}$").containsMatchIn(s) && !Regex("\\.\\d*,").containsMatchIn(s)) s.replace(".", "").replace(',', '.') else s.replace(",", "")
    return s.toDoubleOrNull()?.takeIf { it > 0 }
}

/** A gift's amount as it is read: whole, never shortened, and rupees by their own sign wherever the phone is set for ("₹11,000", not "INR 11K"). */
internal fun giftPrice(cents: Long, cur: String): String = formatPrice(cents, cur).let { if (cur == "INR") it.replace(Regex("INR[\\s\\u00a0]*"), "\u20b9") else it }

/** Amounts to pick from, in whole units: rupees with the one over that a gift is given with, round numbers elsewhere. */
internal fun giftAmounts(cur: String): List<Long> =
    if (cur == "INR") listOf(51, 101, 251, 501, 1100, 2100, 5100, 11000)
    else listOf(20L, 50, 100, 150, 200, 300, 500, 1000).map { it * if (app.parley.android.ui.settings.minorDigits(cur) == 0) 100 else 1 }

// ----- The envelope -----

/** How it lies: turned from its front (0) to its back (1), its flap from shut (0) to open (1), its card from in it (0) up (above 1: over it), and its seal. */
internal class EnvelopePose(turn: Float = 0f, flap: Float = 0f, card: Float = 0f, seal: Float = 1f) {
    val turn = Animatable(turn)
    val flap = Animatable(flap)
    val card = Animatable(card)
    /** 0: not there yet, high over the paper; 1: pressed into it. */
    val seal = Animatable(seal)
    /** The seal on its way off (0 to 1). */
    val fall = Animatable(0f)
    val jolt = Animatable(0f)
}

private fun art(name: String): ImageBitmap? = InviteArt.open(name)?.asImageBitmap()
private val EASE = CubicBezierEasing(0.5f, 0.05f, 0.15f, 1f)

private fun DrawScope.cover(img: ImageBitmap?, ground: Color, size: Size = this.size, top: Boolean = false, filter: ColorFilter? = null) {
    drawRect(ground, size = size)
    if (img == null) return
    val k = max(size.width / img.width, size.height / img.height)
    val w = (size.width / k).roundToInt().coerceIn(1, img.width); val h = (size.height / k).roundToInt().coerceIn(1, img.height)
    drawImage(img, IntOffset((img.width - w) / 2, if (top) 0 else (img.height - h) / 2), IntSize(w, h), IntOffset.Zero, IntSize(size.width.roundToInt(), size.height.roundToInt()), colorFilter = filter)
}

private val POCKET = GenericShape { s, _ -> moveTo(0f, 0f); lineTo(s.width / 2, s.height * 0.56f); lineTo(s.width, 0f); lineTo(s.width, s.height); lineTo(0f, s.height); close() }
private fun flapPath(s: Size) = Path().apply { moveTo(0f, 0f); lineTo(s.width, 0f); lineTo(s.width * 0.54f, s.height * 0.95f); quadraticTo(s.width * 0.5f, s.height * 1.02f, s.width * 0.46f, s.height * 0.95f); close() }
private val GOLD = listOf(Color(0xFFF7DC94), Color(0xFFB98529), Color(0xFFF4D58A), Color(0xFFA87420))

/** A gift's envelope, `w` wide and two thirds of that tall (gift.css): its front with something in the middle, and its back, which opens. */
@Composable
internal fun Envelope(env: Int, w: Dp, modifier: Modifier = Modifier, pose: EnvelopePose = remember { EnvelopePose() }, shine: Boolean = false, card: @Composable BoxScope.() -> Unit = {}, front: @Composable BoxScope.() -> Unit = {}) {
    val e = ENVELOPES.getOrElse(env) { ENVELOPES[0] }
    val h = w * 0.6667f
    val paint = remember(e.id) { art("env-${e.id}") }
    val lining = remember { art("liner") }
    val paper = remember { art("paper") }
    val coin = remember { art("coin") }
    val corner = RoundedCornerShape(w * 0.022f)
    val still = LocalReduceMotion.current
    val light = remember { Animatable(if (shine && !still) 0f else 1f) }
    LaunchedEffect(shine) { if (shine && !still) { light.snapTo(0f); light.animateTo(1f, tween(1150, 150, CubicBezierEasing(0.3f, 0.1f, 0.3f, 1f))) } }
    val gold = ColorFilter.tint(Color(0xFFE9C06A), BlendMode.Multiply)
    Box(
        modifier.size(w, h).graphicsLayer { cameraDistance = 14f; translationY = pose.jolt.value * 5.dp.toPx(); val a = pose.turn.value; rotationY = if (a <= 0.5f) a * 180f else (a - 1f) * 180f },
    ) {
        if (pose.turn.value <= 0.5f) Box(Modifier.fillMaxSize().shadow(w * 0.05f, corner, spotColor = Color.Black.copy(alpha = 0.8f)).clip(corner).drawBehind { cover(paint, e.colour) }.drawWithContent {
            drawContent()
            drawRect(Brush.linearGradient(0f to Color.White.copy(alpha = 0.16f), 0.32f to Color.Transparent, 0.66f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.16f), start = Offset.Zero, end = Offset(size.width, size.height)))
            // Light runs over the foil once.
            val k = light.value
            if (k > 0f && k < 1f) { val x = size.width * (k * 1.9f - 0.45f); drawRect(Brush.linearGradient(listOf(Color.Transparent, Color(0x66FFF4D2), Color.Transparent), Offset(x - size.width * 0.13f, 0f), Offset(x + size.width * 0.13f, size.height * 0.22f))) }
        }, contentAlignment = Alignment.Center, content = front)
        else Box(Modifier.fillMaxSize()) {
            Box(Modifier.fillMaxSize().shadow(w * 0.05f, corner, spotColor = Color.Black.copy(alpha = 0.8f)).clip(corner).drawBehind { cover(lining, Color(0xFF6B4B1E), filter = gold); drawRect(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.5f), Color.Black.copy(alpha = 0.1f)))) })
            val flap = @Composable {
                Box(Modifier.fillMaxWidth().height(h * 0.64f).graphicsLayer { transformOrigin = TransformOrigin(0.5f, 0f); scaleY = 1f - pose.flap.value * 1.96f }.drawBehind {
                    val p = flapPath(size)
                    val inside = pose.flap.value > 0.51f
                    if (!inside) { val s = Path().apply { addPath(p, Offset(0f, 2.dp.toPx())) }; drawPath(s, Color.Black.copy(alpha = 0.28f)) }
                    drawContext.canvas.save(); drawContext.canvas.clipPath(p)
                    if (inside) { cover(lining, Color(0xFF8A6428), filter = gold); drawRect(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.28f), Color.Black.copy(alpha = 0.04f)))) }
                    else {
                        cover(paint, e.colour, Size(size.width, size.width * 0.6667f), top = true)
                        drawRect(Brush.verticalGradient(listOf(Color.White.copy(alpha = 0.05f), Color.White.copy(alpha = 0.13f))))
                    }
                    drawContext.canvas.restore()
                    if (!inside) {
                        val m = size.width * 0.03f
                        drawPath(Path().apply { moveTo(m, size.height * 0.03f); lineTo(size.width - m, size.height * 0.03f); lineTo(size.width * 0.525f, size.height * 0.905f); quadraticTo(size.width * 0.5f, size.height * 0.955f, size.width * 0.475f, size.height * 0.905f); close() }, Brush.linearGradient(GOLD), style = Stroke(max(1f, size.width * 0.0055f)))
                    }
                })
            }
            if (pose.flap.value > 0.51f) flap()
            Box(
                Modifier.align(Alignment.TopCenter).offset(y = h * 0.06f).size(w * 0.9f, h * 0.88f).graphicsLayer { translationY = -pose.card.value * size.height * 0.64f }
                    .shadow(1.5.dp, RoundedCornerShape(w * 0.016f)).clip(RoundedCornerShape(w * 0.016f)).drawBehind {
                        cover(paper, Color(0xFFFBF4E4)); drawRect(Color(0xCCFBF4E4))
                        val m = size.width * 0.012f
                        drawRect(Color(0xFFC79A45), Offset(m, m), Size(size.width - 2 * m, size.height - 2 * m), style = Stroke(max(1f, size.width * 0.004f)))
                    },
                contentAlignment = Alignment.Center, content = card,
            )
            Box(Modifier.fillMaxSize().clip(corner).clip(POCKET).drawBehind {
                cover(paint, e.colour)
                drawRect(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.08f), Color.Black.copy(alpha = 0.3f))))
                drawPath(Path().apply { moveTo(0f, 0f); lineTo(size.width * 0.52f, size.height * 0.58f); lineTo(0f, size.height); close() }, Brush.horizontalGradient(listOf(Color.White.copy(alpha = 0.07f), Color.Black.copy(alpha = 0.2f))))
                drawPath(Path().apply { moveTo(0f, size.height); lineTo(size.width / 2, size.height * 0.47f); lineTo(size.width, size.height); close() }, Brush.verticalGradient(0.47f to Color.White.copy(alpha = 0.17f), 0.62f to Color.White.copy(alpha = 0.02f), 1f to Color.Transparent))
            })
            if (pose.flap.value <= 0.51f) flap()
            if (coin != null && pose.seal.value > 0f && pose.fall.value < 1f) androidx.compose.foundation.Image(
                coin, null,
                Modifier.align(Alignment.TopCenter).offset(y = h * 0.6f - w * 0.12f).size(w * 0.24f).graphicsLayer {
                    val k = pose.seal.value; val f = pose.fall.value
                    val s = 1f + (1f - k) * 1.6f
                    scaleX = s; scaleY = s; rotationZ = (1f - k) * -24f + f * 210f
                    alpha = (k * 2.4f).coerceAtMost(1f) * (1f - f)
                    translationX = f * size.width * 0.6f; translationY = f * f * size.height * 4.6f
                    shadowElevation = 3.dp.toPx(); shape = CircleShape
                },
            )
        }
    }
}

/** The coin with the amount struck in it: smaller words the longer it is; it turns over as the amount changes. */
@Composable
internal fun GiftCoin(cents: Long, cur: String, size: Dp, turns: Boolean = true) {
    val coin = remember { art("coin") }
    val words = giftPrice(cents, cur)
    val still = LocalReduceMotion.current
    val turn = remember { Animatable(1f) }
    var was by remember { mutableStateOf(words) }
    LaunchedEffect(words) { if (words != was) { was = words; if (turns && !still) { turn.snapTo(0f); turn.animateTo(1f, tween(620, easing = CubicBezierEasing(0.3f, 0.7f, 0.2f, 1f))) } } }
    Box(Modifier.size(size).graphicsLayer { val k = turn.value; val up = 1f + 0.09f * kotlin.math.sin(k * Math.PI).toFloat(); scaleY = up; scaleX = up * kotlin.math.abs(kotlin.math.cos(k * 2 * Math.PI)).toFloat().coerceAtLeast(0.04f) }, contentAlignment = Alignment.Center) {
        if (coin != null) androidx.compose.foundation.Image(coin, null, Modifier.fillMaxSize().graphicsLayer { shadowElevation = 5.dp.toPx(); shape = CircleShape })
        val fs = minOf(size.value * 0.25f, size.value * 0.94f / max(3, words.length))
        val style = P.type.title.copy(fontSize = fs.sp, lineHeight = (fs * 1.2f).sp, letterSpacing = (-0.03f * fs).sp, shadow = androidx.compose.ui.graphics.Shadow(Color(0xBFFFF0BE), Offset(0f, 2f), 0f))
        Txt(words, style, color = Color(0xFF5C3A06), weight = FontWeight.Bold, maxLines = 1)
    }
}

/** Gold dust thrown from a point, once: from under the seal as it lands, and from an envelope as it opens. */
@Composable
internal fun GoldDust(x: Float = 0.5f, y: Float = 0.4f, n: Int = 90, reach: Float = 1f) {
    if (LocalReduceMotion.current) return
    class Bit(val vx: Float, val vy: Float, val s: Float, val life: Float, val spin: Float, val c: Color)
    val bits = remember {
        val r = java.util.Random()
        val tones = listOf(Color(0xFFFFF1C2), Color(0xFFF5D27A), Color(0xFFD9A441), Color(0xFFFFE49A))
        List(n) { val a = r.nextFloat() * 6.2832f; val v = (90 + r.nextFloat() * 330) * reach; Bit(kotlin.math.cos(a) * v, kotlin.math.sin(a) * v * 0.8f - 120 * reach, 0.8f + r.nextFloat() * 2.4f, 0.7f + r.nextFloat() * 1.1f, r.nextFloat() * 9, tones[r.nextInt(4)]) }
    }
    val time = remember { Animatable(0f) }
    LaunchedEffect(Unit) { time.animateTo(1.8f, tween(1800, easing = LinearEasing)) }
    Canvas(Modifier.fillMaxSize()) {
        val t = time.value
        val air = (1f - kotlin.math.exp(-3.1f * t)) / 3.1f
        bits.forEach { b ->
            val k = t / b.life
            if (k >= 1f || k <= 0f) return@forEach
            drawCircle(b.c.copy(alpha = ((1f - k) * (0.55f + 0.45f * kotlin.math.sin(b.spin + t * 16))).coerceIn(0f, 1f)), b.s.dp.toPx(), Offset(x * size.width + (b.vx * air).dp.toPx(), y * size.height + (b.vy * air + 95 * t * t).dp.toPx()))
        }
    }
}

/** The moves of a gift, the same beats as the website's: folded and sealed, and opened. */
internal suspend fun EnvelopePose.shut(still: Boolean, onLand: () -> Unit) = kotlinx.coroutines.coroutineScope {
    if (still) { turn.snapTo(1f); return@coroutineScope }
    flap.snapTo(1f); card.snapTo(2f); seal.snapTo(0f)
    turn.animateTo(1f, tween(640, easing = EASE))
    card.animateTo(0f, tween(620, easing = CubicBezierEasing(0.3f, 0.9f, 0.25f, 1f)))
    flap.animateTo(0f, tween(460, easing = CubicBezierEasing(0.5f, 0f, 0.25f, 1f)))
    seal.animateTo(1f, tween(290, easing = FastOutLinearInEasing))
    onLand()
    launch { jolt.snapTo(1f); jolt.animateTo(0f, spring(dampingRatio = 0.45f, stiffness = 520f)) }
    kotlinx.coroutines.delay(560)
}

internal suspend fun EnvelopePose.unseal(still: Boolean, onOpen: () -> Unit) = kotlinx.coroutines.coroutineScope {
    if (still) { turn.snapTo(1f); fall.snapTo(1f); flap.snapTo(1f); card.snapTo(1f); return@coroutineScope }
    turn.animateTo(1f, tween(620, easing = EASE))
    launch { fall.animateTo(1f, tween(800, easing = CubicBezierEasing(0.4f, 0f, 0.9f, 0.6f))) }
    kotlinx.coroutines.delay(230)
    onOpen()
    flap.animateTo(1f, tween(430, easing = CubicBezierEasing(0.5f, 0f, 0.25f, 1f)))
    card.animateTo(1f, spring(dampingRatio = 0.78f, stiffness = 210f))
}

// ----- The tile on the plan's page (plan-gift.tsx) -----

@Composable
internal fun GiftTile(id: String, key: String, to: GiftsTo?, list: List<GiftKept>, me: String, isMaker: Boolean, host: String, planTitle: String, myName: String, off: Boolean, accent: Color, modifier: Modifier, onChanged: () -> Unit) {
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
    val title = to?.title ?: t("chats.plan.giftTitle")
    GiftStages.keep(shown)

    if (isMaker) {
        if (to == null && list.isEmpty()) return
        val fresh = shown.filter { !it.cash && !it.opened }
        val open = { g: GiftKept -> GiftStages.open(g.id, title) { reply(it) } }
        Column(modifier.padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 16.dp).testTag("gift-maker"), verticalArrangement = Arrangement.spacedBy(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            TileHead(Lucide.gift, title, accent)
            if (fresh.isNotEmpty()) Column(Modifier.testTag("gift-fresh").press(scaleTo = 0.98f, haptic = true) { open(fresh.first()) }.semantics { contentDescription = t("chats.plan.giftToOpen", "count" to fresh.size) }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Box(Modifier.height(172.dp).fillMaxWidth(), contentAlignment = Alignment.Center) {
                    fresh.take(3).withIndex().reversed().forEach { (i, g) ->
                        Envelope(g.env, 204.dp, Modifier.graphicsLayer { translationY = (8 - i * 11).dp.toPx(); rotationZ = listOf(-2.5f, 5f, -8f)[i]; val s = 1f - i * 0.05f; scaleX = s; scaleY = s }, shine = i == 0) {
                            Txt(g.name, P.type.body.copy(fontSize = 14.sp, lineHeight = 17.sp), color = ENVELOPES[g.env].ink, weight = FontWeight.SemiBold, align = TextAlign.Center, maxLines = 2, modifier = Modifier.padding(horizontal = 40.dp))
                        }
                    }
                }
                Txt(t("chats.plan.giftToOpen", "count" to fresh.size), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold)
            }
            else if (list.isEmpty()) Txt(t("chats.plan.giftNone"), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, align = TextAlign.Center)
            GiftKey(t("chats.plan.giftBook"), Lucide.bookOpenText, Modifier.fillMaxWidth().testTag("gift-book"), end = if (list.isEmpty()) "" else Fmt.number(list.size)) {
                GiftBook.show(to, planTitle, onOpen = open, onAdd = { give(it) }, onRemove = { drop(it) })
            }
        }
        return
    }
    val mine = shown.filter { it.who == me }
    if (mine.isEmpty() && (to == null || off)) return
    Column(modifier.padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 16.dp).testTag("gift-guest"), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        if (mine.isEmpty()) Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                TileHead(Lucide.gift, title, accent)
                Txt(t("chats.plan.giftAsk", "name" to host), P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp))
            }
            Box(Modifier.size(width = 128.dp, height = 96.dp)) {
                Envelope(3, 132.dp, Modifier.align(Alignment.Center).graphicsLayer { translationX = 26.dp.toPx(); translationY = -10.dp.toPx(); rotationZ = 14f }.wrap(132.dp))
                Envelope(0, 138.dp, Modifier.align(Alignment.Center).graphicsLayer { translationX = 18.dp.toPx(); rotationZ = 5f }.wrap(138.dp), shine = true)
            }
        } else {
            TileHead(Lucide.gift, title, accent)
            mine.forEach { g ->
                val pose = remember(g.id, g.opened) { EnvelopePose(turn = 1f, flap = if (g.opened) 1f else 0f, seal = if (g.opened) 0f else 1f) }
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(Modifier.padding(top = if (g.opened) 36.dp else 0.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        Envelope(g.env, 96.dp, pose = pose)
                        Column(Modifier.weight(1f)) {
                            Txt(giftPrice(g.cents, g.cur), P.type.title.copy(fontSize = 21.sp, lineHeight = 26.sp, letterSpacing = (-0.4).sp), weight = FontWeight.Bold)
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
                        Icon(Lucide.handHeart, Color(0xFFFFD98A), size = 19.dp, stroke = 1.9f)
                        Txt(g.thanks, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), modifier = Modifier.weight(1f))
                    }
                }
            }
        }
        if (to != null && !off) {
            val go = { GiftStages.give(to, title, host, myName) { give(it) } }
            if (mine.isEmpty()) InviteButton(t("chats.plan.giftSend"), onClick = go) else GiftKey(t("chats.plan.giftSend"), null, Modifier.fillMaxWidth(), onClick = go)
        }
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
