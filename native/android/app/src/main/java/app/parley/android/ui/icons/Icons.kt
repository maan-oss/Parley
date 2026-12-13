package app.parley.android.ui.icons

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** A line icon on a 24-unit grid: lucide's, or one of Parley's own glyphs. Paths are parsed once. */
@Immutable
class LineIcon(val name: String, vararg val data: String) {
    val paths: List<Path> by lazy { data.map { PathParser().parsePathString(it).toPath() } }
}

/** Parley's own glyphs (components/parley/nav-glyphs.tsx). */
object Glyphs {
    val updates = LineIcon(
        "updates",
        "M2.5,12a9.5,9.5 0 1,0 19,0a9.5,9.5 0 1,0 -19,0",
        "M9.4,9.6a2.6,2.6 0 1,0 5.2,0a2.6,2.6 0 1,0 -5.2,0",
        "M7.7 18c.5-2.6 2.2-4.1 4.3-4.1s3.8 1.5 4.3 4.1z",
    )
    val connect = LineIcon(
        "connect",
        "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2",
        "M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2",
        "M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8",
        "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
    )
    /** Parley's single tick and double tick, drawn for message status at 16 units. */
    val tick = LineIcon("tick", "M4 12.5l4.2 4.2L19 6")
    val ticks = LineIcon("ticks", "M1.5 12.5l4.2 4.2L16.5 6", "M11 16.2l.5.5L22.3 6")
}

/** Draws a line icon. `filled` fills its shapes too (a tab that is open). */
@Composable
fun Icon(icon: LineIcon, tint: Color, modifier: Modifier = Modifier, size: Dp = 22.dp, stroke: Float = 1.9f, filled: Boolean = false) {
    Canvas(modifier.size(size)) {
        val s = this.size.minDimension / 24f
        scale(s, s, pivot = Offset.Zero) {
            val st = Stroke(width = stroke, cap = StrokeCap.Round, join = StrokeJoin.Round)
            for (p in icon.paths) {
                if (filled) drawPath(p, tint, style = Fill)
                drawPath(p, tint, style = st)
            }
        }
    }
}
