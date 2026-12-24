package app.parley.android.ui.chats

import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.ContactCards
import app.parley.android.data.t
import app.parley.android.ui.auth.FloatField
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.press
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.coroutines.Dispatchers
import org.json.JSONObject

/**
 * New contact: a picture that takes the name's initials as it's typed, the name to show them by, and one field for how to find
 * them, their username or their number, with the person found shown under it. An email and a note wait behind Add more; the
 * phone's own contacts behind ⋯. What is kept about someone stays on the person's own devices (ContactCards).
 */
@Composable
fun NewContactScreen(nav: Navigator) {
    // A page of New chat's own drawer, as New group is: it comes in from the side over New chat and goes back the same way, so
    // New chat is there behind it the whole time. (A drawer of its own put New chat away, and the page behind was blank.)
    val scroll = androidx.compose.foundation.rememberScrollState()
    val tucked = app.parley.android.ui.components.rememberTitleMorph(scroll)
    val context = androidx.compose.ui.platform.LocalContext.current
    var name by remember { mutableStateOf("") }
    var reach by remember { mutableStateOf("") }
    // One contact picked from the phone's own list fills the two fields. Only the one picked is read, and nothing is asked first.
    val picker = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult()) { res ->
        val uri = res.data?.data ?: return@rememberLauncherForActivityResult
        val row = runCatching {
            context.contentResolver.query(uri, arrayOf(android.provider.ContactsContract.CommonDataKinds.Phone.NUMBER, android.provider.ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME), null, null, null)
                ?.use { cur -> if (cur.moveToFirst()) (cur.getString(0).orEmpty() to cur.getString(1).orEmpty()) else null }
        }.getOrNull() ?: return@rememberLauncherForActivityResult
        reach = row.first.take(ContactCards.PHONE_MAX)
        if (name.isBlank()) name = row.second.take(ContactCards.NICKNAME_MAX)
    }
    val proving by app.parley.android.data.PhoneProof.on.collectAsStateWithLifecycle()
    var moreAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    Column(Modifier.fillMaxSize().background(P.colors.background).imePadding()) {
        app.parley.android.ui.components.BackHeader(t("chats.newContact.title"), { nav.pop() }, morph = { tucked.value }) {
            if (proving) app.parley.android.ui.components.CircleButton(Lucide.ellipsis, t("common.more"), Modifier.boundsInto { moreAt = it }) {
                app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(listOf(
                    app.parley.android.ui.components.MenuItem("phone", t("chats.new.fromContacts"), Lucide.contactRound) {
                        runCatching { picker.launch(android.content.Intent(android.content.Intent.ACTION_PICK, android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_URI)) }
                    },
                ), anchor = moreAt))
            }
        }
        Box(Modifier.weight(1f).verticalScroll(scroll)) { NewContact.Form(name, { name = it }, reach, { reach = it }) { nav.pop() } }
    }
}

/** "Username or phone number", put together by the language's own rule for "or". */
private fun reachLabel(): String {
    val phone = t("settings.phone.title")
    val two = listOf(t("auth.field.username"), if (app.parley.android.data.Words.language == "en") phone.lowercase() else phone)
    if (android.os.Build.VERSION.SDK_INT < 33) return two.joinToString(" / ")
    val locale = android.icu.util.ULocale.forLanguageTag(app.parley.android.data.languageInfo(app.parley.android.data.Words.language).locale)
    return android.icu.text.ListFormatter.getInstance(locale, android.icu.text.ListFormatter.Type.OR, android.icu.text.ListFormatter.Width.WIDE).format(two)
}

object NewContact {
    fun open(nav: Navigator) = nav.push(Route.NewContact)

