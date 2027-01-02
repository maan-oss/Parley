package app.parley.android.ui.updates

import androidx.compose.foundation.layout.navigationBars
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.platform.testTag
import androidx.compose.foundation.combinedClickable
import androidx.compose.ui.semantics.onClick
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.input.pointer.pointerInput
import app.parley.android.ui.components.ground
import app.parley.android.ui.nav.railKey
import app.parley.android.ui.components.moves
import app.parley.android.ui.components.hinted
import app.parley.android.ui.components.glassTop
import app.parley.android.ui.components.PillPage
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.glassSource
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.zIndex
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import app.parley.android.ui.components.glassRim
import app.parley.android.data.t
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.rememberScrollState
import app.parley.android.ui.remembered
import androidx.compose.ui.unit.sp
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.glass
import android.graphics.Bitmap
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import app.parley.android.ui.thread.chatPaper
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.BackHeader
import app.parley.android.ui.components.Card
import app.parley.android.ui.components.Field
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// Channels (app/channel-actions.ts): public, so they are plain JSON both ways, through the app's action route.


internal fun JSONObject.list(name: String): List<JSONObject> = optJSONArray(name)?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList()

/** The Channels part of the Updates tab: the ones followed (newest post, unread), and a way to find more. */
fun LazyListScope.channelsSection(nav: Navigator, overview: JSONObject?) {
    // The website's Channels part: a heading with a + to make one, the ones followed (or a card saying they show here), then
    // Discover, a card of channels to follow.
    item(key = "channels-label") {
        // Its + stands under the one on My updates' card: 16 for the card, 12 inside it.
        Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 28.dp, top = 22.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(t("channels.navLabel"), P.type.title.copy(fontSize = 19.sp, lineHeight = 28.5.sp, letterSpacing = 0.sp), modifier = Modifier.weight(1f))
            app.parley.android.ui.components.CircleButton(Lucide.plus, t("channels.create.title")) { newChannel(nav) }
        }
    }
    val following = overview?.list("following").orEmpty()
    if (overview == null) {
        item(key = "channels-loading") { app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Rows, 3) }
        return
    }
    if (following.isEmpty()) {
        item(key = "channels-none") {
            Card(Modifier.padding(horizontal = 16.dp, vertical = 4.dp)) {
                Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(46.dp).metal(P.colors, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.megaphone, P.colors.metalText, size = 20.dp, stroke = 1.8f) }
                    Spacer(Modifier.width(12.dp))
                    Txt(t("channels.followingEmpty"), P.type.subhead, color = P.colors.mutedForeground)
                }
            }
        }
    } else {
        item(key = "channels-followed") {
            Card(Modifier.padding(horizontal = 16.dp, vertical = 4.dp)) {
                Column { following.forEachIndexed { k, c -> ChannelRow(c, nav, showFollow = false); if (k < following.lastIndex) app.parley.android.ui.components.Divider(start = 74.dp) } }
            }
        }
    }
    val discover = overview.list("discover").take(4)
    if (discover.isNotEmpty()) {
        item(key = "discover-label") {
            Row(Modifier.fillMaxWidth().press { nav.push(Route.ChannelsDirectory) }.padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Txt(t("channels.discover"), P.type.footnote, color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                Icon(Lucide.chevronRight, P.colors.mutedForeground, size = 16.dp)
            }
        }
        item(key = "discover") {
            Card(Modifier.padding(horizontal = 16.dp, vertical = 4.dp)) {
                Column { discover.forEachIndexed { k, c -> ChannelRow(c, nav, showFollow = true); if (k < discover.lastIndex) app.parley.android.ui.components.Divider(start = 74.dp) } }
            }
        }
    }
}

@Composable
private fun ChannelRow(c: JSONObject, nav: Navigator, showFollow: Boolean) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val id = c.optString("id")
    var following by remember(id) { mutableStateOf(!showFollow) }
    val last = c.optJSONObject("last")
    val unread = c.optInt("unread")
    Row(Modifier.fillMaxWidth().press(scaleTo = 0.98f) { nav.push(Route.Channel(id)) }.padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
        ChannelFace(c, 46.dp)
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically) {
                    Txt(c.optString("name"), P.type.bodyMedium.copy(fontSize = 15.sp, lineHeight = 22.5.sp), maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                    if (c.optBoolean("official")) { Spacer(Modifier.width(6.dp)); app.parley.android.ai.AiBadge() }
                }
                if (last != null) {
                    Spacer(Modifier.width(8.dp))
                    Txt(When.short(last.optLong("at")), P.type.footnote, color = if (unread > 0) P.colors.foreground else P.colors.mutedForeground)
                }
            }
            val sub = when {
                // channel-list.tsx: the newest post's words, else its poll, else "Picture"; nothing posted yet, the description.
                last != null -> last.optString("body").replace('\n', ' ').ifBlank { last.optString("poll").ifBlank { null }?.let { app.parley.android.data.t("channels.pollPreview", "question" to it) } ?: app.parley.android.data.t("channels.picture") }
                else -> c.optString("description").ifBlank { app.parley.android.data.t("channels.followers", "count" to c.optInt("followers")) }
            }
            Txt(sub, P.type.footnote.copy(lineHeight = 19.5.sp), color = P.colors.mutedForeground, maxLines = 1)
        }
        if (showFollow) {
            Spacer(Modifier.width(10.dp))
            FollowButton(following) {
                following = !following
                scope.launch {
                    val res = repo.action("followChannelAction", JSONArray().put(id).put(following).toString())
                    if (res?.optBoolean("ok") != true) { following = !following; Toasts.show(t("errors.network")) }
                }
            }
        } else if (unread > 0) {
            Spacer(Modifier.width(10.dp))
            app.parley.android.ui.components.Badge(unread, muted = c.optBoolean("muted"))
        }
    }
}

