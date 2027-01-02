package app.parley.android.ui.components

import androidx.compose.animation.togetherWith
import app.parley.android.data.t
import app.parley.android.ui.remembered
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Column
import androidx.compose.ui.layout.findRootCoordinates
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.statusBars
import kotlinx.coroutines.flow.first
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.layout
import kotlin.math.roundToInt
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.animation.core.Animatable

import android.graphics.Bitmap
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.role
import androidx.compose.ui.composed
import androidx.compose.ui.node.requireLayoutCoordinates
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import app.parley.android.ParleyApp
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.hueColors
import androidx.compose.foundation.text.BasicText

/**
 * A tap target that gives under the finger (a slight shrink and dim), the way iOS controls do. No ripple. The give is drawn by
 * a node of its own (PressLook) that follows the tap's presses, so a list of hundreds of these keeps no state per row and a
 * press redraws the one row and nothing else. With `haptic`, the tap is felt too.
 */
fun Modifier.press(enabled: Boolean = true, scaleTo: Float = 0.96f, haptic: Boolean = false, role: Role = Role.Button, part: Boolean = false, onClick: () -> Unit): Modifier =
    if (!haptic) this.clickable(interactionSource = null, indication = PressLook.of(scaleTo, part), enabled = enabled, role = role, onClick = onClick)
    else composed {
        val feel = LocalHapticFeedback.current
        this.clickable(interactionSource = null, indication = PressLook.of(scaleTo), enabled = enabled, role = role) {
            feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
            onClick()
        }
    }

/** The give of whatever isn't glass, on the springs glass has. `scaleTo` of 1: it is lit instead. */
internal class PressLook private constructor(private val scaleTo: Float, private val part: Boolean) : androidx.compose.foundation.IndicationNodeFactory {
    override fun create(interactionSource: androidx.compose.foundation.interaction.InteractionSource): androidx.compose.ui.node.DelegatableNode = Node(interactionSource, scaleTo, part)
    override fun equals(other: Any?) = other is PressLook && other.scaleTo == scaleTo && other.part == part
    override fun hashCode() = scaleTo.hashCode() * 2 + (if (part) 1 else 0)

    companion object {
        private val made = HashMap<Float, PressLook>()
        private val parts = PressLook(0.96f, true)
        fun of(scaleTo: Float, part: Boolean = false): PressLook = if (part) parts else made.getOrPut(scaleTo) { PressLook(scaleTo, false) }
    }

    private class Node(private val source: androidx.compose.foundation.interaction.InteractionSource, private val scaleTo: Float, private val part: Boolean) : Modifier.Node(), androidx.compose.ui.node.DrawModifierNode {
        private val k = androidx.compose.animation.core.Animatable(0f)

        override fun onAttach() {
            coroutineScope.launch {
                var down = 0
                var turns = 0
                var since = 0L
                var piece: GlassPieceNode? = null
                source.interactions.collect { i ->
                    when (i) {
                        is androidx.compose.foundation.interaction.PressInteraction.Press -> {
                            down++
                            // A piece of glass answers as glass does; a row or plain words keep the give below.
                            if (down == 1 && scaleTo < 0.995f) piece = pieceUnder(part)?.also { p ->
                                // Within a pill, the touch is where it is in the pill.
                                p.press(if (part) p.requireLayoutCoordinates().localPositionOf(requireLayoutCoordinates(), i.pressPosition) else i.pressPosition)
                            }
                        }
                        is androidx.compose.foundation.interaction.PressInteraction.Release, is androidx.compose.foundation.interaction.PressInteraction.Cancel -> {
                            down = (down - 1).coerceAtLeast(0)
                            if (down == 0) { val p = piece; piece = null; if (p != null) { p.release(); return@collect } }
                        }
                    }
                    if (piece != null) return@collect
                    val target = if (down > 0) 1f else 0f
                    // The springs every key has (motion/press.ts of @moerat/liquid-glass): held 0.262 s at 0.625, let go 0.4 s at 0.375. A
                    // quick tap still goes in before it comes out.
                    val turn = ++turns
                    if (target > 0f) since = android.os.SystemClock.uptimeMillis()
                    launch {
                        if (target == 0f) kotlinx.coroutines.delay((90 - (android.os.SystemClock.uptimeMillis() - since)).coerceAtLeast(0))
                        if (turn != turns) return@launch
                        k.animateTo(target, if (target > 0f) androidx.compose.animation.core.spring(0.625f, 575f) else androidx.compose.animation.core.spring(if (scaleTo >= 0.995f) 1f else 0.375f, 247f))
                    }
                }
            }
        }

