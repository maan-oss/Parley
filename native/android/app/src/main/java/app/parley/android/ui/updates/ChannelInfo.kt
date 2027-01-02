package app.parley.android.ui.updates

import androidx.compose.foundation.layout.offset
import app.parley.android.ui.components.glassTop
import android.icu.text.MeasureFormat
import android.icu.util.Measure
import android.icu.util.MeasureUnit
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onPlaced
import app.parley.android.ui.components.glassSource
import androidx.compose.ui.layout.layout
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.platform.LocalContext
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
import app.parley.android.ui.auth.FloatField
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Card
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.QrPlate
import app.parley.android.ui.components.RadioCard
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Skeleton
import app.parley.android.ui.components.SkeletonKind
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.SettingRow
import app.parley.android.ui.settings.ToggleRow
import app.parley.android.ui.settings.failText
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.hueColors
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.max

// A channel's page (channel-info.tsx): its header's picture and name go up into it and come back down when it closes, under
// floating keys. What you can do with it, what it is about, and, for the people who run it, who follows and helps and how it
// works. Editing it, clearing it, deleting it, reporting it and leaving it are under the ⋯ key.

private const val NAME_MAX = 40
private const val ABOUT_MAX = 240
private const val DAY = 86_400
private val SLOW = listOf(0, 10, 30, 60, 300, 900, 3600)
private val KEEP = listOf(0, DAY, 7 * DAY, 30 * DAY)

internal fun JSONObject.items(name: String): List<JSONObject> = optJSONArray(name)?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList()
private fun JSONObject.text(name: String) = optString(name).takeIf { it != "null" }.orEmpty()

/** The address people are given: the short public one when the channel has it. */
internal fun channelUrl(ch: JSONObject): String = app.parley.android.BuildConfig.SERVER + if (ch.text("link").isNotEmpty()) "/c/${ch.text("link")}" else "/channels/${ch.optString("id")}"

/** "30 sec", "1 day", "3 weeks", in the reader's own words. */
private fun span(seconds: Int, short: Boolean = false): String {
    val (n, unit) = when {
        seconds >= DAY && seconds % (30 * DAY) == 0 -> seconds / (30 * DAY) to MeasureUnit.MONTH
        seconds >= DAY && seconds % (7 * DAY) == 0 -> seconds / (7 * DAY) to MeasureUnit.WEEK
        seconds >= DAY -> seconds / DAY to MeasureUnit.DAY
        seconds >= 3600 -> seconds / 3600 to MeasureUnit.HOUR
        seconds >= 60 -> seconds / 60 to MeasureUnit.MINUTE
        else -> seconds to MeasureUnit.SECOND
    }
    return MeasureFormat.getInstance(Fmt.javaLocale, if (short) MeasureFormat.FormatWidth.SHORT else MeasureFormat.FormatWidth.WIDE).format(Measure(n, unit))
}

/** What the page can ask of the channel's screen under it. */
internal class ChannelDoes(
    val patch: (JSONObject.() -> Unit) -> Unit,
    val follow: (Boolean) -> Unit,
    val mute: () -> Unit,
    val search: () -> Unit,
    val day: (postId: String) -> Unit,
    val gone: () -> Unit,
    val reload: () -> Unit,
)

/** Where the header's picture and name stand, in the window. */
internal class HeadSpots { var face by mutableStateOf(Rect.Zero); var name by mutableStateOf(Rect.Zero); var line by mutableStateOf(Rect.Zero) }

/**
 * The page over the channel. `open` false sends the picture and the name back to the header, and `onGone` follows. `share` is
 * how far in it is (0 to 1), read by the header so its own picture and name are away while they are up here.
 */
