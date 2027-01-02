package app.parley.android.ui

import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.onClick
import kotlinx.coroutines.launch
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.foundation.layout.widthIn
import app.parley.android.ui.components.softShadow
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
import app.parley.android.ui.components.liftsToasts
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.liquidGlass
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

/** The tab that was open before this one, for which side the next comes in from. */
private var lastTab = Tab.Chats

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
        Tabs.asked?.let { if (it !in opened) opened.add(it); if (nav.form != app.parley.android.ui.nav.Form.Phone) nav.toTab(tab, it); tab = it; Tabs.asked = null }
    }
    // Chat backup's start: the restore offered on a phone just signed in, and automatic backups when one is due.
    val bootContext = androidx.compose.ui.platform.LocalContext.current
    androidx.compose.runtime.LaunchedEffect(Unit) {
        kotlinx.coroutines.delay(if (app.parley.android.ParleyApp.instance.repo.justSignedIn) 1200 else 4000)
        app.parley.android.ui.settings.Backup.boot(bootContext)
        kotlinx.coroutines.delay(2000)
        app.parley.android.ui.settings.StorageLow.boot(bootContext, nav)
    }
    val holder = rememberSaveableStateHolder()
    val behind = app.parley.android.ui.components.rememberGlassSource(P.colors.background)
    Box(Modifier.fillMaxSize()) {
        // The tab showing is always among those drawn, even one never opened in this run (a tab restored, or set before
        // the screen came up): it was left out, and the page was blank under its tab bar.
        androidx.compose.runtime.LaunchedEffect(tab) { if (tab !in opened) opened.add(tab) }
        val showing = shownTabs()
        androidx.compose.runtime.LaunchedEffect(showing, tab) { if (tab !in showing) tab = Tab.Chats }
        // Both pages move together: the one left slips a little to the side and is gone early, the one opened follows it in from the
        // other side. Neither is ever taken away before the other is there, and it starts only once the new page is ready to be drawn.
        val still = app.parley.android.ui.theme.LocalReduceMotion.current
        val was = remember(tab) { lastTab.also { lastTab = tab } }
        val turn = remember(tab) { androidx.compose.animation.core.Animatable(if (was == tab || still) 1f else 0f) }
        androidx.compose.runtime.LaunchedEffect(turn) {
            if (turn.value >= 1f) return@LaunchedEffect
            // However the way in ends (cut short, or its clock held up by a busy phone), the page it opens is there, whole.
            try { kotlinx.coroutines.withTimeoutOrNull(900) { turn.animateTo(1f, androidx.compose.animation.core.tween(300, easing = Motion.Push)) } }
            finally { kotlinx.coroutines.withContext(kotlinx.coroutines.NonCancellable) { turn.snapTo(1f) } }
        }
        val way = if (tab.ordinal > was.ordinal) 1f else -1f
        // The tabs not opened yet are made ready one at a time while nothing is going on, so the first visit is as quick as the next.
        val small = remember { android.os.Build.FINGERPRINT == "robolectric" || bootContext.getSystemService(android.app.ActivityManager::class.java)?.isLowRamDevice == true }
        androidx.compose.runtime.LaunchedEffect(Unit) {
            if (small) return@LaunchedEffect
            kotlinx.coroutines.delay(2500)
            for (t in tabsNow()) if (t !in opened) { while (turn.isRunning) kotlinx.coroutines.delay(100); opened.add(t); kotlinx.coroutines.delay(600) }
        }
        Box(Modifier.fillMaxSize().glassSource(behind)) { for (t in if (tab in opened) opened.toList() else opened.toList() + tab) {
            key(t) {
                val on = t == tab
                val going = !on && t == was
                Box(
                    Modifier
                        .fillMaxSize()
                        .layout { m, c ->
                            val p = m.measure(c)
                            layout(p.width, p.height) {
                                if (on || (going && turn.value < 1f)) p.placeWithLayer(0, 0) {
                                    val k = turn.value
                                    if (k >= 1f) return@placeWithLayer
                                    compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                                    val step = 28.dp.toPx() * way
                                    if (on) { alpha = ((k - 0.18f) / 0.5f).coerceIn(0f, 1f); translationX = step * (1f - k) }
                                    else { alpha = (1f - k / 0.42f).coerceIn(0f, 1f); translationX = -step * k }
                                }
                            }
                        },
                ) {
                    androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.components.LocalTabShown provides on, app.parley.android.ui.components.LocalPageBorn provides null) { holder.SaveableStateProvider(t.name) {
                        when (t) {
                            Tab.Chats -> ChatsScreen(nav)
                            Tab.Updates -> UpdatesScreen(nav)
                            Tab.Connect -> ConnectScreen(nav)
                            Tab.Calls -> CallsScreen(nav)
                            Tab.Settings -> SettingsScreen(nav)
                        }
                    } }
                }
            }
        }
        }
        // globals.css html[data-typing]: while the keyboard is up, the tab bar steps down out of the way rather than riding on it.
        val d = androidx.compose.ui.platform.LocalDensity.current
        val ime = androidx.compose.foundation.layout.WindowInsets.ime
        // Read as a yes or no, so the keyboard sliding up doesn't compose the tabs again on each of its frames.
        val typing by remember(d) { androidx.compose.runtime.derivedStateOf { ime.getBottom(d) > 0 } }
        // Choosing chats, it steps down too: the choosing bar comes up in its place.
        val away by androidx.compose.animation.core.animateFloatAsState(if (typing || (TabBarAway.choosing && (tab == Tab.Chats || tab == Tab.Calls)) || (TabBarAway.searching && tab == Tab.Settings)) 1f else 0f, androidx.compose.animation.core.tween(280, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)), label = "bar-away")
        if (nav.form == app.parley.android.ui.nav.Form.Phone) app.parley.android.ui.components.GlassOver(behind) { app.parley.android.ui.components.AdaptiveGlass { here -> app.parley.android.ui.theme.Snug { TabBar(tab, Modifier.align(Alignment.BottomCenter).graphicsLayer { translationY = away * (size.height + 16.dp.toPx()) }.then(here)) {
            if (it !in opened) opened.add(it)
            tab = it
        } } } }
    }
}

