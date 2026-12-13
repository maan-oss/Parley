package app.parley.android.ui.thread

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
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.hueColors
import uniffi.parley_core.MessageRow
import kotlin.math.max

/** Where a message sits in a run of messages from one sender: its corners tuck in on the side of the run. */
data class Run(val first: Boolean, val last: Boolean)

@Composable
fun Bubble(m: MessageRow, run: Run, group: Boolean, time: String, maxWidth: Dp, modifier: Modifier = Modifier, onOpenMedia: (String) -> Unit = {}) {
    val c = P.colors
    val mine = m.mine
    val big = 18.dp
    val small = 5.dp
    val shape = if (mine) {
        RoundedCornerShape(topStart = big, topEnd = if (run.first) big else small, bottomEnd = if (run.last) big else small, bottomStart = big)
    } else {
        RoundedCornerShape(topStart = if (run.first) big else small, topEnd = big, bottomEnd = big, bottomStart = if (run.last) big else small)
    }
    val bg = if (mine) c.bubbleOut else c.bubbleIn
    val fg = if (mine) c.bubbleOutText else c.foreground
    val meta = if (mine) c.bubbleOutText.copy(alpha = 0.62f) else c.mutedForeground
    val hasMedia = m.media.isNotEmpty() && !m.deleted && !m.waiting
    Column(
        modifier
            .widthIn(max = maxWidth)
            .clip(shape)
            .background(bg)
            .then(if (!mine && !c.dark) Modifier.border(0.5.dp, Color.Black.copy(alpha = 0.06f), shape) else Modifier)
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
                Txt("Forwarded", P.type.footnote.copy(fontStyle = FontStyle.Italic), color = meta)
            }
        }
        m.reply?.let { r -> ReplyQuote(if (r.mine) "You" else r.senderName, r.text.ifEmpty { previewText(r.kind, "") }, mine, Modifier.padding(start = 4.dp, end = 4.dp, top = 4.dp)) }
        if (hasMedia) MediaBlock(m, maxWidth, onOpenMedia)
        when {
            m.deleted -> Notice(Lucide.circleAlert, if (mine) "You deleted this message" else "This message was deleted", meta, time)
            m.waiting -> Notice(Lucide.clock, "Waiting for this message. This may take a while.", meta, time)
            else -> {
                val body = if (m.kind == "text" || hasMedia) m.body else previewText(m.kind, m.body)
                if (body.isNotEmpty() || !hasMedia) {
                    BodyWithMeta(body, fg, meta, time, if (mine) m.ticks else null, m.edited, Modifier.padding(start = 12.dp, end = 10.dp, top = 6.dp, bottom = 6.dp))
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
private fun BodyWithMeta(body: String, fg: Color, metaTint: Color, time: String, ticks: String?, edited: Boolean, modifier: Modifier) {
    val info = remember { arrayOf<TextLayoutResult?>(null) }
    val emojiOnly = remember(body) { body.length <= 8 && body.isNotEmpty() && body.codePoints().allMatch { Character.getType(it) == Character.OTHER_SYMBOL.toInt() || it == 0x200D || it == 0xFE0F || Character.getType(it) == Character.SURROGATE.toInt() } }
    val style = if (emojiOnly) P.type.body.copy(fontSize = 40.sp, lineHeight = 48.sp) else P.type.body
    Layout(
        modifier = modifier,
        content = {
            BasicText(body, style = style.copy(color = fg), onTextLayout = { info[0] = it })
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

/** A photo or a video's still: drawn from a tiny preview at once, then the real picture fades in when opened. */
@Composable
private fun MediaBlock(m: MessageRow, maxWidth: Dp, onOpen: (String) -> Unit) {
    val media = m.media.first()
    val repo = ParleyApp.instance.repo
    var bmp by remember(media.src) { mutableStateOf<Bitmap?>(repo.cachedPicture(media.src)) }
    val thumb = remember(media.thumb) { if (media.thumb.isNotEmpty()) app.parley.android.data.Photos.fromDataUrl(media.thumb) else null }
    LaunchedEffect(media.src) {
        if (bmp == null && (m.kind == "image" || m.kind == "sticker" || m.kind == "album")) bmp = repo.picture(media.src)
    }
    val shown by androidx.compose.animation.core.animateFloatAsState(if (bmp != null) 1f else 0f, androidx.compose.animation.core.tween(220), label = "photoIn")
    val ratio = if (media.width > 0 && media.height > 0) (media.width.toFloat() / media.height).coerceIn(0.56f, 1.8f) else 1f
    Box(
        Modifier
            .width(maxWidth - 6.dp)
            .aspectRatio(ratio)
            .clip(RoundedCornerShape(15.dp))
            .background(P.colors.muted)
            .then(if (bmp != null) Modifier.pointerInput(media.src) { detectTapGestures(onTap = { onOpen(media.src) }) } else Modifier),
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
        if (m.kind == "video") {
            Box(Modifier.size(52.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
                Icon(app.parley.android.ui.icons.LineIcon("play", "M8 5.5v13l10.5-6.5z"), Color.White, size = 24.dp, filled = true)
            }
        }
    }
}
