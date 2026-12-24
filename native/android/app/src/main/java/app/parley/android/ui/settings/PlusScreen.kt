package app.parley.android.ui.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.widthIn
import app.parley.android.ui.components.press
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.verticalScroll
import androidx.compose.ui.draw.clip
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.GroupTitle
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONObject

// Settings → Parley Plus in the phone app (plus.tsx PlusPanelBody with selling off): shown only to an account that has Plus,
// since the app never sells it. Its title and dates, everything Plus gives (each opens what it is), and the plan: a monthly
// plan can be set to end, or kept after all.

private val PERKS: List<Triple<String, LineIcon, Pair<String, String>>> = listOf(
    Triple("stickers", Lucide.sticker, "settings.plus.row.stickers" to "settings.plus.perkText.stickers"),
    Triple("moving", Lucide.circleUserRound, "settings.plus.row.moving" to "settings.plus.perkText.moving"),
    Triple("colours", Lucide.palette, "settings.plus.row.colours" to "settings.plus.perkText.appColour"),
    Triple("ringtones", Lucide.bellRing, "settings.plus.row.ringtones" to "settings.plus.perkText.ringtones"),
    Triple("lists", Lucide.folders, "settings.plus.row.lists" to "settings.plus.perkText.lists"),
    Triple("pins", Lucide.pin, "settings.plus.row.pins" to "settings.plus.perkText.pins"),
    Triple("bubbles", Lucide.messageCircle, "settings.appearance.messageStyle" to "thread.wallpaper.bubbleHint"),
    Triple("portrait", Lucide.panelTop, "settings.plus.row.portrait" to "settings.plus.perkText.portrait"),
)

private fun dateText(ms: Long): String = if (ms <= 0) "" else java.text.DateFormat.getDateInstance(java.text.DateFormat.LONG, app.parley.android.data.Fmt.javaLocale).format(java.util.Date(ms))

@Composable
fun PlusScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    val me by repo.me.collectAsState()
    // What the account's state already says (it came with the rest of the account), until the server is asked.
    var status by remember(me) { mutableStateOf(runCatching { JSONObject(repo.engine.single("plus")) }.getOrNull() ?: JSONObject()) }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val refresh = suspend { runCatching { JSONObject(repo.engine.route("GET", "/api/billing/status", "{}")) }.getOrNull()?.let { status = it } }
    LaunchedEffect(Unit) { refresh() }
    val renewal = { renew: Boolean ->
        busy = true; error = null
        scope.launch {
            val res = runCatching { JSONObject(repo.engine.route("POST", "/api/billing/renewal", JSONObject().put("renew", renew).toString())) }.getOrNull()
            if (res == null || res.has("code") && !res.has("endsAt")) error = failText(res) else refresh()
            busy = false
        }
        Unit
    }
    val plusNow = status.optBoolean("plus")
    val forever = status.optString("interval") == "once"
    val pastDue = plusNow && status.optString("status") == "past_due"
    val dates = when {
        forever -> t("settings.plus.forever")
        status.optBoolean("cancelAtEnd") -> t("settings.plus.endsOn", "date" to dateText(status.optLong("endsAt")))
        else -> t("settings.plus.renewsOn", "date" to dateText(status.optLong("endsAt")))
    }
    // What each benefit opens, where the app has it: themes and bubbles, the app's look, its sounds.
    fun openPerk(key: String) = PlusOffer.open(key, plusNow)
    PlusFrame(nav) {
        // As WhatsApp Plus opens: the stack of what Plus gives, its name, and how long it runs.
        Column(Modifier.fillMaxWidth().padding(top = 18.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            PlusDeck(DECK, ::openPerk)
            Txt(if (plusNow) t("settings.plus.activeTitle") else t("settings.plus.title"), P.type.largeTitle.copy(fontSize = 28.sp, lineHeight = 33.sp, letterSpacing = (-0.67).sp), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.padding(top = 24.dp))
            if (plusNow) Txt(if (pastDue) t("settings.plus.pastDue") else dates, P.type.body.copy(fontSize = if (pastDue) 13.5.sp else 14.sp, lineHeight = 19.sp), color = if (pastDue) c.danger else c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 6.dp))
            else {
                Txt(t("settings.plus.offerText"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 6.dp).widthIn(max = 340.dp))
                // In the phone app Plus isn't sold: that it is coming, in its place.
                Row(Modifier.padding(start = 16.dp, end = 16.dp, top = 24.dp).widthIn(max = 380.dp).fillMaxWidth().glass(c, RoundedCornerShape(20.dp)).padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Icon(Lucide.sparkles, c.foreground, size = 24.dp, stroke = 1.8f)
                    Column {
                        Txt(t("settings.plus.soon"), P.type.bodyMedium.copy(fontSize = 16.sp), weight = FontWeight.SemiBold)
                        Txt(t("settings.plus.soonText"), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = c.mutedForeground)
                    }
                }
            }
        }
        GroupTitle(if (plusNow) t("settings.plus.offerTitle") else t("settings.plus.moreWays"), Modifier.fillMaxWidth().padding(top = 32.dp))
        Column(Modifier.padding(horizontal = 16.dp).fillMaxWidth().glass(c, RoundedCornerShape(24.dp))) {
            PERKS.forEachIndexed { i, (key, _, words) ->
                Box {
                    Row(
                        Modifier.fillMaxWidth().press(scaleTo = 1f) { openPerk(key) }.padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        PerkMini(key)
                        Txt(t(words.first), P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 20.sp), weight = FontWeight.Medium, modifier = Modifier.weight(1f))
                        Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.7f), size = 17.dp, stroke = 2.1f)
                    }
                    if (i < PERKS.lastIndex) Box(Modifier.align(Alignment.BottomStart).padding(start = 56.dp).fillMaxWidth().height(1.dp).background(c.glassLine))
                }
            }
        }
        Spacer(Modifier.height(24.dp))
        error?.let { Txt(it, P.type.footnote.copy(fontSize = 13.5.sp), color = c.danger, modifier = Modifier.padding(start = 20.dp, end = 20.dp, bottom = 16.dp)) }
        // A member's page ends on their plan: what it is, and for a monthly plan the way out or, once set to end, the way to keep it.
        if (plusNow) Column(Modifier.padding(horizontal = 16.dp).fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Icon(Lucide.gem, c.foreground, size = 26.dp, stroke = 1.8f)
                Column {
                    Txt(t("settings.plus.title"), P.type.bodyMedium.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
                    Txt(if (forever) t("settings.plus.once") else t("settings.plus.monthly"), P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground)
                }
            }
            if (!forever) {
                if (status.optBoolean("cancelAtEnd")) Button(t("settings.plus.keep"), Modifier.fillMaxWidth().height(46.dp), ButtonKind.Glass, enabled = !busy, busy = busy) { renewal(true) }
                else Button(t("settings.plus.cancel"), Modifier.fillMaxWidth().height(46.dp), ButtonKind.Danger, enabled = !busy, busy = busy) {
                    Sheets.show(t("settings.plus.cancelTitle")) { close ->
                        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                            Txt(t("settings.plus.cancelBody", "date" to dateText(status.optLong("endsAt"))), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 23.sp), color = c.mutedForeground)
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Button(t("settings.plus.keep"), Modifier.weight(1f), ButtonKind.Glass) { close() }
                                Button(t("settings.plus.cancel"), Modifier.weight(1f), ButtonKind.Destructive) { close(); renewal(false) }
                            }
                        }
                    }
                }
            }
        }
    }
}

