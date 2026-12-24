package app.parley.android.ui.settings

import app.parley.android.ui.components.hinted
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.ui.calls.pickerField
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Card
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.Divider
import app.parley.android.ui.components.GroupTitle
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.field
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream

// Settings → Business tools (business-tools.tsx): the business account switch, then the public profile, opening hours, the
// greeting and away notes, quick replies, labels and the catalogue. Everything is free and nothing here is sent into a chat.

private const val DESCRIPTION_MAX = 512
private const val ADDRESS_MAX = 256
private const val WEBSITE_MAX = 256
private const val EMAIL_MAX = 128
private const val NOTE_MAX = 600
private const val MAX_ITEMS = 100
private const val ITEM_NAME_MAX = 80
private const val ITEM_DESCRIPTION_MAX = 600
private const val ITEM_PHOTOS = 3
private const val LINK_MAX = 500
private const val MAX_QUICK_REPLIES = 50
private const val QUICK_SHORTCUT_MAX = 24
private const val QUICK_TEXT_MAX = 1000
private const val MAX_LABELS = 20
private const val LABEL_NAME_MAX = 25
private val NOT_SHORTCUT = Regex("[^\\p{L}\\p{M}\\p{N}_-]")
private val QUICK_SHORTCUT = Regex("^[\\p{L}\\p{M}\\p{N}_-]{1,24}$")
internal val LABEL_COLORS = listOf(0xFF1F9D63, 0xFF2F6FEB, 0xFFD18F00, 0xFFE0434A, 0xFF7C5CE0, 0xFF0F8577, 0xFFD6457F, 0xFFE5602A, 0xFF64748B, 0xFF0A8FC2).map { Color(it) }
internal fun labelColor(i: Int) = LABEL_COLORS[Math.abs(i) % LABEL_COLORS.size]

private fun ok(res: JSONObject?) = res?.optBoolean("ok") == true
private fun uid() = java.util.UUID.randomUUID().toString()

/** The profile as a customer's app would show it, made from the copy on this screen. */
private fun cardOf(p: JSONObject, items: Int): JSONObject = JSONObject()
    .put("category", p.optString("category")).put("description", p.optString("description")).put("address", p.optString("address"))
    .put("website", p.optString("website")).put("email", p.optString("email")).put("hours", p.opt("hours") ?: JSONObject.NULL)
    .put("greeting", if (p.optBoolean("greetingOn")) p.optString("greeting") else "").put("away", if (p.optBoolean("awayOn")) p.optString("away") else "")
    .put("awayNow", p.optBoolean("awayNow")).put("items", items)

private fun list(a: JSONArray?): List<JSONObject> = a?.let { arr -> (0 until arr.length()).mapNotNull { arr.optJSONObject(it) } } ?: emptyList()

/** The business's own copy and catalogue, as this screen holds them. */
private object Biz {
    var profile by mutableStateOf<JSONObject?>(null)
    var items by mutableStateOf<List<JSONObject>>(emptyList())
    var loaded by mutableStateOf(false)

    /** A change to the profile shows at once, and goes back if the server refuses it. */
    suspend fun save(patch: JSONObject, done: String? = null): Boolean {
        val before = profile ?: return false
        val next = JSONObject(before.toString())
        patch.keys().forEach { next.put(it, patch.get(it)) }
        profile = next
        val res = ParleyApp.instance.repo.action("saveBusinessProfile", JSONArray().put(patch).toString())
        if (!ok(res)) { profile = before; Toasts.show(failText(res)); return false }
        res?.optJSONObject("profile")?.let { profile = it }
        done?.let { Toasts.show(it) }
        return true
    }
}

