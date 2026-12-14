package app.parley.android.ui.thread

import androidx.compose.ui.draw.dropShadow
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import android.graphics.Bitmap
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.blur
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.ui.chats.TickMark
import app.parley.android.ui.chats.previewText
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.components.When
import kotlinx.coroutines.launch
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.hueColors
import uniffi.parley_core.MessageRow
import kotlin.math.max

/** Where a message sits in a run of messages from one sender: its corners tuck in on the side of the run. */
data class Run(val first: Boolean, val last: Boolean)

/** Whether the message being drawn is starred: its time shows a small star (MetaRow). */
val LocalStarred = androidx.compose.runtime.compositionLocalOf { false }

/** Words being searched for in the chat: they're marked in the bubbles' text. */
val LocalFind = androidx.compose.runtime.compositionLocalOf { "" }

@Composable
fun Bubble(m: MessageRow, run: Run, group: Boolean, time: String, maxWidth: Dp, modifier: Modifier = Modifier, onOpenMedia: (String) -> Unit = {}) {
    androidx.compose.runtime.CompositionLocalProvider(LocalStarred provides m.starred) { BubbleBody(m, run, group, time, maxWidth, modifier, onOpenMedia) }
}

@Composable
private fun BubbleBody(m: MessageRow, run: Run, group: Boolean, time: String, maxWidth: Dp, modifier: Modifier, onOpenMedia: (String) -> Unit) {
    if (m.kind == "sticker" && !m.deleted && !m.waiting) return StickerBubble(m, time, modifier)
    val c = P.colors
    val mine = m.mine
    // The website's bubble (app/globals.css): 22 round, with a 6 corner on the sender's side of the first of a run only.
    val big = 22.dp
    val small = 6.dp
    val shape = if (mine) {
        RoundedCornerShape(topStart = big, topEnd = if (run.first) small else big, bottomEnd = big, bottomStart = big)
    } else {
        RoundedCornerShape(topStart = if (run.first) small else big, topEnd = big, bottomEnd = big, bottomStart = big)
    }
    val bg = if (mine) c.bubbleOut else c.bubbleIn
    val fg = if (mine) c.bubbleOutText else c.foreground
    val meta = if (mine) c.bubbleOutText.copy(alpha = 0.62f) else c.mutedForeground
    val hasMedia = m.media.isNotEmpty() && !m.deleted && !m.waiting && m.kind in setOf("image", "video", "sticker", "album")
    val isGif = hasMedia && (m.kind == "video" || m.kind == "image") && remember(m.metaJson) { m.metaJson.contains("\"gif\":true") }
    val isVoice = m.kind == "voice" && m.media.isNotEmpty() && !m.deleted && !m.waiting
    val isDoc = m.kind == "document" && m.media.isNotEmpty() && !m.deleted && !m.waiting
    val isPoll = m.kind == "poll" && !m.deleted && !m.waiting
    val isLocation = m.kind == "location" && !m.deleted && !m.waiting
    val isContact = m.kind == "contact" && !m.deleted && !m.waiting
    val isEvent = m.kind == "event" && !m.deleted && !m.waiting
    Column(
        modifier
            .widthIn(max = maxWidth)
            // Received: a fine ring and a hairline shadow; sent: the shadow alone (--bubble-in-shadow, --bubble-out-shadow).
            .dropShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 2.dp, color = if (mine) c.glassShadow else c.foreground.copy(alpha = 0.06f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
            .clip(shape)
            .background(bg)
            .then(if (!mine) Modifier.border(1.dp, c.foreground.copy(alpha = 0.07f), shape) else Modifier)
            .padding(if (hasMedia) 3.dp else 0.dp),
    ) {
        if (group && !mine && run.first) {
            val (a, _) = hueColors(m.senderHue)
            Txt(m.senderName, P.type.footnote, color = if (c.dark) a else hueColors(m.senderHue).second, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 12.dp, end = 12.dp, top = 7.dp), maxLines = 1)
        }
        if (m.forwarded) {
            Row(Modifier.padding(start = 12.dp, end = 12.dp, top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Lucide.forward, meta, size = 13.dp)
                Spacer(Modifier.width(4.dp))
                val many = remember(m.metaJson) { try { org.json.JSONObject(m.metaJson).optInt("forwards") >= 5 } catch (e: Exception) { false } }
                Txt(if (many) "Forwarded many times" else "Forwarded", P.type.footnote.copy(fontStyle = FontStyle.Italic), color = meta)
            }
        }
        m.reply?.let { r -> ReplyQuote(if (r.mine) "You" else r.senderName, r.text.ifEmpty { previewText(r.kind, "") }, mine, Modifier.padding(start = 4.dp, end = 4.dp, top = 4.dp)) }
        if (isGif) GifBlock(m, maxWidth) else if (hasMedia && m.kind == "album" && m.media.size > 1) AlbumBlock(m, maxWidth, onOpenMedia) else if (hasMedia) MediaBlock(m, maxWidth, onOpenMedia)
        when {
            m.deleted -> Notice(Lucide.circleAlert, if (mine) "You deleted this message" else "This message was deleted", meta, time)
            m.waiting -> Notice(Lucide.clock, "Waiting for this message. This may take a while.", meta, time)
            m.viewOnce -> ViewOnceBlock(m, fg, meta, time, if (mine) m.ticks else null, onOpenMedia)
            isVoice -> VoiceBlock(m, fg, meta, time, if (mine) m.ticks else null)
            isDoc -> DocumentBlock(m, fg, meta, time, if (mine) m.ticks else null)
            isPoll -> PollBlock(m, fg, meta, time, if (mine) m.ticks else null)
            isLocation -> LocationBlock(m, fg, meta, time, if (mine) m.ticks else null)
            isContact -> ContactBlock(m, fg, meta, time, if (mine) m.ticks else null)
            isEvent -> EventBlock(m, fg, meta, time, if (mine) m.ticks else null)
            else -> {
                val body = if (m.kind == "text" || hasMedia) m.body else previewText(m.kind, m.body)
                // The card for its link, unless this person has Link previews off (then cards they get are hidden too, as on the website).
                val card = if (m.kind == "text" && m.metaJson.contains("\"preview\"")) {
                    val show = app.parley.android.ParleyApp.instance.repo.settings.collectAsStateWithLifecycle().value.optBoolean("linkPreviews", true)
                    remember(m.metaJson, show) { if (show) linkCardOf(m.metaJson) else null }
                } else null
                if (card != null) LinkCard(card, fg, meta, Modifier.padding(start = 4.dp, end = 4.dp, top = 4.dp))
                if (body.isNotEmpty() || !hasMedia) {
                    val mentions = if (group && m.kind == "text") remember(m.metaJson) { mentionLabels(m.metaJson) } else emptyList()
                    BodyWithMeta(body, fg, meta, time, if (mine) m.ticks else null, m.edited, Modifier.padding(start = 12.dp, end = 10.dp, top = 6.dp, bottom = 6.dp), mentions, mine)
                } else {
                    Box(Modifier.align(Alignment.End).padding(end = 8.dp, bottom = 5.dp, top = 4.dp)) { MetaRow(time, meta, if (mine) m.ticks else null, m.edited) }
                }
            }
        }
    }
}

