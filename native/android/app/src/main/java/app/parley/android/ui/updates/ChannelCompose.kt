package app.parley.android.ui.updates

import app.parley.android.ui.components.metal
import android.graphics.BitmapFactory
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.hinted
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.settings.failText
import app.parley.android.ui.settings.wholePhoto
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

private const val POST_MAX = 2000
private const val MINUTE = 60_000L
private const val AHEAD = 365L * 24 * 60 * MINUTE

/**
 * The box at the foot of a channel for the people who write there (channel-feed.tsx): the words, a picture or a poll behind the plus,
 * and the time it goes, now or later. What was being written stays until it has gone.
 */
@Composable
internal fun ChannelComposer(nav: Navigator, channelId: String, onPosted: () -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val focus = LocalFocusManager.current
    var text by rememberSaveable(channelId) { mutableStateOf("") }
    var picture by remember(channelId) { mutableStateOf<ByteArray?>(null) }
    // Its id once it has been sent up, so a second try doesn't send it again.
    var sentUp by remember(channelId) { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    var plusAt by remember { mutableStateOf(Rect.Zero) }
    val ready = (text.isNotBlank() || picture != null) && !busy
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) scope.launch {
            val jpeg = withContext(Dispatchers.Default) { wholePhoto(context, uri) }
            if (jpeg == null) Toasts.show(t("errors.media.photoUnreadableTry")) else { picture = jpeg; sentUp = null }
        }
    }
    /** Sends what is written, at once or booked for `at`. True once the server has it. */
    suspend fun send(at: Long?): Boolean {
        busy = true
        val bytes = picture
        if (bytes != null && sentUp == null) sentUp = runCatching { repo.engine.uploadWallpaper(bytes) }.getOrNull()
        val media: Any = if (bytes == null) JSONObject.NULL else sentUp ?: run { busy = false; Toasts.show(t("errors.network")); return false }
        val res = if (at == null) repo.action("postToChannel", JSONArray().put(channelId).put(text.trim()).put(media).toString())
        else repo.action("scheduleChannelPost", JSONArray().put(channelId).put(JSONObject().put("body", text.trim()).put("media", media).put("poll", JSONObject.NULL)).put(at).toString())
        busy = false
        if (res?.optBoolean("ok") != true) { Toasts.show(failText(res)); return false }
        text = ""; picture = null; sentUp = null
        focus.clearFocus()
        if (at != null) Toasts.show(t("channels.scheduled.booked", "when" to scheduleWhen(at)))
        onPosted()
        return true
    }
    Column(Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal = 12.dp, vertical = 8.dp)) {
        AnimatedVisibility(picture != null, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
            val shown = remember { arrayOfNulls<ByteArray>(1) }
            picture?.let { shown[0] = it }
            val bitmap by produceState<androidx.compose.ui.graphics.ImageBitmap?>(null, shown[0]) { value = withContext(Dispatchers.Default) { shown[0]?.let { b -> BitmapFactory.decodeByteArray(b, 0, b.size)?.asImageBitmap() } } }
            Box(Modifier.padding(start = 56.dp, bottom = 8.dp).size(92.dp)) {
                Box(Modifier.fillMaxSize().clip(RoundedCornerShape(18.dp)).background(c.foreground.copy(alpha = 0.07f))) {
                    bitmap?.let { Image(it, t("channels.picture"), Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
                }
                CircleButton(Lucide.x, t("channels.composer.remove"), Modifier.align(Alignment.TopEnd).padding(4.dp), size = 28.dp, iconSize = 14.dp, dark = true) { picture = null; sentUp = null }
            }
        }
        Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            CircleButton(Lucide.plus, t("channels.composer.add"), Modifier.padding(bottom = 2.dp).onGloballyPositioned { plusAt = it.boundsInWindow() }, enabled = !busy) {
                Menus.show(MenuSpec(listOfNotNull(
                    MenuItem("picture", t("channels.composer.attach"), Lucide.imagePlus) { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                    MenuItem("poll", t("channels.composer.addPoll"), Lucide.chartColumn) { nav.push(Route.NewChannelPoll(channelId)) },
                    if (ready) MenuItem("schedule", t("channels.composer.schedule"), Lucide.calendarClock, divider = true) {
                        whenSheet(t("channels.scheduled.sheetTitle"), text.trim(), null, null) { _, at -> send(at) }
                    } else null,
                ), anchor = plusAt))
            }
            Box(Modifier.weight(1f).heightIn(min = 48.dp).liquidGlass(c, RoundedCornerShape(24.dp), face = if (c.dark) 0.6f else 0.7f).padding(horizontal = 18.dp, vertical = 13.dp)) {
                val hint = app.parley.android.ui.components.rememberHint()
                if (text.isEmpty()) hint.Show { Txt(t("channels.composer.placeholder"), P.type.body, color = c.mutedForeground) }
                BasicTextField(
                    text, { text = it.take(POST_MAX) }, enabled = !busy, textStyle = P.type.body.copy(color = c.foreground), cursorBrush = SolidColor(c.foreground), maxLines = 6,
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences), modifier = Modifier.hinted(hint).fillMaxWidth(),
                )
            }
            Box(
                Modifier.size(48.dp).then(if (ready || busy) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape)).semantics { contentDescription = t("channels.composer.post") }.press(enabled = ready, haptic = true) { scope.launch { send(null) } },
                contentAlignment = Alignment.Center,
            ) { app.parley.android.ui.components.BusySwap(busy, { Spinner(c.metalText, 19.dp) }) { Icon(Lucide.arrowUp, if (ready) c.metalText else c.foreground.copy(alpha = 0.4f), size = 22.dp, stroke = 2.2f) } }
        }
    }
}

