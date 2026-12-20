package app.parley.android.ui.chats

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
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
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// Plans (plan-sheet.tsx, plan-form.tsx, lib/plans.ts): a plan anyone with its link can open in a browser and answer, without an
// account or an app. The plan and every answer are sealed with a key that is only in the link, after the "#".

private const val HOUR = 3_600_000L
private const val PLAN_TIMES_MAX = 5
private const val PLAN_BRING_MAX = 10
private const val PLAN_ASKS_MAX = 3
private const val PLAN_ASK_CHARS = 80
private const val PLAN_SPOTS_MAX = 500

/**
 * plan-parts.tsx coverStyle: eight illustrated scenes (scripts/plan-covers.mjs draws them into assets/plan-covers), each
 * darker at its foot where the title sits in white, with a shade over that foot too. While a picture is read, its own colour.
 */
private val COVER_GROUNDS = listOf(0xFF4A1D4A, 0xFF0B3C46, 0xFF8F3A13, 0xFF1F4A30, 0xFF141B2E, 0xFF5E1A35, 0xFF1D164F, 0xFF2C1A10)
private val COVERS = COVER_GROUNDS.indices.toList()

internal object PlanCoverArt {
    private val kept = HashMap<Int, androidx.compose.ui.graphics.ImageBitmap?>()
    fun of(i: Int): androidx.compose.ui.graphics.ImageBitmap? = synchronized(kept) {
        kept.getOrPut(i) {
            runCatching { app.parley.android.ParleyApp.instance.assets.open("plan-covers/$i.webp").use { android.graphics.BitmapFactory.decodeStream(it) }.asImageBitmap() }.getOrNull()
        }
    }
}

internal fun Modifier.planCover(cover: Int, photo: androidx.compose.ui.graphics.ImageBitmap? = null): Modifier = this.drawBehind {
    val i = if (cover in COVER_GROUNDS.indices) cover else 0
    drawRect(Color(COVER_GROUNDS[i]))
    (photo ?: PlanCoverArt.of(i))?.let { img ->
        // Cropped to fill, from the middle, as CSS background-size: cover.
        val scale = maxOf(size.width / img.width, size.height / img.height)
        val w = (size.width / scale).toInt().coerceAtMost(img.width)
        val h = (size.height / scale).toInt().coerceAtMost(img.height)
        drawImage(img, srcOffset = androidx.compose.ui.unit.IntOffset((img.width - w) / 2, (img.height - h) / 2), srcSize = androidx.compose.ui.unit.IntSize(w, h), dstSize = androidx.compose.ui.unit.IntSize(size.width.toInt(), size.height.toInt()), filterQuality = androidx.compose.ui.graphics.FilterQuality.Medium)
    }
    drawRect(Brush.verticalGradient(0.4f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.38f)))
}

/** The covers, for a plan's card in a chat (thread/Bubble.kt). */
internal object PlanLook {
    fun Modifier.cover(cover: Int): Modifier = this.planCover(cover)
}

/** "Saturday 14 December" */
internal fun dayWords(at: Long): String = android.icu.text.DateFormat.getInstanceForSkeleton("EEEEdMMMM", Fmt.javaLocale).format(java.util.Date(at))

/** A plan's cover with its line and title, as the form shows it while it's made and the sheet once it is. */
@Composable
private fun PlanCover(cover: Int, line: String, title: String, faint: Boolean) {
    Column(Modifier.fillMaxWidth().height(148.dp).clip(RoundedCornerShape(24.dp)).planCover(cover).padding(16.dp), verticalArrangement = Arrangement.Bottom) {
        val shade = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.28f), Offset(0f, 1f), 24f)
        Txt(line, P.type.footnote.copy(fontSize = 12.5.sp, shadow = shade), color = Color.White.copy(alpha = 0.85f), weight = FontWeight.SemiBold, maxLines = 1)
        Txt(title, P.type.largeTitle.copy(fontSize = 24.sp, lineHeight = 26.4.sp, letterSpacing = (-0.48).sp, shadow = shade), color = Color.White.copy(alpha = if (faint) 0.55f else 1f), weight = FontWeight.Bold, maxLines = 2)
    }
}

/** A glass field of one line, with an icon before it if it has one. */
@Composable
@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
private fun PlanField(value: String, onValue: (String) -> Unit, placeholder: String, max: Int, icon: LineIcon? = null, height: Int = 48, multi: Boolean = false, onDone: (() -> Unit)? = null, flat: Boolean = false) {
    val c = P.colors
    val seen = remember { androidx.compose.foundation.relocation.BringIntoViewRequester() }
    val scope = rememberCoroutineScope()
    val shape = RoundedCornerShape(if (flat) 12.dp else 16.dp)
    Row(
        Modifier.fillMaxWidth().heightIn(min = height.dp).then(if (flat) Modifier.clip(shape).background(c.foreground.copy(alpha = 0.05f)) else Modifier.glass(c, shape)).padding(horizontal = if (flat) 12.dp else 16.dp, vertical = if (multi) 12.dp else 0.dp),
        verticalAlignment = if (multi) Alignment.Top else Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        icon?.let { Icon(it, c.mutedForeground, size = 18.dp, stroke = 1.8f) }
        Box(Modifier.weight(1f), contentAlignment = if (multi) Alignment.TopStart else Alignment.CenterStart) {
            val size = if (flat) 14.5.sp else 15.5.sp
            if (value.isEmpty()) Txt(placeholder, P.type.body.copy(fontSize = size), color = c.mutedForeground, maxLines = 1)
            BasicTextField(
                value, { if (it.length <= max) onValue(it) }, singleLine = !multi,
                textStyle = P.type.body.copy(fontSize = size, lineHeight = if (multi) 21.sp else P.type.body.lineHeight, color = c.foreground), cursorBrush = SolidColor(c.foreground),
                keyboardOptions = KeyboardOptions(imeAction = if (multi) ImeAction.Default else ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = { onDone?.invoke() }),
                // Tapped, the field is brought into the drawer's view once the keys have come up (they shrink the drawer
                // after the tap, so a field low down was left under them).
                modifier = Modifier.fillMaxWidth().semantics { contentDescription = placeholder }.bringIntoViewRequester(seen).onFocusChanged { f ->
                    if (f.isFocused) scope.launch { repeat(3) { kotlinx.coroutines.delay(160); runCatching { seen.bringIntoView() } } }
                },
            )
        }
    }
}

/** plan-parts.tsx Stepper: − the number +. */
@Composable
internal fun Stepper(value: Int, min: Int, max: Int, onChange: (Int) -> Unit) {
    val c = P.colors
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        val key = { icon: LineIcon, label: String, on: Boolean, go: () -> Unit ->
            @Composable { Box(Modifier.size(36.dp).graphicsLayer { alpha = if (on) 1f else 0.35f }.clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)).semantics { contentDescription = label }.press(enabled = on, scaleTo = 0.9f, onClick = go), contentAlignment = Alignment.Center) { Icon(icon, c.foreground, size = 16.dp, stroke = 2.4f) } }
        }
        key(Lucide.minus, t("chats.plan.fewer"), value > min) { onChange(maxOf(min, value - 1)) }()
        Txt(Fmt.number(value), P.type.headline.copy(fontSize = 16.sp), weight = FontWeight.SemiBold, modifier = Modifier.widthIn(min = 40.dp), align = androidx.compose.ui.text.style.TextAlign.Center)
        key(Lucide.plus, t("chats.plan.more"), value < max) { onChange(minOf(max, value + 1)) }()
    }
}

