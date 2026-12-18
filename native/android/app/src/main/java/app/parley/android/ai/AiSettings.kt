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

/** assistant-settings.tsx in Settings > Chats: the on-device model (download, delete) and which one, Light or Sharper. */
@Composable
fun AiSettings() {
    val ctx = LocalContext.current
    LaunchedEffect(Unit) { AiEngine.init(ctx) }
    val engine by AiEngine.state.collectAsStateWithLifecycle()
    if (engine.phase == AiEngine.Phase.Unknown) return
    val size = Fmt.bytes(if (engine.size > 0) engine.size else engine.choice.bytes)
    val sub = when {
        engine.phase == AiEngine.Phase.Unsupported -> t("assistant.modelUnsupported")
        engine.problem == AiEngine.Problem.Network -> t("assistant.problemNetwork")
        engine.problem == AiEngine.Problem.Space -> t("assistant.problemSpace", "size" to size)
        engine.phase == AiEngine.Phase.Downloading -> t("assistant.downloading", "done" to Fmt.bytes((engine.progress * engine.total).toLong()), "size" to Fmt.bytes(engine.total))
        AiEngine.downloaded -> t("assistant.modelKept", "size" to size)
        else -> t("assistant.modelAbsent")
    }
    GroupTitle(t("assistant.settingsTitle"))
    Group {
        SettingRow(
            Lucide.sparkles, t("assistant.modelRow"), sub,
            value = if (AiEngine.downloaded) engine.choice.name else null,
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
