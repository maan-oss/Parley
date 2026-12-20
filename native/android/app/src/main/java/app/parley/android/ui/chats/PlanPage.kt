package app.parley.android.ui.chats

import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.zIndex
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// A plan inside the app (plan-view.tsx PlanView and PlanOverlay): opened from its card in a chat, the card grows into the page,
// as an iPhone opens an app from its icon, and goes back into it on Back. Everything the website's page has: who made it, when
// and where, Are you in?, the times to choose between, things to bring, its questions, who's coming, and its maker's Edit and
// Call off. Answers are sealed with the plan's key, which lives only in its link.

/** lib/hues.ts CHAT_HUES, and plan-parts.tsx hueOf: the colour a person's face takes on a plan. */
private val CHAT_HUES = listOf(24, 200, 330, 150, 280, 15, 230, 60, 120, 300, 170)

private fun hueOf(who: String): Int {
    var h = 0L
    for (ch in who) h = (h * 31 + ch.code) and 0xffffffffL
    return CHAT_HUES[(h % CHAT_HUES.size).toInt()]
}

private fun first(name: String) = name.trim().split(" ").firstOrNull()?.ifEmpty { null } ?: name

private fun shortDay(at: Long): String = android.icu.text.DateFormat.getInstanceForSkeleton("EEEdMMM", Fmt.javaLocale).format(java.util.Date(at))

/** plan-parts.tsx hoursWords: "7:00 pm", or "7:00 – 9:00 pm" with its end. */
private fun hoursWords(time: JSONObject): String {
    val start = time.optLong("start")
    if (!time.has("end") || time.isNull("end")) return Fmt.clock(start)
    val end = time.optLong("end")
    val a = java.util.Calendar.getInstance().apply { timeInMillis = start }
    val b = java.util.Calendar.getInstance().apply { timeInMillis = end }
    val same = a.get(java.util.Calendar.YEAR) == b.get(java.util.Calendar.YEAR) && a.get(java.util.Calendar.DAY_OF_YEAR) == b.get(java.util.Calendar.DAY_OF_YEAR)
    return if (same) "${Fmt.clock(start)} – ${Fmt.clock(end)}" else "${Fmt.clock(start)} – ${Fmt.date(end)} ${Fmt.clock(end)}"
}

/** lib/plans.ts planTime: the time picked (the only one, or the one its maker chose), or null while it's finding one. */
private fun planTime(plan: JSONObject): JSONObject? {
    if (plan.isNull("fixed") || !plan.has("fixed")) return null
    return plan.optJSONArray("times")?.optJSONObject(plan.optInt("fixed"))
}

private fun ints(a: JSONArray?): List<Int> = (0 until (a?.length() ?: 0)).map { a!!.optInt(it) }

/** One person's answer, and who they are among the answers. */
private class Person(val who: String, val answer: JSONObject) {
    val choice: String get() = if (answer.isNull("choice")) "" else answer.optString("choice")
    val name: String get() = answer.optString("name")
    val plus: Int get() = answer.optInt("plus", 0).coerceIn(0, 50)
    val heads: Int get() = 1 + plus
    val can: List<Int> get() = ints(answer.optJSONArray("can"))
    val bring: List<Int> get() = ints(answer.optJSONArray("bring"))
    fun reply(i: Int): String = answer.optJSONArray("replies")?.optString(i).orEmpty()
}

/** The plan over everything, as one page; `from` is where its card is on the screen, for the page to grow out of it. */
object PlanOverlay {
    private class Opened(val id: String, val key: String, val from: Rect?)

    private var open by mutableStateOf<Opened?>(null)
    private var leaving by mutableStateOf(false)

    /** Gone at once (an account signed out, another one in). */
    fun close() {
        open = null
        leaving = false
    }

    fun show(id: String, key: String, from: Rect?) {
        leaving = false
        open = Opened(id, key, from)
    }