@Composable
fun BusinessScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    val me by repo.me.collectAsState()
    val settings by repo.settings.collectAsState()
    var tries by remember { mutableStateOf(0) }
    var failed by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var wanted by remember { mutableStateOf<Boolean?>(null) }
    var labelsTick by remember { mutableStateOf(0) }
    LaunchedEffect(tries) {
        failed = false
        val res = repo.action("myBusiness", "[]")
        if (ok(res)) {
            Biz.profile = res!!.optJSONObject("profile")
            Biz.items = list(res.optJSONArray("items"))
            Biz.loaded = true
        } else failed = true
    }
    val labels by produceState(emptyList<JSONObject>(), labelsTick, me) { value = list(runCatching { JSONArray(repo.engine.ownList("labels")) }.getOrNull()) }
    val profile = Biz.profile
    val on = wanted ?: (profile?.optBoolean("on") == true)

    // The first time Business tools go on, the account gets the usual labels and one quick reply, in the person's own language.
    val turn = { value: Boolean ->
        if (!busy) {
            busy = true; wanted = value
            val first = profile == null
            scope.launch {
                val res = repo.action("setBusinessAccount", JSONArray().put(value).toString())
                busy = false; wanted = null
                if (!ok(res)) Toasts.show(failText(res))
                else {
                    Biz.profile = res!!.optJSONObject("profile")
                    if (value && first) {
                        if (labels.isEmpty()) {
                            val starters = listOf("newCustomer" to 1, "newOrder" to 2, "pendingPayment" to 3, "paid" to 0, "orderComplete" to 4)
                            val arr = JSONArray()
                            starters.forEach { (key, color) -> arr.put(JSONObject().put("id", uid()).put("name", t("settings.business.labels.default.$key")).put("color", color).put("chatIds", JSONArray())) }
                            runCatching { repo.engine.setOwnList("labels", arr.toString()) }
                            labelsTick++
                        }
                        if ((settings.optJSONArray("quickReplies")?.length() ?: 0) == 0) {
                            val shortcut = t("settings.business.quick.defaultShortcut").replace(NOT_SHORTCUT, "").take(QUICK_SHORTCUT_MAX).ifEmpty { "thanks" }
                            repo.changeSettings(JSONObject().put("quickReplies", JSONArray().put(JSONObject().put("id", uid()).put("shortcut", shortcut).put("text", t("settings.business.quick.defaultThanks")))))
                        }
                    }
                    Toasts.show(if (value) t("settings.business.turnedOn") else t("settings.business.turnedOff"))
                    app.parley.android.ui.settings.FamilyState.changed()
                }
            }
        }
        Unit
    }

    SettingsPage(nav, t("settings.section.business")) {
        if (!Biz.loaded) {
            Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 56.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                if (failed) {
                    Txt(t("settings.business.cantLoad"), P.type.body.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center)
                    Button(t("common.tryAgain"), kind = ButtonKind.Glass, small = true) { tries++ }
                } else app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Rows, 4)
            }
            return@SettingsPage
        }
        val card = profile?.let { cardOf(it, Biz.items.size) }
        AnimatedContent(on && card != null, transitionSpec = { (fadeIn() + scaleIn(initialScale = 0.98f)) togetherWith (fadeOut() + scaleOut(targetScale = 0.98f)) }, label = "biz-card", modifier = Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp)) { shown ->
            if (shown && card != null) {
                // Who customers see: your picture and name with the Business mark and your category. A tap shows the whole profile.
                Row(
                    Modifier.fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).press(scaleTo = 0.98f) { previewSheet(card) }.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 60.dp)
                    Column(Modifier.weight(1f)) {
                        Txt(me?.name ?: "", P.type.headline.copy(fontSize = 17.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 1)
                        BusinessPill(card)
                    }
                }
            } else {
                Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(horizontal = 24.dp, vertical = 28.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    app.parley.android.ui.components.EmptyArt(app.parley.android.ui.components.Art.Business, modifier = Modifier.padding(bottom = 4.dp))
                    Txt(t("settings.business.introTitle"), P.type.headline.copy(fontSize = 18.sp, letterSpacing = (-0.2).sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
                    Txt(t("settings.business.introText"), P.type.body.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center)
                }
            }
        }
        Group { ToggleRow(t("settings.business.account"), on = on, icon = Lucide.store, enabled = !busy, last = true) { turn(it) } }

        AnimatedVisibility(on && profile != null && card != null, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
            val p = profile ?: return@AnimatedVisibility
            Column {
                val notSet = t("settings.business.notSet")
                val line = { s: String -> s.ifBlank { notSet } }
                GroupTitle(t("settings.business.profileTitle"), Modifier.fillMaxWidth())
                Card(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 8.dp)) { Column {
                    SettingRow(Lucide.layoutGrid, t("settings.business.category"), sub = categoryName(p.optString("category"))) { categorySheet(p.optString("category")) }
                    SettingRow(Lucide.alignLeft, t("settings.business.description"), sub = line(p.optString("description"))) {
                        fieldSheet(t("settings.business.description"), p.optString("description"), DESCRIPTION_MAX, multiline = true, placeholder = t("settings.business.descriptionHint")) { Biz.save(JSONObject().put("description", it), t("settings.business.saved")) }
                    }
                    SettingRow(Lucide.mapPin, t("settings.business.address"), sub = line(p.optString("address"))) {
                        fieldSheet(t("settings.business.address"), p.optString("address"), ADDRESS_MAX, multiline = true, placeholder = t("settings.business.addressHint")) { Biz.save(JSONObject().put("address", it), t("settings.business.saved")) }
                    }
                    SettingRow(Lucide.globe, t("settings.business.website"), sub = line(p.optString("website"))) {
                        fieldSheet(t("settings.business.website"), p.optString("website"), WEBSITE_MAX, keyboard = KeyboardType.Uri, placeholder = t("settings.business.websiteHint"),
                            check = { v -> if (cleanUrl(v, WEBSITE_MAX) == null) t("errors.business.websiteInvalid") else null }) { Biz.save(JSONObject().put("website", cleanUrl(it, WEBSITE_MAX) ?: ""), t("settings.business.saved")) }
                    }
                    SettingRow(Lucide.mail, t("settings.business.email"), sub = line(p.optString("email")), last = true) {
                        fieldSheet(t("settings.business.email"), p.optString("email"), EMAIL_MAX, keyboard = KeyboardType.Email, placeholder = t("settings.business.emailHint"),
                            check = { v -> if (cleanEmail(v) == null) t("errors.business.emailInvalid") else null }) { Biz.save(JSONObject().put("email", it), t("settings.business.saved")) }
                    }
                } }

                GroupTitle(t("settings.business.hoursTitle"), Modifier.fillMaxWidth())
                Group {
                    val h = if (p.isNull("hours")) null else p.optJSONObject("hours")
                    val hl = card?.let { hoursLine(it, System.currentTimeMillis()) }
                    val sub = if (h == null) notSet else hl?.let { if (it.third != null) t("settings.business.hoursSummary", "state" to it.second, "when" to it.third) else it.second } ?: ""
                    SettingRow(Lucide.clock, t("settings.business.hoursRow"), sub = sub, last = true) { hoursSheet(h) }
                }

                GroupTitle(t("settings.business.notesTitle"), Modifier.fillMaxWidth())
                Group {
                    val greetingOn = p.optBoolean("greetingOn") && p.optString("greeting").isNotEmpty()
                    val awayOn = p.optBoolean("awayOn") && p.optString("away").isNotEmpty()
                    val greetingSheet = { fieldSheet(t("settings.business.greeting"), p.optString("greeting"), NOTE_MAX, multiline = true, placeholder = t("settings.business.greetingPlaceholder")) { Biz.save(JSONObject().put("greeting", it).put("greetingOn", it.isNotEmpty()), t("settings.business.saved")) } }
                    val awaySheet = {
                        fieldSheet(t("settings.business.away"), p.optString("away"), NOTE_MAX, multiline = true, placeholder = t("settings.business.awayPlaceholder")) {
                            Biz.save(if (it.isNotEmpty()) JSONObject().put("away", it).put("awayOn", true) else JSONObject().put("away", it).put("awayOn", false).put("awayNow", false), t("settings.business.saved"))
                        }
                    }
                    SettingRow(Lucide.messageSquareText, t("settings.business.greeting"), sub = if (greetingOn) p.optString("greeting") else null,
                        trailing = { SwitchKnob(greetingOn, t("settings.business.greeting")) { v -> scope.launch { Biz.save(JSONObject().put("greetingOn", v).also { if (v && p.optString("greeting").isEmpty()) it.put("greeting", t("settings.business.greetingPlaceholder")) }) } } }) { greetingSheet() }
                    SettingRow(Lucide.moonStar, t("settings.business.away"), sub = if (awayOn) p.optString("away") else null,
                        trailing = { SwitchKnob(awayOn, t("settings.business.away")) { v -> scope.launch { Biz.save(JSONObject().put("awayOn", v).also { if (v && p.optString("away").isEmpty()) it.put("away", t("settings.business.awayPlaceholder")); if (!v) it.put("awayNow", false) }) } } }, last = !awayOn) { awaySheet() }
                    // Away now is about the away note, so it is here only while that is on.
                    AnimatedVisibility(awayOn, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
                        ToggleRow(t("settings.business.awayNow"), on = p.optBoolean("awayNow"), icon = Lucide.timer, last = true) { v -> scope.launch { Biz.save(JSONObject().put("awayNow", v)) } }
                    }
                }

                GroupTitle(t("settings.business.toolsTitle"), Modifier.fillMaxWidth())
                Group {
                    val quick = settings.optJSONArray("quickReplies")?.length() ?: 0
                    SettingRow(Lucide.zap, t("settings.business.quickReplies"), value = if (quick > 0) Fmt.number(quick) else null) { quickRepliesSheet() }
                    SettingRow(Lucide.tags, t("settings.business.labels"), value = if (labels.isNotEmpty()) Fmt.number(labels.size) else null) { labelsSheet { labelsTick++ } }
                    SettingRow(Lucide.shoppingBag, t("settings.business.catalogue"), value = if (Biz.items.isNotEmpty()) Fmt.number(Biz.items.size) else null, last = true) { catalogueSheet() }
                }
                Group { SettingRow(Lucide.eye, t("chats.plan.preview"), last = true) { card?.let { previewSheet(it) } } }
            }
        }
    }
}