@Composable
internal fun ChannelPage(open: Boolean, spots: HeadSpots, share: Animatable<Float, *>, ch: JSONObject, posts: List<JSONObject>, does: ChannelDoes, onClose: () -> Unit, onGone: () -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    @Suppress("UNCHECKED_CAST") val p = share as Animatable<Float, androidx.compose.animation.core.AnimationVector1D>
    LaunchedEffect(open) {
        if (open) { if (still) p.animateTo(1f, tween(140)) else p.animateTo(1f, Motion.springOf(0.42f, 0.08f)) }
        else { p.animateTo(0f, tween(if (still) 120 else 300, easing = if (still) androidx.compose.animation.core.LinearEasing else Motion.Push)); onGone() }
    }
    BackHandler(enabled = open) { onClose() }
    val role = ch.text("role")
    val owner = role == "owner"
    val runs = owner || role == "admin"
    val staff = runs || role == "editor"
    val following = ch.optBoolean("following")
    val scroll = rememberScrollState()
    val density = androidx.compose.ui.platform.LocalDensity.current
    val top = app.parley.android.ui.components.pageTop()
    // Scrolled away from its top there is nothing to send home: the page only fades.
    val flies by remember { derivedStateOf { scroll.value < with(density) { 24.dp.toPx() } } }
    val rest = Modifier.graphicsLayer {
        val k = ((p.value - 0.32f) / 0.68f).coerceIn(0f, 1f)
        alpha = k
        translationY = if (open) 18.dp.toPx() * (1f - k) else 0f
    }
    // The top is Settings' own (settings/MeltingPhoto.kt): the picture is drawn into the camera as the page goes up, the name comes to
    // stand between the keys, and a real picture opens when it is pulled down.
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
    fun scrolled() = scroll.value.toFloat()
    val pull = remember { app.parley.android.ui.settings.HeroPull(scope, { scrolled() <= 0.5f }) { feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove) } }
    val hero = 104.dp
    val photoTop = top + 74.dp
    val nameTop = photoTop + hero + 14.dp
    val photo = ch.text("photo").takeIf { !ch.optBoolean("official") }.orEmpty()
    val nameStyle = P.type.title.copy(fontSize = 28.sp, lineHeight = 32.sp, letterSpacing = (-0.56).sp, fontWeight = FontWeight.SemiBold)
    val measurer = androidx.compose.ui.text.rememberTextMeasurer()
    val behind = app.parley.android.ui.components.rememberGlassSource(c.background)
    androidx.compose.foundation.layout.BoxWithConstraints(
        Modifier.fillMaxSize()
            .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; if (!flies && !open) alpha = p.value.coerceIn(0f, 1f) }
            .drawBehind { drawRect(c.background, alpha = (p.value * 3.2f).coerceIn(0f, 1f)) }
            // Nothing under it is pressed through it. It only listens: taking the touch here would take it from the page's own keys,
            // which let go when a finger that moves a hair is taken by something else.
            .pointerInput(Unit) { awaitPointerEventScope { while (true) awaitPointerEvent() } }
            .semantics { contentDescription = t("channels.info.title") },
    ) {
        val pageW = maxWidth
        // However little there is on the page, it goes up far enough for the picture to be drawn in whole.
        val pageH = maxHeight
        val wide = with(density) { pageW.toPx() }
        pull.room = if (photo.isEmpty()) 0f else with(density) { (minOf(pageW, 520.dp) - 18.dp - nameTop).coerceAtLeast(0.dp).toPx() }
        val nameWide = remember(ch.optString("name"), wide) { measurer.measure(ch.optString("name"), nameStyle, maxLines = 1).size.width.toFloat().coerceAtMost(wide - with(density) { 48.dp.toPx() }) }
        Box(Modifier.fillMaxSize().glassSource(behind)) {
            // The whole layer it is drawn on is brought to where the picture stood in the bar, and grows from there.
            Box(Modifier.fillMaxWidth().travels({ spots.face }, { p.value }, { flies }) { Rect(Offset((wide - hero.toPx()) / 2f, photoTop.toPx()), Size(hero.toPx(), hero.toPx())) }) {
                app.parley.android.ui.settings.MeltingPhoto(ch.optString("name"), ch.optInt("hue"), photo, hero, photoTop, ::scrolled, pull, face = { ChannelFace(ch, hero) }, scroller = scroll) { with(density) { (nameTop + 34.dp).toPx() } + pull.room }
            }
            Column(Modifier.fillMaxSize().nestedScroll(pull).glassTop(c, shown = { (scroll.value / 40.dp.toPx() - 3.4f).coerceIn(0f, 1f) * p.value.coerceIn(0f, 1f) }) { (top + 58.dp).toPx() }.verticalScroll(scroll).navigationBarsPadding().padding(bottom = 36.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Box(Modifier.padding(top = photoTop).size(hero).then(if (photo.isNotEmpty()) Modifier.press(scaleTo = 1f) { pull.settle(if (pull.open > 0.5f) 0f else 1f) } else Modifier))
                // The name's room; it is drawn once, over the page.
                androidx.compose.foundation.layout.Spacer(Modifier.layout { m, k -> val h = (46.dp.toPx() + pull.room * pull.open).toInt(); val b = m.measure(k.copy(minHeight = h, maxHeight = h)); layout(b.width, h) { b.place(0, 0) } })
                Row(Modifier.padding(top = 2.dp).flies({ spots.line }, { p.value }, { flies }, words = 12.5f / 14.5f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Txt(t("channels.followers", "count" to ch.optInt("followers")), P.type.subhead.copy(fontSize = 14.5.sp, lineHeight = 18.85.sp), color = c.mutedForeground)
                    if (ch.optBoolean("official")) app.parley.android.ai.AiBadge()
                }
                Column(Modifier.fillMaxWidth().heightIn(min = pageH - 60.dp).then(rest), horizontalAlignment = Alignment.CenterHorizontally) {
                    Keys(ch, following, staff, does, onClose)
                    Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) { Body(ch, posts, owner, runs, does, onClose) }
                }
            }
        }
        app.parley.android.ui.components.GlassOver(behind) {
            Box(Modifier.fillMaxWidth().travels({ spots.name }, { p.value }, { flies }, words = 15.5f / 28f) { Rect(Offset((wide - nameWide) / 2f, nameTop.toPx()), Size(nameWide, 32.dp.toPx())) }) {
                app.parley.android.ui.settings.HeroName(ch.optString("name"), nameTop, top + 8.dp, pageW, ::scrolled, { pull.room * pull.open }) { 1f }
            }
            Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = top + 8.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                CircleButton(Lucide.chevronLeft, t("common.back"), size = 44.dp, iconSize = 26.dp) { onClose() }
                MoreKey(ch, owner, staff, following, does)
            }
        }
    }
}

/**
 * A whole layer in which one thing stands at `home`, brought to where that thing stood in the bar (`from`) and back as `p` runs 0 to
 * 1. `words`: a line of words, matched by its type sizes, which goes ahead of the picture so the two never cross.
 */
private fun Modifier.travels(from: () -> Rect, p: () -> Float, on: () -> Boolean, words: Float? = null, home: androidx.compose.ui.unit.Density.() -> Rect): Modifier = graphicsLayer {
    val a = from()
    val to = home()
    if (a == Rect.Zero || !on()) return@graphicsLayer
    val k = p().let { if (words != null && it in 0f..1f) 1f - Math.pow(1.0 - it, 1.9).toFloat() else it }
    val s0 = words ?: (a.height / to.height)
    val s = s0 + (1f - s0) * k
    transformOrigin = TransformOrigin(0f, 0f)
    scaleX = s; scaleY = s
    translationX = a.left + (to.left - a.left) * k - s * to.left
    translationY = a.center.y + (to.center.y - a.center.y) * k - s * to.center.y
    clip = false
}

/**
 * Drawn from where a thing stood in the header (`from`) to its own place, as `p` runs 0 to 1: scaled about its start and its
 * middle, so words and picture grow as one thing rather than fading over each other.
 */