        override fun androidx.compose.ui.graphics.drawscope.ContentDrawScope.draw() {
            val v = k.value
            // A row or a card's part stays where it is and is lit softly while a finger is on it; a page catching taps isn't.
            if (kotlin.math.abs(v) <= 0.0005f || (scaleTo >= 0.995f && size.height > 320f * density)) { drawContent(); return }
            if (scaleTo >= 0.995f) { drawContent(); drawRect(androidx.compose.ui.graphics.Color(0xFF8A8783), alpha = 0.13f * v.coerceIn(0f, 1f)); return }
            // Plain words, a picture or a sign gives by five and a half in a hundred, a wide row by two. Nothing fades.
            val s = 1f - (if (size.width > 200f * density) 0.02f else 0.055f) * v
            val canvas = drawContext.canvas
            canvas.save()
            canvas.translate(center.x, center.y)
            canvas.scale(s, s)
            canvas.translate(-center.x, -center.y)
            drawContent()
            canvas.restore()
        }
    }
}

@Composable
fun Txt(text: String, style: TextStyle, color: Color = P.colors.foreground, modifier: Modifier = Modifier, maxLines: Int = Int.MAX_VALUE, align: TextAlign? = null, weight: FontWeight? = null, mark: String? = null) {
    // Letters that join, and those that carry marks, are never drawn closer together: it cut an Arabic page's name short.
    @Suppress("NAME_SHADOWING") val style = if (text.any { it in '\u0590'..'\u0DFF' || it in '\uFB1D'..'\uFEFF' }) style.copy(letterSpacing = 0.sp) else style
    if (!mark.isNullOrBlank()) {
        BasicText(
            text = searchMarked(text, mark, P.colors.metalMid),
            modifier = modifier,
            style = style.copy(color = color, textAlign = align ?: style.textAlign, fontWeight = weight ?: style.fontWeight),
            maxLines = maxLines,
            overflow = TextOverflow.Ellipsis,
        )
        return
    }
    BasicText(
        text = text,
        modifier = modifier,
        style = style.copy(color = color, textAlign = align ?: style.textAlign, fontWeight = weight ?: style.fontWeight),
        maxLines = maxLines,
        overflow = TextOverflow.Ellipsis,
    )
}

/**
 * Words with what was searched for picked out, as WhatsApp's search does: every place the letters match, in the app's own
 * colour (the metal's middle: a Plus colour when one is chosen, Parley's near-black ink, or its ivory at night) and a touch bolder.
 * A leading @ in the search still matches the handle's letters.
 */
fun searchMarked(text: String, query: String, mark: Color): androidx.compose.ui.text.AnnotatedString = androidx.compose.ui.text.buildAnnotatedString {
    val q = query.trim().removePrefix("@")
    append(text)
    if (q.isEmpty()) return@buildAnnotatedString
    val low = text.lowercase()
    val ql = q.lowercase()
    var at = low.indexOf(ql)
    while (at >= 0) {
        addStyle(androidx.compose.ui.text.SpanStyle(color = mark, fontWeight = FontWeight.Bold), at, at + ql.length)
        at = low.indexOf(ql, at + ql.length)
    }
}

/** A person's or a group's picture: their photo, or their initials on their hue's gradient. */
@Composable
fun Avatar(name: String, hue: Int, photo: String, size: Dp, modifier: Modifier = Modifier, online: Boolean = false, shape: androidx.compose.ui.graphics.Shape = CircleShape, mode: String = "") {
    val repo = ParleyApp.instance.repo
    var bmp by remember(photo) { mutableStateOf<Bitmap?>(if (photo.isNotEmpty()) repo.cachedPicture(photo) else null) }
    var failed by remember(photo) { mutableStateOf(false) }
    // A photo still on its way fades in when it arrives (ui.tsx revealWhenLoaded, 200 ms); one already kept is simply there.
    val reveal = remember(photo) { androidx.compose.animation.core.Animatable(if (bmp != null) 1f else 0f) }
    LaunchedEffect(photo) {
        if (photo.isNotEmpty() && bmp == null) {
            val got = repo.picture(photo, maxSide = 256)
            if (got == null) failed = true
            else {
                bmp = got
                reveal.animateTo(1f, androidx.compose.animation.core.tween(200, easing = app.parley.android.ui.theme.Motion.Ease))
            }
        }
    }
    // As the website's Avatar (ui.tsx): the photo, or the initials on the hue's two colours at 135°, with a soft white sheen
    // over the top half of the colour; a photo is the photo alone, with no line round it. With a photo, a quiet circle
    // holds its place until it arrives, not the initials on a colour that the photo would then replace; only a photo that
    // can't be shown falls back to them. Whether someone is there is a dot at its corner (Presence.kt).
    val waiting = photo.isNotEmpty() && !failed
    Box(modifier.size(size)) {
    Box(Modifier.size(size).clip(shape)) {
        if (waiting) {
            Box(Modifier.size(size).background(if (P.colors.dark) P.colors.foreground.copy(alpha = 0.1f) else Color(0x171F1D1A)))
            bmp?.let { b -> Image(b.remembered(), contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(size).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = reveal.value }) }
        } else {
            val (a, b) = hueColors(hue)
            Box(Modifier.size(size).background(Brush.linearGradient(listOf(a, b))), contentAlignment = Alignment.Center) {
                Txt(
                    initials(name),
                    P.type.headline.copy(
                        fontSize = Math.round(size.value * 0.36f).sp,
                        lineHeight = (size.value * 0.42f).sp,
                        letterSpacing = 0.sp,
                        shadow = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.25f), androidx.compose.ui.geometry.Offset(0f, 1f), 1f),
                    ),
                    color = Color.White,
                    weight = FontWeight.SemiBold,
                )
            }
        }
        if (!waiting) Box(Modifier.fillMaxWidth().fillMaxHeight(0.5f).background(Brush.verticalGradient(listOf(Color.White.copy(alpha = 0.35f), Color.Transparent))))
    }
    if (online || mode.isNotEmpty()) PresenceDot(mode, size)
    }
}

