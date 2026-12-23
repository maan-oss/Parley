package app.parley.android.ui.updates

import app.parley.android.ui.components.boundsInto
import androidx.compose.ui.unit.IntOffset
import app.parley.android.ui.thread.TextArt

import android.content.Context
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import app.parley.android.ui.components.softShadow
import androidx.compose.ui.draw.innerShadow
import androidx.compose.ui.draw.scale
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.PersonPicker
import app.parley.android.ui.components.PickMark
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import org.json.JSONObject
import java.util.Calendar

// status-composer.tsx, as the website has it: a text update made on its own colour, the bar at the top (close; the face, the
// colour and stickers), the foot (who it goes to, when, Share) and the kinds of update under it (Text, Photo, Video).

internal val INK_DARK = Color(0xFF1D1B18)

/** status-share.tsx: who this update goes to (the status privacy, close friends, a group or a channel) and when. */
internal class ShareChoice {
    var circle by mutableStateOf("rule")
    var scope by mutableStateOf<String?>(null)
    var label by mutableStateOf<String?>(null)
    var at by mutableStateOf<Long?>(null)

    /** What goes with the update's meta for the engine: "$audience", "$scope", "$at". */
    fun into(meta: JSONObject): JSONObject {
        if (circle == "close") meta.put("\$audience", "close")
        if ((circle == "group" || circle == "channel") && scope != null) meta.put("\$audience", circle).put("\$scope", scope)
        at?.let { meta.put("\$at", it) }
        return meta
    }
}

/** The words kept from a text update closed without sharing (status-draft.ts), so closing loses none of it. */
private object TextDraft {
    private fun prefs(c: Context) = c.getSharedPreferences("status-draft", Context.MODE_PRIVATE)
    fun read(c: Context): JSONObject? = prefs(c).getString("text", null)?.let { runCatching { JSONObject(it) }.getOrNull() }
    fun keep(c: Context, body: String, bg: String, font: String, ink: String?) {
        if (body.isBlank()) prefs(c).edit().remove("text").apply()
        else prefs(c).edit().putString("text", JSONObject().put("body", body).put("bg", bg).put("font", font).put("ink", ink ?: JSONObject.NULL).toString()).apply()
    }
    fun drop(c: Context) = prefs(c).edit().remove("text").apply()
}

/** Something put on the card (an emoji or a name tag), where it sits: `x` across, `dy` from the middle in card widths, size, turn. */
internal class Decor(val key: String, val kind: String, val e: String = "", val id: String = "", val name: String = "", sticker: StickerDraft? = null) {
    /** A question or poll sticker (kind "question" or "poll"): what it says, and a poll's own key. */
    var sticker by mutableStateOf(sticker)
    var x by mutableFloatStateOf(0.5f)
    var dy by mutableFloatStateOf(0f)
    var s by mutableFloatStateOf(1f)
    var r by mutableFloatStateOf(0f)
    /** Words put on a video (kind "text"): what they say, their colour, look and face, size on a 360-wide card, and wrap. */
    var text by mutableStateOf("")
    var color by mutableStateOf("#ffffff")
    var look by mutableStateOf("plain")
    var font by mutableStateOf("sans")
    var size by mutableFloatStateOf(34f)
    var wrap by mutableFloatStateOf(11f)
    fun json(): JSONObject {
        val o = JSONObject().put("kind", kind)
        when (kind) {
            "emoji" -> o.put("e", e)
            "sticker" -> o.put("id", id)
            "text" -> {
                o.put("text", text).put("color", color).put("size", Math.round(size * 100) / 100.0).put("wrap", Math.round(wrap * 100) / 100.0)
                if (look != "plain") o.put("look", look)
                if (font != "sans") o.put("font", font)
            }
            else -> o.put("id", id).put("name", name)
        }
        o.put("x", Math.round(x * 1000) / 1000.0).put("dy", Math.round(dy * 1000) / 1000.0)
        if (Math.abs(s - 1) > 0.005f) o.put("s", Math.round(s * 1000) / 1000.0)
        if (Math.abs(r) >= 0.5f) o.put("r", Math.round(r))
        return o
    }
}