@Composable
private fun Modifier.flies(from: () -> Rect, p: () -> Float, on: () -> Boolean, words: Float? = null): Modifier {
    val home = remember { mutableStateOf(Rect.Zero) }
    return this.then(HomeElement(home)).graphicsLayer {
        val to = home.value
        val a = from()
        if (to == Rect.Zero || a == Rect.Zero || !on()) return@graphicsLayer
        // The name goes ahead of the picture, down past where it is growing, so they never cross.
        val k = p().let { if (words != null && it in 0f..1f) 1f - Math.pow(1.0 - it, 1.9).toFloat() else it }
        // A line of words is taller than its letters: those are matched by their type sizes.
        val s0 = if (words != null) words else a.height / to.height
        val s = s0 + (1f - s0) * k
        scaleX = s
        scaleY = s
        transformOrigin = TransformOrigin(0f, 0.5f)
        translationX = (a.left - to.left) * (1f - k)
        translationY = (a.center.y - to.center.y) * (1f - k)
    }
}

/** Notes the box a thing is laid out in, in the window, before it is first drawn. */
private data class HomeElement(val home: MutableState<Rect>) : androidx.compose.ui.node.ModifierNodeElement<HomeNode>() {
    override fun create() = HomeNode(home)
    override fun update(node: HomeNode) { node.home = home }
}

private class HomeNode(var home: MutableState<Rect>) : Modifier.Node(), androidx.compose.ui.node.LayoutAwareModifierNode {
    override fun onPlaced(coordinates: androidx.compose.ui.layout.LayoutCoordinates) {
        home.value = Rect(coordinates.localToWindow(Offset.Zero), Size(coordinates.size.width.toFloat(), coordinates.size.height.toFloat()))
    }
}

@Composable
private fun Keys(ch: JSONObject, following: Boolean, staff: Boolean, does: ChannelDoes, onClose: () -> Unit) {
    val c = P.colors
    val context = LocalContext.current
    val muted = ch.optBoolean("muted")
    val share: () -> Unit = { shareLink(context, ch) }
    val search: () -> Unit = { onClose(); does.search() }
    val keys: List<Triple<LineIcon, String, () -> Unit>> = when {
        staff -> listOf(Triple(Lucide.chartColumn, t("channels.insights.title")) { insights(ch.optString("id")) }, Triple(Lucide.search, t("common.search"), search), Triple(Lucide.share, t("common.share"), share))
        !following -> listOf(Triple(Lucide.plus, t("channels.follow")) { does.follow(true) }, Triple(Lucide.share, t("common.share"), share))
        else -> listOf(
            Triple(if (muted) Lucide.bell else Lucide.bellOff, t(if (muted) "chats.swipe.unmute" else "chats.swipe.mute")) { does.mute() },
            Triple(Lucide.search, t("common.search"), search),
            Triple(Lucide.share, t("common.share"), share),
            Triple(Lucide.logOut, t("groups.community.leave")) { leave(ch, does) },
        )
    }
    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        keys.forEach { (icon, label, run) ->
            Column(
                Modifier.weight(1f).glass(c, RoundedCornerShape(20.dp)).press(scaleTo = 0.96f) { run() }.padding(horizontal = 4.dp, vertical = 12.dp),
                horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Icon(icon, c.foreground, size = 20.dp, stroke = 1.8f)
                Txt(label, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), weight = FontWeight.Medium, maxLines = 1, align = TextAlign.Center)
            }
        }
    }
}

@Composable
private fun MoreKey(ch: JSONObject, owner: Boolean, staff: Boolean, following: Boolean, does: ChannelDoes) {
    val repo = ParleyApp.instance.repo
    var at by remember { mutableStateOf(Rect.Zero) }
    val id = ch.optString("id")
    val name = ch.optString("name")
    val muted = ch.optBoolean("muted")
    fun ask(action: String, done: () -> Unit) = repo.scope.launch {
        val res = repo.action(action, JSONArray().put(id).toString())
        if (res?.optBoolean("ok") == true) done() else Toasts.show(failText(res))
    }
    CircleButton(Lucide.ellipsis, t("common.more"), Modifier.boundsInto { at = it }, size = 44.dp) {
        val items = if (owner) listOf(
            MenuItem("edit", t("channels.info.edit"), Lucide.pencil) { editChannel(ch, does) },
            MenuItem("clear", t("settings.chats.channelClear"), Lucide.eraser, divider = true) {
                Confirm.show(t("settings.chats.channelClearTitle"), t("settings.chats.channelClearText"), t("settings.chats.channelClear"), danger = true) {
                    ask("clearChannelPosts") { Toasts.show(t("settings.chats.channelCleared")); does.reload() }
                }
            },
            MenuItem("delete", t("settings.chats.channelDelete"), Lucide.trash, danger = true) {
                Confirm.show(t("settings.chats.channelDeleteTitle", "name" to name), t("settings.chats.channelDeleteText"), t("settings.chats.channelDelete"), danger = true) {
                    ask("deleteChannelAction") { Toasts.show(t("settings.chats.channelDeleted")); does.gone() }
                }
            },
        ) else listOfNotNull(
            if (staff) MenuItem("mute", t(if (muted) "chats.swipe.unmute" else "chats.swipe.mute"), if (muted) Lucide.bell else Lucide.bellOff) { does.mute() } else null,
            MenuItem("report", t("channels.feed.reportSend"), Lucide.flag) {
                Confirm.show(t("channels.feed.reportTitle", "name" to name), t("channels.feed.reportText"), t("channels.feed.reportSend"), danger = true) {
                    ask("reportChannelAction") { Toasts.show(t("channels.feed.reported")) }
                }
            },
            if (following) MenuItem("leave", t("channels.leave"), Lucide.logOut, danger = true) { leave(ch, does) } else null,
        )
        Menus.show(MenuSpec(items, anchor = at))
    }
}

private fun leave(ch: JSONObject, does: ChannelDoes) =
    Confirm.show(t("channels.leaveTitle", "name" to ch.optString("name")), t("channels.leaveText"), t("channels.leave"), danger = true) { does.follow(false) }

