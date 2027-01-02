package app.parley.android.ui.chats

import androidx.compose.ui.zIndex
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextAlign
import app.parley.android.ui.components.underKeys
import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.eases
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.hinted
import app.parley.android.ui.components.glassSource
import com.kyant.backdrop.effects.lens
import com.kyant.backdrop.effects.colorControls
import com.kyant.backdrop.effects.blur
import com.kyant.backdrop.drawBackdrop
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.composed
import app.parley.android.ui.components.clearGlass
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import kotlinx.coroutines.delay
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// Plans (plan-sheet.tsx, plan-form.tsx, lib/plans.ts): a plan anyone with its link can open in a browser and answer, without an
// account or an app. The plan and every answer are sealed with a key that is only in the link, after the "#".

private const val HOUR = 3_600_000L
private const val PLAN_TIMES_MAX = 5
private const val PLAN_BRING_MAX = 10
private const val PLAN_ASKS_MAX = 3
private const val PLAN_ASK_CHARS = 80
/** A plan holds five hundred people at most (lib/plan-rules.ts PLAN_GOING_MAX): everyone going, with whoever they bring. */
internal const val PLAN_GOING_MAX = 500
private const val PLAN_SPOTS_MAX = PLAN_GOING_MAX

/** The photographs' own deep colours, shown while each is read (scripts/plan-photos.mjs prints them). */
private val PHOTO_GROUNDS = listOf(0xFF0A5662, 0xFF47311F, 0xFF52463B, 0xFF656256, 0xFF645965, 0xFF0D051E, 0xFF544538, 0xFF2E2C30, 0xFF553541, 0xFF342418, 0xFF6E5E4E, 0xFF4B5547, 0xFF535754, 0xFF402022, 0xFF3C251A, 0xFF4F505B, 0xFF494332, 0xFF3D342D, 0xFF446C69, 0xFF1B1E1F, 0xFF373450, 0xFF352D28, 0xFF3B3328, 0xFF1C1C1D, 0xFF3D3839, 0xFF5C584F, 0xFF4A313E, 0xFF1D0D05, 0xFF432656, 0xFF7A2D35, 0xFF173274, 0xFF4C2374, 0xFF57140C, 0xFF0F4B35, 0xFF291F58, 0xFF2F3640, 0xFF2C1A21, 0xFF7B501D, 0xFF081319, 0xFF2D0305, 0xFF0F251A, 0xFF18152C, 0xFF885C56)
private fun coverGround(i: Int): Long = PHOTO_GROUNDS.getOrElse(i - 16) { 0xFF2A2A30 }

/** Where the colour backgrounds start. (The numbers before it were drawn scenes, since taken out: see coverShown.) */
internal const val PLAN_ART = 8

/**
 * The colour backgrounds (plan-parts.tsx COVER_COLOURS), each three colours from its head to its foot, after the pictures:
 * cover 8 is the one a new plan wears until its maker chooses (rose into violet into indigo, as Apple Invites starts an
 * invitation), then blue, green, orange, pink, purple, red and yellow.
 */
internal val COVER_COLOURS = listOf(
    listOf(0xFFF2385A, 0xFFB12C9C, 0xFF4338CA),
    listOf(0xFF4FACF7, 0xFF2F6FE4, 0xFF1C2F8E),
    listOf(0xFF5CC97B, 0xFF2A9D6A, 0xFF11574A),
    listOf(0xFFFFB24A, 0xFFF0742C, 0xFFB5391B),
    listOf(0xFFFF86B8, 0xFFE0477E, 0xFF8C2A63),
    listOf(0xFFB796F7, 0xFF7B4EDC, 0xFF3A2390),
    listOf(0xFFFF7163, 0xFFD8352D, 0xFF7C1721),
    listOf(0xFFFFD766, 0xFFEFA72C, 0xFFB26713),
)
/** The photographs come after the colours (cover PLAN_PHOTO_FIRST and on): scripts/plan-photos.mjs puts them, and a small copy of each for the shelves, into assets/plan-covers. */
internal val PLAN_PHOTO_FIRST = PLAN_ART + COVER_COLOURS.size
internal const val PLAN_PHOTOS = 36
/** The animated ones after them (InviteDraw.kt, lib/invite-scenes.ts), their paintings kept as the photographs are. */
internal const val PLAN_SCENE_FIRST = 52
internal val PLAN_COVERS_ALL = PLAN_SCENE_FIRST + InviteDraw.SCENES.size
/**
 * The background a cover number shows (plan-parts.tsx coverShown): the first eight were drawn scenes, taken out, and a plan
 * or a board that still names one wears the photograph or colour nearest it. Anything else unknown is the first colour.
 */
private val WAS_DRAWN = listOf(20, 25, 11, 10, 9, 24, 16, 17)
internal fun coverShown(cover: Int): Int = if (cover in 0 until PLAN_ART) WAS_DRAWN[cover] else if (cover in PLAN_ART until PLAN_COVERS_ALL) cover else PLAN_ART
/** Whether a cover is a photograph kept with the app, not a colour. */
internal fun coverIsPicture(cover: Int): Boolean = coverShown(cover) >= PLAN_PHOTO_FIRST
/** The backgrounds as they are shelved in Add Background, as Apple Invites shelves its own: each kind by its name's key, and its covers in order. */
internal val COVER_SHELVES: List<Pair<String, List<Int>>> = listOf(
    // The photographs by the sort of plan they suit (their numbers are the order they were added in, not this one).
    "chats.plan.shelfParty" to listOf(16, 19, 18, 30, 25, 22, 21, 33, 41, 43),
    "chats.plan.shelfFood" to listOf(17, 26, 38, 39, 32),
    "chats.plan.shelfOutdoors" to listOf(20, 28, 23, 34, 24, 37, 31),
    "chats.plan.shelfFun" to listOf(29, 35, 36, 40, 27, 42),
    // Soft lights of colour run together, kept as pictures like the photographs.
    "chats.plan.shelfGradients" to listOf(44, 45, 46, 47, 48, 49, 50, 51),
    "chats.plan.colours" to ((PLAN_ART + 1 until PLAN_ART + COVER_COLOURS.size).toList() + PLAN_ART),
)
internal fun coverColours(cover: Int): List<Color>? = COVER_COLOURS.getOrNull(coverShown(cover) - PLAN_ART)?.map { Color(it) }

internal object PlanCoverArt {
    // A few whole pictures at a time (a photograph is some megabytes once opened); the small copies for the shelves all stay.
    private val kept = object : LinkedHashMap<Int, androidx.compose.ui.graphics.ImageBitmap?>(8, 0.75f, true) {
        override fun removeEldestEntry(eldest: MutableMap.MutableEntry<Int, androidx.compose.ui.graphics.ImageBitmap?>?) = size > 3
    }
    private val small = HashMap<Int, androidx.compose.ui.graphics.ImageBitmap?>()
    private fun open(name: String) = runCatching { app.parley.android.ParleyApp.instance.assets.open("plan-covers/$name.webp").use { android.graphics.BitmapFactory.decodeStream(it) }.asImageBitmap() }.getOrNull()
    fun of(i: Int): androidx.compose.ui.graphics.ImageBitmap? = synchronized(kept) { kept.getOrPut(i) { open("$i") } }
    private val asked = java.util.Collections.synchronizedSet(HashSet<String>())
    private var arrived by androidx.compose.runtime.mutableIntStateOf(0)
    @OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
    private val reading = kotlinx.coroutines.Dispatchers.IO.limitedParallelism(2)
    /**
     * For a drawing: what there is of it now, and it is drawn again when the rest has been read. Opened as they were drawn, a shelf of them
     * held up the very drawer bringing them in.
     */
    fun ready(i: Int, small: Boolean): androidx.compose.ui.graphics.ImageBitmap? {
        arrived
        val whole = if (small) null else synchronized(kept) { kept[i] }
        if (whole != null) return whole
        val thumb = synchronized(this.small) { this.small[i] }
        if (small && thumb != null) return thumb
        val key = "$i$small"
        if (asked.add(key)) ParleyApp.instance.repo.scope.launch(reading) { if (small) thumb(i) else of(i); asked.remove(key); kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Main) { arrived++ } }
        return thumb
    }
    /** The small copy a shelf shows. */
    fun thumb(i: Int): androidx.compose.ui.graphics.ImageBitmap? = synchronized(small) { small.getOrPut(i) { open("t$i") } }
}

/**
 * The colour a plan's page takes from its background, as Apple Invites tints an invitation from its photo: the lower part of
 * the picture averaged, a little richer, and kept dark enough for white words. `accent` is that colour's pale side, for the
 * small labels over the tiles; `deep` its dark side, for the foot of the page.
 */
internal object PlanTint {
    private val art = HashMap<Int, Color>()
    private val photos = java.util.WeakHashMap<androidx.compose.ui.graphics.ImageBitmap, Color>()

    fun of(cover: Int, photo: androidx.compose.ui.graphics.ImageBitmap?): Color {
        if (photo != null) return synchronized(photos) { photos.getOrPut(photo) { from(photo) } }
        coverColours(cover)?.let { return shaped(it[1], it[2]) }
        val i = coverShown(cover)
        return synchronized(art) { art.getOrPut(i) { PlanCoverArt.thumb(i)?.let { from(it) } ?: Color(coverGround(i)) } }
    }

    private fun shaped(a: Color, b: Color): Color = hsv(androidx.compose.ui.graphics.lerp(a, b, 0.5f))

    private fun from(img: androidx.compose.ui.graphics.ImageBitmap): Color = runCatching {
        val small = android.graphics.Bitmap.createScaledBitmap(img.asAndroidBitmap().let { if (it.config == android.graphics.Bitmap.Config.HARDWARE) it.copy(android.graphics.Bitmap.Config.ARGB_8888, false) else it }, 8, 8, true)
        var r = 0; var g = 0; var b = 0; var n = 0
        for (y in 3 until 8) for (x in 0 until 8) { val p = small.getPixel(x, y); r += (p shr 16) and 255; g += (p shr 8) and 255; b += p and 255; n++ }
        hsv(Color(r / n, g / n, b / n))
    }.getOrDefault(Color(0xFF2A2A30))

    private fun hsv(c: Color): Color {
        val f = FloatArray(3)
        android.graphics.Color.RGBToHSV((c.red * 255).toInt(), (c.green * 255).toInt(), (c.blue * 255).toInt(), f)
        // A grey picture stays grey; any other is made a little richer. Never so light that white words fade on it.
        if (f[1] > 0.07f) f[1] = (f[1] * 1.2f + 0.1f).coerceAtMost(0.82f)
        f[2] = f[2].coerceIn(0.30f, 0.50f)
        return Color(android.graphics.Color.HSVToColor(f))
    }

    private fun shifted(c: Color, s: Float, v: Float): Color {
        val f = FloatArray(3)
        android.graphics.Color.RGBToHSV((c.red * 255).toInt(), (c.green * 255).toInt(), (c.blue * 255).toInt(), f)
        f[1] = (f[1] * s).coerceIn(0f, 1f); f[2] = v
        return Color(android.graphics.Color.HSVToColor(f))
    }
    fun accent(tint: Color): Color = shifted(tint, 0.38f, 1f)
    fun deep(tint: Color): Color {
        val f = FloatArray(3)
        android.graphics.Color.RGBToHSV((tint.red * 255).toInt(), (tint.green * 255).toInt(), (tint.blue * 255).toInt(), f)
        f[2] = f[2] * 0.5f
        return Color(android.graphics.Color.HSVToColor(f))
    }
}

/**
 * A tile on a plan: clear glass over its picture (PlanStage). What is behind is softened and richer, bent in along the edge, under a
 * light that only just catches its top, never a line drawn round it. Off a picture, or on a phone that can't, a quiet shade of the page.
 */
internal fun Modifier.tile(shape: androidx.compose.ui.graphics.Shape = RoundedCornerShape(28.dp)): Modifier = composed {
    val source = app.parley.android.ui.components.LocalGlassSource.current
    val edge = remember { Brush.verticalGradient(0f to Color.White.copy(alpha = 0.2f), 0.35f to Color.White.copy(alpha = 0.05f), 1f to Color.White.copy(alpha = 0.03f)) }
    // The picture behind is blurred once for every tile (GlassFrost.kt), not by each for itself.
    val frost = app.parley.android.ui.components.LocalGlassFrost.current
    val piece = remember { Any() }
    val density = androidx.compose.ui.platform.LocalDensity.current.density
    androidx.compose.runtime.DisposableEffect(frost) { onDispose { frost?.drop(piece, density) } }
    val behind = remember(frost, source) { frost?.Behind(piece) ?: source }
    val glass = if (source == null || behind == null) Modifier.clip(shape).background(Color.Black.copy(alpha = 0.26f)) else Modifier.then(Modifier.onGloballyPositioned { frost?.place(piece, it, density) }).drawBackdrop(
        backdrop = behind, shape = { shape },
        effects = { colorControls(brightness = -0.04f, saturation = 1.5f); if (frost == null) blur(14.dp.toPx()); lens(20.dp.toPx(), 34.dp.toPx()) },
        highlight = null, shadow = null,
        onDrawSurface = { drawRect(Color(0xFF101014).copy(alpha = 0.3f)); drawRect(Brush.verticalGradient(0f to Color.White.copy(alpha = 0.09f), 0.5f to Color.Transparent)) },
    ).clip(shape)
    glass.border(1.dp, edge, shape)
}

/**
 * What a plan's glass floats over: its picture, sharp and filling the page, staying where it is as the page goes up over it. The
 * further up the page goes (`away`, 0 to 1), the softer and deeper the picture, so the words on the glass stay the thing to read.
 */
@Composable
internal fun PlanStage(cover: Int, photo: androidx.compose.ui.graphics.ImageBitmap?, away: () -> Float, invite: Invite? = null, content: @Composable () -> Unit) {
    val tint = PlanTint.of(cover, photo)
    val source = app.parley.android.ui.components.rememberGlassSource(PlanTint.deep(tint))
    Box(Modifier.fillMaxSize()) {
        Box(Modifier.fillMaxSize().glassSource(source)) {
            PlanPicture(cover, photo, Modifier.fillMaxSize().inviteBack(invite))
            Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = away() }.planBackdrop(cover, photo))
            Box(Modifier.fillMaxSize().background(Brush.verticalGradient(0f to Color.Black.copy(alpha = if (invite != null) 0.4f else 0.16f), 0.16f to Color.Transparent, 0.4f to Color.Black.copy(alpha = 0.1f), 1f to PlanTint.deep(tint).copy(alpha = 0.55f))))
            // One long fade under an invite's words, with no edge to be seen, so they read on a bright picture as on a dark one.
            if (invite != null) InviteFade(tint) { if (invite.shown) 1f else 0f }
        }
        // Over the picture and under the page. The tiles' glass is of the picture alone: what falls goes behind them and out again, and
        // their frost isn't worked out afresh for every frame of it.
        if (invite != null) androidx.compose.runtime.CompositionLocalProvider(LocalSceneStill provides { InviteSheets.up || PlanAlbumDrawer.up || away() > 0.74f }) { InviteLayer(invite, away = away) }
        app.parley.android.ui.components.GlassOver(source, content)
    }
}

