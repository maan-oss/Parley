package app.parley.android.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.innerShadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.Palette

// The app's two finishes, glass and ink, for what lies on a page, a card or a sheet. They are the same piece (GlassPiece.kt) that
// floats over a list (LiquidGlass.kt), in the colour that glass has over the page, so one is not told from the other.

/** Glass on flat ground: a card, a chip, a raised control. `shadow` false for a piece that lies in another. */
@Suppress("UNUSED_PARAMETER")
fun Modifier.glass(c: Palette, shape: Shape, floating: Boolean = false, shadow: Boolean = true): Modifier =
    shape.continuous().let { s -> this.then(GlassPieceElement(c, s, Face.Flat, c.glassFace(), shadow, false, true, null)).clip(s) }

/** A field (a search box, a text box): the glass's colour, solid, with its line and no shadow. */
fun Modifier.field(c: Palette, shape: Shape): Modifier = this.clip(shape).background(c.field).then(if (c.plainDark) Modifier else Modifier.border(1.dp, c.glassLine, shape))

/** Ink glass: the fill of the chosen and the main control, glass tinted with the app's own colour. */
fun Modifier.metal(c: Palette, shape: Shape, lifted: Boolean = true): Modifier =
    shape.continuous().let { s -> this.then(GlassPieceElement(c, s, Face.Ink, Color.Transparent, lifted, false, true, null)).clip(s) }

/** The soft top-half sheen over a coloured avatar (a white wash fading out by the middle). */
fun sheen(): Brush = Brush.verticalGradient(0f to Color.White.copy(alpha = 0.35f), 0.5f to Color.Transparent, startY = 0f)


/** What stands over a chat, on its own: the same glass. */
fun Modifier.crisp(c: Palette, shape: Shape): Modifier = this.liquidGlass(c, shape)

/** A computer menu's and a panel's face. */
fun Modifier.menuSurface(c: Palette, shape: Shape): Modifier = this.liquidGlass(c, shape, deep = true)