internal fun shareLink(context: android.content.Context, ch: JSONObject) {
    val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, channelUrl(ch))
    runCatching { context.startActivity(android.content.Intent.createChooser(send, null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
}

@Composable
private fun Body(ch: JSONObject, posts: List<JSONObject>, owner: Boolean, runs: Boolean, does: ChannelDoes, onClose: () -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val id = ch.optString("id")
    val about = ch.text("description")
    // A setting moves at once, and goes back if the server refuses.
    fun set(key: String, value: Any, action: String) {
        val was = ch.opt(key)
        does.patch { put(key, value) }
        repo.scope.launch {
            val res = repo.action(action, JSONArray().put(id).put(value).toString())
            if (res?.optBoolean("ok") != true) { does.patch { put(key, was) }; Toasts.show(failText(res)) }
        }
    }
    val off = t("channels.info.slowOff")
    if (about.isNotBlank()) Card { androidx.compose.foundation.text.BasicText(remember(about, c.dark) { app.parley.android.ui.thread.linked(about, "") }, style = P.type.body.copy(fontSize = 15.5.sp, lineHeight = 24.sp, color = c.foreground), modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 14.dp)) }
    val context = LocalContext.current
    Card { Column {
        Row(Modifier.fillMaxWidth().height(60.dp).drawBehind { drawLine(c.foreground.copy(alpha = 0.08f), Offset(54.dp.toPx(), size.height), Offset(size.width, size.height), 1.dp.toPx()) }.padding(start = 16.dp, end = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Box(Modifier.width(24.dp), contentAlignment = Alignment.Center) { Icon(Lucide.link2, c.foreground, size = 22.dp, stroke = 1.8f) }
            Txt(ch.text("link").takeIf { it.isNotEmpty() }?.let { "/c/$it" } ?: channelUrl(ch).substringAfter("//").substringBefore('/'), P.type.body.copy(fontSize = 16.sp), maxLines = 1, modifier = Modifier.weight(1f))
            app.parley.android.ui.components.CopyKey(quiet = true) { app.parley.android.ui.components.copyWords(context, channelUrl(ch)) }
        }
        SettingRow(Lucide.qrCode, t("channels.info.qr"), last = true) { channelQr(ch) }
    } }
    if (runs) {
        var staffCount by remember { mutableIntStateOf(0) }
        LaunchedEffect(id, Sheets.open) {
            if (!Sheets.open) repo.action("channelAdmins", JSONArray().put(id).toString())?.takeIf { it.optBoolean("ok") }?.let { staffCount = it.items("admins").size + 1 }
        }
        val closed = ch.optString("visibility") == "link"
        Card { Column {
            SettingRow(Lucide.users, t("channels.insights.followers"), value = Fmt.number(ch.optInt("followers"))) { followers(ch, does) }
            SettingRow(Lucide.shieldCheck, t("channels.info.admins"), value = if (staffCount > 0) Fmt.number(staffCount) else null, last = !owner) { admins(ch) }
            if (owner) SettingRow(if (closed) Lucide.lock else Lucide.globe, t("channels.create.type"), value = t(if (closed) "channels.create.private" else "channels.create.public"), last = true) { channelType(ch, does) }
        } }
        val comments = ch.optBoolean("comments")
        val slow = ch.optInt("slow")
        val keep = ch.optInt("keep")
        Card { Column {
            if (owner) ToggleRow(t("channels.info.comments"), on = comments, icon = Lucide.messageCircle) { set("comments", it, "setChannelComments") }
            if (comments) PickRow(Lucide.timer, t("groups.slowMode.label"), if (slow == 0) off else span(slow, true), last = false) {
                SLOW.map { s -> MenuItem("$s", if (s == 0) off else span(s), checked = slow == s) { set("slow", s, "setChannelSlow") } }
            }
            PickRow(Lucide.rotateCcwClock, t("channels.info.autoDelete"), if (keep == 0) off else span(keep), last = true) {
                KEEP.map { s -> MenuItem("$s", if (s == 0) off else span(s), checked = keep == s) { set("keep", s, "setChannelKeep") } } +
                    MenuItem("custom", t("channels.info.custom"), divider = true, checked = keep !in KEEP) { keepDays(if (keep == 0) 3 else max(1, keep / DAY)) { d -> set("keep", d * DAY, "setChannelKeep") } }
            }
        } }
    }
    if (posts.isNotEmpty()) Card { SettingRow(Lucide.calendarDays, t("channels.info.calendar"), last = true) { calendar(posts) { onClose(); does.day(it) } } }
    Txt(t("channels.info.plain"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp))
}

/** A row whose value is picked from a menu that opens from its end. */
@Composable
private fun PickRow(icon: LineIcon, title: String, value: String, last: Boolean, items: () -> List<MenuItem>) {
    var at by remember { mutableStateOf(Rect.Zero) }
    Box(Modifier.boundsInto { at = Rect(it.right - 40f, it.top, it.right, it.bottom) }) { SettingRow(icon, title, value = value, last = last) { Menus.show(MenuSpec(items(), anchor = at)) } }
}

private val SHEET = Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp)

/** The channel's picture, name and description, changed by its owner. */
private fun editChannel(ch: JSONObject, does: ChannelDoes) = Sheets.show(t("channels.info.edit")) { close ->
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val id = ch.optString("id")
    var name by remember { mutableStateOf(ch.optString("name")) }
    var about by remember { mutableStateOf(ch.text("description")) }
    var photo by remember { mutableStateOf(ch.text("photo")) }
    var busy by remember { mutableStateOf(false) }
    var at by remember { mutableStateOf(Rect.Zero) }
    fun JSONObject.photoIs(src: String) { if (src.isEmpty()) remove("photo") else put("photo", src) }
    suspend fun change(src: String) {
        val was = photo
        photo = src
        does.patch { photoIs(src) }
        val res = repo.action("editChannelAction", JSONArray().put(id).put(JSONObject().put("photo", src.removePrefix("/media/"))).toString())
        if (res?.optBoolean("ok") != true) { photo = was; does.patch { photoIs(was) }; Toasts.show(failText(res)) }
    }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) scope.launch {
            val jpeg = withContext(Dispatchers.Default) { app.parley.android.ui.settings.squarePhotoOf(context, uri) }
            val up = jpeg?.let { runCatching { repo.engine.uploadWallpaper(it) }.getOrNull() }
            if (up == null) Toasts.show(t("errors.network")) else change("/media/$up")
        }
    }
    val choose = { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
    val pictures = {
        if (photo.isEmpty()) choose()
        else Menus.show(MenuSpec(listOf(
            MenuItem("gallery", t("media.photo.gallery"), Lucide.imagePlus) { choose() },
            MenuItem("remove", t("media.photo.remove"), Lucide.trash, danger = true, divider = true) { scope.launch { change("") } },
        ), anchor = at))
    }
    // Who can find it, what may be said under its posts, how long they stay and who runs it: all of it here, as its own page has it.
    var visibility by remember { mutableStateOf(ch.optString("visibility", "discoverable")) }
    var link by remember { mutableStateOf(ch.text("link")) }
    var note by remember { mutableStateOf<Pair<Boolean, String>?>(null) }
    LaunchedEffect(link) {
        note = null
        if (link.isEmpty() || link == ch.text("link")) return@LaunchedEffect
        delay(300)
        val res = repo.action("checkChannelLink", JSONArray().put(link).put(id).toString())
        note = if (res?.optBoolean("ok") == true) true to t("channels.create.linkFree", "link" to link) else false to failText(res)
    }
    var comments by remember { mutableStateOf(ch.optBoolean("comments")) }
    var slow by remember { mutableIntStateOf(ch.optInt("slow")) }
    var keep by remember { mutableIntStateOf(ch.optInt("keep")) }
    fun <V : Any> set(key: String, was: V, value: V, action: String, show: (V) -> Unit) {
        show(value); does.patch { put(key, value) }
        repo.scope.launch {
            val res = repo.action(action, JSONArray().put(id).put(value).toString())
            if (res?.optBoolean("ok") != true) { show(was); does.patch { put(key, was) }; Toasts.show(failText(res)) }
        }
    }
    Column(SHEET, verticalArrangement = Arrangement.spacedBy(14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(104.dp).press(scaleTo = 0.97f) { pictures() }) {
            ChannelFace(remember(photo) { JSONObject(ch.toString()).apply { photoIs(photo) } }, 104.dp)
            app.parley.android.ui.components.CameraKey(t("media.photo.gallery"), Modifier.align(Alignment.BottomEnd).offset(8.dp, 8.dp), 36.dp, ring = c.surface, at = { at = it }) { pictures() }
        }
        FloatField(name, { if (it.length <= NAME_MAX) name = it }, t("channels.create.name"), Modifier.fillMaxWidth().padding(top = 4.dp), capitalize = true)
        FloatField(about, { if (it.length <= ABOUT_MAX) about = it }, t("channels.create.description"), Modifier.fillMaxWidth(), lines = 3, capitalize = true)
        RadioCard(listOf(Triple("discoverable", t("channels.create.public"), t("channels.create.publicText")), Triple("link", t("channels.create.private"), t("channels.create.privateText"))), visibility, Modifier.fillMaxWidth()) { visibility = it }
        app.parley.android.ui.components.Folds(visibility == "discoverable") { Column {
            FloatField(link, { v -> link = v.filter { (it.isLetterOrDigit() && it.code < 128) || it == '_' }.take(32) }, t("channels.create.link"), Modifier.fillMaxWidth(), prefix = app.parley.android.BuildConfig.SERVER.substringAfter("//") + "/c/")
            note?.let { Txt(it.second, P.type.footnote, color = if (!it.first) c.danger else c.mutedForeground, modifier = Modifier.padding(start = 6.dp, end = 6.dp, top = 8.dp)) }
        } }
        val off = t("channels.info.slowOff")
        Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
            ToggleRow(t("channels.info.comments"), on = comments, icon = Lucide.messageCircle) { v -> set("comments", comments, v, "setChannelComments") { comments = it } }
            app.parley.android.ui.components.Folds(comments) { PickRow(Lucide.timer, t("groups.slowMode.label"), if (slow == 0) off else span(slow, true), last = false) { SLOW.map { s -> MenuItem("$s", if (s == 0) off else span(s), checked = slow == s) { set("slow", slow, s, "setChannelSlow") { slow = it } } } } }
            PickRow(Lucide.rotateCcwClock, t("channels.info.autoDelete"), if (keep == 0) off else span(keep), last = false) { KEEP.map { s -> MenuItem("$s", if (s == 0) off else span(s), checked = keep == s) { set("keep", keep, s, "setChannelKeep") { keep = it } } } }
            SettingRow(Lucide.shieldCheck, t("channels.info.admins"), last = true) { admins(ch) }
        }
        val moved = visibility != ch.optString("visibility", "discoverable") || visibility == "discoverable" && link != ch.text("link")
        val said = name.trim() != ch.optString("name") || about.trim() != ch.text("description")
        PrimaryButton(t("common.save"), Modifier.fillMaxWidth(), enabled = !busy && name.isNotBlank() && (said || moved) && !(visibility == "discoverable" && note?.first == false)) {
            busy = true
            scope.launch {
                var res: JSONObject? = JSONObject().put("ok", true)
                if (said) {
                    res = repo.action("editChannelAction", JSONArray().put(id).put(JSONObject().put("name", name.trim()).put("description", about.trim())).toString())
                    if (res?.optBoolean("ok") == true) does.patch { put("name", name.trim()); put("description", about.trim()) }
                }
                if (res?.optBoolean("ok") == true && visibility != ch.optString("visibility", "discoverable")) {
                    res = repo.action("setChannelVisibility", JSONArray().put(id).put(visibility).toString())
                    if (res?.optBoolean("ok") == true) does.patch { put("visibility", visibility); if (visibility == "link") remove("link") }
                }
                if (res?.optBoolean("ok") == true && visibility == "discoverable" && link != ch.text("link")) {
                    res = repo.action("editChannelAction", JSONArray().put(id).put(JSONObject().put("link", link)).toString())
                    if (res?.optBoolean("ok") == true) does.patch { if (link.isNotEmpty()) put("link", link) else remove("link") }
                }
                busy = false
                if (res?.optBoolean("ok") == true) close() else Toasts.show(failText(res))
            }
        }
    }
}