/** lib/format.ts initials: the first letter of each of the first two words. */
fun initials(name: String): String = name.split(" ").filter { it.isNotEmpty() }.take(2).joinToString("") { it.substring(0, it.offsetByCodePoints(0, 1)).uppercase() }

/** Every round key in the app is this high, whatever it holds: back, more, new, camera, close. */
val KEY = 44.dp

/** A key's symbol: one weight and one optical size (a chevron and a cross fill less of their box than a camera does). */
private fun keySymbol(icon: LineIcon): Dp = when (icon) {
    Lucide.chevronLeft, Lucide.chevronRight -> 27.dp
    Lucide.x, Lucide.plus, Lucide.ellipsis -> 23.dp
    else -> 21.dp
}

/**
 * The one round key: the ⋯, the plus, the camera, back and close, on every page, in every sheet and over every chat. The same
 * glass, size, symbol weight and press. `size` and `iconSize` are kept for its callers and no longer change it, but for a key
 * asked to be small (under 36) inside something else.
 */
@Composable
fun CircleButton(icon: LineIcon, label: String, modifier: Modifier = Modifier, size: Dp = KEY, iconSize: Dp = 0.dp, dark: Boolean = false, enabled: Boolean = true, onClick: () -> Unit) {
    val c = P.colors
    val small = size < 36.dp
    // Where it is, so a menu it opens can come out of it.
    val at = remember { arrayOf(androidx.compose.ui.geometry.Rect.Zero) }
    Box(
        modifier
            // Its own size whatever room is left: squeezed at the end of a full row it was an oval.
            .requiredSize(if (small) size else KEY)
            .onGloballyPositioned { at[0] = it.boundsInWindow() }
            .semantics {
                contentDescription = label
                role = Role.Button
            }
            .press(enabled = enabled) { Menus.from(at[0]); onClick() }
            .then(if (dark) with(Menus) { Modifier.goesIn { at[0] } } else Modifier)
            .then(if (dark) Modifier.metal(c, CircleShape) else Modifier.liquidGlass(c, CircleShape)),
        contentAlignment = Alignment.Center,
    ) {
        SwapIcon(icon, if (dark) c.metalText else c.foreground, Modifier.graphicsLayer { alpha = if (enabled) 1f else 0.35f; if (icon == Lucide.chevronLeft) translationX = -1.dp.toPx() }, size = if (small) (if (iconSize > 0.dp) iconSize else 16.dp) else keySymbol(icon), stroke = 2f)
    }
}

/**
 * The camera on a picture that can be changed: the app's own colour in a ring of the page's, never see-through, or on a picture it is
 * lost. Its menu comes out of it; [at] is told where it is, for a menu asked for by the picture itself.
 */
@Composable
fun CameraKey(label: String, modifier: Modifier = Modifier, size: Dp = 40.dp, ring: Color = P.colors.background, at: (androidx.compose.ui.geometry.Rect) -> Unit = {}, onClick: () -> Unit) {
    val c = P.colors
    val here = remember { arrayOf(androidx.compose.ui.geometry.Rect.Zero) }
    Box(modifier.size(size + 8.dp).clip(CircleShape).background(ring), contentAlignment = Alignment.Center) {
        Box(
            Modifier.size(size).onGloballyPositioned { here[0] = it.boundsInWindow(); at(here[0]) }
                .semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.92f) { Menus.from(here[0]); onClick() }
                .then(with(Menus) { Modifier.goesIn { here[0] } }).metal(c, CircleShape),
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.camera, c.metalText, size = size * 0.46f, stroke = 2f) }
    }
}

