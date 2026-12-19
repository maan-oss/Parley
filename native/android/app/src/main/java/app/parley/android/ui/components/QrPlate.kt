package app.parley.android.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel
import com.google.zxing.qrcode.encoder.Encoder

/**
 * qr-plate.tsx QrPlate: a QR code at level Q drawn as rounded ink modules on a light plate (light in the dark theme too, as
 * cameras read best), its finders drawn as rounded squares. `center` (an avatar) sits in a clear square in the middle, which
 * the error correction restores; a long address (45 modules or more) keeps its middle clear of pictures.
 */
/** How big the round hole in the middle of a code is, for the picture drawn in it. */
val LocalQrHole = androidx.compose.runtime.staticCompositionLocalOf { 40.dp }

@Composable
fun QrPlate(value: String, modifier: Modifier = Modifier, center: (@Composable () -> Unit)? = null) {
    val matrix = remember(value) {
        try { Encoder.encode(value, ErrorCorrectionLevel.Q, mapOf(EncodeHintType.CHARACTER_SET to "UTF-8")).matrix } catch (e: Exception) { null }
    } ?: return
    val size = matrix.width
    val quiet = 3
    val dim = size + quiet * 2
    val hole = if (center != null && size < 45) (Math.max(5, Math.round(size * 0.22f)) or 1) else 0
    val h0 = (size - hole) / 2
    val h1 = h0 + hole
    val ink = Color(0xFF1F1D1A)
    val plate = Color(0xFFFBF8F2)
    fun inFinder(x: Int, y: Int) = listOf(0 to 0, 1 to 0, 0 to 1).any { (fx, fy) ->
        val ox = if (fx == 1) size - 7 else 0
        val oy = if (fy == 1) size - 7 else 0
        x in ox until ox + 7 && y in oy until oy + 7
    }
    Box(modifier.fillMaxWidth().aspectRatio(1f)) {
        Canvas(Modifier.fillMaxSize()) {
            val u = this.size.width / dim
            drawRoundRect(plate, cornerRadius = CornerRadius(2.6f * u))
            for (y in 0 until size) for (x in 0 until size) {
                if (matrix.get(x, y).toInt() != 1 || inFinder(x, y) || (hole > 0 && x in h0 until h1 && y in h0 until h1)) continue
                drawRoundRect(ink, Offset((x + quiet + 0.06f) * u, (y + quiet + 0.06f) * u), Size(0.88f * u, 0.88f * u), CornerRadius(0.24f * u))
            }
            for ((fx, fy) in listOf(0 to 0, 1 to 0, 0 to 1)) {
                val ox = (if (fx == 1) size - 7 else 0) + quiet
                val oy = (if (fy == 1) size - 7 else 0) + quiet
                drawRoundRect(ink, Offset((ox + 0.5f) * u, (oy + 0.5f) * u), Size(6 * u, 6 * u), CornerRadius(1.8f * u), style = Stroke(u))
                drawRoundRect(ink, Offset((ox + 2f) * u, (oy + 2f) * u), Size(3 * u, 3 * u), CornerRadius(0.95f * u))
            }
        }
        if (hole > 0 && center != null) {
            // The picture fills its round hole exactly (whatever size the code is drawn at), so it is a whole circle, never
            // cut off at one side by a picture drawn at a fixed size.
            Box(Modifier.fillMaxWidth((hole - 0.4f) / dim).aspectRatio(1f).align(Alignment.Center).clip(CircleShape).background(plate).padding(3.dp)) {
                androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    androidx.compose.runtime.CompositionLocalProvider(LocalQrHole provides minOf(maxWidth, maxHeight)) { center() }
                }
            }
        }
    }
}