@Composable
private fun FollowButton(following: Boolean, onClick: () -> Unit) {
    val c = P.colors
    Box(
        // The website's: a glass pill, "+ Follow"; once followed, "Following".
        Modifier.height(32.dp).press(onClick = onClick).glass(c, CircleShape, shadow = false).padding(horizontal = 14.dp),
        contentAlignment = Alignment.Center,
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (!following) { Icon(Lucide.plus, c.foreground, size = 14.dp, stroke = 2f); Spacer(Modifier.width(4.dp)) }
            Txt(app.parley.android.data.t(if (following) "channels.following" else "channels.follow"), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 20.sp), color = c.foreground, weight = FontWeight.Medium)
        }
    }
}

/** Every channel to follow, and making one's own. */
@Composable
fun ChannelsDirectoryScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    var overview by remember { mutableStateOf<JSONObject?>(null) }
    LaunchedEffect(Unit) { overview = repo.load("channelOverview").optJSONObject("overview") ?: JSONObject() }
    // Making one's own is the + at the top, as on Updates, not a card above the channels to follow.
    PillPage(header = {
        BackHeader(t("channels.navLabel"), onBack = { nav.pop() }) {
            app.parley.android.ui.components.CircleButton(Lucide.plus, t("channels.create.title")) { newChannel(nav) }
        }
    }) { top, fade ->
        LazyColumn(Modifier.fillMaxSize().then(fade), contentPadding = PaddingValues(top = top, bottom = 32.dp)) {
            val o = overview
            if (o == null) item(key = "loading") { app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Rows, 4) }
            else {
                val following = o.list("following")
                if (following.isNotEmpty()) {
                    item(key = "f-label") { SectionLabel(t("channels.following")) }
                    items(following, key = { "f:" + it.optString("id") }) { c -> androidx.compose.foundation.layout.Column(moves()) { ChannelRow(c, nav, showFollow = false) } }
                }
                item(key = "d-label") { SectionLabel(t("channels.discover")) }
                val discover = o.list("discover")
                if (discover.isEmpty()) item(key = "d-none") { Txt(t("channels.discoverEmpty"), P.type.subhead, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp)) }
                items(discover, key = { "d:" + it.optString("id") }) { c -> androidx.compose.foundation.layout.Column(moves()) { ChannelRow(c, nav, showFollow = true) } }
            }
        }
    }
}

/** A new channel: its name and what it's about, in a drawer no taller than that. Anyone can find and follow it. */
fun newChannel(nav: Navigator) = app.parley.android.ui.components.Sheets.show(t("channels.create.title")) { close ->
    val repo = ParleyApp.instance.repo
    var name by remember { mutableStateOf("") }
    var about by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Field(name, { if (it.length <= 40) name = it }, t("channels.create.name"))
        Field(about, { if (it.length <= 240) about = it }, t("groups.community.about"), lines = 2)
        Spacer(Modifier.height(2.dp))
        PrimaryButton(if (busy) t("channels.native.making") else t("channels.create"), Modifier.fillMaxWidth(), enabled = name.isNotBlank() && !busy) {
            busy = true
            repo.scope.launch {
                val res = repo.action("createChannelAction", JSONArray().put(JSONObject().put("name", name.trim()).put("description", about.trim()).put("visibility", "discoverable")).toString())
                kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Main) {
                    busy = false
                    val id = res?.optString("channelId").orEmpty()
                    if (res?.optBoolean("ok") == true && id.isNotEmpty()) {
                        close()
                        nav.push(Route.Channel(id))
                    } else Toasts.show(app.parley.android.ui.settings.failText(res))
                }
            }
        }
    }
}

/**
 * One channel: its posts as a feed, oldest at the top and newest by the bottom (as WhatsApp shows them), with reactions, polls
 * and comments. Its owner and admins write posts from the box at the bottom.
 */
