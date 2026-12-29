package app.parley.android.ui.chats

import app.parley.android.ui.components.glassEnds
import app.parley.android.ui.components.underKeys
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import app.parley.android.ParleyApp
import app.parley.android.data.ContactCards
import app.parley.android.data.t
import app.parley.android.ui.components.FormBar
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.ground
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.settings.ToggleRow
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

/**
 * New contact, as WhatsApp's on an iPhone (ContactForm.kt has the fields it shares with Edit contact): a close, the name, and a
 * tick that keeps it. Someone on Parley is found by their username or number and kept with a chat; someone who isn't is kept by
 * name and number, and waits in New chat with an Invite. It can go in the phone's own contacts too, on the phone's own page.
 * What is kept stays on the person's own devices (ContactCards).
 */
@Composable
fun NewContactScreen(nav: Navigator) {
    // A page of New chat's own drawer, as New group is: it comes in from the side over New chat and goes back the same way, so
    // New chat is there behind it the whole time. (A drawer of its own put New chat away, and the page behind was blank.)
    val context = androidx.compose.ui.platform.LocalContext.current
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val keys = androidx.compose.ui.platform.LocalSoftwareKeyboardController.current
    val d = remember { ContactDraft(ContactCards.Card(), "", null) }
    var toPhone by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    // One contact picked from the phone's own list fills the form. Only the one picked is read, and nothing is asked first.
    val picker = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult()) { res ->
        val uri = res.data?.data ?: return@rememberLauncherForActivityResult
        val (number, name) = runCatching {
            context.contentResolver.query(uri, arrayOf(android.provider.ContactsContract.CommonDataKinds.Phone.NUMBER, android.provider.ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME), null, null, null)
                ?.use { cur -> if (cur.moveToFirst()) (cur.getString(0).orEmpty() to cur.getString(1).orEmpty()) else null }
        }.getOrNull() ?: return@rememberLauncherForActivityResult
        val filled = ContactDraft(ContactCards.Card(phone = number.take(ContactCards.PHONE_MAX)), name, null)
        d.country = filled.country
        d.digits = filled.digits.let { if (number.trim().startsWith("+")) it else it.trimStart('0') }
        if (d.name.isBlank()) { d.first = filled.first; d.last = filled.last }
    }

    fun save() {
        if (!d.valid || busy) return
        busy = true
        keys?.hide()
        scope.launch {
            if (!d.sendPhoto()) { busy = false; return@launch Toasts.show(t("errors.network")) }
            val p = d.who
            val ok = if (p == null) ContactCards.save(ContactCards.newOutside(), d.card("")) else {
                // Someone kept is someone with a chat: that is what puts them under Your contacts.
                withContext(Dispatchers.IO) {
                    val there = repo.chats.value.any { it.kind == "direct" && it.otherId == p.id } || repo.openDirect(p.id) != null
                    // Only someone taken off the contacts before has to be put back.
                    val off = runCatching { JSONArray(repo.engine.single("removedContacts")) }.getOrNull()?.let { a -> (0 until a.length()).any { a.optString(it) == p.id } } == true
                    if (there && off) repo.tried { repo.engine.act(JSONObject().put("type", "removeContact").put("userId", p.id).put("value", false).toString()) }
                    there
                } && ContactCards.save(p.id, d.card(repo.profileName(p.id) ?: p.name))
            }
            busy = false
            if (!ok) return@launch Toasts.show(t("errors.network"))
            Toasts.show(t("info.contact.saved"))
            if (toPhone) runCatching {
                // The phone's own New contact page, filled in: it is saved there by the person, so Parley needs no say over their contacts.
                context.startActivity(android.content.Intent(android.content.Intent.ACTION_INSERT, android.provider.ContactsContract.Contacts.CONTENT_URI)
                    .putExtra(android.provider.ContactsContract.Intents.Insert.NAME, d.name.ifEmpty { p?.name.orEmpty() })
                    .putExtra(android.provider.ContactsContract.Intents.Insert.PHONE, d.phone)
                    .putExtra(android.provider.ContactsContract.Intents.Insert.EMAIL, d.email.trim())
                    .putExtra(android.provider.ContactsContract.Intents.Insert.NOTES, d.note.trim()))
            }
            nav.pop()
        }
    }

    val scroll = androidx.compose.foundation.rememberScrollState()
    Column(Modifier.fillMaxSize().ground(P.colors)) {
        Box(Modifier.padding(start = 12.dp, end = 12.dp, top = 12.dp, bottom = 10.dp)) { FormBar(t("chats.newContact.title"), { nav.pop() }, if (d.valid && !busy) ({ save() }) else null) }
        Box(Modifier.weight(1f).glassEnds(scroll, P.colors.background).verticalScroll(scroll).underKeys().padding(start = 16.dp, end = 16.dp, top = 6.dp, bottom = 28.dp)) {
            ContactFields(d, { ContactPicture(d, d.name.ifBlank { d.who?.name.orEmpty() }, d.who?.hue, d.who?.photo.orEmpty()) }, username = true, onInvite = if (d.numberFree) ({ inviteOutside(d.name, d.phone) }) else null) {
                FormRow(Lucide.scanQrCode, t("chats.new.scanQr")) { app.parley.android.ui.settings.QrCodeSheet.open(nav, "scan") }
                FormRow(Lucide.contactRound, t("chats.new.fromContacts")) {
                    runCatching { picker.launch(android.content.Intent(android.content.Intent.ACTION_PICK, android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_URI)) }
                }
                ToggleRow(t("chats.newContact.toPhone"), on = toPhone, last = true, icon = Lucide.smartphone) { toPhone = it }
            }
        }
    }
}

object NewContact {
    fun open(nav: Navigator) = nav.push(Route.NewContact)
}
