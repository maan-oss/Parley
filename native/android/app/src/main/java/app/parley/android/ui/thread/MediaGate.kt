package app.parley.android.ui.thread

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.DeviceMedia
import app.parley.android.data.Fmt
import app.parley.android.data.Photos
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import uniffi.parley_core.MessageRow

/** The files tapped to load while Parley is open: they show from then on, wherever they are. */
private val asked = mutableStateMapOf<String, Boolean>()

/** Whether a message's photo or clip waits for a tap (media-gate.ts useMediaGate), and the tap. */
class Gate(val waits: Boolean, /** Not worked out yet: nothing loads, and nothing is said. */ val asking: Boolean, val stranger: Boolean, private val src: String) {
    fun load(which: String = src) { asked[which] = true; DeviceMedia.wanted(ParleyApp.instance, which) }
}

@Composable
internal fun rememberGate(m: MessageRow, src: String, kind: String, ahead: Boolean = false): Gate {
    val context = LocalContext.current
    val why by produceState<String?>(if (m.mine || asked[src] == true || ParleyApp.instance.repo.cachedPicture(src) != null) null else "asking", src, m.ticks, DeviceMedia.version) {
        value = if (m.ticks == "sending") null else withContext(Dispatchers.IO) { DeviceMedia.waits(context, m, src, kind) }
        // What is played or opened comes ahead when its list lets it, so the tap opens it at once.
        if (value == null && ahead) DeviceMedia.fetchAhead(context, m)
    }
    val waits = why != null && asked[src] != true
    return remember(waits, why, src) { Gate(waits, why == "asking", why == "stranger", src) }
}

@Composable
internal fun LoadDisc(size: Dp) = Box(Modifier.size(size).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) { Icon(Lucide.download, Color.White, size = size * 0.42f, stroke = 1.9f) }

/** Over a photo or clip that waits (messages.tsx): its tiny picture blurred, how big it is, and why when its sender is a stranger. */
@Composable
internal fun BoxScope.TapToLoad(gate: Gate, thumb: String, bytes: Long) {
    if (gate.asking) return
    val tiny = remember(thumb) { if (thumb.isEmpty()) null else Photos.fromDataUrl(thumb) }
    if (tiny != null) Image(remember(tiny) { tiny.asImageBitmap() }, null, Modifier.matchParentSize().blur(14.dp), contentScale = ContentScale.Crop)
    val words = if (bytes > 0) t("media.tapToLoadSize", "size" to Fmt.bytes(bytes)) else t("media.tapToLoad")
    Column(
        Modifier.matchParentSize().semantics { contentDescription = words }.pointerInput(gate) { detectTapGestures(onTap = { gate.load() }) },
        verticalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterVertically), horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        LoadDisc(48.dp)
        val pill = Modifier.clip(CircleShape).background(Color.Black.copy(alpha = 0.45f))
        Box(pill) { Txt(words, P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 15.sp), color = Color.White, weight = FontWeight.Medium, modifier = Modifier.pad()) }
        if (gate.stranger) Box(pill) { Txt(t("media.notContact"), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 15.sp), color = Color.White, weight = FontWeight.Medium, modifier = Modifier.pad()) }
    }
}
private fun Modifier.pad() = this.padding(horizontal = 9.dp, vertical = 3.dp)

/** A voice message or document its list lets load by itself: fetched as its bubble shows. */
@Composable
internal fun FetchAhead(m: MessageRow) {
    val context = LocalContext.current
    LaunchedEffect(m.id, m.ticks == "sending", m.waiting) { DeviceMedia.fetchAhead(context, m) }
}

/** A photo in a list of a chat's media: its tiny picture alone while it waits for a tap in the chat, so a list never fetches what
 *  "Media auto-download" holds back. */
@Composable
internal fun gatedPicture(m: MessageRow, r: uniffi.parley_core.MediaRef, px: Int): android.graphics.Bitmap? {
    val repo = ParleyApp.instance.repo
    val gate = rememberGate(m, r.src, "photos")
    val bmp by produceState(repo.cachedPicture(r.src), r.src, gate.waits) { if (value == null && !gate.waits) value = repo.picture(r.src, px) }
    return bmp ?: remember(r.thumb) { if (r.thumb.isEmpty()) null else Photos.fromDataUrl(r.thumb) }
}
