package app.parley.android.ui.components

import android.os.Build
import androidx.compose.foundation.background
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.draw.innerShadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.shadow.Shadow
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
import com.kyant.backdrop.effects.runtimeShaderEffect
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.geometry.isSpecified
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned

// Liquid glass, one material for everything that floats over what scrolls: a chat's keys and message box, the tab bar, a title's
// keys, a menu. How it looks is in GlassOptics.kt, how it moves in GlassMotion.kt, and one piece of it is GlassPiece.kt. The page
// behind is marked with [glassSource], and what floats over it is put in [GlassOver]; a piece outside one (on a card, in a sheet)
// lies on flat ground and is drawn with the colour the same glass has over that ground, the same edge and the same shadow.

/** The page behind the glass drawn here, or null where there is none (or the phone can't, or is saving power). */
val LocalGlassSource = compositionLocalOf<Backdrop?> { null }

/** A page to float glass over, on its own ground; null on a phone that can't draw it or with Parley's own Power saving on. The phone's battery saver leaves it: glass that turned to plain cream with it looked broken. */
@Composable
fun rememberGlassSource(ground: Color = Color.Transparent): LayerBackdrop? {
    val able = remember { Build.VERSION.SDK_INT >= Build.VERSION_CODES.S }
    val c = app.parley.android.ui.theme.P.colors
    val source = rememberLayerBackdrop {
        // The page's own colour is the page's own light with it (Ground.kt).
        if (ground == c.background) ground(c) else if (ground.alpha > 0f) drawRect(ground)
        drawContent()
    }
    return if (able && !app.parley.android.ui.theme.PowerSave.glass) source else null
}

/** Two pages one over the other (a chat's wallpaper, which keeps still, and its messages, which move), seen as one. */
@Composable
fun rememberGlassSources(under: LayerBackdrop?, over: LayerBackdrop?): Backdrop? =
    if (under == null || over == null) null else com.kyant.backdrop.backdrops.rememberCombinedBackdrop(under, over).also { GlassReading.join(it, under, over) }

/** What the glass over it looks through to. Nothing drawn inside it may be that same glass. */
fun Modifier.glassSource(source: LayerBackdrop?): Modifier = if (source == null) this else GlassReading.of(source).let { it.source = source; this.layerBackdrop(source).nestedScroll(it.scrolls).then(ReadingElement(it)) }

@Composable
fun GlassOver(source: Backdrop?, content: @Composable () -> Unit) = CompositionLocalProvider(LocalGlassSource provides source, LocalGlassFrost provides rememberGlassFrost(source), LocalSoftPage provides rememberSoftPage(source), content = content)

/** A menu's glass: the same material, floating higher (a wider shadow). It never turns dark over a dark page, as small pieces may. */
fun Modifier.menuGlass(c: Palette, shape: Shape, solid: Color = c.glassFace()): Modifier = this.liquidGlass(c, shape, solid = solid, deep = true)

/** The light along the edge of a piece of glass, for a surface that draws its own face. */
fun Modifier.glassRim(c: Palette, shape: Shape): Modifier = this.then(GlassRimElement(c.dark, shape))

private data class GlassRimElement(val dark: Boolean, val shape: Shape) : androidx.compose.ui.node.ModifierNodeElement<GlassRimNode>() {
    override fun create() = GlassRimNode(dark, shape)
    override fun update(node: GlassRimNode) { node.dark = dark; node.shape = shape }
    override fun androidx.compose.ui.platform.InspectorInfo.inspectableProperties() { name = "glassRim" }
}

private class GlassRimNode(var dark: Boolean, var shape: Shape) : Modifier.Node(), androidx.compose.ui.node.DrawModifierNode {
    private val edge = GlassEdge()
    override fun androidx.compose.ui.graphics.drawscope.ContentDrawScope.draw() {
        edge.fit(shape, size, layoutDirection, this, dark)
        drawContent()
        with(edge) { bevel() }
    }
}

/** Glass with words or icons on it over a chat: a dark message under it tints it and never muddies it. */
const val WORDS = 0.8f