@Composable
private fun Notice(icon: app.parley.android.ui.icons.LineIcon, text: String, tint: Color, time: String) {
    Row(Modifier.padding(start = 12.dp, end = 10.dp, top = 8.dp, bottom = 7.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, tint, size = 15.dp, stroke = 2f)
        Spacer(Modifier.width(6.dp))
        Txt(text, P.type.callout.copy(fontStyle = FontStyle.Italic), color = tint, modifier = Modifier.weight(1f, fill = false))
        Spacer(Modifier.width(8.dp))
        Txt(time, P.type.caption.copy(fontWeight = FontWeight.Normal, fontSize = 11.sp), color = tint)
    }
}

@Composable
fun MetaRow(time: String, tint: Color, ticks: String?, edited: Boolean) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
        if (LocalStarred.current) Icon(Lucide.star, tint, size = 11.dp, stroke = 2.2f)
        if (edited) Txt("Edited", P.type.caption.copy(fontWeight = FontWeight.Normal, fontSize = 11.sp), color = tint)
        Txt(time, P.type.caption.copy(fontWeight = FontWeight.Normal, fontSize = 11.sp), color = tint)
        if (ticks != null) TickMark(ticks, tint, 15.dp)
    }
}

/**
 * The text and, tucked into its last line when it fits, the time and ticks (as WhatsApp lays them out); otherwise they go on a
 * line of their own under the text.
 */
@Composable
private fun BodyWithMeta(body: String, fg: Color, metaTint: Color, time: String, ticks: String?, edited: Boolean, modifier: Modifier, mentions: List<Mention> = emptyList(), mine: Boolean = false) {
    val info = remember { arrayOf<TextLayoutResult?>(null) }
    val emojiOnly = remember(body) { body.length <= 8 && body.isNotEmpty() && body.codePoints().allMatch { Character.getType(it) == Character.OTHER_SYMBOL.toInt() || it == 0x200D || it == 0xFE0F || Character.getType(it) == Character.SURROGATE.toInt() } }
    val style = if (emojiOnly) P.type.body.copy(fontSize = 40.sp, lineHeight = 48.sp) else P.type.body
    Layout(
        modifier = modifier,
        content = {
            val find = LocalFind.current
            val nav = app.parley.android.ui.nav.LocalNav.current
            val dark = P.colors.dark
            // A mention in someone else's message wears the named person's colour, as a sender's name does; in one's own, bold alone.
            val shown = remember(body, find, mentions, dark) {
                linked(body, find, mentions, tone = { m -> if (mine || m.id == EVERYONE) null else hueColors(m.hue).let { if (dark) it.first else it.second } }) { id ->
                    nav?.push(app.parley.android.ui.nav.Route.Person(id))
                }
            }
            BasicText(shown, style = style.copy(color = fg), onTextLayout = { info[0] = it })
            MetaRow(time, metaTint, ticks, edited)
        },
    ) { measurables, constraints ->
        val text = measurables[0].measure(constraints.copy(minWidth = 0))
        val meta = measurables[1].measure(constraints.copy(minWidth = 0))
        val gap = 8.dp.roundToPx()
        val layout = info[0]
        val lastRight = layout?.let { it.getLineRight(it.lineCount - 1).toInt() } ?: text.width
        val fitsInline = lastRight + gap + meta.width <= constraints.maxWidth
        val width: Int
        val height: Int
        if (fitsInline) {
            width = max(text.width, lastRight + gap + meta.width)
            height = max(text.height, meta.height)
        } else {
            width = max(text.width, meta.width)
            height = text.height + meta.height
        }
        layout(width, height) {
            text.place(0, 0)
            meta.place(width - meta.width, height - meta.height + if (fitsInline) 2 else 0)
        }
    }
}

