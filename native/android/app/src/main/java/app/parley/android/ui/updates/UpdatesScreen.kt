package app.parley.android.ui.updates

import app.parley.android.ui.remembered
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.asImageBitmap
import kotlinx.coroutines.launch
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.items
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.lifecycle.repeatOnLifecycle
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.TabBarClearance
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Card
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.TitledList
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import uniffi.parley_core.StatusPerson
import app.parley.android.data.t
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.softShadow
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.draw.clip
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import app.parley.android.ui.components.glass
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role

@Composable
fun UpdatesScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val me by repo.me.collectAsStateWithLifecycle()
    // The status list changes with the same syncs that change the chat list.
    val people = app.parley.android.ui.rememberRead(chats, StatusSeen.tick) { repo.engine.statusPeople() }
    val mine = people.firstOrNull { it.mine }
    // Channels: read again each time the tab shows (they aren't in the sync).
    var channels by remember { mutableStateOf<org.json.JSONObject?>(null) }
    val lifecycle = androidx.lifecycle.compose.LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(Unit) {
        lifecycle.repeatOnLifecycle(androidx.lifecycle.Lifecycle.State.RESUMED) {
            repo.action("channelOverview", "[]")?.optJSONObject("overview")?.let { channels = it }
        }
    }
    val others = people.filter { !it.mine }
    // updates.tsx muted: the people whose updates are folded away under Muted updates (their rows dimmed, no thumb).
    var mutedTick by remember { mutableStateOf(0) }
    val muted = remember(chats, mutedTick) { runCatching { org.json.JSONArray(repo.engine.single("mutedUpdates")) }.getOrNull()?.let { a -> (0 until a.length()).map { a.optString(it) }.toSet() } ?: emptySet() }
    MutedTick.bump = { mutedTick++ }
    val myLatest by androidx.compose.runtime.produceState<uniffi.parley_core.StatusView?>(null, mine?.latestAt) { value = mine?.let { m -> repo.engine.statusesOf(m.userId).maxByOrNull { it.at } } }
    val context = androidx.compose.ui.platform.LocalContext.current
    val pick = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            val video = context.contentResolver.getType(uri)?.startsWith("video/") == true
            nav.push(if (video) Route.NewVideoStatus(uri.toString()) else Route.NewPhotoStatus(uri.toString()))
        }
    }
    // updates.tsx choose: one picker for photos and videos; two or more photos picked together make a collage.
    val pickMany = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickMultipleVisualMedia(6)) { uris ->
        val photos = uris.filter { context.contentResolver.getType(it)?.startsWith("image/") == true }
        when {
            photos.size >= 2 -> nav.push(Route.NewCollage(photos.map { it.toString() }))
            uris.isNotEmpty() -> {
                val first = uris.first()
                val video = context.contentResolver.getType(first)?.startsWith("video/") == true
                nav.push(if (video) Route.NewVideoStatus(first.toString()) else Route.NewPhotoStatus(first.toString()))
            }
        }
    }
    val pickPhoto = { pickMany.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageAndVideo)) }
    // The composer's Photo and Video open these pickers (status-composer.tsx ModeBar).
    UpdatesPick.photo = { pickMany.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageOnly)) }
    UpdatesPick.video = { pick.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.VideoOnly)) }
    var moreAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    // updates.tsx: … (who sees your updates, a new channel) and, at the far end, the camera for a photo or video update.
    TitledList(
        t("chats.nav.updates"),
        bottom = TabBarClearance,
        actions = {
            CircleButton(Lucide.ellipsis, t("common.more"), Modifier.boundsInto { moreAt = it }) {
                app.parley.android.ui.components.Menus.show(
                    app.parley.android.ui.components.MenuSpec(
                        listOf(
                            app.parley.android.ui.components.MenuItem("privacy", t("status.privacyButton"), Lucide.lock) { nav.push(Route.Privacy) },
                            app.parley.android.ui.components.MenuItem("channel", t("channels.create.title"), Lucide.plus) { nav.push(Route.NewChannel) },
                        ),
                        anchor = moreAt,
                    ),
                )
            }
            CircleButton(Lucide.camera, t("status.compose.photoOrVideo")) { pickPhoto() }
        },
    ) {
        // MyStatusCard: rounded 24 on the card colour with its soft shadow; the picture at 56, "My updates" at 16, the line
        // under it at 13; the + (a glass key) writes one. A tap on the card opens yours, or writes one when there are none.
        item(key = "mine") {
            val c = P.colors
            val shape = RoundedCornerShape(24.dp)
            Row(
                Modifier.padding(horizontal = 16.dp).fillMaxWidth()
                    .softShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 0.dp, color = Color(0x0F1F1D1A), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
                    .softShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 24.dp, spread = (-16).dp, color = Color(0x591F1D1A), offset = androidx.compose.ui.unit.DpOffset(0.dp, 8.dp)))
                    .clip(shape).background(c.card),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    Modifier.weight(1f).press(scaleTo = 0.99f) { if (mine != null) nav.push(Route.Status(mine.userId)) else nav.push(Route.NewTextStatus) }.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    // StoryRing (grow): the ring's room is kept round the picture whether or not there is a ring.
                    StoryRing(if (mine != null) "live" else "none", mine?.close == true, List(mine?.count ?: 0) { false }) {
                        val latest = myLatest
                        if (latest != null) Box(Modifier.size(56.dp).clip(androidx.compose.foundation.shape.CircleShape)) { UpdateThumb(latest) }
                        else Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 56.dp)
                    }
                    Spacer(Modifier.width(14.dp))
                    Column(Modifier.weight(1f)) {
                        Txt(t("status.mine.title"), P.type.headline.copy(fontSize = 16.sp, lineHeight = 24.sp, letterSpacing = 0.sp), weight = FontWeight.SemiBold)
                        Txt(
                            if (mine != null) t("status.mine.summary", "count" to mine.count, "time" to When.short(mine.latestAt)) else t("status.mine.addHint"),
                            P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, maxLines = 2,
                        )
                    }
                }
                // A glass key (IconButton tone="glass"), 12 in from the card's end.
                Box(
                    Modifier.padding(end = 12.dp).size(40.dp).glass(c, androidx.compose.foundation.shape.CircleShape)
                        .semantics { contentDescription = t("status.mine.addMore"); role = androidx.compose.ui.semantics.Role.Button }
                        .press(scaleTo = 0.92f) { nav.push(Route.NewTextStatus) },
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.plus, c.foreground, size = 20.dp, stroke = 1.8f) }
            }
        }
        // updates.tsx: Recent updates, then Viewed updates (folds away, open at first), then Muted updates (folded), each a card
        // of rows: the ring in pieces round the picture, the name, when, and the latest update small at the end.
        val recent = others.filter { it.userId !in muted && it.unseen > 0 }
        val seen = others.filter { it.userId !in muted && it.unseen == 0 }
        val quiet = others.filter { it.userId in muted }
        if (others.isEmpty()) {
            // A quiet line rather than an empty screen's picture: the page has your card and channels on it.
            item(key = "none") { Txt(t("status.empty.title"), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 18.6.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 4.dp)) }
        }
        if (recent.isNotEmpty()) item(key = "recent") {
            Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 24.dp)) {
                Txt(t("status.recent"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 16.dp, end = 16.dp, bottom = 8.dp))
                PeopleCard(recent, "recent", muted, nav)
            }
        }
        if (seen.isNotEmpty()) item(key = "seen") {
            var open by remember { mutableStateOf(true) }
            Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 24.dp)) {
                Fold(t("status.viewed"), seen.size, open) { open = !open }
                androidx.compose.animation.AnimatedVisibility(open, enter = androidx.compose.animation.expandVertically() + androidx.compose.animation.fadeIn(), exit = androidx.compose.animation.shrinkVertically() + androidx.compose.animation.fadeOut()) { PeopleCard(seen, "seen", muted, nav) }
            }
        }
        if (quiet.isNotEmpty()) item(key = "quiet") {
            var open by remember { mutableStateOf(false) }
            Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 24.dp)) {
                Fold(t("status.muted"), quiet.size, open) { open = !open }
                androidx.compose.animation.AnimatedVisibility(open, enter = androidx.compose.animation.expandVertically() + androidx.compose.animation.fadeIn(), exit = androidx.compose.animation.shrinkVertically() + androidx.compose.animation.fadeOut()) { PeopleCard(quiet, "quiet", muted, nav) }
            }
        }
        channelsSection(nav, channels)
    }
}

