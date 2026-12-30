package app.parley.android.ui.chats

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.PageSize
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.min
import androidx.compose.ui.unit.sp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Folds
import app.parley.android.ui.components.RollText
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.deviceCurrency
import app.parley.android.ui.settings.minorDigits
import app.parley.android.ui.settings.drawQr
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.PayWay
import app.parley.android.ui.thread.payWay
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONObject
import kotlin.math.absoluteValue

/** Giving a gift and opening one, each over the whole screen (gift-stage.tsx). Drawn over the plan's page (PlanOverlay). */
internal object GiftStages {
    private sealed class Show {
        class Give(val to: GiftsTo, val title: String, val host: String, val name: String, val send: suspend (JSONObject) -> Boolean) : Show()
        class Open(val first: String, val title: String, val reply: suspend (GiftKept) -> Boolean) : Show()
    }
    private var show by mutableStateOf<Show?>(null)
    /** The plan's gifts as its page last had them: what is being opened, and its book, follow them. */
    var kept by mutableStateOf<List<GiftKept>>(emptyList()); private set

    @Composable fun keep(list: List<GiftKept>) { SideEffect { if (kept != list) kept = list } }
    fun give(to: GiftsTo, title: String, host: String, name: String, send: suspend (JSONObject) -> Boolean) { show = Show.Give(to, title, host, name, send) }
    fun open(first: String, title: String, reply: suspend (GiftKept) -> Boolean) { show = Show.Open(first, title, reply) }
    fun close() { show = null }

    @Composable
    fun Host() {
        val s = show ?: return
        key(s) { when (s) {
            is Show.Give -> GiveStage(s.to, s.title, s.host, s.name, s.send) { show = null }
            is Show.Open -> OpenStage(s.first, s.title, s.reply) { show = null }
        } }
    }
}

@Composable
private fun Stage(env: Int, title: String, onGone: () -> Unit, leave: Boolean = false, over: @Composable () -> Unit = {}, foot: (@Composable ColumnScope.() -> Unit)? = null, content: @Composable ColumnScope.(w: Dp) -> Unit) {
    var leaving by remember { mutableStateOf(false) }
    val fade = remember { Animatable(0f) }
    LaunchedEffect(leaving, leave) { if (leaving || leave) { fade.animateTo(0f, tween(220)); onGone() } else fade.animateTo(1f, tween(260)) }
    androidx.activity.compose.BackHandler { leaving = true }
    val stage by androidx.compose.animation.animateColorAsState(ENVELOPES[env].stage, tween(500), label = "stage")
    val top = app.parley.android.ui.components.pageTop()
    BoxWithConstraints(
        Modifier.fillMaxSize().graphicsLayer { alpha = fade.value }.drawBehind {
            drawRect(Brush.radialGradient(0f to lerp(stage, Color.White, 0.07f), 0.58f to lerp(stage, Color.Black, 0.5f), 1f to lerp(stage, Color.Black, 0.72f), center = Offset(size.width / 2, size.height * 0.26f), radius = size.height * 0.95f))
        }.pointerInput(Unit) { detectTapGestures { } },
    ) {
        val w = min(min(330.dp, maxWidth * 0.72f), maxHeight * 0.4f)
        Column(Modifier.fillMaxSize().imePadding().navigationBarsPadding()) {
            Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = top + 8.dp, bottom = 2.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(44.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.14f)).testTag("gift-close").semantics { contentDescription = t("common.close") }.press(scaleTo = 0.9f) { leaving = true }, contentAlignment = Alignment.Center) { Icon(Lucide.x, Color.White, size = 20.dp, stroke = 2.1f) }
                Txt(title, P.type.headline.copy(fontSize = 17.sp), color = Color.White, weight = FontWeight.SemiBold, align = TextAlign.Center, maxLines = 1, modifier = Modifier.weight(1f))
                Spacer(Modifier.size(44.dp))
            }
            Column(Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()), horizontalAlignment = Alignment.CenterHorizontally) { content(w) }
            if (foot != null) Column(Modifier.align(Alignment.CenterHorizontally).widthIn(max = 460.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 10.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp), content = foot)
        }
        over()
    }
}

