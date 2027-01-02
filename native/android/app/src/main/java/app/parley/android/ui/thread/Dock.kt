package app.parley.android.ui.thread

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.imeAnimationTarget
import kotlinx.coroutines.flow.first
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.animation.togetherWith
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import kotlin.math.sign

/** One way to add something to a message (composer.tsx AttachItem): its key (which picks its colour), name and symbol. */
/** One of the + menu. `onPicked` takes what the gallery inside the dock picked (EmbeddedGallery), where it can show. */
class AttachItem(val key: String, val label: String, val icon: LineIcon, val onPicked: ((List<android.net.Uri>) -> Unit)? = null, val run: () -> Unit)

/** composer.tsx ATTACH_TONES: each way has a colour of its own, as WhatsApp's do. */
private val TONES = mapOf(
    "gallery" to Color(0xFF2F6FEB),
    "camera" to Color(0xFFE0366F),
    "location" to Color(0xFF1D9A57),
    "contact" to Color(0xFF0A8FC2),
    "document" to Color(0xFF6E52E0),
    "scan" to Color(0xFF3F5BD8),
    "audio" to Color(0xFFE5602A),
    "bill" to Color(0xFF2A9D74),
    "poll" to Color(0xFFB98300),
    "event" to Color(0xFFE0434A),
    "catalogue" to Color(0xFFC2541D),
    "schedule" to Color(0xFF0F8577),
)

/**
 * The keyboard's curve (composer.tsx, globals.css data-emoji-move): how the dock rises and falls when it opens or closes on its
 * own, the box riding it.
 */
internal val KEYS_EASE = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)

/** Android's own keyboard curve and length (globals.css data-kb-overlay), for the moves made beside the keys. */
internal val KEYS_CURVE = CubicBezierEasing(0.2f, 0f, 0f, 1f)
internal const val KEYS_MS = 285

/**
 * How tall the dock stands (composer.tsx dockHeight): the keyboard's own height as it was last seen on this phone, kept, or a
 * usual keyboard's (40% of the screen) until the keys have once been up. Between 220 dp and 60% of the screen.
 */
object DockHeight {
    private val prefs get() = ParleyApp.instance.getSharedPreferences("dock", android.content.Context.MODE_PRIVATE)
    fun keep(px: Int) { if (px > 0 && prefs.getInt("kb", 0) != px) prefs.edit().putInt("kb", px).apply() }
    fun of(screenPx: Int, density: Float): Int {
        val kept = prefs.getInt("kb", 0)
        val usual = (screenPx * 0.4f).toInt()
        val h = if (kept > 120 * density) kept else usual
        return h.coerceIn((220 * density).toInt(), (screenPx * 0.6f).toInt().coerceAtLeast((220 * density).toInt()))
    }
}

/**
 * A field inside the dock (the emoji, sticker or GIF search) in use: the keys come up for it, and the dock then stands on them,
 * a little lower (globals.css html[data-emoji-kb][data-keyboard]), the box over it.
 */
object DockSearch {
    private var owner by mutableStateOf<Any?>(null)
    val focused: Boolean get() = owner != null
    val watch: Modifier = Modifier.composed {
        val me = remember { Any() }
        onFocusChanged { if (it.isFocused) owner = me else if (owner === me) owner = null }
    }
}

/** What people send most, in the order it stands; the rest is one tap away behind More (composer.tsx ATTACH_MAIN). */
private val ATTACH_MAIN = listOf("gallery", "camera", "document", "location", "contact", "poll", "event")

/** The + menu's two pages: the seven most used, and everything else. With one missing (no event with yourself), Audio takes its place. */
internal fun attachPages(items: List<AttachItem>): Pair<List<AttachItem>, List<AttachItem>> {
    if (items.size <= 8) return items to emptyList()
    val main = ATTACH_MAIN.mapNotNull { k -> items.firstOrNull { it.key == k } }.toMutableList()
    if (main.size < ATTACH_MAIN.size) items.firstOrNull { it.key == "audio" }?.let { main += it }
    return main to items.filter { it !in main }
}

