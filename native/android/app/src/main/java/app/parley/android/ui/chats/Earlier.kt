package app.parley.android.ui.chats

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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.dropShadow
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

    @Composable
    fun Host() {
        val repo = ParleyApp.instance.repo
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
            }
            "batch" -> if (e.optString("to") == me && e.optBoolean("last")) Toasts.show(t("history.arrived"))
        }
    }

    /** EarlierOffer: the other device and this one, with messages hopping across, a line, and Not now or Bring them here. */
    internal fun offer(from: String) {
        val engine = ParleyApp.instance.repo.engine
        // The offer is in front of the person now: it isn't made again, however this sheet is closed.
        runCatching { engine.closeEarlierOffer() }
        Sheets.show(t("history.offerTitle")) { close ->
            val c = P.colors
            val scope = rememberCoroutineScope()
            var asking by remember { mutableStateOf(false) }
            Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(20.dp)) {
                Hop(from)
                val device = if (from.isNotEmpty()) deviceName(from) else ""
                Txt(if (device.isNotEmpty()) t("history.offerFrom", "device" to device) else t("history.offerAny"), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 21.sp), color = c.mutedForeground, align = TextAlign.Center)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(t("history.notNow"), Modifier.weight(1f), kind = ButtonKind.Glass, enabled = !asking) { close() }
                    Button(t("history.offerYes"), Modifier.weight(1f), busy = asking, enabled = !asking) {
                        asking = true
                        scope.launch {
                            val res = runCatching { JSONObject(engine.earlierAsk(false)) }.getOrNull()
                            asking = false
                            close()
                            if (res?.optBoolean("requested") == true) {
                                val name = res.optString("from").let { if (it.isNotEmpty()) deviceName(it) else "" }
                                Toasts.show(if (name.isNotEmpty()) t("history.waitFrom", "device" to name) else t("history.waitAny"))
                            } else if (res?.has("code") == true) Toasts.show(failText(res))
                        }
                    }
                }
            }
        }
    }

    /** HistoryShare: which device asked and when, a word on only sharing with one you know, then Not now or Share. */
    internal fun ask(id: String, device: String, at: Long, requester: String) {
        showing = id
        val spec = app.parley.android.ui.components.SheetSpec(t("history.title")) { close ->
            val c = P.colors
            val scope = rememberCoroutineScope()
            var phase by remember { mutableStateOf("ask") }
            var error by remember { mutableStateOf("") }
            Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(18.dp)) {
                Box(Modifier.size(64.dp).metal(c, RoundedCornerShape(22.dp)), contentAlignment = Alignment.Center) {
                    Icon(if (Regex("iPhone|Android").containsMatchIn(device)) Lucide.smartphone else Lucide.laptop, c.metalText, size = 30.dp, stroke = 1.6f)
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Txt(if (device.isNotEmpty()) deviceName(device) else t("history.newDevice"), P.type.body.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
                    Txt(t("history.asked", "time" to Fmt.clock(at)), P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 4.dp))
                }
                AnimatedContent(phase, transitionSpec = { fadeIn(tween(200)) togetherWith fadeOut(tween(140)) }, label = "share") { p ->
                    when (p) {
                        "sharing" -> Row(Modifier.fillMaxWidth().padding(vertical = 14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
                            Spinner(c.mutedForeground, 18.dp)
                            Txt(t("history.sharing"), P.type.subhead.copy(fontSize = 14.sp), color = c.mutedForeground)
                        }
                        "failed" -> Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                            Txt(error, P.type.body.copy(fontSize = 14.sp, lineHeight = 20.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                            Button(t("common.close"), Modifier.fillMaxWidth(), kind = ButtonKind.Glass) { close() }
                        }
                        else -> Column(verticalArrangement = Arrangement.spacedBy(18.dp)) {
                            Txt(t("history.onlyKnown"), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 20.sp), color = c.mutedForeground)
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Button(t("history.notNow"), Modifier.weight(1f), kind = ButtonKind.Glass) { dismissed += id; showing = null; close() }
                                Button(t("history.share"), Modifier.weight(1f)) {
                                    phase = "sharing"
                                    sharing.value = true
                                    scope.launch {
                                        val code = runCatching { ParleyApp.instance.repo.engine.earlierShare(id, requester) }.getOrDefault("e2e.historyFailed")
                                        sharing.value = false
                                        showing = null
                                        if (code.isEmpty()) close()
                                        else { error = failText(JSONObject().put("code", code)); phase = "failed" }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        Sheets.show(spec)
    }

    /** The other device (metal) and this phone (glass), with three small bubbles hopping from one to the other along an arc. */
    @Composable
    private fun Hop(from: String) {
        val c = P.colors
        val still = LocalReduceMotion.current
        val run = rememberInfiniteTransition(label = "hop")
        val t0 by run.animateFloat(0f, 1f, infiniteRepeatable(tween(2400, easing = LinearEasing), RepeatMode.Restart), label = "hopT")
        Box(Modifier.width(248.dp).height(104.dp)) {
            Box(Modifier.align(Alignment.BottomStart).size(76.dp).metal(c, RoundedCornerShape(26.dp)), contentAlignment = Alignment.Center) {
                Icon(if (Regex("iPhone|Android").containsMatchIn(from)) Lucide.smartphone else Lucide.laptop, c.metalText, size = 32.dp, stroke = 1.6f)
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
                        .dropShadow(RoundedCornerShape(7.dp, 7.dp, 7.dp, 3.dp), Shadow(6.dp, Color.Black.copy(alpha = 0.12f), offset = DpOffset(0.dp, 2.dp)))
                        .size(19.dp, 13.dp).clip(RoundedCornerShape(7.dp, 7.dp, 7.dp, 3.dp)).background(c.bubbleOut),
                )
            }
        }
    }
}