@Composable
private fun Pill(label: String, on: Boolean, modifier: Modifier = Modifier, pad: Dp = 0.dp, onClick: () -> Unit) {
    val k by androidx.compose.animation.core.animateFloatAsState(if (on) 1f else 0f, tween(200), label = "pill")
    Box(modifier.clip(CircleShape).background(lerp(Color.White.copy(alpha = 0.13f), Color.White, k)).semantics { selected = on; role = Role.RadioButton }.press(scaleTo = 0.94f, haptic = true, onClick = onClick).padding(horizontal = pad), contentAlignment = Alignment.Center) {
        Txt(label, P.type.subhead.copy(fontSize = 15.sp, letterSpacing = (-0.2).sp), color = lerp(Color.White, Color(0xFF1A120C), k), weight = FontWeight.SemiBold, maxLines = 1)
    }
}

/** The card inside: the amount (once it is out), the words, and who they are from. */
@Composable
internal fun GiftWords(name: String, words: String, w: Dp, amount: String? = null) {
    val k = w.value
    val ink = Color(0xFF4A2C12)
    Column(Modifier.fillMaxWidth().padding(horizontal = w * 0.07f), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(w * 0.012f)) {
        if (amount != null) RollText(amount, P.type.largeTitle.copy(fontSize = (k * 0.135f).sp, lineHeight = (k * 0.155f).sp, letterSpacing = (-0.004f * k).sp), color = ink, weight = FontWeight.Bold)
        if (words.isNotEmpty()) Txt(words, P.type.body.copy(fontSize = (k * 0.05f).sp, lineHeight = (k * 0.064f).sp), color = ink, align = TextAlign.Center, maxLines = 4)
        Txt(name, P.type.body.copy(fontSize = (k * 0.046f).sp, lineHeight = (k * 0.06f).sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
    }
}

private fun copyText(context: android.content.Context, text: String) = context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("Parley", text))

/** The UPI apps on this phone people pay from, opened as from the home screen: the ID is pasted there (a payment to a person can't be started from here). */
internal val UPI_APPS = listOf("com.google.android.apps.nbu.paisa.user", "com.phonepe.app", "net.one97.paytm", "in.org.npci.upiapp", "in.amazon.mShop.android.shopping", "com.dreamplug.androidapp", "money.super.payments")

@Composable
private fun GiveStage(to: GiftsTo, title: String, host: String, myName: String, send: suspend (JSONObject) -> Boolean, onGone: () -> Unit) {
    val still = LocalReduceMotion.current
    val feel = LocalHapticFeedback.current
    val focus = LocalFocusManager.current
    val scope = rememberCoroutineScope()
    val pages = rememberPagerState { ENVELOPES.size }
    val env = pages.currentPage
    var way by remember { mutableStateOf(if (to.upi.isNotEmpty()) "upi" else "other") }
    val abroad = remember { deviceCurrency() }
    val cur = if (way == "upi") "INR" else if (abroad == "INR" && to.upi.isNotEmpty()) "USD" else abroad
    val amounts = giftAmounts(cur)
    var picked by remember { mutableIntStateOf(3) }
    var typed by remember { mutableStateOf("") }
    val scale = Math.pow(10.0, minorDigits(cur).toDouble())
    val cents = if (picked >= 0) (amounts[picked] * scale).toLong() else typedAmount(typed)?.let { Math.round(it * scale) }?.takeIf { it in 1..GIFT_CENTS_MAX } ?: 0
    var words by remember { mutableStateOf("") }
    var from by remember { mutableStateOf(myName) }
    var step by remember { mutableStateOf("make") }
    val pose = remember { EnvelopePose() }
    val small = remember { Animatable(0f) }
    val away = remember { Animatable(0f) }
    var dust by remember { mutableIntStateOf(0) }
    var busy by remember { mutableStateOf(false) }
    var failed by remember { mutableStateOf(false) }
    var leave by remember { mutableStateOf(false) }
    val ready = cents > 0 && from.isNotBlank()
    LaunchedEffect(env) { if (step == "make" && pages.isScrollInProgress) feel.performHapticFeedback(HapticFeedbackType.TextHandleMove) }
    val amount = giftPrice(cents, cur)
    Stage(env, title, onGone, leave, over = { if (dust > 0) key(dust) { GoldDust(y = 0.38f) } }, foot = {
        if (step == "make") Box(Modifier.testTag("gift-seal")) { InviteButton(t("chats.plan.giftSeal"), enabled = ready) {
            focus.clearFocus()
            step = "seal"
            scope.launch {
                pose.shut(still) { feel.performHapticFeedback(HapticFeedbackType.LongPress); dust++ }
                step = "pay"
                small.animateTo(1f, spring(dampingRatio = 0.86f, stiffness = 260f))
            }
        } }
        if (step == "pay") {
            if (failed) Txt(t("chats.plan.failed"), P.type.footnote.copy(fontSize = 13.sp), color = Color.White, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
            Box(Modifier.testTag("gift-sent")) { InviteButton(t("chats.plan.giftSent"), enabled = !busy) {
                busy = true; failed = false
                scope.launch {
                    if (send(giftJson(from, cents, cur, env, words))) {
                        feel.performHapticFeedback(HapticFeedbackType.LongPress)
                        step = "away"
                        if (!still) away.animateTo(1f, tween(820, easing = CubicBezierEasing(0.5f, -0.12f, 0.8f, 0.5f)))
                        leave = true
                    } else failed = true
                    busy = false
                }
            } }
        }
    }) { w ->
        if (step == "make") {
            BoxWithConstraints(Modifier.fillMaxWidth()) {
                HorizontalPager(pages, pageSize = PageSize.Fixed(w), pageSpacing = 4.dp, contentPadding = PaddingValues(horizontal = (maxWidth - w) / 2), beyondViewportPageCount = 1, modifier = Modifier.padding(top = 22.dp, bottom = 30.dp).testTag("gift-envelopes")) { i ->
                    val off = ((pages.currentPage - i) + pages.currentPageOffsetFraction).coerceIn(-1f, 1f)
                    Box(Modifier.graphicsLayer {
                        cameraDistance = 12f
                        val a = off.absoluteValue
                        if (!still) { rotationY = off * 24f; val s = 1f - 0.13f * a; scaleX = s; scaleY = s }
                        alpha = 1f - 0.35f * a
                    }.semantics { contentDescription = t("chats.plan.giftEnvelope") + " " + Fmt.number(i + 1); selected = env == i }.press(scaleTo = 1f) { scope.launch { pages.animateScrollToPage(i) } }) {
                        Envelope(i, w, shine = env == i) { GiftCoin(cents, cur, w * 0.4f, turns = env == i) }
                    }
                }
            }
            Column(Modifier.widthIn(max = 460.dp).fillMaxWidth().padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                if (to.upi.isNotEmpty() && to.other.isNotEmpty()) Segmented(listOf("upi" to "UPI", "other" to t("chats.plan.giftAbroad")), way) { way = it; picked = 3; typed = "" }
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    amounts.chunked(4).forEachIndexed { r, row ->
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { row.forEachIndexed { i, n -> Pill(giftPrice((n * scale).toLong(), cur), picked == r * 4 + i, Modifier.weight(1f).height(46.dp)) { picked = r * 4 + i; typed = ""; focus.clearFocus() } } }
                    }
                }
                InviteField(typed, { v -> typed = v.filter { it.isDigit() || it == '.' || it == ',' }; picked = if (typed.isBlank()) 3 else -1 }, t("chats.plan.giftOther"), max = 12, number = true)
                InviteField(words, { words = it }, t("chats.plan.giftWish"), max = GIFT_WORDS)
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    for (n in 1..3) { val say = t("chats.plan.giftWish$n"); Pill(say, words == say, Modifier.height(38.dp), pad = 16.dp) { words = say; focus.clearFocus() } }
                }
                InviteField(from, { from = it }, t("chats.plan.giftFrom"), max = GIFT_NAME)
                Txt(t("chats.plan.giftPrivate", "name" to host), P.type.footnote.copy(fontSize = 13.sp), color = Color.White.copy(alpha = 0.7f), align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(bottom = 4.dp))
            }
        } else {
            val k = small.value
            // Over it as the card goes in; up near the top once it is sealed.
            Spacer(Modifier.height(w * 0.6667f * 0.95f * (1f - k) + 26.dp))
            Box(Modifier.height(w * 0.6667f * (1f - 0.16f * k)), contentAlignment = Alignment.TopCenter) {
                // Drawn whole and scaled: its place shrinks under it, not the envelope itself.
                Envelope(env, w, Modifier.wrapContentSize(Alignment.TopCenter, unbounded = true).graphicsLayer {
                    val s = 1f - 0.16f * k; val a = away.value
                    val dip = if (a < 0f) -a else 0f
                    transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0.5f, 0f)
                    scaleX = s * (1f - 0.55f * a.coerceAtLeast(0f)); scaleY = scaleX
                    translationY = dip * 200f - a.coerceAtLeast(0f) * size.height * 4.4f; rotationZ = -13f * a
                }, pose = pose, card = { GiftWords(from.trim(), words.trim(), w) }) { GiftCoin(cents, cur, w * 0.4f, turns = false) }
            }
            if (step != "seal") Column(Modifier.widthIn(max = 460.dp).fillMaxWidth().graphicsLayer { alpha = k.coerceIn(0f, 1f) * (1f - away.value * 3f).coerceIn(0f, 1f); translationY = (1f - k) * 28.dp.toPx() }.padding(start = 20.dp, end = 20.dp, top = 26.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                PayBy(to, way, cents, cur, amount, host)
            }
        }
    }
}

