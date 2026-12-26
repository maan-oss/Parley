package app.parley.android.ui.components

import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.clearAndSetSemantics
import app.parley.android.ui.theme.Motion

/**
 * Something that unfolds into the page and folds away again: its room opens as it fades in, and what is under it moves down with it.
 * Nothing of it is ever cut to its box, so a key's or a field's shadow is there, whole, from the first frame to the last.
 */
@Composable
fun Folds(show: Boolean, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val k by androidx.compose.animation.core.animateFloatAsState(if (show) 1f else 0f, Motion.springOf(0.32f), label = "folds")
    val there by androidx.compose.runtime.remember { androidx.compose.runtime.derivedStateOf { k > 0.004f } }
    if (!show && !there) return
    Box(
        modifier.then(if (show) Modifier else Modifier.clearAndSetSemantics { }).layout { m, c ->
            val p = m.measure(c)
            val v = k.coerceIn(0f, 1f)
            layout(p.width, (p.height * v).toInt()) {
                p.placeWithLayer(0, 0) {
                    compositingStrategy = CompositingStrategy.ModulateAlpha
                    // In only once there is room for it, out before the room has gone.
                    alpha = ((v - 0.35f) / 0.65f).coerceIn(0f, 1f)
                    translationY = -10f * density * (1f - v)
                }
            }
        },
        contentAlignment = Alignment.TopStart,
    ) { content() }
}