    @Composable
    fun Host() {
        val o = open ?: return
        val c = P.colors
        val density = LocalDensity.current
        // A spring of 0.46 s with a little give opening (springCss(0.46, 0.1)), and 0.34 s with none closing.
        val grow = remember(o) { Animatable(0f) }
        val fade = remember(o) { Animatable(0f) }
        val scroll = rememberScrollState()
        LaunchedEffect(o, leaving) {
            if (!leaving) {
                launch { fade.animateTo(1f, tween(140)) }
                grow.animateTo(1f, spring(dampingRatio = 0.82f, stiffness = 190f))
            } else {
                val back = o.from != null && scroll.value < 4
                if (back) {
                    launch { kotlinx.coroutines.delay(190); fade.animateTo(0f, tween(150)) }
                    grow.animateTo(0f, spring(dampingRatio = 1f, stiffness = 340f))
                } else {
                    launch { fade.animateTo(0f, tween(200)) }
                    grow.animateTo(0.6f, tween(200))
                }
                open = null
                leaving = false
            }
        }
        androidx.activity.compose.BackHandler { leaving = true }
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val w = with(density) { maxWidth.toPx() }
            val h = with(density) { maxHeight.toPx() }
            val from = o.from
            Box(
                Modifier.fillMaxSize()
                    .graphicsLayer {
                        val p = grow.value
                        alpha = fade.value
                        if (from != null && from.width > 40f) {
                            // Placed and scaled to the card's width, cut to the card's height and corners, opening out to the screen.
                            val k = from.width / w
                            val s = k + (1f - k) * p
                            transformOrigin = TransformOrigin(0f, 0f)
                            scaleX = s; scaleY = s
                            translationX = from.left * (1f - p)
                            translationY = from.top * (1f - p)
                            val cut = (h - from.height / k).coerceAtLeast(0f) * (1f - p)
                            val corner = (16.dp.toPx() / k) * (1f - p)
                            shape = object : Shape {
                                override fun createOutline(size: Size, layoutDirection: LayoutDirection, density: Density) =
                                    Outline.Rounded(RoundRect(0f, 0f, size.width, (size.height - cut).coerceAtLeast(1f), CornerRadius(corner)))
                            }
                            clip = true
                        } else {
                            translationY = (1f - p) * 28.dp.toPx()
                        }
                    }
                    .drawBehind {
                        // The card's own colour as it leaves its place, the page's once it is open: one colour all the way,
                        // whatever the theme, never a flash of a different one.
                        drawRect(androidx.compose.ui.graphics.lerp(c.field, INVITE_GROUND, grow.value.coerceIn(0f, 1f)))
                    }
                    .pointerInput(Unit) { detectTapGestures { } },
            ) {
                androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.theme.LocalPalette provides invitePalette(c)) {
                    PlanView(o.id, o.key, scroll) { leaving = true }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun PlanView(id: String, key: String, scroll: androidx.compose.foundation.ScrollState, onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    var tick by remember { mutableIntStateOf(0) }
    var page by remember { mutableStateOf<String?>(null) }
    // What this person just changed, shown at once while it goes (and kept if it doesn't).
    var mineNow by remember { mutableStateOf<JSONObject?>(null) }
    var failed by remember { mutableStateOf(false) }
    var copied by remember { mutableStateOf(false) }
    // Confetti when this person says they're going, as Apple Invites cheers a yes.
    var burst by remember { mutableIntStateOf(0) }
    LaunchedEffect(id, tick) {
        while (true) {
            val got = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.planPage(id, key) }.getOrDefault("") }
            if (got.isNotEmpty()) { page = got; mineNow = null }
            kotlinx.coroutines.delay(30_000)
        }
    }
    val top = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
    val raw = page
    if (raw == "gone" || raw == "badKey") {
        Box(Modifier.fillMaxSize()) {
            Column(Modifier.align(Alignment.Center).padding(32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.size(64.dp).glass(c, RoundedCornerShape(22.dp)), contentAlignment = Alignment.Center) { Icon(Lucide.calendarOff, c.mutedForeground, size = 28.dp, stroke = 1.6f) }
                Txt(t("chats.plan.goneTitle"), P.type.headline.copy(fontSize = 18.sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
                Txt(t("chats.plan.goneText"), P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), color = c.mutedForeground, align = TextAlign.Center)
            }
            TopBar(top, onBack) {}
        }
        return
    }
    val ready = raw?.takeIf { it.startsWith("{") }?.let { runCatching { JSONObject(it) }.getOrNull() }
    if (ready == null) {
        // Waiting for it: the cover's place and two cards, softly.
        Column(Modifier.fillMaxSize()) {
            Box(Modifier.fillMaxWidth().height(268.dp + top).background(c.foreground.copy(alpha = 0.06f))) { TopBar(top, onBack) {} }
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.fillMaxWidth().height(96.dp).clip(RoundedCornerShape(22.dp)).background(c.foreground.copy(alpha = 0.05f)))
                Box(Modifier.fillMaxWidth().height(128.dp).clip(RoundedCornerShape(22.dp)).background(c.foreground.copy(alpha = 0.05f)))
            }
        }
        return
    }

