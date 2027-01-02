package app.parley.android.ui.chats

import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.underKeys
import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.redGlass
import app.parley.android.ui.components.hinted
import app.parley.android.ui.components.glassTop
import app.parley.android.ui.components.clearGlass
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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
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
import app.parley.android.ui.components.Sheets
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.withTransform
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
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.inked
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// A plan inside the app (plan-view.tsx PlanView and PlanOverlay): opened from its card in a chat, the card grows into the page,
// as an iPhone opens an app from its icon, and goes back into it on Back. Everything the website's page has: who made it, when
// and where, Are you in?, the times to choose between, things to bring, its questions, who's coming, and its maker's Edit and
// Call off. Answers are sealed with the plan's key, which lives only in its link.

/** lib/hues.ts CHAT_HUES, and plan-parts.tsx hueOf: the colour a person's face takes on a plan. */
private val CHAT_HUES = listOf(24, 200, 330, 150, 280, 15, 230, 60, 120, 300, 170)

internal fun planHue(who: String): Int = hueOf(who)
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
internal class Person(val who: String, val answer: JSONObject, val waiting: Boolean = false) {
    val note: String get() = answer.optString("note").trim()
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
    private var full by mutableStateOf(false)

    /** Open all the way: nothing under it can be seen, so it isn't drawn (AppRoot.kt). */
    val covers: Boolean get() = full && open != null && !leaving
    val up: Boolean get() = open != null

    /** Gone at once (an account signed out, another one in). */
    fun close() {
        GiftStages.close()
        open = null
        leaving = false
        PlanAlbumDrawer.close()
        InviteSheets.clear()
    }

    fun show(id: String, key: String, from: Rect?) {
        leaving = false
        full = false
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
                fade.snapTo(1f)
                full = true
            } else {
                full = false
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
            // A gift being given or opened, over the page (GiftStage.kt).
            androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.theme.LocalPalette provides invitePalette(c)) { GiftStages.Host() }
            // Its album, over the page, in the app's own light or dark.
            PlanAlbumDrawer.Host()
        }
    }
}

/** What a person can do on a plan's page; none of it on a preview. */
internal class PlanActs(
    val answer: (JSONObject) -> Unit,
    val pickTime: (Int) -> Unit,
    val sendNote: () -> Unit,
    val invite: () -> Unit,
    val failed: Boolean,
    /** Its maker starts it again as a new plan (Duplicate). */
    val again: () -> Unit = {},
    /** The plan was read again after a photo was added or taken out. */
    val refresh: () -> Unit = {},
    /** People waiting to be let in, for its maker; and letting one in, or taking an answer out. */
    val queue: List<Person> = emptyList(),
    val guest: (String, Boolean) -> Unit = { _, _ -> },
    /** Its maker changes the money its costs are in. */
    val currency: (String) -> Unit = {},
)

