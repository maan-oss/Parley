package app.parley.android.ui.thread

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.animation.animateColorAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.chats.previewText
import app.parley.android.ui.components.ActionSheet
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.BackHeader
import app.parley.android.ui.components.Overlays
import app.parley.android.ui.components.SheetAction
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import uniffi.parley_core.MessageRow

/** Starred messages, newest first: every chat's (from Settings) or one chat's (from its info). Tap one to see it in its chat. */
@Composable
fun StarredScreen(nav: Navigator, chatId: String?) {
    val repo = ParleyApp.instance.repo
    val versions by repo.versionsFlow.collectAsStateWithLifecycle()
    var rows by remember(chatId) { mutableStateOf<List<MessageRow>?>(null) }
    val chats by repo.chats.collectAsStateWithLifecycle()
    LaunchedEffect(chatId, versions, chats) {
        // Everywhere's list leaves out locked chats; one chat's list is reached from its own info.
        val locked = chats.filter { it.locked }.map { it.id }.toSet()
        rows = withContext(Dispatchers.Default) { repo.engine.starred(chatId) }.filter { chatId != null || it.chatId !in locked }
    }
    var held by remember { mutableStateOf<MessageRow?>(null) }
    Column(Modifier.fillMaxSize().background(P.colors.background)) {
        BackHeader("Starred messages", onBack = { nav.pop() })
        val list = rows
        if (list != null && list.isEmpty()) {
            Column(Modifier.fillMaxWidth().padding(horizontal = 40.dp, vertical = 72.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Lucide.star, P.colors.mutedForeground, size = 44.dp, stroke = 1.5f)
                Spacer(Modifier.height(16.dp))
                Txt("No starred messages", P.type.headline, align = TextAlign.Center)
                Spacer(Modifier.height(6.dp))
                Txt("Hold a message and tap Star to find it here later.", P.type.subhead, color = P.colors.mutedForeground, align = TextAlign.Center)
            }
        } else {
            LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp)) {
                items(list.orEmpty(), key = { it.id }) { m ->
                    FoundMessageRow(m, null, showChat = chatId == null, onHold = { held = m }) { nav.toThread(m.chatId, focus = m.id) }
                }
                item(key = "end") { Spacer(Modifier.navigationBarsPadding()) }
            }
        }
    }
    LaunchedEffect(held) {
        val m = held ?: return@LaunchedEffect
        Overlays.show {
            ActionSheet(null, listOf(SheetAction(app.parley.android.data.t("thread.msg.unstar"), Lucide.starOff) { repo.star(m.id, false) })) {
                held = null
                Overlays.close()
            }
        }
    }
}

/**
 * One message in a list away from its chat (starred, or found by a search): the chat's picture, who sent it in which chat,
 * when, and its words, with the words searched for in bold.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun FoundMessageRow(m: MessageRow, needle: String?, showChat: Boolean = true, onHold: (() -> Unit)? = null, onOpen: () -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val chat = remember(chats, m.chatId) { chats.firstOrNull { it.id == m.chatId } }
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val bg by animateColorAsState(if (pressed) c.muted else c.background, label = "rowPress")
    val feel = LocalHapticFeedback.current
    Row(
        Modifier
            .fillMaxWidth()
            .background(bg)
            .combinedClickable(interactionSource = source, indication = null, onLongClick = onHold?.let { h -> { feel.performHapticFeedback(HapticFeedbackType.LongPress); h() } }, onClick = onOpen)
            .padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.Top,
    ) {
        Avatar(chat?.name ?: m.senderName, chat?.hue ?: m.senderHue, chat?.photo ?: "", 44.dp)
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                val who = if (m.mine) "You" else m.senderName.ifBlank { "Someone" }
                val title = when {
                    !showChat -> who
                    chat == null -> who
                    chat.kind == "direct" -> if (m.mine) "You to ${chat.name}" else who
                    else -> "$who in ${chat.name}"
                }
                Txt(title, P.type.headline, modifier = Modifier.weight(1f), maxLines = 1)
                Spacer(Modifier.width(8.dp))
                Txt(When.short(m.createdAt), P.type.footnote, color = c.mutedForeground)
            }
            Spacer(Modifier.height(3.dp))
            val words = if (m.deleted) "This message was deleted" else previewText(m.kind, m.body)
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (m.starred && needle != null) {
                    Icon(Lucide.star, c.mutedForeground, size = 13.dp)
                    Spacer(Modifier.width(4.dp))
                }
                BasicText(
                    text = marked(words, needle, c.foreground),
                    style = P.type.subhead.copy(color = c.mutedForeground),
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}

/** The words with the part searched for in bold, starting a little before it when it sits far in. */
private fun marked(words: String, needle: String?, strong: androidx.compose.ui.graphics.Color) = buildAnnotatedString {
    val n = needle?.trim().orEmpty()
    val at = if (n.isEmpty()) -1 else words.indexOf(n, ignoreCase = true)
    if (at < 0) {
        append(words)
        return@buildAnnotatedString
    }
    val from = if (at > 40) words.lastIndexOf(' ', at - 24).let { if (it < 0) at - 24 else it + 1 } else 0
    if (from > 0) append("…")
    append(words.substring(from, at))
    withStyle(SpanStyle(fontWeight = FontWeight.SemiBold, color = strong)) { append(words.substring(at, at + n.length)) }
    append(words.substring(at + n.length))
}