    val plan = ready.optJSONObject("plan") ?: JSONObject()
    val creator = ready.optJSONObject("creator") ?: JSONObject()
    val makerId = creator.optString("id")
    val makerName = creator.optString("name")
    val makerHue = creator.optInt("hue")
    val me = ready.optJSONObject("me")?.optString("id") ?: repo.me.value?.id.orEmpty()
    val myName = ready.optJSONObject("me")?.optString("name") ?: repo.me.value?.name.orEmpty()
    val isMaker = me.isNotEmpty() && me == makerId
    val off = ready.optBoolean("cancelled")
    val peopleRaw = ready.optJSONArray("people")
    var people = (0 until (peopleRaw?.length() ?: 0)).map { peopleRaw!!.getJSONObject(it) }.map { Person(it.optString("who"), it.optJSONObject("answer") ?: JSONObject()) }
    mineNow?.let { m -> people = people.filter { it.who != me } + Person(me, m) }
    val mine = people.firstOrNull { it.who == me }
    val at = planTime(plan)
    val times = plan.optJSONArray("times") ?: JSONArray()
    val bring = (0 until (plan.optJSONArray("bring")?.length() ?: 0)).map { plan.optJSONArray("bring")!!.optString(it) }
    val asks = (0 until (plan.optJSONArray("asks")?.length() ?: 0)).map { plan.optJSONArray("asks")!!.optString(it) }
    val link = "${(System.getProperty("parley.server") ?: app.parley.android.BuildConfig.SERVER).trimEnd('/')}/plan/$id#k=$key"
    val hueFor = { p: Person -> if (p.who == makerId) makerHue else hueOf(p.who) }