internal fun Modifier.planCover(cover: Int, photo: androidx.compose.ui.graphics.ImageBitmap? = null, small: Boolean = false): Modifier = this.drawBehind {
    val colours = if (photo == null) coverColours(cover) else null
    if (colours != null) {
        drawRect(Brush.verticalGradient(colours))
        return@drawBehind
    }
    val i = coverShown(cover)
    drawRect(Color(coverGround(i)))
    (photo ?: PlanCoverArt.ready(i, small))?.let { img ->
        // Cropped to fill, from the middle, as CSS background-size: cover.
        val scale = maxOf(size.width / img.width, size.height / img.height)
        val w = (size.width / scale).toInt().coerceAtMost(img.width)
        val h = (size.height / scale).toInt().coerceAtMost(img.height)
        drawImage(img, srcOffset = androidx.compose.ui.unit.IntOffset((img.width - w) / 2, (img.height - h) / 2), srcSize = androidx.compose.ui.unit.IntSize(w, h), dstSize = androidx.compose.ui.unit.IntSize(size.width.toInt(), size.height.toInt()), filterQuality = androidx.compose.ui.graphics.FilterQuality.Medium)
    }
    // A shade over the foot, where words sit in white (a shelf's small tile has none on it, and none of this).
    if (!small) drawRect(Brush.verticalGradient(0.4f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.3f)))
}

/** The whole background. Another one chosen comes in over it softly, and nothing else about the invite starts again. */
@Composable
internal fun PlanPicture(cover: Int, photo: androidx.compose.ui.graphics.ImageBitmap?, modifier: Modifier = Modifier) = Box(modifier) {
    androidx.compose.animation.Crossfade(cover to photo, animationSpec = tween(360), label = "background") { (i, p) -> Box(Modifier.fillMaxSize().planCover(i, p, small = false)) }
}

/** The covers, for a plan's card in a chat (thread/Bubble.kt). */
internal object PlanLook {
    fun Modifier.cover(cover: Int, photo: androidx.compose.ui.graphics.ImageBitmap? = null): Modifier = this.planCover(cover, photo)
    /** The plan's own photo for its background, for a card in a chat (the small copy is enough there). */
    @Composable
    fun photo(id: String, key: String, plan: JSONObject): androidx.compose.ui.graphics.ImageBitmap? = PlanPhotos.remember(id, key, plan.optString("photo").takeIf { it.isNotEmpty() })
}

/** "Saturday 14 December" */
internal fun dayWords(at: Long): String = android.icu.text.DateFormat.getInstanceForSkeleton("EEEEdMMMM", Fmt.javaLocale).format(java.util.Date(at))

/** "Wed, 16 Sept, 6:00 pm": a day and a time on one line, as the place writes them (the cover's line under a plan's name). */
internal fun whenWords(at: Long): String = android.icu.text.DateFormat.getInstanceForSkeleton("EEEdMMMjm", Fmt.javaLocale).format(java.util.Date(at))

/** A glass field of one line, with an icon before it if it has one. */
@Composable
@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
private fun PlanField(value: String, onValue: (String) -> Unit, placeholder: String, max: Int, icon: LineIcon? = null, height: Int = 48, multi: Boolean = false, onDone: (() -> Unit)? = null, flat: Boolean = false) {
    val c = P.colors
    val seen = remember { androidx.compose.foundation.relocation.BringIntoViewRequester() }
    val scope = rememberCoroutineScope()
    Row(
        Modifier.fillMaxWidth().heightIn(min = height.dp).fieldGlass(c, many = multi).padding(horizontal = 20.dp, vertical = if (multi) 12.dp else 0.dp),
        verticalAlignment = if (multi) Alignment.Top else Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        icon?.let { Icon(it, c.mutedForeground, size = 18.dp, stroke = 1.8f) }
        Box(Modifier.weight(1f), contentAlignment = if (multi) Alignment.TopStart else Alignment.CenterStart) {
            val size = if (flat) 16.sp else 15.5.sp
            val hint = app.parley.android.ui.components.rememberHint()
            if (value.isEmpty()) hint.Show { Txt(placeholder, P.type.body.copy(fontSize = size), color = c.mutedForeground, maxLines = 1) }
            BasicTextField(
                value, { if (it.length <= max) onValue(it) }, singleLine = !multi,
                textStyle = P.type.body.copy(fontSize = size, lineHeight = if (multi) 21.sp else P.type.body.lineHeight, color = c.foreground), cursorBrush = SolidColor(c.foreground),
                keyboardOptions = KeyboardOptions(imeAction = if (multi) ImeAction.Default else ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = { onDone?.invoke() }),
                // Tapped, the field is brought into the drawer's view once the keys have come up (they shrink the drawer
                // after the tap, so a field low down was left under them).
                modifier = Modifier.hinted(hint).fillMaxWidth().semantics { contentDescription = placeholder }.bringIntoViewRequester(seen).onFocusChanged { f ->
                    if (f.isFocused) scope.launch { repeat(3) { kotlinx.coroutines.delay(160); runCatching { seen.bringIntoView() } } }
                },
            )
        }
    }
}

/** plan-parts.tsx Stepper: − the number +. */
@Composable
internal fun Stepper(value: Int, min: Int, max: Int, onChange: (Int) -> Unit) {
    val c = P.colors
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        val key = { icon: LineIcon, label: String, on: Boolean, go: () -> Unit ->
            @Composable { Box(Modifier.size(36.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (on) 1f else 0.35f }.glass(c, CircleShape).semantics { contentDescription = label }.press(enabled = on, scaleTo = 0.9f, onClick = go), contentAlignment = Alignment.Center) { Icon(icon, c.foreground, size = 16.dp, stroke = 2.4f) } }
        }
        key(Lucide.minus, t("chats.plan.fewer"), value > min) { onChange(maxOf(min, value - 1)) }()
        Txt(Fmt.number(value), P.type.headline.copy(fontSize = 16.sp), weight = FontWeight.SemiBold, modifier = Modifier.widthIn(min = 40.dp), align = androidx.compose.ui.text.style.TextAlign.Center)
        key(Lucide.plus, t("chats.plan.more"), value < max) { onChange(minOf(max, value + 1)) }()
    }
}

/** The field at the foot of a list, to add one more: its plus comes in white as there is something to add. */
@Composable
private fun AddField(value: String, onValue: (String) -> Unit, hint: String, chars: Int, onAdd: () -> Unit) {
    val c = P.colors
    val ready = value.isNotBlank()
    val k by androidx.compose.animation.core.animateFloatAsState(if (ready) 1f else 0f, app.parley.android.ui.theme.Motion.springOf(0.28f, 0.2f), label = "add")
    val away = app.parley.android.ui.components.rememberHint()
    Row(Modifier.fillMaxWidth().heightIn(min = 50.dp).fieldGlass(c, many = true).padding(start = 20.dp, end = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Box(Modifier.weight(1f).padding(vertical = 13.dp), contentAlignment = Alignment.CenterStart) {
            val style = P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp, color = c.foreground)
            if (value.isEmpty()) away.Show { Txt(hint, style, color = c.mutedForeground, maxLines = 1) }
            BasicTextField(
                value, { onValue(it.replace('\n', ' ').take(chars)) }, textStyle = style, cursorBrush = SolidColor(c.foreground),
                keyboardOptions = KeyboardOptions(capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
                keyboardActions = androidx.compose.foundation.text.KeyboardActions(onDone = { onAdd() }),
                modifier = Modifier.hinted(away).fillMaxWidth().semantics { contentDescription = hint },
            )
        }
        Box(
            Modifier.size(38.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = k.coerceIn(0f, 1f); val s = 0.6f + 0.4f * k; scaleX = s; scaleY = s }.metal(c, CircleShape).semantics { contentDescription = hint }.press(enabled = ready, scaleTo = 0.92f, haptic = true) { onAdd() },
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.plus, c.metalText, size = 19.dp, stroke = 2.4f) }
    }
}

/** A list the plan asks of everyone (things to bring, questions): its title, what's on it, and a field to add one more. A question
 * is shown as each guest will meet it, with the place for their answer under it. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun AddList(icon: LineIcon, title: String, hint: String, items: MutableList<String>, max: Int, chars: Int, chips: Boolean) {
    val c = P.colors
    var item by remember { mutableStateOf("") }
    val add = {
        val words = item.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }.joinToString(" ").take(chars)
        if (words.isNotEmpty() && items.size < max) { items.add(words); item = "" }
    }
    Column(
        Modifier.fillMaxWidth().tile(RoundedCornerShape(28.dp)).eases(tween(280, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f))).padding(start = 14.dp, end = 14.dp, top = 16.dp, bottom = 14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(Modifier.padding(horizontal = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Icon(icon, c.foreground.copy(alpha = 0.85f), size = 19.dp, stroke = 1.9f)
            Txt(title, P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            if (items.isNotEmpty()) Txt(app.parley.android.data.Fmt.number(items.size), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground)
        }
        if (items.isNotEmpty()) {
            if (chips) FlowRow(Modifier.padding(horizontal = 2.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items.forEachIndexed { i, b ->
                    Row(Modifier.height(38.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.12f)).padding(start = 15.dp, end = 5.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        Txt(b, P.type.subhead.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1)
                        Box(Modifier.size(28.dp).clip(CircleShape).semantics { contentDescription = t("common.delete") + ": " + b }.press(scaleTo = 0.9f) { items.removeAt(i) }, contentAlignment = Alignment.Center) {
                            Icon(Lucide.x, c.mutedForeground, size = 14.dp, stroke = 2.2f)
                        }
                    }
                }
            } else Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items.forEachIndexed { i, a ->
                    Box(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp), shadow = false).clip(RoundedCornerShape(20.dp))) {
                        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 12.dp, top = 13.dp, bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
                            Txt(a, P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(end = 34.dp))
                            Box(Modifier.fillMaxWidth().padding(end = 4.dp).height(40.dp).fieldGlass(c, lit = false).padding(horizontal = 13.dp), contentAlignment = Alignment.CenterStart) {
                                Txt(t("chats.plan.yourReply"), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground.copy(alpha = 0.5f), maxLines = 1)
                            }
                        }
                        Box(Modifier.align(Alignment.TopEnd).padding(6.dp).size(34.dp).clip(CircleShape).semantics { contentDescription = t("common.delete") + ": " + a }.press(scaleTo = 0.9f) { items.removeAt(i) }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 15.dp, stroke = 2.2f) }
                    }
                }
            }
        }
        if (items.size < max) AddField(item, { item = it }, hint, chars, add)
    }
}

/** Reads a link's card (title, site, picture) of the server once (linkPreviewFor): the picture is made ready as one of the plan's
 * photos and goes up with the plan, sealed. A page with no card stays a plain link. */
private suspend fun readLink(d: PlanDraft, u: String) {
    if (u in d.linkCards || u in d.linkReading) return
    d.linkReading[u] = true
    try {
        val repo = ParleyApp.instance.repo
        val card = runCatching { repo.action("linkPreviewFor", JSONArray().put(u).toString()) }.getOrNull() ?: return
        val title = card.optString("title").take(140)
        if (title.isBlank()) return
        val site = card.optString("site").take(60)
        val image = card.optString("image")
        val bmp = if (image.isEmpty()) null else runCatching { repo.picture(image, maxSide = 1280) }.getOrNull()
        val pick = bmp?.let { kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { PlanPhotos.pickOf(it) } }
        d.linkCards[u] = LinkCard(title, site, pick = pick, shown = bmp?.asImageBitmap())
    } finally { d.linkReading.remove(u) }
}

/** Puts the link being typed among the plan's links (its plus, the keyboard's Done, or making the plan with it still typed). */
private fun keepLink(d: PlanDraft) {
    val u = planLinkOf(d.linkTyped) ?: return
    if (d.links.size >= PLAN_LINKS_MAX) return
    if (d.links.none { it.first == u }) d.links.add(u to d.linkName.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }.joinToString(" ").take(60))
    d.linkTyped = ""; d.linkName = ""
}

/** A link's card as the plan's page will show it: its picture across the top, what it is and where it goes. A grey band stands where
 * the picture will be while the page is read. */
@Composable
private fun LinkPreview(d: PlanDraft, u: String, label: String, onRemove: (() -> Unit)?) {
    val c = P.colors
    val card = d.linkCards[u]
    val shot = card?.shown
    val reading = u in d.linkReading
    val breathe by androidx.compose.animation.core.rememberInfiniteTransition(label = "link").animateFloat(0.05f, 0.12f, androidx.compose.animation.core.infiniteRepeatable(tween(760), androidx.compose.animation.core.RepeatMode.Reverse), label = "link")
    Box(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(18.dp), shadow = false).clip(RoundedCornerShape(18.dp)).eases(tween(260, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)))) {
        Column {
            if (shot != null) androidx.compose.foundation.Image(shot, null, Modifier.fillMaxWidth().aspectRatio(1.91f), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
            else if (reading) Box(Modifier.fillMaxWidth().aspectRatio(1.91f).drawBehind { drawRect(c.foreground.copy(alpha = breathe)) })
            Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = if (shot == null && !reading && onRemove != null) 48.dp else 14.dp, top = 11.dp, bottom = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                if (shot == null && !reading) Icon(Lucide.link2, c.foreground.copy(alpha = 0.8f), size = 19.dp, stroke = 1.9f)
                Column(Modifier.weight(1f)) {
                    Txt(label.ifBlank { card?.title ?: planLinkHost(u) }, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, maxLines = 2)
                    Txt(card?.site?.takeIf { it.isNotBlank() } ?: planLinkHost(u), P.type.body.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1)
                }
            }
        }
        if (onRemove != null) Box(
            Modifier.align(Alignment.TopEnd).padding(8.dp).size(32.dp).clip(CircleShape).background(Color.Black.copy(alpha = if (shot != null || reading) 0.42f else 0f)).semantics { contentDescription = t("common.delete") }.press(scaleTo = 0.9f) { onRemove() },
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.x, Color.White, size = 16.dp, stroke = 2.2f) }
    }
}

/** Links for everyone going (a playlist, tickets, a registry): each with what it is, up to four. */
@Composable
private fun LinksCard(d: PlanDraft) {
    val c = P.colors
    val add = { keepLink(d) }
    // The link's card comes up by itself, a moment after it is pasted or typed out.
    val typed = planLinkOf(d.linkTyped)
    LaunchedEffect(typed) { if (typed != null) { delay(450); readLink(d, typed) } }
    d.links.forEach { (u, _) -> LaunchedEffect(u) { readLink(d, u) } }
    Column(Modifier.fillMaxWidth().tile(RoundedCornerShape(28.dp)).padding(start = 14.dp, end = 14.dp, top = 16.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(Modifier.padding(horizontal = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Icon(Lucide.link2, c.foreground.copy(alpha = 0.85f), size = 19.dp, stroke = 1.9f)
            Txt(t("chats.plan.links"), P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold)
        }
        d.links.forEachIndexed { i, (u, l) -> LinkPreview(d, u, l) { d.links.removeAt(i) } }
        if (d.links.size < PLAN_LINKS_MAX) {
            PlanField(d.linkTyped, { d.linkTyped = it }, t("chats.plan.linkUrl"), 600, height = 50, onDone = add, flat = true)
            app.parley.android.ui.components.Folds(d.linkTyped.isNotBlank()) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    if (typed != null && (typed in d.linkCards || typed in d.linkReading)) LinkPreview(d, typed, d.linkName, null)
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(Modifier.weight(1f)) { PlanField(d.linkName, { d.linkName = it }, t("chats.plan.linkLabel"), 60, height = 50, onDone = add, flat = true) }
                        Box(Modifier.size(50.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (typed != null) 1f else 0.35f }.metal(c, CircleShape).semantics { contentDescription = t("chats.plan.addLink") }.press(enabled = typed != null, scaleTo = 0.94f) { add() }, contentAlignment = Alignment.Center) {
                            Icon(Lucide.plus, c.metalText, size = 20.dp, stroke = 2.4f)
                        }
                    }
                }
            }
        }
    }
}

