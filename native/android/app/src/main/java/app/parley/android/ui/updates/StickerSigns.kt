package app.parley.android.ui.updates

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.Dp

// The signs of what can be put on an update: a question, a poll, music, a voice note, a name tag. Small drawings in colour, made of
// their own shapes, on a grid of 32 (components/parley/sticker-signs.tsx has the same ones).

/** One shape of a sign: filled, or a line `w` wide; its colour runs from its top left to its foot. */
private class Bit(d: String, val w: Float, from: Long, to: Long) {
    val path: Path = PathParser().parsePathString(d).toPath()
    val brush = path.getBounds().let { b -> Brush.linearGradient(listOf(Color(from), Color(to)), b.topLeft, b.bottomRight.let { if (b.width < 0.5f) it.copy(x = it.x + 0.5f) else it }) }
}

internal class StickerSign private constructor(val tint: Color, bits: () -> List<Any>) {
    private val drawn by lazy { bits().filterIsInstance<Bit>() }

    @Composable
    fun Draw(size: Dp, modifier: Modifier = Modifier) = Canvas(modifier.size(size)) {
        scale(this.size.width / 32f, androidx.compose.ui.geometry.Offset.Zero) {
            for (b in drawn) if (b.w > 0f) drawPath(b.path, b.brush, style = Stroke(b.w, cap = StrokeCap.Round, join = StrokeJoin.Round)) else drawPath(b.path, b.brush)
        }
    }

    companion object {
        val question = StickerSign(Color(0xFF7C5CF6)) { listOf(
            Bit("M20 11h2a7 7 0 0 1 7 7v1.5c0 2.2-.9 4-2.4 5.3v3.4c0 .8-.9 1.2-1.5.7L21.5 26H18a7 7 0 0 1-7-7v-1a7 7 0 0 1 7-7z", 0f, 0xFFD9CCFF, 0xFFA98FFF),
            Bit("M11 3h6a8 8 0 0 1 8 8v2a8 8 0 0 1-8 8h-4.5L7 25.5c-.7.6-1.6.1-1.6-.8V19A8 8 0 0 1 3 13v-2a8 8 0 0 1 8-8z", 0f, 0xFFA07BFF, 0xFF5B3DF0),
            Bit("M11.3 9.4a2.8 2.8 0 1 1 4.3 2.4c-1 .7-1.6 1.2-1.6 2.2", 2.3f, 0xFFFFFFFF, 0xFFFFFFFF),
            Bit("M14 17.2v.01", 2.7f, 0xFFFFFFFF, 0xFFFFFFFF),
        ) }
        val poll = StickerSign(Color(0xFFF59E0B)) { listOf(
            Bit("M7 15a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0v-7a3 3 0 0 1 3-3z", 0f, 0xFFFF9A7A, 0xFFF04A3A),
            Bit("M16 4a3 3 0 0 1 3 3v18a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z", 0f, 0xFFFFD766, 0xFFF59A0B),
            Bit("M25 10a3 3 0 0 1 3 3v12a3 3 0 0 1-6 0V13a3 3 0 0 1 3-3z", 0f, 0xFF5BE0CB, 0xFF0C9A8A),
        ) }
        val music = StickerSign(Color(0xFFEC3C86)) { listOf(
            Bit("M11 8.4c0-1.2.8-2.2 2-2.4l11-2.3c1.3-.3 2.5.7 2.5 2V11L11 14.2z", 0f, 0xFFFFB56B, 0xFFFF6A8E),
            Bit("M12.4 23V9M25.1 20V7", 2.8f, 0xFFFF7FAE, 0xFFE0246F),
            Bit("M8.7 19.3a4.6 4.6 0 1 1 0 9.2a4.6 4.6 0 1 1 0-9.2z", 0f, 0xFFFF9CC2, 0xFFE0246F),
            Bit("M21.4 16.3a4.6 4.6 0 1 1 0 9.2a4.6 4.6 0 1 1 0-9.2z", 0f, 0xFFFF9CC2, 0xFFE0246F),
        ) }
        val voice = StickerSign(Color(0xFF2F6FED)) { listOf(
            Bit("M6.5 14.6a9.5 9.5 0 0 0 19 0M16 24.2v4.2M11.6 28.6h8.8", 2.5f, 0xFF5B8DF5, 0xFF1E3FA8),
            Bit("M16 2.8a5.2 5.2 0 0 1 5.2 5.2v6.4a5.2 5.2 0 0 1-10.4 0V8A5.2 5.2 0 0 1 16 2.8z", 0f, 0xFF7FCBFF, 0xFF2563EB),
            Bit("M14 8h4M14 11.4h4", 1.7f, 0xCCFFFFFF, 0xCCFFFFFF),
        ) }
        val mention = StickerSign(Color(0xFF10A878)) { listOf(
            Bit("M21.3 10.7v6.6a4 4 0 0 0 8 0V16a13.3 13.3 0 1 0-5.3 10.7", 2.9f, 0xFF3FDBA5, 0xFF067A5B),
            Bit("M16 10.4a5.6 5.6 0 1 1 0 11.2a5.6 5.6 0 1 1 0-11.2z", 0f, 0xFFB6F5DA, 0xFF2FC992),
        ) }
    }
}
