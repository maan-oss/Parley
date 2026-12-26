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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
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
import app.parley.android.ui.components.metal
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

/** The unread line's one tile when there are many: the bird, "Summarize", and how many are unread. */
@Composable
fun SummarizeTile(count: Int, onClick: () -> Unit) {
    val c = P.colors
    Row(
        Modifier.height(30.dp).clip(CircleShape).metal(c, CircleShape).press(onClick = onClick).padding(start = 3.dp, end = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        AssistantFace(24.dp)
        Spacer(Modifier.width(8.dp))
        Txt(t("thread.ai.summarize"), P.type.caption.copy(fontSize = 12.5.sp), color = c.metalText, weight = FontWeight.SemiBold)
        Spacer(Modifier.width(4.dp))
        Txt(t("thread.unreadDivider", "count" to count), P.type.caption.copy(fontSize = 12.5.sp), color = c.metalText.copy(alpha = 0.7f), weight = FontWeight.Medium)
    }
}

fun showSummary(count: Int, messages: List<MessageRow>, unreadFrom: String?, meName: String, group: Boolean, onJump: (String) -> Unit) {
    // Read once as the sheet opens: a message arriving meanwhile doesn't change the summary under the reader's eyes.
    val lines = Recap.unread(Recap.lines(messages, meName), unreadFrom)
    val quick = Recap.quick(lines, meName)
    val points = Recap.tidy(quick.points, lines, meName)
    val asks = Recap.tidy(quick.asks, lines, meName)
    // Names lead the points only when more than one person wrote them, and then just the first name.
    val many = (points + asks).mapNotNull { it.where }.toSet().size > 1
    fun named(ps: List<Recap.Point>) = ps.map { it.copy(where = if (many) it.where?.split(Regex("\\s+"))?.firstOrNull() else null) }
    val recap = Recap.Result(named(points), named(asks))
    Sheets.show(null) { close ->
        // With the model on the phone, it writes the summary in its own words: typing dots, then each point as its line is
        // finished and checked against the messages (Recap.groundRecap). The quick recap stays if the model can't.
        var written by remember { mutableStateOf<List<Recap.Point>?>(null) }
        var writing by remember { mutableStateOf(false) }
        LaunchedEffect(Unit) {
            if (!app.parley.android.ai.AiEngine.downloaded || lines.size < 3) return@LaunchedEffect
            val first = meName.substringBefore(' ').ifEmpty { meName }
            val language = app.parley.android.data.languageInfo(app.parley.android.data.Words.language).name
            // The same instructions and the same reading as Parley AI's own chat (AiBrain), so a summary here is as good as one
            // there, and the engine's kept state for its instructions is used by both.
            val given = app.parley.android.ai.AiBrain.worthReading(lines)
            val user = app.parley.android.ai.AiBrain.catchUp("this chat", app.parley.android.ai.AiBrain.forModel(given, first, !group), unread = true, asksShown = asks.isNotEmpty(), me = first)
            val asked = asks.flatMap { it.refs }.toSet()
            fun read(text: String) = app.parley.android.ai.AiBrain.lines(text, given, meName).filter { p -> p.refs.isEmpty() || !p.refs.all { it in asked } }
            var answer = ""
            writing = true
            written = emptyList()
            try {
                app.parley.android.ai.AiEngine.generate(listOf("system" to app.parley.android.ai.AiBrain.system(first, language), "user" to user), maxTokens = 170, temperature = 0.2f).collect { piece ->
                    answer += piece
                    val ps = read(answer.substring(0, answer.lastIndexOf('\n') + 1))
                    if (ps.size != written?.size) written = ps
                }
                written = read(answer).ifEmpty { null }
            } catch (e: kotlinx.coroutines.CancellationException) {
                throw e
            } catch (_: Throwable) {
                written = null
            } finally {
                writing = false
            }
        }
        val shownRecap = written?.let { Recap.Result(it, recap.asks) } ?: recap
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            // The bird says it: its face beside what this is, its words in the bubble under it.
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                AssistantFace(46.dp, FaceMood.Happy)
                Txt(t("thread.unreadDivider", "count" to count), P.type.title.copy(fontSize = 19.sp), weight = FontWeight.SemiBold)
            }
            RecapBubble(shownRecap, writing) { id ->
                close()
                onJump(id)
            }
        }
    }
}

@Composable
private fun RecapBubble(recap: Recap.Result, writing: Boolean, onJump: (String) -> Unit) {
    val c = P.colors
    run {
        Column(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(c.bubbleIn)
                .padding(start = 8.dp, end = 12.dp, top = 8.dp, bottom = 8.dp),
        ) {
            if (writing && recap.points.isEmpty()) {
                Box(Modifier.padding(horizontal = 8.dp, vertical = 8.dp)) { app.parley.android.ui.chats.TypingDots(c.mutedForeground) }
                return@Column
            }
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
        Modifier.fillMaxWidth().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = shown.value.coerceIn(0f, 1f); translationY = (1f - shown.value) * 6.dp.toPx() }
            .clip(RoundedCornerShape(10.dp)).press(scaleTo = 0.98f) { p.refs.firstOrNull()?.let(onJump) }
            .padding(horizontal = 6.dp, vertical = 4.dp),
        verticalAlignment = Alignment.Top,
    ) {
        Box(Modifier.padding(top = 8.dp).size(6.dp).clip(CircleShape).background(if (ask) c.badge else c.foreground.copy(alpha = 0.3f)))
        Spacer(Modifier.width(10.dp))
        BasicText(words, style = P.type.body.copy(color = c.foreground, fontSize = 15.5.sp, lineHeight = 22.sp))
    }
}
