package app.parley.android.ui.thread

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.Fmt
import app.parley.android.data.Transcribe
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import uniffi.parley_core.MessageRow

/** The words that came with a voice message, or the ones this phone wrote down. */
internal fun wordsOf(m: MessageRow): String? =
    (if (m.metaJson.contains("\"transcript\"")) runCatching { org.json.JSONObject(m.metaJson).optString("transcript").trim() }.getOrNull()?.takeIf { it.isNotEmpty() } else null) ?: Transcribe.words(m.id)

/** From a voice message's menu: its words shown or put away, or written down first. */
internal fun toggleWords(m: MessageRow) {
    if (wordsOf(m) != null) Transcribe.open[m.id] = Transcribe.open[m.id] != true
    else m.media.firstOrNull()?.let { Transcribe.start(m.id, it.src) }
}

/**
 * A voice message's words, opening under it (messages.tsx, HeardWords). While it plays each word comes up as it is said; `progress`
 * is how far it has played, or null when it isn't.
 */
@Composable
internal fun VoiceWords(m: MessageRow, fg: Color, progress: Float?) = VoiceWordsOf(m.id, wordsOf(m), fg, progress)

@Composable
internal fun VoiceWordsOf(id: String, words: String?, fg: Color, progress: Float?) {
    val now = Transcribe.heard[id]
    AnimatedVisibility(
        Transcribe.open[id] == true,
        enter = expandVertically(Motion.springOf(0.38f, 0.1f)) + fadeIn(tween(220, 60)),
        exit = shrinkVertically(tween(240, easing = Motion.Push)) + fadeOut(tween(140)),
    ) {
        Column(Modifier.drawBehind { drawLine(fg.copy(alpha = 0.12f), Offset(12.dp.toPx(), 0f), Offset(size.width - 12.dp.toPx(), 0f), 1.dp.toPx()) }.padding(start = 12.dp, end = 12.dp, top = 8.dp, bottom = 9.dp)) {
            if (words != null) {
                val parts = remember(words) { Regex("\\S+\\s*").findAll(words).map { it.value }.toList() }
                val said = progress?.let { it * words.length }
                BasicText(
                    buildAnnotatedString {
                        var at = 0
                        for (p in parts) {
                            // Each word up over the few letters before it, longer words taking longer, as they do to say.
                            val k = if (said == null) 1f else ((said - at + 5f) / 7f).coerceIn(0f, 1f)
                            withStyle(SpanStyle(color = fg.copy(alpha = 0.32f + 0.68f * k))) { append(p) }
                            at += p.length
                        }
                    },
                    style = P.type.body.copy(fontSize = 14.sp, lineHeight = 19.sp),
                )
            } else {
                val note = P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp)
                val language = Fmt.javaLocale.getDisplayLanguage(Fmt.javaLocale)
                if (now is Transcribe.Heard.Failed) Txt(
                    when (now.why) {
                        "phone" -> t("thread.voice.cantPhone")
                        "language" -> t("thread.voice.cantLanguagePhone", "language" to language)
                        "later" -> t("thread.voice.readyLater", "language" to language)
                        "noWords" -> t("thread.voice.noWords")
                        "tooLong" -> t("thread.voice.tooLong")
                        "microphone" -> t("thread.voice.needsMicrophone")
                        else -> t("thread.voice.transcribeFailed")
                    }, note, color = fg.copy(alpha = 0.75f),
                ) else Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    app.parley.android.ui.components.StateRing(null, fg.copy(alpha = 0.75f), 12.dp)
                    Txt(if (now is Transcribe.Heard.Preparing) t("thread.voice.gettingReadyPhone", "language" to language) else t("thread.voice.transcribing"), note, color = fg.copy(alpha = 0.75f))
                }
            }
        }
    }
}
