package app.parley.android.ui.chats

import app.parley.android.ui.components.morphBig
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Card
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.EmptyState
import app.parley.android.ui.components.GroupTitle
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.PickMark
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.settings.Group
import app.parley.android.ui.settings.SettingRow
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.MessageRow

/**
 * Broadcast lists (broadcast.tsx, broadcast-list.tsx). One message goes to each person on the list as a normal message in their
 * own chat with you, so nobody sees who else got it, and replies come back to that chat. The list and its thread are yours
 * alone; its name is sealed for your own devices. The engine seals what is sent to everyone on the list and the server delivers
 * each copy (commitBroadcastMessage).
 */
object Broadcasts {
    const val MAX = 256
    const val NAME_MAX = 60
    /** What a list can send (lib/groups.ts BROADCAST_KINDS): words, photos (one or an album) and voice messages. */
    val KINDS = setOf("text", "image", "album", "voice")

    fun isList(id: String) = id.startsWith("bl_")

    // On a worker: an engine call's answer must not come back inside the engine's own callback (it would wait on itself).
    suspend fun all(): List<JSONObject> = withContext(Dispatchers.IO) {
        runCatching { JSONArray(ParleyApp.instance.repo.engine.ownList("broadcasts")) }.getOrNull()
            ?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList()
    }

    suspend fun of(id: String): JSONObject? = all().firstOrNull { it.optString("id") == id }

    fun recipients(list: JSONObject): List<String> = list.optJSONArray("recipients")?.let { a -> (0 until a.length()).map { a.optString(it) } } ?: emptyList()

    /** "3 recipients" */
    fun recipientsLabel(count: Int) = t("groups.broadcast.recipients", "count" to count)

    /** "Ana, Ben, Cleo and 2 more": the first names of the people on the list. */
    fun namesOf(list: JSONObject, max: Int = 4): String {
        val repo = ParleyApp.instance.repo
        val names = recipients(list).mapNotNull { repo.person(it)?.name?.substringBefore(' ')?.takeIf { n -> n.isNotBlank() } }
        if (names.isEmpty()) return recipientsLabel(recipients(list).size)
        val sep = t("groups.broadcast.separator")
        return if (names.size > max) t("groups.broadcast.namesMore", "names" to names.take(max).joinToString(sep), "count" to names.size - max) else names.joinToString(sep)
    }

    /** lib/groups.ts broadcastTicks: the lowest of where each person's copy has got to. */
    fun ticksOf(m: MessageRow): String {
        if (!m.mine || m.ticks == "sending" || m.ticks == "failed") return m.ticks
        val copies = runCatching { JSONArray(ParleyApp.instance.repo.engine.broadcastCopies(m.id)) }.getOrNull() ?: return m.ticks
        if (copies.length() == 0) return m.ticks
        val order = listOf("sending", "sent", "delivered", "read")
        var lowest = order.lastIndex
        for (i in 0 until copies.length()) {
            val at = order.indexOf(copies.optJSONObject(i)?.optString("ticks").orEmpty())
            lowest = minOf(lowest, if (at < 0) 1 else at)
        }
        return order[lowest]
    }

