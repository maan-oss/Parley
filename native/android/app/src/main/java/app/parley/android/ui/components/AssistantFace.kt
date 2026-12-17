package app.parley.android.ui.components

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * Parley AI's face, as the website draws it (assistant-face.tsx): the hand-drawn chat bubble from the empty screens with a curl
 * of hair, eyes that blink now and then and a little colour in its cheeks; thinking, the three dots of someone typing; pleased,
 * smiling eyes. The paths are the website's own (scripts/assistant-face.py), so both draw the same picture. On a round paper
 * plate beside a name, on its own when larger.
 */
enum class FaceMood { Idle, Thinking, Happy }

private object FacePaths {
    val all = mapOf(
        "bubble" to "M49.27 17.17Q50.01 17.13 50.75 17.1Q51.49 17.06 52.22 17.05Q52.96 17.03 53.68 17.04Q54.4 17.04 55.1 17.07Q55.81 17.1 56.51 17.15Q57.21 17.2 57.89 17.27Q58.58 17.34 59.25 17.43Q59.92 17.52 60.58 17.63Q61.24 17.73 61.89 17.86Q62.53 17.99 63.17 18.14Q63.8 18.29 64.42 18.46Q65.04 18.62 65.65 18.81Q66.25 18.99 66.84 19.2Q67.44 19.4 68.01 19.62Q68.59 19.84 69.16 20.08Q69.72 20.32 70.27 20.58Q70.81 20.84 71.35 21.11Q71.88 21.38 72.4 21.67Q72.92 21.97 73.42 22.27Q73.92 22.58 74.4 22.9Q74.89 23.23 75.35 23.57Q75.82 23.9 76.27 24.26Q76.72 24.61 77.16 24.98Q77.59 25.36 78.01 25.74Q78.42 26.13 78.82 26.53Q79.21 26.93 79.59 27.34Q79.97 27.75 80.33 28.18Q80.69 28.61 81.02 29.05Q81.36 29.49 81.68 29.95Q82 30.41 82.3 30.87Q82.59 31.34 82.87 31.82Q83.15 32.3 83.4 32.79Q83.65 33.29 83.89 33.79Q84.12 34.29 84.33 34.81Q84.54 35.32 84.73 35.85Q84.91 36.37 85.08 36.91Q85.24 37.45 85.38 37.99Q85.52 38.53 85.63 39.09Q85.75 39.64 85.84 40.2Q85.93 40.77 86 41.34Q86.06 41.91 86.1 42.48Q86.15 43.06 86.16 43.65Q86.18 44.23 86.16 44.82Q86.15 45.41 86.12 46.01Q86.08 46.62 86.02 47.21Q85.95 47.8 85.87 48.39Q85.78 48.97 85.67 49.54Q85.56 50.12 85.42 50.68Q85.29 51.25 85.13 51.8Q84.97 52.35 84.79 52.89Q84.6 53.43 84.4 53.96Q84.2 54.49 83.97 55.01Q83.74 55.52 83.5 56.03Q83.25 56.53 82.98 57.03Q82.71 57.52 82.42 58Q82.14 58.47 81.83 58.94Q81.52 59.41 81.19 59.86Q80.86 60.31 80.51 60.75Q80.17 61.18 79.8 61.61Q79.44 62.03 79.05 62.44Q78.67 62.85 78.27 63.24Q77.87 63.64 77.45 64.02Q77.03 64.4 76.6 64.76Q76.16 65.13 75.71 65.48Q75.26 65.82 74.8 66.16Q74.33 66.49 73.85 66.81Q73.37 67.13 72.87 67.43Q72.37 67.74 71.86 68.03Q71.35 68.31 70.82 68.58Q70.3 68.86 69.76 69.11Q69.22 69.37 68.66 69.61Q68.11 69.85 67.54 70.07Q66.97 70.29 66.39 70.5Q65.81 70.7 65.21 70.89Q64.62 71.08 64.01 71.26Q63.41 71.43 62.79 71.58Q62.17 71.74 61.54 71.88Q60.9 72.01 60.26 72.13Q59.62 72.25 58.96 72.35Q58.3 72.46 57.64 72.54Q56.97 72.62 56.29 72.69Q55.61 72.75 54.92 72.8Q54.23 72.84 53.53 72.87Q52.83 72.9 52.12 72.9Q51.41 72.91 50.75 72.9Q50.09 72.88 49.43 72.86Q48.78 72.83 48.14 72.79Q47.49 72.75 46.85 72.69Q46.21 72.64 45.58 72.57Q44.96 72.49 44.33 72.41Q43.71 72.32 43.1 72.22Q42.48 72.12 41.88 72Q41.27 71.88 40.68 71.74Q40.08 71.6 39.49 71.44Q38.9 71.29 38.32 71.11Q37.74 70.94 37.17 70.74Q36.6 70.55 35.99 70.32Q35.38 70.1 34.84 70.47Q34.29 70.84 33.79 71.19Q33.3 71.55 32.8 71.9Q32.3 72.25 31.8 72.61Q31.31 72.96 30.81 73.31Q30.31 73.67 29.81 74.02Q29.32 74.37 28.82 74.73Q28.32 75.08 27.82 75.43Q27.33 75.79 26.83 76.14Q26.33 76.49 25.83 76.85Q25.33 77.2 24.84 77.55Q24.34 77.91 23.84 78.26Q23.34 78.61 22.84 78.96Q22.34 79.31 21.81 79.68Q21.28 80.05 20.35 80.11Q19.42 80.17 19.26 79.31Q19.09 78.46 19.35 77.82Q19.61 77.18 19.87 76.58Q20.12 75.98 20.37 75.38Q20.62 74.78 20.87 74.18Q21.12 73.58 21.37 72.99Q21.63 72.39 21.88 71.79Q22.14 71.19 22.39 70.6Q22.65 70 22.9 69.4Q23.16 68.8 23.42 68.21Q23.67 67.61 23.92 67.16Q24.16 66.71 23.72 66.38Q23.28 66.05 22.79 65.6Q22.3 65.14 21.83 64.67Q21.37 64.2 20.93 63.72Q20.5 63.23 20.09 62.74Q19.69 62.25 19.31 61.74Q18.93 61.24 18.58 60.72Q18.23 60.21 17.91 59.68Q17.58 59.16 17.29 58.62Q17 58.09 16.73 57.54Q16.47 57 16.23 56.44Q15.99 55.89 15.78 55.32Q15.58 54.76 15.4 54.19Q15.22 53.62 15.06 53.04Q14.91 52.46 14.79 51.87Q14.67 51.28 14.57 50.69Q14.47 50.09 14.41 49.49Q14.34 48.89 14.3 48.28Q14.26 47.67 14.24 47.06Q14.23 46.44 14.25 45.82Q14.26 45.2 14.3 44.6Q14.34 44 14.41 43.42Q14.47 42.83 14.56 42.25Q14.65 41.68 14.77 41.12Q14.88 40.55 15.02 40Q15.16 39.45 15.32 38.91Q15.49 38.37 15.67 37.84Q15.86 37.31 16.06 36.79Q16.27 36.27 16.5 35.77Q16.73 35.27 16.98 34.77Q17.23 34.28 17.5 33.8Q17.77 33.32 18.06 32.85Q18.35 32.38 18.66 31.93Q18.97 31.47 19.3 31.03Q19.64 30.59 19.99 30.15Q20.34 29.72 20.7 29.31Q21.07 28.89 21.46 28.48Q21.85 28.08 22.26 27.68Q22.66 27.29 23.09 26.91Q23.51 26.53 23.95 26.16Q24.39 25.8 24.85 25.44Q25.31 25.09 25.79 24.75Q26.26 24.41 26.76 24.08Q27.25 23.76 27.76 23.44Q28.27 23.13 28.79 22.83Q29.32 22.53 29.86 22.25Q30.4 21.96 30.96 21.69Q31.52 21.42 32.09 21.16Q32.66 20.91 33.25 20.67Q33.83 20.42 34.44 20.2Q35.04 19.97 35.65 19.76Q36.27 19.55 36.9 19.35Q37.53 19.16 38.17 18.98Q38.82 18.8 39.47 18.64Q40.13 18.47 40.8 18.32Q41.47 18.18 42.15 18.05Q42.83 17.92 43.53 17.8Q44.22 17.69 44.93 17.59Q45.63 17.49 46.35 17.42Q47.07 17.34 47.8 17.27Q48.53 17.21 49.27 17.17Z",
        "curl" to "M48.45 17.03Q48.25 15.93 48.21 15.4Q48.17 14.87 48.18 14.37Q48.2 13.87 48.25 13.41Q48.31 12.95 48.4 12.52Q48.49 12.1 48.62 11.7Q48.74 11.31 48.9 10.95Q49.06 10.6 49.26 10.28Q49.45 9.96 49.69 9.68Q49.92 9.4 50.19 9.16Q50.45 8.92 50.75 8.73Q51.05 8.54 51.38 8.39Q51.71 8.24 52.06 8.13Q52.42 8.01 52.8 7.95Q53.18 7.88 53.59 7.86Q54.01 7.83 54.52 7.9Q55.03 7.98 55.47 8.14Q55.91 8.31 56.26 8.57Q56.61 8.82 56.86 9.14Q57.11 9.46 57.24 9.82Q57.38 10.18 57.41 10.54Q57.44 10.91 57.38 11.26Q57.32 11.6 57.18 11.93Q57.05 12.26 56.85 12.57Q56.65 12.87 56.38 13.17Q56.11 13.46 55.65 13.73Q55.2 14 54.73 14.07Q54.26 14.13 53.82 13.99Q53.39 13.85 53.11 13.53L52.83 13.21",
        "smile" to "M42.35 57.26Q43.04 57.75 43.39 57.97Q43.74 58.19 44.08 58.43Q44.42 58.66 44.76 58.89Q45.1 59.13 45.47 59.33Q45.83 59.53 46.22 59.65Q46.61 59.77 47.02 59.81Q47.43 59.85 47.83 59.87Q48.23 59.88 48.63 59.91Q49.02 59.95 49.41 60.02Q49.8 60.1 50.2 60.17Q50.6 60.25 51.01 60.26Q51.41 60.28 51.81 60.2Q52.21 60.13 52.59 59.99Q52.97 59.85 53.35 59.69Q53.72 59.54 54.1 59.41Q54.48 59.28 54.87 59.17Q55.26 59.06 55.65 58.92Q56.04 58.77 56.4 58.56Q56.75 58.34 57.07 58.06L57.38 57.78",
        "happyL" to "M35.74 47.67Q36.08 46.74 36.29 46.33Q36.5 45.91 36.84 45.65Q37.17 45.38 37.51 45.18Q37.84 44.97 38.11 44.7Q38.38 44.43 38.7 44.21Q39.01 44 39.38 44.02Q39.75 44.04 40.09 44.14Q40.43 44.23 40.78 44.24Q41.12 44.25 41.48 44.32Q41.84 44.39 42.13 44.63Q42.42 44.87 42.69 45.16Q42.95 45.45 43.29 45.72Q43.62 45.98 43.94 46.31L44.26 46.65",
        "happyR" to "M55.39 47.6Q55.74 46.66 56.05 46.31Q56.35 45.96 56.68 45.69Q57.01 45.41 57.29 45.15Q57.58 44.88 57.88 44.65Q58.17 44.41 58.51 44.29Q58.85 44.16 59.21 44.13Q59.56 44.11 59.9 44.13Q60.24 44.15 60.58 44.2Q60.92 44.24 61.27 44.33Q61.62 44.42 61.95 44.61Q62.28 44.79 62.56 45.08Q62.84 45.37 63.1 45.7Q63.36 46.03 63.66 46.37L63.95 46.72",
    )
}