@Composable
fun TextStatusComposer(nav: Navigator) {
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val kept = remember { TextDraft.read(context) }
    var body by remember { mutableStateOf(kept?.optString("body").orEmpty()) }
    var bg by remember { mutableStateOf(kept?.optString("bg")?.takeIf { it.isNotEmpty() } ?: DEFAULT_STATUS_BACKGROUND) }
    var font by remember { mutableStateOf(kept?.optString("font")?.takeIf { it.isNotEmpty() } ?: "sans") }
    var wordsInk by remember { mutableStateOf(kept?.optString("ink")?.takeIf { it.startsWith("#") }) }
    val choice = remember { ShareChoice() }
    val decor = remember { mutableStateListOf<Decor>() }
    // The one question or poll this update may carry, placed as the rest are (status-stickers.tsx).
    var stuck by remember { mutableStateOf<Decor?>(null) }
    // The update's one sound (status-composer.tsx): music from the phone's files or a voice note, its record (or capsule)
    // placed like a sticker; music can instead only play, with its name in the top bar.
    var music by remember { mutableStateOf<MusicPick?>(null) }
    var voice by remember { mutableStateOf<VoicePick?>(null) }
    val sound = remember { Decor("sound", "music").apply { x = 0.5f; dy = -0.6f } }
    var decorKey by remember { mutableIntStateOf(0) }
    var picked by remember { mutableStateOf<String?>(null) }
    var colourOpen by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf(false) }
    var flash by remember { mutableIntStateOf(0) }
    val focus = remember { FocusRequester() }
    val focusManager = LocalFocusManager.current
    val keyboard = LocalSoftwareKeyboardController.current
    val faces = facesFor(body)
    val face = faces.firstOrNull { it.id == font } ?: STATUS_FACES[0]
    val light = isLightStatus(bg)
    val ink = if (light) INK_DARK else Color.White
    val shared = remember { booleanArrayOf(false) }
    LaunchedEffect(body, bg, font, wordsInk) { if (!shared[0]) TextDraft.keep(context, body, bg, font, wordsInk) }
    LaunchedEffect(flash) { if (flash > 0) { kotlinx.coroutines.delay(1100); flash = 0 } }

    val text = body.trim()
    val ready = text.isNotEmpty() || decor.isNotEmpty() || stuck != null || music != null || voice != null
    val send = send@{
        if (!ready) return@send
        shared[0] = true
        TextDraft.drop(context)
        val meta = JSONObject()
        if (face.id != "sans") meta.put("font", face.id)
        val tags = decor.filter { it.kind == "mention" }
        if (tags.isNotEmpty()) meta.put("mentions", JSONArray(tags.take(10).map { JSONObject().put("id", it.id).put("name", it.name) }))
        if (decor.isNotEmpty()) meta.put("decor", JSONArray(decor.map { it.json() }))
        stuck?.let { st ->
            val d = st.sticker ?: return@let
            val placed = JSONObject(d.sticker.toString()).put("x", Math.round(st.x * 1000) / 1000.0).put("dy", Math.round(st.dy * 1000) / 1000.0)
            placed.remove("y")
            if (Math.abs(st.s - 1) > 0.005f) placed.put("s", Math.round(st.s * 1000) / 1000.0) else placed.remove("s")
            if (Math.abs(st.r) >= 0.5f) placed.put("r", Math.round(st.r)) else placed.remove("r")
            meta.put("sticker", placed)
            d.pollKey?.let { meta.put("pollKey", it) }
        }
        if (text.isNotEmpty() && wordsInk != null) meta.put("ink", wordsInk)
        val later = choice.at
        choice.into(meta)
        val at = JSONObject().put("x", Math.round(sound.x * 1000) / 1000.0).put("dy", Math.round(sound.dy * 1000) / 1000.0)
        if (Math.abs(sound.s - 1) > 0.005f) at.put("s", Math.round(sound.s * 1000) / 1000.0)
        if (Math.abs(sound.r) >= 0.5f) at.put("r", Math.round(sound.r))
        val song = music
        val note = voice
        nav.pop()
        scope.launch {
            // The sound goes with it: its file named for the engine to seal and send, its place on the card.
            val extra = when {
                note != null -> voiceMeta(note, at)
                song != null -> soundMeta(context, song, at) ?: run { Toasts.show(t("errors.media.uploadFailed")); return@launch }
                else -> null
            }
            extra?.keys()?.forEach { meta.put(it, extra.get(it)) }
            val ok = repo.postStatusMeta("text", text, bg, meta)
            when {
                ok != null -> Toasts.show(app.parley.android.ui.settings.failText(ok))
                later != null -> Toasts.show(t("status.schedule.booked", "when" to scheduleWhen(later)))
            }
        }
    }

    // The words: fitted on a card 360 wide and drawn grown to this one. Nothing typed: the hint on one line, as big as it goes.
    BoxWithConstraints(Modifier.fillMaxSize().background(StoryMeasure.GROUND)) {
    val (above, below) = storyInsets()
    val card = StoryMeasure.card(maxWidth.value, maxHeight.value, above, below)
    val screenH = maxHeight.value
    val source = app.parley.android.ui.components.rememberGlassSource()
    val d = LocalDensity.current
    // While the keys are up the kinds of update step down: nothing rides on the keyboard but the tools and Share.
    val imeNow = androidx.compose.foundation.layout.WindowInsets.Companion.ime
    val keysUp by remember(d) { androidx.compose.runtime.derivedStateOf { imeNow.getBottom(d) > 0 } }
    var panelTop by remember { mutableFloatStateOf(Float.MAX_VALUE) }
    // Where something new goes on the card, worked out from where the words are (spotFor).
    val spot = remember { arrayOf<(String) -> Pair<Float, Float>>({ 0.5f to 0.3f }) }
    app.parley.android.ui.components.GlassOver(source) {
    BoxWithConstraints(Modifier.offset(card.left.dp, card.top.dp).size(card.width.dp, card.height.dp).clip(RoundedCornerShape(StoryMeasure.RADIUS))) {
        Box(Modifier.fillMaxSize().glassSource(source).background(wash(bg)))
        val stageW = maxWidth.value
        val stageH = maxHeight.value
        val grow = stageW / 360f
        val (bw, bh) = textBox(360f, (stageH - 152f) / grow)
        val shown = body.ifEmpty { t("status.compose.placeholder") }
        val fitted = rememberFit(shown, face.id, bw, bh, oneLine = body.isEmpty())
        val look = statusLook(shown, face.id)
        val size = fitted * grow
        val (edgeTop, edgeFoot) = statusEdges(bg)
        val arranging = picked != null

        // The card itself: a tap ends the typing, lets go of what is picked out, or starts the words while there are none.
        Box(Modifier.fillMaxSize().pointerInput(body.isEmpty(), editing, picked) {
            detectTapGestures {
                colourOpen = false
                when {
                    picked != null -> picked = null
                    editing -> { focusManager.clearFocus(); keyboard?.hide() }
                    body.isEmpty() -> { focus.requestFocus(); keyboard?.show() }
                }
            }
        })

        val cardTop = with(d) { card.top.dp.toPx() }
        // The words' place is taken inside what is lifted: measured with the lift in it, it moved the lift, and the two chased each other.
        val lifted = remember { arrayOfNulls<androidx.compose.ui.layout.LayoutCoordinates>(1) }
        // With the colour panel up, what is on the card rises just enough to be seen above it.
        var wordsBottom by remember { mutableFloatStateOf(0f) }
        var wordsTop by remember { mutableFloatStateOf(0f) }
        val need = if (colourOpen) maxOf(0f, minOf(wordsBottom + with(d) { 20.dp.toPx() } - panelTop, wordsTop - with(d) { 76.dp.toPx() })) else 0f
        val lift by animateFloatAsState(need, spring(stiffness = 380f), label = "lift")

        spot[0] = { kind -> spotFor(kind, decor, wordsTop - cardTop, wordsBottom - cardTop, stageW, stageH, d.density) }
        Box(Modifier.fillMaxSize().graphicsLayer { translationY = -lift }.onGloballyPositioned { lifted[0] = it }) {
            // The words, in the middle of the card; while they are typed, in the middle of what the keys leave of it.
            Box(Modifier.fillMaxSize().graphicsLayer {
                val keys = imeNow.getBottom(this) / density
                if (keys > 0f && editing) translationY = (((56f + (screenH - keys - StoryMeasure.BAR - card.top)) / 2 - stageH / 2) * density).coerceAtMost(0f)
            }, contentAlignment = Alignment.Center) {
                Box(
                    Modifier.width((bw * grow).dp).onGloballyPositioned { lifted[0]?.takeIf { l -> l.isAttached }?.let { l -> val b = l.localBoundingBoxOf(it, false); wordsTop = b.top + cardTop; wordsBottom = b.bottom + cardTop } }
                        .pointerInput(body.isEmpty()) { detectTapGestures { focus.requestFocus(); keyboard?.show() } },
                    contentAlignment = Alignment.Center,
                ) {
                    val style = wordsStyle(look, size, inkOf(wordsInk) ?: ink, shadow = false)
                    if (body.isEmpty()) Txt(shown, style, color = (inkOf(wordsInk) ?: ink).copy(alpha = 0.55f), maxLines = 1)
                    BasicTextField(
                        body,
                        { if (it.length <= 700) body = it },
                        textStyle = style.copy(color = inkOf(wordsInk) ?: ink),
                        cursorBrush = SolidColor(inkOf(wordsInk) ?: ink),
                        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                        modifier = Modifier.fillMaxWidth().focusRequester(focus).onFocusChanged { editing = it.isFocused }
                            .semantics { contentDescription = t("status.compose.textLabel") },
                    )
                }
            }
            // What is put on the card: an emoji or a name tag, moved with a finger, sized and turned with two, picked with a tap.
            decor.forEach { item ->
                Placed(item, stageW, stageH, picked == item.key, onPick = { picked = if (picked == item.key) null else item.key }, onRemove = { decor.remove(item); picked = null })
            }
            // The music's record or the voice note's capsule, where it was put; a second tap opens it to change.
            val song = music
            val note = voice
            if ((song != null && song.shown) || note != null) Placed(sound, stageW, stageH, picked == sound.key, onPick = {
                if (picked == sound.key) {
                    picked = null
                    if (note != null) voiceNoteSheet(note) { voice = it } else musicSheet(song, true) { music = it }
                } else picked = sound.key
            }, onRemove = { music = null; voice = null; picked = null }) {
                if (note != null) VoiceNoteArt(note.wave, note.seconds, { 1f }, false)
                else if (song != null) { val art = remember(song.art) { songArtOf(song.art) }; MusicRecord(song.title, art, false) { 0.0 } }
            }
            stuck?.let { item ->
                Placed(item, stageW, stageH, picked == item.key, onPick = {
                    // A second tap on the picked sticker opens it to change its words.
                    if (picked == item.key) { picked = null; stickerSheet(item.sticker, null, onDone = { d -> item.sticker = d }, onRemove = { stuck = null }) }
                    else picked = item.key
                }, onRemove = { stuck = null; picked = null })
            }
        }

        // The face's name, for a moment, under the bar while the faces are gone through.
        AnimatedVisibility(
            flash > 0, Modifier.align(Alignment.TopCenter).padding(top = 62.dp),
            enter = fadeIn(tween(200)) + slideInVertically(tween(260)) { it / 3 }, exit = fadeOut(tween(160)),
        ) {
            Box(Modifier.clip(CircleShape).then(if (light) Modifier.background(INK_DARK.copy(alpha = 0.1f)) else Modifier.glassDark(CircleShape)).padding(horizontal = 12.dp, vertical = 4.dp)) {
                Txt(t("status.font.${face.id}"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
            }
        }

        // On the card: along its top close, who sees it and when; along its foot the kinds of story. Both step off it while
        // something on it is being moved.
        val slide = tween<Dp>(420, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f))
        val barY = animateDpAsState(if (arranging) (-90).dp else 0.dp, slide, label = "bar")
        Row(
            Modifier.fillMaxWidth().offset { IntOffset(0, barY.value.roundToPx()) }.padding(StoryMeasure.EDGE.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            StageButton(t("status.compose.close"), light, onClick = { nav.pop() }) { Icon(Lucide.x, it, size = 20.dp, stroke = 2f) }
            AudienceChips(choice, light, Modifier.weight(1f))
        }
        val footY = animateDpAsState(if (arranging || colourOpen) 120.dp else 0.dp, slide, label = "foot")
        val modes by animateFloatAsState(if (keysUp) 0f else 1f, tween(160), label = "modes")
        Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().offset { IntOffset(0, footY.value.roundToPx()) }.padding(start = 8.dp, end = 8.dp, bottom = 10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            // Music that only plays (its record turned off) shows as a chip to change or take off.
            music?.takeIf { !it.shown }?.let { song -> MusicChip(song, light, onEdit = { musicSheet(song, true) { music = it } }, onRemove = { music = null }) }
            if (modes > 0.01f) Box(Modifier.alpha(modes)) { ModeBar(light, onPhoto = { nav.pop(); UpdatesPick.photo() }, onVideo = { nav.pop(); UpdatesPick.video() }) }
        }
    }
    }

        // Under the card: the face, the colour and stickers, and Share. They ride up on the keys, so the look can be changed
        // while the words are written.
        // With the colours open over them they are gone, not showing through.
        val toolsShown by animateFloatAsState(if (colourOpen) 0f else 1f, tween(160), label = "tools")
        StoryBar(
            Modifier.align(Alignment.BottomCenter).padding(bottom = card.rest.dp).ridesOnKeys(card.rest - 6f).graphicsLayer { alpha = toolsShown },
            tools = {
                StoryTool(t("status.compose.font", "name" to t("status.font.${face.id}")), onClick = {
                    font = faces[(faces.indexOf(face) + 1) % faces.size].id
                    flash++
                }) { tint -> Txt("Aa", wordsStyle(statusLook("Aa", face.id), 19f, tint, false).copy(lineHeight = 20.sp), color = tint) }
                StoryTool(t("status.compose.backgrounds"), on = colourOpen, onClick = {
                    // The keys go down as the colours come up, the two on the same move, so the panel is never under them.
                    if (!colourOpen && keysUp) { focusManager.clearFocus(); keyboard?.hide() }
                    colourOpen = !colourOpen
                }) { ColourButtonFace(statusColour(bg), colourOpen) }
                StoryTool(Lucide.sticker, t("thread.emoji.stickers")) {
                        picked = null
                        colourOpen = false
                        stickerTray(bg, mentionOff = decor.count { it.kind == "mention" } >= 10) { pick ->
                            if (pick == "?music") { musicSheet(music, true) { music = it; voice = null }; return@stickerTray }
                            if (pick == "?voice") { voiceNoteSheet(voice) { voice = it; music = null }; return@stickerTray }
                            if (pick == "?question" || pick == "?poll") {
                                val kind = pick.substring(1)
                                val now = stuck
                                stickerSheet(now?.sticker, kind, onDone = { d ->
                                    if (now != null) { now.sticker = d; return@stickerSheet }
                                    decorKey++
                                    val item = Decor("d$decorKey", d.sticker.optString("kind"), sticker = d)
                                    item.x = 0.5f; item.dy = 0.5f
                                    stuck = item
                                }, onRemove = { stuck = null })
                                return@stickerTray
                            }
                            if (decor.size >= 24) return@stickerTray
                            decorKey++
                            val item = if (pick.startsWith("#")) Decor("d$decorKey", "sticker", id = pick.substring(1)) else if (pick.startsWith("@")) {
                                val p = repo.person(pick.substring(1))
                                Decor("d$decorKey", "mention", id = pick.substring(1), name = p?.name ?: "")
                            } else Decor("d$decorKey", "emoji", e = pick)
                            // Beside the words, above them or below, at the nearest spot clear of what is there already.
                            val spot = spot[0](item.kind)
                            item.x = spot.first; item.dy = spot.second
                            decor.add(item)
                        }
                    }
            },
            send = { ShareButton(t("status.compose.share"), ready, false, later = choice.at != null, onClick = send) },
        )

        // The colour panel over the card's foot: the background or the words, the card changing behind it.
        ColourPanel(colourOpen, light, onClose = { colourOpen = false }, onTop = { panelTop = it }, bg = bg, onBg = { bg = it }, ink = wordsInk, onInk = { wordsInk = it })
    }
}

/** Where a new emoji or name tag goes: beside the words, above them or below, the nearest spot clear of what's there. */
private fun spotFor(kind: String, list: List<Decor>, top: Float, bottom: Float, stageW: Float, stageH: Float, density: Float): Pair<Float, Float> {
    val W = stageW * density
    val H = stageH * density
    val k = W / 360f
    val (w, h) = if (kind == "emoji") 84f to 84f else if (kind == "sticker") 112f to 112f else 130f to 42f
    val wide = w * k; val tall = h * k
    val gap = 22 * k
    val mid = H / 2
    val ceil = 64 * density; val floor = H - 56 * density
    val boxes = list.map { o -> val (ow, oh) = if (o.kind == "emoji") 84f to 84f else if (o.kind == "sticker") 112f to 112f else 130f to 42f; floatArrayOf(o.x * W, mid + o.dy * W, ow * o.s * k, oh * o.s * k) }
    fun clear(x: Float, y: Float) = boxes.all { b -> Math.abs(x - b[0]) * 2 >= wide + b[2] + 6 * k || Math.abs(y - b[1]) * 2 >= tall + b[3] + 6 * k }
    val xs = if (wide > 0.5f * W) listOf(0.5f) else listOf(0.5f, 0.25f, 0.75f, 0.16f, 0.84f)
    for (r in 0 until 5) for (y in listOf(top - gap - tall / 2 - r * (tall + 10 * k), bottom + gap + tall / 2 + r * (tall + 10 * k))) {
        if (y - tall / 2 < ceil || y + tall / 2 > floor) continue
        for (x in xs) if (x * W - wide / 2 >= 8 && x * W + wide / 2 <= W - 8 && clear(x * W, y)) return x to (y - mid) / W
    }
    return 0.5f to (bottom + gap + tall / 2 - mid) / W
}

/** status-place.tsx PlaceLayer, for one thing: where it was put, grown with the card; dragged, pinched and turned; picked with a tap. */
@Composable
internal fun Placed(item: Decor, cardW: Float, cardH: Float, picked: Boolean, onPick: () -> Unit, onRemove: () -> Unit, art: (@Composable () -> Unit)? = null) {
    val d = LocalDensity.current
    val W = cardW * d.density
    val lim = cardH * 0.46f / cardW
    val (min, max) = when (item.kind) { "emoji", "sticker" -> 0.4f to 3.6f; "text" -> 0.35f to 3.5f; "question", "poll" -> 0.6f to 1.6f; "music" -> 0.6f to 1.8f; else -> 0.6f to 2.4f }
    Box(
        Modifier.fillMaxSize().wrapContentSize(Alignment.TopStart).graphicsLayer {
            translationX = item.x * W
            translationY = cardH * density / 2 + item.dy.coerceIn(-lim, lim) * W
        },
    ) {
        Box(
            Modifier.wrapContentSize(unbounded = true).requiredSize(0.dp).wrapContentSize(unbounded = true)
                .graphicsLayer { val k = item.s * cardW / 360f; scaleX = k; scaleY = k; rotationZ = item.r }
                .pointerInput(item.key) {
                    detectTransformGestures { _, pan, zoom, rot ->
                        item.x = (item.x + pan.x * item.s * cardW / 360f / W).coerceIn(0f, 1f)
                        item.dy = (item.dy + pan.y * item.s * cardW / 360f / W).coerceIn(-2f, 2f)
                        item.s = (item.s * zoom).coerceIn(min, max)
                        item.r = ((item.r + rot + 180) % 360) - 180
                    }
                }
                .pointerInput(item.key) { detectTapGestures { onPick() } },
        ) {
            val st = item.sticker
            if (art != null) art()
            else if (st != null) {
                if (item.kind == "question") QuestionSticker(st.sticker.optString("prompt"), StickerMode.Compose)
                else PollSticker(st.sticker, StickerMode.Compose)
            } else if (item.kind == "text") TextArt(item.text, item.color, item.look, item.font, item.size, item.wrap)
            else if (item.kind == "emoji") EmojiArt(item.e) else if (item.kind == "sticker") StickerStill(item.id) else NameTag(item.name, ParleyApp.instance.repo.person(item.id)?.hue ?: 0, ParleyApp.instance.repo.person(item.id)?.photo ?: "")
            if (picked) {
                Box(Modifier.matchParentSize().border(2.dp, Color.White.copy(alpha = 0.9f), RoundedCornerShape(if (st != null) 28.dp else 14.dp)))
                Box(
                    Modifier.align(Alignment.TopStart).offset((-13).dp, (-13).dp).size(26.dp).softShadow(CircleShape, Shadow(radius = 8.dp, color = Color.Black.copy(alpha = 0.35f)))
                        .clip(CircleShape).background(Color.White).semantics { contentDescription = t("media.photo.removeAction"); role = Role.Button }.press(scaleTo = 0.9f, onClick = onRemove),
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.x, INK_DARK, size = 13.dp, stroke = 2.4f) }
            }
        }
    }
}