/**
 * A floating piece of glass. `solid` is what it is where nothing scrolls under it (or the phone can't show it); `deep` a piece
 * that floats over the page (a menu, a popover). `face`: how far its face keeps to its own white or dark over what is behind it
 * (0 clear, 1 solid), for glass that carries words over a chat ([WORDS]). `still`: what it looks through to in place of the page, unblurred.
 */
fun Modifier.liquidGlass(c: Palette, shape: Shape, face: Float = WORDS, solid: Color = c.glassFace(), lifted: Boolean = true, deep: Boolean = false, tint: Color = Color.Transparent, still: Backdrop? = null): Modifier = composed {
    @Suppress("NAME_SHADOWING") val shape = shape.continuous()
    val source = still ?: LocalGlassSource.current
    // In a bar that turns light or dark with what is behind it, how dark the glass is now (else it is as the page is).
    val tone = LocalGlassTone.current.takeIf { !deep }
    val touch = remember { GlassTouch() }
    if (source == null) return@composed this.then(GlassPieceElement(c, shape, Face.Flat, if (tint.alpha > 0f) tint.compositeOver(solid) else solid, lifted, deep, true, touch)).clip(shape)
    val shaded = lensAble
    // One frost for all the glass over a page (GlassFrost.kt). What floats over everything, and has a thicker one, makes its own.
    val frost = LocalGlassFrost.current.takeIf { !deep && still == null && it?.source === source }
    val piece = remember { Any() }
    val density = androidx.compose.ui.platform.LocalDensity.current.density
    androidx.compose.runtime.DisposableEffect(frost) { onDispose { frost?.drop(piece, density); GlassLoad.own.remove(piece) } }
    val behind = remember(frost, source) { frost?.Behind(piece) ?: source }
    val base = this.onGloballyPositioned { if (frost != null) frost.place(piece, it, density) else if (still == null && it.isAttached) GlassLoad.own[piece] = it.boundsInWindow() }
        .then(GlassPieceElement(c, shape, Face.None, Color.Transparent, lifted, deep, true, touch))
    val edge = remember { GlassEdge() }
    base.drawBackdrop(
        backdrop = behind,
        shape = { shape },
        effects = effects@{
            // What moves it is read first, laid out or not: only what is read here redraws it when it changes.
            val lit = touch.light
            val night = tone?.mix?.value ?: if (c.dark) 1f else 0f
            // Attached before it was laid out: there is nothing to light yet.
            if (!size.isSpecified || size.width <= 0f || size.height <= 0f) return@effects
            val short = size.minDimension / density
            if (shaded) {
                // Over what keeps still and is soft already (a wallpaper) nothing is blurred again: there may be many of these, and they scroll.
                if (frost == null && still == null) blur(blurRadius((if (deep) FROST_WORDS else FROST) * density))
                // Room for the light that spills in from outside the edge.
                val reach = SPILL
                padding = maxOf(padding, reach * density)
                edge.fit(shape, size, layoutDirection, this, c.dark)
                val r = edge.radii
                val pad = padding
                runtimeShaderEffect("parley-glass", GLASS_AGSL, "content") {
                    setFloatUniform("offset", -pad, -pad)
                    setFloatUniform("size", size.width / density, size.height / density)
                    setFloatUniform("radii", r[0] / density, r[1] / density, r[2] / density, r[3] / density)
                    setFloatUniform("px", density)
                    setFloatUniform("smoothing", if (shape is ContinuousShape) 1f else 0f)
                    setFloatUniform("dark", night)
                    setFloatUniform("optics", minOf(20f, short * 0.25f), minOf(1f, 120f / short), 0f, 0f)
                    val l = faceTone(false); val k = faceTone(true)
                    fun mid(i: Int) = l[i] + (k[i] - l[i]) * night
                    setFloatUniform("tone", mid(0) + (if (short <= 50f) 0.045f * night else 0f), mid(1), mid(2), mid(3))
                    setFloatUniform("lights", 0.03f * (1f - night), 0.045f * (1f - night), lit)
                    setFloatUniform("paper", PAPER * (1f - night))
                    veilOf(c.dark).let { v -> setFloatUniform("veil", v[0], if (deep) maxOf(v[1], if (face > WORDS) face else 0f) else face) }
                    setFloatUniform("reach", reach)
                    setFloatUniform("tint", tint.red, tint.green, tint.blue, tint.alpha)
                    setFloatUniform("ground", c.background.red, c.background.green, c.background.blue, 1f)
                }
            } else {
                // Android 12: the same face as near as a colour matrix and a wash can take it, without the bend.
                colorControls(saturation = 1.9f)
                if (frost == null && still == null) blur(blurRadius(FROST * density))
            }
        },
        // The edge and the shadow are the piece's own, the same on glass that is solid.
        highlight = null,
        shadow = null,
        onDrawSurface = {
            if (!shaded) {
                drawRect(if (c.dark) Color(0x803C3C3C) else Color(0x8CFFFFFF))
                if (tint.alpha > 0f) drawRect(tint)
                edge.fit(shape, size, layoutDirection, this, c.dark)
                with(edge) { bevel() }
            }
        },
    )
}

