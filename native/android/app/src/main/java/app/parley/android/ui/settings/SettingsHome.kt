package app.parley.android.ui.settings

import app.parley.android.ui.components.ground
import androidx.lifecycle.repeatOnLifecycle
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.lerp
import androidx.compose.ui.unit.sp
import app.parley.android.data.Accounts
import app.parley.android.data.t
import app.parley.android.ui.TabBarClearance
import app.parley.android.ui.components.StartsOver
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.GlassOver
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.ModePicker
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.edgeTop
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.press
import app.parley.android.ui.components.rememberGlassSource
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

// The top of Settings (settings-hero.tsx) and its search (settings-search.tsx): you, large and centred, under floating glass keys:
// your QR code on one side, Search and … joined on the other. Scrolled, the photo draws up and away and your name comes to stand
// between the keys. Search swells out of its key into a field across the top.

private val HERO = 104.dp

@Composable
internal fun SettingsHome(nav: Navigator, me: uniffi.parley_core.Person?, signOut: () -> Unit, rows: LazyListScope.() -> Unit) {
    val c = P.colors
    val context = LocalContext.current
    val density = LocalDensity.current
    val state = rememberLazyListState()
    state.StartsOver()
    val top = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
    val foot = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()
    val behind = rememberGlassSource(c.background)
    var searching by rememberSaveable { mutableStateOf(false) }
    val open = remember { Animatable(if (searching) 1f else 0f) }
    LaunchedEffect(searching) {
        app.parley.android.ui.TabBarAway.searching = searching
        open.animateTo(if (searching) 1f else 0f, Motion.springOf(if (searching) 0.42f else 0.34f, if (searching) 0.1f else 0f))
    }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { app.parley.android.ui.TabBarAway.searching = false } }
    // How far the page is scrolled, in px, while the hero is on it.
    fun scrolled() = if (state.firstVisibleItemIndex > 0) 10_000f else state.firstVisibleItemScrollOffset.toFloat()
    val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
    val scope = rememberCoroutineScope()
    val pull = remember { HeroPull(scope, { scrolled() <= 0.5f }) { feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove) } }
    val screenW = androidx.compose.ui.platform.LocalConfiguration.current.screenWidthDp.dp
    // Where the photo and the name are on a page at rest, and the room an opened photo takes over the name.
    val photoTop = top + 74.dp
    val nameTop = photoTop + HERO + 14.dp
    val room = if (me?.photo.isNullOrEmpty()) 0.dp else (minOf(screenW, 520.dp) - 18.dp - nameTop).coerceAtLeast(0.dp)
    // The photo swells a little while the status tray is open; the tray folds when the page moves or is touched elsewhere.
    val grown = remember { androidx.compose.runtime.mutableFloatStateOf(0f) }
    LaunchedEffect(Unit) { androidx.compose.runtime.snapshotFlow { scrolled() > 14f }.collect { if (it) app.parley.android.ui.components.ModeTray.open = false } }
    pull.room = with(density) { room.toPx() }
    // A QR code no one has seen yet, kept waiting while Settings is the page on screen.
    val life = androidx.lifecycle.compose.LocalLifecycleOwner.current
    LaunchedEffect(life, me?.id) {
        life.lifecycle.repeatOnLifecycle(androidx.lifecycle.Lifecycle.State.RESUMED) {
            kotlinx.coroutines.delay(900)
            while (true) { if (app.parley.android.ui.Tabs.current == app.parley.android.ui.Tab.Settings) QrCodeSheet.warm(); kotlinx.coroutines.delay(15_000) }
        }
    }
    Box(Modifier.fillMaxSize().pointerInput(Unit) {
        awaitPointerEventScope {
            while (true) {
                val e = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                val tray = app.parley.android.ui.components.ModeTray
                if (tray.open && e.changes.any { it.pressed && !it.previousPressed && !tray.at.inflate(24f).contains(it.position) }) tray.open = false
            }
        }
    }) {
        Box(Modifier.fillMaxSize().glassSource(behind).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - open.value.coerceIn(0f, 1f) }) {
            // Placed by hand from the screen's own left edge, in every language.
            androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides androidx.compose.ui.unit.LayoutDirection.Ltr) {
                MeltingPhoto(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", HERO, photoTop, ::scrolled, pull, { grown.floatValue }) { with(density) { (nameTop + 34.dp).toPx() } + pull.room }
            }
            LazyColumn(
                state = state,
                modifier = Modifier.fillMaxSize().nestedScroll(pull).edgeTop(top),
                contentPadding = PaddingValues(top = top + 58.dp, bottom = foot + 88.dp),
            ) {
                item(key = "me") {
                    Column(Modifier.fillMaxWidth().padding(bottom = 26.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Box(Modifier.padding(top = 16.dp).size(HERO)) {
                            Box(Modifier.size(HERO).semantics { contentDescription = t("settings.section.account"); role = Role.Button }.press(scaleTo = 1f) { nav.push(Route.Account) })
                            Box(Modifier.matchParentSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - scrolled() / 24.dp.toPx()).coerceIn(0f, 1f) * (1f - pull.open * 6f).coerceIn(0f, 1f) }) { ModePicker(HERO) { grown.floatValue = it } }
                        }
                        // The name's own room; the name itself is drawn once, over the page, and docks between the keys.
                        Spacer(Modifier.layout { m, c0 -> val h = (46.dp.toPx() + pull.room * pull.open).roundToInt(); val pl = m.measure(c0); layout(pl.width, h) { } })
                        Txt("@" + (me?.handle ?: ""), P.type.subhead.copy(fontSize = 15.sp, lineHeight = 19.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 4.dp).graphicsLayer {
                            alpha = 1f - ((scrolled() - 120.dp.toPx()) / 34.dp.toPx()).coerceIn(0f, 1f)
                        })
                    }
                }
                rows()
            }
        }
        GlassOver(behind) {
            HeroName(me?.name ?: "", nameTop, top + 8.dp, screenW, ::scrolled, { pull.room * pull.open }) { 1f - open.value.coerceIn(0f, 1f) }
            // The QR key, which the whole screen grows out of and goes back into: away while it is up.
            var qrAt by remember { mutableStateOf(Rect.Zero) }
            app.parley.android.ui.components.CircleButton(Lucide.qrCode, t("settings.qr.open"), Modifier.padding(start = 16.dp, top = top + 8.dp).onGloballyPositioned { qrAt = it.boundsInWindow() }.graphicsLayer {
                val p = open.value.coerceIn(0f, 1f); alpha = if (QrCodeSheet.lifted) 0f else 1f - p; val s = 1f - 0.3f * p; scaleX = s; scaleY = s
            }) { if (!searching) QrCodeSheet.open(nav, from = qrAt) }
            // Its keys stand at the page's own corner, over the strip where there is one.
            val more = if (app.parley.android.ui.nav.LocalRail.current) app.parley.android.ui.nav.RailWidth - 6.dp else 0.dp
            Box(Modifier.fillMaxSize().layout { m, c0 -> val w = c0.maxWidth + more.roundToPx(); val p = m.measure(c0.copy(minWidth = w, maxWidth = w)); layout(c0.maxWidth, p.height) { p.placeRelative(0, 0) } }) { SearchMorph(nav, open, searching, top, onOpen = { searching = true }, onClose = { searching = false }) { at ->
                val others = Accounts.list(context).any { it.id != me?.id }
                Menus.show(MenuSpec(listOf(
                    MenuItem("copy", t("settings.home.copyUsername"), Lucide.copy) {
                        context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("username", "@" + (me?.handle ?: "")))
                        Toasts.show(t("settings.home.usernameCopied"))
                    },
                    MenuItem("add", t(if (others) "settings.accounts.switch" else "settings.accounts.add"), if (others) Lucide.usersRound else Lucide.userPlus) { AccountsSheet.open() },
                    MenuItem("out", t("settings.home.signOut"), Lucide.logOut, danger = true, divider = true) { signOut() },
                ), anchor = at))
            } }
        }
    }
}

