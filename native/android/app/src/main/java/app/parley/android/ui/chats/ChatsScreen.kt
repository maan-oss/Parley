package app.parley.android.ui.chats

import kotlinx.coroutines.launch
import androidx.compose.ui.unit.sp
import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.TabBarClearance
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Badge
import app.parley.android.ui.components.Chip
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.TitledList
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.press
import androidx.compose.ui.draw.clip
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import uniffi.parley_core.ChatRow

private enum class Filter(val label: String) { All("All"), Unread("Unread"), Unanswered("Unanswered"), Favourites("Favourites"), Groups("Groups"), Personal("Personal") }

@Composable
fun ChatsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val typing by repo.typing.collectAsStateWithLifecycle()
    var query by rememberSaveable { mutableStateOf("") }
    var filter by rememberSaveable { mutableStateOf(Filter.All) }
    var held by remember { mutableStateOf<ChatRow?>(null) }
    // The website's filters (chat-list.tsx). Message requests stay out of the list, under their own heading.
    val shown = remember(chats, query, filter) {
        chats.filter { c ->
            !c.locked && !c.archived && c.screen != "request" &&
                when (filter) {
                    Filter.All -> true
                    Filter.Unread -> c.unread > 0
                    Filter.Unanswered -> c.preview?.let { !it.mine && it.kind != "system" && !it.deleted } == true
                    Filter.Favourites -> c.favorite
                    Filter.Groups -> c.kind != "direct"
                    Filter.Personal -> c.kind == "direct"
                } &&
                (query.isBlank() || c.name.contains(query.trim(), ignoreCase = true) || (c.preview?.text?.contains(query.trim(), ignoreCase = true) == true))
        }
    }
    val requests = remember(chats) { requestsOf(chats) }
    val archivedCount = remember(chats) { chats.count { it.archived && !it.locked } }
    // Words in messages, as well as chats by name, once something is typed.
    var foundMessages by remember { mutableStateOf(emptyList<uniffi.parley_core.MessageRow>()) }
    androidx.compose.runtime.LaunchedEffect(query) {
        if (query.isBlank()) { foundMessages = emptyList(); return@LaunchedEffect }
        kotlinx.coroutines.delay(200)
        foundMessages = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { repo.engine.search(query) }.filter { m -> chats.any { it.id == m.chatId && !it.locked } }
    }
    TitledList(
        title = "Chats",
        state = rememberLazyListState(),
        bottom = TabBarClearance,
        actions = {
            CircleButton(Lucide.ellipsis, "More") {
                // The website's phone menu: read all, starred, archived (and locked chats while any are).
                app.parley.android.ui.components.Overlays.show {
                    app.parley.android.ui.components.ActionSheet(null, listOfNotNull(
                        app.parley.android.ui.components.SheetAction("Mark all as read", Lucide.checkCheck) {
                            val unread = chats.filter { it.unread > 0 }
                            unread.forEach { repo.read(it.id) }
                            app.parley.android.ui.components.Toasts.show(if (unread.isEmpty()) "You’re all caught up" else "All chats marked as read")
                        },
                        app.parley.android.ui.components.SheetAction("Starred", Lucide.star) { nav.push(Route.Starred(null)) },
                        app.parley.android.ui.components.SheetAction("Archived chats", Lucide.archive) { nav.push(Route.Archived) },
                        if (chats.any { it.locked }) app.parley.android.ui.components.SheetAction("Locked chats", Lucide.lockKeyhole) { nav.push(Route.LockedChats) } else null,
                    )) { app.parley.android.ui.components.Overlays.close() }
                }
            }
            CircleButton(Lucide.plus, "New chat") { nav.push(Route.NewChat) }
        },
    ) {
        item(key = "search", contentType = "search") {
            SearchField(query, { query = it }, "Search or start a new chat", Modifier.padding(horizontal = 16.dp, vertical = 4.dp))
        }
        val searching = query.isNotBlank()
        if (!searching) item(key = "cards", contentType = "cards") {
            TopCards(requests.size, onRequests = { nav.push(Route.Requests) }, onCommunities = { nav.push(Route.Communities) }, onChannels = { nav.push(Route.ChannelsDirectory) })
        }
        item(key = "filters", contentType = "filters") {
            LazyRow(contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 6.dp, bottom = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(Filter.entries, key = { it.name }) { f -> Chip(f.label, filter == f) { filter = f } }
            }
        }
        if (archivedCount > 0 && !searching && filter == Filter.All) {
            item(key = "archived", contentType = "locked") { ArchivedRow(archivedCount) { nav.push(Route.Archived) } }
        }
        val lockedCount = chats.count { it.locked }
        if (lockedCount > 0 && !searching && filter == Filter.All) {
            item(key = "locked", contentType = "locked") { LockedRow(lockedCount) { nav.push(Route.LockedChats) } }
        }
        if (shown.isEmpty() && foundMessages.isEmpty() && (requests.isEmpty() || searching || filter != Filter.All)) {
            item(key = "empty", contentType = "empty") { EmptyChats(searching, if (searching) null else filter.takeIf { it != Filter.All }) { nav.push(Route.NewChat) } }
        }
        if (searching && shown.isNotEmpty()) item(key = "chats-label", contentType = "label") { app.parley.android.ui.components.SectionLabel("Chats") }
        items(shown, key = { it.id }, contentType = { "chat" }) { chat ->
            ChatRowItem(chat, typing[chat.id].orEmpty(), onHold = { held = chat }) { nav.push(Route.Thread(chat.id)) }
        }
        if (!searching && filter == Filter.All && requests.isNotEmpty()) {
            item(key = "requests-label", contentType = "label") { app.parley.android.ui.components.SectionLabel("Message requests") }
            items(requests, key = { "r:" + it.id }, contentType = { "chat" }) { chat ->
                ChatRowItem(chat, typing[chat.id].orEmpty(), onHold = { held = chat }) { nav.push(Route.Thread(chat.id)) }
            }
            item(key = "requests-note", contentType = "note") {
                Txt("Messages from people you don’t know wait here until you accept them.", P.type.footnote.copy(lineHeight = 21.sp), color = P.colors.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 44.dp, vertical = 14.dp))
            }
        }
        if (searching && foundMessages.isNotEmpty()) {
            item(key = "messages-label", contentType = "label") { app.parley.android.ui.components.SectionLabel("Messages") }
            items(foundMessages, key = { "m:" + it.id }, contentType = { "found" }) { m ->
                app.parley.android.ui.thread.FoundMessageRow(m, query) { nav.toThread(m.chatId, focus = m.id) }
            }
        }
    }
    androidx.compose.runtime.LaunchedEffect(held) {
        val chat = held ?: return@LaunchedEffect
        app.parley.android.ui.components.Overlays.show {
        app.parley.android.ui.components.ActionSheet(
            chat.name,
            listOfNotNull(
                app.parley.android.ui.components.SheetAction(if (chat.pinned) "Unpin" else "Pin", Lucide.pin) { repo.engine.setChat(chat.id, !chat.pinned, null, null) },
                app.parley.android.ui.components.SheetAction(if (chat.muted) "Unmute" else "Mute", Lucide.bellOff) { repo.engine.setChat(chat.id, null, null, !chat.muted) },
                if (chat.unread > 0) app.parley.android.ui.components.SheetAction("Mark as read", Lucide.checkCheck) { repo.read(chat.id) } else null,
                app.parley.android.ui.components.SheetAction(if (chat.archived) "Unarchive" else "Archive", Lucide.archive) { repo.engine.setChat(chat.id, null, !chat.archived, null) },
                if (chat.screen.isEmpty() && !chat.exited) app.parley.android.ui.components.SheetAction(if (chat.favorite) "Remove from favourites" else "Add to favourites", Lucide.heart) {
                    repo.scope.launch { try { repo.engine.setFavorite(chat.id, !chat.favorite) } catch (e: Exception) { app.parley.android.ui.components.Toasts.show("That couldn't be changed.") } }
                } else null,
                app.parley.android.ui.components.SheetAction(if (chat.kind == "direct" || chat.exited) "Delete chat" else "Leave and delete", Lucide.trash, danger = true) { askDelete(chat, nav) },
            ),
        ) {
            held = null
            app.parley.android.ui.components.Overlays.close()
        }
        }
    }
}

