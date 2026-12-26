package app.parley.android.ui.updates

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.*
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.settings.Group
import app.parley.android.ui.settings.SettingRow
import app.parley.android.ui.settings.ToggleRow
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.StatusView

/** The archive as it stands (engine archive_list): this person's updates whose day is over, newest first. */
@Composable
internal fun rememberArchive(): List<StatusView> {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    // Read again when something changed, and each minute, as an update's day ends.
    var minute by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) { while (true) { kotlinx.coroutines.delay(60_000); minute++ } }
    val list by produceState(emptyList<StatusView>(), chats, minute) { value = withContext(Dispatchers.IO) { runCatching { repo.engine.archiveList() }.getOrDefault(emptyList()) } }
    return list
}

/** updates.tsx ArchiveRow: the way into the archive, under My updates, once something is kept there. */
@Composable
internal fun ArchiveRow(count: Int, onOpen: () -> Unit) {
    val c = P.colors
    Row(
        Modifier.padding(start = 16.dp, end = 16.dp, top = 10.dp).fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).heightIn(min = 60.dp).press(scaleTo = 0.98f, onClick = onOpen).padding(horizontal = 14.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Box(Modifier.width(56.dp), contentAlignment = Alignment.Center) { Icon(Lucide.archive, c.foreground.copy(alpha = 0.8f), size = 22.dp, stroke = 1.8f) }
        Column(Modifier.weight(1f)) {
            Txt(t("status.archive.title"), P.type.headline.copy(fontSize = 15.sp, lineHeight = 18.75.sp), weight = FontWeight.SemiBold)
            Txt(t("status.archive.count", "count" to count), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
        }
        Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.7f), size = 18.dp)
    }
}

/** status-privacy.tsx ArchiveSetting: whether updates are kept, and clearing what is. Both are the account's. */
internal fun archiveSettings() = Sheets.show(t("status.archive.settings")) { close ->
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    val kept = rememberArchive().size
    Group {
        ToggleRow(t("status.archive.setting"), on = s.optBoolean("statusArchive", true), icon = Lucide.archive, last = kept == 0) { repo.changeSettings(JSONObject().put("statusArchive", it)) }
        if (kept > 0) SettingRow(Lucide.trash2, t("status.archive.clear"), value = kept.toString(), danger = true, last = true, chevron = false) {
            Confirm.show(t("status.archive.clearTitle"), t("status.archive.clearBody"), t("status.archive.clearConfirm"), danger = true) {
                repo.engine.archiveClear(); Toasts.show(t("status.archive.cleared")); close()
            }
        }
    }
    Txt(t("status.archive.settingNote", "max" to 300), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 21.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(start = 24.dp, end = 24.dp, bottom = 24.dp).offset(y = (-12).dp))
}