    // This person's answer changed: shown at once, then sent.
    fun answer(change: JSONObject) {
        if (off) return
        failed = false
        val next = JSONObject().put("choice", JSONObject.NULL).put("can", JSONArray()).put("bring", JSONArray())
        mine?.answer?.let { m -> m.keys().forEach { k -> next.put(k, m.get(k)) } }
        next.put("name", myName)
        change.keys().forEach { k -> next.put(k, change.get(k)) }
        mineNow = next
        scope.launch {
            val res = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { JSONObject(repo.engine.planAnswer(id, key, next.toString())) }.getOrNull() }
            if (res?.optBoolean("ok") != true) failed = true
        }
    }
    fun toggled(list: List<Int>, i: Int) = JSONArray(if (i in list) list - i else (list + i).sorted())

    val choices = listOf("yes" to t("thread.event.going"), "maybe" to t("thread.event.maybe"), "no" to t("thread.event.cantGo"))
    val groups = choices.map { (value, label) -> Triple(value, label, people.filter { it.choice == value }) }
    val goingHeads = groups[0].third.sumOf { it.heads }
    val spots = if (plan.has("spots") && !plan.isNull("spots")) plan.optInt("spots") else null
    val left = spots?.let { it - goingHeads }
    val full = left != null && left <= 0
    val imGoing = mine?.choice == "yes"
    val myHeads = mine?.heads ?: 1
    val headsMax = 1 + minOf(50, if (left == null) 50 else maxOf(0, left + (if (imGoing) myHeads else 0) - 1))
    // Each part rises in a beat after the one before (enter(i) on the website).
    @Composable
    fun Modifier.enter(i: Int): Modifier {
        val shown = remember { Animatable(0f) }
        LaunchedEffect(Unit) { kotlinx.coroutines.delay(40L * i); shown.animateTo(1f, spring(dampingRatio = 0.87f, stiffness = 380f)) }
        return this.graphicsLayer { alpha = shown.value; translationY = (1f - shown.value) * 12.dp.toPx() }
    }
    val card = Modifier.fillMaxWidth().glass(c, RoundedCornerShape(24.dp), shadow = false)
    val heading = P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 20.sp)

    val ownPhoto = PlanPhotos.remember(id, key, plan.optString("photo").takeIf { it.isNotEmpty() })
    Box(Modifier.fillMaxSize().planBackdrop(plan.optInt("cover"), ownPhoto)) {
        if (burst > 0) androidx.compose.runtime.key(burst) { Confetti(Modifier.zIndex(2f)) }
        Column(Modifier.fillMaxSize().verticalScroll(scroll)) {
            // The cover, as Apple Invites opens an invitation: the picture full and tall, melting at its foot into the same
            // picture blurred behind the whole page; on it, who's hosting, the name large in the middle, when and where.
            Box {
            Box(Modifier.matchParentSize().fadeFoot().planCover(plan.optInt("cover"), ownPhoto).graphicsLayer { if (off) alpha = 0.85f })
            Column(
                Modifier.fillMaxWidth().heightIn(min = 430.dp + top).padding(start = 24.dp, end = 24.dp, top = top + 68.dp, bottom = 22.dp),
                verticalArrangement = Arrangement.Bottom, horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Column(Modifier.enter(0), verticalArrangement = Arrangement.spacedBy(6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    val shade = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.35f), androidx.compose.ui.geometry.Offset(0f, 1f), 18f)
                    Row(Modifier.clip(CircleShape).background(Color.Black.copy(alpha = 0.26f)).padding(start = 4.dp, end = 12.dp, top = 4.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Avatar(makerName, makerHue, "", 22.dp)
                        Txt(t("chats.plan.by", "name" to first(makerName)), P.type.subhead.copy(fontSize = 13.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
                    }
                    val titleStyle = planTitleStyle(plan.optInt("font"), P.type.largeTitle.copy(fontSize = 36.sp, lineHeight = 38.sp, letterSpacing = (-0.9).sp, shadow = shade, textDecoration = if (off) TextDecoration.LineThrough else null))
                    Txt(plan.optString("title"), titleStyle, color = Color.White.copy(alpha = if (off) 0.8f else 1f), weight = titleStyle.fontWeight, align = TextAlign.Center, modifier = Modifier.padding(top = 6.dp))
                    Txt(if (at != null) dayWords(at.optLong("start")) + " · " + hoursWords(at) else t("chats.plan.finding"), P.type.body.copy(fontSize = 16.sp, shadow = shade), color = Color.White, weight = FontWeight.SemiBold, align = TextAlign.Center)
                    plan.optString("place").takeIf { it.isNotBlank() }?.let { Txt(it, P.type.body.copy(fontSize = 15.sp, shadow = shade), color = Color.White.copy(alpha = 0.82f), align = TextAlign.Center, maxLines = 2) }
                }
            }
            TopBar(top, onBack) {
                Row(
                    Modifier.height(40.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.26f)).press(scaleTo = 0.95f) {
                        val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_SUBJECT, plan.optString("title")).putExtra(android.content.Intent.EXTRA_TEXT, link)
                        runCatching { context.startActivity(android.content.Intent.createChooser(send, null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }.onFailure {
                            context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("plan", link))
                            copied = true
                        }
                    }.padding(horizontal = 14.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(if (copied) Lucide.check else Lucide.share2, Color.White, size = 16.dp, stroke = 2f)
                    Txt(if (copied) t("common.copied") else t("common.share"), P.type.subhead.copy(fontSize = 14.sp), color = Color.White, weight = FontWeight.SemiBold)
                }
            }
            }

            Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 40.dp).navigationBarsPadding(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                if (off) Box(card.enter(1).padding(16.dp), contentAlignment = Alignment.Center) {
                    Txt(t("chats.plan.off"), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
                }

                // Into a calendar, made here: Google Calendar's page, or a calendar file. The link isn't put in either (its key would go with it).
                if (at != null && !off) Row(Modifier.enter(1), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    val start = at.optLong("start")
                    val end = if (at.has("end") && !at.isNull("end")) at.optLong("end") else start + 3_600_000L
                    CalChip(Lucide.calendarDays, t("thread.event.calendar.google"), Modifier.weight(1f)) {
                        app.parley.android.ui.thread.openGoogleCalendar(context, plan.optString("title"), start, end, "", plan.optString("place"), plan.optString("details"))
                    }
                    CalChip(Lucide.download, t("thread.event.calendar.file"), Modifier.weight(1f)) {
                        app.parley.android.ui.thread.saveCalendarFile(context, "plan-$id", plan.optString("title"), start, end, "", plan.optString("place"), "", plan.optString("details"), null)
                    }
                }

                // Where, and what it's about.
                val place = plan.optString("place")
                val details = plan.optString("details")
                if (place.isNotBlank() || details.isNotBlank()) Column(card.enter(1).padding(horizontal = 16.dp, vertical = 14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    if (place.isNotBlank()) Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(36.dp).clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.06f)), contentAlignment = Alignment.Center) { Icon(Lucide.mapPin, c.mutedForeground, size = 18.dp, stroke = 1.8f) }
                        Txt(place, P.type.body.copy(fontSize = 15.5.sp, textDecoration = TextDecoration.Underline), weight = FontWeight.Medium, modifier = Modifier.weight(1f).press(scaleTo = 0.98f) {
                            val q = android.net.Uri.encode(place)
                            val maps = android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse("geo:0,0?q=$q")).setPackage("com.google.android.apps.maps").addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
                            try { context.startActivity(maps) } catch (e: Exception) { app.parley.android.ui.thread.openLink(context, "https://maps.google.com/?q=$q") }
                        })
                    }
                    if (details.isNotBlank()) Txt(details, P.type.body.copy(fontSize = 15.sp, lineHeight = 23.sp))
                }

                // Its links, each a row that opens it: a playlist, tickets, a registry.
                val links = plan.optJSONArray("links")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) }.filter { it.optString("url").startsWith("https://") } }.orEmpty()
                if (links.isNotEmpty()) Column(card.enter(1).padding(horizontal = 16.dp, vertical = 6.dp)) {
                    links.forEachIndexed { i, l ->
                        val url = l.optString("url")
                        val label = l.optString("label")
                        if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.08f)))
                        Row(
                            Modifier.fillMaxWidth().heightIn(min = 54.dp).press(scaleTo = 0.98f) { app.parley.android.ui.thread.openLink(context, url) },
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Box(Modifier.size(36.dp).clip(RoundedCornerShape(11.dp)).background(c.foreground.copy(alpha = 0.12f)), contentAlignment = Alignment.Center) { Icon(Lucide.link2, c.foreground, size = 17.dp, stroke = 1.9f) }
                            Column(Modifier.weight(1f).padding(vertical = 8.dp)) {
                                Txt(label.ifBlank { planLinkHost(url) }, P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.Medium, maxLines = 1)
                                if (label.isNotBlank()) Txt(planLinkHost(url), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                            }
                            Icon(Lucide.externalLink, c.mutedForeground, size = 16.dp, stroke = 1.9f)
                        }
                    }
                }

                // Are you in?
                if (!off) Column(card.enter(2).padding(horizontal = 16.dp, vertical = 14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Txt(t("chats.plan.question"), heading, weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                        if (left != null) Box(Modifier.clip(CircleShape).background(if (full) c.danger.copy(alpha = 0.1f) else c.foreground.copy(alpha = 0.06f)).padding(horizontal = 10.dp, vertical = 4.dp)) {
                            Txt(if (full) t("chats.plan.full") else t("chats.plan.spotsLeft", "count" to left), P.type.caption.copy(fontSize = 12.5.sp, fontFeatureSettings = "tnum"), color = if (full) c.danger else c.foreground, weight = FontWeight.SemiBold)
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        choices.forEach { (value, label) ->
                            val on = mine?.choice == value
                            val shut = value == "yes" && full && !imGoing
                            val shape = CircleShape
                            Box(
                                Modifier.weight(1f).height(48.dp).alpha(if (shut) 0.45f else 1f)
                                    .then(if (on) Modifier.metal(c, shape) else Modifier.clip(shape).background(c.foreground.copy(alpha = 0.06f)))
                                    .press(enabled = !shut, scaleTo = 0.96f, haptic = true) {
                                        if (value == "yes" && !imGoing && android.animation.ValueAnimator.areAnimatorsEnabled()) burst++
                                        val change = JSONObject().put("choice", value)
                                        if (value == "yes" && !imGoing && (mine?.plus ?: 0) > 0) change.put("plus", minOf(mine!!.plus, headsMax - 1))
                                        answer(change)
                                    },
                                contentAlignment = Alignment.Center,
                            ) { Txt(if (shut) t("chats.plan.full") else label, P.type.body.copy(fontSize = 15.sp), color = if (on) c.metalText else c.foreground.copy(alpha = 0.85f), weight = FontWeight.SemiBold) }
                        }
                    }
                    // How many are coming, once they're going (or might), when the plan asks.
                    AnimatedVisibility(plan.optBoolean("party") && (mine?.choice == "yes" || mine?.choice == "maybe"), enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
                        Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(c.foreground.copy(alpha = 0.045f)).padding(start = 16.dp, end = 8.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Txt(t("chats.plan.howMany"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium)
                                Txt(if (myHeads > 1) t("chats.plan.withMore", "count" to (myHeads - 1)) else t("chats.plan.justYou"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                            }
                            Stepper(myHeads, 1, maxOf(myHeads, headsMax)) { n -> answer(JSONObject().put("plus", n - 1)) }
                        }
                    }
                    if (failed) Txt(t("chats.plan.failed"), P.type.footnote.copy(fontSize = 13.sp), color = c.danger)
                }

                // Finding a time: which work for each person, how many can make each, and (for its maker) picking one.
                if (times.length() > 1) Column(card.enter(3).padding(start = 8.dp, end = 8.dp, top = 14.dp, bottom = 8.dp)) {
                    Txt(t("chats.plan.whichTimes"), heading, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 8.dp, bottom = 4.dp))
                    for (i in 0 until times.length()) {
                        val time = times.getJSONObject(i)
                        val can = people.filter { i in it.can }
                        val ticked = mine?.can?.contains(i) == true
                        val picked = !plan.isNull("fixed") && plan.optInt("fixed", -1) == i
                        Row(
                            Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(if (picked) c.foreground.copy(alpha = 0.06f) else Color.Transparent).padding(8.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Row(Modifier.weight(1f).press(enabled = !off, scaleTo = 0.98f) { answer(JSONObject().put("can", toggled(mine?.can ?: emptyList(), i))) }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                Box(Modifier.size(24.dp).then(if (ticked) Modifier.metal(c, CircleShape) else Modifier.border(1.5.dp, c.foreground.copy(alpha = 0.3f), CircleShape)), contentAlignment = Alignment.Center) {
                                    if (ticked) Icon(Lucide.check, c.metalText, size = 14.dp, stroke = 3f)
                                }
                                Column(Modifier.weight(1f)) {
                                    Txt(shortDay(time.optLong("start")), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1)
                                    Txt(hoursWords(time) + " · " + t("chats.plan.canMake", "count" to can.size), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                                }
                                Faces(can.take(3).map { it.name to hueFor(it) })
                            }
                            if (isMaker && !off && !picked) Box(Modifier.height(32.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)).press(scaleTo = 0.95f) {
                                scope.launch {
                                    val next = JSONObject(plan.toString()).put("fixed", i)
                                    val note = t("chats.plan.noteTime", "when" to dayWords(time.optLong("start")) + " · " + hoursWords(time))
                                    kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.planChange(id, key, next.toString(), plan.optString("title"), note) } }
                                    tick++
                                }
                            }.padding(horizontal = 12.dp), contentAlignment = Alignment.Center) { Txt(t("chats.plan.pick"), P.type.caption.copy(fontSize = 12.5.sp), weight = FontWeight.SemiBold) }
                            if (picked) Icon(Lucide.check, c.foreground, size = 18.dp, stroke = 2.4f)
                        }
                    }
                }

                // Things to bring: who's bringing what.
                if (bring.isNotEmpty()) Column(card.enter(4).padding(start = 8.dp, end = 8.dp, top = 14.dp, bottom = 8.dp)) {
                    Txt(t("chats.plan.bringTitle"), heading, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 8.dp, bottom = 4.dp))
                    bring.forEachIndexed { i, thing ->
                        val others = people.filter { it.who != me && i in it.bring }
                        val on = mine?.bring?.contains(i) == true
                        Row(Modifier.fillMaxWidth().heightIn(min = 48.dp).padding(horizontal = 8.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Column(Modifier.weight(1f)) {
                                Txt(thing, P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1)
                                if (others.isNotEmpty()) Txt(others.joinToString(", ") { first(it.name) }, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                            }
                            if (!off) BringButton(on) { answer(JSONObject().put("bring", toggled(mine?.bring ?: emptyList(), i))) }
                        }
                    }
                }

                // Its maker's questions: this person's answer to each, and everyone else's under it.
                if (asks.isNotEmpty()) Column(card.enter(4).padding(horizontal = 16.dp, vertical = 14.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Txt(t("chats.plan.questions"), heading, weight = FontWeight.SemiBold)
                    asks.forEachIndexed { i, q ->
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Txt(q, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.Medium)
                            if (!off) ReplyField(mine?.reply(i).orEmpty()) { text ->
                                answer(JSONObject().put("replies", JSONArray(asks.indices.map { j -> if (j == i) text else mine?.reply(j).orEmpty() })))
                            }
                            people.filter { it.who != me && it.reply(i).isNotBlank() }.forEach { p ->
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Avatar(p.name, hueFor(p), "", 22.dp)
                                    Txt(first(p.name) + "  " + p.reply(i), P.type.body.copy(fontSize = 14.sp, lineHeight = 19.sp), modifier = Modifier.padding(top = 1.dp))
                                }
                            }
                        }
                    }
                }

                // Who has answered, by answer.
                Column(card.enter(5).padding(horizontal = 16.dp, vertical = 14.dp).animateContentSize(spring(dampingRatio = 0.9f, stiffness = 380f)), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    if (groups.all { it.third.isEmpty() }) Txt(t("chats.plan.nobody"), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp), color = c.mutedForeground)
                    groups.filter { it.third.isNotEmpty() }.forEach { (_, label, them) ->
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Txt(label + " · " + Fmt.number(them.sumOf { it.heads }), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
                            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                them.forEach { p ->
                                    Row(Modifier.height(32.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)).padding(start = 4.dp, end = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Avatar(p.name, hueFor(p), "", 24.dp)
                                        Txt(if (p.who == me) t("common.you") else p.name, P.type.subhead.copy(fontSize = 13.5.sp), weight = FontWeight.Medium, maxLines = 1)
                                        if (p.plus > 0) Txt("+" + Fmt.number(p.plus), P.type.subhead.copy(fontSize = 13.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground)
                                    }
                                }
                            }
                        }
                    }
                }

                // Its maker's Edit and Call off.
                if (isMaker && !off) Row(Modifier.enter(7).padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(t("chats.plan.edit"), Modifier.weight(1f), ButtonKind.Glass) { PlanSheet.edit(id, key, plan) { tick++ } }
                    Button(t("chats.plan.callOff"), Modifier.weight(1f), ButtonKind.Danger) {
                        Confirm.show(t("chats.plan.callOffTitle"), t("chats.plan.callOffText"), t("chats.plan.callOff"), danger = true) {
                            scope.launch {
                                kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.planCallOff(id, key, plan.optString("title"), t("chats.plan.off")) } }
                                tick++
                            }
                        }
                    }
                }
            }
        }

    }
}

