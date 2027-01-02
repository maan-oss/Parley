package app.parley.android.ui.chats

import androidx.activity.compose.BackHandler
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.layout.isImeVisible
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.min
import androidx.compose.ui.unit.sp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Folds
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.drawQr
import app.parley.android.ui.settings.minorDigits
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.PayWay
import app.parley.android.ui.thread.payWay
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONObject
import kotlin.math.hypot

/** Making an envelope and opening one, each over the whole screen (gift-stage.tsx). Drawn over the plan's page (PlanOverlay). */
internal object GiftStages {
    private sealed class Show {
        class Give(val to: GiftsTo, val title: String, val host: String, val name: String, val mark: Postmark, val send: suspend (JSONObject) -> Boolean) : Show()
        class Open(val first: String, val title: String, val host: String, val mark: Postmark, val reply: suspend (GiftKept) -> Boolean) : Show()
    }
    private var show by mutableStateOf<Show?>(null)
    /** The plan's gifts as its page last had them: what is being opened, and its book, follow them. */
    var kept by mutableStateOf<List<GiftKept>>(emptyList()); private set

    @Composable fun keep(list: List<GiftKept>) { SideEffect { if (kept != list) kept = list } }
    fun give(to: GiftsTo, title: String, host: String, name: String, mark: Postmark, send: suspend (JSONObject) -> Boolean) { show = Show.Give(to, title, host, name, mark, send) }
    fun open(first: String, title: String, host: String, mark: Postmark, reply: suspend (GiftKept) -> Boolean) { show = Show.Open(first, title, host, mark, reply) }
    fun close() { show = null }

    @Composable
    fun Host() {
        val s = show ?: return
        key(s) { when (s) {
            is Show.Give -> GiveStage(s.to, s.title, s.host, s.name, s.mark, s.send) { show = null }
            is Show.Open -> OpenStage(s.first, s.title, s.host, s.mark, s.reply) { show = null }
        } }
    }
}

// ----- The desk it is all done on: linen, in the light of a window -----
// What lies on it has nothing behind it; what is pressed is on the one panel at the foot.

private val PANEL = Color(0xFFFBF8F2)
private val TRAY = Color(0xFFEFE9DE)
private val ON_INK = Color(0xFFFBF6EC)

@Composable
private fun Round(icon: LineIcon, label: String, modifier: Modifier = Modifier, onClick: () -> Unit) =
    Box(modifier.size(44.dp).semantics { contentDescription = label }.press(scaleTo = 0.9f, haptic = true, onClick = onClick).background(Color(0xB8FFFCF7), CircleShape), contentAlignment = Alignment.Center) { Icon(icon, DESK_INK, size = 20.dp, stroke = 1.9f) }

@Composable
private fun Desk(title: String, onGone: () -> Unit, leave: Boolean = false, onBack: (() -> Unit)? = null, end: (@Composable () -> Unit)? = null, over: @Composable BoxScope.() -> Unit = {}, under: @Composable BoxScope.() -> Unit = {}, panel: String = "", foot: @Composable ColumnScope.(String) -> Unit, content: @Composable BoxScope.() -> Unit) {
    var leaving by remember { mutableStateOf(false) }
    val fade = remember { Animatable(0f) }
    LaunchedEffect(leaving, leave) { if (leaving || leave) { fade.animateTo(0f, tween(260)); onGone() } else fade.animateTo(1f, tween(280)) }
    BackHandler { onBack?.invoke() ?: run { leaving = true } }
    app.parley.android.ui.components.BarMarks(true)
    DisposableEffect(Unit) { LetterSounds.ready(); onDispose { LetterSounds.gone() } }
    val linen = remember { LetterArt.picture("desk") }
    val top = app.parley.android.ui.components.pageTop()
    Box(Modifier.fillMaxSize().graphicsLayer { alpha = fade.value }.drawBehind {
        drawRect(Color(0xFFCDC0AE))
        if (linen != null) { val k = maxOf(size.width / linen.width, size.height / linen.height); translate((size.width - linen.width * k) / 2, 0f) { whole(linen, Size(linen.width * k, linen.height * k)) } }
    }.pointerInput(Unit) { detectTapGestures { } }) {
        under()
        Column(Modifier.fillMaxSize().imePadding()) {
            Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = top + 8.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                if (onBack != null) Round(Lucide.arrowLeft, t("common.back"), Modifier.testTag("gift-back"), onBack) else Round(Lucide.x, t("common.close"), Modifier.testTag("gift-close")) { leaving = true }
                Txt(title, P.type.headline.copy(fontSize = 16.5f.sp), color = DESK_INK, weight = FontWeight.Medium, align = TextAlign.Center, maxLines = 1, modifier = Modifier.weight(1f).padding(horizontal = 8.dp))
                if (end != null) end() else Spacer(Modifier.size(44.dp))
            }
            Box(Modifier.weight(1f).fillMaxWidth(), content = content)
            // While something is typed the keyboard has the foot to itself.
            Panel(panel, foot)
        }
        over()
    }
}

/** The one panel: it goes down with what it held, and comes up with what is next. */
@Composable
private fun ColumnScope.Panel(what: String, foot: @Composable ColumnScope.(String) -> Unit) {
    var held by remember { mutableStateOf(what) }
    val up = remember { Animatable(0f) }
    LaunchedEffect(what) {
        if (what != held && held.isNotEmpty() && what.substringBefore('-') != held.substringBefore('-')) up.animateTo(0f, tween(190))
        if (what.isEmpty()) up.animateTo(0f, tween(190))
        held = what
        if (what.isNotEmpty()) up.animateTo(1f, spring(dampingRatio = 0.92f, stiffness = 330f))
    }
    if (held.isEmpty()) return
    Column(
        Modifier.align(Alignment.CenterHorizontally).widthIn(max = 520.dp).fillMaxWidth().graphicsLayer { translationY = (1f - up.value) * size.height }.shadow(22.dp, RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp), ambientColor = Color(0x80322212), spotColor = Color(0x80322212)).background(PANEL, RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp))
            .navigationBarsPadding().padding(top = 18.dp, bottom = 16.dp),
    ) { foot(held) }
}

@Composable
private fun DeskGo(label: String, enabled: Boolean = true, tag: String = "", modifier: Modifier = Modifier.fillMaxWidth(), end: String = "", onClick: () -> Unit) =
    Row(modifier.height(54.dp).testTag(tag).press(enabled = enabled, scaleTo = 0.97f, haptic = true, onClick = onClick).background(DESK_INK.copy(alpha = if (enabled) 1f else 0.3f), CircleShape), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)) {
        Txt(label, P.type.headline.copy(fontSize = 17.sp), color = ON_INK, weight = FontWeight.SemiBold, maxLines = 1)
        if (end.isNotEmpty()) Txt(end, P.type.headline.copy(fontSize = 17.sp), color = ON_INK.copy(alpha = 0.6f), weight = FontWeight.SemiBold)
    }

