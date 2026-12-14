package app.parley.android.ui.updates

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// status-stickers.tsx: stickers people can answer, on a text update. A question, whose answers come to the poster as private
// replies in their chats; a poll of two to four options, whose votes are sealed to the poster alone (the engine's poll.rs).
// One sticker to an update; the poster places it on the card with a finger; everyone sees it there.

const val STICKER_PROMPT_MAX = 80
const val POLL_OPTION_MAX = 40
const val POLL_OPTIONS_MIN = 2
const val POLL_OPTIONS_MAX = 4
/** The question and poll cards are drawn this wide on a card 360 wide. */
const val STICKER_WIDTH = 280

/** A sticker being made: a poll's private key stays with the composer until the update is shared (meta.pollKey). */
class StickerDraft(val sticker: JSONObject, val pollKey: String? = null)

private val STICKER_INK = Color(0xFF1D1B18)

/** status-stickers.tsx Card: white on any background, as a sticker would be, with its kind over it. */
@Composable
private fun StickerCard(label: String, icon: LineIcon, content: @Composable () -> Unit) {
    val shape = RoundedCornerShape(26.dp)
    Column(
        Modifier.width(STICKER_WIDTH.dp)
            .dropShadow(shape, Shadow(radius = 48.dp, spread = (-20).dp, color = Color.Black.copy(alpha = 0.6f), offset = DpOffset(0.dp, 22.dp)))
            .clip(shape).background(Color.White.copy(alpha = 0.97f)).border(1.dp, Color.Black.copy(alpha = 0.04f), shape)
            .padding(start = 16.dp, end = 16.dp, top = 14.dp, bottom = 16.dp),
    ) {
        Row(Modifier.fillMaxWidth().padding(bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, STICKER_INK.copy(alpha = 0.55f), size = 13.dp, stroke = 2.2f)
            Txt(label, P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = STICKER_INK.copy(alpha = 0.55f), weight = FontWeight.SemiBold)
        }
        content()
    }
}

/** "compose" (in the composer), "own" (the poster's), "other" (anyone else's). */
enum class StickerMode { Compose, Own, Other }

/** A question sticker: the poster sees where answers go; anyone else types one, which goes to the poster as a private reply. */
@Composable
fun QuestionSticker(prompt: String, mode: StickerMode, ownerName: String = "", onAnswer: (suspend (String) -> Boolean)? = null, onTyping: (Boolean) -> Unit = {}) {
    val scope = rememberCoroutineScope()
    var text by remember { mutableStateOf("") }
    var sent by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    val focus = androidx.compose.ui.platform.LocalFocusManager.current
    val submit = {
        val words = text.trim()
        if (words.isNotEmpty() && onAnswer != null && !busy) {
            busy = true
            scope.launch {
                val ok = onAnswer(words)
                busy = false
                if (ok) { text = ""; sent = true; onTyping(false); focus.clearFocus() }
            }
        }
    }
    StickerCard(t("status.sticker.question"), Lucide.messageCircleQuestion) {
        Txt(prompt, P.type.title.copy(fontSize = 18.sp, lineHeight = 24.75.sp, letterSpacing = (-0.18).sp), color = STICKER_INK, weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
        val box = Modifier.padding(top = 12.dp).fillMaxWidth().height(44.dp).clip(RoundedCornerShape(16.dp)).background(STICKER_INK.copy(alpha = 0.06f))
        if (mode == StickerMode.Other) {
            AnimatedContent(sent, label = "answer") { done ->
                if (done) Row(box, horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Lucide.check, STICKER_INK, size = 16.dp, stroke = 2.4f)
                    Txt(t("status.sticker.answerSent", "name" to ownerName), P.type.subhead.copy(fontSize = 14.sp), color = STICKER_INK, weight = FontWeight.Medium, maxLines = 1)
                } else Row(box.padding(start = 14.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                        if (text.isEmpty()) Txt(t("status.sticker.answerPlaceholder"), P.type.body.copy(fontSize = 15.sp), color = STICKER_INK.copy(alpha = 0.45f), maxLines = 1)
                        BasicTextField(
                            text, { if (it.length <= 1000) text = it }, singleLine = true,
                            textStyle = P.type.body.copy(fontSize = 15.sp, color = STICKER_INK), cursorBrush = SolidColor(STICKER_INK),
                            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send), keyboardActions = KeyboardActions(onSend = { submit() }),
                            modifier = Modifier.fillMaxWidth().onFocusChanged { onTyping(it.isFocused) },
                        )
                    }
                    AnimatedVisibility(text.isNotBlank(), enter = fadeIn() + scaleIn(initialScale = 0.7f), exit = fadeOut() + scaleOut(targetScale = 0.7f)) {
                        Box(Modifier.size(36.dp).metal(P.colors, RoundedCornerShape(12.dp)).press(scaleTo = 0.92f) { submit() }, contentAlignment = Alignment.Center) {
                            Icon(app.parley.android.ui.icons.Glyphs.send, P.colors.metalText, size = 16.dp, stroke = 2f)
                        }
                    }
                }
            }
        } else Box(box.padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
            Txt(if (mode == StickerMode.Own) t("status.sticker.answersToChats") else t("status.sticker.answerPlaceholder"), P.type.subhead.copy(fontSize = 13.5.sp), color = STICKER_INK.copy(alpha = 0.55f), align = TextAlign.Center, maxLines = 1)
        }
    }
}

