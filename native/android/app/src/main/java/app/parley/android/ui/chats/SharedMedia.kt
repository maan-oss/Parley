package app.parley.android.ui.chats

import app.parley.android.data.t
import androidx.compose.ui.unit.IntOffset
import app.parley.android.ui.remembered
import android.graphics.Bitmap
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Documents
import app.parley.android.ui.components.BackHeader
import app.parley.android.ui.components.Divider
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.LinkCardInfo
import app.parley.android.ui.thread.PhotoViewer
import app.parley.android.ui.thread.VideoViewer
import app.parley.android.ui.thread.viewerSource
import app.parley.android.ui.thread.linkCardOf
import app.parley.android.ui.thread.linkRanges
import kotlinx.coroutines.launch
import org.json.JSONObject
import uniffi.parley_core.MediaRef
import uniffi.parley_core.MessageRow
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

private val TABS get() = listOf("media" to t("info.media.tabMedia"), "links" to t("info.media.tabLinks"), "docs" to t("info.media.tabDocs"), "audio" to t("info.action.audio"))

/**
 * A chat's photos and videos, links, documents and voice messages, each on a tab of its own (the website's chat info gallery).
 * Photos go by month, newest first, three across; tapping one opens it. Holding anything shows it in the chat.
 */
@Composable
fun SharedMediaScreen(nav: Navigator, chatId: String) {
    val repo = ParleyApp.instance.repo
    val versions by repo.versionsFlow.collectAsStateWithLifecycle()
    var tab by remember { mutableStateOf("media") }
    // Every tab read at once and kept: switching shows its own rows at once, never the last tab's for a frame.
    val all by produceState<Map<String, List<MessageRow>>?>(null, versions[chatId]) {
        value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { TABS.associate { (k, _) -> k to runCatching { repo.engine.shared(chatId, k) }.getOrDefault(emptyList()) } }
    }
    val loaded = all?.get(tab)
    val rows = loaded.orEmpty()
    // Once an empty page has come in, another tab's empty page is just there: the switch doesn't replay the picture.
    var emptySeen by remember { mutableStateOf(false) }
    val settledEmpty = emptySeen
    if (loaded != null && loaded.isEmpty()) LaunchedEffect(Unit) { emptySeen = true }
    var viewing by remember { mutableStateOf<Pair<MessageRow, MediaRef>?>(null) }
    val show = { m: MessageRow -> nav.toThread(chatId, focus = m.id) }
    Box(Modifier.fillMaxSize().background(P.colors.background)) {
        Column(Modifier.fillMaxSize()) {
            BackHeader(t("info.media.title"), onBack = { nav.pop() })
            Segmented(TABS, tab, Modifier.padding(horizontal = 16.dp, vertical = 6.dp)) { tab = it }
            if (loaded == null) {
                Spacer(Modifier.height(1.dp))
            } else if (rows.isEmpty()) {
                app.parley.android.ui.components.EmptyState(
                    when (tab) { "media" -> app.parley.android.ui.components.Art.Photos; "links" -> app.parley.android.ui.components.Art.Links; "docs" -> app.parley.android.ui.components.Art.Docs; else -> app.parley.android.ui.components.Art.Audio },
                    t(when (tab) { "media" -> "info.media.emptyMedia"; "links" -> "info.media.emptyLinks"; "docs" -> "info.media.emptyDocs"; else -> "info.media.emptyAudio" }),
                    null, Modifier.fillMaxWidth().padding(top = 24.dp), compact = true, settled = settledEmpty,
                )
            } else when (tab) {
                "media" -> MediaGrid(rows, onOpen = { m, r -> viewing = m to r }, onHold = show)
                else -> LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 28.dp)) {
                    item {
                        Column(Modifier.clip(RoundedCornerShape(22.dp)).background(P.colors.card)) {
                            rows.forEachIndexed { k, m ->
                                when (tab) {
                                    "links" -> LinkRow(m, onHold = { show(m) })
                                    "docs" -> DocRow(m, onHold = { show(m) })
                                    else -> VoiceRow(m, onOpen = { show(m) })
                                }
                                if (k < rows.lastIndex) Divider(start = 68.dp)
                            }
                        }
                    }
                    item { Spacer(Modifier.navigationBarsPadding()) }
                }
            }
        }
        viewing?.let { (m, r) ->
            // Who sent it and when, along the viewer's top, as in the chat.
            val who = if (m.mine) repo.me.value?.let { me -> app.parley.android.ui.thread.ViewerWho(t("common.you"), me.hue, me.photo, m.createdAt) }
            else app.parley.android.ui.thread.ViewerWho(m.senderName, m.senderHue, repo.person(m.senderId)?.photo.orEmpty(), m.createdAt)
            if (m.kind == "video") VideoViewer(m.id, r.src) { viewing = null } else PhotoViewer(r.src, who) { viewing = null }
        }
    }
}

