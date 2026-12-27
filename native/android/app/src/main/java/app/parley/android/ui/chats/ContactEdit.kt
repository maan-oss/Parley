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
 * contact-edit.tsx: Edit contact, the form New contact has (ContactForm.kt). The person's own name for someone, and a number, an
 * email, a home address and a note, which only their own devices can read (ContactCards: sealed by the engine before it leaves).
 * Their own name stays on their profile, shown under their picture; one taken off the person's contacts can be added back here.
 */
object ContactEdit {
    fun open(id: String) = Sheets.show(app.parley.android.ui.components.SheetSpec(t("info.contact.edit")) { close -> Form(id, close) }.apply { centred = true })

    @Composable
    private fun Form(id: String, close: () -> Unit) {
        val repo = ParleyApp.instance.repo
        val scope = rememberCoroutineScope()
        val spec = app.parley.android.ui.components.LocalSheet.current
        // Someone kept who isn't on Parley: found here once they are, and their card moves over to them.
        val outside = remember { ContactCards.outside(id) }
        val was = remember { ContactCards.cards.value[id] ?: ContactCards.Card() }
        val person = remember { if (outside) null else repo.person(id) }
        val own = remember { if (outside) "" else repo.profileName(id) ?: person?.name.orEmpty() }
        val d = remember { ContactDraft(was, was.nickname.ifEmpty { own }, if (outside) null else id) }
        // Their own photo, under any chosen for them here.
        val theirs = remember { if (outside) "" else repo.engine.person(id)?.photo.orEmpty() }
        var busy by remember { mutableStateOf(false) }
        val removed = remember {
            !outside && runCatching { org.json.JSONArray(repo.engine.single("removedContacts")) }.getOrNull()?.let { a -> (0 until a.length()).any { a.optString(it) == id } } ?: false
        }
        var added by remember { mutableStateOf(false) }
        fun take(value: Boolean) { scope.launch { runCatching { repo.engine.act(JSONObject().put("type", "removeContact").put("userId", id).put("value", value).toString()) } } }
        fun save() {
            if (!d.valid || busy) return
            busy = true
            scope.launch {
                if (!d.sendPhoto()) { busy = false; return@launch Toasts.show(t("errors.network")) }
                val now = d.who
                val ok = if (now == null) ContactCards.save(id, d.card(own))
                else (repo.chats.value.any { it.kind == "direct" && it.otherId == now.id } || repo.openDirect(now.id) != null) &&
                    ContactCards.save(now.id, d.card(now.name)) && ContactCards.save(id, ContactCards.Card())
                busy = false
                if (ok) { Toasts.show(t("info.contact.saved")); close() } else Toasts.show(t("errors.network"))
            }
        }
        androidx.compose.runtime.SideEffect { spec?.done = if (d.valid && !busy) ({ save() }) else null }
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 28.dp)) {
            ContactFields(
                d,
                {
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        ContactPicture(d, d.name.ifBlank { own }, person?.hue ?: d.who?.hue, if (outside) d.who?.photo.orEmpty() else theirs)
                        // Who they are on Parley, whatever they are called here.
                        person?.let { Txt((if (own != d.name) "$own  " else "") + "@" + it.handle, P.type.subhead, color = P.colors.mutedForeground, maxLines = 1) }
                    }
                },
                username = outside,
                onInvite = if (outside && d.who == null && !d.looking && !d.nobody) ({ inviteOutside(d.name, d.phone) }) else null,
            ) {
                if (removed && !added) FormRow(Lucide.userPlus, t("info.contact.add")) {
                    added = true
                    take(false)
                    Toasts.show(t("info.contact.added", "name" to own.substringBefore(' ')))
                } else FormRow(Lucide.userMinus, t("info.contact.delete"), danger = true) {
                    // Last and in red, as the contacts app ends its edit page: asked first, and a chat stays.
                    val called = own.ifEmpty { was.nickname }
                    app.parley.android.ui.components.Confirm.show(t("info.contact.deleteTitle", "name" to called), if (outside) "" else t("info.contact.deleteBody"), t("common.delete"), danger = true) {
                        if (outside) scope.launch { ContactCards.save(id, ContactCards.Card()) } else take(true)
                        Toasts.show(t("info.contact.deleted", "name" to called.substringBefore(' ')))
                        close()
                    }
                }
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