@Composable
private fun Quiet(label: String, icon: LineIcon?, modifier: Modifier = Modifier, tall: Dp = 48.dp, on: Boolean = false, fit: Float = 1f, onClick: () -> Unit) {
    val k by animateFloatAsState(if (on) 1f else 0f, tween(180), label = "quiet")
    val ink = lerp(DESK_INK, ON_INK, k)
    Row(modifier.height(tall).semantics { selected = on }.press(scaleTo = 0.96f, haptic = true, onClick = onClick).background(lerp(TRAY, DESK_INK, k), CircleShape).padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp, Alignment.CenterHorizontally)) {
        if (icon != null) Icon(icon, ink, size = 17.dp, stroke = 1.9f)
        Txt(label, P.type.subhead.copy(fontSize = 15.5f.sp * fit), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
    }
}

@Composable
private fun DeskField(label: String, value: String, onChange: (String) -> Unit, max: Int, modifier: Modifier = Modifier.fillMaxWidth(), number: Boolean = false) {
    var on by remember { mutableStateOf(false) }
    Column(modifier.clip(RoundedCornerShape(18.dp)).background(TRAY).then(if (on) Modifier.border(1.5.dp, DESK_INK, RoundedCornerShape(18.dp)) else Modifier).padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 9.dp)) {
        Txt(label, P.type.caption.copy(fontSize = 12.5f.sp, lineHeight = 17.sp), color = SOFT_INK)
        BasicTextField(
            value, { if (it.length <= max) onChange(it.replace('\n', ' ')) }, textStyle = P.type.body.copy(fontSize = 17.sp, lineHeight = 23.sp, color = DESK_INK), cursorBrush = SolidColor(DESK_INK), singleLine = true,
            keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, keyboardType = if (number) KeyboardType.Decimal else KeyboardType.Text),
            modifier = Modifier.fillMaxWidth().semantics { contentDescription = label }.onFocusChanged { on = it.isFocused },
        )
    }
}

@Composable
private fun Strip(gap: Dp, modifier: Modifier = Modifier, content: @Composable RowScope.() -> Unit) = Row(modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 24.dp), horizontalArrangement = Arrangement.spacedBy(gap), verticalAlignment = Alignment.CenterVertically, content = content)

/** Something to choose: lifted when it is chosen, with a mark under it. */
@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
private fun Chip(on: Boolean, label: String, tag: String, onPick: () -> Unit, content: @Composable () -> Unit) {
    val k by androidx.compose.animation.core.animateFloatAsState(if (on) 1f else 0f, spring(dampingRatio = 0.55f, stiffness = 480f), label = "chip")
    val here = remember { androidx.compose.foundation.relocation.BringIntoViewRequester() }
    LaunchedEffect(on) { if (on) here.bringIntoView() }
    Box(Modifier.bringIntoViewRequester(here).testTag(tag).semantics { contentDescription = label; selected = on; role = Role.RadioButton }.press(scaleTo = 0.95f, haptic = true, onClick = onPick).graphicsLayer { translationY = -6.dp.toPx() * k }.drawBehind { if (k > 0.02f) drawCircle(DESK_INK, 2.5.dp.toPx() * k.coerceIn(0f, 1f), Offset(size.width / 2, size.height + 10.dp.toPx())) }, contentAlignment = Alignment.Center) { content() }
}
private fun Modifier.cut(): Modifier = this.shadow(4.dp, RoundedCornerShape(2.dp), ambientColor = Color(0x80281C10), spotColor = Color(0x99281C10)).clip(RoundedCornerShape(2.dp))

// ----- Sending one -----

private class Part(val id: String, val name: String, val back: Boolean)
private val PARTS = listOf(Part("paper", "chats.plan.giftPaper", false), Part("liner", "chats.plan.giftLining", true), Part("stamp", "chats.plan.giftStamp", false), Part("seal", "chats.plan.giftWax", true), Part("font", "chats.plan.giftLettering", false))

@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
private fun Tab(label: String, on: Boolean, tag: String, onClick: () -> Unit) {
    val here = remember { androidx.compose.foundation.relocation.BringIntoViewRequester() }
    LaunchedEffect(on) { if (on) here.bringIntoView() }
    Box(Modifier.height(40.dp).bringIntoViewRequester(here).testTag(tag).semantics { selected = on; role = Role.Tab }.press(scaleTo = 0.96f, haptic = true, onClick = onClick).drawBehind { if (on) drawRect(DESK_INK, Offset(0f, size.height - 4.5.dp.toPx()), Size(size.width, 1.5.dp.toPx())) }, contentAlignment = Alignment.Center) {
        Txt(label, P.type.subhead.copy(fontSize = 15.5f.sp), color = if (on) DESK_INK else SOFT_INK, weight = if (on) FontWeight.SemiBold else FontWeight.Medium, maxLines = 1)
    }
}

