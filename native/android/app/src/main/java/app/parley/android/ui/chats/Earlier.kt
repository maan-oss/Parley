package app.parley.android.ui.chats

import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.role
import androidx.compose.foundation.layout.heightIn
import androidx.compose.animation.animateContentSize
import app.parley.android.ui.components.press

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.draw.clip
import app.parley.android.ui.components.softShadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.deviceName
import app.parley.android.ui.settings.failText
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.async
import kotlinx.coroutines.launch
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import org.json.JSONObject

/**
 * Earlier messages between this person's devices (history-share.tsx): on a phone that has just signed in, the offer to bring the
 * messages from before it here (EarlierOffer); on a phone with keys, the ask from another device of the account to share them
 * (HistoryShare). Nothing is asked of the other device until the person says so, and nothing is shared until it is approved.
 */
object Earlier {
    /** Requests put away here, so one that was turned down doesn't come back when the stream reconnects. */
    private val dismissed: MutableSet<String> = java.util.Collections.synchronizedSet(mutableSetOf())
    /** The request this phone's sheet is showing, so the same one isn't shown twice and its end closes it. */
    private var showing: String? = null
    private val sharing = mutableStateOf(false)

    /**
     * The new device's own messages coming over: null (nothing), "waiting" (asked), "away" (the other device is quiet: Parley has to
     * be opened there), "arriving", "arrived", or "missed" (nobody answered, or it stopped part-way). Drawn as a banner by Host.
     */
    internal val coming = mutableStateOf<String?>(null)
    private var comingFrom = ""
    /** The request being waited for, how far back it asked, and when something last came of it. */
    private var asked = ""
    private var since = 0L
    /** The chats picked; none for all of them. */
    private var chats = emptyList<String>()
    /** How much of them has come, 0 to 1. */
    private val part = androidx.compose.runtime.mutableFloatStateOf(0f)
    /** Their drawer is up, which says it all: no note under it as well. */
    private val drawer = mutableStateOf(false)
    private val beat = androidx.compose.runtime.mutableLongStateOf(0L)
    /** How long the other device may be quiet: before anything has come, and part-way through. */
    internal var quiet = 40_000L to 150_000L

    /** Asks the other devices for the messages from before this one; `again` for the same ones once more. */
    private fun request(again: Boolean) {
        val repo = ParleyApp.instance.repo
        coming.value = "waiting"
        part.floatValue = 0f
        beat.longValue++
        repo.scope.launch {
            val res = runCatching { JSONObject(repo.engine.earlierAsk(again, since, chats)) }.getOrNull()
            asked = res?.optString("id").orEmpty()
            if (res?.optBoolean("requested") != true) {
                // No other device to ask, or no connection: said, and asked again from the banner when it was the connection.
                coming.value = if (res?.has("code") == true) "missed" else null
                if (res?.has("code") == true) Toasts.show(failText(res))
            }
        }
    }

    @Composable
    fun Host() {
        val repo = ParleyApp.instance.repo
        val state = coming.value
        // The other device sends them by itself as soon as Parley is open on it. Quiet for a while, it isn't: the note says to open it
        // there. Quiet part-way through, it went away: the rest can be asked for again.
        LaunchedEffect(state, beat.longValue) {
            when (state) {
                "waiting" -> { delay(quiet.first); coming.value = "away" }
                "arriving" -> { delay(quiet.second); coming.value = "missed" }
            }
        }
        LaunchedEffect(Unit) {
            // An offer made before this screen was listening: it rises a moment after the app has drawn.
            delay(700)
            val waiting = runCatching { repo.engine.earlierOffer() }.getOrDefault("")
            if (waiting.isNotEmpty()) offer(JSONObject(waiting).optString("from"))
            repo.linkEvents.collect { e ->
                e.optJSONObject("earlierOffer")?.let { offer(it.optString("from")) }
                e.optJSONObject("history")?.let { onHistory(it) }
            }
        }
    }

    private fun me(): String = runCatching { ParleyApp.instance.repo.engine.deviceId() }.getOrNull().orEmpty()

