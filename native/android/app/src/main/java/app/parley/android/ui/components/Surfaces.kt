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

// The website's two finishes (app/globals.css @utility glass and @utility metal), drawn the same way here, so a card, a chip or a
// button looks as it does there: CSS box shadows become drop and inner shadows of the same blur, spread and offset.

/**
 * Glass: the face of a card, a chip or a raised control, a fine line round it and a soft shadow under it
 * (0 1px 2px rgb(0 0 0 / .05), 0 18px 40px -20px --glass-shadow). In a list it is solid (--field), as the website draws it
 * there; `floating` is the see-through glass of something over the content (the tab bar), which the caller blurs behind.
 */
fun Modifier.glass(c: Palette, shape: Shape, floating: Boolean = false, shadow: Boolean = true): Modifier =
    (if (shadow) this
        .softShadow(shape, Shadow(radius = 2.dp, color = Color.Black.copy(alpha = 0.05f), offset = DpOffset(0.dp, 1.dp)))
        .softShadow(shape, Shadow(radius = 40.dp, spread = (-20).dp, color = c.glassShadow, offset = DpOffset(0.dp, 18.dp)))
    else this)
        .clip(shape)
        .background(if (floating) c.glass else c.field)
        .border(1.dp, c.glassLine, shape)

/** A field (a search box, a text box): the glass's colour, solid, with its line and no shadow. */
fun Modifier.field(c: Palette, shape: Shape): Modifier = this.clip(shape).background(c.field).border(1.dp, c.glassLine, shape)

/**
 * Metal: the glossy fill of the active and primary controls, ink from a lit top to a deep bottom with a bevel
 * (inset 0 1px 0 rgb(255 255 255 / .3), inset 0 -1px 0 rgb(0 0 0 / .3), 0 2px 6px -3px rgb(0 0 0 / .16)).
 */
fun Modifier.metal(c: Palette, shape: Shape, lifted: Boolean = true): Modifier =
    // A short shadow close under it, not a long dark glow: at the foot of a page that glow spread over the phone's gesture bar.
    (if (lifted) this.softShadow(shape, Shadow(radius = 6.dp, spread = (-3).dp, color = Color.Black.copy(alpha = if (c.dark) 0.35f else 0.16f), offset = DpOffset(0.dp, 2.dp))) else this)
        .clip(shape)
        .background(Brush.verticalGradient(0f to c.metalTop, 0.55f to c.metalMid, 1f to c.metalBottom))
        .innerShadow(shape, Shadow(radius = 0.dp, color = Color.White.copy(alpha = 0.3f), offset = DpOffset(0.dp, 1.dp)))
        .innerShadow(shape, Shadow(radius = 0.dp, color = Color.Black.copy(alpha = 0.3f), offset = DpOffset(0.dp, (-1).dp)))

/** The soft top-half sheen over a coloured avatar (a white wash fading out by the middle). */
fun sheen(): Brush = Brush.verticalGradient(0f to Color.White.copy(alpha = 0.35f), 0.5f to Color.Transparent, startY = 0f)


/**
 * crisp-face (globals.css): what stands over the chat and a held thing's card: a solid face, a hairline edge and a short shadow
 * close under it (0 0 0 .5px black .08, 0 1px 2px black .06, 0 6px 14px -8px black .22; at night a white hairline and deeper
 * shadows).
 */
fun Modifier.crisp(c: Palette, shape: Shape): Modifier = this
    .softShadow(shape, Shadow(radius = if (c.dark) 18.dp else 14.dp, spread = (-8).dp, color = Color.Black.copy(alpha = if (c.dark) 0.55f else 0.22f), offset = DpOffset(0.dp, if (c.dark) 8.dp else 6.dp)))
    .softShadow(shape, Shadow(radius = 2.dp, color = Color.Black.copy(alpha = if (c.dark) 0.35f else 0.06f), offset = DpOffset(0.dp, 1.dp)))
    .softShadow(shape, Shadow(radius = 0.dp, spread = 0.5.dp, color = if (c.dark) Color.White.copy(alpha = 0.08f) else Color.Black.copy(alpha = 0.08f)))
    .clip(shape)
    .background(c.surface)

/** menu-surface: a sheet's and a computer menu's face (the surface, a glass line, a long soft shadow). */
fun Modifier.menuSurface(c: Palette, shape: Shape): Modifier = this
    .softShadow(shape, Shadow(radius = 2.dp, color = Color.Black.copy(alpha = 0.05f), offset = DpOffset(0.dp, 1.dp)))
    .softShadow(shape, Shadow(radius = 48.dp, spread = (-22).dp, color = Color.Black.copy(alpha = 0.45f), offset = DpOffset(0.dp, 22.dp)))
    .clip(shape)
    .background(c.surface)
    .border(1.dp, c.glassLine, shape)