@Composable
fun ReplyQuote(name: String, text: String, mine: Boolean, modifier: Modifier = Modifier) {
    val c = P.colors
    val bar = if (mine) c.bubbleOutText.copy(alpha = 0.8f) else c.foreground.copy(alpha = 0.55f)
    val bg = if (mine) c.bubbleOutText.copy(alpha = 0.12f) else c.foreground.copy(alpha = 0.06f)
    val fg = if (mine) c.bubbleOutText else c.foreground
    Row(modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(bg).heightIn(min = 44.dp)) {
        Box(Modifier.width(3.dp).height(48.dp).background(bar))
        Column(Modifier.padding(horizontal = 9.dp, vertical = 6.dp)) {
            if (name.isNotEmpty()) Txt(name, P.type.footnote, color = fg, weight = FontWeight.SemiBold, maxLines = 1)
            Txt(text.ifEmpty { "Message" }, P.type.footnote, color = fg.copy(alpha = 0.75f), maxLines = 2)
        }
    }
}

/** A voice message: play, its bars filling as it plays, and how long it is. */
@Composable
private fun VoiceBlock(m: MessageRow, fg: Color, metaTint: Color, time: String, ticks: String?) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val now by app.parley.android.data.VoicePlayer.now.collectAsState()
    val mine = now?.id == m.id
    val media = m.media.first()
    val wave = remember(m.metaJson) {
        runCatching { org.json.JSONObject(m.metaJson).optJSONArray("wave")?.let { a -> (0 until a.length()).map { a.optDouble(it, 0.3).toFloat() } } }.getOrNull() ?: List(30) { 0.3f }
    }
    val progress = if (mine) now!!.progress else 0f
    val total = media.durationMs
    Row(Modifier.padding(start = 8.dp, end = 12.dp, top = 8.dp, bottom = 6.dp).width(250.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.size(40.dp).clip(CircleShape).background(fg.copy(alpha = 0.12f)).pointerInput(m.id) { detectTapGestures(onTap = { app.parley.android.data.VoicePlayer.toggle(context, m.id, media.src, media.mime) }) },
            contentAlignment = Alignment.Center,
        ) {
            when {
                mine && now!!.loading -> app.parley.android.ui.components.Spinner(fg, 18.dp)
                mine && now!!.playing -> Icon(app.parley.android.ui.icons.LineIcon("pause", "M8 5h3v14H8z", "M13 5h3v14h-3z"), fg, size = 20.dp, filled = true, stroke = 1f)
                else -> Icon(app.parley.android.ui.icons.LineIcon("play", "M8 5.5v13l10.5-6.5z"), fg, size = 20.dp, filled = true, stroke = 1.2f)
            }
        }
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            // While it plays or is paused, a tap or drag along the wave moves to that point.
            androidx.compose.foundation.Canvas(
                Modifier.fillMaxWidth().height(28.dp).then(
                    if (mine) Modifier.pointerInput(m.id) {
                        detectTapGestures(onTap = { app.parley.android.data.VoicePlayer.seek(m.id, it.x / size.width) })
                    }.pointerInput(m.id + ":drag") {
                        detectHorizontalDragGestures { change, _ -> change.consume(); app.parley.android.data.VoicePlayer.seek(m.id, change.position.x / size.width) }
                    } else Modifier,
                ),
            ) {
                val n = wave.size
                val gap = 2.5.dp.toPx()
                val w = ((size.width - gap * (n - 1)) / n).coerceAtLeast(1.5f)
                for ((k, v) in wave.withIndex()) {
                    val h = (v.coerceIn(0.12f, 1f)) * size.height
                    val on = (k + 0.5f) / n <= progress
                    drawRoundRect(
                        if (on) fg else fg.copy(alpha = 0.32f),
                        topLeft = androidx.compose.ui.geometry.Offset(k * (w + gap), (size.height - h) / 2),
                        size = androidx.compose.ui.geometry.Size(w, h),
                        cornerRadius = androidx.compose.ui.geometry.CornerRadius(w / 2),
                    )
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                val shownMs = if (mine && (now!!.playing || now!!.progress > 0f)) now!!.positionMs.toLong() else total
                Txt("%d:%02d".format(shownMs / 60000, (shownMs / 1000) % 60), P.type.caption.copy(fontWeight = FontWeight.Normal, fontSize = 11.sp), color = metaTint)
                // The speed, while this one is playing: 1, 1.5 or 2 times, tapped to change.
                if (mine && !now!!.loading) {
                    val speed by app.parley.android.data.VoicePlayer.speed.collectAsState()
                    Spacer(Modifier.width(8.dp))
                    Box(
                        Modifier.clip(CircleShape).background(fg.copy(alpha = 0.14f)).semantics { contentDescription = "Playback speed" }.pointerInput(Unit) { detectTapGestures(onTap = { app.parley.android.data.VoicePlayer.cycleSpeed() }) }.padding(horizontal = 7.dp, vertical = 1.dp),
                    ) { Txt(if (speed == 1.5f) "1.5×" else "${speed.toInt()}×", P.type.caption.copy(fontSize = 11.sp), color = fg, weight = FontWeight.SemiBold) }
                }
                Spacer(Modifier.weight(1f))
                MetaRow(time, metaTint, ticks, false)
            }
        }
    }
}