@Composable
fun ChannelScreen(nav: Navigator, channelId: String) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    // What it had last is here at once; opened for the first time, its name and its foot are known already from the list it was opened from.
    var view by remember { mutableStateOf(repo.had("channelView", JSONArray().put(channelId).toString())?.optJSONObject("view")) }
    val known = remember { repo.had("channelOverview")?.optJSONObject("overview")?.let { o -> (o.list("following") + o.list("discover")).firstOrNull { it.optString("id") == channelId } } }
    var failed by remember { mutableStateOf(false) }
    var tick by remember { mutableIntStateOf(0) }
    LaunchedEffect(channelId, tick) {
        val since = ReactLines.moves
        val res = repo.load("channelView", JSONArray().put(channelId).toString())
        if (res?.optBoolean("ok") == true) {
            view = res.optJSONObject("view")?.also { v -> v.list("posts").forEach { p -> p.put("reactions", JSONArray(ReactLines.held(p.optString("id"), p.list("reactions"), since))) } }
            repo.action("markChannelSeen", JSONArray().put(channelId).toString())
        } else failed = true
    }
    val ch = view?.optJSONObject("channel") ?: known
    val role = ch?.optString("role").orEmpty()
    val canPost = role == "owner" || role == "admin" || role == "editor"
    val following = ch?.optBoolean("following") == true
    val posts = view?.list("posts").orEmpty().reversed()
    val c = P.colors
    val muted = ch?.optBoolean("muted") == true
    val top = app.parley.android.ui.components.pageTop()
    val behind = app.parley.android.ui.components.rememberGlassSource(c.background)
    fun follow(on: Boolean) = scope.launch {
        val res = repo.action("followChannelAction", JSONArray().put(channelId).put(on).toString())
        if (res?.optBoolean("ok") == true) tick++ else Toasts.show(t("errors.network"))
    }
    fun mute() = scope.launch {
        // Shown at once, then told.
        view = view?.let { v -> JSONObject(v.toString()).also { it.optJSONObject("channel")?.put("muted", !muted) } }
        val res = repo.action("setChannelMuted", JSONArray().put(channelId).put(!muted).toString())
        if (res?.optBoolean("ok") != true) { Toasts.show(t("errors.network")); tick++ }
    }
    // The channel's page over it (ChannelInfo.kt): opened from its name at the top, which travels up into it and back.
    var infoUp by remember { mutableStateOf(false) }
    var infoOpen by remember { mutableStateOf(false) }
    val spots = remember { HeadSpots() }
    val share = remember { androidx.compose.animation.core.Animatable(0f) }
    val feed = androidx.compose.foundation.lazy.rememberLazyListState()
    var find by remember { mutableStateOf<String?>(null) }
    // How far the search has opened: the two bars change over with it (ChannelBars.kt).
    val seek by androidx.compose.animation.core.animateFloatAsState(if (find != null) 1f else 0f, if (app.parley.android.ui.theme.LocalReduceMotion.current) androidx.compose.animation.core.tween(1) else app.parley.android.ui.theme.Motion.springOf(0.36f, if (find != null) 0.1f else 0f), label = "seek")
    var listing by remember { mutableStateOf(false) }
    var matchAt by remember { mutableIntStateOf(0) }
    androidx.compose.runtime.DisposableEffect(infoOpen) {
        val mine: () -> Unit = { infoOpen = false }
        if (infoOpen) nav.layer = mine
        onDispose { if (nav.layer === mine) nav.layer = null }
    }
    val looking = find?.trim()?.lowercase().orEmpty()
    // Newest first, as the feed is laid from its foot. The feed stays whole and moves from match to match.
    val newest = remember(posts) { posts.reversed() }
    val matches = remember(newest, looking) { if (looking.isEmpty()) emptyList() else newest.filter { looking in it.optString("body").lowercase() || looking in it.optJSONObject("poll")?.optString("question").orEmpty().lowercase() } }
    val now = matchAt.coerceIn(0, (matches.size - 1).coerceAtLeast(0))
    suspend fun go(id: String) {
        val i = newest.indexOfFirst { it.optString("id") == id }
        if (i < 0) return
        // To the middle of what is seen between the two bars.
        val size = feed.layoutInfo.visibleItemsInfo.firstOrNull { it.key == id }?.size ?: 260
        val seen = feed.layoutInfo.run { viewportSize.height - beforeContentPadding - afterContentPadding }
        feed.animateScrollToItem(i, -((seen - size) / 2).coerceAtLeast(0))
    }
    LaunchedEffect(looking) { matchAt = 0; listing = false; if (looking.isNotEmpty()) { kotlinx.coroutines.delay(260); matches.firstOrNull()?.let { go(it.optString("id")) } } }
    val context = androidx.compose.ui.platform.LocalContext.current
    fun endFind() { find = null; listing = false }
    val density = androidx.compose.ui.platform.LocalDensity.current
    // As high as the foot will be, from the first: measured only once it was there, the posts jumped up by its height.
    val barFoot = with(androidx.compose.foundation.layout.WindowInsets) { navigationBars }.getBottom(density)
    var foot by remember { mutableIntStateOf(barFoot + with(density) { 64.dp.roundToPx() }) }
    val come = remember { androidx.compose.animation.core.Animatable(if (view != null) 1f else 0f) }
    LaunchedEffect(view == null) { if (view != null) come.animateTo(1f, androidx.compose.animation.core.tween(220)) }
    val openInfo = { infoUp = true; infoOpen = true }
    val settings by repo.settings.collectAsStateWithLifecycle()
    // As a chat (channel-bars.tsx): glass over the feed, the posts fading as they go up under it, on the chats' own background.
    Box(Modifier.fillMaxSize().ground(c).imePadding()) {
        // Under its own page it is out of reach, for a screen reader too.
        val hush = if (infoUp) Modifier.clearAndSetSemantics { } else Modifier
        val asList by androidx.compose.animation.core.animateFloatAsState(if (listing && find != null) 1f else 0f, androidx.compose.animation.core.tween(260), label = "asList")
        Box(Modifier.fillMaxSize().glassSource(behind).then(hush)) {
            // The ground of a chat, giving way to the plain one of a list.
            if (asList < 1f) Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - asList }.chatPaper()) { app.parley.android.ui.thread.Wallpapers.Layer(app.parley.android.ui.thread.Wallpapers.chatWallpaper(null, settings)) }
            when {
                failed -> Txt(t("channels.feed.missingTitle"), P.type.callout, color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.align(Alignment.Center).fillMaxWidth().padding(40.dp))
                view == null -> Box(Modifier.padding(top = top + 64.dp)) { app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Bubbles, 6) }
                posts.isEmpty() -> ChannelNote(ch!!, following, Modifier.align(Alignment.Center))
                else -> Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - asList) * come.value }) {
                    androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.thread.LocalFind provides (find?.trim().orEmpty())) {
                        LazyColumn(Modifier.fillMaxSize().glassTop(c, wash = 0.2f) { (top + 60.dp).toPx() }, state = feed, reverseLayout = true, contentPadding = PaddingValues(top = top + 66.dp, bottom = with(density) { foot.toDp() } + 6.dp)) {
                            itemsIndexed(newest, key = { _, it -> it.optString("id") }) { i, p ->
                                val before = newest.getOrNull(i + 1)
                                val day = app.parley.android.data.Fmt.dayLabel(p.optLong("at"))
                                Column(Modifier.fillMaxWidth()) {
                                    if (before == null || app.parley.android.data.Fmt.dayLabel(before.optLong("at")) != day) Box(Modifier.fillMaxWidth().padding(vertical = 10.dp), contentAlignment = Alignment.Center) {
                                        Txt(day, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 18.sp), weight = FontWeight.Medium, modifier = Modifier.clip(CircleShape).background(c.bubbleIn.copy(alpha = 0.86f)).padding(horizontal = 12.dp, vertical = 3.dp))
                                    }
                                    // Posts minutes apart read as one run, named once.
                                    val first = before == null || p.optLong("at") - before.optLong("at") > 5 * 60_000 || app.parley.android.data.Fmt.dayLabel(before.optLong("at")) != day
                                    PostCard(p, ch!!, nav, role, first) { tick++ }
                                }
                            }
                        }
                    }
                }
            }
            if (ch != null && asList > 0.01f) Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = asList; translationY = (1f - asList) * 12.dp.toPx() }.background(c.background.copy(alpha = 0f)).glassTop(c) { (top + 58.dp).toPx() }) {
                ChannelFound(ch, matches, looking, top, with(density) { foot.toDp() }) { p ->
                    matchAt = matches.indexOf(p).coerceAtLeast(0); listing = false
                    scope.launch { go(p.optString("id")) }
                }
            }
        }
        app.parley.android.ui.components.GlassOver(behind) {
            Box(Modifier.fillMaxWidth().then(hush).padding(start = 16.dp, end = 16.dp, top = top + 8.dp)) {
                if (ch == null) app.parley.android.ui.components.CircleButton(Lucide.chevronLeft, t("common.back"), Modifier.railKey(0), size = 44.dp, iconSize = 26.dp) { nav.pop() }
                else ChannelTop(
                    ch, seek, find, spots, { if (infoUp) share.value.coerceAtLeast(0.0001f) else 0f }, onBack = { if (find != null) endFind() else nav.pop() }, onOpen = openInfo, onFind = { find = it },
                    onDate = { calendar(posts) { id -> scope.launch { listing = false; go(id) } } },
                ) {
                    var moreAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
                    app.parley.android.ui.components.CircleButton(Lucide.ellipsis, t("channels.feed.more"), Modifier.onGloballyPositioned { moreAt = it.boundsInWindow() }, size = 44.dp) {
                        app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(listOfNotNull(
                            app.parley.android.ui.components.MenuItem("info", t("channels.info.title"), Lucide.info) { openInfo() },
                            // A follower's search and mute are at the foot; the people who write here have the box there instead.
                            if (canPost && posts.isNotEmpty()) app.parley.android.ui.components.MenuItem("search", t("common.search"), Lucide.search) { find = "" } else null,
                            if (canPost) app.parley.android.ui.components.MenuItem("insights", t("channels.insights.title"), Lucide.chartColumn) { insights(channelId) } else null,
                            if (canPost && following && role != "owner") app.parley.android.ui.components.MenuItem("mute", t(if (muted) "chats.swipe.unmute" else "chats.swipe.mute"), if (muted) Lucide.bell else Lucide.bellOff) { mute() } else null,
                            if (following && role != "owner") app.parley.android.ui.components.MenuItem("leave", t("channels.leave"), Lucide.logOut, danger = true, divider = true) { follow(false) } else null,
                        ), anchor = moreAt))
                    }
                }
            }
            if (ch != null) Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().then(hush), contentAlignment = Alignment.BottomCenter) {
                // Whoever writes here has the box; searched, it gives way to the same bar.
                if (canPost && seek < 0.5f) Column(Modifier.onSizeChanged { foot = it.height }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - seek * 2f).coerceIn(0f, 1f) }) {
                    ChannelBooked(view?.list("scheduled").orEmpty(), role) { tick++ }
                    ChannelComposer(nav, channelId) { tick++ }
                }
                if (!canPost || seek > 0.02f) Box(Modifier.onSizeChanged { if (!canPost || seek >= 0.5f) foot = it.height }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (canPost) seek.coerceIn(0f, 1f) else 1f; clip = false }) {
                    ChannelFoot(
                        if (canPost) 1f else seek, find, matches.size, now, listing,
                        // Not followed: following it is the one thing to do. Followed: muting it.
                        when { canPost -> null; following -> FootDoes(t(if (muted) "chats.swipe.unmute" else "chats.swipe.mute"), false) { mute() }; else -> FootDoes(t("channels.follow"), true) { follow(true) } },
                        onStep = { by -> val n = (now + by).coerceIn(0, matches.lastIndex.coerceAtLeast(0)); matchAt = n; matches.getOrNull(n)?.let { m -> scope.launch { go(m.optString("id")) } } },
                        onListing = { on -> listing = on; if (!on) matches.getOrNull(now)?.let { m -> scope.launch { go(m.optString("id")) } } },
                        onSearch = { find = "" }, onShare = { shareLink(context, ch) },
                    )
                }
            }
        }
        if (ch != null && infoUp) ChannelPage(
            infoOpen, spots, share, ch, posts,
            ChannelDoes(
                patch = { change -> view = view?.let { v -> JSONObject(v.toString()).also { it.optJSONObject("channel")?.change() } } },
                follow = { follow(it) },
                mute = { mute() },
                search = { find = "" },
                day = { id -> scope.launch { go(id) } },
                gone = { infoOpen = false; nav.pop() },
                reload = { tick++ },
            ),
            onClose = { infoOpen = false }, onGone = { infoUp = false },
        )
    }
}

