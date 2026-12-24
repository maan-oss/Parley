package app.parley.android.ui.chats

import app.parley.android.ui.components.hinted
import app.parley.android.ui.components.press
import androidx.compose.foundation.layout.widthIn
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.PickMark
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

private const val MAX_FOLDERS = 20
private const val MAX_FOLDER_CHATS = 200
private const val FOLDER_NAME_MAX = 25

/** A section's name over its card in a sheet (SectionLabel, set in by the card's edge). */
@Composable
private fun SheetLabel(text: String) {
    Txt(text, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 4.dp))
}

/** The foot of a sheet: Cancel, then the action. */
@Composable
private fun SheetFoot(action: String, enabled: Boolean = true, busy: Boolean = false, onCancel: () -> Unit, onAction: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { onCancel() }
        Button(action, Modifier.weight(1f), ButtonKind.Metal, enabled = enabled, busy = busy) { onAction() }
    }
}

/** The person's lists as the server keeps them, names opened: read, changed, saved back with each name sealed. */
private suspend fun readFolders(): JSONArray = try { JSONArray(ParleyApp.instance.repo.engine.ownList("folders")) } catch (e: Exception) { JSONArray() }

private suspend fun saveFolders(list: JSONArray): Boolean = try {
    ParleyApp.instance.repo.engine.setOwnList("folders", list.toString())
    FolderEditor.saved++
    true
} catch (e: Exception) {
    Toasts.show(t("errors.network"))
    false
}

/**
 * folders.tsx: making or changing a list (its name, the chats it takes in by itself and leaves out, the chats picked for it),
 * deleting one, and which lists a chat is in.
 */
object FolderEditor {
    /** Counts each save of the folders, so a list of them reads them again. */
    var saved by androidx.compose.runtime.mutableIntStateOf(0)

    /** `over`: opened from another drawer (Plus's folders), over it; saved or not, that one comes back. */
    fun open(id: String?, name: String, chatIds: Set<String>, rules: JSONObject?, over: Boolean = false) {
        val spec = app.parley.android.ui.components.SheetSpec(if (id != null) t("chats.folders.edit") else t("chats.folders.new")) { close -> FolderForm(id, name, chatIds, rules, close) }
        if (over) Sheets.push(spec) else Sheets.show(spec)
    }

    fun addTo(chatId: String) {
        Sheets.show(t("chats.folders.addTo")) { close -> AddToFolderForm(chatId, close) }
    }

