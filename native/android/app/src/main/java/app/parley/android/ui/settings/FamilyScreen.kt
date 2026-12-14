package app.parley.android.ui.settings

import android.graphics.Bitmap
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Card
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.Divider
import app.parley.android.ui.components.QrPlate
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

// Settings → Family (family.tsx). Three faces: someone in no family (what supervision is, and the two ways in), a parent (each
// teen's rules, what waits for their yes, and ending it), and a supervised teen (who supervises them, exactly what is set, what
// the parent can and can't see, and asking to end it). The rules are kept and applied on the server; this shows them and sends
// changes.

private const val END_WAIT = 7 * 86_400_000L

internal fun firstName(name: String) = name.split(" ").firstOrNull()?.ifEmpty { null } ?: name

/** The account's side of family supervision (lib/family.ts FamilyView), read from what sync keeps. Null for none. */
internal fun familyView(): JSONObject? = try {
    ParleyApp.instance.repo.engine.single("family").let { if (it.isBlank() || it == "null") null else JSONObject(it) }
} catch (e: Exception) { null }

/** family-parts.tsx familySubtitle: the Family row's few words. */
internal fun familySubtitle(f: JSONObject?): String? {
    if (f == null) return null
    if (f.optString("role") == "teen") {
        val link = f.optJSONObject("link") ?: return null
        val name = firstName(link.optJSONObject("parent")?.optString("name").orEmpty())
        return if (link.optString("state") == "active") t("settings.home.familySupervisedBy", "name" to name) else t("settings.home.familyWaiting", "name" to name)
    }
    if (f.optString("role") == "parent") {
        val links = f.optJSONArray("links") ?: return null
        if (links.length() == 1) return t("settings.home.familySupervising", "name" to firstName(links.optJSONObject(0)?.optJSONObject("teen")?.optString("name").orEmpty()))
        return t("settings.home.familySupervisingMany", "count" to links.length())
    }
    return null
}

/** family-parts.tsx minutesLabel: a time of day, minutes after midnight, in the reader's way of writing times. */
private fun minutesLabel(minutes: Int): String = Fmt.clock(atMinutes(minutes))

private fun atMinutes(minutes: Int): Long = Calendar.getInstance().apply {
    set(Calendar.HOUR_OF_DAY, minutes / 60); set(Calendar.MINUTE, minutes % 60); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
}.timeInMillis

private fun quietSpan(q: JSONObject): String = t("settings.family.quiet.span", "from" to minutesLabel(q.optInt("from")), "to" to minutesLabel(q.optInt("to")))

private fun ok(res: JSONObject?) = res?.optBoolean("ok") == true

private fun endsAt(link: JSONObject): Long? = if (link.isNull("endAskedAt") || !link.has("endAskedAt")) null else link.optLong("endAskedAt") + END_WAIT

@Composable
fun FamilyScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val me by repo.me.collectAsState()
    // Read again whenever sync says something of the account's changed (the family single among them).
    val family = remember(me, FamilyState.tick) { familyView() }
    SettingsPage(nav, t("settings.section.family")) {
        Column(Modifier.fillMaxWidth()) {
            when (family?.optString("role")) {
                "teen" -> family.optJSONObject("link")?.let { TeenView(it) }
                "parent" -> ParentView(family.optJSONArray("links") ?: JSONArray())
                else -> Intro()
            }
        }
    }
}

/** A nudge to read the family again after a change this phone made, before sync's own word comes back. */
internal object FamilyState {
    var tick by mutableStateOf(0)
    fun changed() {
        val repo = ParleyApp.instance.repo
        repo.scope.launch { try { repo.refresh() } catch (e: Exception) {}; tick++ }
    }
}

// ----- Someone in no family -----

@Composable
private fun Intro() {
    Hero(Lucide.shieldHouse, null, t("settings.family.intro.title"), t("settings.family.intro.text"))
    SectionLabel(t("settings.family.start.group"), Modifier.fillMaxWidth())
    Group {
        SettingRow(Lucide.shieldUser, t("settings.family.start.supervise")) { codeSheet() }
        SettingRow(Lucide.userRoundPlus, t("settings.family.start.join"), last = true) { joinSheet(null) }
    }
    StartingRules()
}