@Composable
private fun Studio(look: LetterLook, change: ((LetterLook) -> LetterLook) -> Unit, part: Part, setPart: (Part) -> Unit, name: String, from: String) {
    val label = t(part.name)
    var mixing by remember { mutableStateOf(false) }
    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 24.dp), horizontalArrangement = Arrangement.spacedBy(24.dp)) { PARTS.forEach { p -> Tab(t(p.name), p.id == part.id, "gift-part-" + p.id) { mixing = false; setPart(p) } } }
    androidx.compose.animation.Crossfade(part, animationSpec = tween(180), label = "part") { p ->
        Column(Modifier.fillMaxWidth().heightIn(min = 140.dp), verticalArrangement = Arrangement.Center) {
            when (p.id) {
                "paper" -> if (mixing) Row(Modifier.padding(horizontal = 24.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.weight(1f)) { app.parley.android.ui.updates.ColourPicker(look.paper, alpha = false, light = true, room = false) { c -> change { l -> l.copy(paper = c.take(7).lowercase()) } } }
                    Box(Modifier.padding(start = 10.dp).size(44.dp).semantics { contentDescription = t("common.done") }.press(scaleTo = 0.9f) { mixing = false }, contentAlignment = Alignment.Center) { Icon(Lucide.check, DESK_INK, size = 21.dp, stroke = 2.2f) }
                } else Strip(14.dp, Modifier.height(140.dp)) {
                    LetterArt.papers.forEachIndexed { i, c -> Chip(look.paper == c, label + " " + Fmt.number(i + 1), "gift-paper-$i", { change { l -> l.copy(paper = c) } }) { val img = rememberPaper("front", c, 124.dp); Box(Modifier.cut().size(58.dp, 84.dp).drawBehind { drawRect(LetterArt.colour(c)); whole(img, Size(size.height * 1.45f, size.height)) }) } }
                    val own = look.paper !in LetterArt.papers
                    Chip(own, label + " " + Fmt.number(LetterArt.papers.size + 1), "gift-paper-own", { mixing = true }) { Box(Modifier.cut().size(58.dp, 84.dp).background(if (own) SolidColor(LetterArt.colour(look.paper)) else Brush.linearGradient(listOf(0xFF7C1F29, 0xFFC98F5A, 0xFFE7D6A9, 0xFF5F8B74, 0xFF22335E, 0xFF5B3A57).map { Color(it) }))) }
                }
                "liner" -> Strip(14.dp, Modifier.height(140.dp)) { LetterArt.liners.forEachIndexed { i, l -> Chip(look.liner == l, label + " " + Fmt.number(i + 1), "gift-liner-$l", { change { it.copy(liner = l) } }) { val img = remember(l) { LetterArt.picture("in-$l") }; Box(Modifier.cut().size(84.dp).drawBehind { whole(img, Size(size.width * 2, size.height * 2)) }) } } }
                "stamp" -> Strip(6.dp, Modifier.height(140.dp)) { LetterArt.stamps.forEachIndexed { i, s -> Chip(look.stamp == s, label + " " + Fmt.number(i + 1), "gift-stamp-$s", { change { l -> l.copy(stamp = s) } }) { val img = remember(s) { LetterArt.picture("st-$s") }; Canvas(Modifier.size(96.dp)) { whole(img) } } } }
                "seal" -> {
                    Strip(10.dp, Modifier.height(72.dp)) { LetterArt.waxes.forEachIndexed { i, c -> Chip(look.wax == c, label + " " + Fmt.number(i + 1), "gift-wax-$i", { change { l -> l.copy(wax = c) } }) { val img = rememberPaper("wax", c, 50.dp); Canvas(Modifier.size(50.dp)) { whole(img) } } } }
                    Strip(6.dp, Modifier.height(66.dp)) { LetterArt.seals.keys.forEachIndexed { i, s -> Chip(look.seal == s, label + " " + Fmt.number(LetterArt.waxes.size + i + 1), "gift-seal-$s", { change { l -> l.copy(seal = s) } }) { Box(Modifier.size(44.dp), contentAlignment = Alignment.Center) {
                        if (s == "initial") androidx.compose.foundation.text.BasicText(initialOf(from).ifEmpty { "A" }, style = letterStyle(12, 30f).copy(color = DESK_INK))
                        else Canvas(Modifier.size(21.dp)) { val k = size.width / 24f; drawContext.canvas.save(); drawContext.canvas.scale(k, k); drawPath(LetterArt.seals.getValue(s), DESK_INK); drawContext.canvas.restore() }
                    } } } }
                }
                else -> {
                    Strip(26.dp, Modifier.height(76.dp)) { LetterArt.letterings.forEachIndexed { i, f -> Chip(look.font == f, label + " " + Fmt.number(i + 1), "gift-font-$f", { change { l -> l.copy(font = f) } }) { androidx.compose.foundation.text.BasicText(name.take(12), style = letterStyle(f, 34f, 1.3f).copy(color = DESK_INK), maxLines = 1) } } }
                    Strip(12.dp, Modifier.height(62.dp)) { LetterArt.inksFor(look.paper).forEachIndexed { i, k -> Chip(LetterArt.ink(look) == k, t("chats.plan.colours") + " " + Fmt.number(i + 1), "gift-ink-name-$k", { change { l -> l.copy(ink = k) } }) { Box(Modifier.size(34.dp).background(inkPaint(k), CircleShape).border(1.dp, Color(0x29281406), CircleShape)) } } }
                }
            }
        }
    }
}

private fun copyText(context: android.content.Context, text: String) = context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("Parley", text))

