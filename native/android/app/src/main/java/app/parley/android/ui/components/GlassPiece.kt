package app.parley.android.ui.components

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.graphics.drawscope.ContentDrawScope
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.input.pointer.PointerEvent
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.node.CompositionLocalConsumerModifierNode
import androidx.compose.ui.node.DelegatableNode
import androidx.compose.ui.node.DrawModifierNode
import androidx.compose.ui.node.ModifierNodeElement
import androidx.compose.ui.node.PointerInputModifierNode
import androidx.compose.ui.node.TraversableNode
import androidx.compose.ui.node.TraversableNode.Companion.TraverseDescendantsAction
import androidx.compose.ui.node.currentValueOf
import androidx.compose.ui.node.findNearestAncestor
import androidx.compose.ui.node.invalidateDraw
import androidx.compose.ui.node.requireLayoutCoordinates
import androidx.compose.ui.node.traverseDescendants
import androidx.compose.ui.platform.InspectorInfo
import androidx.compose.ui.unit.IntSize
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Palette
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlin.math.abs

// One piece of glass (or of ink glass: a tinted one): its shadow, the hairline round it, its face where it lies on a flat ground,
// the light on its edge, and how it answers a finger. Every glass surface in the app is this node, so a key, a chip, a pill and a
// menu are cut from the same sheet and press the same way: whatever is clicked looks for the piece it is ([pieceUnder]) and that
// piece swells, leans after the finger and lights up, in place of the plain shrink a row has.

/** What [GlassPieceNode] draws of its own. */
internal enum class Face { None, Flat, Ink }

internal object GlassTag

/** How lit a piece is, shared with the shader that draws its face. */
internal class GlassTouch { var light by mutableFloatStateOf(0f) }

internal data class GlassPieceElement(
    val c: Palette, val shape: Shape, val face: Face, val ground: Color, val shadow: Boolean, val floating: Boolean, val hairline: Boolean, val touch: GlassTouch?,
) : ModifierNodeElement<GlassPieceNode>() {
    override fun create() = GlassPieceNode(this)
    override fun update(node: GlassPieceNode) { node.of = this; node.invalidateDraw() }
    override fun InspectorInfo.inspectableProperties() { name = "glass" }
}

internal class GlassPieceNode(var of: GlassPieceElement) : Modifier.Node(), DrawModifierNode, PointerInputModifierNode, TraversableNode, CompositionLocalConsumerModifierNode {
    override val traverseKey: Any get() = GlassTag
    private val edge = GlassEdge()
    private val motion = PressMotion()
    private var run: Job? = null
    private var still = false
    /** While a menu this key opened is up: it turns into it (MenuMorph.key), and back as it closes. */
    var into: MenuMorph.Key? = null
        set(v) { if (field !== v) { field = v; if (isAttached) invalidateDraw() } }

    /** A finger is on this piece, at `at` in px from its corner. */
    fun press(at: Offset) {
        still = currentValueOf(LocalReduceMotion)
        val s = requireLayoutCoordinates().size
        val d = requireDensityOf()
        motion.size(s.width / d, s.height / d)
        motion.press(at.x / d, at.y / d)
        go()
    }

    fun release() { motion.release(); go() }

    /** Its box in the window, at rest. */
    fun box(): androidx.compose.ui.geometry.Rect = requireLayoutCoordinates().let { it.localToWindow(Offset.Zero).let { o -> androidx.compose.ui.geometry.Rect(o.x, o.y, o.x + it.size.width, o.y + it.size.height) } }

    private fun requireDensityOf() = currentValueOf(androidx.compose.ui.platform.LocalDensity).density

    private fun go() {
        if (run?.isActive == true) return
        run = coroutineScope.launch {
            var last = -1L
            while (true) {
                var moving = true
                withFrameNanos { now ->
                    // The first frame only takes the time: the spring starts from where it is.
                    val dt = if (last < 0) 1f / 120f else ((now - last) / 1e9f).coerceIn(0f, 0.1f)
                    last = now
                    moving = motion.step(dt)
                    of.touch?.light = motion.light
                    invalidateDraw()
                }
                if (!moving) break
            }
        }
    }

    override fun onAttach() { if (!currentValueOf(LocalInMenu)) Menus.pieces.add(this) }

    override fun onDetach() { Menus.pieces.remove(this); into = null; run = null; motion.rest(); of.touch?.light = 0f }

    override fun onPointerEvent(pointerEvent: PointerEvent, pass: PointerEventPass, bounds: IntSize) {
        if (pass != PointerEventPass.Initial || !motion.held || still) return
        val ch = pointerEvent.changes.firstOrNull { it.pressed } ?: return
        val d = requireDensityOf()
        motion.move(ch.position.x / d, ch.position.y / d)
        go()
    }

