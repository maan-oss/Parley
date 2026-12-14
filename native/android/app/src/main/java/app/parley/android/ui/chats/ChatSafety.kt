package app.parley.android.ui.chats

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.layout.Arrangement
import app.parley.android.ui.components.glass
import app.parley.android.data.t
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.components.ActionSheet
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Divider
import app.parley.android.ui.components.Field
import app.parley.android.ui.components.Overlays
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.SheetAction
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.settings.Group
import app.parley.android.ui.settings.SettingRow
import app.parley.android.ui.settings.SettingsPage
import app.parley.android.ui.settings.ToggleRow
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.ChatRow

// Clearing, deleting, blocking, leaving and reporting, as the website words them (lib/i18n/ns/info.ts). Each asks first, in a
// sheet that says what it does, because none of them can be taken back from here except blocking.

private fun first(name: String) = name.substringBefore(' ').ifEmpty { name }

/** Bumped when someone is blocked or unblocked here, so the Blocked list reads again (a person with no chat changes no row). */
internal var blockedVersion by androidx.compose.runtime.mutableIntStateOf(0)

/** Runs an engine call off the main thread, then says how it went (on the main thread, where the screens are). */
private fun run(failed: String, done: String?, then: () -> Unit = {}, call: suspend () -> Unit) {
    val repo = ParleyApp.instance.repo
    repo.scope.launch {
        val ok = try { call(); true } catch (e: Exception) { false }
        launch(Dispatchers.Main) {
            if (!ok) Toasts.show(failed)
            else {
                if (done != null) Toasts.show(done)
                then()
            }
        }
    }
}

private fun confirm(title: String, message: String, action: String, icon: LineIcon, go: () -> Unit) {
    Overlays.show { ActionSheet(title, listOf(SheetAction(action, icon, danger = true, onClick = go)), message = message) { Overlays.close() } }
}

/** Clear chat (info.tsx): the website's sheet of choices (clear, export first, archive, report). */
fun askClear(chatId: String, nav: Navigator? = null) {
    val chat = ParleyApp.instance.repo.chats.value.firstOrNull { it.id == chatId } ?: return
    Decisions.clear(chat, nav, hasMessages = true, privacy = chat.rawJson.contains("\"advancedPrivacy\":true"))
}

/** Delete chat (info.tsx): delete, block and delete, report, or archive instead; a group is left first. */
fun askDelete(chat: ChatRow, nav: Navigator) = Decisions.remove(chat, nav)

/** Exit group (info.tsx): exit, exit and delete, report, or mute instead. */
fun askExit(chatId: String, nav: Navigator? = null) {
    val chat = ParleyApp.instance.repo.chats.value.firstOrNull { it.id == chatId } ?: return
    Decisions.exit(chat, nav, emptyList(), null)
}

/** Block someone (asked first, as info.tsx asks), or unblock them at once. */
fun askBlock(userId: String, name: String, block: Boolean) = Decisions.block(userId, name, block)

/** Where the message box would be, in a chat this person can't write in: blocked, or a group they've left. */
@Composable
fun ClosedBar(chat: ChatRow) {
    val c = P.colors
    // thread.tsx: blocked, "You blocked {name}." with Unblock beside it; a group left, that it can't be written to any more.
    if (chat.blocked) Row(
        Modifier.fillMaxWidth().glass(c, androidx.compose.ui.graphics.RectangleShape, floating = true).navigationBarsPadding().padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 14.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Txt(t("thread.youBlocked", "name" to chat.name), P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground, modifier = Modifier.weight(1f))
        app.parley.android.ui.components.Button(t("thread.unblock"), small = true) { chat.otherId?.let { askBlock(it, chat.name, false) } }
    } else Box(
        Modifier.fillMaxWidth().glass(c, androidx.compose.ui.graphics.RectangleShape, floating = true).navigationBarsPadding().padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 14.dp),
        contentAlignment = Alignment.Center,
    ) {
        Txt(t("thread.composer.exited"), P.type.body.copy(fontSize = 13.5.sp), color = c.mutedForeground, align = TextAlign.Center)
    }
}

private class Reason(val value: String, val icon: LineIcon, val title: String, val text: String)

private val REASONS = listOf(
    Reason("spam", Lucide.ban, "Spam", "Unwanted ads, links, or the same message over and over"),
    Reason("scam", Lucide.badgeAlert, "Scam or fraud", "Asks for money, codes or passwords, or pretends to be someone else"),
    Reason("harassment", Lucide.messageSquareWarning, "Harassment or bullying", "Insults, unwanted contact, or someone who won't leave you alone"),
    Reason("violence", Lucide.shieldAlert, "Violence or threats", "Threatens to hurt someone, or shows violence"),
    Reason("hate", Lucide.heartCrack, "Hate speech", "Attacks people for who they are"),
    Reason("sexual", Lucide.flag, "Sexual content", "Nudity or sexual messages you didn't ask for"),
    Reason("other", Lucide.ellipsis, "Something else", "Tell us in your own words on the next step"),
)

