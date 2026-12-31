package app.parley.android.ui.settings

import android.graphics.Bitmap
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.DeviceMedia
import app.parley.android.data.DeviceMedia.Item
import app.parley.android.data.Fmt
import app.parley.android.data.Photos
import app.parley.android.data.t
import app.parley.android.ui.components.Art
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.Divider
import app.parley.android.ui.components.EmptyState
import app.parley.android.ui.components.GroupTitle
import app.parley.android.ui.components.PickMark
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch

// Settings > Your data > Manage storage (storage-manager.tsx): what Parley keeps on this phone and how big it is, by kind in the
// ring, then by chat and largest first, the files over 5 MB, every file by size, and the ones kept more than once. Any of them can
// be taken off this phone; the messages stay, and a file downloads again when it is next opened.

private const val LARGE = 5L * 1024 * 1024
private const val PAGE = 90
private val KINDS = listOf("photo", "video", "voice", "document", "other")
// In the order they stand round the ring, each a step on from the last (blue, violet, pink, orange, gold), so it reads as one piece.
private val COLOURS = mapOf("photo" to Color(0xFF3E8BFF), "video" to Color(0xFF7D6BF2), "voice" to Color(0xFFD766C4), "document" to Color(0xFFF2894B), "other" to Color(0xFFF0B73E))

@Composable
private fun items(): List<Item>? {
    val context = LocalContext.current
    val list by produceState<List<Item>?>(null, DeviceMedia.version) { value = DeviceMedia.list(context) }
    return list
}

private fun chatName(id: String): String {
    val repo = ParleyApp.instance.repo
    val chat = repo.chats.value.firstOrNull { it.id == id } ?: return t("settings.manage.other")
    val me = repo.me.value
    return if (chat.kind == "direct" && chat.memberIds.all { it == me?.id }) me?.name ?: chat.name else chat.name
}
private fun placeOf(it: Item) = it.chatId?.let { c -> chatName(c) } ?: t(if (it.status) "settings.manage.statuses" else "settings.manage.other")
private fun nameOf(it: Item) = when (it.kind) {
    "photo" -> t("thread.preview.photo"); "video" -> t("thread.preview.video"); "voice" -> t("thread.preview.voice")
    "document" -> it.name.ifEmpty { t("thread.preview.document") }; else -> t("settings.manage.file")
}

@Composable
fun ManageStorageScreen(nav: Navigator, view: String) {
    val list = items()
    when {
        view.isEmpty() -> SettingsPage(nav, t("settings.section.manageStorage")) { Overview(nav, list) }
        view == "dupes" -> SettingsPage(nav, t("settings.manage.dupes")) { Duplicates(list) }
        else -> {
            val chat = view.removePrefix("chat:").takeIf { view.startsWith("chat:") }
            val title = chat?.let { chatName(it) } ?: t(when (view) { "large" -> "settings.manage.large"; "biggest" -> "settings.manage.biggest"; "status" -> "settings.manage.statuses"; else -> "settings.manage.other" })
            val shown = list?.filter {
                if (chat != null) it.chatId == chat else when (view) { "large" -> it.bytes > LARGE; "biggest" -> true; "status" -> it.status; else -> it.chatId == null && !it.status }
            }
            FileList(nav, title, shown, freeUp = chat != null, rows = view == "biggest")
        }
    }
}

