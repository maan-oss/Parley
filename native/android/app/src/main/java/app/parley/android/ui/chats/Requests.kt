package app.parley.android.ui.chats

import app.parley.android.data.t
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Art
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.EmptyState
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.menuSurface
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.settings.SettingsPage
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import uniffi.parley_core.ChatRow

/** The requests listed under Message requests: chats a stranger started and wrote in, from someone not blocked (lib/requests.ts). */
fun requestsOf(chats: List<ChatRow>): List<ChatRow> =
    chats.filter { it.screen == "request" && !it.locked && !it.blocked && it.preview?.let { p -> !p.mine } == true }.sortedByDescending { it.lastAt }

/** One of the cards at the top of Chats (the website's): an icon on its own square, a name under it, and a count when there is one. */
@Composable
private fun RowScope.TopCard(icon: LineIcon, label: String, count: Int, onClick: () -> Unit) {
    val c = P.colors
    Column(
        Modifier.weight(1f).height(76.dp).press(scaleTo = 0.97f, onClick = onClick).glass(c, RoundedCornerShape(18.dp)).padding(horizontal = 6.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Box {
            Box(Modifier.size(32.dp).clip(RoundedCornerShape(11.dp)).background(c.foreground.copy(alpha = 0.06f)), contentAlignment = Alignment.Center) {
                Icon(icon, c.foreground.copy(alpha = 0.75f), size = 18.dp, stroke = 1.8f)
            }
            if (count > 0) Box(
                Modifier.align(Alignment.TopEnd).offset(x = 12.dp, y = (-6).dp).size(21.dp).clip(CircleShape).background(c.primary),
                contentAlignment = Alignment.Center,
            ) { Txt(if (count > 99) "99+" else count.toString(), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = c.onPrimary, weight = FontWeight.Bold) }
        }
        Spacer(Modifier.height(6.dp))
        Txt(label, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 15.sp, letterSpacing = (-0.125).sp), maxLines = 1)
    }
}

/** Requests (when any wait), Communities and Channels, side by side under the search. */
@Composable
fun TopCards(requests: Int, onRequests: () -> Unit, onCommunities: () -> Unit, onChannels: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        if (requests > 0) TopCard(Lucide.inbox, t("meet.people.requests"), requests, onRequests)
        TopCard(Lucide.users, t("groups.community.title"), 0, onCommunities)
        TopCard(Lucide.radio, t("channels.navLabel"), 0, onChannels)
    }
}

/** Message requests: first messages from people outside this person's contacts, waiting until accepted. */
@Composable
fun RequestsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val typing by repo.typing.collectAsStateWithLifecycle()
    val list = remember(chats) { requestsOf(chats) }
    SettingsPage(nav, t("chats.requests.title")) {
        if (list.isEmpty()) EmptyState(Art.Requests, t("chats.requests.empty"), t("chats.requests.emptyText"))
        list.forEach { chat -> ChatRowItem(chat, typing[chat.id].orEmpty(), onHold = {}) { nav.push(Route.Thread(chat.id)) } }
        if (list.isNotEmpty()) Txt(
            t("chats.requests.emptyText"),
            P.type.footnote.copy(lineHeight = 21.sp), color = P.colors.mutedForeground, align = TextAlign.Center,
            modifier = Modifier.fillMaxWidth().padding(horizontal = 44.dp, vertical = 16.dp),
        )
    }
}

/** The communities this person is in; each opens its announcements and groups. */
@Composable
fun CommunitiesScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val list = app.parley.android.ui.rememberRead(chats) { repo.engine.communities() }
    SettingsPage(nav, t("groups.community.title")) {
        if (list.isEmpty()) EmptyState(Art.Communities, t("groups.community.empty"), null)
        list.forEach { cm ->
            app.parley.android.ui.settings.Group {
                Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Avatar(cm.name, cm.hue, "", 46.dp)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Txt(cm.name, P.type.headline.copy(fontSize = 15.5.sp), maxLines = 1)
                        if (cm.description.isNotEmpty()) Txt(cm.description, P.type.subhead, color = P.colors.mutedForeground, maxLines = 1)
                    }
                }
                cm.chatIds.forEach { id ->
                    val chat = chats.firstOrNull { it.id == id } ?: return@forEach
                    app.parley.android.ui.components.Divider(start = 16.dp)
                    Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { nav.push(Route.Thread(id)) }.padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(if (id == cm.announcementChatId) Lucide.megaphone else Lucide.users, P.colors.foreground, size = 20.dp, stroke = 1.8f)
                        Spacer(Modifier.width(14.dp))
                        Txt(if (id == cm.announcementChatId) t("groups.community.announcementsShort") else chat.name, P.type.bodyMedium, modifier = Modifier.weight(1f), maxLines = 1)
                        if (chat.unread > 0) app.parley.android.ui.components.Badge(chat.unread, chat.muted)
                    }
                }
            }
        }
    }
}

/**
 * In place of the message box, in a chat that waits on this person: a message request (Accept, Block, Report, Delete) or a
 * group a stranger added them to (Stay, Exit group). Nothing they send is shown to the other side until they accept.
 */
@Composable
fun RequestBar(chat: ChatRow, nav: Navigator) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val first = chat.name.substringBefore(' ').ifEmpty { chat.name }
    val request = chat.screen == "request"
    val decide = {
        scope.launch {
            val res = repo.action("decideChatScreen", JSONArray().put(chat.id).put(chat.screen).toString())
            if (res == null || res.optBoolean("ok", true) == false) Toasts.show(app.parley.android.ui.settings.failText(res))
            else if (request) Toasts.show(app.parley.android.data.t("chats.requests.accepted", "name" to first))
        }
        Unit
    }
    Column(Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal = 12.dp, vertical = 10.dp).menuSurface(c, RoundedCornerShape(22.dp)).padding(14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Txt(if (request) app.parley.android.data.t("chats.requests.notContact", "name" to first) else app.parley.android.data.t("chats.requests.reviewGroup"), P.type.headline.copy(fontSize = 15.sp), align = TextAlign.Center)
        // Someone writing from this person's link without an account (a guest chat): said plainly, as the website's card does.
        if (request && chat.otherId?.startsWith("gu_") == true) Txt(app.parley.android.data.t("chats.requests.guest"), P.type.caption.copy(fontSize = 13.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 4.dp))
        Spacer(Modifier.height(12.dp))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (request) {
                BarButton(app.parley.android.data.t("chats.requests.block"), danger = true) { chat.otherId?.let { askBlock(it, chat.name, true) } }
                BarButton(app.parley.android.data.t("info.report.action")) { ReportSheet.open(chat, null, nav) }
                BarButton(app.parley.android.data.t("chats.requests.delete")) { askDelete(chat, nav) }
                BarButton(app.parley.android.data.t("chats.requests.accept"), primary = true, onClick = decide)
            } else {
                BarButton(app.parley.android.data.t("info.exit.action"), danger = true) { askExit(chat.id, nav) }
                BarButton(app.parley.android.data.t("groups.safety.stay"), primary = true, onClick = decide)
            }
        }
    }
}

@Composable
private fun RowScope.BarButton(label: String, primary: Boolean = false, danger: Boolean = false, onClick: () -> Unit) {
    val c = P.colors
    Box(
        Modifier.weight(1f).height(42.dp).press(scaleTo = 0.96f, onClick = onClick)
            .then(if (primary) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape, shadow = false)),
        contentAlignment = Alignment.Center,
    ) {
        Txt(label, P.type.subhead, weight = FontWeight.SemiBold, color = if (primary) c.metalText else if (danger) c.destructive else c.foreground, maxLines = 1)
    }
}
