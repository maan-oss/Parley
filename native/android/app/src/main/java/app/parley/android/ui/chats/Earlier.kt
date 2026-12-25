package app.parley.android.ui.chats

import app.parley.android.ui.components.press

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
    private val dismissed = mutableSetOf<String>()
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
    private val beat = androidx.compose.runtime.mutableLongStateOf(0L)
    /** How long the other device may be quiet: before anything has come, and part-way through. */
    internal var quiet = 25_000L to 150_000L

    /** Asks the other devices for the messages from before this one; `again` for the same ones once more. */
    private fun request(again: Boolean) {
        val repo = ParleyApp.instance.repo
        coming.value = "waiting"
        beat.longValue++
        repo.scope.launch {
            val res = runCatching { JSONObject(repo.engine.earlierAsk(again, since)) }.getOrNull()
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
        SyncBanner()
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
                if (e.optBoolean("last")) {
                    coming.value = "arrived"
                    ParleyApp.instance.repo.scope.launch { delay(4000); if (coming.value == "arrived") coming.value = null }
                } else { coming.value = "arriving"; beat.longValue++ }
            }
        }
    }

    /**
     * A device that has just signed in offers to bring its earlier chats over, asking how far back (as a new phone's own
     * transfer does): the last month, six months, a year, or everything. Chosen, the other device sends them by itself, and a
     * banner shows them coming while the chats can be used as normal.
     */
    internal fun offer(from: String) {
        val repo = ParleyApp.instance.repo
        runCatching { repo.engine.closeEarlierOffer() }
        comingFrom = from
        Sheets.show(t("history.offerTitle")) { close ->
            val c = P.colors
            var pick by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf("year") }
            Column(Modifier.padding(start = 20.dp, end = 20.dp, bottom = 20.dp)) {
                Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                    app.parley.android.ui.settings.SheetArt("sync", 132.dp)
                    if (from.isNotEmpty()) Txt(deviceName(from), P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 10.dp))
                    Txt(t("history.offerText"), P.type.subhead.copy(fontSize = 14.5.sp, lineHeight = 20.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.padding(top = 4.dp))
                }
                Txt(t("history.range.title"), P.type.footnote.copy(fontSize = 13.sp), weight = FontWeight.SemiBold, color = c.mutedForeground, modifier = Modifier.padding(top = 18.dp, bottom = 8.dp))
                Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                    val ranges = listOf("month", "half", "year", "all")
                    for ((i, r) in ranges.withIndex()) {
                        Row(
                            Modifier.fillMaxWidth().height(52.dp).press(scaleTo = 0.99f) { pick = r }.padding(horizontal = 16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Txt(t("history.range.$r"), P.type.body.copy(fontSize = 15.5.sp), modifier = Modifier.weight(1f))
                            app.parley.android.ui.components.PickMark(pick == r)
                        }
                        if (i < ranges.lastIndex) Box(Modifier.padding(start = 16.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    }
                }
                Txt(t("history.range.background"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 10.dp, start = 4.dp))
                androidx.compose.foundation.layout.Spacer(Modifier.height(18.dp))
                app.parley.android.ui.components.PrimaryButton(t("history.offerYes"), Modifier.fillMaxWidth()) {
                    close()
                    val day = 86_400_000L
                    since = when (pick) { "month" -> System.currentTimeMillis() - 31 * day; "half" -> System.currentTimeMillis() - 183 * day; "year" -> System.currentTimeMillis() - 366 * day; else -> 0L }
                    request(false)
                }
                androidx.compose.foundation.layout.Spacer(Modifier.height(8.dp))
                app.parley.android.ui.components.SecondaryButton(t("history.notNow"), Modifier.fillMaxWidth()) { close() }
            }
        }
    }

    /** The banner over the foot of the screen while the earlier messages come over: it rises in, the hop plays, then a tick. */
    @Composable
    private fun SyncBanner() {
        val state = coming.value
        val c = P.colors
        // The other device sends them by itself as soon as Parley is open on it. Quiet for a while, it isn't: the banner says to open it
        // there. Quiet part-way through, it went away: the rest can be asked for again.
        LaunchedEffect(state, beat.longValue) {
            when (state) {
                "waiting" -> { delay(quiet.first); coming.value = "away" }
                "arriving" -> { delay(quiet.second); coming.value = "missed" }
            }
        }
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.BottomCenter) {
            androidx.compose.animation.AnimatedVisibility(
                state != null,
                Modifier.navigationBarsPadding().padding(start = 16.dp, end = 16.dp, bottom = 100.dp),
                enter = fadeIn(tween(200)) + androidx.compose.animation.slideInVertically(app.parley.android.ui.theme.Motion.springOf(0.34f)) { it / 2 } + androidx.compose.animation.scaleIn(app.parley.android.ui.theme.Motion.springOf(0.34f), initialScale = 0.96f),
                exit = fadeOut(tween(220)) + androidx.compose.animation.slideOutVertically(tween(220)) { it / 3 },
            ) {
                val shown = state ?: "arrived"
                Row(
                    Modifier.widthIn(max = 420.dp).fillMaxWidth().softShadow(RoundedCornerShape(22.dp), Shadow(24.dp, Color.Black.copy(alpha = 0.18f), offset = DpOffset(0.dp, 10.dp)))
                        .glass(c, RoundedCornerShape(22.dp)).padding(start = 10.dp, end = 14.dp, top = 8.dp, bottom = 8.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(Modifier.width(76.dp).height(40.dp), contentAlignment = Alignment.Center) {
                        AnimatedContent(shown, transitionSpec = { (fadeIn(tween(200)) + androidx.compose.animation.scaleIn(tween(220), initialScale = 0.6f)) togetherWith (fadeOut(tween(140)) + androidx.compose.animation.scaleOut(tween(160), targetScale = 0.6f)) }, label = "syncMark") { s ->
                            if (s == "missed" || s == "away") Icon(Lucide.smartphone, c.mutedForeground, size = 24.dp, stroke = 1.7f)
                            else if (s == "arrived") Box(Modifier.size(34.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.check, c.metalText, size = 18.dp, stroke = 2.4f) }
                            else MiniHop(comingFrom)
                        }
                    }
                    AnimatedContent(shown, Modifier.weight(1f), transitionSpec = { (fadeIn(tween(240)) + androidx.compose.animation.slideInVertically(tween(240)) { it / 3 }) togetherWith fadeOut(tween(120)) }, label = "syncText") { s ->
                        Column {
                            Txt(t(when (s) { "arrived" -> "history.arrived"; "away" -> "history.open"; "missed" -> "history.missed"; else -> "history.arriving" }), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 19.sp), weight = FontWeight.Medium)
                            // Nothing waits on it: the chats are there to use while the rest comes over.
                            if (s == "waiting" || s == "arriving") Txt(t("history.range.background"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = c.mutedForeground)
                        }
                    }
                    if (shown == "missed") app.parley.android.ui.components.Button(t("thread.askAgain"), kind = app.parley.android.ui.components.ButtonKind.Glass, small = true) { request(true) }
                    if (shown == "missed" || shown == "away") Box(Modifier.size(32.dp).semantics { contentDescription = t("common.close") }.press { coming.value = null }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 15.dp) }
                }
            }
        }
    }

    /** The hop in small: the other device, this one, and bubbles going across between them, round and round. */
    @Composable
    private fun MiniHop(from: String) {
        val c = P.colors
        val still = LocalReduceMotion.current
        val run = rememberInfiniteTransition(label = "miniHop")
        val t0 by run.animateFloat(0f, 1f, infiniteRepeatable(tween(1800, easing = LinearEasing), RepeatMode.Restart), label = "miniHopT")
        Box(Modifier.width(76.dp).height(40.dp)) {
            Box(Modifier.align(Alignment.BottomStart).size(26.dp).glass(c, RoundedCornerShape(9.dp)), contentAlignment = Alignment.Center) {
                Icon(if (Regex("iPhone|Android").containsMatchIn(from)) Lucide.smartphone else Lucide.laptop, c.foreground, size = 14.dp, stroke = 1.8f)
            }
            Box(Modifier.align(Alignment.BottomEnd).size(26.dp).glass(c, RoundedCornerShape(9.dp)), contentAlignment = Alignment.Center) {
                Icon(Lucide.smartphone, c.foreground, size = 14.dp, stroke = 1.8f)
            }
            for (k in 0 until 3) {
                val p = if (still) 0.25f + k * 0.25f else ((t0 + k / 3f) % 1f)
                val arc = FastOutSlowInEasing.transform(if (p < 0.5f) p * 2 else (1 - p) * 2)
                val a = if (still) 1f else when { p < 0.14f -> p / 0.14f; p > 0.82f -> (1 - p) / 0.18f; else -> 1f }
                Box(
                    Modifier.offset(22.dp + 26.dp * p, 16.dp - 12.dp * arc)
                        .graphicsLayer { alpha = a; scaleX = 0.82f + 0.18f * arc; scaleY = 0.82f + 0.18f * arc }
                        .size(10.dp, 7.dp).clip(RoundedCornerShape(4.dp, 4.dp, 4.dp, 2.dp)).background(c.bubbleOut),
                )
            }
        }
    }

    /** HistoryShare: which device asked and when, a word on only sharing with one you know, then Not now or Share. */
    internal fun ask(id: String, device: String, at: Long, requester: String) {
        // Another device of this account signed in: its earlier chats go to it by themselves, sealed for that device alone,
        // with only a note here saying so. A share that fails says why.
        if (showing == id) return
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

    /** The other device (metal) and this phone (glass), with three small bubbles hopping from one to the other along an arc. */
    @Composable
    private fun Hop(from: String) {
        val c = P.colors
        val still = LocalReduceMotion.current
        val run = rememberInfiniteTransition(label = "hop")
        val t0 by run.animateFloat(0f, 1f, infiniteRepeatable(tween(2400, easing = LinearEasing), RepeatMode.Restart), label = "hopT")
        Box(Modifier.width(248.dp).height(104.dp)) {
            Box(Modifier.align(Alignment.BottomStart).size(76.dp).glass(c, RoundedCornerShape(26.dp)), contentAlignment = Alignment.Center) {
                Icon(if (Regex("iPhone|Android").containsMatchIn(from)) Lucide.smartphone else Lucide.laptop, c.foreground, size = 32.dp, stroke = 1.6f)
            }
            Box(Modifier.align(Alignment.BottomEnd).size(76.dp).glass(c, RoundedCornerShape(26.dp)), contentAlignment = Alignment.Center) {
                Icon(Lucide.smartphone, c.foreground, size = 32.dp, stroke = 1.6f)
            }
            for (k in 0 until 3) {
                val p = if (still) 0.25f + k * 0.25f else ((t0 + k / 3f) % 1f)
                val arc = FastOutSlowInEasing.transform(if (p < 0.5f) p * 2 else (1 - p) * 2)
                val alpha = if (still) 1f else when { p < 0.14f -> p / 0.14f; p > 0.82f -> (1 - p) / 0.18f; else -> 1f }
                Box(
                    Modifier.offset(70.dp + 96.dp * p, 52.dp - 22.dp * arc)
                        .graphicsLayer { this.alpha = alpha; scaleX = 0.82f + 0.18f * arc; scaleY = 0.82f + 0.18f * arc }
                        .softShadow(RoundedCornerShape(7.dp, 7.dp, 7.dp, 3.dp), Shadow(6.dp, Color.Black.copy(alpha = 0.12f), offset = DpOffset(0.dp, 2.dp)))
                        .size(19.dp, 13.dp).clip(RoundedCornerShape(7.dp, 7.dp, 7.dp, 3.dp)).background(c.bubbleOut),
                )
            }
        }
    }
}
