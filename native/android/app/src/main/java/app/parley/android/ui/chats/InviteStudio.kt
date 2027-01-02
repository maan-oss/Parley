package app.parley.android.ui.chats

import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.animation.togetherWith
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableDoubleStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.math.max
import kotlin.math.min

/**
 * The design of an invite, all of it in one place (invite-studio.tsx): a small copy of the invite itself at the top, alive, and under it what
 * can be changed, a kind at a time. Everything is seen, or heard, the moment it is chosen, and kept with the plan being made.
 */
internal object InviteStudio {
    private val TABS = listOf("background" to "chats.plan.background", "effects" to "calls.effects.title", "opening" to "chats.plan.opening", "music" to "status.music.title", "text" to "status.compose.mode.text", "link" to "chats.plan.linkPreview")
    val SHADES = listOf("#d81e3a", "#f0457c", "#f58f2a", "#f3c644", "#2f9e5b", "#1f9aa8", "#2f6fe0", "#7a48d6", "#a2623a", "#f4efe6", "#23232a")
    fun open(d: PlanDraft, id: String?, key: String?, onCamera: () -> Unit, onPhotos: () -> Unit) {
        InviteSheets.show(t("chats.plan.design"), fixed = true) { _ -> Studio(d, id, key, onCamera, onPhotos) }
    }

