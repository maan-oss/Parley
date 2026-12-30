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

// ----- The desk it is all done on: a light table, tinted by the paper on it -----

private val DESK_CARD = Color.White.copy(alpha = 0.74f)
private fun Modifier.deskPill(on: Boolean = false, round: Dp = 999.dp): Modifier = this.shadow(if (on) 0.dp else 2.dp, RoundedCornerShape(round), ambientColor = Color(0x553C2410), spotColor = Color(0x553C2410)).background(if (on) DESK_INK else Color(0xFFFDF8F3), RoundedCornerShape(round)).clip(RoundedCornerShape(round))

@Composable
private fun Round(icon: LineIcon, label: String, modifier: Modifier = Modifier, side: Dp = 44.dp, enabled: Boolean = true, onClick: () -> Unit) =
    Box(modifier.size(side).graphicsLayer { alpha = if (enabled) 1f else 0.4f }.semantics { contentDescription = label }.press(enabled = enabled, scaleTo = 0.9f, haptic = true, onClick = onClick).deskPill(), contentAlignment = Alignment.Center) { Icon(icon, DESK_INK, size = side * 0.455f, stroke = 2.1f) }

@Composable
private fun Desk(paper: String, title: String, onGone: () -> Unit, leave: Boolean = false, onBack: (() -> Unit)? = null, end: (@Composable () -> Unit)? = null, over: @Composable BoxScope.() -> Unit = {}, foot: (@Composable ColumnScope.() -> Unit)? = null, content: @Composable ColumnScope.() -> Unit) {
    var leaving by remember { mutableStateOf(false) }
    val fade = remember { Animatable(0f) }
    LaunchedEffect(leaving, leave) { if (leaving || leave) { fade.animateTo(0f, tween(220)); onGone() } else fade.animateTo(1f, spring(dampingRatio = 0.9f, stiffness = 330f)) }
    BackHandler { onBack?.invoke() ?: run { leaving = true } }
    app.parley.android.ui.components.BarMarks(true)
    DisposableEffect(Unit) { LetterSounds.ready(); onDispose { LetterSounds.gone() } }
    val tone by animateColorAsState(LetterArt.colour(paper), tween(450), label = "desk")
    val top = app.parley.android.ui.components.pageTop()
    Box(
        Modifier.fillMaxSize().graphicsLayer { alpha = fade.value.coerceIn(0f, 1f); translationY = (1f - fade.value) * 26.dp.toPx() }.drawBehind {
            val desk = lerp(Color(0xFFF3EEE6), tone, 0.26f)
            drawRect(desk)
            drawRect(Brush.radialGradient(0f to lerp(desk, Color.White, 0.46f), 1f to desk, center = Offset(size.width / 2, size.height * 0.26f), radius = maxOf(size.width * 0.9f, size.height * 0.5f)))
        }.pointerInput(Unit) { detectTapGestures { } },
    ) {
        Column(Modifier.fillMaxSize().imePadding().navigationBarsPadding()) {
            Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = top + 8.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                if (onBack != null) Round(Lucide.arrowLeft, t("common.back"), Modifier.testTag("gift-back"), onClick = onBack) else Round(Lucide.x, t("common.close"), Modifier.testTag("gift-close")) { leaving = true }
                Txt(title, P.type.headline.copy(fontSize = 17.sp), color = DESK_INK, weight = FontWeight.SemiBold, align = TextAlign.Center, maxLines = 1, modifier = Modifier.weight(1f).padding(horizontal = 8.dp))
                if (end != null) end() else Spacer(Modifier.size(44.dp))
            }
            Column(Modifier.weight(1f).fillMaxWidth(), content = content)
            if (foot != null) Column(Modifier.align(Alignment.CenterHorizontally).widthIn(max = 460.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 10.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp), content = foot)
        }
        over()
    }
}

@Composable
private fun DeskGo(label: String, enabled: Boolean = true, tag: String = "", onClick: () -> Unit) =
    Box(Modifier.fillMaxWidth().height(54.dp).testTag(tag).press(enabled = enabled, scaleTo = 0.97f, haptic = true, onClick = onClick).clip(CircleShape).background(DESK_INK.copy(alpha = if (enabled) 1f else 0.3f)), contentAlignment = Alignment.Center) { Txt(label, P.type.headline.copy(fontSize = 17.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1) }

@Composable
private fun DeskPill(label: String, on: Boolean, modifier: Modifier = Modifier, icon: LineIcon? = null, tall: Dp = 44.dp, pad: Dp = 16.dp, onClick: () -> Unit) {
    val k by animateFloatAsState(if (on) 1f else 0f, tween(200), label = "pill")
    val ink = lerp(DESK_INK, Color.White, k)
    Row(modifier.height(tall).semantics { selected = on; role = Role.RadioButton }.press(scaleTo = 0.95f, haptic = true, onClick = onClick).shadow((2 * (1 - k)).dp, CircleShape, ambientColor = Color(0x553C2410), spotColor = Color(0x553C2410)).background(lerp(Color(0xFFFDF8F3), DESK_INK, k), CircleShape).padding(horizontal = pad), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)) {
        if (icon != null) Icon(icon, ink, size = 17.dp, stroke = 2f)
        Txt(label, P.type.subhead.copy(fontSize = 14.5.sp, letterSpacing = (-0.1).sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
    }
}

@Composable
private fun DeskField(label: String, value: String, onChange: (String) -> Unit, max: Int, lines: Int = 1, number: Boolean = false) {
    var on by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(DESK_CARD).then(if (on) Modifier.border(2.dp, DESK_INK, RoundedCornerShape(22.dp)) else Modifier).padding(start = 18.dp, end = 18.dp, top = 9.dp, bottom = 10.dp)) {
        Txt(label, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = DESK_INK.copy(alpha = 0.68f), weight = FontWeight.Medium)
        BasicTextField(
            value, { if (it.length <= max) onChange(if (lines > 1) it else it.replace('\n', ' ')) }, textStyle = P.type.body.copy(fontSize = 17.sp, lineHeight = 23.sp, color = DESK_INK), cursorBrush = SolidColor(DESK_INK), singleLine = lines == 1, minLines = lines,
            keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, keyboardType = if (number) KeyboardType.Decimal else KeyboardType.Text),
            modifier = Modifier.fillMaxWidth().semantics { contentDescription = label }.onFocusChanged { on = it.isFocused },
        )
    }
}

