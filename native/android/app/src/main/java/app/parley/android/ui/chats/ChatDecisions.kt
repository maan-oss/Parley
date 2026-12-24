package app.parley.android.ui.chats

import app.parley.android.ui.components.hinted
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.PickMark
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONObject
import uniffi.parley_core.ChatRow

/** One way to go in a decision (chat-controls.tsx Choice): its mark, what it does, and the button's words while picked. */
class Choice(val key: String, val icon: LineIcon, val title: String, val text: String, val action: String, val danger: Boolean = false, val run: () -> Unit)

/** chat-sheets.tsx ChoiceSheet: the ways to go as a list with one picked (the first), and Cancel or the picked one's button. */
fun choiceSheet(title: String, intro: String?, choices: List<Choice>) {
    if (choices.isEmpty()) return
    Sheets.show(title) { close ->
        var picked by remember { mutableStateOf(choices.first().key) }
        val choice = choices.firstOrNull { it.key == picked } ?: choices.first()
        val c = P.colors
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (intro != null) Txt(intro, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 23.5.sp), color = c.mutedForeground)
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                choices.forEachIndexed { i, ch ->
                    if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    val on = ch.key == choice.key
                    Row(
                        Modifier.fillMaxWidth().background(if (on) c.foreground.copy(alpha = 0.05f) else androidx.compose.ui.graphics.Color.Transparent).press(scaleTo = 0.99f) { picked = ch.key }.padding(horizontal = 16.dp, vertical = 14.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        // danger-tile: the red at 12% under a red mark.
                        Box(Modifier.size(36.dp).clip(RoundedCornerShape(11.dp)).background(if (ch.danger) c.danger.copy(alpha = 0.12f) else c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) {
                            Icon(ch.icon, if (ch.danger) c.danger else c.foreground, size = 18.dp, stroke = 1.8f)
                        }
                        Column(Modifier.weight(1f)) {
                            Txt(ch.title, P.type.bodyMedium.copy(fontSize = 15.sp, lineHeight = 20.6.sp), color = if (ch.danger) c.danger else c.foreground)
                            Txt(ch.text, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
                        }
                        PickMark(on)
                    }
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                Button(choice.action, Modifier.weight(1f), if (choice.danger) ButtonKind.Destructive else ButtonKind.Metal) { close(); choice.run() }
            }
        }
    }
}

/**
 * chat-controls.tsx useChatDecisions: the questions before clearing, leaving or deleting a chat, each with what else could be
 * done instead (export first, archive, report, mute), and blocking as the website asks it.
 */
object Decisions {
    private val repo get() = ParleyApp.instance.repo
    private fun first(name: String) = name.substringBefore(' ').ifEmpty { name }
    private fun meId() = repo.me.value?.id ?: ""
    private fun isSelf(chat: ChatRow) = chat.kind == "direct" && chat.memberIds.all { it == meId() }

    private fun op(json: JSONObject) = repo.scope.launch { runCatching { repo.engine.act(json.toString()) } }

    /** A group is left before it's removed, so it doesn't come back with the next message. */
    private fun removeChat(chat: ChatRow, nav: Navigator?) {
        repo.scope.launch {
            if (chat.kind != "direct" && !chat.exited) runCatching { repo.engine.groupChange(chat.id, "exit", meId(), false) }
            runCatching { repo.engine.chatOp(chat.id, "remove") }
        }
        Toasts.show(t("info.delete.done"))
        nav?.reset(Route.Main)
    }

    private fun archive(chat: ChatRow) = Choice("archive", Lucide.archive, t("info.decide.archive"), t("info.decide.archiveText"), t("info.decide.archiveAction")) {
        op(JSONObject().put("type", "chat").put("chatId", chat.id).put("patch", JSONObject().put("archived", true)))
        Toasts.show(t("info.decide.archived"))
    }

    private fun reportChoice(chat: ChatRow, nav: Navigator?, then: String, title: String, text: String) = Choice("report", Lucide.flag, t(title), t(text), t("info.decide.continue"), danger = true) { ReportSheet.open(chat, then, nav) }

    fun clear(chat: ChatRow, nav: Navigator?, hasMessages: Boolean, privacy: Boolean) {
        val choices = mutableListOf(
            Choice("clear", Lucide.eraser, t("info.clear.all"), t("info.clear.allText"), t("info.clear.action"), danger = true) {
                repo.scope.launch { runCatching { repo.engine.chatOp(chat.id, "clear") } }
                Toasts.show(t("info.clear.done"))
            },
        )
        if (!privacy && hasMessages) choices += Choice("export", Lucide.download, t("info.clear.exportFirst"), t("info.clear.exportFirstText"), t("info.decide.continue")) { ExportChat.open(chat, thenClear = true) }
        if (!chat.archived && !chat.locked) choices += archive(chat)
        if (!isSelf(chat)) choices += reportChoice(chat, nav, "clear", "info.clear.report", "info.clear.reportText")
        choiceSheet(t("info.clear.title"), t("info.clear.intro"), choices)
    }

    fun exit(chat: ChatRow, nav: Navigator?, admins: List<String>, heirName: String?) {
        // The last admin leaving hands the group to whoever has been in it longest: said before they go.
        val me = meId()
        val heir = chat.kind == "group" && me in admins && admins.count { it in chat.memberIds } == 1 && chat.memberIds.any { it != me }
        val intro = if (heir) (if (heirName != null) t("info.exit.bodyHeir", "name" to heirName) else t("info.exit.bodyHeirUnknown")) else t("info.exit.body")
        val choices = mutableListOf(
            Choice("exit", Lucide.logOut, t("info.exit.action"), t("info.exit.onlyText"), t("info.exit.action"), danger = true) {
                repo.scope.launch { runCatching { repo.engine.groupChange(chat.id, "exit", me, false) } }
                Toasts.show(t("info.exit.done", "name" to chat.name))
            },
            Choice("exitDelete", Lucide.trash, t("info.exit.delete"), t("info.exit.deleteText"), t("info.exit.delete"), danger = true) { removeChat(chat, nav) },
            reportChoice(chat, nav, "exit", "info.exit.report", "info.exit.reportText"),
        )
        if (!chat.muted) choices += Choice("mute", Lucide.bellOff, t("info.exit.mute"), t("info.exit.muteText"), t("info.exit.muteAction")) { askMute(chat) }
        choiceSheet(t("info.exit.title"), intro, choices)
    }

    fun remove(chat: ChatRow, nav: Navigator) {
        val isGroup = chat.kind != "direct"
        if (isGroup) {
            val choices = mutableListOf(
                Choice(
                    "delete", Lucide.trash,
                    if (chat.exited) t("chats.row.delete") else t("info.delete.groupAction"),
                    if (chat.exited) t("info.delete.exitedText") else t("info.delete.groupBody"),
                    if (chat.exited) t("chats.row.delete") else t("info.delete.groupAction"), danger = true,
                ) { removeChat(chat, nav) },
                reportChoice(chat, nav, "delete", if (chat.exited) "info.delete.report" else "info.delete.groupReport", if (chat.exited) "info.delete.reportText" else "info.delete.groupReportText"),
            )
            if (!chat.archived && !chat.locked) choices += archive(chat)
            choiceSheet(if (chat.exited) t("info.delete.title") else t("info.delete.groupTitle"), null, choices)
            return
        }
        val self = isSelf(chat)
        val partner = chat.otherId
        val firstName = first(chat.name)
        val choices = mutableListOf(
            Choice("delete", Lucide.trash, t("chats.row.delete"), if (self) t("info.delete.selfText") else t("info.delete.onlyText", "name" to firstName), t("chats.row.delete"), danger = true) { removeChat(chat, nav) },
        )
        if (partner != null && !chat.blocked && !self) choices += Choice("block", Lucide.userX, t("info.delete.block"), t("info.delete.blockText", "name" to firstName), t("info.delete.block"), danger = true) {
            repo.scope.launch { runCatching { repo.engine.block(partner, true) } }
            removeChat(chat, nav)
        }
        if (!self) choices += reportChoice(chat, nav, "delete", "info.delete.report", "info.delete.reportText")
        if (!chat.archived && !chat.locked) choices += archive(chat)
        choiceSheet(t("info.delete.title"), null, choices)
    }

    /** info.tsx: blocking asks first (what it does), unblocking doesn't. */
    fun block(userId: String, name: String, block: Boolean) {
        if (!block) {
            repo.scope.launch { runCatching { repo.engine.block(userId, false) }; blockedVersion++ }
            return
        }
        app.parley.android.ui.components.Confirm.show(t("info.block.title", "name" to name), t("info.block.body"), t("info.block.action"), danger = true) {
            repo.scope.launch { runCatching { repo.engine.block(userId, true) }; blockedVersion++ }
        }
    }
}

/**
 * chat-sheets.tsx ExportSheet: the chat as a text file, its messages a line each with who sent them and when, chosen by kind
 * (words, group events, files by name), previewed, then handed to the phone's own sharing; cleared after when asked.
 */
object ExportChat {
    private const val PREVIEW_LINES = 6

    fun open(chat: ChatRow, thenClear: Boolean = false) = Sheets.show(t("info.export")) { close -> Body(chat, thenClear, close) }

    @Composable
    private fun Body(chat: ChatRow, thenClear: Boolean, close: () -> Unit) {
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val context = androidx.compose.ui.platform.LocalContext.current
        var text by remember { mutableStateOf(true) }
        var events by remember { mutableStateOf(true) }
        var media by remember { mutableStateOf(true) }
        // Up to 5,000 messages, read off the main thread: read as the drawer opened, it held the app still.
        val all by androidx.compose.runtime.produceState(emptyList<uniffi.parley_core.MessageRow>(), chat.id) {
            value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.messages(chat.id, null, 5000L) }.getOrDefault(emptyList()) }
        }
        val picked = all.filter { m -> m.kind != "pin" && when (m.kind) { "text" -> text; "system" -> events; else -> media } }
        val lines = picked.map { m ->
            val who = if (m.mine) (repo.me.value?.name ?: "") else m.senderName.ifEmpty { t("common.unknown") }
            val at = app.parley.android.data.Fmt.dateTime(m.createdAt)
            val body = when (m.kind) {
                "text" -> m.body
                "system" -> m.body
                else -> previewText(m.kind, m.body, m.metaJson)
            }
            if (m.kind == "system") "[$at] $body" else "[$at] $who: $body"
        }
        val shown = lines.takeLast(PREVIEW_LINES)
        val hidden = lines.size - shown.size
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                app.parley.android.ui.components.Avatar(chat.name, chat.hue, chat.photo, 46.dp)
                Column(Modifier.weight(1f)) {
                    Txt(chat.name, P.type.headline.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    Txt(
                        if (lines.isNotEmpty()) "${t("info.export.count", "count" to lines.size)} · ${t("info.export.range", "from" to app.parley.android.data.Fmt.date(picked.first().createdAt), "to" to app.parley.android.data.Fmt.date(picked.last().createdAt))}" else t("info.export.intro"),
                        P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1,
                    )
                }
            }
            Column {
                Row(Modifier.padding(start = 4.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Lucide.fileText, c.mutedForeground, size = 13.dp)
                    Txt(t("info.export.preview"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
                }
                Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(18.dp)).padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    if (hidden > 0) Txt(t("info.export.more", "count" to hidden), P.type.footnote.copy(fontSize = 12.sp), color = c.mutedForeground)
                    if (shown.isEmpty()) Txt(t("info.export.emptyTitle"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground)
                    shown.forEach { Txt(it, P.type.footnote.copy(fontSize = 12.sp, lineHeight = 17.sp, fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace), maxLines = 3) }
                }
            }
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                app.parley.android.ui.settings.ToggleRow(t("info.export.incText"), on = text, icon = Lucide.messageSquare) { text = it }
                app.parley.android.ui.settings.ToggleRow(t("info.export.incEvents"), on = events, icon = Lucide.users) { events = it }
                app.parley.android.ui.settings.ToggleRow(t("info.export.incMedia"), on = media, icon = Lucide.image, last = true) { media = it }
            }
            Txt(t("info.export.incPrivate"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                Button(if (thenClear) t("info.clear.exportAction") else t("info.export"), Modifier.weight(1f), icon = Lucide.download, enabled = lines.isNotEmpty()) {
                    val name = t("info.exportFile", "name" to chat.name).replace(Regex("[/\\\\:*?\"<>|]"), "_")
                    val dir = java.io.File(context.cacheDir, "docs/export").apply { mkdirs() }
                    val file = java.io.File(dir, name)
                    file.writeText(lines.joinToString("\n") + "\n")
                    val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", file)
                    val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_STREAM, uri).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    runCatching { context.startActivity(android.content.Intent.createChooser(send, t("info.export")).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
                    Toasts.show(t("info.exported"))
                    if (thenClear) {
                        repo.scope.launch { runCatching { repo.engine.chatOp(chat.id, "clear") } }
                        Toasts.show(t("info.clear.done"))
                    }
                    close()
                }
            }
        }
    }
}