/** A switch row inside a glass card (the plan's who's-coming settings). */
@Composable
internal fun SwitchLine(icon: LineIcon, title: String, on: Boolean, onChange: (Boolean) -> Unit) {
    Row(Modifier.fillMaxWidth().heightIn(min = 52.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Icon(icon, P.colors.mutedForeground, size = 17.dp, stroke = 1.8f)
        Txt(title, P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp), modifier = Modifier.weight(1f))
        Box(Modifier.semantics { contentDescription = title }.press(scaleTo = 0.96f) { onChange(!on) }) { app.parley.android.ui.settings.Toggle(on) }
    }
}

/** What the form holds while a plan is made, kept outside it so the sheet's foot (Create plan) reads it too. */
/** The styles a plan's name can be set in (plan-parts.tsx PLAN_FONT_CLASS): the app's own, an elegant serif, heavy, typewriter. */
internal fun planTitleStyle(font: Int, base: androidx.compose.ui.text.TextStyle): androidx.compose.ui.text.TextStyle = when (font) {
    1 -> base.copy(fontFamily = androidx.compose.ui.text.font.FontFamily.Serif, fontWeight = FontWeight.Medium, letterSpacing = base.letterSpacing * 0.4f)
    2 -> base.copy(fontWeight = FontWeight.Black, letterSpacing = base.letterSpacing * 1.2f)
    3 -> base.copy(fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace, fontWeight = FontWeight.SemiBold, letterSpacing = base.letterSpacing * 1.6f)
    // Set to look as large as the others: a script's small letters are small.
    4 -> base.copy(fontFamily = inviteFont(4), fontWeight = FontWeight.Normal, fontSize = base.fontSize * 1.2f, lineHeight = base.lineHeight * 1.16f, letterSpacing = 0.sp)
    5, 9 -> base.copy(fontFamily = inviteFont(font), fontWeight = FontWeight.Bold, letterSpacing = 0.sp)
    6 -> base.copy(fontFamily = inviteFont(6), fontWeight = FontWeight.Bold, fontStyle = androidx.compose.ui.text.font.FontStyle.Italic, letterSpacing = 0.sp)
    7, 8, 10, 11 -> base.copy(fontFamily = inviteFont(font), fontWeight = FontWeight.Normal, letterSpacing = 0.sp)
    else -> base.copy(fontWeight = FontWeight.Bold)
}
internal const val PLAN_FONTS = 12
internal const val PLAN_LINKS_MAX = 4

/** A link as typed, made whole ("open.spotify.com/…" is https://open.spotify.com/…); null when it isn't one. */
internal fun planLinkOf(typed: String): String? {
    val raw = typed.trim()
    if (raw.isEmpty() || raw.any { it.isWhitespace() }) return null
    val url = if (Regex("^https?://", RegexOption.IGNORE_CASE).containsMatchIn(raw)) raw.replaceFirst(Regex("^http:", RegexOption.IGNORE_CASE), "https:") else "https://$raw"
    val host = runCatching { java.net.URI(url).host }.getOrNull() ?: return null
    return if (host.contains('.')) url else null
}
/** The picture for each kind of place a plan can be at (lib/plans.ts PLACE_KINDS; plan-place.tsx PLACE_ICONS). */
internal fun placeIcon(kind: String): LineIcon = when (kind) {
    "house" -> Lucide.house
    "city" -> Lucide.buildingComplex
    "stadium" -> Lucide.trophy
    "drinks" -> Lucide.martini
    "food" -> Lucide.utensils
    "play" -> Lucide.gamepad2
    "show" -> Lucide.ticket
    "park" -> Lucide.trees
    "water" -> Lucide.waves
    "hotel" -> Lucide.bedDouble
    "shop" -> Lucide.shoppingBag
    "school" -> Lucide.graduationCap
    "worship", "sight" -> Lucide.landmark
    "plane" -> Lucide.plane
    "train" -> Lucide.trainFront
    "gym" -> Lucide.dumbbell
    else -> Lucide.mapPin
}

/** That picture in a rounded tile of its own, white on the plan's colour, as Maps sets a place's glyph. */
@Composable
internal fun PlaceGlyph(kind: String, size: androidx.compose.ui.unit.Dp = 40.dp) {
    Box(Modifier.size(size).clip(RoundedCornerShape(percent = 30)).background(Color.White.copy(alpha = 0.14f)), contentAlignment = Alignment.Center) {
        Icon(placeIcon(kind), Color.White, size = size * 0.5f, stroke = 1.9f)
    }
}

/**
 * A person's face on a plan (plan-parts.tsx PlanFace): their photo when there is one, their initials on their colour, and for
 * a name with no letters to take, a plain figure rather than an empty circle.
 */
@Composable
internal fun PlanFace(name: String, hue: Int, photo: androidx.compose.ui.graphics.ImageBitmap?, size: androidx.compose.ui.unit.Dp, src: String = "") {
    when {
        photo != null -> androidx.compose.foundation.Image(photo, null, Modifier.size(size).clip(CircleShape), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
        src.isNotEmpty() -> app.parley.android.ui.components.Avatar(name, hue, src, size)
        name.none { it.isLetterOrDigit() } -> Box(Modifier.size(size).clip(CircleShape).background(Color.White.copy(alpha = 0.16f)), contentAlignment = Alignment.Center) { Icon(Lucide.userRound, Color.White, size = size * 0.56f, stroke = 1.8f) }
        else -> app.parley.android.ui.components.Avatar(name, hue, "", size)
    }
}

/**
 * Where each face sits when several are gathered, as an iPhone gathers a group's faces at the top of its conversation
 * (plan-parts.tsx clusterLayout): two on a slant, three in a triangle, four in a square, five in a ring, and from six one in
 * the middle with the rest round it. Each is (x, y, width) in parts of the gathering's own width, from its middle.
 */
internal fun faceSpots(n: Int): List<Triple<Float, Float, Float>> {
    fun ring(count: Int, radius: Float, d: Float) = (0 until count).map { k ->
        val a = Math.toRadians(-90.0 + 360.0 / count * k)
        Triple((radius * Math.cos(a)).toFloat(), (radius * Math.sin(a)).toFloat(), d)
    }
    return when {
        n <= 1 -> listOf(Triple(0f, 0f, 0.6f))
        n == 2 -> listOf(Triple(-0.17f, -0.13f, 0.5f), Triple(0.2f, 0.17f, 0.42f))
        n == 3 -> listOf(Triple(0f, -0.2f, 0.44f), Triple(-0.24f, 0.2f, 0.4f), Triple(0.24f, 0.2f, 0.4f))
        n == 4 -> listOf(Triple(-0.21f, -0.21f, 0.39f), Triple(0.21f, -0.21f, 0.39f), Triple(-0.21f, 0.21f, 0.39f), Triple(0.21f, 0.21f, 0.39f))
        n == 5 -> ring(5, 0.3f, 0.33f)
        n == 6 -> listOf(Triple(0f, 0f, 0.36f)) + ring(5, 0.355f, 0.27f)
        else -> listOf(Triple(0f, 0f, 0.34f)) + ring(6, 0.355f, 0.26f)
    }
}

/** The plan's photos that are part of the plan itself (lib/plans.ts planOwnPhotos): its background, its host's face, its links' pictures. */
internal fun planOwnPhotos(plan: JSONObject): Set<String> {
    val out = HashSet<String>()
    plan.optString("photo").takeIf { it.isNotEmpty() }?.let { out.add(it) }
    plan.optString("hostPhoto").takeIf { it.isNotEmpty() }?.let { out.add(it) }
    plan.optJSONObject("where")?.optString("map")?.takeIf { it.isNotEmpty() }?.let { out.add(it) }
    plan.optJSONObject("song")?.optString("id")?.takeIf { it.isNotEmpty() }?.let { out.add(it) }
    plan.optJSONArray("links")?.let { a -> for (i in 0 until a.length()) a.optJSONObject(i)?.optJSONObject("preview")?.optString("photo")?.takeIf { it.isNotEmpty() }?.let { out.add(it) } }
    return out
}

/**
 * A plan's small map (components/parley/plan-map.ts): six map tiles Parley's server hands over (app/actions.ts placeMap)
 * laid together and cut twice as wide as tall, the place at its middle. Drawn once, by its maker's app, as the place is
 * picked; it then goes up sealed as one of the plan's photos, so a guest's phone asks no map service anything.
 */
internal object PlaceMaps {
    private const val W = 960
    private const val H = 480
    private val scope = kotlinx.coroutines.MainScope()

    suspend fun draw(lat: Double, lon: Double, wide: Boolean): android.graphics.Bitmap? {
        app.parley.android.ui.map.mapPicture(lat, lon, if (wide) 10.5 else 15.2, W, H, 2f, false)?.let { return it }
        val res = ParleyApp.instance.repo.action("placeMap", JSONArray().put(lat).put(lon).put(wide).toString()) ?: return null
        val map = res.optJSONObject("map") ?: return null
        val tiles = map.optJSONArray("tiles") ?: return null
        return kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) {
            runCatching {
                val out = android.graphics.Bitmap.createBitmap(W, H, android.graphics.Bitmap.Config.ARGB_8888)
                val canvas = android.graphics.Canvas(out)
                // A tile that didn't come leaves the map's own ground colour.
                canvas.drawColor(0xFFF2EFE9.toInt())
                val left = map.optInt("px") - W / 2
                val top = map.optInt("py") - H / 2
                for (i in 0 until tiles.length()) {
                    val png = tiles.optString(i)
                    if (png.isEmpty()) continue
                    val bytes = android.util.Base64.decode(png, android.util.Base64.DEFAULT)
                    val tile = android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size) ?: continue
                    val cols = map.optInt("cols", 3).coerceAtLeast(1)
                    canvas.drawBitmap(tile, ((i % cols) * 256 - left).toFloat(), ((i / cols) * 256 - top).toFloat(), null)
                }
                out
            }.getOrNull()
        }
    }

    /** The map for the place a draft now has, drawn in the background; what it had for another place is let go. */
    fun drawFor(d: PlanDraft) {
        d.mapJob?.cancel()
        d.placeMap = null; d.mapPick = null; d.mapShown = null
        val at = d.placeAt ?: return
        if (d.place.isBlank()) return
        d.mapJob = scope.launch {
            val bmp = draw(at.first, at.second, d.placeKind == "city") ?: return@launch
            val pick = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { PlanPhotos.pickOf(bmp, W) }
            d.mapPick = PlanPhotos.Pick(pick.full, pick.full)
            d.mapShown = bmp.asImageBitmap()
        }
    }
}

/**
 * The small map as it is shown (plan-place.tsx PlaceMap): the picture, the place's own picture as its pin in the plan's
 * colour, and whose map it is in the corner, as OpenStreetMap's licence asks.
 */
