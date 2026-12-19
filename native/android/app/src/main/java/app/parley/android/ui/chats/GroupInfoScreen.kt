package app.parley.android.ui.chats

import app.parley.android.data.t
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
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
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.GroupTitle
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.SheetAction
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.settings.Group
import app.parley.android.ui.settings.SettingRow
import app.parley.android.ui.settings.SettingsPage
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/** A group's page: its name and description, who's in it, and (for its admins) changing either. Leaving is at the foot. */
@Composable
fun GroupInfoScreen(nav: Navigator, chatId: String) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val chats by repo.chats.collectAsStateWithLifecycle()
    val chat = chats.firstOrNull { it.id == chatId }
    val info = app.parley.android.ui.rememberRead(chats, chatId) { repo.engine.groupInfo(chatId) }
    val change = { kind: String, userId: String, value: Boolean, done: String ->
        scope.launch {
            val ok = try { repo.engine.groupChange(chatId, kind, userId, value); true } catch (e: Exception) { false }
            if (!ok) Toasts.show(t("info.native.changeFailed")) else if (done.isNotEmpty()) Toasts.show(done)
            if (ok && kind == "exit") nav.reset(Route.Main)
        }
        Unit
    }
    SettingsPage(nav, "") {
        Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
            Avatar(info?.name ?: chat?.name ?: "", chat?.hue ?: 0, chat?.photo ?: "", 112.dp)
            Spacer(Modifier.height(12.dp))
            Txt(info?.name ?: "", P.type.title, align = TextAlign.Center, modifier = Modifier.padding(horizontal = 24.dp))
            Txt(t("info.subtitle.group", "count" to (info?.members?.size ?: 0)), P.type.subhead, color = P.colors.mutedForeground)
            if (!info?.description.isNullOrEmpty()) Txt(info!!.description, P.type.body, align = TextAlign.Center, modifier = Modifier.padding(horizontal = 28.dp, vertical = 10.dp))
        }
        val shared by androidx.compose.runtime.produceState(0, chatId, chat?.lastAt) { value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.sharedCount(chatId) } }
        Group {
            SettingRow(Lucide.image, t("info.media.title"), if (shared > 0) shared.toString() else t("status.audience.noOne")) { nav.push(Route.SharedMedia(chatId)) }
            SettingRow(Lucide.search, t("thread.search.inChat")) { nav.toThread(chatId, find = true) }
            SettingRow(Lucide.star, t("chats.starred")) { nav.push(Route.Starred(chatId)) }
            SettingRow(Lucide.clock, t("thread.disappearing.title"), app.parley.android.ui.settings.timerLabel(chat?.disappearing ?: "off")) { nav.push(Route.Timer(chatId)) }
            SettingRow(Lucide.lockKeyhole, if (chat?.locked == true) t("info.lock.unlockAction") else t("info.lock.lockAction"), if (chat?.locked == true) null else t("info.native.lockHint"), last = true) { nav.push(Route.LockChat(chatId, chat?.locked != true)) }
        }
        if (info?.iAmAdmin == true && chat?.exited != true) Group {
            SettingRow(Lucide.pencil, t("groups.admin.editInfo")) { nav.push(Route.EditGroup(chatId)) }
            SettingRow(Lucide.userPlus, t("info.action.addPeople"), last = true) { nav.push(Route.AddMembers(chatId)) }
        }
        GroupTitle(t("groups.join.members", "count" to (info?.members?.size ?: 0)))
        Group {
            info?.members?.forEachIndexed { k, m ->
                Column {
                    Row(
                        Modifier.fillMaxWidth().press(scaleTo = 0.99f) {
                            if (m.person.isMe) return@press
                            Overlays.show {
                                ActionSheet(
                                    m.person.name,
                                    listOfNotNull(
                                        SheetAction(t("info.native.viewProfile"), Lucide.user) { nav.push(Route.Person(m.person.id)) },
                                        if (info.iAmAdmin && !m.maker) SheetAction(if (m.admin) t("info.member.dismiss") else t("info.member.promoteAction"), Lucide.shieldCheck) { change("admin", m.person.id, !m.admin, "") } else null,
                                        if (info.iAmAdmin && !m.maker) SheetAction(t("info.native.removeMember"), Lucide.userMinus, danger = true) { change("removeMember", m.person.id, false, t("info.native.removed")) } else null,
                                    ),
                                ) { Overlays.close() }
                            }
                        }.padding(horizontal = 16.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Avatar(m.person.name, m.person.hue, m.person.photo, 42.dp)
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Txt(if (m.person.isMe) t("common.you") else m.person.name, P.type.bodyMedium, maxLines = 1)
                            if (m.person.about.isNotEmpty()) Txt(m.person.about, P.type.footnote, color = P.colors.mutedForeground, maxLines = 1)
                        }
                        if (m.admin) Box(Modifier.clip(RoundedCornerShape(8.dp)).background(P.colors.muted).padding(horizontal = 8.dp, vertical = 3.dp)) { Txt(t("info.admin"), P.type.caption, color = P.colors.mutedForeground) }
                    }
                    if (k < info.members.lastIndex) Divider(start = 70.dp)
                }
            }
        }
        Group {
            SettingRow(Lucide.eraser, t("info.clear.action"), danger = true) { askClear(chatId) }
            if (chat?.exited != true) SettingRow(Lucide.logOut, t("info.exit.action"), danger = true) { askExit(chatId) }
            SettingRow(Lucide.flag, t("info.report.group"), danger = true) { nav.push(Route.Report(chatId)) }
            if (chat != null) SettingRow(Lucide.trash, if (chat.exited) t("info.native.deleteGroup") else t("info.delete.groupAction"), danger = true, last = true) { askDelete(chat, nav) }
        }
    }
}

