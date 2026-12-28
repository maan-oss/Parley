package app.parley.android.ui.theme

import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.graphics.luminance

/**
 * A panel's shade inside a bubble (a poll's option, a link's card, a file's mark), told from the bubble whatever its colour. A wash of
 * the words' own colour does it on a pale bubble and a near-black one; on a strong colour with white words that wash all but
 * vanished, so there the panel is darker than the bubble instead, and the white words on it easier to read.
 */
fun shadeOn(bubble: Color, ink: Color, wash: Float): Color = when {
    ink.luminance() < 0.4f -> ink.copy(alpha = (wash * 1.3f).coerceAtMost(0.3f))
    bubble.luminance() > 0.045f -> Color.Black.copy(alpha = (wash * 2.1f).coerceAtMost(0.34f))
    else -> ink.copy(alpha = (wash * 1.45f).coerceAtMost(0.3f))
}

/** The same, inside the bubble whose words are this colour: yours where it is your bubbles' words' colour, else theirs. */
@Composable
fun shade(ink: Color, wash: Float): Color = P.colors.let { c -> shadeOn(if (ink == c.bubbleOutText) c.bubbleOut else c.bubbleIn, ink, wash) }

/** A colour that means something (a month's red), where it can be read on this ground; the words' own colour where it can't. */
fun readable(tone: Color, ground: Color, ink: Color): Color {
    fun ratio(a: Float, b: Float) = (maxOf(a, b) + 0.05f) / (minOf(a, b) + 0.05f)
    return if (ratio(tone.compositeOver(ground).luminance(), ground.luminance()) >= 3.4f) tone else ink
}