/** A list the plan asks of everyone (things to bring, questions): its title, what's on it, and a field to add one more. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun AddList(icon: LineIcon, title: String, hint: String, items: MutableList<String>, max: Int, chars: Int, chips: Boolean) {
    val c = P.colors
    var item by remember { mutableStateOf("") }
    val add = {
        val words = item.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }.joinToString(" ").take(chars)
        if (words.isNotEmpty() && items.size < max) { items.add(words); item = "" }
    }
    Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Icon(icon, c.mutedForeground, size = 17.dp, stroke = 1.8f)
            Txt(title, P.type.body.copy(fontSize = 15.sp))
        }
        if (items.isNotEmpty()) {
            if (chips) FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                items.forEachIndexed { i, b ->
                    Row(Modifier.height(32.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)).padding(start = 12.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        Txt(b, P.type.subhead.copy(fontSize = 13.5.sp), weight = FontWeight.Medium, maxLines = 1)
                        Box(Modifier.size(24.dp).clip(CircleShape).semantics { contentDescription = t("common.delete") + ": " + b }.press(scaleTo = 0.9f) { items.removeAt(i) }, contentAlignment = Alignment.Center) {
                            Icon(Lucide.x, c.mutedForeground, size = 13.dp, stroke = 2.2f)
                        }
                    }
                }
            } else Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                items.forEachIndexed { i, a ->
                    Row(Modifier.fillMaxWidth().heightIn(min = 40.dp).clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.05f)).padding(start = 12.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                        Txt(a, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), modifier = Modifier.weight(1f).padding(vertical = 8.dp))
                        Box(Modifier.size(32.dp).clip(CircleShape).press(scaleTo = 0.9f) { items.removeAt(i) }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 14.dp, stroke = 2.2f) }
                    }
                }
            }
        }
        if (items.size < max) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Box(Modifier.weight(1f)) { PlanField(item, { item = it }, hint, chars, height = 40, onDone = add, flat = true) }
            Box(Modifier.size(40.dp).graphicsLayer { alpha = if (item.isNotBlank()) 1f else 0.4f }.clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.07f)).semantics { contentDescription = hint }.press(enabled = item.isNotBlank(), scaleTo = 0.95f, onClick = add), contentAlignment = Alignment.Center) {
                Icon(Lucide.plus, c.foreground, size = 18.dp, stroke = 2f)
            }
        }
    }
}

/** Links for everyone going (a playlist, tickets, a registry): each with what it is, up to four. */
@Composable
private fun LinksCard(d: PlanDraft) {
    val c = P.colors
    var url by remember { mutableStateOf("") }
    var label by remember { mutableStateOf("") }
    val add = {
        planLinkOf(url)?.let { u ->
            if (d.links.size < PLAN_LINKS_MAX) { d.links.add(u to label.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }.joinToString(" ").take(60)); url = ""; label = "" }
        }
        Unit
    }
    Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Icon(Lucide.link2, c.mutedForeground, size = 17.dp, stroke = 1.8f)
            Txt(t("chats.plan.links"), P.type.body.copy(fontSize = 15.sp))
        }
        d.links.forEachIndexed { i, (u, l) ->
            Row(Modifier.fillMaxWidth().heightIn(min = 40.dp).clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.05f)).padding(start = 12.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Row(Modifier.weight(1f).padding(vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Txt(l.ifBlank { planLinkHost(u) }, P.type.body.copy(fontSize = 14.5.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                    if (l.isNotBlank()) Txt(planLinkHost(u), P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground, maxLines = 1)
                }
                Box(Modifier.size(32.dp).clip(CircleShape).semantics { contentDescription = t("common.delete") }.press(scaleTo = 0.9f) { d.links.removeAt(i) }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 14.dp, stroke = 2.2f) }
            }
        }
        if (d.links.size < PLAN_LINKS_MAX) {
            PlanField(url, { url = it }, t("chats.plan.linkUrl"), 600, height = 40, onDone = add, flat = true)
            AnimatedVisibility(url.isNotBlank(), enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.weight(1f)) { PlanField(label, { label = it }, t("chats.plan.linkLabel"), 60, height = 40, onDone = add, flat = true) }
                    val ok = planLinkOf(url) != null
                    Box(Modifier.size(40.dp).graphicsLayer { alpha = if (ok) 1f else 0.4f }.clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.07f)).semantics { contentDescription = t("chats.plan.addLink") }.press(enabled = ok, scaleTo = 0.95f, onClick = add), contentAlignment = Alignment.Center) {
                        Icon(Lucide.plus, c.foreground, size = 18.dp, stroke = 2f)
                    }
                }
            }
        }
    }
}

