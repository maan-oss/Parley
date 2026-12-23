package app.parley.android.ui.chats

import android.icu.text.MeasureFormat
import android.icu.util.Measure
import android.icu.util.MeasureUnit
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.Fmt
import app.parley.android.data.Streak
import app.parley.android.data.Streaks
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.RollText
import app.parley.android.ui.components.SheetSpec
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.SettingRow
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P

// Two people's streak (streak.tsx): the days both wrote, in a row, shown as a plant that grows with them, and a garden of the ones
// grown before. Everything is worked out on this phone (data/Streaks.kt).

private val FLAKE = LineIcon("snowflake", "M12 3v18", "m4.2 7.5 15.6 9", "m19.800 7.500-15.600 9", "m9.500 4.500 2.500 2.500 2.500-2.500", "m9.500 19.500 2.500-2.500 2.500 2.500")

internal class Growing(days: Int) {
    val index = ((days - 1).coerceAtLeast(0)) / Streaks.PLANT
    val kind = Plant.entries[index % Plant.entries.size]
    val day = (days.coerceAtLeast(1) - 1) % Streaks.PLANT + 1
}

/** The small mark beside a chat's name: a sprout and the days. Nothing when there is no streak or they are off. */
@Composable
fun StreakMark(chatId: String, lastAt: Long, modifier: Modifier = Modifier) {
    // Once the list has settled, and again after a new message.
    LaunchedEffect(chatId, lastAt) { kotlinx.coroutines.delay(1200); Streaks.refresh(chatId) }
    val s = Streaks.shown(chatId) ?: return
    Row(modifier, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
        Canvas(Modifier.size(13.dp)) {
            val k = size.width / 16f
            val (a, b) = if (s.frozen) Color(0xFF8FC0E0) to Color(0xFFB5D8EE) else Color(0xFF5B9A4C) to Color(0xFF7FBC63)
            drawContext.transform.scale(k, k, Offset.Zero)
            drawLine(a, Offset(8f, 14.5f), Offset(8f, 8.4f), 1.7f, StrokeCap.Round)
            drawPath(Path().apply { moveTo(8f, 9f); cubicTo(8f, 5.6f, 5.6f, 3.6f, 1.8f, 3.7f); cubicTo(2f, 7.2f, 4.3f, 9.2f, 8f, 9f); close() }, a)
            drawPath(Path().apply { moveTo(8f, 7.6f); cubicTo(8.1f, 4.4f, 10.3f, 2.2f, 14.2f, 2.2f); cubicTo(14.2f, 5.9f, 11.7f, 8f, 8f, 7.6f); close() }, b)
        }
        Txt(Fmt.number(s.days), P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.sp, fontFeatureSettings = "tnum"), color = P.colors.mutedForeground, weight = FontWeight.SemiBold)
    }
}

/** In a contact's info: the streak as a row, opening its plant. */
@Composable
fun StreakRow(chatId: String, lastAt: Long) {
    LaunchedEffect(chatId, lastAt) { Streaks.refresh(chatId) }
    val s = Streaks.shown(chatId) ?: return
    SettingRow(Lucide.leaf, t("info.streak.title"), value = Fmt.number(s.days)) { openStreak(s) }
}

fun openStreak(s: Streak) = Sheets.show(t("info.streak.title")) { _ -> StreakPage(s) { Sheets.push(SheetSpec(t("info.streak.garden")) { Garden(s) }) } }

