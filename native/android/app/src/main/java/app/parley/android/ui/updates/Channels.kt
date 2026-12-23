package app.parley.android.ui.updates

import app.parley.android.ui.components.edgeTop
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.glassSource
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.zIndex
import androidx.compose.ui.draw.drawBehind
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

private val QUICK = listOf("👍", "❤️", "😂", "😮", "🙏")

private fun JSONObject.list(name: String): List<JSONObject> = optJSONArray(name)?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList()

/** The Channels part of the Updates tab: the ones followed (newest post, unread), and a way to find more. */
fun LazyListScope.channelsSection(nav: Navigator, overview: JSONObject?) {
    // The website's Channels part: a heading with a + to make one, the ones followed (or a card saying they show here), then
    // Discover, a card of channels to follow.
    item(key = "channels-label") {
        Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 18.dp, top = 22.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(t("channels.navLabel"), P.type.title.copy(fontSize = 19.sp, lineHeight = 28.5.sp, letterSpacing = 0.sp), modifier = Modifier.weight(1f))
            app.parley.android.ui.components.CircleButton(Lucide.plus, t("channels.create.title")) { nav.push(Route.NewChannel) }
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
    LaunchedEffect(Unit) { overview = repo.action("channelOverview", "[]")?.optJSONObject("overview") }
    Column(Modifier.fillMaxSize().background(P.colors.background)) {
        // Making one's own is the + at the top, as on Updates, not a card above the channels to follow.
        BackHeader(t("channels.navLabel"), onBack = { nav.pop() }) {
            app.parley.android.ui.components.CircleButton(Lucide.plus, t("channels.create.title")) { nav.push(Route.NewChannel) }
        }
        LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 32.dp)) {
            val o = overview
            if (o == null) item(key = "loading") { app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Rows, 4) }
            else {
                val following = o.list("following")
                if (following.isNotEmpty()) {
                    item(key = "f-label") { SectionLabel("Following") }
                    items(following, key = { "f:" + it.optString("id") }) { c -> ChannelRow(c, nav, showFollow = false) }
                }
                item(key = "d-label") { SectionLabel(t("channels.discover")) }
                val discover = o.list("discover")
                if (discover.isEmpty()) item(key = "d-none") { Txt(t("channels.discoverEmpty"), P.type.subhead, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp)) }
                items(discover, key = { "d:" + it.optString("id") }) { c -> ChannelRow(c, nav, showFollow = true) }
            }
        }
    }
}