    /** Saves a list (a new one, a new name, or new people), sealed on this phone; tells the person if it couldn't be. */
    fun save(list: JSONObject, done: () -> Unit = {}) {
        val repo = ParleyApp.instance.repo
        repo.scope.launch {
            try {
                repo.engine.setBroadcast(list.toString())
                withContext(Dispatchers.Main) { done() }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) { Toasts.show(errorWords(e)) }
            }
        }
    }

    /** Edit recipients, Rename list and Delete broadcast list: the list's own actions, from its thread and its info. */
    fun rename(list: JSONObject) = textSheet(t("groups.broadcast.listName"), list.optString("name"), NAME_MAX) { name ->
        save(JSONObject(list.toString()).put("name", name))
    }

    fun editRecipients(list: JSONObject) {
        Sheets.show(t("groups.broadcast.editRecipients")) { close ->
            var picked by remember { mutableStateOf(recipients(list)) }
            val people = rememberCandidates(recipients(list))
            val changed = picked.toSet() != recipients(list).toSet()
            Column(Modifier.fillMaxWidth().heightIn(min = 360.dp, max = 560.dp).padding(horizontal = 16.dp)) {
                RecipientPicker(people, picked, Modifier.weight(1f, fill = false)) { picked = it }
            }
            Row(
                Modifier.fillMaxWidth().drawTopRule().padding(horizontal = 20.dp, vertical = 12.dp).navigationBarsPadding(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Txt(t("groups.broadcast.countOf", "count" to picked.size, "max" to MAX), P.type.footnote.copy(fontSize = 13.5.sp), color = P.colors.mutedForeground, modifier = Modifier.weight(1f))
                Button(t("common.save"), enabled = changed && picked.isNotEmpty()) {
                    save(JSONObject(list.toString()).put("recipients", JSONArray(picked))) { Toasts.show(t("groups.broadcast.updated")) }
                    close()
                }
            }
        }
    }

    fun delete(list: JSONObject, nav: Navigator?) {
        Confirm.show(t("groups.broadcast.deleteTitle", "name" to list.optString("name")), t("groups.broadcast.deleteBody"), t("groups.broadcast.deleteList"), danger = true) {
            val repo = ParleyApp.instance.repo
            repo.scope.launch {
                try {
                    repo.engine.removeBroadcast(list.optString("id"))
                    withContext(Dispatchers.Main) {
                        Toasts.show(t("groups.broadcast.deleted"))
                        nav?.let { n -> while (n.stack.lastOrNull().let { it is Route.Thread && it.chatId == list.optString("id") || it is Route.BroadcastInfo }) n.pop() }
                    }
                } catch (e: Exception) {
                    withContext(Dispatchers.Main) { Toasts.show(errorWords(e)) }
                }
            }
        }
    }

    /** The list's ⋯ menu in its thread (broadcast.tsx headerItems). */
    fun menu(nav: Navigator, list: JSONObject, anchor: androidx.compose.ui.geometry.Rect) {
        Menus.show(MenuSpec(listOf(
            MenuItem("info", t("groups.broadcast.info"), Lucide.info) { nav.push(Route.BroadcastInfo(list.optString("id"))) },
            MenuItem("recipients", t("groups.broadcast.editRecipients"), Lucide.userPlus) { editRecipients(list) },
            MenuItem("name", t("groups.broadcast.rename"), Lucide.pencil) { rename(list) },
            MenuItem("delete", t("groups.broadcast.delete"), Lucide.trash2, danger = true, divider = true) { delete(list, nav) },
        ), anchor = anchor))
    }

    /** "Message info" for a message sent to a list: who has read it, who has it, and who it hasn't reached yet, from their copies. */
    fun info(m: MessageRow, list: JSONObject) {
        Sheets.show(t("thread.msg.info")) { _ ->
            val c = P.colors
            val repo = ParleyApp.instance.repo
            val copies = remember(m.id) { runCatching { JSONArray(repo.engine.broadcastCopies(m.id)) }.getOrNull()?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList() }
            Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Box(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(topStart = 18.dp, topEnd = 4.dp, bottomStart = 18.dp, bottomEnd = 18.dp)).padding(horizontal = 14.dp, vertical = 10.dp)) {
                    Txt(app.parley.android.ui.chats.previewText(m.kind, m.body, m.metaJson), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp), color = c.foreground.copy(alpha = 0.9f), maxLines = 3)
                }
                if (m.ticks == "sending" || copies.isEmpty()) {
                    Txt(t("groups.broadcast.sendingToList", "recipients" to recipientsLabel(recipients(list).size)), P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground)
                } else {
                    val groups = listOf(
                        Triple(t("groups.broadcast.readBy"), "read", copies.filter { it.optString("ticks") == "read" }),
                        Triple(t("groups.broadcast.deliveredTo"), "delivered", copies.filter { it.optString("ticks") == "delivered" }),
                        Triple(t("groups.broadcast.notDelivered"), "sent", copies.filter { it.optString("ticks").let { k -> k == "sent" || k == "sending" } }),
                    ).filter { it.third.isNotEmpty() }
                    groups.forEach { (title, tone, rows) ->
                        Column {
                            Row(Modifier.padding(start = 4.dp, end = 4.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Icon(if (tone == "sent") Lucide.check else Lucide.checkCheck, if (tone == "read") c.read else c.mutedForeground, size = 14.dp, stroke = 2f)
                                Txt(t("groups.broadcast.groupCount", "title" to title, "count" to rows.size), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
                            }
                            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                                rows.forEachIndexed { i, row ->
                                    if (i > 0) app.parley.android.ui.components.Divider()
                                    val u = repo.person(row.optString("userId"))
                                    val at = when (tone) { "read" -> row.optLong("readAt"); "delivered" -> row.optLong("deliveredAt"); else -> 0L }
                                    Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                        Avatar(u?.name ?: "?", u?.hue ?: 0, u?.photo ?: "", 34.dp)
                                        Txt(u?.name ?: t("common.someone"), P.type.bodyMedium.copy(fontSize = 14.5.sp), maxLines = 1, modifier = Modifier.weight(1f))
                                        if (at > 0) Txt(t("groups.broadcast.at", "day" to Fmt.dayLabel(at), "time" to Fmt.clock(at)), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

/** A thin rule along the top (the foot bars: border-t foreground 8%). */
@Composable
private fun Modifier.drawTopRule(): Modifier {
    val rule = P.colors.foreground.copy(alpha = 0.08f)
    return this.drawBehind { drawLine(rule, androidx.compose.ui.geometry.Offset(0f, 0f), androidx.compose.ui.geometry.Offset(size.width, 0f), 1.dp.toPx()) }
}

/** An engine refusal in the person's words. */
private fun errorWords(e: Exception): String {
    val code = (e as? uniffi.parley_core.EngineException.Failed)?.code ?: return t("errors.network")
    return if (code == "network" || code.isBlank()) t("errors.network") else t("errors.$code", "count" to Broadcasts.MAX)
}

/** group-admin.tsx GroupTextSheet: one field, Cancel and Save. Save only once it has changed (and isn't empty). */
fun textSheet(title: String, initial: String, max: Int, onSave: (String) -> Unit) {
    Sheets.show(title) { close ->
        val c = P.colors
        var value by remember { mutableStateOf(androidx.compose.ui.text.input.TextFieldValue(initial, androidx.compose.ui.text.TextRange(initial.length))) }
        val clean = value.text.split(Regex("\\s+")).filter { it.isNotEmpty() }.joinToString(" ")
        val ok = clean.isNotEmpty() && clean != initial.trim()
        val focus = remember { FocusRequester() }
        LaunchedEffect(Unit) { runCatching { focus.requestFocus() } }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Row(Modifier.fillMaxWidth().height(56.dp).glass(c, RoundedCornerShape(16.dp)).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                BasicTextField(
                    value, { if (it.text.length <= max) value = it },
                    singleLine = true,
                    textStyle = P.type.body.copy(fontSize = 16.sp, color = c.foreground),
                    cursorBrush = SolidColor(c.foreground),
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                    keyboardActions = androidx.compose.foundation.text.KeyboardActions(onDone = { if (ok) { onSave(clean); close() } }),
                    modifier = Modifier.weight(1f).focusRequester(focus),
                )
                Txt("${max - value.text.length}", P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("common.cancel"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                Button(t("common.save"), Modifier.weight(1f), enabled = ok) { onSave(clean); close() }
            }
        }
    }
}

/** Who can go on a list: the account's contacts (the server's broadcastContacts), and anyone already on it, by name. */
@Composable
private fun rememberCandidates(keep: List<String>): List<uniffi.parley_core.Person>? {
    val repo = ParleyApp.instance.repo
    val people by produceState<List<uniffi.parley_core.Person>?>(null) {
        val ids = runCatching { repo.actionList("broadcastContacts", "[]") }.getOrNull()?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it)?.optString("id") } }
        // The server's list carries no pictures (a profile photo is sealed): each person is drawn as this phone knows them.
        val known = ids ?: knownPeople().map { it.id }
        value = (known + keep).distinct().mapNotNull { repo.person(it) }.filter { !it.isMe }.sortedBy { it.name.lowercase() }
    }
    return people
}

private fun knownPeople() = app.parley.android.ui.components.knownPeople()

/** Search, the people chosen as chips that take them off again, and everyone else to tick (RecipientPicker). */
@Composable
private fun RecipientPicker(people: List<uniffi.parley_core.Person>?, picked: List<String>, modifier: Modifier = Modifier, onChange: (List<String>) -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    var q by remember { mutableStateOf("") }
    val needle = q.trim().lowercase()
    val full = picked.size >= Broadcasts.MAX
    val shown = (people ?: emptyList()).filter { needle.isEmpty() || it.name.lowercase().contains(needle) || it.handle.lowercase().contains(needle) }
    val toggle = { id: String -> onChange(if (id in picked) picked - id else picked + id) }
    Column(modifier.fillMaxWidth()) {
        AnimatedVisibility(picked.isNotEmpty(), enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(start = 4.dp, end = 4.dp, top = 4.dp, bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                picked.forEach { id ->
                    val u = repo.person(id) ?: return@forEach
                    Column(
                        Modifier.width(58.dp).semantics { contentDescription = t("groups.broadcast.remove", "name" to u.name) }.press(scaleTo = 0.92f) { toggle(id) },
                        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Box {
                            Avatar(u.name, u.hue, u.photo, 48.dp)
                            Box(Modifier.align(Alignment.BottomEnd).offset(x = 2.dp, y = 2.dp).size(20.dp).clip(CircleShape).background(c.background).padding(2.dp).clip(CircleShape).background(c.foreground), contentAlignment = Alignment.Center) {
                                Icon(Lucide.x, c.background, size = 11.dp, stroke = 3f)
                            }
                        }
                        Txt(u.name.substringBefore(' '), P.type.caption.copy(fontSize = 11.5.sp), weight = FontWeight.Medium, maxLines = 1, align = TextAlign.Center)
                    }
                }
            }
        }
        SearchField(q, { q = it }, t("groups.broadcast.search"))
        LazyColumn(Modifier.fillMaxWidth().padding(top = 8.dp), contentPadding = PaddingValues(bottom = 8.dp)) {
            if (people == null) item(key = "loading") {
                app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Rows, 3)
            }
            items(shown, key = { it.id }) { u ->
                val on = u.id in picked
                val off = full && !on
                Row(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).press(scaleTo = 0.99f, enabled = !off) { toggle(u.id) }
                        .then(if (off) Modifier.graphicsAlpha(0.45f) else Modifier).padding(horizontal = 8.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Avatar(u.name, u.hue, u.photo, 44.dp)
                    Column(Modifier.weight(1f)) {
                        Txt(u.name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 20.sp), maxLines = 1)
                        Txt(u.about.ifBlank { "@" + u.handle }, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1)
                    }
                    PickMark(on, 24.dp)
                }
            }
            if (people != null && people.isNotEmpty() && shown.isEmpty()) item(key = "none") {
                Txt(t("groups.broadcast.noMatch", "query" to q.trim()), P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 24.dp))
            }
        }
    }
}

private fun Modifier.graphicsAlpha(a: Float) = this.graphicsLayer { alpha = a }

/** broadcast-list.tsx BroadcastAvatar: a megaphone on metal, the same everywhere a list shows. */
@Composable
fun BroadcastAvatar(size: Dp) {
    Box(Modifier.size(size).metal(P.colors, CircleShape), contentAlignment = Alignment.Center) {
        Icon(Lucide.megaphone, P.colors.metalText, size = size * 0.4f, stroke = 1.7f)
    }
}

/** The foot of a picking step: how many are picked, and Next (new-chat.tsx, broadcast.tsx). */
@Composable
internal fun PickFoot(text: String, enabled: Boolean, onNext: () -> Unit) {
    val c = P.colors
    Row(
        Modifier.fillMaxWidth().background(c.background.copy(alpha = 0.85f)).drawTopRule().navigationBarsPadding().padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Txt(text, P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground, modifier = Modifier.weight(1f), maxLines = 1)
        Button(t("common.next"), enabled = enabled, icon = Lucide.arrowRight, iconAfter = true, onClick = onNext)
    }
}

/** A sub-page's header (ui.tsx SUB_HEADER at the top of its list): the back arrow, the name big beside it, a line under it. */
@Composable
internal fun PickHeader(title: String, sub: String?, small: Boolean = false, morph: (() -> Float)? = null, onBack: () -> Unit) {
    val c = P.colors
    // With nothing under it to scroll, the name sits small in the middle (SUB_TITLE as titleMorph leaves it).
    if (small) {
        Box(Modifier.fillMaxWidth().statusBarsPadding().heightIn(min = 62.dp).padding(start = 6.dp, end = 12.dp, top = 10.dp, bottom = 12.dp), contentAlignment = Alignment.CenterStart) {
            Box(Modifier.size(40.dp).semantics { contentDescription = t("common.back") }.press(onClick = onBack), contentAlignment = Alignment.Center) {
                Icon(Lucide.chevronLeft, c.foreground, size = 24.dp, stroke = 2f)
            }
            Txt(title, P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp, letterSpacing = (-0.2).sp), weight = FontWeight.SemiBold, maxLines = 1, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 48.dp))
        }
        return
    }
    // Scrolled, the big name goes over onto a small pill in the middle of the row (morphTitle), and back at the top.
    val tm = remember { app.parley.android.ui.components.TitleMorph() }
    val k = morph ?: { 0f }
    Box(Modifier.fillMaxWidth()) {
    Column(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 6.dp, end = 12.dp, top = 10.dp, bottom = 12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(40.dp).semantics { contentDescription = t("common.back") }.press(onClick = onBack), contentAlignment = Alignment.Center) {
                Icon(Lucide.chevronLeft, c.foreground, size = 24.dp, stroke = 2f)
            }
            Spacer(Modifier.width(6.dp))
            Box(Modifier.weight(1f)) {
                Txt(title, P.type.title.copy(fontSize = 28.sp, lineHeight = 34.sp, letterSpacing = (-0.56).sp), weight = FontWeight.Bold, maxLines = 1, modifier = if (morph != null) Modifier.morphBig(tm, 15.5f / 28f, k) else Modifier)
            }
        }
        if (sub != null) AnimatedContent(sub, transitionSpec = { fadeIn(tween(120)) togetherWith fadeOut(tween(90)) }, label = "sub") { s ->
            Txt(s, P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, modifier = Modifier.padding(start = 46.dp))
        }
    }
    if (morph != null) app.parley.android.ui.components.MorphPill(title, tm, 15.5f / 28f, k, Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = 12.dp).padding(horizontal = 56.dp))
    }
}

