package app.parley.android.ui.components

import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Column
import androidx.compose.ui.layout.findRootCoordinates
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.layout
import kotlin.math.roundToInt
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.animation.core.Animatable
import androidx.compose.ui.draw.dropShadow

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
import androidx.compose.foundation.layout.padding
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

/** A tap target that gives under the finger (a slight shrink and dim), the way iOS controls do. No ripple. */
fun Modifier.press(enabled: Boolean = true, scaleTo: Float = 0.96f, haptic: Boolean = false, role: Role = Role.Button, onClick: () -> Unit): Modifier = composed {
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val scale by animateFloatAsState(if (pressed) scaleTo else 1f, Motion.press, label = "press")
    val alpha by animateFloatAsState(if (pressed) 0.72f else 1f, Motion.press, label = "pressAlpha")
    val feel = LocalHapticFeedback.current
    this
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
            this.alpha = alpha
        }
        .clickable(interactionSource = source, indication = null, enabled = enabled, role = role) {
            if (haptic) feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
            onClick()
        }
}

@Composable
fun Txt(text: String, style: TextStyle, color: Color = P.colors.foreground, modifier: Modifier = Modifier, maxLines: Int = Int.MAX_VALUE, align: TextAlign? = null, weight: FontWeight? = null) {
    BasicText(
        text = text,
        modifier = modifier,
        style = style.copy(color = color, textAlign = align ?: style.textAlign, fontWeight = weight ?: style.fontWeight),
        maxLines = maxLines,
        overflow = TextOverflow.Ellipsis,
    )
}

/** A person's or a group's picture: their photo, or their initials on their hue's gradient. */
@Composable
fun Avatar(name: String, hue: Int, photo: String, size: Dp, modifier: Modifier = Modifier, online: Boolean = false, shape: androidx.compose.ui.graphics.Shape = CircleShape) {
    val repo = ParleyApp.instance.repo
    var bmp by remember(photo) { mutableStateOf<Bitmap?>(if (photo.isNotEmpty()) repo.cachedPicture(photo) else null) }
    LaunchedEffect(photo) {
        if (photo.isNotEmpty() && bmp == null) bmp = repo.picture(photo, maxSide = 256)
    }
    // As the website's Avatar (ui.tsx): the photo, or the initials on the hue's two colours at 135°, with a soft white sheen
    // over the top half (stronger on the colour than on a photo) and a hairline ring round a photo. Whether someone is online is
    // said in words under their name, never as a dot on the picture.
    Box(modifier.size(size).clip(shape)) {
        if (bmp != null) {
            Image(bmp!!.asImageBitmap(), contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.size(size))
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
        Box(Modifier.fillMaxWidth().fillMaxHeight(0.5f).background(Brush.verticalGradient(listOf(Color.White.copy(alpha = if (bmp != null) 0.12f else 0.35f), Color.Transparent))))
        if (bmp != null) Box(Modifier.matchParentSize().border(1.dp, Color.Black.copy(alpha = 0.08f), shape))
    }
}

/** lib/format.ts initials: the first letter of each of the first two words. */
fun initials(name: String): String = name.split(" ").filter { it.isNotEmpty() }.take(2).joinToString("") { it.substring(0, it.offsetByCodePoints(0, 1)).uppercase() }

/** A round button with its own solid background (header and footer controls never sit on a band). */
@Composable
fun CircleButton(icon: LineIcon, label: String, modifier: Modifier = Modifier, size: Dp = 40.dp, iconSize: Dp = 20.dp, dark: Boolean = false, onClick: () -> Unit) {
    val c = P.colors
    Box(
        modifier
            .size(size)
            .semantics {
                contentDescription = label
                role = Role.Button
            }
            .press(onClick = onClick)
            .then(if (dark) Modifier.metal(c, CircleShape) else Modifier.clip(CircleShape).background(c.chrome)),
        contentAlignment = Alignment.Center,
    ) {
        Icon(icon, if (dark) c.metalText else c.foreground, size = iconSize, stroke = 1.8f)
    }
}

/** The main button of a screen: dark, full pill. */
@Composable
fun PrimaryButton(text: String, modifier: Modifier = Modifier, enabled: Boolean = true, busy: Boolean = false, onClick: () -> Unit) {
    val c = P.colors
    Box(
        modifier
            .height(52.dp)
            .press(enabled = enabled && !busy, scaleTo = 0.97f, onClick = onClick)
            .then(if (enabled) Modifier.metal(c, CircleShape) else Modifier.clip(CircleShape).background(c.muted)),
        contentAlignment = Alignment.Center,
    ) {
        if (busy) Spinner(color = c.metalText, size = 20.dp)
        else Txt(text, P.type.headline.copy(fontSize = 16.5.sp, letterSpacing = (-0.17).sp), color = if (enabled) c.metalText else c.mutedForeground)
    }
}

@Composable
fun SecondaryButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val c = P.colors
    Box(
        modifier.height(52.dp).press(scaleTo = 0.97f, onClick = onClick).glass(c, CircleShape),
        contentAlignment = Alignment.Center,
    ) { Txt(text, P.type.headline) }
}

