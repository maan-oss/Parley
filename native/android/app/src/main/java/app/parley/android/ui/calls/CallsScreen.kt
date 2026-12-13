package app.parley.android.ui.calls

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
            Row(Modifier.padding(horizontal = 16.dp, vertical = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Chip("All", !missedOnly) { missedOnly = false }
                Chip("Missed", missedOnly) { missedOnly = true }
            }
        }
        item(key = "quick") {
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                Quick(Lucide.phone, "Call") { nav.push(Route.NewChat) }
                Quick(Lucide.calendarClock, "Schedule") { app.parley.android.ui.components.Toasts.show("Coming to the native app next") }
                Quick(Lucide.link, "Call link") { app.parley.android.ui.components.Toasts.show("Coming to the native app next") }
                Quick(Lucide.star, "Favourites") { app.parley.android.ui.components.Toasts.show("Coming to the native app next") }
            }
        }
        if (shown.isEmpty()) {
            item(key = "empty") {
                Column(Modifier.fillMaxWidth().padding(horizontal = 40.dp, vertical = 48.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(Lucide.phone, P.colors.mutedForeground, size = 44.dp, stroke = 1.5f)
                    Spacer(Modifier.height(16.dp))
                    Txt(if (missedOnly) "No missed calls" else "No calls yet", P.type.headline)
                    Spacer(Modifier.height(6.dp))
                    Txt("Calls you make and receive show up here.", P.type.subhead, color = P.colors.mutedForeground, align = TextAlign.Center)
                }
            }
        }
        items(shown, key = { it.id }) { call -> CallLine(call) }
    }
}

@Composable
private fun Quick(icon: LineIcon, label: String, onClick: () -> Unit) {
    Column(Modifier.press(scaleTo = 0.94f, onClick = onClick), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(58.dp).clip(CircleShape).background(P.colors.muted), contentAlignment = Alignment.Center) { Icon(icon, P.colors.foreground, size = 22.dp) }
        Spacer(Modifier.height(6.dp))
        Txt(label, P.type.footnote, color = P.colors.foreground)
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