@Composable
private fun PlanView(id: String, key: String, scroll: androidx.compose.foundation.ScrollState, onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    var tick by remember { mutableIntStateOf(0) }
    var page by remember { mutableStateOf<String?>(null) }
    // Read once, off the thread that draws: read as the page was drawn, it was read again for every small change on it.
    var read by remember { mutableStateOf<JSONObject?>(null) }
    // What this person just changed, shown at once while it goes (and kept if it doesn't).
    var mineNow by remember { mutableStateOf<JSONObject?>(null) }
    var failed by remember { mutableStateOf(false) }
    // Confetti when this person says they're going, as Apple Invites cheers a yes.
    var burst by remember { mutableIntStateOf(0) }
    LaunchedEffect(id, tick) {
        while (true) {
            val got = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.planPage(id, key) }.getOrDefault("") }
            if (got.isNotEmpty()) {
                // (The same again changes nothing, so nothing is drawn again.)
                if (got != page) { val whole = if (got.startsWith("{")) kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { runCatching { JSONObject(got) }.getOrNull() } else null; read = whole; page = got }
                mineNow = null
            }
            app.parley.android.data.rest(30_000)
        }
    }
    val top = app.parley.android.ui.components.pageTop()
    val raw = page
    if (raw == "gone" || raw == "badKey") {
        Box(Modifier.fillMaxSize()) {
            Column(Modifier.align(Alignment.Center).padding(32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.size(64.dp).glass(c, RoundedCornerShape(22.dp)), contentAlignment = Alignment.Center) { Icon(Lucide.calendarOff, c.mutedForeground, size = 28.dp, stroke = 1.6f) }
                Txt(t("chats.plan.goneTitle"), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
                Txt(t("chats.plan.goneText"), P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), color = c.mutedForeground, align = TextAlign.Center)
            }
            TopBar(top, onBack) {}
        }
        return
    }
    val ready = if (raw?.startsWith("{") == true) read else null
    if (ready == null) {
        // Waiting for it: the cover's place and two tiles, softly.
        Column(Modifier.fillMaxSize()) {
            Box(Modifier.fillMaxWidth().height(330.dp + top).background(c.foreground.copy(alpha = 0.06f))) { TopBar(top, onBack) {} }
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.fillMaxWidth().height(68.dp).clip(RoundedCornerShape(34.dp)).background(c.foreground.copy(alpha = 0.05f)))
                Box(Modifier.fillMaxWidth().height(128.dp).clip(RoundedCornerShape(28.dp)).background(c.foreground.copy(alpha = 0.05f)))
            }
        }
        return
    }

    val plan = ready.optJSONObject("plan") ?: JSONObject()
    val creator = ready.optJSONObject("creator") ?: JSONObject()
    val makerId = creator.optString("id")
    val me = ready.optJSONObject("me")?.optString("id") ?: repo.me.value?.id.orEmpty()
    val myName = ready.optJSONObject("me")?.optString("name") ?: repo.me.value?.name.orEmpty()
    val isMaker = me.isNotEmpty() && me == makerId
    val off = ready.optBoolean("cancelled")
    val peopleRaw = ready.optJSONArray("people")
    var people = (0 until (peopleRaw?.length() ?: 0)).map { peopleRaw!!.getJSONObject(it) }.map { Person(it.optString("who"), it.optJSONObject("answer") ?: JSONObject(), it.optBoolean("waiting")) }
    // Its maker lets each guest in: someone waiting counts nowhere yet, and only the maker and they themselves see it.
    val approve = ready.optBoolean("approve")
    val queue = people.filter { it.waiting && it.choice.isNotEmpty() && it.choice != "no" && it.who != me }
    val meWaiting = people.any { it.who == me && it.waiting }
    people = people.filter { !it.waiting || it.who == me }
    mineNow?.let { m -> people = people.filter { it.who != me } + Person(me, m, meWaiting || (approve && !isMaker && people.none { it.who == me })) }
    val mine = people.firstOrNull { it.who == me }
    val at = planTime(plan)
    val link = planPageLink(id, key)

    // This person's answer changed: shown at once, then sent. Everything of it so far is kept, with the change over it.
    fun answer(change: JSONObject) {
        if (off || myName.isBlank()) return
        failed = false
        val wasGoing = mine?.choice == "yes"
        val next = JSONObject().put("choice", JSONObject.NULL).put("can", JSONArray()).put("bring", JSONArray())
        mine?.answer?.let { m -> m.keys().forEach { k -> next.put(k, m.get(k)) } }
        next.put("name", myName)
        change.keys().forEach { k -> next.put(k, change.get(k)) }
        if (next.optString("note").isBlank()) next.remove("note")
        if (!wasGoing && next.optString("choice") == "yes" && (isMaker || !approve) && android.animation.ValueAnimator.areAnimatorsEnabled()) burst++
        mineNow = next
        scope.launch {
            val res = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { JSONObject(repo.engine.planAnswer(id, key, next.toString())) }.getOrNull() }
            if (res?.optBoolean("ok") != true) failed = true
        }
    }
    val change = { next: JSONObject, title: String, body: String ->
        scope.launch {
            kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.tried { repo.engine.planChange(id, key, next.toString(), title, body) } }
            tick++
        }
        Unit
    }
    val ownPhoto = PlanPhotos.remember(id, key, plan.optString("photo").takeIf { it.isNotEmpty() })
    val shownPhoto = ownPhoto
    val acts = PlanActs(
        answer = { answer(it) },
        pickTime = { i ->
            val time = plan.optJSONArray("times")?.optJSONObject(i)
            if (time != null) change(JSONObject(plan.toString()).put("fixed", i), plan.optString("title"), t("chats.plan.noteTime", "when" to whenWords(time.optLong("start"))))
        },
        sendNote = {
            var text by mutableStateOf("")
            InviteSheets.show(t("chats.plan.sendNote")) { closeSheet ->
                Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    InviteField(text, { text = it }, t("chats.plan.updateHint"), lines = 3, max = 280)
                    InviteButton(t("chats.plan.sendNote"), enabled = text.isNotBlank()) {
                        val words = text.trim()
                        val news = JSONArray()
                        plan.optJSONArray("news")?.let { a -> for (i in maxOf(0, a.length() - 19) until a.length()) news.put(a.get(i)) }
                        news.put(JSONObject().put("at", System.currentTimeMillis()).put("text", words))
                        change(JSONObject(plan.toString()).put("news", news), plan.optString("title"), first(creator.optString("name")) + ": " + words)
                        closeSheet()
                    }
                }
            }
        },
        invite = {
            InviteSheets.show(t("chats.plan.inviteGuests")) { closeSheet ->
                Column(Modifier.fillMaxWidth().padding(top = 10.dp, bottom = 30.dp)) {
                    InviteActions(id, key, link, plan.optString("title"), heading = false) { closeSheet() }
                }
            }
        },
        failed = failed,
        again = { PlanSheet.duplicate(plan, shownPhoto) },
        refresh = { tick++ },
        queue = if (isMaker) queue else emptyList(),
        currency = { change(JSONObject(plan.toString()).put("currency", it), "", "") },
        guest = { who, letIn ->
            scope.launch {
                val res = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { JSONObject(repo.engine.planGuest(id, who, letIn)) }.getOrNull() }
                if (res?.optBoolean("ok") != true) failed = true
                tick++
            }
        },
    )
    // An animated background comes sealed, the first time it is seen on this phone (invite-scene.tsx); asked for less motion, it is simply there.
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val style = if (off) null else planStyle(plan)
    val invite = remember(id, style != null) { style?.let { Invite(it, opened = still || it.open == "none" || Invite.wasOpened(id)) } }
    if (style != null && invite != null && invite.style != style) invite.style = style
    val song = plan.optJSONObject("song")?.optString("id")?.takeIf { it.isNotEmpty() }
    val music = rememberInviteMusic(if (off) null else InviteDraw.tune(plan.optInt("cover"), plan.optString("photo").isNotEmpty(), plan.optString("tune").takeIf { it.isNotEmpty() }, song)) { song?.let { InviteSong.fetch(id, key, it) } }
    Box(Modifier.fillMaxSize()) {
        val album = ready.optJSONArray("photos")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } }.orEmpty()
        PlanContent(plan, makerId, creator.optString("name"), creator.optInt("hue"), me, people, off, ownPhoto, scroll, top, acts, ref = id to key, album = album, invite = invite, gifts = GiftKept.list(ready), myName = myName) {
            TopBar(top, onBack) {
                // Add to a calendar, and everything else (share it, copy its link; for its maker, change it or call it off).
                // A key each, so the menu comes out of the one pressed.
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (music.has) Box(
                        Modifier.size(44.dp).liquidGlass(P.colors, CircleShape).semantics { contentDescription = t("status.music.title"); selected = music.on }.press(scaleTo = 0.92f) { if (music.on) music.stop() else music.play() },
                        contentAlignment = Alignment.Center,
                    ) { MusicBars(music.on) }
                    if (at != null && !off) app.parley.android.ui.components.CircleButton(Lucide.calendarPlus, t("thread.event.calendar.action")) {
                            val start = at.optLong("start")
                            val end = if (at.has("end") && !at.isNull("end")) at.optLong("end") else start + 3_600_000L
                            planMenu(t("thread.event.calendar.title"), null, listOf(
                                PlanAct(Lucide.calendarDays, t("thread.event.calendar.google"), app = app.parley.android.ui.components.GOOGLE_CALENDAR) {
                                    app.parley.android.ui.thread.openGoogleCalendar(context, plan.optString("title"), start, end, "", plan.optString("place"), plan.optString("details"))
                                },
                                PlanAct(Lucide.download, t("thread.event.calendar.file")) {
                                    app.parley.android.ui.thread.saveCalendarFile(context, "plan-$id", plan.optString("title"), start, end, "", plan.optString("place"), "", plan.optString("details"), null)
                                },
                            ))
                    }
                    app.parley.android.ui.components.CircleButton(Lucide.ellipsis, t("common.more")) {
                            planMenu(plan.optString("title"), null, listOfNotNull(
                                if (off) null else PlanAct(Lucide.share, t("chats.plan.shareLink")) {
                                    val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_SUBJECT, plan.optString("title")).putExtra(android.content.Intent.EXTRA_TEXT, link)
                                    runCatching { context.startActivity(android.content.Intent.createChooser(send, null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
                                },
                                PlanAct(Lucide.link2, t("chats.plan.copyLink")) {
                                    context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("plan", link))
                                    Toasts.show(t("common.copied"))
                                },
                                if (isMaker && !off) PlanAct(Lucide.pencil, t("chats.plan.edit")) { PlanSheet.edit(id, key, plan) { tick++ } } else null,
                                if (isMaker) PlanAct(Lucide.copy, t("chats.plan.duplicate")) { PlanSheet.duplicate(plan, ownPhoto) } else null,
                                if (isMaker && !off) PlanAct(Lucide.ban, t("chats.plan.callOff"), danger = true) {
                                    planConfirm(t("chats.plan.callOffTitle"), t("chats.plan.callOffText"), t("chats.plan.callOff")) {
                                        scope.launch {
                                            kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.tried { repo.engine.planCallOff(id, key, plan.optString("title"), t("chats.plan.off")) } }
                                            tick++
                                        }
                                    }
                                } else null,
                            ))
                    }
                }
            }
        }
        if (invite != null && invite.fresh) {
            val face = PlanPhotos.rememberSmall(id, key, plan.optString("hostPhoto").takeIf { it.isNotEmpty() })
            val src = remember(makerId) { runCatching { repo.person(makerId)?.photo }.getOrNull().orEmpty() }
            InviteSeal(invite, first(creator.optString("name")), { PlanFace(creator.optString("name"), creator.optInt("hue"), face, 92.dp, src = src) }, plan.optString("hello"), waxOf(plan.optString("wax"), creator.optString("name")), plan.optInt("font")) {
                Invite.keepOpened(id)
                invite.open()
                music.play()
            }
        }
        if (burst > 0) androidx.compose.runtime.key(burst) { Confetti(Modifier.zIndex(2f)) }
    }
}