/**
 * The + menu's tiles in the dock (composer.tsx, data-attach on a phone): two roomy rows of four, their names under them, a still
 * panel as a keyboard is. More turns to the rest in the same place, and its own tile turns into the way back.
 */
@Composable
fun AttachGrid(items: List<AttachItem>, onRun: (AttachItem) -> Unit) {
    val (main, rest) = remember(items) { attachPages(items) }
    var more by remember { mutableStateOf(false) }
    val t = { k: String -> app.parley.android.data.t(k) }
    val toMore = remember { AttachItem("more", t("common.more"), app.parley.android.ui.icons.Lucide.ellipsis) { more = true } }
    val back = remember { AttachItem("back", t("common.back"), app.parley.android.ui.icons.Lucide.chevronLeft) { more = false } }
    androidx.activity.compose.BackHandler(more) { more = false }
    BoxWithConstraints(Modifier.fillMaxSize().semantics { contentDescription = app.parley.android.data.t("thread.composer.attach") }, contentAlignment = Alignment.TopCenter) {
        val tile = ((maxHeight - 24.dp) / 2 - 46.dp).coerceIn(48.dp, 66.dp)
        androidx.compose.animation.AnimatedContent(
            more, Modifier.widthIn(max = 560.dp).fillMaxSize(),
            transitionSpec = {
                val s = if (targetState) 1 else -1
                val move = androidx.compose.animation.core.tween<androidx.compose.ui.unit.IntOffset>(360, easing = KEYS_EASE)
                (androidx.compose.animation.slideInHorizontally(move) { it * s } togetherWith androidx.compose.animation.slideOutHorizontally(move) { -it * s })
            },
            label = "attach",
        ) { second ->
            val shown = if (second) rest + back else if (rest.isEmpty()) main else main + toMore
            val cols = if (shown.size <= 4) shown.size.coerceAtLeast(1) else 4
            Column(Modifier.fillMaxSize().padding(horizontal = 14.dp, vertical = 12.dp), verticalArrangement = Arrangement.SpaceEvenly) {
                shown.chunked(cols).forEach { row ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        row.forEach { item -> AttachTile(item, tile, Modifier.weight(1f)) { if (item === toMore || item === back) item.run() else onRun(item) } }
                        repeat(cols - row.size) { Spacer(Modifier.weight(1f)) }
                    }
                }
            }
        }
    }
}

