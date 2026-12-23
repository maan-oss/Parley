package app.parley.android.ui.thread

import android.graphics.Bitmap

/**
 * The photo editor's filters, step for step as the website makes them (lib/media/photo-tone.ts): a few adjustments to the
 * picture's own pixels, so what is seen is exactly what is sent.
 */
internal object PhotoTone {
    private class Mix(val contrast: Float, val colour: Float, val light: Float, val warmth: Float, val lift: Float, val levels: Boolean = false)

    private val MIX = linkedMapOf(
        "bright" to Mix(1.04f, 1.1f, 8f, 0f, 0f, true),
        "vivid" to Mix(1.14f, 1.42f, 2f, 2f, 0f),
        "warm" to Mix(1.04f, 1.12f, 4f, 17f, 0f),
        "cool" to Mix(1.05f, 1.02f, 3f, -17f, 0f),
        "soft" to Mix(0.86f, 0.94f, 12f, 5f, 6f),
        "matte" to Mix(0.9f, 0.8f, 0f, 3f, 26f),
        "mono" to Mix(1.16f, 0f, 2f, 0f, 0f),
    )

    /** The picture's darkest and lightest, leaving out half a percent at each end. */
    private fun levels(b: Bitmap): Pair<Int, Int> {
        val counts = IntArray(256)
        val row = IntArray(b.width)
        var n = 0
        for (y in 0 until b.height step 4) {
            b.getPixels(row, 0, b.width, 0, y, b.width, 1)
            for (x in 0 until b.width step 4) { val p = row[x]; counts[(((p shr 16) and 255) * 54 + ((p shr 8) and 255) * 183 + (p and 255) * 19) shr 8]++; n++ }
        }
        val cut = n * 0.005f
        var lo = 0; var sum = 0
        while (lo < 90) { sum += counts[lo]; if (sum >= cut) break; lo++ }
        var hi = 255; sum = 0
        while (hi > 165) { sum += counts[hi]; if (sum >= cut) break; hi-- }
        return lo to hi
    }

    /** The whole picture through a filter, the size it was; `much` is how much of it, 0 to 1. */
    fun over(b: Bitmap, tone: String, much: Float): Bitmap {
        val m = MIX[tone] ?: return b
        val (lo, hi) = if (m.levels) levels(b) else 0 to 255
        fun curve(warm: Float) = FloatArray(256) { v ->
            val x = (v - lo) * 255f / (hi - lo)
            m.lift + ((x - 128) * m.contrast + 128 + m.light + warm).coerceIn(0f, 255f) * (1 - m.lift / 255)
        }
        val red = curve(m.warmth); val green = curve(m.warmth * 0.15f); val blue = curve(-m.warmth)
        val out = Bitmap.createBitmap(b.width, b.height, Bitmap.Config.ARGB_8888)
        val band = 64
        val px = IntArray(b.width * band)
        for (y in 0 until b.height step band) {
            val h = minOf(band, b.height - y)
            b.getPixels(px, 0, b.width, 0, y, b.width, h)
            for (i in 0 until b.width * h) {
                val p = px[i]
                val r0 = (p shr 16) and 255; val g0 = (p shr 8) and 255; val b0 = p and 255
                val r = red[r0]; val g = green[g0]; val l = blue[b0]
                val grey = r * 0.213f + g * 0.715f + l * 0.072f
                val r1 = (r0 + (grey + (r - grey) * m.colour - r0) * much + 0.5f).toInt().coerceIn(0, 255)
                val g1 = (g0 + (grey + (g - grey) * m.colour - g0) * much + 0.5f).toInt().coerceIn(0, 255)
                val b1 = (b0 + (grey + (l - grey) * m.colour - b0) * much + 0.5f).toInt().coerceIn(0, 255)
                px[i] = (p and 0xff000000.toInt()) or (r1 shl 16) or (g1 shl 8) or b1
            }
            out.setPixels(px, 0, b.width, 0, y, b.width, h)
        }
        return out
    }

    /** Small pictures for the row of filters, the first with none. */
    fun swatches(b: Bitmap, side: Int = 200): List<Pair<String?, Bitmap>> {
        val k = minOf(1f, side.toFloat() / maxOf(b.width, b.height))
        val small = Bitmap.createScaledBitmap(b, (b.width * k).toInt().coerceAtLeast(1), (b.height * k).toInt().coerceAtLeast(1), true)
        return listOf<Pair<String?, Bitmap>>(null to small) + MIX.keys.map { it to over(small, it, 1f) }
    }
}