    @Composable
    internal fun Form(name: String, onName: (String) -> Unit, reach: String, onReach: (String) -> Unit, close: () -> Unit) {
        val c = P.colors
        val repo = ParleyApp.instance.repo
        val scope = rememberCoroutineScope()
        var email by remember { mutableStateOf("") }
        var note by remember { mutableStateOf("") }
        var more by remember { mutableStateOf(false) }
        var who by remember { mutableStateOf<uniffi.parley_core.Person?>(null) }
        var looking by remember { mutableStateOf(false) }
        var nobody by remember { mutableStateOf(false) }
        var busy by remember { mutableStateOf(false) }
        // A username, or a number: whichever it reads as.
        val digits = reach.count { it.isDigit() }
        val proving by app.parley.android.data.PhoneProof.on.collectAsStateWithLifecycle()
        LaunchedEffect(Unit) { app.parley.android.data.PhoneProof.config() }
        val isPhone = proving && digits >= 4 && reach.all { it.isDigit() || it in "+ ().-" }
        // Looked up a moment after typing stops. A number is checked once and dropped.
        LaunchedEffect(reach) {
            val h = reach.trim().removePrefix("@").lowercase()
            if (who?.handle?.equals(h, true) == true) return@LaunchedEffect
            who = null
            nobody = false
            if (if (isPhone) digits < 7 || !ContactCards.phoneOk(reach) else h.length < 3) { looking = false; return@LaunchedEffect }
            looking = true
            delay(if (isPhone) 500 else 320)
            val handle = if (!isPhone) h else {
                val region = java.util.Locale.getDefault().country.ifEmpty { null }
                val got = repo.action("findByNumbers", org.json.JSONArray().put(org.json.JSONArray(listOf(reach.trim()))).put(region ?: JSONObject.NULL).toString())
                got?.optJSONArray("people")?.optJSONObject(0)?.optString("handle").orEmpty()
            }
            who = if (handle.isEmpty()) null else runCatching { kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.findPeople(handle) } }.getOrDefault(emptyList()).firstOrNull { it.handle.equals(handle, true) && !it.isMe }
            looking = false
            nobody = who == null
        }
        val valid = who != null && ContactCards.emailOk(email)
        fun save() {
            val p = who ?: return
            if (!valid || busy) return
            busy = true
            scope.launch {
                val own = repo.profileName(p.id) ?: p.name
                val card = ContactCards.Card(if (name.trim() == own || name.isBlank()) "" else name.trim(), if (isPhone) reach.trim() else "", email, "", note)
                // Someone kept is someone with a chat: that is what puts them under Your contacts.
                val ok = withContext(Dispatchers.IO) {
                    val there = repo.chats.value.any { it.kind == "direct" && it.otherId == p.id } || repo.openDirect(p.id) != null
                    // Only someone taken off the contacts before has to be put back.
                    val off = runCatching { org.json.JSONArray(repo.engine.single("removedContacts")) }.getOrNull()?.let { a -> (0 until a.length()).any { a.optString(it) == p.id } } == true
                    if (there && off) runCatching { repo.engine.act(JSONObject().put("type", "removeContact").put("userId", p.id).put("value", false).toString()) }
                    there
                } && ContactCards.save(p.id, card)
                busy = false
                if (!ok) return@launch Toasts.show(t("errors.network"))
                Toasts.show(t("info.contact.saved"))
                close()
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            // The picture, made from the name as it's typed (or the person's own once they're found).
            Column(Modifier.fillMaxWidth().padding(bottom = 6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                val shown = name.ifBlank { who?.name.orEmpty() }
                if (shown.isBlank()) Box(Modifier.size(92.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(Lucide.userRound, c.mutedForeground, size = 40.dp, stroke = 1.5f) }
                else Avatar(shown, who?.hue ?: 210, who?.photo.orEmpty(), 92.dp)
            }
            FloatField(name, { onName(it.take(ContactCards.NICKNAME_MAX)) }, t("settings.account.name"), capitalize = true)
            FloatField(reach, { onReach(it.take(ContactCards.PHONE_MAX)) }, if (proving) reachLabel() else t("auth.field.username"))
            // Who that is, or that there's nobody there; nothing until something has been typed.
            val found = who
            androidx.compose.animation.AnimatedVisibility(found != null || looking || nobody, enter = fadeIn(tween(180)) + androidx.compose.animation.expandVertically(tween(220)), exit = fadeOut(tween(120)) + androidx.compose.animation.shrinkVertically(tween(200))) {
                if (found != null) Row(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(18.dp)).padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Avatar(found.name, found.hue, found.photo, 40.dp)
                    Column(Modifier.weight(1f)) {
                        Txt(found.name, P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
                        Txt("@" + found.handle, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                    }
                } else Txt(t(if (!nobody) "chats.newContact.looking" else if (isPhone) "chats.new.importNone" else "chats.newContact.none"), P.type.footnote.copy(fontSize = 13.sp), color = if (nobody) c.danger else c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            }
            androidx.compose.animation.AnimatedVisibility(more, enter = fadeIn(tween(220)) + androidx.compose.animation.expandVertically(tween(280, easing = app.parley.android.ui.theme.Motion.Ease))) {
                Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    FloatField(email, { email = it.take(ContactCards.EMAIL_MAX) }, t("info.business.email"), keyboard = KeyboardType.Email)
                    FloatField(note, { note = it.take(ContactCards.NOTE_MAX) }, t("calls.schedule.note"), lines = 2, capitalize = true)
                }
            }
            if (!ContactCards.emailOk(email)) Txt(t("info.contact.invalid"), P.type.footnote.copy(fontSize = 13.sp), color = c.danger)
            if (!more) Txt(t("chats.plan.photosMore"), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.clip(CircleShape).press { more = true }.padding(horizontal = 4.dp, vertical = 6.dp))
            Button(t("common.save"), Modifier.fillMaxWidth().padding(top = 4.dp), enabled = valid && !busy, busy = busy) { save() }
        }
    }
}