/** status-place.tsx EmojiArt: the emoji at 72, a soft shadow under it. */
@Composable
internal fun EmojiArt(e: String) {
    Txt(e, P.type.largeTitle.copy(fontSize = 72.sp, lineHeight = 80.sp, shadow = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.2f), Offset(0f, 7f), 10f)), modifier = Modifier.padding(horizontal = 4.dp))
}

/** status-place.tsx NameTag: their picture, and @ in their colour with their first name, on a white pill. */
@Composable
internal fun NameTag(name: String, hue: Int, photo: String) {
    val first = name.trim().split(Regex("\\s+")).firstOrNull()?.ifEmpty { null } ?: name
    Row(
        Modifier.softShadow(CircleShape, Shadow(radius = 30.dp, spread = (-16).dp, color = Color.Black.copy(alpha = 0.6f), offset = DpOffset(0.dp, 16.dp)))
            .clip(CircleShape).background(Color.White).padding(start = 5.dp, top = 5.dp, bottom = 5.dp, end = 16.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Avatar(name, hue, photo, 30.dp)
        Row {
            Txt("@", P.type.headline.copy(fontSize = 17.sp, lineHeight = 17.sp, letterSpacing = (-0.255).sp), color = app.parley.android.ui.theme.oklch(0.56, 0.15, (if (hue == 0) 210 else hue) + 20.0), weight = FontWeight.Bold)
            Txt(first, P.type.headline.copy(fontSize = 17.sp, lineHeight = 17.sp, letterSpacing = (-0.255).sp), color = INK_DARK, weight = FontWeight.Bold, maxLines = 1)
        }
    }
}

/** The app's glass (components/LiquidGlass.kt) in its dark face, for what floats over pictures and dark colours. */
internal fun Modifier.glassDark(shape: androidx.compose.ui.graphics.Shape): Modifier = this.liquidGlass(app.parley.android.ui.theme.Dark, shape)

/** A round key on a story: the app's one round key (CircleButton), in the glass that reads on what is behind it. Pressed, it is lit. */
@Composable
internal fun StageButton(label: String, light: Boolean, pressed: Boolean = false, enabled: Boolean = true, onClick: () -> Unit, content: @Composable (Color) -> Unit) {
    val face = if (light) app.parley.android.ui.theme.Light else app.parley.android.ui.theme.Dark
    Box(
        Modifier.size(44.dp).semantics { contentDescription = label; role = Role.Button }.press(enabled = enabled, onClick = onClick)
            .then(if (pressed) Modifier.clip(CircleShape).background(if (light) INK_DARK else Color.White) else Modifier.liquidGlass(face, CircleShape)),
        contentAlignment = Alignment.Center,
    ) { Box(Modifier.alpha(if (enabled) 1f else 0.4f)) { content(if (light != pressed) INK_DARK else Color.White) } }
}

/** ColourButtonFace: a ring in every colour, the colour in hand in its middle. */
@Composable
private fun ColourButtonFace(colour: Color, light: Boolean) {
    val all = STATUS_COLOURS.values.map { Color(it) }
    val shown by animateColorAsState(colour, tween(250), label = "face")
    Box(Modifier.size(24.dp).drawBehind { rotate(-90f) { drawCircle(Brush.sweepGradient(all + all.first())) } }, contentAlignment = Alignment.Center) {
        Box(Modifier.size(18.dp).clip(CircleShape).background(if (light) Color(0xFFF4EEE2) else Color.White).padding(2.dp).clip(CircleShape).background(shown))
    }
}

/** ShareButton: the round Share at the foot, bright metal (dark ink on a light colour); a calendar once a time is picked. */
@Composable
internal fun ShareButton(label: String, enabled: Boolean, light: Boolean, later: Boolean, onClick: () -> Unit) {
    val k by animateFloatAsState(if (enabled) 1f else 0.92f, spring(stiffness = 500f), label = "share")
    val a by animateFloatAsState(if (enabled) 1f else 0.45f, spring(stiffness = 500f), label = "shareA")
    val shape = CircleShape
    val ink = if (light) Color(0xFFF5F1E8) else Color(0xFF1F1D1A)
    Box(
        Modifier.size(48.dp).graphicsLayer { scaleX = k; scaleY = k; alpha = a }.semantics { contentDescription = if (later) t("status.schedule.shareLater") else label; role = Role.Button }
            .softShadow(shape, Shadow(radius = 22.dp, spread = (-12).dp, color = Color.Black.copy(alpha = if (light) 0.6f else 0.8f), offset = DpOffset(0.dp, 10.dp)))
            .clip(shape)
            .background(if (light) Brush.verticalGradient(0f to Color(0xFF4A4742), 0.55f to Color(0xFF1F1D1A), 1f to Color(0xFF12110F)) else Brush.verticalGradient(0f to Color.White, 0.55f to Color(0xFFECECEC), 1f to Color(0xFFBDBDBD)))
            .innerShadow(shape, Shadow(radius = 0.dp, color = Color.White.copy(alpha = if (light) 0.3f else 0.6f), offset = DpOffset(0.dp, 1.dp)))
            .innerShadow(shape, Shadow(radius = 0.dp, color = Color.Black.copy(alpha = if (light) 0.3f else 0.25f), offset = DpOffset(0.dp, (-1).dp)))
            .press(enabled = enabled, scaleTo = 0.92f, haptic = true, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(if (later) Lucide.calendarClock else app.parley.android.ui.icons.Glyphs.send, ink, size = 22.dp, stroke = 2f) }
}

/** ModeBar: the kinds of update, as an iPhone's camera names its modes, the one you're in lit. */
@Composable
internal fun ModeBar(light: Boolean, current: String = "text", onText: () -> Unit = {}, onPhoto: () -> Unit, onVideo: () -> Unit) {
    Row(Modifier.fillMaxWidth().semantics { contentDescription = t("status.compose.modes") }, horizontalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterHorizontally)) {
        listOf(Triple("text", t("status.compose.mode.text"), onText), Triple("photo", t("status.compose.mode.photo"), onPhoto), Triple("video", t("media.viewer.video"), onVideo)).forEach { (key, label, run) ->
            val on = key == current
            Box(
                Modifier.height(32.dp).clip(CircleShape).then(if (on) Modifier.background(if (light) INK_DARK else Color.White) else Modifier)
                    .press(scaleTo = 0.96f) { if (!on) run() }.padding(horizontal = 14.dp),
                contentAlignment = Alignment.Center,
            ) {
                Txt(label, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 16.sp), weight = FontWeight.SemiBold, maxLines = 1,
                    color = if (on) (if (light) Color.White else INK_DARK) else if (light) INK_DARK.copy(alpha = 0.6f) else Color.White.copy(alpha = 0.7f))
            }
        }
    }
}

