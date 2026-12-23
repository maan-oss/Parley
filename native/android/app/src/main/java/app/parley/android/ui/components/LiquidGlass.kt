package app.parley.android.ui.components

import android.os.Build
import android.os.PowerManager
import androidx.compose.foundation.background
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.innerShadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.Palette
import com.kyant.backdrop.Backdrop
import com.kyant.backdrop.backdrops.LayerBackdrop
import com.kyant.backdrop.backdrops.layerBackdrop
import com.kyant.backdrop.backdrops.rememberLayerBackdrop
import com.kyant.backdrop.drawBackdrop
import com.kyant.backdrop.effects.blur
import com.kyant.backdrop.effects.colorControls
import com.kyant.backdrop.effects.lens

// Liquid glass, one material for everything that floats over what scrolls: a chat's keys and message box, the tab bar, a title's
// keys, a menu. What is behind is softened, a little brighter in colour, and bent inwards in the last 15 at its edge, where a thin
// light runs along the top. The page behind is marked with [glassSource], and what floats over it is put in [GlassOver]; a piece
// outside one (on a card, in a sheet) lies on flat ground, where glass shows nothing, and is drawn solid with the same rim.
//
// The numbers are globals.css --lg-*: a blur of 10, a rim of 15 that bends by up to a third of the corner.

internal val GLASS_BLUR = 10.dp
/** Behind what carries words of its own over a busy page (a menu): --lg-deep. */
internal val GLASS_DEEP = 20.dp
internal val GLASS_RIM = 15.dp
internal val GLASS_BEND = 22.dp

/** The page behind the glass drawn here, or null where there is none (or the phone can't, or is saving power). */
val LocalGlassSource = compositionLocalOf<Backdrop?> { null }

/** A page to float glass over, on its own ground; null on a phone that can't draw it or is saving power, where the glass is solid. */
@Composable
fun rememberGlassSource(ground: Color = Color.Transparent): LayerBackdrop? {
    val context = LocalContext.current
    val able = remember { Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && context.getSystemService(PowerManager::class.java)?.isPowerSaveMode != true }
    val source = rememberLayerBackdrop {
        if (ground.alpha > 0f) drawRect(ground)
        drawContent()
    }
    return if (able) source else null
}

/** Two pages one over the other (a chat's wallpaper, which keeps still, and its messages, which move), seen as one. */
@Composable
fun rememberGlassSources(under: LayerBackdrop?, over: LayerBackdrop?): Backdrop? =
    if (under == null || over == null) null else com.kyant.backdrop.backdrops.rememberCombinedBackdrop(under, over)

/** What the glass over it looks through to. Nothing drawn inside it may be that same glass. */
fun Modifier.glassSource(source: LayerBackdrop?): Modifier = if (source == null) this else this.layerBackdrop(source)

@Composable
fun GlassOver(source: Backdrop?, content: @Composable () -> Unit) = CompositionLocalProvider(LocalGlassSource provides source, content = content)

/** A menu's glass: frosted deeper, with more of its own colour, so its words read over anything. */
fun Modifier.menuGlass(c: Palette, shape: Shape, solid: Color = c.surface): Modifier = this.liquidGlass(c, shape, face = if (c.dark) 0.7f else 0.72f, solid = solid, deep = true)

/** The light along the top of a piece of glass and the breath of shade along its foot. */
fun Modifier.glassRim(c: Palette, shape: Shape): Modifier = this
    .innerShadow(shape, Shadow(radius = 1.dp, color = Color.White.copy(alpha = if (c.dark) 0.2f else 0.95f), offset = DpOffset(0.dp, 0.75.dp)))
    .innerShadow(shape, Shadow(radius = 6.dp, color = Color.White.copy(alpha = if (c.dark) 0.05f else 0.45f), offset = DpOffset(0.dp, 2.dp)))
    .innerShadow(shape, Shadow(radius = 1.dp, color = if (c.dark) Color.White.copy(alpha = 0.09f) else Color.Black.copy(alpha = 0.05f), offset = DpOffset(0.dp, (-0.75).dp)))

/** The short shadow close under a floating piece, and the hairline just outside its edge. */
private fun Modifier.glassLift(c: Palette, shape: Shape): Modifier = this
    .softShadow(shape, Shadow(radius = if (c.dark) 20.dp else 22.dp, spread = (-8).dp, color = Color.Black.copy(alpha = if (c.dark) 0.55f else 0.2f), offset = DpOffset(0.dp, 8.dp)))
    .softShadow(shape, Shadow(radius = 3.dp, color = Color.Black.copy(alpha = if (c.dark) 0.3f else 0.05f), offset = DpOffset(0.dp, 1.dp)))
    .softShadow(shape, Shadow(radius = 0.dp, spread = 0.5.dp, color = if (c.dark) Color.Black.copy(alpha = 0.4f) else Color.Black.copy(alpha = 0.07f)))

/**
 * A floating piece of glass. `face` is how much of its own colour it has (a menu, which carries words, has more), `solid` what it
 * is where it can't be seen through.
 */
fun Modifier.liquidGlass(c: Palette, shape: Shape, face: Float = if (c.dark) 0.52f else 0.6f, solid: Color = c.surface, lifted: Boolean = true, deep: Boolean = false): Modifier = composed {
    val source = LocalGlassSource.current
    val base = if (lifted) Modifier.glassLift(c, shape) else Modifier
    if (source == null) return@composed base.clip(shape).background(solid).glassRim(c, shape)
    base.drawBackdrop(
        backdrop = source,
        shape = { shape },
        effects = {
            colorControls(brightness = if (c.dark) 0f else 0.03f, saturation = 1.6f)
            blur((if (deep) GLASS_DEEP else GLASS_BLUR).toPx())
            lens(GLASS_RIM.toPx(), GLASS_BEND.toPx())
        },
        // The rim and the shadow are the app's own, the same on glass that is solid.
        highlight = null,
        shadow = null,
        onDrawSurface = { drawRect(c.surface.copy(alpha = face)) },
    ).clip(shape).glassRim(c, shape)
}

/** globals.css glass-clear: clear glass over a picture or a video (a play key, a photo's time): a breath of shade and the same rim. */
fun Modifier.clearGlass(shape: Shape): Modifier = this
    .clip(shape)
    .background(Color(0x59141414))
    .innerShadow(shape, Shadow(radius = 1.dp, color = Color.White.copy(alpha = 0.5f), offset = DpOffset(0.dp, 0.75.dp)))
    .innerShadow(shape, Shadow(radius = 1.dp, color = Color.White.copy(alpha = 0.26f), offset = DpOffset(0.dp, (-0.75).dp)))
