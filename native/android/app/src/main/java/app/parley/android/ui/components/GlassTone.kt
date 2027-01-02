package app.parley.android.ui.components

import android.graphics.Bitmap
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.layer.GraphicsLayer
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.node.ModifierNodeElement
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.node.requireDensity
import androidx.compose.ui.node.requireGraphicsContext
import androidx.compose.ui.node.requireLayoutCoordinates
import androidx.compose.ui.platform.InspectorInfo
import androidx.compose.ui.unit.IntSize
import app.parley.android.ui.theme.Dark
import app.parley.android.ui.theme.Light
import app.parley.android.ui.theme.LocalPalette
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import com.kyant.backdrop.Backdrop
import com.kyant.backdrop.backdrops.LayerBackdrop
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.WeakHashMap

// Glass that turns light or dark with what is behind it: core/adapt.ts of @moerat/liquid-glass (MIT, unzoid), its bands, its hold
// and its fade. The page behind is drawn once more, very small, when it has moved (a few times a second at most, and only while
// a bar reads it), and its brightness is taken from that. A whole bar turns together.

/** How bright the page behind a source is, row by row, as last looked at. */
internal class GlassReading {
    var tick by mutableIntStateOf(0)
        private set
    var users = 0
    private var luma = FloatArray(0)
    private var cover = FloatArray(0)
    private var stir = FloatArray(0)
    private var box = Rect.Zero
    internal var node: ReadingNode? = null
    internal var source: LayerBackdrop? = null

    fun take(luma: FloatArray, cover: FloatArray, stir: FloatArray, box: Rect) { this.luma = luma; this.cover = cover; this.stir = stir; this.box = box; tick++ }

    /** How much is going on between two heights of the window: none over plain ground, more over words and pictures. */
    fun stir(top: Float, bottom: Float): Float {
        if (stir.isEmpty() || box.height <= 0f) return 0f
        val a = ((top - box.top) / box.height * ROWS).toInt().coerceIn(0, ROWS - 1)
        val b = ((bottom - box.top) / box.height * ROWS).toInt().coerceIn(a, ROWS - 1)
        return (a..b).maxOf { stir[it] }
    }

    /** The mean brightness of the band between two heights of the window, times how covered it is, and how covered it is. */
    fun band(top: Float, bottom: Float): Pair<Float, Float>? {
        if (luma.isEmpty() || box.height <= 0f) return null
        val a = ((top - box.top) / box.height * ROWS).toInt().coerceIn(0, ROWS - 1)
        val b = ((bottom - box.top) / box.height * ROWS).toInt().coerceIn(a, ROWS - 1)
        var l = 0f; var k = 0f
        for (r in a..b) { l += luma[r]; k += cover[r] }
        return l / (b - a + 1) to k / (b - a + 1)
    }

    val scrolls = object : NestedScrollConnection {
        override fun onPostScroll(consumed: Offset, available: Offset, source: NestedScrollSource): Offset {
            if (consumed != Offset.Zero) node?.look()
            return Offset.Zero
        }
    }

    companion object {
        const val COLS = 24
        const val ROWS = 56
        private val all = WeakHashMap<Backdrop, List<GlassReading>>()
        fun of(source: LayerBackdrop): GlassReading = all.getOrPut(source) { listOf(GlassReading()) }.first()
        fun join(both: Backdrop, under: LayerBackdrop, over: LayerBackdrop) { if (all[both] == null) all[both] = listOf(of(under), of(over)) }
        fun behind(source: Backdrop?): List<GlassReading> = source?.let { all[it] } ?: emptyList()
    }
}

internal data class ReadingElement(val reading: GlassReading) : ModifierNodeElement<ReadingNode>() {
    override fun create() = ReadingNode(reading)
    override fun update(node: ReadingNode) { if (node.reading !== reading) { node.reading.node = null; node.reading = reading; reading.node = node } }
    override fun InspectorInfo.inspectableProperties() { name = "glassReading" }
}

internal class ReadingNode(var reading: GlassReading) : Modifier.Node(), androidx.compose.ui.node.LayoutAwareModifierNode {
    private var small: GraphicsLayer? = null
    private var run: Job? = null
    private var again = false

    override fun onAttach() { reading.node = this }
    override fun onDetach() {
        if (reading.node === this) reading.node = null
        small?.let { requireGraphicsContext().releaseGraphicsLayer(it) }
        small = null; run = null
    }

    /** Looks at the page again: now, and once more after if it was still moving. */
    fun look() {
        if (reading.users <= 0 || !isAttached) return
        if (run?.isActive == true) { again = true; return }
        run = coroutineScope.launch {
            do {
                again = false
                take()
                withFrameNanos { }
                withFrameNanos { }
                read()
                // While a list runs it looks twice a second: each look is a picture taken back from the screen's own chip.
                delay(460)
            } while (again)
        }
    }