/** A switch at a row's end that flips on its own, apart from the row (which opens the note). */
@Composable
private fun SwitchKnob(on: Boolean, label: String, onChange: (Boolean) -> Unit) {
    Box(Modifier.semantics { contentDescription = label }.press(scaleTo = 0.96f) { onChange(!on) }) { Toggle(on) }
}

private fun previewSheet(card: JSONObject) {
    Sheets.show(t("settings.business.previewTitle")) { _ ->
        val me by ParleyApp.instance.repo.me.collectAsState()
        Column(Modifier.fillMaxWidth().padding(top = 4.dp, bottom = 24.dp)) {
            Column(Modifier.fillMaxWidth().padding(bottom = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 72.dp)
                Txt(me?.name ?: "", P.type.title.copy(fontSize = 20.sp, lineHeight = 24.sp, letterSpacing = (-0.4).sp), weight = FontWeight.Bold, modifier = Modifier.padding(top = 8.dp))
                BusinessPill(card)
            }
            BusinessDetails(me?.id ?: "", card, preview = true)
        }
    }
}

// ----- One field of the profile -----

/** A text field in a rounded solid box, its name and how many letters are left above it. */
@Composable
private fun Labelled(label: String, count: String? = null, invalid: Boolean = false, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val c = P.colors
    Column(
        modifier.fillMaxWidth().field(c, RoundedCornerShape(20.dp))
            .then(if (invalid) Modifier.background(c.danger.copy(alpha = 0.05f), RoundedCornerShape(20.dp)) else Modifier)
            .padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 10.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Txt(label, P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
            if (count != null) Txt(count, P.type.footnote.copy(fontSize = 12.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.Medium)
        }
        content()
    }
}

@Composable
private fun Input(value: String, onChange: (String) -> Unit, placeholder: String = "", multiline: Boolean = false, keyboard: KeyboardType = KeyboardType.Text, mono: Boolean = false, label: String) {
    val c = P.colors
    val style = P.type.body.copy(fontSize = 16.sp, lineHeight = 22.sp, color = c.foreground, fontFamily = if (mono) FontFamily.Monospace else P.type.body.fontFamily)
    Box(Modifier.fillMaxWidth().then(if (multiline) Modifier.heightIn(min = 88.dp) else Modifier)) {
        val hint = app.parley.android.ui.components.rememberHint()
        if (value.isEmpty() && placeholder.isNotEmpty()) hint.Show { Txt(placeholder, style.copy(color = c.mutedForeground.copy(alpha = 0.7f)), maxLines = if (multiline) 4 else 1) }
        BasicTextField(
            value, onChange, singleLine = !multiline, minLines = if (multiline) 4 else 1,
            textStyle = style, cursorBrush = SolidColor(c.foreground),
            keyboardOptions = KeyboardOptions(keyboardType = keyboard, capitalization = if (keyboard == KeyboardType.Text && !mono) KeyboardCapitalization.Sentences else KeyboardCapitalization.None, autoCorrectEnabled = keyboard == KeyboardType.Text && !mono),
            modifier = Modifier.hinted(hint).fillMaxWidth().semantics { contentDescription = label },
        )
    }
}

private fun fieldSheet(title: String, initial: String, max: Int, multiline: Boolean = false, keyboard: KeyboardType = KeyboardType.Text, placeholder: String = "", check: ((String) -> String?)? = null, onSave: suspend (String) -> Boolean) {
    Sheets.show(title) { close ->
        val c = P.colors
        val scope = rememberCoroutineScope()
        var value by remember { mutableStateOf(initial) }
        var shown by remember { mutableStateOf<String?>(null) }
        var saving by remember { mutableStateOf(false) }
        val clean = if (multiline) value.trim() else value.replace(Regex("\\s+"), " ").trim()
        val changed = clean != initial.trim()
        val save = {
            if (!saving) {
                if (!changed) close()
                else {
                    val problem = check?.invoke(clean)
                    shown = problem
                    if (problem == null) {
                        saving = true
                        scope.launch { val done = onSave(clean); saving = false; if (done) close() }
                    }
                }
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Labelled(title, "${Fmt.number(value.length)}/${Fmt.number(max)}", invalid = shown != null) {
                Input(value, { value = it.take(max); shown = null }, placeholder, multiline, keyboard, label = title)
            }
            shown?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 4.dp)) }
            Row(Modifier.padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                Button(t("common.save"), Modifier.weight(1f), enabled = changed && !saving, busy = saving) { save() }
            }
        }
    }
}