/** Glass of two bodies that melt into each other, drawn over this whole area (a menu coming out of its key). Android 13 and up. */
internal fun Modifier.meltingGlass(c: Palette, source: Backdrop, veil: Float, frame: () -> MenuMorph.Frame, origin: () -> androidx.compose.ui.geometry.Offset): Modifier = this.softened(source, FROST_WORDS) { behind, soft -> drawBackdrop(
    backdrop = behind,
    shape = { androidx.compose.ui.graphics.RectangleShape },
    effects = effects@{
        val f = frame()
        if (!size.isSpecified || size.width <= 0f || size.height <= 0f) return@effects
        if (!soft) blur(blurRadius((FROST + (FROST_WORDS - FROST) * f.thick) * density))
        val pad = padding
        val o = origin()
        fun dp(v: Float) = v / density
        val short = minOf(f.panel.width, f.panel.height) / density
        runtimeShaderEffect("parley-melt", MELT_AGSL, "content") {
            setFloatUniform("offset", -pad, -pad)
            setFloatUniform("size", dp(size.width), dp(size.height))
            setFloatUniform("radii", 0f, 0f, 0f, 0f)
            setFloatUniform("px", density)
            setFloatUniform("dark", if (c.dark) 1f else 0f)
            setFloatUniform("optics", minOf(20f, maxOf(short, 44f) * 0.25f), minOf(1f, 120f / maxOf(1f, short)), 0f, 0f)
            val t = menuTone(c.dark)
            setFloatUniform("tone", t[0], t[1], t[2], t[3])
            setFloatUniform("lights", if (c.dark) 0f else 0.03f, if (c.dark) 0f else 0.045f, 0f)
            setFloatUniform("paper", 0f)
            veilOf(c.dark).let { v -> setFloatUniform("veil", if (c.dark) v[0] else 1f, veil * f.thick) }
            setFloatUniform("reach", 40f)
            setFloatUniform("tint", 0f, 0f, 0f, 0f)
            setFloatUniform("ground", c.background.red, c.background.green, c.background.blue, 1f)
            setFloatUniform("bodyA", dp(f.panel.center.x - o.x), dp(f.panel.center.y - o.y), dp(f.panel.width / 2f), dp(f.panel.height / 2f))
            setFloatUniform("bodyB", dp(f.key.center.x - o.x), dp(f.key.center.y - o.y), if (f.keyScale > 0.01f) dp(f.key.width / 2f) else 0f, dp(f.key.height / 2f))
            setFloatUniform("corners", dp(f.corner), 999f)
            setFloatUniform("melt", dp(f.merge))
            setFloatUniform("shadow", if (c.dark) 0.36f else 0.17f)
            setFloatUniform("seen0", f.alpha)
        }
    },
    highlight = null,
    shadow = null,
) }

/** With the page behind already blurred by [sigma] and kept ([SoftPage]), where there is one; else the page itself, to be blurred by what draws it. */
private fun Modifier.softened(source: Backdrop, sigma: Float, then: Modifier.(Backdrop, Boolean) -> Modifier): Modifier = composed {
    val page = LocalSoftPage.current?.takeIf { it.source === source }
    val seen = remember(page, sigma) { page?.Seen(sigma) }
    this.then(seen ?: source, seen != null)
}

