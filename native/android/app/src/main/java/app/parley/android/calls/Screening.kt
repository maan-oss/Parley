package app.parley.android.calls

import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch

// call-screening.tsx. Someone calls a person who isn't in touch with them and whose Calls from unknown people is "Ask why they're
// calling": before anything rings they say who they are and why, typed or spoken. It goes sealed, and shows on the ring.

internal const val MAX_REASON = 300

/** What rises in once, on the app's spring. */
@Composable
private fun Rises(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val k = remember { Animatable(if (still) 1f else 0f) }
    LaunchedEffect(Unit) { k.animateTo(1f, Motion.webSpring) }
    Box(modifier.graphicsLayer { alpha = k.value.coerceIn(0f, 1f); translationY = 12.dp.toPx() * (1f - k.value) }) { content() }
}

/** The caller's card, under the person's picture, while the call is screened. */
@Composable
internal fun ScreeningPanel(name: String, onSend: suspend (String) -> String?) {
    val first = name.substringBefore(' ').ifEmpty { name }
    var text by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val hears = rememberDictation { text = it.take(MAX_REASON) }
    val send = {
        val words = text.trim()
        if (words.isNotEmpty() && !busy) {
            hears.stop()
            busy = true
            error = null
            scope.launch {
                val failed = onSend(words)
                if (failed != null) { error = failed; busy = false }
            }
        }
        Unit
    }
    Rises(Modifier.fillMaxWidth().widthIn(max = 420.dp).padding(horizontal = 16.dp)) {
        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(CallCard).border(1.dp, Color.White.copy(alpha = 0.06f), RoundedCornerShape(24.dp)).padding(16.dp)) {
            Txt(t("calls.screening.title", "name" to first), P.type.headline.copy(fontSize = 16.sp, lineHeight = 21.sp), color = Color.White, weight = FontWeight.SemiBold)
            Txt(t("calls.screening.text", "name" to first), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 19.sp), color = Dim, modifier = Modifier.padding(top = 4.dp))
            val box = RoundedCornerShape(18.dp)
            Column(Modifier.padding(top = 14.dp).fillMaxWidth().clip(box).background(Color.Black.copy(alpha = 0.28f)).border(1.dp, if (hears.listening) TakeGreen.copy(alpha = 0.8f) else Color.White.copy(alpha = 0.1f), box)) {
                Box(Modifier.fillMaxWidth().heightIn(min = 72.dp, max = 132.dp).padding(start = 14.dp, end = 14.dp, top = 12.dp)) {
                    val style = P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp)
                    if (text.isEmpty()) Txt(if (hears.listening) t("calls.screening.listening") else t("calls.screening.placeholder"), style, color = Color.White.copy(alpha = 0.42f))
                    val label = t("calls.screening.label")
                    BasicTextField(
                        text, { text = it.take(MAX_REASON) },
                        Modifier.fillMaxWidth().semantics { contentDescription = label },
                        textStyle = style.copy(color = Color.White),
                        cursorBrush = SolidColor(Color.White),
                        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, imeAction = ImeAction.Send),
                        keyboardActions = KeyboardActions(onSend = { send() }),
                        maxLines = 5,
                    )
                }
                Row(Modifier.fillMaxWidth().padding(start = 8.dp, end = 8.dp, top = 6.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (hears.able) Row(
                        Modifier.height(38.dp).clip(CircleShape).background(if (hears.listening) TakeGreen else Color.White.copy(alpha = 0.1f)).press(scaleTo = 0.96f) { if (hears.listening) hears.stop() else hears.start(text) }.padding(horizontal = 14.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Icon(if (hears.listening) Lucide.square else Lucide.mic, Color.White, size = if (hears.listening) 13.dp else 16.dp, stroke = 2f)
                        Txt(t(if (hears.listening) "calls.screening.stopSpeaking" else "calls.screening.speak"), P.type.subhead.copy(fontSize = 14.sp), color = Color.White, weight = FontWeight.Medium)
                    }
                    Spacer(Modifier.weight(1f))
                    val left = MAX_REASON - text.length
                    if (left <= 60) Txt(t("calls.screening.left", "count" to Fmt.number(left)), P.type.caption.copy(fontSize = 12.5.sp, fontFeatureSettings = "tnum"), color = Dim, modifier = Modifier.padding(end = 10.dp))
                    val ready = text.isNotBlank() && !busy
                    val say = t(if (busy) "calls.screening.sending" else "calls.screening.send")
                    Box(
                        Modifier.size(40.dp).graphicsLayer { alpha = if (ready) 1f else 0.38f }.clip(CircleShape).background(Ink).semantics { contentDescription = say }.press(scaleTo = 0.92f) { send() },
                        contentAlignment = Alignment.Center,
                    ) { Icon(Lucide.arrowUp, Stage, size = 19.dp, stroke = 2.6f) }
                }
            }
            error?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = Color(0xFFFFB4AB), modifier = Modifier.padding(start = 4.dp, top = 8.dp)) }
        }
    }
}

