package app.parley.android.ai

import app.parley.android.ui.components.glass
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import app.parley.android.ui.components.AssistantFace
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.FaceMood
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.settings.ToggleRow
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.GroupTitle
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.Group
import app.parley.android.ui.settings.SettingRow

/** The model's state in a few words: what the settings card and the chat's download bar both say under their title. */
@Composable
internal fun modelLine(engine: AiEngine.State): String? {
    val size = Fmt.bytes(if (engine.size > 0) engine.size else engine.choice.bytes)
    return when {
        engine.phase == AiEngine.Phase.Unsupported -> t("thread.ai.unsupportedPhone")
        engine.problem == AiEngine.Problem.Wifi -> t("assistant.needWifi")
        engine.problem == AiEngine.Problem.Network -> t("assistant.problemNetwork")
        engine.problem == AiEngine.Problem.Space -> t("assistant.problemSpace", "size" to size)
        engine.phase == AiEngine.Phase.Downloading -> t("assistant.downloading", "done" to Fmt.bytes((engine.progress * engine.total).toLong()), "size" to Fmt.bytes(engine.total))
        else -> null
    }
}

/**
 * The model's key: a metal disc with the download arrow, which turns into a ring that fills as the model comes in, then into a
 * tick once it is on the phone. One shape all the way through, so each state grows out of the last.
 */
@Composable
internal fun ModelKey(engine: AiEngine.State, size: androidx.compose.ui.unit.Dp = 44.dp) {
    val c = P.colors
    val downloading = engine.phase == AiEngine.Phase.Downloading
    val face = when {
        downloading -> 1
        AiEngine.downloaded -> 2
        engine.problem == AiEngine.Problem.Wifi -> 3
        else -> 0
    }
    val progress by animateFloatAsState(if (downloading) engine.progress.coerceIn(0f, 1f) else if (face == 2) 1f else 0f, spring(dampingRatio = 1f, stiffness = 120f), label = "progress")
    Box(Modifier.size(size).metal(c, CircleShape), contentAlignment = Alignment.Center) {
        AnimatedContent(
            face,
            transitionSpec = { (scaleIn(spring(dampingRatio = 0.7f, stiffness = 420f), initialScale = 0.5f) + fadeIn(tween(160))) togetherWith (scaleOut(tween(140), targetScale = 0.5f) + fadeOut(tween(120))) },
            label = "key",
        ) { f ->
            when (f) {
                1 -> Box(Modifier.size(size * 0.6f).drawBehind {
                    val w = 2.6.dp.toPx()
                    drawArc(c.metalText.copy(alpha = 0.25f), 0f, 360f, false, style = Stroke(w))
                    drawArc(c.metalText, -90f, 360f * progress.coerceAtLeast(0.02f), false, style = Stroke(w, cap = StrokeCap.Round))
                })
                2 -> Icon(Lucide.check, c.metalText, size = size * 0.43f, stroke = 2.4f)
                3 -> Icon(Lucide.wifi, c.metalText, size = size * 0.43f, stroke = 2f)
                else -> Icon(Lucide.download, c.metalText, size = size * 0.43f, stroke = 2f)
            }
        }
    }
}

/**
 * Settings → Chats: one row that opens Parley AI's own page, saying in a word where the model is (assistant-settings.tsx
 * AssistantRow).
 */
@Composable
fun AiSettingsRow(nav: app.parley.android.ui.nav.Navigator) {
    val ctx = LocalContext.current
    LaunchedEffect(Unit) { AiEngine.init(ctx) }
    val engine by AiEngine.state.collectAsStateWithLifecycle()
    val sub = modelLine(engine) ?: if (AiEngine.downloaded) t("assistant.ready") else t("assistant.modelAbsent")
    Group { SettingRow(Lucide.sparkles, t("assistant.settingsTitle"), sub, last = true) { nav.push(app.parley.android.ui.nav.Route.AiSettings) } }
}

/**
 * Parley AI's own settings (assistant-settings.tsx), from its chat's header and from Settings → Chats. At the top, the bird and
 * the model: one key that downloads it, shows it coming in and then that it's here. Under it, real choices only: Wi-Fi only
 * downloads, whether the chat sits in Chats, clearing the chat, and deleting the model. No paragraphs.
 */