@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
internal fun ChatRowItem(chat: ChatRow, typing: Map<String, String>, onHold: () -> Unit, onOpen: () -> Unit) {
    val c = P.colors
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val bg by animateColorAsState(if (pressed) c.muted else c.background, label = "rowPress")
    val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
    Row(
        Modifier
            .fillMaxWidth()
            .background(bg)
            .combinedClickable(interactionSource = source, indication = null, onLongClick = {
                feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress)
                onHold()
            }, onClick = onOpen)
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        // The website's row: a 52 picture, the name at 15.5 semibold, the time at 12, the last message at 14.
        Avatar(chat.name, chat.hue, chat.photo, 52.dp, online = chat.online)
        Spacer(Modifier.width(14.dp))
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Txt(chat.name, P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp, letterSpacing = (-0.155).sp), modifier = Modifier.weight(1f), maxLines = 1)
                Spacer(Modifier.width(8.dp))
                Txt(When.short(chat.lastAt), P.type.caption.copy(fontWeight = FontWeight.Normal), color = if (chat.unread > 0) c.foreground else c.mutedForeground, weight = if (chat.unread > 0) FontWeight.SemiBold else null)
            }
            Spacer(Modifier.height(1.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.weight(1f)) { PreviewLine(chat, typing) }
                if (chat.muted) {
                    Spacer(Modifier.width(6.dp))
                    Icon(Lucide.bellOff, c.mutedForeground, size = 15.dp)
                }
                if (chat.pinned) {
                    Spacer(Modifier.width(6.dp))
                    Icon(Lucide.pin, c.mutedForeground, size = 15.dp)
                }
                if (chat.mentioned) {
                    // Someone named this person in a message not read yet (WhatsApp's @ beside the count).
                    Spacer(Modifier.width(8.dp))
                    Box(Modifier.size(20.dp).clip(androidx.compose.foundation.shape.CircleShape).background(if (chat.muted) c.mutedForeground else c.primary), contentAlignment = Alignment.Center) {
                        Txt("@", P.type.caption.copy(fontWeight = androidx.compose.ui.text.font.FontWeight.Bold), color = c.onPrimary)
                    }
                }
                if (chat.unread > 0) {
                    Spacer(Modifier.width(if (chat.mentioned) 4.dp else 8.dp))
                    Badge(chat.unread, muted = chat.muted)
                }
            }
        }
    }
}