/**
 * A profile's name: large under the photo, it goes up with the page, growing small all the way, and slows into its place between the
 * keys. One piece of text that stands on nothing; what passes under it is behind the page's own strip of frosted glass (TopVeil).
 * Where it is depends only on how far the page is scrolled, so it comes back exactly as it went.
 */
@Composable
internal fun HeroName(name: String, restTop: androidx.compose.ui.unit.Dp, dockTop: androidx.compose.ui.unit.Dp, screenW: androidx.compose.ui.unit.Dp, scrolled: () -> Float, pushed: () -> Float, seen: () -> Float) {
    val density = LocalDensity.current
    var wide by remember { mutableStateOf(0) }
    val restMid = with(density) { (restTop + 16.dp).toPx() }
    val dockMid = with(density) { (dockTop + 22.dp).toPx() }
    val ease = with(density) { 16.dp.toPx() }
    // How small it is between the keys: 17 of 28, less for a long name.
    fun small(): Float = with(density) { minOf(17f / 28f, (screenW - 216.dp - 32.dp).toPx() / wide.coerceAtLeast(1)) }
    // It rises with the page and slows as it nears its place, never stopping short (a soft floor in place of a hard one).
    fun mid(): Float {
        val above = restMid + pushed() - scrolled() - dockMid
        val x = above / ease
        return dockMid + if (x > 12f) above else if (x < -12f) 0f else ease * kotlin.math.ln(1f + kotlin.math.exp(x))
    }
    fun docked(): Float { val p = (1f - (mid() - dockMid) / (restMid - dockMid).coerceAtLeast(1f)).coerceIn(0f, 1f); return p * p * (3 - 2 * p) }
    app.parley.android.ui.components.TopVeil(dockTop + 50.dp) { ((docked() - 0.86f) / 0.14f).coerceIn(0f, 1f) * seen() }
    val tall = 44.dp
    Box(Modifier.fillMaxWidth().height(tall).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; translationY = mid() - tall.toPx() / 2f; alpha = seen() }, contentAlignment = Alignment.Center) {
        Txt(name, P.type.title.copy(fontSize = 28.sp, lineHeight = 32.sp, letterSpacing = (-0.56).sp), weight = FontWeight.SemiBold, maxLines = 1, align = TextAlign.Center,
            modifier = Modifier.widthIn(max = screenW - 48.dp).onSizeChanged { wide = it.width }.graphicsLayer { val s = 1f + (small() - 1f) * docked(); scaleX = s; scaleY = s })
    }
}

