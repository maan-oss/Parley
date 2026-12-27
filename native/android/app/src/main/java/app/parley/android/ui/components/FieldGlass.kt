package app.parley.android.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusEvent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.Palette
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

// Every place in the app that words are typed into, but for the ones that are the thing itself (a plan's name on its cover, the
// words on an update). There is one: a pill of the same glass as the keys. What is written on one line is a pill; what may run on
// (feedback, a note, a description) is the same glass with room to write in, its corners as round as a pill's ends.

/** A pill's own height: with a name that rises in it, and without. */
val FIELD_NAMED = 58.dp
val FIELD_PLAIN = 50.dp
/** What may run on to more lines: a pill while it is one, a rounded pane after. */
val FIELD_ROUND = RoundedCornerShape(28.dp)

/**
 * The glass of a field. Given the cursor it wakes: a little larger, a little brighter; no line is drawn round it. Let go, it settles.
 * [wrong] turns the edge red. [many] is for one with room for more than a line.
 */
fun Modifier.fieldGlass(c: Palette, many: Boolean = false, wrong: Boolean = false, lit: Boolean? = null): Modifier = composed {
    var inside by remember { mutableStateOf(false) }
    val on = lit ?: inside
    val still = LocalReduceMotion.current
    val k by animateFloatAsState(if (on) 1f else 0f, if (still) tween(1) else Motion.springOf(0.34f, 0.18f), label = "field")
    val edge by animateColorAsState(if (wrong) c.danger else c.foreground, tween(200), label = "edge")
    val red by animateFloatAsState(if (wrong) 1f else 0f, tween(200), label = "wrong")
    this.onFocusEvent { inside = it.hasFocus }
        // A pill is wide: the same few pixels at each end, whatever its width.
        .graphicsLayer { if (!still && size.width > 0f) { val by = 3.dp.toPx() * k; scaleX = 1f + by / size.width; scaleY = 1f + by * 0.5f / size.height } }
        .glass(c, if (many) FIELD_ROUND else CircleShape)
        .drawBehind {
            val r = if (many) minOf(28.dp.toPx(), size.height / 2f) else size.height / 2f
            val lift = k.coerceIn(0f, 1f)
            if (lift > 0f) drawRoundRect((if (c.dark) Color.White else Color.White).copy(alpha = (if (c.dark) 0.06f else 0.5f) * lift), cornerRadius = CornerRadius(r))
            // Only what is wrong has an edge, or, in high contrast, the one being typed in.
            val a = maxOf(if (c.contrasted) lift * 0.8f else 0f, red * 0.8f)
            if (a > 0f) { val s = 1.25.dp.toPx(); drawRoundRect(edge.copy(alpha = a), Offset(s / 2, s / 2), Size(size.width - s, size.height - s), CornerRadius(r - s / 2), style = Stroke(s)) }
        }
}