/** Who it goes to, in words: the status privacy as it stands. */
private fun audienceText(): String {
    val s = ParleyApp.instance.repo.settings.value
    fun n(k: String) = s.optJSONArray(k)?.length() ?: 0
    return when (s.optString("statusAudience")) {
        "except" -> if (n("statusExcept") > 0) t("status.audience.except", "count" to n("statusExcept")) else t("status.audience.contacts")
        "only" -> if (n("statusOnly") > 0) t("status.audience.only", "count" to n("statusOnly")) else t("status.audience.noOne")
        else -> t("status.audience.contacts")
    }
}

/** AudienceChip: who gets the update (a sheet of the choices) and when it goes (the date and time), at the foot of a composer. */
@Composable
internal fun AudienceChips(choice: ShareChoice, light: Boolean, modifier: Modifier = Modifier) {
    val close = choice.circle == "close"
    val scoped = (choice.circle == "group" || choice.circle == "channel") && choice.scope != null
    val who = if (close) t("status.close.title") else if (scoped && choice.label != null) choice.label!! else audienceText()
    val ink = if (light) INK_DARK else Color.White
    val chip = Modifier.height(44.dp).liquidGlass(if (light) app.parley.android.ui.theme.Light else app.parley.android.ui.theme.Dark, CircleShape)
    BoxWithConstraints(modifier) {
    // Where the row is short (a small phone with every key in it), the padlock stands for the words, and no key is squeezed.
    val worded = maxWidth >= (if (scoped) 120.dp else if (choice.at == null) 172.dp else 250.dp)
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            Modifier.weight(1f, fill = false).then(chip).semantics { contentDescription = t("status.compose.audience", "audience" to who); role = Role.Button }.press(scaleTo = 0.96f) { audienceSheet(choice) }
                .padding(start = if (close) 6.dp else 12.dp, end = 10.dp).widthIn(max = 220.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            if (close) CloseMark(22.dp) else Icon(Lucide.lock, ink.copy(alpha = 0.8f), size = 13.dp, stroke = 2f)
            if (worded) Txt(who, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 16.sp), color = ink, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
            Icon(Lucide.chevronDown, ink.copy(alpha = 0.7f), size = 14.dp, stroke = 2f)
        }
        if (!scoped) {
            val at = choice.at
            if (at == null) Box(
                chip.width(44.dp).semantics { contentDescription = t("status.schedule.button"); role = Role.Button }.press(scaleTo = 0.96f) { scheduleSheetFor(choice) },
                contentAlignment = Alignment.Center,
            ) { Icon(Lucide.calendarClock, ink, size = 20.dp, stroke = 2f) }
            else Row(chip, verticalAlignment = Alignment.CenterVertically) {
                Row(
                    Modifier.height(40.dp).semantics { contentDescription = t("status.schedule.set", "when" to scheduleWhen(at)); role = Role.Button }.press(scaleTo = 0.96f) { scheduleSheetFor(choice) }
                        .padding(start = 10.dp, end = 4.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(Lucide.calendarClock, ink, size = 14.dp, stroke = 2f)
                    Txt(scheduleWhen(at, short = true), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 16.sp, fontFeatureSettings = "tnum"), color = ink, weight = FontWeight.Medium, maxLines = 1)
                }
                Box(
                    Modifier.size(40.dp).alpha(0.75f).semantics { contentDescription = t("status.schedule.clear"); role = Role.Button }.press(scaleTo = 0.9f) { choice.at = null },
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.x, ink, size = 14.dp, stroke = 2.2f) }
            }
        }
    }
    }
}