/** Who can find it: everyone, with an address of its own, or only people with the link. */
private fun channelType(ch: JSONObject, does: ChannelDoes) = Sheets.show(t("channels.create.type")) { close ->
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    val id = ch.optString("id")
    var visibility by remember { mutableStateOf(ch.optString("visibility", "discoverable")) }
    var link by remember { mutableStateOf(ch.text("link")) }
    var note by remember { mutableStateOf<Pair<Boolean, String>?>(null) }
    var busy by remember { mutableStateOf(false) }
    LaunchedEffect(link) {
        note = null
        if (link.isEmpty() || link == ch.text("link")) return@LaunchedEffect
        delay(300)
        val res = repo.action("checkChannelLink", JSONArray().put(link).put(id).toString())
        note = if (res?.optBoolean("ok") == true) true to t("channels.create.linkFree", "link" to link) else false to failText(res)
    }
    Column(SHEET, verticalArrangement = Arrangement.spacedBy(16.dp)) {
        RadioCard(listOf(Triple("discoverable", t("channels.create.public"), t("channels.create.publicText")), Triple("link", t("channels.create.private"), t("channels.create.privateText"))), visibility, Modifier.fillMaxWidth()) { visibility = it }
        if (visibility == "discoverable") Column {
            FloatField(link, { v -> link = v.filter { (it.isLetterOrDigit() && it.code < 128) || it == '_' }.take(32) }, t("channels.create.link"), Modifier.fillMaxWidth(), prefix = app.parley.android.BuildConfig.SERVER.substringAfter("//") + "/c/")
            note?.let { Txt(it.second, P.type.footnote, color = if (note?.first == false) c.danger else c.mutedForeground, modifier = Modifier.padding(start = 6.dp, end = 6.dp, top = 8.dp)) }
        }
        PrimaryButton(t("common.save"), Modifier.fillMaxWidth(), enabled = !busy && !(visibility == "discoverable" && note?.first == false)) {
            busy = true
            scope.launch {
                var res: JSONObject? = JSONObject().put("ok", true)
                if (visibility != ch.optString("visibility")) res = repo.action("setChannelVisibility", JSONArray().put(id).put(visibility).toString())
                if (res?.optBoolean("ok") == true && visibility == "discoverable" && link != ch.text("link")) res = repo.action("editChannelAction", JSONArray().put(id).put(JSONObject().put("link", link)).toString())
                busy = false
                if (res?.optBoolean("ok") == true) { does.patch { put("visibility", visibility); if (visibility == "discoverable" && link.isNotEmpty()) put("link", link) else remove("link") }; close() } else Toasts.show(failText(res))
            }
        }
    }
}