@Composable
internal fun PlaceMapView(map: androidx.compose.ui.graphics.ImageBitmap, kind: String, tint: Color, modifier: Modifier = Modifier, square: Boolean = false) {
    Box(modifier.fillMaxWidth().aspectRatio(2f).clip(RoundedCornerShape(if (square) 0.dp else 16.dp)).background(Color(0xFFF2EFE9)), contentAlignment = Alignment.Center) {
        androidx.compose.foundation.Image(map, null, Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
        // The pin stands on the place: its round above the middle, its point at it.
        Column(Modifier.offset(y = (-22).dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Box(Modifier.size(43.dp).clip(CircleShape).background(Color.White), contentAlignment = Alignment.Center) {
                Box(Modifier.size(38.dp).clip(CircleShape).background(tint), contentAlignment = Alignment.Center) { Icon(placeIcon(kind), Color.White, size = 19.dp, stroke = 2f) }
            }
            Box(Modifier.offset(y = (-5).dp).size(9.dp).graphicsLayer { rotationZ = 45f }.background(Color.White))
        }
        Box(Modifier.align(Alignment.BottomEnd).padding(end = 6.dp, bottom = 4.dp).clip(RoundedCornerShape(5.dp)).background(Color.White.copy(alpha = 0.75f)).padding(horizontal = 6.dp)) {
            Txt("© OpenStreetMap", P.type.caption.copy(fontSize = 9.5.sp, lineHeight = 15.sp), color = Color.Black.copy(alpha = 0.65f), weight = FontWeight.Medium, maxLines = 1)
        }
    }
}

internal fun planLinkHost(url: String): String = runCatching { java.net.URI(url).host?.removePrefix("www.") }.getOrNull() ?: url

/**
 * A plan's own photos as its page shows them (plan-photos.tsx): sealed with the plan's key before they go, and opened with it.
 * Its maker's photo for the background is one of them (PlanBody.photo).
 */
internal object PlanPhotos {
    class Pick(val full: ByteArray, val thumb: ByteArray, val middle: ByteArray = ByteArray(0), val taken: Long = 0)

    /** The photo and its small copy, as plan-photos.tsx prepare makes them: 2560 across at most, and 360 for the small one. */
    suspend fun prepare(context: android.content.Context, uri: android.net.Uri): Pick? = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) {
        runCatching {
            // Android 8 has no ImageDecoder: the photo is read as one for a chat is.
            val big = if (android.os.Build.VERSION.SDK_INT < 28) app.parley.android.data.Photos.decode(context, uri, 2560)!! else android.graphics.ImageDecoder.decodeBitmap(android.graphics.ImageDecoder.createSource(context.contentResolver, uri)) { dec, info, _ ->
                val side = maxOf(info.size.width, info.size.height)
                if (side > 2560) { val k = 2560f / side; dec.setTargetSize((info.size.width * k).toInt().coerceAtLeast(1), (info.size.height * k).toInt().coerceAtLeast(1)) }
                dec.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
            }
            fun jpeg(b: android.graphics.Bitmap, q: Int) = java.io.ByteArrayOutputStream().also { b.compress(android.graphics.Bitmap.CompressFormat.JPEG, q, it) }.toByteArray()
            fun small(edge: Int, q: Int): ByteArray {
                val side = maxOf(big.width, big.height)
                if (side <= edge) return jpeg(big, q)
                val k = edge.toFloat() / side
                val b = android.graphics.Bitmap.createScaledBitmap(big, (big.width * k).toInt().coerceAtLeast(1), (big.height * k).toInt().coerceAtLeast(1), true)
                return jpeg(b, q).also { b.recycle() }
            }
            var full = jpeg(big, 86)
            if (full.size > 4_000_000 - 64) full = small(2048, 80)
            var thumb = small(360, 72)
            if (thumb.size > 200_000 - 64) thumb = small(240, 60)
            // Enough of it to find a face in ("Photos of me"), when that saves anything over the photo; and when it was taken.
            val middle = if (maxOf(big.width, big.height) > 1100) small(1024, 74).takeIf { it.size < 400_000 - 64 && it.size < full.size * 0.7 } else null
            // Twenty-odd megabytes each: let go at once, not when the collector comes round. A dozen of them waiting for it held the whole app up.
            big.recycle()
            Pick(full, thumb, middle ?: ByteArray(0), takenHere(uri) ?: takenAt(context, uri))
        }.getOrNull()
    }

    /** When a photo from the phone was taken: what its camera wrote in it, or what the phone knows of it; 0 when neither says. */
    private fun takenAt(context: android.content.Context, uri: android.net.Uri): Long {
        runCatching {
            context.contentResolver.openInputStream(uri)?.use { s ->
                val x = android.media.ExifInterface(s)
                val said = x.getAttribute(android.media.ExifInterface.TAG_DATETIME_ORIGINAL)?.takeIf { it.length >= 19 } ?: return@use
                val zone = x.getAttribute("OffsetTimeOriginal")?.takeIf { Regex("[+-]\\d\\d:\\d\\d").matches(it) }
                val f = java.text.SimpleDateFormat("yyyy:MM:dd HH:mm:ss", java.util.Locale.ROOT)
                if (zone != null) f.timeZone = java.util.TimeZone.getTimeZone("GMT$zone")
                f.parse(said.take(19))?.time?.takeIf { it > 631_152_000_000 }?.let { return it }
            }
        }
        return runCatching { context.contentResolver.query(uri, arrayOf("datetaken"), null, null, null)?.use { q -> if (q.moveToFirst() && !q.isNull(0)) q.getLong(0) else 0L } }.getOrNull() ?: 0L
    }

    fun bitmapOf(bytes: ByteArray): androidx.compose.ui.graphics.ImageBitmap? =
        runCatching { android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap() }.getOrNull()

    /** One to fill a screen: read at no more than a screen needs. Whole, each took as much memory as ten screens. */
    private fun screenful(bytes: ByteArray): androidx.compose.ui.graphics.ImageBitmap? = runCatching {
        val o = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
        android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, o)
        val side = maxOf(o.outWidth, o.outHeight)
        val want = (android.content.res.Resources.getSystem().displayMetrics.heightPixels).coerceIn(1080, 1920)
        o.inJustDecodeBounds = false
        if (side > want) { o.inScaled = true; o.inDensity = side; o.inTargetDensity = want; o.inSampleSize = Integer.highestOneBit((side / want).coerceAtLeast(1)).also { s -> o.inDensity = side / s } }
        android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, o)?.apply { density = android.graphics.Bitmap.DENSITY_NONE }?.asImageBitmap()
    }.getOrNull()

    private val kept = object : LinkedHashMap<String, androidx.compose.ui.graphics.ImageBitmap>(8, 0.75f, true) {
        override fun removeEldestEntry(eldest: MutableMap.MutableEntry<String, androidx.compose.ui.graphics.ImageBitmap>?) = size > 4
    }

    /** A plan's photo, opened: the small copy first, then the photo itself; null until then, or when there is none. */
    @Composable
    fun remember(id: String, key: String?, photoId: String?): androidx.compose.ui.graphics.ImageBitmap? {
        val name = if (photoId.isNullOrEmpty() || key.isNullOrEmpty()) null else "$id/$photoId"
        val shown = androidx.compose.runtime.produceState(name?.let { synchronized(kept) { kept[it] } }, name) {
            if (name == null) { value = null; return@produceState }
            if (value != null) return@produceState
            val engine = app.parley.android.ParleyApp.instance.repo.engine
            for (small in listOf(true, false)) {
                val bytes = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { engine.planPhoto(id, key!!, photoId!!, small) }.getOrNull() }
                val img = bytes?.takeIf { it.isNotEmpty() }?.let { kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { if (small) bitmapOf(it) else screenful(it) } } ?: continue
                value = img
                if (!small) synchronized(kept) { kept[name] = img }
            }
        }
        return shown.value
    }

    private val smalls = object : LinkedHashMap<String, androidx.compose.ui.graphics.ImageBitmap>(64, 0.75f, true) {
        override fun removeEldestEntry(eldest: MutableMap.MutableEntry<String, androidx.compose.ui.graphics.ImageBitmap>?) = size > 90
    }

    /** Only a photo's small copy: a face, a link's picture, a tile in the album's grid. Many are kept, as they are little. */
    @Composable
    fun rememberSmall(id: String, key: String?, photoId: String?): androidx.compose.ui.graphics.ImageBitmap? {
        val name = if (photoId.isNullOrEmpty() || key.isNullOrEmpty()) null else "$id/$photoId"
        val shown = androidx.compose.runtime.produceState(name?.let { synchronized(smalls) { smalls[it] } }, name) {
            if (name == null) { value = null; return@produceState }
            if (value != null) return@produceState
            val engine = app.parley.android.ParleyApp.instance.repo.engine
            val bytes = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { engine.planPhoto(id, key!!, photoId!!, true) }.getOrNull() }
            val img = bytes?.takeIf { it.isNotEmpty() }?.let { kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { bitmapOf(it) } } ?: return@produceState
            synchronized(smalls) { smalls[name] = img }
            value = img
        }
        return shown.value
    }

    /** One just sent from here: its small copy is in hand already. */
    fun keepSmall(id: String, photoId: String, img: androidx.compose.ui.graphics.ImageBitmap) = synchronized(smalls) { smalls["$id/$photoId"] = img; Unit }

    /** Pictures put in as if they had been fetched and opened, for the screen tests, which have no server. */
    internal fun keepForTests(id: String, list: List<Pair<String, androidx.compose.ui.graphics.ImageBitmap>>) {
        for ((p, img) in list) { synchronized(smalls) { smalls["$id/$p"] = img }; synchronized(kept) { kept["$id/$p"] = img } }
    }

    /** A picture already in hand (a face, a link's card) made ready to go as one of a plan's photos. */
    fun pickOf(whole: android.graphics.Bitmap, edge: Int = 1280): Pick {
        fun jpeg(b: android.graphics.Bitmap, q: Int) = java.io.ByteArrayOutputStream().also { b.compress(android.graphics.Bitmap.CompressFormat.JPEG, q, it) }.toByteArray()
        fun scaled(b: android.graphics.Bitmap, to: Int): android.graphics.Bitmap {
            val side = maxOf(b.width, b.height)
            if (side <= to) return b
            val k = to.toFloat() / side
            return android.graphics.Bitmap.createScaledBitmap(b, (b.width * k).toInt().coerceAtLeast(1), (b.height * k).toInt().coerceAtLeast(1), true)
        }
        return Pick(jpeg(scaled(whole, edge), 84), jpeg(scaled(whole, 480), 76))
    }

    /** A photo picked here sent to the plan, sealed with its key: its id, or null when it didn't go. */
    suspend fun send(id: String, key: String, pick: Pick): String? = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
        runCatching { JSONObject(app.parley.android.ParleyApp.instance.repo.engine.planPhotoPut(id, key, pick.full, pick.thumb, pick.middle, pick.taken)).optString("id").takeIf { it.isNotEmpty() } }.getOrNull()
    }
}

/** A link's own card on a plan being made or changed: what its page says it is, and its picture. */
internal class LinkCard(val title: String, val site: String, val photoId: String? = null, val pick: PlanPhotos.Pick? = null, val shown: androidx.compose.ui.graphics.ImageBitmap? = null)

internal class PlanDraft {
    val opened = System.currentTimeMillis()
    var title by mutableStateOf("")
    var details by mutableStateOf("")
    var place by mutableStateOf("")
    /** Where it is, as found in a search (lib/plans.ts PlanPlace): the rest of its address, its kind, and its point. */
    var placeDetail by mutableStateOf("")
    var placeKind by mutableStateOf("pin")
    var placeAt by mutableStateOf<Pair<Double, Double>?>(null)
    /** Its small map (PlaceMaps): the photo a plan already has for it, or one drawn here for a place just picked, waiting to go. */
    var placeMap by mutableStateOf<String?>(null)
    var mapPick: PlanPhotos.Pick? = null
    var mapShown by mutableStateOf<androidx.compose.ui.graphics.ImageBitmap?>(null)
    var mapJob: kotlinx.coroutines.Job? = null
    /** Its links' own cards, by address: the title and site read for one added here, the picture waiting to go, and the photo a card already has. */
    val linkCards = androidx.compose.runtime.mutableStateMapOf<String, LinkCard>()
    /** The links whose pages are being read now, and the one still being typed (kept with the rest when the plan is made). */
    val linkReading = androidx.compose.runtime.mutableStateMapOf<String, Boolean>()
    var linkTyped by mutableStateOf("")
    var linkName by mutableStateOf("")
    /** Its host's photo on the plan, when it has one already. */
    var hostPhoto: String? = null
    /** A new plan wears the first colour background until its maker chooses one (`chosen`). */
    var cover by mutableIntStateOf(PLAN_ART)
    var chosen by mutableStateOf(false)
    /** Whether its time has been set: a new plan's waits to be (Date and Time), though one is kept ready. */
    var timeSet by mutableStateOf(false)
    /** Asked to be seen, or made, with something still missing: what is missing says so, each time it is asked ([asked]). */
    var asked by mutableIntStateOf(0)
    /** Looking at it as guests will, before it is made. */
    var previewing by mutableStateOf(false)
    val times = mutableStateListOf(((opened + HOUR / 2 + HOUR - 1) / HOUR) * HOUR)
    val bring = mutableStateListOf<String>()
    val asks = mutableStateListOf<String>()
    var party by mutableStateOf(true)
    var approve by mutableStateOf(false)
    /** The design of it (InviteStudio.kt, lib/plans.ts PlanBody): how it moves and opens, its colour and amount, its words and wax, its ink. */
    var fx by mutableStateOf<String?>(null)
    var open by mutableStateOf<String?>(null)
    var shade by mutableStateOf<String?>(null)
    var much by mutableIntStateOf(1)
    var hello by mutableStateOf("")
    var wax by mutableStateOf("")
    var ink by mutableIntStateOf(0)
    var count by mutableStateOf(true)
    /** What plays: a tune, "own" (the song: one the plan has, or one cut here waiting to go), "none", or null for the background's own. */
    var tune by mutableStateOf<String?>(null)
    var songId by mutableStateOf<String?>(null)
    var songName by mutableStateOf("")
    var songNew by mutableStateOf<java.io.File?>(null)
    /** Its link's picture: how it is laid out, its maker's own line, and a picture of their own (when it was put there, or one waiting to go). */
    var cardStyle by mutableIntStateOf(0)
    var cardLine by mutableStateOf("")
    var cardPic by mutableStateOf<Long?>(null)
    var cardNew by mutableStateOf<ByteArray?>(null)
    /** The tune just chosen is to play as soon as it is the one there. */
    var playNext = false
    fun wearAll(r: InviteDraw.Ready) { fx = r.fx; open = r.open; shade = r.shade; much = 1; font = r.font; ink = r.ink; if (tune != "own") tune = r.tune; wear(r.cover) }
    val style get() = InviteDraw.style(cover, photo != null || photoId != null, fx, open, shade, much)
    val tuneNow get() = InviteDraw.tune(cover, photo != null || photoId != null, tune, songNew?.name ?: songId)
    /** What is worn made to follow what was chosen, its clock going on. */
    fun restyle() { val s = style; invite = if (s == null) null else invite?.also { it.style = s } ?: Invite(s, opened = true) }
    fun designFrom(plan: JSONObject, fresh: Boolean) {
        fun word(k: String) = plan.optString(k).takeIf { it.isNotEmpty() }
        fx = word("fx"); open = word("open"); shade = word("shade")?.takeIf { it.matches(Regex("#[0-9a-fA-F]{6}")) }; much = plan.optInt("much", 1).coerceIn(0, 2)
        hello = plan.optString("hello"); wax = plan.optString("wax"); ink = plan.optInt("ink").coerceIn(0, PLAN_INKS - 1); count = plan.optBoolean("count", true)
        tune = word("tune"); font = plan.optInt("font").coerceIn(0, PLAN_FONTS - 1); preview = plan.optBoolean("preview")
        // (Another plan's own song and link picture stay with that plan.)
        if (fresh) { if (tune == "own") tune = null } else plan.optJSONObject("song")?.let { songId = it.optString("id"); songName = it.optString("name") }
        plan.optJSONObject("card")?.let { cardStyle = it.optInt("style").coerceIn(0, 2); cardLine = it.optString("line"); if (!fresh && it.has("pic")) cardPic = it.optLong("pic") }
    }
    fun designInto(plan: JSONObject) {
        fun put(k: String, v: Any?) { if (v == null) plan.remove(k) else plan.put(k, v) }
        put("fx", fx); put("open", open); put("shade", shade); put("much", much.takeIf { it != 1 }); put("hello", hello.trim().ifEmpty { null }); put("wax", wax.trim().ifEmpty { null })
        put("ink", ink.takeIf { it > 0 }); put("count", if (count) null else false); put("font", font.takeIf { it > 0 }); put("preview", if (preview) true else null)
        put("tune", tune?.takeIf { it != "own" || songId != null }); put("song", if (tune == "own" && songId != null) JSONObject().put("id", songId).put("name", songName) else null)
        val card = JSONObject()
        if (cardStyle > 0) card.put("style", cardStyle)
        if (cardLine.isNotBlank()) card.put("line", cardLine.trim())
        cardPic?.let { card.put("pic", it) }
        put("card", card.takeIf { it.length() > 0 })
    }
    /** The scene as it is worn while the plan is being made: opened as it is chosen. */
    var invite by mutableStateOf<Invite?>(null)
    fun wear(i: Int) { cover = i; chosen = true; photo = null; photoNew = null; photoId = null; restyle() }
    /** Cards and gifts (lib/plan-gifts.ts): whether guests send them, how its maker is paid, and what gifts go towards. */
    var gifting by mutableStateOf(false)
    val giftWays = mutableStateListOf<String>()
    val giftAims = mutableStateListOf<String>()
    /** Typed and not yet added: it counts all the same. */
    var giftWay by mutableStateOf("")
    var giftAim by mutableStateOf("")
    var giftName by mutableStateOf("")
    var giftCur by mutableStateOf("")
    fun giftsFrom(plan: JSONObject) { GiftsTo.of(plan)?.let { gifting = true; giftWays.clear(); giftWays.addAll(it.ways); giftAims.clear(); giftAims.addAll(it.aims); giftName = it.name; giftCur = it.cur } }
    fun giftsInto(plan: JSONObject) {
        if (!gifting) { plan.remove("gifts"); return }
        val ways = (giftWays + giftWay.trim()).filter { it.isNotEmpty() }.distinct().take(GIFT_WAYS); val aims = (giftAims + giftAim.trim()).filter { it.isNotEmpty() }.distinct().take(GIFT_AIMS)
        // (Guests choose the currency they give in. This is only what they start from: rupees for a UPI ID, else the maker's own.)
        plan.put("gifts", JSONObject().put("cur", if (ways.any { UPI_ID.matches(it) }) "INR" else giftCur.ifEmpty { app.parley.android.ui.settings.deviceCurrency() }).apply { if (ways.isNotEmpty()) put("ways", JSONArray(ways)); if (aims.isNotEmpty()) put("aims", JSONArray(aims)); if (giftName.isNotBlank()) put("name", giftName.trim()) })
    }
    var said by mutableStateOf("")
    /** Whether its name and time show on its link's card in other apps (lib/plans.ts PlanLook). */
    var preview by mutableStateOf(false)
    var spots by mutableStateOf<Int?>(null)
    /** The style its name is set in (lib/plans.ts PlanBody.font), and its links: (address, what it is). */
    var font by mutableIntStateOf(0)
    val links = mutableStateListOf<Pair<String, String>>()
    /** Its own photo for the background: the one it has (by id), or one picked here waiting to go, and either as drawn. */
    var photoId by mutableStateOf<String?>(null)
    var photoNew by mutableStateOf<PlanPhotos.Pick?>(null)
    var photo by mutableStateOf<androidx.compose.ui.graphics.ImageBitmap?>(null)
    var readying by mutableStateOf(false)
    var busy by mutableStateOf(false)
    var failed by mutableStateOf(false)
    var made by mutableStateOf<Any?>(null)
    /** Editing a plan already made: times already past may stay. */
    var editing = false
    val past get() = !editing && times.any { it < opened }
    val valid get() = title.isNotBlank() && timeSet && !past && !busy && !readying
    val line get() = if (times.size > 1) t("chats.plan.finding") else whenWords(times.firstOrNull() ?: opened)
}

/** New plan, from New chat, and its maker's Edit: both open the composer (PlanComposer), as Apple Invites makes an invitation. */
object PlanSheet {
    internal data class Made(val id: String, val key: String, val link: String, val title: String, val cover: Int, val line: String, val font: Int, val photo: androidx.compose.ui.graphics.ImageBitmap?)