@Composable
private fun AttachTile(item: AttachItem, tile: Dp, modifier: Modifier, onClick: () -> Unit) {
    val c = P.colors
    val tone = TONES[item.key] ?: c.foreground
    Column(
        modifier.semantics(mergeDescendants = true) { contentDescription = item.label; role = Role.Button }.press(scaleTo = 0.92f, onClick = onClick).padding(vertical = 2.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        // color-mix(in oklab, tone 13%, transparent) on the dock's surface, and the icon in tone 92% with the ink.
        Box(
            Modifier.size(tile)
                .then(if (item.key == "gallery") Modifier.onGloballyPositioned { EmbeddedGallery.key = it } else Modifier)
                .clip(CircleShape).background(lerp(c.surface, tone, 0.13f)),
            contentAlignment = Alignment.Center,
        ) {
            Icon(item.icon, lerp(c.foreground, tone, 0.92f), size = tile * 0.44f, stroke = 1.8f)
        }
        Txt(item.label, P.type.caption.copy(fontSize = 13.sp, lineHeight = 16.sp), color = c.foreground.copy(alpha = 0.8f), weight = FontWeight.Medium, maxLines = 2, align = TextAlign.Center, modifier = Modifier.padding(horizontal = 2.dp))
    }
}

/**
 * composer.tsx, the dock on a phone: the emoji panel and the + menu are keyboards, as in WhatsApp. Each stands where the keys
 * stand, at their height, along the foot of the chat, and the box sits on it as on the keys. Switched from the keys it is there
 * as they go down, and the box doesn't move; switched back (the keyboard key, or a tap in the box), the keys come up over it as
 * it holds its place under them. From one to the other, only what is in it changes. Opened or closed on its own, it rises and
 * falls on the keys' curve with the box riding it. It keeps to the keys' height however far what is in it is scrolled. With the keys up for a search in it, it stands on them, lower.
 *
 * Its height is read where it is laid out, not where it is composed: the keys and the dock moving lay the foot out again, frame
 * by frame, and draw nothing else anew.
 */
/** What stands under the composer's box: how high the dock is there, or the system bar, above the keys. Read as things are laid out. */
@Stable
internal class DockFloor { var below by mutableStateOf<() -> Int>({ 0 }) }
internal val LocalDockFloor = androidx.compose.runtime.staticCompositionLocalOf<DockFloor?> { null }

@OptIn(androidx.compose.foundation.layout.ExperimentalLayoutApi::class)
@Composable
internal fun ComposerDock(
    chatId: String,
    kind: String?,
    toKeys: BooleanArray,
    attachItems: List<AttachItem>,
    onRunAttach: (AttachItem) -> Unit,
    onClose: () -> Unit,
    onEmoji: (String) -> Unit,
    onDelete: (() -> Unit)? = null,
    pillAt: Array<androidx.compose.ui.layout.LayoutCoordinates?>,
    replyTo: String?,
    onSent: () -> Unit,
    /** The emoji drawer opened out to nearly the whole screen (the arrow in the box). */
    big: Boolean = false,
) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val context = androidx.compose.ui.platform.LocalContext.current
    val density = androidx.compose.ui.platform.LocalDensity.current
    val win = androidx.compose.ui.platform.LocalWindowInfo.current.containerSize
    val ime = WindowInsets.ime
    val navBars = WindowInsets.navigationBars
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val base = remember(win.height) { DockHeight.of(win.height, density.density) }
    var tall by remember { mutableStateOf(false) }
    // The gallery in the dock, grown out of its tile in the + menu; it goes with the menu.
    var gallery by remember { mutableStateOf(false) }
    val galleryK = remember { androidx.compose.runtime.mutableFloatStateOf(0f) }
    // It stays as it falls away with the menu, and the menu always opens again on its own tiles. (Gone at once, it left the dock empty
    // as it fell; and the tiles, faded out behind it, stayed so the next time.)
    if (kind == "emoji" && gallery) { gallery = false; galleryK.floatValue = 0f }
    remember(kind == "attach") { if (kind == "attach") { gallery = false; galleryK.floatValue = 0f } }
    // With the photo picker in it, the + menu opens straight onto the photos at their own height and keeps it, so the dock
    // never grows or shrinks under them. Otherwise a grown dock goes back to the keys' height for the + menu (composer.tsx
    // shrinkDock), and the gallery grows it.
    if (kind == "attach" && tall && !gallery) tall = false
    // The emoji panel stands exactly where the keys stand, at their height, however far it is scrolled, until the arrow opens it out.
    val wholeH = win.height - (app.parley.android.ui.components.pageTop() + app.parley.android.ui.components.framedRoom()).let { with(density) { (it + 72.dp).roundToPx() } }
    // (Opened out, it stops under the box: what is typed or picked is seen going into it.)
    val emojiH = if (big) wholeH - with(density) { 60.dp.roundToPx() } else base
    val tallH = base
    // The gallery's own height: a little over half the screen, as a drawer of photos opens, and pulled up by its bar, the whole of
    // it under the status bar. Its photos scroll at either.
    var galleryTall by remember { mutableStateOf(false) }
    var galleryGoes by remember { mutableStateOf(false) }
    if (!gallery && galleryGoes) galleryGoes = false
    if (!gallery && galleryTall) galleryTall = false
    val galleryH = if (galleryTall) wholeH else maxOf(base, (win.height * 0.58f).toInt())
    // How high the dock's top edge stands over the foot of the screen (its own height, the system bar's included). The box
    // sits on it, or on the keys when they are higher.
    val hold = remember { Animatable(0f) }
    // The height its content is laid out at: raised before it grows, lowered only once it has come down, so no edge of it
    // ever shows and nothing in it is laid out again while it moves.
    var laidOut by remember { androidx.compose.runtime.mutableIntStateOf(base) }
    // What it shows: the last of the two asked for, kept while it falls away.
    var shown by remember { mutableStateOf("emoji") }
    if (kind != null && shown != kind) shown = kind
    // The emoji panel stays built once opened, so opening it again is only the move.
    var built by remember { mutableStateOf(false) }
    if (kind == "emoji") built = true
    // Built ahead, a moment after the chat opens, so its first opening is only the move (composer.tsx `ahead`).
    androidx.compose.runtime.LaunchedEffect(Unit) { kotlinx.coroutines.delay(900); built = true }
    val open = kind != null
    val imeTarget = WindowInsets.imeAnimationTarget
    // The keys coming up in its place, what is in it goes down out of their way at once, rather than standing over them as they rise.
    val sink = remember { Animatable(0f) }
    // One sequence for every move, so two can never pull against each other.
    androidx.compose.runtime.LaunchedEffect(open, kind == "emoji", tall, gallery && !galleryGoes, galleryH, emojiH) {
        val want = if (!open) 0 else if (gallery && !galleryGoes) galleryH else if (tall) tallH else if (kind == "emoji") emojiH else base
        if (open) { laidOut = maxOf(laidOut, want); sink.snapTo(0f) }
        val keysNow = ime.getBottom(density)
        when {
            still -> hold.snapTo(want.toFloat())
            // From the keys into the dock: it is already standing where they stand, and settles to its own height as they go.
            open && hold.value < 1f && keysNow > 0 -> {
                hold.snapTo(maxOf(keysNow, imeTarget.getBottom(density), want / 2).toFloat())
                hold.animateTo(want.toFloat(), tween(KEYS_MS, easing = KEYS_CURVE))
            }
            // Back to the keys: it settles to the keys' own height as they rise over it, then is gone under them. If they
            // never come, it falls as it would on its own.
            !open && toKeys[0] -> {
                toKeys[0] = false
                launch { sink.animateTo(1f, tween(KEYS_MS, easing = KEYS_CURVE)) }
                // It starts down to where the keys stood last at once, before the phone has said how high they'll be: waiting for that,
                // a tall panel stood still a moment and then dropped.
                val ahead = launch { if (hold.value > base) hold.animateTo(base.toFloat(), tween(KEYS_MS, easing = KEYS_CURVE)) }
                val keys = kotlinx.coroutines.withTimeoutOrNull(450) {
                    androidx.compose.runtime.snapshotFlow { imeTarget.getBottom(density) }.first { it > 150 * density.density }
                }
                if (keys != null && kotlin.math.abs(keys - base) < 6 * density.density) ahead.join() else ahead.cancel()
                if (keys == null) hold.animateTo(0f, tween(320, easing = KEYS_EASE))
                else {
                    hold.animateTo(keys.toFloat(), tween(KEYS_MS, easing = KEYS_CURVE))
                    kotlinx.coroutines.withTimeoutOrNull(500) { androidx.compose.runtime.snapshotFlow { ime.getBottom(density) }.first { it >= keys - 2 * density.density } }
                    hold.snapTo(0f)
                }
            }
            else -> hold.animateTo(want.toFloat(), tween(320, easing = KEYS_EASE))
        }
        laidOut = if (open) want else base
        if (!open) { tall = false; gallery = false; galleryK.floatValue = 0f }
    }
    // The keys' height, kept once they have settled, so the dock opens at it next time.
    androidx.compose.runtime.LaunchedEffect(Unit) {
        androidx.compose.runtime.snapshotFlow { ime.getBottom(density) }.collect { v ->
            if (v > 150 * density.density) { kotlinx.coroutines.delay(400); DockHeight.keep(v) }
        }
    }
    androidx.activity.compose.BackHandler(enabled = open) { onClose() }
    val searching = DockSearch.focused && open
    val nav = navBars.getBottom(density)
    // With the keys up for a search in it, it stands on them, lower (--ekb-s, 252 at most).
    val searchH = minOf(base - nav, (252 * density.density).toInt())
    val showing by remember { androidx.compose.runtime.derivedStateOf { hold.value > 0.5f } }
    val live = showing || searching
    val floor = LocalDockFloor.current
    val below = remember(searching, searchH) {
        {
            val imeB = ime.getBottom(density)
            if (searching) maxOf(kotlin.math.round(hold.value).toInt() - imeB, searchH)
            else (maxOf(hold.value, navBars.getBottom(density).toFloat(), imeB.toFloat()) - imeB).let { kotlin.math.round(it).toInt() }.coerceAtLeast(0)
        }
    }
    androidx.compose.runtime.SideEffect { floor?.below = below }
    androidx.compose.runtime.DisposableEffect(floor) { onDispose { floor?.below = { 0 } } }

    // Make a GIF: a video from the phone, its first six seconds, silent (Repo.sendVideo, gif). Create: a photo, made a sticker.
    val makeGif = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) { repo.startVideo(context, chatId, uri, "", replyTo, gif = true); onSent() }
    }
    val makeSticker = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia()) { uri ->
        // The maker opens on it: placed, zoomed, outlined and written on as wanted, then sent.
        if (uri != null) StickerMaker.open(uri) { id -> repo.scope.launch { sendPicture(chatId, id, replyTo) } }
    }

    Box(
        Modifier.fillMaxWidth().clipToBounds()
            .layout { m, cons ->
                val imeB = ime.getBottom(this)
                val navB = navBars.getBottom(this)
                val top = hold.value
                if (searching) {
                    // Searching, it stands on the keys at the search's height, but never lower than it stood: as the keys
                    // rise it is carried up from where it was, and as they go it comes back down to it, with no jump
                    // either way. Its list ends at the keys, so every result can be scrolled to.
                    val h = maxOf(kotlin.math.round(top).toInt() - imeB, searchH)
                    val p = m.measure(androidx.compose.ui.unit.Constraints.fixed(cons.maxWidth, h))
                    return@layout layout(cons.maxWidth, h) { p.place(0, 0) }
                }
                // The box sits on whichever is highest: the dock, the keys, or the system bar.
                val boxH = (maxOf(top, navB.toFloat(), imeB.toFloat()) - imeB).let { kotlin.math.round(it).toInt() }.coerceAtLeast(0)
                val p = m.measure(androidx.compose.ui.unit.Constraints.fixed(cons.maxWidth, laidOut))
                // The dock's top edge is always where it stands, never pulled up into the bar or the box.
                val y = kotlin.math.round(boxH + imeB - top).toInt()
                layout(cons.maxWidth, boxH) { if (top > 0.5f) p.place(0, y) }
            },
    ) {
        // Kept built while shut (so it opens at once), but out of the screen reader's way and the tests': a shut panel's search
        // field was still there to be found, at no size.
        val showing by remember { androidx.compose.runtime.derivedStateOf { hold.value > 0.5f } }
        // The system bar's room at its foot, as a fixed amount: the keys coming up mustn't lay it out again. Searching, the
        // keys cover the bar, and the room eases away with them rather than going at once.
        val navPad by androidx.compose.animation.core.animateDpAsState(if (searching) 0.dp else with(density) { nav.toDp() }, tween(KEYS_MS, easing = KEYS_CURVE), label = "navPad")
        Column(Modifier.fillMaxSize().then(if (showing || searching) Modifier else Modifier.clearAndSetSemantics { }).graphicsLayer { translationY = sink.value * size.height }.background(c.surface).padding(bottom = navPad)) {
            if (!c.plainDark) Box(Modifier.fillMaxWidth().height(1.dp).background(c.glassLine))
            Box(Modifier.fillMaxWidth().weight(1f)) {
                val emojiOn = shown == "emoji"
                // From one to the other only what is in it changes: the one leaving goes at once, the new one comes in.
                val fade = remember { Animatable(if (emojiOn) 1f else 0f) }
                androidx.compose.runtime.LaunchedEffect(emojiOn) { fade.animateTo(if (emojiOn) 1f else 0f, tween(170)) }
                if (built) Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = fade.value }) {
                    app.parley.android.ui.thread.EmojiPanel(
                        onPick = onEmoji,
                        onDelete = onDelete,
                        onSticker = { pick ->
                            // A sticker grows out of the tile that was tapped.
                            SendFlight.armTile(chatId, pillAt[0]?.boundsInWindowSafe())
                            when (pick) {
                                is StickerPick.Pack -> { sendBuiltIn(chatId, pick.id, replyTo); StickerShelf.noteSent(pick.id) }
                                is StickerPick.Plus -> sendBuiltIn(chatId, pick.id, replyTo)
                                is StickerPick.Picture -> sendPicture(chatId, pick.id, replyTo)
                                is StickerPick.Giphy -> repo.scope.launch { StickerShelf.keepGiphy(pick.gif)?.let { sendPicture(chatId, it, replyTo) } ?: app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("errors.network")) }
                            }
                            onSent()
                        },
                        onCreateSticker = { makeSticker.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                        onGif = { send ->
                            SendFlight.armTile(chatId, pillAt[0]?.boundsInWindowSafe())
                            when (send) {
                                is GifSend.Giphy -> {
                                    GifShelf.noteSent(send.gif)
                                    repo.scope.launch { if (!repo.sendGif(chatId, send.gif, replyTo)) app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("errors.network")) }
                                }
                                is GifSend.Own -> repo.scope.launch { sendOwnGif(chatId, send.own, replyTo) }
                            }
                            onSent()
                        },
                        onMakeGif = { makeGif.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.VideoOnly)) },
                        live = live && emojiOn,
                        modifier = Modifier.fillMaxSize(),
                    )
                }
                if (!emojiOn) Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - fade.value }) {
                    val galleryItem = attachItems.firstOrNull { it.key == "gallery" }
                    // The + menu's tiles; Gallery opens the phone's own photo picker as a drawer that grows out of its tile.
                    if (attachItems.isNotEmpty()) Box(
                        // At the height it comes to rest at, from the first: laid out as tall as the panel it takes over from, its tiles jumped as that one had gone.
                        Modifier.fillMaxWidth().height(with(density) { (base - nav).toDp() }).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val k = galleryK.floatValue; alpha = 1f - k; scaleX = 1f - 0.05f * k; scaleY = 1f - 0.05f * k },
                    ) {
                        AttachGrid(attachItems) { item ->
                            if (item.key == "gallery" && item.onPicked != null && EmbeddedGallery.available) { galleryK.floatValue = 0f; gallery = true }
                            else onRunAttach(item)
                        }
                    }
                    if (gallery && galleryItem != null && android.os.Build.VERSION.SDK_INT >= 34) {
                        GalleryPage(
                            tint = lerp(c.surface, TONES["gallery"] ?: c.foreground, 0.13f),
                            progress = galleryK,
                            onBack = { gallery = false; galleryGoes = false; tall = false; galleryK.floatValue = 0f },
                            onLeave = { galleryTall = false; galleryGoes = true },
                            onSend = { uris -> onClose(); galleryItem.onPicked?.invoke(uris) },
                            onFail = { gallery = false; tall = false; galleryK.floatValue = 0f; onRunAttach(galleryItem) },
                            onAll = { onClose(); onRunAttach(galleryItem) },
                            tall = galleryTall,
                            onTall = { galleryTall = it },
                        )
                    }
                }
            }
        }
    }
}