/** The hills and trees behind the plant, in its own colours, melting into the drawer. */
@Composable
private fun Scene(kind: Plant, ice: Float, modifier: Modifier) = Canvas(modifier.graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }) {
    val top = lerp(Color(kind.top), Color(ICE_TOP), ice)
    val glow = lerp(Color(kind.glow), Color(ICE_GLOW), ice)
    drawRect(Brush.verticalGradient(0f to top, 0.62f to glow))
    val k = size.width / 400f
    for ((x, y, r) in listOf(Triple(38f, 96f, 46f), Triple(92f, 74f, 34f), Triple(322f, 84f, 44f), Triple(376f, 108f, 50f))) {
        val tree = Path().apply { addOval(androidx.compose.ui.geometry.Rect(Offset(x * k, y * k), r * k)); addRect(androidx.compose.ui.geometry.Rect(Offset((x - 4) * k, y * k), Size(8 * k, 130 * k))) }
        drawPath(tree, top, alpha = 0.5f)
    }
    drawPath(Path().apply { moveTo(0f, 206 * k); cubicTo(70 * k, 168 * k, 150 * k, 176 * k, 224 * k, 212 * k); cubicTo(290 * k, 244 * k, 350 * k, 236 * k, 400 * k, 204 * k); lineTo(size.width, size.height); lineTo(0f, size.height); close() }, glow, alpha = 0.75f)
    drawPath(Path().apply { moveTo(0f, 252 * k); cubicTo(90 * k, 214 * k, 190 * k, 226 * k, 262 * k, 244 * k); cubicTo(320 * k, 258 * k, 360 * k, 250 * k, 400 * k, 236 * k); lineTo(size.width, size.height); lineTo(0f, size.height); close() }, Color.White, alpha = 0.42f)
    drawRect(Brush.verticalGradient(0f to Color.Transparent, 0.10f to Color.Black, 0.52f to Color.Black, 1f to Color.Transparent), blendMode = BlendMode.DstIn)
}

@Composable
private fun wind(on: Boolean): () -> Float {
    if (!on || LocalReduceMotion.current) return { 0f }
    val w = rememberInfiniteTransition(label = "wind").animateFloat(-1.3f, 1.3f, infiniteRepeatable(tween(5200, easing = CubicBezierEasing(0.42f, 0f, 0.58f, 1f)), RepeatMode.Reverse), label = "wind")
    return { w.value }
}

@Composable
internal fun StreakPage(s: Streak, onGarden: () -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val p = remember(s.days) { Growing(s.days) }
    // Opened, the plant grows up to today's size, its number counting with it.
    val k = remember { Animatable(if (still) 1f else 0f) }
    LaunchedEffect(Unit) { k.animateTo(1f, tween(minOf(2200, 700 + p.day * 90), 260, CubicBezierEasing(0.2f, 0.7f, 0.35f, 1f))) }
    val ice by animateFloatAsState(if (s.frozen && k.value > 0.98f) 1f else 0f, tween(700), label = "ice")
    val lean = wind(!s.frozen)
    val day = { 1f + (p.day - 1) * k.value }
    val shown = p.index * Streaks.PLANT + Math.round(day())
    Box(Modifier.fillMaxWidth()) {
        Scene(p.kind, ice, Modifier.fillMaxWidth().height(300.dp))
        Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp).padding(bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Canvas(Modifier.padding(top = 14.dp).size(212.dp)) { drawPlant(p.kind, day(), ice, lean()) }
            RollText(Fmt.number(shown), P.type.largeTitle.copy(fontSize = 62.sp, lineHeight = 70.sp, letterSpacing = 0.sp), weight = FontWeight.Bold)
            // "days", in the reader's own language: the unit without its number.
            val unit = remember(s.days) { MeasureFormat.getInstance(Fmt.javaLocale, MeasureFormat.FormatWidth.WIDE).format(Measure(s.days, MeasureUnit.DAY)).replace(Regex("[\\p{Nd}.,\u00a0]+"), "").trim() }
            Txt(unit, P.type.body, color = c.mutedForeground)
            Row(Modifier.padding(top = 18.dp).widthIn(max = 360.dp).fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(horizontal = 16.dp, vertical = 12.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                val letters = remember { val d = android.icu.text.DateFormatSymbols.getInstance(Fmt.javaLocale).getWeekdays(android.icu.text.DateFormatSymbols.STANDALONE, android.icu.text.DateFormatSymbols.NARROW); (0..6).map { d[(it + 1) % 7 + 1] } }
                s.week.forEachIndexed { i, d ->
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Box(Modifier.size(28.dp).background(when (d) { 'y' -> c.foreground; 'f' -> Color(0xFFCFE6F5); else -> c.foreground.copy(alpha = 0.07f) }, CircleShape), contentAlignment = Alignment.Center) {
                            if (d == 'y') Icon(Lucide.check, c.background, size = 14.dp, stroke = 3f) else if (d == 'f') Icon(FLAKE, Color(0xFF2F6F9D), size = 15.dp, stroke = 2f)
                        }
                        Txt(letters[i], P.type.caption.copy(fontSize = 11.sp, lineHeight = 14.sp), color = c.mutedForeground)
                    }
                }
            }
            Txt(t(if (s.frozen) "info.streak.frozen" else "info.streak.how"), P.type.subhead, color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 16.dp).widthIn(max = 320.dp))
            Button(t("info.streak.garden"), Modifier.padding(top = 18.dp).widthIn(max = 360.dp).fillMaxWidth(), ButtonKind.Glass) { onGarden() }
        }
    }
}

