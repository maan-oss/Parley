package app.parley.android.ui.thread

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.VoicePlayer
import app.parley.android.data.t
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import uniffi.parley_core.MessageRow

/**
 * The moment of a voice or video message an answer is to. Answered while it plays, or paused part way, the answer is to that moment:
 * its quote says which, and pressed, plays from there.
 */
object Moments {
    val at = mutableStateMapOf<String, Int>()

    fun choose(chatId: String, m: MessageRow?) {
        val now = VoicePlayer.now.value
        val ms = if (m != null && now?.id == m.id && VoicePlayer.spoken(m)) now.positionMs else 0
        if (ms >= 1000) { at[chatId] = ms / 1000; VoicePlayer.pause() } else at.remove(chatId)
    }

    fun take(chatId: String): Int? = at.remove(chatId)

    fun of(metaJson: String): Int? = if (!metaJson.contains("\"replyAt\"")) null else runCatching { org.json.JSONObject(metaJson).optDouble("replyAt", -1.0) }.getOrNull()?.takeIf { it >= 0 }?.toInt()

    fun text(s: Int) = "%d:%02d".format(s / 60, s % 60)

    fun play(chatId: String, messageId: String, s: Int) {
        val repo = ParleyApp.instance.repo
        repo.scope.launch {
            val m = repo.engine.messages(chatId, null, 2000).firstOrNull { it.id == messageId } ?: return@launch
            if (VoicePlayer.spoken(m)) kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Main) { VoicePlayer.playFrom(m, s * 1000L) }
        }
    }
}

/** The moment, as a small mark: a play sign and the time. */
@Composable
internal fun MomentMark(s: Int, ink: Color, modifier: Modifier = Modifier) {
    Row(modifier.clip(CircleShape).background(ink.copy(alpha = 0.12f)).padding(start = 5.dp, end = 7.dp, top = 1.5.dp, bottom = 1.5.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(PlayMark, ink, size = 10.dp, filled = true, stroke = 1.5f)
        Spacer(Modifier.width(3.dp))
        Txt(Moments.text(s), P.type.caption.copy(fontSize = 11.sp, lineHeight = 14.sp, fontFeatureSettings = "tnum"), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
    }
}

/** Just sent: for a few seconds it can be taken back, from everyone, with nothing left where it was. */
object UndoSend {
    class Sent(val id: String, val words: String?)
    val last = mutableStateMapOf<String, Sent>()
    const val MS = 5000
    val on: Boolean get() = ParleyApp.instance.repo.settings.value.optBoolean("undoSend", true)

    fun sent(chatId: String, id: String?, words: String? = null) { if (id != null && on) last[chatId] = Sent(id, words) }

    fun undo(chatId: String) {
        val s = last.remove(chatId) ?: return
        val repo = ParleyApp.instance.repo
        repo.scope.launch { repo.engine.undoSend(s.id) }
        // Words go back in the box, to be put right and sent again.
        if (s.words != null && ComposerWords.text[chatId]?.invoke().isNullOrEmpty()) ComposerWords.put[chatId]?.invoke(s.words)
    }
}

/** Undo, over the start of the message box, its ring running out. */
@Composable
internal fun UndoPill(chatId: String, modifier: Modifier = Modifier) {
    val c = P.colors
    // Once the message has landed: shown as it flew, the message went over it on its way up and under it as it came down.
    val now = UndoSend.last[chatId]?.takeIf { SendFlight.flying.isEmpty() && SendFlight.leaving[chatId] == null }
    var shown by remember { mutableStateOf(now) }
    if (now != null) shown = now
    val left = remember { Animatable(1f) }
    LaunchedEffect(now?.id) {
        if (now == null) return@LaunchedEffect
        left.snapTo(1f)
        left.animateTo(0f, tween(UndoSend.MS, easing = LinearEasing))
        if (UndoSend.last[chatId]?.id == now.id) UndoSend.last.remove(chatId)
    }
    val k by animateFloatAsState(if (now != null) 1f else 0f, if (now != null) Motion.springOf(0.32f, 0.2f) else tween(90), label = "undo")
    if (shown == null || (now == null && k < 0.01f)) return
    Row(
        modifier.graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = k.coerceIn(0f, 1f); val z = 0.8f + 0.2f * k; scaleX = z; scaleY = z; translationY = (1f - k) * 14.dp.toPx() }
            .height(36.dp).glass(c, CircleShape, floating = true).semantics { contentDescription = t("settings.chats.undoSend"); role = Role.Button }
            .press(enabled = now != null, haptic = true) { UndoSend.undo(chatId) }.padding(start = 8.dp, end = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(22.dp), contentAlignment = Alignment.Center) {
            Canvas(Modifier.size(22.dp)) {
                val w = 2.dp.toPx()
                val o = androidx.compose.ui.geometry.Offset(w / 2, w / 2); val s = androidx.compose.ui.geometry.Size(size.width - w, size.height - w)
                drawArc(c.foreground.copy(alpha = 0.14f), 0f, 360f, false, o, s, style = Stroke(w))
                drawArc(c.foreground, -90f, 360f * left.value, false, o, s, style = Stroke(w, cap = StrokeCap.Round))
            }
            Icon(Lucide.undo2, c.foreground, size = 11.dp, stroke = 2.4f)
        }
        Spacer(Modifier.width(7.dp))
        Txt(t("chats.plan.undo"), P.type.callout.copy(fontSize = 14.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
    }
}

/**
 * The send key held: the words lift out of the box as the message they will be, over the chat out of focus, and under them how else
 * they can go: with no sound, at a time, or when the other person is next online.
 */
internal fun sendMenu(chatId: String, words: String, home: () -> Rect?, direct: Boolean, replyTo: String?, onSilent: () -> Unit, onBooked: () -> Unit, face: @Composable () -> Unit) {
    val id = "send:$chatId"
    Menus.show(MenuSpec(
        buildList {
            add(MenuItem("silent", t("thread.send.silent"), Lucide.bellOff) { Menus.vanish(id); onSilent() })
            add(MenuItem("later", t("thread.schedule.menu"), Lucide.calendarClock) { scheduleFromMenu(chatId, direct, replyTo, onBooked) })
            if (direct) add(MenuItem("online", t("thread.schedule.actionOnline"), Lucide.wifi) {
                val repo = ParleyApp.instance.repo
                Menus.vanish(id)
                repo.scope.launch {
                    val ok = runCatching { org.json.JSONObject(repo.engine.scheduleText(chatId, words, replyTo, app.parley.android.ui.updates.WHEN_ONLINE)).optBoolean("ok") }.getOrDefault(false)
                    kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Main) {
                        if (ok) { ComposerWords.clear[chatId]?.invoke(); ComposerWords.booked[chatId] = (ComposerWords.booked[chatId] ?: 0) + 1; onBooked(); Toasts.show(t("thread.schedule.actionOnline")) }
                        else Toasts.show(t("errors.sync.offline"))
                    }
                }
            })
        },
        lift = app.parley.android.ui.components.Lift(id, home, face),
        anchor = home(),
    ))
}