private fun categorySheet(value: String) {
    Sheets.show(t("settings.business.category")) { close ->
        val scope = rememberCoroutineScope()
        Card(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp)) {
            Column { ChoiceRows(BUSINESS_CATEGORIES.map { it to categoryName(it) }, value) { v -> scope.launch { Biz.save(JSONObject().put("category", v)) }; close() } }
        }
    }
}

// ----- Opening hours -----

private fun hoursSheet(hours: JSONObject?) {
    Sheets.show(t("settings.business.hoursTitle")) { close ->
        val c = P.colors
        val scope = rememberCoroutineScope()
        var tz by remember { mutableStateOf(hours?.optString("tz")?.ifEmpty { null } ?: java.util.TimeZone.getDefault().id) }
        // A new week of hours: Monday to Saturday, nine to six, closed on Sunday.
        var days by remember {
            mutableStateOf(List(7) { d ->
                if (hours != null) hours.optJSONArray("days")?.let { a -> if (a.isNull(d)) null else a.optJSONObject(d)?.let { it.optInt("open") to it.optInt("close") } }
                else if (d == 0) null else (9 * 60 to 18 * 60)
            })
        }
        var problem by remember { mutableStateOf<String?>(null) }
        var saving by remember { mutableStateOf(false) }
        val setDay = { d: Int, v: Pair<Int, Int>? -> problem = null; days = days.mapIndexed { i, x -> if (i == d) v else x } }
        val write = { h: JSONObject? ->
            saving = true
            scope.launch {
                val done = Biz.save(JSONObject().put("hours", h ?: JSONObject.NULL), if (h != null) t("settings.business.hoursSaved") else t("settings.business.hoursCleared"))
                saving = false
                if (done) close()
            }
            Unit
        }
        val save = {
            when {
                saving -> {}
                days.none { it != null } -> problem = t("settings.business.hoursNoneOpen")
                days.any { it != null && it.first == it.second % 1440 && !(it.first == 0 && it.second == 1440) } -> problem = t("errors.business.hoursInvalid")
                else -> write(JSONObject().put("tz", tz).put("days", JSONArray().apply { days.forEach { d -> put(d?.let { JSONObject().put("open", it.first).put("close", it.second) } ?: JSONObject.NULL) } }))
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Card {
                Column {
                    weekOrder().forEachIndexed { i, d ->
                        if (i > 0) Divider()
                        val day = days[d]
                        val name = weekdayName(d)
                        val whole = day != null && day.first == 0 && day.second == 1440
                        Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp)) {
                            Row(Modifier.fillMaxWidth().heightIn(min = 36.dp), verticalAlignment = Alignment.CenterVertically) {
                                Column(Modifier.weight(1f)) {
                                    Txt(name, P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium)
                                    if (day == null) Txt(t("settings.business.hoursClosed"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                                    else if (whole) Txt(dayHoursText(JSONObject().put("open", 0).put("close", 1440)), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                                }
                                SwitchKnob(day != null, t("settings.business.hoursDay", "day" to name)) { v -> setDay(d, if (v) (days[(d + 6) % 7] ?: (9 * 60 to 18 * 60)) else null) }
                            }
                            AnimatedVisibility(day != null, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
                                val dd = day ?: (9 * 60 to 18 * 60)
                                Column(Modifier.padding(top = 10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    if (!whole) Column {
                                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                            TimeBox("hours/$d/open", t("settings.business.hoursOpen"), t("settings.business.hoursOpenOn", "day" to name), dd.first, Modifier.weight(1f))
                                            TimeBox("hours/$d/close", t("settings.business.hoursClose"), t("settings.business.hoursCloseOn", "day" to name), dd.second % 1440, Modifier.weight(1f))
                                        }
                                        app.parley.android.ui.calls.MinutesCard("hours/$d/open", dd.first, t("settings.business.hoursOpenOn", "day" to name)) { m -> setDay(d, (m % 1440) to dd.second) }
                                        // Midnight as a closing time is the end of the day.
                                        app.parley.android.ui.calls.MinutesCard("hours/$d/close", dd.second % 1440, t("settings.business.hoursCloseOn", "day" to name)) { m -> setDay(d, dd.first to (if (m == 0) 1440 else m)) }
                                    }
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Box(
                                            Modifier.then(if (whole) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape)).press(scaleTo = 0.96f) { setDay(d, if (whole) (9 * 60 to 18 * 60) else (0 to 1440)) }.padding(horizontal = 12.dp, vertical = 6.dp),
                                        ) { Txt(t("settings.business.hoursAllDay"), P.type.footnote.copy(fontSize = 12.5.sp), color = if (whole) c.metalText else c.mutedForeground, weight = FontWeight.Medium) }
                                        if (!whole && dd.second % 1440 != 0 && dd.second <= dd.first) Txt(t("settings.business.hoursPastMidnight"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                                    }
                                }
                            }
                        }
                    }
                }
            }
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Txt(t("settings.business.hoursZone"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp))
                Row(
                    Modifier.fillMaxWidth().height(48.dp).field(c, RoundedCornerShape(16.dp)).semantics { contentDescription = t("settings.business.hoursZone") }.press(scaleTo = 0.99f) { zoneSheet(tz) { tz = it } }.padding(horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Txt(tz.replace('_', ' '), P.type.body.copy(fontSize = 15.5.sp), modifier = Modifier.weight(1f), maxLines = 1)
                    Icon(Lucide.chevronDown, c.mutedForeground, size = 18.dp)
                }
            }
            problem?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 4.dp)) }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                Button(t("common.save"), Modifier.weight(1f), enabled = !saving, busy = saving) { save() }
            }
            if (hours != null) Button(t("settings.business.hoursRemove"), Modifier.fillMaxWidth(), ButtonKind.Danger, icon = Lucide.trash2, enabled = !saving) { write(null) }
        }
    }
}