@Composable
private fun PreviewLine(chat: ChatRow, typing: Map<String, String>) {
    val c = P.colors
    if (typing.isNotEmpty()) {
        val who = if (chat.kind == "direct") "" else (ParleyApp.instance.repo.person(typing.keys.first())?.name?.substringBefore(' ')?.plus(" is ") ?: "")
        Txt(if (typing.values.first() == "recording") "${who}recording…" else "${who}typing…", P.type.subhead, color = c.online, maxLines = 1, weight = FontWeight.Medium)
        return
    }
    val p = chat.preview
    if (p == null) {
        Txt(if (chat.kind == "direct") "Say hello" else "No messages yet", P.type.subhead, color = c.mutedForeground, maxLines = 1)
        return
    }
    Row(verticalAlignment = Alignment.CenterVertically) {
        if (p.mine) {
            TickMark(p.ticks, c.mutedForeground)
            Spacer(Modifier.width(4.dp))
        }
        val who = if (!p.mine && chat.kind != "direct" && p.senderName.isNotEmpty()) "${p.senderName.substringBefore(' ')}: " else ""
        val text = when {
            p.deleted -> "This message was deleted"
            p.waiting -> "Waiting for this message"
            else -> previewText(p.kind, p.text)
        }
        Txt(who + text, P.type.subhead, color = c.mutedForeground, maxLines = 1)
    }
}