/** A fold's head (updates.tsx fold): the section's name, how many while folded, and the chevron turning. */
@Composable
private fun Fold(label: String, count: Int, open: Boolean, onToggle: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).press(scaleTo = 0.99f, onClick = onToggle).padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Txt(label, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
        if (!open) Txt(count.toString(), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.Medium)
        val turn by androidx.compose.animation.core.animateFloatAsState(if (open) 180f else 0f, androidx.compose.animation.core.tween(300), label = "fold")
        Icon(Lucide.chevronDown, c.mutedForeground, Modifier.graphicsLayer { rotationZ = turn }, size = 16.dp)
    }
}

/** The card a section's rows sit in (updates.tsx card): rounded 22 on the card colour, its two soft shadows, rules between rows. */
@Composable
private fun PeopleCard(list: List<StatusPerson>, section: String, muted: Set<String>, nav: Navigator) {
    val c = P.colors
    val shape = RoundedCornerShape(22.dp)
    Column(
        Modifier.fillMaxWidth()
            .softShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 0.dp, color = Color(0x0F1F1D1A), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
            .softShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 24.dp, spread = (-16).dp, color = Color(0x591F1D1A), offset = androidx.compose.ui.unit.DpOffset(0.dp, 8.dp)))
            .clip(shape).background(c.card),
    ) {
        list.forEachIndexed { i, p ->
            if (i > 0) Box(Modifier.fillMaxWidth().padding(start = 80.dp).height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
            PersonRow(p, section, muted.contains(p.userId), nav)
        }
    }
}