/** A new channel: its name and what it's about. Anyone can find and follow it. */
@Composable
fun NewChannelScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var name by remember { mutableStateOf("") }
    var about by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxSize().background(P.colors.background).imePadding()) {
        BackHeader(t("channels.create.title"), onBack = { nav.pop() })
        Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Field(name, { if (it.length <= 40) name = it }, t("channels.create.name"))
            Field(about, { if (it.length <= 240) about = it }, t("groups.community.about"))
            Txt(t("channels.native.createNote"), P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 6.dp))
            Spacer(Modifier.height(6.dp))
            PrimaryButton(if (busy) t("channels.native.making") else t("channels.create"), Modifier.fillMaxWidth(), enabled = name.isNotBlank() && !busy) {
                busy = true
                scope.launch {
                    val res = repo.action("createChannelAction", JSONArray().put(JSONObject().put("name", name.trim()).put("description", about.trim()).put("visibility", "discoverable")).toString())
                    busy = false
                    val id = res?.optString("channelId").orEmpty()
                    if (res?.optBoolean("ok") == true && id.isNotEmpty()) {
                        nav.pop()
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
    var view by remember { mutableStateOf<JSONObject?>(null) }
    var failed by remember { mutableStateOf(false) }
    var tick by remember { mutableIntStateOf(0) }
    LaunchedEffect(channelId, tick) {
        val since = ReactLines.moves
        val res = repo.action("channelView", JSONArray().put(channelId).toString())
        if (res?.optBoolean("ok") == true) {
            view = res.optJSONObject("view")?.also { v -> v.list("posts").forEach { p -> p.put("reactions", JSONArray(ReactLines.held(p.optString("id"), p.list("reactions"), since))) } }
            repo.action("markChannelSeen", JSONArray().put(channelId).toString())
        } else failed = true
    }
    val ch = view?.optJSONObject("channel")
    val role = ch?.optString("role").orEmpty()
    val canPost = role == "owner" || role == "admin" || role == "editor"
    val following = ch?.optBoolean("following") == true
    val posts = view?.list("posts").orEmpty().reversed()
    val c = P.colors
    val muted = ch?.optBoolean("muted") == true
    val top = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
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
    // How far the search has come out of its key; the rest of the bar steps aside as it does.
    var seek by remember { androidx.compose.runtime.mutableFloatStateOf(0f) }
    androidx.compose.runtime.DisposableEffect(infoOpen) {
        val mine: () -> Unit = { infoOpen = false }
        if (infoOpen) nav.layer = mine
        onDispose { if (nav.layer === mine) nav.layer = null }
    }
    val looking = find?.trim()?.lowercase().orEmpty()
    val shown = if (looking.isEmpty()) posts else posts.filter { looking in it.optString("body").lowercase() || looking in it.optJSONObject("poll")?.optString("question").orEmpty().lowercase() }
    var foot by remember { mutableIntStateOf(0) }
    val density = androidx.compose.ui.platform.LocalDensity.current
    // One picture: large at the head of the feed, and carried by the scroll into its place in the header, never in both. The
    // header's is the one drawn; the feed only keeps its room and says where that is.
    val spot = remember(density, top) { FeedHead(feed, density, with(density) { top.toPx() }) }
    val openInfo = {
        spots.face = spot.shown()
        if (spot.words() > 0.5f) { spots.name = spot.barName; spots.nameSp = 16f } else { spots.name = spot.name; spots.nameSp = 24f }
        infoUp = true; infoOpen = true
    }
    // As a chat (channel-feed.tsx): glass keys and the channel's mark and name over the feed, the posts fading as they go up under them.
    Box(Modifier.fillMaxSize().background(c.background).imePadding()) {
        // Under its own page it is out of reach, for a screen reader too.
        val hush = if (infoUp) Modifier.clearAndSetSemantics { } else Modifier
        Box(Modifier.fillMaxSize().glassSource(behind).then(hush)) {
            when {
                failed -> Txt(app.parley.android.data.t("channels.feed.missingTitle"), P.type.callout, color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.align(Alignment.Center).fillMaxWidth().padding(40.dp))
                view == null -> Box(Modifier.padding(top = top + 64.dp)) { app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Bubbles, 6) }
                // Nothing posted yet: the channel's picture, name and followers in the middle of the page, a little above it,
                // rather than sunk to the foot where the newest post would be.
                posts.isEmpty() -> Box(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), contentAlignment = Alignment.Center) {
                    Box(Modifier.fillMaxWidth().padding(bottom = 72.dp)) { ChannelHead(ch!!, following, true, spot, infoUp, find != null, openInfo) }
                }
                else -> LazyColumn(Modifier.fillMaxSize().edgeTop(top), state = feed, reverseLayout = true, contentPadding = PaddingValues(top = top + 72.dp, bottom = with(density) { foot.toDp() } + 8.dp)) {
                    items(shown.reversed(), key = { it.optString("id") }) { p -> PostCard(p, nav, role == "owner") { tick++ } }
                    if (looking.isEmpty()) item(key = "head") { ChannelHead(ch!!, following, false, spot, infoUp, find != null, openInfo) }
                }
            }
        }
        app.parley.android.ui.components.GlassOver(behind) {
            Row(Modifier.fillMaxWidth().then(hush).graphicsLayer { alpha = (1f - seek * 2.4f).coerceIn(0f, 1f) }.padding(start = 10.dp, end = 10.dp, top = top + 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                app.parley.android.ui.components.CircleButton(Lucide.chevronLeft, t("common.back"), size = 44.dp, iconSize = 26.dp) { nav.pop() }
                if (ch != null) Row(Modifier.weight(1f).height(44.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        Modifier.weight(1f).height(44.dp).semantics { contentDescription = t("channels.info.title") }.press(scaleTo = 0.97f) { openInfo() },
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                    // While they are up in the page they aren't here.
                    Box(Modifier.size(40.dp).onGloballyPositioned { spot.bar = it.boundsInWindow() }.graphicsLayer {
                        alpha = if (infoUp) 0f else 1f
                        val to = spot.shown()
                        if (spot.bar.width > 0f) {
                            transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0f, 0f)
                            scaleX = to.width / spot.bar.width; scaleY = scaleX
                            translationX = to.left - spot.bar.left; translationY = to.top - spot.bar.top
                        }
                    }) {
                        // Drawn at its large size and brought down, so it is sharp at both.
                        Box(Modifier.requiredSize(84.dp).graphicsLayer { scaleX = 40f / 84f; scaleY = scaleX }) { ChannelFace(ch, 84.dp) }
                    }
                    Column(Modifier.weight(1f).graphicsLayer { alpha = spot.words() }) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Txt(ch.optString("name"), P.type.headline.copy(fontSize = 16.sp, lineHeight = 20.sp, letterSpacing = (-0.16).sp), weight = FontWeight.Bold, maxLines = 1, modifier = Modifier.weight(1f, fill = false).onGloballyPositioned { spot.barName = it.boundsInWindow() }.graphicsLayer { alpha = if (infoUp) 0f else 1f })
                            if (ch.optBoolean("official")) app.parley.android.ai.AiBadge()
                            if (muted) Icon(Lucide.bellOff, c.mutedForeground, size = 13.dp, stroke = 2f)
                        }
                        Txt(t("channels.followers", "count" to ch.optInt("followers")), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.graphicsLayer { alpha = 1f - share.value.coerceIn(0f, 1f) })
                    }
                    }
                    var moreAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
                    app.parley.android.ui.components.CircleButton(Lucide.ellipsis, t("channels.feed.more"), Modifier.onGloballyPositioned { moreAt = it.boundsInWindow() }, size = 44.dp) {
                        app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(listOfNotNull(
                            app.parley.android.ui.components.MenuItem("info", t("channels.info.title"), Lucide.info) { openInfo() },
                            if (posts.isNotEmpty()) app.parley.android.ui.components.MenuItem("search", t("common.search"), Lucide.search) { find = "" } else null,
                            if (canPost) app.parley.android.ui.components.MenuItem("insights", t("channels.insights.title"), Lucide.chartColumn) { insights(channelId) } else null,
                            if (following && role != "owner") app.parley.android.ui.components.MenuItem("mute", t(if (muted) "chats.swipe.unmute" else "chats.swipe.mute"), if (muted) Lucide.bell else Lucide.bellOff) { mute() } else null,
                            if (following && role != "owner") app.parley.android.ui.components.MenuItem("leave", t("channels.leave"), Lucide.logOut, danger = true, divider = true) { follow(false) } else null,
                        ), anchor = moreAt))
                    }
                }
            }
            if (find != null) app.parley.android.ui.components.MorphSearch(find.orEmpty(), { find = it }, t("settings.search.placeholder"), t("common.close"), Modifier.padding(start = 10.dp, end = 10.dp, top = top + 8.dp), onStep = { seek = it }, onClose = { find = null })
            if (ch != null) Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().onSizeChanged { foot = it.height }) {
                if (canPost) PostBox { text ->
                    scope.launch {
                        val res = repo.action("postToChannel", JSONArray().put(channelId).put(text).toString())
                        if (res?.optBoolean("ok") == true) tick++ else Toasts.show(app.parley.android.ui.settings.failText(res))
                    }
                }
                // Not followed: following it is the one thing to do. Followed: muting it, where a chat's box would be.
                else Box(Modifier.fillMaxWidth().navigationBarsPadding().padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 10.dp), contentAlignment = Alignment.Center) {
                    if (following) Box(
                        Modifier.height(48.dp).widthIn(min = 160.dp).liquidGlass(c, CircleShape).semantics { this.role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.97f) { mute() }.padding(horizontal = 24.dp),
                        contentAlignment = Alignment.Center,
                    ) { Txt(t(if (muted) "chats.swipe.unmute" else "chats.swipe.mute"), P.type.headline.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold) }
                    else PrimaryButton(t("channels.follow"), Modifier.fillMaxWidth().widthIn(max = 420.dp)) { follow(true) }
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
                day = { id -> val at = posts.reversed().indexOfFirst { it.optString("id") == id }; if (at >= 0) scope.launch { feed.animateScrollToItem(at) } },
                gone = { infoOpen = false; nav.pop() },
                reload = { tick++ },
            ),
            onClose = { infoOpen = false }, onGone = { infoUp = false },
        )
    }
}

