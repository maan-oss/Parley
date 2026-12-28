package app.parley.android.ui.thread

import app.parley.android.ui.components.glassEnds
import app.parley.android.ui.components.moves
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.calls.CallPermissions
import app.parley.android.calls.GroupCalls
import app.parley.android.data.t
import app.parley.android.ui.calls.callLinkSheet
import app.parley.android.ui.calls.scheduleSheet
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.PickMark
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.morphKey
import app.parley.android.ui.theme.P
import uniffi.parley_core.ChatRow

/** As many as one group call rings (the caller has the other seat). */
private const val MOST = 15

/**
 * A chat's one call key, in classic and in Portrait (group-call-start.tsx CallPicker), as WhatsApp's: a camera with a small arrow, which opens a
 * picker of the ways to call. `live`: a call is going on in the group, and the key joins it.
 */
@Composable
internal fun CallPicker(chat: ChatRow, live: Boolean, call: (Boolean) -> Unit) {
    val c = P.colors
    var at by remember { mutableStateOf(Rect.Zero) }
    // In the strip down the side it is no wider than the keys it stands among.
    val slim = app.parley.android.ui.nav.LocalRail.current
    val face: @Composable () -> Unit = {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(if (slim) 2.dp else 4.dp)) {
            Icon(Glyphs.video, c.foreground, size = if (slim) 21.dp else 24.dp, stroke = 1.8f)
            if (!live) Icon(Lucide.chevronDown, c.foreground.copy(alpha = 0.6f), size = if (slim) 11.dp else 14.dp, stroke = 2.4f)
        }
    }
    Box(
        Modifier.height(44.dp).morphKey("call", "call", face).onGloballyPositioned { at = it.boundsInWindow() }.liquidGlass(c, CircleShape)
            .semantics { contentDescription = t(if (live) "calls.start.join" else "calls.start.call"); role = Role.Button }
            .press(scaleTo = 0.94f) { if (live) call(true) else Menus.show(MenuSpec(ways(chat, call), anchor = at)) }
            .padding(start = if (slim) 9.dp else 12.dp, end = if (live) 12.dp else if (slim) 7.dp else 10.dp),
        contentAlignment = Alignment.Center,
    ) { face() }
}

private fun ways(chat: ChatRow, call: (Boolean) -> Unit): List<MenuItem> = buildList {
    add(MenuItem("voice", t("thread.call.voice"), Glyphs.phone) { call(false) })
    add(MenuItem("video", t("thread.call.video"), Glyphs.video) { call(true) })
    if (chat.kind == "group") add(MenuItem("select", t("calls.start.select"), Lucide.circleCheck, divider = true) { selectPeople(chat) })
    add(MenuItem("link", t("calls.start.sendLink"), Lucide.link2, divider = chat.kind != "group") { callLinkSheet() })
    add(MenuItem("schedule", t("calls.header.schedule"), Lucide.calendarClock) { scheduleSheet(null, presetUserId = if (chat.kind == "direct") chat.otherId else null) })
}

/**
 * Who a group call rings (group-call-start.tsx SelectPeopleSheet): the group's people, each with a check, and Voice and Video at
 * the foot. In a group that fits in one call everyone starts picked; in a bigger one nobody does.
 */
private fun selectPeople(chat: ChatRow) {
    val repo = ParleyApp.instance.repo
    val people = chat.memberIds.filter { it != repo.me.value?.id }.mapNotNull { repo.person(it) }.sortedBy { it.name.lowercase() }
    Sheets.show(t("calls.start.select")) { close ->
        var picked by remember { mutableStateOf(if (people.size <= MOST) people.map { it.id }.toSet() else emptySet()) }
        val ring = { video: Boolean ->
            close()
            CallPermissions.ask(video) { ok ->
                if (ok) GroupCalls.start(chat.id, video, if (picked.size == people.size) emptyList() else picked.toList())
                else Toasts.show(if (video) t("calls.end.permission") else t("calls.native.needMic"))
            }
        }
        Column(Modifier.fillMaxWidth()) {
            Row(Modifier.padding(start = 20.dp, end = 20.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Avatar(chat.name, chat.hue, chat.photo, 44.dp)
                Column(Modifier.weight(1f)) {
                    Txt(chat.name, P.type.body.copy(fontSize = 16.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    Txt(t("calls.start.picked", "count" to picked.size, "max" to minOf(MOST, people.size)), P.type.footnote.copy(fontSize = 13.sp), color = P.colors.mutedForeground)
                }
            }
            val list = androidx.compose.foundation.lazy.rememberLazyListState()
        LazyColumn(Modifier.fillMaxWidth().heightIn(max = 400.dp).glassEnds(list), state = list) {
                items(people.size, key = { people[it].id }) { i -> androidx.compose.foundation.layout.Column(moves()) {
                    val u = people[i]
                    val on = u.id in picked
                    Row(
                        Modifier.fillMaxWidth().height(58.dp).semantics { role = Role.Checkbox; selected = on }
                            .press(scaleTo = 0.99f) { picked = if (on) picked - u.id else if (picked.size >= MOST) picked else picked + u.id }.padding(horizontal = 20.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        Avatar(u.name, u.hue, u.photo, 42.dp)
                        Txt(u.name, P.type.body.copy(fontSize = 16.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                        PickMark(on)
                    }
                } }
            }
            Row(Modifier.padding(start = 20.dp, end = 20.dp, top = 14.dp, bottom = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("calls.voice"), Modifier.weight(1f), enabled = picked.isNotEmpty()) { ring(false) }
                Button(t("calls.video"), Modifier.weight(1f), enabled = picked.isNotEmpty()) { ring(true) }
            }
        }
    }
}