/** Tabs drawn as one pill with a card that slides to the chosen one (iOS's segmented control). */
@Composable
private fun Segmented(options: List<Pair<String, String>>, chosen: String, modifier: Modifier = Modifier, onChoose: (String) -> Unit) {
    val c = P.colors
    BoxWithConstraints(modifier.fillMaxWidth().height(38.dp).clip(RoundedCornerShape(12.dp)).background(c.muted).padding(3.dp)) {
        val each = maxWidth / options.size
        val at = animateDpAsState(each * options.indexOfFirst { it.first == chosen }.coerceAtLeast(0), spring(dampingRatio = 0.8f, stiffness = 600f), label = "segment")
        Box(Modifier.offset { IntOffset(at.value.roundToPx(), 0) }.width(each).height(32.dp).clip(RoundedCornerShape(10.dp)).background(c.card))
        Row(Modifier.fillMaxSize()) {
            options.forEach { (value, label) ->
                Box(
                    Modifier.weight(1f).height(32.dp).semantics { role = Role.Tab; selected = value == chosen }.press(scaleTo = 0.97f) { onChoose(value) },
                    contentAlignment = Alignment.Center,
                ) {
                    Txt(label, P.type.subhead, weight = if (value == chosen) FontWeight.SemiBold else FontWeight.Medium, color = if (value == chosen) c.foreground else c.mutedForeground)
                }
            }
        }
    }
}

private fun monthOf(ms: Long): String {
    val now = Calendar.getInstance()
    val at = Calendar.getInstance().apply { timeInMillis = ms }
    if (now.get(Calendar.YEAR) == at.get(Calendar.YEAR) && now.get(Calendar.MONTH) == at.get(Calendar.MONTH)) return t("info.native.thisMonth")
    return SimpleDateFormat(if (now.get(Calendar.YEAR) == at.get(Calendar.YEAR)) "MMMM" else "MMMM yyyy", Locale.getDefault()).format(Date(ms))
}

private sealed interface Cell {
    data class Month(val label: String) : Cell
    data class Tile(val m: MessageRow, val r: MediaRef) : Cell
}