/** The same key made wide, for words or for several symbols side by side (each a [KeyPart]). */
@Composable
fun PillKey(modifier: Modifier = Modifier, onClick: (() -> Unit)? = null, dark: Boolean = false, padding: Dp = 16.dp, content: @Composable androidx.compose.foundation.layout.RowScope.() -> Unit) {
    val c = P.colors
    Row(
        modifier.height(KEY).then(if (onClick != null) Modifier.press(onClick = onClick) else Modifier)
            .then(if (dark) Modifier.metal(c, CircleShape) else Modifier.liquidGlass(c, CircleShape)).padding(horizontal = padding),
        verticalAlignment = Alignment.CenterVertically,
        content = content,
    )
}

/** One symbol of a [PillKey] that holds several: pressed, the whole pill answers. */
@Composable
fun KeyPart(icon: LineIcon, label: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val c = P.colors
    Box(
        modifier.size(KEY).semantics { contentDescription = label; role = Role.Button }.press(part = true, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, c.foreground, size = keySymbol(icon), stroke = 2f) }
}

/** The main button of a screen: dark, full pill. */
@Composable
fun PrimaryButton(text: String, modifier: Modifier = Modifier, enabled: Boolean = true, busy: Boolean = false, onClick: () -> Unit) {
    val c = P.colors
    Box(
        modifier
            .height(52.dp)
            .press(enabled = enabled && !busy, scaleTo = 0.97f, onClick = onClick)
            .then(if (enabled) Modifier else Modifier.glass(c, CircleShape, shadow = false)),
        contentAlignment = Alignment.Center,
    ) {
        MetalFace(enabled)
        BusySwap(busy, { Spinner(color = c.metalText, size = 20.dp) }) { Txt(text, P.type.headline.copy(fontSize = 16.5.sp, letterSpacing = (-0.17).sp), color = if (enabled) c.metalText else c.foreground.copy(alpha = 0.4f)) }
    }
}

/** The metal of a button that can be pressed now, coming up over its faint wash and going again. */
@Composable
private fun androidx.compose.foundation.layout.BoxScope.MetalFace(on: Boolean) {
    val c = P.colors
    val k by androidx.compose.animation.core.animateFloatAsState(if (on) 1f else 0f, androidx.compose.animation.core.tween(240), label = "metal")
    if (k > 0.001f) Box(Modifier.matchParentSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = k }.metal(c, CircleShape))
}

/** What a button says, and the ring that takes its place while it works: one comes up as the other goes. */
@Composable
internal fun BusySwap(busy: Boolean, ring: @Composable () -> Unit, words: @Composable () -> Unit) = androidx.compose.animation.AnimatedContent(
    busy, contentAlignment = Alignment.Center, label = "busy",
    transitionSpec = {
        (androidx.compose.animation.fadeIn(androidx.compose.animation.core.tween(180, 60)) + androidx.compose.animation.scaleIn(androidx.compose.animation.core.tween(220, 40, Motion.Push), 0.8f))
            .togetherWith(androidx.compose.animation.fadeOut(androidx.compose.animation.core.tween(120)) + androidx.compose.animation.scaleOut(androidx.compose.animation.core.tween(160), 0.85f))
            .using(androidx.compose.animation.SizeTransform(clip = false))
    },
) { b -> if (b) ring() else words() }

@Composable
fun SecondaryButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val c = P.colors
    Box(
        modifier.height(52.dp).press(scaleTo = 0.97f, onClick = onClick).glass(c, CircleShape),
        contentAlignment = Alignment.Center,
    ) { Txt(text, P.type.headline) }
}

/** A text field by its name (FieldGlass.kt). */
@Composable
fun Field(
    value: String,
    onChange: (String) -> Unit,
    placeholder: String,
    modifier: Modifier = Modifier,
    password: Boolean = false,
    keyboard: KeyboardType = KeyboardType.Text,
    ime: ImeAction = ImeAction.Next,
    lead: LineIcon? = null,
    grows: Boolean = false,
    lines: Int = 1,
) = NamedField(value, onChange, placeholder, modifier, password = password, keyboard = keyboard, ime = ime, icon = lead, grows = grows, lines = lines, capitalize = keyboard == KeyboardType.Text && !password)

/**
 * The search field at the top of a list. Pressed, it lifts, as New chat's does: it draws in for Cancel, and in a drawer the drawer's name
 * and close go up out of the way ([SheetSpec.folded]); [onLift] tells a page of its own to do the same. Cancel or Back puts it down.
 */