/**
 * A plan's page as Apple Invites lays an invitation out: its picture full and tall at the top, melting into the colour the
 * page takes from it; its name large in the middle, when and where under it; the reply as one capsule of three (for its maker:
 * Send a Note and Invite Guests); then tiles, each with its words in the middle: who's hosting and what it's about, who's
 * coming, where, its links, and the rest a plan here has (times to choose between, things to bring, questions).
 * `act` null: a preview, nothing on it live. `bar`: what sits over the top of the picture.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun PlanContent(
    plan: JSONObject, makerId: String, makerName: String, makerHue: Int, me: String, people: List<Person>, off: Boolean,
    photo: androidx.compose.ui.graphics.ImageBitmap?, scroll: androidx.compose.foundation.ScrollState, top: androidx.compose.ui.unit.Dp,
    act: PlanActs?,
    // The plan itself (its id and key), for the pictures it carries, and its photos as the server lists them. A preview has neither.
    ref: Pair<String, String>? = null, album: List<JSONObject> = emptyList(),
    // The place's small map as just drawn, for a plan not yet made (a preview).
    placeMap: androidx.compose.ui.graphics.ImageBitmap? = null,
    // An animated background, as this page is opening it; none on a preview, which has it open already.
    invite: Invite? = null,
    /** Gifts sent from it: all of them for its maker, else this person's own. */
    gifts: List<GiftKept> = emptyList(), myName: String = "",
    bar: @Composable () -> Unit,
) {
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val cover = plan.optInt("cover")
    val tint = PlanTint.of(cover, photo)
    val accent = PlanTint.accent(tint)
    val isMaker = me.isNotEmpty() && me == makerId
    val mine = people.firstOrNull { it.who == me }
    val at = planTime(plan)
    val times = plan.optJSONArray("times") ?: JSONArray()
    val bring = (0 until (plan.optJSONArray("bring")?.length() ?: 0)).map { plan.optJSONArray("bring")!!.optString(it) }
    val asks = (0 until (plan.optJSONArray("asks")?.length() ?: 0)).map { plan.optJSONArray("asks")!!.optString(it) }
    val hueFor = { p: Person -> if (p.who == makerId) makerHue else hueOf(p.who) }
    fun toggled(list: List<Int>, i: Int) = JSONArray(if (i in list) list - i else (list + i).sorted())

    // Going, Not going, Maybe: the order Apple Invites asks in.
    val choices = listOf("yes" to t("thread.event.going"), "no" to t("thread.event.cantGo"), "maybe" to t("thread.event.maybe"))
    val groups = choices.map { (value, label) -> Triple(value, label, people.filter { it.choice == value && !it.waiting }.sortedByDescending { it.who == makerId }) }
    val goingHeads = groups[0].third.sumOf { it.heads }
    val spots = if (plan.has("spots") && !plan.isNull("spots")) plan.optInt("spots") else null
    // A plan whose maker set no limit still holds PLAN_GOING_MAX; the spots left are said once its maker set one, or few are.
    val left = (spots ?: PLAN_GOING_MAX) - goingHeads
    val full = left <= 0
    val saysLeft = spots != null || left <= 10
    val imGoing = mine?.choice == "yes"
    val myHeads = mine?.heads ?: 1
    val headsMax = 1 + minOf(9, maxOf(0, left + (if (imGoing) myHeads else 0) - 1))
    // Each part rises in a beat after the one before (enter(i) on the website).
    @Composable
    fun Modifier.enter(i: Int): Modifier {
        val shown = remember { Animatable(0f) }
        LaunchedEffect(Unit) { kotlinx.coroutines.delay(40L * i); shown.animateTo(1f, spring(dampingRatio = 0.87f, stiffness = 380f)) }
        return this.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = shown.value; translationY = (1f - shown.value) * 12.dp.toPx() }
    }
    val label = P.type.subhead.copy(fontSize = 15.sp, lineHeight = 19.sp)
    val hostFace = PlanPhotos.rememberSmall(ref?.first.orEmpty(), ref?.second, plan.optString("hostPhoto").takeIf { it.isNotEmpty() })
    val hostSrc = remember(makerId) { if (makerId.isEmpty()) "" else runCatching { ParleyApp.instance.repo.person(makerId)?.photo }.getOrNull().orEmpty() }
    val reply = { start: String ->
        if (act != null && !off) replySheet(start, plan.optBoolean("party"), headsMax, mine, full && !imGoing, choices) { act.answer(it) }
    }

    // The keys over the page are glass over what goes by under them.
    val behind = com.kyant.backdrop.backdrops.rememberLayerBackdrop()
    val live = invite ?: remember(cover, photo) { if (off) null else planStyle(plan)?.let { Invite(it, opened = true) } }
    val born = remember { System.currentTimeMillis() }
    PlanStage(cover, photo, { (scroll.value / 900f).coerceIn(0f, 0.8f) }, live) { if (live?.shown != false) Box(Modifier.fillMaxSize()) {
        Column(Modifier.fillMaxSize().glassSource(behind).glassTop(P.colors, wash = 0f, shown = { scroll.value / 60.dp.toPx() - 1f }) { (top + 62.dp).toPx() }.verticalScroll(scroll).underKeys()) {
            // On the picture: the name, when and where.
            Box {
                Column(
                    Modifier.fillMaxWidth().then(if (live != null && !off) Modifier.pointerInput(live) { detectTapGestures { live.toss(it.x / density, it.y / density) } } else Modifier).heightIn(min = (if (live != null) 500.dp else 440.dp) + top).padding(start = 24.dp, end = 24.dp, top = top + 68.dp, bottom = 14.dp).enter(0),
                    verticalArrangement = Arrangement.Bottom, horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                // A soft shade behind the words, as tall as they are and with no edge to it, so they read on a bright picture as on a dark one.
                Column(
                    Modifier.fillMaxWidth().then(if (live == null) Modifier.plainShade() else Modifier),
                    verticalArrangement = Arrangement.spacedBy(5.dp), horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    val shade = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.35f), Offset(0f, 1f), 18f)
                    val size = titleSize(plan.optString("title"))
                    val titleStyle = planTitleStyle(plan.optInt("font"), P.type.largeTitle.copy(fontSize = size.sp, lineHeight = (size * 1.15f).sp, letterSpacing = (-0.9).sp, shadow = shade, textDecoration = if (off) TextDecoration.LineThrough else null))
                    if (invite?.fresh == true) InviteWords(plan.optString("title"), titleStyle, Modifier.padding(bottom = 5.dp), plan.optInt("ink"))
                    else InkTxt(plan.optString("title"), titleStyle, if (off) 0 else plan.optInt("ink"), Modifier.padding(bottom = 5.dp), alpha = if (off) 0.8f else 1f)
                    Txt(if (at != null) whenWords(at.optLong("start")) + (if (at.has("end") && !at.isNull("end")) " – " + Fmt.clock(at.optLong("end")) else "") else t("chats.plan.finding"), P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp, shadow = shade), color = Color.White.copy(alpha = 0.94f), align = TextAlign.Center)
                    plan.optString("place").takeIf { it.isNotBlank() }?.let { Txt(it, P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp, shadow = shade), color = Color.White.copy(alpha = 0.94f), align = TextAlign.Center, maxLines = 2) }
                    if (live != null && at != null && plan.optBoolean("count", true) && at.optLong("start") > born) InviteCountdown(at.optLong("start"), Modifier.padding(top = 12.dp))
                }
                }
            }

            Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 40.dp).navigationBarsPadding(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                // Called off: who by, in their words; and for its maker, the way to start it again.
                if (off) Column(Modifier.fillMaxWidth().tile().enter(1).padding(18.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(Lucide.calendarOff, accent, size = 22.dp, stroke = 1.8f)
                    Txt(if (isMaker) t("chats.plan.offYou") else t("chats.plan.offBy", "name" to first(makerName)), P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold, align = TextAlign.Center, modifier = Modifier.padding(top = 6.dp))
                    if (isMaker && act != null) Row(
                        Modifier.padding(top = 12.dp).height(42.dp).glass(P.colors, CircleShape).press(scaleTo = 0.96f, haptic = true) { act.again() }.padding(horizontal = 20.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Icon(Lucide.copy, Color.White, size = 16.dp, stroke = 2f)
                        Txt(t("chats.plan.duplicate"), P.type.subhead.copy(fontSize = 15.sp), color = Color.White, weight = FontWeight.SemiBold)
                    }
                }

                // The reply: one capsule of three. Its maker has Send a Note and Invite Guests in its place.
                if (!off && isMaker && act != null) Row(Modifier.fillMaxWidth().enter(1), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    listOf(Triple(Lucide.megaphone, t("chats.plan.sendNote"), act.sendNote), Triple(Lucide.share, t("chats.plan.inviteGuests"), act.invite)).forEach { (icon, words, go) ->
                        Column(
                            Modifier.weight(1f).height(68.dp).tile(RoundedCornerShape(34.dp)).press(scaleTo = 0.97f, haptic = true, onClick = go),
                            verticalArrangement = Arrangement.spacedBy(3.dp, Alignment.CenterVertically), horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Icon(icon, accent, size = 19.dp, stroke = 1.9f)
                            Txt(words, P.type.subhead.copy(fontSize = 15.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
                        }
                    }
                }
                if (!off && !(isMaker && act != null)) Column(Modifier.enter(1), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(Modifier.fillMaxWidth().height(68.dp).tile(RoundedCornerShape(34.dp)).padding(5.dp), verticalAlignment = Alignment.CenterVertically) {
                        choices.forEachIndexed { i, (value, words) ->
                            val on = mine?.choice == value
                            val shut = value == "yes" && full && !imGoing
                            val (icon, ink) = when (value) {
                                "yes" -> Lucide.circleCheck to Color(0xFF1F9D49)
                                "no" -> Lucide.circleX to Color(0xFFD5443C)
                                else -> Lucide.circleHelp to Color(0xFFB47A0C)
                            }
                            // A fine line between two that aren't chosen, as a segmented control has.
                            if (i > 0) Box(Modifier.size(width = 1.dp, height = 30.dp).background(Color.White.copy(alpha = if (on || mine?.choice == choices[i - 1].first) 0f else 0.14f)))
                            Column(
                                Modifier.weight(1f).fillMaxHeight().alpha(if (shut) 0.45f else 1f).clip(RoundedCornerShape(29.dp)).background(if (on) Color(0xFFF6F4EE) else Color.Transparent)
                                    .semantics { selected = on }.press(enabled = !shut && act != null, scaleTo = 0.96f, haptic = true) { reply(value) },
                                verticalArrangement = Arrangement.spacedBy(3.dp, Alignment.CenterVertically), horizontalAlignment = Alignment.CenterHorizontally,
                            ) {
                                Icon(icon, if (on) ink else Color.White.copy(alpha = 0.92f), size = 19.dp, stroke = 1.9f)
                                Txt(if (shut) t("chats.plan.full") else words, P.type.subhead.copy(fontSize = 15.sp), color = if (on) ink else Color.White, weight = FontWeight.SemiBold, maxLines = 1)
                            }
                        }
                    }
                    val imWaiting = mine?.waiting == true && mine.choice.isNotEmpty() && mine.choice != "no"
                    if (imWaiting) Txt(t("errors.calls.waitApproval"), P.type.footnote.copy(fontSize = 13.5.sp), color = Color.White, weight = FontWeight.Medium, align = TextAlign.Center)
                    if (saysLeft && !imWaiting) Txt(if (full) t("chats.plan.full") else t("chats.plan.spotsLeft", "count" to left), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = Color.White.copy(alpha = 0.8f))
                    if (act?.failed == true) Txt(t("chats.plan.failed"), P.type.footnote.copy(fontSize = 13.sp), color = Color.White, align = TextAlign.Center)
                }

                // People waiting to be let in: said here, where its maker looks first, and opened as the guest list.
                val queue = act?.queue.orEmpty()
                val showGuests = { guestList(groups, makerId, makerName, makerHue, me, hostFace, hostSrc, if (isMaker && !off) act else null) }
                if (!off && queue.isNotEmpty()) Row(
                    Modifier.fillMaxWidth().heightIn(min = 60.dp).tile().enter(2).press(scaleTo = 0.98f) { showGuests() }.padding(start = 12.dp, end = 20.dp, top = 8.dp, bottom = 8.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy((-10).dp)) { queue.take(3).forEach { PlanFace(it.name, hueFor(it), null, 36.dp) } }
                    Txt(t("chats.requests.reviewGroup"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
                    Txt(Fmt.number(queue.size), P.type.body.copy(fontSize = 15.sp, fontFeatureSettings = "tnum"), color = accent, weight = FontWeight.SemiBold)
                }

                // Finding a time: which work for each person, how many can make each, and (for its maker) picking one.
                if (times.length() > 1 && !off) Column(Modifier.fillMaxWidth().tile().enter(2).padding(start = 8.dp, end = 8.dp, top = 16.dp, bottom = 8.dp)) {
                    TileHead(Lucide.calendarClock, t("chats.plan.whichTimes"), accent, Modifier.padding(start = 12.dp, end = 12.dp, bottom = 6.dp))
                    for (i in 0 until times.length()) {
                        val time = times.getJSONObject(i)
                        val can = people.filter { i in it.can }
                        val ticked = mine?.can?.contains(i) == true
                        val picked = !plan.isNull("fixed") && plan.optInt("fixed", -1) == i
                        Row(
                            Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(if (picked) Color.White.copy(alpha = 0.1f) else Color.Transparent).padding(8.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Row(Modifier.weight(1f).press(enabled = !off && act != null && me.isNotEmpty(), scaleTo = 0.98f) { act?.answer?.invoke(JSONObject().put("can", toggled(mine?.can ?: emptyList(), i))) }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                Box(Modifier.size(24.dp).then(if (ticked) Modifier.metal(c, CircleShape) else Modifier.border(1.5.dp, c.foreground.copy(alpha = 0.4f), CircleShape)), contentAlignment = Alignment.Center) {
                                    if (ticked) Icon(Lucide.check, c.metalText, size = 14.dp, stroke = 3f)
                                }
                                Column(Modifier.weight(1f)) {
                                    Txt(shortDay(time.optLong("start")), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1)
                                    Txt(hoursWords(time) + " · " + t("chats.plan.canMake", "count" to can.size), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                                }
                            }
                            if (isMaker && !off && !picked && act != null) Box(Modifier.height(32.dp).glass(P.colors, CircleShape).press(scaleTo = 0.95f) { act.pickTime(i) }.padding(horizontal = 13.dp), contentAlignment = Alignment.Center) {
                                Txt(t("chats.plan.pick"), P.type.caption.copy(fontSize = 12.sp), weight = FontWeight.SemiBold)
                            }
                            if (picked) Icon(Lucide.check, c.foreground, size = 18.dp, stroke = 2.4f)
                        }
                    }
                }

                // Who's hosting, what it's about, and what the host has told everyone since.
                Column(Modifier.fillMaxWidth().tile().enter(2).padding(horizontal = 20.dp, vertical = 18.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    // Their own photo when the plan carries it, or when this account sees it already (a contact); else their initials.
                    PlanFace(makerName, makerHue, hostFace, 44.dp, src = hostSrc)
                    Txt(t("chats.plan.hostedBy", "name" to makerName), P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, align = TextAlign.Center, modifier = Modifier.padding(top = 2.dp))
                    plan.optString("details").takeIf { it.isNotBlank() }?.let { Txt(it, P.type.body.copy(fontSize = 16.sp, lineHeight = 22.sp), align = TextAlign.Center) }
                    val news = plan.optJSONArray("news")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } }.orEmpty().takeLast(3).reversed()
                    news.forEach { n ->
                        Box(Modifier.padding(vertical = 8.dp).size(width = 36.dp, height = 1.dp).background(Color.White.copy(alpha = 0.22f)))
                        Txt(n.optString("text"), P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), align = TextAlign.Center)
                        Txt(app.parley.android.data.Fmt.date(n.optLong("at")) + ", " + Fmt.clock(n.optLong("at")), P.type.footnote.copy(fontSize = 12.sp), color = c.mutedForeground)
                    }
                }

                // Who's coming: how many of each, their faces together, and the latest thing one of them said. A tap opens the list.
                val answered = groups[0].third + groups[2].third
                val said = people.filter { it.note.isNotEmpty() && it.choice.isNotEmpty() }.lastOrNull()
                Column(
                    Modifier.fillMaxWidth().tile().enter(3).press(enabled = people.any { it.choice.isNotEmpty() }, scaleTo = 0.99f) { showGuests() }.padding(horizontal = 20.dp, vertical = 18.dp),
                    horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    val counts = groups.filter { it.third.isNotEmpty() }.joinToString("  •  ") { (_, words, them) -> Fmt.number(them.sumOf { it.heads }) + " " + words }
                    Txt(counts.ifEmpty { t("chats.plan.nobody") }, label, color = if (counts.isEmpty()) c.mutedForeground else accent, weight = if (counts.isEmpty()) FontWeight.Normal else FontWeight.SemiBold, align = TextAlign.Center)
                    // The host first, then everyone else coming, gathered as an iPhone gathers a group's faces.
                    if (answered.isNotEmpty()) FaceCluster(answered.sortedByDescending { it.who == makerId }.map { Face(it.name, hueFor(it), if (it.who == makerId) hostFace else null, if (it.who == makerId) hostSrc else guestPhoto(it.who)) }, PlanTint.deep(tint))
                    if (said != null && !off) Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Txt(said.note, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), align = TextAlign.Center, maxLines = 2)
                        Txt(if (said.who == me) t("common.you") else said.name, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground)
                    }
                }

                // Cards and gifts: an envelope sent from here, and opened here (Gifts.kt).
                if (ref != null && act != null && me.isNotEmpty()) GiftTile(ref.first, ref.second, GiftsTo.of(plan), gifts, me, isMaker, first(makerName), plan.optString("title"), times.optJSONObject(plan.optInt("fixed"))?.optLong("start") ?: 0L, planPageLink(ref.first, ref.second), mine?.name?.ifEmpty { null } ?: myName, off, accent, Modifier.fillMaxWidth().tile().enter(4)) { act.refresh() }

                // Where: the kind of place it is, its name and the rest of its address, and the way into Maps.
                if (!off) plan.optString("place").takeIf { it.isNotBlank() }?.let { place ->
                    val where = plan.optJSONObject("where")
                    val detail = where?.optString("detail").orEmpty()
                    val openMaps = {
                        // Its own point when it was found in a search, so Maps opens on the place and not on a guess at its name.
                        val q = android.net.Uri.encode(listOf(place, detail).filter { it.isNotBlank() }.joinToString(", "))
                        val at = if (where != null && where.has("lat") && where.has("lon")) "${where.optDouble("lat")},${where.optDouble("lon")}" else "0,0"
                        app.parley.android.ui.components.openInMaps(context, "geo:$at?q=$q", "https://maps.google.com/?q=$q")
                    }
                    // As on the website: the map edge to edge across the top (tapped, it opens Maps there), then the place at the
                    // start with its picture, then the way into Maps across the tile.
                    Column(Modifier.fillMaxWidth().tile().enter(4).clip(RoundedCornerShape(28.dp))) {
                        val kind = where?.optString("kind", "pin") ?: "pin"
                        val map = PlanPhotos.remember(ref?.first.orEmpty(), ref?.second, where?.optString("map")?.takeIf { it.isNotEmpty() }) ?: placeMap
                        if (map != null) Box(Modifier.press(enabled = act != null, scaleTo = 1f) { openMaps() }) { PlaceMapView(map, kind, tint, square = true) }
                        else TileHead(Lucide.mapPin, t("thread.preview.location"), accent, Modifier.padding(start = 20.dp, end = 20.dp, top = 18.dp))
                        Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = if (map != null) 14.dp else 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            PlaceGlyph(kind, 40.dp)
                            Column(Modifier.weight(1f)) {
                                Txt(place, P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold, maxLines = 2)
                                if (detail.isNotBlank()) Txt(detail, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 2)
                            }
                        }
                        Row(
                            Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 14.dp, bottom = 16.dp).height(44.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.16f))
                                .press(enabled = act != null, scaleTo = 0.98f) { openMaps() },
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                        ) {
                            Icon(Lucide.mapPin, Color.White, size = 17.dp, stroke = 2f)
                            Txt(t("thread.location.openMaps"), P.type.subhead.copy(fontSize = 15.sp), color = Color.White, weight = FontWeight.SemiBold)
                        }
                    }
                }

                // Its links, each a tile of its own: the page's own card when it has one (picture, title, site), and where it goes.
                val links = if (off) emptyList() else plan.optJSONArray("links")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) }.filter { it.optString("url").startsWith("https://") } }.orEmpty()
                links.forEach { l ->
                    val url = l.optString("url")
                    val words = l.optString("label")
                    val card = l.optJSONObject("preview")
                    val shotId = card?.optString("photo").orEmpty()
                    val shot = PlanPhotos.rememberSmall(ref?.first.orEmpty(), ref?.second, shotId.takeIf { it.isNotEmpty() })
                    val title = words.ifBlank { card?.optString("title")?.takeIf { it.isNotBlank() } ?: planLinkHost(url) }
                    val site = card?.optString("site")?.takeIf { it.isNotBlank() } ?: planLinkHost(url)
                    Column(Modifier.fillMaxWidth().tile().enter(4).clip(RoundedCornerShape(28.dp)).press(enabled = act != null, scaleTo = 0.98f) { app.parley.android.ui.thread.LinkGuard.open(url, true) }, horizontalAlignment = Alignment.CenterHorizontally) {
                        if (shotId.isNotEmpty()) {
                            // The picture keeps the tile's shape while it is opened with the key, so nothing jumps when it arrives.
                            Box(Modifier.fillMaxWidth().aspectRatio(1.91f).background(Color.White.copy(alpha = 0.08f))) {
                                if (shot != null) androidx.compose.foundation.Image(shot, null, Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
                            }
                        }
                        // As a link reads in Messages: what it is and where it goes, with the way out at the end.
                        Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            if (shotId.isEmpty()) Box(Modifier.size(40.dp).clip(RoundedCornerShape(12.dp)).background(Color.White.copy(alpha = 0.14f)), contentAlignment = Alignment.Center) { Icon(Lucide.link2, Color.White, size = 19.dp, stroke = 2f) }
                            Column(Modifier.weight(1f)) {
                                Txt(title, P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 2)
                                Txt(site, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                            }
                            Icon(Lucide.arrowUpRight, Color.White.copy(alpha = 0.7f), size = 19.dp, stroke = 2f)
                        }
                    }
                }

                // Things to bring: who's bringing what.
                if (bring.isNotEmpty() && !off) Column(Modifier.fillMaxWidth().tile().enter(5).padding(start = 12.dp, end = 12.dp, top = 16.dp, bottom = 8.dp)) {
                    TileHead(Lucide.shoppingBasket, t("chats.plan.bringTitle"), accent, Modifier.padding(start = 8.dp, end = 8.dp, bottom = 4.dp))
                    bring.forEachIndexed { i, thing ->
                        val others = people.filter { it.who != me && i in it.bring }
                        val on = mine?.bring?.contains(i) == true
                        Row(Modifier.fillMaxWidth().heightIn(min = 48.dp).padding(horizontal = 8.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Column(Modifier.weight(1f)) {
                                Txt(thing, P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1)
                                if (others.isNotEmpty()) Txt(others.joinToString(", ") { first(it.name) }, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                            }
                            // A preview shows what its guests will press, with nothing on it live.
                            if (act == null) AsShown { BringButton(false) {} }
                            else if (me.isNotEmpty()) BringButton(on) { act.answer(JSONObject().put("bring", toggled(mine?.bring ?: emptyList(), i))) }
                        }
                    }
                }

                // Its maker's questions: this person's answer to each, and everyone else's under it.
                if (asks.isNotEmpty() && !off) Column(Modifier.fillMaxWidth().tile().enter(5).padding(horizontal = 20.dp, vertical = 18.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    TileHead(Lucide.messageCircleQuestion, t("chats.plan.questions"), accent)
                    asks.forEachIndexed { i, q ->
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Txt(q, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), weight = FontWeight.Medium)
                            if (act == null) AsShown { ReplyField("") {} }
                            else if (me.isNotEmpty()) ReplyField(mine?.reply(i).orEmpty()) { text ->
                                act.answer(JSONObject().put("replies", JSONArray(asks.indices.map { j -> if (j == i) text else mine?.reply(j).orEmpty() })))
                            }
                            people.filter { it.who != me && it.reply(i).isNotBlank() }.forEach { p ->
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Avatar(p.name, hueFor(p), "", 22.dp)
                                    Txt(first(p.name) + "  " + p.reply(i), P.type.body.copy(fontSize = 13.sp, lineHeight = 19.sp), modifier = Modifier.padding(top = 1.dp))
                                }
                            }
                        }
                    }
                }

                // What it cost: who paid, the split, and settling up (PlanCosts.kt).
                if (ref != null) PlanCosts(plan, people.filter { !it.waiting }, me, makerId, makerHue, off, accent, tint, Modifier.fillMaxWidth().tile().enter(6), act?.answer) { act?.currency?.invoke(it) }

                // Photos: everyone who has answered can add theirs, whether they're going or not (plan-photos.tsx).
                val own = remember(plan.toString()) { planOwnPhotos(plan) }
                val shared = album.filter { it.optString("id") !in own }
                val canAdd = act != null && !off && me.isNotEmpty() && (isMaker || mine != null)
                if (ref != null && (shared.isNotEmpty() || canAdd)) PlanAlbum(ref.first, ref.second, shared, me, isMaker, canAdd, accent, Modifier.enter(6), {
                    PlanAlbumDrawer.show(AlbumOf(ref.first, ref.second, plan.optString("title"), shared.map { AlbumPhoto(it.optString("id"), it.optString("who"), it.optLong("at")) }) { w ->
                        val p = people.firstOrNull { it.who == w }
                        AlbumFace(if (w == me) t("common.you") else p?.name?.let(::first) ?: if (w == makerId) first(makerName) else "?", if (w == makerId) makerHue else hueOf(w), (ParleyApp.instance.repo.me.value?.takeIf { it.id == w }?.photo ?: runCatching { ParleyApp.instance.repo.person(w)?.photo }.getOrNull()).orEmpty(),
                            p?.name ?: if (w == makerId) makerName else "?")
                    })
                }) { act?.refresh?.invoke() }

                // Once they've answered: hearing about changes with the app closed.
                if (ref != null && act != null && mine != null && !mine.waiting && !isMaker && !off) PlanWatch(ref.first, ref.second, Modifier.fillMaxWidth().tile().enter(7))
            }
        }
        app.parley.android.ui.components.GlassOver(behind) { bar() }
        SplitSentPill(top, tint)
    } }
}