/** channel-schedule.tsx ScheduledStrip: the posts waiting to go out, over the box. The next one shows; the rest are a tap away. */
@Composable
internal fun ChannelBooked(items: List<JSONObject>, role: String, onChanged: () -> Unit) {
    val c = P.colors
    AnimatedVisibility(items.isNotEmpty(), enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
        val held = remember { arrayOf<List<JSONObject>>(emptyList()) }
        if (items.isNotEmpty()) held[0] = items
        val next = held[0].firstOrNull() ?: return@AnimatedVisibility
        val bad = held[0].count { !it.isNull("failed") }
        Row(
            Modifier.padding(start = 12.dp, end = 12.dp, bottom = 2.dp).fillMaxWidth().glass(c, RoundedCornerShape(18.dp), floating = true).press(scaleTo = 0.985f) {
                Sheets.show(t("channels.scheduled.title")) { close -> BookedList(held[0], role, close, onChanged) }
            }.padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Icon(Lucide.clock3, c.mutedForeground, size = 18.dp, stroke = 1.9f)
            Column(Modifier.weight(1f)) {
                Txt(lineOf(next), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), weight = FontWeight.Medium, maxLines = 1)
                Txt(whenLine(next), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = if (bad > 0) c.destructive else c.mutedForeground, maxLines = 1)
            }
            if (held[0].size > 1) Txt("${held[0].size}", P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
            Icon(Lucide.chevronRight, c.mutedForeground, size = 17.dp)
        }
    }
}

private fun lineOf(p: JSONObject): String =
    p.optString("body").lineSequence().firstOrNull()?.takeIf { it.isNotBlank() } ?: p.optJSONObject("poll")?.optString("question") ?: t("channels.picture")

private fun whenLine(p: JSONObject): String =
    if (!p.isNull("failed")) t("errors." + p.optString("failed")) else t("channels.scheduled.goesAt", "when" to scheduleWhen(p.optLong("sendAt")))