@Composable
private fun Strip(gap: Dp = 12.dp, content: @Composable RowScope.() -> Unit) = Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 7.dp), horizontalArrangement = Arrangement.spacedBy(gap), verticalAlignment = Alignment.CenterVertically, content = content)

/** Round what is chosen: a gap of light, and a line. */
private fun Modifier.chosen(on: Boolean, round: Dp): Modifier = if (on) this.border(2.5.dp, DESK_INK, RoundedCornerShape(round)).padding(5.dp) else this.padding(2.dp)

// ----- Making one -----

private class Part(val id: String, val icon: LineIcon, val name: String, val back: Boolean)
private val PARTS = listOf(
    Part("ready", Lucide.mails, "chats.plan.giftReady", false), Part("paper", Lucide.palette, "chats.plan.giftPaper", false), Part("pattern", Lucide.grid3x3, "chats.plan.giftPattern", false), Part("stamp", Lucide.sticker, "chats.plan.giftStamp", false),
    Part("font", Lucide.type, "chats.plan.giftLettering", false), Part("seal", Lucide.stamp, "chats.plan.giftWax", true), Part("lining", Lucide.layers, "chats.plan.giftLining", true), Part("burst", Lucide.partyPopper, "chats.plan.giftBurst", true),
)

@Composable
private fun Colours(label: String, value: String, all: List<String>, tag: String, onPick: (String) -> Unit) {
    var mixing by remember { mutableStateOf(false) }
    val own = value !in all
    Column {
        Strip {
            all.forEachIndexed { i, c -> Box(Modifier.size(48.dp).testTag("$tag-$i").semantics { contentDescription = label + " " + Fmt.number(i + 1); selected = value == c; role = Role.RadioButton }.press(scaleTo = 0.9f, haptic = true) { mixing = false; onPick(c) }.chosen(value == c, 24.dp).background(LetterArt.colour(c), CircleShape).border(1.dp, Color(0x243C2410), CircleShape)) }
            Box(Modifier.size(48.dp).testTag("$tag-own").semantics { contentDescription = label + " " + Fmt.number(all.size + 1); selected = own; role = Role.RadioButton }.press(scaleTo = 0.9f, haptic = true) { mixing = !mixing }.chosen(own || mixing, 24.dp).background(Brush.sweepGradient(listOf(0xFFEF5B4C, 0xFFF6C445, 0xFF37B679, 0xFF3F7FF0, 0xFF8A5ED6, 0xFFE987B6, 0xFFEF5B4C).map { Color(it) }), CircleShape), contentAlignment = Alignment.Center) { if (own) Box(Modifier.size(20.dp).background(LetterArt.colour(value), CircleShape)) }
        }
        Folds(mixing) { Box(Modifier.padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 6.dp)) { app.parley.android.ui.updates.ColourPicker(value, alpha = false, light = true, room = false) { onPick(it.take(7).lowercase()) } } }
    }
}

@Composable
private fun Patterns(label: String, value: String, ground: String, colour: String, tag: String, onPick: (String) -> Unit) = Strip {
    LetterArt.patterns.forEachIndexed { i, id ->
        Box(Modifier.size(64.dp).testTag("$tag-$id").semantics { contentDescription = label + " " + Fmt.number(i + 1); selected = value == id; role = Role.RadioButton }.press(scaleTo = 0.9f, haptic = true) { onPick(id) }.chosen(value == id, 21.dp).clip(RoundedCornerShape(16.dp)).drawBehind { drawRect(LetterArt.colour(ground)); LetterArt.tile(id, colour, 0.8f * density)?.let { drawRect(it) } }.border(1.dp, Color(0x1F3C2410), RoundedCornerShape(16.dp)))
    }
}

