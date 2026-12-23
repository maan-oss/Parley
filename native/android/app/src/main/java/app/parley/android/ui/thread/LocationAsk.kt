package app.parley.android.ui.thread

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import uniffi.parley_core.MessageRow

/**
 * What an ask needs from its chat: who has answered each one (by the ask's id), the other person's name in a chat of two, and
 * opening the location sheet to answer.
 */
class LocationAsks(val answers: Map<String, List<MessageRow>>, val other: String?, val answer: (String) -> Unit)

val LocalLocationAsks = compositionLocalOf { LocationAsks(emptyMap(), null) { } }

internal fun isLocationAsk(m: MessageRow) = m.kind == "text" && !m.deleted && !m.waiting && m.metaJson.contains("\"locAsk\":1")

/**
 * Asking where someone is (location-ask.tsx): one tap answers, which opens the location sheet, and what they send goes as a reply
 * to this, so the card then says they've answered. Nothing is shared until they choose to.
 */
@Composable
internal fun LocationAskBlock(m: MessageRow, fg: Color, stamp: @Composable () -> Unit) {
    val asks = LocalLocationAsks.current
    val first = { n: String -> n.trim().split(" ").first() }
    val answers = asks.answers[m.id].orEmpty().filter { it.senderId != m.senderId }
    val title = if (!m.mine) t("thread.askLocation.asked", "name" to first(m.senderName)) else if (asks.other != null) t("thread.askLocation.youAskedName", "name" to first(asks.other)) else t("thread.askLocation.youAsked")
    Column(Modifier.width(250.dp).padding(start = 12.dp, end = 12.dp, top = 11.dp, bottom = 6.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Box(Modifier.size(36.dp).clip(CircleShape).background(fg.copy(alpha = if (m.mine) 0.18f else 0.08f)), contentAlignment = Alignment.Center) { Icon(Lucide.locateFixed, fg, size = 18.dp, stroke = 2f) }
            Txt(title, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = fg, weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
        }
        if (answers.isNotEmpty()) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Icon(Lucide.check, fg.copy(alpha = 0.75f), size = 15.dp, stroke = 2.4f)
            Txt(if (answers.any { it.mine }) t("thread.askLocation.youShared") else t("thread.askLocation.shared", "name" to first(answers[0].senderName)), P.type.footnote.copy(fontSize = 13.5.sp), color = fg.copy(alpha = 0.75f), weight = FontWeight.Medium)
        } else if (m.mine) Txt(t("thread.askLocation.waiting"), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = fg.copy(alpha = 0.8f))
        else Box(
            Modifier.fillMaxWidth().height(44.dp).clip(CircleShape).background(P.colors.foreground).semantics { role = Role.Button }.press(scaleTo = 0.97f) { asks.answer(m.id) },
            contentAlignment = Alignment.Center,
        ) { Txt(t("thread.askLocation.answer"), P.type.subhead.copy(fontSize = 14.sp), color = P.colors.background, weight = FontWeight.SemiBold) }
        Box(Modifier.align(Alignment.End)) { stamp() }
    }
}
