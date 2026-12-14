package app.parley.android.ui

import app.parley.android.ui.components.glass
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import app.parley.android.ui.calls.CallsScreen
import app.parley.android.ui.chats.ChatsScreen
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.connect.ConnectScreen
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.settings.SettingsScreen
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import app.parley.android.ui.updates.UpdatesScreen

enum class Tab(val label: String, val icon: LineIcon) {
    Chats("Chats", Lucide.messageCircle),
    Updates("Updates", Glyphs.updates),
    Connect("Connect", Glyphs.connect),
    Calls("Calls", Lucide.phone),
    Settings("Settings", Lucide.settings),
}

/** Space the floating tab bar takes at the foot of a tab's list, so its last row can scroll clear of it. */
val TabBarClearance = 96.dp

/**
 * The five tabs. Every tab opened once stays composed (only the open one is placed and drawn), so switching is instant and each
 * keeps its scroll position, with no work on the switch but a draw.
 */
/** A tab another screen asks for (Settings' Connect row opens the Connect tab). */
object Tabs {
    var asked by mutableStateOf<Tab?>(null)
}

@Composable
fun MainScreen(nav: Navigator) {
    var tab by rememberSaveable { mutableStateOf(Tab.Chats) }
    val opened = remember { mutableStateListOf(Tab.Chats) }
    androidx.compose.runtime.LaunchedEffect(Tabs.asked) {
        Tabs.asked?.let { if (it !in opened) opened.add(it); tab = it; Tabs.asked = null }
    }
    val holder = rememberSaveableStateHolder()
    Box(Modifier.fillMaxSize()) {
        for (t in opened) {
            key(t) {
                val on = t == tab
                Box(
                    Modifier
                        .fillMaxSize()
                        .layout { m, c ->
                            val p = m.measure(c)
                            layout(p.width, p.height) { if (on) p.place(0, 0) }
                        },
                ) {
                    holder.SaveableStateProvider(t.name) {
                        when (t) {
                            Tab.Chats -> ChatsScreen(nav)
                            Tab.Updates -> UpdatesScreen(nav)
                            Tab.Connect -> ConnectScreen(nav)
                            Tab.Calls -> CallsScreen(nav)
                            Tab.Settings -> SettingsScreen(nav)
                        }
                    }
                }
            }
        }
        TabBar(tab, Modifier.align(Alignment.BottomCenter)) {
            if (it !in opened) opened.add(it)
            tab = it
        }
    }
}

/** The floating bar of tabs: a rounded card of its own, no band behind it. The open tab sits in a pill that slides across. */
@Composable
private fun TabBar(current: Tab, modifier: Modifier, onPick: (Tab) -> Unit) {
    val c = P.colors
    var width by remember { mutableStateOf(0) }
    val density = LocalDensity.current
    val slot = with(density) { (width / Tab.entries.size).toDp() }
    val pillX by animateDpAsState(slot * current.ordinal, Motion.snappy.let { androidx.compose.animation.core.spring(dampingRatio = 0.8f, stiffness = 600f) }, label = "pill")
    Box(
        modifier
            .navigationBarsPadding()
            .padding(horizontal = 12.dp, vertical = 6.dp)
            .fillMaxWidth()
            .height(68.dp)
            // The website's tab bar: glass (a touch see-through) with its fine line and soft shadow, 28 round.
            .glass(c, RoundedCornerShape(28.dp), floating = true)
            .background(c.card.copy(alpha = 0.6f))
            .onSizeChanged { width = it.width },
    ) {
        if (width > 0) {
            Box(
                Modifier
                    .offset(x = pillX)
                    .width(slot)
                    .fillMaxHeight()
                    .padding(horizontal = 6.dp, vertical = 7.dp)
                    .clip(CircleShape)
                    .background(c.foreground.copy(alpha = 0.09f)),
            )
        }
        Row(Modifier.fillMaxSize(), horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
            for (t in Tab.entries) {
                val on = t == current
                val pop by animateFloatAsState(if (on) 1f else 0.94f, Motion.press, label = "pop")
                Column(
                    Modifier
                        .weight(1f)
                        .fillMaxHeight()
                        .press(scaleTo = 0.9f, haptic = true) { onPick(t) },
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                ) {
                    Icon(t.icon, if (on) c.foreground else c.mutedForeground, Modifier.graphicsLayer { scaleX = pop; scaleY = pop }, size = 22.dp, stroke = 1.7f, filled = on && (t == Tab.Chats || t == Tab.Calls))
                    Spacer(Modifier.height(4.dp))
                    Txt(t.label, P.type.tab, color = if (on) c.foreground else c.mutedForeground)
                }
            }
        }
    }
}