/**
 * The reply, as Apple Invites takes one: the answer (still changeable here), how many are coming when the plan lets people
 * bring others, a few words for the host and everyone going, and Send Reply.
 */
private fun replySheet(start: String, party: Boolean, headsMax: Int, mine: Person?, full: Boolean, choices: List<Pair<String, String>>, onSend: (JSONObject) -> Unit) {
    var choice by mutableStateOf(start)
    var heads by mutableIntStateOf((mine?.heads ?: 1).coerceAtMost(maxOf(1, headsMax)))
    var note by mutableStateOf(mine?.note.orEmpty())
    InviteSheets.show(t("chats.plan.question")) { closeSheet ->
        app.parley.android.ui.components.FoldColumn(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 24.dp), gap = 12.dp) {
            // The answer, the same capsule of three as on the page: it can still be changed here.
            Row(Modifier.fillMaxWidth().height(64.dp).clip(RoundedCornerShape(32.dp)).background(P.colors.foreground.copy(alpha = 0.08f)).padding(5.dp), verticalAlignment = Alignment.CenterVertically) {
                choices.forEach { (value, words) ->
                    val on = choice == value
                    val shut = value == "yes" && full
                    val (icon, ink) = when (value) {
                        "yes" -> Lucide.circleCheck to Color(0xFF1F9D49)
                        "no" -> Lucide.circleX to Color(0xFFD5443C)
                        else -> Lucide.circleHelp to Color(0xFFB47A0C)
                    }
                    Column(
                        Modifier.weight(1f).fillMaxHeight().alpha(if (shut) 0.4f else 1f).clip(RoundedCornerShape(27.dp)).background(if (on) Color(0xFFF6F4EE) else Color.Transparent)
                            .semantics { selected = on }.press(enabled = !shut, scaleTo = 0.96f, haptic = true) { choice = value },
                        verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically), horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Icon(icon, if (on) ink else P.colors.foreground.copy(alpha = 0.92f), size = 18.dp, stroke = 1.9f)
                        Txt(words, P.type.subhead.copy(fontSize = 15.sp), color = if (on) ink else P.colors.foreground, weight = FontWeight.SemiBold, maxLines = 1)
                    }
                }
            }
            app.parley.android.ui.components.Folds(party && choice != "no") {
                Row(Modifier.fillMaxWidth().inviteGroup().padding(start = 16.dp, end = 8.dp, top = 9.dp, bottom = 9.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Txt(t("chats.plan.howMany"), P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp), color = P.colors.foreground)
                        Txt(if (heads > 1) t("chats.plan.withMore", "count" to (heads - 1)) else t("chats.plan.justYou"), P.type.footnote.copy(fontSize = 13.sp), color = P.colors.foreground.copy(alpha = 0.6f), maxLines = 1)
                    }
                    Stepper(heads, 1, maxOf(heads, headsMax)) { heads = it }
                }
            }
            InviteField(note, { note = it }, t("chats.plan.addMessage"), lines = 2, max = 160)
            InviteButton(t("chats.plan.sendReply")) {
                onSend(JSONObject().put("choice", choice).put("plus", if (party && choice != "no") heads - 1 else 0).put("note", note.trim()))
                closeSheet()
            }
        }
    }
}

