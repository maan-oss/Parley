package app.parley.android.ui.thread

import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.onGloballyPositioned
import app.parley.android.data.t
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.settings.Group
import app.parley.android.ui.settings.SettingsPage
import app.parley.android.ui.theme.P

/**
 * Message info for one of this person's messages: the message as it looks in the chat, then when it was sent, delivered and
 * read, as a short timeline (as the website's message-info sheet has it).
 */
@Composable
fun MessageInfoScreen(nav: Navigator, chatId: String, messageId: String) {
    val repo = ParleyApp.instance.repo
    val version by remember(chatId) { repo.version(chatId) }.collectAsStateWithLifecycle(0L)
    // Looked for off the main thread (up to 2,000 messages back is a real read of the store): "no longer here" only once looked.
    val found by androidx.compose.runtime.produceState<Pair<Boolean, uniffi.parley_core.MessageRow?>>(false to null, version, messageId) {
        value = true to kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.messages(chatId, null, 2000).firstOrNull { it.id == messageId } }.getOrNull() }
    }
    val m = found.second
    val chats by repo.chats.collectAsStateWithLifecycle()
    val chat = chats.firstOrNull { it.id == chatId }
    val partner = if (chat?.kind == "direct") chat.name else null
    SettingsPage(nav, t("thread.msg.info")) {
        if (m == null) {
            if (!found.first) return@SettingsPage
            Txt(t("chats.reminder.gone"), P.type.callout, color = P.colors.mutedForeground, modifier = Modifier.padding(24.dp))
            return@SettingsPage
        }
        BoxWithConstraints(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp), contentAlignment = Alignment.CenterEnd) {
            // In the chat's own colours: its background's and its bubble's, as it is there.
            val settings by repo.settings.collectAsStateWithLifecycle()
            val wall = Wallpapers.chatWallpaper(chat?.rawJson, settings)
            val choice = Wallpapers.chatBubble(chat?.rawJson, settings)
            val hue by androidx.compose.runtime.produceState<Int?>(null, wall, choice) { value = if (choice == "auto") Wallpapers.photoHue(wall) else null }
            val style = bubbleShapeOf(choice)
            androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.theme.LocalPalette provides bubbleStyled(Wallpapers.bubblePalette(P.colors, choice, wall, hue), style), LocalBubbleStyle provides style) {
                // Come here from its menu, it glides into this very place (Menus.landings).
                val root = app.parley.android.ui.nav.LocalScreenRoot.current
                val sheet = app.parley.android.ui.nav.LocalInSheet.current
                val windowH = androidx.compose.ui.platform.LocalWindowInfo.current.containerSize.height
                val spot = remember { arrayOf<androidx.compose.ui.layout.LayoutCoordinates?>(null) }
                androidx.compose.runtime.DisposableEffect(m.id) {
                    // The drawer it is in rests on the screen's foot, still on its way up as this is asked.
                    val rest = { spot[0]?.takeIf { it.isAttached }?.let { k -> root?.at?.takeIf { it.isAttached }?.let { r -> r.localBoundingBoxOf(k, clipBounds = false).translate(0f, if (sheet) (windowH - r.size.height).coerceAtLeast(0).toFloat() else 0f) } } }
                    app.parley.android.ui.components.Menus.landings[m.id] = rest
                    onDispose { app.parley.android.ui.components.Menus.landings.remove(m.id, rest) }
                }
                val most = maxWidth * 0.86f
                Box(Modifier.onGloballyPositioned { spot[0] = it }.graphicsLayer { alpha = if (app.parley.android.ui.components.Menus.lifted == m.id) 0f else 1f }) { Bubble(m, Run(true, true), false, When.clock(m.createdAt), most) }
            }
        }
        val sending = m.ticks == "sending"
        val read = m.ticks == "read" || m.readAt > 0
        val delivered = read || m.ticks == "delivered" || m.deliveredAt > 0
        val steps = listOf(
            Step(if (sending) t("thread.info.sending") else t("thread.info.sent"), if (sending) Lucide.clock else Glyphs.tick, !sending, if (sending) 0 else m.createdAt, t("thread.info.sending"), null),
            Step(t("thread.info.delivered"), Glyphs.ticks, delivered, if (m.deliveredAt > 0) m.deliveredAt else if (read) m.readAt else 0, t("thread.info.notDelivered"), partner),
            Step(t("thread.info.read"), Glyphs.ticks, read, m.readAt, t("thread.info.notRead"), partner, read = true),
        )
        Group {
            Column(Modifier.padding(horizontal = 16.dp, vertical = 6.dp)) {
                steps.forEachIndexed { k, s -> StepRow(s, next = steps.getOrNull(k + 1)) }
            }
        }
    }
}

private class Step(val label: String, val icon: LineIcon, val done: Boolean, val at: Long, val pending: String, val who: String?, val read: Boolean = false)

@Composable
private fun StepRow(s: Step, next: Step?) {
    val c = P.colors
    Box {
        // The line down to the next step: solid once the message got that far.
        if (next != null) Box(Modifier.padding(start = 17.dp, top = 48.dp).width(2.dp).height(22.dp).clip(CircleShape).background(if (next.done) c.foreground.copy(alpha = 0.45f) else c.foreground.copy(alpha = 0.12f)))
        Row(Modifier.fillMaxWidth().padding(vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Box(
                Modifier.size(36.dp).clip(CircleShape).background(if (s.done) c.foreground else c.foreground.copy(alpha = 0.06f)),
                contentAlignment = Alignment.Center,
            ) { Icon(s.icon, if (!s.done) c.mutedForeground else if (s.read) c.read else c.background, size = 17.dp, stroke = 2.2f) }
            Column(Modifier.weight(1f)) {
                Txt(if (s.done) s.label else s.pending, P.type.bodyMedium, color = if (s.done) c.foreground else c.mutedForeground)
                if (s.who != null && s.done) Txt(s.who, P.type.footnote, color = c.mutedForeground, maxLines = 1)
            }
            if (s.done && s.at > 0) {
                Column(horizontalAlignment = Alignment.End) {
                    Txt(When.clock(s.at), P.type.subhead, weight = FontWeight.Medium)
                    Txt(When.day(s.at), P.type.footnote, color = c.mutedForeground)
                }
            } else if (s.done) Txt(t("thread.native.earlier"), P.type.footnote, color = c.mutedForeground)
        }
    }
}