@Composable
fun SearchField(value: String, onChange: (String) -> Unit, placeholder: String, modifier: Modifier = Modifier, onLift: (Boolean) -> Unit = {}) {
    var lifted by remember { mutableStateOf(false) }
    val sheet = LocalSheet.current
    val tell = androidx.compose.runtime.rememberUpdatedState(onLift)
    LaunchedEffect(lifted) { sheet?.folded = lifted; tell.value(lifted) }
    androidx.compose.runtime.DisposableEffect(sheet) { onDispose { sheet?.folded = false } }
    androidx.activity.compose.BackHandler(lifted) { onChange(""); lifted = false }
    app.parley.android.ui.chats.SearchBar(value, onChange, placeholder, modifier, lifted = lifted, label = placeholder, onLift = { lifted = true }, onDrop = { lifted = false })
}

/** Every search field in the app is one size and one look (chats, sheets, panels): as high as the keys beside it, the words at 16. */
val SEARCH_H = 44.dp
val SEARCH_TYPE: androidx.compose.ui.text.TextStyle
    @Composable get() = P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp)

/** A filter chip: dark when chosen, card otherwise. */
@Composable
fun Chip(text: String, selected: Boolean, onClick: () -> Unit) {
    val c = P.colors
    Box(
        Modifier
            .height(34.dp)
            .press(scaleTo = 0.95f, onClick = onClick)
            .then(if (selected) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape))
            .padding(horizontal = 14.dp),
        contentAlignment = Alignment.Center,
    ) { Txt(text, P.type.footnote, color = if (selected) c.metalText else c.mutedForeground, weight = FontWeight.Medium) }
}

@Composable
fun Badge(count: Int, muted: Boolean = false) {
    val c = P.colors
    Box(
        Modifier.height(21.dp).widthIn(min = 21.dp).clip(CircleShape).background(if (muted) c.mutedForeground else c.primary).padding(horizontal = 6.dp),
        contentAlignment = Alignment.Center,
    ) { RollText(if (count > 999) "999+" else count.toString(), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = c.onPrimary, weight = FontWeight.Bold) }
}

/** A card of rows (settings and lists), rounded, on the card colour. */
@Composable
fun Card(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val c = P.colors
    Box(modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) { content() }
}

@Composable
fun Divider(modifier: Modifier = Modifier, start: Dp = 0.dp) {
    Box(modifier.fillMaxWidth().padding(start = start).height(1.dp).background(P.colors.foreground.copy(alpha = 0.07f)))
}

@Composable
fun Spinner(color: Color, size: Dp = 22.dp) {
    val t = androidx.compose.animation.core.rememberInfiniteTransition(label = "spin")
    val angle by t.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = androidx.compose.animation.core.infiniteRepeatable(androidx.compose.animation.core.tween(800, easing = androidx.compose.animation.core.LinearEasing)),
        label = "a",
    )
    androidx.compose.foundation.Canvas(Modifier.size(size).graphicsLayer { rotationZ = angle }) {
        drawArc(color, 0f, 270f, false, style = androidx.compose.ui.graphics.drawscope.Stroke(width = 2.4.dp.toPx(), cap = androidx.compose.ui.graphics.StrokeCap.Round))
    }
}

@Composable
fun RowSpaced(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) { content() }
}

/** A choice of actions that rises from the foot of the screen, over a dimmed page (iOS's action sheet, Parley's colours). */
class SheetAction(val label: String, val icon: LineIcon, val danger: Boolean = false, val onClick: () -> Unit)

/**
 * Kept for the places that still open it as an overlay: it hands its actions to the app's drawer (actionDrawer) at once and
 * takes itself away, so every list of actions looks and moves the same.
 */
@Composable
fun ActionSheet(title: String?, actions: List<SheetAction>, message: String? = null, onDismiss: () -> Unit) {
    LaunchedEffect(Unit) {
        actionDrawer(title, actions, message)
        onDismiss()
    }
}

object Overlays {
    var current by mutableStateOf<(@Composable () -> Unit)?>(null)
    fun show(content: @Composable () -> Unit) {
        current = content
    }
    fun close() {
        current = null
    }
}

/** A short note at the foot of the screen that goes by itself (no band behind it: a pill of its own). */
object Toasts {
    /** One notice: its words, and how long it stays (ui.tsx ToastPill). */
    class Item(val id: Long, val text: String, val ms: Long) {
        var leaving by mutableStateOf(false)
        /** How many times it has been said again while it was up. */
        var again by androidx.compose.runtime.mutableIntStateOf(0)
    }

    /** At most three at a time, the newest at the foot (provider.tsx pushToast). */
    val list = androidx.compose.runtime.mutableStateListOf<Item>()
    private var seq = 0L
    /** Where they stand: at the top (true), at the foot, or not settled yet. */
    private var high by mutableStateOf<Boolean?>(null)