    fun open(nav: Navigator) = PlanComposer.open(nav)

    fun edit(id: String, key: String, plan: JSONObject, onSaved: () -> Unit) = PlanComposer.edit(id, key, plan, onSaved)
    fun duplicate(plan: JSONObject, photo: androidx.compose.ui.graphics.ImageBitmap? = null) = PlanComposer.duplicate(plan, photo)
}

/** pickers.tsx ForwardSheet, for one chat: the chats, newest first, found by name; a tap picks one. */
internal fun chatPicker(title: String, onPick: (uniffi.parley_core.ChatRow) -> Unit) {
    Sheets.show(title) { close ->
        val c = P.colors
        val repo = ParleyApp.instance.repo
        var q by remember { mutableStateOf("") }
        val chats = repo.chats.value.filter { !it.archived && !it.exited && !it.blocked }.sortedByDescending { it.lastAt }
        val shown = chats.filter { q.isBlank() || it.name.lowercase().contains(q.trim().lowercase()) }.take(60)
        Column(Modifier.fillMaxWidth().padding(bottom = 16.dp)) {
            app.parley.android.ui.components.SearchField(q, { q = it }, t("common.search"), Modifier.padding(start = 20.dp, end = 20.dp, bottom = 8.dp))
            shown.forEach { chat ->
                Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { close(); onPick(chat) }.padding(horizontal = 20.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    app.parley.android.ui.components.Avatar(chat.name, chat.hue, chat.photo, 44.dp)
                    Txt(chat.name, P.type.bodyMedium.copy(fontSize = 15.sp), maxLines = 1, modifier = Modifier.weight(1f))
                }
            }
        }
    }
}


/**
 * Making or changing a plan, as Apple Invites builds an invitation: the whole screen is the invitation being made. The cover
 * fills the top, and its name is typed straight onto it, large and in the middle, with the time under it as guests will see it;
 * Background changes the picture. Under it, on dark frosted glass over the same picture blurred, the details as plain rows:
 * when, where, a note, then what guests can bring, how many can come and what they're asked. Cancel and Create sit at the top,
 * so nothing rides up on the keyboard. Made, the same screen turns into the invitation ready to send.
 */
object PlanComposer {
    private class Session(val d: PlanDraft, val nav: Navigator?, val id: String? = null, val key: String? = null, val plan: JSONObject? = null, val onSaved: (() -> Unit)? = null)
    private var current by mutableStateOf<Session?>(null)
    private var leaving by mutableStateOf(false)

    fun open(nav: Navigator) { leaving = false; current = Session(PlanDraft(), nav) }

    fun edit(id: String, key: String, plan: JSONObject, onSaved: () -> Unit) {
        val d = PlanDraft()
        d.title = plan.optString("title")
        d.details = plan.optString("details")
        d.place = plan.optString("place")
        d.cover = plan.optInt("cover")
        d.chosen = true
        d.timeSet = true
        d.party = plan.optBoolean("party")
        d.approve = plan.optBoolean("approve")
        d.designFrom(plan, fresh = false)
        d.restyle()
        d.spots = if (plan.has("spots") && !plan.isNull("spots")) plan.optInt("spots") else null
        val times = plan.optJSONArray("times")
        d.times.clear()
        for (i in 0 until (times?.length() ?: 0)) d.times.add(times!!.getJSONObject(i).optLong("start"))
        plan.optJSONArray("bring")?.let { a -> for (i in 0 until a.length()) d.bring.add(a.optString(i)) }
        plan.optJSONArray("asks")?.let { a -> for (i in 0 until a.length()) d.asks.add(a.optString(i)) }
        d.giftsFrom(plan)
        plan.optJSONArray("links")?.let { a -> for (i in 0 until a.length()) a.optJSONObject(i)?.let { l -> d.links.add(l.optString("url") to l.optString("label")) } }
        d.photoId = plan.optString("photo").takeIf { it.isNotEmpty() }
        d.hostPhoto = plan.optString("hostPhoto").takeIf { it.isNotEmpty() }
        readWhere(plan, d, cards = true)
        d.editing = true
        leaving = false
        current = Session(d, null, id, key, plan, onSaved)
    }

    /** A new plan started from one already made (Apple Invites' Duplicate): its look, words and questions, with the time still to set. */
    fun duplicate(plan: JSONObject, photo: androidx.compose.ui.graphics.ImageBitmap? = null) {
        val d = PlanDraft()
        // Its maker's own photo comes too: a copy, sent with the new plan as a photo just chosen would be.
        if (photo != null) runCatching {
            fun jpeg(b: android.graphics.Bitmap, q: Int) = java.io.ByteArrayOutputStream().also { b.compress(android.graphics.Bitmap.CompressFormat.JPEG, q, it) }.toByteArray()
            val whole = photo.asAndroidBitmap()
            val small = android.graphics.Bitmap.createScaledBitmap(whole, 360, (360f * whole.height / whole.width).toInt().coerceAtLeast(1), true)
            d.photoNew = PlanPhotos.Pick(jpeg(whole, 88), jpeg(small, 80))
            d.photo = photo
        }
        d.title = plan.optString("title")
        d.details = plan.optString("details")
        d.place = plan.optString("place")
        d.cover = plan.optInt("cover").takeIf { it in 0 until PLAN_COVERS_ALL } ?: PLAN_ART
        d.chosen = true
        d.party = plan.optBoolean("party")
        d.approve = plan.optBoolean("approve")
        d.designFrom(plan, fresh = true)
        d.restyle()
        d.spots = if (plan.has("spots") && !plan.isNull("spots")) plan.optInt("spots") else null
        plan.optJSONArray("bring")?.let { a -> for (i in 0 until a.length()) d.bring.add(a.optString(i)) }
        plan.optJSONArray("asks")?.let { a -> for (i in 0 until a.length()) d.asks.add(a.optString(i)) }
        d.giftsFrom(plan)
        plan.optJSONArray("links")?.let { a -> for (i in 0 until a.length()) a.optJSONObject(i)?.let { l -> d.links.add(l.optString("url") to l.optString("label")) } }
        readWhere(plan, d, cards = false)
        leaving = false
        current = Session(d, null)
    }

    private fun close() { leaving = true }

    /** Gone at once, with no way out drawn (a test starting afresh). */
    fun dismiss() { current = null; leaving = false; InviteSheets.clear() }

    /** The plan as the draft has it (lib/plans.ts PlanBody): what is made, and what Preview shows. */
    private fun draftPlan(d: PlanDraft): JSONObject {
        val plan = JSONObject().put("v", 1).put("title", d.title.trim())
        if (d.details.isNotBlank()) plan.put("details", d.details.trim())
        putWhere(plan, d)
        plan.put("tz", java.util.TimeZone.getDefault().id)
        plan.put("times", JSONArray(d.times.map { JSONObject().put("start", it) }))
        plan.put("fixed", if (d.times.size == 1) 0 else JSONObject.NULL)
        plan.put("bring", JSONArray(d.bring.toList()))
        plan.put("cover", d.cover)
        if (d.party) plan.put("party", true)
        if (d.approve) plan.put("approve", true)
        d.spots?.let { plan.put("spots", it) }
        if (d.asks.isNotEmpty()) plan.put("asks", JSONArray(d.asks.toList()))
        d.giftsInto(plan)
        putLooks(plan, d)
        plan.put("currency", runCatching { java.util.Currency.getInstance(java.util.Locale.getDefault()).currencyCode }.getOrDefault("AUD"))
        return plan
    }

    /** What of the draft its link's picture is drawn from. */
    internal fun lookPlan(d: PlanDraft): JSONObject {
        val plan = JSONObject().put("v", 1).put("title", d.title.trim()).put("cover", d.cover).put("tz", java.util.TimeZone.getDefault().id).put("times", JSONArray(d.times.map { JSONObject().put("start", it) })).put("fixed", if (d.times.size == 1) 0 else JSONObject.NULL)
        d.photo?.let { plan.put("photo", "own").put("tint", tintOf(d, it)) }
        d.designInto(plan)
        return plan
    }
    private fun tintOf(d: PlanDraft, photo: androidx.compose.ui.graphics.ImageBitmap): String { val c = PlanTint.of(d.cover, photo); return String.format("#%02x%02x%02x", (c.red * 255).toInt(), (c.green * 255).toInt(), (c.blue * 255).toInt()) }