/** The rules a new link starts with (DEFAULT_FAMILY_RULES), each as the parent's screen words its value. */
@Composable
private fun StartingRules() {
    val onOff = { v: Boolean -> if (v) t("settings.family.on") else t("settings.family.off") }
    SectionLabel(t("settings.family.start.rules"), Modifier.fillMaxWidth())
    Group {
        SettingRow(Lucide.messageCircle, t("settings.family.teen.messages"), value = t("settings.family.teen.messagesContacts"), chevron = false) {}
        SettingRow(Lucide.users, t("settings.family.teen.groups"), value = t("settings.family.teen.groupsContacts"), chevron = false) {}
        SettingRow(Lucide.circleUserRound, t("settings.family.teen.profile"), value = t("settings.family.teen.profileContacts"), chevron = false) {}
        SettingRow(Lucide.megaphone, t("settings.family.teen.channels"), value = onOff(false), chevron = false) {}
        SettingRow(Lucide.compass, t("settings.family.teen.meet"), value = onOff(false), chevron = false) {}
        SettingRow(Lucide.usersRound, t("settings.family.teen.accounts"), value = onOff(false), chevron = false) {}
        SettingRow(Lucide.moonStar, t("settings.family.teen.quiet"), value = onOff(false), chevron = false, last = true) {}
    }
}

/** The card at the top of the page: a metal tile with the section's mark (or the person), a title and a line under it. */
@Composable
private fun Hero(icon: LineIcon?, person: JSONObject?, title: String, text: String? = null) {
    val c = P.colors
    Row(
        Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp).fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(20.dp),
        verticalAlignment = if (text != null) Alignment.Top else Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        if (person != null) Avatar(person.optString("name"), person.optInt("hue"), person.optString("photo"), 56.dp)
        else if (icon != null) Box(Modifier.size(48.dp).metal(c, RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) { Icon(icon, c.metalText, size = 24.dp, stroke = 1.7f) }
        Column(Modifier.weight(1f)) {
            Txt(title, P.type.bodyMedium.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold)
            if (text != null) Txt(text, P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 21.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
        }
    }
}

/** Lines of plain words, each with a mark before it. */
@Composable
private fun Lines(icon: LineIcon, lines: List<String>) {
    val c = P.colors
    lines.forEachIndexed { i, line ->
        if (i > 0) Divider(start = 16.dp)
        Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Icon(icon, c.foreground.copy(alpha = 0.7f), size = 19.dp, stroke = 1.8f)
            Txt(line, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), modifier = Modifier.weight(1f))
        }
    }
}

/** What their parent sees and never sees, told to the teen in their own words. */
@Composable
private fun SeesList(name: String, approving: Boolean = true) {
    val sees = buildList {
        add(t("settings.family.teen.sees.groups")); add(t("settings.family.teen.sees.size")); add(t("settings.family.teen.sees.requests"))
        if (approving) add(t("settings.family.teen.sees.approve"))
    }
    SectionLabel(t("settings.family.teen.sees.title", "name" to name), Modifier.fillMaxWidth())
    Group { Lines(Lucide.eye, sees) }
    SectionLabel(t("settings.family.teen.never.title", "name" to name), Modifier.fillMaxWidth())
    Group { Lines(Lucide.eyeOff, listOf(t("settings.family.teen.never.messages"), t("settings.family.teen.never.who"), t("settings.family.teen.never.groups"))) }
}

// ----- The parent's code -----

/** Supervise a teen's account: a QR code and six digits for the teen's phone, good for 15 minutes. When the teen uses it and
 * says yes, the sheet turns to asking the parent to confirm it's their teen. */
