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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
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
import app.parley.android.ui.components.Sheets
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
 * New contact (the iPhone's Contacts and WhatsApp's New contact): a picture that takes the name's initials as it's typed, the
 * name to show them by, their username on Parley (looked up as it's typed, the person found shown under it), and a number, an
 * email and a note kept only on the person's own devices (ContactCards). Save adds them; Message opens the chat with them.
 */
object NewContact {
    fun open(nav: Navigator) = Sheets.show(t("chats.newContact.title")) { close -> Form(nav, close) }

    @Composable
    private fun Form(nav: Navigator, close: () -> Unit) {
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
                close()
                then?.invoke()
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            // The picture, made from the name as it's typed (or the person's own once they're found).
            Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                val shown = name.ifBlank { who?.name.orEmpty() }
                Avatar(shown.ifBlank { "?" }, who?.hue ?: 210, who?.photo.orEmpty(), 92.dp)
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
                            if (id != null) nav.toThread(id)
                        }
                    }
                }
            }
        }
    }
}