/** updates.tsx PersonRow: the ring round the picture (44), the name and when, the latest update (34 x 52) at the end; held, its menu. */
@Composable
private fun PersonRow(p: StatusPerson, section: String, isMuted: Boolean, nav: Navigator) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val quiet = section == "quiet"
    val latest by androidx.compose.runtime.produceState<uniffi.parley_core.StatusView?>(null, p.userId, p.latestAt) { value = repo.engine.statusesOf(p.userId).maxByOrNull { it.at } }
    val menu = {
        val first = p.name.substringBefore(' ').ifEmpty { p.name }
        app.parley.android.ui.components.Menus.show(
            app.parley.android.ui.components.MenuSpec(
                listOf(
                    if (isMuted) app.parley.android.ui.components.MenuItem("unmute", t("status.unmute"), Lucide.bell) { setMuted(p, false) }
                    else app.parley.android.ui.components.MenuItem("mute", t("status.mute"), Lucide.bellOff) { setMuted(p, true) },
                    app.parley.android.ui.components.MenuItem("message", t("status.story.message", "name" to first), Lucide.messageCircle) { messageFrom(nav, p.userId) },
                ),
                title = p.name,
                // Held on a phone: their newest update lifts over the page, with who it is, above the menu.
                preview = { HeldUpdate(p, latest) },
            ),
        )
    }
    Row(
        Modifier.fillMaxWidth().heightIn(min = 68.dp)
            .pointerInput(p.userId) { detectTapGestures(onLongPress = { menu() }, onTap = { nav.push(Route.Status(p.userId)) }) }
            .padding(start = 14.dp, end = 18.dp, top = 10.dp, bottom = 10.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(Modifier.graphicsLayer { alpha = if (quiet) 0.6f else 1f }) {
            StoryRing(if (section == "recent") "live" else if (section == "seen") "seen" else "none", p.close, if (quiet) emptyList() else p.pieces.map { it == '1' }) { Avatar(p.name, p.hue, p.photo, 44.dp) }
        }
        Column(Modifier.weight(1f).graphicsLayer { alpha = if (quiet) 0.7f else 1f; compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha }) {
            Txt(p.name, P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 19.4.sp, letterSpacing = (-0.155).sp), weight = FontWeight.SemiBold, maxLines = 1)
            Txt(statusTime(p.latestAt), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 2.dp))
        }
        if (!quiet) Box(
            Modifier.size(34.dp, 52.dp).clearAndSetSemantics {}.graphicsLayer { alpha = if (section == "seen") 0.8f else 1f }
                .softShadow(RoundedCornerShape(9.dp), androidx.compose.ui.graphics.shadow.Shadow(radius = 2.dp, color = Color(0x1F000000), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
                .clip(RoundedCornerShape(9.dp)).background(Color(0xFF12110F)),
        ) { latest?.let { UpdateThumb(it) } }
    }
}