@Composable
private fun Overview(nav: Navigator, list: List<Item>?) {
    val c = P.colors
    val context = LocalContext.current
    val usage by produceState<Pair<Long, Long>?>(null, DeviceMedia.version) { value = DeviceMedia.usage(context) }
    val u = usage
    if (list == null || u == null) return Box(Modifier.padding(horizontal = 16.dp).fillMaxWidth().height(212.dp).glass(c, RoundedCornerShape(24.dp)), contentAlignment = Alignment.Center) { Spinner(c.mutedForeground, 22.dp) }
    val media = list.sumOf { it.bytes }
    val byKind = KINDS.associateWith { k -> list.filter { it.kind == k }.sumOf { it.bytes } }.filterValues { it > 0 }
    val rest = (u.first - media).coerceAtLeast(0L)
    val label = mapOf("photo" to "settings.manage.legendPhotos", "video" to "settings.manage.legendVideos", "voice" to "settings.manage.legendAudio", "document" to "settings.manage.legendDocuments", "other" to "settings.manage.legendOtherMedia")
    val phone by produceState<Pair<Long, Long>?>(null, DeviceMedia.version) { value = DeviceMedia.room(context) }
    PhoneBar(u.first, phone)
    Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp).fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(188.dp), contentAlignment = Alignment.Center) {
            Ring(byKind.map { COLOURS[it.key]!! to it.value } + if (rest > 0) listOf(c.foreground.copy(alpha = 0.22f) to rest) else emptyList())
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Txt(Fmt.bytes(media), P.type.title.copy(fontSize = 28.sp, lineHeight = 34.sp, letterSpacing = (-0.56).sp, fontFeatureSettings = "tnum"), weight = FontWeight.Bold)
                Txt(t("settings.manage.onDevice"), P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 104.dp).padding(top = 2.dp))
            }
        }
        Spacer(Modifier.height(20.dp))
        val whole = (media + rest).coerceAtLeast(1L)
        Column {
            byKind.forEach { (k, n) -> Legend(COLOURS[k]!!, t(label[k]!!), n, n * 100f / whole) }
            Legend(c.foreground.copy(alpha = 0.22f), t("settings.manage.legendOther"), rest, rest * 100f / whole, last = true)
        }
    }
    LimitCard(media)
    if (list.isEmpty()) return EmptyState(Art.Storage, t("settings.manage.emptyTitle"), t("settings.manage.emptyText"), tight = true)
    val large = list.filter { it.bytes > LARGE }
    val dupes by produceState<List<List<Item>>?>(null, list) { value = DeviceMedia.duplicates(list) }
    // The biggest, as they look, side by side; a tap on any of them (or their title) opens the whole list, biggest first.
    val biggest = remember(list) { list.sortedByDescending { it.bytes }.take(12) }
    val open = { nav.push(Route.ManageStorage("biggest")) }
    Row(Modifier.fillMaxWidth().press(scaleTo = 1f, onClick = open).padding(start = 20.dp, end = 20.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically) {
        Txt(t("settings.manage.biggest"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
        Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.6f), size = 18.dp)
    }
    androidx.compose.foundation.lazy.LazyRow(contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth().padding(bottom = 26.dp)) {
        items(biggest.size, key = { biggest[it].key }) { i -> Tile(biggest[i], false, Modifier.width(108.dp), mark = false, onTap = open) }
    }
    GroupTitle(t("settings.manage.review"))
    Group {
        SettingRow(Lucide.files, t("settings.manage.large"), if (large.isEmpty()) t("settings.storage.none") else t("settings.manage.count", "count" to large.size, "size" to Fmt.bytes(large.sumOf { it.bytes })), chevron = large.isNotEmpty()) { if (large.isNotEmpty()) nav.push(Route.ManageStorage("large")) }
        val d = dupes
        val copies = d?.sumOf { it.size - 1 } ?: 0
        SettingRow(
            Lucide.copy, t("settings.manage.dupes"),
            if (d == null) t("settings.manage.dupesChecking") else if (copies == 0) t("settings.manage.dupesNone") else t("settings.manage.dupesFound", "count" to copies, "size" to Fmt.bytes(d.sumOf { g -> g.sumOf { it.bytes } - suggested(g).bytes })),
            chevron = copies > 0, last = true,
        ) { if (copies > 0) nav.push(Route.ManageStorage("dupes")) }
    }
    val chats = list.filter { it.chatId != null }.groupBy { it.chatId!! }.map { (id, l) -> Triple(id, l.sumOf { it.bytes }, l.size) }.sortedByDescending { it.second }
    val status = list.filter { it.status }
    val other = list.filter { it.chatId == null && !it.status }
    GroupTitle(t("settings.manage.chats"))
    Group {
        val last = chats.size - 1 + (if (status.isNotEmpty()) 1 else 0) + (if (other.isNotEmpty()) 1 else 0)
        chats.forEachIndexed { i, (id, bytes, n) ->
            val chat = ParleyApp.instance.repo.chats.value.firstOrNull { it.id == id }
            PlaceRow(chatName(id), t("settings.manage.files", "count" to n), bytes, i == last, { Avatar(chatName(id), chat?.hue ?: 0, chat?.photo ?: "", 40.dp) }) { nav.push(Route.ManageStorage("chat:$id")) }
        }
        if (status.isNotEmpty()) PlaceRow(t("settings.manage.statuses"), t("settings.manage.files", "count" to status.size), status.sumOf { it.bytes }, other.isEmpty(), { Mark(Lucide.circleDashed) }) { nav.push(Route.ManageStorage("status")) }
        if (other.isNotEmpty()) PlaceRow(t("settings.manage.other"), null, other.sumOf { it.bytes }, true, { Mark(Lucide.fileText) }) { nav.push(Route.ManageStorage("other")) }
    }
}

