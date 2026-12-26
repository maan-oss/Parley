package app.parley.android.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import app.parley.android.data.t
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/** ui.tsx Skeleton kinds: rows of a list, people's cards, a chat's bubbles, a page of words, or one block (a picture, a grid). */
enum class SkeletonKind { Rows, Cards, Bubbles, Lines, Block }

// Widths that read as real words, not a ruler: each row a little different.
private val SK_W = intArrayOf(62, 44, 71, 53, 66, 38, 58, 47)

/**
 * ui.tsx Skeleton: what is still loading, drawn as the shape it will take (Parley's one loading look: no spinners for
 * content). It shows after a beat (a quick load shows nothing), breathes gently as one layer, and what loads takes its place.
 */
@Composable
fun Skeleton(kind: SkeletonKind = SkeletonKind.Rows, count: Int? = null, modifier: Modifier = Modifier) {
    val c = P.colors
    val bar = c.foreground.copy(alpha = 0.075f)
    val n = count ?: when (kind) { SkeletonKind.Rows -> 6; SkeletonKind.Cards -> 3; SkeletonKind.Bubbles -> 7; SkeletonKind.Lines -> 9; SkeletonKind.Block -> 1 }
    // globals.css skeleton: in over 260 ms after 140, then a slow breath (1.6 s, down to 55%) after 400.
    val fade = remember { Animatable(0f) }
    val breath = remember { Animatable(1f) }
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    LaunchedEffect(Unit) {
        launch { delay(140); fade.animateTo(1f, tween(260, easing = FastOutSlowInEasing)) }
        if (!still) {
            delay(400)
            breath.animateTo(0.55f, infiniteRepeatable(tween(800, easing = FastOutSlowInEasing), RepeatMode.Reverse))
        }
    }
    Column(modifier.fillMaxWidth().semantics { contentDescription = t("common.loading") }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = fade.value * breath.value }) {
        when (kind) {
            SkeletonKind.Rows -> repeat(n) { i ->
                Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Box(Modifier.size(44.dp).clip(CircleShape).background(bar))
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(Modifier.fillMaxWidth(SK_W[i % 8] / 100f).height(12.dp).clip(CircleShape).background(bar))
                        Box(Modifier.fillMaxWidth(((SK_W[(i + 3) % 8] + 14) / 100f).coerceAtMost(1f)).height(10.dp).clip(CircleShape).background(bar.copy(alpha = bar.alpha * 0.7f)))
                    }
                }
            }
            SkeletonKind.Cards -> Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                repeat(n) { i ->
                    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(c.foreground.copy(alpha = 0.035f)).padding(16.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Box(Modifier.size(48.dp).clip(CircleShape).background(bar))
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Box(Modifier.fillMaxWidth(SK_W[i % 8] / 100f).height(12.dp).clip(CircleShape).background(bar))
                                Box(Modifier.fillMaxWidth(SK_W[(i + 2) % 8] / 100f).height(10.dp).clip(CircleShape).background(bar.copy(alpha = bar.alpha * 0.7f)))
                            }
                        }
                        Box(Modifier.padding(top = 16.dp).fillMaxWidth().height(96.dp).clip(RoundedCornerShape(16.dp)).background(c.foreground.copy(alpha = 0.06f)))
                    }
                }
            }
            SkeletonKind.Bubbles -> Column(Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                repeat(n) { i ->
                    Box(Modifier.fillMaxWidth()) {
                        Box(Modifier.align(if (i % 3 == 1) Alignment.CenterEnd else Alignment.CenterStart).fillMaxWidth((SK_W[(i * 3) % 8] + 6) / 100f).height(36.dp).clip(RoundedCornerShape(18.dp)).background(c.foreground.copy(alpha = 0.07f)))
                    }
                }
            }
            SkeletonKind.Lines -> Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                repeat(n) { i ->
                    Box(Modifier.fillMaxWidth(if (i % 4 == 3) SK_W[i % 8] / 100f else (92 - (i % 3) * 4) / 100f).height(12.dp).clip(CircleShape).background(bar))
                }
            }
            SkeletonKind.Block -> Box(Modifier.fillMaxWidth().padding(16.dp).aspectRatio(1.6f).clip(RoundedCornerShape(24.dp)).background(bar))
        }
    }
}
