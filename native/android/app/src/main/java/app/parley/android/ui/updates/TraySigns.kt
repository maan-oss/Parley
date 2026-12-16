package app.parley.android.ui.updates

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.vector.toPath
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// The sticker tray's signs (status-place.tsx), all one family: a shape filled with a gradient of its own and a white mark on
// it. A speech bubble asking, the bars of a poll, a disc with notes, a microphone.

@Composable
internal fun QuestionSign() {
    androidx.compose.foundation.Canvas(Modifier.size(34.dp)) {
        val k = size.width / 24f
        val bubble = androidx.compose.ui.graphics.vector.PathParser().parsePathString("M12 3.2c4.9 0 8.8 3.4 8.8 7.7s-3.9 7.7-8.8 7.7c-.9 0-1.8-.1-2.6-.3l-3.9 2.2c-.5.3-1.1-.2-.9-.7l1-2.9C3.9 15.5 3.2 13.3 3.2 10.9 3.2 6.6 7.1 3.2 12 3.2Z").toPath()
        val mark = androidx.compose.ui.graphics.vector.PathParser().parsePathString("M9.8 9.1a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.4v.3").toPath()
        scale(k, k, pivot = androidx.compose.ui.geometry.Offset.Zero) {
            drawPath(bubble, androidx.compose.ui.graphics.Brush.linearGradient(listOf(Color(0xFFFF9F0A), Color(0xFFFF375F)), start = androidx.compose.ui.geometry.Offset(0f, 0f), end = androidx.compose.ui.geometry.Offset(24f, 24f)))
            drawPath(mark, Color.White, style = androidx.compose.ui.graphics.drawscope.Stroke(1.9f, cap = androidx.compose.ui.graphics.StrokeCap.Round))
            drawCircle(Color.White, 1.1f, androidx.compose.ui.geometry.Offset(12f, 15.3f))
        }
    }
}

@Composable
internal fun PollSign() {
    androidx.compose.foundation.Canvas(Modifier.size(34.dp)) {
        val k = size.width / 24f
        scale(k, k, pivot = androidx.compose.ui.geometry.Offset.Zero) {
            drawRoundRect(androidx.compose.ui.graphics.Brush.linearGradient(listOf(Color(0xFF5E5CE6), Color(0xFF0A84FF)), start = androidx.compose.ui.geometry.Offset(2.5f, 2.5f), end = androidx.compose.ui.geometry.Offset(21.5f, 21.5f)), androidx.compose.ui.geometry.Offset(2.5f, 2.5f), androidx.compose.ui.geometry.Size(19f, 19f), androidx.compose.ui.geometry.CornerRadius(6f))
            drawRoundRect(Color.White, androidx.compose.ui.geometry.Offset(6.5f, 7.2f), androidx.compose.ui.geometry.Size(11f, 3.2f), androidx.compose.ui.geometry.CornerRadius(1.6f))
            drawRoundRect(Color.White.copy(alpha = 0.75f), androidx.compose.ui.geometry.Offset(6.5f, 13.6f), androidx.compose.ui.geometry.Size(6.5f, 3.2f), androidx.compose.ui.geometry.CornerRadius(1.6f))
        }
    }
}

/** status-place.tsx MusicSign: a note in white on a pink-to-violet disc. */
@Composable
internal fun TrayMusicSign(size: Dp = 34.dp) {
    Canvas(Modifier.size(size)) {
        val u = this.size.width / 24f
        drawCircle(Brush.linearGradient(listOf(Color(0xFFFF4F8B), Color(0xFFA44CF2)), Offset(0f, 0f), Offset(this.size.width, this.size.height)), 9.8f * u, Offset(12f * u, 12f * u))
        // The note, drawn at half size from (6.1, 6.2): its stems and beam, and its two heads.
        val k = 0.5f * u
        fun p(x: Float, y: Float) = Offset(6.1f * u + x * k, 6.2f * u + y * k)
        val stroke = Path().apply { moveTo(p(9f, 18f).x, p(9f, 18f).y); lineTo(p(9f, 5f).x, p(9f, 5f).y); lineTo(p(21f, 3f).x, p(21f, 3f).y); lineTo(p(21f, 16f).x, p(21f, 16f).y) }
        drawPath(stroke, Color.White, style = Stroke(3.6f * k, cap = StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round))
        drawCircle(Color.White, 3.4f * k, p(6f, 18f))
        drawCircle(Color.White, 3.4f * k, p(18f, 16f))
    }
}

/** status-place.tsx VoiceSign: a microphone in white on a green-to-teal rounded square. */
@Composable
internal fun TrayVoiceSign(size: Dp = 34.dp) {
    Canvas(Modifier.size(size)) {
        val u = this.size.width / 24f
        drawRoundRect(Brush.linearGradient(listOf(Color(0xFF34C759), Color(0xFF00A8A8)), Offset(0f, 0f), Offset(this.size.width, this.size.height)), Offset(2.5f * u, 2.5f * u), Size(19f * u, 19f * u), CornerRadius(9.5f * u))
        val k = 0.5f * u
        fun p(x: Float, y: Float) = Offset(6f * u + x * k, 6.3f * u + y * k)
        drawRoundRect(Color.White, p(8.6f, 2f), Size(6.8f * k, 12.6f * k), CornerRadius(3.4f * k))
        val arc = Path().apply {
            moveTo(p(18.6f, 10.4f).x, p(18.6f, 10.4f).y)
            lineTo(p(18.6f, 11.8f).x, p(18.6f, 11.8f).y)
            arcTo(androidx.compose.ui.geometry.Rect(p(5.4f, 5.2f), p(18.6f, 18.4f)), 0f, 180f, false)
            lineTo(p(5.4f, 10.4f).x, p(5.4f, 10.4f).y)
            moveTo(p(12f, 18.6f).x, p(12f, 18.6f).y)
            lineTo(p(12f, 21.6f).x, p(12f, 21.6f).y)
        }
        drawPath(arc, Color.White, style = Stroke(2.8f * k, cap = StrokeCap.Round))
    }
}

