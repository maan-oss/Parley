package app.parley.android.ui.components

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.EnterExitState
import androidx.compose.animation.ExperimentalAnimationApi
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.BlurEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P

/** What a StateButton says: a word to press, how far along something is, a ring while it works, or a mark. */
sealed interface Say {
    data class Word(val text: String) : Say
    data class Percent(val f: Float) : Say
    /** null: working, with no telling how far. */
    data class Ring(val f: Float?) : Say
    data class Mark(val icon: LineIcon) : Say
}

/**
 * One button through everything it does (state-button.tsx): a word, the per cent rolling up, the next word, a ring that closes,
 * the last word. It is one pill the whole way: it draws in to a circle for the ring and opens out again for a word, and what it
 * says comes into focus as the last thing it said goes out of it.
 */
@OptIn(ExperimentalAnimationApi::class)
@Composable
fun StateButton(say: Say, modifier: Modifier = Modifier, label: String? = null, height: androidx.compose.ui.unit.Dp = 36.dp, ink: Color = P.colors.foreground, ground: Color = P.colors.foreground.copy(alpha = 0.08f), onTap: (() -> Unit)?) {
    Box(
        modifier.height(height).clip(CircleShape).background(ground)
            .then(if (label != null) Modifier.semantics { contentDescription = label } else Modifier)
            .then(if (onTap != null) Modifier.press(scaleTo = 0.95f, onClick = onTap) else Modifier),
        contentAlignment = Alignment.Center,
    ) {
        AnimatedContent(
            say,
            contentKey = { when (it) { is Say.Word -> "w" + it.text; is Say.Percent -> "p"; is Say.Ring -> "r"; is Say.Mark -> "m" + it.icon.hashCode() } },
            transitionSpec = {
                (fadeIn(tween(220, 70)) + scaleIn(tween(260, 40, Motion.Push), initialScale = 0.86f))
                    .togetherWith(fadeOut(tween(130)) + scaleOut(tween(180), targetScale = 0.9f))
                    .using(SizeTransform(clip = false) { _, _ -> Motion.springOf(0.36f, 0.16f) })
            },
            contentAlignment = Alignment.Center,
            label = "say",
        ) { s ->
            val soft by transition.animateFloat({ tween(240) }, label = "soft") { if (it == EnterExitState.Visible) 0f else 1f }
            val focus = Modifier.graphicsLayer { if (soft > 0.02f && android.os.Build.VERSION.SDK_INT >= 31) { val r = soft * 5.dp.toPx(); renderEffect = BlurEffect(r, r) } }
            val words = P.type.subhead.copy(fontSize = 14.sp, lineHeight = 20.sp)
            Box(focus.height(height).then(if (s is Say.Ring || s is Say.Mark) Modifier.size(height) else Modifier.widthIn(min = 58.dp).padding(horizontal = 15.dp)), contentAlignment = Alignment.Center) {
                when (s) {
                    is Say.Word -> Txt(s.text, words, color = ink, weight = FontWeight.SemiBold, maxLines = 1)
                    is Say.Percent -> RollText("${(s.f.coerceIn(0f, 1f) * 100).toInt()}%", words, color = ink, weight = FontWeight.SemiBold)
                    is Say.Ring -> StateRing(s.f, ink, height * 0.42f)
                    is Say.Mark -> Icon(s.icon, ink, size = height * 0.5f, stroke = 2f)
                }
            }
        }
    }
}

/** A ring over its own faint circle, closing as `f` goes to 1; turning when there is no telling. */
@Composable
fun StateRing(f: Float?, ink: Color, size: androidx.compose.ui.unit.Dp) {
    val shown by animateFloatAsState(f ?: 0.28f, tween(260), label = "ring")
    val turn = if (f == null) rememberInfiniteTransition(label = "turn").animateFloat(0f, 360f, infiniteRepeatable(tween(900, easing = LinearEasing), RepeatMode.Restart), label = "turn").value else 0f
    Canvas(Modifier.size(size)) {
        val w = 2.2.dp.toPx()
        val stroke = Stroke(w, cap = StrokeCap.Round)
        val inset = androidx.compose.ui.geometry.Offset(w / 2, w / 2)
        val s = androidx.compose.ui.geometry.Size(this.size.width - w, this.size.height - w)
        drawArc(ink.copy(alpha = 0.18f), 0f, 360f, false, inset, s, style = stroke)
        drawArc(ink, -90f + turn, 360f * shown.coerceIn(0.02f, 1f), false, inset, s, style = stroke)
    }
}