/** Where this is in the window, each time it is placed. */
private fun Modifier.androidxOnPlaced(at: (androidx.compose.ui.geometry.Rect) -> Unit): Modifier =
    this.then(Modifier.onGloballyPositioned { if (it.isAttached) at(it.boundsInWindow()) })

private fun androidx.compose.ui.layout.LayoutCoordinates.boundsInWindowSafe(): androidx.compose.ui.geometry.Rect? =
    if (isAttached) boundsInWindow() else null


/** One of Parley's stickers (or Plus's): only its id goes, as on the website. */
private fun sendBuiltIn(chatId: String, id: String, replyTo: String?) {
    val repo = ParleyApp.instance.repo
    repo.scope.launch(kotlinx.coroutines.Dispatchers.IO) {
        try { repo.engine.sendKind(chatId, "sticker", "", org.json.JSONObject().put("sticker", id).toString(), replyTo) } catch (e: Exception) {
            app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("errors.network"))
        }
    }
}

/** lib/stickers.ts isAnimatedWebpHead: whether a WebP holds more than one picture (its VP8X header says so). */
private fun moves(b: ByteArray) = b.size > 20 && String(b, 12, 4, Charsets.ISO_8859_1) == "VP8X" && b[20].toInt() and 0x02 != 0

/** A picture sticker of one's own (composer.tsx sendPictureSticker): sealed and uploaded, 512 square. */
private fun sendPicture(chatId: String, id: String, replyTo: String?) {
    val repo = ParleyApp.instance.repo
    StickerShelf.noteSent(StickerShelf.pictureRef(id))
    repo.scope.launch(kotlinx.coroutines.Dispatchers.IO) {
        val f = StickerShelf.file(id)
        val bytes = runCatching { f.readBytes() }.getOrNull() ?: return@launch
        try { repo.engine.sendMedia(chatId, "sticker", bytes, "image/webp", org.json.JSONObject().put("w", 512).put("h", 512).apply { if (moves(bytes)) put("anim", true) }.toString(), "", replyTo) } catch (e: Exception) {
            app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("errors.network"))
        }
    }
}

