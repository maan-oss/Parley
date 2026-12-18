package app.parley.android.ui.thread

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.components.AssistantFace
import app.parley.android.ui.components.FaceMood
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import uniffi.parley_core.MessageRow

/**
 * summary.tsx: WhatsApp's Message Summaries in Parley's way. Many unread messages put "Summarize" on the unread line; a tap
 * opens a sheet with the bird's bubble, the points dropping in one after another, and what people asked you under "Waiting on
 * you". A tap on a point opens the chat at that message. Made on the phone from messages it has already opened (Recap.kt).
 */
const val SUMMARY_FROM = 5

/** The key on the unread line: the bird and "Summarize". */
@Composable
fun SummarizeKey(onClick: () -> Unit) {
    val c = P.colors
    Row(
        Modifier.clip(CircleShape).glass(c, CircleShape, shadow = false).press(onClick = onClick).padding(start = 3.dp, end = 12.dp, top = 3.dp, bottom = 3.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        AssistantFace(20.dp)
        Txt(t("thread.ai.summarize"), P.type.caption.copy(fontSize = 12.sp), weight = FontWeight.SemiBold)
    }
}

fun showSummary(count: Int, messages: List<MessageRow>, unreadFrom: String?, meName: String, onJump: (String) -> Unit) {
    // Read once as the sheet opens: a message arriving meanwhile doesn't change the summary under the reader's eyes.
    val full = Recap.quick(Recap.unread(Recap.lines(messages, meName), unreadFrom), meName)
    // Names lead the points only when more than one person wrote them, and then just the first name.
    val many = (full.points + full.asks).mapNotNull { it.where }.toSet().size > 1
    fun named(ps: List<Recap.Point>) = ps.map { it.copy(where = if (many) it.where?.split(Regex("\\s+"))?.firstOrNull() else null) }
    val recap = Recap.Result(named(full.points), named(full.asks))
    Sheets.show(t("thread.unreadDivider", "count" to count)) { close ->
        Box(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 24.dp)) {
            RecapBubble(recap) { id ->
                close()
                onJump(id)
            }
        }
    }
}

@Composable
private fun RecapBubble(recap: Recap.Result, onJump: (String) -> Unit) {
    val c = P.colors
    Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        AssistantFace(30.dp, FaceMood.Happy)
        Column(
            Modifier.widthIn(max = 320.dp).clip(RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp, bottomEnd = 18.dp, bottomStart = 6.dp)).background(c.bubbleIn)
                .padding(start = 8.dp, end = 12.dp, top = 8.dp, bottom = 8.dp),
        ) {
            if (recap.points.isEmpty() && recap.asks.isEmpty()) {
                Txt(t("thread.ai.nothing"), P.type.body, color = c.mutedForeground, modifier = Modifier.padding(start = 6.dp, top = 2.dp, bottom = 2.dp))
                return@Column
            }
            recap.points.forEachIndexed { i, p -> PointRow(p, i, ask = false, onJump) }
            if (recap.asks.isNotEmpty()) {
                if (recap.points.isNotEmpty()) {
                    Spacer(Modifier.height(6.dp))
                    Box(Modifier.fillMaxWidth().padding(start = 6.dp).height(1.dp).background(c.foreground.copy(alpha = 0.08f)))
                    Spacer(Modifier.height(8.dp))
                }
                Txt(t("thread.ai.waiting"), P.type.caption.copy(fontSize = 12.5.sp), color = c.badge, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp, bottom = 2.dp))
                recap.asks.forEachIndexed { i, p -> PointRow(p, recap.points.size + i, ask = true, onJump) }
            }
        }
    }
}

@Composable
private fun PointRow(p: Recap.Point, index: Int, ask: Boolean, onJump: (String) -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    // Each point drops in after the one before it.
    val shown = remember { Animatable(if (still) 1f else 0f) }
    LaunchedEffect(Unit) {
        if (still) return@LaunchedEffect
        kotlinx.coroutines.delay(120L + index * 110L)
        shown.animateTo(1f, spring(dampingRatio = 0.85f, stiffness = 420f))
    }
    val words = buildAnnotatedString {
        p.where?.let { withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) { append(it); append(" ") } }
        append(p.text)
    }
    Row(
        Modifier.fillMaxWidth().graphicsLayer { alpha = shown.value.coerceIn(0f, 1f); translationY = (1f - shown.value) * 6.dp.toPx() }
            .clip(RoundedCornerShape(10.dp)).press(scaleTo = 0.98f) { p.refs.firstOrNull()?.let(onJump) }
            .padding(horizontal = 6.dp, vertical = 4.dp),
        verticalAlignment = Alignment.Top,
    ) {
        Box(Modifier.padding(top = 8.dp).size(6.dp).clip(CircleShape).background(if (ask) c.badge else c.foreground.copy(alpha = 0.3f)))
        Spacer(Modifier.width(10.dp))
        BasicText(words, style = P.type.body.copy(color = c.foreground, fontSize = 15.5.sp, lineHeight = 22.sp))
    }
}