@Composable
private fun MediaGrid(rows: List<MessageRow>, onOpen: (MessageRow, MediaRef) -> Unit, onHold: (MessageRow) -> Unit) {
    val cells = remember(rows) {
        val out = ArrayList<Cell>()
        var last = ""
        for (m in rows) {
            val label = monthOf(m.createdAt)
            if (label != last) { out += Cell.Month(label); last = label }
            for (r in m.media) out += Cell.Tile(m, r)
        }
        out
    }
    LazyVerticalGrid(
        GridCells.Fixed(3),
        Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 2.dp, end = 2.dp, bottom = 28.dp),
        horizontalArrangement = Arrangement.spacedBy(2.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        items(cells, key = { when (it) { is Cell.Month -> "month:" + it.label; is Cell.Tile -> it.m.id + it.r.src } }, span = { if (it is Cell.Month) GridItemSpan(maxLineSpan) else GridItemSpan(1) }) { cell ->
            when (cell) {
                is Cell.Month -> Txt(cell.label, P.type.subhead, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 14.dp, top = 16.dp, bottom = 8.dp))
                is Cell.Tile -> Tile(cell.m, cell.r, { onOpen(cell.m, cell.r) }, { onHold(cell.m) })
            }
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun Tile(m: MessageRow, r: MediaRef, onOpen: () -> Unit, onHold: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val video = m.kind == "video" || r.mime.startsWith("video/")
    val poster = remember(m.metaJson) { runCatching { JSONObject(m.metaJson).optString("poster", "") }.getOrDefault("") }
    val thumb = remember(r.thumb) { if (r.thumb.isNotEmpty()) app.parley.android.data.Photos.fromDataUrl(r.thumb) else null }
    val bmp by produceState<Bitmap?>(repo.cachedPicture(r.src), r.src) {
        if (value == null) value = if (video) poster.takeIf { it.isNotEmpty() }?.let { repo.picture(it, 480) } else repo.picture(r.src, 480)
    }
    Box(
        Modifier.aspectRatio(1f).viewerSource(r.src, 0.dp).background(P.colors.muted)
            .combinedClickable(interactionSource = remember { MutableInteractionSource() }, indication = null, onLongClick = onHold, onClick = onOpen),
        contentAlignment = Alignment.Center,
    ) {
        val shown = bmp ?: thumb
        if (shown != null) Image(shown.remembered(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        else Icon(if (video) Lucide.video else Lucide.image, P.colors.mutedForeground, size = 24.dp)
        if (video) Row(
            Modifier.align(Alignment.BottomStart).padding(6.dp).clip(RoundedCornerShape(8.dp)).background(Color.Black.copy(alpha = 0.5f)).padding(horizontal = 6.dp, vertical = 2.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Lucide.video, Color.White, size = 12.dp, stroke = 2f)
            if (r.durationMs > 0) {
                val total = (r.durationMs / 1000).toInt()
                Spacer(Modifier.width(4.dp))
                Txt("%d:%02d".format(total / 60, total % 60), P.type.caption, color = Color.White)
            }
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun ListRow(icon: @Composable () -> Unit, title: String, sub: String, onClick: () -> Unit, onHold: (() -> Unit)?) {
    Row(
        Modifier.fillMaxWidth()
            .combinedClickable(interactionSource = remember { MutableInteractionSource() }, indication = null, onLongClick = onHold, onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 11.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        icon()
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Txt(title, P.type.bodyMedium, maxLines = 2)
            Txt(sub, P.type.footnote, color = P.colors.mutedForeground, maxLines = 1)
        }
    }
}

@Composable
private fun IconSquare(icon: LineIcon, label: String? = null) {
    Box(Modifier.size(42.dp).clip(RoundedCornerShape(11.dp)).background(P.colors.muted), contentAlignment = Alignment.Center) {
        if (label != null) Txt(label, P.type.caption, weight = FontWeight.Bold, color = P.colors.mutedForeground) else Icon(icon, P.colors.foreground, size = 20.dp)
    }
}

@Composable
private fun LinkRow(m: MessageRow, onHold: () -> Unit) {
    val uri = LocalUriHandler.current
    val card: LinkCardInfo? = remember(m.metaJson) { linkCardOf(m.metaJson) }
    val url = remember(m.body) { linkRanges(m.body).firstOrNull()?.let { m.body.substring(it) } ?: card?.url ?: "" }
    val host = card?.site?.ifEmpty { null } ?: url.substringAfter("://").substringBefore('/').removePrefix("www.")
    val picture by produceState<Bitmap?>(null, card?.image) { card?.image?.takeIf { it.isNotEmpty() }?.let { value = ParleyApp.instance.repo.picture(it, 240) } }
    ListRow(
        icon = {
            val p = picture
            if (p != null) Image(p.remembered(), null, Modifier.size(42.dp).clip(RoundedCornerShape(11.dp)), contentScale = ContentScale.Crop)
            else IconSquare(Lucide.link)
        },
        title = card?.title?.ifEmpty { null } ?: url,
        sub = listOf(host, (if (m.mine) t("common.you") else m.senderName).ifEmpty { null }, When.short(m.createdAt)).filterNotNull().filter { it.isNotEmpty() }.joinToString(", "),
        onClick = { try { uri.openUri(url) } catch (e: Exception) {} },
        onHold = onHold,
    )
}

@Composable
private fun DocRow(m: MessageRow, onHold: () -> Unit) {
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val info = remember(m.metaJson) { try { JSONObject(m.metaJson) } catch (e: Exception) { JSONObject() } }
    val name = info.optString("name").ifBlank { "Document" }
    val size = info.optLong("size", m.media.firstOrNull()?.size ?: 0L)
    val ext = name.substringAfterLast('.', "").take(4).uppercase()
    var opening by remember { mutableStateOf(false) }
    ListRow(
        icon = { IconSquare(Lucide.fileText, ext.ifEmpty { null }) },
        title = name,
        sub = listOfNotNull(Documents.sizeText(size).takeIf { size > 0 }, When.short(m.createdAt)).joinToString(", "),
        onClick = {
            val media = m.media.firstOrNull() ?: return@ListRow
            if (opening) return@ListRow
            opening = true
            scope.launch {
                val file = Documents.fileFor(context, m.id, name)
                val ok = file.exists() || try { repo.engine.saveMedia(media.src, file.absolutePath); true } catch (e: Exception) { false }
                opening = false
                if (!ok) Toasts.show(t("thread.native.docFailed"))
                else if (!Documents.open(context, file, media.mime)) Toasts.show(t("thread.native.noApp"))
            }
        },
        onHold = onHold,
    )
}

@Composable
private fun VoiceRow(m: MessageRow, onOpen: () -> Unit) {
    val seconds = ((m.media.firstOrNull()?.durationMs ?: 0L) / 1000).toInt()
    ListRow(
        icon = { Box(Modifier.size(42.dp).clip(CircleShape).background(P.colors.muted), contentAlignment = Alignment.Center) { Icon(Lucide.mic, P.colors.foreground, size = 20.dp) } },
        title = if (m.mine) t("common.you") else m.senderName.ifEmpty { t("thread.preview.voice") },
        sub = listOfNotNull("%d:%02d".format(seconds / 60, seconds % 60).takeIf { seconds > 0 }, When.short(m.createdAt)).joinToString(", "),
        onClick = onOpen,
        onHold = null,
    )
}