/** A GIF made here, sent again: its kept clip, silent and looping, marked gif. */
private suspend fun sendOwnGif(chatId: String, o: GifShelf.Own, replyTo: String?) = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
    val repo = ParleyApp.instance.repo
    val meta = org.json.JSONObject().put("duration", o.seconds).put("w", o.w).put("h", o.h).put("gif", true)
    val poster = runCatching { o.still.readBytes() }.getOrNull()
    try { repo.engine.sendFile(chatId, "video", o.clip.absolutePath, "video/mp4", meta.toString(), "", replyTo, poster, if (android.os.Build.VERSION.SDK_INT >= 30) "image/webp" else "image/jpeg") } catch (e: Exception) {
        app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("errors.network"))
    }
}

/**
 * A photo made a sticker (sticker-maker.tsx, its plain case): the middle square of it, 512 on a side, as WebP. Null when the
 * photo can't be read.
 */
private suspend fun stickerFrom(context: android.content.Context, uri: android.net.Uri): ByteArray? = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
    try {
        val bmp = if (android.os.Build.VERSION.SDK_INT >= 28) {
            android.graphics.ImageDecoder.decodeBitmap(android.graphics.ImageDecoder.createSource(context.contentResolver, uri)) { d, info, _ ->
                val side = minOf(info.size.width, info.size.height)
                val k = (1024f / side).coerceAtMost(1f)
                d.setTargetSize((info.size.width * k).toInt().coerceAtLeast(1), (info.size.height * k).toInt().coerceAtLeast(1))
                d.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
            }
        } else context.contentResolver.openInputStream(uri)?.use { android.graphics.BitmapFactory.decodeStream(it) } ?: return@withContext null
        val side = minOf(bmp.width, bmp.height)
        val square = android.graphics.Bitmap.createBitmap(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side)
        val out = android.graphics.Bitmap.createScaledBitmap(square, 512, 512, true)
        val buf = java.io.ByteArrayOutputStream()
        @Suppress("DEPRECATION")
        out.compress(if (android.os.Build.VERSION.SDK_INT >= 30) android.graphics.Bitmap.CompressFormat.WEBP_LOSSY else android.graphics.Bitmap.CompressFormat.WEBP, 86, buf)
        buf.toByteArray()
    } catch (e: Exception) {
        null
    }
}
