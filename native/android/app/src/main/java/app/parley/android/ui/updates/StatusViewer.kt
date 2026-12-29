package app.parley.android.ui.updates

import app.parley.android.ui.components.Stage
import app.parley.android.ui.components.hinted
import app.parley.android.ui.remembered
import android.graphics.Bitmap
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.positionChange
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.data.t
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.nav.Route
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.StatusView

/** status.ts STATUS_REACTIONS: the quick reactions under someone's update. */
private val STATUS_REACTIONS = listOf("❤️", "😂", "😮", "😢", "👏", "🔥")

/** Bumped each time an update is seen here, so the lists that show who has something new read it again. */
object StatusSeen { var tick by androidx.compose.runtime.mutableIntStateOf(0) }

private fun metaOf(s: StatusView): JSONObject = runCatching { JSONObject(s.meta) }.getOrNull() ?: JSONObject()

/**
 * status-viewer.tsx: someone's updates, one after another, as the website shows them on a phone. A segment for each at the top,
 * who and when, pause, more and close; the update; and at the foot either who has seen your own, or a reaction, a reply and a
 * heart under someone else's. The outer quarters step back and on, the middle shows or puts away the controls; a finger held
 * waits; a pull down closes; a swipe sideways goes to the next person or the one before.
 */
@Composable
fun StatusViewer(nav: Navigator, userId: String) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    var items by remember { mutableStateOf<List<StatusView>?>(null) }
    var shownId by remember(userId) { mutableStateOf<String?>(null) }
    val chats by repo.chats.collectAsStateWithLifecycle()
    // Read again whenever sync says something changed (a reaction, a vote, a view), keeping the one on screen. Each read is
    // finished before the next begins: a chat list that changes all the time (people coming online) used to cancel every
    // read before it ended, and the viewer stayed on its spinner.
    LaunchedEffect(userId) {
        repo.chats.collect {
            // Read off the screen's own thread: asked for straight from it, the answer now and then never came back to it in the
            // screen tests, and the viewer stayed on its spinner.
            val list = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.statusesOf(userId) }.getOrNull() } ?: return@collect
            items = list
            if (shownId == null || list.none { it.id == shownId }) shownId = (list.firstOrNull { !it.viewed && !it.mine } ?: list.firstOrNull())?.id
        }
    }
    val list = items
    val index = list?.indexOfFirst { it.id == shownId } ?: -1
    val current = list?.getOrNull(index)
    // The people around this one, in the Updates list's order, for going on to the next person's (or back to the one before's).
    val people = remember(userId) { runCatching { repo.engine.statusPeople() }.getOrDefault(emptyList()).filter { it.count > 0 } }
    val at = people.indexOfFirst { it.userId == userId }
    val nextPerson = people.drop(at + 1).firstOrNull { !it.mine }?.userId
    val prevPerson = if (at > 0) people.take(at).lastOrNull { !it.mine }?.userId else null
    val close = { nav.pop() }
    val goNextPerson = { if (nextPerson != null) nav.swap(Route.Status(nextPerson)) else close() }
    val goPrevPerson = { prevPerson?.let { nav.swap(Route.Status(it)) } ?: Unit }
    val goNext = { if (list != null && index < list.lastIndex) shownId = list[index + 1].id else goNextPerson() }
    val goPrev = { if (list != null && index > 0) shownId = list[index - 1].id else goPrevPerson() }

    var held by remember { mutableStateOf(false) }
    var stopped by remember { mutableStateOf(false) }
    var bare by remember { mutableStateOf(false) }
    var replying by remember { mutableStateOf(false) }
    var typing by remember { mutableStateOf(false) }
    var reply by remember { mutableStateOf("") }
    var reactOpen by remember { mutableStateOf(false) }
    var moreOpen by remember { mutableStateOf(false) }
    var answering by remember { mutableStateOf(false) }
    var sheetOpen by remember { mutableStateOf(false) }
    var started by remember(current?.id) { mutableStateOf(current?.kind != "video" && current?.kind != "photo") }
    var burst by remember { mutableStateOf<Pair<String, Long>?>(null) }
    val isVideo = current?.kind == "video"
    // A photo's time runs from when it is there to be seen: on a slow line it used to be over before the photo came.
    val isPhoto = current?.kind == "photo"
    val isVoice = current?.kind == "voice"
    val waiting = current?.waiting == true
    // A text or photo update with music plays it, and lasts as long as the music does (3 to 15 seconds); a voice update is
    // its own sound and lasts as long as it runs. Muted, both stay quiet (and a clip with them), for the rest of the visit.
    val musicMeta = remember(current?.id, current?.meta) { current?.takeIf { !isVideo && !isVoice }?.let { runCatching { JSONObject(it.meta) }.getOrNull() }?.takeIf { !it.optBoolean("undecryptable") }?.optJSONObject("music") }
    val music = remember(musicMeta) { StatusMusic.of(musicMeta) }
    var muted by remember { mutableStateOf(false) }
    val holding = held || stopped || replying || typing || reactOpen || moreOpen || answering || sheetOpen || ((isVideo || (isPhoto && !waiting)) && !started)
    val pausedLook = stopped || reactOpen || moreOpen || (isVideo && !started)
    LaunchedEffect(Sheets.open) { if (!Sheets.open) sheetOpen = false }

    val progress = remember { Animatable(0f) }
    var progressFor by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(current?.id, holding) {
        val c = current ?: return@LaunchedEffect
        if (progressFor != c.id) {
            progress.snapTo(0f)
            progressFor = c.id
            if (!c.mine && !c.viewed) { repo.engine.viewStatus(c.id); StatusSeen.tick++ }
        }
        if (holding) return@LaunchedEffect
        // A voice update's segment follows its sound (below).
        if (c.kind == "voice" && !c.waiting) return@LaunchedEffect
        val total = when {
            c.kind == "video" && c.durationMs > 0 -> c.durationMs.toInt().coerceAtMost(60_000)
            music != null -> (music.dur.coerceIn(3.0, 15.0) * 1000).toInt()
            else -> 5000
        }
        progress.animateTo(1f, tween(((1f - progress.value) * total).toInt().coerceAtLeast(1), easing = LinearEasing))
        goNext()
    }

    val sound = rememberStatusSound(current?.id ?: "", if (waiting) null else if (isVoice) current?.src else music?.src, music?.start ?: 0.0, playing = current != null && !holding, muted = muted)
    // The voice update's segment fills as it plays, and the next comes when it ends.
    LaunchedEffect(sound, isVoice) {
        if (!isVoice || sound == null) return@LaunchedEffect
        while (true) {
            androidx.compose.runtime.withFrameNanos { }
            val total = sound.player.duration.takeIf { it > 0 }?.toFloat() ?: ((runCatching { JSONObject(current?.meta ?: "{}").optDouble("duration", 0.0) }.getOrDefault(0.0) * 1000).toFloat())
            if (total > 0f) progress.snapTo((sound.player.currentPosition / total).coerceIn(0f, 1f))
            if (sound.ended) { goNext(); break }
        }
    }

    val person = remember(userId) { repo.person(userId) }
    val first = (person?.name ?: "").substringBefore(' ')
    val own = current?.mine == true
    val meta = remember(current?.meta) { current?.let { metaOf(it) } ?: JSONObject() }
    val coloured = current?.kind == "text" || current?.kind == "voice"
    val light = coloured && isLightStatus(current?.bg)
    val ink = if (light) INK_DARK else Color.White
    // Yours shows as it is pressed: the chats don't change with it, so nothing would read the updates again to say so.
    val pressed = remember { androidx.compose.runtime.mutableStateMapOf<String, String>() }
    val myReaction = (current?.id?.let { pressed[it] } ?: meta.optString("_myReaction")).takeIf { it.isNotEmpty() }
    val hearted = myReaction == "❤️"
    val mutedPerson = remember(app.parley.android.ui.changedTick(), chats, userId) { runCatching { JSONArray(repo.engine.single("mutedUpdates")) }.getOrNull()?.let { a -> (0 until a.length()).any { a.optString(it) == userId } } == true }

    val react = { emoji: String ->
        current?.let { c -> val was = myReaction.orEmpty(); pressed[c.id] = emoji; scope.launch { runCatching { repo.engine.act(JSONObject().put("type", "statusReact").put("statusId", c.id).put("userId", repo.me.value?.id ?: "").put("emoji", emoji).put("at", System.currentTimeMillis()).toString()) }.onFailure { if (pressed[c.id] == emoji) pressed[c.id] = was; Toasts.show(t("errors.network")) } } }
        reactOpen = false; moreOpen = false
        if (emoji.isNotEmpty()) burst = emoji to System.currentTimeMillis()
    }
    // Replies go to the one-to-one chat with the person, started first if there isn't one, quoting the update. An answer to the
    // update's question sticker goes the same way, with the question in its quote.
    val sendReply: suspend (String, String?) -> Boolean = sendReply@{ text, question ->
        val c = current ?: return@sendReply false
        val chat = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == userId }?.id ?: repo.openDirect(userId)
        if (chat == null) { Toasts.show(t("errors.network")); return@sendReply false }
        val sticker = meta.optJSONObject("sticker")
        val words = if (c.kind == "text") c.text.ifEmpty { sticker?.optString(if (sticker.optString("kind") == "question") "prompt" else "question").orEmpty() } else c.caption
        val quote = JSONObject().put("id", c.id).put("ownerId", c.userId).put("kind", c.kind).put("text", words.take(200)).put("bg", c.bg)
        meta.optString("thumb").takeIf { it.isNotEmpty() }?.let { quote.put("thumb", it) }
        if (c.kind == "text") meta.optString("font").takeIf { it.isNotEmpty() }?.let { quote.put("font", it) }
        question?.let { quote.put("question", it) }
        val ok = runCatching { repo.engine.sendKind(chat, "text", text, JSONObject().put("status", quote).toString(), null) }.isSuccess
        if (ok) Toasts.show(if (question != null) t("status.sticker.answerSent", "name" to first) else t("status.story.replySent", "name" to first))
        ok
    }
    val vote = { choice: Int ->
        current?.let { c -> scope.launch { try { repo.engine.statusVote(c.id, choice.toUInt()); items = repo.engine.statusesOf(userId) } catch (e: Exception) { Toasts.show(t("thread.waiting")) } } }
        Unit
    }
    val openViewers = { current?.let { c -> sheetOpen = true; viewersSheet(c) } }
    val openMenu = { anchor: androidx.compose.ui.geometry.Rect ->
        val c = current
        if (c != null) {
            sheetOpen = true
            val items = if (own) listOf(MenuItem("delete", t("status.story.delete"), Lucide.trash2) {
                Confirm.show(t("status.story.deleteTitle"), t("status.story.deleteBody"), t("common.delete"), danger = true) {
                    scope.launch {
                        if (repo.tried { repo.engine.act(JSONObject().put("type", "removeStatus").put("id", c.id).toString()) }) Toasts.show(t("status.story.deleted"))
                    }
                }
            }) else listOfNotNull(
                if (mutedPerson) MenuItem("unmute", t("status.unmute"), Lucide.bell) {
                    scope.launch { if (repo.tried { repo.engine.act(JSONObject().put("type", "muteUpdates").put("userId", userId).put("value", false).toString()) }) Toasts.show(t("status.unmutedToast", "name" to first)) }
                } else MenuItem("mute", t("status.mute"), Lucide.bellOff) {
                    scope.launch { if (repo.tried { repo.engine.act(JSONObject().put("type", "muteUpdates").put("userId", userId).put("value", true).toString()) }) Toasts.show(t("status.mutedToast", "name" to first)) }
                },
                MenuItem("message", t("status.story.message", "name" to first), Lucide.messageCircle) {
                    scope.launch { (repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == userId }?.id ?: repo.openDirect(userId))?.let { nav.toThread(it) } }
                },
            )
            Menus.show(MenuSpec(items, title = if (own) t("status.mine.title") else person?.name, anchor = anchor))
        }
    }
    LaunchedEffect(Menus.spec, Menus.leaving) { if ((Menus.spec == null || Menus.leaving) && !Sheets.open) sheetOpen = false }

    androidx.activity.compose.BackHandler(reactOpen || moreOpen || replying) { reactOpen = false; moreOpen = false; replying = false }

    // The card follows a finger pulled down (it closes past 110) and sideways (to the next person, or the one before).
    val rtlNow = androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl
    val pullY = remember { Animatable(0f) }
    val pullX = remember { Animatable(0f) }
    BoxWithConstraints(Modifier.fillMaxSize().background(Color.Black)) {
        val cardW = maxWidth.value
        val cardH = maxHeight.value
        val wPx = constraints.maxWidth.toFloat()
        Box(
            Modifier.fillMaxSize().graphicsLayer {
                translationY = pullY.value.coerceAtLeast(0f)
                translationX = pullX.value
                val k = 1f - (pullY.value.coerceAtLeast(0f) / 500f).coerceAtMost(1f) * 0.16f
                scaleX = k; scaleY = k
                alpha = 1f - (Math.abs(pullX.value) / (wPx * 1.5f)).coerceAtMost(0.45f)
            }.clip(RoundedCornerShape((pullY.value.coerceAtLeast(0f) * 0.25f).coerceAtMost(26f).dp))
                .then(if (coloured) Modifier.background(wash(current?.bg)) else Modifier.background(Color.Black)),
        ) {
            // The update itself, seen through the keys' glass (a video plays in a window of its own, which glass can't see into).
            val behind = app.parley.android.ui.components.rememberGlassSource(Color.Black)
            Box(Modifier.fillMaxSize().then(if (isVideo) Modifier else Modifier.glassSource(behind))) {
            if (coloured) Box(Modifier.fillMaxSize().background(wash(current?.bg)))
            when {
                list == null -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
                current == null -> LaunchedEffect(Unit) { nav.pop() }
                current.kind == "voice" && !current.waiting -> {
                    val vm = remember(current.meta) { metaOf(current) }
                    VoiceStoryBody(waveOf(vm.optJSONArray("wave")), vm.optDouble("duration", 0.0), isLightStatus(current.bg)) { sound?.position() ?: 0.0 }
                }
                else -> StatusBody(current, holding, started, muted, onStart = { started = true })
            }
            if (current != null && !coloured) {
                Box(Modifier.fillMaxWidth().height(160.dp).background(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.65f), Color.Transparent))))
                Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(256.dp).background(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.8f)))))
            }
            val dim by animateFloatAsState(if (replying || typing || answering) 0.45f else 0f, tween(200), label = "dim")
            if (dim > 0f) Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = dim)))
            }

            // Taps: the outer quarters step back and on, the middle shows or hides the controls. Held, the update waits.
            Box(
                Modifier.fillMaxSize().pointerInput(index, list?.size, bare) {
                    awaitEachGesture {
                        val down = awaitFirstDown()
                        val started0 = System.currentTimeMillis()
                        held = true
                        var moved = androidx.compose.ui.geometry.Offset.Zero
                        var dragging = false
                        while (true) {
                            val ev = awaitPointerEvent()
                            val ch = ev.changes.firstOrNull { it.id == down.id } ?: break
                            if (!ch.pressed) break
                            moved += ch.positionChange()
                            if (!dragging && moved.getDistance() > 18f) dragging = true
                            if (dragging) {
                                ch.consume()
                                scope.launch {
                                    if (Math.abs(moved.x) > Math.abs(moved.y)) pullX.snapTo(moved.x) else pullY.snapTo(moved.y)
                                }
                            }
                        }
                        held = false
                        if (dragging) {
                            scope.launch {
                                if (Math.abs(moved.x) > Math.abs(moved.y)) {
                                    val go = if (moved.x < 0) nextPerson?.let { { goNextPerson() } } else prevPerson?.let { { goPrevPerson() } }
                                    if (go != null && Math.abs(moved.x) > wPx * 0.2f) {
                                        pullX.animateTo(if (moved.x < 0) -wPx else wPx, tween(170))
                                        go()
                                    } else pullX.animateTo(0f, spring(stiffness = 500f))
                                    pullY.snapTo(0f)
                                } else {
                                    if (moved.y > 110 * density.density) { close(); return@launch }
                                    pullY.animateTo(0f, spring(stiffness = 500f))
                                }
                            }
                        } else if (System.currentTimeMillis() - started0 < 260) {
                            if (reactOpen || moreOpen) { reactOpen = false; moreOpen = false }
                            else {
                                val x = down.position.x
                                val rtl = rtlNow
                                val back = if (rtl) x > size.width * 0.75f else x < size.width * 0.25f
                                val on = if (rtl) x < size.width * 0.25f else x > size.width * 0.75f
                                when { back -> goPrev(); on -> goNext(); else -> bare = !bare }
                            }
                        }
                    }
                },
            )

            if (current != null && !waiting) {
                // What was put on a text update, where it was put; the question or poll takes its own taps.
                if (current.kind == "text") DecorView(meta.optJSONArray("decor"), cardW, cardH)
                // The music's record (or a voice note's), where the poster put it; its bars move while it plays.
                val record = music?.takeIf { current.kind == "text" && it.at != null }
                if (record != null) PlacedSticker(record.at!!, cardW, cardH) {
                    val playingNow = !holding && sound?.ready == true
                    if (record.voice) VoiceNoteArt(record.wave, record.dur, { val total = record.dur.coerceIn(3.0, 15.0); (((sound?.position() ?: 0.0) - record.start) / total).toFloat().coerceIn(0f, 1f) }, playingNow)
                    else {
                        val art = remember(record.art) { songArtOf(record.art) }
                        MusicRecord(record.title, art, playingNow) { sound?.position() ?: 0.0 }
                    }
                }
                meta.optJSONObject("sticker")?.let { st ->
                    PlacedSticker(st, cardW, cardH) {
                        if (st.optString("kind") == "question") QuestionSticker(st.optString("prompt"), if (own) StickerMode.Own else StickerMode.Other, first, onAnswer = { sendReply(it, st.optString("prompt")) }, onTyping = { answering = it })
                        else PollSticker(st, if (own) StickerMode.Own else StickerMode.Other, first, meta.optInt("myChoice", -1).takeIf { it >= 0 }, tallyOf(meta), onVote = vote, onResults = { openViewers() })
                    }
                }
                // The play button over a video's still frame.
                if (isVideo && !started) Column(Modifier.align(Alignment.Center), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Box(Modifier.size(68.dp).glassDark(CircleShape).press(scaleTo = 0.96f) { started = true }, contentAlignment = Alignment.Center) {
                        Icon(Lucide.play, Color.White, size = 28.dp, stroke = 2f, filled = true, modifier = Modifier.offset(x = 2.dp))
                    }
                    if (current.durationMs > 0) Box(Modifier.glassDark(CircleShape).padding(horizontal = 10.dp, vertical = 2.dp)) {
                        Txt(app.parley.android.data.Fmt.callDuration(Math.max(1L, Math.min(current.durationMs, 60_000L) / 1000)), P.type.caption.copy(fontSize = 12.5.sp), color = Color.White, weight = FontWeight.Medium)
                    }
                }
            }
            // A caption under a photo or clip, over the foot.
            val chromeIn by animateFloatAsState(if (bare) 0f else 1f, tween(260), label = "chrome")
            if (current != null && current.kind != "text" && current.caption.isNotEmpty()) Txt(
                current.caption, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp, shadow = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.55f), androidx.compose.ui.geometry.Offset(0f, 2f), 16f)),
                color = Color.White, align = TextAlign.Center,
                modifier = Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(start = 24.dp, end = 24.dp, bottom = 98.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = chromeIn },
            )

            // The top: a segment for each update, then who and when, and the controls.
            Column(Modifier.fillMaxWidth().statusBarsPadding()) {
                Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 12.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    list?.forEachIndexed { k, st ->
                        val on = if (st.audience == "close") Color(0xFF34C46B) else if (light) INK_DARK else Color.White
                        Box(Modifier.weight(1f).height(3.dp).clip(CircleShape).background(if (light) INK_DARK.copy(alpha = 0.22f) else Color.White.copy(alpha = 0.3f))) {
                            // The fill is read as each frame is drawn, so the bar runs without the header being composed again.
                            Box(Modifier.fillMaxSize().graphicsLayer { val fill = when { k < index -> 1f; k == index -> progress.value; else -> 0f }; translationX = (fill - 1f) * size.width }.clip(CircleShape).background(on))
                        }
                    }
                }
                val headY by animateFloatAsState(if (bare) -44f else 0f, spring(stiffness = 380f), label = "head")
                Row(
                    Modifier.fillMaxWidth().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; translationY = headY * density.density; alpha = chromeIn }.padding(start = 8.dp, end = 4.dp, top = 10.dp, bottom = 8.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Box(Modifier.padding(start = 4.dp)) { Avatar(person?.name ?: "", person?.hue ?: 0, person?.photo ?: "", 36.dp) }
                    Column(Modifier.padding(start = 8.dp).weight(1f)) {
                        val shade = if (light) null else androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.45f), androidx.compose.ui.geometry.Offset(0f, 1f), 12f)
                        Txt(if (own) t("status.mine.title") else person?.name ?: "", P.type.headline.copy(fontSize = 15.sp, lineHeight = 18.75.sp, shadow = shade), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
                        Row(Modifier.padding(top = 2.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Txt(current?.let { statusTime(it.at) } ?: "", P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 15.6.sp, shadow = shade), color = ink.copy(alpha = 0.85f), maxLines = 1)
                            // The music's name (a voice note's word), after a dot: its cover small, or a note.
                            if (music != null) Row(Modifier.weight(1f, fill = false), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                Txt("·", P.type.footnote.copy(fontSize = 12.5.sp, shadow = shade), color = ink.copy(alpha = 0.85f))
                                val art = remember(music.art) { songArtOf(music.art) }
                                when {
                                    music.voice -> Icon(Lucide.mic, ink.copy(alpha = 0.85f), size = 12.dp, stroke = 2.2f)
                                    art != null -> androidx.compose.foundation.Image(art.remembered(), null, contentScale = ContentScale.Crop, modifier = Modifier.size(16.dp).clip(RoundedCornerShape(4.dp)))
                                    else -> Icon(Lucide.music, ink.copy(alpha = 0.85f), size = 12.dp, stroke = 2.2f)
                                }
                                Txt(if (music.voice) t("status.compose.mode.voice") else music.title, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 15.6.sp, shadow = shade), color = ink.copy(alpha = 0.85f), maxLines = 1)
                            }
                            AnimatedVisibility(stopped, enter = fadeIn() + scaleIn(initialScale = 0.9f), exit = fadeOut() + scaleOut(targetScale = 0.9f)) {
                                Box(Modifier.clip(CircleShape).background(ink.copy(alpha = 0.15f)).padding(horizontal = 6.dp)) {
                                    Txt(t("status.story.paused"), P.type.caption.copy(fontSize = 11.sp, lineHeight = 15.sp), color = ink, weight = FontWeight.Medium)
                                }
                            }
                        }
                    }
                    // Its keys in one piece of the same smoked glass, white on it: seen over any picture.
                    app.parley.android.ui.components.GlassOver(if (isVideo) null else behind) { Row(Modifier.padding(end = 6.dp).glassDark(CircleShape), verticalAlignment = Alignment.CenterVertically) {
                    if (!waiting) ViewerButton(if (pausedLook) t("status.story.play") else t("status.story.pause"), Color.White) {
                        when {
                            isVideo && !started -> started = true
                            pausedLook && !stopped -> { reactOpen = false; moreOpen = false }
                            else -> stopped = !stopped
                        }
                    }.let { _ -> }
                    if (!waiting && (isVoice || music != null || (isVideo && started))) ViewerButton(if (muted) t("status.story.unmute") else t("status.story.mute"), Color.White, icon = if (muted) Lucide.volumeX else Lucide.volume2) { muted = !muted }
                    var anchor by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
                    Box(Modifier.onGloballyPositioned { anchor = it.boundsInWindow() }) {
                        ViewerButton(t("status.story.more"), Color.White, icon = Lucide.ellipsis) { openMenu(anchor) }
                    }
                    ViewerButton(t("status.story.close"), Color.White, icon = Lucide.x, iconSize = 22.dp) { close() }
                    } }
                }
                // Shared with close friends only, and an update that names you.
                val mentionsMe = !own && meta.optJSONArray("mentions")?.let { a -> (0 until a.length()).any { a.optJSONObject(it)?.optString("id") == repo.me.value?.id } } == true
                if (current?.audience == "close" || mentionsMe) Row(Modifier.padding(start = 12.dp, end = 12.dp, bottom = 4.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = chromeIn }, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    val pill = if (light) Modifier.clip(CircleShape).background(INK_DARK.copy(alpha = 0.08f)) else Modifier.glassDark(CircleShape)
                    if (current?.audience == "close") Row(pill.padding(start = 2.dp, end = 10.dp, top = 2.dp, bottom = 2.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        CloseMark(18.dp)
                        Txt(t("status.close.title"), P.type.caption.copy(fontSize = 12.sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
                    }
                    if (mentionsMe) Row(pill.padding(horizontal = 10.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Lucide.atSign, ink, size = 13.dp, stroke = 2.2f)
                        Txt(t("status.mention.you"), P.type.caption.copy(fontSize = 12.5.sp), color = ink, weight = FontWeight.Medium)
                    }
                }
            }

            // A heart's burst, rising from the heart.
            burst?.let { (emoji, key) ->
                val rise = remember(key) { Animatable(0f) }
                LaunchedEffect(key) { rise.animateTo(1f, tween(1000, easing = androidx.compose.animation.core.FastOutSlowInEasing)); burst = null }
                Txt(emoji, P.type.largeTitle.copy(fontSize = 40.sp, lineHeight = 44.sp), modifier = Modifier.align(Alignment.BottomEnd).navigationBarsPadding().padding(end = 24.dp, bottom = 96.dp).graphicsLayer {
                    val p = rise.value
                    translationY = -150 * density.density * p
                    val sc = if (p < 0.5f) 0.6f + 1.3f * p else 1.25f - 0.5f * (p - 0.5f)
                    scaleX = sc; scaleY = sc
                    alpha = if (p < 0.3f) p / 0.3f else 1f - (p - 0.3f) / 0.7f
                })
            }

            // The foot: who has seen your own update, or the reply bar under someone else's.
            val footY by animateFloatAsState(if (bare) 72f else 0f, spring(stiffness = 380f), label = "foot")
            if (current != null) Column(
                Modifier.align(Alignment.BottomCenter).fillMaxWidth().imePadding().navigationBarsPadding().padding(start = 12.dp, end = 12.dp, bottom = 16.dp)
                    .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; translationY = footY * density.density; alpha = chromeIn },
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                if (own) {
                    val viewers = meta.optJSONArray("_viewers")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList()
                    val seenBy = viewers.sortedByDescending { it.optLong("at") }.take(3).mapNotNull { repo.person(it.optString("id")) }
                    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        Row(
                            Modifier.height(44.dp).glassDark(CircleShape).press(scaleTo = 0.96f) { openViewers() }.padding(start = if (seenBy.isEmpty()) 16.dp else 8.dp, end = 16.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            if (seenBy.isNotEmpty()) Row(horizontalArrangement = Arrangement.spacedBy((-8).dp)) {
                                seenBy.forEach { u -> Avatar(u.name, u.hue, u.photo, 28.dp) }
                            }
                            Txt(if (viewers.isEmpty()) t("status.story.noViews") else t("status.story.seenBy"), P.type.subhead.copy(fontSize = 14.sp), color = Color.White, weight = FontWeight.Medium, maxLines = 1)
                            if (viewers.isNotEmpty()) Txt(app.parley.android.data.Fmt.number(viewers.size), P.type.subhead.copy(fontSize = 14.sp), color = Color.White.copy(alpha = 0.85f), weight = FontWeight.Medium)
                            Icon(Lucide.chevronUp, Color.White.copy(alpha = 0.7f), size = 16.dp, stroke = 2.2f)
                        }
                    }
                } else {
                    androidx.compose.animation.AnimatedVisibility(moreOpen, enter = fadeIn() + androidx.compose.animation.slideInVertically { it / 8 }, exit = fadeOut()) {
                        Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(P.colors.surface)) {
                            app.parley.android.ui.thread.EmojiPanel(onPick = { react(it) }, height = 320.dp)
                        }
                    }
                    androidx.compose.animation.AnimatedVisibility(reactOpen && !moreOpen, enter = fadeIn() + scaleIn(initialScale = 0.96f), exit = fadeOut() + scaleOut(targetScale = 0.97f), modifier = Modifier.align(Alignment.CenterHorizontally)) {
                        Row(Modifier.glassDark(CircleShape).padding(6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                            STATUS_REACTIONS.forEach { e ->
                                Box(
                                    Modifier.size(44.dp).clip(CircleShape).background(if (myReaction == e) Color.White.copy(alpha = 0.2f) else Color.Transparent)
                                        .semantics { contentDescription = t("status.story.reactWith", "emoji" to e) }.press(scaleTo = 0.92f) { react(e) },
                                    contentAlignment = Alignment.Center,
                                ) { Txt(e, P.type.title.copy(fontSize = 25.sp, lineHeight = 28.sp)) }
                            }
                            Box(Modifier.padding(start = 2.dp).size(44.dp).glass(Stage, CircleShape).semantics { contentDescription = t("status.story.moreReactions") }.press(scaleTo = 0.92f) { moreOpen = true }, contentAlignment = Alignment.Center) {
                                Icon(Lucide.plus, Color.White, size = 20.dp, stroke = 2f)
                            }
                        }
                    }
                    // The story screens' own round key (StageButton), 44 as every key, in the one smoked glass whatever is behind it.
                    app.parley.android.ui.components.GlassOver(if (isVideo) null else behind) { Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        StageButton(myReaction?.let { t("status.story.reactToMine", "emoji" to it) } ?: t("status.story.reactTo"), false, onClick = { moreOpen = false; reactOpen = !reactOpen }) { k ->
                            if (myReaction != null) Txt(myReaction, P.type.title.copy(fontSize = 20.sp, lineHeight = 22.sp)) else Icon(Lucide.smile, k, size = 20.dp, stroke = 2f)
                        }
                        if (replying) {
                            // It closes when it loses the keyboard, not before it has had it: a field is told it has no focus as it first appears.
                            val focus = remember { androidx.compose.ui.focus.FocusRequester() }
                            LaunchedEffect(Unit) { runCatching { focus.requestFocus() } }
                            val send = {
                                val text = reply.trim()
                                if (text.isNotEmpty()) {
                                    reply = ""; reactOpen = false; replying = false; typing = false
                                    scope.launch { sendReply(text, null) }
                                }
                            }
                            Row(Modifier.weight(1f).height(44.dp).glassDark(CircleShape).padding(start = 16.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                                Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                                    val hint = app.parley.android.ui.components.rememberHint()
                                    if (reply.isEmpty()) hint.Show { Txt(t("status.story.replyTo", "name" to first), P.type.body.copy(fontSize = 15.sp), color = Color.White.copy(alpha = 0.6f), maxLines = 1) }
                                    androidx.compose.foundation.text.BasicTextField(
                                        reply, { if (it.length <= 4000) reply = it }, singleLine = true,
                                        textStyle = P.type.body.copy(fontSize = 15.sp, color = Color.White), cursorBrush = androidx.compose.ui.graphics.SolidColor(Color.White),
                                        keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(imeAction = androidx.compose.ui.text.input.ImeAction.Send),
                                        keyboardActions = androidx.compose.foundation.text.KeyboardActions(onSend = { send() }),
                                        modifier = Modifier.hinted(hint).fillMaxWidth().focusRequester(focus).onFocusChanged { if (typing && !it.isFocused && reply.isBlank()) replying = false; typing = it.isFocused },
                                    )
                                }
                                val ready = reply.isNotBlank()
                                val k by animateFloatAsState(if (ready) 1f else 0.92f, spring(stiffness = 500f), label = "send")
                                Box(Modifier.size(36.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = k; scaleY = k; alpha = if (ready) 1f else 0.55f }.metal(P.colors, CircleShape).press(enabled = ready, scaleTo = 0.92f) { send() }, contentAlignment = Alignment.Center) {
                                    Icon(app.parley.android.ui.icons.Glyphs.send, P.colors.metalText, size = 18.dp, stroke = 2f)
                                }
                            }
                        } else Row(
                            Modifier.weight(1f).height(44.dp).semantics { contentDescription = t("status.story.replyTo", "name" to first) }.press(scaleTo = 0.98f) { replying = true }.glassDark(CircleShape).padding(horizontal = 18.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            val words = Color.White
                            Icon(Lucide.messageCircle, words, size = 17.dp, stroke = 2f)
                            Txt(t("status.story.replyPill"), P.type.body.copy(fontSize = 15.sp), color = words, maxLines = 1)
                        }
                        val heart by animateFloatAsState(if (hearted) 1f else 0f, tween(200), label = "heart")
                        StageButton(t("status.story.reactWith", "emoji" to "❤️"), false, onClick = { if (hearted) react("") else react("❤️") }) { k ->
                            Icon(Lucide.heart, androidx.compose.ui.graphics.lerp(k, Color(0xFFFF4D6D), heart), size = 20.dp, stroke = 2f, filled = hearted)
                        }
                    } }
                }
            }
        }
    }
}

