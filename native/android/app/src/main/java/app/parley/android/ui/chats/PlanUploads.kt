package app.parley.android.ui.chats

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P

private val EASE = CubicBezierEasing(0.45f, 0.05f, 0.25f, 1f)
private val IRIS = listOf(Color(0x00D7C4FF), Color(0xD9D7C4FF), Color(0xE6BFE3FF), Color(0xE6FFDCC2), Color(0xD9C4F2DC), Color(0x00C4F2DC))

/** A wash of iridescent light that passes once across what holds it (iris.tsx IrisSweep), each time `play` changes to true. */
@Composable
internal fun Modifier.irisSweep(play: Boolean): Modifier {
    val still = LocalReduceMotion.current
    val at = remember { Animatable(0f) }
    LaunchedEffect(play) { at.snapTo(0f); if (play && !still) at.animateTo(1f, tween(1050, easing = EASE)) }
    return drawWithContent {
        drawContent()
        val k = at.value
        if (k <= 0f || k >= 1f) return@drawWithContent
        val w = size.width * 0.7f
        val x = -w * 1.1f + (size.width + w * 1.6f) * k
        val a = (minOf(k / 0.15f, (1f - k) / 0.25f)).coerceIn(0f, 1f)
        drawRect(Brush.linearGradient(IRIS, Offset(x, 0f), Offset(x + w, size.height * 0.35f)), Offset.Zero, size, alpha = a * 0.75f, blendMode = BlendMode.Screen)
    }
}

/** Photos on their way up: a ring that fills as each lands, how many of how many, and once the last is there a light passes over and
 * the pill holds the photos themselves for a moment. */
@Composable
internal fun UploadPill(total: Int, done: Int, shots: List<ImageBitmap>) {
    val all = done >= total
    val share by animateFloatAsState(((done + if (all) 0f else 0.12f) / total.coerceAtLeast(1)).coerceIn(0f, 1f), tween(520, easing = EASE), label = "up")
    Box(Modifier.fillMaxWidth().height(64.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.14f)).irisSweep(all), contentAlignment = Alignment.CenterStart) {
        AnimatedContent(all, transitionSpec = { (fadeIn(tween(360, 260)) + scaleIn(tween(420, 260, EASE), 0.86f)) togetherWith (fadeOut(tween(260)) + scaleOut(tween(260), 0.92f)) }, label = "pill") { there ->
            Row(Modifier.fillMaxSize().padding(start = 12.dp, end = 20.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                if (there) {
                    val few = shots.take(3)
                    Box(Modifier.size(width = (40 + 26 * (few.size - 1).coerceAtLeast(0)).dp, height = 40.dp)) {
                        few.asReversed().forEachIndexed { r, img ->
                            val i = few.size - 1 - r
                            Image(img, null, Modifier.offset(x = (26 * i).dp).size(40.dp).graphicsLayer { rotationZ = (i - 1) * 3f }.clip(RoundedCornerShape(13.dp)), contentScale = ContentScale.Crop)
                        }
                    }
                    Txt(t("thread.preview.photos", "count" to total), P.type.body.copy(fontSize = 16.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
                    Icon(Lucide.check, Color.White, size = 20.dp, stroke = 2.4f)
                } else {
                    Box(Modifier.size(40.dp), contentAlignment = Alignment.Center) {
                        Canvas(Modifier.fillMaxSize().padding(2.dp)) {
                            val s = 3.dp.toPx()
                            drawCircle(Color.White.copy(alpha = 0.2f), style = Stroke(s))
                            drawArc(Color.White, -90f, 360f * share, false, Offset.Zero, Size(size.width, size.height), style = Stroke(s, cap = StrokeCap.Round))
                        }
                        Icon(Lucide.arrowUp, Color.White, size = 18.dp, stroke = 2.2f)
                    }
                    Column(Modifier.weight(1f)) {
                        Txt(t("media.sending.photos", "count" to total), P.type.body.copy(fontSize = 16.sp, lineHeight = 20.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
                        Txt(Fmt.number(done) + " / " + Fmt.number(total), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp, fontFeatureSettings = "tnum"), color = Color.White.copy(alpha = 0.66f), maxLines = 1)
                    }
                }
            }
        }
    }
}

/** A plan's photos one at a time, swiped from one to the next under the finger. */
@Composable
internal fun PhotoPager(id: String, key: String, photos: List<String>, start: Int, modifier: Modifier = Modifier, onAt: (Int) -> Unit = {}) {
    val pager = rememberPagerState(start.coerceIn(0, (photos.size - 1).coerceAtLeast(0))) { photos.size }
    LaunchedEffect(pager) { snapshotFlow { pager.currentPage }.collect { onAt(it) } }
    HorizontalPager(pager, modifier, pageSpacing = 16.dp, beyondViewportPageCount = 1, key = { photos.getOrElse(it) { _ -> "$it" } }) { i ->
        val whole = PlanPhotos.remember(id, key, photos.getOrNull(i)) ?: PlanPhotos.rememberSmall(id, key, photos.getOrNull(i))
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            if (whole != null) Image(whole, null, Modifier.fillMaxSize(), contentScale = ContentScale.Fit)
        }
    }
}