/** The UPI apps on this phone people pay from, opened as from the home screen: the ID is pasted there (a payment to a person can't be started from here). */
internal val UPI_APPS = listOf("com.google.android.apps.nbu.paisa.user", "com.phonepe.app", "net.one97.paytm", "in.org.npci.upiapp", "in.amazon.mShop.android.shopping", "com.dreamplug.androidapp", "money.super.payments")

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun GiveStage(to: GiftsTo, title: String, host: String, myName: String, mark: Postmark, send: suspend (JSONObject) -> Boolean, onGone: () -> Unit) {
    val still = LocalReduceMotion.current
    val feel = LocalHapticFeedback.current
    val focus = LocalFocusManager.current
    val scope = rememberCoroutineScope()
    var look by remember { mutableStateOf(LetterArt.sets[0]) }
    var part by remember { mutableStateOf(PARTS[0]) }
    var step by remember { mutableStateOf("card") }
    /** What the panel under the card is for just now. */
    var tool by remember { mutableStateOf("") }
    // Theirs to choose: an amount is in whatever they pay in.
    var cur by remember { mutableStateOf(to.currency) }
    val pays = to.ways.isNotEmpty()
    val amounts = giftAmounts(cur)
    // -1: none; -2: an amount of their own.
    var picked by remember { mutableIntStateOf(-1) }
    var typed by remember { mutableStateOf("") }
    val scale = Math.pow(10.0, minorDigits(cur).toDouble())
    val cents = if (!pays || picked == -1) 0L else if (picked >= 0) (amounts[picked] * scale).toLong() else typedAmount(typed)?.let { Math.round(it * scale) }?.takeIf { it in 1..GIFT_CENTS_MAX } ?: 0L
    var aim by remember { mutableStateOf(to.aims.firstOrNull().orEmpty()) }
    var words by remember { mutableStateOf("") }
    var from by remember { mutableStateOf(myName) }
    var lines by remember { mutableStateOf(emptyList<CardLine>()) }
    var pen by remember { mutableStateOf(1 to 9) }
    val drawn = remember(lines) { drawingText(lines) }
    val pose = remember { LetterPose() }
    /** How far down the desk it has gone, in parts of its width; and picked up and gone. */
    val low = remember { Animatable(0f) }
    var away by remember { mutableFloatStateOf(0f) }
    var fresh by remember { mutableFloatStateOf(1f) }
    var busy by remember { mutableStateOf(false) }
    var failed by remember { mutableStateOf(false) }
    var leave by remember { mutableStateOf(false) }
    val amount = if (cents > 0) giftPrice(cents, cur) else ""
    val said = words.trim(); val sender = from.trim()
    val ready = sender.isNotEmpty() && (said.isNotEmpty() || drawn.isNotEmpty() || cents > 0) && !(picked == -2 && cents == 0L)

    // The side being worked on is the side shown, and a tap on it turns it over. The liner is seen with the flap up.
    var side by remember { mutableStateOf(false) }
    val lifted = part.id == "liner" && side
    LaunchedEffect(side, lifted, step) {
        if (step != "envelope") return@LaunchedEffect
        val turn = if (side) 1f else 0f
        if (!lifted && pose.flap > 0f) { launch { low.animateTo(0f, tween(620)) }; glide(pose.flap, 0f, if (still) 0 else 420) { pose.flap = it }; glide(0f, 1f, if (still) 0 else 200) { pose.wax = it } }
        if (pose.turn != turn) { LetterSounds.play("turn", 0.3f); glide(pose.turn, turn, if (still) 0 else 620) { pose.turn = it } }
        // Not sealed yet, so there is no wax on a flap that is up.
        if (lifted) { glide(pose.wax, 0f, if (still) 0 else 160) { pose.wax = it }; launch { low.animateTo(0.25f, tween(620)) }; glide(pose.flap, 1f, if (still) 0 else 620) { pose.flap = it } }
    }

    // Turned to its front, postmarked, picked up and gone.
    suspend fun post() {
        if (busy) return
        busy = true; failed = false
        val ok = send(giftJson(sender, cents, cur, look, said, aim, drawn))
        busy = false
        if (!ok) { failed = true; if (step == "seal") step = "envelope"; return }
        step = "post"
        if (!still) {
            delay(160)
            LetterSounds.play("turn", 0.4f)
            glide(1f, 0f, 640) { pose.turn = it }
            glide(0f, 1f, 170, EaseIn) { pose.mark = it }
            LetterSounds.play("thump", 0.8f); feel.performHapticFeedback(HapticFeedbackType.LongPress)
            pose.knock()
            delay(480)
            LetterSounds.play("slide", 0.5f)
            scope.launch { glide(0f, 1f, 420, EaseOut) { pose.lift = it } }
            glide(0f, 1f, 1050, androidx.compose.animation.core.LinearEasing) { away = it }
        }
        leave = true
    }
    // The card goes down into its envelope, the flap comes over, and the wax is pressed.
    fun seal() {
        if (step != "envelope") return
        step = "seal"
        scope.launch {
            val quick = if (still) 0 else 420
            if (pose.flap > 0f) glide(pose.flap, 0f, quick) { pose.flap = it }
            if (pose.turn != 1f) glide(pose.turn, 1f, quick) { pose.turn = it }
            // The wax it was shown with comes off as it opens; the real one is pressed at the end.
            if (pose.wax > 0f) glide(pose.wax, 0f, if (still) 0 else 220, EaseIn) { pose.wax = it }
            pose.wax = 0f; pose.card = 0f
            if (!still) {
                launch { low.animateTo(0.42f, tween(620)) }
                glide(0f, 1f, 560) { pose.flap = it }
                glide(1.16f, 1f, 420, EaseOut) { pose.card = it }
                delay(420)
                LetterSounds.play("slide")
                glide(1f, 0f, 860) { pose.card = it }
                launch { low.animateTo(0f, tween(700)) }
                LetterSounds.play("turn", 0.35f)
                glide(1f, 0f, 620) { pose.flap = it }
            }
            glide(0f, 1f, if (still) 0 else 300, EaseIn) { pose.wax = it }
            LetterSounds.play("thump", 0.55f); feel.performHapticFeedback(HapticFeedbackType.LongPress)
            if (!still) { pose.knock(); delay(420) }
            if (cents > 0) step = "pay" else post()
        }
    }
    val typing = androidx.compose.foundation.layout.WindowInsets.isImeVisible
    val panel = when (step) { "card" -> if (typing && tool != "gift") "" else "card-$tool"; "envelope" -> "envelope"; "pay" -> "pay"; else -> "" }
    Desk(
        if (step == "card" || step == "envelope") title else "", onGone, leave,
        onBack = if (step == "envelope") ({ pose.flap = 0f; pose.wax = 1f; pose.turn = 0f; side = false; part = PARTS[0]; step = "card"; scope.launch { low.snapTo(0f) } }) else if (step == "card" && tool.isNotEmpty()) ({ tool = "" }) else null,
        end = if (step == "envelope") ({ Round(Lucide.dices, t("chats.plan.giftShuffle"), Modifier.testTag("gift-shuffle")) { look = LetterArt.sets.filter { it != look }.random(); LetterSounds.play("turn", 0.3f); if (!still) scope.launch { glide(0.2f, 1f, 420, EaseOut) { fresh = it } } } }) else if (typing && tool != "gift") ({ Round(Lucide.check, t("common.done"), Modifier.testTag("gift-typed")) { focus.clearFocus() } }) else null,
        panel = panel,
        foot = { p ->
            when (p) {
                "card-" -> Column(Modifier.padding(horizontal = 24.dp)) {
                    if (words.isEmpty() && lines.isEmpty()) Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(22.dp)) {
                        for (n in 1..3) { val say = t("chats.plan.giftWish$n"); Box(Modifier.height(40.dp).testTag("gift-say-$n").press(scaleTo = 0.97f, haptic = true) { words = say }.drawBehind { drawRect(Color(0x99B98D46), Offset(0f, size.height - 7.dp.toPx()), Size(size.width, 1.dp.toPx())) }, contentAlignment = Alignment.Center) { androidx.compose.foundation.text.BasicText(say, style = letterStyle(13, 22f, 1.2f).copy(color = DESK_INK), maxLines = 1) } }
                    }
                    Row(Modifier.padding(bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Quiet(t("chats.plan.giftDraw"), Lucide.pencil, Modifier.weight(1f).testTag("gift-draw")) { focus.clearFocus(); tool = "draw" }
                        if (pays) Quiet(fit = if (amount.isEmpty()) 1f else amountFit(amount, 13), label = amount.ifEmpty { t("chats.plan.giftAdd") }, icon = Lucide.gift, modifier = Modifier.weight(1f).testTag("gift-add")) { focus.clearFocus(); tool = "gift" }
                    }
                    DeskGo(t("common.next"), ready, "gift-write") { focus.clearFocus(); step = "envelope" }
                }
                "card-draw" -> Pencils(pen, { pen = it }, lines.isNotEmpty(), { lines = lines.dropLast(1) }) { tool = "" }
                "card-gift" -> Column(Modifier.padding(horizontal = 24.dp), verticalArrangement = Arrangement.spacedBy(11.dp)) {
                    amounts.chunked(3).forEachIndexed { r, row -> Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { row.forEachIndexed { c, n -> val i = r * 3 + c; Quiet(giftPrice((n * scale).toLong(), cur), null, Modifier.weight(1f), on = picked == i) { picked = if (picked == i) -1 else i; typed = ""; focus.clearFocus() } } } }
                    Box(Modifier.align(Alignment.CenterHorizontally)) { CurrencyPicker(cur, DESK_INK) { cur = it } }
                    DeskField(t("chats.plan.giftOther") + " (" + cur + ")", typed, { v -> typed = v.filter { it.isDigit() || it == '.' || it == ',' }; picked = if (typed.isBlank()) -1 else -2 }, 18, number = true)
                    if (to.aims.isNotEmpty()) Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(22.dp)) { to.aims.forEach { a -> Tab(a, aim == a, "gift-aim") { aim = a } } }
                    DeskGo(t("common.done"), !(picked == -2 && cents == 0L), "gift-tool-done") { focus.clearFocus(); tool = "" }
                    Txt(t("chats.plan.giftPrivate", "name" to host), P.type.footnote.copy(fontSize = 13.sp), color = SOFT_INK, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                }
                "envelope" -> { Studio(look, { look = it(look) }, part, { part = it; side = it.back }, host, sender); Column(Modifier.padding(start = 24.dp, end = 24.dp, top = 4.dp)) { if (failed) Wrong(); DeskGo(t("chats.plan.giftSeal"), true, "gift-seal") { seal() } } }
                "pay" -> Column(Modifier.padding(horizontal = 24.dp).testTag("gift-pay"), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) { PayBy(to, cents, cur, amount, host); if (failed) Wrong(); DeskGo(t("chats.plan.giftSent"), !busy, "gift-sent") { scope.launch { post() } } }
            }
        },
    ) {
        BoxWithConstraints(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            val screen = androidx.compose.ui.platform.LocalConfiguration.current
            if (step == "card") {
                val cw = min(min(340.dp, maxWidth * 0.78f), (screen.screenHeightDp.dp - 330.dp) * 0.714f).coerceAtLeast(210.dp)
                val come = remember { Animatable(if (still) 1f else 0f) }
                LaunchedEffect(Unit) { come.animateTo(1f, spring(dampingRatio = 0.85f, stiffness = 210f)) }
                Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState(), enabled = tool != "draw").padding(vertical = 8.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                    CardDesk(Modifier.graphicsLayer { alpha = come.value.coerceIn(0f, 1f); translationY = (1f - come.value) * 30.dp.toPx() }, look, cw, amount, if (cents > 0) aim else "", words, { words = it }, from, { from = it }, lines, { lines = it }, tool == "draw", pen, drawn.length > GIFT_DRAWING - 500)
                }
            } else {
                val w = letterWidth(maxWidth, screen.screenHeightDp.dp)
                val come = remember { Animatable(if (still) 1f else 0f) }
                LaunchedEffect(Unit) { come.animateTo(1f, spring(dampingRatio = 0.85f, stiffness = 210f)) }
                // The panel under it goes and the desk is taller: the envelope stays where it was and eases to the new middle.
                val tall = constraints.maxHeight
                val was = remember { intArrayOf(tall) }
                val gap = remember { mutableFloatStateOf(0f) }
                if (was[0] != tall) { if (!still) gap.floatValue += (was[0] - tall) / 2f; was[0] = tall }
                LaunchedEffect(tall) { if (gap.floatValue != 0f) androidx.compose.animation.core.animate(gap.floatValue, 0f, animationSpec = tween(520)) { v, _ -> gap.floatValue = v } }
                Box(Modifier.testTag("gift-envelope").graphicsLayer {
                    // Held a moment, drawn in, and up off the desk.
                    val a = away; val dip = if (a < 0.3f) InOut.transform(a / 0.3f) else 1f; val go = ((a - 0.3f) / 0.7f).coerceIn(0f, 1f).let { it * it * it }
                    alpha = come.value.coerceIn(0f, 1f) * fresh; val k = (1f + 0.03f * dip) * (0.97f + 0.03f * fresh); scaleX = k; scaleY = k
                    translationY = gap.floatValue + (1f - come.value) * 40.dp.toPx() + low.value * w.toPx() + dip * 10.dp.toPx() - go * screen.screenHeightDp.dp.toPx(); rotationZ = -5f * go
                }.press(enabled = step == "envelope", scaleTo = 0.985f) { side = !side }) {
                    Letter(look, w, to = host, from = sender, mark = mark, pose = pose, opens = true) { Note(look, w * 0.865f, amount, said, sender, aim, lines) }
                }
            }
        }
    }
}