/** A switch row inside a glass card (the plan's who's-coming settings). */
@Composable
private fun SwitchLine(icon: LineIcon, title: String, on: Boolean, onChange: (Boolean) -> Unit) {
    Row(Modifier.fillMaxWidth().heightIn(min = 52.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Icon(icon, P.colors.mutedForeground, size = 17.dp, stroke = 1.8f)
        Txt(title, P.type.body.copy(fontSize = 15.sp), modifier = Modifier.weight(1f))
        Box(Modifier.semantics { contentDescription = title }.press(scaleTo = 0.96f) { onChange(!on) }) { app.parley.android.ui.settings.Toggle(on) }
    }
}

/** What the form holds while a plan is made, kept outside it so the sheet's foot (Create plan) reads it too. */
/** The styles a plan's name can be set in (plan-parts.tsx PLAN_FONT_CLASS): the app's own, an elegant serif, heavy, typewriter. */
internal fun planTitleStyle(font: Int, base: androidx.compose.ui.text.TextStyle): androidx.compose.ui.text.TextStyle = when (font) {
    1 -> base.copy(fontFamily = androidx.compose.ui.text.font.FontFamily.Serif, fontWeight = FontWeight.Medium, letterSpacing = base.letterSpacing * 0.4f)
    2 -> base.copy(fontWeight = FontWeight.Black, letterSpacing = base.letterSpacing * 1.2f)
    3 -> base.copy(fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace, fontWeight = FontWeight.SemiBold, letterSpacing = base.letterSpacing * 1.6f)
    else -> base.copy(fontWeight = FontWeight.Bold)
}
internal const val PLAN_FONTS = 4
internal const val PLAN_LINKS_MAX = 4

/** A link as typed, made whole ("open.spotify.com/…" is https://open.spotify.com/…); null when it isn't one. */
internal fun planLinkOf(typed: String): String? {
    val raw = typed.trim()
    if (raw.isEmpty() || raw.any { it.isWhitespace() }) return null
    val url = if (Regex("^https?://", RegexOption.IGNORE_CASE).containsMatchIn(raw)) raw.replaceFirst(Regex("^http:", RegexOption.IGNORE_CASE), "https:") else "https://$raw"
    val host = runCatching { java.net.URI(url).host }.getOrNull() ?: return null
    return if (host.contains('.')) url else null
}
internal fun planLinkHost(url: String): String = runCatching { java.net.URI(url).host?.removePrefix("www.") }.getOrNull() ?: url

/**
 * A plan's own photos as its page shows them (plan-photos.tsx): sealed with the plan's key before they go, and opened with it.
 * Its maker's photo for the background is one of them (PlanBody.photo).
 */
internal object PlanPhotos {
    class Pick(val full: ByteArray, val thumb: ByteArray)

    /** The photo and its small copy, as plan-photos.tsx prepare makes them: 2048 across at most, and 360 for the small one. */
    suspend fun prepare(context: android.content.Context, uri: android.net.Uri): Pick? = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) {
        runCatching {
            val src = android.graphics.ImageDecoder.createSource(context.contentResolver, uri)
            val big = android.graphics.ImageDecoder.decodeBitmap(src) { dec, info, _ ->
                val side = maxOf(info.size.width, info.size.height)
                if (side > 2048) { val k = 2048f / side; dec.setTargetSize((info.size.width * k).toInt().coerceAtLeast(1), (info.size.height * k).toInt().coerceAtLeast(1)) }
                dec.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
            }
            fun jpeg(b: android.graphics.Bitmap, q: Int) = java.io.ByteArrayOutputStream().also { b.compress(android.graphics.Bitmap.CompressFormat.JPEG, q, it) }.toByteArray()
            fun scaled(b: android.graphics.Bitmap, edge: Int): android.graphics.Bitmap {
                val side = maxOf(b.width, b.height)
                if (side <= edge) return b
                val k = edge.toFloat() / side
                return android.graphics.Bitmap.createScaledBitmap(b, (b.width * k).toInt().coerceAtLeast(1), (b.height * k).toInt().coerceAtLeast(1), true)
            }
            var full = jpeg(big, 86)
            if (full.size > 4_000_000 - 64) full = jpeg(scaled(big, 1600), 78)
            var thumb = jpeg(scaled(big, 360), 72)
            if (thumb.size > 200_000 - 64) thumb = jpeg(scaled(big, 240), 60)
            Pick(full, thumb)
        }.getOrNull()
    }

    fun bitmapOf(bytes: ByteArray): androidx.compose.ui.graphics.ImageBitmap? =
        runCatching { android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap() }.getOrNull()

    private val kept = object : LinkedHashMap<String, androidx.compose.ui.graphics.ImageBitmap>(8, 0.75f, true) {
        override fun removeEldestEntry(eldest: MutableMap.MutableEntry<String, androidx.compose.ui.graphics.ImageBitmap>?) = size > 6
    }

    /** A plan's photo, opened: the small copy first, then the photo itself; null until then, or when there is none. */
    @Composable
    fun remember(id: String, key: String?, photoId: String?): androidx.compose.ui.graphics.ImageBitmap? {
        val name = if (photoId.isNullOrEmpty() || key.isNullOrEmpty()) null else "$id/$photoId"
        val shown = androidx.compose.runtime.produceState(name?.let { synchronized(kept) { kept[it] } }, name) {
            if (name == null) { value = null; return@produceState }
            if (value != null) return@produceState
            val engine = app.parley.android.ParleyApp.instance.repo.engine
            for (small in listOf(true, false)) {
                val bytes = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { engine.planPhoto(id, key!!, photoId!!, small) }.getOrNull() }
                val img = bytes?.takeIf { it.isNotEmpty() }?.let { kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { bitmapOf(it) } } ?: continue
                value = img
                if (!small) synchronized(kept) { kept[name] = img }
            }
        }
        return shown.value
    }

    /** A photo picked here sent to the plan, sealed with its key: its id, or null when it didn't go. */
    suspend fun send(id: String, key: String, pick: Pick): String? = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
        runCatching { JSONObject(app.parley.android.ParleyApp.instance.repo.engine.planPhotoAdd(id, key, pick.full, pick.thumb)).optString("id").takeIf { it.isNotEmpty() } }.getOrNull()
    }
}

internal class PlanDraft {
    val opened = System.currentTimeMillis()
    var title by mutableStateOf("")
    var details by mutableStateOf("")
    var place by mutableStateOf("")
    var cover by mutableIntStateOf(((opened / 1000) % COVERS.size).toInt())
    val times = mutableStateListOf(((opened + HOUR / 2 + HOUR - 1) / HOUR) * HOUR)
    val bring = mutableStateListOf<String>()
    val asks = mutableStateListOf<String>()
    var party by mutableStateOf(true)
    var spots by mutableStateOf<Int?>(null)
    /** The style its name is set in (lib/plans.ts PlanBody.font), and its links: (address, what it is). */
    var font by mutableIntStateOf(0)
    val links = mutableStateListOf<Pair<String, String>>()
    /** Its own photo for the background: the one it has (by id), or one picked here waiting to go, and either as drawn. */
    var photoId by mutableStateOf<String?>(null)
    var photoNew by mutableStateOf<PlanPhotos.Pick?>(null)
    var photo by mutableStateOf<androidx.compose.ui.graphics.ImageBitmap?>(null)
    var readying by mutableStateOf(false)
    var busy by mutableStateOf(false)
    var failed by mutableStateOf(false)
    var made by mutableStateOf<Any?>(null)
    /** Editing a plan already made: times already past may stay. */
    var editing = false
    val past get() = !editing && times.any { it < opened }
    val valid get() = title.isNotBlank() && !past && !busy && !readying
    val line get() = if (times.size > 1) t("chats.plan.finding") else (times.firstOrNull() ?: opened).let { dayWords(it) + " · " + Fmt.clock(it) }
}

/** New plan, from New chat: the form, then the plan's link to pass on. A copy of the link goes into the chat with yourself. */
object PlanSheet {
    internal data class Made(val id: String, val key: String, val link: String, val title: String, val cover: Int, val line: String)

    fun open(nav: Navigator) = PlanComposer.open(nav)

    /** The drawer this used to be, kept for nothing but its parts (Foot, MadeView) that the composer shares. */
    @Suppress("unused")
    private fun openAsDrawer(nav: Navigator) {
        val d = PlanDraft()
        var spec: app.parley.android.ui.components.SheetSpec? = null
        spec = app.parley.android.ui.components.SheetSpec(t("chats.menu.newPlan"), footer = { _ -> if (d.made == null) Foot(d) }) { close ->
            // Made, the drawer's own name says so (plan-sheet.tsx): "Your plan is ready" in place of New plan.
            androidx.compose.runtime.LaunchedEffect(d.made) { if (d.made != null) spec?.title = t("chats.plan.ready") }
            AnimatedContent(d.made as Made?, transitionSpec = { (fadeIn(tween(260)) + slideInVertically(androidx.compose.animation.core.spring(dampingRatio = 0.86f, stiffness = 380f)) { 14 * it / 100 }).togetherWith(fadeOut(tween(140))) }, label = "plan") { m ->
                if (m == null) Form(d) else MadeView(m, nav, close)
            }
        }
        Sheets.show(spec)
    }