    private fun onHistory(e: JSONObject) {
        val me = me()
        when (e.optString("kind")) {
            "request" -> {
                val id = e.optString("id")
                if (id.isEmpty() || id in dismissed || id == showing || e.optString("requester") == me) return
                ask(id, e.optString("device"), e.optLong("at"), e.optString("requester"))
            }
            "closed" -> {
                // A question not yet answered here goes; a share in progress stays until it finishes.
                if (e.optString("id") == showing && !sharing.value) { showing = null; Sheets.close() }
                if (asked.isNotEmpty() && e.optString("id") == asked) when (e.optString("reason")) {
                    "answered" -> if (coming.value in listOf("waiting", "away")) { coming.value = "arriving"; beat.longValue++ }
                    "expired" -> if (coming.value in listOf("waiting", "away")) coming.value = "missed"
                }
            }
            "batch" -> if (e.optString("to") == me) {
                e.optInt("total").takeIf { it > 0 }?.let { part.floatValue = ((e.optInt("seq") + 1f) / it).coerceIn(part.floatValue, 1f) }
                if (e.optBoolean("last")) {
                    coming.value = "arrived"
                    ParleyApp.instance.repo.scope.launch { delay(4000); if (coming.value == "arrived" && !drawer.value) coming.value = null }
                } else { coming.value = "arriving"; beat.longValue++ }
            }
        }
    }

    /**
     * A device that has just signed in offers to bring its earlier chats over (EarlierOffer), in two drawers. The first asks how far
     * back, and which chats. The second, a small one, is their coming: the picture goes on while they do, with how much has come.
     * Closed, a small note at the foot of the chats carries on saying so, and the chats can be used as normal all the while.
     */
    internal fun offer(from: String) {
        val repo = ParleyApp.instance.repo
        runCatching { repo.engine.closeEarlierOffer() }
        comingFrom = from
        Sheets.show(t("history.offerTitle")) { close ->
            val c = P.colors
            var pick by remember { mutableStateOf("year") }
            var some by remember { mutableStateOf(false) }
            var picked by remember { mutableStateOf(emptyList<String>()) }
            Column(Modifier.padding(start = 20.dp, end = 20.dp, bottom = 20.dp)) {
                Label(t("history.range.title"))
                for (row in listOf(listOf("month", "half"), listOf("year", "all"))) Row(Modifier.fillMaxWidth().padding(bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    for (r in row) Choice(t("history.range.$r"), pick == r, Modifier.weight(1f)) { pick = r }
                }
                Label(t("history.which"), top = 12.dp)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Choice(t("chats.filter.all"), !some, Modifier.weight(1f)) { some = false }
                    Choice(if (some) t("settings.business.labels.chats", "count" to picked.size) else t("history.choose"), some, Modifier.weight(1f)) { pickChats(if (some) picked else emptyList()) { picked = it; some = it.isNotEmpty() } }
                }
                androidx.compose.foundation.layout.Spacer(Modifier.height(20.dp))
                Button(t("history.offerYes"), Modifier.fillMaxWidth(), enabled = !some || picked.isNotEmpty()) {
                    val day = 86_400_000L
                    since = when (pick) { "month" -> System.currentTimeMillis() - 31 * day; "half" -> System.currentTimeMillis() - 183 * day; "year" -> System.currentTimeMillis() - 366 * day; else -> 0L }
                    chats = if (some) picked else emptyList()
                    request(false)
                    enjoy()
                }
                Button(t("history.notNow"), Modifier.padding(top = 8.dp).fillMaxWidth(), ButtonKind.Glass) { close() }
            }
        }
    }