    /**
     * How high the bars along the foot of the screen reach (the tab bar, the message box, the selection bar), in px from the
     * bottom edge: a notice sits just above the highest. Kept by each bar while it's on the top screen.
     */
    val lifts = androidx.compose.runtime.mutableStateMapOf<Any, Float>()

    /**
     * Shows a notice for about four seconds (longer for a long one). The same words again while it is up: that one swells for a moment
     * where it is and its time starts over. It never goes and comes back in.
     */
    fun show(message: String) {
        val ms = minOf(8000L, 4000L + maxOf(0, message.length - 60) * 40L)
        list.firstOrNull { it.text == message && !it.leaving }?.let { it.again++; return }
        list.removeAll { it.text == message }
        while (list.size > 2) list.removeAt(0)
        list.add(Item(++seq, message, ms))
    }

    fun dismiss(id: Long) {
        list.firstOrNull { it.id == id }?.leaving = true
    }

    /** Takes every notice away at once (a fresh start). */
    fun clear() {
        list.clear()
        lifts.clear()
    }

    @Composable
    fun Host() {
        val density = androidx.compose.ui.platform.LocalDensity.current
        val nav = WindowInsets.navigationBars.getBottom(density).toFloat()
        val any = list.isNotEmpty()
        // How high the bar under it stands is followed only while a notice is up: read always, this was composed again on every frame of
        // the emoji panel's and the keys' way.
        val lift = if (any) maxOf(lifts.values.maxOrNull() ?: 0f, nav) else nav
        // Where it stands glides when it moves while one is showing (a bar coming or going), on iOS's curve.
        val bottom by androidx.compose.runtime.key(any) { animateFloatAsState(lift, tween(280, easing = Motion.Push), label = "toast-lift") }
        val scope = androidx.compose.runtime.rememberCoroutineScope()
        // Where each notice stands above the foot of the stack: one already showing glides up as a new one comes in under it
        // (and down as one goes), on the spring, as the website's do (layout="position").
        val ys = remember { HashMap<Long, Animatable<Float, androidx.compose.animation.core.AnimationVector1D>>() }
        // With words where it would stand at the foot, it stands at the top instead, under the status bar, as Apple's do. Settled
        // as the first one comes, from one small look at the page; the ones after it keep it company.
        val source = LocalGlassSource.current
        val screen = androidx.compose.ui.platform.LocalWindowInfo.current.containerSize.height.toFloat()
        LaunchedEffect(any) {
            if (!any) { high = null; return@LaunchedEffect }
            val seen = GlassReading.behind(source)
            val before = seen.map { it.tick }
            seen.forEach { it.users++; it.node?.look() }
            kotlinx.coroutines.withTimeoutOrNull(240) { androidx.compose.runtime.snapshotFlow { seen.map { it.tick } }.first { now -> now.indices.all { now[it] != before[it] } } }
            seen.forEach { it.users-- }
            val foot = screen - lift - with(density) { 12.dp.toPx() }
            high = Sheets.open || seen.any { it.stir(foot - with(density) { 48.dp.toPx() }, foot) > 0.035f }
        }
        // A drawer that comes up while one shows has its own words at the foot: the notice goes to the top rather than over them.
        LaunchedEffect(any, Sheets.open) { if (any && Sheets.open && high == false) high = true }
        if (list.isEmpty()) { ys.clear(); return }
        val up = high ?: return
        val under = WindowInsets.statusBars.getTop(density)
        Box(Modifier.fillMaxSize(), contentAlignment = if (up) Alignment.TopCenter else Alignment.BottomCenter) {
            androidx.compose.ui.layout.Layout(
                content = { for (item in list) androidx.compose.runtime.key(item.id) { Pill(item, if (up) -1f else 1f) } },
                modifier = Modifier.padding(horizontal = 16.dp).layout { m, cons ->
                    val p = m.measure(cons)
                    layout(p.width, p.height) { p.place(0, if (up) under + 8.dp.roundToPx() else -(bottom + 12.dp.toPx()).roundToInt()) }
                },
            ) { measurables, cons ->
                val loose = cons.copy(minWidth = 0, minHeight = 0)
                val ps = measurables.map { it.measure(loose) }
                val gap = 8.dp.roundToPx()
                val width = ps.maxOfOrNull { it.width } ?: 0
                val height = ps.sumOf { it.height } + gap * (ps.size - 1).coerceAtLeast(0)
                val ids = list.map { it.id }
                ys.keys.retainAll(ids.toSet())
                layout(width, height) {
                    var under = 0
                    for (i in ps.indices.reversed()) {
                        val p = ps[i]
                        val id = ids.getOrNull(i) ?: continue
                        // Kept as its height above the foot of the stack, which is where the stack stands.
                        val target = under.toFloat()
                        val y = ys.getOrPut(id) { Animatable(target) }
                        if (y.targetValue != target) scope.launch { y.animateTo(target, Motion.webSpring) }
                        p.place((width - p.width) / 2, if (up) y.value.roundToInt() else height - p.height - y.value.roundToInt())
                        under += p.height + gap
                    }
                }
            }
        }
    }