/** The ground under a plan while it opens and loads: near black, so the cover's colours come up out of it. */
private val INVITE_GROUND = Color(0xFF0E0E10)

/**
 * A plan's page wears its own look whatever the app's theme, as Apple Invites does: light words on dark frosted glass over the
 * cover, the chosen answer a white pill. Everything on the page draws from this palette, so no part is left in the app's cream.
 */
internal fun invitePalette(base: app.parley.android.ui.theme.Palette): app.parley.android.ui.theme.Palette = app.parley.android.ui.theme.Dark.copy(
    background = INVITE_GROUND,
    foreground = Color.White,
    card = Color.White.copy(alpha = 0.10f),
    surface = Color(0xFF1C1C1F),
    muted = Color.White.copy(alpha = 0.08f),
    mutedForeground = Color.White.copy(alpha = 0.68f),
    border = Color.White.copy(alpha = 0.14f),
    field = Color.White.copy(alpha = 0.11f),
    glass = Color.White.copy(alpha = 0.13f),
    glassLine = Color.White.copy(alpha = 0.14f),
    glassShadow = Color.Transparent,
    chrome = Color.White.copy(alpha = 0.14f),
    metalTop = Color.White, metalMid = Color(0xFFF3F3F3), metalBottom = Color(0xFFDCDCDC), metalText = Color(0xFF111111),
    danger = base.danger,
)