private fun codeSheet() {
    val before = (familyView()?.takeIf { it.optString("role") == "parent" }?.optJSONArray("links") ?: JSONArray()).let { a ->
        (0 until a.length()).mapNotNull { a.optJSONObject(it) }.filter { it.optString("state") == "pending" }.map { it.optJSONObject("teen")?.optString("id").orEmpty() }.toSet()
    }
    var used = false
    Sheets.show(t("settings.family.code.title")) { close ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val me by repo.me.collectAsState()
        var round by remember { mutableStateOf(0) }
        var phase by remember { mutableStateOf<JSONObject?>(null) }
        var arrived by remember { mutableStateOf<JSONObject?>(null) }
        LaunchedEffect(round) {
            phase = null
            phase = repo.action("familyCode", "[]") ?: JSONObject().put("ok", false)
        }
        // The teen who used this code: one waiting now that wasn't when the sheet opened. Kept once seen.
        LaunchedEffect(me, FamilyState.tick) {
            if (arrived != null) return@LaunchedEffect
            val f = familyView()?.takeIf { it.optString("role") == "parent" } ?: return@LaunchedEffect
            val links = f.optJSONArray("links") ?: return@LaunchedEffect
            arrived = (0 until links.length()).mapNotNull { links.optJSONObject(it) }.firstOrNull { it.optString("state") == "pending" && it.optJSONObject("teen")?.optString("id") !in before }
            if (arrived != null) used = true
        }
        // The family is asked for again while the code waits, so a teen joining shows here without waiting for sync.
        LaunchedEffect(Unit) { while (true) { delay(4000); if (arrived == null) FamilyState.changed() } }
        var now by remember { mutableStateOf(System.currentTimeMillis()) }
        LaunchedEffect(Unit) { while (true) { delay(1000); now = System.currentTimeMillis() } }
        androidx.compose.runtime.DisposableEffect(Unit) {
            onDispose {
                // A code nobody used stops working when the sheet closes.
                if (!used && phase?.optBoolean("ok") == true) repo.scope.launch { repo.action("cancelFamilyCode", "[]") }
            }
        }
        val p = phase
        val expired = p?.optBoolean("ok") == true && p.optLong("expiresAt") <= now
        val face = when {
            arrived != null -> "arrived"
            p == null -> "loading"
            !p.optBoolean("ok") -> "error"
            expired -> "expired"
            else -> "code"
        }
        AnimatedContent(face, transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "family-code") { f ->
            Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
                when (f) {
                    "arrived" -> arrived?.let { ConfirmPanel(it, card = false) { close() } }
                    "loading" -> Box(Modifier.fillMaxWidth().height(420.dp), contentAlignment = Alignment.Center) { Spinner(c.mutedForeground) }
                    "error" -> Outcome(Lucide.shieldHouse, t("settings.family.code.failed"), failText(p)) { Button(t("common.close"), kind = ButtonKind.Glass) { close() } }
                    "expired" -> Outcome(Lucide.hourglass, t("settings.family.code.expiredTitle"), null) { Button(t("settings.family.code.new")) { round++ } }
                    else -> {
                        val code = p?.optString("code").orEmpty()
                        val url = "${app.parley.android.BuildConfig.SERVER.trimEnd('/')}/settings/family?join=$code"
                        Box(Modifier.align(Alignment.CenterHorizontally).width(232.dp).clip(RoundedCornerShape(22.dp)).padding(6.dp)
                            .semantics { contentDescription = t("settings.family.code.qr", "name" to (me?.name ?: "")) }) {
                            QrPlate(url) { Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 40.dp) }
                        }
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Txt(t("settings.family.code.orType"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                            Box(Modifier.fillMaxWidth().semantics { contentDescription = t("settings.family.code.label", "digits" to code.toList().joinToString(" ")) }, contentAlignment = Alignment.Center) { CodeCells(code, -1) }
                            Txt(t("settings.family.code.until", "time" to Fmt.clock(p?.optLong("expiresAt") ?: 0L)), P.type.caption.copy(fontSize = 12.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                        }
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(t("settings.family.code.step1"), t("settings.family.code.step2"), t("settings.family.code.step3")).forEachIndexed { i, step ->
                                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                    Txt(Fmt.number(i + 1), P.type.body.copy(fontSize = 14.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold, modifier = Modifier.width(16.dp))
                                    Txt(step, P.type.body.copy(fontSize = 14.sp, lineHeight = 19.sp), color = c.mutedForeground, modifier = Modifier.weight(1f))
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun Outcome(icon: LineIcon, title: String, text: String?, action: @Composable () -> Unit) {
    val c = P.colors
    Column(Modifier.fillMaxWidth().padding(vertical = 32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Box(Modifier.size(64.dp).metal(c, RoundedCornerShape(22.dp)), contentAlignment = Alignment.Center) { Icon(icon, c.metalText, size = 28.dp, stroke = 1.7f) }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Txt(title, P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
            if (text != null) Txt(text, P.type.body.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 4.dp).widthIn(max = 300.dp))
        }
        action()
    }
}

/** link-with-code.tsx CodeCells: six glass cells, 56 high, three, a gap of 10, three; the one being typed lit. */
@Composable
private fun CodeCells(code: String, active: Int) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().widthIn(max = 320.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        for (i in 0 until 6) {
            if (i == 3) Spacer(Modifier.width(10.dp))
            val on = i == active
            Box(
                Modifier.weight(1f).height(56.dp).glass(c, RoundedCornerShape(16.dp))
                    .then(if (on) Modifier.background(c.foreground.copy(alpha = 0.06f), RoundedCornerShape(16.dp)) else Modifier),
                contentAlignment = Alignment.Center,
            ) {
                val ch = code.getOrNull(i)?.toString()
                if (ch != null) Txt(ch, P.type.title.copy(fontSize = 26.sp, lineHeight = 30.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold)
                else if (on) Box(Modifier.width(2.dp).height(26.dp).background(c.foreground.copy(alpha = 0.7f)))
            }
        }
    }
}

/** "Ada entered your code": the parent confirms it is their teen, or says it isn't. */
@Composable
private fun ConfirmPanel(link: JSONObject, card: Boolean, onDone: () -> Unit = {}) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf(false) }
    val teen = link.optJSONObject("teen") ?: JSONObject()
    val decide = { yes: Boolean ->
        busy = true
        scope.launch {
            val res = repo.action("confirmFamily", JSONArray().put(teen.optString("id")).put(yes).toString())
            busy = false
            if (!ok(res)) Toasts.show(failText(res))
            else {
                Toasts.show(t(if (yes) "settings.family.confirm.done" else "settings.family.confirm.declined", "name" to firstName(teen.optString("name"))))
                FamilyState.changed()
                onDone()
            }
        }
        Unit
    }
    Column(
        (if (card) Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp).fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(20.dp) else Modifier.fillMaxWidth().padding(top = 8.dp)),
        verticalArrangement = Arrangement.spacedBy(20.dp),
    ) {
        Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Avatar(teen.optString("name"), teen.optInt("hue"), teen.optString("photo"), 64.dp)
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Txt(t("settings.family.confirm.title", "name" to teen.optString("name")), P.type.headline.copy(fontSize = 19.sp, lineHeight = 24.sp, letterSpacing = (-0.19).sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
                teen.optString("handle").takeIf { it.isNotBlank() }?.let { Txt("@$it", P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp)) }
            }
            Txt(t("settings.family.confirm.text"), P.type.body.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 320.dp))
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Button(t("settings.family.confirm.no"), Modifier.weight(1f), ButtonKind.Glass, enabled = !busy) { decide(false) }
            Button(t("settings.family.confirm.yes"), Modifier.weight(1f), enabled = !busy) { decide(true) }
        }
    }
}

// ----- The teen joining -----

/** What a scanned code holds: the parent's family address (/settings/family?join=…), or six digits on their own. */
private fun readFamilyScan(text: String): String? {
    val raw = text.trim()
    if (Regex("^\\d{6}$").matches(raw)) return raw
    val u = runCatching { android.net.Uri.parse(raw) }.getOrNull() ?: return null
    val code = runCatching { u.getQueryParameter("join") }.getOrNull().orEmpty()
    return if (u.path == "/settings/family" && Regex("^\\d{6}$").matches(code)) code else null
}

/** Join a family: the six digits (typed or scanned), then whose family it is and exactly what that means, then Join. */
internal fun joinSheet(initial: String?) {
    Sheets.show(t("settings.family.join.title")) { close ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        var code by remember { mutableStateOf(initial.orEmpty()) }
        var busy by remember { mutableStateOf(false) }
        var focused by remember { mutableStateOf(false) }
        var error by remember { mutableStateOf<String?>(null) }
        var parent by remember { mutableStateOf<JSONObject?>(null) }
        val check = { digits: String ->
            busy = true; error = null
            scope.launch {
                val res = repo.action("checkFamilyCode", JSONArray().put(digits).toString())
                busy = false
                val p = res?.optJSONObject("parent")
                if (!ok(res) || p == null) { error = failText(res); code = "" } else parent = p
            }
            Unit
        }
        LaunchedEffect(Unit) { if (initial != null && initial.length == 6) check(initial) }
        val join = {
            busy = true
            scope.launch {
                val res = repo.action("joinFamily", JSONArray().put(code).toString())
                busy = false
                if (!ok(res)) { error = failText(res); parent = null; code = "" }
                else {
                    // Quiet hours are on the teen's own clock.
                    repo.action("familyClock", JSONArray().put(java.util.TimeZone.getDefault().id).toString())
                    Toasts.show(t("settings.family.join.sent", "name" to firstName(parent?.optString("name").orEmpty())))
                    FamilyState.changed()
                    close()
                }
            }
            Unit
        }
        val decode = { bmp: Bitmap? ->
            if (bmp != null) scope.launch {
                val text = withContext(Dispatchers.Default) { app.parley.android.ui.chats.QrCodeSheet.decodeQr(bmp) }
                val found = text?.let { readFamilyScan(it) }
                if (found == null) error = t("errors.family.codeWrong") else { code = found; check(found) }
            }
            Unit
        }
        val camera = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.TakePicturePreview()) { decode(it) }
        val p = parent
        AnimatedContent(p != null, transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "family-join") { checking ->
            Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                if (checking && p != null) WhatJoiningMeans(p, busy, onJoin = join, onBack = { parent = null })
                else {
                    Txt(t("settings.family.join.enter"), P.type.body.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        CodeCells(code, if (focused) minOf(code.length, 5) else -1)
                        // The digits are typed into a field over the cells that can't be seen.
                        BasicTextField(
                            code,
                            { v -> val next = v.filter { it.isDigit() }.take(6); code = next; error = null; if (next.length == 6 && !busy) check(next) },
                            Modifier.matchParentSize().alpha(0f).onFocusChanged { focused = it.isFocused }.semantics { contentDescription = t("settings.family.join.codeLabel") },
                            enabled = !busy,
                            singleLine = true,
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
                            textStyle = TextStyle(color = Color.Transparent),
                            cursorBrush = SolidColor(Color.Transparent),
                        )
                    }
                    error?.let {
                        Txt(it, P.type.body.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.danger, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(c.danger.copy(alpha = 0.1f)).padding(horizontal = 16.dp, vertical = 12.dp))
                    }
                    Button(t("settings.family.join.continue"), Modifier.fillMaxWidth().height(48.dp), enabled = !busy && code.length == 6, busy = busy) { check(code) }
                    Button(t("settings.family.join.scan"), Modifier.fillMaxWidth().height(48.dp), ButtonKind.Glass, icon = Lucide.camera, enabled = !busy) { error = null; camera.launch(null) }
                }
            }
        }
    }
}

/** Whose family this is and what joining it means, before the teen says yes. */
@Composable
private fun WhatJoiningMeans(parent: JSONObject, busy: Boolean, onJoin: () -> Unit, onBack: () -> Unit) {
    val c = P.colors
    val name = firstName(parent.optString("name"))
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Avatar(parent.optString("name"), parent.optInt("hue"), parent.optString("photo"), 64.dp)
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Txt(t("settings.family.join.who", "name" to parent.optString("name")), P.type.headline.copy(fontSize = 19.sp, lineHeight = 24.sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
            parent.optString("handle").takeIf { it.isNotBlank() }?.let { Txt("@$it", P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp)) }
        }
    }
    Column {
        Txt(t("settings.family.join.can", "name" to name), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, bottom = 8.dp))
        Card { Column { Lines(Lucide.lock, listOf(t("settings.family.join.canRules"), t("settings.family.join.canApps"), t("settings.family.join.canAlerts"))) } }
    }
    Card { Column { Lines(Lucide.eyeOff, listOf(t("settings.family.join.cant", "name" to name))) } }
    Txt(t("settings.family.join.leave", "name" to name), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 21.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Button(t("settings.family.join.back"), Modifier.weight(1f), ButtonKind.Glass, enabled = !busy, onClick = onBack)
        Button(if (busy) t("settings.family.join.joining") else t("settings.family.join.yes"), Modifier.weight(1f), enabled = !busy, onClick = onJoin)
    }
}

