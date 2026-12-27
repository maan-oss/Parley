package app.parley.android.ui.components

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.Palette

// The page itself. Glass over one flat colour is only a paler colour; the page has light on it instead: three wide, soft pools
// of the page's own warmth, and the app's own colour (its Plus theme) in the last. Nothing on it is an edge or a
// shape. Cards, fields and keys are clear enough to take it on, so each is a little different from the next, as real glass is.

private class Pool(val x: Float, val y: Float, val r: Float, val colour: Color)

private fun pools(c: Palette): List<Pool> {
    // The app's colour where it has one: the plain ink of the standard look has no hue to give.
    val m = c.metalMid
    val hued = maxOf(m.red, m.green, m.blue) - minOf(m.red, m.green, m.blue) > 0.14f
    // One family, the page's own warmth, lighter and deeper: a card is the same colour wherever on the page it lies.
    return if (c.dark) listOf(
        Pool(0.05f, 0.00f, 0.90f, Color(0xFF3A3834).copy(alpha = 0.26f)),
        Pool(1.02f, 0.46f, 0.80f, Color(0xFF33312E).copy(alpha = 0.24f)),
        Pool(0.12f, 1.00f, 0.90f, if (hued) m.copy(alpha = 0.12f) else Color(0xFF353330).copy(alpha = 0.22f)),
    ) else listOf(
        Pool(0.02f, 0.00f, 0.90f, Color(0xFFFFE7C6).copy(alpha = 0.42f)),
        Pool(1.05f, 0.44f, 0.85f, Color(0xFFFFFFFF).copy(alpha = 0.34f)),
        Pool(0.10f, 1.02f, 0.90f, if (hued) m.copy(alpha = 0.10f) else Color(0xFFF1DFC8).copy(alpha = 0.40f)),
    )
}

private class Lit(val c: Palette, val size: Size, val brushes: List<Brush>)
private val kept = ArrayDeque<Lit>()

/** The page's own ground, as large as what it is drawn in. */
internal fun DrawScope.ground(c: Palette) {
    drawRect(c.background)
    if (c.contrasted || size.width < 1f || size.height < 1f || c.seeThrough) return
    val lit = kept.firstOrNull { it.c == c && it.size == size } ?: Lit(c, size, pools(c).map { p ->
        val far = maxOf(size.width, size.height * 0.72f) * p.r
        // Eased, so where a pool ends is nowhere to be seen.
        val stops = Array(9) { i -> val t = i / 8f; val k = 1f - t; t to p.colour.copy(alpha = p.colour.alpha * k * k * (3 - 2 * k)) }
        Brush.radialGradient(*stops, center = Offset(size.width * p.x, size.height * p.y), radius = far)
    }).also { kept.addFirst(it); while (kept.size > 6) kept.removeLast() }
    for (b in lit.brushes) drawRect(b)
}

/** A page's background. */
fun Modifier.ground(c: Palette): Modifier = composed { if (LocalGrounded.current) Modifier else Modifier.drawBehind { ground(c) } }

/** What holds this page has drawn its ground already, wider than the page is (beside the tabs' strip). */
val LocalGrounded = androidx.compose.runtime.staticCompositionLocalOf { false }
