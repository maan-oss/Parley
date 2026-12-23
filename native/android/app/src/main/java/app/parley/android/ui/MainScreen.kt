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
    // Chat backup's start: the restore offered on a phone just signed in, and automatic backups when one is due.
    val bootContext = androidx.compose.ui.platform.LocalContext.current
    androidx.compose.runtime.LaunchedEffect(Unit) {
        kotlinx.coroutines.delay(if (app.parley.android.ParleyApp.instance.repo.justSignedIn) 1200 else 4000)
        app.parley.android.ui.settings.Backup.boot(bootContext)
    }
    val holder = rememberSaveableStateHolder()
    val behind = app.parley.android.ui.components.rememberGlassSource(P.colors.background)
    Box(Modifier.fillMaxSize()) {
        // The tab showing is always among those drawn, even one never opened in this run (a tab restored, or set before
        // the screen came up): it was left out, and the page was blank under its tab bar.
        androidx.compose.runtime.LaunchedEffect(tab) { if (tab !in opened) opened.add(tab) }
        Box(Modifier.fillMaxSize().glassSource(behind)) { for (t in if (tab in opened) opened.toList() else opened.toList() + tab) {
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
        }
        // globals.css html[data-typing]: while the keyboard is up, the tab bar steps down out of the way rather than riding on it.
        val d = androidx.compose.ui.platform.LocalDensity.current
        val ime = androidx.compose.foundation.layout.WindowInsets.ime
        // Read as a yes or no, so the keyboard sliding up doesn't compose the tabs again on each of its frames.
        val typing by remember(d) { androidx.compose.runtime.derivedStateOf { ime.getBottom(d) > 0 } }
        // Choosing chats, it steps down too: the choosing bar comes up in its place.
        val away by androidx.compose.animation.core.animateFloatAsState(if (typing || (TabBarAway.choosing && tab == Tab.Chats) || (TabBarAway.searching && tab == Tab.Settings)) 1f else 0f, androidx.compose.animation.core.tween(280, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)), label = "bar-away")
        app.parley.android.ui.components.GlassOver(behind) { TabBar(tab, Modifier.align(Alignment.BottomCenter).graphicsLayer { translationY = away * (size.height + 16.dp.toPx()) }) {
            if (it !in opened) opened.add(it)
            tab = it
        } }
    }
}

/**
 * The phone's tab bar (shell.tsx TabBarView): strong glass, 28 round, 6 inside it and 12 from the sides and 10 above the
 * phone's own bar; each tab 54 high, its icon (22, at 1.7) over its name (11, at 500) 2 apart. Chats carries the unread count.
 *
 * The open tab is the lens's, as iOS 26's bar is: a soft ink pill behind it. Under a finger the lens lifts into a drop of
 * clear glass (wider, taller than the bar) and slides to the tab pressed; it can be pulled along the bar, stretching the way
 * it goes, and let go it settles on the nearest tab (flicked, the next one along), which opens. A tap opens its tab on the
 * lift, the lens lifted a moment at least and sinking back as it lands. Wherever the lens covers a tab's icon or name, even an
 * edge of it, that part reads dark and solid, as through glass: the tabs are drawn plain, and again in their open look seen
 * only through the lens.
 */