    /** Its maker's Edit (plan-view.tsx): the same form, filled in with the plan, and Save. A time moved is told to everyone
     * who asked to hear. */
    fun edit(id: String, key: String, plan: JSONObject, onSaved: () -> Unit) = PlanComposer.edit(id, key, plan, onSaved)

    @Suppress("unused")
    private fun editAsDrawer(id: String, key: String, plan: JSONObject, onSaved: () -> Unit) {
        val d = PlanDraft()
        d.title = plan.optString("title")
        d.details = plan.optString("details")
        d.place = plan.optString("place")
        d.cover = plan.optInt("cover")
        d.party = plan.optBoolean("party")
        d.spots = if (plan.has("spots") && !plan.isNull("spots")) plan.optInt("spots") else null
        val times = plan.optJSONArray("times")
        d.times.clear()
        for (i in 0 until (times?.length() ?: 0)) d.times.add(times!!.getJSONObject(i).optLong("start"))
        plan.optJSONArray("bring")?.let { a -> for (i in 0 until a.length()) d.bring.add(a.optString(i)) }
        plan.optJSONArray("asks")?.let { a -> for (i in 0 until a.length()) d.asks.add(a.optString(i)) }
        d.editing = true
        Sheets.show(t("chats.plan.edit"), footer = { close ->
            val repo = ParleyApp.instance.repo
            val scope = rememberCoroutineScope()
            Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (d.failed) Txt(t("chats.plan.failed"), P.type.footnote.copy(fontSize = 12.5.sp), color = P.colors.danger, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth())
                Button(t("common.save"), Modifier.fillMaxWidth(), enabled = d.title.isNotBlank() && !d.busy, busy = d.busy) {
                    d.busy = true; d.failed = false
                    val next = JSONObject(plan.toString()).put("title", d.title.trim()).put("cover", d.cover).put("place", d.place.trim()).put("details", d.details.trim())
                        .put("bring", JSONArray(d.bring.toList())).put("asks", JSONArray(d.asks.toList())).put("party", d.party)
                    if (d.place.isBlank()) next.remove("place")
                    if (d.details.isBlank()) next.remove("details")
                    if (d.spots != null) next.put("spots", d.spots) else next.remove("spots")
                    // The times as now set; those kept keep their ends, and a time picked stays picked while it's still there.
                    val old = (0 until (times?.length() ?: 0)).map { times!!.getJSONObject(it) }
                    next.put("times", JSONArray(d.times.map { at -> old.firstOrNull { it.optLong("start") == at } ?: JSONObject().put("start", at) }))
                    val wasFixed = if (plan.isNull("fixed")) -1 else plan.optInt("fixed", -1)
                    val keptAt = old.getOrNull(wasFixed)?.optLong("start")
                    next.put("fixed", when { d.times.size == 1 -> 0; keptAt != null && keptAt in d.times -> d.times.indexOf(keptAt); else -> JSONObject.NULL })
                    val nowAt = if (next.isNull("fixed")) null else d.times.getOrNull(next.optInt("fixed"))
                    val moved = nowAt != null && nowAt != keptAt
                    scope.launch {
                        val res = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                            runCatching { JSONObject(repo.engine.planChange(id, key, next.toString(), if (moved) next.optString("title") else "", if (moved) t("chats.plan.noteTime", "when" to dayWords(nowAt!!) + " · " + Fmt.clock(nowAt)) else "")) }.getOrNull()
                        }
                        d.busy = false
                        if (res?.optBoolean("ok") == true) { close(); onSaved() } else d.failed = true
                    }
                }
            }
        }) { _ -> Form(d) }
    }

    /** The sheet's foot: what is wrong, if anything, and Create plan. */
    @Composable
    private fun Foot(d: PlanDraft) {
        val c = P.colors
        val repo = ParleyApp.instance.repo
        val scope = rememberCoroutineScope()
        Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (d.past || d.failed) Txt(if (d.failed) t("chats.plan.failed") else t("thread.event.past"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.danger, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth())
            Button(t("chats.plan.create"), Modifier.fillMaxWidth(), enabled = d.valid, busy = d.busy) {
                d.busy = true; d.failed = false
                val plan = JSONObject().put("v", 1).put("title", d.title.trim())
                if (d.details.isNotBlank()) plan.put("details", d.details.trim())
                if (d.place.isNotBlank()) plan.put("place", d.place.trim())
                plan.put("tz", java.util.TimeZone.getDefault().id)
                plan.put("times", JSONArray(d.times.map { JSONObject().put("start", it) }))
                plan.put("fixed", if (d.times.size == 1) 0 else JSONObject.NULL)
                plan.put("bring", JSONArray(d.bring.toList()))
                plan.put("cover", d.cover)
                if (d.party) plan.put("party", true)
                d.spots?.let { plan.put("spots", it) }
                if (d.asks.isNotEmpty()) plan.put("asks", JSONArray(d.asks.toList()))
                plan.put("currency", runCatching { java.util.Currency.getInstance(java.util.Locale.getDefault()).currencyCode }.getOrDefault("AUD"))
                val line = d.line
                scope.launch {
                    val out = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                        runCatching { JSONObject(repo.engine.makePlan(plan.toString(), repo.me.value?.name ?: "")) }.getOrNull()
                    }
                    d.busy = false
                    if (out == null) { d.failed = true; return@launch }
                    val link = out.optString("link")
                    // A copy goes into the chat with yourself, so it can be found again.
                    repo.me.value?.id?.let { me ->
                        kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                            runCatching {
                                val self = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == me }?.id ?: repo.openDirect(me)
                                self?.let { repo.send(it, link, null) }
                            }
                        }
                    }
                    d.made = Made(out.optString("id"), out.optString("key"), link, d.title.trim(), d.cover, line)
                }
            }
        }
    }

    @Composable
    private fun Form(d: PlanDraft) {
        val c = P.colors
        val opened = d.opened
        val times = d.times
        val first = times.firstOrNull() ?: opened
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            PlanCover(d.cover, d.line, d.title.trim().ifEmpty { t("chats.plan.name") }, faint = d.title.isBlank())
            // The covers as little pictures in a row to slide through (Apple Invites' backgrounds), the chosen one ringed.
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 4.dp, bottom = 6.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                COVERS.indices.forEach { i ->
                    val on = d.cover == i
                    val k by animateFloatAsState(if (on) 1.04f else 1f, label = "swatch")
                    val ring = c.foreground
                    val tile = RoundedCornerShape(12.dp)
                    Box(
                        Modifier.padding(4.dp).width(68.dp).height(44.dp).graphicsLayer { scaleX = k; scaleY = k }
                            .drawBehind { if (on) drawRoundRect(ring, topLeft = Offset(-3.5.dp.toPx(), -3.5.dp.toPx()), size = androidx.compose.ui.geometry.Size(size.width + 7.dp.toPx(), size.height + 7.dp.toPx()), cornerRadius = androidx.compose.ui.geometry.CornerRadius(15.5.dp.toPx()), style = androidx.compose.ui.graphics.drawscope.Stroke(2.dp.toPx())) }
                            .clip(tile).planCover(i).border(1.dp, Color.White.copy(alpha = 0.14f), tile)
                            .semantics { contentDescription = t("chats.plan.cover") + " " + Fmt.number(i + 1) }.press(scaleTo = 0.92f) { d.cover = i },
                    )
                }
            }
            // Its name, where and what it's about as the app's own fields: the name of each rises into the outline when typed in.
            app.parley.android.ui.auth.FloatField(d.title, { if (it.length <= 120) d.title = it }, t("chats.plan.name"), capitalize = true)
            times.forEachIndexed { i, at ->
                Box(Modifier.padding(top = 6.dp)) {
                    app.parley.android.ui.updates.DateTimeCard(at, minOf(opened, at), opened + 365L * 24 * HOUR) { v -> times[i] = v }
                    if (times.size > 1) Box(
                        Modifier.align(Alignment.TopEnd).offset(x = 6.dp, y = (-6).dp).size(24.dp).clip(CircleShape).background(c.foreground)
                            .semantics { contentDescription = t("common.delete") }.press(scaleTo = 0.9f) { times.removeAt(i) },
                        contentAlignment = Alignment.Center,
                    ) { Icon(Lucide.x, c.background, size = 13.dp, stroke = 2.6f) }
                }
            }
            AnimatedVisibility(times.size < PLAN_TIMES_MAX, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
                Row(Modifier.height(44.dp).clip(CircleShape).press(scaleTo = 0.97f) { if (times.size < PLAN_TIMES_MAX) times.add((times.lastOrNull() ?: first) + 24 * HOUR) }.padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Lucide.calendarPlus, c.foreground.copy(alpha = 0.85f), size = 17.dp, stroke = 1.9f)
                    Txt(t("chats.plan.addTime"), P.type.body.copy(fontSize = 14.5.sp), color = c.foreground.copy(alpha = 0.85f), weight = FontWeight.Medium)
                }
            }
            app.parley.android.ui.auth.FloatField(d.place, { if (it.length <= 160) d.place = it }, t("thread.event.place"), capitalize = true)
            app.parley.android.ui.auth.FloatField(d.details, { if (it.length <= 600) d.details = it }, t("thread.event.details"), lines = 3, capitalize = true)
            AddList(Lucide.shoppingBasket, t("chats.plan.bring"), t("chats.plan.bringItem"), d.bring, PLAN_BRING_MAX, 60, chips = true)
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(horizontal = 16.dp, vertical = 4.dp)) {
                SwitchLine(Lucide.usersRound, t("chats.plan.party"), d.party) { d.party = it }
                Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                SwitchLine(Lucide.ticket, t("chats.plan.spots"), d.spots != null) { d.spots = if (it) 10 else null }
                AnimatedVisibility(d.spots != null, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
                    Row(Modifier.fillMaxWidth().padding(bottom = 12.dp), horizontalArrangement = Arrangement.End) { Stepper(d.spots ?: 10, 2, PLAN_SPOTS_MAX) { d.spots = it } }
                }
            }
            AddList(Lucide.messageCircleQuestion, t("chats.plan.ask"), t("chats.plan.askHint"), d.asks, PLAN_ASKS_MAX, PLAN_ASK_CHARS, chips = false)
        }
    }

    @Composable
    internal fun MadeView(m: Made, nav: Navigator, close: () -> Unit) {
        val c = P.colors
        val context = androidx.compose.ui.platform.LocalContext.current
        var copied by remember { mutableStateOf(false) }
        val scope = rememberCoroutineScope()
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            // The cover lands with a little spring, as the plan is made.
            val pop = remember { androidx.compose.animation.core.Animatable(0.94f) }
            androidx.compose.runtime.LaunchedEffect(Unit) { pop.animateTo(1f, androidx.compose.animation.core.spring(dampingRatio = 0.6f, stiffness = 320f)) }
            Box(Modifier.graphicsLayer { scaleX = pop.value; scaleY = pop.value }) { PlanCover(m.cover, m.line, m.title, faint = false) }
            Row(Modifier.fillMaxWidth().height(48.dp).glass(c, RoundedCornerShape(16.dp)).padding(start = 16.dp, end = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Txt(m.link, P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.weight(1f))
                Row(
                    Modifier.height(36.dp).clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.07f)).press(scaleTo = 0.96f) {
                        val cm = context.getSystemService(android.content.ClipboardManager::class.java)
                        cm?.setPrimaryClip(android.content.ClipData.newPlainText("plan", m.link))
                        copied = true
                        scope.launch { kotlinx.coroutines.delay(1800); copied = false }
                    }.padding(horizontal = 12.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(if (copied) Lucide.check else Lucide.copy, c.foreground, size = 15.dp, stroke = if (copied) 2.4f else 2f)
                    Txt(if (copied) t("common.copied") else t("chats.plan.copyLink"), P.type.subhead.copy(fontSize = 13.5.sp), weight = FontWeight.SemiBold)
                }
            }
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(t("chats.plan.shareLink"), Modifier.fillMaxWidth(), icon = Lucide.share2) {
                    val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_SUBJECT, m.title).putExtra(android.content.Intent.EXTRA_TEXT, m.link)
                    context.startActivity(android.content.Intent.createChooser(send, null))
                }
                Button(t("chats.plan.sendInChat"), Modifier.fillMaxWidth(), ButtonKind.Glass, icon = Lucide.messageCircle) { chatPicker(t("chats.plan.sendInChat")) { chat -> ParleyApp.instance.repo.send(chat.id, m.link, null); Toasts.show(t("calls.link.sentTo", "name" to chat.name)); close() } }
                Button(t("chats.plan.open"), Modifier.fillMaxWidth(), ButtonKind.Glass, icon = Lucide.externalLink) {
                    PlanOverlay.show(m.id, m.key, null)
                    close()
                }
            }
        }
    }
}