@Composable
private fun TimeBox(key: String, label: String, a11y: String, minutes: Int, modifier: Modifier) {
    val c = P.colors
    val open = app.parley.android.ui.calls.OpenPicker.key == key
    Column(modifier, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Txt(label, P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.padding(start = 4.dp))
        Box(
            Modifier.pickerField(key).fillMaxWidth().height(44.dp).field(c, RoundedCornerShape(12.dp)).then(if (open) Modifier.border(2.dp, c.foreground.copy(alpha = 0.2f), RoundedCornerShape(12.dp)) else Modifier)
                .semantics { contentDescription = a11y }.press(scaleTo = 0.98f) { app.parley.android.ui.calls.togglePicker(key) }.padding(horizontal = 12.dp),
            contentAlignment = Alignment.CenterStart,
        ) { Txt(minuteText(minutes), P.type.body.copy(fontSize = 15.sp, fontFeatureSettings = "tnum")) }
    }
}

/** The time zones, by city, with a search across them. */
private fun zoneSheet(current: String, onPick: (String) -> Unit) {
    Sheets.show(t("settings.business.hoursZone")) { close ->
        val c = P.colors
        var q by remember { mutableStateOf("") }
        val zones = remember {
            java.util.TimeZone.getAvailableIDs().filter { it.contains('/') && !it.startsWith("Etc/") && !it.startsWith("SystemV/") && it.first().isUpperCase() }.sorted()
        }
        val shown = zones.filter { q.isBlank() || it.replace('_', ' ').contains(q.trim(), ignoreCase = true) }.take(80)
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            app.parley.android.ui.components.SearchField(q, { q = it }, t("common.search"))
            Card {
                Column {
                    shown.forEachIndexed { i, z ->
                        if (i > 0) Divider(start = 16.dp)
                        val parts = z.split('/')
                        Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { onPick(z); close() }.padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Txt(parts.last().replace('_', ' '), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium)
                                Txt(parts.dropLast(1).joinToString(" / ").replace('_', ' '), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                            }
                            if (z == current) Icon(Lucide.check, c.foreground, size = 18.dp, stroke = 2.4f)
                        }
                    }
                }
            }
        }
    }
}

// ----- Quick replies -----