/** The name step's picture and its glass field side by side (new-chat.tsx stepTwo, broadcast.tsx). */
@Composable
internal fun NameRow(picture: @Composable () -> Unit, value: String, onValue: (String) -> Unit, placeholder: String, max: Int, ring: Boolean = false) {
    val c = P.colors
    val focus = remember { FocusRequester() }
    var focused by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { runCatching { focus.requestFocus() } }
    val shape = RoundedCornerShape(16.dp)
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
        picture()
        Box(
            Modifier.weight(1f).height(56.dp).glass(c, shape).then(if (ring && focused) Modifier.border(2.dp, if (c.dark) androidx.compose.ui.graphics.Color(0xFF958E80) else androidx.compose.ui.graphics.Color(0xFF8A8373), shape) else Modifier).padding(horizontal = 16.dp),
            contentAlignment = Alignment.CenterStart,
        ) {
            if (value.isEmpty()) Txt(placeholder, P.type.body.copy(fontSize = 16.sp), color = c.mutedForeground, maxLines = 1)
            BasicTextField(
                value, { if (it.length <= max) onValue(it) }, singleLine = true, textStyle = P.type.body.copy(fontSize = 16.sp, color = c.foreground), cursorBrush = SolidColor(c.foreground),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                modifier = Modifier.fillMaxWidth().focusRequester(focus).onFocusChanged { focused = it.isFocused },
            )
        }
    }
}