/**
 * Reporting a chat: why first (a list of reasons), then an optional note and whether to block the person or leave the group
 * as well, then Send. The report itself is the "report" op the review page reads; the reason goes with it. Nobody in the chat
 * is told.
 */
@Composable
fun ReportScreen(nav: Navigator, chatId: String) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val chat = chats.firstOrNull { it.id == chatId }
    val direct = chat?.kind == "direct"
    val name = first(chat?.name ?: "")
    var reason by remember { mutableStateOf<Reason?>(null) }
    var note by remember { mutableStateOf("") }
    val also = when {
        chat == null -> null
        direct && !chat.blocked && chat.otherId != null -> "block"
        !direct && !chat.exited -> "exit"
        else -> null
    }
    var alsoOn by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    BackHandler(enabled = reason != null) { reason = null }
    SettingsPage(nav, if (direct) "Report $name" else "Report group") {
        val picked = reason
        if (picked == null) {
            Txt(
                if (direct) "What's wrong? Pick the closest reason. $name isn't told that you reported them." else "What's wrong? Pick the closest reason. The group isn't told that you reported it.",
                P.type.subhead, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp),
            )
            Group { REASONS.forEachIndexed { k, r -> SettingRow(r.icon, r.title, r.text, last = k == REASONS.lastIndex) { reason = r } } }
            Row(Modifier.padding(horizontal = 22.dp, vertical = 6.dp)) {
                Icon(Lucide.shieldCheck, P.colors.mutedForeground, size = 14.dp, modifier = Modifier.padding(top = 2.dp))
                Spacer(Modifier.width(8.dp))
                Txt("Parley can't read your messages. The report includes the chat's name, its members and the reason you give.", P.type.footnote, color = P.colors.mutedForeground)
            }
        } else {
            Group {
                Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { reason = null }.padding(horizontal = 16.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(picked.icon, P.colors.foreground, size = 22.dp)
                    Spacer(Modifier.width(14.dp))
                    Txt(picked.title, P.type.bodyMedium, modifier = Modifier.weight(1f))
                    Txt("Change", P.type.subhead, color = P.colors.mutedForeground)
                }
            }
            SectionLabel("Anything else we should know? (optional)")
            Field(note, { if (it.length <= 1000) note = it }, "What happened, and when", Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Done)
            if (also != null) Group {
                if (also == "block") ToggleRow("Also block $name", "They can't message or call you.", alsoOn, last = true) { alsoOn = it }
                else ToggleRow("Also exit the group", "You stop getting its messages.", alsoOn, last = true) { alsoOn = it }
            }
            PrimaryButton("Send report", Modifier.fillMaxWidth().padding(16.dp), enabled = !busy, busy = busy) {
                busy = true
                val then = if (alsoOn && also != null) also else null
                scope.launch {
                    val ok = try { repo.engine.chatOp(chatId, "report"); true } catch (e: Exception) { false }
                    if (ok) {
                        // The reason is a note for the team; the report stands without it.
                        repo.action("sendReportReason", JSONArray().put(JSONObject().put("chatId", chatId).put("reason", picked.value).put("note", note.trim()).put("then", JSONArray().apply { if (then != null) put(then) })).toString())
                        try {
                            if (then == "block") repo.engine.block(chat!!.otherId!!, true)
                            if (then == "exit") repo.engine.groupChange(chatId, "exit", "", false)
                        } catch (e: Exception) { Toasts.show(if (then == "block") "$name couldn't be blocked. Try again from their profile." else "You couldn't leave the group. Try again from its page.") }
                    }
                    busy = false
                    if (!ok) Toasts.show("The report couldn't be sent. Check your connection.")
                    else {
                        Toasts.show(when (then) { "block" -> "Report sent, and $name is blocked."; "exit" -> "Report sent, and you left the group."; else -> "Report sent. Thanks for keeping Parley safe." })
                        nav.pop()
                    }
                }
            }
        }
    }
}

/** The people this person has blocked, each with a way to unblock them. */
@Composable
fun BlockedScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val ids = app.parley.android.ui.rememberRead(chats, blockedVersion) { repo.engine.blocked() }
    SettingsPage(nav, "Blocked") {
        Txt("Blocked people can't message or call you, and you won't see each other's updates. They aren't told.", P.type.subhead, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp))
        Group {
            if (ids.isEmpty()) Txt("No one is blocked.", P.type.subhead, color = P.colors.mutedForeground, modifier = Modifier.padding(18.dp))
            ids.forEachIndexed { k, id ->
                val p = remember(id, chats) { repo.person(id) }
                Column {
                    Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { askBlock(id, p?.name ?: "them", false) }.padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Avatar(p?.name ?: "", p?.hue ?: 0, p?.photo ?: "", 42.dp)
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Txt(p?.name ?: "Someone", P.type.bodyMedium, maxLines = 1)
                            if (!p?.handle.isNullOrEmpty()) Txt("@" + p!!.handle, P.type.footnote, color = P.colors.mutedForeground, maxLines = 1)
                        }
                        Txt("Unblock", P.type.subhead, color = P.colors.foreground)
                    }
                    if (k < ids.lastIndex) Divider(start = 70.dp)
                }
            }
        }
    }
}