private fun quickRepliesSheet() {
    Sheets.show(t("settings.business.quick.title")) { _ ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val settings by repo.settings.collectAsState()
        val replies = list(settings.optJSONArray("quickReplies"))
        val full = replies.size >= MAX_QUICK_REPLIES
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (replies.isNotEmpty()) Card {
                Column {
                    replies.forEachIndexed { i, r ->
                        if (i > 0) Divider()
                        Column(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { quickReplyForm(r) }.padding(horizontal = 16.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Txt("/" + r.optString("shortcut"), P.type.body.copy(fontSize = 13.5.sp, fontFamily = FontFamily.Monospace), weight = FontWeight.SemiBold)
                            Txt(r.optString("text"), P.type.body.copy(fontSize = 14.sp, lineHeight = 19.sp), color = c.mutedForeground, maxLines = 2)
                        }
                    }
                }
            }
            if (full) Txt(t("settings.business.quick.limit", "max" to MAX_QUICK_REPLIES), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            Button(t("settings.business.quick.add"), Modifier.fillMaxWidth(), ButtonKind.Glass, icon = Lucide.plus, enabled = !full) { quickReplyForm(null) }
        }
    }
}

private fun quickReplyForm(reply: JSONObject?) {
    Sheets.show(if (reply != null) t("settings.business.quick.edit") else t("settings.business.quick.add")) { close ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val replies = list(repo.settings.value.optJSONArray("quickReplies"))
        var shortcut by remember { mutableStateOf(reply?.optString("shortcut").orEmpty()) }
        var text by remember { mutableStateOf(reply?.optString("text").orEmpty()) }
        val taken = replies.any { it.optString("id") != reply?.optString("id") && it.optString("shortcut").equals(shortcut, ignoreCase = true) }
        val valid = QUICK_SHORTCUT.matches(shortcut) && !taken && text.isNotBlank()
        val write = { next: List<JSONObject> -> repo.changeSettings(JSONObject().put("quickReplies", JSONArray().apply { next.forEach { put(it) } })) }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Labelled(t("settings.business.quick.shortcut"), invalid = taken) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                    Txt("/", P.type.body.copy(fontSize = 16.sp, fontFamily = FontFamily.Monospace), color = c.mutedForeground)
                    Box(Modifier.weight(1f)) {
                        Input(shortcut, { shortcut = it.removePrefix("/").replace(NOT_SHORTCUT, "").take(QUICK_SHORTCUT_MAX) }, t("settings.business.quick.defaultShortcut"), mono = true, label = t("settings.business.quick.shortcut"))
                    }
                }
            }
            if (taken) Txt(t("settings.business.quick.taken"), P.type.footnote.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 4.dp))
            Labelled(t("settings.business.quick.text"), "${Fmt.number(text.length)}/${Fmt.number(QUICK_TEXT_MAX)}") {
                Input(text, { text = it.take(QUICK_TEXT_MAX) }, t("settings.business.quick.defaultThanks"), multiline = true, label = t("settings.business.quick.text"))
            }
            Row(Modifier.padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                Button(t("common.save"), Modifier.weight(1f), enabled = valid) {
                    val next = JSONObject().put("id", reply?.optString("id") ?: uid()).put("shortcut", shortcut).put("text", text.trim())
                    write(if (reply != null) replies.map { if (it.optString("id") == reply.optString("id")) next else it } else replies + next)
                    Toasts.show(t("settings.business.quick.saved"))
                    close()
                }
            }
            if (reply != null) Button(t("settings.business.quick.delete"), Modifier.fillMaxWidth(), ButtonKind.Danger, icon = Lucide.trash2) {
                close()
                Confirm.show(t("settings.business.quick.delete"), "/" + reply.optString("shortcut"), t("common.delete"), danger = true) {
                    write(replies.filter { it.optString("id") != reply.optString("id") })
                    Toasts.show(t("settings.business.quick.deleted"))
                }
            }
        }
    }
}

// ----- Labels -----

private suspend fun readLabels(): List<JSONObject> = list(runCatching { JSONArray(ParleyApp.instance.repo.engine.ownList("labels")) }.getOrNull())
private suspend fun writeLabels(next: List<JSONObject>) { runCatching { ParleyApp.instance.repo.engine.setOwnList("labels", JSONArray().apply { next.forEach { put(it) } }.toString()) } }

internal fun labelsSheet(changed: () -> Unit) {
    Sheets.show(t("settings.business.labels.title")) { _ ->
        val c = P.colors
        var tick by remember { mutableStateOf(0) }
        val labels by produceState(emptyList<JSONObject>(), tick) { value = readLabels() }
        val again = { tick++; changed() }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (labels.isEmpty()) Txt(t("settings.business.labels.empty"), P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            else Card {
                Column {
                    labels.forEachIndexed { i, l ->
                        if (i > 0) Divider()
                        Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).press(scaleTo = 0.99f) { labelForm(l, labels, again) }.padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Box(Modifier.size(12.dp).clip(CircleShape).background(labelColor(l.optInt("color"))))
                            Txt(l.optString("name"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                            Txt(t("settings.business.labels.chats", "count" to (l.optJSONArray("chatIds")?.length() ?: 0)), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground)
                        }
                    }
                }
            }
            if (labels.size >= MAX_LABELS) Txt(t("settings.business.labels.limit", "max" to MAX_LABELS), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            Button(t("settings.business.labels.add"), Modifier.fillMaxWidth(), ButtonKind.Glass, icon = Lucide.plus, enabled = labels.size < MAX_LABELS) { labelForm(null, labels, again) }
        }
    }
}

/** label-sheets.tsx LabelSheet: a label's name and colour, saved; Delete for one that is there. */
private fun labelForm(label: JSONObject?, labels: List<JSONObject>, changed: () -> Unit) {
    Sheets.show(if (label != null) t("settings.business.labels.edit") else t("settings.business.labels.add")) { close ->
        val c = P.colors
        val scope = rememberCoroutineScope()
        var name by remember { mutableStateOf(label?.optString("name").orEmpty()) }
        var color by remember { mutableStateOf(label?.optInt("color") ?: (labels.size % LABEL_COLORS.size)) }
        val clean = name.replace(Regex("\\s+"), " ").trim()
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Labelled(t("settings.business.labels.name"), "${Fmt.number(name.length)}/${Fmt.number(LABEL_NAME_MAX)}") {
                Input(name, { name = it.take(LABEL_NAME_MAX) }, label = t("settings.business.labels.name"))
            }
            Txt(t("settings.business.labels.color"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 4.dp))
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                LABEL_COLORS.forEachIndexed { i, col ->
                    Box(
                        Modifier.size(34.dp).clip(CircleShape).background(col).semantics { contentDescription = t("settings.business.labels.colorName", "n" to i + 1) }.press(scaleTo = 0.92f) { color = i },
                        contentAlignment = Alignment.Center,
                    ) { if (i == color) Icon(Lucide.check, Color.White, size = 16.dp, stroke = 2.6f) }
                }
            }
            Row(Modifier.padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                Button(t("common.save"), Modifier.weight(1f), enabled = clean.isNotEmpty()) {
                    val next = JSONObject().put("id", label?.optString("id") ?: uid()).put("name", clean).put("color", color).put("chatIds", label?.optJSONArray("chatIds") ?: JSONArray())
                    scope.launch {
                        writeLabels(if (label != null) labels.map { if (it.optString("id") == label.optString("id")) next else it } else labels + next)
                        changed(); close()
                    }
                }
            }
            if (label != null) Button(t("settings.business.labels.delete"), Modifier.fillMaxWidth(), ButtonKind.Danger, icon = Lucide.trash2) {
                close()
                Confirm.show(t("settings.business.labels.deleteTitle"), t("settings.business.labels.deleteBody"), t("common.delete"), danger = true) {
                    ParleyApp.instance.repo.scope.launch { writeLabels(labels.filter { it.optString("id") != label.optString("id") }); changed() }
                }
            }
        }
    }
}

