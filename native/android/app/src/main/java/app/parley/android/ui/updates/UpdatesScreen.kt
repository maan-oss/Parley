package app.parley.android.ui.updates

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
import androidx.compose.ui.draw.dropShadow
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.draw.clip
import androidx.compose.foundation.background
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import app.parley.android.ui.components.glass
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role

@Composable
fun UpdatesScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val me by repo.me.collectAsStateWithLifecycle()
    // The status list changes with the same syncs that change the chat list.
    val people = remember(chats) { repo.engine.statusPeople() }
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
    val context = androidx.compose.ui.platform.LocalContext.current
    val pick = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            val video = context.contentResolver.getType(uri)?.startsWith("video/") == true
            nav.push(if (video) Route.NewVideoStatus(uri.toString()) else Route.NewPhotoStatus(uri.toString()))
        }
    }
    val pickPhoto = { pick.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageAndVideo)) }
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
                    .dropShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 0.dp, color = Color(0x0F1F1D1A), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
                    .dropShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 24.dp, spread = (-16).dp, color = Color(0x591F1D1A), offset = androidx.compose.ui.unit.DpOffset(0.dp, 8.dp)))
                    .clip(shape).background(c.card),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    Modifier.weight(1f).press(scaleTo = 0.99f) { if (mine != null) nav.push(Route.Status(mine.userId)) else nav.push(Route.NewTextStatus) }.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    // StoryRing (grow): the ring's room is kept round the picture whether or not there is a ring.
                    Box(Modifier.padding(3.5.dp)) { Ring(if (mine != null) 1 else 0, mine?.count ?: 0) { Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 56.dp) } }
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
        if (others.isEmpty()) {
            // A quiet line rather than an empty screen's picture: the page has your card and channels on it.
            item(key = "none") { Txt(t("status.empty.title"), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 18.6.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 16.dp)) }
        } else {
            val fresh = others.filter { it.unseen > 0 }
            val seen = others.filter { it.unseen == 0 }
            if (fresh.isNotEmpty()) {
                item(key = "recent") { SectionLabel(t("status.recent")) }
                items(fresh, key = { "f:" + it.userId }) { p -> PersonUpdates(p) { nav.push(Route.Status(p.userId)) } }
            }
            if (seen.isNotEmpty()) {
                item(key = "viewed") { SectionLabel(t("status.viewed")) }
                items(seen, key = { "s:" + it.userId }) { p -> PersonUpdates(p) { nav.push(Route.Status(p.userId)) } }
            }
        }
        channelsSection(nav, channels)
    }
}

@Composable
private fun PersonUpdates(p: StatusPerson, onClick: () -> Unit) {
    Row(Modifier.fillMaxWidth().press(scaleTo = 0.98f, onClick = onClick).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Ring(if (p.unseen > 0) 2 else 1, p.count) { Avatar(p.name, p.hue, p.photo, 52.dp) }
        Spacer(Modifier.width(14.dp))
        Column(Modifier.weight(1f)) {
            Txt(p.name, P.type.headline, maxLines = 1)
            Txt(When.short(p.latestAt), P.type.subhead, color = P.colors.mutedForeground)
        }
    }
}

/** The ring around someone with updates: split into one arc per update, bright while some are unseen. */
@Composable
private fun Ring(state: Int, count: Int, content: @Composable () -> Unit) {
    val c = P.colors
    val color = when (state) {
        2 -> c.online
        1 -> c.mutedForeground.copy(alpha = 0.5f)
        else -> c.border
    }
    Box(contentAlignment = Alignment.Center) {
        content()
        if (state > 0 && count > 0) {
            Canvas(Modifier.size(64.dp)) {
                val n = count.coerceIn(1, 30)
                val gap = if (n == 1) 0f else 6f
                val sweep = 360f / n - gap
                for (k in 0 until n) drawArc(color, -90f + k * (sweep + gap) + gap / 2, sweep, false, style = Stroke(width = 2.4.dp.toPx()))
            }
        }
    }
}