/** The plants grown in this chat, one for every 21 days: the ones there are in colour, the ones to come as shadows, on a path that goes from side to side. */
@Composable
internal fun Garden(s: Streak) {
    val c = P.colors
    val grown = maxOf(s.best, s.days) / Streaks.PLANT
    val now = remember(s.days) { Growing(s.days) }
    val rows = maxOf(Plant.entries.size, now.index + 2, grown + 1)
    val lean = wind(true)
    val come = remember { Animatable(0f) }
    LaunchedEffect(Unit) { come.animateTo(1f, tween(900, 120, androidx.compose.animation.core.LinearEasing)) }
    Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp).padding(bottom = 32.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Txt(t("info.streak.gardenHow", "days" to Streaks.PLANT), P.type.subhead, color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 300.dp).padding(bottom = 14.dp))
        for (i in 0 until rows) {
            val kind = Plant.entries[i % Plant.entries.size]
            val done = i < grown
            val growing = !done && i == now.index
            val tone = Color(kind.top)
            Box(Modifier.widthIn(max = 340.dp).fillMaxWidth().height(122.dp)) {
                Canvas(Modifier.matchParentSize()) {
                    val x = size.width / 2
                    drawLine(if (done) tone.copy(alpha = 0.55f) else c.foreground.copy(alpha = 0.08f), Offset(x, size.height / 2 + 14.dp.toPx()), Offset(x, size.height * 1.5f - 14.dp.toPx()), 2.dp.toPx(), StrokeCap.Round, alpha = if (i == rows - 1) 0f else 1f)
                    drawCircle(if (done || growing) tone else c.foreground.copy(alpha = 0.18f), 5.dp.toPx(), Offset(x, size.height / 2))
                }
                Column(
                    Modifier.align(if (i % 2 == 0) Alignment.CenterStart else Alignment.CenterEnd).width(118.dp).graphicsLayer { val a = ((come.value * (rows + 2) - i) / 2f).coerceIn(0f, 1f); alpha = a; val z = 0.8f + 0.2f * a; scaleX = z; scaleY = z },
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    val quiet = c.foreground.copy(alpha = 0.12f)
                    Canvas(Modifier.size(96.dp)) {
                        if (done || growing) drawPlant(kind, if (done) 21f else now.day.toFloat(), if (growing && s.frozen) 1f else 0f, lean())
                        else drawContext.canvas.let { cv ->
                            // One flat shadow of the whole plant.
                            cv.saveLayer(androidx.compose.ui.geometry.Rect(Offset.Zero, size), androidx.compose.ui.graphics.Paint().apply { alpha = quiet.alpha })
                            drawPlant(kind, 21f, ghost = c.foreground)
                            cv.restore()
                        }
                    }
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        if (!done && !growing) Icon(Lucide.lock, c.mutedForeground, size = 10.dp, stroke = 2.4f)
                        Txt(Fmt.number(if (growing) s.days else (i + 1) * Streaks.PLANT), P.type.caption.copy(fontSize = 12.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground)
                    }
                }
            }
            if (i < rows - 1) Spacer(Modifier.height(4.dp))
        }
    }
}