/** How wide an envelope lies: room above it for the card it holds. */
private fun letterWidth(wide: Dp, high: Dp): Dp = min(min(420.dp, wide * 0.912f), (high - 72.dp) / 2).coerceAtLeast(216.dp)

@Composable
private fun Wrong() = Txt(t("chats.plan.failed"), P.type.footnote.copy(fontSize = 13.5.sp), color = Color(0xFF9D2B22), weight = FontWeight.Medium, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(bottom = 10.dp))

/** The card on the desk, written on where it lies: its words, who it is from, and a pencil over all of it when that is taken up. */
@Composable
private fun CardDesk(modifier: Modifier, look: LetterLook, w: Dp, amount: String, aim: String, words: String, setWords: (String) -> Unit, from: String, setFrom: (String) -> Unit, lines: List<CardLine>, setLines: (List<CardLine>) -> Unit, on: Boolean, pen: Pair<Int, Int>, full: Boolean) {
    var now by remember { mutableStateOf<List<Offset>>(emptyList()) }
    val all by rememberUpdatedState(lines); val stop by rememberUpdatedState(full); val set by rememberUpdatedState(setLines); val held by rememberUpdatedState(pen)
    @Composable fun Type(value: String, hint: String, label: String, style: androidx.compose.ui.text.TextStyle, max: Int, single: Boolean, change: (String) -> Unit) = BasicTextField(
        value, { if (it.length <= max) change(if (single) it.replace('\n', ' ') else it) }, textStyle = style, cursorBrush = SolidColor(Color(0xFF7C1F29)), singleLine = single, enabled = !on,
        keyboardOptions = KeyboardOptions(capitalization = if (single) KeyboardCapitalization.Words else KeyboardCapitalization.Sentences, imeAction = if (single) androidx.compose.ui.text.input.ImeAction.Done else androidx.compose.ui.text.input.ImeAction.Default),
        modifier = Modifier.fillMaxWidth().semantics { contentDescription = label },
        decorationBox = { inner -> Box(contentAlignment = Alignment.Center) { if (value.isEmpty()) androidx.compose.foundation.text.BasicText(hint, style = style.copy(color = style.color.copy(alpha = 0.42f))); inner() } },
    )
    Note(look, w, amount, words, from, aim, lines, modifier.testTag("gift-card-draw").then(if (!on) Modifier else Modifier.pointerInput(Unit) {
        awaitEachGesture {
            val first = awaitFirstDown(requireUnconsumed = false)
            if (stop) return@awaitEachGesture
            first.consume()
            fun at(p: Offset) = Offset((p.x / size.width * CARD_W).coerceIn(0f, CARD_W), (p.y / size.height * CARD_H).coerceIn(0f, CARD_H))
            val path = arrayListOf(at(first.position)); now = path.toList()
            while (true) {
                val e = awaitPointerEvent(); val c = e.changes.firstOrNull { it.id == first.id } ?: break
                c.consume()
                if (!c.pressed) break
                val p = at(c.position); val z = path.last()
                if (hypot(p.x - z.x, p.y - z.y) >= 5f) { path.add(p); now = path.toList() }
            }
            set(all + CardLine(held.first, held.second, thin(path))); now = emptyList()
        }
    }), editWords = { Type(words, t("chats.plan.giftNote"), t("chats.plan.giftNote"), wordsStyle(words, look.font, w), GIFT_WORDS, false, setWords) }, editFrom = { Type(from, t("chats.plan.giftName"), t("chats.plan.giftFrom"), fromStyle(look.font, w), GIFT_NAME, true, setFrom) }) { if (now.isNotEmpty()) Canvas(Modifier.matchParentSize()) { drawing(listOf(CardLine(pen.first, pen.second, now))) } }
}

