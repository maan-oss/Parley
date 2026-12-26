package app.parley.android.ui.components

import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.clearAndSetSemantics
import app.parley.android.ui.theme.Motion

/**
 * How many are opening or closing right now. What holds one (a card, a drawer) is then exactly as tall as what is in it: easing its own
 * height as well, it ran behind, and cut its last rows off until it caught up.
 */
internal object FoldsNow {
    var n by androidx.compose.runtime.mutableIntStateOf(0)
    val any: Boolean get() = n > 0
}

/** A holder's own easing of its height, for changes that nothing else is moving. */
@Composable
internal fun Modifier.eases(spec: androidx.compose.animation.core.FiniteAnimationSpec<androidx.compose.ui.unit.IntSize>): Modifier =
    if (FoldsNow.any) this else this.then(Modifier.animateContentSize(spec))

/**
 * How everything in the app opens in place: More in a menu, a question in Help, a switch's own settings. Something that unfolds into the page and folds away again: its room opens as it fades in, and what is under it moves down with it.
 * Nothing of it is ever cut to its box, so a key's or a field's shadow is there, whole, from the first frame to the last.
 */
@Composable
fun Folds(show: Boolean, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val k by androidx.compose.animation.core.animateFloatAsState(
        if (show) 1f else 0f,
        if (app.parley.android.ui.theme.LocalReduceMotion.current) androidx.compose.animation.core.snap() else if (show) Motion.springOf(0.38f, 0.1f) else Motion.springOf(0.28f),
        label = "folds",
    )
    val there by androidx.compose.runtime.remember { androidx.compose.runtime.derivedStateOf { k > 0.004f } }
    val moving by androidx.compose.runtime.remember(show) { androidx.compose.runtime.derivedStateOf { k != if (show) 1f else 0f } }
    androidx.compose.runtime.DisposableEffect(moving) {
        if (moving) FoldsNow.n++
        onDispose { if (moving) FoldsNow.n-- }
    }
    if (!show && !there) return
    Box(
        modifier.then(if (show) Modifier else Modifier.clearAndSetSemantics { }).layout { m, c ->
            val p = m.measure(c)
            val v = k.coerceIn(0f, 1f)
            // A touch past its size and back, as a menu's glass goes, but never by more than a few points.
            val past = (p.height * (k - 1f)).coerceIn(0f, 5f * density)
            layout(p.width, (p.height * v + past).toInt()) {
                p.placeWithLayer(0, 0) {
                    compositingStrategy = CompositingStrategy.ModulateAlpha
                    // In only once there is room for it, out before the room has gone.
                    alpha = ((v - 0.35f) / 0.65f).coerceIn(0f, 1f)
                    translationY = -10f * density * (1f - v)
                    val z = 0.94f + 0.06f * v
                    scaleX = z; scaleY = z
                    transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0.5f, 0f)
                }
            }
        },
        contentAlignment = Alignment.TopStart,
    ) { content() }
}