/** A text field with a solid background in every state. */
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
    height: Dp = 52.dp,
) {
    val c = P.colors
    Row(
        modifier.height(height).field(c, if (height <= 46.dp) CircleShape else RoundedCornerShape(16.dp)).padding(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (lead != null) {
            Icon(lead, c.mutedForeground, size = 17.dp, stroke = 2f)
            Spacer(Modifier.width(10.dp))
        }
        Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
            if (value.isEmpty()) Txt(placeholder, P.type.body, color = c.mutedForeground, maxLines = 1)
            BasicTextField(
                value = value,
                onValueChange = onChange,
                singleLine = true,
                textStyle = P.type.body.copy(color = c.foreground),
                cursorBrush = SolidColor(c.foreground),
                visualTransformation = if (password) PasswordVisualTransformation() else VisualTransformation.None,
                keyboardOptions = KeyboardOptions(keyboardType = if (password) KeyboardType.Password else keyboard, imeAction = ime),
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }
}

/** The search field at the top of a list. */
@Composable
fun SearchField(value: String, onChange: (String) -> Unit, placeholder: String, modifier: Modifier = Modifier) {
    Field(value, onChange, placeholder, modifier.fillMaxWidth(), lead = Lucide.search, ime = ImeAction.Search, height = 44.dp)
}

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
    ) { Txt(if (count > 999) "999+" else count.toString(), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = c.onPrimary, weight = FontWeight.Bold) }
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

@Composable
fun ActionSheet(title: String?, actions: List<SheetAction>, message: String? = null, onDismiss: () -> Unit) {
    val c = P.colors
    val rise = remember { androidx.compose.animation.core.Animatable(0f) }
    var leaving by remember { mutableStateOf(false) }
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    LaunchedEffect(Unit) { rise.animateTo(1f, androidx.compose.animation.core.spring(dampingRatio = 0.86f, stiffness = 520f)) }
    fun close(then: () -> Unit = {}) {
        if (leaving) return
        leaving = true
        scope.launch {
            rise.animateTo(0f, androidx.compose.animation.core.tween(180))
            onDismiss()
            then()
        }
    }
    androidx.activity.compose.BackHandler { close() }
    Box(
        Modifier
            .fillMaxSize()
            .graphicsLayer { alpha = rise.value.coerceIn(0f, 1f) }
            .background(c.scrim)
            .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { close() },
        contentAlignment = Alignment.BottomCenter,
    ) {
        androidx.compose.foundation.layout.Column(
            Modifier
                .navigationBarsPadding()
                .padding(10.dp)
                .graphicsLayer { translationY = (1f - rise.value) * 420f }
                .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { },
        ) {
            androidx.compose.foundation.layout.Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(c.card)) {
                if (title != null && message != null) {
                    // A question with what it means under it, as iOS asks before something that can't be taken back.
                    androidx.compose.foundation.layout.Column(Modifier.fillMaxWidth().padding(horizontal = 22.dp, vertical = 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Txt(title, P.type.subhead, color = c.foreground, align = TextAlign.Center, weight = androidx.compose.ui.text.font.FontWeight.SemiBold)
                        Spacer(Modifier.height(4.dp))
                        Txt(message, P.type.footnote, color = c.mutedForeground, align = TextAlign.Center)
                    }
                    Divider()
                } else if (title != null) {
                    Txt(title, P.type.footnote, color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(14.dp), maxLines = 1)
                    Divider()
                }
                actions.forEachIndexed { i, a ->
                    Row(Modifier.fillMaxWidth().press(scaleTo = 0.985f) { close(a.onClick) }.padding(horizontal = 20.dp, vertical = 15.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(a.icon, if (a.danger) c.destructive else c.foreground, size = 21.dp)
                        Spacer(Modifier.width(14.dp))
                        Txt(a.label, P.type.body, color = if (a.danger) c.destructive else c.foreground)
                    }
                    if (i < actions.lastIndex) Divider(start = 55.dp)
                }
            }
            Spacer(Modifier.height(8.dp))
            Box(Modifier.fillMaxWidth().height(54.dp).clip(RoundedCornerShape(18.dp)).background(c.card).press(scaleTo = 0.985f) { close() }, contentAlignment = Alignment.Center) {
                Txt("Cancel", P.type.headline)
            }
        }
    }
}

/** Things drawn over the whole app (action sheets), above the tab bar and every screen. */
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
    }

    /** At most three at a time, the newest at the foot (provider.tsx pushToast). */
    val list = androidx.compose.runtime.mutableStateListOf<Item>()
    private var seq = 0L

    /**
     * How high the bars along the foot of the screen reach (the tab bar, the message box, the selection bar), in px from the
     * bottom edge: a notice sits just above the highest. Kept by each bar while it's on the top screen.
     */
    val lifts = androidx.compose.runtime.mutableStateMapOf<Any, Float>()

    /** Shows a notice for about four seconds (longer for a long one). The same words again start that one's time over. */
    fun show(message: String) {
        val ms = minOf(8000L, 4000L + maxOf(0, message.length - 60) * 40L)
        list.removeAll { it.text == message }
        while (list.size > 2) list.removeAt(0)
        list.add(Item(++seq, message, ms))
    }

    fun dismiss(id: Long) {
        list.firstOrNull { it.id == id }?.leaving = true
    }

    @Composable
    fun Host() {
        val density = androidx.compose.ui.platform.LocalDensity.current
        val nav = WindowInsets.navigationBars.getBottom(density).toFloat()
        val lift = maxOf(lifts.values.maxOrNull() ?: 0f, nav)
        // Where it stands glides when it moves while one is showing (a bar coming or going), on iOS's curve.
        val bottom by animateFloatAsState(lift, tween(280, easing = Motion.Push), label = "toast-lift")
        val scope = androidx.compose.runtime.rememberCoroutineScope()
        // Where each notice stands above the foot of the stack: one already showing glides up as a new one comes in under it
        // (and down as one goes), on the spring, as the website's do (layout="position").
        val ys = remember { HashMap<Long, Animatable<Float, androidx.compose.animation.core.AnimationVector1D>>() }
        if (list.isEmpty()) { ys.clear(); return }
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.BottomCenter) {
            androidx.compose.ui.layout.Layout(
                content = { for (item in list) androidx.compose.runtime.key(item.id) { Pill(item) } },
                modifier = Modifier.padding(horizontal = 16.dp).layout { m, cons ->
                    val p = m.measure(cons)
                    layout(p.width, p.height) { p.place(0, -(bottom + 12.dp.toPx()).roundToInt()) }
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
                        p.place((width - p.width) / 2, height - p.height - y.value.roundToInt())
                        under += p.height + gap
                    }
                }
            }
        }
    }

    @Composable
    private fun Pill(item: Item) {
        val c = P.colors
        // It rises in on the spring from 14 below at 96%; it leaves the way it came, quickly.
        val k = remember { Animatable(0f) }
        LaunchedEffect(item.leaving) {
            if (!item.leaving) {
                k.animateTo(1f, Motion.webSpring)
                kotlinx.coroutines.delay(item.ms)
                item.leaving = true
            } else {
                k.animateTo(0f, tween(Motion.Fast, easing = Motion.Ease))
                list.remove(item)
            }
        }
        val done = item.text == app.parley.android.data.t("common.copied")
        val shape = RoundedCornerShape(20.dp)
        Row(
            Modifier
                .graphicsLayer {
                    val v = k.value
                    alpha = v.coerceIn(0f, 1f)
                    translationY = (1f - v) * 14.dp.toPx()
                    val s = 0.96f + 0.04f * v
                    scaleX = s
                    scaleY = s
                }
                .widthIn(max = 420.dp)
                .dropShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 48.dp, spread = (-22).dp, color = Color.Black.copy(alpha = 0.45f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 22.dp)))
                .dropShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 2.dp, color = Color.Black.copy(alpha = 0.05f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
                .clip(shape)
                .background(c.surface)
                .border(1.dp, c.glassLine, shape)
                .semantics { liveRegion = androidx.compose.ui.semantics.LiveRegionMode.Polite }
                .padding(start = if (done) 8.dp else 16.dp, end = 6.dp, top = 6.dp, bottom = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (done) {
                DoneTick()
                Spacer(Modifier.width(6.dp))
            }
            Txt(item.text, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 19.25.sp), weight = FontWeight.Medium, modifier = Modifier.weight(1f, fill = false).padding(vertical = 4.dp))
            Box(
                Modifier.size(28.dp).clip(CircleShape).press(scaleTo = 0.92f) { dismiss(item.id) }
                    .semantics { contentDescription = app.parley.android.data.t("common.close"); role = androidx.compose.ui.semantics.Role.Button },
                contentAlignment = Alignment.Center,
            ) { app.parley.android.ui.icons.Icon(app.parley.android.ui.icons.Lucide.x, c.mutedForeground, size = 15.dp, stroke = 2f) }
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
            Modifier.size(22.dp).graphicsLayer { val s = 0.4f + 0.6f * disc.value; scaleX = s; scaleY = s; alpha = (disc.value / 0.3f).coerceIn(0f, 1f) },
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
    val scale by animateFloatAsState(if (pressed && enabled) 0.96f else 1f, androidx.compose.animation.core.tween(Motion.Base, easing = Motion.Ease), label = "btn")
    val danger = c.danger
    val ink = when {
        !enabled && (kind == ButtonKind.Metal || kind == ButtonKind.Destructive) -> c.foreground.copy(alpha = 0.4f)
        kind == ButtonKind.Metal -> c.metalText
        kind == ButtonKind.Danger || kind == ButtonKind.Destructive -> danger
        else -> c.foreground
    }
    val face = when {
        !enabled && (kind == ButtonKind.Metal || kind == ButtonKind.Destructive) -> Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.08f))
        kind == ButtonKind.Metal -> Modifier.metal(c, CircleShape)
        kind == ButtonKind.Glass -> Modifier.glass(c, CircleShape)
        kind == ButtonKind.Destructive -> Modifier.clip(CircleShape).background(danger.copy(alpha = if (pressed) 0.2f else 0.11f).compositeOver(c.card))
        kind == ButtonKind.Danger -> Modifier.clip(CircleShape).background(if (pressed) danger.copy(alpha = 0.1f) else Color.Transparent)
        else -> Modifier.clip(CircleShape).background(if (pressed) c.foreground.copy(alpha = 0.06f) else Color.Transparent)
    }
    Row(
        modifier
            .height(if (small) 36.dp else 44.dp)
            .graphicsLayer { scaleX = scale; scaleY = scale; alpha = if (!enabled && kind != ButtonKind.Metal && kind != ButtonKind.Destructive) 0.4f else 1f }
            .then(face)
            .clickable(enabled = enabled && !busy, interactionSource = source, indication = null, onClick = onClick)
            .semantics { role = Role.Button }
            .padding(horizontal = if (small) 16.dp else 20.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
    ) {
        if (busy) Spinner(ink, size = 16.dp)
        else {
            if (!iconAfter) icon?.let { app.parley.android.ui.icons.Icon(it, ink, size = if (small) 15.dp else 17.dp, stroke = 1.9f) }
            Txt(text, P.type.body.copy(fontSize = if (small) 14.sp else 15.sp, lineHeight = 20.sp), color = ink, weight = if (kind == ButtonKind.Destructive) FontWeight.SemiBold else FontWeight.Medium, maxLines = 1)
            if (iconAfter) icon?.let { app.parley.android.ui.icons.Icon(it, ink, size = 16.dp, stroke = 1.9f, modifier = Modifier.graphicsLayer { if (rtl) scaleX = -1f }) }
        }
    }
}

@Composable
fun DestructiveButton(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) = Button(text, modifier, ButtonKind.Destructive, onClick = onClick)
