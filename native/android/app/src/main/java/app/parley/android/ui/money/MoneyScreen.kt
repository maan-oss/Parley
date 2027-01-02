package app.parley.android.ui.money

import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.draw.drawBehind
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.LedgerLine
import app.parley.android.data.t
import app.parley.android.ui.chats.RollingText
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.PillPage
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.pageFoot
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.LocalNoBack
import app.parley.android.ui.nav.LocalRail
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.PageKeys
import app.parley.android.ui.nav.Route
import app.parley.android.ui.nav.railKey
import app.parley.android.ui.settings.deviceCurrency
import app.parley.android.ui.settings.formatPrice
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.oklch
import app.parley.android.ui.thread.PayerFace
import app.parley.android.ui.thread.billOf
import app.parley.android.ui.thread.billSheet
import app.parley.android.ui.thread.paySheet
import app.parley.android.ui.thread.shortPrice
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.util.Calendar
import java.util.Date
import java.util.UUID
import kotlin.math.abs
import kotlin.math.sqrt

// Who owes who (components/parley/money.tsx): what everyone comes to as faces the size of their debt, the list under them, and one
// person's log with a ring that fills as it is paid back. Everything is worked out here from the bills and payments people sent each
// other (data/Ledger.kt); Parley moves no money and its server has none of this.

private const val BUBBLES = 9
/** The light behind the faces: green when more is owed to you, orange when you owe, so which way it goes is seen before it is read. */
private fun Modifier.glow(ink: Color, strength: Float = 0.2f) = drawBehind {
    val r = size.width * 0.62f
    val at = Offset(size.width / 2, size.height * 0.56f)
    drawCircle(Brush.radialGradient(0f to ink.copy(alpha = strength), 0.45f to ink.copy(alpha = strength * 0.45f), 1f to Color.Transparent, center = at, radius = r), r, at)
}
private val FIELD = 236.dp
/** Green for what is owed to you, orange for what you owe. */
@Composable private fun inkOf(net: Long): Color = if (net == 0L) P.colors.foreground else if (P.colors.dark) (if (net > 0) IN_DARK else OUT_DARK) else if (net > 0) IN else OUT
private val IN = oklch(0.55, 0.15, 152.0); private val OUT = oklch(0.60, 0.17, 45.0)
private val IN_DARK = oklch(0.82, 0.19, 150.0); private val OUT_DARK = oklch(0.78, 0.15, 60.0)

@Composable
fun MoneyScreen(nav: Navigator, with: String?, chatId: String?) {
    val repo = ParleyApp.instance.repo
    val versions by repo.versionsFlow.collectAsStateWithLifecycle()
    val chatRows by repo.chats.collectAsStateWithLifecycle()
    val only = chatId ?: with?.let { w -> chatRows.firstOrNull { it.kind == "direct" && it.otherId == w && it.locked }?.id }
    var read by remember { mutableStateOf(Book.last.takeIf { it !== Book.EMPTY }) }
    LaunchedEffect(versions, chatRows.size) { read = withContext(Dispatchers.IO) { Book.read(only) } }
    val book = read ?: Book.EMPTY
    val group = chatId?.let { repo.chat(it) }
    fun people(chat: String) = repo.chat(chat)?.memberIds.orEmpty().filter { it != repo.me.value?.id && repo.person(it) != null }.map(book::person)
    fun add(list: List<Payer>, chat: String?) = billSheet(list) { meta, body -> Book.log(list[0].id, chat, body, meta) }
    val start = { if (group != null) add(people(group.id), group.id) else if (with != null) add(listOf(book.person(with)), null) else whoSheet(book) { list, chat -> add(list, chat) } }
    PillPage(Modifier.testTag("money"), header = {
        Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 12.dp, end = 12.dp, top = 8.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            val back = !LocalNoBack.current
            if (back) CircleButton(Lucide.chevronLeft, t("common.back"), Modifier.railKey(0)) { nav.pop() }
            Spacer(Modifier.width(if (back && !LocalRail.current) 12.dp else 8.dp))
            Txt(group?.name ?: with?.let { book.person(it).name } ?: t("chats.money.title"), P.type.title.copy(fontSize = 28.sp, lineHeight = 40.sp, letterSpacing = (-0.56).sp), maxLines = 1, modifier = Modifier.weight(1f))
            PageKeys(if (back) 1 else 0) { CircleButton(Lucide.plus, t("chats.money.add"), Modifier.testTag("money-add")) { start() } }
        }
    }) { top, fade ->
        if (read == null) return@PillPage
        if (with != null) One(nav, book, book.person(with), top, fade, start)
        else Everyone(nav, book, if (group != null) book.inGroup(group.id) else book.mine, top, fade, start) { add(listOf(it), null) }
    }
}

