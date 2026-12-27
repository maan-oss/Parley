package app.parley.android.ui.chats

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.ContactCards
import app.parley.android.data.Dial
import app.parley.android.data.t
import app.parley.android.ui.auth.FloatField
import app.parley.android.ui.auth.PhoneField
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Folds
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

/**
 * What New contact and Edit contact are both filled in with, set out as WhatsApp's on an iPhone: the first name over the last, the
 * number with its country in front, and who that is on Parley under it as it is typed. `known` is someone already on Parley.
 */
internal class ContactDraft(card: ContactCards.Card, shownAs: String, private val known: String?) {
    var first by mutableStateOf(shownAs.trim().substringBefore(' '))
    var last by mutableStateOf(shownAs.trim().substringAfter(' ', "").trim())
    var country by mutableStateOf<String?>(null)
    var digits by mutableStateOf("")
    var handle by mutableStateOf("")
    var email by mutableStateOf(card.email)
    var address by mutableStateOf(card.address)
    var note by mutableStateOf(card.note)
    var more by mutableStateOf(card.email.isNotEmpty() || card.address.isNotEmpty() || card.note.isNotEmpty())

    /** Found on Parley by the username or the number typed. */
    var who by mutableStateOf<uniffi.parley_core.Person?>(null)
    var looking by mutableStateOf(false)
    /** The username typed is nobody's. */
    var nobody by mutableStateOf(false)
    /** The number typed has no account behind it. */
    var numberFree by mutableStateOf(false)

    init {
        val here = Dial.here(ParleyApp.instance)
        val whole = if (card.phone.trim().startsWith("+")) Dial.split(card.phone, here) else null
        country = whole?.first ?: here
        digits = whole?.second ?: card.phone.filter(Char::isDigit)
    }

    val name: String get() = listOf(first.trim(), last.trim()).filter { it.isNotEmpty() }.joinToString(" ").take(ContactCards.NICKNAME_MAX)
    val phone: String get() = when {
        digits.isBlank() -> ""
        country == null -> digits
        else -> "+" + Dial.codes[country] + " " + Dial.spaced(country, digits)
    }.take(ContactCards.PHONE_MAX)
    private val numberWhole get() = digits.length in 5..15
    val badEmail: Boolean get() = !ContactCards.emailOk(email)

    /** Someone on Parley can be kept with nothing more; anyone else by a name and a number. */
    val valid: Boolean get() = !badEmail && !looking && (digits.isEmpty() || numberWhole) && when {
        known != null -> true
        handle.isNotBlank() -> who != null
        else -> who != null || (name.isNotEmpty() && numberWhole)
    }

    fun card(own: String) = ContactCards.Card(if (name == own) "" else name, phone, email, address, note)

    /** Looks for them a moment after typing stops: by the username, or by the number where numbers are proved. It is checked once and dropped. */
    @Composable
    fun Look() {
        val proving by app.parley.android.data.PhoneProof.on.collectAsStateWithLifecycle()
        LaunchedEffect(Unit) { app.parley.android.data.PhoneProof.config() }
        if (known != null) return
        val h = handle.trim().removePrefix("@").lowercase()
        val number = if (h.isEmpty() && proving && digits.length >= 7) phone else ""
        LaunchedEffect(h, number) {
            nobody = false
            numberFree = false
            if (h.isNotEmpty() && who?.handle.equals(h, true)) return@LaunchedEffect
            who = null
            if (h.length < 3 && number.isEmpty()) { looking = false; return@LaunchedEffect }
            looking = true
            delay(if (number.isEmpty()) 320 else 500)
            val repo = ParleyApp.instance.repo
            val at = if (number.isEmpty()) h else repo.action("findByNumbers", JSONArray().put(JSONArray(listOf(number))).put(country ?: JSONObject.NULL).toString())
                ?.optJSONArray("people")?.optJSONObject(0)?.optString("handle").orEmpty()
            who = if (at.isEmpty()) null else runCatching { withContext(Dispatchers.IO) { repo.findPeople(at) } }.getOrDefault(emptyList()).firstOrNull { it.handle.equals(at, true) && !it.isMe }
            looking = false
            if (who == null) { if (number.isEmpty()) nobody = true else numberFree = true }
        }
    }
}