private fun optionsOf(sticker: JSONObject): List<String> = sticker.optJSONArray("options")?.let { a -> (0 until a.length()).map { a.optString(it) } } ?: emptyList()

/** One opened vote on the poster's poll: who and which option. */
data class Vote(val id: String, val choice: Int, val at: Long)

fun tallyOf(meta: JSONObject?): List<Vote> = meta?.optJSONArray("tally")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) }.map { Vote(it.optString("id"), it.optInt("choice"), it.optLong("at")) } } ?: emptyList()

/** A poll sticker: anyone but the poster picks an option (and can change it); only the poster sees how many picked each, and who. */
@Composable
fun PollSticker(sticker: JSONObject, mode: StickerMode, ownerName: String = "", myChoice: Int? = null, tally: List<Vote> = emptyList(), onVote: (Int) -> Unit = {}, onResults: () -> Unit = {}) {
    val options = optionsOf(sticker)
    val counts = options.indices.map { i -> tally.count { it.choice == i } }
    val total = counts.sum()
    val percent = java.text.NumberFormat.getPercentInstance(app.parley.android.data.Fmt.javaLocale).apply { maximumFractionDigits = 0 }
    StickerCard(t("status.sticker.poll"), Lucide.barChart3) {
        Txt(sticker.optString("question"), P.type.title.copy(fontSize = 17.sp, lineHeight = 23.4.sp, letterSpacing = (-0.17).sp), color = STICKER_INK, weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp))
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            options.forEachIndexed { i, o ->
                val shape = RoundedCornerShape(14.dp)
                when (mode) {
                    StickerMode.Own -> {
                        val share by animateFloatAsState(if (total > 0) counts[i].toFloat() / total else 0f, tween(420), label = "share")
                        Box(Modifier.fillMaxWidth().height(44.dp).clip(shape).background(STICKER_INK.copy(alpha = 0.06f))) {
                            Box(Modifier.fillMaxHeight().fillMaxWidth(share).background(STICKER_INK.copy(alpha = 0.12f)))
                            Row(Modifier.fillMaxWidth().fillMaxHeight().padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                                Txt(o, P.type.bodyMedium.copy(fontSize = 14.5.sp), color = STICKER_INK, maxLines = 1, modifier = Modifier.weight(1f))
                                Txt(percent.format(if (total > 0) counts[i].toDouble() / total else 0.0), P.type.footnote.copy(fontSize = 13.sp), color = STICKER_INK, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 8.dp))
                            }
                        }
                    }
                    StickerMode.Compose -> Box(Modifier.fillMaxWidth().height(44.dp).clip(shape).background(STICKER_INK.copy(alpha = 0.06f)).padding(horizontal = 14.dp), contentAlignment = Alignment.CenterStart) {
                        Txt(o, P.type.bodyMedium.copy(fontSize = 14.5.sp), color = STICKER_INK, maxLines = 1)
                    }
                    StickerMode.Other -> {
                        val picked = myChoice == i
                        Row(
                            Modifier.fillMaxWidth().height(44.dp).graphicsLayer { alpha = if (myChoice != null && !picked) 0.7f else 1f }
                                .then(if (picked) Modifier.metal(P.colors, shape) else Modifier.clip(shape).background(STICKER_INK.copy(alpha = 0.06f)))
                                .press(scaleTo = 0.98f) { onVote(i) }.padding(horizontal = 14.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Txt(o, P.type.bodyMedium.copy(fontSize = 14.5.sp), color = if (picked) P.colors.metalText else STICKER_INK, maxLines = 1, modifier = Modifier.weight(1f))
                            AnimatedVisibility(picked, enter = fadeIn() + scaleIn(initialScale = 0.4f), exit = fadeOut()) { Icon(Lucide.check, P.colors.metalText, size = 16.dp, stroke = 2.6f) }
                        }
                    }
                }
            }
        }
        if (mode == StickerMode.Own) Row(
            Modifier.padding(top = 10.dp).fillMaxWidth().height(36.dp).clip(CircleShape).press(scaleTo = 0.97f, onClick = onResults),
            horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Lucide.users, STICKER_INK.copy(alpha = 0.7f), size = 14.dp, stroke = 2.2f)
            Txt(if (total > 0) t("status.sticker.votes", "count" to total) else t("status.sticker.noVotes"), P.type.footnote.copy(fontSize = 13.sp), color = STICKER_INK.copy(alpha = 0.7f), weight = FontWeight.SemiBold)
        } else Txt(
            if (mode == StickerMode.Compose) t("status.sticker.onlyYou") else t("status.sticker.onlyOwner", "name" to ownerName),
            P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.5.sp), color = STICKER_INK.copy(alpha = 0.5f), align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(top = 10.dp),
        )
    }
}