/** The page's ground: the plan's own cover, blurred out of all detail and dimmed, filling the screen behind everything. */
internal fun Modifier.planBackdrop(cover: Int, photo: androidx.compose.ui.graphics.ImageBitmap? = null): Modifier = this.drawBehind {
    drawRect(INVITE_GROUND)
    (photo ?: PlanCoverArt.of(if (cover in 0..7) cover else 0))?.let { img ->
        // Drawn from a copy a few pixels across, stretched smooth: a blur that costs nothing and looks the same on every phone.
        val tiny = if (photo != null) PlanBlur.ofPhoto(photo) else PlanBlur.of(cover, img)
        drawImage(tiny, srcOffset = androidx.compose.ui.unit.IntOffset.Zero, srcSize = androidx.compose.ui.unit.IntSize(tiny.width, tiny.height), dstSize = androidx.compose.ui.unit.IntSize(size.width.toInt(), size.height.toInt()), filterQuality = androidx.compose.ui.graphics.FilterQuality.High)
    }
    drawRect(Color.Black.copy(alpha = 0.42f))
}

private object PlanBlur {
    private val photos = java.util.WeakHashMap<androidx.compose.ui.graphics.ImageBitmap, androidx.compose.ui.graphics.ImageBitmap>()
    fun ofPhoto(img: androidx.compose.ui.graphics.ImageBitmap): androidx.compose.ui.graphics.ImageBitmap = synchronized(photos) {
        photos.getOrPut(img) {
            val small = android.graphics.Bitmap.createScaledBitmap(img.asAndroidBitmap(), 12, 8, true)
            android.graphics.Bitmap.createScaledBitmap(small, 96, 64, true).asImageBitmap()
        }
    }
    private val kept = HashMap<Int, androidx.compose.ui.graphics.ImageBitmap>()
    fun of(cover: Int, img: androidx.compose.ui.graphics.ImageBitmap): androidx.compose.ui.graphics.ImageBitmap = synchronized(kept) {
        kept.getOrPut(cover) {
            // Down to a sliver, then up to a size that stretches smoothly: two steps keep it soft rather than blocky.
            val small = android.graphics.Bitmap.createScaledBitmap(img.asAndroidBitmap(), 12, 8, true)
            android.graphics.Bitmap.createScaledBitmap(small, 96, 64, true).asImageBitmap()
        }
    }
}