/** Read Muted updates again once a hold menu changes it (the list isn't in the sync's chat list). */
private object MutedTick { var bump: () -> Unit = {} }

/** updates.tsx menu preview: the newest update at 9:16, as tall as 46% of the screen up to 380, its picture and name at the foot. */
@Composable
private fun HeldUpdate(p: StatusPerson, latest: uniffi.parley_core.StatusView?) {
    val h = minOf(androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp * 0.46f, 380f).dp
    val shape = RoundedCornerShape(24.dp)
    Box(
        Modifier.height(h).width(h * 9f / 16f)
            .softShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 70.dp, spread = (-26).dp, color = Color(0xB3000000), offset = androidx.compose.ui.unit.DpOffset(0.dp, 30.dp)))
            .clip(shape).background(Color(0xFF12110F)),
    ) {
        latest?.let { UpdateThumb(it, maxSide = 900) }
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(112.dp).background(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.75f)))))
        Row(Modifier.align(Alignment.BottomStart).fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Avatar(p.name, p.hue, p.photo, 32.dp)
            Txt(p.name, P.type.headline.copy(fontSize = 15.sp, lineHeight = 22.5.sp, shadow = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.5f), Offset(0f, 1f), 3f)), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
        }
        Box(Modifier.matchParentSize().border(1.dp, Color.White.copy(alpha = 0.1f), shape))
    }
}

private fun setMuted(p: StatusPerson, value: Boolean) {
    val repo = ParleyApp.instance.repo
    repo.scope.launch { runCatching { repo.engine.act(org.json.JSONObject().put("type", "muteUpdates").put("userId", p.userId).put("value", value).toString()) }; MutedTick.bump() }
    app.parley.android.ui.components.Toasts.show(t(if (value) "status.mutedToast" else "status.unmutedToast", "name" to p.name.substringBefore(' ')))
}

private fun messageFrom(nav: Navigator, userId: String) {
    val repo = ParleyApp.instance.repo
    repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == userId }?.let { return nav.toThread(it.id) }
    repo.scope.launch { runCatching { repo.engine.openDirect(userId) }.getOrNull()?.let { nav.toThread(it) } }
}

/** status-bits.tsx useStatusTime: Just now, minutes ago, else the day and the time. */
internal fun statusTime(ts: Long): String {
    val ago = System.currentTimeMillis() - ts
    if (Math.abs(ago) < 60_000) return t("status.time.justNow")
    if (ago < 3_600_000) return android.icu.text.RelativeDateTimeFormatter.getInstance(app.parley.android.data.Fmt.javaLocale).format(Math.max(1, ago / 60_000).toDouble(), android.icu.text.RelativeDateTimeFormatter.Direction.LAST, android.icu.text.RelativeDateTimeFormatter.RelativeUnit.MINUTES)
    return t("status.time.dayAt", "day" to app.parley.android.data.Fmt.dayLabel(ts), "time" to app.parley.android.data.Fmt.clock(ts))
}