// ----- The catalogue -----

private fun catalogueSheet() {
    Sheets.show(t("settings.business.items.title")) { _ ->
        val c = P.colors
        val items = Biz.items
        val full = items.size >= MAX_ITEMS
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (items.isEmpty()) Box(Modifier.fillMaxWidth().padding(vertical = 16.dp), contentAlignment = Alignment.Center) {
                Box(Modifier.size(64.dp).glass(c, RoundedCornerShape(22.dp)), contentAlignment = Alignment.Center) { Icon(Lucide.shoppingBag, c.mutedForeground, size = 28.dp, stroke = 1.5f) }
            } else {
                Txt(t("settings.business.items.count", "count" to items.size, "max" to MAX_ITEMS), P.type.footnote.copy(fontSize = 12.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 4.dp))
                CatalogueGrid(items) { shown -> itemForm(items.firstOrNull { it.optString("id") == shown.optString("id") }) }
            }
            if (full) Txt(t("settings.business.items.full", "max" to MAX_ITEMS), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            Button(t("settings.business.items.add"), Modifier.fillMaxWidth(), icon = Lucide.plus, enabled = !full) { itemForm(null) }
        }
    }
}

/** A photo for the catalogue: at most 1280 pixels on its longer side, as JPEG, uploaded as a plain picture (it is public). */
private suspend fun uploadItemPhoto(context: Context, uri: Uri): String? = withContext(Dispatchers.IO) {
    try {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
        var sample = 1
        while (bounds.outWidth / (sample * 2) >= 1280 || bounds.outHeight / (sample * 2) >= 1280) sample *= 2
        val raw = context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = sample }) } ?: return@withContext null
        val scale = minOf(1f, 1280f / maxOf(raw.width, raw.height))
        val bmp = if (scale < 1f) Bitmap.createScaledBitmap(raw, (raw.width * scale).toInt(), (raw.height * scale).toInt(), true) else raw
        val out = ByteArrayOutputStream()
        bmp.compress(Bitmap.CompressFormat.JPEG, 84, out)
        "/media/" + ParleyApp.instance.repo.engine.uploadWallpaper(out.toByteArray())
    } catch (e: Exception) { null }
}