/** How it is paid: the UPI ID copied for this phone's own app, or the code for another phone's camera; or the host's other details. */
@Composable
private fun ColumnScope.PayBy(to: GiftsTo, way: String, cents: Long, cur: String, amount: String, host: String) {
    val context = LocalContext.current
    val head = P.type.title.copy(fontSize = 22.sp, lineHeight = 27.sp, letterSpacing = (-0.4).sp)
    if (way == "other" || to.upi.isEmpty()) {
        Txt(t("chats.plan.giftPayOther", "amount" to amount), head, color = Color.White, weight = FontWeight.Bold, align = TextAlign.Center)
        CopyLine(to.name.ifEmpty { host }, to.other, "gift-copy")
        val pay = payWay(to.other, cents, cur, host, "Parley")
        if (pay is PayWay.Link) GiftKey(planLinkHost(pay.url), Lucide.arrowUpRight, Modifier.fillMaxWidth()) { app.parley.android.ui.thread.LinkGuard.open(pay.url, true) }
        return
    }
    Txt(t("chats.plan.giftPay", "amount" to amount), head, color = Color.White, weight = FontWeight.Bold, align = TextAlign.Center)
    Txt(t("chats.plan.giftPayHow"), P.type.body.copy(fontSize = 14.sp, lineHeight = 20.sp), color = Color.White.copy(alpha = 0.72f), align = TextAlign.Center, modifier = Modifier.padding(horizontal = 24.dp))
    CopyLine(to.name.ifEmpty { t("thread.chip.upiId") }, to.upi, "gift-copy", strong = true)
    // Its own UPI apps, each by its icon: the ID is copied as one opens.
    val apps = remember { val pm = context.packageManager; UPI_APPS.mapNotNull { p -> runCatching { val i = pm.getLaunchIntentForPackage(p) ?: return@mapNotNull null; val a = pm.getApplicationInfo(p, 0); Triple(i, pm.getApplicationLabel(a).toString(), pm.getApplicationIcon(a)) }.getOrNull() }.take(4) }
    if (apps.isNotEmpty()) Row(horizontalArrangement = Arrangement.spacedBy(18.dp, Alignment.CenterHorizontally)) {
        apps.forEach { (go, label, icon) ->
            Column(Modifier.press(scaleTo = 0.92f, haptic = true) { copyText(context, to.upi); Toasts.show(t("common.copied")); runCatching { context.startActivity(go.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) } }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                val img = remember(label) { runCatching { val b = android.graphics.Bitmap.createBitmap(144, 144, android.graphics.Bitmap.Config.ARGB_8888); icon.setBounds(0, 0, 144, 144); icon.draw(android.graphics.Canvas(b)); b.asImageBitmap() }.getOrNull() }
                if (img != null) androidx.compose.foundation.Image(img, null, Modifier.size(52.dp).clip(RoundedCornerShape(14.dp)))
                Txt(label, P.type.caption.copy(fontSize = 12.sp), color = Color.White.copy(alpha = 0.85f), maxLines = 1, modifier = Modifier.widthIn(max = 76.dp))
            }
        }
    }
    var showing by remember { mutableStateOf(false) }
    Folds(showing) { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { QrTile(to.code(cents), 196.dp) } }
    Row(Modifier.height(44.dp).testTag("gift-qr").clip(CircleShape).press(scaleTo = 0.95f) { showing = !showing }.padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Icon(Lucide.qrCode, Color.White.copy(alpha = 0.85f), size = 17.dp, stroke = 1.9f)
        Txt(t("chats.plan.giftScan"), P.type.subhead.copy(fontSize = 14.5f.sp), color = Color.White.copy(alpha = 0.85f), weight = FontWeight.Medium)
    }
}