/** The round buttons in the viewer's top bar: 40 across, the icon soft-shadowed over a picture. */
@Composable
private fun ViewerButton(label: String, ink: Color, icon: app.parley.android.ui.icons.LineIcon? = null, iconSize: androidx.compose.ui.unit.Dp = 20.dp, onClick: () -> Unit): Unit {
    Box(Modifier.size(40.dp).clip(CircleShape).semantics { contentDescription = label; role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.92f, onClick = onClick), contentAlignment = Alignment.Center) {
        when {
            icon != null -> Icon(icon, ink, size = iconSize, stroke = 2f)
            label == t("status.story.play") -> Icon(Lucide.play, ink, size = 19.dp, stroke = 2f, filled = true)
            else -> Icon(Lucide.pause, ink, size = 19.dp, stroke = 2f, filled = true)
        }
    }
}

/** A question or poll where the poster put it, grown with the card (status-place.tsx PlacedView, `interactive`). */
@Composable
private fun PlacedSticker(place: JSONObject, cardW: Float, cardH: Float, content: @Composable () -> Unit) {
    val d = LocalDensity.current
    val W = cardW * d.density
    val lim = cardH * 0.46f / cardW
    val x = place.optDouble("x", 0.5).toFloat().coerceIn(0f, 1f)
    val dy = place.optDouble("dy", 0.5).toFloat().coerceIn(-2f, 2f)
    val s = place.optDouble("s", 1.0).toFloat().coerceIn(0.5f, 2f)
    val r = place.optDouble("r", 0.0).toFloat().coerceIn(-180f, 180f)
    Box(Modifier.fillMaxSize().wrapContentSize(Alignment.TopStart).graphicsLayer { translationX = x * W; translationY = cardH * density / 2 + dy.coerceIn(-lim, lim) * W }) {
        Box(Modifier.wrapContentSize(unbounded = true).requiredSize(0.dp).wrapContentSize(unbounded = true).graphicsLayer { val k = s * cardW / 360f; scaleX = k; scaleY = k; rotationZ = r }) {
            content()
        }
    }
}