/** pickers.tsx ForwardSheet, for one chat: the chats, newest first, found by name; a tap picks one. */
internal fun chatPicker(title: String, onPick: (uniffi.parley_core.ChatRow) -> Unit) {
    Sheets.show(title) { close ->
        val c = P.colors
        val repo = ParleyApp.instance.repo
        var q by remember { mutableStateOf("") }
        val chats = repo.chats.value.filter { !it.archived && !it.exited && !it.blocked }.sortedByDescending { it.lastAt }
        val shown = chats.filter { q.isBlank() || it.name.lowercase().contains(q.trim().lowercase()) }.take(60)
        Column(Modifier.fillMaxWidth().padding(bottom = 16.dp)) {
            app.parley.android.ui.components.SearchField(q, { q = it }, t("common.search"), Modifier.padding(start = 20.dp, end = 20.dp, bottom = 8.dp))
            shown.forEach { chat ->
                Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { close(); onPick(chat) }.padding(horizontal = 20.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    app.parley.android.ui.components.Avatar(chat.name, chat.hue, chat.photo, 44.dp)
                    Txt(chat.name, P.type.bodyMedium.copy(fontSize = 15.5.sp), maxLines = 1, modifier = Modifier.weight(1f))
                }
            }
        }
    }
}


/**
 * Making or changing a plan, as Apple Invites builds an invitation: the whole screen is the invitation being made. The cover
 * fills the top, and its name is typed straight onto it, large and in the middle, with the time under it as guests will see it;
 * Background changes the picture. Under it, on dark frosted glass over the same picture blurred, the details as plain rows:
 * when, where, a note, then what guests can bring, how many can come and what they're asked. Cancel and Create sit at the top,
 * so nothing rides up on the keyboard. Made, the same screen turns into the invitation ready to send.
 */