@Composable
internal fun QrTile(value: String, side: Dp) {
    val shape = remember(value) { app.parley.android.ui.settings.qrShapeWhole(value) } ?: return
    Box(Modifier.padding(vertical = 4.dp).size(side).clip(RoundedCornerShape(16.dp)).background(Color.White).semantics { contentDescription = t("chats.plan.giftScan") }.drawBehind { val m = size.width * 0.06f; drawQr(shape, Color(0xFF1F1D1A), size.width - 2 * m, Offset(m, m)) })
}

@Composable
private fun CopyLine(label: String, value: String, tag: String, strong: Boolean = false) {
    val context = LocalContext.current
    var done by remember { mutableIntStateOf(0) }
    LaunchedEffect(done) { if (done > 0) { delay(2200); done = 0 } }
    Row(Modifier.fillMaxWidth().heightIn(min = 66.dp).clip(RoundedCornerShape(24.dp)).background(Color.White.copy(alpha = 0.12f)).testTag(tag).press(scaleTo = 0.985f, haptic = true) { copyText(context, value); done++ }.padding(start = 20.dp, end = 10.dp, top = 10.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(Modifier.weight(1f)) {
            Txt(label, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.7f), maxLines = 1)
            Txt(value, P.type.body.copy(fontSize = (if (value.length > 24) 15 else 17).sp, lineHeight = 23.sp), color = Color.White, weight = FontWeight.SemiBold)
        }
        val on = strong && done == 0
        Row(Modifier.height(44.dp).widthIn(min = 92.dp).clip(CircleShape).background(if (on) Color.White else Color.White.copy(alpha = 0.16f)).padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally)) {
            val ink = if (on) Color(0xFF1A120C) else Color.White
            if (done > 0) Icon(Lucide.check, ink, size = 19.dp, stroke = 2.6f)
            else { Icon(Lucide.copy, ink, size = 15.dp, stroke = 2.1f); Txt(t("common.copy"), P.type.subhead.copy(fontSize = 14.5f.sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1) }
        }
    }
}