/** Guest List: the host, then everyone by their answer, each with how many they bring and what they said. */
private fun guestList(groups: List<Triple<String, String, List<Person>>>, makerId: String, makerName: String, makerHue: Int, me: String, hostFace: androidx.compose.ui.graphics.ImageBitmap? = null, hostSrc: String = "", host: PlanActs? = null) {
    InviteSheets.show(t("chats.plan.guestList")) { _ ->
        @Composable
        fun Line(name: String, shown: String, hue: Int, plus: Int, note: String, host: Boolean, end: (@Composable () -> Unit)? = null) {
            Row(Modifier.fillMaxWidth().heightIn(min = 60.dp).inviteGroup().padding(horizontal = 14.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                PlanFace(name, hue, if (host) hostFace else null, 40.dp, src = if (host) hostSrc else "")
                Column(Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Txt(shown, P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp), color = P.colors.foreground, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                        if (plus > 0) Box(Modifier.clip(CircleShape).background(P.colors.foreground.copy(alpha = 0.14f)).padding(horizontal = 8.dp, vertical = 2.dp)) { Txt("+" + Fmt.number(plus), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = P.colors.foreground, weight = FontWeight.SemiBold) }
                    }
                    if (note.isNotEmpty()) Txt(note, P.type.subhead.copy(fontSize = 15.sp, lineHeight = 20.sp, fontStyle = androidx.compose.ui.text.font.FontStyle.Italic), color = P.colors.foreground.copy(alpha = 0.62f), maxLines = 2)
                }
                end?.invoke()
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 28.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            // Waiting to be let in, each to approve or turn away; one answered is gone from here at once.
            val done = remember { androidx.compose.runtime.mutableStateListOf<String>() }
            val waiting = host?.queue.orEmpty().filter { it.who !in done }
            if (host != null && waiting.isNotEmpty()) {
                Txt(t("chats.requests.reviewGroup") + " (" + Fmt.number(waiting.size) + ")", P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = P.colors.foreground.copy(alpha = 0.6f), weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 14.dp, top = 10.dp))
                waiting.forEach { p ->
                    androidx.compose.runtime.key(p.who) {
                        Column(Modifier.fillMaxWidth().inviteGroup().padding(horizontal = 14.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                PlanFace(p.name, hueOf(p.who), null, 40.dp)
                                Column(Modifier.weight(1f)) {
                                    Txt(p.name + if (p.plus > 0) "  +" + Fmt.number(p.plus) else "", P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp), color = P.colors.foreground, maxLines = 1)
                                    Txt(p.note.ifEmpty { t(if (p.choice == "yes") "thread.event.going" else "thread.event.maybe") }, P.type.subhead.copy(fontSize = 15.sp, lineHeight = 20.sp), color = P.colors.foreground.copy(alpha = 0.62f), maxLines = 1)
                                }
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Box(Modifier.weight(1f).height(42.dp).glass(P.colors, CircleShape).semantics { role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.96f) { done.add(p.who); host.guest(p.who, false) }, contentAlignment = Alignment.Center) { Txt(t("calls.remove.remove"), P.type.subhead.copy(fontSize = 15.sp), color = P.colors.foreground, weight = FontWeight.SemiBold) }
                                Box(Modifier.weight(1f).height(42.dp).metal(P.colors, CircleShape).semantics { role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.96f, haptic = true) { done.add(p.who); host.guest(p.who, true) }, contentAlignment = Alignment.Center) { Txt(t("calls.request.approve"), P.type.subhead.copy(fontSize = 15.sp), color = P.colors.metalText, weight = FontWeight.SemiBold) }
                            }
                        }
                    }
                }
            }
            // Everyone coming gathered at the top, as the tile on the page has them.
            val coming = (groups[0].third + groups[2].third)
            if (coming.size > 1) Box(Modifier.fillMaxWidth().padding(vertical = 6.dp), contentAlignment = Alignment.Center) {
                FaceCluster(coming.sortedByDescending { it.who == makerId }.map { Face(it.name, if (it.who == makerId) makerHue else hueOf(it.who), if (it.who == makerId) hostFace else null, if (it.who == makerId) hostSrc else guestPhoto(it.who)) }, Color(0xFF1D1D21))
            }
            groups.filter { it.third.isNotEmpty() }.forEach { (_, words, them) ->
                Txt(words + " (" + Fmt.number(them.sumOf { it.heads }) + ")", P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = P.colors.foreground.copy(alpha = 0.6f), weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 14.dp, top = 10.dp))
                them.filter { it.who !in done }.sortedByDescending { it.who == makerId }.forEach { p ->
                    Line(p.name, if (p.who == me) t("common.you") else p.name, if (p.who == makerId) makerHue else hueOf(p.who), p.plus, p.note, p.who == makerId, end = if (host == null || p.who == makerId) null else ({
                        // Its maker can take someone's answer out.
                        Box(Modifier.size(40.dp).semantics { contentDescription = t("calls.remove.remove"); role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.9f) {
                            planConfirm(p.name, t("chats.plan.guestList"), t("calls.remove.remove")) { done.add(p.who); host.guest(p.who, false) }
                        }, contentAlignment = Alignment.Center) { Icon(Lucide.x, P.colors.foreground.copy(alpha = 0.6f), size = 18.dp, stroke = 2f) }
                    }))
                }
            }
        }
    }
}

