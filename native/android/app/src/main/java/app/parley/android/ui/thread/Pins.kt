package app.parley.android.ui.thread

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
    Box(Modifier.fillMaxWidth().padding(horizontal = 40.dp, vertical = 6.dp), contentAlignment = Alignment.Center) {
        Row(
            Modifier.clip(RoundedCornerShape(12.dp)).background(c.card).border(0.5.dp, c.border, RoundedCornerShape(12.dp)).press(scaleTo = 0.97f) { onGo(target) }.padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Lucide.pin, c.mutedForeground, size = 13.dp, stroke = 2f)
            Spacer(Modifier.width(6.dp))
            Txt((if (m.mine) "You" else m.senderName.substringBefore(' ').ifEmpty { "Someone" }) + " pinned a message", P.type.footnote, color = c.mutedForeground, align = TextAlign.Center)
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
            .semantics { contentDescription = "Pinned message" + if (count > 1) ", ${index + 1} of $count" else "" }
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
            Txt(if (m.mine) "You" else m.senderName.ifEmpty { "Pinned message" }, P.type.caption, color = c.mutedForeground, maxLines = 1)
            Txt(words.ifEmpty { "Message" }, P.type.subhead, maxLines = 1)
        }
    }
}