/** The close friends mark: a green disc with a white star. */
@Composable
internal fun CloseMark(size: Dp) {
    Box(Modifier.size(size).clip(CircleShape).background(Brush.linearGradient(listOf(Color(0xFF34C46B), Color(0xFF128A43)))), contentAlignment = Alignment.Center) {
        Icon(Lucide.star, Color.White, size = size * 0.55f, stroke = 2f, filled = true)
    }
}

/** useScheduleWhen: "Today at 9:00 pm", "Tomorrow at 9:00 am", "Fri at 8:00 am"; short: the time, or the day and the time. */
internal fun scheduleWhen(at: Long, short: Boolean = false): String {
    val day = app.parley.android.ui.calls.scheduleDay(at, System.currentTimeMillis())
    return if (short && Fmt.dayLabel(at) == Fmt.dayLabel(System.currentTimeMillis())) Fmt.clock(at) else t("status.time.dayAt", "day" to day, "time" to Fmt.clock(at))
}

/** AudienceSheet: the status privacy as it stands, close friends, the groups one is in and the channels one runs. */
private fun audienceSheet(choice: ShareChoice) {
    val repo = ParleyApp.instance.repo
    Sheets.show(t("status.share.whoTitle")) { close ->
        val s = repo.settings.collectAsStateValue()
        var channels by remember { mutableStateOf<List<Triple<String, String, Int>>>(emptyList()) }
        LaunchedEffect(Unit) {
            repo.action("postingChannels", "[]")?.optJSONArray("channels")?.let { a -> channels = (0 until a.length()).map { i -> a.getJSONObject(i).let { Triple(it.optString("id"), it.optString("name"), it.optInt("hue")) } } }
        }
        val closeIds = s.optJSONArray("statusClose")?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
        val groups = repo.chats.value.filter { it.kind == "group" && !it.locked && !it.archived }
        class Option(val key: String, val value: String, val scope: String?, val label: String, val sub: String? = null, val edit: String? = null, val onEdit: (() -> Unit)? = null)
        val options = buildList {
            add(Option("rule", "rule", null, t("status.share.rule"), audienceText(), t("status.audience.change")) { app.parley.android.ui.settings.pickStatusAudience(s) })
            add(Option("close", "close", null, t("status.close.title"), if (closeIds.isEmpty()) t("status.close.empty") else app.parley.android.ui.settings.peopleWords(closeIds), t("status.close.editShort")) { editCloseFriends(closeIds) {} })
            groups.forEach { add(Option("group:${it.id}", "group", it.id, it.name)) }
            channels.forEach { add(Option("channel:${it.first}", "channel", it.first, it.second)) }
        }
        val c = P.colors
        Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 20.dp).clip(RoundedCornerShape(20.dp)).border(1.dp, c.foreground.copy(alpha = 0.07f), RoundedCornerShape(20.dp)).background(c.foreground.copy(alpha = 0.035f))) {
            options.forEachIndexed { i, o ->
                if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                val on = choice.circle == o.value && choice.scope == o.scope
                Row(
                    Modifier.fillMaxWidth().heightIn(min = 64.dp).semantics { role = Role.RadioButton; contentDescription = if (o.sub != null) "${o.label}, ${o.sub}" else o.label }
                        .press(scaleTo = 1f) {
                            if (o.value == "close" && closeIds.isEmpty()) {
                                editCloseFriends(closeIds) { ids -> if (ids.isNotEmpty()) { choice.circle = "close"; choice.scope = null; choice.label = null; close() } }
                                return@press
                            }
                            if (o.value == "group" || o.value == "channel") { choice.circle = o.value; choice.scope = o.scope; choice.label = o.label; choice.at = null }
                            else { choice.circle = o.value; choice.scope = null; choice.label = null }
                            close()
                        }
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    if (o.value == "close") CloseMark(26.dp)
                    else Box(Modifier.size(26.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(Lucide.lock, c.foreground, size = 13.dp, stroke = 2f) }
                    Column(Modifier.weight(1f)) {
                        Txt(o.label, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp), weight = FontWeight.Medium)
                        o.sub?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.mutedForeground, maxLines = 2, modifier = Modifier.padding(top = 2.dp)) }
                        if (o.onEdit != null && o.edit != null) Box(
                            Modifier.padding(top = 8.dp).height(28.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)).press(scaleTo = 0.97f, onClick = o.onEdit).padding(horizontal = 12.dp),
                            contentAlignment = Alignment.Center,
                        ) { Txt(o.edit, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 16.sp), weight = FontWeight.SemiBold) }
                    }
                    PickMark(on)
                }
            }
        }
    }
}

@Composable
private fun <T> kotlinx.coroutines.flow.StateFlow<T>.collectAsStateValue(): T {
    val v by this.collectAsStateWithLifecycle()
    return v
}

/** CloseFriendsSheet: who is on the list, picked from one's contacts; saved to the settings. */
private fun editCloseFriends(ids: List<String>, onDone: (List<String>) -> Unit) {
    val repo = ParleyApp.instance.repo
    PersonPicker.showMany(t("status.close.title"), ids) { picked ->
        repo.changeSettings(JSONObject().put("statusClose", JSONArray(picked)))
        onDone(picked)
    }
}

/** ScheduleStatusSheet: when the update in the open composer goes; set only when it is shared. */
private fun scheduleSheetFor(choice: ShareChoice) {
    val MIN = 60_000L
    Sheets.show(t("status.schedule.title")) { close ->
        val opened = remember { System.currentTimeMillis() }
        var at by remember { mutableStateOf(choice.at ?: (Math.ceil((opened + 60 * MIN) / (5.0 * MIN)) * 5 * MIN).toLong()) }
        val now = System.currentTimeMillis()
        val bad = at < now + 15 * MIN || at > now + 30L * 24 * 60 * MIN
        Column(Modifier.padding(start = 20.dp, end = 20.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            QuickTimes(at, opened) { at = it }
            DateTimeCard(at, opened, opened + 30L * 24 * 60 * MIN) { at = it }
        }
        Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (bad) Txt(t("errors.schedule.statusBadTime"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = P.colors.danger, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth())
            Button(t("status.schedule.confirm", "when" to scheduleWhen(at)), Modifier.fillMaxWidth(), icon = Lucide.calendarClock, enabled = !bad) { choice.at = at; close() }
            if (choice.at != null) Button(t("status.schedule.clear"), Modifier.fillMaxWidth(), kind = ButtonKind.Ghost) { choice.at = null; close() }
        }
    }
}

/** schedule.tsx quickAt: an hour on (to the next five minutes), this evening at 8, tomorrow at 9. */
internal fun quickAt(key: String, from: Long): Long {
    val MIN = 60_000L
    if (key == "hour") return (Math.ceil((from + 60 * MIN) / (5.0 * MIN)) * 5 * MIN).toLong()
    val c = Calendar.getInstance().apply { timeInMillis = from }
    if (key == "evening") {
        c.set(Calendar.HOUR_OF_DAY, 20); c.set(Calendar.MINUTE, 0); c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0)
        if (c.timeInMillis < from + MIN) c.add(Calendar.DATE, 1)
        return c.timeInMillis
    }
    c.add(Calendar.DATE, 1)
    c.set(Calendar.HOUR_OF_DAY, 9); c.set(Calendar.MINUTE, 0); c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0)
    return c.timeInMillis
}