/**
 * The phone's tab bar: one capsule of glass, 62 high, 21 in from the sides and off the foot, each tab its symbol over its name.
 * The open tab stands on a soft pill. Under a finger the pill lifts into a lens that reaches past the bar, bends and magnifies
 * what it passes, and is slid along; let go, it settles on the nearest tab, which opens (LensBar).
 */
@Composable
private fun TabBar(current: Tab, modifier: Modifier, onPick: (Tab) -> Unit) {
    val c = P.colors
    val repo = app.parley.android.ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val unread = chats.count { it.unread > 0 && !it.locked && it.screen.isEmpty() && !(it.mutedUntil == -1L || it.mutedUntil > System.currentTimeMillis()) }
    Box(modifier.fillMaxWidth().navigationBarsPadding().padding(start = 16.dp, end = 16.dp, bottom = 10.dp), contentAlignment = Alignment.BottomCenter) {
        app.parley.android.ui.components.LensBar(
            shownTabs().size, shownTabs().indexOf(current).coerceAtLeast(0), false,
            Modifier.liftsToasts().widthIn(max = 420.dp).fillMaxWidth().height(62.dp), 4.dp,
            Modifier.liquidGlass(c, CircleShape),
            { i -> tabsNow().getOrNull(i)?.let(onPick) },
        ) { open -> Box(Modifier.fillMaxSize().padding(horizontal = 4.dp)) { TabRow(unread, if (open) c.foreground else c.foreground.copy(alpha = 0.66f), open, onPick) } }
    }
}