@Composable
fun EditGroupScreen(nav: Navigator, chatId: String) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val info = remember(chatId) { repo.engine.groupInfo(chatId) }
    var name by remember { mutableStateOf(info?.name ?: "") }
    var about by remember { mutableStateOf(info?.description ?: "") }
    var busy by remember { mutableStateOf(false) }
    SettingsPage(nav, t("groups.admin.editInfo")) {
        SectionLabel(t("settings.account.name"))
        Field(name, { if (it.length <= 100) name = it }, t("info.groupName"), Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Next)
        SectionLabel(t("info.descriptionLabel"))
        Field(about, { if (it.length <= 500) about = it }, t("groups.community.about"), Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Done)
        PrimaryButton(t("common.save"), Modifier.fillMaxWidth().padding(16.dp), enabled = name.isNotBlank() && !busy, busy = busy) {
            if (name.trim() != info?.name && app.parley.android.data.ReservedNames.reserved(name)) { Toasts.show(app.parley.android.data.t("errors.auth.nameReserved")); return@PrimaryButton }
            busy = true
            scope.launch {
                val ok = try { repo.engine.editGroup(chatId, name, about); true } catch (e: Exception) { false }
                busy = false
                if (ok) nav.pop() else Toasts.show(t("info.native.changeFailed"))
            }
        }
    }
}

/** Adding people to a group: found by name, picked, then added with the group's key sealed to them. */
@Composable
fun AddMembersScreen(nav: Navigator, chatId: String) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val chats by repo.chats.collectAsStateWithLifecycle()
    val inGroup = remember(chatId) { repo.engine.groupInfo(chatId)?.members?.map { it.person.id }?.toSet() ?: emptySet() }
    var query by remember { mutableStateOf("") }
    var found by remember { mutableStateOf<List<Triple<String, String, Pair<Int, String>>>>(emptyList()) }
    val picked = remember { mutableStateListOf<String>() }
    var busy by remember { mutableStateOf(false) }
    LaunchedEffect(query) {
        val q = query.trim()
        if (q.length < 2) { found = emptyList(); return@LaunchedEffect }
        delay(220)
        found = repo.findPeople(q).filter { !it.isMe }.map { Triple(it.id, it.name, it.hue to it.photo) }
    }
    val known = remember(chats) { chats.filter { it.kind == "direct" && it.otherId != null }.map { Triple(it.otherId!!, it.name, it.hue to it.photo) } }
    val list = (if (query.trim().length >= 2) found else known).filter { it.first !in inGroup }
    SettingsPage(nav, t("info.action.addPeople")) {
        SearchField(query, { query = it }, t("chats.new.search"), Modifier.padding(horizontal = 16.dp))
        Spacer(Modifier.height(6.dp))
        Group {
            if (list.isEmpty()) Txt(t("info.native.noOneToAdd"), P.type.subhead, color = P.colors.mutedForeground, modifier = Modifier.padding(18.dp))
            list.forEachIndexed { k, (id, name, look) ->
                Column {
                    Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { if (id in picked) picked.remove(id) else picked.add(id) }.padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Avatar(name, look.first, look.second, 42.dp)
                        Spacer(Modifier.width(12.dp))
                        Txt(name, P.type.bodyMedium, maxLines = 1, modifier = Modifier.weight(1f))
                        Box(Modifier.size(24.dp).clip(CircleShape).background(if (id in picked) P.colors.foreground else P.colors.muted), contentAlignment = Alignment.Center) {
                            if (id in picked) Icon(Lucide.check, P.colors.background, size = 14.dp, stroke = 2.6f)
                        }
                    }
                    if (k < list.lastIndex) Divider(start = 70.dp)
                }
            }
        }
        if (picked.isNotEmpty()) PrimaryButton(t("info.native.addCount", "count" to picked.size), Modifier.fillMaxWidth().padding(16.dp), enabled = !busy, busy = busy) {
            busy = true
            scope.launch {
                val added = try { repo.engine.addMembers(chatId, picked.toList()) } catch (e: Exception) { null }
                busy = false
                when {
                    added == null -> Toasts.show(t("info.native.changeFailed"))
                    added.size < picked.size -> { Toasts.show(t("info.native.someRefused")); nav.pop() }
                    else -> nav.pop()
                }
            }
        }
    }
}