@Composable
private fun BookedList(first: List<JSONObject>, role: String, close: () -> Unit, onChanged: () -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var rows by remember { mutableStateOf(first) }
    var busy by remember { mutableStateOf("") }
    fun run(name: String, id: String, done: String) {
        busy = id
        scope.launch {
            val res = repo.action(name, JSONArray().put(id).toString())
            busy = ""
            if (res?.optBoolean("ok") != true) return@launch Toasts.show(failText(res))
            Toasts.show(t(done))
            rows = rows.filter { it.optString("id") != id }
            onChanged()
            if (rows.isEmpty()) close()
        }
    }
    Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 12.dp, bottom = 20.dp)) {
        for (p in rows) {
            val id = p.optString("id")
            var at by remember(id) { mutableStateOf(Rect.Zero) }
            Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                val media = p.optString("media").takeIf { !p.isNull("media") && it.isNotEmpty() }
                val picture by produceState<android.graphics.Bitmap?>(null, media) { if (media != null) value = repo.picture("/media/$media", 160) }
                Box(Modifier.size(44.dp).clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.06f)), contentAlignment = Alignment.Center) {
                    val b = picture
                    if (b != null) Image(b.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                    else Icon(if (!p.isNull("poll")) Lucide.chartColumn else if (media != null) Lucide.image else Lucide.fileText, c.mutedForeground, size = 19.dp, stroke = 1.8f)
                }
                Column(Modifier.weight(1f)) {
                    Txt(lineOf(p), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), maxLines = 2)
                    Txt(whenLine(p), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = if (!p.isNull("failed")) c.destructive else c.mutedForeground)
                }
                // An admin changes only their own; the owner any.
                if (busy == id) Box(Modifier.size(44.dp), contentAlignment = Alignment.Center) { Spinner(c.foreground, 18.dp) }
                else if (role == "owner" || p.optBoolean("byMe")) CircleButton(Lucide.ellipsis, t("channels.scheduled.options"), Modifier.onGloballyPositioned { at = it.boundsInWindow() }) {
                    Menus.show(MenuSpec(listOf(
                        MenuItem("edit", t("channels.scheduled.edit"), Lucide.pencil) {
                            whenSheet(t("channels.scheduled.editTitle"), p.optString("body"), p, id) { body, sendAt ->
                                val res = repo.action("editScheduledChannelPost", JSONArray().put(id).put(body).put(sendAt).toString())
                                val ok = res?.optBoolean("ok") == true
                                if (ok) { Toasts.show(t("channels.scheduled.saved")); res?.optJSONObject("scheduled")?.let { new -> rows = rows.map { if (it.optString("id") == id) new else it } }; onChanged() } else Toasts.show(failText(res))
                                ok
                            }
                        },
                        MenuItem("now", t("channels.scheduled.postNow"), Lucide.arrowUp) { run("sendScheduledChannelPostNow", id, "channels.scheduled.posted") },
                        MenuItem("cancel", t("channels.scheduled.cancel"), Lucide.trash, danger = true, divider = true) {
                            Confirm.show(t("channels.scheduled.cancelTitle"), t("channels.scheduled.cancelText"), t("channels.scheduled.cancelConfirm"), danger = true) { run("cancelScheduledChannelPost", id, "channels.scheduled.cancelled") }
                        },
                    ), anchor = at))
                }
            }
        }
    }
}

/** channel-schedule.tsx WhenForm: when the post goes, and, for one already booked (`item`), its words too. */
private fun whenSheet(title: String, words: String, item: JSONObject?, id: String?, save: suspend (body: String, at: Long) -> Boolean) {
    Sheets.show(title) { close ->
        val c = P.colors
        val scope = rememberCoroutineScope()
        val opened = remember { System.currentTimeMillis() }
        var now by remember { mutableLongStateOf(opened) }
        LaunchedEffect(Unit) { while (true) { delay(15_000); now = System.currentTimeMillis() } }
        // An hour on, on the next five minutes; a booked post opens on its own time.
        var at by remember { mutableLongStateOf(item?.optLong("sendAt")?.takeIf { it > opened + MINUTE } ?: (Math.ceil((opened + 60 * MINUTE) / (5.0 * MINUTE)).toLong() * 5 * MINUTE)) }
        var body by remember { mutableStateOf(words) }
        var busy by remember { mutableStateOf(false) }
        val bad = at < now + MINUTE || at > now + AHEAD
        val empty = id != null && body.isBlank() && item?.isNull("media") == true && item.isNull("poll")
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (id != null) app.parley.android.ui.auth.FloatField(body, { body = it.take(POST_MAX) }, t("channels.scheduled.words"), lines = 3, capitalize = true)
            else if (words.isNotEmpty()) Txt(words, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), maxLines = 3, modifier = Modifier.fillMaxWidth().glass(c, RoundedCornerShape(18.dp)).padding(horizontal = 16.dp, vertical = 12.dp))
            QuickTimes(at, now, null, compact = true) { at = it }
            DateTimeCard(at, now, now + AHEAD) { at = it }
            if (bad) Txt(t("errors.channels.scheduleBadTime"), P.type.footnote.copy(fontSize = 13.sp), color = c.destructive)
            Button(t(if (id != null) "channels.scheduled.saveAt" else "thread.schedule.actionAt", "when" to scheduleWhen(at)), Modifier.fillMaxWidth(), icon = Lucide.calendarClock, enabled = !bad && !empty, busy = busy) {
                if (busy) return@Button
                busy = true
                scope.launch { val ok = save(body.trim(), at); busy = false; if (ok) close() }
            }
        }
    }
}
