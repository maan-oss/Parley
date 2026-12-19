package app.parley.android.ai

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.AssistantFace
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P

/** assistant-row.tsx: Parley AI's row above the chats, as Meta AI sits in WhatsApp's: the bird, its name, the last thing said. */
@Composable
fun AiRow(nav: Navigator) {
    val c = P.colors
    val turns by AiChatStore.turns.collectAsStateWithLifecycle()
    val last = turns.lastOrNull()
    val said = last?.let { l -> l.text.ifEmpty { l.points.firstOrNull()?.text ?: l.asks.firstOrNull()?.text ?: l.subject?.let { t("thread.ai.catchMe", "name" to it.name) } ?: "" } }.orEmpty()
    val preview = said.replace("**", "").replace(Regex("\\s+"), " ").trim().ifEmpty { t("thread.ai.placeholder") }
    Row(
        Modifier.fillMaxWidth().press(scaleTo = 0.99f) { nav.push(Route.ParleyAi) }.padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        AssistantFace(52.dp)
        Column(Modifier.weight(1f).offset(y = (-4).dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically) {
                    Txt(t("assistant.name"), P.type.headline.copy(fontSize = 15.5.sp), maxLines = 1)
                    Spacer(Modifier.width(6.dp))
                    AiBadge()
                }
                if (last != null) {
                    Spacer(Modifier.width(8.dp))
                    Txt(Fmt.listTime(last.at), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground)
                }
            }
            Spacer(Modifier.height(2.dp))
            Txt(preview, P.type.subhead.copy(fontSize = 14.sp), color = c.mutedForeground, maxLines = 1, weight = FontWeight.Normal)
        }
    }
}