/** status-bits.tsx UpdateThumb: a text update's colour with its first words, a voice one's colour with a mic, else the picture. */
@Composable
private fun androidx.compose.foundation.layout.BoxScope.UpdateThumb(s: uniffi.parley_core.StatusView, maxSide: Int = 160) {
    val repo = ParleyApp.instance.repo
    when (s.kind) {
        "text", "voice" -> Box(Modifier.matchParentSize().background(wash(s.bg)), contentAlignment = Alignment.Center) {
            val ink = if (isLightStatus(s.bg)) Color(0xFF1D1B18) else Color.White
            if (s.kind == "voice") Icon(Lucide.mic, ink, size = 12.dp, stroke = 2f)
            else androidx.compose.foundation.layout.BoxWithConstraints(Modifier.matchParentSize(), contentAlignment = Alignment.Center) {
                // status-bits.tsx MiniWords: the words laid out as on the 360-wide card, then shrunk to the thumb.
                val k = maxWidth.value / 360f
                val cardH = (360f * maxHeight.value / maxWidth.value).dp
                Box(
                    Modifier.wrapContentSize(unbounded = true).requiredSize(360.dp, (360f * maxHeight.value / maxWidth.value).dp).graphicsLayer { scaleX = k; scaleY = k },
                    contentAlignment = Alignment.Center,
                ) {
                    val m = remember(s.meta) { runCatching { org.json.JSONObject(s.meta) }.getOrNull() }
                    StatusWords(s.text, s.bg, m?.optString("font"), m?.optString("ink")?.takeIf { it.startsWith("#") }, 360.dp, cardH, Modifier.padding(horizontal = STATUS_TEXT_INSET.dp))
                }
            }
        }
        else -> {
            val src = if (s.kind == "video") s.poster else s.src
            val bmp by androidx.compose.runtime.produceState<android.graphics.Bitmap?>(if (src.isNotEmpty()) repo.cachedPicture(src) else null, src) { if (value == null && src.isNotEmpty()) value = repo.picture(src, maxSide = maxSide) }
            bmp?.let { androidx.compose.foundation.Image(it.remembered(), null, Modifier.matchParentSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop) }
        }
    }
}

/**
 * status-strip.tsx StoryRing: the picture inside a 2.5 ring with a 2.5 gap of the page between. Live is the ink's two ends,
 * seen a faint grey, close friends green; several updates make the ring pieces, one each, oldest first from the top.
 */
@Composable
internal fun StoryRing(tone: String, close: Boolean, pieces: List<Boolean>, content: @Composable () -> Unit) {
    val c = P.colors
    val dark = c.dark
    val a = if (close) (if (dark) Color(0xFF5FD890) else Color(0xFF34C46B)) else c.fresh
    val b = if (close) (if (dark) Color(0xFF23A45A) else Color(0xFF128A43)) else c.freshInk
    val grey = c.foreground.copy(alpha = 0.22f)
    Box(
        Modifier.drawBehind {
            if (tone == "none") return@drawBehind
            val w = 2.5.dp.toPx()
            val r = size.minDimension / 2 - w / 2
            val live = Brush.linearGradient(listOf(a, b), start = Offset.Zero, end = Offset(size.width, size.height))
            if (pieces.size > 1) {
                val around = 2 * Math.PI * r
                val each = 360f / pieces.size
                val gapDeg = ((3.4.dp.toPx() + w) / around * 360f).toFloat()
                val tl = Offset(center.x - r, center.y - r)
                pieces.forEachIndexed { i, seen ->
                    val start = -90f + i * each + gapDeg / 2
                    val sweep = (each - gapDeg).coerceAtLeast(0.5f)
                    if (seen) drawArc(grey, start, sweep, false, tl, androidx.compose.ui.geometry.Size(r * 2, r * 2), style = Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round))
                    else drawArc(live, start, sweep, false, tl, androidx.compose.ui.geometry.Size(r * 2, r * 2), style = Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round))
                }
            } else if (tone == "seen") drawCircle(grey, r, style = Stroke(w))
            else drawCircle(live, r, style = Stroke(w))
        }.padding(2.5.dp),
        contentAlignment = Alignment.Center,
    ) {
        Box(Modifier.clip(androidx.compose.foundation.shape.CircleShape).background(c.background).padding(2.5.dp)) { content() }
    }
}