/** The cover fading out at its foot into the page behind it. */
internal fun Modifier.fadeFoot(): Modifier = this
    .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }
    .drawWithContent {
        drawContent()
        drawRect(androidx.compose.ui.graphics.Brush.verticalGradient(0.55f to Color.Black, 1f to Color.Transparent), blendMode = androidx.compose.ui.graphics.BlendMode.DstIn)
    }

@Composable
private fun TopBar(top: androidx.compose.ui.unit.Dp, onBack: () -> Unit, end: @Composable () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = top + 12.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.size(40.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.26f)).press(scaleTo = 0.94f, onClick = onBack),
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.arrowLeft, Color.White, size = 20.dp, stroke = 2f) }
        Spacer(Modifier.weight(1f))
        end()
    }
}

@Composable
private fun CalChip(icon: LineIcon, label: String, modifier: Modifier, onClick: () -> Unit) {
    val c = P.colors
    Row(
        modifier.height(44.dp).glass(c, CircleShape).press(scaleTo = 0.97f, onClick = onClick).padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
    ) {
        Icon(icon, c.foreground, size = 15.dp, stroke = 2f)
        Txt(label, P.type.subhead.copy(fontSize = 13.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
    }
}

/** A few faces of the people who can make a time, overlapping. */
@Composable
private fun Faces(faces: List<Pair<String, Int>>) {
    if (faces.isEmpty()) return
    val bg = P.colors.background
    Row {
        faces.forEachIndexed { i, (name, hue) ->
            Box(Modifier.offset(x = (-8 * i).dp).border(2.dp, bg, CircleShape)) { Avatar(name, hue, "", 24.dp) }
        }
    }
}

/** plan-view.tsx BringButton: "I'll bring it", or, once picked, a tick and You on metal. */
@Composable
private fun BringButton(on: Boolean, onClick: () -> Unit) {
    val c = P.colors
    val metal by androidx.compose.animation.core.animateFloatAsState(if (on) 1f else 0f, tween(200), label = "bring")
    Box(Modifier.height(36.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)).press(scaleTo = 0.96f, onClick = onClick), contentAlignment = Alignment.Center) {
        Box(Modifier.matchParentSize().graphicsLayer { alpha = metal }.metal(c, CircleShape))
        Txt(t("chats.plan.illBring"), P.type.subhead.copy(fontSize = 13.5.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 14.dp).graphicsLayer { alpha = 1f - metal; translationY = -metal * 6.dp.toPx() })
        Row(Modifier.graphicsLayer { alpha = metal; translationY = (1f - metal) * 6.dp.toPx() }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Icon(Lucide.check, c.metalText, size = 14.dp, stroke = 2.6f)
            Txt(t("common.you"), P.type.subhead.copy(fontSize = 13.5.sp), color = c.metalText, weight = FontWeight.SemiBold)
        }
    }
}

/** One answer to a plan's question: kept as typed, sent when Done is pressed or the field is left (only if it changed). */
@Composable
private fun ReplyField(value: String, onSave: (String) -> Unit) {
    val c = P.colors
    var text by remember(value) { mutableStateOf(value) }
    var focused by remember { mutableStateOf(false) }
    val save = { if (text.trim() != value.trim()) onSave(text.trim()) }
    Box(Modifier.fillMaxWidth().heightIn(min = 44.dp).clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.05f)).padding(horizontal = 12.dp, vertical = 11.dp)) {
        if (text.isEmpty()) Txt(t("chats.plan.yourReply"), P.type.body.copy(fontSize = 14.5.sp), color = c.mutedForeground)
        androidx.compose.foundation.text.BasicTextField(
            value = text,
            onValueChange = { text = it.take(200) },
            textStyle = P.type.body.copy(fontSize = 14.5.sp, color = c.foreground),
            cursorBrush = androidx.compose.ui.graphics.SolidColor(c.foreground),
            keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(imeAction = androidx.compose.ui.text.input.ImeAction.Done),
            keyboardActions = androidx.compose.foundation.text.KeyboardActions(onDone = { save() }),
            modifier = Modifier.fillMaxWidth().onFocusChanged { f -> if (focused && !f.isFocused) save(); focused = f.isFocused },
        )
    }
}

