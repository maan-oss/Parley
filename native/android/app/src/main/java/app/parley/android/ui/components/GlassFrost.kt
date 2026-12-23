package app.parley.android.ui.components

import androidx.compose.runtime.Composable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.GraphicsLayerScope
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.layer.GraphicsLayer
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.findRootCoordinates
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.IntSize
import com.kyant.backdrop.Backdrop
import kotlin.math.ceil
import kotlin.math.floor

// The frost behind a page's glass, made once for all of it. Each key, pill and bar used to blur the page for itself, a square far
// larger than it was at the screen's full size: five and more of them in a chat, one for each tile on a plan. Blurs stacked like that
// are what made a phone flicker. Now what is behind is drawn a quarter of its size and blurred there, once for the glass at the
// top of the page and once for the glass at its foot, and a piece only gives it its tone and bends it along its edge.

/** How much smaller the frost is drawn than the page. Under a blur of 10 nothing of it is lost. */
private const val DOWN = 4f

/** What a piece may look at past its own edge: the light that spills in over its rim, and the blur's own reach. */
internal const val SPILL = 24f
private const val MARGIN = SPILL + 32f

internal class GlassFrost(val source: Backdrop, private val top: GraphicsLayer, private val foot: GraphicsLayer) {
    internal class Slab(val layer: GraphicsLayer) {
        val pieces = HashMap<Any, Rect>()
        /** The part of the window it covers. Settled as pieces are laid out, and read as they are drawn, so all agree on it. */
        var frame by mutableStateOf(Rect.Zero)
    }
    /** Its page is the top one: a page under another isn't drawn, but while one slides over the other. */
    var onTop = true
    /** Something solid lies over the whole of its page (a plan's page), which then isn't drawn either. */
    var under: androidx.compose.runtime.State<Boolean>? = null
    private var tall = 0f
    internal val slabs = listOf(Slab(top), Slab(foot))
    /** Those of a page that shows. */
    val drawn get() = if (onTop && under?.value != true) slabs.filter { it.frame.height > 0f } else emptyList()

    init { GlassLoad.frosts.add(java.lang.ref.WeakReference(this)) }

    fun place(key: Any, at: LayoutCoordinates, density: Float) {
        if (!at.isAttached) return
        val r = Rect(at.positionInWindow(), androidx.compose.ui.geometry.Size(at.size.width.toFloat(), at.size.height.toFloat()))
        tall = at.findRootCoordinates().size.height.toFloat()
        val half = tall / 2f
        val own = if (r.center.y < half) 0 else 1
        slabs[1 - own].let { if (it.pieces.remove(key) != null) settle(it, density) }
        if (slabs[own].pieces.put(key, r) != r) settle(slabs[own], density)
    }

    fun drop(key: Any, density: Float) { for (s in slabs) if (s.pieces.remove(key) != null) settle(s, density) }

    /** Round its pieces, on a coarse grid, so one that moves a little doesn't have the frost cut again each frame. */
    private fun settle(s: Slab, density: Float) {
        val by = MARGIN * density
        // What has scrolled off the screen has no frost made for it.
        val all = s.pieces.values.filter { it.bottom > -SPILL * density && it.top < tall + SPILL * density }
        if (all.isEmpty()) { s.frame = Rect.Zero; return }
        val grid = 48f * density
        fun low(v: Float) = floor((v - by) / grid) * grid
        fun high(v: Float) = ceil((v + by) / grid) * grid
        val next = Rect(low(all.minOf { it.left }), low(all.minOf { it.top }.coerceAtLeast(0f)), high(all.maxOf { it.right }), high(all.maxOf { it.bottom }.coerceAtMost(tall)))
        if (next != s.frame) s.frame = next
    }

    /** The page behind one piece, already frosted. */
    inner class Behind(private val key: Any) : Backdrop {
        override val isCoordinatesDependent: Boolean get() = true

        override fun DrawScope.drawBackdrop(density: Density, coordinates: LayoutCoordinates?, layerBlock: (GraphicsLayerScope.() -> Unit)?) {
            val at = coordinates?.takeIf { it.isAttached } ?: return
            val slab = slabs.firstOrNull { key in it.pieces } ?: return
            val f = slab.frame
            if (f.width <= 0f || f.height <= 0f) return
            val pos = at.positionInWindow()
            val px = density.density
            val blur = blurRadius(FROST * px / DOWN)
            slab.layer.renderEffect = BlurEffect(blur, blur, TileMode.Clamp)
            val page = source
            slab.layer.record(Density(px, density.fontScale), layoutDirection, IntSize(ceil(f.width / DOWN).toInt(), ceil(f.height / DOWN).toInt())) {
                scale(1f / DOWN, 1f / DOWN, Offset.Zero) { translate(pos.x - f.left, pos.y - f.top) { with(page) { drawBackdrop(density, at, null) } } }
            }
            translate(f.left - pos.x, f.top - pos.y) { scale(DOWN, DOWN, Offset.Zero) { drawLayer(slab.layer) } }
        }
    }
}

/** The frost of the page under the glass drawn here; null where glass has no page behind it, or makes its own (a menu). */
internal val LocalGlassFrost = compositionLocalOf<GlassFrost?> { null }

/** Whether something solid lies over everything here (AppRoot.kt), read only as things are drawn. */
internal val LocalUnder = androidx.compose.runtime.staticCompositionLocalOf<androidx.compose.runtime.State<Boolean>?> { null }

@Composable
internal fun rememberGlassFrost(source: Backdrop?): GlassFrost? {
    if (source == null) return null
    val top = rememberGraphicsLayer()
    val foot = rememberGraphicsLayer()
    val onTop = app.parley.android.ui.nav.LocalOnTop.current
    return remember(source, top, foot) { GlassFrost(source, top, foot) }.also { it.onTop = onTop; it.under = LocalUnder.current }
}

/** What the glass on screen costs, for the screen tests: each live blur, and how many pixels it covers. */
internal object GlassLoad {
    val frosts = ArrayList<java.lang.ref.WeakReference<GlassFrost>>()
    /** Glass that blurs for itself (a menu, a question, a notice). */
    val own = HashMap<Any, Rect>()

    fun report(density: Float): String {
        val out = ArrayList<String>()
        var px = 0L
        for (f in frosts) for (s in f.get()?.drawn.orEmpty()) if (s.pieces.isNotEmpty()) {
            val n = (s.frame.width / DOWN * s.frame.height / DOWN).toLong(); px += n
            out += "shared ${(s.frame.width / density).toInt()}x${(s.frame.height / density).toInt()} for ${s.pieces.size}"
        }
        // As each piece did it before: its box and 60 round it, at full size.
        var was = 0L
        for (f in frosts) for (s in f.get()?.drawn.orEmpty()) for (r in s.pieces.values) was += ((r.width + 120 * density) * (r.height + 120 * density)).toLong()
        for (r in own.values) { val n = ((r.width + 2 * SPILL * density) * (r.height + 2 * SPILL * density)).toLong(); px += n; was += ((r.width + 120 * density) * (r.height + 120 * density)).toLong(); out += "own ${(r.width / density).toInt()}x${(r.height / density).toInt()}" }
        return "${out.size} live blurs, ${px / 1000}k px (each for itself: ${frosts.sumOf { f -> f.get()?.drawn.orEmpty().sumOf { it.pieces.size } } + own.size} blurs, ${was / 1000}k px): ${out.joinToString("; ")}"
    }
}