/** Where the channel's large picture stands in its feed, and how far the scroll has carried it into the header. */
private class FeedHead(val feed: androidx.compose.foundation.lazy.LazyListState, val density: androidx.compose.ui.unit.Density, val top: Float) {
    /** The picture's and the name's places in the header; the name's in the feed. */
    var bar by mutableStateOf(androidx.compose.ui.geometry.Rect.Zero)
    var barName by mutableStateOf(androidx.compose.ui.geometry.Rect.Zero)
    var name by mutableStateOf(androidx.compose.ui.geometry.Rect.Zero)
    /** Where it was laid out, for a feed with nothing in it, which is not a list. */
    var still by mutableStateOf<androidx.compose.ui.geometry.Rect?>(null)
    private fun px(dp: Float) = dp * density.density

    /** The large picture's top as it stands this frame, or null once it has gone up out of the feed. */
    private fun faceTop(): Float? {
        still?.let { return it.top }
        val at = feed.layoutInfo
        val head = at.visibleItemsInfo.firstOrNull { it.key == "head" } ?: return null
        // The feed is laid from its foot up.
        return at.viewportSize.height - at.beforeContentPadding - head.offset - head.size + px(16f)
    }

    /** Where the one picture is drawn now. */
    fun shown(): androidx.compose.ui.geometry.Rect {
        val y = faceTop() ?: return bar
        val size = px(84f)
        val x = still?.left ?: ((feed.layoutInfo.viewportSize.width - size) / 2f)
        val k = (1f - (y - bar.top) / px(72f)).coerceIn(0f, 1f)
        val w = size + (bar.width - size) * k
        val l = x + (bar.left - x) * k
        val t = y + (bar.top - y) * k
        return androidx.compose.ui.geometry.Rect(l, t, l + w, t + w)
    }