/**
 * The Plus page's own frame: the app's colour all round, with Parley's mark and the way back on it, and everything else on one
 * rounded sheet set into it (the website's data-plus-frame).
 */
@Composable
private fun PlusFrame(nav: Navigator, content: @Composable () -> Unit) {
    val c = P.colors
    val frame = if (c.dark) androidx.compose.ui.graphics.lerp(c.metalMid, androidx.compose.ui.graphics.Color.Black, 0.62f) else c.metalMid
    val light = 0.2126f * frame.red + 0.7152f * frame.green + 0.0722f * frame.blue > 0.6f
    val ink = if (light) androidx.compose.ui.graphics.Color(0xFF1F1D1A) else androidx.compose.ui.graphics.Color.White
    // The status bar's own marks read on the frame, not on the page.
    val view = androidx.compose.ui.platform.LocalView.current
    androidx.compose.runtime.DisposableEffect(light, c.dark) {
        val win = (view.context as? android.app.Activity)?.window
        val bars = win?.let { androidx.core.view.WindowCompat.getInsetsController(it, view) }
        bars?.isAppearanceLightStatusBars = light
        onDispose { bars?.isAppearanceLightStatusBars = !c.dark }
    }
    val shape = RoundedCornerShape(topStart = 34.dp, topEnd = 34.dp, bottomStart = 34.dp, bottomEnd = 34.dp)
    Column(Modifier.fillMaxSize().background(androidx.compose.ui.graphics.Brush.verticalGradient(listOf(androidx.compose.ui.graphics.lerp(frame, androidx.compose.ui.graphics.Color.White, 0.08f), frame))).statusBarsPadding().navigationBarsPadding()) {
        Box(Modifier.fillMaxWidth().height(60.dp).padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
            app.parley.android.ui.components.CircleButton(Lucide.chevronLeft, t("common.back"), Modifier.align(Alignment.CenterStart), dark = true) { nav.pop() }
            app.parley.android.ui.components.LogoMark(ink, 30.dp)
        }
        Column(
            Modifier.fillMaxWidth().weight(1f).padding(start = 8.dp, end = 8.dp, bottom = 8.dp).clip(shape).background(c.background)
                .verticalScroll(androidx.compose.foundation.rememberScrollState()).padding(bottom = 20.dp),
        ) { content() }
    }
}

/**
 * A Plus benefit's drawer (plus-perks.tsx PerkSheet), from the Plus page or from anywhere a Plus thing is tapped without Plus
 * (a locked ringtone): with Plus, the thing itself in its own drawer; before it's bought, what it does and the way in.
 */
object PlusOffer {
    fun open(key: String, plusNow: Boolean = hasPlus()) {
        val words = PERKS.firstOrNull { it.first == key }?.third ?: return
        // With Plus, each thing itself, in its drawer.
        if (plusNow && PlusDrawers.open(key)) return
        Sheets.show(null) { close ->
            val c = P.colors
            Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                PerkArt(key)
                Txt(t("settings.plus.title"), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = if (c.dark) c.metalTop else c.metalMid, weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 12.dp))
                Txt(t(words.first), P.type.title.copy(fontSize = 24.sp, lineHeight = 29.sp, letterSpacing = (-0.48).sp), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.padding(top = 4.dp))
                // plus-perks.tsx PerkSheet: someone with Plus already knows what it is (the picture, the name, Done); before it's
                // bought, what it does and the way in. The button only closes the drawer: it never takes you to another page.
                if (!plusNow) Txt(t(words.second), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 8.dp).widthIn(max = 340.dp))
                Button(t(if (plusNow) "settings.plus.done" else "settings.plus.getPlus"), Modifier.fillMaxWidth().padding(top = 24.dp), icon = Lucide.gem) { close() }
            }
        }
    }
}