    @Composable
    private fun ColumnScope.Studio(d: PlanDraft, id: String?, key: String?, onCamera: () -> Unit, onPhotos: () -> Unit) {
        var tab by remember { mutableStateOf("background") }
        // A run of its own for each time it is opened to be seen.
        var run by remember { mutableIntStateOf(0) }
        val music = rememberInviteMusic(d.tuneNow) { d.songNew ?: d.songId?.let { s -> if (id != null && key != null) InviteSong.fetch(id, key, s) else null } }
        LaunchedEffect(music) { if (d.playNext) { d.playNext = false; music.play() } }
        val high = (LocalConfiguration.current.screenHeightDp * 0.36f).dp
        val at = TABS.indexOfFirst { it.first == tab }
        // What the panel shows stands still while the panel is moving, or being scrolled, and comes alive once it has come to rest.
        val panels = remember { TABS.associate { it.first to androidx.compose.foundation.ScrollState(0) } }
        var settled by remember { mutableStateOf(true) }
        LaunchedEffect(tab) { settled = false; delay(360); settled = true }
        val outer = LocalSceneStill.current
        val linked by androidx.compose.animation.core.animateFloatAsState(if (tab == "link") 1f else 0f, app.parley.android.ui.theme.Motion.springOf(0.36f, 0f), label = "linked")
        Box(Modifier.fillMaxWidth().height(high + 16.dp), contentAlignment = Alignment.Center) {
            // The small phone is kept under the link's picture, so it is as it was when it is come back to, and nothing on it plays again.
            Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen; alpha = 1f - linked; val k = 1f - 0.06f * linked; scaleX = k; scaleY = k }, contentAlignment = Alignment.Center) {
                androidx.compose.runtime.CompositionLocalProvider(LocalSceneStill provides { outer() || linked > 0.99f }) {
                    Phone(high) {
                        key(run) { Stage(d, sealed = run > 0 && d.style?.open.let { it != null && it != "none" }, after = 1100) }
                        androidx.compose.animation.AnimatedVisibility(d.readying, enter = androidx.compose.animation.fadeIn(tween(200)), exit = androidx.compose.animation.fadeOut(tween(260))) {
                            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) { Spinner(Color.White, 54.dp) }
                        }
                    }
                }
                if (tab != "link") Column(Modifier.align(Alignment.BottomCenter).padding(bottom = 8.dp).offset(x = high * (390f / 720f) / 2 + 36.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    androidx.compose.animation.AnimatedVisibility(music.has, enter = androidx.compose.animation.fadeIn(tween(200)) + androidx.compose.animation.scaleIn(tween(260), 0.7f), exit = androidx.compose.animation.fadeOut(tween(160)) + androidx.compose.animation.scaleOut(tween(180), 0.7f)) {
                        Box(Modifier.size(44.dp).glass(P.colors, CircleShape).semantics { contentDescription = t("status.music.title"); selected = music.on }.press(scaleTo = 0.9f) { if (music.on) music.stop() else music.play() }, contentAlignment = Alignment.Center) { MusicBars(music.on) }
                    }
                    Box(Modifier.size(44.dp).glass(P.colors, CircleShape).semantics { contentDescription = t("media.viewer.play") }.press(scaleTo = 0.9f, haptic = true) { run++; if (music.has) music.play() }, contentAlignment = Alignment.Center) { Icon(Lucide.play, P.colors.foreground, size = 18.dp, stroke = 2.1f) }
                }
            }
            if (tab == "link" || linked > 0.01f) Box(Modifier.graphicsLayer { alpha = linked; val k = 0.94f + 0.06f * linked; scaleX = k; scaleY = k }) { LinkPicture(d, id) }
        }
        Tabs(at) { tab = TABS[it].first }
        androidx.compose.runtime.CompositionLocalProvider(LocalSceneStill provides { outer() || !settled || panels.getValue(tab).isScrollInProgress }) {
            // The next kind comes in from its own side as this one goes, both on one short spring.
            androidx.compose.animation.AnimatedContent(
                tab, Modifier.fillMaxWidth().weight(1f).clipToBounds(),
                transitionSpec = {
                    val way = if (TABS.indexOfFirst { it.first == targetState } > TABS.indexOfFirst { it.first == initialState }) 1 else -1
                    val move = tween<androidx.compose.ui.unit.IntOffset>(300, easing = app.parley.android.ui.theme.Motion.Push)
                    (androidx.compose.animation.slideInHorizontally(move) { it * way } + androidx.compose.animation.fadeIn(tween(160))) togetherWith (androidx.compose.animation.slideOutHorizontally(move) { -it * way } + androidx.compose.animation.fadeOut(tween(200))) using null
                },
                label = "studio",
            ) { kind ->
                val pad = if (kind == "background") Modifier else Modifier.padding(horizontal = 16.dp)
                Column(Modifier.fillMaxSize().verticalScroll(panels.getValue(kind)).padding(top = 14.dp, bottom = 28.dp).then(pad), verticalArrangement = Arrangement.spacedBy(18.dp)) {
                    when (kind) {
                        "background" -> PlanComposer.Backgrounds(d, onCamera, onPhotos) {}
                        "effects" -> Effects(d)
                        "opening" -> Openings(d) { run++ }
                        "music" -> Tunes(d, music)
                        "text" -> Words(d)
                        else -> LinkChoice(d)
                    }
                }
            }
        }
    }

    /** The kinds of thing to change: one bar of glass, the chosen one's pill sliding to it. */
    @Composable
    private fun Tabs(at: Int, onPick: (Int) -> Unit) {
        val bar = rememberScrollState()
        val spots = remember { androidx.compose.runtime.mutableStateMapOf<Int, Pair<Float, Float>>() }
        val x = remember { androidx.compose.animation.core.Animatable(-1f) }
        val w = remember { androidx.compose.animation.core.Animatable(0f) }
        var room by remember { mutableIntStateOf(0) }
        val spot = spots[at]
        LaunchedEffect(spot) {
            val (tx, tw) = spot ?: return@LaunchedEffect
            if (x.value < 0f) { x.snapTo(tx); w.snapTo(tw); return@LaunchedEffect }
            val go = app.parley.android.ui.theme.Motion.springOf<Float>(0.34f, 0.12f)
            launch { x.animateTo(tx, go) }; launch { w.animateTo(tw, go) }
            launch { bar.animateScrollTo((tx + tw / 2 - room / 2).toInt().coerceIn(0, bar.maxValue), tween(300, easing = app.parley.android.ui.theme.Motion.Push)) }
        }
        Box(Modifier.fillMaxWidth().onSizeChanged { room = it.width }.horizontalScroll(bar).padding(horizontal = 16.dp, vertical = 2.dp)) {
            Box(Modifier.glass(P.colors, CircleShape).padding(4.dp)) {
                if (spot != null) Box(Modifier.layout { m, _ ->
                    val p = m.measure(Constraints.fixed(w.value.toInt().coerceAtLeast(0), 38.dp.roundToPx()))
                    layout(0, p.height) { p.place(x.value.toInt(), 0) }
                }.metal(P.colors, CircleShape, lifted = false))
                Row {
                    TABS.forEachIndexed { i, (_, words) ->
                        val ink by androidx.compose.animation.animateColorAsState(if (i == at) P.colors.metalText else P.colors.foreground.copy(alpha = 0.86f), tween(180), label = "ink")
                        Box(
                            Modifier.onGloballyPositioned { val a = it.positionInParent().x to it.size.width.toFloat(); if (spots[i] != a) spots[i] = a }.height(38.dp).clip(CircleShape).semantics { selected = i == at }.press(scaleTo = 0.95f) { onPick(i) }.padding(horizontal = 15.dp),
                            contentAlignment = Alignment.Center,
                        ) { Txt(t(words), P.type.subhead.copy(fontSize = 15.sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1) }
                    }
                }
            }
        }
    }

    // A phone's screen, laid out at a phone's own size and made small, so the small one is the real one.
    @Composable
    private fun Phone(high: Dp, content: @Composable () -> Unit) {
        val ink0 = P.colors.foreground
        val shape = RoundedCornerShape(26.dp)
        Box(Modifier.height(high).width(high * (390f / 720f)).clip(shape).background(Color.Black)) {
            Box(Modifier.layout { m, c ->
                val w = 390.dp.roundToPx(); val h = 720.dp.roundToPx()
                val p = m.measure(Constraints.fixed(w, h))
                layout(c.maxWidth, c.maxHeight) { p.placeWithLayer(0, 0) { scaleX = c.maxWidth.toFloat() / w; scaleY = c.maxHeight.toFloat() / h; transformOrigin = TransformOrigin(0f, 0f) } }
            }) { content() }
            Box(Modifier.fillMaxSize().drawBehind { drawRoundRect(ink0.copy(alpha = 0.18f), cornerRadius = CornerRadius(26.dp.toPx()), style = Stroke(1.dp.toPx() * 2)) })
        }
    }

    /** The head of the invite's page with what is chosen on it. */
    @Composable
    private fun Stage(d: PlanDraft, sealed: Boolean, after: Long?, onOpen: () -> Unit = {}) {
        val style = d.style
        val invite = remember { Invite(style ?: InviteStyle(null, "none", "none"), opened = !sealed) }
        invite.style = style ?: InviteStyle(null, "none", "none")
        val me = ParleyApp.instance.repo.me.value
        val name = me?.name.orEmpty()
        val tint = PlanTint.of(d.cover, d.photo)
        val born = remember { System.currentTimeMillis() }
        Box(Modifier.fillMaxSize().pointerInput(Unit) { detectTapGestures { invite.toss(it.x / density, it.y / density) } }) {
            PlanPicture(d.cover, d.photo, Modifier.fillMaxSize().inviteBack(invite))
            InviteLayer(invite)
            InviteFade(tint, 0.74f) { if (invite.shown) 1f else 0f }
            if (invite.shown) {
                Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(start = 24.dp, end = 24.dp, bottom = 48.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(5.dp)) {
                    val shade = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.35f), Offset(0f, 1f), 18f)
                    val size = titleSize(d.title.trim())
                    val title = planTitleStyle(d.font, P.type.largeTitle.copy(fontSize = size.sp, lineHeight = (size * 1.15f).sp, letterSpacing = (-0.9).sp, shadow = shade))
                    val said = d.title.trim().ifEmpty { t("chats.plan.name") }
                    if (invite.fresh) InviteWords(said, title, Modifier.padding(bottom = 5.dp), d.ink) else InkTxt(said, title, d.ink, Modifier.padding(bottom = 5.dp))
                    val line = P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp, shadow = shade)
                    if (d.timeSet) Txt(d.line, line, color = Color.White.copy(alpha = 0.94f), align = TextAlign.Center)
                    if (d.place.isNotBlank()) Txt(d.place, line, color = Color.White.copy(alpha = 0.94f), align = TextAlign.Center, maxLines = 2)
                    val at = d.times.firstOrNull()
                    if (style != null && d.count && d.timeSet && d.times.size == 1 && at != null && at > born) InviteCountdown(at, Modifier.padding(top = 12.dp))
                }
            }
            if (sealed) InviteSeal(invite, name.trim().split(Regex("\\s+")).first(), { PlanFace(name, me?.hue ?: 250, null, 92.dp, src = me?.photo.orEmpty()) }, d.hello, waxOf(d.wax, name), d.font, after) { invite.open(); onOpen() }
        }
    }

    // ----- Tiles -----

    @Composable
    private fun Modifier.ring(on: Boolean, r: Dp): Modifier { val ink = P.colors.foreground; return drawBehind { if (on) { val g = 3.5.dp.toPx(); drawRoundRect(ink, Offset(-g, -g), Size(size.width + 2 * g, size.height + 2 * g), CornerRadius(r.toPx() + g), style = Stroke(2.5.dp.toPx())) } } }
    @Composable
    private fun <T> Tiles(items: List<T>, across: Int, content: @Composable (T, Int, Modifier) -> Unit) {
        Column(Modifier.fillMaxWidth().padding(vertical = 3.dp), verticalArrangement = Arrangement.spacedBy(11.dp)) {
            items.chunked(across).forEachIndexed { r, row ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(11.dp)) {
                    row.forEachIndexed { c, x -> content(x, r * across + c, Modifier.weight(1f)) }
                    repeat(across - row.size) { Spacer(Modifier.weight(1f)) }
                }
            }
        }
    }
    @Composable
    private fun None(on: Boolean, modifier: Modifier, shape: Shape, onPick: () -> Unit) {
        Column(modifier.ring(on, 18.dp).glass(P.colors, shape).semantics { selected = on }.press(scaleTo = 0.96f, haptic = true, onClick = onPick), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterVertically)) {
            Icon(Lucide.ban, P.colors.foreground.copy(alpha = 0.7f), size = 21.dp, stroke = 1.7f)
            Txt(t("calls.effects.none"), P.type.footnote.copy(fontSize = 13.5.sp), color = P.colors.foreground, weight = FontWeight.Medium, maxLines = 1)
        }
    }

    @Composable
    private fun Shades(d: PlanDraft) {
        var mixing by remember { mutableStateOf(false) }
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(5.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            val none = d.shade == null
            Box(Modifier.size(36.dp).ring(none, 18.dp).glass(P.colors, CircleShape).semantics { contentDescription = t("calls.effects.none"); selected = none }.press(scaleTo = 0.9f, haptic = true) { d.shade = null; d.restyle() }, contentAlignment = Alignment.Center) { Icon(Lucide.ban, P.colors.foreground.copy(alpha = 0.75f), size = 17.dp, stroke = 1.8f) }
            SHADES.forEachIndexed { i, hex ->
                val on = d.shade == hex
                Box(Modifier.size(36.dp).ring(on, 18.dp).clip(CircleShape).background(Color(InviteDraw.rgbOf(hex) or (0xFF shl 24))).semantics { contentDescription = t("media.editor.colour") + " " + Fmt.number(i + 1); selected = on }.press(scaleTo = 0.9f, haptic = true) { d.shade = hex; d.restyle() })
            }
            // Any other: mixed on two sliders that open under the row.
            val own = d.shade?.takeIf { it !in SHADES }
            Box(Modifier.size(36.dp).ring(own != null, 18.dp).then(if (own != null) Modifier.clip(CircleShape).background(Color(InviteDraw.rgbOf(own) or (0xFF shl 24))) else Modifier.glass(P.colors, CircleShape)).semantics { contentDescription = t("media.editor.colour"); selected = mixing }.press(scaleTo = 0.9f, haptic = true) { mixing = !mixing }, contentAlignment = Alignment.Center) { Icon(Lucide.pipette, P.colors.foreground, size = 16.dp, stroke = 1.9f) }
        }
        app.parley.android.ui.components.Folds(mixing) { app.parley.android.ui.updates.ColourPicker(d.shade ?: "#d81e3a", alpha = false, light = false, room = false) { d.shade = it.take(7).lowercase(); d.restyle() } }
        }
    }

    @Composable
    private fun Effects(d: PlanDraft) {
        val now = d.style?.fx ?: "none"
        val shape = RoundedCornerShape(18.dp)
        app.parley.android.ui.components.Folds(now != "none") { Column(verticalArrangement = Arrangement.spacedBy(14.dp)) { Shades(d); app.parley.android.ui.components.Segmented(
            (0..2).map { "$it" to "" }, "${d.much}",
            lead = { v ->
                val many = listOf(2, 4, 7)[v.toInt()]; val dots = P.colors.foreground
                androidx.compose.foundation.Canvas(Modifier.width(36.dp).height(14.dp).semantics { contentDescription = t("calls.effects.title") + " " + Fmt.number(v.toInt() + 1) }) {
                    val order = listOf(0, 5, 2, 7, 1, 6, 3, 4)
                    for (i in 0 until 8) drawCircle(dots.copy(alpha = if (order.indexOf(i) < many) 0.95f else 0.22f), 2.3.dp.toPx(), Offset(size.width * ((i % 4) + 0.5f) / 4, size.height * (if (i < 4) 0.2f else 0.8f)))
                }
            },
        ) { d.much = it.toInt(); d.restyle() } } }
        Tiles(listOf("none") + InviteDraw.EFFECTS.dropLast(1), 3) { fx, i, m ->
            val on = now == fx
            if (fx == "none") None(on, m.aspectRatio(0.75f), shape) { d.fx = "none"; d.restyle() }
            else {
                val live = remember(fx) { Invite(InviteStyle(null, fx, "none"), opened = true) }
                live.style = InviteStyle(null, fx, "none", d.shade)
                Box(m.aspectRatio(0.75f).ring(on, 18.dp).clip(shape).planCover(d.cover, d.photo, small = true).semantics { contentDescription = t("calls.effects.title") + " " + Fmt.number(i); selected = on }.press(scaleTo = 0.96f, haptic = true) { d.fx = fx; d.restyle() }) { InviteLayer(live, small = true) }
            }
        }
    }

    @Composable
    private fun Openings(d: PlanDraft, onPlay: () -> Unit) {
        val now = d.style?.open ?: "none"
        val shape = RoundedCornerShape(18.dp)
        val name = ParleyApp.instance.repo.me.value?.name.orEmpty()
        val pick = { o: String -> val new = d.open != o; d.open = o; d.restyle(); if (o != "none" || new) onPlay() }
        Tiles(InviteDraw.OPENINGS, 3) { open, i, m ->
            val on = now == open
            if (open == "none") None(on, m.aspectRatio(0.75f), shape) { pick(open) }
            else {
                val live = remember(open) { Invite(InviteStyle(null, "none", open), opened = false) }
                live.style = InviteStyle(null, "none", open, d.shade)
                Box(m.aspectRatio(0.75f).ring(on, 18.dp).clip(shape).planCover(d.cover, d.photo, small = true).semantics { contentDescription = t("chats.plan.opening") + " " + Fmt.number(i + 1); selected = on }.press(scaleTo = 0.96f, haptic = true) { pick(open) }) {
                    InviteLayer(live, small = true)
                    if (open == "doors") Row(Modifier.fillMaxSize()) { for (side in listOf("door-l", "door-r")) Art(side, Modifier.weight(1f).fillMaxHeight(), ContentScale.FillBounds) }
                    if (open == "envelope") Box(Modifier.fillMaxSize()) {
                        Box(Modifier.align(androidx.compose.ui.BiasAlignment(0f, InviteDraw.WAX_AT.toFloat() * 2 - 1)).fillMaxWidth(0.4f).aspectRatio(1f), contentAlignment = Alignment.Center) {
                            Art("wax", Modifier.fillMaxSize(), ContentScale.Fit)
                            Txt(waxOf(d.wax, name), P.type.caption.copy(fontFamily = inviteFont(5), fontSize = 11.sp), color = Color(0xFF43040D), weight = FontWeight.Bold, maxLines = 1)
                        }
                    }
                }
            }
        }
        app.parley.android.ui.components.Folds(now != "none") { Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
            InviteField(d.hello, { d.hello = it }, t("chats.plan.invited", "name" to name.trim().split(Regex("\\s+")).first()), max = 60)
            app.parley.android.ui.components.Folds(now == "envelope") { Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Txt(t("chats.plan.initials"), P.type.body.copy(fontSize = 17.sp), color = P.colors.foreground, modifier = Modifier.weight(1f).padding(start = 6.dp))
                    Box(Modifier.width(128.dp)) { InviteField(d.wax, { d.wax = it.filterNot(Char::isWhitespace) }, waxOf("", name), max = 4) }
                }
                Shades(d)
            } }
        } }
    }
    @Composable
    private fun Art(name: String, modifier: Modifier, scale: ContentScale) {
        val b by androidx.compose.runtime.produceState<android.graphics.Bitmap?>(null) { value = withContext(Dispatchers.IO) { InviteArt.open(name) } }
        b?.let { Image(remember(it) { it.asImageBitmap() }, null, modifier, contentScale = scale) } ?: Box(modifier)
    }

    // ----- What plays -----

    @Composable
    private fun Tunes(d: PlanDraft, music: InviteMusic) {
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        var cutting by remember { mutableStateOf<Triple<File, String, Double>?>(null) }
        var busy by remember { mutableStateOf(false) }
        var problem by remember { mutableStateOf<String?>(null) }
        val choose = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
            if (uri != null) scope.launch {
                problem = null; busy = true; music.stop()
                val got = app.parley.android.data.Documents.copy(context, uri)
                val tags = got?.let { withContext(Dispatchers.IO) { app.parley.android.ui.updates.songTags(it.file) } }
                busy = false
                if (got == null || tags == null || tags.third <= 0) problem = t("status.music.unreadable")
                else if (got.size > 80L * 1024 * 1024) { got.file.delete(); problem = t("status.music.tooBig") }
                else cutting = Triple(got.file, tags.second ?: got.name.replace(Regex("\\.[a-zA-Z0-9]{2,5}$"), "").replace('_', ' ').trim().take(80), tags.third)
            }
        }
        testSong?.let { s -> LaunchedEffect(s) { cutting = s; testSong = null } }
        val now = d.tuneNow
        val own = now?.startsWith("own") == true
        val shape = RoundedCornerShape(18.dp)
        val cut = cutting
        if (cut != null) key(cut.first) {
            Cutter(cut.first, cut.second, cut.third, onCancel = { cutting = null }) { file ->
                cutting = null; d.songNew = file; d.songId = null; d.songName = cut.second; d.tune = "own"; d.playNext = true
            }
        } else Row(Modifier.fillMaxWidth().ring(own, 20.dp).glass(P.colors, RoundedCornerShape(20.dp)).press(scaleTo = 0.98f) {
            if (d.songName.isEmpty()) choose.launch(arrayOf("audio/*"))
            else if (own) { if (music.on) music.stop() else music.play() }
            else { d.playNext = true; d.tune = "own" }
        }.padding(10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Box(Modifier.size(48.dp).clip(RoundedCornerShape(13.dp)).background(P.colors.foreground.copy(alpha = 0.12f)), contentAlignment = Alignment.Center) { if (busy) Spinner(P.colors.foreground, 18.dp) else if (own) MusicBars(music.on) else Icon(Lucide.upload, P.colors.foreground, size = 20.dp, stroke = 1.9f) }
            Txt(d.songName.ifEmpty { t("status.music.choose") }, P.type.body.copy(fontSize = 16.sp), color = P.colors.foreground, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
            if (d.songName.isNotEmpty()) Box(Modifier.height(38.dp).glass(P.colors, CircleShape).press(scaleTo = 0.95f) { choose.launch(arrayOf("audio/*")) }.padding(horizontal = 14.dp), contentAlignment = Alignment.Center) { Txt(t("status.music.another"), P.type.subhead.copy(fontSize = 14.sp), color = P.colors.foreground, weight = FontWeight.SemiBold, maxLines = 1) }
        }
        problem?.let { Txt(it, P.type.footnote.copy(fontSize = 13.5.sp), color = Color(0xFFFF8A80), modifier = Modifier.padding(horizontal = 6.dp)) }
        Tiles(InviteDraw.SCENES + "none", 4) { tune, i, m ->
            val on = if (tune == "none") now == null else now == tune
            if (tune == "none") None(on, m.aspectRatio(1f), shape) { d.tune = "none" }
            else Box(m.aspectRatio(1f).ring(on, 18.dp).clip(shape).planCover(PLAN_SCENE_FIRST + i, small = true).semantics { contentDescription = t("status.music.title") + " " + Fmt.number(i + 1); selected = on }.press(scaleTo = 0.95f, haptic = true) {
                if (on) { if (music.on) music.stop() else music.play() } else { d.playNext = true; d.tune = tune }
            }.background(Color.Black.copy(alpha = 0.3f)), contentAlignment = Alignment.Center) { if (on) MusicBars(music.on) else Icon(Lucide.play, Color.White, size = 20.dp, stroke = 2.1f) }
        }
    }
    /** For the screen tests, which have no files to pick from: a song as chosen. */
    internal var testSong by mutableStateOf<Triple<File, String, Double>?>(null)

    private fun mmss(s: Double) = "${(s / 60).toInt()}:${(s % 60).toInt().toString().padStart(2, '0')}"
    @androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
    @Composable
    private fun Cutter(file: File, title: String, total: Double, onCancel: () -> Unit, onCut: (File) -> Unit) {
        val ink0 = P.colors.foreground
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        var long by remember { mutableIntStateOf(30) }
        val span = min(long.toDouble(), total)
        var start by remember { mutableDoubleStateOf(max(0.0, min(total - span, total / 3))) }
        var playing by remember { mutableStateOf(true) }
        var at by remember { mutableDoubleStateOf(0.0) }
        var peaks by remember { mutableStateOf<List<Float>?>(null) }
        var busy by remember { mutableStateOf(false) }
        var failed by remember { mutableStateOf(false) }
        val player = remember { runCatching { androidx.media3.exoplayer.ExoPlayer.Builder(context).build().apply { setMediaItem(androidx.media3.common.MediaItem.fromUri(Uri.fromFile(file))); prepare() } }.getOrNull() }
        DisposableEffect(Unit) { onDispose { player?.release() } }
        LaunchedEffect(Unit) { peaks = withContext(Dispatchers.Default) { app.parley.android.ui.updates.songPeaks(file, 72) } ?: List(72) { 0.35f + 0.3f * kotlin.math.abs(kotlin.math.sin(it * 0.7f)) } }
        LaunchedEffect(playing, start, span) {
            val p = player ?: return@LaunchedEffect
            if (!playing) { p.pause(); return@LaunchedEffect }
            p.seekTo((start * 1000).toLong()); p.play()
            while (true) { androidx.compose.animation.core.withInfiniteAnimationFrameNanos { }; at = p.currentPosition / 1000.0; if (at >= start + span || p.playbackState == androidx.media3.common.Player.STATE_ENDED) p.seekTo((start * 1000).toLong()) }
        }
        Column(Modifier.fillMaxWidth().glass(P.colors, RoundedCornerShape(22.dp)).padding(14.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Column(Modifier.weight(1f).padding(start = 4.dp)) {
                    Txt(title, P.type.body.copy(fontSize = 16.sp), color = P.colors.foreground, weight = FontWeight.SemiBold, maxLines = 1)
                    Txt("${mmss(start)} – ${mmss(start + span)}", P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = P.colors.foreground.copy(alpha = 0.6f))
                }
                Box(Modifier.size(44.dp).metal(P.colors, CircleShape).semantics { contentDescription = t(if (playing) "status.music.stop" else "status.music.listen") }.press(scaleTo = 0.92f) { playing = !playing }, contentAlignment = Alignment.Center) { Icon(if (playing) Lucide.pause else Lucide.play, P.colors.metalText, size = 18.dp, stroke = 2.2f) }
            }
            androidx.compose.foundation.Canvas(
                Modifier.fillMaxWidth().height(70.dp).clip(RoundedCornerShape(16.dp)).background(Color.Black.copy(alpha = 0.18f)).semantics { contentDescription = t("status.music.part") }
                    .pointerInput(span) { detectHorizontalDragGestures { ch, dx -> ch.consume(); start = (start + dx / size.width * total).coerceIn(0.0, max(0.0, total - span)) } },
            ) {
                val bars = peaks ?: List(72) { 0.1f }
                val step = size.width / bars.size; val w = step * 0.62f
                bars.forEachIndexed { i, v ->
                    val p = (i + 0.5) / bars.size
                    val tall = (6 + v * 46).dp.toPx()
                    drawRoundRect(ink0.copy(alpha = if (p >= start / total && p <= (start + span) / total) 1f else 0.24f), Offset(i * step + (step - w) / 2, (size.height - tall) / 2), Size(w, tall), CornerRadius(w / 2))
                }
                val x = (start / total * size.width).toFloat(); val wide = (span / total * size.width).toFloat(); val g = 4.dp.toPx()
                drawRoundRect(ink0, Offset(x + 1.dp.toPx(), g), Size(wide - 2.dp.toPx(), size.height - 2 * g), CornerRadius(12.dp.toPx()), style = Stroke(2.dp.toPx()))
                if (playing && at in start..(start + span)) { val px = (at / total * size.width).toFloat(); drawLine(ink0, Offset(px, 2 * g), Offset(px, size.height - 2 * g), 2.dp.toPx()) }
            }
            if (total > 16) {
                val seconds = { n: Int -> Fmt.number(n) + " " + Fmt.unit(android.icu.util.MeasureUnit.SECOND, n.toLong(), short = true).second.trimEnd('.') }
                app.parley.android.ui.components.Segmented(listOf(15, 30, 60).filter { it == 15 || it < total + 15 }.map { "$it" to seconds(it) }, "$long") { long = it.toInt(); start = start.coerceAtMost(max(0.0, total - min(long.toDouble(), total))) }
            }
            if (failed) Txt(t("status.music.unreadable"), P.type.footnote.copy(fontSize = 13.5.sp), color = Color(0xFFFF8A80))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.height(48.dp).glass(P.colors, CircleShape).press(scaleTo = 0.96f) { onCancel() }.padding(horizontal = 20.dp), contentAlignment = Alignment.Center) { Txt(t("common.cancel"), P.type.body.copy(fontSize = 16.sp), color = P.colors.foreground, weight = FontWeight.SemiBold) }
                Box(Modifier.weight(1f).height(48.dp).metal(P.colors, CircleShape).press(enabled = !busy, scaleTo = 0.97f, haptic = true) {
                    busy = true; playing = false; failed = false
                    scope.launch { val f = InviteSong.cut(file, start, span); busy = false; if (f == null) failed = true else onCut(f) }
                }, contentAlignment = Alignment.Center) { if (busy) Spinner(P.colors.metalText, 16.dp) else Txt(t("status.music.add"), P.type.body.copy(fontSize = 16.sp), color = P.colors.metalText, weight = FontWeight.SemiBold) }
            }
        }
    }

    // ----- Its words -----

    @Composable
    private fun Words(d: PlanDraft) {
        val said = d.title.trim().ifEmpty { t("chats.plan.name") }
        Tiles((0 until PLAN_INKS).toList(), 4) { ink, _, m ->
            val on = d.ink == ink
            Box(m.height(56.dp).ring(on, 16.dp).clip(RoundedCornerShape(16.dp)).background(Color(0xFF2B2930)).semantics { contentDescription = t("media.editor.colour") + " " + Fmt.number(ink + 1); selected = on }.press(scaleTo = 0.95f, haptic = true) { d.ink = ink }, contentAlignment = Alignment.Center) {
                InkTxt("Aa", planTitleStyle(d.font, P.type.largeTitle.copy(fontSize = 24.sp, lineHeight = 30.sp, letterSpacing = 0.sp)), ink, maxLines = 1, shines = false)
            }
        }
        Tiles((0 until PLAN_FONTS).toList(), 2) { f, _, m ->
            val on = d.font == f
            Box(m.height(68.dp).ring(on, 18.dp).glass(P.colors, RoundedCornerShape(18.dp)).semantics { contentDescription = t("chats.plan.titleStyle") + " " + Fmt.number(f + 1); selected = on }.press(scaleTo = 0.96f, haptic = true) { d.font = f }.padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
                val style = planTitleStyle(f, P.type.largeTitle.copy(fontSize = 21.sp, lineHeight = 28.sp, letterSpacing = (-0.4).sp))
                Txt(said, style, color = P.colors.foreground, weight = style.fontWeight, align = TextAlign.Center, maxLines = 1)
            }
        }
        Row(Modifier.fillMaxWidth().inviteGroup().padding(horizontal = 16.dp).heightIn(min = 54.dp), verticalAlignment = Alignment.CenterVertically) {
            SwitchLine(Lucide.clock, t("chats.plan.countdown"), d.count) { d.count = it }
        }
    }

    // ----- Its link in other apps -----

    /** The very picture the link will have, drawn by the server as it draws the real one, in a message as a chat shows it. */
    @Composable
    private fun LinkPicture(d: PlanDraft, id: String?) {
        var shown by remember { mutableStateOf<androidx.compose.ui.graphics.ImageBitmap?>(null) }
        var busy by remember { mutableStateOf(true) }
        val plan = PlanComposer.lookPlan(d).toString()
        LaunchedEffect(plan, d.cardNew) {
            busy = true
            delay(260)
            val bytes = withContext(Dispatchers.IO) { runCatching { ParleyApp.instance.repo.engine.planCardDraw(plan, d.cardNew ?: ByteArray(0), id.orEmpty()) }.getOrNull() }
            val b = bytes?.takeIf { it.isNotEmpty() }?.let { withContext(Dispatchers.Default) { android.graphics.BitmapFactory.decodeByteArray(it, 0, it.size) } }
            if (b != null) shown = b.asImageBitmap()
            busy = false
        }
        val name = ParleyApp.instance.repo.me.value?.name.orEmpty().trim().split(Regex("\\s+")).first()
        val invited = t("chats.plan.invited", "name" to name)
        val named = d.preview && d.title.isNotBlank()
        Column(Modifier.padding(horizontal = 16.dp).widthIn(max = 420.dp).fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(P.colors.foreground.copy(alpha = 0.11f))) {
            Box(Modifier.fillMaxWidth().aspectRatio(1200f / 630f).background(P.colors.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) {
                shown?.let { Image(it, t("chats.plan.linkPreview"), Modifier.fillMaxSize().graphicsLayer { alpha = if (busy) 0.7f else 1f }, contentScale = ContentScale.Crop) }
                if (busy) Spinner(P.colors.foreground, 22.dp)
            }
            Column(Modifier.padding(start = 14.dp, end = 14.dp, top = 10.dp, bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Txt(if (named) d.title.trim() else invited, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 20.sp), color = P.colors.foreground, weight = FontWeight.SemiBold, maxLines = 1)
                Txt(d.cardLine.trim().ifEmpty { if (named) invited else t("chats.plan.ogText") }, P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = P.colors.foreground.copy(alpha = 0.75f), maxLines = 2)
                Txt("parleymessenger.com", P.type.footnote.copy(fontSize = 13.sp), color = P.colors.foreground.copy(alpha = 0.55f), maxLines = 1)
            }
        }
    }

    @Composable
    private fun LinkChoice(d: PlanDraft) {
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        val choose = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri: Uri? -> if (uri != null) scope.launch { cardOf(context, uri)?.let { d.cardNew = it } } }
        Tiles(listOf(0, 1, 2), 3) { i, _, m ->
            val plain = P.colors.foreground
            val on = d.cardStyle == i
            Box(m.aspectRatio(1.7f).ring(on, 16.dp).glass(P.colors, RoundedCornerShape(16.dp)).semantics { contentDescription = t("chats.plan.linkPreview") + " " + Fmt.number(i + 1); selected = on }.press(scaleTo = 0.95f, haptic = true) { d.cardStyle = i }) {
                androidx.compose.foundation.Canvas(Modifier.fillMaxSize()) {
                    val ink = if (i == 2) Color(0xFF33241A) else plain
                    if (i == 2) drawRoundRect(Color(0xFFFBF2E2), Offset(size.width * 0.17f, size.height * 0.14f), Size(size.width * 0.66f, size.height * 0.72f), CornerRadius(5.dp.toPx()))
                    val lines = listOf(0.24f to 4f, 0.5f to 8f, 0.34f to 4f)
                    var y = if (i == 0) size.height - 34.dp.toPx() else size.height / 2 - 13.dp.toPx()
                    for ((wide, tall) in lines) { val w = size.width * wide; drawRoundRect(ink.copy(alpha = if (tall > 5) 1f else 0.55f), Offset(if (i == 0) 11.dp.toPx() else (size.width - w) / 2, y), Size(w, tall.dp.toPx()), CornerRadius(tall.dp.toPx() / 2)); y += (tall + 5).dp.toPx() }
                }
            }
        }
        Row(Modifier.fillMaxWidth().inviteGroup().padding(horizontal = 16.dp)) { SwitchLine(Lucide.eye, t("chats.plan.showName"), d.preview) { d.preview = it } }
        InviteField(d.cardLine, { d.cardLine = it }, t("chats.plan.ogText"), max = 90)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(Modifier.weight(1f).height(48.dp).glass(P.colors, CircleShape).press(scaleTo = 0.97f) { choose.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp, Alignment.CenterHorizontally)) {
                Icon(Lucide.images, P.colors.foreground, size = 18.dp, stroke = 1.9f)
                Txt(t("media.attach.photos"), P.type.body.copy(fontSize = 16.sp), color = P.colors.foreground, weight = FontWeight.SemiBold)
            }
            if (d.cardNew != null || d.cardPic != null) Box(Modifier.size(48.dp).glass(P.colors, CircleShape).semantics { contentDescription = t("media.photo.remove") }.press(scaleTo = 0.92f) { d.cardNew = null; d.cardPic = null }, contentAlignment = Alignment.Center) { Icon(Lucide.trash, P.colors.foreground, size = 18.dp, stroke = 1.9f) }
        }
        Txt(t("chats.plan.cardPublic"), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = P.colors.foreground.copy(alpha = 0.62f), modifier = Modifier.padding(horizontal = 4.dp))
    }
    /** A picture made a link card's size (1200 by 630), filled and cut to its middle, as a JPEG. */
    private suspend fun cardOf(context: android.content.Context, uri: Uri): ByteArray? = withContext(Dispatchers.Default) {
        runCatching {
            val src = PlanPhotos.prepare(context, uri)?.let { PlanPhotos.bitmapOf(it.full) }?.let { b -> val soft = android.graphics.Bitmap.createBitmap(1200, 630, android.graphics.Bitmap.Config.ARGB_8888); val k = max(1200f / b.width, 630f / b.height)
                android.graphics.Canvas(soft).drawBitmap(b.asSoft(), null, android.graphics.RectF((1200 - b.width * k) / 2, (630 - b.height * k) / 2, (1200 + b.width * k) / 2, (630 + b.height * k) / 2), android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG)); soft } ?: return@runCatching null
            java.io.ByteArrayOutputStream().also { src.compress(android.graphics.Bitmap.CompressFormat.JPEG, 86, it) }.toByteArray()
        }.getOrNull()
    }
    private fun androidx.compose.ui.graphics.ImageBitmap.asSoft(): android.graphics.Bitmap = asAndroidBitmap().let { if (it.config == android.graphics.Bitmap.Config.HARDWARE) it.copy(android.graphics.Bitmap.Config.ARGB_8888, false) else it }
}