/** A short burst of confetti falling from the top, once (plan-view.tsx Confetti): thin paper pieces turning as they fall. */
private val CONFETTI = listOf(0xFFFFFFFF, 0xFFFFD66B, 0xFFFF8FA3, 0xFF8FD3FF, 0xFFB8F28C, 0xFFC9A7FF)

@Composable
private fun Confetti(modifier: Modifier) {
    class Piece(val x: Float, val drift: Float, val delay: Float, val fall: Float, val spin: Float, val w: Float, val h: Float, val colour: Color)
    val pieces = remember {
        val r = java.util.Random()
        List(64) { i -> Piece(r.nextFloat(), (r.nextFloat() - 0.5f) * 140f, r.nextFloat() * 0.25f, 1.3f + r.nextFloat() * 0.9f, (if (r.nextBoolean()) -1 else 1) * (360f + r.nextFloat() * 540f), 6f + r.nextFloat() * 5f, 9f + r.nextFloat() * 7f, Color(CONFETTI[i % CONFETTI.size])) }
    }
    val time = remember { Animatable(0f) }
    LaunchedEffect(Unit) { time.animateTo(2.5f, androidx.compose.animation.core.tween(2500, easing = androidx.compose.animation.core.LinearEasing)) }
    androidx.compose.foundation.Canvas(modifier.fillMaxSize()) {
        val now = time.value
        val ease = androidx.compose.animation.core.CubicBezierEasing(0.2f, 0.6f, 0.4f, 1f)
        pieces.forEach { p ->
            val k = ((now - p.delay) / p.fall).coerceIn(0f, 1f)
            if (k <= 0f || k >= 1f) return@forEach
            val e = ease.transform(k)
            val y = -24.dp.toPx() + e * (size.height * 1.05f + 24.dp.toPx())
            val x = p.x * size.width + e * p.drift.dp.toPx()
            val a = if (k < 0.8f) 1f else (1f - k) / 0.2f
            // Turning over as it falls: its width narrows and widens, as a flat piece of paper does.
            val flip = kotlin.math.abs(kotlin.math.cos(Math.toRadians((p.spin * 1.5f * e).toDouble()))).toFloat().coerceAtLeast(0.15f)
            rotate(p.spin * e, pivot = Offset(x, y)) {
                drawRoundRect(p.colour.copy(alpha = a), topLeft = Offset(x - p.w.dp.toPx() * flip / 2, y - p.h.dp.toPx() / 2), size = androidx.compose.ui.geometry.Size(p.w.dp.toPx() * flip, p.h.dp.toPx()), cornerRadius = androidx.compose.ui.geometry.CornerRadius(2.dp.toPx()))
            }
        }
    }
}