/** status-archive.tsx: the kept updates in a grid by month, newest first, each with its day. */
@Composable
fun ArchiveScreen(nav: Navigator) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    val items = rememberArchive()
    val on = s.optBoolean("statusArchive", true)
    val month = remember(repo.language.collectAsStateWithLifecycle().value) { java.text.SimpleDateFormat(android.text.format.DateFormat.getBestDateTimePattern(java.util.Locale.getDefault(), "MMMMyyyy"), java.util.Locale.getDefault()) }
    val months = remember(items) { items.groupBy { month.format(it.at) }.toList() }
    PillPage(header = { BackHeader(t("status.archive.title"), onBack = { nav.pop() }) { CircleButton(Lucide.settings2, t("status.archive.settings")) { archiveSettings() } } }) { top, fade ->
        LazyVerticalGrid(
            GridCells.Fixed(3), Modifier.fillMaxSize().then(fade),
            contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = top + 4.dp, bottom = 28.dp + WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()),
            horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            if (!on) item(key = "off", span = { GridItemSpan(maxLineSpan) }) {
                Column(Modifier.padding(bottom = 10.dp).fillMaxWidth().glass(c, RoundedCornerShape(20.dp)).padding(16.dp)) {
                    Txt(t("status.archive.offTitle"), P.type.headline.copy(fontSize = 14.5.sp), weight = FontWeight.SemiBold)
                    Txt(t("status.archive.offText"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp, bottom = 10.dp))
                    Button(t("status.archive.settings"), kind = ButtonKind.Glass, small = true) { archiveSettings() }
                }
            }
            if (items.isEmpty()) item(key = "empty", span = { GridItemSpan(maxLineSpan) }) { EmptyState(Art.Archived, t("status.archive.emptyTitle"), t("status.archive.emptyText")) }
            for ((name, list) in months) {
                item(key = "month-$name", span = { GridItemSpan(maxLineSpan) }) {
                    Row(Modifier.padding(start = 6.dp, end = 6.dp, top = 10.dp, bottom = 4.dp), verticalAlignment = Alignment.Bottom) {
                        Txt(name.replaceFirstChar { it.uppercase() }, P.type.headline.copy(fontSize = 15.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                        Txt(t("status.archive.count", "count" to list.size), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                    }
                }
                items(list, key = { it.id }) { u -> ArchiveTile(u, Modifier.animateItem()) { nav.push(Route.ArchivedUpdate(u.id)) } }
            }
        }
    }
}

/** One kept update as a picture, the day of its month on it, and the close friends mark. */
@Composable
private fun ArchiveTile(u: StatusView, modifier: Modifier, onOpen: () -> Unit) {
    val day = remember(u.at) { java.util.Calendar.getInstance().apply { timeInMillis = u.at }.get(java.util.Calendar.DAY_OF_MONTH).toString() }
    val what = u.text.ifBlank { u.caption }.ifBlank { t(when (u.kind) { "video" -> "status.tile.video"; "voice" -> "status.compose.mode.voice"; else -> "status.tile.photo" }) }
    val label = t("status.archive.tile", "what" to what, "date" to Fmt.dateTime(u.at))
    Box(modifier.fillMaxWidth().aspectRatio(9f / 16f).press(scaleTo = 0.97f, onClick = onOpen).clip(RoundedCornerShape(14.dp)).background(Color(0xFF12110F)).semantics(mergeDescendants = true) { contentDescription = label }) {
        UpdateThumb(u, maxSide = 420)
        if (u.kind == "video") Box(Modifier.align(Alignment.Center).size(34.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
            Icon(Lucide.play, Color.White, size = 15.dp, stroke = 2f, filled = true, modifier = Modifier.offset(x = 1.dp))
        }
        Box(Modifier.padding(6.dp).widthIn(min = 28.dp).clip(RoundedCornerShape(9.dp)).background(Color.Black.copy(alpha = 0.45f)).padding(horizontal = 6.dp, vertical = 2.dp), contentAlignment = Alignment.Center) {
            Txt(day, P.type.caption.copy(fontSize = 13.sp, lineHeight = 16.sp), color = Color.White, weight = FontWeight.SemiBold)
        }
        if (u.audience == "close") Box(Modifier.align(Alignment.TopEnd).padding(6.dp)) { CloseMark(18.dp) }
    }
}

/** One kept update at a time, full screen; a swipe goes to the next. Share again and Delete at the foot. */
@Composable
fun ArchivedUpdateScreen(nav: Navigator, id: String) {
    val repo = ParleyApp.instance.repo
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    // The list as it was opened, less what is deleted here, so one kept meanwhile doesn't move the page under a finger.
    val items = remember { mutableStateListOf<StatusView>().apply { addAll(runCatching { repo.engine.archiveList() }.getOrDefault(emptyList())) } }
    if (items.isEmpty()) { LaunchedEffect(Unit) { nav.pop() }; return }
    val pager = rememberPagerState(initialPage = items.indexOfFirst { it.id == id }.coerceAtLeast(0)) { items.size }
    val u = items[pager.currentPage.coerceIn(0, items.lastIndex)]
    val coloured = u.kind == "text" || u.kind == "voice"
    val light = coloured && isLightStatus(u.bg)
    val ink = if (light) INK_DARK else Color.White
    var muted by remember { mutableStateOf(false) }
    var playing by remember(u.id) { mutableStateOf(false) }
    val sound = if (u.kind == "voice") rememberStatusSound(u.id, u.src, 0.0, playing, false) else null
    LaunchedEffect(sound?.ended) { if (sound?.ended == true) { playing = false; sound.player.seekTo(0); sound.ended = false } }
    val again: () -> Unit = {
        when (u.kind) {
            "text" -> {
                val m = runCatching { JSONObject(u.meta) }.getOrNull()
                TextDraft.keep(context, u.text, u.bg, m?.optString("font").orEmpty().ifEmpty { "sans" }, m?.optString("ink")?.takeIf { it.startsWith("#") })
                nav.swap(Route.NewTextStatus)
            }
            "photo", "video" -> {
                val f = repo.engine.archiveFile(u.id)
                if (f.isEmpty()) Toasts.show(t("status.archive.gone"))
                else { val at = android.net.Uri.fromFile(java.io.File(f)).toString(); nav.swap(if (u.kind == "photo") Route.NewPhotoStatus(at) else Route.NewVideoStatus(at)) }
            }
            else -> scope.launch {
                val m = JSONObject(u.meta)
                val sent = withContext(Dispatchers.IO) { runCatching { repo.engine.postStatus("voice", "", u.bg, repo.engine.media(u.src), "audio/mp4", JSONObject().put("duration", m.optDouble("duration", 0.0)).put("wave", m.optJSONArray("wave") ?: JSONArray()).toString()) }.isSuccess }
                if (sent) nav.pop() else Toasts.show(t("errors.media.uploadFailed"))
            }
        }
    }
    val delete = {
        Confirm.show(t("status.archive.deleteTitle"), t("status.archive.deleteBody"), t("common.delete"), danger = true) {
            repo.engine.archiveRemove(listOf(u.id)); items.removeAll { it.id == u.id }
        }
    }
    val behind = rememberGlassSource(Color.Black)
    Box(Modifier.fillMaxSize().background(Color.Black)) {
        HorizontalPager(pager, Modifier.fillMaxSize().then(if (u.kind == "video") Modifier else Modifier.glassSource(behind)), key = { items.getOrNull(it)?.id ?: it }) { page ->
            val one = items.getOrNull(page) ?: return@HorizontalPager
            BoxWithConstraints(Modifier.fillMaxSize().then(if (one.kind == "text" || one.kind == "voice") Modifier.background(wash(one.bg)) else Modifier)) {
                val meta = remember(one.meta) { runCatching { JSONObject(one.meta) }.getOrNull() ?: JSONObject() }
                val here = page == pager.settledPage
                if (one.kind == "voice") VoiceStoryBody(waveOf(meta.optJSONArray("wave")), meta.optDouble("duration", 0.0), isLightStatus(one.bg), moving = here && playing) { if (here) sound?.position() ?: 0.0 else 0.0 }
                else StatusBody(one, paused = !here, started = here, muted = muted, onStart = {})
                if (one.kind == "text") DecorView(meta.optJSONArray("decor"), maxWidth.value, maxHeight.value)
            }
        }
        if (!coloured) {
            Box(Modifier.fillMaxWidth().height(120.dp).background(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.55f), Color.Transparent))))
            Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(224.dp).background(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.75f)))))
        }
        GlassOver(if (u.kind == "video") null else behind) {
            Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 16.dp, end = 12.dp, top = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Column(Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Txt(t("status.archive.title"), P.type.headline.copy(fontSize = 15.sp, lineHeight = 18.75.sp), color = ink, weight = FontWeight.SemiBold)
                        if (u.audience == "close") CloseMark(16.dp)
                    }
                    Txt(Fmt.dateTime(u.at), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 15.6.sp), color = ink.copy(alpha = 0.85f), modifier = Modifier.padding(top = 2.dp))
                }
                if (u.kind == "video") CircleButton(if (muted) Lucide.volumeX else Lucide.volume2, t(if (muted) "status.story.unmute" else "status.story.mute"), dark = !light) { muted = !muted }
                if (u.kind == "voice") CircleButton(if (playing) Lucide.pause else Lucide.play, t(if (playing) "status.voice.pause" else "status.voice.play"), dark = !light) { playing = !playing }
                CircleButton(Lucide.x, t("common.close"), dark = !light) { nav.pop() }
            }
            Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().navigationBarsPadding().padding(start = 12.dp, end = 12.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                if (u.kind != "text" && u.caption.isNotEmpty()) Txt(u.caption, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), color = Color.White, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp))
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        Modifier.weight(1f).height(48.dp).press(scaleTo = 0.96f, onClick = again).metal(if (light) app.parley.android.ui.theme.Light else Stage, CircleShape).padding(horizontal = 20.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                    ) {
                        val on = if (light) Color.White else INK_DARK
                        Icon(Lucide.repeat2, on, size = 18.dp, stroke = 2f)
                        Txt(t("status.archive.shareAgain"), P.type.bodyMedium.copy(fontSize = 15.sp), color = on, weight = FontWeight.SemiBold, maxLines = 1)
                    }
                    CircleButton(Lucide.trash2, t("status.archive.delete"), dark = !light, onClick = delete)
                }
            }
        }
    }
}
