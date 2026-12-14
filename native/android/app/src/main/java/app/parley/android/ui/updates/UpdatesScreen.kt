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
    TitledList(
        "Updates",
        bottom = TabBarClearance,
        actions = {
            CircleButton(Lucide.pencil, "Write an update") { nav.push(Route.NewTextStatus) }
            CircleButton(Lucide.camera, "Share a photo or video") { pickPhoto() }
        },
    ) {
        item(key = "mine") {
            Card(Modifier.padding(horizontal = 16.dp, vertical = 6.dp)) {
                Row(Modifier.fillMaxWidth().press(scaleTo = 0.98f, enabled = mine != null) { mine?.let { nav.push(Route.Status(it.userId)) } }.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Ring(if (mine != null) 1 else 0, mine?.count ?: 0) { Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 58.dp) }
                    Spacer(Modifier.width(14.dp))
                    Column(Modifier.weight(1f)) {
                        Txt("My updates", P.type.headline)
                        Spacer(Modifier.height(2.dp))
                        Txt(if (mine != null) "${mine.count} shared, ${When.short(mine.latestAt)}" else "Share a photo, a video or a few words for a day", P.type.subhead, color = P.colors.mutedForeground, maxLines = 2)
                    }
                    CircleButton(Lucide.plus, "Add an update", size = 40.dp) {
                        app.parley.android.ui.components.Overlays.show {
                            app.parley.android.ui.components.ActionSheet(
                                null,
                                listOf(
                                    app.parley.android.ui.components.SheetAction("Write an update", Lucide.pencil) { nav.push(Route.NewTextStatus) },
                                    app.parley.android.ui.components.SheetAction("Share a photo or video", Lucide.image) { pickPhoto() },
                                ),
                            ) { app.parley.android.ui.components.Overlays.close() }
                        }
                    }
                }
            }
        }
        if (others.isEmpty()) {
            item(key = "none") { Txt("No updates from your contacts yet", P.type.subhead, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 12.dp)) }
        } else {
            val fresh = others.filter { it.unseen > 0 }
            val seen = others.filter { it.unseen == 0 }
            if (fresh.isNotEmpty()) {
                item(key = "recent") { SectionLabel("Recent") }
                items(fresh, key = { "f:" + it.userId }) { p -> PersonUpdates(p) { nav.push(Route.Status(p.userId)) } }
            }
            if (seen.isNotEmpty()) {
                item(key = "viewed") { SectionLabel("Viewed") }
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