@Composable
private fun ColumnScope.Pencils(pen: Pair<Int, Int>, setPen: (Pair<Int, Int>) -> Unit, some: Boolean, onUndo: () -> Unit, onDone: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, bottom = 14.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(44.dp).testTag("gift-undraw").graphicsLayer { alpha = if (some) 1f else 0.3f }.semantics { contentDescription = t("chats.plan.undo") }.press(enabled = some, scaleTo = 0.9f, haptic = true, onClick = onUndo), contentAlignment = Alignment.Center) { Icon(Lucide.undo2, DESK_INK, size = 20.dp, stroke = 1.9f) }
        Row(Modifier.weight(1f), horizontalArrangement = Arrangement.SpaceBetween) {
            LetterArt.pencils.forEachIndexed { i, c -> val on = pen.first == i; Box(Modifier.size(34.dp).testTag("gift-ink-$i").semantics { contentDescription = t("chats.plan.colours") + " " + Fmt.number(i + 1); selected = on; role = Role.RadioButton }.press(scaleTo = 0.9f, haptic = true) { setPen(i to pen.second) }.then(if (on) Modifier.border(1.5.dp, DESK_INK, CircleShape) else Modifier).padding(4.dp).background(c, CircleShape)) }
        }
        Box(Modifier.size(44.dp).semantics { contentDescription = t("chats.plan.giftPencil") }.press(scaleTo = 0.9f, haptic = true) { setPen(pen.first to when (pen.second) { 5 -> 9; 9 -> 18; else -> 5 }) }, contentAlignment = Alignment.Center) { Box(Modifier.size(24.dp, when (pen.second) { 5 -> 2.dp; 9 -> 4.dp; else -> 8.dp }).background(LetterArt.pencils[pen.first], CircleShape)) }
    }
    Box(Modifier.padding(horizontal = 24.dp)) { DeskGo(t("common.done"), tag = "gift-tool-done", onClick = onDone) }
}

/** How it is paid: each way its host gave. A UPI ID is copied for this phone's own app, or scanned by another phone; a link opened with the amount where the service takes it; anything else copied. */
@Composable
private fun ColumnScope.PayBy(to: GiftsTo, cents: Long, cur: String, amount: String, host: String) {
    val context = LocalContext.current
    val code = to.code(cents.takeIf { cur == "INR" })
    Txt(t(if (code != null && to.ways.size == 1) "chats.plan.giftPay" else "chats.plan.giftPayOther", "amount" to amount), P.type.title.copy(fontSize = 20.sp, lineHeight = 26.sp, letterSpacing = (-0.4).sp), color = DESK_INK, weight = FontWeight.SemiBold, align = TextAlign.Center)
    to.ways.forEach { way ->
        val pay = payWay(way, cents, cur, host, "Parley")
        if (pay is PayWay.Link) Row(Modifier.fillMaxWidth().heightIn(min = 64.dp).testTag("gift-link").press(scaleTo = 0.985f, haptic = true) { app.parley.android.ui.thread.LinkGuard.open(pay.url, true) }.clip(RoundedCornerShape(20.dp)).background(TRAY).padding(start = 20.dp, end = 10.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) { Txt(planLinkHost(pay.url), P.type.body.copy(fontSize = 17.sp), color = DESK_INK, weight = FontWeight.SemiBold); if (to.name.isNotEmpty()) Txt(to.name, P.type.footnote.copy(fontSize = 13.sp), color = SOFT_INK, maxLines = 1) }
            Box(Modifier.size(44.dp).background(DESK_INK, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.arrowUpRight, Color.White, size = 19.dp, stroke = 2.2f) }
        } else CopyLine(if (way == to.upi) listOf(t("thread.chip.upiId"), to.name).filter { it.isNotEmpty() }.joinToString(", ") else to.name.ifEmpty { host }, way)
    }
    if (code == null) return
    Txt(t("chats.plan.giftPayHow"), P.type.body.copy(fontSize = 14.sp, lineHeight = 20.sp), color = SOFT_INK, align = TextAlign.Center, modifier = Modifier.padding(horizontal = 20.dp))
    // Its own UPI apps, each by its icon: the ID is copied as one opens.
    val apps = remember { val pm = context.packageManager; UPI_APPS.mapNotNull { p -> runCatching { val i = pm.getLaunchIntentForPackage(p) ?: return@mapNotNull null; val a = pm.getApplicationInfo(p, 0); Triple(i, pm.getApplicationLabel(a).toString(), pm.getApplicationIcon(a)) }.getOrNull() }.take(4) }
    if (apps.isNotEmpty()) Row(horizontalArrangement = Arrangement.spacedBy(18.dp, Alignment.CenterHorizontally)) {
        apps.forEach { (go, label, icon) ->
            Column(Modifier.press(scaleTo = 0.92f, haptic = true) { copyText(context, to.upi.orEmpty()); Toasts.show(t("common.copied")); runCatching { context.startActivity(go.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) } }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                val img = remember(label) { runCatching { val b = android.graphics.Bitmap.createBitmap(144, 144, android.graphics.Bitmap.Config.ARGB_8888); icon.setBounds(0, 0, 144, 144); icon.draw(android.graphics.Canvas(b)); b.asImageBitmap() }.getOrNull() }
                if (img != null) androidx.compose.foundation.Image(img, null, Modifier.size(52.dp).clip(RoundedCornerShape(14.dp)))
                Txt(label, P.type.caption.copy(fontSize = 12.sp), color = DESK_INK.copy(alpha = 0.85f), maxLines = 1, modifier = Modifier.widthIn(max = 76.dp))
            }
        }
    }
    var showing by remember { mutableStateOf(false) }
    Folds(showing) { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { QrTile(code, 196.dp) } }
    Row(Modifier.height(44.dp).testTag("gift-qr").clip(CircleShape).press(scaleTo = 0.95f) { showing = !showing }.padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Icon(Lucide.qrCode, DESK_INK, size = 17.dp, stroke = 1.9f)
        Txt(t("chats.plan.giftScan"), P.type.subhead.copy(fontSize = 14.5f.sp), color = DESK_INK, weight = FontWeight.Medium)
    }
}