/** A channel with nothing to read here yet: what it is about, and why there is nothing. */
@Composable
private fun ChannelNote(ch: JSONObject, following: Boolean, modifier: Modifier) {
    val c = P.colors
    val owner = ch.optString("role") == "owner"
    Column(modifier.padding(horizontal = 32.dp).padding(bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        val about = ch.optString("description")
        if (about.isNotBlank()) Txt(about, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), align = TextAlign.Center, modifier = Modifier.widthIn(max = 340.dp).clip(RoundedCornerShape(22.dp)).background(c.bubbleIn).padding(horizontal = 16.dp, vertical = 12.dp))
        Txt(t(if (!following && !owner) "channels.feed.followHint" else if (owner) "channels.feed.emptyOwner" else "channels.feed.emptyFollower"), P.type.subhead, color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 300.dp))
    }
}

@Composable
private fun PostCard(p: JSONObject, ch: JSONObject, nav: Navigator, role: String, first: Boolean, onChanged: () -> Unit) {
    val owner = role == "owner"
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val c = P.colors
    val id = p.optString("id")
    var reactions by remember(id, p) { mutableStateOf(p.list("reactions")) }
    var poll by remember(id, p) { mutableStateOf(p.optJSONObject("poll")) }
    val media = p.optString("media").takeIf { it.isNotBlank() && it != "null" }
    var at by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    val mayChange = owner || p.optBoolean("byMe")
    val context = androidx.compose.ui.platform.LocalContext.current
    fun run(action: String, args: JSONArray, done: String) = repo.scope.launch {
        val res = repo.action(action, args.toString())
        Toasts.show(if (res?.optBoolean("ok") == true) done else app.parley.android.ui.settings.failText(res))
        onChanged()
    }
    // Tapped, what can be done with it: copying its words, and for whoever may, changing or deleting it.
    fun menu() {
        val words = p.optString("body")
        val rows = listOfNotNull(
            if (words.isNotBlank()) app.parley.android.ui.components.MenuItem("copy", t("common.copy"), Lucide.copy) {
                context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("", words))
                Toasts.show(t("channels.post.copied"))
            } else null,
            if (mayChange) app.parley.android.ui.components.MenuItem("edit", t("channels.post.edit"), Lucide.pencil) {
                app.parley.android.ui.chats.TextEdit.open(t("channels.post.editTitle"), t("channels.composer.placeholder"), words, 2000, multiline = true) { run("editChannelPost", JSONArray().put(id).put(it), t("channels.post.edited")) }
            } else null,
            if (mayChange) app.parley.android.ui.components.MenuItem("delete", t("common.delete"), Lucide.trash, danger = true, divider = true) {
                app.parley.android.ui.components.Confirm.show(t("channels.post.deleteTitle"), t("channels.post.deleteText"), t("common.delete"), danger = true) { run("deleteChannelPost", JSONArray().put(id), t("channels.post.deleted")) }
            } else null,
        )
        if (rows.isNotEmpty()) app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(rows, anchor = at))
    }
    val staff = role == "owner" || role == "admin" || role == "editor"
    val full = media != null || poll != null
    Box(Modifier.fillMaxWidth().padding(start = 12.dp, end = 44.dp, top = if (first) 6.dp else 1.5.dp, bottom = 1.5.dp)) {
        val menuNow = androidx.compose.runtime.rememberUpdatedState { menu() }
        Column(Modifier.widthIn(max = 460.dp).then(if (full) Modifier.fillMaxWidth() else Modifier.width(androidx.compose.foundation.layout.IntrinsicSize.Max)).onGloballyPositioned { at = it.boundsInWindow() }.semantics { onClick { menu(); true } }.pointerInput(id) { detectTapGestures(onLongPress = { menuNow.value() }, onDoubleTap = { menuNow.value() }) }.clip(RoundedCornerShape(20.dp)).background(c.bubbleIn).border(0.5.dp, c.border, RoundedCornerShape(20.dp))) {
            if (media != null) {
                var bmp by remember(media) { mutableStateOf<Bitmap?>(repo.cachedPicture("/media/$media")) }
                LaunchedEffect(media) { if (bmp == null) bmp = repo.picture("/media/$media") }
                Box(Modifier.fillMaxWidth().heightIn(min = 160.dp).padding(3.dp).clip(RoundedCornerShape(17.dp)).background(c.muted), contentAlignment = Alignment.Center) {
                    bmp?.let { Image(it.remembered(), null, contentScale = ContentScale.FillWidth, modifier = Modifier.fillMaxWidth()) } ?: Icon(Lucide.image, c.mutedForeground, size = 26.dp)
                }
            }
            Column(Modifier.fillMaxWidth().padding(start = 14.dp, end = 12.dp, top = 8.dp)) {
                if (first) Txt(ch.optString("name"), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = app.parley.android.ui.theme.nameInk(ch.optInt("hue"), c.dark), weight = FontWeight.SemiBold, maxLines = 1)
                val body = p.optString("body")
                val find = app.parley.android.ui.thread.LocalFind.current
                if (body.isNotBlank()) androidx.compose.foundation.text.BasicText(remember(body, find, c.dark) { app.parley.android.ui.thread.linked(body, find) }, style = P.type.body.copy(fontSize = 16.sp, lineHeight = 21.8.sp, color = c.foreground), modifier = Modifier.padding(top = 1.dp))
            }
            poll?.let { pl -> ChannelPoll(pl) { choices ->
                scope.launch {
                    val res = repo.action("voteInPoll", JSONArray().put(id).put(JSONArray(choices)).toString())
                    if (res?.optBoolean("ok") == true) poll = res.optJSONObject("poll") else Toasts.show(t("thread.native.voteFailed"))
                }
            } }
            // Thumbs up and down in one pill (post-thumbs.tsx), any other reaction beside it on the same glass, a plus for more, and when it was posted at the far end.
            // They go on to another line when there are many; the time stands in the corner, beside the last of them or under it.
            androidx.compose.foundation.layout.FlowRow(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 8.dp, bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                val press = { e: String -> ReactLines.press(repo.scope, id, reactions, e, { em, on -> sendReaction(id, em, on) }, { reactions = it }, { Toasts.show(t("errors.network")) }) }
                PostThumbs(reactions, press)
                reactions.filter { it.optString("emoji") != UP && it.optString("emoji") != DOWN && it.optInt("count") > 0 }.forEach { r ->
                    androidx.compose.runtime.key(r.optString("emoji")) { PostReaction(r.optString("emoji"), r.optInt("count"), r.optBoolean("mine")) { press(r.optString("emoji")) } }
                }
                PostReactionAdd { app.parley.android.ui.thread.reactSheet { e -> if (reactions.none { it.optString("emoji") == e && it.optBoolean("mine") }) press(e) } }
                Row(Modifier.weight(1f).align(Alignment.Bottom), horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.End), verticalAlignment = Alignment.CenterVertically) {
                    val quiet = P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 15.sp, fontFeatureSettings = "tnum")
                    if (staff && p.has("views")) Row(Modifier.semantics { contentDescription = t("channels.post.views", "count" to p.optInt("views")) }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        Icon(Lucide.eye, c.mutedForeground, size = 13.dp, stroke = 2f)
                        Txt(app.parley.android.data.Fmt.number(p.optInt("views")), quiet, color = c.mutedForeground)
                    }
                    val time = app.parley.android.data.Fmt.clock(p.optLong("at"))
                    Txt(if (p.has("editedAt")) t("channels.post.editedAt", "time" to time) else time, quiet, color = c.mutedForeground, maxLines = 1)
                }
            }
            if (ch.optBoolean("comments", true)) {
                val comments = p.optInt("comments")
                Box(Modifier.fillMaxWidth().height(0.7.dp).background(c.foreground.copy(alpha = 0.09f)))
                Row(Modifier.fillMaxWidth().height(42.dp).press(scaleTo = 0.99f) { nav.push(Route.ChannelComments(id)) }.padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Lucide.messageCircle, c.foreground, size = 17.dp, stroke = 1.9f)
                    Txt(if (comments > 0) t("channels.post.comments", "count" to comments) else t("channels.comments.leave"), P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                    Icon(Lucide.chevronRight, c.mutedForeground, size = 16.dp, stroke = 2f)
                }
            }
        }
    }
}