/**
 * A field that says what it is for. Its name lies where the words go, and as the cursor comes in it draws up, small, to the top of
 * the pill and stays there, so it is still known what a field is once it is filled. [hint] is an example, shown under the risen
 * name until something is typed.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun NamedField(
    value: String,
    onChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier,
    height: Dp = FIELD_NAMED,
    big: Boolean = false,
    password: Boolean = false,
    keyboard: KeyboardType = KeyboardType.Text,
    ime: ImeAction = ImeAction.Next,
    onDone: () -> Unit = {},
    lines: Int = 1,
    capitalize: Boolean = false,
    grows: Boolean = false,
    prefix: String? = null,
    hint: String = "",
    icon: LineIcon? = null,
    wrong: Boolean = false,
    enabled: Boolean = true,
    focus: FocusRequester? = null,
    count: String? = null,
    mono: Boolean = false,
    trailing: (@Composable () -> Unit)? = null,
) {
    val c = P.colors
    val many = lines > 1 || grows
    var focused by remember { mutableStateOf(false) }
    var shown by remember { mutableStateOf(false) }
    // Tapped, the field is brought into view once the keys are up: in a drawer they come after the tap and shrink the room.
    val seen = remember { BringIntoViewRequester() }
    val scope = rememberCoroutineScope()
    val ease = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)
    val up by animateFloatAsState(if (focused || value.isNotEmpty()) 1f else 0f, if (LocalReduceMotion.current) tween(1) else tween(280, easing = ease), label = "name")
    val ink by animateColorAsState(if (wrong) c.danger else if (focused) c.foreground.copy(alpha = 0.78f) else c.mutedForeground, tween(240), label = "ink")
    val size = if (big) 19f else 16f
    val side = 22.dp
    Box(
        modifier.fillMaxWidth().bringIntoViewRequester(seen).then(if (many) Modifier.heightIn(min = maxOf(height, FIELD_NAMED)) else Modifier.height(height))
            .graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = if (enabled) 1f else 0.6f }.fieldGlass(c, many, wrong),
    ) {
        val lead = if (icon != null) side + 28.dp else side
        if (icon != null) Icon(icon, c.mutedForeground, Modifier.align(if (many) Alignment.TopStart else Alignment.CenterStart).padding(start = side - 2.dp, top = if (many) 20.dp else 0.dp), size = 19.dp, stroke = 1.8f)
        Txt(
            label, P.type.body.copy(fontSize = size.sp, lineHeight = (size * 1.25f).sp), color = ink, maxLines = 1,
            modifier = Modifier.align(Alignment.TopStart).padding(start = lead, end = side + if (trailing != null || password) 30.dp else 0.dp)
                .graphicsLayer {
                    val s = 1f - (if (big) 0.36f else 0.28f) * up
                    scaleX = s; scaleY = s
                    transformOrigin = TransformOrigin(0f, 0.5f)
                    // At rest in the middle (of the first line, where there are more); risen, its middle 17 from the top.
                    val rest = (if (many) FIELD_NAMED else height).toPx() / 2f
                    translationY = rest + (17.dp.toPx() - rest) * up - this.size.height / 2f
                },
        )
        Row(
            Modifier.align(if (many) Alignment.TopStart else Alignment.CenterStart).fillMaxWidth()
                .padding(start = lead, end = if (trailing != null || password) 14.dp else side, top = if (label.isEmpty()) (if (many) 18.dp else 0.dp) else if (many) 27.dp else 15.dp, bottom = if (many) 14.dp else 0.dp),
            verticalAlignment = if (many) Alignment.Top else Alignment.CenterVertically,
        ) {
            val style = P.type.body.copy(
                fontSize = size.sp, lineHeight = (size * 1.4f).sp, fontWeight = if (big) FontWeight.Medium else FontWeight.Normal, letterSpacing = if (big) (-0.2).sp else 0.sp, color = c.foreground,
                fontFamily = if (mono) androidx.compose.ui.text.font.FontFamily.Monospace else P.type.body.fontFamily,
            )
            val soft = Modifier.graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = ((up - 0.4f) / 0.6f).coerceIn(0f, 1f) }
            // A username's "@": in front of what is typed, once the name is out of its way.
            if (prefix != null && up > 0.01f) Txt(prefix, style, color = c.mutedForeground, modifier = soft.padding(end = 1.dp))
            Box(Modifier.weight(1f)) {
                if (value.isEmpty() && hint.isNotEmpty() && focused) Txt(hint, style, color = c.mutedForeground.copy(alpha = 0.7f), maxLines = if (many) 3 else 1, modifier = soft)
                BasicTextField(
                    value, onChange, enabled = enabled, singleLine = !many, minLines = if (many) lines else 1, textStyle = style, cursorBrush = SolidColor(c.foreground),
                    visualTransformation = if (password && !shown) PasswordVisualTransformation() else VisualTransformation.None,
                    keyboardOptions = KeyboardOptions(
                        capitalization = if (capitalize) KeyboardCapitalization.Sentences else KeyboardCapitalization.None,
                        keyboardType = if (password) KeyboardType.Password else keyboard, imeAction = if (many) ImeAction.Default else ime, autoCorrectEnabled = capitalize,
                    ),
                    keyboardActions = KeyboardActions(onDone = { onDone() }, onGo = { onDone() }),
                    modifier = Modifier.fillMaxWidth().then(if (focus != null) Modifier.focusRequester(focus) else Modifier).semantics { contentDescription = label }.onFocusEvent { f ->
                        if (f.isFocused && !focused) scope.launch { repeat(3) { delay(160); runCatching { seen.bringIntoView() } } }
                        focused = f.isFocused
                    },
                )
            }
            // The eye and a key of its own stand in the pill's middle, not on the words' line.
            if (password) Box(
                Modifier.graphicsLayer { translationY = if (label.isEmpty()) 0f else -7.5.dp.toPx() }.size(36.dp).semantics { contentDescription = if (shown) t("auth.field.hidePassword") else t("auth.field.showPassword") }.press { shown = !shown },
                contentAlignment = Alignment.Center,
            ) { Icon(if (shown) Lucide.eye else Lucide.eyeOff, c.mutedForeground, size = 20.dp) }
            if (trailing != null) Box(if (many) Modifier else Modifier.graphicsLayer { translationY = if (label.isEmpty()) 0f else -7.5.dp.toPx() }) { trailing() }
        }
        if (count != null && (focused || value.isNotEmpty())) Txt(count, P.type.caption.copy(fontSize = 11.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, modifier = Modifier.align(Alignment.TopEnd).padding(top = 10.dp, end = side))
    }
}