@Composable
fun AiSettingsScreen(nav: app.parley.android.ui.nav.Navigator) {
    val ctx = LocalContext.current
    LaunchedEffect(Unit) { AiEngine.init(ctx) }
    val c = P.colors
    val engine by AiEngine.state.collectAsStateWithLifecycle()
    val inList by AiChatStore.inList.collectAsStateWithLifecycle()
    val wifiOnly by AiEngine.wifiOnly.collectAsStateWithLifecycle()
    val turns by AiChatStore.turns.collectAsStateWithLifecycle()
    val downloading = engine.phase == AiEngine.Phase.Downloading
    val waiting = engine.problem == AiEngine.Problem.Wifi
    val size = Fmt.bytes(if (engine.size > 0) engine.size else engine.choice.bytes)
    // The bird works while its model comes in, and is pleased for a moment once it's here.
    var pleased by remember { mutableStateOf(false) }
    var was by remember { mutableStateOf(engine.phase) }
    LaunchedEffect(engine.phase) {
        if (was == AiEngine.Phase.Downloading && engine.phase == AiEngine.Phase.Present) {
            pleased = true
            delay(2400)
            pleased = false
        }
        was = engine.phase
    }
    val mood = when {
        downloading || waiting -> FaceMood.Thinking
        pleased -> FaceMood.Happy
        else -> FaceMood.Idle
    }
    app.parley.android.ui.settings.SettingsPage(nav, t("assistant.settingsTitle")) {
        if (engine.phase == AiEngine.Phase.Unknown) return@SettingsPage
        // The model, as one card: the bird, its name, a word on where the model is, and the key.
        Row(
            Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp).fillMaxWidth().glass(c, RoundedCornerShape(24.dp))
                .press(enabled = engine.phase == AiEngine.Phase.Absent && !waiting, scaleTo = 0.985f) { AiEngine.startDownload() }
                .animateContentSize(spring(dampingRatio = 0.9f, stiffness = 380f))
                .padding(start = 12.dp, end = 14.dp, top = 14.dp, bottom = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            AssistantFace(64.dp, mood, plate = false)
            Column(Modifier.weight(1f)) {
                Txt(t("assistant.name"), P.type.body.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, maxLines = 1)
                val line = modelLine(engine) ?: if (AiEngine.downloaded) "${t("assistant.ready")} · $size" else t("assistant.download", "size" to size)
                AnimatedContent(line, transitionSpec = { (fadeIn(tween(200)) + slideInVertically { it / 3 }) togetherWith (fadeOut(tween(140)) + slideOutVertically { -it / 3 }) }, label = "line") { words ->
                    Txt(words, P.type.caption.copy(fontSize = 13.sp, lineHeight = 17.sp), color = if (engine.problem != null && engine.problem != AiEngine.Problem.Wifi) c.danger else c.mutedForeground, maxLines = 2)
                }
            }
            AnimatedVisibility(downloading || waiting, enter = fadeIn() + scaleIn(initialScale = 0.7f), exit = fadeOut() + scaleOut(targetScale = 0.7f)) {
                CircleButton(Lucide.x, t("assistant.cancel"), size = 34.dp, iconSize = 16.dp) { AiEngine.cancelDownload() }
            }
            if (engine.phase != AiEngine.Phase.Unsupported) ModelKey(engine)
        }
        val showWifi = engine.phase != AiEngine.Phase.Unsupported && !AiEngine.downloaded
        val chatOn = app.parley.android.data.Release.AI_CHAT
        if (showWifi || chatOn) Group {
            if (showWifi) ToggleRow(t("assistant.wifiOnly"), null, wifiOnly, last = !chatOn, icon = Lucide.wifi) { AiEngine.setWifiOnly(it) }
            if (chatOn) ToggleRow(t("assistant.inListRow"), null, inList, last = true, icon = Lucide.messageCircle) { AiChatStore.setInList(it) }
        }
        val clearable = chatOn && turns.isNotEmpty()
        if (clearable || AiEngine.downloaded) Group {
            if (clearable) SettingRow(Lucide.eraser, t("assistant.chatClear"), danger = true, chevron = false, last = !AiEngine.downloaded) {
                Confirm.show(t("assistant.chatClearTitle"), t("assistant.chatClearBody"), t("assistant.chatClear"), danger = true) {
                    AiChatStore.clear()
                    Toasts.show(t("assistant.chatCleared"))
                }
            }
            if (AiEngine.downloaded) SettingRow(Lucide.trash, t("assistant.delete"), danger = true, chevron = false, last = true) {
                Confirm.show(t("assistant.deleteTitle"), t("assistant.deleteBody"), t("assistant.delete"), danger = true) {
                    AiEngine.delete()
                    Toasts.show(t("assistant.deleted"))
                }
            }
        }
    }
}