/** Someone chosen: the words on their pill (a first name, or "You"), and whose picture it shows. */
internal data class Pill(val label: String, val name: String, val hue: Int, val photo: String)

/** The people chosen, as small glass pills of their picture and first name. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun ChosenPills(heading: String, people: List<Pill>, maxHeight: Dp = 320.dp) {
    val c = P.colors
    Column {
        Txt(heading, P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, end = 4.dp, bottom = 8.dp))
        FlowRow(
            Modifier.fillMaxWidth().heightIn(max = maxHeight).glass(c, RoundedCornerShape(22.dp)).verticalScroll(rememberScrollState()).padding(12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            people.forEach { p ->
                Row(Modifier.glass(c, CircleShape).padding(start = 4.dp, end = 12.dp, top = 4.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Avatar(p.name, p.hue, p.photo, 24.dp)
                    Txt(p.label, P.type.footnote.copy(fontSize = 13.sp), maxLines = 1)
                }
            }
        }
    }
}

/** New broadcast list: the people (from your contacts), then the list's name. */
@Composable
fun NewBroadcastScreen(nav: Navigator) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    var step by remember { mutableStateOf(1) }
    var picked by remember { mutableStateOf(emptyList<String>()) }
    var name by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    val people = rememberCandidates(emptyList())
    androidx.activity.compose.BackHandler(step == 2) { step = 1 }
    AnimatedContent(
        step,
        transitionSpec = {
            val forward = targetState > initialState
            (slideInHorizontally(tween(420, easing = app.parley.android.ui.theme.Motion.Ease)) { if (forward) it else -it * 28 / 100 } + fadeIn(tween(420)))
                .togetherWith(slideOutHorizontally(tween(420, easing = app.parley.android.ui.theme.Motion.Ease)) { if (forward) -it * 28 / 100 else it } + fadeOut(tween(420)))
        },
        label = "step",
    ) { s ->
        Column(Modifier.fillMaxSize().background(c.background).imePadding()) {
            if (s == 1) {
                PickHeader(t("chats.menu.newBroadcast"), t("groups.broadcast.pickedOf", "count" to picked.size, "max" to Broadcasts.MAX)) { nav.pop() }
                if (people != null && people.isEmpty()) {
                    Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                        EmptyState(app.parley.android.ui.components.Art.Contacts, t("groups.broadcast.noContacts"), null, compact = true) {
                            Spacer(Modifier.height(18.dp))
                            Button(t("chats.empty.action")) { nav.swap(Route.NewChat) }
                        }
                    }
                } else {
                    Column(Modifier.weight(1f).padding(horizontal = 12.dp)) {
                        Row(Modifier.fillMaxWidth().padding(bottom = 12.dp).clip(RoundedCornerShape(16.dp)).background(c.foreground.copy(alpha = 0.04f)).padding(horizontal = 14.dp, vertical = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Icon(Lucide.megaphone, c.mutedForeground, size = 14.dp, stroke = 2f, modifier = Modifier.padding(top = 2.dp))
                            Txt(t("groups.broadcast.intro"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 20.sp), color = c.mutedForeground)
                        }
                        RecipientPicker(people, picked) { picked = it }
                    }
                }
                PickFoot(if (picked.isNotEmpty()) t("chats.selected", "count" to picked.size) else t("chats.group.choose"), picked.isNotEmpty()) { step = 2 }
            } else {
                PickHeader(t("chats.menu.newBroadcast"), Broadcasts.recipientsLabel(picked.size)) { step = 1 }
                Column(Modifier.padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
                    NameRow({ BroadcastAvatar(72.dp) }, name, { name = it }, t("groups.broadcast.listName"), Broadcasts.NAME_MAX, ring = true)
                    ChosenPills(t("groups.broadcast.recipientsHeading", "count" to picked.size), picked.mapNotNull { repo.person(it) }.map { Pill(it.name.substringBefore(' '), it.name, it.hue, it.photo) })
                    Button(t("groups.broadcast.create"), Modifier.fillMaxWidth(), enabled = name.isNotBlank() && !busy, busy = busy) {
                        val clean = name.split(Regex("\\s+")).filter { it.isNotEmpty() }.joinToString(" ")
                        val id = "bl_" + java.util.UUID.randomUUID().toString()
                        busy = true
                        Broadcasts.save(JSONObject().put("id", id).put("name", clean).put("recipients", JSONArray(picked))) {
                            busy = false
                            nav.swap(Route.Thread(id))
                        }
                        repo.scope.launch { kotlinx.coroutines.delay(8000); busy = false }
                    }
                }
            }
        }
    }
}