/** [meltingGlass], or, where nothing behind can be bent, the same shapes in solid glass with its edge and shadow. */
// veil: how far its face hides what is behind it (a calendar full of small figures hides more than a menu).
internal fun Modifier.meltingOrSolid(c: Palette, source: Backdrop?, veil: Float, frame: () -> MenuMorph.Frame, origin: () -> androidx.compose.ui.geometry.Offset): Modifier =
    if (source != null) this.meltingGlass(c, source, veil, frame, origin) else this.drawBehind {
        val f = frame()
        if (f.alpha <= 0f || f.panel.isEmpty) return@drawBehind
        val o = origin()
        val face = c.glassFace().compositeOver(c.background).let { if (c.dark) it else androidx.compose.ui.graphics.lerp(it, Color.Black, 0.05f) }
        drawIntoCanvas {
            val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG)
            fun round(r: androidx.compose.ui.geometry.Rect, by: Float) = it.nativeCanvas.drawRoundRect(r.left - o.x, r.top - o.y, r.right - o.x, r.bottom - o.y, by, by, paint)
            paint.color = face.copy(alpha = f.alpha).toArgb()
            paint.setShadowLayer(19.dp.toPx(), 0f, 7.dp.toPx(), Color.Black.copy(alpha = (if (c.dark) 0.29f else 0.14f) * f.alpha).toArgb())
            round(f.panel, f.corner)
            if (!f.key.isEmpty) { paint.clearShadowLayer(); round(f.key, f.key.width / 2f) }
            paint.clearShadowLayer()
            paint.style = android.graphics.Paint.Style.STROKE
            paint.strokeWidth = 0.75.dp.toPx()
            paint.color = c.foreground.copy(alpha = 0.09f * f.alpha).toArgb()
            round(f.panel, f.corner)
        }
    }

/** The page behind, frosted and washed with [wash], with no edge, light or shadow: a drawer's ground. */
fun Modifier.frosted(source: Backdrop, wash: Color, shape: Shape = androidx.compose.ui.graphics.RectangleShape): Modifier = this.softened(source, FROST_WORDS) { behind, soft -> drawBackdrop(
    backdrop = behind,
    shape = { shape },
    effects = { if (!soft && size.isSpecified && size.width > 0f && size.height > 0f) blur(blurRadius(FROST_WORDS * density)) },
    highlight = null,
    shadow = null,
    onDrawSurface = { drawRect(wash) },
) }

/** The page behind out of focus and a little dimmed, for what is held up over it; where nothing behind can be blurred, a thick shade. */
internal fun Modifier.outOfFocus(source: Backdrop?, c: Palette): Modifier {
    val wash = if (c.dark) Color.Black.copy(alpha = 0.42f) else Color(0xFF8E8A82).copy(alpha = 0.2f)
    if (source == null) return this.background(if (c.dark) Color.Black.copy(alpha = 0.72f) else Color(0xFF6E6A62).copy(alpha = 0.55f))
    return this.softened(source, 22f) { behind, soft -> drawBackdrop(
        backdrop = behind,
        shape = { androidx.compose.ui.graphics.RectangleShape },
        effects = { if (!soft && size.isSpecified && size.width > 0f && size.height > 0f) blur(blurRadius(22f * density)) },
        highlight = null,
        shadow = null,
        onDrawSurface = { drawRect(wash) },
    ) }
}

/** globals.css glass-clear: clear glass over a picture or a video (a play key, a photo's time): a breath of shade and the same rim. */
fun Modifier.clearGlass(shape: Shape): Modifier = this
    .clip(shape)
    .background(Color(0x59141414))
    .innerShadow(shape, Shadow(radius = 1.dp, color = Color.White.copy(alpha = 0.5f), offset = DpOffset(0.dp, 0.75.dp)))
    .innerShadow(shape, Shadow(radius = 1.dp, color = Color.White.copy(alpha = 0.26f), offset = DpOffset(0.dp, (-0.75).dp)))