/** schedule.tsx QuickTimes: In 1 hour, Tonight (while it's still today), Tomorrow, and (for a message to one person) When
 * online, as glass tiles, the one picked in metal; four go two by two. `online` is null where When online isn't offered, and
 * otherwise whether it is the one picked (it picks lib/when-online.ts WHEN_ONLINE). */
@Composable
internal fun QuickTimes(value: Long, now: Long, online: Boolean? = null, compact: Boolean = false, onPick: (Long) -> Unit) {
    val c = P.colors
    val today = Fmt.dayLabel(now)
    val tiles = buildList<Triple<app.parley.android.ui.icons.LineIcon, String, Long?>> {
        add(Triple(Lucide.clock3, t("chats.reminder.inHour"), quickAt("hour", now)))
        if (Fmt.dayLabel(quickAt("evening", now)) == today) add(Triple(Lucide.moon, t("chats.reminder.tonight"), quickAt("evening", now)))
        add(Triple(Lucide.sunrise, t("calls.schedule.tomorrow"), quickAt("morning", now)))
        if (online != null) add(Triple(Lucide.wifi, t("thread.schedule.online"), null))
    }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        tiles.chunked(if (tiles.size == 4) 2 else tiles.size).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                row.forEach { (icon, title, at) ->
                    val on = if (at == null) online == true else online != true && Math.abs(at - value) < 60_000
                    val shape = RoundedCornerShape(18.dp)
                    val ink = if (on) c.metalText else c.foreground
                    val tileMod = Modifier.weight(1f).then(if (on) Modifier.metal(c, shape) else Modifier.glass(c, shape))
                        .semantics { contentDescription = if (at == null) title else "$title, ${Fmt.clock(at)}"; role = Role.Button }.press(scaleTo = 0.97f) { onPick(at ?: WHEN_ONLINE) }
                    // Compact (a message booked for later): the mark beside the words, so the tiles are half as tall.
                    if (compact) Row(tileMod.height(50.dp).padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Icon(icon, if (on) c.metalText.copy(alpha = 0.9f) else c.mutedForeground, size = 17.dp, stroke = 1.9f)
                        Column(Modifier.weight(1f)) {
                            Txt(title, P.type.body.copy(fontSize = 13.5.sp, lineHeight = 16.sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
                            if (at != null) Txt(Fmt.clock(at), P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp, fontFeatureSettings = "tnum"), color = if (on) c.metalText.copy(alpha = 0.75f) else c.mutedForeground, maxLines = 1)
                        }
                    } else Column(
                        tileMod.heightIn(min = 72.dp).padding(8.dp),
                        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center,
                    ) {
                        Icon(icon, if (on) c.metalText.copy(alpha = 0.9f) else c.mutedForeground, size = 18.dp, stroke = 1.9f, modifier = Modifier.padding(bottom = 2.dp))
                        Txt(title, P.type.body.copy(fontSize = 13.5.sp, lineHeight = 16.sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
                        if (at != null) Txt(Fmt.clock(at), P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp, fontFeatureSettings = "tnum"), color = if (on) c.metalText.copy(alpha = 0.75f) else c.mutedForeground, maxLines = 1)
                    }
                }
            }
        }
    }
}

/** lib/when-online.ts WHEN_ONLINE: a send held until someone else in the chat is online, rather than for a time. */
internal const val WHEN_ONLINE = 8_640_000_000_000_000L

/**
 * schedule.tsx DateTimeCard: the day and the time, each a row with its pill, as an iPhone's date and time do. A pill opens its
 * picker in a card over the form (date-picker.tsx Popover), so the drawer around it keeps its size; the pill lights in metal
 * while its card is open. Picking a day closes the calendar; the wheels move the time live.
 */
@Composable
internal fun DateTimeCard(value: Long, min: Long, max: Long, onChange: (Long) -> Unit) {
    val c = P.colors
    val open = app.parley.android.ui.calls.OpenPicker.key?.removePrefix("card/")
    DisposableEffect(Unit) { onDispose { if (app.parley.android.ui.calls.OpenPicker.key?.startsWith("card/") == true) app.parley.android.ui.calls.OpenPicker.key = null } }
    val live = androidx.compose.runtime.rememberUpdatedState(value)
    val change = androidx.compose.runtime.rememberUpdatedState(onChange)
    val otherYear = Calendar.getInstance().apply { timeInMillis = value }.get(Calendar.YEAR) != Calendar.getInstance().apply { timeInMillis = min }.get(Calendar.YEAR)
    val day = android.icu.text.DateFormat.getInstanceForSkeleton(if (otherYear) "EEEdMMMy" else "EEEdMMM", Fmt.javaLocale).format(java.util.Date(value))
    var dayAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    var timeAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    val shut = { k: String -> { if (app.parley.android.ui.calls.OpenPicker.key == "card/$k") app.parley.android.ui.calls.OpenPicker.key = null } }
    Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
        Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(t("thread.schedule.date"), P.type.body.copy(fontSize = 15.5.sp), modifier = Modifier.weight(1f))
            Box(Modifier.boundsInto { dayAt = it }) {
                app.parley.android.ui.calls.Pill(day, on = open == "date") {
                    app.parley.android.ui.calls.OpenPicker.key = "card/date"
                    app.parley.android.ui.components.Popovers.show(dayAt, t("thread.schedule.date"), 340, 372, onClose = shut("date")) {
                        app.parley.android.ui.calls.MonthCalendar(live.value, min, max) { d -> change.value(app.parley.android.ui.calls.withDay(live.value, d)); app.parley.android.ui.components.Popovers.close() }
                    }
                }
            }
        }
        Box(Modifier.padding(horizontal = 16.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
        Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(t("thread.schedule.time"), P.type.body.copy(fontSize = 15.5.sp), modifier = Modifier.weight(1f))
            Box(Modifier.boundsInto { timeAt = it }) {
                app.parley.android.ui.calls.Pill(Fmt.clock(value), on = open == "time") {
                    app.parley.android.ui.calls.OpenPicker.key = "card/time"
                    app.parley.android.ui.components.Popovers.show(timeAt, t("thread.schedule.time"), 292, 256, onClose = shut("time")) {
                        app.parley.android.ui.calls.TimeWheels(live.value) { change.value(it) }
                    }
                }
            }
        }
    }
}

/** status-place.tsx StickerTray: emoji to put on the card, and a name tag for someone who may see it. */
internal fun stickerTray(bg: String, mentionOff: Boolean, stickers: Boolean = true, onPick: (String) -> Unit) {
    val repo = ParleyApp.instance.repo
    Sheets.show(t("thread.emoji.stickers")) { close ->
        val onLight = isLightStatus(bg)
        // status-place.tsx StickerTray: the five in one even row on a panel the update's colour, each a white tile with its own
        // drawn sign and its name under it, the same width each so they sit evenly whatever the phone's width.
        Row(
            Modifier.padding(horizontal = 20.dp).fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(wash(bg))
                .innerShadow(RoundedCornerShape(22.dp), Shadow(radius = 0.dp, spread = 1.dp, color = Color.Black.copy(alpha = 0.06f))).padding(start = 6.dp, end = 6.dp, top = 14.dp, bottom = 12.dp),
        ) {
            val me = repo.me.value
            @Composable
            fun Tile(label: String, enabled: Boolean, onClick: () -> Unit, sign: @Composable () -> Unit) {
                Column(
                    Modifier.weight(1f).alpha(if (enabled) 1f else 0.4f).press(enabled = enabled, scaleTo = 0.93f, onClick = onClick),
                    horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Box(Modifier.size(56.dp).softShadow(RoundedCornerShape(17.dp), Shadow(radius = 20.dp, spread = (-12).dp, color = Color.Black.copy(alpha = 0.6f), offset = DpOffset(0.dp, 10.dp))).clip(RoundedCornerShape(17.dp)).background(Color.White), contentAlignment = Alignment.Center) { sign() }
                    Txt(label, P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp), color = if (onLight) INK_DARK else Color.White, weight = FontWeight.SemiBold, maxLines = 1, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.padding(horizontal = 2.dp))
                }
            }
            if (stickers) {
                Tile(t("status.sticker.question"), true, { close(); onPick("?question") }) { QuestionSign() }
                Tile(t("status.sticker.poll"), true, { close(); onPick("?poll") }) { PollSign() }
                Tile(t("status.music.title"), true, { close(); onPick("?music") }) { TrayMusicSign() }
                Tile(t("status.compose.mode.voice"), true, { close(); onPick("?voice") }) { TrayVoiceSign() }
            }
            Tile(t("status.compose.addon.mention"), !mentionOff, { close(); PersonPicker.show(t("status.mention.add")) { p -> onPick("@${p.id}") } }) {
                Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 34.dp)
            }
        }
        Box(Modifier.padding(top = 16.dp).fillMaxWidth().height(1.dp).background(P.colors.foreground.copy(alpha = 0.08f)))
        // Emoji, and the sticker packs (with Plus's sets): a sticker goes on the update like an emoji, to move, size and turn.
        app.parley.android.ui.thread.EmojiPanel(onPick = { e -> close(); onPick(e) }, onSticker = if (stickers) { pick ->
            when (pick) {
                is app.parley.android.ui.thread.StickerPick.Pack -> { close(); onPick("#" + pick.id) }
                is app.parley.android.ui.thread.StickerPick.Plus -> { close(); onPick("#" + pick.id) }
                // One's own stickers live only on this phone, so they can't be drawn on others' screens.
                is app.parley.android.ui.thread.StickerPick.Picture -> app.parley.android.ui.components.Toasts.show(t("status.native.ownSticker").let { it })
            }
        } else null, height = 380.dp)
    }
}