// ----- The teen's page -----

@Composable
private fun TeenView(link: JSONObject) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val parent = link.optJSONObject("parent") ?: JSONObject()
    val name = firstName(parent.optString("name"))
    val rules = link.optJSONObject("rules") ?: JSONObject()
    val run = { fn: String, done: String ->
        scope.launch {
            val res = repo.action(fn, "[]")
            Toasts.show(if (ok(res)) done else failText(res))
            if (ok(res)) FamilyState.changed()
        }
        Unit
    }
    if (link.optString("state") == "pending") {
        Hero(null, parent, t("settings.family.pending.title", "name" to parent.optString("name")))
        Group { SettingRow(Lucide.userRoundX, t("settings.family.pending.cancel"), chevron = false, danger = true, last = true) { run("withdrawFamilyJoin", t("settings.family.pending.cancelled")) } }
        SeesList(name)
        return
    }
    val held = { Toasts.show(t("settings.family.held", "name" to name)) }
    val onOff = { v: Boolean -> if (v) t("settings.family.on") else t("settings.family.off") }
    val messages = if (rules.optString("messages") == "approve") t("settings.family.teen.messagesApprove", "name" to name) else t("settings.family.teen.messagesContacts")
    val groups = when (rules.optString("groups")) {
        "approve" -> t("settings.family.teen.groupsApprove", "name" to name)
        "nobody" -> t("settings.family.teen.groupsNobody")
        else -> t("settings.family.teen.groupsContacts")
    }
    val profile = if (rules.optString("profile") == "nobody") t("settings.family.teen.profileNobody") else t("settings.family.teen.profileContacts")
    val quiet = rules.optJSONObject("quiet")
    val ends = endsAt(link)
    val since = link.optLong("since", 0L)
    Hero(null, parent, t("settings.family.teen.title", "name" to parent.optString("name")), if (since > 0) t("settings.family.teen.since", "date" to Fmt.date(since)) else null)
    AnimatedVisibility(ends != null, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
        Group {
            SettingRow(Lucide.hourglass, t("settings.family.teen.ending", "date" to Fmt.date(ends ?: 0L)), chevron = false, last = true,
                trailingButton = t("settings.family.teen.keep") to { run("keepFamily", t("settings.family.teen.kept", "name" to name)) }) {}
        }
    }
    val set = listOf(
        Triple(Lucide.messageCircle, t("settings.family.teen.messages"), messages),
        Triple(Lucide.users, t("settings.family.teen.groups"), groups),
        Triple(Lucide.circleUserRound, t("settings.family.teen.profile"), profile),
        Triple(Lucide.megaphone, t("settings.family.teen.channels"), onOff(rules.optBoolean("channels"))),
        Triple(Lucide.compass, t("settings.family.teen.meet"), onOff(rules.optBoolean("meet"))),
        Triple(Lucide.usersRound, t("settings.family.teen.accounts"), onOff(rules.optBoolean("accounts"))),
        Triple(Lucide.moonStar, t("settings.family.teen.quiet"), if (quiet != null) quietSpan(quiet) else onOff(false)),
        Triple(Lucide.imageOff, t("settings.family.teen.media"), t("settings.family.teen.mediaValue")),
    )
    SectionLabel(t("settings.family.teen.setTitle", "name" to name), Modifier.fillMaxWidth())
    Group {
        set.forEachIndexed { i, (icon, title, value) ->
            SettingRow(icon, title, sub = value, last = i == set.lastIndex, trailing = { Icon(Lucide.lock, P.colors.mutedForeground, size = 16.dp, stroke = 1.9f) }) { held() }
        }
    }
    SeesList(name, rules.optString("messages") == "approve" || rules.optString("groups") == "approve")
    if (ends == null) Group {
        SettingRow(Lucide.userRoundX, t("settings.family.teen.askEnd"), sub = t("settings.family.teen.askEndSub", "name" to name), chevron = false, last = true) {
            Confirm.show(
                t("settings.family.teen.askEndTitle"),
                t("settings.family.teen.askEndBody", "name" to name, "date" to Fmt.date(System.currentTimeMillis() + END_WAIT)),
                t("settings.family.teen.askEndAction"),
            ) { run("askToEndFamily", t("settings.family.teen.asked", "name" to name)) }
        }
    }
}

