package app.parley.android.ai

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

/** assistant-settings.tsx in Settings > Chats: the on-device model, downloaded or deleted. */
@Composable
fun AiSettings(titled: Boolean = true) {
    val ctx = LocalContext.current
    LaunchedEffect(Unit) { AiEngine.init(ctx) }
    val engine by AiEngine.state.collectAsStateWithLifecycle()
    if (engine.phase == AiEngine.Phase.Unknown) return
    val size = Fmt.bytes(if (engine.size > 0) engine.size else engine.choice.bytes)
    val sub = when {
        engine.phase == AiEngine.Phase.Unsupported -> t("thread.ai.unsupportedPhone")
        engine.problem == AiEngine.Problem.Network -> t("assistant.problemNetwork")
        engine.problem == AiEngine.Problem.Space -> t("assistant.problemSpace", "size" to size)
        engine.phase == AiEngine.Phase.Downloading -> t("assistant.downloading", "done" to Fmt.bytes((engine.progress * engine.total).toLong()), "size" to Fmt.bytes(engine.total))
        AiEngine.downloaded -> t("assistant.modelKept", "size" to size)
        else -> t("assistant.modelAbsent")
    }
    if (titled) GroupTitle(t("assistant.settingsTitle"))
    Group {
        SettingRow(
            Lucide.sparkles, t("assistant.modelRow"), sub,
            chevron = false,
            last = !AiEngine.downloaded,
            trailingButton = when (engine.phase) {
                AiEngine.Phase.Absent -> t("assistant.download", "size" to size) to { AiEngine.startDownload() }
                AiEngine.Phase.Downloading -> t("assistant.cancel") to { AiEngine.cancelDownload() }
                else -> null
            },
        ) {}
        if (AiEngine.downloaded) SettingRow(Lucide.trash, t("assistant.delete"), danger = true, chevron = false, last = true) {
            Confirm.show(t("assistant.deleteTitle"), t("assistant.deleteBody"), t("assistant.delete"), danger = true) {
                AiEngine.delete()
                Toasts.show(t("assistant.deleted"))
            }
        }
    }
}

/**
 * Parley AI's own settings, from its chat (assistant-settings.tsx): the model, whether its chat sits at the top of Chats, and
 * clearing what was asked. Everything here is kept on this phone only.
 */
@Composable
fun AiSettingsScreen(nav: app.parley.android.ui.nav.Navigator) {
    val inList by AiChatStore.inList.collectAsStateWithLifecycle()
    val turns by AiChatStore.turns.collectAsStateWithLifecycle()
    app.parley.android.ui.settings.SettingsPage(nav, t("assistant.chatSettings")) {
        AiSettings(titled = false)
        Group {
            app.parley.android.ui.settings.ToggleRow(t("assistant.inListRow"), t("assistant.inListSub"), inList, last = true, icon = Lucide.messageCircle) { AiChatStore.setInList(it) }
        }
        Group {
            SettingRow(Lucide.trash, t("assistant.chatClear"), danger = true, chevron = false, last = true) {
                if (turns.isEmpty()) return@SettingRow
                Confirm.show(t("assistant.chatClearTitle"), t("assistant.chatClearBody"), t("assistant.chatClear"), danger = true) {
                    AiChatStore.clear()
                    Toasts.show(t("assistant.chatCleared"))
                }
            }
        }
        app.parley.android.ui.components.Txt(
            t("assistant.settingsNote"),
            app.parley.android.ui.theme.P.type.footnote,
            color = app.parley.android.ui.theme.P.colors.mutedForeground,
            modifier = Modifier.padding(start = 32.dp, end = 32.dp, bottom = 32.dp),
        )
    }
}