/** The fields, one pill each. `onInvite` is there for someone who isn't on Parley. */
@Composable
internal fun ContactFields(d: ContactDraft, picture: @Composable () -> Unit, username: Boolean, onInvite: (() -> Unit)? = null, more: @Composable () -> Unit = {}) {
    val c = P.colors
    d.Look()
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Box(Modifier.fillMaxWidth().padding(top = 2.dp, bottom = 8.dp), contentAlignment = Alignment.Center) { picture() }
        FloatField(d.first, { d.first = it.take(ContactCards.NICKNAME_MAX) }, t("auth.field.firstName"), capitalize = true)
        FloatField(d.last, { d.last = it.take(ContactCards.NICKNAME_MAX) }, t("auth.field.lastName"), capitalize = true)
        Box(Modifier.padding(top = 10.dp)) { PhoneField(d.country, d.digits, { a, b -> d.country = a; d.digits = b }, line = true) }
        if (username) FloatField(d.handle, { d.handle = it.trimStart().take(32) }, t("auth.field.username"))
        // Who that is, or that there's nobody there; nothing until something has been typed.
        val found = d.who
        Folds(found != null || d.looking || d.nobody || d.numberFree || onInvite != null) {
            when {
                found != null -> Row(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(26.dp)).padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Avatar(found.name, found.hue, found.photo, 42.dp)
                    Column(Modifier.weight(1f)) {
                        Txt(found.name, P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
                        Txt("@" + found.handle, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                    }
                    app.parley.android.ui.components.PickMark(true)
                }
                d.looking -> Txt(t("chats.newContact.looking"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp))
                d.nobody -> Txt(t("chats.newContact.none"), P.type.footnote.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 22.dp))
                else -> Row(Modifier.fillMaxWidth().padding(start = 22.dp), verticalAlignment = Alignment.CenterVertically) {
                    Txt(t("chats.newContact.notHere"), P.type.subhead, color = c.mutedForeground, modifier = Modifier.weight(1f))
                    onInvite?.let { SmallButton(t("settings.invite.short"), null, metal = false, onClick = it) }
                }
            }
        }
        Folds(d.more) {
            Column(Modifier.padding(top = 10.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                FloatField(d.email, { d.email = it.take(ContactCards.EMAIL_MAX) }, t("info.business.email"), keyboard = KeyboardType.Email)
                if (d.badEmail) Txt(t("info.contact.invalid"), P.type.footnote.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 22.dp))
                FloatField(d.address, { d.address = it.take(ContactCards.ADDRESS_MAX) }, t("info.business.address"), grows = true, capitalize = true)
                FloatField(d.note, { d.note = it.take(ContactCards.NOTE_MAX) }, t("calls.schedule.note"), lines = 2, ime = ImeAction.Default, capitalize = true)
            }
        }
        Column(Modifier.fillMaxWidth().padding(top = 10.dp).glass(c, RoundedCornerShape(26.dp)).clip(RoundedCornerShape(26.dp))) {
            Folds(!d.more) { FormRow(Lucide.plus, t("chats.plan.photosMore")) { d.more = true } }
            more()
        }
    }
}

/** A row on the form's card. */
@Composable
internal fun FormRow(icon: LineIcon, label: String, danger: Boolean = false, onClick: () -> Unit) {
    val c = P.colors
    val ink: Color = if (danger) c.danger else c.foreground
    Row(Modifier.fillMaxWidth().heightIn(min = 54.dp).semantics { role = Role.Button }.press(scaleTo = 1f, onClick = onClick).padding(horizontal = 18.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Icon(icon, ink, size = 21.dp, stroke = 1.8f)
        Txt(label, P.type.body.copy(fontSize = 16.sp), color = ink, weight = FontWeight.Medium, maxLines = 2)
    }
}

/** A picture made from the name as it is typed, or the person's own. */
@Composable
internal fun ContactPicture(name: String, hue: Int?, photo: String) {
    val c = P.colors
    if (name.isBlank()) Box(Modifier.size(96.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(Lucide.userRound, c.mutedForeground, size = 42.dp, stroke = 1.5f) }
    else Avatar(name, hue ?: app.parley.android.ui.settings.hueForName(name), photo, 96.dp)
}

/** An invite to one person kept here who isn't on Parley: the words to them by name, a text already addressed to their number. */
internal fun inviteOutside(name: String, phone: String) =
    InviteSheet.open(t("settings.invite.someone"), { url -> t("settings.invite.forName", "name" to name.substringBefore(' '), "url" to url) }, phone)
