package app.parley.android.ui.components

import androidx.compose.foundation.layout.ime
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
        modifier.then(FoldShare { k.coerceIn(0f, 1f) }).then(if (show) Modifier else Modifier.clearAndSetSemantics { }).layout { m, c ->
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

/** How far open something that folds is, for the column it is in (FoldColumn). */
private class FoldShare(val of: () -> Float) : androidx.compose.ui.layout.ParentDataModifier {
    override fun androidx.compose.ui.unit.Density.modifyParentData(parentData: Any?): Any = this@FoldShare
}

/**
 * A column with the same [gap] between its parts, for one with something that folds in it: the gap before that opens and closes with
 * it. In an ordinary column the gap stood until the thing had gone, and then everything under it jumped up by it.
 */
@Composable
fun FoldColumn(modifier: Modifier = Modifier, gap: androidx.compose.ui.unit.Dp, content: @Composable () -> Unit) {
    androidx.compose.ui.layout.Layout(content, modifier) { ms, cons ->
        val loose = cons.copy(minHeight = 0)
        val ps = ms.map { it.measure(loose) }
        var y = 0
        val tops = IntArray(ps.size)
        for ((i, p) in ps.withIndex()) {
            if (i > 0) y += (gap.toPx() * ((ms[i].parentData as? FoldShare)?.of?.invoke() ?: 1f)).toInt()
            tops[i] = y
            y += p.height
        }
        val w = (ps.maxOfOrNull { it.width } ?: 0).coerceIn(cons.minWidth, cons.maxWidth)
        layout(w, y.coerceIn(cons.minHeight, cons.maxHeight)) { ps.forEachIndexed { i, p -> p.placeRelative(0, tops[i]) } }
    }
}

/** Whether the phone's keys are up. Only their coming and going draws again what asks, never each frame of their way. */
@Composable
fun keysAreUp(): Boolean {
    val ime = androidx.compose.foundation.layout.WindowInsets.ime
    val d = androidx.compose.ui.platform.LocalDensity.current
    val up by androidx.compose.runtime.remember(ime, d) { androidx.compose.runtime.derivedStateOf { ime.getBottom(d) > 0 } }
    return up
}