private fun gigabytes(n: Long): String = if (n % (1L shl 30) != 0L) Fmt.bytes(n) else android.icu.text.MeasureFormat.getInstance(Fmt.javaLocale, android.icu.text.MeasureFormat.FormatWidth.SHORT).format(android.icu.util.Measure(n shr 30, android.icu.util.MeasureUnit.GIGABYTE))

/** How much this phone may keep. A lower limit than what is here now is asked about first, with what it would free. */
@Composable
private fun LimitCard(media: Long) {
    val c = P.colors
    val context = LocalContext.current.applicationContext
    val scope = rememberCoroutineScope()
    val limits = DeviceMedia.LIMITS
    fun at(v: Long) = if (v <= 0L) limits.lastIndex else limits.indexOfFirst { it >= v }.let { if (it < 0) limits.lastIndex else it }
    val limit = remember(DeviceMedia.version) { DeviceMedia.limit(context) }
    var live by remember(limit) { mutableStateOf(at(limit).toFloat()) }
    var busy by remember { mutableStateOf(false) }
    var left by remember { mutableStateOf(0L) }
    // While it is asked, the knob stays where it was put; not wanted after all, it goes back.
    var asking by remember { mutableStateOf(false) }
    val up = app.parley.android.ui.components.Dialogs.open
    LaunchedEffect(up) { if (!up && asking) { asking = false; if (!busy) live = at(limit).toFloat() } }
    val shown = limits[Math.round(live).coerceIn(0, limits.lastIndex)]
    Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp).fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(horizontal = 20.dp, vertical = 18.dp)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Txt(t("settings.limit.title"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            if (busy) Spinner(c.mutedForeground, 18.dp) else Row {
                if (shown > 0L) Txt(Fmt.bytes(media) + " / ", P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground)
                Txt(if (shown > 0L) gigabytes(shown) else t("settings.limit.none"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp, fontFeatureSettings = "tnum"), weight = if (shown > 0L) FontWeight.SemiBold else FontWeight.Normal, color = if (shown > 0L) c.foreground else c.mutedForeground)
            }
        }
        app.parley.android.ui.components.GlassSlider(live, { live = it }, Modifier.padding(top = 6.dp), range = 0f..limits.lastIndex.toFloat(), steps = limits.lastIndex, enabled = !busy, label = t("settings.limit.title"), onDone = {
            val to = limits[Math.round(live).coerceIn(0, limits.lastIndex)]
            live = at(to).toFloat(); left = 0L
            if (to != limit) scope.launch {
                val size = DeviceMedia.overBy(context, to)
                if (size <= 0L) return@launch DeviceMedia.setLimit(context, to)
                asking = true
                Confirm.show(t("settings.manage.freeUpTitle", "size" to Fmt.bytes(size)), t("settings.limit.back"), t("settings.manage.freeUp")) {
                    busy = true
                    // Goes on if the page is left.
                    val work = ParleyApp.instance.repo.scope.launch {
                        DeviceMedia.setLimit(context, to)
                        val made = runCatching { DeviceMedia.makeRoom(context) }.getOrNull()
                        left = made?.left ?: 0L
                        if (made != null && made.freed > 0L) Toasts.show(t("settings.manage.freed", "size" to Fmt.bytes(made.freed)))
                    }
                    scope.launch { work.join(); busy = false }
                }
            }
        })
        if (left > 1024L * 1024 || shown > 0L) Txt(if (left > 1024L * 1024) t("settings.limit.wifi", "size" to Fmt.bytes(left)) else t("settings.limit.note"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 12.dp))
    }
}