@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
private fun Studio(look: LetterLook, change: ((LetterLook) -> LetterLook) -> Unit, part: Part, setPart: (Part) -> Unit, name: String) {
    val label = t(part.name)
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Strip(6.dp) { PARTS.forEach { p ->
            // The one worked on is brought to where it can be seen whole.
            val here = remember { androidx.compose.foundation.relocation.BringIntoViewRequester() }
            LaunchedEffect(part.id) { if (p.id == part.id) here.bringIntoView() }
            DeskPill(t(p.name), p.id == part.id, Modifier.bringIntoViewRequester(here).testTag("gift-part-" + p.id), icon = p.icon) { setPart(p) }
        } }
        androidx.compose.animation.AnimatedContent(part, transitionSpec = { androidx.compose.animation.ContentTransform(androidx.compose.animation.fadeIn(tween(180)) + androidx.compose.animation.slideInVertically(tween(200)) { it / 14 }, androidx.compose.animation.fadeOut(tween(90)), sizeTransform = androidx.compose.animation.SizeTransform(clip = false)) }, label = "part") { p ->
            Column(Modifier.fillMaxWidth().heightIn(min = 136.dp), verticalArrangement = Arrangement.Center) {
                when (p.id) {
                    "ready" -> Strip(14.dp) { LetterArt.ready.forEachIndexed { i, (id, l) -> Box(Modifier.testTag("gift-ready-$id").semantics { contentDescription = label + " " + Fmt.number(i + 1); selected = l == look; role = Role.RadioButton }.press(scaleTo = 0.95f, haptic = true) { change { _ -> l } }.then(if (l == look) Modifier.border(2.5.dp, DESK_INK, RoundedCornerShape(9.dp)) else Modifier).padding(5.dp)) { Letter(l, 124.dp) } } }
                    "paper" -> { Colours(label, look.paper, LetterArt.papers, "gift-paper") { change { l -> l.copy(paper = it) } }; Box(Modifier.padding(start = 20.dp, top = 4.dp)) { DeskPill(t("chats.plan.giftAir"), look.air, Modifier.testTag("gift-air"), pad = 20.dp) { change { l -> l.copy(air = !l.air) } } } }
                    "pattern" -> { Patterns(label, look.pattern, look.paper, look.print, "gift-out") { change { l -> l.copy(pattern = it) } }; Colours(t("chats.plan.colours"), look.print, LetterArt.papers, "gift-print") { change { l -> l.copy(print = it) } } }
                    "stamp" -> Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 6.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        LetterArt.stamps.chunked(2).forEachIndexed { x, two -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { two.forEachIndexed { y, s ->
                            val on = look.stamp == s
                            Canvas(Modifier.size(64.dp).testTag("gift-stamp-$s").semantics { contentDescription = label + " " + Fmt.number(x * 2 + y + 1); selected = on; role = Role.RadioButton }.press(scaleTo = 0.9f, haptic = true) { change { l -> l.copy(stamp = s) } }.then(if (on) Modifier.border(2.5.dp, DESK_INK, RoundedCornerShape(8.dp)) else Modifier).padding(5.dp)) { stamp(LetterArt.picture("st-$s"), stampEdge(size.width), size.width) }
                        } } }
                    }
                    "font" -> Strip { LetterArt.letterings.forEachIndexed { i, f -> val on = look.font == f; Box(Modifier.height(62.dp).widthIn(min = 82.dp).testTag("gift-font-$f").semantics { contentDescription = label + " " + Fmt.number(i + 1); selected = on; role = Role.RadioButton }.press(scaleTo = 0.95f, haptic = true) { change { l -> l.copy(font = f) } }.deskPill(on, 18.dp).padding(horizontal = 18.dp), contentAlignment = Alignment.Center) { Txt(name.take(12), planTitleStyle(f, P.type.body.copy(fontSize = 23.sp, lineHeight = 30.sp, letterSpacing = 0.sp)), color = if (on) Color.White else DESK_INK, maxLines = 1) } } }
                    "seal" -> {
                        Strip { LetterArt.seals.keys.forEachIndexed { i, s -> val on = look.seal == s; Box(Modifier.size(58.dp).testTag("gift-seal-$s").semantics { contentDescription = label + " " + Fmt.number(i + 1); selected = on; role = Role.RadioButton }.press(scaleTo = 0.92f, haptic = true) { change { l -> l.copy(seal = s) } }.deskPill(on, 18.dp), contentAlignment = Alignment.Center) {
                            val ink = if (on) Color.White else DESK_INK
                            if (s == "initial") Txt(initialOf(name).ifEmpty { "A" }, P.type.title.copy(fontFamily = inviteFont(5), fontSize = 25.sp, lineHeight = 30.sp), color = ink, weight = FontWeight.Bold)
                            else Canvas(Modifier.size(26.dp)) { val k = size.width / 24f; drawContext.canvas.save(); drawContext.canvas.scale(k, k); drawPath(LetterArt.seals.getValue(s), ink); drawContext.canvas.restore() }
                        } } }
                        Colours(t("chats.plan.colours"), look.wax, LetterArt.waxes, "gift-wax") { change { l -> l.copy(wax = it) } }
                    }
                    "lining" -> { Patterns(label, look.lining, if (LetterArt.light(look.inside) > 0.74f) "#4f4136" else "#fff6e6", look.inside, "gift-in") { change { l -> l.copy(lining = it) } }; Colours(t("chats.plan.colours"), look.inside, LetterArt.papers, "gift-inside") { change { l -> l.copy(inside = it) } } }
                    else -> Strip { LetterArt.bursts.entries.forEachIndexed { i, (b, tones) -> val on = look.burst == b; Canvas(Modifier.size(72.dp).testTag("gift-burst-$b").semantics { contentDescription = label + " " + Fmt.number(i + 1); selected = on; role = Role.RadioButton }.press(scaleTo = 0.92f, haptic = true) { change { l -> l.copy(burst = b) } }.deskPill(on, 20.dp)) {
                        listOf(20 to 22, 50 to 18, 36 to 38, 18 to 54, 56 to 52, 38 to 60).forEachIndexed { n, (x, y) ->
                            val r = when (b) { "gold" -> 2.6f + n % 3 * 1.6f; "balloons" -> 8.5f; "bubbles" -> 5f + n % 3 * 3; "snow" -> 3f + n % 3 * 1.6f; else -> 7f }
                            piece(b, Offset(x * density, y * density), r * density, if (b == "snow" && !on) Color(0xFFBCD4EA) else tones[n % tones.size], n, n * 0.9f)
                        }
                    } } }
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
    var look by remember { mutableStateOf(LetterArt.ready[0].second) }
    var part by remember { mutableStateOf(PARTS[0]) }
    var step by remember { mutableStateOf("design") }
    val cur = to.currency
    val pays = to.ways.isNotEmpty()
    val amounts = giftAmounts(cur)
    // -1: a note alone; -2: an amount of their own.
    var picked by remember { mutableIntStateOf(-1) }
    var typed by remember { mutableStateOf("") }
    val scale = Math.pow(10.0, minorDigits(cur).toDouble())
    val cents = if (!pays || picked == -1) 0L else if (picked >= 0) (amounts[picked] * scale).toLong() else typedAmount(typed)?.let { Math.round(it * scale) }?.takeIf { it in 1..GIFT_CENTS_MAX } ?: 0L
    var aim by remember { mutableStateOf(to.aims.firstOrNull().orEmpty()) }
    var words by remember { mutableStateOf("") }
    var from by remember { mutableStateOf(myName) }
    var lines by remember { mutableStateOf(emptyList<CardLine>()) }
    var drawing by remember { mutableStateOf(false) }
    val drawn = remember(lines) { drawingText(lines) }
    val pose = remember { LetterPose() }
    /** How far up it has gone to make room for how it is paid. */
    val rise = remember { Animatable(0f) }
    /** The letterbox coming up, and the envelope going down into it. */
    val box = remember { Animatable(0f) }
    var slip by remember { mutableFloatStateOf(0f) }
    var shake by remember { mutableFloatStateOf(0f) }
    var thrown by remember { mutableIntStateOf(0) }
    var busy by remember { mutableStateOf(false) }
    var failed by remember { mutableStateOf(false) }
    var leave by remember { mutableStateOf(false) }
    val amount = if (cents > 0) giftPrice(cents, cur) else ""
    val said = words.trim(); val sender = from.trim()
    val ready = sender.isNotEmpty() && (said.isNotEmpty() || drawn.isNotEmpty() || cents > 0) && !(picked == -2 && cents == 0L)

    // The side being worked on is the side shown.
    var turned by remember { mutableStateOf(false) }
    LaunchedEffect(part.back, step) { if (step == "design" && turned != part.back) { turned = part.back; LetterSounds.play("turn", 0.3f); glide(pose.turn, if (part.back) 1f else 0f, if (still) 0 else 560) { pose.turn = it } } }

    suspend fun post() {
        if (busy) return
        busy = true; failed = false
        val ok = send(giftJson(sender, cents, cur, look, said, aim, drawn))
        busy = false
        if (!ok) { failed = true; if (step == "seal") step = "write"; return }
        step = "post"
        if (!still) {
            rise.animateTo(1f, spring(dampingRatio = 0.9f, stiffness = 260f))
            LetterSounds.play("turn", 0.4f)
            glide(1f, 0f, 520) { pose.turn = it }
            glide(0f, 1f, 190, EaseIn) { pose.mark = it }
            LetterSounds.play("thump", 0.8f); feel.performHapticFeedback(HapticFeedbackType.LongPress)
            pose.knock()
            delay(420)
            box.animateTo(1f, spring(dampingRatio = 0.82f, stiffness = 210f))
            LetterSounds.play("slide", 0.6f)
            glide(0f, 1f, 1150, androidx.compose.animation.core.LinearEasing) { slip = it }
            LetterSounds.play("thump", 0.35f); feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
            delay(420)
        }
        leave = true
    }
    fun seal() {
        focus.clearFocus(); drawing = false; step = "seal"
        scope.launch {
            pose.turn = 1f; pose.flap = 1f; pose.card = 2f; pose.wax = 0f; pose.mark = 0f; rise.snapTo(0f)
            if (still) { pose.flap = 0f; pose.card = 0f; pose.wax = 1f }
            else {
                delay(260); LetterSounds.play("slide")
                glide(2f, 0f, 620, EaseOut) { pose.card = it }
                LetterSounds.play("turn", 0.35f)
                glide(1f, 0f, 420) { pose.flap = it }
                glide(0f, 1f, 260, EaseIn) { pose.wax = it }
                LetterSounds.play("thump", 0.55f); feel.performHapticFeedback(HapticFeedbackType.LongPress)
                pose.knock(); delay(380)
            }
            if (cents > 0) { step = "pay"; if (still) rise.snapTo(1f) else rise.animateTo(1f, spring(dampingRatio = 0.86f, stiffness = 260f)) } else post()
        }
    }
    Desk(
        LetterArt.desk(look), if (step == "design" || step == "write") title else "", onGone, leave,
        onBack = if (step == "write") ({ focus.clearFocus(); drawing = false; pose.turn = 0f; turned = false; part = PARTS[0]; step = "design" }) else null,
        end = if (step == "design") ({
            Round(Lucide.dices, t("chats.plan.giftShuffle"), Modifier.testTag("gift-shuffle")) {
                look = LetterArt.shuffled(); LetterSounds.play("turn", 0.35f)
                if (!still) scope.launch { glide(0f, 1f, 380, androidx.compose.animation.core.LinearEasing) { shake = kotlin.math.sin(it * Math.PI * 2).toFloat() * (1 - it) } }
            }
        }) else null,
        over = { if (step == "design" && part.id == "burst") key(look.burst, thrown) { Burst(look.burst, y = 0.34f) } },
        foot = when (step) {
            "design" -> ({ DeskGo(t("common.next"), tag = "gift-write") { step = "write" } })
            "write" -> ({ if (failed) Wrong(); DeskGo(t("chats.plan.giftSeal"), ready, "gift-seal") { seal() } })
            "pay" -> ({ if (failed) Wrong(); DeskGo(t("chats.plan.giftSent"), !busy, "gift-sent") { scope.launch { post() } } })
            else -> null
        },
    ) {
        when (step) {
            "design" -> {
                BoxWithConstraints(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                    val w by animateDpAsState(min(min(400.dp, maxWidth * 0.86f), (maxHeight - 24.dp) * 1.5f).coerceAtLeast(132.dp), tween(220), label = "w")
                    Box(Modifier.graphicsLayer { rotationZ = shake * 3.5f; val k = 1f + kotlin.math.abs(shake) * 0.03f; scaleX = k; scaleY = k }.press(enabled = part.id == "burst", scaleTo = 0.98f) { thrown++ }) { Letter(look, w, to = host, from = sender, pose = pose) }
                }
                Studio(look, { look = it(look) }, part, { part = it }, host)
            }
            "write" -> {
                val scroll = rememberScrollState()
                LaunchedEffect(drawing) { if (drawing) { focus.clearFocus(); scroll.animateScrollTo(0) } }
                Column(Modifier.weight(1f).fillMaxWidth().verticalScroll(scroll), horizontalAlignment = Alignment.CenterHorizontally) {
                    Column(Modifier.widthIn(max = 460.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        DrawCard(look, amount, said, sender, aim, lines, { lines = it }, drawing, { drawing = it }, drawn.length > GIFT_DRAWING - 500)
                        DeskField(t("chats.plan.giftNote"), words, { words = it }, GIFT_WORDS, lines = 2)
                        Row(Modifier.horizontalScroll(rememberScrollState()).padding(vertical = 2.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) { for (n in 1..3) { val say = t("chats.plan.giftWish$n"); DeskPill(say, words == say, tall = 40.dp) { words = say; focus.clearFocus() } } }
                        DeskField(t("chats.plan.giftFrom"), from, { from = it }, GIFT_NAME)
                        if (pays) {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                listOf(listOf(-1, 0, 1), listOf(2, 3, 4, 5)).forEach { row -> Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { row.forEach { i ->
                                    DeskPill(if (i < 0) t("chats.plan.giftJustNote") else giftPrice((amounts[i] * scale).toLong(), cur), picked == i, if (i < 0) Modifier.weight(2.12f) else Modifier.weight(1f), tall = 48.dp, pad = 4.dp) { picked = i; typed = ""; focus.clearFocus() }
                                } } }
                            }
                            DeskField(t("chats.plan.giftOther") + " (" + cur + ")", typed, { v -> typed = v.filter { it.isDigit() || it == '.' || it == ',' }; picked = if (typed.isBlank()) -1 else -2 }, 12, number = true)
                            if (to.aims.isNotEmpty()) Folds(cents > 0) { FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) { to.aims.forEach { a -> DeskPill(a, aim == a, Modifier.testTag("gift-aim"), tall = 40.dp) { aim = a } } } }
                        }
                        Txt(t("chats.plan.giftPrivate", "name" to host), P.type.footnote.copy(fontSize = 13.sp), color = DESK_INK.copy(alpha = 0.7f), align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                    }
                }
            }
            else -> BoxWithConstraints(Modifier.weight(1f).fillMaxWidth().clipToBounds()) {
                val w = min(min(400.dp, maxWidth * 0.86f), maxHeight * 0.62f)
                val high = maxHeight
                val k = rise.value
                val boxTall = maxHeight * 0.5f
                // Where the slot is: 97 down the letterbox (letter.css).
                val lip = high - boxTall + 97.dp
                val topAt = if (step == "pay") 18.dp else min(high * 0.12f, 90.dp)
                val y = (w * 0.6f + high * 0.02f) * (1f - k) + topAt * k
                val column = @Composable {
                    // Held over the slot at its width, and in: what has gone in isn't seen.
                    val over = (slip / 0.46f).coerceIn(0f, 1f).let { FastOutSlowInEasing.transform(it) }; val down = ((slip - 0.46f) / 0.54f).coerceIn(0f, 1f).let { it * it }
                    val tall = w * 0.6667f
                    val rest = lip - y - tall
                    Letter(look, w, Modifier.graphicsLayer { val s = 1f - 0.16f * over; scaleX = s; scaleY = s; translationY = ((rest + tall * 0.08f - 4.dp) * over + tall * 0.9f * down).toPx() }, to = host, from = sender, mark = mark, pose = pose) { Note(look, w * 0.9f, amount, said, sender, aim, lines, Modifier.align(Alignment.TopCenter)) }
                }
                if (step == "pay") Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), horizontalAlignment = Alignment.CenterHorizontally) {
                    Spacer(Modifier.height(y)); column()
                    Column(Modifier.widthIn(max = 460.dp).fillMaxWidth().graphicsLayer { alpha = k.coerceIn(0f, 1f); translationY = (1f - k) * 28.dp.toPx() }.padding(start = 20.dp, end = 20.dp, top = 28.dp, bottom = 12.dp).testTag("gift-pay"), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) { PayBy(to, cents, cur, amount, host) }
                } else {
                    if (box.value > 0f) Letterbox(host, look.font, Modifier.align(Alignment.BottomCenter).width(min(maxWidth * 0.94f, 520.dp)).height(boxTall).graphicsLayer { translationY = (1f - box.value) * size.height * 1.1f })
                    Box(Modifier.fillMaxWidth().height(if (box.value > 0f) lip else high).clipToBounds(), contentAlignment = Alignment.TopCenter) { Box(Modifier.padding(top = y)) { column() } }
                }
            }
        }
    }
}

@Composable
private fun Wrong() = Txt(t("chats.plan.failed"), P.type.footnote.copy(fontSize = 13.5.sp), color = Color(0xFFB3261E), weight = FontWeight.Medium, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())

/** The letterbox it is posted in, with its host's name on it (letter.css .postbox). */
@Composable
private fun Letterbox(name: String, font: Int, modifier: Modifier) {
    Box(modifier.drawBehind {
        val d = density
        drawRect(Brush.horizontalGradient(0f to Color(0xFF8E1C13), 0.12f to Color(0xFFC93626), 0.34f to Color(0xFFE2513D), 0.58f to Color(0xFFD5402E), 0.88f to Color(0xFFA92719), 1f to Color(0xFF841810)), Offset(0f, 30 * d), Size(size.width, size.height - 30 * d))
        val cap = Path().apply { addRoundRect(RoundRect(-9 * d, -6 * d, size.width + 9 * d, 52 * d, topLeftCornerRadius = CornerRadius(size.width / 2, 44 * d), topRightCornerRadius = CornerRadius(size.width / 2, 44 * d), bottomLeftCornerRadius = CornerRadius(12 * d), bottomRightCornerRadius = CornerRadius(12 * d))) }
        for (i in 1..4) { drawContext.canvas.save(); drawContext.canvas.translate(0f, i * 2.2f * d); drawPath(cap, Color(0xFF3C0802).copy(alpha = 0.12f)); drawContext.canvas.restore() }
        drawPath(cap, Brush.horizontalGradient(0f to Color(0xFF9C2016), 0.14f to Color(0xFFD9432F), 0.36f to Color(0xFFEE6450), 0.6f to Color(0xFFDC4833), 0.88f to Color(0xFFB02A1C), 1f to Color(0xFF8C1A11)))
        drawPath(cap, Brush.verticalGradient(0f to Color.White.copy(alpha = 0.2f), 0.55f to Color.Transparent, 1f to Color(0xFF3C0802).copy(alpha = 0.26f), startY = 0f, endY = 52 * d))
        val w = size.width * 0.84f; val x = (size.width - w) / 2; val y = 84 * d; val h = 26 * d
        fun ring(o: Float, dy: Float, c: Color) = drawRoundRect(c, Offset(x - o * d, y - o * d + dy * d), Size(w + 2 * o * d, h + 2 * o * d), CornerRadius(h / 2 + o * d))
        ring(8f, 4f, Color(0xFF3C0802).copy(alpha = 0.3f)); ring(8.5f, -1f, Color.White.copy(alpha = 0.26f)); ring(8f, 0f, Color(0xFFC23525)); ring(0f, 0f, Color(0xFF210704))
        drawRoundRect(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.6f), Color.Transparent), y, y + h), Offset(x, y), Size(w, h), CornerRadius(h / 2))
    }, contentAlignment = Alignment.TopCenter) {
        Box(Modifier.padding(top = 142.dp).widthIn(max = 280.dp).shadow(3.dp, RoundedCornerShape(9.dp)).background(CREAM, RoundedCornerShape(9.dp)).padding(3.dp).border(1.dp, DESK_INK.copy(alpha = 0.5f), RoundedCornerShape(7.dp)).padding(horizontal = 23.dp, vertical = 8.dp)) { Txt(name, planTitleStyle(font, P.type.title.copy(fontSize = 25.sp, lineHeight = 31.sp, letterSpacing = 0.sp)), color = DESK_INK, maxLines = 1) }
    }
}