object PlanComposer {
    private class Session(val d: PlanDraft, val nav: Navigator?, val id: String? = null, val key: String? = null, val plan: JSONObject? = null, val onSaved: (() -> Unit)? = null)
    private var current by mutableStateOf<Session?>(null)
    private var leaving by mutableStateOf(false)

    fun open(nav: Navigator) { leaving = false; current = Session(PlanDraft(), nav) }

    fun edit(id: String, key: String, plan: JSONObject, onSaved: () -> Unit) {
        val d = PlanDraft()
        d.title = plan.optString("title")
        d.details = plan.optString("details")
        d.place = plan.optString("place")
        d.cover = plan.optInt("cover")
        d.party = plan.optBoolean("party")
        d.spots = if (plan.has("spots") && !plan.isNull("spots")) plan.optInt("spots") else null
        val times = plan.optJSONArray("times")
        d.times.clear()
        for (i in 0 until (times?.length() ?: 0)) d.times.add(times!!.getJSONObject(i).optLong("start"))
        plan.optJSONArray("bring")?.let { a -> for (i in 0 until a.length()) d.bring.add(a.optString(i)) }
        plan.optJSONArray("asks")?.let { a -> for (i in 0 until a.length()) d.asks.add(a.optString(i)) }
        d.font = plan.optInt("font").coerceIn(0, PLAN_FONTS - 1)
        plan.optJSONArray("links")?.let { a -> for (i in 0 until a.length()) a.optJSONObject(i)?.let { l -> d.links.add(l.optString("url") to l.optString("label")) } }
        d.photoId = plan.optString("photo").takeIf { it.isNotEmpty() }
        d.editing = true
        leaving = false
        current = Session(d, null, id, key, plan, onSaved)
    }

    private fun close() { leaving = true }

    /** Gone at once, with no way out drawn (a test starting afresh). */
    fun dismiss() { current = null; leaving = false }