/** What the caller sent, once it has gone: their words as a bubble of theirs, and that the person has them. */
@Composable
internal fun ScreeningSent(name: String, words: String) = Rises(Modifier.fillMaxWidth().padding(horizontal = 24.dp)) {
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.End) {
        Box(Modifier.widthIn(max = 300.dp).clip(RoundedCornerShape(20.dp, 20.dp, 6.dp, 20.dp)).background(Color.White.copy(alpha = 0.12f)).padding(horizontal = 16.dp, vertical = 10.dp)) {
            Txt(words, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = Color.White, maxLines = 6)
        }
        Row(Modifier.padding(top = 6.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Icon(Lucide.check, Dim, size = 13.dp, stroke = 2.6f)
            Txt(t("calls.screening.sent", "name" to name.substringBefore(' ')), P.type.caption.copy(fontSize = 12.5.sp), color = Dim)
        }
    }
}

/** On the ring of a screened call: what the caller said, as a bubble from them. */
@Composable
internal fun ScreenedWords(words: String) = Rises(Modifier.fillMaxWidth().padding(horizontal = 24.dp)) {
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Icon(Lucide.shieldQuestion, Dim, size = 13.dp, stroke = 2.3f)
            Txt(t("calls.screening.ring"), P.type.caption.copy(fontSize = 12.5.sp), color = Dim, weight = FontWeight.Medium)
        }
        Box(Modifier.padding(top = 8.dp).widthIn(max = 320.dp).clip(RoundedCornerShape(20.dp)).background(Color.White.copy(alpha = 0.1f)).padding(horizontal = 16.dp, vertical = 11.dp)) {
            Txt(words, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp), color = Color.White, maxLines = 5)
        }
    }
}

/** Speech written down as it is spoken, by the phone itself: offered only where Android can do it without sending it anywhere. */
internal class Dictation(val able: Boolean, private val app: android.content.Context, private val onText: (String) -> Unit) {
    var listening by mutableStateOf(false)
        private set
    private var hears: SpeechRecognizer? = null

    fun start(base: String) {
        if (!able || Build.VERSION.SDK_INT < 31 || listening) return
        val r = runCatching { SpeechRecognizer.createOnDeviceSpeechRecognizer(app) }.getOrNull() ?: return
        fun put(b: Bundle?) {
            val said = b?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.trim().orEmpty()
            if (said.isNotEmpty()) onText(if (base.isBlank()) said else base.trim() + " " + said)
        }
        r.setRecognitionListener(object : RecognitionListener {
            override fun onPartialResults(b: Bundle?) = put(b)
            override fun onResults(b: Bundle?) { put(b); close() }
            // No speech, or no language for it on this phone: the box is still there to type in.
            override fun onError(e: Int) = close()
            override fun onReadyForSpeech(b: Bundle?) {}
            override fun onBeginningOfSpeech() {}
            override fun onRmsChanged(v: Float) {}
            override fun onBufferReceived(b: ByteArray?) {}
            override fun onEndOfSpeech() {}
            override fun onEvent(t: Int, b: Bundle?) {}
        })
        hears = r
        listening = true
        r.startListening(
            Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, Fmt.javaLocale.toLanguageTag()).putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true),
        )
    }

    fun stop() { runCatching { hears?.stopListening() } }

    fun close() {
        listening = false
        runCatching { hears?.destroy() }
        hears = null
    }
}

@Composable
private fun rememberDictation(onText: (String) -> Unit): Dictation {
    val app = LocalContext.current.applicationContext
    val d = remember {
        val able = Build.VERSION.SDK_INT >= 31 && runCatching { SpeechRecognizer.isOnDeviceRecognitionAvailable(app) }.getOrDefault(false) &&
            app.checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED
        Dictation(able, app, onText)
    }
    DisposableEffect(Unit) { onDispose { d.close() } }
    return d
}