/** A photo or a video's still: drawn from a tiny preview at once, then the real picture fades in when opened. */
@Composable
private fun MediaBlock(m: MessageRow, maxWidth: Dp, onOpen: (String) -> Unit) {
    val media = m.media.first()
    val repo = ParleyApp.instance.repo
    var bmp by remember(media.src) { mutableStateOf<Bitmap?>(repo.cachedPicture(media.src)) }
    val thumb = remember(media.thumb) { if (media.thumb.isNotEmpty()) app.parley.android.data.Photos.fromDataUrl(media.thumb) else null }
    // A video shows its still (meta.poster, a picture of its own); a photo is itself the picture.
    val poster = remember(m.metaJson) { runCatching { org.json.JSONObject(m.metaJson).optString("poster", "") }.getOrDefault("") }
    LaunchedEffect(media.src) {
        if (bmp == null && (m.kind == "image" || m.kind == "sticker" || m.kind == "album")) bmp = repo.picture(media.src)
        if (bmp == null && m.kind == "video" && poster.isNotEmpty()) bmp = repo.picture(poster)
    }
    val shown by androidx.compose.animation.core.animateFloatAsState(if (bmp != null) 1f else 0f, androidx.compose.animation.core.tween(220), label = "photoIn")
    val ratio = if (media.width > 0 && media.height > 0) (media.width.toFloat() / media.height).coerceIn(0.56f, 1.8f) else 1f
    Box(
        Modifier
            .width(maxWidth - 6.dp)
            .aspectRatio(ratio)
            .clip(RoundedCornerShape(15.dp))
            .background(P.colors.muted)
            .then(if (bmp != null || m.kind == "video") Modifier.pointerInput(media.src) { detectTapGestures(onTap = { onOpen(if (m.kind == "video") "video:${m.id}:${media.src}" else media.src) }) } else Modifier),
        contentAlignment = Alignment.Center,
    ) {
        if (thumb != null && shown < 1f) {
            Image(thumb.asImageBitmap(), null, contentScale = ContentScale.Crop, modifier = Modifier.matchParentSize().blur(14.dp))
        } else if (bmp == null) {
            Icon(if (m.kind == "video") Lucide.video else Lucide.image, P.colors.mutedForeground, size = 28.dp, stroke = 1.6f)
        }
        val b = bmp
        if (b != null) {
            Image(b.asImageBitmap(), null, contentScale = ContentScale.Crop, modifier = Modifier.matchParentSize().graphicsLayer { alpha = shown })
        }
        val sending = m.mine && m.ticks == "sending"
        if (sending) UploadRing(m.id)
        if (m.kind == "video") {
            if (!sending) Box(Modifier.size(52.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
                Icon(app.parley.android.ui.icons.LineIcon("play", "M8 5.5v13l10.5-6.5z"), Color.White, size = 24.dp, filled = true)
            }
            if (media.durationMs > 0) {
                val total = (media.durationMs / 1000).toInt()
                Row(
                    Modifier.align(Alignment.BottomStart).padding(8.dp).clip(RoundedCornerShape(10.dp)).background(Color.Black.copy(alpha = 0.5f)).padding(horizontal = 7.dp, vertical = 3.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(Lucide.video, Color.White, size = 13.dp, stroke = 2f)
                    Spacer(Modifier.width(4.dp))
                    Txt("%d:%02d".format(total / 60, total % 60), P.type.caption, color = Color.White)
                }
            }
        }
    }
}

/** A document: its kind, name and size; tap to open it in the app the phone has for it. Opened part by part to a file. */
@Composable
private fun DocumentBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val repo = app.parley.android.ParleyApp.instance.repo
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val info = remember(m.metaJson) { try { org.json.JSONObject(m.metaJson) } catch (e: Exception) { org.json.JSONObject() } }
    val name = info.optString("name").ifBlank { "Document" }
    val size = info.optLong("size", m.media.first().size)
    val ext = name.substringAfterLast('.', "").take(5).uppercase()
    var opening by remember { mutableStateOf(false) }
    Column(Modifier.padding(start = 6.dp, end = 6.dp, top = 6.dp, bottom = 5.dp)) {
        Row(
            Modifier.clip(RoundedCornerShape(13.dp)).background(fg.copy(alpha = 0.07f)).press(enabled = !opening) {
                opening = true
                scope.launch {
                    val file = app.parley.android.data.Documents.fileFor(context, m.id, name)
                    val ok = file.exists() || try {
                        repo.engine.saveMedia(m.media.first().src, file.absolutePath)
                        true
                    } catch (e: Exception) {
                        false
                    }
                    opening = false
                    if (!ok) app.parley.android.ui.components.Toasts.show("This document couldn't be opened. Check your connection.")
                    else if (!app.parley.android.data.Documents.open(context, file, m.media.first().mime)) app.parley.android.ui.components.Toasts.show("There's no app on this phone that opens this kind of file.")
                }
            }.padding(10.dp).widthIn(min = 200.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.size(40.dp).clip(RoundedCornerShape(9.dp)).background(fg.copy(alpha = 0.10f)), contentAlignment = Alignment.Center) {
                val ups by repo.uploads.collectAsStateWithLifecycle()
                val up = if (m.mine && m.ticks == "sending") ups[m.id] ?: 0f else null
                when {
                    up != null -> androidx.compose.foundation.Canvas(Modifier.size(24.dp)) {
                        val w = 2.5.dp.toPx()
                        drawArc(fg.copy(alpha = 0.2f), 0f, 360f, false, style = androidx.compose.ui.graphics.drawscope.Stroke(w))
                        drawArc(fg, -90f, 360f * up.coerceAtLeast(0.04f), false, style = androidx.compose.ui.graphics.drawscope.Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round))
                    }
                    opening -> app.parley.android.ui.components.Spinner(fg, 18.dp)
                    else -> Icon(Lucide.fileText, fg, size = 20.dp, stroke = 1.8f)
                }
            }
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f, fill = false)) {
                Txt(name, P.type.callout, color = fg, maxLines = 2, weight = FontWeight.Medium)
                Spacer(Modifier.height(2.dp))
                Txt(listOfNotNull(app.parley.android.data.Documents.sizeText(size).takeIf { size > 0 }, ext.ifEmpty { null }).joinToString(" · "), P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta)
            }
        }
        Box(Modifier.align(Alignment.End).padding(top = 4.dp, end = 4.dp)) { MetaRow(time, meta, ticks, m.edited) }
    }
}