/** The "Broadcast lists" section under the chats, newest first (broadcast-list.tsx BroadcastSection). */
@Composable
fun BroadcastSection(lists: List<JSONObject>, query: String, nav: Navigator) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val q = query.trim().lowercase()
    val shown = lists.filter { q.isEmpty() || it.optString("name").lowercase().contains(q) }.sortedByDescending { it.optLong("lastAt") }
    if (shown.isEmpty()) return
    val me = repo.me.value
    Column(Modifier.fillMaxWidth().padding(top = 12.dp)) {
        Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(t("groups.broadcast.lists"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            Txt(t("groups.broadcast.newList"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.clip(CircleShape).press { nav.push(Route.NewBroadcast) }.padding(horizontal = 10.dp, vertical = 4.dp))
        }
        shown.forEach { b ->
            val id = b.optString("id")
            val last = remember(id, b.optLong("lastAt")) { repo.engine.messages(id, null, 1).lastOrNull() }
            val ticks = remember(last?.id, last?.ticks) { last?.let { Broadcasts.ticksOf(it) } }
            Row(
                Modifier.fillMaxWidth().press(scaleTo = 0.99f) { nav.push(Route.Thread(id)) }.padding(horizontal = 20.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                BroadcastAvatar(52.dp)
                Column(Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.Bottom) {
                        Txt(b.optString("name"), P.type.headline.copy(fontSize = 15.5.sp, letterSpacing = (-0.155).sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
                        Spacer(Modifier.width(8.dp))
                        Txt(Fmt.listTime(b.optLong("lastAt")), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground)
                    }
                    Row(Modifier.padding(top = 2.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        if (last != null && ticks != null) Ticks(ticks, c.mutedForeground)
                        val line = last?.let { previewOf(it.kind, it.body, metaOf(it.metaJson), it.deleted, it.mine, "", me?.id ?: "", me?.name ?: "", { n -> repo.person(n)?.name ?: "" }, System.currentTimeMillis()) }
                        line?.icon?.let { Icon(it, c.mutedForeground, size = 14.dp, stroke = 2f) }
                        Txt(line?.text ?: Broadcasts.recipientsLabel(Broadcasts.recipients(b).size), P.type.body.copy(fontSize = 14.sp, lineHeight = 19.sp), color = c.mutedForeground, maxLines = 1)
                    }
                }
            }
        }
    }
}

/** The list's thread header (broadcast.tsx): back, the list's picture, name and who is on it, and its ⋯ menu. */
@Composable
fun BroadcastHeader(nav: Navigator, list: JSONObject?) {
    val c = P.colors
    var anchor by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    Row(
        Modifier.fillMaxWidth().background(c.surface.copy(alpha = 0.94f)).statusBarsPadding().padding(start = 8.dp, end = 8.dp, top = 8.dp, bottom = 8.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Box(Modifier.size(40.dp).semantics { contentDescription = t("chats.backToChats") }.press { nav.pop() }, contentAlignment = Alignment.Center) {
            Icon(Lucide.chevronLeft, c.foreground, size = 24.dp, stroke = 2f)
        }
        Row(
            Modifier.weight(1f).press(scaleTo = 0.99f) { list?.let { nav.push(Route.BroadcastInfo(it.optString("id"))) } }.padding(horizontal = 6.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            BroadcastAvatar(38.dp)
            Column(Modifier.weight(1f)) {
                Txt(list?.optString("name").orEmpty(), P.type.headline.copy(fontSize = 15.5.sp, letterSpacing = (-0.155).sp), weight = FontWeight.SemiBold, maxLines = 1)
                Txt(list?.let { Broadcasts.namesOf(it) }.orEmpty(), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, maxLines = 1)
            }
        }
        Box(
            Modifier.size(40.dp).onGloballyPositioned { anchor = it.boundsInWindow() }.clip(CircleShape).glass(c, CircleShape)
                .semantics { contentDescription = t("thread.moreOptions") }.press { list?.let { Broadcasts.menu(nav, it, anchor) } },
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.ellipsis, c.foreground, size = 20.dp, stroke = 2f) }
    }
}

/** At the top of the list's thread: who it sends to, and that nobody sees the others. */
@Composable
fun BroadcastNote(list: JSONObject?) {
    val c = P.colors
    val n = list?.let { Broadcasts.recipients(it).size } ?: 0
    val label = Broadcasts.recipientsLabel(n)
    val whole = t("groups.broadcast.sendingTo", "recipients" to label)
    val at = whole.indexOf(label)
    val text = androidx.compose.ui.text.buildAnnotatedString {
        append(whole)
        if (at >= 0) addStyle(androidx.compose.ui.text.SpanStyle(color = c.foreground, fontWeight = FontWeight.Medium), at, at + label.length)
    }
    Box(Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 16.dp), contentAlignment = Alignment.Center) {
        Row(Modifier.fillMaxWidth(0.92f).glass(c, RoundedCornerShape(16.dp)).padding(horizontal = 16.dp, vertical = 8.dp), horizontalArrangement = Arrangement.Center) {
            androidx.compose.foundation.text.BasicText(
                androidx.compose.ui.text.buildAnnotatedString { append(text) },
                style = P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 20.sp, color = c.mutedForeground, textAlign = TextAlign.Center),
            )
        }
    }
}

/** The list's info: its picture and name, who is on it (each opening a chat with them), and deleting it. */
@Composable
fun BroadcastInfoScreen(nav: Navigator, listId: String) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val me by repo.me.collectAsStateWithLifecycle()
    val loaded by produceState<JSONObject?>(null, me) { value = Broadcasts.of(listId) ?: JSONObject().put("gone", true) }
    val list = loaded?.takeIf { !it.has("gone") }
    val scope = rememberCoroutineScope()
    Column(Modifier.fillMaxSize().background(c.background)) {
        Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 6.dp, end = 12.dp, top = 10.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(40.dp).semantics { contentDescription = t("groups.broadcast.backToList") }.press { nav.pop() }, contentAlignment = Alignment.Center) {
                Icon(Lucide.chevronLeft, c.foreground, size = 24.dp, stroke = 2f)
            }
            Spacer(Modifier.width(4.dp))
            Txt(t("groups.broadcast.info"), P.type.headline.copy(fontSize = 17.sp, letterSpacing = (-0.2).sp), weight = FontWeight.SemiBold, maxLines = 1)
        }
        if (loaded == null) return@Column
        if (list == null) {
            Txt(t("groups.broadcast.goneText"), P.type.body, color = c.mutedForeground, modifier = Modifier.padding(32.dp))
            return@Column
        }
        val people = Broadcasts.recipients(list).mapNotNull { repo.person(it) }.sortedBy { it.name.lowercase() }
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).navigationBarsPadding().padding(bottom = 40.dp)) {
            Column(Modifier.fillMaxWidth().padding(start = 24.dp, end = 24.dp, top = 12.dp, bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                BroadcastAvatar(112.dp)
                Row(Modifier.padding(top = 12.dp, start = 32.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Txt(list.optString("name"), P.type.largeTitle.copy(fontSize = 24.sp, lineHeight = 30.sp, letterSpacing = (-0.48).sp), weight = FontWeight.Bold, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                    Box(Modifier.size(32.dp).clip(CircleShape).semantics { contentDescription = t("groups.broadcast.rename") }.press { Broadcasts.rename(list) }, contentAlignment = Alignment.Center) {
                        Icon(Lucide.pencil, c.mutedForeground, size = 15.dp, stroke = 2f)
                    }
                }
                Txt(t("groups.broadcast.subtitle", "recipients" to Broadcasts.recipientsLabel(people.size)), P.type.body.copy(fontSize = 14.5.sp), color = c.mutedForeground, align = TextAlign.Center)
                Txt(t("groups.broadcast.created", "when" to Fmt.listTime(list.optLong("createdAt"))), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.offset(y = (-4).dp))
            }
            GroupTitle(Broadcasts.recipientsLabel(people.size))
            Card(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 20.dp)) {
                Column {
                    SettingRow(Lucide.userPlus, t("groups.broadcast.editRecipients"), last = people.isEmpty()) { Broadcasts.editRecipients(list) }
                    people.forEachIndexed { i, u ->
                        Column {
                            Row(
                                Modifier.fillMaxWidth().heightIn(min = 60.dp).press(scaleTo = 0.985f) {
                                    scope.launch {
                                        val chat = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == u.id }?.id ?: repo.openDirect(u.id)
                                        if (chat != null) nav.toThread(chat) else Toasts.show(t("errors.network"))
                                    }
                                }.semantics { contentDescription = t("info.member.message", "name" to u.name) }.padding(horizontal = 16.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                            ) {
                                Avatar(u.name, u.hue, u.photo, 42.dp, online = u.online)
                                Column(Modifier.weight(1f)) {
                                    Txt(u.name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 20.sp), maxLines = 1)
                                    Txt(u.about.ifBlank { "@" + u.handle }, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1)
                                }
                                Icon(Lucide.messageCircle, c.mutedForeground, size = 17.dp, stroke = 2f)
                            }
                            if (i < people.lastIndex) app.parley.android.ui.components.Divider(start = 72.dp)
                        }
                    }
                }
            }
            Group { SettingRow(Lucide.trash2, t("groups.broadcast.delete"), danger = true, chevron = false, last = true) { Broadcasts.delete(list, nav) } }
        }
    }
}