// ---------- Everyone ----------

@Composable
private fun Everyone(nav: Navigator, book: Book, balances: List<Balance>, top: Dp, fade: Modifier, onStart: () -> Unit, onAdd: (Payer) -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val live = balances.filter { it.net != 0L }
    val curs = live.groupBy { it.cur }.entries.sortedByDescending { it.value.size }.map { it.key }
    var chosen by rememberSaveable { mutableStateOf<String?>(null) }
    val cur = chosen?.takeIf { it in curs } ?: curs.firstOrNull() ?: deviceCurrency()
    val here = live.filter { it.cur == cur }
    val total = here.sumOf { it.net }; val owed = here.sumOf { maxOf(0L, it.net) }; val owing = owed - total
    // Even with everyone they have ever had anything with: at the foot, quietly.
    val settled = balances.filter { b -> b.net == 0L && live.none { it.id == b.id } }.distinctBy { it.id }
    val open = { id: String -> nav.push(Route.Money(with = id)) }
    val short = remember { android.icu.text.DateFormat.getInstanceForSkeleton("MMMd", Fmt.javaLocale) }
    LazyColumn(Modifier.fillMaxSize().then(fade).testTag("money-list"), contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = top + 6.dp, bottom = pageFoot() + 36.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        if (balances.isEmpty()) item {
            Column(Modifier.fillMaxWidth().padding(top = 28.dp).glow(IN, 0.13f), horizontalAlignment = Alignment.CenterHorizontally) {
                val few = remember { repo.chats.value.filter { it.kind == "direct" && !it.archived && !it.locked && it.screen.isEmpty() && !it.blocked }.mapNotNull { it.otherId }.filter { it.isNotEmpty() && it != repo.me.value?.id }.take(6).map(book::person) }
                if (few.isNotEmpty()) Field(few.mapIndexed { i, p -> Dot(p, 40f - i * 2.5f) }) { id -> onAdd(few.first { it.id == id }) }
                Txt(t("chats.money.empty"), P.type.body.copy(fontSize = 16.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 16.dp).widthIn(max = 260.dp))
                MetalKey(t("chats.money.add"), Modifier.padding(top = 20.dp)) { onStart() }
            }
        } else item(key = "top") {
            val light by androidx.compose.animation.animateColorAsState(if (total == 0L) Color.Transparent else inkOf(total), tween(500), label = "light")
            Column(Modifier.fillMaxWidth().glow(light), horizontalAlignment = Alignment.CenterHorizontally) {
                Txt(if (here.isEmpty()) t("thread.bill.settled") else t(if (total < 0) "chats.money.youOwe" else "chats.money.owedYou"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                RollingText(shortPrice(abs(total), cur), P.type.title.copy(fontSize = 54.sp, lineHeight = 62.sp, letterSpacing = (-1.8).sp), inkOf(total))
                if (owed > 0 && owing > 0) Row(Modifier.padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Txt("+" + shortPrice(owed, cur), P.type.subhead.copy(fontSize = 14.5.sp, fontFeatureSettings = "tnum"), color = inkOf(1), weight = FontWeight.SemiBold)
                    Txt("−" + shortPrice(owing, cur), P.type.subhead.copy(fontSize = 14.5.sp, fontFeatureSettings = "tnum"), color = inkOf(-1), weight = FontWeight.SemiBold)
                }
                if (curs.size > 1) Currencies(curs, cur) { chosen = it }
                if (here.isNotEmpty()) {
                    val most = here.maxOf { abs(it.net) }
                    androidx.compose.runtime.key(cur) { Field(here.take(BUBBLES).map { b -> Dot(book.person(b.id), if (here.size == 1) 62f else 25f + 37f * sqrt(abs(b.net).toFloat() / most), b.net, shortPrice(abs(b.net), cur)) }, { dot, at ->
                        // Held: what is done with them, without opening their page.
                        val b = here.first { it.id == dot.person.id }
                        Menus.show(MenuSpec(listOf(
                            MenuItem("settle", t("chats.money.settle"), Lucide.check) { paySheet(dot.person, cur, b.net, "", null) },
                            MenuItem("add", t("chats.money.add"), Lucide.plus) { onAdd(dot.person) },
                        ), title = dot.person.name, anchor = at))
                    }, open) }
                }
                Spacer(Modifier.height(8.dp))
            }
        }
        items(live + settled, key = { it.id + it.cur }) { b ->
            val p = book.person(b.id)
            Row(Modifier.animateItem().widthIn(max = 600.dp).fillMaxWidth().alpha(if (b.net == 0L) 0.6f else 1f).testTag("money-row").press(scaleTo = 0.985f) { open(b.id) }.padding(horizontal = 6.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                PayerFace(p, 48.dp)
                Column(Modifier.weight(1f)) {
                    Txt(p.name, P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    b.lines.firstOrNull()?.let { l -> Txt((l.what.ifEmpty { t(if (l.paid) "chats.money.paid" else "chats.money.expense") }) + " · " + short.format(Date(l.at)), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 19.sp), color = c.mutedForeground, maxLines = 1) }
                }
                if (b.net == 0L) Icon(Lucide.check, c.mutedForeground, size = 20.dp, stroke = 2.4f)
                else Column(horizontalAlignment = Alignment.End) {
                    Txt(shortPrice(abs(b.net), b.cur), P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp, fontFeatureSettings = "tnum"), color = inkOf(b.net), weight = FontWeight.SemiBold, maxLines = 1)
                    Txt(t(if (b.net > 0) "chats.money.owedYou" else "chats.money.youOwe"), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1)
                }
            }
        }
    }
}

private class Dot(val person: Payer, val size: Float, val net: Long? = null, val words: String? = null)

/** The faces, each as large as what is between you, set close together and never quite still. */
@Composable
private fun Field(dots: List<Dot>, onHold: ((Dot, Rect) -> Unit)? = null, onOpen: (String) -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val tall = if (dots.size < 3) FIELD - 64.dp else FIELD
    BoxWithConstraints(Modifier.padding(top = 14.dp).fillMaxWidth().height(tall).testTag("money-field"), contentAlignment = Alignment.Center) {
        val pack = remember(dots.map { it.size }, maxWidth) { packed(dots.map { it.size }, minOf(maxWidth.value, 460f) - 8f, tall.value - 26f, 14f) }
        val drift = if (still) null else rememberInfiniteTransition(label = "drift")
        dots.forEachIndexed { i, dot ->
            androidx.compose.runtime.key(dot.person.id) {
                val r by animateFloatAsState(dot.size * pack.scale, Motion.springOf(0.5f, 0.15f), label = "r")
                val x by animateFloatAsState(pack.at[i].first, Motion.springOf(0.5f, 0.1f), label = "x"); val y by animateFloatAsState(pack.at[i].second, Motion.springOf(0.5f, 0.1f), label = "y")
                val come = remember { Animatable(if (still) 1f else 0f) }
                LaunchedEffect(Unit) { kotlinx.coroutines.delay(i * 35L); come.animateTo(1f, Motion.springOf(0.45f, 0.25f)) }
                val sway = drift?.animateFloat(-1f, 1f, infiniteRepeatable(tween(2600 + i * 370, easing = androidx.compose.animation.core.FastOutSlowInEasing), RepeatMode.Reverse, androidx.compose.animation.core.StartOffset(i * 610, androidx.compose.animation.core.StartOffsetType.FastForward)), label = "sway")
                val ink = dot.net?.let { inkOf(it) } ?: c.foreground.copy(alpha = 0.14f)
                val round = (r * 2).dp
                var at by remember { mutableStateOf(Rect.Zero) }
                Box(
                    Modifier.absoluteOffsetOf(x, y).graphicsLayer { val k = 0.3f + 0.7f * come.value; scaleX = k; scaleY = k; alpha = come.value.coerceIn(0f, 1f); translationY = (sway?.value ?: 0f) * 2.8.dp.toPx() }.size(round).boundsInto { at = it }
                        .testTag("money-bubble").semantics { role = Role.Button; contentDescription = dot.person.name + (dot.words?.let { " $it" } ?: "") }
                        .combinedClickable(interactionSource = null, indication = app.parley.android.ui.components.PressLook.of(0.94f), onLongClick = onHold?.let { hold -> { hold(dot, at) } }) { onOpen(dot.person.id) },
                    contentAlignment = Alignment.Center,
                ) {
                    // A drop of glass in the colour of which way it goes, the face in it, lit from above.
                    Box(Modifier.fillMaxSize().drawBehind {
                        if (dot.net == null) return@drawBehind
                        drawCircle(Brush.radialGradient(0.72f to ink.copy(alpha = 0.34f), 1f to Color.Transparent, center = Offset(size.width / 2, size.height * 0.56f), radius = size.width * 0.62f), size.width * 0.62f, Offset(size.width / 2, size.height * 0.56f))
                        drawCircle(Brush.verticalGradient(listOf(androidx.compose.ui.graphics.lerp(ink, Color.White, 0.42f), ink)))
                    }.then(if (dot.net == null) Modifier.glass(c, CircleShape) else Modifier))
                    PayerFace(dot.person, (r * 2 - if (dot.net == null) 9f else 7f).dp)
                    // What it comes to, or for someone there is nothing with yet, the plus that starts it.
                    if (dot.words != null) Box(
                        Modifier.align(Alignment.BottomCenter).graphicsLayer { translationY = size.height * 0.42f }.wrapContentWidth(unbounded = true).shadow(5.dp, CircleShape).background(if (c.dark) Color(0xFF24221E) else Color.White, CircleShape).padding(horizontal = 9.dp, vertical = 3.dp),
                    ) { Txt(dot.words, P.type.caption.copy(fontSize = (r * 0.27f).coerceIn(12f, 15.5f).sp, lineHeight = 18.sp, fontFeatureSettings = "tnum"), color = ink, weight = FontWeight.Bold, maxLines = 1) }
                    else Box(Modifier.align(Alignment.BottomEnd).size((r * 0.62f).coerceAtLeast(20f).dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.plus, c.metalText, size = (r * 0.34f).coerceAtLeast(12f).dp, stroke = 2.8f) }
                }
            }
        }
    }
}

private fun Modifier.absoluteOffsetOf(x: Float, y: Float) = graphicsLayer { translationX = x.dp.toPx(); translationY = y.dp.toPx() }

@Composable
private fun Currencies(all: List<String>, on: String, onPick: (String) -> Unit) = Row(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
    for (cur in all) Box(Modifier.height(32.dp).semantics { selected = cur == on; role = Role.RadioButton }.press(scaleTo = 0.95f, haptic = true) { onPick(cur) }.then(if (cur == on) Modifier.metal(P.colors, CircleShape) else Modifier.glass(P.colors, CircleShape, shadow = false)).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
        Txt(cur, P.type.subhead.copy(fontSize = 13.sp), color = if (cur == on) P.colors.metalText else P.colors.foreground, weight = FontWeight.SemiBold)
    }
}

@Composable
private fun MetalKey(words: String, modifier: Modifier = Modifier, onClick: () -> Unit) = Box(modifier.height(48.dp).semantics { role = Role.Button }.press(scaleTo = 0.97f, haptic = true, onClick = onClick).metal(P.colors, CircleShape).padding(horizontal = 28.dp), contentAlignment = Alignment.Center) {
    Txt(words, P.type.headline.copy(fontSize = 16.sp), color = P.colors.metalText, weight = FontWeight.SemiBold, maxLines = 1)
}

// ---------- One person ----------

@Composable
private fun One(nav: Navigator, book: Book, person: Payer, top: Dp, fade: Modifier, onAdd: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val still = LocalReduceMotion.current
    val balances = book.mine.filter { it.id == person.id }
    var chosen by rememberSaveable { mutableStateOf<String?>(null) }
    val b = balances.firstOrNull { it.cur == chosen } ?: balances.firstOrNull()
    val net = b?.net ?: 0L; val cur = b?.cur ?: deviceCurrency()
    val whole = abs(net) + (b?.back ?: 0L)
    val done = if (net == 0L) (if (b != null) 1f else 0f) else b!!.back.toFloat() / whole
    // How they said they are paid, on the last bill of theirs that says it.
    val pay = if (net < 0) b!!.lines.firstNotNullOfOrNull { l -> book.rows[l.id]?.let(::billOf)?.takeIf { it.ids[0] == person.id && it.pay.isNotEmpty() }?.pay }.orEmpty() else ""
    val month = remember { android.icu.text.DateFormat.getInstanceForSkeleton("yMMMM", Fmt.javaLocale) }
    val day = remember { java.text.SimpleDateFormat("EEE", Fmt.javaLocale) }
    val months = remember(b) { b?.lines.orEmpty().groupBy { month.format(Date(it.at)).replaceFirstChar { ch -> ch.titlecase(Fmt.javaLocale) } } }
    LazyColumn(Modifier.fillMaxSize().then(fade).testTag("money-log"), contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = top + 10.dp, bottom = pageFoot() + 36.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        item(key = "top") {
            val light by androidx.compose.animation.animateColorAsState(if (net == 0L) Color.Transparent else inkOf(net), tween(500), label = "light")
            Column(Modifier.fillMaxWidth().glow(light), horizontalAlignment = Alignment.CenterHorizontally) {
                val arc = remember { Animatable(if (still) done else 0f) }
                LaunchedEffect(done) { arc.animateTo(done, if (still) tween(1) else Motion.springOf(0.9f, 0f)) }
                val ink = inkOf(net); val green = inkOf(1)
                Box(Modifier.size(132.dp), contentAlignment = Alignment.Center) {
                    Canvas(Modifier.fillMaxSize()) {
                        val pen = 5.dp.toPx(); val box = Size(size.width - pen * 1.4f, size.height - pen * 1.4f); val at = Offset(pen * 0.7f, pen * 0.7f)
                        drawArc(ink.copy(alpha = 0.17f), 0f, 360f, false, at, box, style = Stroke(pen))
                        if (arc.value > 0.004f) drawArc(if (net < 0) ink else green, -90f, 360f * arc.value, false, at, box, style = Stroke(pen, cap = StrokeCap.Round))
                    }
                    PayerFace(person, 112.dp)
                    androidx.compose.animation.AnimatedVisibility(b != null && net == 0L, Modifier.align(Alignment.BottomEnd).padding(5.dp), enter = fadeIn(tween(120)) + scaleIn(Motion.springOf(0.36f, 0.35f), 0.4f), exit = fadeOut(tween(100)) + scaleOut(tween(120), 0.4f)) {
                        Box(Modifier.size(32.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.check, c.metalText, size = 18.dp, stroke = 3f) }
                    }
                }
                if (net != 0L) {
                    Txt(if (net > 0) t("chats.money.owesYou", "name" to person.first) else t("chats.plan.youOwe", "name" to person.first), P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.padding(top = 14.dp))
                    RollingText(formatPrice(abs(net), cur), P.type.title.copy(fontSize = 50.sp, lineHeight = 58.sp, letterSpacing = (-1.7).sp), inkOf(net))
                } else if (b != null) Txt(t("thread.bill.settled"), P.type.title.copy(fontSize = 24.sp, lineHeight = 32.sp, letterSpacing = (-0.4).sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 18.dp))
                if (net != 0L && b!!.back > 0) Txt(t("chats.money.back", "paid" to shortPrice(b.back, cur), "total" to shortPrice(whole, cur)), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 20.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, maxLines = 1)
                if (balances.size > 1) Currencies(balances.map { it.cur }, cur) { chosen = it }
                Row(Modifier.padding(top = 16.dp, bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (net != 0L) {
                        MetalKey(t("chats.money.settle"), Modifier.testTag("money-settle")) { paySheet(person, cur, net, pay, null) }
                        CircleButton(Lucide.plus, t("chats.money.add"), size = 48.dp) { onAdd() }
                    } else MetalKey(t("chats.money.add")) { onAdd() }
                    // The words are put in the chat's box, to be sent or changed there.
                    if (net > 0 && !person.outside) CircleButton(Lucide.bellRing, t("chats.money.remind"), Modifier.testTag("money-remind"), size = 48.dp) {
                        val chat = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == person.id } ?: return@CircleButton
                        repo.engine.setDraft(chat.id, t("chats.money.remindText", "amount" to formatPrice(net, cur)))
                        nav.toThread(chat.id)
                    }
                }
            }
        }
        for ((name, lines) in months) {
            item(key = "m:$name") { Txt(name, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 20.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.widthIn(max = 600.dp).fillMaxWidth().padding(start = 8.dp, top = 16.dp, bottom = 4.dp)) }
            items(lines, key = { it.id }) { l -> LogLine(nav, book, person, l, cur, day, Modifier.animateItem()) }
        }
    }
}

@Composable
private fun LogLine(nav: Navigator, book: Book, person: Payer, l: LedgerLine, cur: String, day: java.text.SimpleDateFormat, modifier: Modifier) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    var at by remember { mutableStateOf(Rect.Zero) }
    val mine = l.cents > 0
    val number = Calendar.getInstance().apply { timeInMillis = l.at }.get(Calendar.DAY_OF_MONTH)
    val menu = {
        val m = book.rows[l.id]
        val own = m != null && m.mine
        val bill = m?.let(::billOf)
        Menus.show(MenuSpec(buildList {
            add(MenuItem("show", t("chats.money.show"), Lucide.messageCircle) { nav.toThread(l.chatId, focus = l.id) })
            if (own && bill != null) add(MenuItem("edit", t("chats.plan.edit"), Lucide.pencil) {
                val people = bill.ids.filter { it != repo.me.value?.id }.map(book::person)
                billSheet(people, t("chats.plan.edit"), bill) { meta, body -> Book.log(person.id, l.chatId, body, meta) { Book.takeBack(m, person.id) } }
            })
            if (own) add(MenuItem("remove", t("calls.remove.remove"), Lucide.trash2, danger = true) { Book.takeBack(m, person.id) })
        }, anchor = at))
    }
    Row(modifier.widthIn(max = 600.dp).fillMaxWidth().boundsInto { at = it }.testTag("money-line").press(scaleTo = 0.985f, onClick = menu).padding(horizontal = 6.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(Modifier.width(36.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Txt(Fmt.plain(number), P.type.headline.copy(fontSize = 19.sp, lineHeight = 22.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold)
            Txt(day.format(Date(l.at)), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = c.mutedForeground, maxLines = 1)
        }
        Box(Modifier.width(3.dp).height(36.dp).background(if (l.paid) c.foreground.copy(alpha = 0.2f) else inkOf(l.cents), CircleShape))
        Column(Modifier.weight(1f)) {
            Txt(if (l.what.isNotEmpty()) l.what else if (l.paid) t(if (mine) "chats.money.youPaid" else "chats.money.theyPaid", "name" to person.first, "amount" to "").replace(Regex("\\s+"), " ").trimEnd(' ', ',', ':').trim() else t("chats.money.expense"), P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.Medium, maxLines = 1)
            val under = if (l.paid) (if (l.what.isEmpty()) "" else t("chats.money.paid")) else (if (mine) t("chats.money.paidByYou") else t("chats.money.paidBy", "name" to person.first)) + " · " + shortPrice(l.total, cur)
            if (under.isNotEmpty()) Txt(under, P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1)
        }
        Column(horizontalAlignment = Alignment.End) {
            Txt((if (mine) "+" else "−") + shortPrice(abs(l.cents), cur), P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp, fontFeatureSettings = "tnum"), color = if (l.paid) c.foreground else inkOf(l.cents), weight = FontWeight.SemiBold, maxLines = 1)
            // Where that left them.
            Txt(if (l.after == 0L) t("thread.bill.settled") else (if (l.after < 0) "−" else "") + shortPrice(abs(l.after), cur), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 18.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, maxLines = 1)
        }
    }
}

// ---------- Who with ----------

private fun whoSheet(book: Book, onPick: (List<Payer>, String?) -> Unit) = Sheets.show(t("chats.money.who")) { close ->
    val repo = ParleyApp.instance.repo
    val c = P.colors
    var q by remember { mutableStateOf("") }
    val typed = q.trim().replace(Regex("\\s+"), " ")
    val me = repo.me.value?.id
    val rows = remember {
        repo.chats.value.filter { r -> !r.archived && !r.exited && !r.locked && !r.blocked && r.screen.isEmpty() && r.kind != "announcement" && r.memberIds.any { it != me && repo.person(it) != null } }.sortedByDescending { it.lastAt }
            .map { r -> if (r.kind == "direct") book.person(r.otherId.orEmpty()) to null else Payer(r.id, r.name, r.hue, r.photo) to r.id } + book.mine.map { it.id }.distinct().map(book::person).filter { it.outside }.map { it to null }
    }
    val found = rows.filter { typed.isEmpty() || it.first.name.contains(typed, true) }
    Column(Modifier.fillMaxWidth().padding(horizontal = 14.dp).padding(bottom = 10.dp)) {
        // The search goes up with the list and is back at its top, as Chats' own.
        LazyColumn(Modifier.fillMaxWidth().heightIn(max = 520.dp).testTag("money-people"), contentPadding = PaddingValues(bottom = 12.dp)) {
            item(key = "search") { SearchField(q, { q = it.take(40) }, t("chats.money.search"), Modifier.fillMaxWidth().padding(bottom = 8.dp).testTag("money-who")) }
            if (typed.isNotEmpty() && found.none { it.first.name.equals(typed, true) }) item(key = "+") {
                Row(Modifier.fillMaxWidth().testTag("money-outside").press(scaleTo = 0.985f) { close(); onPick(listOf(Payer("x:" + UUID.randomUUID(), typed, 0, "", true)), null) }.padding(horizontal = 6.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Box(Modifier.size(44.dp).border(1.5.dp, c.foreground.copy(alpha = 0.3f), CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.userPlus, c.foreground, size = 19.dp, stroke = 1.9f) }
                    Column(Modifier.weight(1f)) {
                        Txt(t("chats.money.outside", "name" to typed), P.type.headline.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 1)
                        Txt(t("chats.money.outsideNote"), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1)
                    }
                }
            }
            items(found, key = { it.first.id }) { (p, chat) ->
                Row(Modifier.fillMaxWidth().testTag("money-pick").press(scaleTo = 0.985f) { close(); onPick(if (chat == null) listOf(p) else repo.chat(chat)?.memberIds.orEmpty().filter { it != me && repo.person(it) != null }.map(book::person), chat) }.padding(horizontal = 6.dp, vertical = 7.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    PayerFace(p, 44.dp)
                    Txt(p.name, P.type.body.copy(fontSize = 16.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                }
            }
        }
    }
}