/** Who has seen your update and when, newest first, with the reaction each sent beside them; a poll's results over them. */
private fun viewersSheet(s: StatusView) {
    val meta = metaOf(s)
    val viewers = meta.optJSONArray("_viewers")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList()
    val reactions = meta.optJSONArray("_reactions")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList()
    Sheets.show(if (viewers.isNotEmpty()) t("status.viewers.title", "count" to viewers.size) else t("status.viewers.views")) { _ ->
        val c = P.colors
        val repo = ParleyApp.instance.repo
        val seenAt = LinkedHashMap<String, Long>()
        viewers.forEach { seenAt[it.optString("id")] = it.optLong("at") }
        reactions.forEach { if (!seenAt.containsKey(it.optString("id"))) seenAt[it.optString("id")] = it.optLong("at") }
        val rows = seenAt.entries.sortedByDescending { it.value }
        val byPerson = reactions.associateBy { it.optString("id") }
        val counts = reactions.groupingBy { it.optString("emoji") }.eachCount().entries.sortedByDescending { it.value }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp)) {
            meta.optJSONObject("sticker")?.takeIf { it.optString("kind") == "poll" }?.let { PollResults(it, tallyOf(meta)) }
            if (counts.isNotEmpty()) androidx.compose.foundation.layout.FlowRow(Modifier.padding(bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                counts.forEach { (emoji, n) ->
                    Row(Modifier.glass(c, CircleShape).padding(start = 8.dp, end = 12.dp, top = 4.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Txt(emoji, P.type.body.copy(fontSize = 17.sp, lineHeight = 20.sp))
                        Txt(app.parley.android.data.Fmt.number(n), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
                    }
                }
            }
            if (rows.isEmpty()) Column(Modifier.fillMaxWidth().padding(vertical = 40.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.size(56.dp).glass(c, RoundedCornerShape(20.dp)), contentAlignment = Alignment.Center) { Icon(Lucide.eye, c.mutedForeground, size = 24.dp, stroke = 1.6f) }
                Txt(t("status.viewers.none"), P.type.body.copy(fontSize = 14.sp, lineHeight = 22.75.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.width(240.dp))
            } else rows.forEach { (id, at) ->
                val u = repo.person(id) ?: return@forEach
                Row(Modifier.fillMaxWidth().padding(vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Avatar(u.name, u.hue, u.photo, 44.dp)
                    Column(Modifier.weight(1f)) {
                        Txt(u.name, P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, maxLines = 1)
                        Txt(statusTime(at), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                    }
                    byPerson[id]?.optString("emoji")?.takeIf { it.isNotEmpty() }?.let { e ->
                        Box(Modifier.size(40.dp).glass(c, CircleShape).semantics { contentDescription = t("status.viewers.reacted", "emoji" to e) }, contentAlignment = Alignment.Center) { Txt(e, P.type.title.copy(fontSize = 20.sp, lineHeight = 22.sp)) }
                    }
                }
            }
        }
    }
}

@Composable
internal fun StatusBody(s: StatusView, paused: Boolean, started: Boolean, muted: Boolean, onStart: () -> Unit) {
    val repo = ParleyApp.instance.repo
    when {
        s.waiting -> Box(Modifier.fillMaxSize().padding(horizontal = 32.dp, vertical = 112.dp), contentAlignment = Alignment.Center) {
            Txt(t("thread.waiting"), P.type.body.copy(fontSize = 15.sp), color = Color.White.copy(alpha = 0.75f), align = TextAlign.Center)
        }
        s.kind == "text" -> BoxWithConstraints(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            // The words fitted to the card's text area and grown with it.
            val m = remember(s.meta) { metaOf(s) }
            val grow = maxWidth.value / 360f
            StatusWords(s.text, s.bg, m.optString("font"), m.optString("ink").takeIf { it.startsWith("#") }, maxWidth, maxHeight, Modifier.padding(horizontal = (STATUS_TEXT_INSET * grow).dp, vertical = 112.dp))
        }
        s.kind == "video" -> StatusVideo(s, paused, started, muted)
        else -> {
            val src = if (s.kind == "photo") s.src else s.poster
            var bmp by remember(src) { mutableStateOf<Bitmap?>(if (src.isNotEmpty()) repo.cachedPicture(src) else null) }
            LaunchedEffect(src) { if (bmp == null && src.isNotEmpty()) bmp = repo.picture(src, maxSide = 2560); if (s.kind == "photo") onStart() }
            BoxWithConstraints(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                val b = bmp
                // object-cover when the picture is within about an eighth of the card's shape, else the whole picture.
                val fit = if (b != null) {
                    val pic = b.width.toFloat() / b.height
                    val card = maxWidth.value / maxHeight.value
                    if (Math.abs(pic / card - 1f) <= 0.125f) ContentScale.Crop else ContentScale.Fit
                } else ContentScale.Fit
                b?.let { Image(it.remembered(), null, contentScale = fit, modifier = Modifier.fillMaxSize()) } ?: Spinner(Color.White)
            }
        }
    }
}

/** A clip: its still frame until the clip itself is opened on the phone, then played, held while the update is held. */
@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
@Composable
private fun StatusVideo(s: StatusView, paused: Boolean, started0: Boolean, muted: Boolean) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val repo = ParleyApp.instance.repo
    var file by remember(s.id) { mutableStateOf<java.io.File?>(null) }
    var still by remember(s.poster) { mutableStateOf<Bitmap?>(if (s.poster.isNotEmpty()) repo.cachedPicture(s.poster) else null) }
    LaunchedEffect(s.poster) { if (still == null && s.poster.isNotEmpty()) still = repo.picture(s.poster, maxSide = 2560) }
    LaunchedEffect(s.id) {
        file = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            val f = java.io.File(context.cacheDir, "video/status-${s.id}.mp4")
            if (!f.exists()) {
                f.parentFile?.mkdirs()
                val bytes = try { repo.engine.media(s.src) } catch (e: Exception) { null } ?: return@withContext null
                app.parley.android.data.Usage.mediaIn(app.parley.android.ParleyApp.instance, bytes.size.toLong())
                f.writeBytes(bytes)
            }
            f
        }
    }
    val player = remember(s.id) { androidx.media3.exoplayer.ExoPlayer.Builder(context).build() }
    androidx.compose.runtime.DisposableEffect(player) { onDispose { player.release() } }
    var started by remember(s.id) { mutableStateOf(false) }
    LaunchedEffect(file, started0) {
        val f = file ?: return@LaunchedEffect
        if (!started0) return@LaunchedEffect
        player.setMediaItem(androidx.media3.common.MediaItem.fromUri(android.net.Uri.fromFile(f)))
        player.prepare()
        player.playWhenReady = !paused
        started = true
    }
    LaunchedEffect(paused) { player.playWhenReady = !paused }
    LaunchedEffect(muted) { player.volume = if (muted) 0f else 1f }
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        if (started) androidx.media3.ui.compose.PlayerSurface(player = player, modifier = Modifier.fillMaxSize())
        else still?.let { Image(it.remembered(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize()) } ?: Spinner(Color.White)
    }
}