    private fun create(d: PlanDraft, scope: kotlinx.coroutines.CoroutineScope) {
        val repo = ParleyApp.instance.repo
        d.busy = true; d.failed = false
        val plan = JSONObject().put("v", 1).put("title", d.title.trim())
        if (d.details.isNotBlank()) plan.put("details", d.details.trim())
        if (d.place.isNotBlank()) plan.put("place", d.place.trim())
        plan.put("tz", java.util.TimeZone.getDefault().id)
        plan.put("times", JSONArray(d.times.map { JSONObject().put("start", it) }))
        plan.put("fixed", if (d.times.size == 1) 0 else JSONObject.NULL)
        plan.put("bring", JSONArray(d.bring.toList()))
        plan.put("cover", d.cover)
        if (d.party) plan.put("party", true)
        d.spots?.let { plan.put("spots", it) }
        if (d.asks.isNotEmpty()) plan.put("asks", JSONArray(d.asks.toList()))
        putLooks(plan, d)
        plan.put("currency", runCatching { java.util.Currency.getInstance(java.util.Locale.getDefault()).currencyCode }.getOrDefault("AUD"))
        val line = d.line
        scope.launch {
            val out = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { JSONObject(repo.engine.makePlan(plan.toString(), repo.me.value?.name ?: "")) }.getOrNull() }
            if (out == null) { d.busy = false; d.failed = true; return@launch }
            // Its own photo goes once the plan is there (a photo belongs to a plan), and the plan then names it.
            d.photoNew?.let { pick ->
                val id = out.optString("id"); val key = out.optString("key")
                PlanPhotos.send(id, key, pick)?.let { photoId ->
                    plan.put("photo", photoId)
                    kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.planChange(id, key, plan.toString(), "", "") } }
                }
            }
            d.busy = false
            val link = out.optString("link")
            // A copy goes into the chat with yourself, so it can be found again.
            repo.me.value?.id?.let { me ->
                kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                    runCatching {
                        val self = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == me }?.id ?: repo.openDirect(me)
                        self?.let { repo.send(it, link, null) }
                    }
                }
            }
            d.made = PlanSheet.Made(out.optString("id"), out.optString("key"), link, d.title.trim(), d.cover, line)
        }
    }

    /** The name's style and the links, as the plan keeps them (lib/plans.ts planFrom). */
    private fun putLooks(plan: JSONObject, d: PlanDraft) {
        if (d.font > 0) plan.put("font", d.font) else plan.remove("font")
        if (d.links.isNotEmpty()) plan.put("links", JSONArray(d.links.map { (url, label) -> JSONObject().put("url", url).apply { if (label.isNotBlank()) put("label", label) } })) else plan.remove("links")
    }

    private fun save(s: Session, scope: kotlinx.coroutines.CoroutineScope) {
        val d = s.d
        val plan = s.plan ?: return
        val repo = ParleyApp.instance.repo
        val times = plan.optJSONArray("times")
        d.busy = true; d.failed = false
        val next = JSONObject(plan.toString()).put("title", d.title.trim()).put("cover", d.cover).put("place", d.place.trim()).put("details", d.details.trim())
            .put("bring", JSONArray(d.bring.toList())).put("asks", JSONArray(d.asks.toList())).put("party", d.party)
        if (d.place.isBlank()) next.remove("place")
        if (d.details.isBlank()) next.remove("details")
        if (d.spots != null) next.put("spots", d.spots) else next.remove("spots")
        val old = (0 until (times?.length() ?: 0)).map { times!!.getJSONObject(it) }
        next.put("times", JSONArray(d.times.map { at -> old.firstOrNull { it.optLong("start") == at } ?: JSONObject().put("start", at) }))
        val wasFixed = if (plan.isNull("fixed")) -1 else plan.optInt("fixed", -1)
        val keptAt = old.getOrNull(wasFixed)?.optLong("start")
        next.put("fixed", when { d.times.size == 1 -> 0; keptAt != null && keptAt in d.times -> d.times.indexOf(keptAt); else -> JSONObject.NULL })
        val nowAt = if (next.isNull("fixed")) null else d.times.getOrNull(next.optInt("fixed"))
        val moved = nowAt != null && nowAt != keptAt
        putLooks(next, d)
        val hadPhoto = plan.optString("photo").takeIf { it.isNotEmpty() }
        scope.launch {
            // A new photo goes first; the one it replaces (or one given up for a cover) comes off once the plan is saved.
            val pick = d.photoNew
            if (pick != null) {
                val photoId = PlanPhotos.send(s.id!!, s.key!!, pick)
                if (photoId == null) { d.busy = false; d.failed = true; return@launch }
                next.put("photo", photoId)
            } else if (d.photoId != null) next.put("photo", d.photoId) else next.remove("photo")
            val res = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                runCatching { JSONObject(repo.engine.planChange(s.id!!, s.key!!, next.toString(), if (moved) next.optString("title") else "", if (moved) t("chats.plan.noteTime", "when" to dayWords(nowAt!!) + " · " + Fmt.clock(nowAt)) else "")) }.getOrNull()
            }
            d.busy = false
            if (res?.optBoolean("ok") == true) {
                if (hadPhoto != null && hadPhoto != next.optString("photo")) kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.planPhotoRemove(s.id!!, hadPhoto) } }
                close(); s.onSaved?.invoke()
            } else d.failed = true
        }
    }

    /** The backgrounds to choose from, as Apple Invites lays them out: a photo of your own first (from the camera or your
     * photos), then the illustrated covers, two to a row, the chosen one ringed. */
    private fun pickBackground(d: PlanDraft, onCamera: () -> Unit, onPhotos: () -> Unit) {
        app.parley.android.ui.components.Sheets.show(t("chats.plan.background")) { closeSheet ->
            val c = P.colors
            Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    listOf(Triple(Lucide.camera, t("media.photo.take"), onCamera), Triple(Lucide.imagePlus, t("media.photo.gallery"), onPhotos)).forEach { (icon, label, go) ->
                        Column(
                            Modifier.weight(1f).height(86.dp).clip(RoundedCornerShape(18.dp)).background(c.foreground.copy(alpha = 0.07f))
                                .press(scaleTo = 0.97f) { closeSheet(); go() }.padding(12.dp),
                            verticalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Icon(icon, c.foreground, size = 22.dp, stroke = 1.8f)
                            Txt(label, P.type.subhead.copy(fontSize = 14.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
                        }
                    }
                }
                val ownOn = d.photo != null
                COVERS.indices.chunked(2).forEach { pair ->
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        pair.forEach { i ->
                            val on = !ownOn && d.cover == i
                            val tile = RoundedCornerShape(18.dp)
                            Box(
                                Modifier.weight(1f).aspectRatio(1.5f)
                                    .drawBehind { if (on) drawRoundRect(c.foreground, topLeft = Offset(-4.dp.toPx(), -4.dp.toPx()), size = androidx.compose.ui.geometry.Size(size.width + 8.dp.toPx(), size.height + 8.dp.toPx()), cornerRadius = androidx.compose.ui.geometry.CornerRadius(22.dp.toPx()), style = androidx.compose.ui.graphics.drawscope.Stroke(2.5.dp.toPx())) }
                                    .clip(tile).planCover(i).press(scaleTo = 0.97f) {
                                        d.cover = i; d.photo = null; d.photoNew = null; d.photoId = null
                                        closeSheet()
                                    }
                                    .semantics { contentDescription = t("chats.plan.cover") + " " + Fmt.number(i + 1) },
                            )
                        }
                    }
                }
            }
        }
    }

    @Composable
    fun Host() {
        val s = current ?: return
        val base = P.colors
        val shown = remember(s) { androidx.compose.animation.core.Animatable(0f) }
        LaunchedEffect(s, leaving) {
            if (!leaving) shown.animateTo(1f, androidx.compose.animation.core.spring(dampingRatio = 0.9f, stiffness = 320f))
            else { shown.animateTo(0f, tween(240)); current = null; leaving = false }
        }
        androidx.activity.compose.BackHandler { close() }
        androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.theme.LocalPalette provides invitePalette(base)) {
            Box(
                Modifier.fillMaxSize().graphicsLayer { alpha = shown.value.coerceIn(0f, 1f); translationY = (1f - shown.value) * 60.dp.toPx() }
                    .planBackdrop(s.d.cover, s.d.photo).pointerInput(Unit) { detectTapGestures { } },
            ) {
                val m = s.d.made as PlanSheet.Made?
                AnimatedContent(m, transitionSpec = { fadeIn(tween(260)).togetherWith(fadeOut(tween(160))) }, label = "composer") { made ->
                    if (made == null) Editor(s) else Ready(made, s.nav)
                }
            }
        }
    }

    @Composable
    private fun Editor(s: Session) {
        val d = s.d
        val c = P.colors
        val scope = rememberCoroutineScope()
        val top = androidx.compose.foundation.layout.WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
        val opened = d.opened
        val first = d.times.firstOrNull() ?: opened
        val context = androidx.compose.ui.platform.LocalContext.current
        // The plan's own photo as it has it, opened, while no other has been picked here.
        val kept = PlanPhotos.remember(s.id ?: "", s.key, if (d.photoNew == null) d.photoId else null)
        LaunchedEffect(kept) { if (kept != null && d.photoNew == null && d.photoId != null) d.photo = kept }
        val use = { uri: android.net.Uri ->
            d.readying = true
            scope.launch {
                val pick = PlanPhotos.prepare(context, uri)
                if (pick != null) { d.photoNew = pick; d.photo = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { PlanPhotos.bitmapOf(pick.full) } } else d.failed = true
                d.readying = false
            }
            Unit
        }
        val photos = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia()) { uri -> if (uri != null) use(uri) }
        val took = remember { mutableStateOf<android.net.Uri?>(null) }
        val camera = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.TakePicture()) { ok -> took.value?.let { if (ok) use(it) } }
        val shoot = {
            val file = java.io.File(java.io.File(context.cacheDir, "camera").apply { mkdirs() }, "plan-${System.currentTimeMillis()}.jpg")
            val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", file)
            took.value = uri
            runCatching { camera.launch(uri) }
            Unit
        }
        val choose = { photos.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageOnly)) }
        Box(Modifier.fillMaxSize()) {
            Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).imePadding()) {
                // The invitation itself: the picture, its name typed on it, and when.
                Box {
                    Box(Modifier.matchParentSize().fadeFoot().planCover(d.cover, d.photo))
                    Column(
                        Modifier.fillMaxWidth().heightIn(min = 440.dp + top).padding(start = 24.dp, end = 24.dp, top = top + 64.dp, bottom = 18.dp),
                        verticalArrangement = Arrangement.Bottom, horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Row(
                            Modifier.clip(CircleShape).background(Color.Black.copy(alpha = 0.26f)).press(scaleTo = 0.95f) { pickBackground(d, shoot, choose) }.padding(start = 12.dp, end = 14.dp, top = 8.dp, bottom = 8.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(7.dp),
                        ) {
                            if (d.readying) app.parley.android.ui.components.Spinner(Color.White, 16.dp) else Icon(Lucide.image, Color.White, size = 16.dp, stroke = 2f)
                            Txt(t("chats.plan.background"), P.type.subhead.copy(fontSize = 13.5.sp), color = Color.White, weight = FontWeight.SemiBold)
                        }
                        Spacer(Modifier.height(28.dp))
                        val shade = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.35f), Offset(0f, 1f), 18f)
                        Box(contentAlignment = Alignment.Center) {
                            val style = planTitleStyle(d.font, P.type.largeTitle.copy(fontSize = 36.sp, lineHeight = 38.sp, letterSpacing = (-0.9).sp, color = Color.White, textAlign = androidx.compose.ui.text.style.TextAlign.Center, shadow = shade))
                            if (d.title.isEmpty()) Txt(t("chats.plan.name"), style.copy(color = Color.White.copy(alpha = 0.55f)), align = androidx.compose.ui.text.style.TextAlign.Center)
                            BasicTextField(
                                d.title, { if (it.length <= 120) d.title = it.replace('\n', ' ') }, textStyle = style, cursorBrush = SolidColor(Color.White),
                                keyboardOptions = KeyboardOptions(capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
                                modifier = Modifier.fillMaxWidth().semantics { contentDescription = t("chats.plan.name") },
                            )
                        }
                        Txt(d.line, P.type.body.copy(fontSize = 16.sp, shadow = shade), color = Color.White, weight = FontWeight.SemiBold, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.padding(top = 8.dp))
                        if (d.place.isNotBlank()) Txt(d.place, P.type.body.copy(fontSize = 15.sp, shadow = shade), color = Color.White.copy(alpha = 0.82f), align = androidx.compose.ui.text.style.TextAlign.Center, maxLines = 2)
                    }
                }
                Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 40.dp).navigationBarsPadding(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    // The style the name is set in: each choice shows itself.
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        for (i in 0 until PLAN_FONTS) {
                            val on = d.font == i
                            Box(
                                Modifier.weight(1f).height(46.dp).clip(RoundedCornerShape(16.dp)).background(Color.White.copy(alpha = if (on) 0.92f else 0.11f))
                                    .press(scaleTo = 0.95f) { d.font = i }.semantics { contentDescription = t("chats.plan.titleStyle") + " " + Fmt.number(i + 1); selected = on },
                                contentAlignment = Alignment.Center,
                            ) { Txt("Aa", planTitleStyle(i, P.type.body.copy(fontSize = 19.sp, letterSpacing = (-0.4).sp)), color = if (on) Color(0xFF111111) else Color.White.copy(alpha = 0.85f)) }
                        }
                    }
                    // When: one time, or a few for people to choose between.
                    Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(24.dp), shadow = false).padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        d.times.forEachIndexed { i, at ->
                            Box {
                                app.parley.android.ui.updates.DateTimeCard(at, minOf(opened, at), opened + 365L * 24 * HOUR) { v -> d.times[i] = v }
                                if (d.times.size > 1) Box(
                                    Modifier.align(Alignment.TopEnd).offset(x = 6.dp, y = (-6).dp).size(24.dp).clip(CircleShape).background(c.foreground)
                                        .semantics { contentDescription = t("common.delete") }.press(scaleTo = 0.9f) { d.times.removeAt(i) },
                                    contentAlignment = Alignment.Center,
                                ) { Icon(Lucide.x, c.background, size = 13.dp, stroke = 2.6f) }
                            }
                        }
                        if (d.times.size < PLAN_TIMES_MAX) Row(Modifier.height(40.dp).clip(CircleShape).press(scaleTo = 0.97f) { d.times.add((d.times.lastOrNull() ?: first) + 24 * HOUR) }.padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Lucide.calendarPlus, c.foreground.copy(alpha = 0.85f), size = 17.dp, stroke = 1.9f)
                            Txt(t("chats.plan.addTime"), P.type.body.copy(fontSize = 14.5.sp), color = c.foreground.copy(alpha = 0.85f), weight = FontWeight.Medium)
                        }
                    }
                    // Where, and a note from whoever is hosting.
                    app.parley.android.ui.auth.FloatField(d.place, { if (it.length <= 160) d.place = it }, t("thread.event.place"), capitalize = true)
                    app.parley.android.ui.auth.FloatField(d.details, { if (it.length <= 600) d.details = it }, t("chats.plan.note"), lines = 3, capitalize = true)
                    AddList(Lucide.shoppingBasket, t("chats.plan.bring"), t("chats.plan.bringItem"), d.bring, PLAN_BRING_MAX, 60, chips = true)
                    LinksCard(d)
                    Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(24.dp), shadow = false).padding(horizontal = 16.dp, vertical = 4.dp)) {
                        SwitchLine(Lucide.usersRound, t("chats.plan.party"), d.party) { d.party = it }
                        Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                        SwitchLine(Lucide.ticket, t("chats.plan.spots"), d.spots != null) { d.spots = if (it) 10 else null }
                        AnimatedVisibility(d.spots != null, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
                            Row(Modifier.fillMaxWidth().padding(bottom = 12.dp), horizontalArrangement = Arrangement.End) { Stepper(d.spots ?: 10, 2, PLAN_SPOTS_MAX) { d.spots = it } }
                        }
                    }
                    AddList(Lucide.messageCircleQuestion, t("chats.plan.ask"), t("chats.plan.askHint"), d.asks, PLAN_ASKS_MAX, PLAN_ASK_CHARS, chips = false)
                    // How long it lasts and what it holds, said plainly once.
                    Txt(t("chats.plan.limits"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 4.dp))
                }
            }
            // Cancel and Create (or Save) at the top, on the picture, as an iPhone sheet has them: always there, never on the keys.
            Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = top + 10.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.height(38.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.26f)).press(scaleTo = 0.95f) { close() }.padding(horizontal = 16.dp), contentAlignment = Alignment.Center) {
                    Txt(t("common.cancel"), P.type.subhead.copy(fontSize = 15.sp), color = Color.White, weight = FontWeight.SemiBold)
                }
                Spacer(Modifier.weight(1f))
                val ok = if (d.editing) d.title.isNotBlank() && !d.busy else d.valid
                Box(
                    Modifier.height(38.dp).clip(CircleShape).background(if (ok) Color.White else Color.White.copy(alpha = 0.28f)).press(scaleTo = 0.95f, enabled = ok) {
                        if (s.plan != null) save(s, scope) else create(d, scope)
                    }.padding(horizontal = 18.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    if (d.busy) app.parley.android.ui.components.Spinner(Color(0xFF111111), 16.dp)
                    else Txt(if (d.editing) t("common.save") else t("chats.plan.createShort"), P.type.subhead.copy(fontSize = 15.sp), color = if (ok) Color(0xFF111111) else Color.White.copy(alpha = 0.7f), weight = FontWeight.Bold)
                }
            }
            if (d.past || d.failed) Box(Modifier.align(Alignment.TopCenter).padding(top = top + 56.dp).clip(CircleShape).background(c.danger).padding(horizontal = 14.dp, vertical = 7.dp)) {
                Txt(if (d.failed) t("chats.plan.failed") else t("thread.event.past"), P.type.footnote.copy(fontSize = 12.5.sp), color = Color.White, weight = FontWeight.SemiBold)
            }
        }
    }

    /** Made: the invitation as guests will get it, and the ways to send it. */
    @Composable
    private fun Ready(m: PlanSheet.Made, nav: Navigator?) {
        val top = androidx.compose.foundation.layout.WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(top = top + 20.dp).navigationBarsPadding()) {
            Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp), verticalAlignment = Alignment.CenterVertically) {
                Txt(t("chats.plan.ready"), P.type.largeTitle.copy(fontSize = 28.sp, lineHeight = 32.sp), weight = FontWeight.Bold, modifier = Modifier.weight(1f))
                Box(Modifier.height(38.dp).clip(CircleShape).background(Color.White).press(scaleTo = 0.95f) { close() }.padding(horizontal = 18.dp), contentAlignment = Alignment.Center) {
                    Txt(t("common.done"), P.type.subhead.copy(fontSize = 15.sp), color = Color(0xFF111111), weight = FontWeight.Bold)
                }
            }
            Spacer(Modifier.height(8.dp))
            if (nav != null) PlanSheet.MadeView(m, nav) { close() }
        }
    }
}