/** The card, drawn on with a finger: a pencil in each colour, three thicknesses, and one line back at a time. */
@Composable
private fun DrawCard(look: LetterLook, amount: String, words: String, from: String, aim: String, lines: List<CardLine>, setLines: (List<CardLine>) -> Unit, on: Boolean, setOn: (Boolean) -> Unit, full: Boolean) {
    var ink by remember { mutableIntStateOf(1) }
    var thick by remember { mutableIntStateOf(12) }
    var now by remember { mutableStateOf<List<Offset>>(emptyList()) }
    val all by rememberUpdatedState(lines); val stop by rememberUpdatedState(full); val set by rememberUpdatedState(setLines)
    val pen by rememberUpdatedState(ink to thick)
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        BoxWithConstraints(Modifier.fillMaxWidth()) {
            Note(look, maxWidth, amount, words, from, aim, lines, Modifier.testTag("gift-card-draw").then(if (!on) Modifier else Modifier.pointerInput(Unit) {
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
                    set(all + CardLine(pen.first, pen.second, thin(path))); now = emptyList()
                }
            })) { if (now.isNotEmpty()) Canvas(Modifier.matchParentSize()) { drawing(listOf(CardLine(ink, thick, now))) } }
        }
        Row(Modifier.heightIn(min = 44.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            DeskPill(t(if (on) "common.done" else "chats.plan.giftDraw"), on, Modifier.testTag("gift-draw"), icon = if (on) Lucide.check else Lucide.pencil) { setOn(!on) }
            if (on) Row(Modifier.weight(1f).horizontalScroll(rememberScrollState()).padding(vertical = 3.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Round(Lucide.undo2, t("chats.plan.undo"), Modifier.testTag("gift-undraw"), side = 40.dp, enabled = lines.isNotEmpty()) { setLines(lines.dropLast(1)) }
                Box(Modifier.size(40.dp).semantics { contentDescription = t("chats.plan.giftPencil") }.press(scaleTo = 0.9f, haptic = true) { thick = when (thick) { 7 -> 12; 12 -> 24; else -> 7 } }.deskPill(), contentAlignment = Alignment.Center) { Box(Modifier.size((if (thick == 24) 21 else thick).dp).background(LetterArt.inks[ink], CircleShape)) }
                LetterArt.inks.forEachIndexed { i, c -> Box(Modifier.size(38.dp).testTag("gift-ink-$i").semantics { contentDescription = t("chats.plan.colours") + " " + Fmt.number(i + 1); selected = ink == i; role = Role.RadioButton }.press(scaleTo = 0.9f, haptic = true) { ink = i }.chosen(ink == i, 19.dp).background(c, CircleShape)) }
            }
        }
    }
}

