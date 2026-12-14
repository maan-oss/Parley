package app.parley.android.ui.calls

import androidx.compose.ui.unit.sp
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.glass
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.TabBarClearance
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Chip
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.TitledList
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import uniffi.parley_core.CallRow

@Composable
fun CallsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val calls = remember(chats) { repo.engine.calls() }
    var missedOnly by rememberSaveable { mutableStateOf(false) }
    var query by rememberSaveable { mutableStateOf("") }
    val shown = calls.filter { (!missedOnly || it.result == "missed") && (query.isBlank() || it.name.contains(query.trim(), true)) }
    TitledList(
        "Calls",
        bottom = TabBarClearance,
        actions = {
            CircleButton(Lucide.ellipsis, "More") { app.parley.android.ui.components.Toasts.show("Coming to the native app next") }
            CircleButton(Lucide.plus, "New call") { nav.push(Route.NewChat) }
        },
    ) {
        item(key = "search") { SearchField(query, { query = it }, "Search", Modifier.padding(horizontal = 16.dp, vertical = 4.dp)) }
        item(key = "filter") {
            app.parley.android.ui.components.Segmented(listOf("all" to "All", "missed" to "Missed"), if (missedOnly) "missed" else "all", Modifier.padding(horizontal = 16.dp, vertical = 10.dp)) { missedOnly = it == "missed" }
        }
        item(key = "quick") {
            Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 10.dp), horizontalArrangement = Arrangement.SpaceEvenly) {
                Quick(Lucide.phone, "Call") { nav.push(Route.NewChat) }
                Quick(Lucide.calendarClock, "Schedule") { app.parley.android.ui.components.Toasts.show("Scheduling calls comes to the native app next") }
                Quick(Lucide.star, "Favourites") {
                    // Favourites to call, from the same list as Chats' Favourites.
                    val favs = chats.filter { it.favorite && it.kind == "direct" && it.otherId != null }
                    if (favs.isEmpty()) app.parley.android.ui.components.Toasts.show("Hold a chat in Chats and choose Add to favourites.")
                    else app.parley.android.ui.components.Overlays.show {
                        app.parley.android.ui.components.ActionSheet("Favourites", favs.map { f ->
                            app.parley.android.ui.components.SheetAction("Call ${f.name}", Lucide.phone) {
                                app.parley.android.calls.CallPermissions.ask(false) { ok -> if (ok) app.parley.android.calls.Calls.start(f.otherId!!, false) }
                            }
                        }) { app.parley.android.ui.components.Overlays.close() }
                    }
                }
            }
        }
        item(key = "link") {
            // The website's New call link card: a metal round mark and the words, on glass.
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 8.dp).height(80.dp).press(scaleTo = 0.98f) { app.parley.android.ui.components.Toasts.show("Call links come to the native app next") }
                    .glass(P.colors, androidx.compose.foundation.shape.RoundedCornerShape(24.dp)).padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(Modifier.size(48.dp).metal(P.colors, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.link, P.colors.metalText, size = 20.dp, stroke = 1.8f) }
                Spacer(Modifier.width(14.dp))
                Txt("New call link", P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 23.sp))
            }
        }
        if (shown.isEmpty()) {
            item(key = "empty") {
                app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Calls, if (missedOnly) "No missed calls" else "No calls yet", "Calls you make and receive show up here.")
            }
        }
        items(shown, key = { it.id }) { call -> CallLine(call) }
    }
}

@Composable
private fun Quick(icon: LineIcon, label: String, onClick: () -> Unit) {
    Column(Modifier.width(76.dp).press(scaleTo = 0.94f, onClick = onClick), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(60.dp).clip(CircleShape).background(P.colors.foreground.copy(alpha = 0.065f)), contentAlignment = Alignment.Center) { Icon(icon, P.colors.foreground, size = 22.dp, stroke = 1.8f) }
        Spacer(Modifier.height(4.dp))
        Txt(label, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), color = P.colors.foreground)
    }
}

@Composable
private fun CallLine(call: CallRow) {
    val c = P.colors
    val missed = call.result == "missed"
    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
        Avatar(call.name, call.hue, call.photo, 50.dp)
        Spacer(Modifier.width(13.dp))
        Column(Modifier.weight(1f)) {
            Txt(call.name, P.type.headline, color = if (missed) c.destructive else c.foreground, maxLines = 1)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(if (missed) Lucide.phoneMissed else if (call.direction == "in") Lucide.phoneIncoming else Lucide.phoneOutgoing, if (missed) c.destructive else c.mutedForeground, size = 14.dp)
                Spacer(Modifier.width(5.dp))
                Txt(When.short(call.at) + if (call.durationS > 0) ", ${call.durationS / 60}:${"%02d".format(call.durationS % 60)}" else "", P.type.subhead, color = c.mutedForeground)
            }
        }
        Box(
            Modifier.size(44.dp).press {
                val video = call.media == "video"
                app.parley.android.calls.CallPermissions.ask(video) { ok -> if (ok && call.userId.isNotEmpty()) app.parley.android.calls.Calls.start(call.userId, video) }
            },
            contentAlignment = Alignment.Center,
        ) { Icon(if (call.media == "video") Lucide.video else Lucide.phone, c.foreground, size = 21.dp) }
    }
}