private fun itemForm(item: JSONObject?) {
    Sheets.show(if (item != null) t("settings.business.items.edit") else t("settings.business.items.add")) { close ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        var name by remember { mutableStateOf(item?.optString("name").orEmpty()) }
        var currency by remember { mutableStateOf(item?.optString("currency")?.ifEmpty { null } ?: deviceCurrency()) }
        var price by remember { mutableStateOf(if (item != null && !item.isNull("price")) priceText(item.optLong("price"), item.optString("currency")) else "") }
        var description by remember { mutableStateOf(item?.optString("description").orEmpty()) }
        var link by remember { mutableStateOf(item?.optString("link").orEmpty()) }
        var photos by remember { mutableStateOf(item?.optJSONArray("photos")?.let { a -> (0 until a.length()).map { a.optString(it) } } ?: emptyList()) }
        var uploading by remember { mutableStateOf(0) }
        var problem by remember { mutableStateOf<String?>(null) }
        var saving by remember { mutableStateOf(false) }
        val picker = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(ITEM_PHOTOS)) { uris ->
            val room = ITEM_PHOTOS - photos.size - uploading
            uris.take(maxOf(0, room)).forEach { uri ->
                uploading++
                scope.launch {
                    val src = uploadItemPhoto(context, uri)
                    uploading--
                    if (src != null) { if (photos.size < ITEM_PHOTOS && src !in photos) photos = photos + src } else Toasts.show(t("settings.business.items.photoFailed"))
                }
            }
        }
        val cleanName = name.replace(Regex("\\s+"), " ").trim()
        val save = {
            if (!saving && uploading == 0) {
                val minor = parsePrice(price, currency)
                val url = cleanUrl(link, LINK_MAX)
                when {
                    cleanName.isEmpty() -> problem = t("errors.business.itemName")
                    minor == -1L -> problem = t("errors.business.priceInvalid")
                    url == null -> problem = t("errors.business.linkInvalid")
                    else -> {
                        problem = null; saving = true
                        val body = JSONObject().put("name", cleanName).put("price", minor ?: JSONObject.NULL).put("currency", currency).put("description", description.trim())
                            .put("photos", JSONArray().apply { photos.forEach { put(it) } }).put("link", url)
                        if (item != null) body.put("id", item.optString("id"))
                        scope.launch {
                            val res = repo.action("saveCatalogueItem", JSONArray().put(body).toString())
                            saving = false
                            val saved = res?.optJSONObject("item")
                            if (!ok(res) || saved == null) problem = failText(res)
                            else {
                                Biz.items = if (item != null) Biz.items.map { if (it.optString("id") == saved.optString("id")) saved else it } else listOf(saved) + Biz.items
                                Toasts.show(t("settings.business.items.saved"))
                                close()
                            }
                        }
                    }
                }
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Txt(t("settings.business.items.photos"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 4.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    photos.forEachIndexed { i, src ->
                        Box(Modifier.size(88.dp)) {
                            ItemPicture(src, Modifier.size(88.dp).clip(RoundedCornerShape(16.dp)))
                            Box(
                                Modifier.align(Alignment.TopEnd).offset(x = 6.dp, y = (-6).dp).size(24.dp).clip(CircleShape).background(c.foreground)
                                    .semantics { contentDescription = t("settings.business.items.removePhoto") }.press(scaleTo = 0.92f) { photos = photos - src },
                                contentAlignment = Alignment.Center,
                            ) { Icon(Lucide.x, c.background, size = 13.dp, stroke = 2.4f) }
                            if (i == 0 && photos.size > 1) Box(Modifier.align(Alignment.BottomCenter).padding(start = 6.dp, end = 6.dp, bottom = 6.dp).fillMaxWidth().height(4.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.8f)))
                        }
                    }
                    repeat(uploading) {
                        Box(Modifier.size(88.dp).clip(RoundedCornerShape(16.dp)).background(c.foreground.copy(alpha = 0.05f)).semantics { contentDescription = t("settings.business.items.uploading") }, contentAlignment = Alignment.Center) { Spinner(c.mutedForeground) }
                    }
                    if (photos.size + uploading < ITEM_PHOTOS) Column(
                        Modifier.size(88.dp).glass(c, RoundedCornerShape(16.dp)).semantics { contentDescription = t("settings.business.items.addPhoto") }
                            .press(scaleTo = 0.96f) { picker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterVertically),
                    ) {
                        Icon(Lucide.imagePlus, c.mutedForeground, size = 22.dp, stroke = 1.7f)
                        Txt(t("settings.business.items.addPhoto"), P.type.caption.copy(fontSize = 11.5.sp), color = c.mutedForeground, weight = FontWeight.Medium, align = TextAlign.Center, maxLines = 2)
                    }
                }
            }
            Labelled(t("settings.business.items.name"), "${Fmt.number(name.length)}/${Fmt.number(ITEM_NAME_MAX)}") {
                Input(name, { name = it.take(ITEM_NAME_MAX) }, label = t("settings.business.items.name"))
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Labelled(t("settings.business.items.price"), modifier = Modifier.weight(1f)) {
                    Input(price, { price = it.take(20) }, t("settings.business.items.priceHint"), keyboard = KeyboardType.Decimal, label = t("settings.business.items.price"))
                }
                Labelled(t("settings.business.items.currency"), modifier = Modifier.width(110.dp)) {
                    Row(Modifier.fillMaxWidth().semantics { contentDescription = t("settings.business.items.currency") }.press(scaleTo = 0.97f) { currencySheet(currency) { currency = it } }, verticalAlignment = Alignment.CenterVertically) {
                        Txt(currency, P.type.body.copy(fontSize = 16.sp, lineHeight = 22.sp), modifier = Modifier.weight(1f))
                        Icon(Lucide.chevronDown, c.mutedForeground, size = 16.dp)
                    }
                }
            }
            Labelled(t("settings.business.items.description"), "${Fmt.number(description.length)}/${Fmt.number(ITEM_DESCRIPTION_MAX)}") {
                Input(description, { description = it.take(ITEM_DESCRIPTION_MAX) }, multiline = true, label = t("settings.business.items.description"))
            }
            Labelled(t("settings.business.items.link")) {
                Input(link, { link = it.take(LINK_MAX) }, t("settings.business.items.linkHint"), keyboard = KeyboardType.Uri, label = t("settings.business.items.link"))
            }
            problem?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 4.dp)) }
            Row(Modifier.padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                Button(t("common.save"), Modifier.weight(1f), enabled = !saving && uploading == 0 && cleanName.isNotEmpty(), busy = saving) { save() }
            }
            if (item != null) Button(t("settings.business.items.delete"), Modifier.fillMaxWidth(), ButtonKind.Danger, icon = Lucide.trash2) {
                close()
                Confirm.show(t("settings.business.items.deleteTitle"), t("settings.business.items.deleteBody"), t("common.delete"), danger = true) {
                    val before = Biz.items
                    Biz.items = before.filter { it.optString("id") != item.optString("id") }
                    repo.scope.launch {
                        val res = repo.action("removeCatalogueItem", JSONArray().put(item.optString("id")).toString())
                        if (!ok(res)) { Toasts.show(failText(res)); Biz.items = before } else Toasts.show(t("settings.business.items.removed"))
                    }
                }
            }
        }
    }
}

private fun currencySheet(current: String, onPick: (String) -> Unit) {
    Sheets.show(t("settings.business.items.currency")) { close ->
        val c = P.colors
        Card(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp)) {
            Column {
                CURRENCIES.forEachIndexed { i, code ->
                    if (i > 0) Divider(start = 16.dp)
                    Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { onPick(code); close() }.padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                        app.parley.android.ui.components.CurrencyFlag(code, 30.dp)
                        Column(Modifier.weight(1f)) {
                            Txt(code, P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium)
                            Txt(runCatching { java.util.Currency.getInstance(code).getDisplayName(Fmt.javaLocale) }.getOrDefault(code), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                        }
                        if (code == current) Icon(Lucide.check, c.foreground, size = 18.dp, stroke = 2.4f)
                    }
                }
            }
        }
    }
}