    /**
     * Which chats to bring, in a drawer of its own made for a long list: a search, All, Personal or Groups, the ones chosen along the
     * top (a tap takes one off again), Select all for what is shown, and a foot that stays. Locked chats aren't named here; they
     * come with "All". Closed, the offer is under it as it was.
     */
    private fun pickChats(chosen: List<String>, onDone: (List<String>) -> Unit) {
        val repo = ParleyApp.instance.repo
        Sheets.push(t("history.choose")) { close ->
            val c = P.colors
            val every by repo.chats.collectAsStateWithLifecycle()
            val me = repo.me.collectAsStateWithLifecycle().value
            var picked by remember { mutableStateOf(chosen.toSet()) }
            var q by remember { mutableStateOf("") }
            var kind by remember { mutableStateOf("all") }
            val rows = remember(every, me) { every.filter { !it.locked }.map { chat ->
                // A group's name is sealed, and may not be open on this new device yet ("Group"): it is told apart by who is in it.
                val who = if (chat.kind != "direct" && chat.name == "Group") chat.memberIds.filter { it != me?.id }.take(4).mapNotNull { repo.person(it)?.name?.substringBefore(' ') }.joinToString(", ") else ""
                chat to (if (chat.kind == "direct" && chat.memberIds.all { it == me?.id }) me?.name ?: chat.name else who.ifEmpty { chat.name })
            } }
            val needle = q.trim().lowercase()
            val shown = remember(rows, needle, kind) { rows.filter { (chat, name) -> (kind == "all" || (kind == "groups") == (chat.kind != "direct")) && (needle.isEmpty() || name.lowercase().contains(needle)) } }
            val all = shown.isNotEmpty() && shown.all { it.first.id in picked }
            val list = androidx.compose.foundation.lazy.rememberLazyListState()
            LaunchedEffect(needle, kind) { list.scrollToItem(0) }
            // As tall as a drawer can be, whatever it holds, so it doesn't change height as a search narrows it; the keys up, what they leave.
            val density = androidx.compose.ui.platform.LocalDensity.current
            val keys = with(density) { androidx.compose.foundation.layout.WindowInsets.ime.getBottom(density).toDp() }
            Column(Modifier.fillMaxWidth().height((androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp.dp - 170.dp - keys).coerceAtLeast(300.dp))) {
                app.parley.android.ui.components.SearchField(q, { q = it }, t("common.search"), Modifier.padding(horizontal = 20.dp))
                Row(Modifier.padding(start = 20.dp, end = 20.dp, top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    for (k in listOf("all", "personal", "groups")) {
                        val on = kind == k
                        Box(
                            Modifier.height(36.dp).then(if (on) Modifier.metal(c, CircleShape, lifted = false) else Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)))
                                .semantics { role = androidx.compose.ui.semantics.Role.RadioButton; selected = on }.press(scaleTo = 0.95f) { kind = k }.padding(horizontal = 16.dp),
                            contentAlignment = Alignment.Center,
                        ) { Txt(t("chats.filter.$k"), P.type.subhead.copy(fontSize = 14.sp), color = if (on) c.metalText else c.foreground, weight = FontWeight.Medium) }
                    }
                }
                val top = rows.filter { it.first.id in picked }
                androidx.compose.animation.AnimatedVisibility(top.isNotEmpty(), enter = fadeIn(tween(200)) + androidx.compose.animation.expandVertically(tween(280)), exit = fadeOut(tween(120)) + androidx.compose.animation.shrinkVertically(tween(240))) {
                    androidx.compose.foundation.lazy.LazyRow(Modifier.fillMaxWidth().padding(top = 14.dp), contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        items(top.size, key = { top[it].first.id }) { i ->
                            val (chat, name) = top[i]
                            Column(
                                Modifier.animateItem().width(54.dp).semantics { contentDescription = t("groups.broadcast.remove", "name" to name) }.press(scaleTo = 0.93f) { picked = picked - chat.id },
                                horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Box {
                                    app.parley.android.ui.components.Avatar(name, chat.hue, chat.photo, 44.dp)
                                    Box(Modifier.align(Alignment.BottomEnd).offset(x = 2.dp, y = 2.dp).size(19.dp).clip(CircleShape).background(c.background).padding(2.dp).clip(CircleShape).background(c.foreground), contentAlignment = Alignment.Center) {
                                        Icon(Lucide.x, c.background, size = 10.dp, stroke = 3f)
                                    }
                                }
                                Txt(name.substringBefore(' '), P.type.caption.copy(fontSize = 11.5.sp), weight = FontWeight.Medium, maxLines = 1, align = TextAlign.Center)
                            }
                        }
                    }
                }
                if (shown.isNotEmpty()) {
                    Row(
                        Modifier.padding(top = 6.dp).fillMaxWidth().height(50.dp).semantics { role = androidx.compose.ui.semantics.Role.Checkbox; selected = all }
                            .press(scaleTo = 0.99f) { val ids = shown.map { it.first.id }.toSet(); picked = if (all) picked - ids else picked + ids }.padding(horizontal = 20.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Txt(t("settings.manage.selectAll"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                        app.parley.android.ui.components.PickMark(all)
                    }
                    Box(Modifier.padding(horizontal = 20.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.08f)))
                }
                androidx.compose.foundation.lazy.LazyColumn(Modifier.weight(1f).fillMaxWidth(), list, contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 4.dp)) {
                    items(shown.size, key = { shown[it].first.id }, contentType = { "chat" }) { i ->
                        val (chat, name) = shown[i]
                        val on = chat.id in picked
                        Row(
                            Modifier.fillMaxWidth().height(62.dp).semantics { role = androidx.compose.ui.semantics.Role.Checkbox; selected = on }.press(scaleTo = 0.99f) { picked = if (on) picked - chat.id else picked + chat.id }.padding(horizontal = 20.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                        ) {
                            app.parley.android.ui.components.Avatar(name, chat.hue, chat.photo, 44.dp)
                            Txt(name, P.type.body.copy(fontSize = 16.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                            app.parley.android.ui.components.PickMark(on)
                        }
                    }
                    if (shown.isEmpty()) item(key = "none") { Txt(t("calls.pick.noMatch"), P.type.subhead.copy(fontSize = 14.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 32.dp, vertical = 40.dp)) }
                }
                Button(t("common.done") + if (picked.isEmpty()) "" else " \u00b7 " + t("settings.business.labels.chats", "count" to picked.size), Modifier.padding(start = 20.dp, end = 20.dp, top = 10.dp, bottom = 20.dp).fillMaxWidth(), enabled = picked.isNotEmpty()) {
                    onDone(rows.map { it.first.id }.filter { it in picked })
                    close()
                }
            }
        }
    }

    @Composable
    private fun Label(text: String, top: androidx.compose.ui.unit.Dp = 0.dp) = Txt(text, P.type.footnote.copy(fontSize = 13.sp), weight = FontWeight.SemiBold, color = P.colors.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = top, bottom = 8.dp))

    @Composable
    private fun Choice(text: String, on: Boolean, modifier: Modifier, pick: () -> Unit) {
        val c = P.colors
        Row(
            modifier.height(52.dp).semantics { role = androidx.compose.ui.semantics.Role.RadioButton; selected = on }.press(scaleTo = 0.97f, onClick = pick).glass(c, RoundedCornerShape(18.dp)).padding(start = 13.dp, end = 10.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Txt(text, P.type.body.copy(fontSize = 14.sp, lineHeight = 17.sp, letterSpacing = (-0.1).sp), weight = if (on) FontWeight.SemiBold else FontWeight.Medium, maxLines = 2, modifier = Modifier.weight(1f))
            app.parley.android.ui.components.PickMark(on, 20.dp)
        }
    }

    /** What the note and the drawer say. */
    private fun words(state: String?) = t(when (state) { "away" -> "history.open"; "missed" -> "history.missed"; "waiting", "arriving" -> "history.arriving"; else -> "history.arrived" })

    /** The second drawer, smaller than the first and grown out of it: the chats on their way, and then here. */
    private fun enjoy() = Sheets.show(t("history.enjoy")) { close ->
        val c = P.colors
        val state = coming.value
        androidx.compose.runtime.DisposableEffect(Unit) {
            drawer.value = true
            onDispose { drawer.value = false; if (coming.value == "arrived") coming.value = null }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            app.parley.android.ui.settings.SheetArt("enjoy", 196.dp, loop = true)
            // Only ever one of two things: they are being brought over behind the chats, or they are here and the bar is full. What stands
            // in the way (the other device is off, or stopped) is the small note's to say, once this is closed.
            val here = state == "arrived"
            AnimatedContent(here, Modifier.padding(top = 12.dp, bottom = 16.dp), transitionSpec = { fadeIn(tween(240)) togetherWith fadeOut(tween(120)) }, label = "earlierWords") { h ->
                Txt(if (h) t("history.arrived") else t("history.syncing") + "\n" + t("history.canClose"), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 19.sp, letterSpacing = (-0.1).sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
            }
            app.parley.android.ui.settings.StepBar(if (here) 1f else part.floatValue.takeIf { it > 0f }?.coerceIn(0.08f, 0.96f))
            Button(t(if (here) "common.done" else "common.close"), Modifier.padding(top = 20.dp).fillMaxWidth()) { close() }
        }
    }

    /** The small note at the foot of the chats while they come over: what it is doing, and its few words, side by side. */
    @Composable
    internal fun Note() {
        val state = coming.value
        val c = P.colors
        androidx.compose.animation.AnimatedVisibility(
            state != null && !drawer.value,
            enter = fadeIn(tween(200)) + androidx.compose.animation.slideInVertically(app.parley.android.ui.theme.Motion.springOf(0.34f)) { it / 2 } + androidx.compose.animation.scaleIn(app.parley.android.ui.theme.Motion.springOf(0.34f), initialScale = 0.96f),
            exit = fadeOut(tween(220)) + androidx.compose.animation.slideOutVertically(tween(220)) { it / 3 },
        ) {
            var last by remember { mutableStateOf(state) }
            if (state != null) last = state
            val shown = last ?: "arrived"
            val puts = shown == "away" || shown == "missed"
            Row(
                Modifier.heightIn(min = 42.dp).softShadow(CircleShape, Shadow(18.dp, Color.Black.copy(alpha = 0.16f), offset = DpOffset(0.dp, 6.dp)))
                    .glass(c, CircleShape).animateContentSize(tween(260)).padding(start = 14.dp, end = if (puts) 5.dp else 16.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp),
            ) {
                when (shown) {
                    "arrived" -> Icon(Lucide.circleCheck, c.foreground, size = 18.dp, stroke = 2f)
                    "away" -> Icon(Lucide.smartphone, c.foreground, size = 17.dp, stroke = 1.9f)
                    "missed" -> Icon(Lucide.circleAlert, c.foreground, size = 17.dp, stroke = 1.9f)
                    else -> Spinner(c.foreground, 16.dp)
                }
                Txt(words(shown), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 17.sp), weight = FontWeight.Medium, maxLines = 2, modifier = Modifier.weight(1f, fill = false).padding(vertical = 6.dp))
                if (shown == "missed") Txt(t("thread.askAgain"), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 17.sp), weight = FontWeight.Bold, maxLines = 1, modifier = Modifier.press { request(true) }.padding(vertical = 8.dp, horizontal = 2.dp))
                if (puts) Box(Modifier.size(34.dp).semantics { contentDescription = t("common.close") }.press { coming.value = null }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 14.dp) }
            }
        }
    }

    /**
     * The same from an alert, with the app closed: "" once they are sent or are nobody's to send (this is the device that asked, or
     * another got there first), or why they weren't. An alert has about twenty seconds; what takes longer goes on while Android
     * leaves the app running, newest messages first.
     */
    suspend fun sendBehind(id: String, requester: String): String {
        val repo = ParleyApp.instance.repo
        if (id.isEmpty() || id in dismissed || id == showing || requester == me()) return ""
        dismissed += id
        val going = repo.scope.async(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.earlierShare(id, requester) }.getOrDefault("e2e.historyFailed") }
        val code = kotlinx.coroutines.withTimeoutOrNull(18_000) { going.await() } ?: return ""
        if (code.isEmpty() || code == "e2e.historyGone" || code == "e2e.historyTaken") return ""
        // Opened, Parley hears the request again and sends them then.
        dismissed -= id
        return code
    }

    /** HistoryShare: which device asked and when, a word on only sharing with one you know, then Not now or Share. */
    internal fun ask(id: String, device: String, at: Long, requester: String) {
        // Another device of this account signed in: its earlier chats go to it by themselves, sealed for that device alone,
        // with only a note here saying so. A share that fails says why.
        if (showing == id || id in dismissed) return
        showing = id
        sharing.value = true
        val name = if (device.isNotEmpty()) deviceName(device) else t("history.newDevice")
        Toasts.show(t("history.sharing") + " " + name)
        ParleyApp.instance.repo.scope.launch {
            val code = runCatching { ParleyApp.instance.repo.engine.earlierShare(id, requester) }.getOrDefault("e2e.historyFailed")
            sharing.value = false
            showing = null
            dismissed += id
            // Another of this person's devices got there first, or the request closed meanwhile: nothing went wrong for them.
            if (code.isNotEmpty() && code != "e2e.historyGone" && code != "e2e.historyTaken") Toasts.show(failText(JSONObject().put("code", code)))
        }
    }
}