/** One thing a plan's menu does. */
private class PlanAct(val icon: app.parley.android.ui.icons.LineIcon, val label: String, val danger: Boolean = false, val app: String? = null, val run: () -> Unit)

/** A plan's menu (what "…" and the calendar button open): the app's own pop-up, out of the key that was pressed. */
private fun planMenu(title: String, note: String?, acts: List<PlanAct>) {
    app.parley.android.ui.components.Menus.show(
        app.parley.android.ui.components.MenuSpec(acts.map { a -> app.parley.android.ui.components.MenuItem(a.label, a.label, a.icon, a.danger, divider = a.danger, app = a.app) { a.run() } }, title = title, note = note),
    )
}

/** A plan's "are you sure" (calling it off), on the same sheet: what happens, then Cancel beside the thing itself in red. */
private fun planConfirm(title: String, body: String, label: String, run: () -> Unit) {
    InviteSheets.show(title) { close ->
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
            Txt(body, P.type.subhead.copy(fontSize = 15.sp, lineHeight = 21.sp), color = P.colors.foreground.copy(alpha = 0.72f), align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f).height(52.dp).glass(P.colors, CircleShape).press(scaleTo = 0.97f) { close() }, contentAlignment = Alignment.Center) {
                    Txt(t("common.cancel"), P.type.headline.copy(fontSize = 17.sp), color = P.colors.foreground, weight = FontWeight.SemiBold)
                }
                Box(Modifier.weight(1f).height(52.dp).redGlass(P.colors, CircleShape).press(scaleTo = 0.97f, haptic = true) { close(); run() }, contentAlignment = Alignment.Center) {
                    Txt(label, P.type.headline.copy(fontSize = 17.sp), color = P.colors.danger, weight = FontWeight.SemiBold)
                }
            }
        }
    }
}

/** A guest's own photo, where this account sees it already (yourself, or someone you talk to); "" for anyone else, who keeps their initials. */
private fun guestPhoto(who: String): String {
    if (who.isEmpty()) return ""
    val repo = ParleyApp.instance.repo
    return repo.me.value?.takeIf { it.id == who }?.photo ?: runCatching { repo.person(who)?.photo }.getOrNull().orEmpty()
}