/** A file of mine going up: a ring that fills as its parts land (a turning one until the first part is counted). */
@Composable
internal fun UploadRing(messageId: String) {
    val ups by app.parley.android.ParleyApp.instance.repo.uploads.collectAsStateWithLifecycle()
    val f = ups[messageId]
    val shown by androidx.compose.animation.core.animateFloatAsState(f ?: 0f, label = "upload")
    Box(Modifier.size(52.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
        if (f == null || f <= 0f) app.parley.android.ui.components.Spinner(Color.White, 26.dp)
        else androidx.compose.foundation.Canvas(Modifier.size(30.dp)) {
            val w = 3.dp.toPx()
            drawArc(Color.White.copy(alpha = 0.25f), 0f, 360f, false, style = androidx.compose.ui.graphics.drawscope.Stroke(w))
            drawArc(Color.White, -90f, 360f * shown, false, style = androidx.compose.ui.graphics.drawscope.Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round))
        }
    }
}

/** A poll: its question, each option with a bar for its share of the votes, and a tap to vote. */
@Composable
private fun PollBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val repo = app.parley.android.ParleyApp.instance.repo
    val version by repo.version(m.chatId).collectAsStateWithLifecycle(0L)
    val poll = remember(m.id, version) { repo.engine.poll(m.id) } ?: return
    val total = poll.options.sumOf { it.count.toInt() }.coerceAtLeast(1)
    Column(Modifier.widthIn(min = 240.dp).padding(start = 12.dp, end = 12.dp, top = 9.dp, bottom = 6.dp)) {
        Txt(poll.question, P.type.headline, color = fg)
        Txt(if (poll.ended) "Poll ended" else if (poll.multi) "Choose one or more" else "Choose one", P.type.footnote, color = meta, modifier = Modifier.padding(top = 2.dp, bottom = 6.dp))
        poll.options.forEachIndexed { k, o ->
            val share by androidx.compose.animation.core.animateFloatAsState(o.count.toFloat() / total, label = "share")
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).press(enabled = !poll.ended, scaleTo = 0.98f, haptic = true) {
                    val mine = poll.options.mapIndexedNotNull { i, x -> if (x.mine) i else null }
                    val next = when {
                        o.mine -> mine - k
                        poll.multi -> mine + k
                        else -> listOf(k)
                    }
                    repo.vote(m.id, next)
                }.padding(vertical = 7.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(Modifier.size(22.dp).clip(if (poll.multi) RoundedCornerShape(6.dp) else CircleShape).background(if (o.mine) fg else Color.Transparent).border(1.6.dp, if (o.mine) fg else meta, if (poll.multi) RoundedCornerShape(6.dp) else CircleShape), contentAlignment = Alignment.Center) {
                    if (o.mine) Icon(Lucide.check, if (fg == Color.White) Color.Black else Color.White, size = 13.dp, stroke = 2.8f)
                }
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Txt(o.text, P.type.callout, color = fg, modifier = Modifier.weight(1f))
                        if (poll.quizAnswer == k && poll.options.any { it.mine }) Icon(Lucide.circleCheck, fg, size = 15.dp)
                        Spacer(Modifier.width(6.dp))
                        Txt(o.count.toString(), P.type.footnote, color = meta)
                    }
                    Spacer(Modifier.height(5.dp))
                    Box(Modifier.fillMaxWidth().height(5.dp).clip(CircleShape).background(fg.copy(alpha = 0.12f))) {
                        Box(Modifier.fillMaxWidth(share).height(5.dp).clip(CircleShape).background(fg.copy(alpha = if (o.mine) 0.9f else 0.45f)))
                    }
                }
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = 4.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(if (poll.voters == 1u) "1 vote" else "${poll.voters} votes", P.type.footnote, color = meta, modifier = Modifier.weight(1f))
            MetaRow(time, meta, ticks, m.edited)
        }
    }
}

