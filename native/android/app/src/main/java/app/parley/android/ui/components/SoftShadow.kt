package app.parley.android.ui.components

import android.graphics.BlurMaskFilter
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Canvas
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.ImageBitmapConfig
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.graphics.nativePaint
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.unit.LayoutDirection
import kotlin.math.ceil
import kotlin.math.roundToInt

/**
 * A drop shadow (the CSS box shadow the website draws), as Compose's own `dropShadow` draws it: the shape blurred into a mask,
 * drawn under the thing. The difference is what the mask is kept by. Compose keeps one per shape, size and whole shadow, colour
 * included, and blurs it on the main thread in software; so changing the app's colours (a glass shadow takes the look's tint)
 * blurred every shadow on the screen again at once, which was the freeze on switching a look. Here the blurred mask is kept by
 * shape, size, blur and spread only, shared by everything of that shape and size, and the colour is laid on as it is drawn.
 */
fun Modifier.softShadow(shape: Shape, shadow: Shadow): Modifier = this.drawBehind { drawSoftShadow(shape, shadow) }

internal data class MaskKey(val shape: Shape, val w: Int, val h: Int, val radius: Float, val spread: Float, val rtl: Boolean, val density: Float)

/** The blurred masks, least recently drawn going first past a budget (they are one byte a pixel). */
internal object ShadowMasks {
    private const val BUDGET = 24 * 1024 * 1024
    /** How many masks have been blurred so far (the screen tests check a colour or look change blurs none). */
    var built = 0
        private set
    /** For the screen tests: told of each mask as it is made. */
    var onBuild: ((String) -> Unit)? = null
    private var bytes = 0L
    private val kept = LinkedHashMap<MaskKey, ImageBitmap>(64, 0.75f, true)

    fun get(key: MaskKey, build: () -> ImageBitmap?): ImageBitmap? {
        kept[key]?.let { return it }
        val made = build() ?: return null
        built++
        onBuild?.invoke("${key.w}x${key.h} r=${key.radius} s=${key.spread} ${key.shape}")
        kept[key] = made
        bytes += made.width.toLong() * made.height
        val each = kept.entries.iterator()
        while (bytes > BUDGET && each.hasNext()) {
            val e = each.next()
            if (e.key == key) continue
            bytes -= e.value.width.toLong() * e.value.height
            each.remove()
        }
        return made
    }
}

private val tints = HashMap<Color, ColorFilter>()

internal fun DrawScope.drawSoftShadow(shape: Shape, shadow: Shadow) {
    if (size.width <= 0f || size.height <= 0f || shadow.color.alpha <= 0f || shadow.alpha <= 0f) return
    val r = shadow.radius.toPx()
    val s = shadow.spread.toPx()
    val inner = Size(size.width + 2 * s, size.height + 2 * s)
    if (inner.width <= 0f || inner.height <= 0f) return
    // Room for the whole blur: Skia's blur at radius r has a sigma of 0.577r + 0.5 and fades out over three of them, so a
    // margin of only r cut the glow off in a hard edge round big, soft shadows (the Plus card's).
    val pad = ceil(r * 1.75f + 2f).toInt()
    val key = MaskKey(shape, size.width.roundToInt(), size.height.roundToInt(), r, s, layoutDirection == LayoutDirection.Rtl, density)
    val mask = ShadowMasks.get(key) {
        val w = ceil(inner.width).toInt() + 2 * pad
        val h = ceil(inner.height).toInt() + 2 * pad
        if (w > 4096 || h > 4096) return@get null
        val bmp = ImageBitmap(w, h, ImageBitmapConfig.Alpha8)
        val canvas = Canvas(bmp)
        val paint = Paint().apply {
            color = Color.Black
            if (r > 0f) nativePaint.maskFilter = BlurMaskFilter(r, BlurMaskFilter.Blur.NORMAL)
        }
        canvas.translate(pad.toFloat(), pad.toFloat())
        canvas.drawOutline(shape.createOutline(inner, layoutDirection, this), paint)
        bmp
    } ?: return
    val o = Offset(shadow.offset.x.toPx(), shadow.offset.y.toPx())
    // A colour that eases from one to another makes a new tint each frame: the kept ones are let go now and then.
    if (tints.size > 128) tints.clear()
    val tint = tints.getOrPut(shadow.color) { ColorFilter.tint(shadow.color, BlendMode.SrcIn) }
    drawImage(mask, topLeft = Offset(o.x - s - pad, o.y - s - pad), alpha = shadow.alpha, colorFilter = tint, blendMode = shadow.blendMode)
}