    /** The page as it is already drawn, very small. (Drawn again for this, a whole page was worked out twice for each look, in the middle of a scroll.) */
    private fun take() {
        val page = reading.source?.graphicsLayer ?: return
        if (page.size.width <= 0 || page.size.height <= 0) return
        val l = small ?: requireGraphicsContext().createGraphicsLayer().also { small = it }
        val sx = GlassReading.COLS / page.size.width.toFloat()
        val sy = GlassReading.ROWS / page.size.height.toFloat()
        l.record(requireDensity(), androidx.compose.ui.unit.LayoutDirection.Ltr, IntSize(GlassReading.COLS, GlassReading.ROWS)) { scale(sx, sy, Offset.Zero) { drawLayer(page) } }
    }

    private suspend fun read() {
        val l = small ?: return
        if (l.size.width <= 0) return
        val box = requireLayoutCoordinates().boundsInWindow()
        val pic = runCatching { l.toImageBitmap().asAndroidBitmap() }.getOrNull() ?: return
        val (luma, cover, stir) = withContext(Dispatchers.Default) {
            val soft = if (pic.config == Bitmap.Config.HARDWARE) pic.copy(Bitmap.Config.ARGB_8888, false) else pic
            val px = IntArray(soft.width * soft.height)
            soft.getPixels(px, 0, soft.width, 0, 0, soft.width, soft.height)
            val lit = FloatArray(GlassReading.ROWS)
            val over = FloatArray(GlassReading.ROWS)
            val busy = FloatArray(GlassReading.ROWS)
            for (y in 0 until minOf(GlassReading.ROWS, soft.height)) {
                var a = 0f; var b = 0f; var was = -1f
                for (x in 0 until soft.width) {
                    val p = px[y * soft.width + x]
                    val k = (p ushr 24) / 255f
                    val l = k * (0.2126f * ((p shr 16) and 255) + 0.7152f * ((p shr 8) and 255) + 0.0722f * (p and 255)) / 255f
                    a += l
                    // The biggest step from one place to the next: a wash of colour has none, a word has.
                    if (was >= 0f && x in 3 until soft.width - 2) busy[y] = maxOf(busy[y], kotlin.math.abs(l - was))
                    was = l
                    b += k
                }
                lit[y] = a / soft.width; over[y] = b / soft.width
            }
            Triple(lit, over, busy)
        }
        reading.take(luma, cover, stir, box)
    }
}

/** Below the first the glass is dark, above the second light, between them it keeps what it was; by what the page itself is. */
private fun bands(dark: Boolean) = if (dark) 0.46f to 0.63f else 0.34f to 0.48f

@Stable
class GlassTone internal constructor(page: Boolean) {
    /** 0 light glass, 1 dark. */
    val mix = Animatable(if (page) 1f else 0f)
    internal var dark by mutableStateOf(page)
    internal var at by mutableStateOf(Rect.Zero)
}

/** Set over a bar whose glass turns with what is behind it; null where glass is as the page is. */
val LocalGlassTone = compositionLocalOf<GlassTone?> { null }

/**
 * A bar over pictures (a chat's keys, a tab bar): its glass, its symbols and its words are light or dark by what is behind them,
 * whatever the page is. It takes a new tone only once the page has called for it for a third of a second, and fades to it.
 * [content] is given the modifier that says where the bar is.
 */
@Composable
fun AdaptiveGlass(content: @Composable (Modifier) -> Unit) {
    val c = P.colors
    val source = LocalGlassSource.current
    val still = LocalReduceMotion.current
    if (source == null || !lensAble) { content(Modifier); return }
    val tone = remember(c.dark, source) { GlassTone(c.dark) }
    LaunchedEffect(tone) {
        val seen = GlassReading.behind(source)
        if (seen.isEmpty()) return@LaunchedEffect
        seen.forEach { it.users++ }
        try {
            // Now, and again once pictures that load late are in.
            launch { for (wait in longArrayOf(0, 500, 1200)) { delay(wait); seen.forEach { it.node?.look() } } }
            var first = true
            snapshotFlow { seen.sumOf { it.tick } to tone.at }.collectLatest { (ticks, at) ->
                if (ticks == 0 || at.height <= 0f) return@collectLatest
                // One over the other, on the page's own ground.
                var l = 0.2126f * c.background.red + 0.7152f * c.background.green + 0.0722f * c.background.blue
                for (r in seen) r.band(at.top, at.bottom)?.let { (a, k) -> l = a + l * (1f - k) }
                val (low, high) = bands(c.dark)
                val wants = if (l > high) false else if (l < low) true else tone.dark
                if (wants == tone.dark) { first = false; return@collectLatest }
                if (!first) delay(350)
                tone.dark = wants
                val to = if (wants) 1f else 0f
                if (first || still) tone.mix.snapTo(to) else this@LaunchedEffect.launch { tone.mix.animateTo(to, tween(300)) }
                first = false
            }
        } finally { seen.forEach { it.users-- } }
    }
    // Its words and symbols change over in the middle of the fade.
    val night by remember(tone) { derivedStateOf { tone.mix.value > 0.5f } }
    val palette = if (night == c.dark) c else if (night) Dark else Light
    CompositionLocalProvider(LocalGlassTone provides tone, LocalPalette provides palette) {
        content(Modifier.onGloballyPositioned { if (it.isAttached) tone.at = it.boundsInWindow() })
    }
}