/** A channel's poll as the server gives it: its options as words, each one's share once the reader may see it (channel-poll.tsx). */
@Composable
private fun ChannelPoll(poll: JSONObject, onVote: (List<Int>) -> Unit) {
    val options = poll.optJSONArray("options")?.let { a -> List(a.length()) { a.optString(it) } } ?: emptyList()
    fun numbers(name: String) = poll.optJSONArray(name)?.let { a -> List(a.length()) { a.optDouble(it) } }
    val mine = numbers("mine")?.map { it.toInt() } ?: emptyList()
    val shares = numbers("shares")
    val counts = numbers("counts")
    val multi = poll.optBoolean("multi")
    val closed = poll.optLong("endsAt").let { it > 0 && System.currentTimeMillis() >= it }
    Column(Modifier.padding(start = 14.dp, end = 14.dp, top = 10.dp)) {
        Txt(poll.optString("question"), P.type.headline)
        Spacer(Modifier.height(8.dp))
        options.forEachIndexed { k, words ->
            val share = shares?.getOrNull(k)?.toFloat()
            app.parley.android.ui.components.FillBar(words, on = k in mine, share = share, value = counts?.getOrNull(k)?.toInt()?.toString() ?: share?.let { "${Math.round(it * 100)}%" }, enabled = !closed) {
                onVote(if (multi) (if (k in mine) mine - k else (mine + k).sorted()) else (if (k in mine) emptyList() else listOf(k)))
            }
        }
        Txt(if (poll.has("voters")) t("channels.poll.voters", "count" to poll.optInt("voters")) else t(if (shares == null) "channels.poll.voteToSee" else "channels.poll.totalsOnly"), P.type.caption, color = P.colors.mutedForeground, modifier = Modifier.padding(top = 6.dp))
    }
}