/** Any whole number of days. */
private fun keepDays(from: Int, onSave: (Int) -> Unit) = Sheets.show(t("channels.info.autoDelete")) { close ->
    val c = P.colors
    var n by remember { mutableIntStateOf(from) }
    Column(SHEET, verticalArrangement = Arrangement.spacedBy(22.dp)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(48.dp).glass(c, CircleShape).press { n = max(1, n - 1) }, contentAlignment = Alignment.Center) { Icon(Lucide.minus, c.foreground, size = 20.dp) }
            val days = MeasureFormat.getInstance(Fmt.javaLocale, MeasureFormat.FormatWidth.WIDE).format(Measure(n, MeasureUnit.DAY))
            Txt(days, P.type.title.copy(fontSize = 32.sp, lineHeight = 40.sp, fontFeatureSettings = "tnum"), align = TextAlign.Center, modifier = Modifier.weight(1f))
            Box(Modifier.size(48.dp).glass(c, CircleShape).press { n = minOf(365, n + 1) }, contentAlignment = Alignment.Center) { Icon(Lucide.plus, c.foreground, size = 20.dp) }
        }
        PrimaryButton(t("common.save"), Modifier.fillMaxWidth()) { onSave(n); close() }
    }
}

@Composable
private fun PersonLine(p: JSONObject, tag: String? = null, onTap: ((Rect) -> Unit)? = null) {
    val c = P.colors
    var at by remember { mutableStateOf(Rect.Zero) }
    Row(
        Modifier.fillMaxWidth().heightIn(min = 60.dp).boundsInto { at = Rect(it.right - 40f, it.top, it.right, it.bottom) }
            .then(if (onTap != null) Modifier.press(scaleTo = 0.985f) { onTap(at) } else Modifier).padding(horizontal = 4.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Avatar(p.optString("name"), p.optInt("hue"), p.text("photo"), 44.dp)
        Column(Modifier.weight(1f)) {
            Txt(p.optString("name"), P.type.bodyMedium, maxLines = 1)
            Txt("@" + p.optString("handle"), P.type.footnote, color = c.mutedForeground, maxLines = 1)
        }
        if (tag != null) Txt(tag, P.type.footnote, color = c.mutedForeground)
        if (tag != null && onTap != null) Icon(Lucide.chevronsUpDown, c.mutedForeground, size = 14.dp)
    }
}

/** Everyone who follows it, with a search; one tapped can be made an admin (by the owner) or taken off. `adding`: picking an admin. */
private fun followers(ch: JSONObject, does: ChannelDoes?, adding: Boolean = false): Unit = Sheets.show(t(if (adding) "channels.info.addAdmin" else "channels.insights.followers")) { _ ->
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val id = ch.optString("id")
    val owner = ch.optString("role") == "owner"
    var query by remember { mutableStateOf("") }
    var people by remember { mutableStateOf(repo.had("channelSubscribers", JSONArray().put(id).put("").toString())?.items("people")) }
    // Whose channel it is follows it too and is counted, so they are in the list, first; nobody can take them off.
    var boss by remember { mutableStateOf(if (adding) null else repo.had("channelAdmins", JSONArray().put(id).toString())?.optJSONObject("owner")) }
    if (!adding) LaunchedEffect(Unit) { boss = repo.load("channelAdmins", JSONArray().put(id).toString()).optJSONObject("owner") }
    LaunchedEffect(query) {
        if (query.isNotBlank()) delay(220)
        people = repo.load("channelSubscribers", JSONArray().put(id).put(query.trim()).toString()).items("people")
    }
    fun promote(p: JSONObject) = repo.scope.launch {
        val res = repo.action("setChannelAdmin", JSONArray().put(id).put(p.optString("id")).put(true).toString())
        Toasts.show(if (res?.optBoolean("ok") == true) t("channels.info.adminAdded", "name" to p.optString("name")) else failText(res))
        if (adding) admins(ch)
    }
    fun takeOff(p: JSONObject) {
        people = people?.filter { it !== p }
        does?.patch?.invoke { put("followers", max(1, optInt("followers") - 1)) }
        repo.scope.launch {
            val res = repo.action("removeChannelSubscriber", JSONArray().put(id).put(p.optString("id")).toString())
            if (res?.optBoolean("ok") != true) Toasts.show(failText(res))
        }
    }
    Column(SHEET.heightIn(min = 320.dp)) {
        SearchField(query, { query = it }, t("channels.info.searchFollowers"))
        Spacer(Modifier.height(10.dp))
        val list = people
        if (list != null && query.isBlank()) boss?.let { PersonLine(it, t("channels.comments.ownerTag")) }
        if (list == null) Skeleton(SkeletonKind.Rows, 4)
        else if (list.isEmpty()) Txt(t(if (query.isBlank()) "channels.info.noFollowers" else "channels.info.noFollowerMatch"), P.type.subhead, color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(top = 28.dp))
        else list.forEach { p ->
            PersonLine(p) { at ->
                if (adding) promote(p)
                else Menus.show(MenuSpec(listOfNotNull(
                    if (owner) MenuItem("admin", t("channels.info.addAdmin"), Lucide.shieldCheck) { promote(p) } else null,
                    MenuItem("remove", t("channels.info.removeFollower"), Lucide.userMinus, danger = true) { takeOff(p) },
                ), anchor = at))
            }
        }
    }
}

/** Who runs the channel: its owner changes what each may do, takes one off, or picks another from the people who follow it. */
private fun admins(ch: JSONObject): Unit = Sheets.show(t("channels.info.admins")) { _ ->
    val repo = ParleyApp.instance.repo
    val id = ch.optString("id")
    val owner = ch.optString("role") == "owner"
    var team by remember { mutableStateOf(repo.had("channelAdmins", JSONArray().put(id).toString())) }
    var tick by remember { mutableIntStateOf(0) }
    LaunchedEffect(tick) { team = repo.load("channelAdmins", JSONArray().put(id).toString()) }
    fun change(p: JSONObject, on: Boolean, role: String = "admin") = repo.scope.launch {
        val res = repo.action("setChannelAdmin", JSONArray().put(id).put(p.optString("id")).put(on).put(role).toString())
        if (res?.optBoolean("ok") != true) Toasts.show(failText(res)) else if (!on) Toasts.show(t("channels.info.adminRemoved", "name" to p.optString("name")))
        tick++
    }
    fun roles(a: JSONObject, at: Rect) {
        val role = a.optString("role", "admin")
        Menus.show(MenuSpec(
            listOf("admin", "editor", "moderator").map { r -> MenuItem(r, t("channels.info.role.$r"), detail = t("channels.info.roleSub.$r"), checked = r == role) { change(a, true, r) } } +
                MenuItem("remove", t("channels.info.removeAdmin", "name" to a.optString("name")), Lucide.x, danger = true, divider = true) { change(a, false) },
            anchor = at,
        ))
    }
    Column(SHEET) {
        val tm = team
        if (tm == null) Skeleton(SkeletonKind.Rows, 3)
        else {
            tm.optJSONObject("owner")?.let { PersonLine(it, t("channels.comments.ownerTag")) }
            val list = tm.items("admins")
            list.forEach { a -> PersonLine(a, t("channels.info.role." + a.optString("role", "admin")), if (owner) { at -> roles(a, at) } else null) }
            if (owner && list.size < 16) {
                Spacer(Modifier.height(14.dp))
                PrimaryButton(t("channels.info.addAdmin"), Modifier.fillMaxWidth()) { followers(ch, null, adding = true) }
            }
        }
    }
}

/** The channel's own code: its link on a card of its colour, with its mark in the middle. */
private fun channelQr(ch: JSONObject) = Sheets.show(t("channels.info.qr")) { _ ->
    val context = LocalContext.current
    // Its own colour, as one's own code has the colour picked for it: the ground glows in it and the code is a deep ink of it.
    val (a, b) = hueColors(ch.optInt("hue"))
    val look = remember(a, b) { app.parley.android.ui.settings.qrLook(androidx.compose.ui.graphics.lerp(a, b, 0.4f).toArgb() and 0xFFFFFF, false) }
    Column(SHEET, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Column(Modifier.widthIn(max = 320.dp).fillMaxWidth().clip(RoundedCornerShape(32.dp)).background(Brush.radialGradient(0f to look.light, 0.45f to look.base, 1f to look.deep, radius = 1100f)).padding(22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            QrPlate(channelUrl(ch), Modifier.fillMaxWidth().aspectRatio(1f), ink = look.ink) { ChannelFace(ch, 46.dp) }
            Txt(ch.optString("name"), P.type.headline.copy(fontSize = 19.sp, lineHeight = 25.sp), color = androidx.compose.ui.graphics.Color.White, weight = FontWeight.Bold, maxLines = 1, modifier = Modifier.padding(top = 14.dp))
        }
        PrimaryButton(t("channels.info.qrShare"), Modifier.widthIn(max = 320.dp).fillMaxWidth()) { shareLink(context, ch) }
    }
}

/** How it is doing (channel-insights.tsx): followers now and how that moved, views, reactions, comments, each day, the most seen. */
internal fun insights(channelId: String) = Sheets.show(t("channels.insights.title")) { _ ->
    val c = P.colors
    var data by remember { mutableStateOf<JSONObject?>(null) }
    var failed by remember { mutableStateOf<String?>(null) }
    var week by remember { mutableStateOf("week") }
    LaunchedEffect(channelId) {
        val res = ParleyApp.instance.repo.action("channelInsights", JSONArray().put(channelId).toString())
        if (res?.optBoolean("ok") == true) data = res.optJSONObject("insights") else failed = failText(res)
    }
    Column(SHEET, verticalArrangement = Arrangement.spacedBy(14.dp)) {
        val d = data
        if (failed != null) Txt(failed!!, P.type.subhead, color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(20.dp))
        else if (d == null) Skeleton(SkeletonKind.Cards, 3)
        else {
            Segmented(listOf("week" to t("channels.insights.week"), "month" to t("channels.insights.month")), week) { week = it }
            val change = d.optJSONObject("change")?.optInt(week) ?: 0
            Card { Column(Modifier.fillMaxWidth().padding(20.dp)) {
                Txt(t("channels.insights.followers"), P.type.footnote, color = c.mutedForeground, weight = FontWeight.Medium)
                Txt(Fmt.number(d.optInt("followers")), P.type.largeTitle.copy(fontFeatureSettings = "tnum"))
                Txt(t(if (week == "week") "channels.insights.changeWeek" else "channels.insights.changeMonth", "change" to (if (change > 0) "+" else "") + Fmt.number(change)), P.type.footnote, color = c.mutedForeground)
            } }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                for (k in listOf("views", "reactions", "comments")) Box(Modifier.weight(1f)) { Card { Column(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 12.dp)) {
                    Txt(t("channels.insights.$k"), P.type.caption, color = c.mutedForeground, maxLines = 1)
                    Txt(Fmt.number(d.optJSONObject(k)?.optInt(week) ?: 0), P.type.title.copy(fontSize = 22.sp, lineHeight = 28.sp, fontFeatureSettings = "tnum"))
                } } }
            }
            val daily = d.optJSONArray("daily")?.let { a -> List(a.length()) { a.optInt(it) } } ?: emptyList()
            if (daily.isNotEmpty()) Card { Column(Modifier.fillMaxWidth().padding(16.dp)) {
                Txt(t("channels.insights.daily"), P.type.footnote, color = c.mutedForeground, weight = FontWeight.Medium)
                val rise = remember { Animatable(0f) }
                LaunchedEffect(Unit) { rise.animateTo(1f, Motion.springOf(0.5f)) }
                val most = max(1, daily.max())
                androidx.compose.foundation.Canvas(Modifier.fillMaxWidth().padding(top = 12.dp).height(92.dp)) {
                    val gap = 2.dp.toPx()
                    val w = (size.width - gap * (daily.size - 1)) / daily.size
                    daily.forEachIndexed { i, v ->
                        val h = if (v == 0) 2.dp.toPx() else max(3.dp.toPx(), size.height * v / most) * rise.value
                        val inSpan = week == "month" || i >= daily.size - 7
                        drawRoundRect(c.foreground, Offset(i * (w + gap), size.height - h), Size(w, h), CornerRadius(minOf(w / 2, 4.dp.toPx())), alpha = (if (v == 0) 0.15f else 0.85f) * (if (inSpan) 1f else 0.3f))
                    }
                }
            } }
            Txt(t("channels.insights.top"), P.type.footnote, color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp))
            val best = d.items("top")
            if (best.isEmpty()) Txt(t("channels.insights.noPosts"), P.type.subhead, color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            else Card { Column(Modifier.padding(vertical = 4.dp)) { best.forEachIndexed { i, p ->
                Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Txt("${i + 1}", P.type.footnote, color = c.mutedForeground, weight = FontWeight.SemiBold)
                    Column(Modifier.weight(1f)) {
                        Txt(p.text("body").substringBefore('\n').ifBlank { p.text("poll").ifBlank { t("channels.picture") } }, P.type.bodyMedium.copy(fontSize = 14.5.sp), maxLines = 1)
                        Txt(Fmt.listTime(p.optLong("at")), P.type.caption, color = c.mutedForeground)
                    }
                    Icon(Lucide.eye, c.mutedForeground, size = 14.dp)
                    Txt(Fmt.number(p.optInt("views")), P.type.footnote, weight = FontWeight.SemiBold)
                }
            } } }
        }
    }
}