/** A place: its name and where it is; a tap opens it in the phone's maps app. Live sharing shows where it was sent from. */
@Composable
private fun LocationBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val info = remember(m.metaJson) { try { org.json.JSONObject(m.metaJson) } catch (e: Exception) { org.json.JSONObject() } }
    val lat = info.optDouble("lat", Double.NaN)
    val lng = info.optDouble("lng", Double.NaN)
    val liveInfo = info.optJSONObject("live")
    val live = liveInfo != null
    val until = liveInfo?.optLong("until") ?: 0L
    val ended = liveInfo?.has("ended") == true
    var now by remember { mutableStateOf(System.currentTimeMillis()) }
    LaunchedEffect(until) { while (live && !ended && now < until) { kotlinx.coroutines.delay(30_000); now = System.currentTimeMillis() } }
    val active = live && !ended && now < until
    Column(Modifier.widthIn(min = 230.dp).padding(6.dp)) {
        Row(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(13.dp)).background(fg.copy(alpha = 0.07f)).press(enabled = !lat.isNaN()) {
                val label = android.net.Uri.encode(info.optString("place").ifBlank { "Shared location" })
                val uri = android.net.Uri.parse("geo:$lat,$lng?q=$lat,$lng($label)")
                try { context.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, uri).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) {
                    app.parley.android.ui.components.Toasts.show("There's no maps app on this phone.")
                }
            }.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.size(40.dp).clip(CircleShape).background(fg.copy(alpha = 0.10f)), contentAlignment = Alignment.Center) { Icon(Lucide.mapPin, fg, size = 20.dp, stroke = 1.9f) }
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Txt(if (live) "Live location" else info.optString("place").ifBlank { "Location" }, P.type.callout, color = fg, maxLines = 2, weight = FontWeight.Medium)
                if (live) Txt(if (active) "Live until ${When.clock(until)}" else "Live location ended", P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta)
                if (!lat.isNaN()) Txt("%.4f, %.4f".format(lat, lng), P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta)
            }
        }
        if (m.mine && active) {
            Box(
                Modifier.fillMaxWidth().padding(top = 6.dp).clip(RoundedCornerShape(12.dp)).background(fg.copy(alpha = 0.07f)).press {
                    app.parley.android.data.LiveLocationService.stop(context, m.id)
                }.padding(vertical = 10.dp),
                contentAlignment = Alignment.Center,
            ) { Txt("Stop sharing", P.type.callout, color = P.colors.destructive, weight = FontWeight.Medium) }
        }
        Box(Modifier.align(Alignment.End).padding(top = 4.dp, end = 4.dp)) { MetaRow(time, meta, ticks, m.edited) }
    }
}