// ----- Opening -----

@Composable
private fun OpenStage(first: String, title: String, reply: suspend (GiftKept) -> Boolean, onGone: () -> Unit) {
    val list = GiftStages.kept
    // The ones opened in this sitting, in the order they came: fixed as it starts, so opening one doesn't move the rest.
    val order = remember { val fresh = list.filter { !it.opened && !it.cash }.map { it.id }; if (first in fresh) listOf(first) + (fresh - first) else listOf(first) }
    var at by remember { mutableIntStateOf(0) }
    var leave by remember { mutableStateOf(false) }
    val gift = list.firstOrNull { it.id == order[at] }
    if (gift == null) { LaunchedEffect(Unit) { onGone() }; return }
    var dust by remember { mutableIntStateOf(0) }
    Stage(gift.env, title, onGone, leave, over = { if (dust > 0) key(dust) { GoldDust(y = 0.4f, n = 130, reach = 1.25f) } }) { w ->
        key(gift.id) { OpenOne(gift, order.size - at - 1, w, reply, { dust++ }) { if (at + 1 < order.size) at++ else leave = true } }
    }
}

@Composable
private fun ColumnScope.OpenOne(gift: GiftKept, left: Int, w: Dp, reply: suspend (GiftKept) -> Boolean, onDust: () -> Unit, onNext: () -> Unit) {
    val still = LocalReduceMotion.current
    val feel = LocalHapticFeedback.current
    val scope = rememberCoroutineScope()
    val pose = remember { EnvelopePose() }
    val come = remember { Animatable(if (still) 1f else 0f) }
    LaunchedEffect(Unit) { come.animateTo(1f, spring(dampingRatio = 0.72f, stiffness = 130f)) }
    var open by remember { mutableStateOf(false) }
    var counted by remember { mutableStateOf(false) }
    val after = remember { Animatable(0f) }
    var thanks by remember { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    val full = gift.price
    // From noughts of its own script, the amount rolls up as the card comes out.
    val amount = if (counted) full else full.map { ch -> if (ch.isDigit()) ch - Character.digit(ch, 10) else ch }.joinToString("")
    Spacer(Modifier.height(w * 0.6667f * 0.62f + 18.dp))
    Box(
        Modifier.graphicsLayer { translationY = (come.value - 1f) * 1500f; rotationZ = (come.value - 1f) * 9f }.testTag("gift-open").semantics { contentDescription = gift.name + ". " + t("chats.plan.tapOpen") }.press(enabled = !open, scaleTo = 0.98f, haptic = true) {
            open = true
            scope.launch {
                if (!gift.opened) launch { reply(gift.reply(opened = true)) }
                launch { delay(if (still) 0 else 1420); counted = true }
                pose.unseal(still) { feel.performHapticFeedback(HapticFeedbackType.LongPress); onDust() }
                after.animateTo(1f, spring(dampingRatio = 0.88f, stiffness = 300f))
            }
        },
    ) {
        Envelope(gift.env, w, pose = pose, shine = true, card = { GiftWords(gift.name, gift.words, w, amount) }) {
            Txt(gift.name, P.type.title.copy(fontSize = 23.sp, lineHeight = 28.sp, fontFamily = FontFamily.Serif), color = ENVELOPES[gift.env].ink, weight = FontWeight.SemiBold, align = TextAlign.Center, maxLines = 3, modifier = Modifier.padding(horizontal = w * 0.2f))
        }
    }
    Spacer(Modifier.height(30.dp))
    if (!open) Box(Modifier.height(50.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.14f)).padding(horizontal = 28.dp), contentAlignment = Alignment.Center) { Txt(t("chats.plan.tapOpen"), P.type.body.copy(fontSize = 16.5f.sp), color = Color.White, weight = FontWeight.SemiBold) }
    if (after.value > 0f) Column(Modifier.widthIn(max = 460.dp).fillMaxWidth().graphicsLayer { alpha = after.value.coerceIn(0f, 1f); translationY = (1f - after.value) * 22.dp.toPx() }.padding(start = 20.dp, end = 20.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (!gift.cash) {
            Row(Modifier.fillMaxWidth().heightIn(min = 64.dp).clip(RoundedCornerShape(24.dp)).background(Color.White.copy(alpha = 0.12f)).testTag("gift-got").semantics { selected = gift.got; role = Role.Checkbox }.press(scaleTo = 0.985f, haptic = true) { scope.launch { reply(gift.reply(opened = true, got = !gift.got)) } }.padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                val k by androidx.compose.animation.core.animateFloatAsState(if (gift.got) 1f else 0f, spring(dampingRatio = 0.6f, stiffness = 500f), label = "got")
                Box(Modifier.size(32.dp).drawBehind { if (k < 1f) drawCircle(Color.White.copy(alpha = 0.5f * (1f - k.coerceIn(0f, 1f))), style = androidx.compose.ui.graphics.drawscope.Stroke(2.dp.toPx())); drawCircle(Color(0xFF37C46B), radius = size.width / 2 * k.coerceAtLeast(0f)) }, contentAlignment = Alignment.Center) { if (gift.got) Icon(Lucide.check, Color.White, size = 18.dp, stroke = 2.8f) }
                Column(Modifier.weight(1f)) {
                    Txt(t("chats.plan.giftGot"), P.type.body.copy(fontSize = 16.sp), color = Color.White, weight = FontWeight.SemiBold)
                    Txt(t("chats.plan.giftCheck"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.7f))
                }
            }
            val now = thanks
            if (gift.thanks.isNotEmpty()) Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(Color.White.copy(alpha = 0.12f)).padding(horizontal = 20.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Icon(Lucide.handHeart, Color(0xFFFFD98A), size = 22.dp, stroke = 1.8f)
                Txt(gift.thanks, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), color = Color.White, modifier = Modifier.weight(1f))
            } else if (now == null) GiftKey(t("chats.plan.giftThank"), Lucide.handHeart, Modifier.fillMaxWidth().testTag("gift-thank")) { thanks = t("chats.plan.giftThanks", "name" to gift.name).take(GIFT_WORDS) }
            else {
                InviteField(now, { thanks = it }, t("chats.plan.giftThank"), max = GIFT_WORDS)
                Box(Modifier.testTag("gift-thank-send")) { GiftKey(t("thread.composer.send"), Lucide.arrowUp, Modifier.fillMaxWidth()) { if (now.isNotBlank() && !busy) { busy = true; scope.launch { reply(gift.reply(opened = true, thanks = now.trim())); busy = false } } } }
            }
        }
        Box(Modifier.testTag("gift-next")) { InviteButton(if (left > 0) t("chats.plan.giftNext") + "  " + Fmt.number(left) else t("common.done"), onClick = onNext) }
    }
}
