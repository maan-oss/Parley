package app.parley.android.ui.thread

import app.parley.android.data.t
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.chats.previewText
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import org.json.JSONObject
import uniffi.parley_core.MessageRow

/** A pin message in the chat: "Ana pinned a message", which goes to it when tapped. An unpin shows nothing (lib/pins.ts). */
@Composable
fun PinLine(m: MessageRow, onGo: (String) -> Unit) {
    val pin = remember(m.metaJson) { try { JSONObject(m.metaJson).optJSONObject("pin") } catch (e: Exception) { null } }
    if (pin == null || !pin.optBoolean("value")) return
    val target = pin.optString("target")
    val c = P.colors
    // thread.tsx: a quiet pill, foreground at 5%, a pin of 12 and the words at 12.5, my-2; a tap goes to the pinned message.
    Box(Modifier.fillMaxWidth().padding(vertical = 8.dp), contentAlignment = Alignment.Center) {
        Row(
            Modifier.fillMaxWidth(0.86f).wrapContentWidth().clip(androidx.compose.foundation.shape.CircleShape).background(c.foreground.copy(alpha = 0.05f)).press(scaleTo = 0.97f) { onGo(target) }.padding(horizontal = 12.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Lucide.pin, c.mutedForeground, size = 12.dp, stroke = 2.2f)
            Spacer(Modifier.width(6.dp))
            Txt(
                if (m.mine) app.parley.android.data.t("thread.pinNoticeYou") else app.parley.android.data.t("thread.pinNotice", "name" to m.senderName.substringBefore(' ').ifEmpty { app.parley.android.data.t("common.unknown") }),
                P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), color = c.mutedForeground, maxLines = 1,
            )
        }
    }
}

/**
 * The pinned message under the chat's header, on a card of its own (no band across the screen): its words, and when there are
 * several, a mark for each at the side with this one's lit. A tap goes to it and turns to the next; holding offers Unpin.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun PinnedBar(m: MessageRow, index: Int, count: Int, onTap: () -> Unit, onHold: () -> Unit) {
    val c = P.colors
    val words = if (m.kind == "text") m.body.replace('\n', ' ') else previewText(m.kind, m.body)
    Row(
        Modifier.padding(horizontal = 12.dp).fillMaxWidth()
            .shadow(8.dp, RoundedCornerShape(18.dp), ambientColor = Color.Black.copy(alpha = 0.10f), spotColor = Color.Black.copy(alpha = 0.10f))
            .clip(RoundedCornerShape(18.dp)).background(c.card)
            .semantics { contentDescription = t("thread.pinned.one") + if (count > 1) ", ${index + 1} of $count" else "" }
            .combinedClickable(interactionSource = remember { MutableInteractionSource() }, indication = null, onLongClick = onHold, onClick = onTap)
            .padding(start = 12.dp, end = 14.dp, top = 9.dp, bottom = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (count > 1) {
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                for (k in 0 until count.coerceAtMost(4)) {
                    val lit = k == index.coerceAtMost(3)
                    Box(Modifier.width(3.dp).height(if (count > 3) 7.dp else 9.dp).clip(RoundedCornerShape(2.dp)).background(if (lit) c.foreground else c.mutedForeground.copy(alpha = 0.3f)))
                }
            }
            Spacer(Modifier.width(10.dp))
        }
        Icon(Lucide.pin, c.foreground, size = 16.dp, stroke = 2f)
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            Txt(if (m.mine) t("common.you") else m.senderName.ifEmpty { t("thread.pinned.one") }, P.type.caption, color = c.mutedForeground, maxLines = 1)
            Txt(words.ifEmpty { t("thread.preview.message") }, P.type.subhead, maxLines = 1)
        }
    }
}