/** The whole phone, in a line: what Parley takes, what everything else does, and what is free. A tap opens the phone's own storage page. */
@Composable
private fun PhoneBar(parley: Long, phone: Pair<Long, Long>?) {
    val (free, total) = phone ?: return
    if (total <= 0L) return
    val c = P.colors
    val context = LocalContext.current
    val low = free < 1_000_000_000L
    val others = (total - free - parley).coerceAtLeast(0L)
    val rest = c.foreground.copy(alpha = 0.32f)
    Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 12.dp).fillMaxWidth().press(scaleTo = 0.99f, onClick = { phoneStorage(context) }).glass(c, RoundedCornerShape(24.dp)).padding(20.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Column {
                Txt(Fmt.bytes(parley), P.type.title.copy(fontSize = 22.sp, lineHeight = 28.sp, letterSpacing = (-0.4).sp, fontFeatureSettings = "tnum"), weight = FontWeight.Bold)
                Txt("Parley", P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground)
            }
            Column(horizontalAlignment = Alignment.End) {
                Txt(if (low) StorageLow.whole(free) else Fmt.bytes(free), P.type.title.copy(fontSize = 22.sp, lineHeight = 28.sp, letterSpacing = (-0.4).sp, fontFeatureSettings = "tnum"), weight = FontWeight.Bold, color = if (low) c.danger else c.foreground)
                Txt(t("settings.manage.legendFree"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground)
            }
        }
        Row(Modifier.padding(top = 14.dp, bottom = 12.dp).fillMaxWidth().height(10.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.08f)), horizontalArrangement = Arrangement.spacedBy(2.dp)) {
            // Parley's own piece is always there to see, however little of the phone it is.
            Box(Modifier.fillMaxHeight().weight((parley.toFloat() / total).coerceAtLeast(0.02f)).background(c.foreground))
            if (others > 0) Box(Modifier.fillMaxHeight().weight((others.toFloat() / total).coerceAtLeast(0.01f)).background(rest))
            Spacer(Modifier.weight((free.toFloat() / total).coerceAtLeast(0.005f)))
        }
        Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
            for ((colour, words) in listOf(c.foreground to "Parley", rest to t("settings.manage.otherApps") + " " + Fmt.bytes(others))) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Box(Modifier.size(9.dp).clip(CircleShape).background(colour))
                Txt(words, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground)
            }
        }
    }
}