/** The poll's results for the poster, in the viewers sheet: each option, how many picked it, and who. */
@Composable
fun PollResults(sticker: JSONObject, tally: List<Vote>) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val options = optionsOf(sticker)
    val total = tally.size
    val percent = java.text.NumberFormat.getPercentInstance(app.parley.android.data.Fmt.javaLocale).apply { maximumFractionDigits = 0 }
    Column(Modifier.fillMaxWidth().padding(bottom = 16.dp).clip(RoundedCornerShape(22.dp)).background(c.foreground.copy(alpha = 0.04f)).padding(14.dp)) {
        Row(Modifier.padding(start = 2.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Lucide.barChart3, c.mutedForeground, size = 15.dp, stroke = 2f, modifier = Modifier.padding(end = 6.dp))
            Txt(sticker.optString("question"), P.type.headline.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold)
        }
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            options.forEachIndexed { i, o ->
                val voters = tally.filter { it.choice == i }.sortedByDescending { it.at }
                val share = if (total > 0) voters.size.toFloat() / total else 0f
                Column {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Txt(o, P.type.bodyMedium.copy(fontSize = 14.sp), maxLines = 1, modifier = Modifier.weight(1f))
                        Txt(t("status.sticker.votes", "count" to voters.size) + " · " + percent.format(share.toDouble()), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                    }
                    val grown by animateFloatAsState(share, tween(420), label = "bar")
                    Box(Modifier.padding(top = 4.dp).fillMaxWidth().height(5.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.08f))) {
                        Box(Modifier.fillMaxHeight().fillMaxWidth(grown).metal(c, CircleShape))
                    }
                    if (voters.isNotEmpty()) androidx.compose.foundation.layout.FlowRow(Modifier.padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        voters.forEach { v ->
                            val u = repo.person(v.id) ?: return@forEach
                            Row(Modifier.glass(c, CircleShape).padding(start = 2.dp, end = 10.dp, top = 2.dp, bottom = 2.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Avatar(u.name, u.hue, u.photo, 20.dp)
                                Txt(u.name.substringBefore(' '), P.type.footnote.copy(fontSize = 12.5.sp), weight = FontWeight.Medium)
                            }
                        }
                    }
                }
            }
        }
    }
}

/**
 * status-stickers.tsx StickerSheet: making or changing the sticker. A question or a poll; a poll gets its key pair when it's first
 * made, and changing its words keeps the pair. A changed sticker stays where it was put.
 */