// ----- The parent's page -----

@Composable
private fun ParentView(links: JSONArray) {
    val all = (0 until links.length()).mapNotNull { links.optJSONObject(it) }
    var picked by remember { mutableStateOf(all.firstOrNull()?.optJSONObject("teen")?.optString("id").orEmpty()) }
    val link = all.firstOrNull { it.optJSONObject("teen")?.optString("id") == picked } ?: all.firstOrNull() ?: return
    if (all.size > 1) {
        Segmented(all.map { it.optJSONObject("teen")!!.optString("id") to firstName(it.optJSONObject("teen")!!.optString("name")) }, link.optJSONObject("teen")!!.optString("id"), Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp)) { picked = it }
    }
    AnimatedContent(link.optJSONObject("teen")!!.optString("id"), transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "family-teen") { _ ->
        Column {
            if (link.optString("state") == "pending") ConfirmPanel(link, card = true) else TeenControls(link)
        }
    }
    Group { SettingRow(Lucide.userRoundPlus, t("settings.family.parent.another"), last = true) { codeSheet() } }
}

/** One teen's rules, what waits for the parent, and ending it. Each change is saved as it is made. */
@Composable
private fun TeenControls(link: JSONObject) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val teen = link.optJSONObject("teen") ?: JSONObject()
    val name = firstName(teen.optString("name"))
    var draft by remember(link.toString()) { mutableStateOf<JSONObject?>(null) }
    val rules = draft ?: link.optJSONObject("rules") ?: JSONObject()
    val save = { patch: JSONObject ->
        val next = JSONObject(rules.toString())
        patch.keys().forEach { next.put(it, patch.get(it)) }
        draft = next
        scope.launch {
            val res = repo.action("setFamilyRules", JSONArray().put(teen.optString("id")).put(next).toString())
            if (!ok(res)) { draft = null; Toasts.show(failText(res)) } else FamilyState.changed()
        }
        Unit
    }
    val end = {
        scope.launch {
            val res = repo.action("endFamily", JSONArray().put(teen.optString("id")).toString())
            Toasts.show(if (ok(res)) t("settings.family.parent.ended", "name" to name) else failText(res))
            if (ok(res)) FamilyState.changed()
        }
        Unit
    }
    val messages = listOf("contacts" to t("settings.family.parent.messagesContacts"), "approve" to t("settings.family.parent.messagesApprove"))
    val groups = listOf("contacts" to t("settings.family.parent.groupsContacts"), "approve" to t("settings.family.parent.groupsApprove"), "nobody" to t("settings.family.parent.groupsNobody"))
    val profile = listOf("contacts" to t("settings.family.parent.profileContacts"), "nobody" to t("settings.family.parent.profileNobody"))
    val label = { list: List<Pair<String, String>>, v: String -> list.firstOrNull { it.first == v }?.second ?: list.first().second }
    val choose = { title: String, key: String, list: List<Pair<String, String>> ->
        Sheets.show(title) { close ->
            Card(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp)) {
                Column { ChoiceRows(list, rules.optString(key, list.first().first)) { v -> save(JSONObject().put(key, v)); close() } }
            }
        }
    }
    val ends = endsAt(link)
    val since = link.optLong("since", 0L)
    val quiet = rules.optJSONObject("quiet")

    Hero(null, teen, teen.optString("name"), if (since > 0) t("settings.family.parent.since", "date" to Fmt.date(since)) else null)
    AnimatedVisibility(ends != null, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
        Group {
            SettingRow(Lucide.hourglass, t("settings.family.parent.endAsked", "name" to name), sub = t("settings.family.parent.endAskedSub", "date" to Fmt.date(ends ?: 0L)), chevron = false, last = true,
                trailingButton = t("settings.family.parent.agree") to end) {}
        }
    }
    Asks(link)
    SectionLabel(t("settings.family.parent.reach", "name" to name), Modifier.fillMaxWidth())
    Group {
        SettingRow(Lucide.messageCircle, t("settings.family.parent.messages", "name" to name), sub = label(messages, rules.optString("messages"))) { choose(t("settings.family.parent.messages", "name" to name), "messages", messages) }
        SettingRow(Lucide.users, t("settings.family.parent.groups", "name" to name), sub = label(groups, rules.optString("groups")), last = true) { choose(t("settings.family.parent.groups", "name" to name), "groups", groups) }
    }
    SectionLabel(t("settings.family.parent.use", "name" to name), Modifier.fillMaxWidth())
    Group {
        ToggleRow(t("settings.family.parent.channels"), on = rules.optBoolean("channels"), icon = Lucide.megaphone) { save(JSONObject().put("channels", it)) }
        ToggleRow(t("settings.family.parent.meet"), on = rules.optBoolean("meet"), icon = Lucide.compass) { save(JSONObject().put("meet", it)) }
        ToggleRow(t("settings.family.parent.accounts"), on = rules.optBoolean("accounts"), icon = Lucide.usersRound, last = true) { save(JSONObject().put("accounts", it)) }
    }
    SectionLabel(t("settings.family.parent.profileGroup"), Modifier.fillMaxWidth())
    Group {
        SettingRow(Lucide.circleUserRound, t("settings.family.parent.profile"), sub = label(profile, rules.optString("profile"))) { choose(t("settings.family.parent.profile"), "profile", profile) }
        SettingRow(Lucide.imageOff, t("settings.family.parent.media"), chevron = false, last = true, trailing = { Icon(Lucide.lock, P.colors.mutedForeground, size = 16.dp, stroke = 1.9f) }) {}
    }
    SectionLabel(t("settings.family.parent.quiet"), Modifier.fillMaxWidth())
    Group {
        ToggleRow(t("settings.family.parent.quiet"), sub = quiet?.let { quietSpan(it) }, on = quiet != null, icon = Lucide.moonStar, last = quiet == null) {
            save(JSONObject().put("quiet", if (it) JSONObject().put("from", 22 * 60).put("to", 7 * 60) else JSONObject.NULL))
        }
        AnimatedVisibility(quiet != null, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
            Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                listOf("from" to "settings.family.parent.quietFrom", "to" to "settings.family.parent.quietTo").forEach { (part, key) ->
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Txt(t(key), P.type.footnote.copy(fontSize = 12.5.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp))
                        val minutes = quiet?.optInt(part) ?: 0
                        Box(Modifier.fillMaxWidth().semantics { contentDescription = "${t("settings.family.parent.quiet")}: ${t(key)}" }) {
                            app.parley.android.ui.calls.Pill(minutesLabel(minutes)) {
                                Sheets.show(t(key)) { _ ->
                                    var v by remember { mutableStateOf(atMinutes(minutes)) }
                                    app.parley.android.ui.calls.TimeWheels(v) { next ->
                                        v = next
                                        val cal = Calendar.getInstance().apply { timeInMillis = next }
                                        val m = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
                                        val q = JSONObject(quiet.toString()).put(part, m)
                                        // A span from a time to the same time is no span: the change waits for a time that differs.
                                        if (q.optInt("from") != q.optInt("to")) save(JSONObject().put("quiet", q))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    Group {
        SettingRow(Lucide.userRoundX, t("settings.family.parent.end"), danger = true, chevron = false, last = true) {
            Confirm.show(t("settings.family.parent.endTitle", "name" to name), t("settings.family.parent.endBody"), t("settings.family.parent.endAction"), danger = true) { end() }
        }
    }
}

/** What waits for the parent's yes or no: someone new asking to message the teen, or someone adding them to a group. Read
 * again whenever the count the server sends changes. */
@Composable
private fun Asks(link: JSONObject) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    val teen = link.optJSONObject("teen") ?: JSONObject()
    val name = firstName(teen.optString("name"))
    val waiting = link.optInt("waiting")
    var gone by remember { mutableStateOf(setOf<String>()) }
    var busy by remember { mutableStateOf<String?>(null) }
    val asks by produceState(emptyList<JSONObject>(), teen.optString("id"), waiting) {
        value = if (waiting == 0) emptyList() else repo.action("familyAsks", JSONArray().put(teen.optString("id")).toString())?.optJSONArray("asks")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList()
    }
    val shown = asks.filter { it.optString("id") !in gone }
    val decide = { ask: JSONObject, yes: Boolean ->
        busy = ask.optString("id")
        scope.launch {
            val res = repo.action("decideFamilyAsk", JSONArray().put(ask.optString("id")).put(yes).toString())
            busy = null
            if (!ok(res)) Toasts.show(failText(res))
            else {
                gone = gone + ask.optString("id")
                Toasts.show(
                    if (!yes) t("settings.family.parent.declined", "name" to name)
                    else if (ask.optString("kind") == "group") t("settings.family.parent.allowedGroup", "name" to name)
                    else t("settings.family.parent.allowedMessage", "name" to name),
                )
            }
        }
        Unit
    }
    AnimatedVisibility(shown.isNotEmpty(), enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
        Column {
            SectionLabel(t("settings.family.parent.waiting"), Modifier.fillMaxWidth())
            Group {
                shown.forEachIndexed { i, ask ->
                    if (i > 0) Divider()
                    val from = ask.optJSONObject("from") ?: JSONObject()
                    Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            Avatar(from.optString("name"), from.optInt("hue"), from.optString("photo"), 40.dp)
                            Column(Modifier.weight(1f)) {
                                Txt(from.optString("name"), P.type.bodyMedium.copy(fontSize = 15.5.sp), maxLines = 1)
                                Txt(
                                    if (ask.optString("kind") == "group") t("settings.family.parent.askGroup", "name" to name, "count" to ask.optInt("members")) else t("settings.family.parent.askMessage", "name" to name),
                                    P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground,
                                )
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Box(Modifier.weight(1f).semantics { contentDescription = t("settings.family.parent.declineLabel", "name" to from.optString("name")) }) {
                                Button(t("settings.family.parent.decline"), Modifier.fillMaxWidth(), ButtonKind.Glass, small = true, enabled = busy != ask.optString("id")) { decide(ask, false) }
                            }
                            Box(Modifier.weight(1f).semantics { contentDescription = t("settings.family.parent.allowLabel", "name" to from.optString("name")) }) {
                                Button(t("settings.family.parent.allow"), Modifier.fillMaxWidth(), small = true, enabled = busy != ask.optString("id")) { decide(ask, true) }
                            }
                        }
                    }
                }
            }
        }
    }
}