/** The tabs on anything bigger than a phone (Rail.kt): the same five, one over the other, your own picture for Settings at the foot. */
@Composable
internal fun SideTabBar(nav: Navigator, tablet: Boolean) {
    val c = P.colors
    val repo = app.parley.android.ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val me by repo.me.collectAsStateWithLifecycle()
    val unread = chats.count { it.unread > 0 && !it.locked && it.screen.isEmpty() && !(it.mutedUntil == -1L || it.mutedUntil > System.currentTimeMillis()) }
    val tabs = shownTabs()
    val short = androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp < 480
    app.parley.android.ui.nav.SideTabs(
        tabs.size, tabs.indexOf(Tabs.current).coerceAtLeast(0), if (tablet) 66.dp else if (short) 46.dp else 52.dp, if (tablet) 72.dp else 54.dp,
        name = { i -> tabs[i].let { t -> if (t == Tab.Chats && unread > 0) t.label + ", " + app.parley.android.data.t("chats.filters.unread") + " " + unread else t.label } },
        onPick = { i -> val to = tabs[i]; val from = Tabs.current; if (to !in Tabs.opened) Tabs.opened.add(to); nav.toTab(from, to); Tabs.current = to },
    ) { i, on ->
        val t = tabs[i]
        val tint = if (on) c.foreground else c.foreground.copy(alpha = 0.7f)
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Box {
                if (t == Tab.Settings && me != null) app.parley.android.ui.components.Avatar(me!!.name, me!!.hue, me!!.photo, 28.dp)
                else TabIcon(t, on, tint)
                if (t == Tab.Chats && unread > 0) UnreadMark(unread, Modifier.align(Alignment.TopEnd).offset(x = 11.dp, y = (-7).dp))
            }
            if (tablet) Txt(t.label, P.type.tab.copy(lineHeight = 13.75.sp), color = tint, maxLines = 1)
        }
    }
}

/** The tabs the bar has: Updates only while it is shown (Settings > Chats > Show Updates). */
private fun tabsNow(): List<Tab> = if (app.parley.android.ParleyApp.instance.repo.settings.value.optBoolean("showUpdates", true)) Tab.entries else Tab.entries - Tab.Updates
@Composable
private fun shownTabs(): List<Tab> { val s by app.parley.android.ParleyApp.instance.repo.settings.collectAsStateWithLifecycle(); return remember(s) { tabsNow() } }

/** The five tabs side by side, plain (each in its outline, grey) or in their open look (solid, dark), for the lens's ink. */
@Composable
private fun TabRow(unread: Int, tint: Color, open: Boolean, onPick: (Tab) -> Unit = {}) {
    val c = P.colors
    Row(Modifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically) {
        for (t in shownTabs()) {
            Column(
                Modifier.weight(1f).height(54.dp)
                    .then(if (open) Modifier.clearAndSetSemantics { } else Modifier.semantics { role = androidx.compose.ui.semantics.Role.Tab; onClick { onPick(t); true }; contentDescription = if (t == Tab.Chats && unread > 0) app.parley.android.data.t("chats.nav.unread", "label" to t.label, "count" to unread) else t.label }),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically),
            ) {
                Box {
                    TabIcon(t, open, tint)
                    if (t == Tab.Chats && unread > 0) UnreadMark(unread, Modifier.align(Alignment.TopEnd).offset(x = 10.dp, y = (-6).dp))
                }
                Txt(t.label, P.type.tab.copy(lineHeight = 13.75.sp), color = tint, maxLines = 1)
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

/** Asks the tab bar to step down out of the way (choosing chats, whose bar takes its place). */
object TabBarAway {
    var choosing by androidx.compose.runtime.mutableStateOf(false)
    var searching by androidx.compose.runtime.mutableStateOf(false)
}

/** How many chats have something unread, on the Chats tab. */
@Composable
private fun UnreadMark(unread: Int, modifier: Modifier) {
    val c = P.colors
    Box(
        modifier.border(2.dp, c.background, CircleShape).padding(2.dp)
                            .height(17.dp).widthIn(min = 17.dp).clip(CircleShape).background(c.badge).padding(horizontal = 4.dp),
                        contentAlignment = Alignment.Center,
                    ) { app.parley.android.ui.components.RollText(if (unread > 99) "99+" else app.parley.android.data.Fmt.number(unread), P.type.tab.copy(fontSize = 10.sp, lineHeight = 17.sp), color = c.badgeText, weight = androidx.compose.ui.text.font.FontWeight.Bold) }
}