private class Found(val section: String, val key: String, val crumb: String?) { val id get() = if (crumb == null) section else "$section:$key" }

private val SECTIONS = listOf(
    "account" to "settings.section.account", "plus" to "settings.section.plus", "privacy" to "settings.section.privacy", "safety" to "settings.section.safety", "meet" to "meet.section.title",
    "family" to "settings.section.family", "business" to "settings.section.business", "chats" to "settings.section.chats", "notifications" to "settings.section.notifications",
    "storage" to "settings.section.storage", "appearance" to "settings.section.appearance", "help" to "settings.section.help", "devices" to "settings.section.devices",
)

private fun iconOf(section: String) = when (section) {
    "account" -> Lucide.user; "plus" -> Lucide.gem; "privacy" -> Lucide.lock; "safety" -> Lucide.shieldCheck; "meet" -> Lucide.compass; "family" -> Lucide.shieldHouse
    "business" -> Lucide.store; "chats" -> Lucide.messageCircle; "notifications" -> Lucide.bell; "storage" -> Lucide.database; "appearance" -> Lucide.palette; "help" -> Lucide.circleHelp; else -> Lucide.smartphone
}

private val ALL by lazy { SECTIONS.map { Found(it.first, it.second, null) } + SETTINGS_ROWS.map { (s, k) -> Found(s, k, SECTIONS.firstOrNull { it.first == s }?.second) } }
private val SUGGESTED = listOf("privacy:settings.privacy.lastSeen", "notifications", "appearance:settings.appearance.theme", "storage", "safety:settings.twoStep.title", "devices")