    private fun create(d: PlanDraft, scope: kotlinx.coroutines.CoroutineScope) {
        val repo = ParleyApp.instance.repo
        d.busy = true; d.failed = false
        val plan = draftPlan(d)
        val line = d.line
        scope.launch {
            val out = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { JSONObject(repo.engine.makePlan(plan.toString(), repo.me.value?.name ?: "")) }.getOrNull() }
            if (out == null) { d.busy = false; d.failed = true; return@launch }
            // Its pictures go once the plan is there (a photo belongs to a plan), and the plan then names them.
            run {
                val id = out.optString("id"); val key = out.optString("key")
                var named = false
                d.photoNew?.let { pick -> PlanPhotos.send(id, key, pick)?.let { photoId -> plan.put("photo", photoId); named = true } }
                if (sendShots(id, key, plan, d)) named = true
                if (named) kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.planChange(id, key, plan.toString(), "", "") } }
            }
            d.busy = false
            val link = out.optString("link")
            // A copy goes into the chat with yourself, so it can be found again.
            repo.me.value?.id?.let { me ->
                kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                    runCatching {
                        val self = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == me }?.id ?: repo.openDirect(me)
                        self?.let { repo.send(it, link, null) }
                    }
                }
            }
            d.made = PlanSheet.Made(out.optString("id"), out.optString("key"), link, d.title.trim(), d.cover, line, d.font, d.photo)
        }
    }

    /** The name's style and the links, as the plan keeps them (lib/plans.ts planFrom). */
    private fun putLooks(plan: JSONObject, d: PlanDraft) {
        keepLink(d)
        d.designInto(plan)
        if (d.links.isNotEmpty()) plan.put("links", JSONArray(d.links.map { (url, label) ->
            JSONObject().put("url", url).apply {
                if (label.isNotBlank()) put("label", label)
                d.linkCards[url]?.let { card ->
                    val preview = JSONObject()
                    if (card.title.isNotBlank()) preview.put("title", card.title)
                    if (card.site.isNotBlank()) preview.put("site", card.site)
                    card.photoId?.let { preview.put("photo", it) }
                    if (preview.length() > 0) put("preview", preview)
                }
            }
        })) else plan.remove("links")
        d.hostPhoto?.let { plan.put("hostPhoto", it) }
        // Its own photo's colour, for its link's card in other apps (the photo itself never goes there).
        val photo = d.photo
        if (photo != null && (d.photoNew != null || d.photoId != null)) {
            plan.put("tint", tintOf(d, photo))
        } else plan.remove("tint")
    }

    /** Where it is: the words (for an older app, a calendar, the card in a chat) and the place as it was found. */
    private fun putWhere(plan: JSONObject, d: PlanDraft) {
        if (d.place.isBlank()) { plan.remove("place"); plan.remove("where"); return }
        plan.put("place", d.place.trim())
        val where = JSONObject().put("name", d.place.trim()).put("kind", d.placeKind)
        if (d.placeDetail.isNotBlank()) where.put("detail", d.placeDetail.trim())
        d.placeAt?.let { (lat, lon) -> where.put("lat", lat).put("lon", lon); d.placeMap?.let { where.put("map", it) } }
        plan.put("where", where)
    }

    /** What a plan already says of where it is and of its links' cards, into a draft (changing it, or starting another from it). */
    private fun readWhere(plan: JSONObject, d: PlanDraft, cards: Boolean) {
        val where = plan.optJSONObject("where")
        if (where != null && where.optString("name") == plan.optString("place")) {
            d.placeDetail = where.optString("detail")
            d.placeKind = where.optString("kind", "pin")
            if (where.has("lat") && where.has("lon")) d.placeAt = where.optDouble("lat") to where.optDouble("lon")
            // Another plan's map stays with that plan: a new one started from it draws its own.
            if (cards) d.placeMap = where.optString("map").takeIf { it.isNotEmpty() } else PlaceMaps.drawFor(d)
        }
        plan.optJSONArray("links")?.let { a ->
            for (i in 0 until a.length()) {
                val l = a.optJSONObject(i) ?: continue
                val p = l.optJSONObject("preview") ?: continue
                // Another plan's picture stays with that plan: a new one started from it keeps the card's words.
                d.linkCards[l.optString("url")] = LinkCard(p.optString("title"), p.optString("site"), photoId = if (cards) p.optString("photo").takeIf { it.isNotEmpty() } else null)
            }
        }
    }

    /**
     * The pictures that go up with a plan once it is there, each sealed as one of its photos (plan-api.ts placeShots): its
     * links' cards, and its host's face when they show their photo to everyone. True when the plan now names any.
     */
    private suspend fun sendShots(id: String, key: String, plan: JSONObject, d: PlanDraft): Boolean {
        val repo = ParleyApp.instance.repo
        // A page still being read is waited for, a few seconds at most.
        var changed = d.links.any { it.first in d.linkReading }
        kotlinx.coroutines.withTimeoutOrNull(4000) { while (d.links.any { it.first in d.linkReading }) delay(80) }
        for ((url, card) in d.linkCards.toMap()) {
            if (d.links.none { it.first == url }) continue
            val pick = card.pick ?: continue
            if (card.photoId != null) continue
            val photoId = PlanPhotos.send(id, key, pick) ?: continue
            d.linkCards[url] = LinkCard(card.title, card.site, photoId = photoId, shown = card.shown)
            changed = true
        }
        // Its map, for a place picked here: one still being drawn is waited for, a few seconds at most.
        if (d.placeAt != null && d.placeMap == null) {
            kotlinx.coroutines.withTimeoutOrNull(5000) { d.mapJob?.join() }
            d.mapPick?.let { pick -> PlanPhotos.send(id, key, pick)?.let { d.placeMap = it; changed = true } }
        }
        if (d.hostPhoto == null && repo.settings.value.optString("photoVisibility", "contacts") == "everyone") {
            val src = repo.me.value?.photo.orEmpty()
            val face = if (src.isNotEmpty()) runCatching { repo.picture(src, maxSide = 480) }.getOrNull() else null
            if (face != null) {
                val pick = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { PlanPhotos.pickOf(face, 480) }
                PlanPhotos.send(id, key, PlanPhotos.Pick(pick.thumb, pick.thumb))?.let { d.hostPhoto = it; changed = true }
            }
        }
        // A song has no small copy: its place holds a few empty bytes. One that couldn't go up leaves the invite its background's own tune.
        d.songNew?.takeIf { d.tune == "own" }?.let { song ->
            val bytes = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { song.readBytes() }.getOrNull() }
            val up = bytes?.let { PlanPhotos.send(id, key, PlanPhotos.Pick(it, ByteArray(32))) }
            if (up != null) { d.songId = up; d.songNew = null } else { d.tune = null; d.songId = null }
            changed = true
        }
        // Its link's picture: not sealed, as it is there for whoever is sent the link.
        d.cardNew?.let { jpeg ->
            val at = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { JSONObject(repo.engine.planCardPut(id, jpeg)).optLong("at") }.getOrDefault(0L) }
            if (at > 0) { d.cardPic = at; d.cardNew = null; changed = true }
        }
        if (changed) { putLooks(plan, d); putWhere(plan, d) }
        return changed
    }

    private fun save(s: Session, scope: kotlinx.coroutines.CoroutineScope) {
        val d = s.d
        val plan = s.plan ?: return
        val repo = ParleyApp.instance.repo
        val times = plan.optJSONArray("times")
        d.busy = true; d.failed = false
        val next = JSONObject(plan.toString()).put("title", d.title.trim()).put("cover", d.cover).put("details", d.details.trim())
            .put("bring", JSONArray(d.bring.toList())).put("asks", JSONArray(d.asks.toList())).put("party", d.party)
            .apply { if (d.approve) put("approve", true) else remove("approve") }
        putWhere(next, d)
        if (d.details.isBlank()) next.remove("details")
        if (d.spots != null) next.put("spots", d.spots) else next.remove("spots")
        val old = (0 until (times?.length() ?: 0)).map { times!!.getJSONObject(it) }
        next.put("times", JSONArray(d.times.map { at -> old.firstOrNull { it.optLong("start") == at } ?: JSONObject().put("start", at) }))
        val wasFixed = if (plan.isNull("fixed")) -1 else plan.optInt("fixed", -1)
        val keptAt = old.getOrNull(wasFixed)?.optLong("start")
        next.put("fixed", when { d.times.size == 1 -> 0; keptAt != null && keptAt in d.times -> d.times.indexOf(keptAt); else -> JSONObject.NULL })
        val nowAt = if (next.isNull("fixed")) null else d.times.getOrNull(next.optInt("fixed"))
        val moved = nowAt != null && nowAt != keptAt
        d.giftsInto(next)
        putLooks(next, d)
        scope.launch {
            // A new photo goes first; the one it replaces (or one given up for a cover) comes off once the plan is saved.
            val pick = d.photoNew
            if (pick != null) {
                val photoId = PlanPhotos.send(s.id!!, s.key!!, pick)
                if (photoId == null) { d.busy = false; d.failed = true; return@launch }
                next.put("photo", photoId)
            } else if (d.photoId != null) next.put("photo", d.photoId) else next.remove("photo")
            sendShots(s.id!!, s.key!!, next, d)
            val res = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                runCatching { JSONObject(repo.engine.planChange(s.id!!, s.key!!, next.toString(), if (moved) next.optString("title") else "", if (moved) t("chats.plan.noteTime", "when" to whenWords(nowAt!!)) else "")) }.getOrNull()
            }
            d.busy = false
            if (res?.optBoolean("ok") == true) {
                // A picture of the plan's own given up (its background changed, a link taken out) goes from its photos too.
                val kept = planOwnPhotos(next)
                val gone = planOwnPhotos(plan).filter { it !in kept }
                if (gone.isNotEmpty()) kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { gone.forEach { runCatching { repo.engine.planPhotoRemove(s.id!!, it) } } }
                close(); s.onSaved?.invoke()
            } else d.failed = true
        }
    }

    /**
     * Add Background, as Apple Invites lays it out: a photo of your own first (your photos, or the camera), as round buttons;
     * then the backgrounds to choose from, each kind a row of tall tiles that slides sideways. With a photo on, a line to take
     * it off.
     */
    private fun pickBackground(d: PlanDraft, onCamera: () -> Unit, onPhotos: () -> Unit) {
        InviteSheets.show(t("chats.plan.addBackground")) { closeSheet -> Backgrounds(d, onCamera, onPhotos, closeSheet = closeSheet) }
    }
    /** The backgrounds to choose from: in the sheet a new plan's first is added from, and in the studio. */
    @Composable
    internal fun Backgrounds(d: PlanDraft, onCamera: () -> Unit, onPhotos: () -> Unit, onReady: () -> Unit = {}, closeSheet: () -> Unit) {
            val choose = { i: Int -> d.wear(i); closeSheet() }
            val ink0 = P.colors.foreground
            Column(Modifier.fillMaxWidth().padding(top = 10.dp, bottom = 28.dp), verticalArrangement = Arrangement.spacedBy(22.dp)) {
                // Your own first: white rounds with the picture inside in colour, named under, as Apple Invites has them.
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 5.dp), horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                    listOf(Triple(Lucide.images, t("media.attach.photos"), onPhotos) to Color(0xFF1E7BF2), Triple(Lucide.camera, t("media.attach.camera"), onCamera) to Color(0xFF34B3D9)).forEach { (one, ink) ->
                        val (icon, words, go) = one
                        Column(Modifier.widthIn(min = 68.dp).press(scaleTo = 0.94f) { closeSheet(); go() }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Box(Modifier.size(66.dp).metal(P.colors, CircleShape), contentAlignment = Alignment.Center) { Icon(icon, P.colors.metalText, size = 28.dp, stroke = 1.9f) }
                            Txt(words, P.type.subhead.copy(fontSize = 15.sp), color = P.colors.foreground, maxLines = 1)
                        }
                    }
                    d.photo?.let { own -> Column(Modifier.widthIn(min = 68.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(Modifier.size(66.dp).drawBehind { drawCircle(ink0, size.width / 2 + 4.dp.toPx(), style = androidx.compose.ui.graphics.drawscope.Stroke(2.5.dp.toPx())) }.clip(CircleShape).planCover(d.cover, own, small = true).semantics { selected = true; contentDescription = t("chats.plan.cover") })
                        Txt(t("chats.plan.cover"), P.type.subhead.copy(fontSize = 15.sp), color = P.colors.foreground, maxLines = 1)
                    } }
                    if (d.photo != null) Column(Modifier.widthIn(min = 68.dp).press(scaleTo = 0.94f) { choose(d.cover) }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(Modifier.size(66.dp).glass(P.colors, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.trash, Color(0xFFFF6B60), size = 26.dp, stroke = 1.9f) }
                        Txt(t("media.photo.remove"), P.type.subhead.copy(fontSize = 15.sp), color = P.colors.foreground, maxLines = 1)
                    }
                }
                // Whole designs, each alive with its own name on it: one tap wears all of it.
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Txt(t("settings.search.suggested"), P.type.headline.copy(fontSize = 22.sp, lineHeight = 28.sp, letterSpacing = (-0.3).sp), color = P.colors.foreground, weight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 20.dp))
                    androidx.compose.foundation.lazy.LazyRow(contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 20.dp, vertical = 5.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(InviteDraw.READY.size) { k ->
                            val r = InviteDraw.READY[k]
                            val on = d.chosen && d.photo == null && d.cover == r.cover && d.fx == r.fx && d.open == r.open
                            val live = remember(k) { Invite(InviteStyle(InviteDraw.sceneOf(r.cover), r.fx, "none", r.shade), opened = true) }
                            Box(
                                Modifier.size(width = 150.dp, height = 236.dp)
                                    .drawBehind { if (on) drawRoundRect(ink0, topLeft = Offset(-4.dp.toPx(), -4.dp.toPx()), size = androidx.compose.ui.geometry.Size(size.width + 8.dp.toPx(), size.height + 8.dp.toPx()), cornerRadius = androidx.compose.ui.geometry.CornerRadius(26.dp.toPx()), style = androidx.compose.ui.graphics.drawscope.Stroke(2.5.dp.toPx())) }
                                    .clip(RoundedCornerShape(22.dp)).planCover(r.cover, small = true).press(scaleTo = 0.97f, haptic = true) { d.wearAll(r); closeSheet(); onReady() }
                                    .semantics { contentDescription = t("settings.search.suggested") + " " + Fmt.number(k + 1); selected = on },
                            ) {
                                InviteLayer(live, small = true)
                                Box(Modifier.fillMaxSize().background(Brush.verticalGradient(0.4f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.62f))))
                                InkTxt(d.title.trim().ifEmpty { t("chats.plan.name") }, planTitleStyle(r.font, P.type.headline.copy(fontSize = 19.sp, lineHeight = 22.sp, letterSpacing = (-0.3).sp)), r.ink, Modifier.align(Alignment.BottomCenter).padding(start = 10.dp, end = 10.dp, bottom = 14.dp), maxLines = 3)
                            }
                        }
                    }
                }
                // The animated ones first, each alive on its tile.
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Txt(t("thread.stickerMaker.moving"), P.type.headline.copy(fontSize = 22.sp, lineHeight = 28.sp, letterSpacing = (-0.3).sp), color = P.colors.foreground, weight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 20.dp))
                    androidx.compose.foundation.lazy.LazyRow(contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 20.dp, vertical = 5.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(InviteDraw.SCENES.size) { k ->
                            val i = PLAN_SCENE_FIRST + k
                            val on = d.chosen && d.photo == null && d.cover == i
                            val live = remember(i) { Invite(InviteDraw.style(i, false, null, null, null, 1)!!, opened = true) }
                            Box(
                                Modifier.size(width = 132.dp, height = 212.dp)
                                    .drawBehind { if (on) drawRoundRect(ink0, topLeft = Offset(-4.dp.toPx(), -4.dp.toPx()), size = androidx.compose.ui.geometry.Size(size.width + 8.dp.toPx(), size.height + 8.dp.toPx()), cornerRadius = androidx.compose.ui.geometry.CornerRadius(24.dp.toPx()), style = androidx.compose.ui.graphics.drawscope.Stroke(2.5.dp.toPx())) }
                                    .clip(RoundedCornerShape(20.dp)).planCover(i, small = true).press(scaleTo = 0.97f) { choose(i) }
                                    .semantics { contentDescription = t("thread.stickerMaker.moving") + " " + Fmt.number(k + 1); selected = on },
                            ) { InviteLayer(live, small = true) }
                        }
                    }
                }
                COVER_SHELVES.forEach { (name, covers) ->
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Txt(t(name), P.type.headline.copy(fontSize = 22.sp, lineHeight = 28.sp, letterSpacing = (-0.3).sp), color = P.colors.foreground, weight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 20.dp))
                        // Two rows that slide sideways together, tall tiles, as Apple Invites shelves its backgrounds.
                        val rows = if (covers.size > 5) covers.chunked((covers.size + 1) / 2) else listOf(covers)
                        Column(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 5.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            rows.forEach { row ->
                                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    row.forEach { i ->
                                        val on = d.chosen && d.photo == null && d.cover == i
                                        Box(
                                            Modifier.size(width = 104.dp, height = 156.dp)
                                                .drawBehind { if (on) drawRoundRect(ink0, topLeft = Offset(-4.dp.toPx(), -4.dp.toPx()), size = androidx.compose.ui.geometry.Size(size.width + 8.dp.toPx(), size.height + 8.dp.toPx()), cornerRadius = androidx.compose.ui.geometry.CornerRadius(18.dp.toPx()), style = androidx.compose.ui.graphics.drawscope.Stroke(2.5.dp.toPx())) }
                                                .clip(RoundedCornerShape(14.dp)).planCover(i, small = true).press(scaleTo = 0.97f) { choose(i) }
                                                .semantics { contentDescription = t("chats.plan.cover") + " " + Fmt.number(i + 1); selected = on },
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        
    }

    /** Date and Time: the time, or a few for people to choose between. Any change counts as its time being set, and so does Done. */
    private fun pickTime(d: PlanDraft, then: () -> Unit = {}) {
        InviteSheets.show(t("chats.plan.dateTime"), onDone = { d.timeSet = true; then() }) { _ ->
            val c = P.colors
            val opened = d.opened
            Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                d.times.forEachIndexed { i, at ->
                    Box {
                        app.parley.android.ui.updates.DateTimeCard(at, minOf(opened, at), opened + 365L * 24 * HOUR) { v -> d.times[i] = v; d.timeSet = true }
                        if (d.times.size > 1) Box(
                            Modifier.align(Alignment.TopEnd).offset(x = 6.dp, y = (-6).dp).size(24.dp).clip(CircleShape).background(c.foreground)
                                .semantics { contentDescription = t("common.delete") }.press(scaleTo = 0.9f) { d.times.removeAt(i) },
                            contentAlignment = Alignment.Center,
                        ) { Icon(Lucide.x, c.background, size = 13.dp, stroke = 2.6f) }
                    }
                }
                if (d.times.size < PLAN_TIMES_MAX) Row(
                    Modifier.fillMaxWidth().height(52.dp).inviteGroup().press(scaleTo = 0.98f) { d.times.add((d.times.lastOrNull() ?: opened) + 24 * HOUR); d.timeSet = true }.padding(horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Icon(Lucide.calendarPlus, P.colors.foreground, size = 19.dp, stroke = 1.9f)
                    Txt(t("chats.plan.addTime"), P.type.body.copy(fontSize = 17.sp), color = P.colors.foreground)
                }
                if (d.past) Txt(t("thread.event.past"), P.type.footnote.copy(fontSize = 13.sp), color = Color(0xFFFF8A80), modifier = Modifier.padding(horizontal = 16.dp))
            }
        }
    }

    /** Location: where, in its maker's own words (a place's name, an address, or both). */
    /**
     * Where it is: typed, and looked up as it is typed (app/actions.ts findVenue), each place with the picture for its kind (a
     * stadium, a bar, an arcade, a house). What was typed can be used as it is, for a place no search knows.
     */
    private fun pickPlace(d: PlanDraft) {
        var text by mutableStateOf(d.place)
        var found by mutableStateOf<List<JSONObject>>(emptyList())
        var looking by mutableStateOf(false)
        val had = d.place
        InviteSheets.show(t("thread.preview.location")) { closeSheet ->
            val pick = { name: String, detail: String, kind: String, at: Pair<Double, Double>? ->
                d.place = name.take(160); d.placeDetail = detail.take(160); d.placeKind = kind; d.placeAt = at
                PlaceMaps.drawFor(d)
                closeSheet()
            }
            val q = text.trim()
            LaunchedEffect(q) {
                if (q.length < 2 || q == had) { found = emptyList(); looking = false; return@LaunchedEffect }
                looking = true
                kotlinx.coroutines.delay(260)
                val res = runCatching { ParleyApp.instance.repo.action("findVenue", JSONArray().put(q).toString()) }.getOrNull()
                found = res?.optJSONArray("places")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } }.orEmpty()
                looking = false
            }
            Column(Modifier.fillMaxWidth().heightIn(min = 420.dp).padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                InviteField(text, { text = it }, t("chats.plan.placeSearch"), max = 160, onDone = { if (q.isNotEmpty()) found.firstOrNull()?.let { p -> pick(p.optString("name"), p.optString("detail"), p.optString("kind", "pin"), p.optDouble("lat") to p.optDouble("lng")) } ?: pick(q, "", "pin", null) })
                @Composable
                fun Line(kind: String, name: String, detail: String, onClick: () -> Unit) {
                    Row(Modifier.fillMaxWidth().heightIn(min = 60.dp).press(scaleTo = 0.99f, onClick = onClick).padding(horizontal = 14.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        PlaceGlyph(kind)
                        Column(Modifier.weight(1f)) {
                            Txt(name, P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp), color = P.colors.foreground, maxLines = 1)
                            if (detail.isNotBlank()) Txt(detail, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = P.colors.foreground.copy(alpha = 0.62f), maxLines = 1)
                        }
                    }
                }
                val typed = q.isNotEmpty() && q != had
                if (found.isNotEmpty() || typed) Column(Modifier.fillMaxWidth().inviteGroup()) {
                    found.forEachIndexed { i, p ->
                        if (i > 0) Box(Modifier.fillMaxWidth().padding(start = 66.dp).height(1.dp).background(P.colors.foreground.copy(alpha = 0.08f)))
                        Line(p.optString("kind", "pin"), p.optString("name"), p.optString("detail")) { pick(p.optString("name"), p.optString("detail"), p.optString("kind", "pin"), p.optDouble("lat") to p.optDouble("lng")) }
                    }
                    if (typed) {
                        if (found.isNotEmpty()) Box(Modifier.fillMaxWidth().padding(start = 66.dp).height(1.dp).background(P.colors.foreground.copy(alpha = 0.08f)))
                        Line("pin", t("chats.plan.placeUse", "place" to q), "") { pick(q, "", "pin", null) }
                    }
                }
                if (had.isNotBlank()) Box(Modifier.fillMaxWidth().height(52.dp).inviteGroup().press(scaleTo = 0.98f) { pick("", "", "pin", null) }, contentAlignment = Alignment.Center) {
                    Txt(t("chats.plan.placeRemove"), P.type.body.copy(fontSize = 17.sp), color = Color(0xFFFF6B60))
                }
            }
        }
    }

    /** Cards and gifts (plan-form.tsx): on or off; the ways its maker is paid, in what, and as whom; and what gifts go towards. */
    private fun pickGifts(d: PlanDraft) {
        if (!d.gifting) d.gifting = true
        if (d.giftCur.isEmpty()) d.giftCur = app.parley.android.ui.settings.deviceCurrency()
        InviteSheets.show(t("chats.plan.giftTitle")) { _ ->
            Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 28.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                val sets = LetterArt.sets
                Box(Modifier.fillMaxWidth().height(112.dp).padding(top = 6.dp), contentAlignment = Alignment.Center) {
                    Letter(sets[1], 118.dp, Modifier.graphicsLayer { translationX = -74.dp.toPx(); translationY = 7.dp.toPx(); rotationZ = -11f })
                    Letter(sets[2], 118.dp, Modifier.graphicsLayer { translationX = 74.dp.toPx(); translationY = 5.dp.toPx(); rotationZ = 10f })
                    Letter(sets[0], 136.dp, Modifier.graphicsLayer { rotationZ = -2f })
                }
                Column(Modifier.fillMaxWidth().inviteGroup().padding(horizontal = 16.dp, vertical = 2.dp)) { SwitchLine(Lucide.mail, t("chats.plan.giftTitle"), d.gifting) { d.gifting = it } }
                app.parley.android.ui.components.Folds(d.gifting) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        val head = P.type.body.copy(fontSize = 16.sp)
                        Txt(t("chats.plan.giftWays"), head, color = P.colors.foreground, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.padding(start = 4.dp))
                        GiftLines(d.giftWays, d.giftWay, { d.giftWay = it }, t("chats.plan.payToHint"), GIFT_WAYS, 200, "gift-way")
                        InviteField(d.giftName, { d.giftName = it }, t("chats.plan.giftBank"), max = GIFT_NAME)
                        Txt(t("chats.plan.giftAims"), head, color = P.colors.foreground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, top = 8.dp))
                        GiftLines(d.giftAims, d.giftAim, { d.giftAim = it }, t("chats.plan.giftAimsHint"), GIFT_AIMS, 40, "gift-aim")
                    }
                }
            }
        }
    }

    /** What has been added, each with a way to take it out, and the field for one more. */
    @Composable
    private fun GiftLines(all: MutableList<String>, typed: String, onTyped: (String) -> Unit, hint: String, most: Int, max: Int, tag: String) {
        all.toList().forEach { w ->
            Row(Modifier.fillMaxWidth().heightIn(min = 50.dp).inviteGroup().padding(start = 20.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Txt(w, P.type.body.copy(fontSize = 16.sp), color = P.colors.foreground, maxLines = 2, modifier = Modifier.weight(1f).padding(vertical = 10.dp))
                Box(Modifier.size(44.dp).semantics { contentDescription = t("common.delete") + ": " + w }.press(scaleTo = 0.9f) { all.remove(w) }, contentAlignment = Alignment.Center) { Icon(Lucide.x, P.colors.foreground.copy(alpha = 0.7f), size = 16.dp, stroke = 2.2f) }
            }
        }
        if (all.size >= most) return
        val add = { if (typed.isNotBlank()) { if (typed.trim() !in all) all.add(typed.trim()); onTyped("") } }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Box(Modifier.weight(1f)) { InviteField(typed, onTyped, hint, max = max, capitalize = tag == "gift-aim", onDone = { add() }) }
            Box(Modifier.size(50.dp).testTag(tag).semantics { contentDescription = t("chats.plan.add") }.then(if (typed.isNotBlank()) Modifier.metal(P.colors, CircleShape) else Modifier.glass(P.colors, CircleShape)).press(enabled = typed.isNotBlank(), scaleTo = 0.92f, haptic = true) { add() }, contentAlignment = Alignment.Center) { Icon(Lucide.plus, if (typed.isNotBlank()) P.colors.metalText else P.colors.foreground.copy(alpha = 0.5f), size = 19.dp, stroke = 2.4f) }
        }
    }

    /** Who's coming: people bringing others along, and a limit on spots (Apple Invites' Event Settings). */
    private fun pickSettings(d: PlanDraft) {
        InviteSheets.show(t("chats.plan.settings")) { _ ->
            Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Column(Modifier.fillMaxWidth().inviteGroup().padding(horizontal = 16.dp, vertical = 2.dp)) {
                    SwitchLine(Lucide.usersRound, t("chats.plan.party"), d.party) { d.party = it }
                    Box(Modifier.fillMaxWidth().padding(start = 34.dp).height(1.dp).background(P.colors.foreground.copy(alpha = 0.08f)))
                    SwitchLine(Lucide.userCheck, t("chats.plan.approve"), d.approve) { d.approve = it }
                }
                Column(Modifier.fillMaxWidth().inviteGroup().padding(horizontal = 16.dp, vertical = 2.dp)) {
                    SwitchLine(Lucide.ticket, t("chats.plan.spots"), d.spots != null) { d.spots = if (it) 10 else null }
                    app.parley.android.ui.components.Folds(d.spots != null) {
                        Row(Modifier.fillMaxWidth().padding(bottom = 12.dp), horizontalArrangement = Arrangement.End) { Stepper(d.spots ?: 10, 2, PLAN_SPOTS_MAX) { d.spots = it } }
                    }
                }
            }
        }
    }

    @Composable
    fun Host() {
        val s = current ?: return
        val base = P.colors
        val shown = remember(s) { androidx.compose.animation.core.Animatable(0f) }
        LaunchedEffect(s, leaving) {
            if (!leaving) shown.animateTo(1f, androidx.compose.animation.core.spring(dampingRatio = 0.9f, stiffness = 320f))
            else { shown.animateTo(0f, tween(240)); current = null; leaving = false }
        }
        androidx.activity.compose.BackHandler { if (s.d.previewing && s.d.made == null) s.d.previewing = false else close() }
        androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.theme.LocalPalette provides invitePalette(base)) {
            Box(
                Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = shown.value.coerceIn(0f, 1f); translationY = (1f - shown.value) * 60.dp.toPx() }
                    .planBackdrop(s.d.cover, s.d.photo).pointerInput(Unit) { detectTapGestures { } },
            ) {
                val step = when { s.d.made != null -> 2; s.d.previewing -> 1; else -> 0 }
                AnimatedContent(step, transitionSpec = { fadeIn(tween(260)).togetherWith(fadeOut(tween(160))) }, label = "composer") { at ->
                    when (at) {
                        0 -> Editor(s)
                        1 -> Preview(s)
                        else -> (s.d.made as PlanSheet.Made?)?.let { Ready(it, s.nav) }
                    }
                }
            }
        }
    }

    /** A round glass button on the picture (close, back). */
    @Composable
    private fun RoundOnCover(icon: LineIcon, label: String, onClick: () -> Unit) {
        app.parley.android.ui.components.CircleButton(icon, label, onClick = onClick)
    }

    /** The white pill at the top right (Preview, Next, Done), with a spinner while it works. */
    @Composable
    private fun PillOnCover(label: String, enabled: Boolean, busy: Boolean, onClick: () -> Unit) {
        Box(
            Modifier.height(40.dp).then(if (enabled) Modifier.metal(P.colors, CircleShape) else Modifier.glass(P.colors, CircleShape)).press(scaleTo = 0.95f, enabled = enabled, onClick = onClick).padding(horizontal = 18.dp),
            contentAlignment = Alignment.Center,
        ) {
            app.parley.android.ui.components.BusySwap(busy, { Spinner(P.colors.metalText, 16.dp) }) { Txt(label, P.type.subhead.copy(fontSize = 15.sp), color = if (enabled) P.colors.metalText else Color.White.copy(alpha = 0.75f), weight = FontWeight.Bold) }
        }
    }

    /** One row of the first tile (Date and Time, Location): its small icon over its words, in the middle, as Apple Invites sets them. */
    @Composable
    private fun TileRow(icon: LineIcon, label: String, set: Boolean, accent: Color, under: String = "", needed: Boolean = false, onClick: () -> Unit) {
        Column(
            Modifier.fillMaxWidth().press(scaleTo = 0.99f, onClick = onClick).padding(horizontal = 18.dp, vertical = 15.dp),
            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            Icon(icon, if (needed) NEEDED else accent, size = 20.dp, stroke = 1.8f)
            Txt(label, P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp), color = if (needed) NEEDED else Color.White.copy(alpha = if (set) 1f else 0.92f), weight = if (set) FontWeight.Medium else FontWeight.Normal, align = androidx.compose.ui.text.style.TextAlign.Center, maxLines = 2)
            Needed(needed)
            if (under.isNotBlank()) Txt(under, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.62f), align = androidx.compose.ui.text.style.TextAlign.Center, maxLines = 1)
        }
    }

    /** What is missing, said under it. */
    private val NEEDED = Color(0xFFFF9C92)
    @Composable
    private fun Needed(show: Boolean) = app.parley.android.ui.components.Folds(show) {
        Row(Modifier.padding(top = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Icon(Lucide.circleAlert, NEEDED, size = 15.dp, stroke = 2.1f)
            Txt(t("chats.plan.missing"), P.type.footnote.copy(fontSize = 14.sp, lineHeight = 18.sp), color = NEEDED, weight = FontWeight.SemiBold)
        }
    }
    /** A short shake of the head, each time it is asked for and still isn't there. */
    private fun Modifier.shakes(n: Int, missing: () -> Boolean): Modifier = composed {
        val x = remember { androidx.compose.animation.core.Animatable(0f) }
        LaunchedEffect(n) { if (n > 0 && missing()) { for (to in listOf(1f, -0.8f, 0.5f, -0.25f, 0f)) x.animateTo(to, tween(62)) } }
        graphicsLayer { translationX = x.value * 9.dp.toPx() }
    }

    @Composable
    private fun Editor(s: Session) {
        val d = s.d
        val c = P.colors
        val scope = rememberCoroutineScope()
        val top = app.parley.android.ui.components.pageTop()
        val context = androidx.compose.ui.platform.LocalContext.current
        val me = ParleyApp.instance.repo.me.value
        val accent = PlanTint.accent(PlanTint.of(d.cover, d.photo))
        // The plan's own photo as it has it, opened, while no other has been picked here.
        val kept = PlanPhotos.remember(s.id ?: "", s.key, if (d.photoNew == null) d.photoId else null)
        LaunchedEffect(kept) { if (kept != null && d.photoNew == null && d.photoId != null) { d.photo = kept; d.restyle() } }
        val use = { uri: android.net.Uri ->
            d.readying = true; d.failed = false
            scope.launch {
                val pick = PlanPhotos.prepare(context, uri)
                if (pick != null) {
                    d.photoNew = pick
                    d.photo = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { PlanPhotos.bitmapOf(pick.full) }
                    d.chosen = true
                    d.restyle()
                } else d.failed = true
                d.readying = false
            }
            Unit
        }
        val photos = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia()) { uri -> if (uri != null) use(uri) }
        val took = remember { mutableStateOf<android.net.Uri?>(null) }
        val camera = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.TakePicture()) { ok -> took.value?.let { if (ok) use(it) } }
        val shoot = {
            val file = java.io.File(java.io.File(context.cacheDir, "camera").apply { mkdirs() }, "plan-${System.currentTimeMillis()}.jpg")
            val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", file)
            took.value = uri
            runCatching { camera.launch(uri) }
            Unit
        }
        val choose = { photos.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageOnly)) }
        var naming by remember { mutableStateOf(false) }
        // Its styles come in as the name is first written, and stay: the keyboard going doesn't take them away.
        val styling = naming || d.title.isNotBlank()
        val center = androidx.compose.ui.text.style.TextAlign.Center
        val pageScroll = rememberScrollState()
        PlanStage(d.cover, d.photo, { (pageScroll.value / 700f).coerceIn(0f, 0.7f) }, d.invite) { Box(Modifier.fillMaxSize()) {
            Column(Modifier.fillMaxSize().verticalScroll(pageScroll).underKeys()) {
                // The background is the page's own; on it, the button that adds or changes it.
                Box {
                    Column(
                        Modifier.fillMaxWidth().height(androidx.compose.animation.core.animateDpAsState(if (d.chosen) 330.dp else 250.dp, app.parley.android.ui.theme.Motion.springOf(0.42f, 0f), label = "room").value + top).padding(top = top + 56.dp, bottom = 26.dp),
                        verticalArrangement = if (d.chosen) Arrangement.Bottom else Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        if (!d.chosen) {
                            Box(Modifier.size(62.dp).clearGlass(CircleShape).press(scaleTo = 0.94f) { pickBackground(d, shoot, choose) }, contentAlignment = Alignment.Center) {
                                Icon(Lucide.image, Color.White, size = 27.dp, stroke = 1.8f)
                            }
                            Spacer(Modifier.height(12.dp))
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        // Once there is one: another in its place, straight from here.
                        if (d.chosen) Box(Modifier.size(40.dp).clearGlass(CircleShape).semantics { contentDescription = t("chats.plan.background") }.press(scaleTo = 0.93f) { pickBackground(d, shoot, choose) }, contentAlignment = Alignment.Center) {
                            if (d.readying) Spinner(Color.White, 15.dp) else Icon(Lucide.image, Color.White, size = 18.dp, stroke = 2f)
                        }
                        Row(
                            Modifier.height(40.dp).clearGlass(CircleShape).press(scaleTo = 0.95f) { if (d.chosen) InviteStudio.open(d, s.id, s.key, shoot, choose) else pickBackground(d, shoot, choose) }.padding(horizontal = 16.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            if (d.readying && !d.chosen) Spinner(Color.White, 15.dp) else if (d.chosen) Icon(Lucide.palette, Color.White, size = 17.dp, stroke = 2f)
                            Txt(t(if (d.chosen) "chats.plan.design" else "chats.plan.addBackground"), P.type.subhead.copy(fontSize = 15.sp), color = Color.White, weight = FontWeight.SemiBold)
                        }
                        }
                    }
                }
                Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 40.dp).navigationBarsPadding(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    // A new one can start from a line: what it is, when and where, read here into the parts below (InviteRead.kt), with the
                    // animated background that suits it. Said, it has done its work and folds away.
                    app.parley.android.ui.components.Folds(!d.editing && s.id == null && d.title.isEmpty() && d.place.isEmpty() && !d.timeSet) {
                        val focus = androidx.compose.ui.platform.LocalFocusManager.current
                        val say = { InviteRead.read(d.said, System.currentTimeMillis())?.let { g ->
                            d.title = g.title
                            g.place?.let { d.place = it; d.placeDetail = ""; d.placeKind = "pin"; d.placeAt = null }
                            g.start?.let { d.times.clear(); d.times.add(it); d.timeSet = true }
                            d.wear(g.cover)
                            d.said = ""
                            focus.clearFocus()
                        }; Unit }
                        Row(Modifier.fillMaxWidth().tile().padding(start = 18.dp, end = 8.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Box(Modifier.weight(1f).heightIn(min = 44.dp), contentAlignment = Alignment.CenterStart) {
                                val hint = app.parley.android.ui.components.rememberHint()
                                val words = P.type.body.copy(fontSize = 16.sp, lineHeight = 22.sp, color = Color.White)
                                if (d.said.isEmpty()) hint.Show { Txt(t("chats.plan.describe"), words, color = Color.White.copy(alpha = 0.5f), maxLines = 1) }
                                BasicTextField(
                                    d.said, { d.said = it.replace('\n', ' ').take(400) }, textStyle = words, cursorBrush = SolidColor(Color.White), maxLines = 5,
                                    keyboardOptions = KeyboardOptions(capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.Sentences, imeAction = ImeAction.Go), keyboardActions = KeyboardActions(onGo = { say() }),
                                    modifier = Modifier.hinted(hint).fillMaxWidth().semantics { contentDescription = t("chats.plan.describe") },
                                )
                            }
                            Box(Modifier.size(44.dp).graphicsLayer { alpha = if (d.said.isBlank()) 0.4f else 1f }.metal(P.colors, CircleShape).semantics { contentDescription = t("common.done") }.press(enabled = d.said.isNotBlank(), scaleTo = 0.9f, haptic = true) { say() }, contentAlignment = Alignment.Center) {
                                Icon(Lucide.arrowUp, P.colors.metalText, size = 20.dp, stroke = 2.3f)
                            }
                        }
                    }
                    // Its name, when and where: one tile, a fine line between each.
                    Column(Modifier.fillMaxWidth().tile()) {
                        val noName = d.asked > 0 && d.title.isBlank()
                        Column(Modifier.fillMaxWidth().shakes(d.asked) { d.title.isBlank() }.padding(start = 18.dp, end = 18.dp, top = 22.dp, bottom = if (styling) 12.dp else 22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                            Box(contentAlignment = Alignment.Center) {
                            val style = planTitleStyle(d.font, P.type.largeTitle.copy(fontSize = 34.sp, lineHeight = 38.sp, letterSpacing = (-0.8).sp, color = Color.White, textAlign = center)).let { st -> inkBrush(d.ink)?.takeIf { d.title.isNotEmpty() }?.let { st.copy(brush = it) } ?: st }
                            val hint = app.parley.android.ui.components.rememberHint()
                            if (d.title.isEmpty()) hint.Show { Txt(t("chats.plan.name"), style.copy(color = if (noName) NEEDED else Color.White.copy(alpha = 0.5f)), align = center) }
                            BasicTextField(
                                d.title, { if (it.length <= 120) d.title = it.replace('\n', ' ') }, textStyle = style, cursorBrush = SolidColor(Color.White),
                                keyboardOptions = KeyboardOptions(capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
                                modifier = Modifier.hinted(hint).fillMaxWidth().onFocusChanged { naming = it.isFocused }.semantics { contentDescription = t("chats.plan.name") },
                            )
                            }
                            Needed(noName)
                        }
                        // The style the name is set in: each choice shows itself.
                        app.parley.android.ui.components.Folds(styling) {
                            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(start = 14.dp, end = 14.dp, bottom = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                for (i in 0 until PLAN_FONTS) {
                                    val on = d.font == i
                                    Box(
                                        Modifier.width(66.dp).height(42.dp).then(if (on) Modifier.metal(P.colors, CircleShape) else Modifier.glass(P.colors, CircleShape))
                                            .press(scaleTo = 0.95f) { d.font = i }.semantics { contentDescription = t("chats.plan.titleStyle") + " " + Fmt.number(i + 1); selected = on },
                                        contentAlignment = Alignment.Center,
                                    ) { Txt("Aa", planTitleStyle(i, P.type.body.copy(fontSize = 17.sp, letterSpacing = (-0.4).sp)), color = if (on) P.colors.metalText else Color.White.copy(alpha = 0.88f)) }
                                }
                            }
                        }
                        Box(Modifier.fillMaxWidth().height(1.dp).background(Color.White.copy(alpha = 0.09f)))
                        Column(Modifier.shakes(d.asked) { !d.timeSet || d.past }) { TileRow(Lucide.calendarPlus, if (d.timeSet) d.line else t("chats.plan.dateTime"), d.timeSet, accent, needed = d.asked > 0 && (!d.timeSet || d.past)) { pickTime(d) } }
                        Box(Modifier.fillMaxWidth().height(1.dp).background(Color.White.copy(alpha = 0.09f)))
                        TileRow(placeIcon(if (d.place.isBlank()) "pin" else d.placeKind), d.place.ifBlank { t("thread.preview.location") }, d.place.isNotBlank(), accent, d.placeDetail.takeIf { d.place.isNotBlank() }.orEmpty()) { pickPlace(d) }
                        // Its small map, once drawn (or the one the plan has).
                        val keptMap = PlanPhotos.remember(s.id ?: "", s.key, d.placeMap)
                        (d.mapShown ?: keptMap)?.takeIf { d.place.isNotBlank() }?.let { map ->
                            PlaceMapView(map, d.placeKind, PlanTint.of(d.cover, d.photo), Modifier.padding(start = 18.dp, end = 18.dp, bottom = 16.dp))
                        }
                    }
                    // Who's hosting, and what it's about.
                    Column(Modifier.fillMaxWidth().tile().padding(horizontal = 18.dp, vertical = 18.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        app.parley.android.ui.components.Avatar(me?.name.orEmpty(), me?.hue ?: 0, me?.photo.orEmpty(), 38.dp)
                        Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                            val style = P.type.body.copy(fontSize = 16.sp, lineHeight = 22.sp, color = Color.White, textAlign = center)
                            val hint = app.parley.android.ui.components.rememberHint()
                            if (d.details.isEmpty()) hint.Show { Txt(t("chats.plan.addDescription"), style.copy(color = Color.White.copy(alpha = 0.6f)), align = center) }
                            BasicTextField(
                                d.details, { if (it.length <= 1000) d.details = it }, textStyle = style, cursorBrush = SolidColor(Color.White),
                                keyboardOptions = KeyboardOptions(capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.Sentences),
                                modifier = Modifier.hinted(hint).fillMaxWidth().semantics { contentDescription = t("chats.plan.addDescription") },
                            )
                        }
                    }
                    LinksCard(d)
                    AddList(Lucide.shoppingBasket, t("chats.plan.bring"), t("chats.plan.bringItem"), d.bring, PLAN_BRING_MAX, 60, chips = true)
                    AddList(Lucide.messageCircleQuestion, t("chats.plan.ask"), t("chats.plan.askHint"), d.asks, PLAN_ASKS_MAX, PLAN_ASK_CHARS, chips = false)
                    // Cards and gifts: how its maker is paid, in a sheet of its own.
                    Row(
                        Modifier.fillMaxWidth().heightIn(min = 56.dp).tile(RoundedCornerShape(22.dp)).testTag("plan-gifts").press(scaleTo = 0.99f) { pickGifts(d) }.padding(horizontal = 18.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Icon(Lucide.mail, accent, size = 18.dp, stroke = 1.9f)
                        Column(Modifier.weight(1f)) {
                            Txt(t("chats.plan.giftTitle"), P.type.body.copy(fontSize = 16.sp), color = Color.White)
                            val where = if (!d.gifting) "" else (d.giftWays + d.giftWay.trim()).filter { it.isNotEmpty() }.joinToString(", ").ifEmpty { t("chats.plan.giftJustNote") }
                            if (where.isNotEmpty()) Txt(where, P.type.footnote.copy(fontSize = 13.sp), color = Color.White.copy(alpha = 0.62f), maxLines = 1)
                        }
                        Icon(Lucide.chevronRight, Color.White.copy(alpha = 0.5f), size = 17.dp, stroke = 2f)
                    }
                    // Who's coming (people bringing others, a limit on spots): one row into its own sheet.
                    Row(
                        Modifier.fillMaxWidth().height(56.dp).tile(RoundedCornerShape(22.dp)).press(scaleTo = 0.99f) { pickSettings(d) }.padding(horizontal = 18.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Icon(Lucide.slidersHorizontal, accent, size = 18.dp, stroke = 1.9f)
                        Txt(t("chats.plan.settings"), P.type.body.copy(fontSize = 16.sp), color = Color.White, modifier = Modifier.weight(1f))
                        Icon(Lucide.chevronRight, Color.White.copy(alpha = 0.5f), size = 17.dp, stroke = 2f)
                    }
                }
            }
            // Close, and Preview (a plan being changed: Done), on the picture: always there, never on the keys.
            Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = top + 10.dp), verticalAlignment = Alignment.CenterVertically) {
                RoundOnCover(Lucide.x, t("common.close")) { close() }
                Spacer(Modifier.weight(1f))
                // Never simply off: pressed with something missing, the page goes to it and it says so.
                val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
                val focus = androidx.compose.ui.platform.LocalFocusManager.current
                val go = { then: () -> Unit ->
                    if (!d.busy && !d.readying) {
                        if (d.title.isBlank() || !d.timeSet || d.past) {
                            feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress)
                            focus.clearFocus()
                            d.asked++
                            scope.launch { pageScroll.animateScrollTo(0, tween(300)) }
                        } else then()
                    }
                }
                if (d.editing) PillOnCover(t("common.done"), !d.busy && !d.readying, d.busy) { go { save(s, scope) } }
                else PillOnCover(t("chats.plan.preview"), !d.readying, false) { go { if (d.valid) d.previewing = true } }
            }
            if (d.failed) Box(Modifier.align(Alignment.TopCenter).padding(top = top + 60.dp).clip(CircleShape).background(c.danger).padding(horizontal = 14.dp, vertical = 7.dp)) {
                Txt(t("chats.plan.failed"), P.type.footnote.copy(fontSize = 12.sp), color = Color.White, weight = FontWeight.SemiBold)
            }
        } }
    }

    /** Preview: the plan as its guests will open it, nothing on it live; Back to change it, Next to make it. */
    @Composable
    private fun Preview(s: Session) {
        val d = s.d
        val scope = rememberCoroutineScope()
        val top = app.parley.android.ui.components.pageTop()
        val me = ParleyApp.instance.repo.me.value
        val plan = remember(d) { draftPlan(d) }
        val going = remember(d) { JSONObject().put("name", me?.name.orEmpty()).put("choice", "yes").put("can", JSONArray(d.times.indices.toList())).put("bring", JSONArray()) }
        Box(Modifier.fillMaxSize()) {
            PlanContent(
                plan = plan, makerId = me?.id.orEmpty(), makerName = me?.name.orEmpty(), makerHue = me?.hue ?: 0, me = "", people = listOf(Person(me?.id.orEmpty(), going)),
                off = false, photo = d.photo, scroll = rememberScrollState(), top = top, act = null, placeMap = d.mapShown,
            ) {
                Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = top + 10.dp), verticalAlignment = Alignment.CenterVertically) {
                    RoundOnCover(Lucide.chevronLeft, t("common.back")) { d.previewing = false }
                    Txt(t("chats.plan.preview"), P.type.headline.copy(fontSize = 17.sp, shadow = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.35f), Offset(0f, 1f), 10f)), color = Color.White, weight = FontWeight.SemiBold, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.weight(1f))
                    PillOnCover(t("common.next"), !d.busy, d.busy) { if (!d.busy) create(d, scope) }
                }
            }
            if (d.failed) Box(Modifier.align(Alignment.TopCenter).padding(top = top + 60.dp).clip(CircleShape).background(P.colors.danger).padding(horizontal = 14.dp, vertical = 7.dp)) {
                Txt(t("chats.plan.failed"), P.type.footnote.copy(fontSize = 12.sp), color = Color.White, weight = FontWeight.SemiBold)
            }
        }
    }

    /** Made: the invitation as a card, and the ways to send its link (Apple Invites' Invite Guests). */
    @Composable
    private fun Ready(m: PlanSheet.Made, nav: Navigator?) {
        val top = app.parley.android.ui.components.pageTop()
        Box(Modifier.fillMaxSize()) {
            Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(top = top + 62.dp, bottom = 32.dp).navigationBarsPadding(), horizontalAlignment = Alignment.CenterHorizontally) {
                // The card lands with a little spring, as the plan is made.
                val pop = remember { androidx.compose.animation.core.Animatable(0.9f) }
                LaunchedEffect(Unit) { pop.animateTo(1f, androidx.compose.animation.core.spring(dampingRatio = 0.58f, stiffness = 300f)) }
                val shade = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.35f), Offset(0f, 1f), 14f)
                Column(
                    Modifier.graphicsLayer { scaleX = pop.value; scaleY = pop.value }.size(width = 190.dp, height = 280.dp).clip(RoundedCornerShape(24.dp)).planCover(m.cover, m.photo)
                        .drawBehind { drawRect(Brush.verticalGradient(0.45f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.5f))) }.padding(14.dp),
                    verticalArrangement = Arrangement.Bottom, horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Txt(m.title, planTitleStyle(m.font, P.type.headline.copy(fontSize = 20.sp, lineHeight = 22.sp, letterSpacing = (-0.3).sp, shadow = shade)), color = Color.White, align = androidx.compose.ui.text.style.TextAlign.Center, maxLines = 3)
                    Txt(m.line, P.type.caption.copy(fontSize = 11.sp, shadow = shade), color = Color.White.copy(alpha = 0.9f), align = androidx.compose.ui.text.style.TextAlign.Center, maxLines = 2, modifier = Modifier.padding(top = 4.dp))
                }
                Txt(t("chats.plan.ready"), P.type.largeTitle.copy(fontSize = 22.sp, lineHeight = 28.sp), color = Color.White, weight = FontWeight.Bold, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.padding(top = 22.dp, start = 24.dp, end = 24.dp))
                Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 20.dp).fillMaxWidth().tile().padding(vertical = 18.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    InviteActions(m.id, m.key, m.link, m.title) { close() }
                }
                Row(
                    Modifier.padding(top = 14.dp).height(48.dp).tile(CircleShape).press(scaleTo = 0.97f) { PlanOverlay.show(m.id, m.key, null); close() }.padding(horizontal = 22.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Txt(t("chats.plan.open"), P.type.body.copy(fontSize = 15.sp), color = Color.White, weight = FontWeight.SemiBold)
                }
            }
            Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = top + 10.dp), verticalAlignment = Alignment.CenterVertically) {
                RoundOnCover(Lucide.x, t("common.close")) { close() }
            }
        }
    }
}