/** The box at the bottom of a channel for its owner and admins. */
@Composable
private fun PostBox(placeholder: String = t("channels.composer.placeholder"), editing: String? = null, onDrop: () -> Unit = {}, onPost: (String) -> Unit) {
    val c = P.colors
    var field by remember { mutableStateOf(androidx.compose.ui.text.input.TextFieldValue("")) }
    val text = field.text
    val put = { s: String -> field = androidx.compose.ui.text.input.TextFieldValue(s, androidx.compose.ui.text.TextRange(s.length)) }
    val focus = androidx.compose.ui.platform.LocalFocusManager.current
    val here = remember { androidx.compose.ui.focus.FocusRequester() }
    // One being changed: its words are in the box, with a cross to leave it as it was.
    LaunchedEffect(editing) { if (editing != null) { put(editing); runCatching { here.requestFocus() } } }
    Row(Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal = 12.dp, vertical = 8.dp), verticalAlignment = Alignment.Bottom) {
        androidx.compose.animation.AnimatedVisibility(editing != null) {
            Box(Modifier.padding(end = 8.dp).size(48.dp).liquidGlass(c, CircleShape).semantics { contentDescription = t("common.cancel") }.press(scaleTo = 0.92f) { put(""); focus.clearFocus(); onDrop() }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.foreground, size = 21.dp, stroke = 2f) }
        }
        Box(Modifier.weight(1f).heightIn(min = 48.dp).liquidGlass(c, RoundedCornerShape(24.dp)).padding(horizontal = 18.dp, vertical = 13.dp)) {
            val hint = app.parley.android.ui.components.rememberHint()
            if (text.isEmpty()) hint.Show { Txt(placeholder, P.type.body, color = c.mutedForeground) }
            BasicTextField(field, { if (it.text.length <= 500) field = it }, textStyle = P.type.body.copy(color = c.foreground), cursorBrush = SolidColor(c.foreground), maxLines = 6, keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences), modifier = Modifier.focusRequester(here).hinted(hint).fillMaxWidth())
        }
        Spacer(Modifier.width(8.dp))
        Box(Modifier.size(48.dp).testTag("comment-send").metal(c, CircleShape).press(enabled = text.isNotBlank(), haptic = true) {
            onPost(text.trim())
            put("")
            focus.clearFocus()
        }, contentAlignment = Alignment.Center) { Icon(Lucide.arrowUp, c.metalText, size = 22.dp, stroke = 2.2f) }
    }
}