/** How it is paid: each way its host gave. A UPI ID is copied for this phone's own app, or scanned by another phone; a link opened with the amount where the service takes it; anything else copied. */
@Composable
private fun ColumnScope.PayBy(to: GiftsTo, cents: Long, cur: String, amount: String, host: String) {
    val context = LocalContext.current
    val code = to.code(cents)
    Txt(t(if (code != null && to.ways.size == 1) "chats.plan.giftPay" else "chats.plan.giftPayOther", "amount" to amount), P.type.title.copy(fontSize = 23.sp, lineHeight = 28.sp, letterSpacing = (-0.4).sp), color = DESK_INK, weight = FontWeight.Bold, align = TextAlign.Center)
    to.ways.forEach { way ->
        val pay = payWay(way, cents, cur, host, "Parley")
        if (pay is PayWay.Link) Row(Modifier.fillMaxWidth().heightIn(min = 64.dp).testTag("gift-link").press(scaleTo = 0.985f, haptic = true) { app.parley.android.ui.thread.LinkGuard.open(pay.url, true) }.clip(RoundedCornerShape(24.dp)).background(DESK_CARD).padding(start = 20.dp, end = 10.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) { Txt(planLinkHost(pay.url), P.type.body.copy(fontSize = 17.sp), color = DESK_INK, weight = FontWeight.SemiBold); if (to.name.isNotEmpty()) Txt(to.name, P.type.footnote.copy(fontSize = 13.sp), color = DESK_INK.copy(alpha = 0.7f), maxLines = 1) }
            Box(Modifier.size(44.dp).background(DESK_INK, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.arrowUpRight, Color.White, size = 19.dp, stroke = 2.2f) }
        } else CopyLine(if (way == to.upi) listOf(t("thread.chip.upiId"), to.name).filter { it.isNotEmpty() }.joinToString(", ") else to.name.ifEmpty { host }, way)
    }
    if (code == null) return
    Txt(t("chats.plan.giftPayHow"), P.type.body.copy(fontSize = 14.sp, lineHeight = 20.sp), color = DESK_INK.copy(alpha = 0.75f), align = TextAlign.Center, modifier = Modifier.padding(horizontal = 20.dp))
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
    Row(Modifier.fillMaxWidth().heightIn(min = 66.dp).testTag("gift-copy").press(scaleTo = 0.985f, haptic = true) { copyText(context, value); done++ }.clip(RoundedCornerShape(24.dp)).background(DESK_CARD).padding(start = 20.dp, end = 10.dp, top = 10.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(Modifier.weight(1f)) {
            Txt(label, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = DESK_INK.copy(alpha = 0.7f), maxLines = 1)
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
    var burst by remember { mutableStateOf("") }
    Desk(LetterArt.desk(gift.look), title, onGone, leave, over = { if (burst == gift.id) key(burst) { Burst(gift.look.burst, y = 0.38f) } }) {
        key(gift.id) { OpenOne(gift, host, mark, order.size - at - 1, reply, { burst = gift.id }) { if (at + 1 < order.size) at++ else leave = true } }
    }
}

@Composable
private fun ColumnScope.OpenOne(gift: GiftKept, host: String, mark: Postmark, left: Int, reply: suspend (GiftKept) -> Boolean, onBurst: () -> Unit, onNext: () -> Unit) {
    val still = LocalReduceMotion.current
    val feel = LocalHapticFeedback.current
    val scope = rememberCoroutineScope()
    val pose = remember { LetterPose(mark = 1f) }
    val come = remember { Animatable(if (still) 1f else 0f) }
    var stage by remember { mutableStateOf("come") }
    var counted by remember { mutableStateOf(false) }
    val after = remember { Animatable(0f) }
    var thanks by remember { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    // It lands on its front, for who it is from to be read, and is turned over to be opened.
    LaunchedEffect(Unit) {
        launch { come.animateTo(1f, spring(dampingRatio = 0.72f, stiffness = 110f)) }
        delay(if (still) 0 else 1250)
        LetterSounds.play("turn", 0.4f)
        glide(0f, 1f, if (still) 0 else 620) { pose.turn = it }
        if (stage == "come") stage = "shut"
    }
    fun open(from: Float) {
        if (stage == "open") return
        stage = "open"
        scope.launch {
            if (!gift.opened) launch { reply(gift.reply(opened = true)) }
            pose.turn = 1f
            var broke = from > 0.16f; var flew = false
            val step = { x: Float ->
                pose.pulled(x)
                if (!broke && x > 0.14f) { broke = true; LetterSounds.play("crack", 0.6f); feel.performHapticFeedback(HapticFeedbackType.TextHandleMove) }
                if (!flew && x > 0.55f) { flew = true; onBurst(); LetterSounds.play("pop", 0.55f); LetterSounds.play("slide", 0.4f); feel.performHapticFeedback(HapticFeedbackType.LongPress) }
            }
            if (still) step(1f) else glide(from, 1f, (1050 * (1 - from)).toInt(), androidx.compose.animation.core.LinearEasing, step)
            counted = true
            delay(if (still) 0 else 480)
            after.animateTo(1f, spring(dampingRatio = 0.88f, stiffness = 300f))
        }
    }
    val full = gift.price
    // From noughts of its own script, the amount rolls up as the card comes out.
    val amount = if (counted) full else full.map { ch -> if (ch.isDigit()) ch - Character.digit(ch, 10) else ch }.joinToString("")
    BoxWithConstraints(Modifier.weight(1f).fillMaxWidth()) {
        val w = min(min(420.dp, maxWidth * 0.88f), maxHeight * 0.6f)
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState(), enabled = stage == "open"), horizontalAlignment = Alignment.CenterHorizontally) {
            Spacer(Modifier.height(w * 0.44f + 8.dp))
            // Pulled by a finger: held at how far it has come; let go past a third it goes on by itself, and before that it falls shut again. A tap opens it too.
            Box(Modifier.graphicsLayer { val k = 1f - come.value; translationY = -k * 1500f; translationX = k * 40.dp.toPx(); rotationZ = -k * 14f }.testTag("gift-open").semantics { contentDescription = gift.name + ". " + t("chats.plan.tapOpen"); role = Role.Button; onClick { open(0f); true } }.pointerInput(stage) {
                if (stage != "shut") return@pointerInput
                awaitEachGesture {
                    val first = awaitFirstDown(); first.consume()
                    var x = 0f; var broke = false
                    while (true) {
                        val c = awaitPointerEvent().changes.firstOrNull { it.id == first.id } ?: break
                        c.consume()
                        if (!c.pressed) break
                        x = ((first.position.y - c.position.y) / (w.toPx() * 0.75f)).coerceIn(0f, 1f)
                        if (!broke && x > 0.14f) { broke = true; LetterSounds.play("crack", 0.6f); feel.performHapticFeedback(HapticFeedbackType.TextHandleMove) }
                        pose.pulled(x)
                    }
                    if (x < 0.02f || x > 0.33f) open(x) else scope.launch { pose.mend(x) }
                }
            }) {
                Letter(gift.look, w, to = host, from = gift.name, mark = mark, pose = pose) { Note(gift.look, w * 0.9f, amount, gift.words, gift.name, gift.aim, gift.lines, Modifier.align(Alignment.TopCenter)) }
            }
            Spacer(Modifier.height(26.dp))
            if (stage != "open") {
                val on by animateFloatAsState(if (stage == "shut") 1f else 0f, tween(300), label = "hint")
                val bob = if (still) 0f else rememberInfiniteTransition(label = "bob").animateFloat(4f, -5f, infiniteRepeatable(tween(750, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "bob").value
                Column(Modifier.graphicsLayer { alpha = on }, horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(Lucide.chevronUp, DESK_INK, Modifier.graphicsLayer { translationY = bob.dp.toPx() }, size = 26.dp, stroke = 2.4f)
                    Txt(t("chats.plan.giftPull"), P.type.body.copy(fontSize = 16.5f.sp), color = DESK_INK, weight = FontWeight.SemiBold)
                }
            }
            if (after.value > 0f) Column(Modifier.widthIn(max = 460.dp).fillMaxWidth().graphicsLayer { alpha = after.value.coerceIn(0f, 1f); translationY = (1f - after.value) * 22.dp.toPx() }.padding(start = 20.dp, end = 20.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                if (gift.cents > 0 && !gift.cash) Row(Modifier.fillMaxWidth().heightIn(min = 64.dp).testTag("gift-got").semantics { selected = gift.got; role = Role.Checkbox }.press(scaleTo = 0.985f, haptic = true) { scope.launch { reply(gift.reply(opened = true, got = !gift.got)) } }.clip(RoundedCornerShape(24.dp)).background(DESK_CARD).padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    val k by animateFloatAsState(if (gift.got) 1f else 0f, spring(dampingRatio = 0.6f, stiffness = 500f), label = "got")
                    Box(Modifier.size(32.dp).drawBehind { if (k < 1f) drawCircle(DESK_INK.copy(alpha = 0.4f * (1f - k.coerceIn(0f, 1f))), radius = size.width / 2 - 1.dp.toPx(), style = androidx.compose.ui.graphics.drawscope.Stroke(2.dp.toPx())); drawCircle(Color(0xFF2F8F5B), radius = size.width / 2 * k.coerceAtLeast(0f)) }, contentAlignment = Alignment.Center) { if (gift.got) Icon(Lucide.check, Color.White, size = 18.dp, stroke = 2.8f) }
                    Column(Modifier.weight(1f)) {
                        Txt(t("chats.plan.giftGot"), P.type.body.copy(fontSize = 16.sp), color = DESK_INK, weight = FontWeight.SemiBold)
                        Txt(t("chats.plan.giftCheck"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = DESK_INK.copy(alpha = 0.7f))
                    }
                }
                val now = thanks
                if (gift.thanks.isNotEmpty()) Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(DESK_CARD).padding(horizontal = 20.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Icon(Lucide.handHeart, DESK_INK, size = 22.dp, stroke = 1.8f)
                    Txt(gift.thanks, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), color = DESK_INK, modifier = Modifier.weight(1f))
                } else if (now == null) DeskPill(t("chats.plan.giftThank"), false, Modifier.fillMaxWidth().testTag("gift-thank"), icon = Lucide.handHeart, tall = 50.dp) { thanks = t("chats.plan.giftThanks", "name" to gift.name).take(GIFT_THANKS) }
                else {
                    DeskField(t("chats.plan.giftThank"), now, { thanks = it }, GIFT_THANKS, lines = 2)
                    DeskPill(t("thread.composer.send"), false, Modifier.fillMaxWidth().testTag("gift-thank-send"), icon = Lucide.arrowUp, tall = 50.dp) { if (now.isNotBlank() && !busy) { busy = true; scope.launch { reply(gift.reply(opened = true, thanks = now.trim())); busy = false } } }
                }
                DeskGo(if (left > 0) t("chats.plan.giftNext") + "  " + Fmt.number(left) else t("common.done"), tag = "gift-next", onClick = onNext)
            }
        }
    }
}