/**
 * chat-sheets.tsx ReportSheet: why first (a list of reasons, each with what it covers), then an optional note and what else to
 * do (block the person, leave the group, or the step the report came from), then Send, then a word that it was sent. Nobody in
 * the chat is told. `then` is the step a decision asked for ("clear", "exit", "delete"), switched on.
 */
object ReportSheet {
    private class Reason(val value: String, val icon: LineIcon)
    private val REASONS = listOf(
        Reason("spam", Lucide.ban), Reason("scam", Lucide.badgeAlert), Reason("harassment", Lucide.messageSquareWarning), Reason("violence", Lucide.shieldAlert),
        Reason("hate", Lucide.heartCrack), Reason("sexual", Lucide.flag), Reason("other", Lucide.ellipsis),
    )
    private const val NOTE_MAX = 1000

    fun open(chat: ChatRow, then: String? = null, nav: Navigator? = null) {
        val first = chat.name.substringBefore(' ').ifEmpty { chat.name }
        Sheets.show(t("info.report.titleName", "name" to if (chat.kind == "direct") first else chat.name)) { close -> Flow(chat, then, first, nav, close) }
    }

    @Composable
    private fun Flow(chat: ChatRow, then: String?, first: String, nav: Navigator?, close: () -> Unit) {
        val repo = ParleyApp.instance.repo
        val c = P.colors
        var step by remember { mutableStateOf("reason") }
        var reason by remember { mutableStateOf<String?>(null) }
        var note by remember { mutableStateOf("") }
        val also = then ?: if (chat.kind == "direct" && chat.otherId != null && !chat.blocked) "block" else if (chat.kind != "direct" && !chat.exited) "exit" else null
        var alsoOn by remember { mutableStateOf(then != null) }
        val alsoTitle = mapOf("block" to t("info.report.alsoBlock", "name" to first), "exit" to t("info.report.alsoExit"), "delete" to if (chat.kind == "direct") t("info.report.alsoDelete") else t("info.report.alsoLeaveDelete"), "clear" to t("info.report.alsoClear"))
        val alsoText = mapOf("block" to t("info.report.alsoBlockText"), "exit" to t("info.report.alsoExitText"), "delete" to t("info.report.alsoDeleteText"), "clear" to t("info.report.alsoClearText"))
        val alsoDone = mapOf("block" to t("info.report.didBlock", "name" to first), "exit" to t("info.report.didExit"), "delete" to t("info.report.didDelete"), "clear" to t("info.report.didClear"))
        var leaveAfter by remember { mutableStateOf(false) }
        val send = {
            val r = reason
            if (r != null) {
                val done = if (alsoOn) also else null
                repo.scope.launch {
                    runCatching { repo.engine.chatOp(chat.id, "report") }
                    repo.action("sendReportReason", org.json.JSONArray().put(JSONObject().put("chatId", chat.id).put("reason", r).put("note", note).put("then", org.json.JSONArray().apply { if (done != null) put(done) })).toString())
                    when (done) {
                        "block" -> chat.otherId?.let { runCatching { repo.engine.block(it, true) } }
                        "exit" -> runCatching { repo.engine.groupChange(chat.id, "exit", repo.me.value?.id ?: "", false) }
                        "clear" -> runCatching { repo.engine.chatOp(chat.id, "clear") }
                    }
                }
                leaveAfter = done == "delete"
                step = "sent"
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            androidx.compose.animation.AnimatedContent(step, label = "report") { at ->
                when (at) {
                    "reason" -> Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                        Txt(if (chat.kind == "direct") t("info.report.introContact", "name" to first) else t("info.report.introGroup"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 22.75.sp), color = c.mutedForeground)
                        Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                            REASONS.forEachIndexed { i, r ->
                                if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                                Row(
                                    Modifier.fillMaxWidth().background(if (reason == r.value) c.foreground.copy(alpha = 0.05f) else androidx.compose.ui.graphics.Color.Transparent).press(scaleTo = 0.99f) { reason = r.value; step = "details" }.padding(horizontal = 16.dp, vertical = 12.dp),
                                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                                ) {
                                    Box(Modifier.size(36.dp).clip(RoundedCornerShape(11.dp)).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(r.icon, c.foreground, size = 18.dp, stroke = 1.8f) }
                                    Column(Modifier.weight(1f)) {
                                        Txt(t("info.report.reason.${r.value}"), P.type.bodyMedium.copy(fontSize = 15.sp, lineHeight = 20.6.sp))
                                        Txt(t("info.report.reason.${r.value}Text"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
                                    }
                                    Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.6f), Modifier.padding(end = 0.dp), size = 18.dp)
                                }
                            }
                        }
                        Row(Modifier.padding(horizontal = 4.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Lucide.shieldCheck, c.mutedForeground, Modifier.padding(top = 3.dp), size = 14.dp)
                            Txt(t("info.report.privacyNote"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 20.sp), color = c.mutedForeground)
                        }
                    }
                    "details" -> Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                        val r = REASONS.firstOrNull { it.value == reason } ?: REASONS.first()
                        Row(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp)).padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            Box(Modifier.size(36.dp).clip(RoundedCornerShape(11.dp)).background(c.danger.copy(alpha = 0.12f)), contentAlignment = Alignment.Center) { Icon(r.icon, c.danger, size = 18.dp, stroke = 1.8f) }
                            Column(Modifier.weight(1f)) {
                                Txt(t("info.report.reasonLabel"), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                                Txt(t("info.report.reason.${r.value}"), P.type.bodyMedium.copy(fontSize = 15.sp), weight = FontWeight.SemiBold, maxLines = 1)
                            }
                            Button(t("info.report.change"), kind = ButtonKind.Ghost, small = true) { step = "reason" }
                        }
                        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(c.card).border1(c).padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Row {
                                Txt(t("info.report.noteLabel"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.weight(1f))
                                Txt("${note.length}/$NOTE_MAX", P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                            }
                            Box(Modifier.fillMaxWidth().heightIn(min = 72.dp)) {
                                val hint = app.parley.android.ui.components.rememberHint()
                                if (note.isEmpty()) hint.Show { Txt(t("info.report.notePlaceholder"), P.type.body.copy(fontSize = 15.sp, lineHeight = 24.sp), color = c.mutedForeground.copy(alpha = 0.75f)) }
                                androidx.compose.foundation.text.BasicTextField(note, { note = it.take(NOTE_MAX) }, textStyle = P.type.body.copy(fontSize = 15.sp, lineHeight = 24.sp, color = c.foreground), cursorBrush = androidx.compose.ui.graphics.SolidColor(c.foreground), modifier = Modifier.hinted(hint).fillMaxWidth())
                            }
                        }
                        if (also != null) Row(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp)).press(scaleTo = 0.99f) { alsoOn = !alsoOn }.padding(start = 16.dp, end = 12.dp, top = 12.dp, bottom = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            Column(Modifier.weight(1f)) {
                                Txt(alsoTitle[also] ?: "", P.type.bodyMedium.copy(fontSize = 15.sp, lineHeight = 20.6.sp))
                                Txt(alsoText[also] ?: "", P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
                            }
                            app.parley.android.ui.settings.Toggle(alsoOn)
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Button(t("common.back"), Modifier.weight(1f), ButtonKind.Glass) { step = "reason" }
                            Button(t("info.report.send"), Modifier.weight(1f), ButtonKind.Destructive, icon = Lucide.flag) { send() }
                        }
                    }
                    else -> Column(Modifier.fillMaxWidth().padding(start = 4.dp, end = 4.dp, top = 12.dp, bottom = 4.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                        Box(Modifier.size(64.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.check, c.metalText, size = 28.dp, stroke = 2.2f) }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Txt(t("info.report.sentTitle"), P.type.headline.copy(fontSize = 18.sp, lineHeight = 23.sp), weight = FontWeight.SemiBold)
                            if (alsoOn && also != null) Txt(alsoDone[also] ?: "", P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 22.sp), weight = FontWeight.Medium, modifier = Modifier.padding(top = 8.dp))
                        }
                        Button(t("common.done"), Modifier.fillMaxWidth().widthIn(max = 320.dp)) {
                            close()
                            if (leaveAfter) {
                                repo.scope.launch {
                                    if (chat.kind != "direct" && !chat.exited) runCatching { repo.engine.groupChange(chat.id, "exit", repo.me.value?.id ?: "", false) }
                                    runCatching { repo.engine.chatOp(chat.id, "remove") }
                                }
                                Toasts.show(t("info.delete.done"))
                                nav?.reset(Route.Main)
                            }
                        }
                    }
                }
            }
        }
    }

    private fun Modifier.border1(c: app.parley.android.ui.theme.Palette) = this.border(1.dp, c.foreground.copy(alpha = 0.1f), RoundedCornerShape(20.dp))
}