@Composable
internal fun QrTile(value: String, side: Dp) {
    val shape = remember(value) { app.parley.android.ui.settings.qrShapeWhole(value) } ?: return
    Box(Modifier.padding(vertical = 4.dp).size(side).clip(RoundedCornerShape(16.dp)).background(Color.White).semantics { contentDescription = t("chats.plan.giftScan") }.drawBehind { val m = size.width * 0.06f; drawQr(shape, Color(0xFF1F1D1A), size.width - 2 * m, Offset(m, m)) })
}

@Composable
private fun CopyLine(label: String, value: String) {
    val context = LocalContext.current
    var done by remember { mutableIntStateOf(0) }
    LaunchedEffect(done) { if (done > 0) { delay(2200); done = 0 } }
    val key by animateColorAsState(if (done > 0) Color(0xFF2F8F5B) else DESK_INK, tween(180), label = "copy")
    Row(Modifier.fillMaxWidth().heightIn(min = 66.dp).testTag("gift-copy").press(scaleTo = 0.985f, haptic = true) { copyText(context, value); done++ }.clip(RoundedCornerShape(20.dp)).background(TRAY).padding(start = 20.dp, end = 10.dp, top = 10.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(Modifier.weight(1f)) {
            Txt(label, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = SOFT_INK, maxLines = 1)
            Txt(value, P.type.body.copy(fontSize = (if (value.length > 24) 15 else 17).sp, lineHeight = 23.sp), color = DESK_INK, weight = FontWeight.SemiBold)
        }
        Row(Modifier.height(44.dp).widthIn(min = 92.dp).background(key, CircleShape).padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally)) {
            if (done > 0) Icon(Lucide.check, Color.White, size = 19.dp, stroke = 2.6f)
            else { Icon(Lucide.copy, Color.White, size = 15.dp, stroke = 2.1f); Txt(t("common.copy"), P.type.subhead.copy(fontSize = 14.5f.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1) }
        }
    }
}

// ----- Opening -----

@Composable
private fun OpenStage(first: String, title: String, host: String, mark: Postmark, reply: suspend (GiftKept) -> Boolean, onGone: () -> Unit) {
    val list = GiftStages.kept
    // The ones opened in this sitting, in the order they came: fixed as it starts, so opening one doesn't move the rest.
    val order = remember { val fresh = list.filter { !it.opened && !it.cash }.map { it.id }; if (first in fresh) listOf(first) + (fresh - first) else listOf(first) }
    var at by remember { mutableIntStateOf(0) }
    var leave by remember { mutableStateOf(false) }
    val gift = list.firstOrNull { it.id == order[at] }
    if (gift == null) { LaunchedEffect(Unit) { onGone() }; return }
    var dust by remember { mutableStateOf("") }
    var stage by remember(at) { mutableStateOf("come") }
    var shown by remember(at) { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    var thanks by remember(at) { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    val left = order.size - at - 1
    val next: () -> Unit = { if (at + 1 < order.size) at++ else leave = true }
    Desk(if (stage == "open") "" else title, onGone, leave, over = { if (dust == gift.id) key(dust) { Dust(LetterArt.dust(gift.look), y = 0.42f) } }, under = {
        // Under the panel, over the whole of the desk: the panel comes up over the foot of the envelope, and nothing moves.
        key(gift.id) { OpenOne(gift, host, mark, stage, { stage = it }, { shown = true }, reply) { dust = gift.id } }
    }, panel = if (shown) "open" else "", foot = {
        Column(Modifier.padding(horizontal = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            if (gift.cents > 0 && !gift.cash) Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).testTag("gift-got").semantics { selected = gift.got; role = Role.Checkbox }.press(scaleTo = 0.985f, haptic = true) { scope.launch { reply(gift.reply(opened = true, got = !gift.got)) } }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                val k by animateFloatAsState(if (gift.got) 1f else 0f, spring(dampingRatio = 0.6f, stiffness = 500f), label = "got")
                Box(Modifier.size(28.dp).drawBehind { if (k < 1f) drawCircle(DESK_INK.copy(alpha = 0.45f * (1f - k.coerceIn(0f, 1f))), radius = size.width / 2 - 1.dp.toPx(), style = androidx.compose.ui.graphics.drawscope.Stroke(1.5.dp.toPx())); drawCircle(Color(0xFF1F4636), radius = size.width / 2 * k.coerceAtLeast(0f)) }, contentAlignment = Alignment.Center) { if (gift.got) Icon(Lucide.check, Color.White, size = 16.dp, stroke = 2.6f) }
                Column(Modifier.weight(1f)) {
                    Txt(t("chats.plan.giftGot"), P.type.body.copy(fontSize = 16.sp), color = DESK_INK, weight = FontWeight.SemiBold)
                }
            }
            val go = @Composable { m: Modifier -> DeskGo(t(if (left > 0) "chats.plan.giftNext" else "common.done"), tag = "gift-next", modifier = m, end = if (left > 0) Fmt.number(left) else "", onClick = next) }
            val now = thanks
            if (gift.cash) go(Modifier.fillMaxWidth())
            else if (gift.thanks.isNotEmpty()) {
                Row(Modifier.fillMaxWidth().padding(vertical = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) { Box(Modifier.width(28.dp), contentAlignment = Alignment.Center) { Icon(Lucide.handHeart, DESK_INK, size = 22.dp, stroke = 1.7f) }; Txt(gift.thanks, P.type.body.copy(fontSize = 15.5f.sp, lineHeight = 21.sp), color = DESK_INK, modifier = Modifier.weight(1f)) }
                go(Modifier.fillMaxWidth())
            } else if (now == null) Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) { Quiet(t("chats.plan.giftThank"), null, Modifier.weight(1f).testTag("gift-thank"), tall = 54.dp) { thanks = t("chats.plan.giftThanks", "name" to gift.name).take(GIFT_THANKS) }; go(Modifier.weight(1f)) }
            else Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                DeskField(t("chats.plan.giftThank"), now, { thanks = it }, GIFT_THANKS, Modifier.weight(1f))
                Box(Modifier.size(52.dp).testTag("gift-thank-send").semantics { contentDescription = t("thread.composer.send") }.press(enabled = now.isNotBlank() && !busy, scaleTo = 0.9f, haptic = true) { busy = true; scope.launch { reply(gift.reply(opened = true, thanks = now.trim())); busy = false } }.background(DESK_INK, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.arrowUp, ON_INK, size = 21.dp, stroke = 2.2f) }
            }
        }
    }) { }
}

@Composable
private fun BoxScope.OpenOne(gift: GiftKept, host: String, mark: Postmark, stage: String, setStage: (String) -> Unit, onShown: () -> Unit, reply: suspend (GiftKept) -> Boolean, onDust: () -> Unit) {
    val still = LocalReduceMotion.current
    val feel = LocalHapticFeedback.current
    val scope = rememberCoroutineScope()
    val pose = remember { LetterPose(mark = 1f) }
    val come = remember { Animatable(if (still) 1f else 0f) }
    var counted by remember { mutableStateOf(false) }
    // It lands on its front, for who it is for to be read, and is turned over to be opened.
    LaunchedEffect(Unit) {
        launch { come.animateTo(1f, spring(dampingRatio = 0.86f, stiffness = 95f)) }
        delay(if (still) 0 else 1350)
        LetterSounds.play("turn", 0.4f)
        glide(0f, 1f, if (still) 0 else 700) { pose.turn = it }
        setStage("shut")
    }
    fun open(from: Float) {
        setStage("open")
        scope.launch {
            if (!gift.opened) launch { reply(gift.reply(opened = true)) }
            pose.turn = 1f
            var broke = from > 0.1f; var flew = false
            val step = { x: Float ->
                pose.pulled(x)
                if (!broke && x > 0.08f) { broke = true; LetterSounds.play("crack", 0.6f); feel.performHapticFeedback(HapticFeedbackType.TextHandleMove) }
                if (!flew && x > 0.6f) { flew = true; onDust(); LetterSounds.play("slide", 0.5f); feel.performHapticFeedback(HapticFeedbackType.LongPress) }
            }
            if (still) step(1f) else glide(from, 1f, (1700 * (1 - from)).toInt(), androidx.compose.animation.core.LinearEasing, step)
            counted = true
            delay(if (still) 0 else 520)
            onShown()
        }
    }
    val full = gift.price
    // From noughts of its own script, the amount rolls up as the card comes out.
    val amount = if (counted) full else full.map { ch -> if (ch.isDigit()) ch - Character.digit(ch, 10) else ch }.joinToString("")
    val top = app.parley.android.ui.components.pageTop()
    BoxWithConstraints(Modifier.fillMaxSize().padding(top = top + 52.dp), contentAlignment = Alignment.Center) {
        val w = letterWidth(maxWidth, maxHeight + 60.dp)
        // It lies in the middle of the desk, and goes down it as its card comes up. Lifted by a finger: held at how far it has come; let go past a
        // third it goes on by itself, and before that it falls shut again. A tap opens it too.
        Box(Modifier.graphicsLayer { val k = 1f - come.value; translationY = -k * size.height * 3.4f + maxOf(pose.card, pose.flap * 0.55f) * w.toPx() * 0.38f; translationX = k * 30.dp.toPx(); rotationZ = -k * 9f }.testTag("gift-open").semantics { contentDescription = gift.name + ". " + t("chats.plan.tapOpen"); role = Role.Button; onClick { if (stage != "open") open(0f); true } }.pointerInput(stage) {
            if (stage != "shut") return@pointerInput
            awaitEachGesture {
                val first = awaitFirstDown(); first.consume()
                var x = 0f; var broke = false; var gone = 0f
                while (true) {
                    val c = awaitPointerEvent().changes.firstOrNull { it.id == first.id } ?: break
                    c.consume()
                    if (!c.pressed) break
                    // The envelope goes down as it is held: what the finger has moved is counted on the desk, not on the envelope.
                    val low = maxOf(pose.card, pose.flap * 0.55f) * w.toPx() * 0.38f
                    gone = first.position.y - (c.position.y + low)
                    x = (gone / (w.toPx() * 1.05f)).coerceIn(0f, 1f)
                    if (!broke && x > 0.08f) { broke = true; LetterSounds.play("crack", 0.6f); feel.performHapticFeedback(HapticFeedbackType.TextHandleMove) }
                    pose.pulled(x)
                }
                if (x < 0.02f || x > 0.3f) open(x) else scope.launch { pose.mend(x) }
            }
        }) {
            Letter(gift.look, w, to = host, from = gift.name, mark = mark, pose = pose, opens = true) { Note(gift.look, w * 0.865f, amount, gift.words, gift.name, gift.aim, gift.lines) }
        }
        if (stage != "open") {
            val on by animateFloatAsState(if (stage == "shut" && pose.crack == 0f) 1f else 0f, tween(300), label = "hint")
            val bob = if (still) 0f else rememberInfiniteTransition(label = "bob").animateFloat(3f, -4f, infiniteRepeatable(tween(1000, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "bob").value
            Column(Modifier.graphicsLayer { alpha = on; translationY = w.toPx() * 0.345f + 58.dp.toPx() }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Icon(Lucide.chevronUp, DESK_INK, Modifier.graphicsLayer { translationY = bob.dp.toPx() }, size = 22.dp, stroke = 1.8f)
                Txt(t("chats.plan.giftPull"), P.type.body.copy(fontSize = 15.5f.sp), color = DESK_INK, weight = FontWeight.Medium)
            }
        }
    }
}