@Composable
private fun TabBar(current: Tab, modifier: Modifier, onPick: (Tab) -> Unit) {
    val c = P.colors
    val repo = app.parley.android.ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val unread = chats.count { it.unread > 0 && !it.locked && it.screen.isEmpty() && !(it.mutedUntil == -1L || it.mutedUntil > System.currentTimeMillis()) }
    var width by remember { mutableStateOf(0) }
    val density = LocalDensity.current
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val pad = with(density) { 6.dp.toPx() }
    val cellPx = ((width - 2 * pad).coerceAtLeast(0f) / Tab.entries.size)
    val cell = with(density) { cellPx.toDp() }
    val scope = rememberCoroutineScope()
    // The lens, in px from the first tab; its lift into glass (0 to 1); the glass itself showing; its stretch.
    val lens = remember { Animatable(0f, 0.5f) }
    val swell = remember { Animatable(0f, 0.0005f) }
    val glass = remember { Animatable(0f, 0.002f) }
    val jelly = remember { Animatable(1f, 0.0005f) }
    var placed by remember { mutableStateOf(false) }
    var held by remember { mutableStateOf(false) }
    // When the last glide set off, so a tapped lens sinks back as it arrives.
    val glideAt = remember { longArrayOf(0L) }
    val lensSpring = Motion.springOf<Float>(0.32f, 0f)
    val settle = Motion.springOf<Float>(0.42f, 0f)
    fun glide(to: Float, spec: androidx.compose.animation.core.AnimationSpec<Float> = lensSpring, v: Float = 0f) {
        if (still) { scope.launch { lens.snapTo(to) }; return }
        // Already on its way there: it carries on as it is.
        if (lens.targetValue == to && lens.isRunning) return
        glideAt[0] = System.nanoTime()
        scope.launch { lens.animateTo(to, spec, initialVelocity = v) }
    }
    // The lens goes to the open tab; its first placement is a jump, so nothing slides in as the app opens.
    androidx.compose.runtime.LaunchedEffect(current, cellPx) {
        if (cellPx <= 0f || held) return@LaunchedEffect
        val to = current.ordinal * cellPx
        if (!placed) { placed = true; lens.snapTo(to) } else if (lens.targetValue != to || !lens.isRunning) glide(to)
    }
    fun lift(on: Boolean, after: Long = 0L) {
        if (still) return
        scope.launch {
            if (on) {
                launch { glass.animateTo(1f, androidx.compose.animation.core.tween(140, easing = androidx.compose.animation.core.LinearOutSlowInEasing)) }
                swell.animateTo(1f, Motion.springOf(0.3f, 0f))
            } else {
                if (after > 0) kotlinx.coroutines.delay(after)
                // Going, the glass clears as the drop shrinks, from the same moment, gone by the time it's the pill's size.
                launch { glass.animateTo(0f, androidx.compose.animation.core.tween(380, easing = androidx.compose.animation.core.CubicBezierEasing(0.3f, 0f, 0.2f, 1f))) }
                launch { jelly.animateTo(1f, settle) }
                swell.animateTo(0f, settle)
            }
        }
    }
    Box(modifier.fillMaxWidth().navigationBarsPadding().padding(start = 12.dp, end = 12.dp, bottom = 10.dp), contentAlignment = Alignment.BottomCenter) {
        // The bar's glass, on its own under the tabs: the lens lifted out of it reaches past its edges.
        Box(Modifier.widthIn(max = 400.dp).fillMaxWidth().height(66.dp).liquidGlass(c, CircleShape, lifted = false))
        Box(
            Modifier
                .liftsToasts()
                .widthIn(max = 400.dp)
                .fillMaxWidth()
                .height(66.dp)
                // WhatsApp's on the iPhone: one whole capsule, the open tab's pill inside it the same shape 6 in from its edge,
                // so the two curves run side by side. No dark glow under it: it fell over the phone's own gesture bar.
                .softShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 18.dp, spread = (-10).dp, color = Color.Black.copy(alpha = if (c.dark) 0.22f else 0.08f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 2.dp)))
                // Not clipped: the lens lifted into glass reaches out past the bar's edges.
                .onSizeChanged { width = it.width }
                .pointerInput(cellPx) {
                    if (cellPx <= 0f) return@pointerInput
                    val last = (Tab.entries.size - 1) * cellPx
                    fun tabAt(x: Float) = ((x - pad) / cellPx).toInt().coerceIn(0, Tab.entries.size - 1)
                    awaitEachGesture {
                        val down = awaitFirstDown(requireUnconsumed = false)
                        val t0 = System.nanoTime()
                        held = true
                        lift(true)
                        // The lens goes to the tab under the finger, carrying on from where it is.
                        val tab = tabAt(down.position.x)
                        val at = tab * cellPx
                        glide(at)
                        var dragging = false
                        var cancelled = false
                        val tracker = androidx.compose.ui.input.pointer.util.VelocityTracker()
                        tracker.addPosition(down.uptimeMillis, down.position)
                        var speed = 0f
                        var lastX = down.position.x
                        var lastT = down.uptimeMillis
                        while (true) {
                            val e = awaitPointerEvent()
                            val ch = e.changes.firstOrNull { it.id == down.id } ?: run { cancelled = true; null } ?: break
                            if (!ch.pressed) { cancelled = ch.isConsumed && !dragging; break }
                            val dx = ch.position.x - down.position.x
                            if (!dragging) {
                                // Only a sideways move takes the lens; a tap is a tap.
                                if (kotlin.math.abs(dx) < 8.dp.toPx() || kotlin.math.abs(dx) < kotlin.math.abs(ch.position.y - down.position.y)) continue
                                dragging = true
                            }
                            ch.consume()
                            tracker.addPosition(ch.uptimeMillis, ch.position)
                            // Pulled along, it stretches the way it goes, more the faster it goes, and eases back as it slows.
                            val inst = (ch.position.x - lastX) / kotlin.math.max(1L, ch.uptimeMillis - lastT) / density.density
                            speed = speed * 0.55f + inst * 0.45f
                            lastX = ch.position.x
                            lastT = ch.uptimeMillis
                            val to = (at + dx).coerceIn(0f, last)
                            scope.launch {
                                lens.snapTo(to)
                                jelly.snapTo(1f + kotlin.math.min(0.14f, kotlin.math.abs(speed) * 0.04f))
                            }
                        }
                        held = false
                        if (!dragging) {
                            // A tap: the lens stays lifted while it travels and sinks back into the pill as it arrives, lifted
                            // a moment at least.
                            val lifted = (System.nanoTime() - t0) / 1_000_000L
                            val arriving = if (lens.isRunning) (glideAt[0] / 1_000_000L + 190L) - System.nanoTime() / 1_000_000L else 0L
                            lift(false, maxOf(150L - lifted, arriving, 0L))
                            if (!cancelled) onPick(Tab.entries[tab]) else glide(Tabs.current.ordinal * cellPx)
                            return@awaitEachGesture
                        }
                        lift(false)
                        // Where it lands: the tab it is over, or, flicked, the next one the way it was going, carrying the
                        // finger's speed into the landing.
                        val v = tracker.calculateVelocity().x
                        val cssV = v / density.density
                        val projected = lens.value + if (kotlin.math.abs(cssV) > 450f) v * 0.12f else 0f
                        val land = kotlin.math.round(projected / cellPx).toInt().coerceIn(0, Tab.entries.size - 1)
                        glide(land * cellPx, settle, v)
                        onPick(Tab.entries[land])
                    }
                }
                .padding(6.dp),
        ) {
            if (width > 0) {
                // The pill behind the open tab, lifting and stretching with the lens.
                Box(
                    Modifier.width(cell).fillMaxHeight()
                        .graphicsLayer {
                            translationX = lens.value
                            val k = swell.value
                            scaleX = (1f + 0.2f * k) * jelly.value
                            scaleY = (1f + 0.36f * k) * (1f - (jelly.value - 1f) * 0.42f)
                        }
                        .clip(CircleShape).background(c.foreground.copy(alpha = 0.09f)),
                )
            }
            TabRow(unread, c.mutedForeground, open = false, onPick = onPick)
            if (width > 0) {
                // The glass, seen only while the lens is held: it covers the bar's own tabs under it, so what shows through
                // it is the open look below.
                val glassTop = if (c.dark) Color(0xFC68645E) else Color(0xFCFFFFFF)
                val glassFoot = if (c.dark) Color(0xFC4C4944) else Color(0xF7FDFCF9)
                Box(
                    Modifier.width(cell).fillMaxHeight()
                        .graphicsLayer {
                            translationX = lens.value
                            val k = swell.value
                            scaleX = (1f + 0.2f * k) * jelly.value
                            scaleY = (1f + 0.36f * k) * (1f - (jelly.value - 1f) * 0.42f)
                            alpha = glass.value
                            // Faded as it is drawn, not through a layer of its own, which would cut its shadow off square.
                            compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                        }
                        .softShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 30.dp, spread = (-12).dp, color = Color.Black.copy(alpha = if (c.dark) 0.6f else 0.38f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 14.dp)))
                        .softShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 6.dp, spread = (-2).dp, color = Color.Black.copy(alpha = if (c.dark) 0.3f else 0.16f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 2.dp)))
                        .clip(CircleShape)
                        .background(androidx.compose.ui.graphics.Brush.verticalGradient(listOf(glassTop, glassFoot))),
                )
                // The open look, seen only through the lens: whatever of a tab it covers reads dark and solid.
                val path = remember { androidx.compose.ui.graphics.Path() }
                Box(
                    Modifier.matchParentSize().drawWithContent {
                        val k = swell.value
                        val sx = (1f + 0.2f * k) * jelly.value
                        val sy = (1f + 0.36f * k) * (1f - (jelly.value - 1f) * 0.42f)
                        val w = cellPx * sx
                        val h = size.height * sy
                        val cx = lens.value + cellPx / 2f
                        val cy = size.height / 2f
                        path.reset()
                        path.addRoundRect(androidx.compose.ui.geometry.RoundRect(cx - w / 2f, cy - h / 2f, cx + w / 2f, cy + h / 2f, androidx.compose.ui.geometry.CornerRadius(h / 2f)))
                        clipPath(path) { this@drawWithContent.drawContent() }
                    },
                ) { TabRow(unread, c.foreground, open = true) }
            }
        }
    }
}