private val INK = Color(0xFF1F1D1A)
private val PAPER = Color(0xFFFBF8F1)
private val BLUSH = Color(0xFFE8A598)

@Composable
fun AssistantFace(size: Dp, mood: FaceMood = FaceMood.Idle, plate: Boolean = true, modifier: Modifier = Modifier) {
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val loop = rememberInfiniteTransition(label = "face")
    val blink by loop.animateFloat(1f, 1f, infiniteRepeatable(keyframes { durationMillis = 5400; 1f at 5020; 0.12f at 5157; 1f at 5292 }), label = "blink")
    val breathe by loop.animateFloat(0f, -1.4f, infiniteRepeatable(tween(1900, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "breathe")
    val beat by loop.animateFloat(0f, 1f, infiniteRepeatable(tween(1100, easing = LinearEasing)), label = "beat")
    val paths = remember { FacePaths.all.mapValues { PathParser().parsePathString(it.value).toPath() } }
    val box = if (plate) Modifier.size(size).clip(CircleShape).background(Brush.radialGradient(listOf(Color(0xFFFFFDF8), Color(0xFFEFE9DC)))).border(1.dp, INK.copy(alpha = 0.08f), CircleShape) else Modifier.size(size)
    Box(modifier.then(box), contentAlignment = Alignment.Center) {
        Canvas(Modifier.size(size)) {
            // The same view of the drawing as the website's viewBox: 96 units across on a plate, 82 on its own.
            val span = if (plate) 96f else 82f
            val ox = if (plate) 2f else 9f
            val oy = if (plate) -4f else 4f
            val k = this.size.width / span
            val sw = when { size < 36.dp -> 6.2f; size < 64.dp -> 5.2f; else -> 4.4f }
            val line = Stroke(width = sw, cap = StrokeCap.Round, join = StrokeJoin.Round)
            val detail = size >= 40.dp
            scale(k, k, Offset.Zero) {
                translate(-ox, -oy + if (still) 0f else breathe) {
                    drawPath(paths.getValue("bubble"), PAPER)
                    drawPath(paths.getValue("bubble"), INK, style = line)
                    val curl = paths.getValue("curl")
                    if (mood == FaceMood.Thinking && !still) rotate(-9f * kotlin.math.sin(beat * 2 * Math.PI).toFloat().coerceAtLeast(0f), Offset(49f, 17f)) { drawPath(curl, INK, style = line) }
                    else drawPath(curl, INK, style = line)
                    when (mood) {
                        FaceMood.Thinking -> listOf(37f, 50f, 63f).forEachIndexed { i, x ->
                            // Each dot rises in turn, as the website's assistant-dot keyframes.
                            val p = ((beat - i * 0.145f) % 1f + 1f) % 1f
                            val up = if (still) 0f else if (p < 0.6f) kotlin.math.sin(p / 0.6f * Math.PI).toFloat() else 0f
                            drawCircle(INK.copy(alpha = 0.45f + 0.55f * up), 4.2f, Offset(x, 46f - 3.5f * up))
                        }
                        else -> {
                            if (detail) {
                                drawOval(BLUSH.copy(alpha = 0.55f), Offset(31.5f - 4.6f, 53.5f - 2.6f), Size(9.2f, 5.2f))
                                drawOval(BLUSH.copy(alpha = 0.55f), Offset(68.5f - 4.6f, 53.5f - 2.6f), Size(9.2f, 5.2f))
                            }
                            if (mood == FaceMood.Happy) {
                                drawPath(paths.getValue("happyL"), INK, style = line)
                                drawPath(paths.getValue("happyR"), INK, style = line)
                            } else {
                                val sy = if (still) 1f else blink
                                for (cx in listOf(40f, 60f)) {
                                    drawOval(INK, Offset(cx - 4.3f, 43.6f - 6.1f * sy), Size(8.6f, 12.2f * sy))
                                    if (detail && sy > 0.6f) drawCircle(PAPER, 1.35f, Offset(cx + 1.4f, 41.4f))
                                }
                            }
                            drawPath(paths.getValue("smile"), INK, style = line)
                        }
                    }
                }
            }
        }
    }
}