/** One face among those gathered: a name and colour, and their photo when there is one (in hand, or by its address). */
internal class Face(val name: String, val hue: Int, val photo: androidx.compose.ui.graphics.ImageBitmap? = null, val src: String = "")

/**
 * The faces of everyone coming, gathered the way an iPhone gathers a group's at the top of its conversation (Plans.kt
 * faceSpots): each in a place of its own, the host first, with a fine ring of the ground between two that touch. Past seven,
 * the last one counts the rest.
 */
@Composable
private fun FaceCluster(faces: List<Face>, ground: Color) {
    val shown = faces.take(7)
    val more = faces.size - shown.size
    val spots = faceSpots(shown.size)
    val width = if (shown.size <= 2) 124f else if (shown.size <= 4) 148f else 172f
    val tall = width * (if (shown.size == 2) 0.82f else if (shown.size == 1) 0.6f else 1f)
    Box(Modifier.size(width = width.dp, height = tall.dp), contentAlignment = Alignment.Center) {
        shown.forEachIndexed { i, face ->
            val (x, y, d) = spots[i]
            val size = (d * width).dp
            Box(Modifier.offset(x = (x * width).dp, y = (y * width).dp).size(size + 5.dp).clip(CircleShape).background(ground.copy(alpha = 0.7f)), contentAlignment = Alignment.Center) {
                if (i == shown.lastIndex && more > 0) Box(Modifier.size(size).clip(CircleShape).background(P.colors.foreground.copy(alpha = 0.22f)), contentAlignment = Alignment.Center) {
                    Txt("+" + Fmt.number(more + 1), P.type.footnote.copy(fontSize = (d * width * 0.34f).sp, fontFeatureSettings = "tnum"), color = P.colors.foreground, weight = FontWeight.SemiBold)
                } else PlanFace(face.name, face.hue, face.photo, size, src = face.src)
            }
        }
    }
}

/**
 * A plan's photos (plan-photos.tsx): a grid of everyone's, newest first, and Add photos for anyone who has answered. A
 * photo opens large on a sheet, where the person who added it (or the plan's maker) can take it out.
 */
@Composable
private fun PlanAlbum(id: String, key: String, photos: List<JSONObject>, me: String, isMaker: Boolean, canAdd: Boolean, accent: Color, modifier: Modifier, onAlbum: () -> Unit, onChanged: () -> Unit) {
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    var sending by remember { mutableIntStateOf(0) }
    var failed by remember { mutableStateOf(false) }
    // How many more this person can add: their own thirty, and the room the plan has left.
    val room = minOf(PLAN_PHOTOS_EACH - photos.count { it.optString("who") == me }, PLAN_PHOTOS_MAX - photos.size) - sending
    // What is going up now: how many, how many are there, and the pictures themselves for the pill (UploadPill).
    var batch by remember { mutableIntStateOf(0) }
    var landed by remember { mutableIntStateOf(0) }
    val shots = remember { androidx.compose.runtime.mutableStateListOf<androidx.compose.ui.graphics.ImageBitmap>() }
    // The ones on their way, each with its own picture as soon as that is ready and its id once it is there. The page itself is read
    // again once, after the last of them: read after each, all of it was laid out again a dozen times over as it was being looked at.
    val going = remember { androidx.compose.runtime.mutableStateListOf<GoingPhoto>() }
    val add: (List<android.net.Uri>) -> Unit = { uris ->
        if (uris.isNotEmpty()) {
            failed = false
            if (sending == 0) { batch = 0; landed = 0; shots.clear() }
            sending += uris.size
            batch += uris.size
            val mine = uris.map { GoingPhoto() }
            going.addAll(mine)
            scope.launch {
                for ((n, uri) in uris.withIndex()) {
                    val pick = PlanPhotos.prepare(context, uri)
                    if (pick != null) mine[n].shown = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { PlanPhotos.bitmapOf(pick.thumb) }
                    val there = pick?.let { PlanPhotos.send(id, key, it) }
                    if (there == null) { failed = true; batch -= 1; going.remove(mine[n]) }
                    else { landed += 1; mine[n].id = there; mine[n].shown?.let { PlanPhotos.keepSmall(id, there, it); if (shots.size < 3) shots += it } }
                    sending -= 1
                }
                onChanged()
                // The pill keeps the photos a moment, then gives its place back to Add photos.
                if (sending == 0) { kotlinx.coroutines.delay(2600); if (sending == 0) batch = 0 }
            }
        }
    }
    val ordered = photos.sortedByDescending { it.optLong("at") }
    Column(modifier.fillMaxWidth().tile().padding(start = 14.dp, end = 14.dp, top = 16.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            TileHead(Lucide.images, t("chats.plan.photos"), accent, Modifier.weight(1f))
            if (ordered.size > 1) Row(Modifier.height(32.dp).glass(P.colors, CircleShape).press(scaleTo = 0.95f, onClick = onAlbum).padding(start = 12.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Txt(t("chats.plan.albumOpen", "count" to Fmt.number(ordered.size)), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold, maxLines = 1)
                Icon(Lucide.chevronRight, Color.White, size = 15.dp, stroke = 2.2f)
            } else if (ordered.isNotEmpty()) Txt(Fmt.number(ordered.size), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground)
        }
        // Three across, square, with a little space between: the tiles of what is on its way first.
        val here = photos.mapTo(HashSet()) { it.optString("id") }
        val waiting = going.filter { it.id == null || it.id !in here }
        LaunchedEffect(here.size) { going.removeAll { it.id != null && it.id in here } }
        val tiles = ordered.size + waiting.size
        if (tiles > 0) Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            (0 until tiles).chunked(3).forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    row.forEach { i ->
                        val p = ordered.getOrNull(i - waiting.size)
                        val w = waiting.getOrNull(i)
                        val small = if (w != null) w.shown else PlanPhotos.rememberSmall(id, key, p?.optString("id"))
                        Box(
                            Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(12.dp)).background(Color.White.copy(alpha = 0.08f))
                                .press(enabled = p != null, scaleTo = 0.97f) { p?.let { albumPhoto(id, key, ordered, i - waiting.size, { q -> isMaker || q.optString("who") == me }, onChanged) } },
                            contentAlignment = Alignment.Center,
                        ) {
                            if (small != null) androidx.compose.foundation.Image(small, null, Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
                            if (w != null && w.id == null) Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = if (small != null) 0.3f else 0f)), contentAlignment = Alignment.Center) { app.parley.android.ui.components.Spinner(Color.White, 20.dp) }
                        }
                    }
                    repeat(3 - row.size) { Box(Modifier.weight(1f)) }
                }
            }
        }
        if (failed) Txt(t("chats.plan.photoFailed"), P.type.footnote.copy(fontSize = 13.sp), color = Color.White, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
        if (batch > 0) UploadPill(batch, landed, shots)
        else if (canAdd && room > 0) Row(
            Modifier.fillMaxWidth().height(46.dp).glass(P.colors, CircleShape).press(scaleTo = 0.98f, haptic = true) { albumPicker(room, add) },
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
        ) {
            Icon(Lucide.imagePlus, Color.White, size = 17.dp, stroke = 2f)
            Txt(t("chats.plan.addPhotos"), P.type.subhead.copy(fontSize = 15.sp), color = Color.White, weight = FontWeight.SemiBold)
        }
    }
}

/** A photo on its way up to the plan. */
@androidx.compose.runtime.Stable
private class GoingPhoto {
    var shown by mutableStateOf<androidx.compose.ui.graphics.ImageBitmap?>(null)
    var id by mutableStateOf<String?>(null)
}

/** One of a plan's photos, large, on a sheet, swiped to the next; whoever may take it out has the way to under it. */
private fun albumPhoto(id: String, key: String, photos: List<JSONObject>, start: Int, mayRemove: (JSONObject) -> Boolean, onChanged: () -> Unit) {
    InviteSheets.show(t("chats.plan.photos")) { closeSheet ->
        val scope = rememberCoroutineScope()
        val ids = remember { photos.map { it.optString("id") } }
        var at by remember { mutableIntStateOf(start) }
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Box(Modifier.fillMaxWidth().height(480.dp).clip(RoundedCornerShape(20.dp)).background(P.colors.foreground.copy(alpha = 0.06f))) { PhotoPager(id, key, ids, start, Modifier.fillMaxSize()) { at = it } }
            if (photos.getOrNull(at)?.let(mayRemove) == true) Box(
                Modifier.fillMaxWidth().height(52.dp).inviteGroup().press(scaleTo = 0.98f, haptic = true) {
                    val photoId = ids[at]
                    scope.launch {
                        kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { ParleyApp.instance.repo.engine.planPhotoRemove(id, photoId) } }
                        onChanged()
                    }
                    closeSheet()
                },
                contentAlignment = Alignment.Center,
            ) { Txt(t("common.delete"), P.type.body.copy(fontSize = 17.sp), color = Color(0xFFFF6B60)) }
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
    // Its keys are the app's own colour; where that is as good as black, white, which is the same key on a dark page.
    metalTop = if (base.inked) Color.White else base.metalTop, metalMid = if (base.inked) Color(0xFFF3F3F3) else base.metalMid, metalBottom = if (base.inked) Color(0xFFDCDCDC) else base.metalBottom, metalText = if (base.inked) Color(0xFF111111) else base.metalText,
    danger = base.danger,
)