fun previewText(kind: String, text: String): String = when (kind) {
    "image" -> text.ifBlank { "Photo" }
    "video" -> text.ifBlank { "Video" }
    "album" -> text.ifBlank { "Photos" }
    "voice" -> "Voice message"
    "document" -> "Document"
    "sticker" -> "Sticker"
    "location" -> "Location"
    "contact" -> "Contact"
    "poll" -> "Poll: $text"
    "event" -> "Event: $text"
    "pin" -> "Pinned a message"
    else -> text.replace('\n', ' ')
}

/** The message's state as the web app draws it: a clock while sending, one tick sent, two delivered, two in colour read. */
@Composable
fun TickMark(ticks: String, tint: androidx.compose.ui.graphics.Color, size: androidx.compose.ui.unit.Dp = 16.dp) {
    val c = P.colors
    when (ticks) {
        "sending" -> Icon(Lucide.clock, tint, size = size * 0.85f, stroke = 2f)
        "failed" -> Icon(Lucide.circleAlert, c.destructive, size = size * 0.9f, stroke = 2f)
        "sent" -> Icon(Glyphs.tick, tint, size = size, stroke = 2.2f)
        "delivered" -> Icon(Glyphs.ticks, tint, size = size, stroke = 2.2f)
        "read" -> Icon(Glyphs.ticks, c.read, size = size, stroke = 2.2f)
        else -> {}
    }
}

@Composable
private fun EmptyChats(searching: Boolean, filter: Filter?, onNew: () -> Unit) {
    when {
        searching -> app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Search, "No chats found", "Try another name, or a word from the message.")
        filter == Filter.Favourites -> app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Favourites, "No favourites yet", "Hold a chat and choose Add to favourites to keep it here.")
        filter == Filter.Unread -> app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Filter, "No unread chats", "You’re all caught up.")
        filter != null -> app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Filter, "Nothing here", "No chats fit this filter yet.")
        else -> app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Chats, "No chats yet", "Find people by name or username to start talking.") {
            Spacer(Modifier.height(22.dp))
            app.parley.android.ui.components.PrimaryButton("Find someone", Modifier.width(140.dp), onClick = onNew)
        }
    }
}

/** The way into Archived, at the top of the list while any chat is archived. */
@Composable
private fun ArchivedRow(count: Int, onOpen: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().press(scaleTo = 0.985f, onClick = onOpen).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(52.dp), contentAlignment = Alignment.Center) { Icon(Lucide.archive, c.foreground, size = 22.dp, stroke = 1.8f) }
        Spacer(Modifier.width(14.dp))
        Txt("Archived", P.type.headline.copy(fontSize = 15.5.sp), modifier = Modifier.weight(1f))
        Txt(count.toString(), P.type.caption.copy(fontWeight = FontWeight.Normal), color = c.mutedForeground)
    }
}

/** The way into Locked chats, at the top of the list while any chat is locked. */
@Composable
private fun LockedRow(count: Int, onOpen: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().press(scaleTo = 0.985f, onClick = onOpen).padding(horizontal = 16.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(56.dp).clip(androidx.compose.foundation.shape.CircleShape).background(c.card), contentAlignment = Alignment.Center) { Icon(Lucide.lockKeyhole, c.foreground, size = 24.dp) }
        Spacer(Modifier.width(13.dp))
        Column(Modifier.weight(1f)) {
            Txt("Locked chats", P.type.headline)
            Txt(if (count == 1) "1 chat" else "$count chats", P.type.subhead, color = c.mutedForeground)
        }
        Icon(Lucide.chevronRight, c.mutedForeground, size = 18.dp)
    }
}

/** Archived chats, out of the list until unarchived (or, unless Keep chats archived is on, until a new message comes). */
@Composable
fun ArchivedScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val typing by repo.typing.collectAsStateWithLifecycle()
    val list = remember(chats) { chats.filter { it.archived && !it.locked } }
    app.parley.android.ui.settings.SettingsPage(nav, "Archived") {
        if (list.isEmpty()) app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Archived, "No archived chats", "Chats you archive wait here, out of your list.")
        list.forEach { chat -> ChatRowItem(chat, typing[chat.id].orEmpty(), onHold = { repo.engine.setChat(chat.id, null, false, null) }) { nav.push(Route.Thread(chat.id)) } }
    }
}