/** What is kept, each kind its own colour with the app's own data after them: round-ended pieces, evenly apart, each as long as its share. */
@Composable
private fun Ring(parts: List<Pair<Color, Long>>) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val grow = remember { Animatable(if (still) 1f else 0f) }
    LaunchedEffect(Unit) { grow.animateTo(1f, app.parley.android.ui.theme.Motion.springOf(0.8f)) }
    Canvas(Modifier.size(188.dp)) {
        val w = 17.dp.toPx()
        val r = (size.minDimension - w) / 2f
        val at = Offset(center.x - r, center.y - r); val box = Size(r * 2, r * 2)
        if (parts.size < 2) {
            drawArc(c.foreground.copy(alpha = 0.07f), 0f, 360f, false, at, box, style = Stroke(w))
            parts.firstOrNull()?.let { drawArc(it.first, -90f, 360f * grow.value, false, at, box, style = Stroke(w, cap = StrokeCap.Round)) }
            return@Canvas
        }
        // A round end reaches past where its line stops: every piece has that at both ends and the same space after it, and the rest
        // of the circle is shared out by size.
        val cap = Math.toDegrees((w / 2f / r).toDouble()).toFloat()
        val own = 2 * cap + 3.2f
        val sum = parts.sumOf { it.second }.coerceAtLeast(1L).toFloat()
        val spare = 360f - own * parts.size
        var from = -90f + 1.6f
        parts.forEach { (colour, n) ->
            val sweep = spare * (n / sum)
            drawArc(colour, from + cap, (sweep * grow.value).coerceAtLeast(0.1f), false, at, box, style = Stroke(w, cap = StrokeCap.Round), alpha = grow.value.coerceIn(0f, 1f))
            from += sweep + own
        }
    }
}

@Composable
private fun Legend(colour: Color?, label: String, bytes: Long, share: Float?, last: Boolean = false) {
    val c = P.colors
    val rule = c.foreground.copy(alpha = 0.07f)
    Row(
        Modifier.fillMaxWidth().height(42.dp).drawBehind { if (!last) drawLine(rule, Offset(24.dp.toPx(), size.height), Offset(size.width, size.height), 1.dp.toPx()) },
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(Modifier.size(12.dp).clip(CircleShape).then(if (colour != null) Modifier.background(colour) else Modifier.border(2.dp, c.foreground.copy(alpha = 0.18f), CircleShape)))
        Txt(label, P.type.subhead.copy(fontSize = 15.sp, lineHeight = 21.sp), maxLines = 1, modifier = Modifier.weight(1f))
        if (share != null) Txt(if (share in 0.0001f..0.999f) "<1%" else "${Math.round(share)}%", P.type.subhead.copy(fontSize = 13.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground)
        Txt(Fmt.bytes(bytes), P.type.subhead.copy(fontSize = 14.5.sp, lineHeight = 21.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold, align = TextAlign.End, modifier = Modifier.widthIn(min = 64.dp))
    }
}

@Composable
private fun Mark(icon: LineIcon) = Box(Modifier.size(40.dp).clip(CircleShape).background(P.colors.foreground.copy(alpha = 0.06f)), contentAlignment = Alignment.Center) { Icon(icon, P.colors.foreground, size = 18.dp, stroke = 1.8f) }

@Composable
private fun PlaceRow(title: String, sub: String?, bytes: Long, last: Boolean, lead: @Composable () -> Unit, onClick: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().heightIn(min = 64.dp).press(scaleTo = 0.985f, onClick = onClick).padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        lead()
        Column(Modifier.weight(1f)) {
            Txt(title, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), maxLines = 1)
            if (sub != null) Txt(sub, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1)
        }
        Txt(Fmt.bytes(bytes), P.type.subhead.copy(fontSize = 14.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground)
        Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.6f), size = 18.dp)
    }
    if (!last) Divider(start = 68.dp)
}

/** What a file looks like: its picture as kept here (nothing is downloaded for it), its tiny one, or its kind. */
@Composable
private fun Face(it: Item, compact: Boolean) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val context = LocalContext.current
    val from = if (it.kind == "photo") it.src else if (it.kind == "video") it.poster else ""
    val pic by produceState<Bitmap?>(null, from) { if (from.isNotEmpty() && DeviceMedia.sealed(context, from).exists()) value = repo.picture(from, 360) }
    val tiny = remember(it.thumb) { if (it.thumb.isEmpty()) null else Photos.fromDataUrl(it.thumb) }
    val b = pic
    if (b != null) Image(b.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
    else if (tiny != null) Image(tiny.asImageBitmap(), null, Modifier.fillMaxSize().blur(10.dp), contentScale = ContentScale.Crop)
    else Column(Modifier.fillMaxSize().padding(horizontal = if (compact) 0.dp else 8.dp), Arrangement.spacedBy(6.dp, Alignment.CenterVertically), Alignment.CenterHorizontally) {
        Icon(when (it.kind) { "voice" -> Lucide.mic; "video" -> Lucide.video; else -> Lucide.fileText }, c.foreground, size = if (compact) 18.dp else 22.dp, stroke = 1.8f)
        if (!compact && it.kind == "document") Txt(it.name, P.type.caption.copy(fontSize = 11.sp, lineHeight = 13.5.sp), weight = FontWeight.Medium, maxLines = 2, align = TextAlign.Center)
        if (!compact && it.kind == "voice" && it.durationMs > 0) Txt(Fmt.callDuration(it.durationMs / 1000), P.type.caption.copy(fontSize = 11.sp), color = c.mutedForeground)
    }
}