    /** The words in the feed go as they come up to the header (`down`: how far under the picture they start), then the header's come. */
    fun left(down: Float): Float = faceTop()?.let { ((it + px(down) - top - px(52f)) / px(22f)).coerceIn(0f, 1f) } ?: 0f
    fun words(): Float = faceTop()?.let { ((top + px(52f) - it - px(128f)) / px(18f)).coerceIn(0f, 1f) } ?: 1f
}

@Composable
private fun ChannelHead(ch: JSONObject, following: Boolean, empty: Boolean, spot: FeedHead, away: Boolean, own: Boolean, onOpen: () -> Unit) {
    if (empty) androidx.compose.runtime.DisposableEffect(spot) { onDispose { spot.still = null } }
    Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        // Its room: the header draws it. While the header is a search field the feed draws its own.
        Box(Modifier.size(84.dp).then(if (empty) Modifier.onGloballyPositioned { spot.still = it.boundsInWindow() } else Modifier).press(onClick = onOpen)) { if (own) ChannelFace(ch, 84.dp) }
        Spacer(Modifier.height(12.dp))
        Row(Modifier.graphicsLayer { alpha = if (away) 0f else spot.left(112f) }, verticalAlignment = Alignment.CenterVertically) {
            Txt(ch.optString("name"), P.type.title, align = TextAlign.Center, modifier = Modifier.onGloballyPositioned { spot.name = it.boundsInWindow() })
            if (ch.optBoolean("official")) { Spacer(Modifier.width(6.dp)); app.parley.android.ai.AiBadge() }
        }
        Spacer(Modifier.height(2.dp))
        Txt(app.parley.android.data.t("channels.info.summary", "followers" to app.parley.android.data.t("channels.followers", "count" to ch.optInt("followers"))), P.type.subhead, color = P.colors.mutedForeground, align = TextAlign.Center, modifier = Modifier.graphicsLayer { alpha = spot.left(128f) })
        val about = ch.optString("description")
        if (about.isNotBlank()) Txt(about, P.type.body, align = TextAlign.Center, modifier = Modifier.padding(top = 10.dp))
        val owner = ch.optString("role") == "owner"
        if (!following && !owner) Txt(app.parley.android.data.t("channels.feed.followHint"), P.type.subhead, color = P.colors.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 16.dp))
        else if (empty) Txt(app.parley.android.data.t(if (owner) "channels.feed.emptyOwner" else "channels.feed.emptyFollower"), P.type.subhead, color = P.colors.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 16.dp).widthIn(max = 300.dp))
    }
}