/**
 * The page's ground, as Apple Invites tints an invitation from its picture: the picture blurred out of all detail under the
 * colour taken from it (PlanTint), deepening towards the foot. A colour background is its own colours, deepened the same way.
 */
internal fun Modifier.planBackdrop(cover: Int, photo: androidx.compose.ui.graphics.ImageBitmap? = null): Modifier = this.drawBehind {
    val tint = PlanTint.of(cover, photo)
    drawRect(tint)
    val colours = if (photo == null) coverColours(cover) else null
    if (colours != null) drawRect(androidx.compose.ui.graphics.Brush.verticalGradient(colours), alpha = 0.6f)
    else (photo ?: PlanCoverArt.thumb(coverShown(cover)))?.let { img ->
        // Drawn from a copy a few pixels across, stretched smooth: a blur that costs nothing and looks the same on every phone.
        val tiny = if (photo != null) PlanBlur.ofPhoto(photo) else PlanBlur.of(cover, img)
        drawImage(tiny, srcOffset = androidx.compose.ui.unit.IntOffset.Zero, srcSize = androidx.compose.ui.unit.IntSize(tiny.width, tiny.height), dstSize = androidx.compose.ui.unit.IntSize(size.width.toInt(), size.height.toInt()), alpha = 0.55f, filterQuality = androidx.compose.ui.graphics.FilterQuality.High)
    }
    drawRect(androidx.compose.ui.graphics.Brush.verticalGradient(0f to Color.Transparent, 0.4f to tint.copy(alpha = 0.45f), 1f to PlanTint.deep(tint).copy(alpha = 0.9f)))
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

@Composable
private fun TopBar(top: androidx.compose.ui.unit.Dp, onBack: () -> Unit, end: @Composable () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = top + 12.dp), verticalAlignment = Alignment.CenterVertically) {
        app.parley.android.ui.components.CircleButton(Lucide.x, t("common.close"), onClick = onBack)
        Spacer(Modifier.weight(1f))
        end()
    }
}

/** plan-view.tsx BringButton: "I'll bring it", or, once picked, a tick and You on metal. */
@Composable
private fun BringButton(on: Boolean, onClick: () -> Unit) {
    val c = P.colors
    val metal by androidx.compose.animation.core.animateFloatAsState(if (on) 1f else 0f, tween(200), label = "bring")
    Box(Modifier.height(36.dp).glass(c, CircleShape).press(scaleTo = 0.96f, onClick = onClick), contentAlignment = Alignment.Center) {
        Box(Modifier.matchParentSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = metal }.metal(c, CircleShape))
        Txt(t("chats.plan.illBring"), P.type.subhead.copy(fontSize = 13.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 14.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - metal; translationY = -metal * 6.dp.toPx() })
        Row(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = metal; translationY = (1f - metal) * 6.dp.toPx() }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Icon(Lucide.check, c.metalText, size = 14.dp, stroke = 2.6f)
            Txt(t("common.you"), P.type.subhead.copy(fontSize = 13.sp), color = c.metalText, weight = FontWeight.SemiBold)
        }
    }
}

/** A thing to press shown in a preview: as it will look, answering no touch. */
@Composable
private fun AsShown(content: @Composable () -> Unit) = Box {
    content()
    Box(Modifier.matchParentSize().pointerInput(Unit) { awaitPointerEventScope { while (true) awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial).changes.forEach { if (it.pressed != it.previousPressed) it.consume() } } })
}

/** One answer to a plan's question: kept as typed, sent when Done is pressed or the field is left (only if it changed). */
@Composable
private fun ReplyField(value: String, onSave: (String) -> Unit) {
    val c = P.colors
    var text by remember(value) { mutableStateOf(value) }
    var focused by remember { mutableStateOf(false) }
    val save = { if (text.trim() != value.trim()) onSave(text.trim()) }
    Box(Modifier.fillMaxWidth().heightIn(min = 48.dp).fieldGlass(c, many = true).padding(horizontal = 20.dp, vertical = 13.dp)) {
        val hint = app.parley.android.ui.components.rememberHint()
        if (text.isEmpty()) hint.Show { Txt(t("chats.plan.yourReply"), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground) }
        androidx.compose.foundation.text.BasicTextField(
            value = text,
            onValueChange = { text = it.take(200) },
            textStyle = P.type.body.copy(fontSize = 15.sp, color = c.foreground),
            cursorBrush = androidx.compose.ui.graphics.SolidColor(c.foreground),
            keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(imeAction = androidx.compose.ui.text.input.ImeAction.Done),
            keyboardActions = androidx.compose.foundation.text.KeyboardActions(onDone = { save() }),
            modifier = Modifier.hinted(hint).fillMaxWidth().onFocusChanged { f -> if (focused && !f.isFocused) save(); focused = f.isFocused },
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

/**
 * A tile's heading, the same on every tile that holds things (times, the place, things to bring, questions, photos): the
 * kind's mark in a small round and its name, at the start (plan-parts.tsx TileHead). The tiles about people are centred.
 */
@Composable
internal fun TileHead(icon: app.parley.android.ui.icons.LineIcon, title: String, accent: Color, modifier: Modifier = Modifier) {
    Row(modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Box(Modifier.size(28.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.14f)), contentAlignment = Alignment.Center) { Icon(icon, Color.White, size = 15.dp, stroke = 2.1f) }
        Txt(title, P.type.subhead.copy(fontSize = 15.sp, lineHeight = 19.sp), color = accent, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
    }
}

/** How a plan moves and opens (InviteDraw.style), from what it says of itself; null for a plain one. */
internal fun planStyle(plan: org.json.JSONObject): InviteStyle? = InviteDraw.style(
    plan.optInt("cover"), plan.optString("photo").isNotEmpty(), plan.optString("fx").takeIf { it.isNotEmpty() }, plan.optString("open").takeIf { it.isNotEmpty() },
    plan.optString("shade").takeIf { it.matches(Regex("#[0-9a-fA-F]{6}")) }, plan.optInt("much", 1).coerceIn(0, 2),
)

/** A long name is set smaller, so it stays a name over the picture and not a wall in front of it (plan-parts.tsx titleSize). */
internal fun titleSize(title: String): Float { val n = title.codePointCount(0, title.length); return if (n > 70) 24f else if (n > 40) 29f else 34f }

/** The long fade under an invite's words (plan-view.tsx): it comes in as they do. */
@Composable
internal fun InviteFade(tint: Color, high: Float = 0.82f, shown: () -> Float) {
    val deep = PlanTint.deep(tint)
    val k by androidx.compose.animation.core.animateFloatAsState(shown(), androidx.compose.animation.core.tween(700), label = "fade")
    Box(Modifier.fillMaxSize().drawBehind {
        if (k <= 0f) return@drawBehind
        val from = size.height * (1f - high)
        fun a(x: Float) = deep.copy(alpha = x * k)
        drawRect(androidx.compose.ui.graphics.Brush.verticalGradient(0f to Color.Transparent, 0.14f to a(0.3f), 0.3f to a(0.6f), 0.52f to a(0.76f), 1f to a(0.86f), startY = from, endY = size.height), Offset(0f, from))
    })
}

/** Behind the words of a plan nothing moves over: a soft shade with no edge to it. */
private fun Modifier.plainShade(): Modifier = drawBehind {
    val w = size.width * 1.2f; val h = size.height + 90.dp.toPx()
    val at = Offset(size.width / 2, size.height / 2 + 8.dp.toPx())
    withTransform({ scale(1f, h / w, at) }) {
        drawCircle(androidx.compose.ui.graphics.Brush.radialGradient(0f to Color.Black.copy(alpha = 0.46f), 0.45f to Color.Black.copy(alpha = 0.3f), 1f to Color.Transparent, center = at, radius = w / 2), w / 2, at)
    }
}

/** A plan's own link, with the key that opens it. */
internal fun planPageLink(id: String, key: String): String = "${(System.getProperty("parley.server") ?: app.parley.android.BuildConfig.SERVER).trimEnd('/')}/plan/$id#k=$key"