/** Where the Updates tab's photo and video pickers are, so the composer's Photo and Video can open them. */
internal object UpdatesPick {
    var photo: () -> Unit = {}
    var video: () -> Unit = {}
}

// ----- Colour -----

private const val LIGHTEST = 0.97f
private const val DARKEST = 0.04f
private const val MOST_CLEAR = 0.9f

/** A colour as the picker holds it: hue, saturation, lightness, and how solid. */
private data class Mix(val h: Float, val s: Float, val l: Float, val a: Float)

private fun toMix(c: Color): Mix {
    val r = c.red; val g = c.green; val b = c.blue
    val max = maxOf(r, g, b); val min = minOf(r, g, b)
    val l = (max + min) / 2; val d = max - min
    val s = if (d == 0f) 0f else d / (1 - Math.abs(2 * l - 1))
    val h = if (d == 0f) 0f else when (max) { r -> 60 * (((g - b) / d) % 6); g -> 60 * ((b - r) / d + 2); else -> 60 * ((r - g) / d + 4) }
    return Mix((h + 360) % 360, s, l, c.alpha)
}

private fun mixColour(m: Mix, a: Float = m.a): Color {
    val c = (1 - Math.abs(2 * m.l - 1)) * m.s
    val x = c * (1 - Math.abs(((m.h / 60) % 2) - 1))
    val mm = m.l - c / 2
    val (r, g, b) = when { m.h < 60 -> Triple(c, x, 0f); m.h < 120 -> Triple(x, c, 0f); m.h < 180 -> Triple(0f, c, x); m.h < 240 -> Triple(0f, x, c); m.h < 300 -> Triple(x, 0f, c); else -> Triple(c, 0f, x) }
    return Color((r + mm).coerceIn(0f, 1f), (g + mm).coerceIn(0f, 1f), (b + mm).coerceIn(0f, 1f), a)
}

private fun mixHex(m: Mix): String {
    val c = mixColour(m)
    fun byte(v: Float) = "%02x".format(Math.round(v * 255).coerceIn(0, 255))
    return "#" + byte(c.red) + byte(c.green) + byte(c.blue) + if (m.a < 0.995f) byte(m.a) else ""
}

private fun darknessOf(l: Float) = ((LIGHTEST - l) / (LIGHTEST - DARKEST)).coerceIn(0f, 1f)
private fun lightnessAt(d: Float) = LIGHTEST - d * (LIGHTEST - DARKEST)

/** StatusColours in a ColourPanel: the background or the words (the switch at its head), on three sliders. */
@Composable
private fun ColourPanel(open: Boolean, light: Boolean, onClose: () -> Unit, onTop: (Float) -> Unit, bg: String, onBg: (String) -> Unit, ink: String?, onInk: (String?) -> Unit) {
    var target by remember { mutableStateOf("bg") }
    val words = target == "ink"
    AnimatedVisibility(
        open, Modifier.fillMaxSize(),
        enter = fadeIn(tween(160)) + slideInVertically(spring(stiffness = 420f)) { it / 6 },
        exit = fadeOut(tween(160)) + slideOutVertically(spring(stiffness = 600f)) { it / 8 },
    ) {
        Box(Modifier.fillMaxSize()) {
            Box(Modifier.fillMaxSize().pointerInput(Unit) { detectTapGestures { onClose() } })
            val shape = RoundedCornerShape(28.dp)
            Column(
                Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(start = 8.dp, end = 8.dp, bottom = 8.dp).widthIn(max = 420.dp).fillMaxWidth()
                    .onGloballyPositioned { onTop(it.boundsInRoot().top) }
                    .softShadow(shape, Shadow(radius = 50.dp, spread = (-20).dp, color = Color.Black.copy(alpha = if (light) 0.45f else 0.7f), offset = DpOffset(0.dp, 24.dp)))
                    .clip(shape).background(if (light) Color.White.copy(alpha = 0.92f) else Color(0xE61B1A18))
                    .innerShadow(shape, Shadow(radius = 0.dp, spread = 1.dp, color = if (light) Color.Black.copy(alpha = 0.06f) else Color.White.copy(alpha = 0.1f)))
                    .pointerInput(Unit) { detectTapGestures { } }
                    .padding(start = 14.dp, end = 14.dp, top = 12.dp, bottom = 16.dp),
            ) {
                val inkC = if (light) INK_DARK else Color.White
                Row(Modifier.fillMaxWidth().height(36.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    PanelSwitch(listOf("bg" to t("thread.wallpaper.tabBackground"), "ink" to t("status.compose.mode.text")), target, light, Modifier.weight(1f)) { target = it }
                    Box(Modifier.height(32.dp).clip(CircleShape).background(if (light) INK_DARK.copy(alpha = 0.08f) else Color.White.copy(alpha = 0.15f)).press(scaleTo = 0.96f, onClick = onClose).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
                        Txt(t("common.done"), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 17.sp), color = inkC, weight = FontWeight.SemiBold)
                    }
                }
                Spacer(Modifier.height(12.dp))
                val hex = if (words) (ink ?: if (light) "#1d1b18" else "#ffffff") else hexOf(statusColour(bg))
                ColourPicker(hex, alpha = words, light = light) { h -> if (words) onInk(h) else onBg(h.take(7)) }
            }
        }
    }
}

/** PanelSwitch: a pill of two, the light on the one picked. */
@Composable
private fun PanelSwitch(options: List<Pair<String, String>>, value: String, light: Boolean, modifier: Modifier, onChange: (String) -> Unit) {
    val at = options.indexOfFirst { it.first == value }.coerceAtLeast(0)
    val slide = animateFloatAsState(at.toFloat(), spring(stiffness = 500f, dampingRatio = 1f), label = "switch")
    BoxWithConstraints(modifier.height(36.dp).clip(CircleShape).background(if (light) INK_DARK.copy(alpha = 0.07f) else Color.White.copy(alpha = 0.1f)).padding(3.dp)) {
        val w = maxWidth / options.size
        Box(Modifier.offset { IntOffset((w * slide.value).roundToPx(), 0) }.width(w).height(30.dp).softShadow(CircleShape, Shadow(radius = 8.dp, spread = (-2).dp, color = Color.Black.copy(alpha = 0.35f), offset = DpOffset(0.dp, 2.dp))).clip(CircleShape).background(if (light) INK_DARK else Color.White))
        Row(Modifier.fillMaxSize()) {
            options.forEachIndexed { i, (key, label) ->
                val on = i == at
                Box(Modifier.weight(1f).fillMaxSize().semantics { role = Role.Tab }.press(scaleTo = 1f) { onChange(key) }, contentAlignment = Alignment.Center) {
                    Txt(label, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 16.sp), weight = FontWeight.SemiBold, maxLines = 1,
                        color = if (on) (if (light) Color.White else INK_DARK) else (if (light) INK_DARK else Color.White).copy(alpha = 0.7f))
                }
            }
        }
    }
}

