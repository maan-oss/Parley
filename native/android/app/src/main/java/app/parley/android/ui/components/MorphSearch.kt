package app.parley.android.ui.components

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.lerp
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch

/**
 * A search that was a key in a bar (search-morph.tsx): the field stretches out of the ⋯ key across the bar, its glass one piece,
 * while the ⋯ blurs into a cross; closed, the field draws back into the key. `onStep` follows it, 0 to 1, for what steps aside;
 * `onLeave` comes as it starts back (what it found goes with it), `onClose` once it is there.
 */
@Composable
fun MorphSearch(value: String, onChange: (String) -> Unit, placeholder: String, closeLabel: String, modifier: Modifier = Modifier, onStep: (Float) -> Unit = {}, onLeave: () -> Unit = {}, onClose: () -> Unit, extra: @Composable RowScope.() -> Unit = {}) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val p = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    val focus = remember { FocusRequester() }
    val keys = LocalSoftwareKeyboardController.current
    LaunchedEffect(Unit) { snapshotFlow { p.value }.collect { onStep(it.coerceIn(0f, 1f)) } }
    LaunchedEffect(Unit) {
        launch { if (still) p.animateTo(1f, tween(140)) else p.animateTo(1f, Motion.springOf(0.36f, 0.14f)) }
        kotlinx.coroutines.delay(120)
        runCatching { focus.requestFocus() }
    }
    val leave = {
        keys?.hide()
        onLeave()
        scope.launch { if (still) p.animateTo(0f, tween(120)) else p.animateTo(0f, tween(260, easing = androidx.compose.animation.core.CubicBezierEasing(0.3f, 0.1f, 0.1f, 1f))); onStep(0f); onClose() }
        Unit
    }
    BackHandler { leave() }
    BoxWithConstraints(modifier.fillMaxWidth().height(44.dp)) {
        val m = p.value
        val k = m.coerceIn(0f, 1f)
        val wide = maxWidth - 52.dp
        // Beside the key once there is room for both; it comes out from behind it.
        Box(Modifier.align(Alignment.CenterEnd).padding(end = lerp(0.dp, 52.dp, (k / 0.3f).coerceAtMost(1f))).width(lerp(44.dp, wide, m).coerceIn(44.dp, wide + 4.dp)).height(44.dp)) {
            // The glass on its own under the words, so what it does as it stretches never touches them.
            // Close to the key it goes into it, rather than standing by it as a second one.
            Box(Modifier.matchParentSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (p.value / 0.22f).coerceIn(0f, 1f) }.liquidGlass(c, CircleShape))
            // Faded piece by piece: a layer made as a fade began was drawn empty for its first frame.
            Row(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = ((k - 0.15f) / 0.5f).coerceIn(0f, 1f) }.padding(start = 15.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Lucide.search, c.mutedForeground, size = 18.dp, stroke = 2f)
                Box(Modifier.padding(start = 9.dp).weight(1f), contentAlignment = Alignment.CenterStart) {
                    if (value.isEmpty()) Txt(placeholder, SEARCH_TYPE, color = c.mutedForeground, maxLines = 1)
                    BasicTextField(
                        value, onChange, singleLine = true, textStyle = SEARCH_TYPE.copy(color = c.foreground), cursorBrush = SolidColor(c.foreground),
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                        modifier = Modifier.fillMaxWidth().focusRequester(focus).semantics { contentDescription = placeholder },
                    )
                }
                extra()
            }
        }
        Box(
            Modifier.align(Alignment.CenterEnd).size(44.dp).semantics { contentDescription = closeLabel; role = Role.Button }.press { leave() }.liquidGlass(c, CircleShape),
            contentAlignment = Alignment.Center,
        ) {
            fun Modifier.soft(away: Float) = graphicsLayer {
                alpha = 1f - away
                val r = away * 5.dp.toPx()
                if (r > 0.3f && android.os.Build.VERSION.SDK_INT >= 31) renderEffect = BlurEffect(r, r)
                val s = 1f - 0.3f * away
                scaleX = s; scaleY = s
            }
            Icon(Lucide.ellipsis, c.foreground, Modifier.soft((k * 1.6f).coerceAtMost(1f)), size = 20.dp, stroke = 2f)
            Icon(Lucide.x, c.foreground, Modifier.soft(((1f - k) * 1.6f).coerceAtMost(1f)), size = 20.dp, stroke = 2f)
        }
    }
}