/** A person shared into the chat: their name and photo; a tap opens their profile. */
@Composable
private fun ContactBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val repo = app.parley.android.ParleyApp.instance.repo
    val id = remember(m.metaJson) { try { org.json.JSONObject(m.metaJson).optString("contactId") } catch (e: Exception) { "" } }
    val person = remember(id) { repo.person(id) }
    val open = app.parley.android.ui.nav.LocalNav.current
    Column(Modifier.widthIn(min = 220.dp).padding(6.dp)) {
        Row(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(13.dp)).background(fg.copy(alpha = 0.07f)).press(enabled = id.isNotEmpty()) { open?.push(app.parley.android.ui.nav.Route.Person(id)) }.padding(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            app.parley.android.ui.components.Avatar(person?.name ?: "", person?.hue ?: 0, person?.photo ?: "", 40.dp)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Txt(person?.name ?: "A Parley contact", P.type.callout, color = fg, maxLines = 1, weight = FontWeight.Medium)
                if (person != null) Txt("@" + person.handle, P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta, maxLines = 1)
            }
        }
        Box(Modifier.align(Alignment.End).padding(top = 4.dp, end = 4.dp)) { MetaRow(time, meta, ticks, m.edited) }
    }
}

/** A sticker stands on the chat itself, with no bubble: Parley's own (a looping animated WebP from the server) or a picture of
 * the sender's own (an encrypted file), with the time on a small pill beside it. */
@Composable
private fun StickerBubble(m: MessageRow, time: String, modifier: Modifier) {
    val c = P.colors
    val repo = app.parley.android.ParleyApp.instance.repo
    val info = remember(m.metaJson) { try { org.json.JSONObject(m.metaJson) } catch (e: Exception) { org.json.JSONObject() } }
    val src = info.optString("sticker").takeIf { it.isNotBlank() }?.let { "/stickers/$it.webp?r=16" } ?: m.media.firstOrNull()?.src ?: info.optString("src")
    val sprite = info.optString("sticker").isNotBlank()
    var drawable by remember(src) { mutableStateOf<android.graphics.drawable.Drawable?>(null) }
    var sheet by remember(src) { mutableStateOf<androidx.compose.ui.graphics.ImageBitmap?>(null) }
    LaunchedEffect(src) {
        if (src.isNullOrBlank()) return@LaunchedEffect
        kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            try {
                val bytes = repo.engine.media(src)
                if (sprite) sheet = android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
                else drawable = if (android.os.Build.VERSION.SDK_INT >= 28) android.graphics.ImageDecoder.decodeDrawable(android.graphics.ImageDecoder.createSource(java.nio.ByteBuffer.wrap(bytes)))
                else android.graphics.drawable.BitmapDrawable(null, android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size))
            } catch (e: Exception) {}
        }
    }
    Column(modifier, horizontalAlignment = if (m.mine) Alignment.End else Alignment.Start) {
        Box(Modifier.size(150.dp), contentAlignment = Alignment.Center) {
            val d = drawable
            val img = sheet
            when {
                img != null -> StickerSprite(img, Modifier.size(150.dp))
                d != null -> androidx.compose.ui.viewinterop.AndroidView(
                    factory = { ctx -> android.widget.ImageView(ctx).apply { scaleType = android.widget.ImageView.ScaleType.FIT_CENTER } },
                    update = { v ->
                        v.setImageDrawable(d)
                        if (android.os.Build.VERSION.SDK_INT >= 28 && d is android.graphics.drawable.AnimatedImageDrawable) d.start()
                    },
                    modifier = Modifier.size(150.dp),
                )
                else -> app.parley.android.ui.components.Spinner(c.mutedForeground, 20.dp)
            }
        }
        Box(Modifier.padding(top = 2.dp).clip(RoundedCornerShape(10.dp)).background(c.card.copy(alpha = 0.9f)).padding(horizontal = 7.dp, vertical = 2.dp)) {
            MetaRow(time, c.mutedForeground, if (m.mine) m.ticks else null, false)
        }
    }
}

/** One of Parley's stickers: its frames side by side in one picture (square each), stepped through at 83 ms a frame, as the
 * website plays them (components/parley/sticker-sprite.tsx). */
@Composable
fun StickerSprite(sheet: androidx.compose.ui.graphics.ImageBitmap, modifier: Modifier) {
    val frames = (sheet.width / sheet.height.coerceAtLeast(1)).coerceIn(1, 32)
    var frame by remember(sheet) { androidx.compose.runtime.mutableIntStateOf(0) }
    LaunchedEffect(sheet) {
        if (frames <= 1) return@LaunchedEffect
        while (true) {
            kotlinx.coroutines.delay(83)
            frame = (frame + 1) % frames
        }
    }
    androidx.compose.foundation.Canvas(modifier) {
        val side = sheet.height
        drawImage(
            sheet,
            srcOffset = androidx.compose.ui.unit.IntOffset(frame * side, 0),
            srcSize = androidx.compose.ui.unit.IntSize(side, side),
            dstSize = androidx.compose.ui.unit.IntSize(size.width.toInt(), size.height.toInt()),
            filterQuality = androidx.compose.ui.graphics.FilterQuality.High,
        )
    }
}

/** The text with every place the searched-for words appear marked, as a highlighter would. */