    override fun onCancelPointerInput() { if (motion.held) release() }

    override fun ContentDrawScope.draw() {
        val gone = into
        if (gone != null) {
            if (gone.alpha < 0.02f) return
            val canvas = drawContext.canvas
            val by = 24f * density
            if (gone.alpha < 0.98f) canvas.saveLayer(androidx.compose.ui.geometry.Rect(-by - size.width + gone.dx, -by - size.height + gone.dy, 2f * size.width + by + gone.dx, 2f * size.height + by + gone.dy), androidx.compose.ui.graphics.Paint().apply { alpha = gone.alpha })
            else canvas.save()
            canvas.translate(center.x + gone.dx, center.y + gone.dy)
            canvas.scale(gone.scale, gone.scale)
            canvas.translate(-center.x, -center.y)
            piece()
            canvas.restore()
            return
        }
        val sx = motion.sx
        val sy = motion.sy
        val moved = !still && (abs(sx - 1f) > 1e-4f || abs(sy - 1f) > 1e-4f || abs(motion.dx) > 0.01f || abs(motion.dy) > 0.01f)
        if (!moved) { piece(); return }
        val canvas = drawContext.canvas
        canvas.save()
        canvas.translate(center.x + motion.dx * density, center.y + motion.dy * density)
        canvas.scale(sx, sy)
        canvas.translate(-center.x, -center.y)
        piece()
        canvas.restore()
    }

    private fun ContentDrawScope.piece() {
        val o = of
        edge.fit(o.shape, size, layoutDirection, this, o.c.dark || o.face == Face.Ink)
        if (o.shadow) for (s in glassShadows(o.c, o.floating, o.face == Face.Flat && size.minDimension > 64f * density)) drawSoftShadow(o.shape, s)
        if (o.hairline) with(edge) { hairline(if (o.face == Face.Ink) 0.6f else 1f) }
        if (o.face != Face.None) face()
        drawContent()
        if (o.face != Face.None) with(edge) { bevel(if (o.face == Face.Ink && !o.c.dark) 0.8f else 1f) }
        // High contrast: every piece has an edge one can see.
        if (o.c.contrasted && o.face != Face.Ink) drawOutline(o.shape.createOutline(size, layoutDirection, this), o.c.border, style = androidx.compose.ui.graphics.drawscope.Stroke(1.25f * density))
    }

    private fun DrawScope.face() {
        val o = of
        val lit = motion.light
        val outline = o.shape.createOutline(size, layoutDirection, this)
        if (o.face == Face.Flat) {
            // In the dark a key is a step lighter than the card it may stand on.
            val ground = if (o.c.dark && size.minDimension <= 50f * density) (if (o.ground.alpha < 0.5f) o.ground.copy(alpha = o.ground.alpha + 0.05f) else lerp(o.ground, o.c.foreground, 0.06f)) else o.ground
            drawOutline(outline, ground)
            with(edge) { shade(outline, o.ground) }
            if (lit > 0.002f) drawOutline(outline, Color.White, alpha = lit * if (o.c.dark) 0.18f else 0.3f)
        } else {
            // Ink glass: the app's own colour as a strong tint, a little lighter where the light falls on it.
            drawOutline(outline, Brush.verticalGradient(0f to lerp(o.c.metalMid, o.c.metalTop, 0.55f), 0.6f to o.c.metalMid, 1f to lerp(o.c.metalMid, o.c.metalBottom, 0.4f)))
            if (lit > 0.002f) drawOutline(outline, if (o.c.dark) Color.Black else Color.White, alpha = lit * if (o.c.dark) 0.1f else 0.18f)
        }
    }
}

/** The piece of glass a press on this node is a press on: itself, or one that fills most of it; null for a row or plain words. */
internal fun DelegatableNode.pieceUnder(part: Boolean = false): GlassPieceNode? {
    if (!node.isAttached) return null
    val own = requireLayoutCoordinates().size
    val area = own.width.toFloat() * own.height
    if (area <= 0f) return null
    var found: GlassPieceNode? = null
    traverseDescendants(GlassTag) { n ->
        val s = (n as GlassPieceNode).requireLayoutCoordinates().size
        if (s.width <= own.width + 2 && s.height <= own.height + 2 && s.width.toFloat() * s.height >= area * 0.5f) { found = n; TraverseDescendantsAction.CancelTraversal }
        else TraverseDescendantsAction.ContinueTraversal
    }
    if (found != null) return found
    val up = findNearestAncestor(GlassTag) as? GlassPieceNode ?: return null
    if (part) return up
    val s = up.requireLayoutCoordinates().size
    return up.takeIf { abs(s.width - own.width) <= 2 && abs(s.height - own.height) <= 2 }
}
