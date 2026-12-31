package app.parley.android.ui.settings

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Dialogs
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

private const val EVERY = 3 * 60 * 60_000L

/**
 * This account's own watch on Parley's key directory (key-directory.tsx): a while after the app opens, and every few hours it stays
 * open, every key listed for the account is read. One that isn't a device of theirs is said once, whatever is on screen.
 */
@Composable
internal fun DirectoryWatch(nav: app.parley.android.ui.nav.Navigator) {
    LaunchedEffect(Unit) {
        val repo = ParleyApp.instance.repo
        app.parley.android.data.rest(8_000)
        while (true) {
            val found = withContext(Dispatchers.IO) { runCatching { repo.engine.directoryAudit() }.getOrNull() }
            if (found != null && repo.settings.value.optBoolean("securityAlerts", true)) {
                val strange = found == "unknownDevice"
                Dialogs.show(
                    t(if (strange) "settings.security.directoryTitle" else "settings.security.directoryCheckTitle"), t(if (strange) "settings.security.directoryBody" else "settings.security.directoryCheckBody"),
                    listOfNotNull(Dialogs.Action(t("common.close")), if (strange) Dialogs.Action(t("settings.section.devices"), Dialogs.Kind.Main) { nav.push(app.parley.android.ui.nav.Route.Devices) } else null),
                )
            }
            app.parley.android.data.rest(EVERY)
        }
    }
}

/** Under a safety number: whether the person's keys are in the directory everyone sees, looked at as the page opens. */
@Composable
internal fun DirectoryLine(userId: String, name: String) {
    val c = P.colors
    // -1 while it is being looked at; then when they were found there, 0 for a check that failed, null when it couldn't be made.
    var at by remember(userId) { mutableStateOf<Long?>(-1L) }
    LaunchedEffect(userId) { at = withContext(Dispatchers.IO) { runCatching { ParleyApp.instance.repo.engine.directoryCheck(userId) }.getOrNull() } }
    AnimatedContent(at, Modifier.fillMaxWidth().padding(top = 16.dp), transitionSpec = { fadeIn(tween(220)) togetherWith fadeOut(tween(120)) }, label = "directory") { on ->
        if (on == 0L) Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(c.danger.copy(alpha = 0.1f)).padding(14.dp).testTag("directory-failed"), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Icon(Lucide.shieldAlert, c.danger, size = 24.dp, stroke = 1.9f)
            Column(Modifier.weight(1f)) {
                Txt(t("info.encryption.directory.failed"), P.type.bodyMedium.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, color = c.danger)
                Txt(t("info.encryption.directory.failedBody", "name" to name), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.danger, modifier = Modifier.padding(top = 2.dp))
            }
        } else Row(Modifier.fillMaxWidth().testTag(if (on != null && on > 0) "directory-ok" else "directory-wait"), Arrangement.Center, Alignment.CenterVertically) {
            Icon(Lucide.listChecks, c.mutedForeground, Modifier.padding(end = 7.dp), size = 15.dp, stroke = 1.9f)
            Txt(if (on == null) t("info.encryption.directory.unchecked") else if (on < 0) t("info.encryption.directory.checking") else t("info.encryption.directory.checked", "when" to Fmt.clock(on)), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, maxLines = 2)
        }
    }
}