@Composable
private fun Tile(it: Item, on: Boolean, modifier: Modifier, keeping: Boolean = false, mark: Boolean = true, label: String = nameOf(it) + ", " + Fmt.bytes(it.bytes), onTap: () -> Unit) {
    val c = P.colors
    val dark = it.thumb.isNotEmpty() || it.kind == "photo"
    Box(
        modifier.aspectRatio(1f).semantics { role = if (keeping) Role.RadioButton else Role.Checkbox; selected = on; contentDescription = label }.press(scaleTo = 0.96f, onClick = onTap)
            .then(if (on) Modifier.border(2.5.dp, c.foreground, RoundedCornerShape(16.dp)).padding(4.dp) else Modifier)
            .alpha(if (keeping && !on) 0.6f else 1f).clip(RoundedCornerShape(if (on) 12.dp else 14.dp)).background(if (dark) Color.Black else c.foreground.copy(alpha = 0.06f)),
    ) {
        Face(it, false)
        if (it.kind == "video") Box(Modifier.padding(6.dp).size(24.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) { Icon(Lucide.video, Color.White, size = 13.dp, stroke = 2f) }
        Box(Modifier.align(Alignment.BottomEnd).padding(6.dp).clip(CircleShape).background(if (dark) Color.Black.copy(alpha = 0.5f) else c.foreground.copy(alpha = 0.08f)).padding(horizontal = 6.dp, vertical = 2.dp)) {
            Txt(if (keeping && on) t("settings.manage.keep") else Fmt.bytes(it.bytes), P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 14.sp, fontFeatureSettings = "tnum"), color = if (dark) Color.White else c.foreground, weight = FontWeight.SemiBold)
        }
        if (mark) Box(Modifier.align(Alignment.TopEnd).padding(6.dp).clip(CircleShape).background(if (dark && !on) Color.Black.copy(alpha = 0.25f) else Color.Transparent)) { PickMark(on) }
    }
}

/** The card over a list of files: how much they are, and one key. */
@Composable
private fun SumCard(big: String, small: String, key: String?, onKey: () -> Unit) = Row(
    Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp).fillMaxWidth().glass(P.colors, RoundedCornerShape(22.dp)).padding(16.dp),
    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
) {
    Column(Modifier.weight(1f)) {
        Txt(big, P.type.title.copy(fontSize = 22.sp, lineHeight = 28.sp, letterSpacing = (-0.22).sp, fontFeatureSettings = "tnum"), weight = FontWeight.Bold)
        Txt(small, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = P.colors.mutedForeground)
    }
    if (key != null) Button(key, kind = ButtonKind.Danger, small = true, icon = Lucide.trash2, onClick = onKey)
}