    @Composable
    private fun FolderForm(id: String?, startName: String, startIds: Set<String>, startRules: JSONObject?, close: () -> Unit) {
        val c = P.colors
        val repo = ParleyApp.instance.repo
        val scope = rememberCoroutineScope()
        val all by repo.chats.collectAsStateWithLifecycle()
        var name by remember { mutableStateOf(startName) }
        var picked by remember { mutableStateOf(startIds.toList()) }
        var rules by remember { mutableStateOf(listOf("groups", "direct", "unread", "excludeMuted", "excludeRead").filter { startRules?.optBoolean(it) == true }.toSet()) }
        val folders by produceState<JSONArray?>(null) { value = readFolders() }
        val chats = remember(all) { all.filter { !it.locked && !it.exited }.sortedBy { it.name.lowercase() } }
        // Parley Plus: a theme, an alert tone and a ringtone for every chat in the folder (folders.tsx FolderLook).
        var look by remember { mutableStateOf<Map<String, String>?>(if (id == null) emptyMap() else null) }
        LaunchedEffect(folders) {
            val list = folders ?: return@LaunchedEffect
            if (look != null) return@LaunchedEffect
            val f = (0 until list.length()).map { list.getJSONObject(it) }.firstOrNull { it.optString("id") == id }
            look = listOf("wallpaper", "tone", "ringtone").mapNotNull { k -> f?.optString(k)?.takeIf { it.isNotEmpty() }?.let { k to it } }.toMap()
        }
        val member = remember { app.parley.android.ui.settings.hasPlus() }
        val clean = name.trim()
        val full = id == null && (folders?.length() ?: 0) >= MAX_FOLDERS
        val valid = clean.isNotEmpty() && !full && folders != null
        fun save() {
            if (!valid) return
            val list = folders!!
            val out = JSONArray()
            val item = { base: JSONObject ->
                base.put("name", clean).put("chatIds", JSONArray(picked))
                if (rules.isNotEmpty()) base.put("rules", JSONObject().apply { rules.forEach { put(it, true) } }) else base.remove("rules")
                look?.let { l -> for (k in listOf("wallpaper", "tone", "ringtone")) { val v = l[k]; if (v != null) base.put(k, v) else base.remove(k) } }
                base.remove("nameCipher")
                base
            }
            var replaced = false
            for (i in 0 until list.length()) {
                val f = list.getJSONObject(i)
                if (id != null && f.optString("id") == id) { out.put(item(JSONObject(f.toString()))); replaced = true } else out.put(f)
            }
            if (!replaced) out.put(item(JSONObject().put("id", java.util.UUID.randomUUID().toString())))
            scope.launch { if (saveFolders(out)) close() }
        }
        Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(24.dp)) {
            app.parley.android.ui.auth.FloatField(name, { name = it.take(FOLDER_NAME_MAX) }, t("chats.folders.name"), Modifier.padding(top = 6.dp), ime = androidx.compose.ui.text.input.ImeAction.Done, onDone = { save() })
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                SheetLabel(t("chats.folders.auto"))
                Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                    listOf("groups", "direct", "unread").forEachIndexed { i, k -> RuleRow(t("chats.folders.rule.$k"), k in rules, i > 0) { on -> rules = if (on) rules + k else rules - k } }
                }
            }
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                SheetLabel(t("chats.folders.leaveOut"))
                Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                    listOf("excludeMuted", "excludeRead").forEachIndexed { i, k -> RuleRow(t("chats.folders.rule.$k"), k in rules, i > 0) { on -> rules = if (on) rules + k else rules - k } }
                }
            }
            if (member) look?.let { l -> FolderLook(l) { k, v -> look = if (v == null || v == "default") l - k else l + (k to v) } }
            FolderChats(chats, picked, startOpen = id == null) { cid -> picked = if (cid in picked) picked - cid else if (picked.size >= MAX_FOLDER_CHATS) picked else picked + cid }
            if (full) Txt(t("chats.folders.limit"), P.type.footnote, color = c.danger, modifier = Modifier.padding(horizontal = 4.dp))
            if (id != null) Button(t("chats.folders.delete"), Modifier.fillMaxWidth(), ButtonKind.Danger, icon = Lucide.trash2) {
                close()
                Confirm.show(t("chats.folders.deleteTitle"), t("chats.folders.deleteBody"), t("chats.folders.deleteAction"), danger = true) {
                    scope.launch {
                        val list = readFolders()
                        val out = JSONArray()
                        for (i in 0 until list.length()) list.getJSONObject(i).let { if (it.optString("id") != id) out.put(it) }
                        saveFolders(out)
                    }
                }
            }
            SheetFoot(t("common.save"), enabled = valid, onCancel = close, onAction = { save() })
        }
    }

    /** "Parley Plus" and its three rows: Theme, Alert tone, Ringtone, each with what it is set to; each opens its picker over the form. */
    @Composable
    private fun FolderLook(look: Map<String, String>, onSet: (String, String?) -> Unit) {
        val c = P.colors
        val none = t("settings.plus.listDefault")
        val settings by ParleyApp.instance.repo.settings.collectAsStateWithLifecycle()
        val rows = listOf(
            Triple("wallpaper", Lucide.wallpaper, t("settings.plus.listTheme")) to (look["wallpaper"]?.let { app.parley.android.ui.thread.Wallpapers.name(it) } ?: none),
            Triple("tone", Lucide.bellRing, t("info.notify.tone")) to (look["tone"]?.let { if (it == "silent") t("info.notify.silent") else t("settings.tone.$it") } ?: none),
            Triple("ringtone", Lucide.phoneIncoming, t("settings.ringtone.title")) to (look["ringtone"]?.let { app.parley.android.ui.settings.ringtoneName(it) } ?: none),
        )
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(Modifier.padding(horizontal = 4.dp).heightIn(min = 32.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Icon(Lucide.gem, c.foreground, size = 20.dp, stroke = 2.2f)
                Txt(t("settings.plus.title"), P.type.headline.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
            }
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                rows.forEachIndexed { i, (row, value) ->
                    val (k, icon, title) = row
                    if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    Row(
                        Modifier.fillMaxWidth().heightIn(min = 52.dp).press(scaleTo = 0.99f) {
                            when (k) {
                                "wallpaper" -> app.parley.android.ui.thread.Wallpapers.pick(look["wallpaper"] ?: "default") { v -> onSet("wallpaper", v) }
                                "tone" -> toneOver(look["tone"] ?: "default", settings.optString("tone", "glass")) { v -> onSet("tone", v) }
                                else -> Sheets.push(t("settings.ringtone.title")) { _ ->
                                    app.parley.android.ui.settings.RingtoneWall(look["ringtone"] ?: "default", plus = true, onLocked = {}, defaultLabel = t("info.notify.default", "name" to app.parley.android.ui.settings.ringtoneName(settings.optString("ringtone", "classic")))) { v -> onSet("ringtone", v) }
                                }
                            }
                        }.padding(horizontal = 16.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Icon(icon, c.foreground, size = 19.dp, stroke = 1.8f)
                        Txt(title, P.type.body.copy(fontSize = 15.sp), modifier = Modifier.weight(1f))
                        Txt(value, P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.widthIn(max = 150.dp))
                        Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.6f), size = 17.dp)
                    }
                }
            }
        }
    }

    /** The alert tone for the folder's chats: follow the app's, one of the tones, or none; over the form. */
    private fun toneOver(current: String, appTone: String, onPick: (String) -> Unit) = Sheets.push(t("info.notify.tone")) { close ->
        val name = { k: String -> t("settings.tone.$k") }
        val choices = buildList {
            add(Triple("default", t("info.notify.default", "name" to name(appTone)), null as String?))
            listOf("glass", "pop", "chime", "drop").forEach { add(Triple(it, name(it), t("settings.tone.${it}Hint") as String?)) }
            add(Triple("silent", t("info.notify.silent"), null as String?))
        }
        var now by remember { mutableStateOf(current) }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp)) {
            app.parley.android.ui.components.RadioCard(choices, now) { v ->
                now = v
                onPick(v)
                app.parley.android.ui.settings.Tones.play(if (v == "default") appTone else v)
            }
        }
    }

    @Composable
    private fun RuleRow(label: String, on: Boolean, line: Boolean, onChange: (Boolean) -> Unit) {
        val c = P.colors
        if (line) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
        Row(
            Modifier.fillMaxWidth().heightIn(min = 52.dp).clickable(interactionSource = null, indication = null) { onChange(!on) }.padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Txt(label, P.type.body.copy(fontSize = 15.sp), modifier = Modifier.weight(1f))
            app.parley.android.ui.settings.Toggle(on)
        }
    }

    /** The chats picked by hand, each with a way out, and under them a search over the chats to add more. */
    @Composable
    private fun FolderChats(chats: List<uniffi.parley_core.ChatRow>, picked: List<String>, startOpen: Boolean, onToggle: (String) -> Unit) {
        val c = P.colors
        var adding by remember { mutableStateOf(startOpen && picked.isEmpty() && chats.isNotEmpty()) }
        var query by remember { mutableStateOf("") }
        val byId = chats.associateBy { it.id }
        val inFolder = picked.mapNotNull { byId[it] }
        val q = query.trim().lowercase()
        val found = chats.filter { it.id !in picked && (q.isEmpty() || it.name.lowercase().contains(q)) }.take(40)
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            SheetLabel(t("chats.folders.chats"))
            if (chats.isEmpty()) return@Column Txt(t("chats.folders.noChats"), P.type.subhead, color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            if (inFolder.isNotEmpty()) Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                inFolder.forEachIndexed { i, chat ->
                    if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    Row(Modifier.fillMaxWidth().heightIn(min = 58.dp).padding(horizontal = 14.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Avatar(chat.name, chat.hue, chat.photo, 38.dp)
                        Txt(chat.name, P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                        Box(Modifier.size(28.dp).clip(CircleShape).background(c.danger).clickable(interactionSource = null, indication = null) { onToggle(chat.id) }, contentAlignment = Alignment.Center) {
                            Icon(Lucide.minus, Color.White, size = 15.dp, stroke = 3f)
                        }
                    }
                }
            }
            AnimatedContent(adding, transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "adding") { open ->
                if (open) Column(Modifier.padding(top = 4.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    SearchBar(query, { query = it }, t("chats.favorites.search"))
                    Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                        found.forEachIndexed { i, chat ->
                            if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                            Row(
                                Modifier.fillMaxWidth().heightIn(min = 58.dp).clickable(interactionSource = null, indication = null) { onToggle(chat.id) }.padding(horizontal = 14.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                Avatar(chat.name, chat.hue, chat.photo, 38.dp)
                                Txt(chat.name, P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                                Box(Modifier.size(28.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.plus, c.metalText, size = 15.dp, stroke = 2.4f) }
                            }
                        }
                        if (found.isEmpty()) Txt(t("chats.favorites.noMatch"), P.type.subhead.copy(fontSize = 13.5.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 20.dp))
                    }
                    Button(t("common.done"), Modifier.fillMaxWidth(), ButtonKind.Glass) { adding = false; query = "" }
                } else Row(
                    Modifier.fillMaxWidth().heightIn(min = 54.dp).glass(c, RoundedCornerShape(20.dp)).clickable(enabled = picked.size < MAX_FOLDER_CHATS, interactionSource = null, indication = null) { adding = true }.padding(horizontal = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(Modifier.size(32.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.plus, c.metalText, size = 16.dp, stroke = 2.3f) }
                    Txt(t("chats.favorites.addMore"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium)
                }
            }
        }
    }

    @Composable
    private fun AddToFolderForm(chatId: String, close: () -> Unit) {
        val c = P.colors
        val scope = rememberCoroutineScope()
        val folders by produceState<JSONArray?>(null) { value = readFolders() }
        var picked by remember { mutableStateOf<Set<String>?>(null) }
        LaunchedEffect(folders) {
            val f = folders ?: return@LaunchedEffect
            if (picked == null) picked = (0 until f.length()).map { f.getJSONObject(it) }.filter { o -> o.optJSONArray("chatIds")?.let { a -> (0 until a.length()).any { a.optString(it) == chatId } } == true }.map { it.optString("id") }.toSet()
        }
        val list = folders ?: return
        val on = picked ?: return
        Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (list.length() == 0) {
                Column(Modifier.padding(horizontal = 4.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Txt(t("chats.folders.addToNone"), P.type.subhead.copy(lineHeight = 22.75.sp), color = c.mutedForeground)
                    Button(t("chats.folders.new"), kind = ButtonKind.Glass, small = true) { close(); open(null, "", emptySet(), null) }
                }
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    for (i in 0 until list.length()) {
                        val f = list.getJSONObject(i)
                        val fid = f.optString("id")
                        val has = fid in on
                        Row(
                            Modifier.fillMaxWidth().glass(c, RoundedCornerShape(18.dp)).clickable(interactionSource = null, indication = null) { picked = if (has) on - fid else on + fid }.padding(horizontal = 16.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Txt(f.optString("name"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                            PickMark(has, 24.dp)
                        }
                    }
                }
                Txt(t("chats.folders.new"), P.type.subhead, weight = FontWeight.Medium, modifier = Modifier.padding(horizontal = 4.dp).clickable(interactionSource = null, indication = null) { close(); open(null, "", emptySet(), null) })
            }
            SheetFoot(t("common.save"), enabled = list.length() > 0, onCancel = close, onAction = {
                val out = JSONArray()
                var changed = false
                for (i in 0 until list.length()) {
                    val f = JSONObject(list.getJSONObject(i).toString())
                    val ids = f.optJSONArray("chatIds")?.let { a -> (0 until a.length()).map { a.optString(it) } } ?: emptyList()
                    val want = f.optString("id") in on
                    if ((chatId in ids) != want) {
                        changed = true
                        f.put("chatIds", JSONArray(if (want) ids + chatId else ids - chatId))
                    }
                    f.remove("nameCipher")
                    out.put(f)
                }
                scope.launch {
                    if (!changed) return@launch close()
                    if (saveFolders(out)) { Toasts.show(t("chats.folders.saved")); close() }
                }
            })
        }
    }
}

/** Report a bug (chat-sheets.tsx FeedbackSheet): what happened, what goes with it, Cancel and Send; then a thank-you. */
object FeedbackSheet {
    fun open() = Sheets.show(t("chats.feedback.title")) { close -> Form(close) }

    @Composable
    private fun Form(close: () -> Unit) {
        val c = P.colors
        val scope = rememberCoroutineScope()
        var text by remember { mutableStateOf("") }
        var phase by remember { mutableStateOf("write") }
        var problem by remember { mutableStateOf<String?>(null) }
        AnimatedContent(phase == "sent", transitionSpec = { fadeIn() togetherWith fadeOut() }, label = "feedback") { sent ->
            if (sent) Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Box(Modifier.size(56.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.check, c.metalText, size = 26.dp, stroke = 2.4f) }
                Txt(t("chats.feedback.thanksTitle"), P.type.headline.copy(fontSize = 17.sp), align = TextAlign.Center)
                Button(t("common.done"), Modifier.fillMaxWidth(), ButtonKind.Glass) { close() }
            } else Column(Modifier.padding(start = 12.dp, end = 12.dp, top = 2.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                val shape = RoundedCornerShape(24.dp)
                Box(Modifier.fillMaxWidth().heightIn(min = 224.dp).clip(shape).background(c.field).border(1.dp, if (problem == "chats.feedback.tooShort") c.danger else c.glassLine, shape).padding(horizontal = 16.dp, vertical = 14.dp)) {
                    val hint = app.parley.android.ui.components.rememberHint()
                    if (text.isEmpty()) hint.Show { Txt(t("chats.feedback.placeholder"), P.type.body.copy(fontSize = 15.5.sp, lineHeight = 25.sp), color = c.mutedForeground) }
                    BasicTextField(text, { text = it.take(4000); problem = null }, textStyle = P.type.body.copy(fontSize = 15.5.sp, lineHeight = 25.sp, color = c.foreground), cursorBrush = SolidColor(c.foreground), modifier = Modifier.hinted(hint).fillMaxWidth().heightIn(min = 196.dp))
                }
                Row(Modifier.padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                    Icon(Lucide.lock, c.mutedForeground, size = 14.dp, stroke = 2f)
                    Txt(t("chats.feedback.note"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground)
                }
                problem?.let { Txt(t(it), P.type.footnote, color = c.danger, modifier = Modifier.padding(horizontal = 4.dp)) }
                SheetFoot(t("chats.feedback.send"), busy = phase == "sending", onCancel = close, onAction = {
                    if (text.trim().length < 4) { problem = "chats.feedback.tooShort"; return@SheetFoot }
                    phase = "sending"
                    scope.launch {
                        val res = try {
                            val conf = ParleyApp.instance.resources.displayMetrics
                            JSONObject(ParleyApp.instance.repo.engine.callAction("sendFeedback", JSONArray().put(JSONObject().put("text", text).put("category", JSONObject.NULL).put("where", "/chats").put("screen", "${(conf.widthPixels / conf.density).toInt()}x${(conf.heightPixels / conf.density).toInt()}")).toString()))
                        } catch (e: Exception) { null }
                        if (res?.optBoolean("ok") == true) phase = "sent"
                        else {
                            phase = "write"
                            problem = when (res?.optString("reason")) { "limit" -> "chats.feedback.limit"; "invalid" -> "chats.feedback.tooShort"; else -> "errors.network" }
                        }
                    }
                })
            }
        }
    }
}

/** Invite someone (invite.tsx InviteSheet): your own link, with Copy, and the apps to send it through. */
object InviteSheet {
    /** `title` and `message` for an invite to someone in particular (an imported chat's person, imports.tsx ContinueBar). */
    fun open(title: String = t("settings.invite.title"), message: ((String) -> String)? = null) = Sheets.show(title) { _ -> Body(message) }

    @Composable
    private fun Body(custom: ((String) -> String)? = null) {
        val c = P.colors
        val context = androidx.compose.ui.platform.LocalContext.current
        val url by produceState<String?>(null) {
            value = try {
                val res = JSONObject(ParleyApp.instance.repo.engine.callAction("myContactLink", "[false]"))
                res.optString("token").ifEmpty { res.optJSONObject("data")?.optString("token") }?.takeIf { it.isNotEmpty() }?.let { "${app.parley.android.BuildConfig.SERVER}/add/$it" }
            } catch (e: Exception) { null }
        }
        val message = custom ?: { u: String -> t("settings.invite.text", "url" to u) }
        fun copy(text: String, note: String) {
            val cb = context.getSystemService(android.content.Context.CLIPBOARD_SERVICE) as android.content.ClipboardManager
            cb.setPrimaryClip(android.content.ClipData.newPlainText(t("settings.plus.iconDefault"), text))
            Toasts.show(note)
        }
        fun openUri(uri: String) = try { context.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(uri)).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) { }
        Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
            Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).border(1.dp, c.foreground.copy(alpha = 0.12f), RoundedCornerShape(18.dp)).padding(start = 16.dp, end = 6.dp, top = 6.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Txt(url?.removePrefix("https://")?.removePrefix("http://") ?: t("common.loading"), P.type.body.copy(fontSize = 15.sp), color = if (url != null) c.foreground else c.mutedForeground, maxLines = 1, modifier = Modifier.weight(1f))
                Row(
                    Modifier.height(40.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)).clickable(enabled = url != null, interactionSource = null, indication = null) { url?.let { copy(it, t("settings.qr.copied")) } }.padding(horizontal = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(Lucide.copy, c.foreground, size = 15.dp, stroke = 2f)
                    Txt(t("settings.qr.copyLink"), P.type.subhead, weight = FontWeight.SemiBold)
                }
            }
            val targets = listOf(
                Triple("WhatsApp", Color(0xFF25D366)) { m: String, _: String -> openUri("https://wa.me/?text=${android.net.Uri.encode(m)}") },
                Triple("Instagram", Color(0xFFE91E63)) { m: String, _: String -> copy(m, t("settings.invite.pasteHint")); openUri("https://www.instagram.com/direct/inbox/") },
                Triple("Telegram", Color(0xFF2AABEE)) { m: String, u: String -> openUri("https://t.me/share/url?url=${android.net.Uri.encode(u)}&text=${android.net.Uri.encode(m.replace(u, "").trim())}") },
                Triple(t("settings.invite.sms"), Color(0xFF34C759)) { m: String, _: String -> openUri("sms:?&body=${android.net.Uri.encode(m)}") },
                Triple(t("settings.invite.email"), c.foreground) { m: String, _: String -> openUri("mailto:?body=${android.net.Uri.encode(m)}") },
                Triple(t("common.more"), c.foreground.copy(alpha = 0.08f)) { m: String, u: String ->
                    context.startActivity(android.content.Intent.createChooser(android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, m), null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
                },
            )
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                targets.chunked(3).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        row.forEachIndexed { i, (label, tile, run) ->
                            Column(Modifier.weight(1f).clickable(enabled = url != null, interactionSource = null, indication = null) { url?.let { run(message(it), it) } }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Box(Modifier.size(62.dp).clip(RoundedCornerShape(19.dp)).background(if (label == "Instagram") androidx.compose.ui.graphics.Brush.linearGradient(listOf(Color(0xFFF9A825), Color(0xFFE91E63), Color(0xFF7B1FA2))) else androidx.compose.ui.graphics.SolidColor(tile)), contentAlignment = Alignment.Center) {
                                    when (label) {
                                        "WhatsApp" -> Box {
                                            Icon(app.parley.android.ui.icons.Glyphs.whatsappBubble, Color.White, size = 30.dp, filled = true, stroke = 0.01f)
                                            Icon(app.parley.android.ui.icons.Glyphs.whatsappPhone, Color(0xFF25D366), size = 30.dp, filled = true, stroke = 0.01f)
                                        }
                                        "Instagram" -> Icon(app.parley.android.ui.icons.Glyphs.instagram, Color.White, size = 28.dp, stroke = 1.9f)
                                        "Telegram" -> Icon(app.parley.android.ui.icons.Glyphs.telegram, Color.White, size = 30.dp, filled = true, stroke = 0.01f)
                                        t("settings.invite.sms") -> Icon(Lucide.messageSquareText, Color.White, size = 27.dp, stroke = 2f)
                                        t("settings.invite.email") -> Icon(Lucide.mail, c.background, size = 27.dp, stroke = 2f)
                                        else -> Icon(Lucide.share2, c.foreground, size = 25.dp, stroke = 2f)
                                    }
                                }
                                Txt(label, P.type.caption.copy(fontSize = 12.5.sp), weight = FontWeight.Medium, maxLines = 1, align = TextAlign.Center)
                            }
                        }
                    }
                }
            }
        }
    }
}

/** Edit favourites (favorites.tsx): the people and groups in Favourites, each with a way out, and a search to add more. */
object EditFavorites {
    fun open() = Sheets.show(t("chats.favorites.edit")) { close -> Body(close) }

    @Composable
    private fun Body(close: () -> Unit) {
        val c = P.colors
        val repo = ParleyApp.instance.repo
        val scope = rememberCoroutineScope()
        val all by repo.chats.collectAsStateWithLifecycle()
        val chats = all.filter { !it.locked && !it.exited && it.screen.isEmpty() }.sortedBy { it.name.lowercase() }
        var query by remember { mutableStateOf("") }
        val fav = chats.filter { it.favorite }
        val q = query.trim().lowercase()
        val found = chats.filter { !it.favorite && (q.isEmpty() || it.name.lowercase().contains(q)) }.take(40)
        fun set(chat: uniffi.parley_core.ChatRow, on: Boolean) = scope.launch { try { repo.engine.setFavorite(chat.id, on) } catch (e: Exception) { Toasts.show(t("errors.network")) } }
        Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (fav.isNotEmpty()) Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                fav.forEachIndexed { i, chat ->
                    if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    Row(Modifier.fillMaxWidth().heightIn(min = 58.dp).padding(horizontal = 14.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Avatar(chat.name, chat.hue, chat.photo, 38.dp)
                        Txt(chat.name, P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                        Box(Modifier.size(28.dp).clip(CircleShape).background(c.danger).clickable(interactionSource = null, indication = null) { set(chat, false) }, contentAlignment = Alignment.Center) { Icon(Lucide.minus, Color.White, size = 15.dp, stroke = 3f) }
                    }
                }
            }
            SearchBar(query, { query = it }, t("chats.favorites.search"))
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                found.forEachIndexed { i, chat ->
                    if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    Row(Modifier.fillMaxWidth().heightIn(min = 58.dp).clickable(interactionSource = null, indication = null) { set(chat, true) }.padding(horizontal = 14.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Avatar(chat.name, chat.hue, chat.photo, 38.dp)
                        Txt(chat.name, P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                        Box(Modifier.size(28.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.plus, c.metalText, size = 15.dp, stroke = 2.4f) }
                    }
                }
                if (found.isEmpty()) Txt(t("chats.favorites.noMatch"), P.type.subhead.copy(fontSize = 13.5.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 20.dp))
            }
            Button(t("common.done"), Modifier.fillMaxWidth(), ButtonKind.Glass) { close() }
        }
    }
}