/**
 * The ways to pass a plan's link on, as Apple Invites' "Invite with Public Link" sets them: a row of round buttons, each
 * named under it. Used where a plan has just been made and from its maker's Invite Guests.
 */
@Composable
internal fun InviteActions(id: String, key: String, link: String, title: String, heading: Boolean = true, onDone: () -> Unit) {
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    if (heading) Row(Modifier.fillMaxWidth().padding(horizontal = 18.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Icon(Lucide.link, c.mutedForeground, size = 19.dp, stroke = 2f)
        Txt(t("chats.plan.inviteGuests"), P.type.headline.copy(fontSize = 20.sp, lineHeight = 25.sp), weight = FontWeight.Bold)
    }
    Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp), horizontalArrangement = Arrangement.SpaceEvenly) {
        app.parley.android.ui.components.ShareRound(Lucide.messageCircle, t("chats.plan.sendInChat"), Modifier.widthIn(min = 76.dp, max = 100.dp)) {
            chatPicker(t("chats.plan.sendInChat")) { chat -> ParleyApp.instance.repo.send(chat.id, link, null); Toasts.show(t("calls.link.sentTo", "name" to chat.name)); onDone() }
        }
        app.parley.android.ui.components.ShareRound(Lucide.share, t("chats.plan.shareLink"), Modifier.widthIn(min = 76.dp, max = 100.dp)) {
            val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_SUBJECT, title).putExtra(android.content.Intent.EXTRA_TEXT, link)
            runCatching { context.startActivity(android.content.Intent.createChooser(send, null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
        }
        app.parley.android.ui.components.ShareRound(Lucide.link2, t("chats.plan.copyLink"), Modifier.widthIn(min = 76.dp, max = 100.dp), copies = true) { app.parley.android.ui.components.copyWords(context, link) }
    }
}