    @Composable
    private fun Pill(item: Item, way: Float) {
        val c = P.colors
        // It rises in on the spring from 14 below at 96%; it leaves the way it came, quickly.
        val k = remember { Animatable(0f) }
        val swell = remember { Animatable(0f) }
        LaunchedEffect(item.again) { if (item.again > 0) { swell.animateTo(1f, tween(110, easing = Motion.Ease)); swell.animateTo(0f, Motion.springOf(0.42f, 0.35f)) } }
        LaunchedEffect(item.leaving, item.again) {
            if (!item.leaving) {
                k.animateTo(1f, Motion.webSpring)
                kotlinx.coroutines.delay(item.ms)
                item.leaving = true
            } else {
                k.animateTo(0f, tween(Motion.Fast, easing = Motion.Ease))
                list.remove(item)
            }
        }
        val done = item.text in listOf("common.copied", "settings.qr.copied", "settings.qr.imageSaved", "groups.invite.copied", "info.share.usernameCopied", "settings.home.usernameCopied").map { app.parley.android.data.t(it) }
        val shape = RoundedCornerShape(24.dp)
        val pull = remember { Animatable(0f) }
        val scope = androidx.compose.runtime.rememberCoroutineScope()
        // A pill of glass: tapped, or pushed down, it goes at once, so it needs no cross of its own.
        Row(
            Modifier
                .graphicsLayer {
                    val v = k.value
                    alpha = (v * 1.6f).coerceIn(0f, 1f)
                    translationY = way * (1f - v) * 12.dp.toPx() + pull.value
                    val s = 0.93f + 0.07f * v + 0.06f * swell.value
                    scaleX = s
                    scaleY = s
                    clip = false
                    // Faded as it is drawn: a layer of its own would cut its shadow off square.
                    compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                }
                .widthIn(max = 420.dp)
                .pointerInput(item) {
                    detectVerticalDragGestures(
                        onDragEnd = { if (pull.value * way > 18.dp.toPx()) item.leaving = true else scope.launch { pull.animateTo(0f, Motion.webSpring) } },
                    ) { ch, dy -> ch.consume(); scope.launch { pull.snapTo((pull.value + dy * (if ((pull.value + dy) * way < 0f) 0.1f else 0.8f))) } }
                }
                .press(scaleTo = 0.99f) { dismiss(item.id) }
                .liquidGlass(c, shape, deep = true)
                .heightIn(min = 44.dp)
                .semantics { liveRegion = androidx.compose.ui.semantics.LiveRegionMode.Polite }
                .padding(start = if (done) 12.dp else 20.dp, end = 20.dp, top = 6.dp, bottom = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (done) {
                androidx.compose.runtime.key(item.again) { DoneTick() }
                Spacer(Modifier.width(6.dp))
            }
            Txt(item.text, P.type.subhead.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.Medium, modifier = Modifier.weight(1f, fill = false).padding(vertical = 4.dp))
        }
    }

    /** "Copied": a small ink disc that springs in, its tick drawn stroke by stroke a beat after (globals.css .toast-done). */
    @Composable
    private fun DoneTick() {
        val c = P.colors
        val disc = remember { Animatable(0f) }
        val tick = remember { Animatable(0f) }
        LaunchedEffect(Unit) {
            launch { disc.animateTo(1f, tween(420, easing = androidx.compose.animation.core.CubicBezierEasing(0.3f, 1.4f, 0.5f, 1f))) }
            kotlinx.coroutines.delay(140)
            tick.animateTo(1f, tween(300, easing = androidx.compose.animation.core.CubicBezierEasing(0.3f, 0f, 0.2f, 1f)))
        }
        androidx.compose.foundation.Canvas(
            Modifier.size(22.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val s = 0.4f + 0.6f * disc.value; scaleX = s; scaleY = s; alpha = (disc.value / 0.3f).coerceIn(0f, 1f) },
        ) {
            drawCircle(c.foreground)
            val u = size.width / 24f
            val path = androidx.compose.ui.graphics.Path().apply {
                moveTo(5.5f * u, 12.6f * u); lineTo(9.8f * u, 16.8f * u); lineTo(18.5f * u, 7.6f * u)
            }
            val measure = androidx.compose.ui.graphics.PathMeasure().apply { setPath(path, false) }
            val part = androidx.compose.ui.graphics.Path()
            measure.getSegment(0f, measure.length * tick.value, part, true)
            // 13 of the disc's 22, as the website draws it.
            scale(13f / 22f) { drawPath(part, c.background, style = androidx.compose.ui.graphics.drawscope.Stroke(3.2f * u, cap = androidx.compose.ui.graphics.StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round)) }
        }
    }
}

/** A bar along the foot of the top screen: notices rise above it rather than covering it. */
@Composable
fun Modifier.liftsToasts(): Modifier {
    val onTop = app.parley.android.ui.nav.LocalOnTop.current
    val key = remember { Any() }
    androidx.compose.runtime.DisposableEffect(onTop) {
        if (!onTop) Toasts.lifts.remove(key)
        onDispose { Toasts.lifts.remove(key) }
    }
    return this.then(Modifier.onGloballyPositioned { at ->
        if (!onTop) return@onGloballyPositioned
        val root = at.findRootCoordinates()
        val top = root.localPositionOf(at, androidx.compose.ui.geometry.Offset.Zero).y
        val lift = root.size.height.toFloat() - top
        if (Toasts.lifts[key] != lift) Toasts.lifts[key] = lift
    })
}

/**
 * ui.tsx Button, as the website draws it: a full pill, 44 high with 15 words at 500 (size md) or 36 with 14 (sm), pressed to
 * 0.96. Metal (the main action), glass, ghost (words only), danger (red words) or destructive (red on a red tint, at 600, as
 * Apple draws the button that confirms a deletion). Disabled: a faint wash and faint words, nothing lit.
 */
enum class ButtonKind { Metal, Glass, Ghost, Danger, Destructive }

@Composable
fun Button(
    text: String,
    modifier: Modifier = Modifier,
    kind: ButtonKind = ButtonKind.Metal,
    small: Boolean = false,
    icon: LineIcon? = null,
    enabled: Boolean = true,
    busy: Boolean = false,
    iconAfter: Boolean = false,
    onClick: () -> Unit,
) {
    val c = P.colors
    val rtl = androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
        val danger = c.danger
    val ink = when {
        !enabled && (kind == ButtonKind.Metal || kind == ButtonKind.Destructive) -> c.foreground.copy(alpha = 0.4f)
        kind == ButtonKind.Metal -> c.metalText
        kind == ButtonKind.Danger || kind == ButtonKind.Destructive -> danger
        else -> c.foreground
    }
    val face = when {
        !enabled && (kind == ButtonKind.Metal || kind == ButtonKind.Destructive) -> Modifier.glass(c, CircleShape, shadow = false)
        kind == ButtonKind.Metal -> Modifier.metal(c, CircleShape)
        kind == ButtonKind.Glass -> Modifier.glass(c, CircleShape)
        kind == ButtonKind.Destructive || (kind == ButtonKind.Danger && !small) -> Modifier.redGlass(c, CircleShape)
        kind == ButtonKind.Danger -> Modifier.clip(CircleShape).background(if (pressed) danger.copy(alpha = 0.1f) else Color.Transparent)
        else -> Modifier.clip(CircleShape).background(if (pressed) c.foreground.copy(alpha = 0.06f) else Color.Transparent)
    }
    Row(
        modifier
            .height(if (small) 36.dp else 44.dp)
            .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; clip = false; alpha = if (!enabled && kind != ButtonKind.Metal && kind != ButtonKind.Destructive) 0.4f else 1f }
            .clickable(enabled = enabled && !busy, interactionSource = source, indication = PressLook.of(0.96f), onClick = onClick)
            .then(face)
            .semantics { role = Role.Button }
            .padding(horizontal = if (small) 16.dp else 20.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
    ) {
        BusySwap(busy, { Spinner(ink, size = 16.dp) }) { Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (!iconAfter) icon?.let { app.parley.android.ui.icons.Icon(it, ink, size = if (small) 15.dp else 17.dp, stroke = 1.9f) }
            val size = if (small) 14.sp else 15.sp
            // Words too long for the button are drawn smaller, down to 11, before any of them is cut off.
            BasicText(
                text, Modifier.weight(1f, fill = false),
                style = P.type.body.copy(fontSize = size, lineHeight = 20.sp, color = ink, fontWeight = if (kind == ButtonKind.Destructive) FontWeight.SemiBold else FontWeight.Medium),
                maxLines = 1, overflow = TextOverflow.Ellipsis,
                autoSize = if (text.length > 14) androidx.compose.foundation.text.TextAutoSize.StepBased(minFontSize = 11.sp, maxFontSize = size, stepSize = 0.5.sp) else null,
            )
            if (iconAfter) icon?.let { app.parley.android.ui.icons.Icon(it, ink, size = 16.dp, stroke = 1.9f, modifier = Modifier.graphicsLayer { if (rtl) scaleX = -1f }) }
        } }
    }
}

@Composable
fun DestructiveButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) = Button(text, modifier, ButtonKind.Destructive, onClick = onClick)