/** ColourPicker: the colour itself, how dark it is, and (with `alpha`) how see-through, each slider drawn in what it changes. */
@Composable
internal fun ColourPicker(hex: String, alpha: Boolean, light: Boolean, onMix: (String) -> Unit) {
    var mix by remember { mutableStateOf(toMix(inkOf(hex) ?: Color.White)) }
    var seen by remember { mutableStateOf(hex) }
    var ownDark by remember { mutableStateOf(false) }
    if (seen != hex) {
        seen = hex
        if (!hex.equals(mixHex(mix), ignoreCase = true)) { mix = toMix(inkOf(hex) ?: Color.White); ownDark = false }
    }
    fun change(next: Mix) { mix = next; onMix(mixHex(next)) }
    val pure = mix.copy(s = maxOf(mix.s, 0.001f), l = 0.5f)
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        ColourSlider(t("media.editor.colour"), mix.h / 360f, Brush.horizontalGradient(listOf(0, 30, 60, 90, 120, 160, 200, 240, 280, 320, 360).map { mixColour(Mix((it % 360).toFloat(), 0.85f, 0.52f, 1f)) }), mixColour(mix, 1f), light) { v ->
            change(if (mix.s >= 0.2f) mix.copy(h = v * 360) else mix.copy(h = v * 360, s = 0.8f, l = if (ownDark) mix.l.coerceIn(DARKEST, LIGHTEST) else if (mix.l > 0.88f || mix.l < 0.14f) 0.5f else mix.l))
        }
        ColourSlider(t("media.editor.darkness"), darknessOf(mix.l), Brush.horizontalGradient(listOf(mixColour(pure.copy(l = LIGHTEST), 1f), mixColour(pure, 1f), mixColour(pure.copy(l = DARKEST), 1f))), mixColour(mix, 1f), light) { v ->
            ownDark = true
            change(mix.copy(l = lightnessAt(v)))
        }
        Box(Modifier.alpha(if (alpha) 1f else 0f)) {
            ColourSlider(t("media.editor.transparency"), ((1 - mix.a) / MOST_CLEAR).coerceIn(0f, 1f), Brush.horizontalGradient(listOf(mixColour(mix, 1f), mixColour(mix, 1 - MOST_CLEAR))), mixColour(mix), light, enabled = alpha) { v ->
                change(mix.copy(a = 1 - v * MOST_CLEAR))
            }
        }
    }
}

/** ColourSlider: a track a fingertip high drawn in what it changes, a round thumb filled with the colour being made. */
@Composable
private fun ColourSlider(label: String, value: Float, track: Brush, thumb: Color, light: Boolean, enabled: Boolean = true, onChange: (Float) -> Unit) {
    var held by remember { mutableStateOf(false) }
    // The gesture outlives a composition: it calls whatever this slider is for now (the words or the background), never
    // the one it was first drawn for.
    val changeNow by androidx.compose.runtime.rememberUpdatedState(onChange)
    val grow by animateFloatAsState(if (held) 1.1f else 1f, spring(stiffness = 500f), label = "thumb")
    val clear = thumb.alpha < 0.999f || label == t("media.editor.transparency")
    val ink = if (light) INK_DARK else Color.White
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Txt(label, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = ink.copy(alpha = 0.85f), weight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 4.dp))
        // The track is clipped round; the knob over it isn't, so it grows and casts its shadow past the track's ends.
        BoxWithConstraints(
            Modifier.fillMaxWidth().height(32.dp)
                .semantics { contentDescription = label }
                .then(if (!enabled) Modifier else Modifier.pointerInput(Unit) {
                    awaitPointerEventScope {
                        while (true) {
                            val down = awaitPointerEvent()
                            val ch = down.changes.firstOrNull() ?: continue
                            if (ch.pressed) {
                                held = true
                                changeNow(((ch.position.x - 16.dp.toPx()) / (size.width - 32.dp.toPx())).coerceIn(0f, 1f))
                                ch.consume()
                            } else held = false
                        }
                    }
                }),
        ) {
            // See-through shows as see-through: a check under the track and the thumb, as the colour thins over it live.
            if (clear) Box(Modifier.matchParentSize().clip(CircleShape).drawBehind { checks(size.width, size.height) })
            Box(
                Modifier.matchParentSize().clip(CircleShape).background(track)
                    .innerShadow(CircleShape, Shadow(radius = 0.dp, spread = 1.dp, color = if (light) Color.Black.copy(alpha = 0.1f) else Color.White.copy(alpha = 0.14f)))
                    .innerShadow(CircleShape, Shadow(radius = 3.dp, color = Color.Black.copy(alpha = if (light) 0.18f else 0.35f), offset = DpOffset(0.dp, 1.dp))),
            )
            val f = value.coerceIn(0f, 1f)
            // The colour itself, larger, over the knob while a finger is on it.
            app.parley.android.ui.components.SlideBubble(held, Modifier.offset(x = 1.dp + (maxWidth - 32.dp) * f, y = 1.dp), 30.dp) { Box(Modifier.size(32.dp).clip(CircleShape).background(thumb)) }
            Box(
                Modifier.offset(x = 1.dp + (maxWidth - 32.dp) * f, y = 1.dp).size(30.dp).scale(grow)
                    // A tight shadow: held at either end, or in a panel's last row, nothing of the knob is cut off.
                    .softShadow(CircleShape, Shadow(radius = 6.dp, spread = (-1).dp, color = Color.Black.copy(alpha = 0.45f), offset = DpOffset(0.dp, 2.dp)))
                    .clip(CircleShape).background(Color.White).padding(3.dp).clip(CircleShape)
                    .then(if (clear) Modifier.drawBehind { checks(size.width, size.height) } else Modifier).background(thumb),
            )
        }
    }
}

/** A light-and-grey check, the usual sign of see-through under a colour. */
private fun androidx.compose.ui.graphics.drawscope.DrawScope.checks(w: Float, h: Float) {
    val cell = 6f * density
    drawRect(Color(0xFFF2F2F2))
    var y = 0f; var row = 0
    while (y < h) {
        var x = if (row % 2 == 0) 0f else cell
        while (x < w) { drawRect(Color(0xFFC9C9C9), Offset(x, y), androidx.compose.ui.geometry.Size(cell, cell)); x += cell * 2 }
        y += cell; row++
    }
}

/** status-viewer.tsx: the emoji and name tags on someone's update, where the poster put them, grown with the card. */
@Composable
internal fun DecorView(list: JSONArray?, cardW: Float, cardH: Float) {
    if (list == null || list.length() == 0) return
    val d = LocalDensity.current
    val W = cardW * d.density
    val lim = cardH * 0.46f / cardW
    val repo = ParleyApp.instance.repo
    for (i in 0 until minOf(list.length(), 24)) {
        val o = list.optJSONObject(i) ?: continue
        val kind = o.optString("kind")
        if (kind != "emoji" && kind != "mention" && kind != "text" && kind != "sticker") continue
        if (kind == "sticker" && !Regex("^[a-z0-9][a-z0-9-]{0,63}$", RegexOption.IGNORE_CASE).matches(o.optString("id"))) continue
        val x = o.optDouble("x", 0.5).toFloat().coerceIn(0f, 1f)
        val dy = o.optDouble("dy", 0.0).toFloat().coerceIn(-2f, 2f)
        val s = o.optDouble("s", 1.0).toFloat().coerceIn(0.3f, 4f)
        val r = o.optDouble("r", 0.0).toFloat().coerceIn(-180f, 180f)
        Box(Modifier.fillMaxSize().wrapContentSize(Alignment.TopStart).graphicsLayer { translationX = x * W; translationY = cardH * density / 2 + dy.coerceIn(-lim, lim) * W }) {
            Box(Modifier.wrapContentSize(unbounded = true).requiredSize(0.dp).wrapContentSize(unbounded = true).graphicsLayer { val k = s * cardW / 360f; scaleX = k; scaleY = k; rotationZ = r }) {
                if (kind == "text") TextArt(o.optString("text"), o.optString("color", "#ffffff"), o.optString("look", "plain"), o.optString("font", "sans"), o.optDouble("size", 34.0).toFloat(), o.optDouble("wrap", 11.0).toFloat())
                else if (kind == "emoji") EmojiArt(o.optString("e")) else if (kind == "sticker") StickerStill(o.optString("id")) else {
                    val p = repo.person(o.optString("id"))
                    NameTag(p?.name ?: o.optString("name"), p?.hue ?: 0, p?.photo ?: "")
                }
            }
        }
    }
}

/** A pack sticker on an update (status-place.tsx StickerArt): its still picture, 112 across, with an emoji sticker's shadow. */
@Composable
internal fun StickerStill(id: String) {
    val repo = ParleyApp.instance.repo
    val path = app.parley.android.ui.thread.StickerArt.stillPath(id)
    val bmp by androidx.compose.runtime.produceState<android.graphics.Bitmap?>(repo.cachedPicture(path), path) { if (value == null) value = repo.picture(path, maxSide = 512) }
    Box(Modifier.size(112.dp).softShadow(RoundedCornerShape(28.dp), Shadow(radius = 10.dp, spread = (-6).dp, color = Color.Black.copy(alpha = 0.2f), offset = DpOffset(0.dp, 7.dp)))) {
        bmp?.let { androidx.compose.foundation.Image(remember(it) { it.asImageBitmap() }, null, Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Fit) }
    }
}