@Composable
private fun PostCard(p: JSONObject, nav: Navigator, owner: Boolean, onChanged: () -> Unit) {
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
    Column(Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 5.dp)) {
        Column(Modifier.onGloballyPositioned { at = it.boundsInWindow() }.press(scaleTo = 0.99f) { menu() }.widthIn(max = 520.dp).clip(RoundedCornerShape(18.dp)).background(c.bubbleIn).border(0.5.dp, c.border, RoundedCornerShape(18.dp))) {
            if (media != null) {
                var bmp by remember(media) { mutableStateOf<Bitmap?>(repo.cachedPicture("/media/$media")) }
                LaunchedEffect(media) { if (bmp == null) bmp = repo.picture("/media/$media") }
                Box(Modifier.fillMaxWidth().heightIn(min = 160.dp).padding(3.dp).clip(RoundedCornerShape(15.dp)).background(c.muted), contentAlignment = Alignment.Center) {
                    bmp?.let { Image(it.remembered(), null, contentScale = ContentScale.FillWidth, modifier = Modifier.fillMaxWidth()) } ?: Icon(Lucide.image, c.mutedForeground, size = 26.dp)
                }
            }
            val body = p.optString("body")
            if (body.isNotBlank()) Txt(body, P.type.body, modifier = Modifier.padding(start = 14.dp, end = 14.dp, top = 10.dp))
            poll?.let { pl -> ChannelPoll(pl) { choices ->
                scope.launch {
                    val res = repo.action("voteInPoll", JSONArray().put(id).put(JSONArray(choices)).toString())
                    if (res?.optBoolean("ok") == true) poll = res.optJSONObject("poll") else Toasts.show(t("thread.native.voteFailed"))
                }
            } }
            Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 12.dp, top = 6.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                if (p.has("editedAt")) Txt(t("thread.edited") + " ", P.type.caption, color = c.mutedForeground)
                val at = p.optLong("at")
                val day = When.short(at)
                Txt(if (day == When.clock(at)) day else "$day, ${When.clock(at)}", P.type.caption, color = c.mutedForeground)
                Spacer(Modifier.weight(1f))
                if (p.has("views")) Txt("${p.optInt("views")} views", P.type.caption, color = c.mutedForeground)
            }
        }
        // Thumbs up and down in one pill (post-thumbs.tsx), any other reaction a chip beside it, and the comments.
        Row(Modifier.padding(top = 6.dp, start = 4.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
            val press = { e: String -> ReactLines.press(repo.scope, id, reactions, e, { em, on -> sendReaction(id, em, on) }, { reactions = it }, { Toasts.show(t("errors.network")) }) }
            PostThumbs(reactions, press)
            reactions.filter { it.optString("emoji") != UP && it.optString("emoji") != DOWN && it.optInt("count") > 0 }.take(3).forEach { r ->
                val mine = r.optBoolean("mine")
                Row(
                    Modifier.height(40.dp).clip(CircleShape).background(if (mine) c.foreground.copy(alpha = 0.12f) else c.card).glassRim(c, CircleShape)
                        .press(scaleTo = 0.9f) { press(r.optString("emoji")) }.padding(horizontal = 12.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp),
                ) {
                    Txt(r.optString("emoji"), P.type.subhead)
                    Txt(app.parley.android.data.Fmt.number(r.optInt("count")), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = c.foreground, weight = FontWeight.SemiBold)
                }
            }
            Spacer(Modifier.weight(1f))
            val comments = p.optInt("comments")
            Row(Modifier.clip(CircleShape).press { nav.push(Route.ChannelComments(id)) }.padding(horizontal = 8.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Lucide.messageCircle, c.mutedForeground, size = 16.dp)
                if (comments > 0) { Spacer(Modifier.width(4.dp)); Txt("$comments", P.type.caption, color = c.mutedForeground) }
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
private fun PostBox(placeholder: String = t("channels.composer.placeholder"), onPost: (String) -> Unit) {
    val c = P.colors
    var text by remember { mutableStateOf("") }
    val focus = androidx.compose.ui.platform.LocalFocusManager.current
    Row(Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal = 12.dp, vertical = 8.dp), verticalAlignment = Alignment.Bottom) {
        Box(Modifier.weight(1f).heightIn(min = 48.dp).liquidGlass(c, RoundedCornerShape(24.dp), face = if (c.dark) 0.6f else 0.7f).padding(horizontal = 18.dp, vertical = 13.dp)) {
            if (text.isEmpty()) Txt(placeholder, P.type.body, color = c.mutedForeground)
            BasicTextField(text, { if (it.length <= 4000) text = it }, textStyle = P.type.body.copy(color = c.foreground), cursorBrush = SolidColor(c.foreground), maxLines = 6, keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences), modifier = Modifier.fillMaxWidth())
        }
        Spacer(Modifier.width(8.dp))
        Box(Modifier.size(48.dp).clip(CircleShape).background(c.foreground).press(enabled = text.isNotBlank(), haptic = true) {
            onPost(text.trim())
            text = ""
            focus.clearFocus()
        }, contentAlignment = Alignment.Center) { Icon(Lucide.arrowUp, c.background, size = 22.dp, stroke = 2.2f) }
    }
}

/** A post's comments, oldest first, with a box to add one. */
@Composable
fun ChannelCommentsScreen(nav: Navigator, postId: String) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var thread by remember { mutableStateOf<JSONObject?>(null) }
    var tick by remember { mutableIntStateOf(0) }
    LaunchedEffect(tick) { thread = repo.action("channelComments", JSONArray().put(postId).toString())?.optJSONObject("thread") }
    val comments = thread?.list("comments").orEmpty()
    Column(Modifier.fillMaxSize().background(P.colors.background).imePadding()) {
        BackHeader(t("channels.comments.title"), onBack = { nav.pop() })
        LazyColumn(Modifier.weight(1f).fillMaxWidth(), contentPadding = PaddingValues(vertical = 8.dp)) {
            if (thread == null) item(key = "loading") { app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Bubbles, 4) }
            else if (comments.isEmpty()) item(key = "none") { Txt(t("channels.comments.emptyTitle") + "\n" + t("channels.comments.emptyText"), P.type.subhead, color = P.colors.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(30.dp)) }
            items(comments, key = { it.optString("id") }) { cm ->
                val who = cm.optJSONObject("author") ?: JSONObject()
                Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp)) {
                    Avatar(who.optString("name"), who.optInt("hue"), who.optString("photo"), 36.dp)
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Txt(if (cm.optBoolean("mine")) "You" else who.optString("name"), P.type.subhead, weight = FontWeight.SemiBold)
                            val role = cm.optString("role")
                            if (role == "owner" || role == "admin") { Spacer(Modifier.width(6.dp)); Txt(if (role == "owner") t("channels.comments.ownerTag") else t("channels.comments.adminTag"), P.type.caption, color = P.colors.mutedForeground) }
                            Spacer(Modifier.weight(1f))
                            Txt(When.short(cm.optLong("at")), P.type.caption, color = P.colors.mutedForeground)
                        }
                        Txt(cm.optString("body"), P.type.body)
                    }
                }
            }
        }
        PostBox(t("channels.comments.placeholder")) { text ->
            scope.launch {
                val res = repo.action("commentOnPost", JSONArray().put(postId).put(text).toString())
                if (res?.optBoolean("ok") == true) tick++ else Toasts.show(app.parley.android.ui.settings.failText(res))
            }
        }
    }
}


/** A channel's picture (channel-parts.tsx ChannelAvatar): its initials on its colour, or for Parley's own channel the app's mark on
 *  the app's ink, whatever the theme. */
@Composable
fun ChannelFace(c: JSONObject, size: androidx.compose.ui.unit.Dp) {
    // Rounded to sit with the 22dp cards and rows around it (a 46dp face takes 19dp corners), not a sharper tile inside them.
    val shape = RoundedCornerShape(size * 0.41f)
    if (c.optBoolean("official")) Box(
        Modifier.size(size).clip(shape).background(androidx.compose.ui.graphics.Color(0xFF151311)).border(1.dp, androidx.compose.ui.graphics.Color.White.copy(alpha = 0.1f), shape),
        contentAlignment = Alignment.Center,
    ) { app.parley.android.ui.components.LogoMark(androidx.compose.ui.graphics.Color(0xFFF6F2EA), size * 0.46f) }
    else Avatar(c.optString("name"), c.optInt("hue"), c.optString("photo"), size, shape = shape)
}