/** A post's comments, oldest first, with a box to add one. One held: copied, and your own changed or taken out (with a moment to undo it). */
@Composable
fun ChannelCommentsScreen(nav: Navigator, postId: String) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val c = P.colors
    val asked = JSONArray().put(postId).toString()
    var thread by remember { mutableStateOf(repo.had("channelComments", asked)?.optJSONObject("thread")) }
    var tick by remember { mutableIntStateOf(0) }
    LaunchedEffect(postId) { repo.linkEvents.collect { if (it.optString("channelPost") == postId) tick++ } }
    LaunchedEffect(tick) { thread = repo.load("channelComments", asked).optJSONObject("thread") ?: JSONObject() }
    val comments = thread?.list("comments").orEmpty()
    val moderator = thread?.optBoolean("moderator") == true
    // Taken out here: gone from the list at once, and from the channel once the moment to undo it is over (or the page is left).
    val leaving = remember { androidx.compose.runtime.mutableStateMapOf<String, kotlinx.coroutines.Job>() }
    var last by remember { mutableStateOf<String?>(null) }
    fun remove(id: String) {
        last = id
        leaving[id] = repo.scope.launch {
            try { kotlinx.coroutines.delay(5_000) } finally {
                if (leaving.containsKey(id)) kotlinx.coroutines.withContext(kotlinx.coroutines.NonCancellable) {
                    val res = repo.action("deleteChannelComment", JSONArray().put(id).toString())
                    kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Main) {
                        if (res?.optBoolean("ok") != true) { leaving.remove(id); Toasts.show(app.parley.android.ui.settings.failText(res)) }
                        if (last == id) last = null
                        tick++
                    }
                }
            }
        }
    }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { leaving.values.toList().forEach { it.cancel() } } }
    var editing by remember { mutableStateOf<JSONObject?>(null) }
    val shown = comments.filter { it.optString("id") !in leaving }
    PillPage(Modifier.imePadding(), header = { BackHeader(t("channels.comments.title"), onBack = { nav.pop() }) }) { top, fade -> Column(Modifier.fillMaxSize()) {
        LazyColumn(Modifier.weight(1f).fillMaxWidth().then(fade), contentPadding = PaddingValues(top = top + 8.dp, bottom = 8.dp)) {
            if (thread == null) item(key = "loading") { app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Rows, 4) }
            else if (shown.isEmpty()) item(key = "none") { Txt(t("channels.comments.emptyTitle") + "\n" + t("channels.comments.emptyText"), P.type.subhead, color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(30.dp)) }
            items(shown, key = { it.optString("id") }) { cm -> androidx.compose.foundation.layout.Column(moves()) {
                val who = cm.optJSONObject("author") ?: JSONObject()
                val mine = cm.optBoolean("mine")
                var at by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
                val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
                val menu = {
                    feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress)
                    app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(listOfNotNull(
                        app.parley.android.ui.components.MenuItem("copy", t("common.copy"), Lucide.copy) { app.parley.android.ui.components.copyWords(ParleyApp.instance, cm.optString("body")); Toasts.show(t("common.copied")) },
                        if (mine) app.parley.android.ui.components.MenuItem("edit", t("thread.msg.edit"), Lucide.pencil) { editing = cm } else null,
                        if (mine || moderator) app.parley.android.ui.components.MenuItem("delete", t("common.delete"), Lucide.trash2, danger = true, divider = true) { remove(cm.optString("id")) } else null,
                    ), anchor = at))
                }
                Row(Modifier.fillMaxWidth().onGloballyPositioned { at = it.boundsInWindow() }.combinedClickable(interactionSource = null, indication = app.parley.android.ui.components.PressLook.of(0.985f), onLongClick = menu, onClick = menu).padding(horizontal = 16.dp, vertical = 8.dp).testTag("comment")) {
                    Avatar(who.optString("name"), who.optInt("hue"), who.optString("photo"), 36.dp)
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Txt(if (mine) t("common.you") else who.optString("name"), P.type.subhead, weight = FontWeight.SemiBold)
                            val role = cm.optString("role")
                            if (role == "owner" || role == "admin") { Spacer(Modifier.width(6.dp)); Txt(if (role == "owner") t("channels.comments.ownerTag") else t("channels.comments.adminTag"), P.type.caption, color = c.mutedForeground) }
                            Spacer(Modifier.weight(1f))
                            Txt(listOfNotNull(t("thread.edited").takeIf { cm.optBoolean("edited") }, When.short(cm.optLong("at"))).joinToString(" · "), P.type.caption, color = c.mutedForeground)
                        }
                        Txt(cm.optString("body"), P.type.body)
                    }
                }
            } }
        }
        app.parley.android.ui.components.Folds(last != null) {
            Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 4.dp), horizontalArrangement = Arrangement.Center) {
                Row(
                    Modifier.height(40.dp).liquidGlass(c, CircleShape).press(scaleTo = 0.95f, haptic = true) { last?.let { id -> val j = leaving.remove(id); last = null; j?.cancel() } }.padding(start = 13.dp, end = 17.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(Lucide.undo2, c.foreground, size = 16.dp, stroke = 2.1f)
                    Txt(t("chats.plan.undo"), P.type.callout.copy(fontSize = 15.sp), weight = FontWeight.SemiBold)
                }
            }
        }
        PostBox(t("channels.comments.placeholder"), editing?.optString("body"), onDrop = { editing = null }) { text ->
            val of = editing
            editing = null
            // Changed: shown at once, then told.
            if (of != null) thread = thread?.let { th -> JSONObject(th.toString()).also { n -> n.list("comments").firstOrNull { it.optString("id") == of.optString("id") }?.put("body", text)?.put("edited", true) } }
            scope.launch {
                val res = repo.action("commentOnPost", JSONArray().put(postId).put(text).apply { if (of != null) put(of.optString("id")) }.toString())
                if (res?.optBoolean("ok") != true) Toasts.show(app.parley.android.ui.settings.failText(res))
                tick++
            }
        }
    } }
}


/** A channel's picture (channel-parts.tsx ChannelAvatar): its initials on its colour, or for Parley's own channel the app's mark on
 *  the app's ink, whatever the theme. */
@Composable
fun ChannelFace(c: JSONObject, size: androidx.compose.ui.unit.Dp) {
    val shape = CircleShape
    if (c.optBoolean("official")) Box(
        Modifier.size(size).clip(shape).background(androidx.compose.ui.graphics.Color(0xFF151311)).border(1.dp, androidx.compose.ui.graphics.Color.White.copy(alpha = 0.1f), shape),
        contentAlignment = Alignment.Center,
    ) { app.parley.android.ui.components.LogoMark(androidx.compose.ui.graphics.Color(0xFFF6F2EA), size * 0.46f) }
    else Avatar(c.optString("name"), c.optInt("hue"), c.optString("photo"), size, shape = shape)
}
