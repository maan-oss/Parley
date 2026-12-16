package app.parley.android.ui.chats

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.ContactCards
import app.parley.android.data.t
import app.parley.android.ui.auth.FloatField
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONObject

/**
 * contact-edit.tsx: Edit contact. The person's own name for someone, and a number, an email, a home address and a note, which
 * only their own devices can read (ContactCards: sealed by the engine before it leaves). Their own name stays on their profile,
 * shown under the field; one taken off the person's contacts can be added back from here.
 */
object ContactEdit {
    fun open(userId: String) = Sheets.show(t("info.contact.edit")) { close -> Form(userId, close) }

    @Composable
    private fun Form(userId: String, close: () -> Unit) {
        val c = P.colors
        val repo = ParleyApp.instance.repo
        val scope = rememberCoroutineScope()
        val was = remember { ContactCards.cards.value[userId] ?: ContactCards.Card() }
        val own = remember { repo.profileName(userId) ?: repo.person(userId)?.name.orEmpty() }
        var nickname by remember { mutableStateOf(was.nickname) }
        var phone by remember { mutableStateOf(was.phone) }
        var email by remember { mutableStateOf(was.email) }
        var address by remember { mutableStateOf(was.address) }
        var note by remember { mutableStateOf(was.note) }
        var busy by remember { mutableStateOf(false) }
        val removed = remember {
            runCatching { org.json.JSONArray(repo.engine.single("removedContacts")) }.getOrNull()?.let { a -> (0 until a.length()).any { a.optString(it) == userId } } ?: false
        }
        var added by remember { mutableStateOf(false) }
        val valid = ContactCards.phoneOk(phone) && ContactCards.emailOk(email)
        fun save() {
            if (!valid || busy) return
            busy = true
            scope.launch {
                val ok = ContactCards.save(userId, ContactCards.Card(if (nickname.trim() == own) "" else nickname, phone, email, address, note))
                busy = false
                if (ok) { Toasts.show(t("info.contact.saved")); close() } else Toasts.show(t("errors.generic"))
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                FloatField(nickname, { nickname = it.take(ContactCards.NICKNAME_MAX) }, t("info.contact.nickname"), Modifier.padding(top = 6.dp), capitalize = true)
                Txt(t("info.contact.nicknameHint", "name" to own), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            }
            FloatField(phone, { phone = it.take(ContactCards.PHONE_MAX) }, t("settings.phone.title"), keyboard = KeyboardType.Phone)
            FloatField(email, { email = it.take(ContactCards.EMAIL_MAX) }, t("info.business.email"), keyboard = KeyboardType.Email)
            FloatField(address, { address = it.take(ContactCards.ADDRESS_MAX) }, t("info.business.address"), lines = 2, capitalize = true)
            FloatField(note, { note = it.take(ContactCards.NOTE_MAX) }, t("calls.schedule.note"), lines = 3, ime = ImeAction.Default, capitalize = true)
            if (!valid) Txt(t("info.contact.invalid"), P.type.footnote.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 4.dp))
            if (removed && !added) Row(
                Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp)).press(scaleTo = 0.99f) {
                    added = true
                    scope.launch { runCatching { repo.engine.act(JSONObject().put("type", "removeContact").put("userId", userId).put("value", false).toString()) } }
                    Toasts.show(t("info.contact.added", "name" to own.substringBefore(' ')))
                }.padding(horizontal = 16.dp, vertical = 15.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Icon(Lucide.userPlus, c.foreground, size = 20.dp, stroke = 1.8f)
                Txt(t("info.contact.add"), P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.Medium)
            }
            Row(Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                Button(t("common.save"), Modifier.weight(1f), enabled = valid && !busy, busy = busy) { save() }
            }
            // Delete contact, last and in red (as the contacts app ends its edit page): asked first, the chat stays.
            if (!removed && !added) Row(
                Modifier.fillMaxWidth().padding(top = 2.dp).glass(c, RoundedCornerShape(20.dp)).press(scaleTo = 0.99f) {
                    app.parley.android.ui.components.Confirm.show(t("info.contact.deleteTitle", "name" to own), t("info.contact.deleteBody"), t("info.contact.delete"), danger = true) {
                        scope.launch { runCatching { repo.engine.act(JSONObject().put("type", "removeContact").put("userId", userId).put("value", true).toString()) } }
                        Toasts.show(t("info.contact.deleted", "name" to own.substringBefore(' ')))
                        close()
                    }
                }.padding(horizontal = 16.dp, vertical = 15.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Icon(Lucide.userMinus, c.danger, size = 20.dp, stroke = 1.8f)
                Txt(t("info.contact.delete"), P.type.body.copy(fontSize = 15.5.sp), color = c.danger, weight = FontWeight.Medium)
            }
        }
    }

    /** What the person keeps about someone, on their info: each a line; a press copies it (or writes to them, for an email). */
    @Composable
    fun Rows(userId: String) {
        val c = P.colors
        val cards by ContactCards.cards.collectAsStateWithLifecycle()
        val card = cards[userId] ?: return
        val context = androidx.compose.ui.platform.LocalContext.current
        val lines = listOfNotNull(
            card.phone.takeIf { it.isNotEmpty() }?.let { t("settings.phone.title") to it },
            card.email.takeIf { it.isNotEmpty() }?.let { t("info.business.email") to it },
            card.address.takeIf { it.isNotEmpty() }?.let { t("info.business.address") to it },
            card.note.takeIf { it.isNotEmpty() }?.let { t("calls.schedule.note") to it },
        )
        if (lines.isEmpty()) return
        Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
            lines.forEachIndexed { i, (label, value) ->
                if (i > 0) Box(Modifier.padding(start = 16.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                Column(Modifier.fillMaxWidth().press(scaleTo = 0.99f) {
                    if (label == t("info.business.email")) runCatching {
                        context.startActivity(android.content.Intent(android.content.Intent.ACTION_SENDTO, android.net.Uri.parse("mailto:" + android.net.Uri.encode(value))).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
                    } else {
                        val clip = context.getSystemService(android.content.ClipboardManager::class.java)
                        clip?.setPrimaryClip(android.content.ClipData.newPlainText(label, value))
                        Toasts.show(t("common.copied"))
                    }
                }.padding(horizontal = 16.dp, vertical = 12.dp)) {
                    Txt(label, P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                    Txt(value, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), color = if (label == t("info.business.email")) c.freshInk else c.foreground, modifier = Modifier.padding(top = 2.dp))
                }
            }
        }
    }
}