/** The five tabs side by side, plain (each in its outline, grey) or in their open look (solid, dark), for the lens's ink. */
@Composable
private fun TabRow(unread: Int, tint: Color, open: Boolean, onPick: (Tab) -> Unit = {}) {
    val c = P.colors
    Row(Modifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically) {
        for (t in Tab.entries) {
            Column(
                Modifier.weight(1f).height(54.dp)
                    .then(if (open) Modifier.clearAndSetSemantics { } else Modifier.semantics { role = androidx.compose.ui.semantics.Role.Tab; onClick { onPick(t); true }; contentDescription = if (t == Tab.Chats && unread > 0) app.parley.android.data.t("chats.nav.unread", "label" to t.label, "count" to unread) else t.label }),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically),
            ) {
                Box {
                    TabIcon(t, open, tint)
                    if (t == Tab.Chats && unread > 0) Box(
                        Modifier.align(Alignment.TopEnd).offset(x = 10.dp, y = (-6).dp).border(2.dp, c.background, CircleShape).padding(2.dp)
                            .height(17.dp).widthIn(min = 17.dp).clip(CircleShape).background(c.badge).padding(horizontal = 4.dp),
                        contentAlignment = Alignment.Center,
                    ) { Txt(if (unread > 99) "99+" else app.parley.android.data.Fmt.number(unread), P.type.tab.copy(fontSize = 10.sp, lineHeight = 17.sp), color = c.badgeText, weight = androidx.compose.ui.text.font.FontWeight.Bold) }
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