/**
 * A view once photo or video: never drawn in the chat. The one it was sent to taps it to open it, once; after that, and on the
 * sender's side once it has been opened, it says Opened.
 */
@Composable
private fun ViewOnceBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?, onOpenMedia: (String) -> Unit) {
    val video = m.kind == "video"
    val what = if (video) "Video" else "Photo"
    val canOpen = !m.mine && !m.onceOpened
    Row(
        Modifier
            .then(if (canOpen) Modifier.press(scaleTo = 0.97f) { onOpenMedia("once:${m.id}:${if (video) "video" else "image"}") } else Modifier)
            .padding(start = 10.dp, end = 10.dp, top = 8.dp, bottom = 7.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val ring = if (m.onceOpened) meta else fg
        Box(
            Modifier.size(26.dp).clip(CircleShape).then(if (m.onceOpened) Modifier.border(1.4.dp, ring.copy(alpha = 0.7f), CircleShape) else Modifier.background(ring)),
            contentAlignment = Alignment.Center,
        ) { OnceMark(if (m.onceOpened) ring else if (m.mine) P.colors.bubbleOut else P.colors.bubbleIn, 12.sp) }
        Spacer(Modifier.width(8.dp))
        Txt(
            if (m.onceOpened) "Opened" else what,
            P.type.callout,
            color = if (m.onceOpened) meta else fg,
            weight = if (m.onceOpened) null else FontWeight.SemiBold,
        )
        Spacer(Modifier.width(12.dp))
        MetaRow(time, meta, ticks, false)
    }
}

/** An event: its name, when and where, how many are going, and Going / Maybe / Can't go (sealed answers, taken back by tapping again). */
@Composable
private fun EventBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val repo = ParleyApp.instance.repo
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val version by repo.version(m.chatId).collectAsState(0L)
    var e by remember(m.id) { mutableStateOf(repo.engine.event(m.id)) }
    LaunchedEffect(version, m.metaJson) { e = repo.engine.event(m.id) }
    val ev = e ?: return Notice(Lucide.calendarClock, "Event", meta, time)
    val day = java.text.SimpleDateFormat("EEE d MMM", java.util.Locale.getDefault())
    Column(Modifier.widthIn(min = 250.dp).padding(6.dp)) {
        Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(13.dp)).background(fg.copy(alpha = 0.07f)).padding(12.dp), verticalAlignment = Alignment.Top) {
            Column(Modifier.size(44.dp).clip(RoundedCornerShape(11.dp)).background(fg.copy(alpha = 0.10f)), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                Txt(java.text.SimpleDateFormat("MMM", java.util.Locale.getDefault()).format(java.util.Date(ev.startsAt)).uppercase(), P.type.caption, color = meta)
                Txt(java.text.SimpleDateFormat("d", java.util.Locale.getDefault()).format(java.util.Date(ev.startsAt)), P.type.headline, color = fg)
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Txt(ev.title, P.type.callout, color = fg, weight = FontWeight.SemiBold, maxLines = 3)
                val whenText = day.format(java.util.Date(ev.startsAt)) + ", " + When.clock(ev.startsAt) + if (ev.endsAt > 0) " to " + When.clock(ev.endsAt) else ""
                Txt(whenText, P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta)
                if (ev.place.isNotBlank()) Txt(ev.place, P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta, maxLines = 2)
                if (ev.details.isNotBlank()) Txt(ev.details, P.type.caption.copy(fontWeight = FontWeight.Normal), color = fg.copy(alpha = 0.85f), maxLines = 4, modifier = Modifier.padding(top = 4.dp))
                val counts = listOfNotNull(
                    if (ev.going.isNotEmpty()) "${ev.going.size} going" else null,
                    if (ev.maybe.isNotEmpty()) "${ev.maybe.size} maybe" else null,
                ).joinToString(", ")
                if (counts.isNotEmpty()) Txt(counts, P.type.caption, color = fg, modifier = Modifier.padding(top = 4.dp))
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf("yes" to "Going", "maybe" to "Maybe", "no" to "Can't go").forEach { (value, label) ->
                val on = ev.mine == value
                Box(
                    Modifier.weight(1f).clip(RoundedCornerShape(12.dp)).background(if (on) fg else fg.copy(alpha = 0.07f)).press {
                        scope.launch {
                            try { repo.engine.rsvp(m.id, if (on) null else value) } catch (x: Exception) { app.parley.android.ui.components.Toasts.show("Your answer couldn't be sent.") }
                            e = repo.engine.event(m.id)
                        }
                    }.padding(vertical = 9.dp),
                    contentAlignment = Alignment.Center,
                ) { Txt(label, P.type.footnote, color = if (on) (if (m.mine) P.colors.bubbleOut else P.colors.bubbleIn) else fg, weight = FontWeight.Medium) }
            }
        }
        Box(Modifier.align(Alignment.End).padding(top = 4.dp, end = 4.dp)) { MetaRow(time, meta, ticks, m.edited) }
    }
}
