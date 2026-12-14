package app.parley.android.ui

import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.foundation.layout.widthIn
import androidx.compose.ui.draw.dropShadow
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.sp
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
import androidx.compose.foundation.layout.ime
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

enum class Tab(val key: String, val icon: LineIcon) {
    Chats("chats.nav.chats", Lucide.messageCircle),
    Updates("chats.nav.updates", Glyphs.updates),
    Connect("chats.nav.people", Glyphs.connect),
    Calls("chats.nav.calls", Glyphs.phone),
    Settings("chats.nav.settings", Lucide.settings);

    val label: String get() = app.parley.android.data.t(key)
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
    /** The tab showing, kept here so coming back from a page (Settings → Account → Back) lands on the tab it was opened from. */
    var current by mutableStateOf(Tab.Chats)
    val opened = androidx.compose.runtime.mutableStateListOf(Tab.Chats)
}

@Composable
fun MainScreen(nav: Navigator) {
    var tab by Tabs::current
    val opened = Tabs.opened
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
        // globals.css html[data-typing]: while the keyboard is up, the tab bar steps down out of the way rather than riding on it.
        val typing = androidx.compose.foundation.layout.WindowInsets.ime.getBottom(androidx.compose.ui.platform.LocalDensity.current) > 0
        val away by androidx.compose.animation.core.animateFloatAsState(if (typing) 1f else 0f, androidx.compose.animation.core.tween(280, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)), label = "bar-away")
        TabBar(tab, Modifier.align(Alignment.BottomCenter).graphicsLayer { translationY = away * (size.height + 16.dp.toPx()) }) {
            if (it !in opened) opened.add(it)
            tab = it
        }
    }
}

/**
 * The phone's tab bar (shell.tsx TabBarView): strong glass, 28 round, 6 inside it and 12 from the sides and 10 above the
 * phone's own bar; each tab 54 high, its icon (22, at 1.7) over its name (11, at 500) 2 apart. The open tab is the lens's:
 * a soft ink pill that slides across, the icon there in its solid form. Chats carries the unread count.
 */
@Composable
private fun TabBar(current: Tab, modifier: Modifier, onPick: (Tab) -> Unit) {
    val c = P.colors
    val repo = app.parley.android.ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val unread = chats.count { it.unread > 0 && !it.locked && it.screen.isEmpty() && !(it.mutedUntil == -1L || it.mutedUntil > System.currentTimeMillis()) }
    var width by remember { mutableStateOf(0) }
    val density = LocalDensity.current
    val cell = with(density) { ((width - 12.dp.roundToPx()).coerceAtLeast(0) / Tab.entries.size).toDp() }
    val lensX by animateDpAsState(cell * current.ordinal, androidx.compose.animation.core.spring(dampingRatio = 40f / (2f * kotlin.math.sqrt(620f)), stiffness = 620f), label = "lens")
    Box(modifier.fillMaxWidth().navigationBarsPadding().padding(start = 12.dp, end = 12.dp, bottom = 10.dp), contentAlignment = Alignment.BottomCenter) {
        Box(
            Modifier
                .widthIn(max = 400.dp)
                .fillMaxWidth()
                .height(66.dp)
                .dropShadow(RoundedCornerShape(28.dp), androidx.compose.ui.graphics.shadow.Shadow(radius = 44.dp, spread = (-18).dp, color = Color.Black.copy(alpha = 0.5f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 18.dp)))
                .clip(RoundedCornerShape(28.dp))
                .background(if (c.dark) Color(0xE624221E) else Color(0xE0FBF8F2))
                .border(1.dp, c.glassLine, RoundedCornerShape(28.dp))
                .onSizeChanged { width = it.width }
                .padding(6.dp),
        ) {
            if (width > 0) Box(Modifier.offset(x = lensX).width(cell).fillMaxHeight().clip(CircleShape).background(c.foreground.copy(alpha = 0.09f)))
            Row(Modifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically) {
                for (t in Tab.entries) {
                    val on = t == current
                    Column(
                        Modifier.weight(1f).height(54.dp).clickable(interactionSource = null, indication = null) { onPick(t) }
                            .semantics { contentDescription = if (t == Tab.Chats && unread > 0) app.parley.android.data.t("chats.nav.badgeChats", "count" to unread).let { w -> if (w.startsWith("chats.")) t.label else w } else t.label },
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically),
                    ) {
                        Box {
                            TabIcon(t, on, if (on) c.foreground else c.mutedForeground)
                            if (t == Tab.Chats && unread > 0) Box(
                                Modifier.align(Alignment.TopEnd).offset(x = 10.dp, y = (-6).dp).border(2.dp, c.background, CircleShape).padding(2.dp)
                                    .height(17.dp).widthIn(min = 17.dp).clip(CircleShape).background(c.badge).padding(horizontal = 4.dp),
                                contentAlignment = Alignment.Center,
                            ) { Txt(if (unread > 99) "99+" else app.parley.android.data.Fmt.number(unread), P.type.tab.copy(fontSize = 10.sp, lineHeight = 17.sp), color = c.badgeText, weight = androidx.compose.ui.text.font.FontWeight.Bold) }
                        }
                        Txt(t.label, P.type.tab.copy(lineHeight = 13.75.sp), color = if (on) c.foreground else c.mutedForeground, maxLines = 1)
                    }
                }
            }
        }
    }
}

/** A tab's icon: the outline at 1.7, or in the open tab its solid form (shell.tsx TabIcon). */
@Composable
private fun TabIcon(t: Tab, on: Boolean, tint: Color) {
    val s = 22.dp
    when (t) {
        Tab.Chats -> Icon(Lucide.messageCircle, tint, size = s, stroke = if (on) 2f else 1.7f, filled = on)
        Tab.Updates -> Box {
            Icon(Glyphs.updatesRing, tint, size = s, stroke = if (on) 2.3f else 1.7f)
            Icon(Glyphs.updatesPerson, tint, size = s, stroke = if (on) 2.3f else 1.7f, filled = true)
        }
        Tab.Connect -> Box {
            Icon(Glyphs.connectHand, tint, size = s, stroke = if (on) 2.3f else 1.7f)
            Icon(Glyphs.connectSwish, tint, size = s, stroke = if (on) 2.3f else 1.7f)
        }
        Tab.Calls -> Icon(Glyphs.phone, tint, size = s, stroke = if (on) 2f else 1.7f, filled = on)
        Tab.Settings -> if (on) Icon(Glyphs.gearSolid, tint, size = s, stroke = 1f, filled = true) else Icon(Lucide.settings, tint, size = s, stroke = 1.7f)
    }
}
