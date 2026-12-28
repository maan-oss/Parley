package app.parley.android.ui.thread

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.LocalNav
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import uniffi.parley_core.MessageRow

/** Who a contact card names: as this account knows them, or as the server shows them when they aren't among its people. */
private data class Carded(val id: String, val name: String, val handle: String, val hue: Int, val photo: String, val phone: String)

/**
 * messages.tsx ContactCard: the person's photo, name and username on a soft panel, the time, then Message and Save across the
 * foot of the bubble (only Save on a card of yourself). Someone not among this account's people is looked up first; one who
 * can't be shown reads "Contact unavailable".
 */
@Composable
internal fun ContactCard(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val repo = ParleyApp.instance.repo
    val nav = LocalNav.current
    val scope = rememberCoroutineScope()
    val context = androidx.compose.ui.platform.LocalContext.current
    val id = remember(m.metaJson) { runCatching { org.json.JSONObject(m.metaJson).optString("contactId") }.getOrDefault("") }
    val me = repo.me.value
    val known = remember(id) { if (id == me?.id) me?.let { Carded(it.id, it.name, it.handle, it.hue, it.photo, "") } else repo.person(id)?.let { Carded(it.id, it.name, it.handle, it.hue, it.photo, "") } }
    var found by remember(id) { mutableStateOf<Carded?>(null) }
    var looking by remember(id) { mutableStateOf(known == null && id.isNotEmpty()) }
    LaunchedEffect(id) {
        if (known != null || id.isEmpty()) return@LaunchedEffect
        val res = repo.action("callableUser", org.json.JSONArray().put(id).toString())
        val u = res?.takeIf { it.optBoolean("ok") }?.optJSONObject("user")
        found = u?.let { Carded(it.optString("id", id), it.optString("name"), it.optString("handle"), it.optInt("hue"), it.optString("photo"), it.optString("phone")) }
        looking = false
    }
    val person = known ?: found
    val panel = fg.copy(alpha = if (m.mine) 0.08f else 0.045f)
    val shape = RoundedCornerShape(19.dp)

    if (looking) {
        Column(Modifier.width(264.dp).padding(3.dp)) {
            Row(Modifier.fillMaxWidth().clip(shape).background(panel).padding(10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.size(48.dp).background(app.parley.android.ui.theme.shade(fg, 0.1f), CircleShape))
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.fillMaxWidth(0.6f).height(12.dp).background(app.parley.android.ui.theme.shade(fg, 0.1f), CircleShape))
                    Box(Modifier.fillMaxWidth(0.4f).height(10.dp).background(app.parley.android.ui.theme.shade(fg, 0.07f), CircleShape))
                }
            }
            Box(Modifier.align(Alignment.End).padding(start = 8.dp, end = 8.dp, top = 5.dp, bottom = 4.dp)) { MetaRow(time, meta, ticks, m.edited) }
        }
        return
    }
    if (person == null) {
        Column(Modifier.padding(start = 12.dp, end = 12.dp, top = 8.dp, bottom = 6.dp)) {
            Row(Modifier.padding(vertical = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.size(40.dp).background(fg.copy(alpha = if (m.mine) 0.12f else 0.06f), CircleShape), contentAlignment = Alignment.Center) {
                    Icon(Lucide.userPlus, if (m.mine) fg else P.colors.mutedForeground, size = 18.dp, stroke = 1.8f)
                }
                Txt(t("thread.contact.unavailable"), P.type.subhead.copy(fontSize = 14.sp, fontWeight = FontWeight.Normal), color = fg.copy(alpha = 0.75f))
            }
            Box(Modifier.align(Alignment.End)) { MetaRow(time, meta, ticks, m.edited) }
        }
        return
    }
    val self = person.id == me?.id
    Column(Modifier.width(256.dp)) {
        // As WhatsApp draws a shared contact: the picture, the name large with a chevron to open them, no panel behind; the
        // time under it at the end; then the actions as words across the foot.
        Row(
            Modifier.fillMaxWidth().press(scaleTo = 0.98f) { nav?.push(Route.Person(person.id)) }.padding(start = 12.dp, end = 10.dp, top = 12.dp, bottom = 2.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Avatar(person.name, person.hue, person.photo, 44.dp)
            Column(Modifier.weight(1f)) {
                Txt(person.name, P.type.headline.copy(fontSize = 16.sp, lineHeight = 20.sp), color = fg, weight = FontWeight.SemiBold, maxLines = 1)
                Txt("@" + person.handle, P.type.caption.copy(fontSize = 13.sp, lineHeight = 17.sp, fontWeight = FontWeight.Normal), color = fg.copy(alpha = 0.68f), maxLines = 1)
            }
            Icon(Lucide.chevronRight, fg.copy(alpha = 0.45f), size = 17.dp, stroke = 2f)
        }
        Box(Modifier.align(Alignment.End).padding(start = 8.dp, end = 10.dp, top = 2.dp, bottom = 6.dp)) { MetaRow(time, meta, ticks, m.edited) }
        Box(Modifier.fillMaxWidth().height(1.dp).background(fg.copy(alpha = 0.12f)))
        Row(Modifier.fillMaxWidth().height(42.dp)) {
            if (!self) {
                ContactAction(Lucide.messageCircle, t("thread.contact.message"), fg, Modifier.weight(1f)) {
                    val chats = repo.chats.value
                    val existing = chats.firstOrNull { it.kind == "direct" && it.otherId == person.id }
                    if (existing != null) { nav?.push(Route.Thread(existing.id)); return@ContactAction }
                    scope.launch {
                        val chat = repo.openDirect(person.id)
                        if (chat != null) nav?.push(Route.Thread(chat)) else Toasts.show(t("errors.network"))
                    }
                }
                Box(Modifier.width(1.dp).fillMaxHeight().padding(vertical = 8.dp).background(fg.copy(alpha = 0.12f)))
            }
            // Save: into the phone's contacts, with their name, their number when they show it, and their Parley username.
            ContactAction(Lucide.userPlus, t("thread.contact.save"), fg, Modifier.weight(1f)) {
                val add = android.content.Intent(android.content.Intent.ACTION_INSERT, android.provider.ContactsContract.Contacts.CONTENT_URI)
                    .putExtra(android.provider.ContactsContract.Intents.Insert.NAME, person.name)
                    .putExtra(android.provider.ContactsContract.Intents.Insert.NOTES, "Parley @" + person.handle)
                    .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
                if (person.phone.isNotBlank()) add.putExtra(android.provider.ContactsContract.Intents.Insert.PHONE, person.phone.replace(Regex("[^\\d+]"), ""))
                try { context.startActivity(add) } catch (e: Exception) { Toasts.show(t("errors.network")) }
            }
        }
    }
}

@Composable
private fun ContactAction(@Suppress("UNUSED_PARAMETER") icon: app.parley.android.ui.icons.LineIcon, label: String, fg: Color, modifier: Modifier, onClick: () -> Unit) {
    Box(modifier.fillMaxHeight().press(scaleTo = 0.97f, onClick = onClick), contentAlignment = Alignment.Center) {
        Txt(label, P.type.subhead.copy(fontSize = 14.5.sp, lineHeight = 18.sp), color = fg, weight = FontWeight.SemiBold)
    }
}