/** Each month a grid of days, newest first; a day that had posts is marked, and one picked goes to that day's first post. */
internal fun calendar(posts: List<JSONObject>, onPick: (String) -> Unit) = Sheets.show(t("channels.info.calendar")) { close ->
    val c = P.colors
    val zone = java.time.ZoneId.systemDefault()
    val days = remember(posts) { posts.sortedBy { it.optLong("at") }.groupBy { java.time.Instant.ofEpochMilli(it.optLong("at")).atZone(zone).toLocalDate() } }
    val months = remember(days) { days.keys.map { java.time.YearMonth.from(it) }.distinct().sortedDescending() }
    Column(SHEET, verticalArrangement = Arrangement.spacedBy(22.dp)) {
        months.forEach { m ->
            Column {
                Txt(m.format(java.time.format.DateTimeFormatter.ofPattern("LLLL yyyy", Fmt.javaLocale)).replaceFirstChar { it.uppercase() }, P.type.headline.copy(fontSize = 15.sp), modifier = Modifier.padding(bottom = 8.dp))
                val lead = m.atDay(1).dayOfWeek.value - 1
                for (w in 0 until (lead + m.lengthOfMonth() + 6) / 7) Row(Modifier.fillMaxWidth()) {
                    for (i in 0 until 7) {
                        val n = w * 7 + i - lead + 1
                        val real = n in 1..m.lengthOfMonth()
                        val had = if (real) days[m.atDay(n)] else null
                        Box(
                            Modifier.weight(1f).aspectRatio(1f).padding(2.dp).then(if (had == null) Modifier else Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.1f)).press { close(); onPick(had.first().optString("id")) }),
                            contentAlignment = Alignment.Center,
                        ) {
                            if (real) Txt("$n", P.type.footnote.copy(fontFeatureSettings = "tnum"), color = if (had != null) c.foreground else c.mutedForeground.copy(alpha = 0.7f), weight = if (had != null) FontWeight.SemiBold else null)
                        }
                    }
                }
            }
        }
    }
}