/** Words, lower-cased and without accents, for matching the start of words. */
private fun words(s: String): List<String> = java.text.Normalizer.normalize(s, java.text.Normalizer.Form.NFKD).replace(Regex("\\p{M}"), "").lowercase().split(Regex("[^\\p{L}\\p{N}]+")).filter { it.isNotEmpty() }

private fun openSection(nav: Navigator, section: String) {
    when (section) {
        "account" -> nav.push(Route.Account)
        "plus" -> nav.push(Route.Plus)
        "privacy" -> nav.push(Route.Privacy)
        "safety" -> nav.push(Route.Safety)
        "meet" -> nav.push(Route.MeetSettings)
        "family" -> nav.push(Route.Family)
        "business" -> nav.push(Route.Business)
        "chats" -> nav.push(Route.ChatSettings)
        "notifications" -> nav.push(Route.Notifications)
        "storage" -> nav.push(Route.YourData)
        "appearance" -> nav.push(Route.Appearance)
        "help" -> nav.push(Route.Help)
        else -> nav.push(Route.Devices)
    }
}

/**
 * The joined pill (Search and …) and what it becomes: its left edge runs out to the page's as the … draws off it into a round key of
 * its own that closes the search.
 */
@Composable
private fun androidx.compose.foundation.layout.BoxScope.SearchMorph(nav: Navigator, open: Animatable<Float, androidx.compose.animation.core.AnimationVector1D>, searching: Boolean, top: androidx.compose.ui.unit.Dp, onOpen: () -> Unit, onClose: () -> Unit, onMore: (Rect) -> Unit) {
    val c = P.colors
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE) }
    var query by rememberSaveable { mutableStateOf("") }
    var recent by remember { mutableStateOf(prefs.getString("settings-recent", "").orEmpty().split("\n").filter { it.isNotEmpty() }) }
    fun keep(ids: List<String>) { recent = ids.take(30); prefs.edit().putString("settings-recent", recent.joinToString("\n")).apply() }
    val focus = remember { FocusRequester() }
    val keys = androidx.compose.ui.platform.LocalSoftwareKeyboardController.current
    BackHandler(enabled = searching) { onClose() }
    LaunchedEffect(searching) { if (searching) { delay(120); runCatching { focus.requestFocus() } } else { keys?.hide(); delay(300); query = "" } }
    val plus = remember { runCatching { app.parley.android.ParleyApp.instance.repo.engine.single("plusOn") == "true" }.getOrDefault(false) }
    AnimatedVisibility(searching, Modifier.fillMaxSize(), enter = fadeIn(androidx.compose.animation.core.tween(220, 90)), exit = fadeOut(androidx.compose.animation.core.tween(140))) {
        val q = words(query)
        val all = remember(plus) { ALL.filter { plus || it.section != "plus" } }
        val hits = remember(query) { if (q.isEmpty()) emptyList() else all.filter { f -> val hay = words(t(f.key) + " " + (f.crumb?.let { t(it) } ?: "")); q.all { w -> hay.any { it.startsWith(w) } } }.take(60) }
        fun pick(f: Found) { keep(listOf(f.id) + recent.filter { it != f.id }); keys?.hide(); openSection(nav, f.section) }
        LazyColumn(Modifier.fillMaxSize().ground(c).imePadding(), contentPadding = PaddingValues(top = top + 66.dp, bottom = 32.dp)) {
            @Composable
            fun Hit(f: Found, forget: Boolean) {
                Row(Modifier.fillMaxWidth().heightIn(min = 58.dp).press(scaleTo = 0.985f) { pick(f) }.padding(horizontal = 20.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Icon(iconOf(f.section), c.foreground, size = 21.dp, stroke = 1.8f)
                    Column(Modifier.weight(1f)) {
                        Txt(t(f.key), P.type.body.copy(fontSize = 16.sp, lineHeight = 20.sp), maxLines = 1)
                        f.crumb?.let { Txt(t(it), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 2.dp)) }
                    }
                    if (forget) Box(Modifier.size(36.dp).semantics { contentDescription = t("settings.search.forget", "name" to t(f.key)); role = Role.Button }.press { keep(recent.filter { it != f.id }) }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 16.dp, stroke = 2f) }
                }
            }
            if (q.isNotEmpty()) {
                if (hits.isEmpty()) item(key = "none") { Txt(t("settings.search.none", "query" to query.trim()), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 32.dp, vertical = 48.dp)) }
                items(hits, key = { it.id }) { Hit(it, false) }
            } else {
                val kept = recent.mapNotNull { id -> all.firstOrNull { it.id == id } }
                item(key = "label") {
                    Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 12.dp, top = 8.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                        Txt(t(if (kept.isEmpty()) "settings.search.suggested" else "settings.search.recent"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                        if (kept.isNotEmpty()) Box(Modifier.press { keep(emptyList()) }.padding(8.dp)) { Txt(t("settings.search.clearRecent"), P.type.footnote.copy(fontSize = 13.sp), weight = FontWeight.SemiBold) }
                    }
                }
                if (kept.isEmpty()) items(SUGGESTED.mapNotNull { id -> all.firstOrNull { it.id == id } }, key = { "s:" + it.id }) { Hit(it, false) }
                else items(kept, key = { "r:" + it.id }) { Hit(it, true) }
            }
        }
    }
    androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxWidth().padding(top = top + 8.dp).height(44.dp)) {
        val m = open.value
        val k = m.coerceIn(0f, 1f)
        val right = lerp(16.dp, 16.dp + 52.dp, m)
        val left = lerp(maxWidth - 16.dp - 88.dp, 16.dp, m).coerceAtLeast(8.dp)
        var moreAt by remember { mutableStateOf(Rect.Zero) }
        // The round key the … turns into, drawn off the pill's end.
        Box(
            Modifier.align(Alignment.TopEnd).padding(end = 16.dp).size(44.dp)
                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (k * 1.6f).coerceIn(0f, 1f); val s = 0.7f + 0.3f * k; scaleX = s; scaleY = s }
                .then(if (k > 0.02f) Modifier.liquidGlass(c, CircleShape) else Modifier)
                .then(if (searching) Modifier.semantics { contentDescription = t("common.close"); role = Role.Button }.press(scaleTo = 0.92f) { onClose() } else Modifier),
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.x, c.foreground, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (k * 1.7f - 0.7f).coerceIn(0f, 1f); rotationZ = (1f - k) * -45f }, size = 19.dp, stroke = 2.1f) }
        Box(Modifier.offset(x = left).width((maxWidth - right - left).coerceAtLeast(44.dp)).height(44.dp).liquidGlass(c, CircleShape)) {
            Row(Modifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier.size(44.dp).then(if (!searching) Modifier.semantics { contentDescription = t("common.search"); role = Role.Button }.press(scaleTo = 0.9f) { onOpen() } else Modifier),
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.search, if (searching) c.mutedForeground else c.foreground, size = 19.dp, stroke = 1.9f) }
                if (k > 0.05f) Box(Modifier.weight(1f).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = ((k - 0.35f) / 0.5f).coerceIn(0f, 1f) }, contentAlignment = Alignment.CenterStart) {
                    if (query.isEmpty()) Txt(t("settings.search.placeholder"), P.type.body.copy(fontSize = 16.sp), color = c.mutedForeground, maxLines = 1)
                    BasicTextField(query, { query = it }, singleLine = true, enabled = searching, textStyle = P.type.body.copy(fontSize = 16.sp, color = c.foreground), cursorBrush = SolidColor(c.foreground), modifier = Modifier.fillMaxWidth().padding(end = 14.dp).focusRequester(focus).semantics { contentDescription = t("settings.search.placeholder") })
                }
            }
            if (k < 0.6f) Box(
                Modifier.align(Alignment.CenterEnd).size(44.dp).onGloballyPositioned { moreAt = it.boundsInWindow() }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - (k * 1.8f).coerceIn(0f, 1f); val s = 1f - 0.35f * k; scaleX = s; scaleY = s }
                    .semantics { contentDescription = t("common.more"); role = Role.Button }.press(scaleTo = 0.9f) { onMore(moreAt) },
                contentAlignment = Alignment.Center,
            ) { Icon(Lucide.ellipsis, c.foreground, size = 20.dp, stroke = 1.9f) }
        }
    }
}
