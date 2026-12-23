package app.parley.android.ui.chats

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.background
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.layout.size
import androidx.compose.ui.draw.clip
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.ContactCards
import app.parley.android.data.t
import app.parley.android.ui.auth.FloatField
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONObject

/**
 * New contact's form (the iPhone's Contacts and WhatsApp's New contact): a picture that takes the name's initials as it's typed, the
 * name to show them by, their username on Parley (looked up as it's typed, the person found shown under it), and a number, an
 * email and a note kept only on the person's own devices (ContactCards). Save adds them; Message opens the chat with them.
 */
@Composable
fun NewContactScreen(nav: Navigator) {
    // A page of New chat's own drawer, as New group is: it comes in from the side over New chat and goes back the same way, so
    // New chat is there behind it the whole time. (A drawer of its own put New chat away, and the page behind was blank.)
    val scroll = androidx.compose.foundation.rememberScrollState()
    val tucked = app.parley.android.ui.components.rememberTitleMorph(scroll)
    Column(Modifier.fillMaxSize().background(P.colors.background).imePadding()) {
        app.parley.android.ui.components.BackHeader(t("chats.newContact.title"), { nav.pop() }, morph = { tucked.value })
        Box(Modifier.weight(1f).verticalScroll(scroll)) { NewContact.Form(nav) { nav.pop() } }
    }
}

object NewContact {
    fun open(nav: Navigator) = nav.push(Route.NewContact)

    @Composable
    internal fun Form(nav: Navigator, close: () -> Unit) {
        val c = P.colors
        val repo = ParleyApp.instance.repo
        val scope = rememberCoroutineScope()
        var name by remember { mutableStateOf("") }
        var handle by remember { mutableStateOf("") }
        var phone by remember { mutableStateOf("") }
        var email by remember { mutableStateOf("") }
        var note by remember { mutableStateOf("") }
        var found by remember { mutableStateOf<uniffi.parley_core.Person?>(null) }
        var looking by remember { mutableStateOf(false) }
        var busy by remember { mutableStateOf(false) }
        // The username typed: the account that has exactly it, a moment after typing stops.
        LaunchedEffect(handle) {
            found = null
            val h = handle.trim().removePrefix("@").lowercase()
            if (h.length < 3) { looking = false; return@LaunchedEffect }
            looking = true
            delay(320)
            found = runCatching { kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.findPeople(h) } }.getOrDefault(emptyList()).firstOrNull { it.handle.equals(h, true) && !it.isMe }
            looking = false
        }
        // One contact picked from the phone's own list fills the form, and finds them on Parley by their number. Only the one
        // picked is read, and nothing is asked for first.
        val context = androidx.compose.ui.platform.LocalContext.current
        var matching by remember { mutableStateOf(false) }
        val picker = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult()) { res ->
            val uri = res.data?.data ?: return@rememberLauncherForActivityResult
            val row = runCatching {
                context.contentResolver.query(uri, arrayOf(android.provider.ContactsContract.CommonDataKinds.Phone.NUMBER, android.provider.ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME), null, null, null)
                    ?.use { cur -> if (cur.moveToFirst()) (cur.getString(0).orEmpty() to cur.getString(1).orEmpty()) else null }
            }.getOrNull() ?: return@rememberLauncherForActivityResult
            phone = row.first.take(ContactCards.PHONE_MAX)
            if (name.isBlank()) name = row.second.take(ContactCards.NICKNAME_MAX)
            matching = true
            scope.launch {
                val region = java.util.Locale.getDefault().country.ifEmpty { null }
                val got = repo.action("findByNumbers", org.json.JSONArray().put(org.json.JSONArray(listOf(row.first))).put(region ?: JSONObject.NULL).toString())
                matching = false
                val h = got?.optJSONArray("people")?.optJSONObject(0)?.optString("handle").orEmpty()
                if (h.isNotEmpty()) handle = h else Toasts.show(t(if (got?.has("people") == true) "chats.new.importNone" else "errors.network"))
            }
        }
        val who = found
        val valid = who != null && ContactCards.phoneOk(phone) && ContactCards.emailOk(email)
        fun save(then: (() -> Unit)?) {
            val p = who ?: return
            if (!valid || busy) return
            busy = true
            scope.launch {
                val own = repo.profileName(p.id) ?: p.name
                val ok = ContactCards.save(p.id, ContactCards.Card(if (name.trim() == own || name.isBlank()) "" else name.trim(), phone, email, "", note))
                runCatching { repo.engine.act(JSONObject().put("type", "removeContact").put("userId", p.id).put("value", false).toString()) }
                busy = false
                if (!ok) return@launch Toasts.show(t("errors.network"))
                Toasts.show(t("info.contact.saved"))
                if (then == null) close() else then()
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            // The picture, made from the name as it's typed (or the person's own once they're found).
            Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                val shown = name.ifBlank { who?.name.orEmpty() }
                if (shown.isBlank()) Box(Modifier.size(92.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(Lucide.userRound, c.mutedForeground, size = 40.dp, stroke = 1.5f) }
                else Avatar(shown, who?.hue ?: 210, who?.photo.orEmpty(), 92.dp)
                Button(t("chats.new.fromContacts"), Modifier.padding(top = 14.dp), ButtonKind.Glass, small = true, busy = matching) {
                    runCatching { picker.launch(android.content.Intent(android.content.Intent.ACTION_PICK, android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_URI)) }
                }
            }
            FloatField(name, { name = it.take(ContactCards.NICKNAME_MAX) }, t("info.contact.nickname"), capitalize = true)
            FloatField(handle, { handle = it.trim().lowercase().filter { ch -> ch.isLetterOrDigit() || ch == '.' || ch == '_' }.take(24) }, t("auth.field.username"), prefix = "@")
            // Who that username is, or that there's nobody with it.
            AnimatedContent(Triple(handle.length >= 3, looking, who?.id), transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(120)) }, label = "found") { (typed, busyNow, _) ->
                when {
                    !typed -> Txt(t("chats.newContact.find"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
                    busyNow -> Txt(t("chats.newContact.looking"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
                    who == null -> Txt(t("chats.newContact.none"), P.type.footnote.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 4.dp))
                    else -> Row(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(18.dp)).padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Avatar(who.name, who.hue, who.photo, 40.dp)
                        Column(Modifier.weight(1f)) {
                            Txt(who.name, P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
                            Txt("@" + who.handle, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                        }
                    }
                }
            }
            FloatField(phone, { phone = it.take(ContactCards.PHONE_MAX) }, t("settings.phone.title"), keyboard = KeyboardType.Phone)
            FloatField(email, { email = it.take(ContactCards.EMAIL_MAX) }, t("info.business.email"), keyboard = KeyboardType.Email)
            FloatField(note, { note = it.take(ContactCards.NOTE_MAX) }, t("calls.schedule.note"), lines = 2, capitalize = true)
            if (!ContactCards.phoneOk(phone) || !ContactCards.emailOk(email)) Txt(t("info.contact.invalid"), P.type.footnote.copy(fontSize = 13.sp), color = c.danger)
            Row(Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("common.save"), Modifier.weight(1f), ButtonKind.Glass, enabled = valid && !busy) { save(null) }
                Button(t("chats.contactLink.message"), Modifier.weight(1f), enabled = valid && !busy, busy = busy) {
                    val p = who ?: return@Button
                    save {
                        scope.launch {
                            val id = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == p.id }?.id ?: repo.openDirect(p.id)
                            if (id != null) nav.swap(Route.Thread(id))
                        }
                    }
                }
            }
        }
    }
}