@Composable
private fun FileList(nav: Navigator, title: String, all: List<Item>?, freeUp: Boolean, rows: Boolean) {
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var sort by remember { mutableStateOf("largest") }
    var picked by remember { mutableStateOf(setOf<String>()) }
    var limit by remember { mutableIntStateOf(PAGE) }
    val list = remember(all, sort) { all?.sortedByDescending { if (sort == "largest") it.bytes else it.at } }
    val chosen = list?.filter { it.key in picked }.orEmpty()
    val remove = { gone: List<Item> -> scope.launch { val freed = DeviceMedia.remove(context, gone); picked = emptySet(); Toasts.show(t("settings.manage.freed", "size" to Fmt.bytes(freed))) }; Unit }
    val toggle = { k: String -> picked = if (k in picked) picked - k else picked + k }
    Box(Modifier.fillMaxSize()) {
        SettingsPage(nav, title) {
            if (list == null) Box(Modifier.fillMaxWidth().height(200.dp), contentAlignment = Alignment.Center) { Spinner(c.mutedForeground, 22.dp) }
            else if (list.isEmpty()) EmptyState(Art.Storage, t("settings.manage.chatEmpty"), null) { Button(t("settings.manage.back"), kind = ButtonKind.Glass) { nav.pop() } }
            else {
                val total = list.sumOf { it.bytes }
                SumCard(Fmt.bytes(total), t("settings.manage.files", "count" to list.size), if (freeUp) t("settings.manage.freeUp") else null) {
                    Confirm.show(t("settings.manage.freeUpTitle", "size" to Fmt.bytes(total)), t("settings.manage.freeUpBody"), t("settings.manage.freeUp"), danger = true) { remove(list) }
                }
                Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Segmented(listOf("largest" to t("settings.manage.largest"), "newest" to t("settings.manage.newest")), sort, Modifier.widthIn(max = 210.dp)) { sort = it }
                    Spacer(Modifier.weight(1f))
                    val every = chosen.size == list.size
                    Button(t(if (every) "settings.manage.selectNone" else "settings.manage.selectAll"), kind = ButtonKind.Ghost, small = true) { picked = if (every) emptySet() else list.map { it.key }.toSet() }
                }
                val shown = list.take(limit)
                if (rows) Group {
                    shown.forEachIndexed { i, it ->
                        val place = placeOf(it); val date = Fmt.date(it.sentAt)
                        Row(
                            Modifier.fillMaxWidth().heightIn(min = 64.dp).semantics { role = Role.Checkbox; selected = it.key in picked; contentDescription = t("settings.manage.rowLabel", "name" to nameOf(it), "place" to place, "date" to date, "size" to Fmt.bytes(it.bytes)) }
                                .press(scaleTo = 0.99f) { toggle(it.key) }.padding(horizontal = 14.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Box(Modifier.size(44.dp).clip(RoundedCornerShape(11.dp)).background(c.foreground.copy(alpha = 0.06f))) { Face(it, true) }
                            Column(Modifier.weight(1f)) {
                                Txt(nameOf(it), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.Medium, maxLines = 1)
                                Txt("$place \u00b7 $date", P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1)
                            }
                            Txt(Fmt.bytes(it.bytes), P.type.subhead.copy(fontSize = 13.5.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold)
                            PickMark(it.key in picked)
                        }
                        if (i < shown.lastIndex) Divider(start = 70.dp)
                    }
                } else Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    shown.chunked(3).forEach { r ->
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            r.forEach { Tile(it, it.key in picked, Modifier.weight(1f)) { toggle(it.key) } }
                            repeat(3 - r.size) { Spacer(Modifier.weight(1f)) }
                        }
                    }
                }
                if (list.size > shown.size) Box(Modifier.fillMaxWidth().padding(top = 12.dp), contentAlignment = Alignment.Center) {
                    Button(t("settings.manage.showMore", "count" to minOf(PAGE, list.size - shown.size)), kind = ButtonKind.Glass, small = true) { limit += PAGE }
                }
                Spacer(Modifier.height(72.dp))
            }
        }
        // What is picked, and Delete, over the page's foot.
        var held by remember { mutableStateOf(emptyList<Item>()) }
        if (chosen.isNotEmpty()) held = chosen
        AnimatedVisibility(chosen.isNotEmpty(), Modifier.align(Alignment.BottomCenter), enter = slideInVertically { it / 2 } + fadeIn(), exit = slideOutVertically { it / 2 } + fadeOut()) {
            Row(Modifier.navigationBarsPadding().padding(start = 16.dp, end = 16.dp, bottom = 12.dp).fillMaxWidth().glass(c, CircleShape, floating = true).padding(start = 20.dp, end = 8.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Txt(t("settings.manage.selected", "count" to held.size, "size" to Fmt.bytes(held.sumOf { it.bytes })), P.type.subhead.copy(fontSize = 14.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
                Button(t("common.delete"), kind = ButtonKind.Danger, small = true, icon = Lucide.trash2) {
                    Confirm.show(t("settings.manage.deleteTitle", "count" to chosen.size), t("settings.manage.deleteBody"), t("settings.manage.delete"), danger = true) { remove(chosen) }
                }
            }
        }
    }
}

/** The copy a group keeps unless another is picked: a starred or saved one, otherwise the newest kept here. */
private fun suggested(g: List<Item>) = g.sortedWith(compareByDescending<Item> { it.kept }.thenByDescending { it.at }).first()

@Composable
private fun Duplicates(list: List<Item>?) {
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val found by produceState<List<List<Item>>?>(null, list) { if (list != null) value = DeviceMedia.duplicates(list) }
    var keep by remember { mutableStateOf(mapOf<String, String>()) }
    val groups = found ?: return Row(Modifier.padding(horizontal = 16.dp).fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(20.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Spinner(c.mutedForeground, 16.dp); Txt(t("settings.manage.dupesChecking"), P.type.body.copy(fontSize = 14.5.sp), weight = FontWeight.Medium)
    }
    if (groups.isEmpty()) return EmptyState(Art.Duplicates, t("settings.manage.dupesEmptyTitle"), null)
    fun idOf(g: List<Item>) = g.minOf { it.key }
    fun keepIn(g: List<Item>) = g.firstOrNull { it.key == keep[idOf(g)] } ?: suggested(g)
    fun extra(g: List<Item>) = g.sumOf { it.bytes } - keepIn(g).bytes
    fun one(gs: List<List<Item>>) { scope.launch { Toasts.show(t("settings.manage.freed", "size" to Fmt.bytes(DeviceMedia.remove(context, gs.flatMap { g -> g - keepIn(g) })))) } }
    val sum = groups.sumOf { extra(it) }
    SumCard(t("settings.manage.dupesFree", "size" to Fmt.bytes(sum)), t("settings.manage.dupesSub", "count" to groups.sumOf { it.size - 1 }), if (groups.size > 1) t("settings.manage.dupesAll") else null) {
        Confirm.show(t("settings.manage.freeUpTitle", "size" to Fmt.bytes(sum)), t("settings.manage.dupesAllBody"), t("settings.manage.dupesAll"), danger = true) { one(groups) }
    }
    groups.forEach { g ->
        val kept = keepIn(g)
        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 12.dp).fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(14.dp)) {
            Row(Modifier.padding(bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Txt(t("settings.manage.copies", "count" to g.size, "size" to Fmt.bytes(kept.bytes)), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
                Txt(t("settings.manage.frees", "size" to Fmt.bytes(extra(g))), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 20.sp), color = c.mutedForeground)
            }
            g.chunked(3).forEach { r ->
                Row(Modifier.padding(bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    r.forEach { x ->
                        val place = placeOf(x); val date = Fmt.date(x.sentAt)
                        Column(Modifier.weight(1f)) {
                            Tile(x, x === kept, Modifier.fillMaxWidth(), keeping = true, label = t("settings.manage.keepThis", "name" to nameOf(x), "place" to place, "date" to date)) { keep = keep + (idOf(g) to x.key) }
                            Txt(place, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 16.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.padding(top = 6.dp))
                            Txt(date, P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 15.sp), color = c.mutedForeground, maxLines = 1)
                        }
                    }
                    repeat(3 - r.size) { Spacer(Modifier.weight(1f)) }
                }
            }
            Button(t("settings.manage.keepOne"), Modifier.fillMaxWidth(), ButtonKind.Danger, small = true, icon = Lucide.trash2) { one(listOf(g)) }
        }
    }
}