fun stickerSheet(draft: StickerDraft?, start: String?, onDone: (StickerDraft) -> Unit, onRemove: () -> Unit) {
    Sheets.show(if (draft != null) t("status.sticker.editTitle") else t("status.sticker.title")) { close ->
        val c = P.colors
        val s = draft?.sticker
        var kind by remember { mutableStateOf(start ?: s?.optString("kind")?.takeIf { it.isNotEmpty() } ?: "question") }
        var prompt by remember { mutableStateOf(if (s?.optString("kind") == "question") s.optString("prompt") else "") }
        var question by remember { mutableStateOf(if (s?.optString("kind") == "poll") s.optString("question") else "") }
        val options = remember { mutableStateListOf<String>().apply { addAll(if (s?.optString("kind") == "poll") optionsOf(s) else listOf("", "")) } }
        val filled = options.map { it.trim() }.filter { it.isNotEmpty() }
        val valid = kind == "question" || (question.isNotBlank() && filled.size >= POLL_OPTIONS_MIN)
        val done = {
            if (valid) {
                val place = JSONObject()
                if (s != null) for (k in listOf("x", "dy", "y", "s", "r")) if (s.has(k)) place.put(k, s.get(k)) else Unit
                else place.put("x", 0.5).put("dy", 0.5)
                val out = JSONObject(place.toString())
                if (kind == "question") {
                    out.put("kind", "question").put("prompt", prompt.trim().ifEmpty { t("status.sticker.questionDefault") })
                    onDone(StickerDraft(out))
                } else {
                    // A poll keeps its key pair while it's edited; a new one is made for a new poll.
                    val keys = if (s?.optString("kind") == "poll" && draft.pollKey != null) JSONObject().put("pub", s.optString("pub")).put("priv", draft.pollKey)
                    else JSONObject(ParleyApp.instance.repo.engine.newPollKeys())
                    out.put("kind", "poll").put("question", question.trim()).put("options", JSONArray(filled)).put("pub", keys.optString("pub"))
                    onDone(StickerDraft(out, keys.optString("priv")))
                }
                close()
            }
        }
        val field = Modifier.fillMaxWidth().height(48.dp).glass(c, RoundedCornerShape(16.dp)).padding(horizontal = 16.dp)
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Segmented(listOf("question" to t("status.sticker.question"), "poll" to t("status.sticker.poll")), kind) { kind = it }
            AnimatedContent(kind, transitionSpec = {
                val toPoll = targetState == "poll"
                (slideInHorizontally { if (toPoll) it / 14 else -it / 14 } + fadeIn()).togetherWith(slideOutHorizontally { if (toPoll) -it / 14 else it / 14 } + fadeOut())
            }, label = "kind") { k ->
                if (k == "question") Box(field, contentAlignment = Alignment.CenterStart) {
                    if (prompt.isEmpty()) Txt(t("status.sticker.questionDefault"), P.type.body.copy(fontSize = 15.5.sp), color = c.mutedForeground, maxLines = 1)
                    BasicTextField(prompt, { if (it.length <= STICKER_PROMPT_MAX) prompt = it }, singleLine = true, textStyle = P.type.body.copy(fontSize = 15.5.sp, color = c.foreground), cursorBrush = SolidColor(c.foreground), keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done), keyboardActions = KeyboardActions(onDone = { done() }), modifier = Modifier.fillMaxWidth())
                } else Column {
                    Box(field, contentAlignment = Alignment.CenterStart) {
                        if (question.isEmpty()) Txt(t("status.sticker.pollQuestion"), P.type.body.copy(fontSize = 15.5.sp), color = c.mutedForeground, maxLines = 1)
                        BasicTextField(question, { if (it.length <= STICKER_PROMPT_MAX) question = it }, singleLine = true, textStyle = P.type.body.copy(fontSize = 15.5.sp, color = c.foreground), cursorBrush = SolidColor(c.foreground), modifier = Modifier.fillMaxWidth())
                    }
                    Spacer(Modifier.height(10.dp))
                    options.forEachIndexed { i, o ->
                        Row(Modifier.padding(bottom = 10.dp).fillMaxWidth().height(48.dp).glass(c, RoundedCornerShape(16.dp)).padding(start = 16.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                                if (o.isEmpty()) Txt(t("thread.poll.option", "n" to i + 1), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, maxLines = 1)
                                BasicTextField(o, { if (it.length <= POLL_OPTION_MAX) options[i] = it }, singleLine = true, textStyle = P.type.body.copy(fontSize = 15.sp, color = c.foreground), cursorBrush = SolidColor(c.foreground),
                                    keyboardOptions = KeyboardOptions(imeAction = if (i == options.lastIndex && options.size < POLL_OPTIONS_MAX) ImeAction.Next else ImeAction.Done),
                                    keyboardActions = KeyboardActions(onNext = { if (o.isNotBlank() && options.size < POLL_OPTIONS_MAX) options.add("") }),
                                    modifier = Modifier.fillMaxWidth())
                            }
                            val canRemove = options.size > POLL_OPTIONS_MIN
                            Box(Modifier.size(28.dp).graphicsLayer { alpha = if (canRemove) 1f else 0f; scaleX = if (canRemove) 1f else 0.5f; scaleY = scaleX }.clip(CircleShape).press(enabled = canRemove, scaleTo = 0.9f) { options.removeAt(i) }, contentAlignment = Alignment.Center) {
                                Icon(Lucide.minus, c.mutedForeground, size = 15.dp, stroke = 2f)
                            }
                        }
                    }
                    AnimatedVisibility(options.size < POLL_OPTIONS_MAX, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
                        Row(Modifier.fillMaxWidth().height(44.dp).clip(RoundedCornerShape(16.dp)).press(scaleTo = 0.98f) { if (options.size < POLL_OPTIONS_MAX) options.add("") }, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Lucide.plus, c.mutedForeground, size = 16.dp, stroke = 2f)
                            Txt(t("thread.poll.addOption"), P.type.subhead.copy(fontSize = 14.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                        }
                    }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                if (draft != null) Button("", Modifier.width(56.dp), ButtonKind.Glass, icon = Lucide.trash2) { onRemove(); close() }
                Button(t("common.done"), Modifier.weight(1f), enabled = valid, onClick = done)
            }
        }
    }
}

/** The tray's signs (status-place.tsx QuestionSign, PollSign): a shape filled with a gradient of its own and a white mark on it. */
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
