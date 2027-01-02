package app.parley.android.ui.thread

import androidx.compose.foundation.layout.wrapContentWidth
import app.parley.android.ui.remembered
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.layout.layout
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalPalette
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.Palette
import app.parley.android.ui.theme.oklch
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/**
 * Chat themes (lib/look.ts, pickers.tsx WallpaperSheet): a chat's background behind its messages and the colour of its sent
 * bubbles, chosen for one chat or as the default for every chat. The pictures are the website's own files, fetched once and
 * kept; the drawn ones and the sheet's tiles were drawn by the website's CSS (assets/wallpapers).
 */
object Wallpapers {
    const val DEFAULT_BUBBLE = "plain"
    const val DEFAULT_BUBBLE_COLOUR = "#1f1d1a"
    private const val AUTO_BUBBLE = "auto"
    // pickers.tsx SET_COLOURS: the bubble colours offered.
    private val SET_COLOURS = listOf(
        "#0a84ff", "#2aabee", "#0e9f9a", "#34c759", "#1f9d55", "#2e7d32", "#1f3a68", "#5856d6",
        "#8e44ec", "#af8cf0", "#e64a8b", "#f08db0", "#e53935", "#ff6f5e", "#f57c00", "#f2b705",
        "#8d6e63", "#5b6b7f", "#8e8e93", "#3a3a3c", "#7b1fa2", "#00838f",
    )
    private val DRAWN = setOf("doodles", "paper", "dusk", "ocean", "ember", "moss")
    private val PHOTO = Regex("^photo:([A-Za-z0-9_-]{8,64})$")
    private val CUSTOM = Regex("^custom:(\\d{1,3}):(\\d{2,3})$")
    private val COLOUR = Regex("^#[0-9a-fA-F]{6}$")

    // ----- What a chat shows -----

    /** chatWallpaperId: the chat's own theme, or else the default every chat takes. */
    fun chatWallpaper(raw: String?, settings: JSONObject): String {
        val o = raw?.let { runCatching { JSONObject(it) }.getOrNull() }
        val own = o?.optString("wallpaper").orEmpty()
        if (own.isNotEmpty() && own != "default") return own
        // Else its folder's (Parley Plus), else the one in Settings.
        app.parley.android.ui.chats.FolderLooks.setting(o?.optString("id"), "wallpaper")?.let { return it }
        return settings.optString("wallpaperDefault", "default").ifEmpty { "default" }
    }

    /**
     * A look chosen in Settings is the look of every chat: a chat that was given a background or a bubble of its own before takes
     * it too, or nothing seemed to have changed there. (One can still be given its own again, from the chat.)
     */
    fun everywhere(patch: JSONObject) {
        val repo = ParleyApp.instance.repo
        repo.changeSettings(patch)
        for (ch in repo.chats.value) {
            val o = runCatching { JSONObject(ch.rawJson) }.getOrNull() ?: continue
            val its = JSONObject()
            for ((k, d) in listOf("wallpaper" to "wallpaperDefault", "bubble" to "bubbleDefault")) if (patch.has(d) && o.optString(k).let { it.isNotEmpty() && it != "default" && it != "null" }) its.put(k, "default")
            if (its.length() > 0) repo.scope.launch { repo.tried { repo.engine.act(JSONObject().put("type", "chat").put("chatId", ch.id).put("patch", its).toString()) } }
        }
    }

    /** chatBubble: the chat's own bubble choice, or else the default. */
    fun chatBubble(raw: String?, settings: JSONObject): String {
        val own = raw?.let { runCatching { JSONObject(it).optString("bubble") }.getOrNull() }.orEmpty()
        return if (own != "default" && isBubbleChoice(own)) own else settings.optString("bubbleDefault", DEFAULT_BUBBLE).takeIf { isBubbleChoice(it) } ?: DEFAULT_BUBBLE
    }

    private fun isBubbleChoice(id: String): Boolean {
        if (id.isEmpty()) return false
        val at = id.indexOf('@')
        val colour = if (at < 0) null else id.substring(at + 1)
        return colour == null || COLOUR.matches(colour)
    }

    private fun bubbleColour(choice: String): String? = choice.substringAfter('@', "").takeIf { COLOUR.matches(it) }?.lowercase()

    /** wallpaperName: a theme's name as a row's value; the plain page is "Plain", a photo "Your photo". */
    fun name(id: String): String = when {
        PHOTO.matches(id) -> t("settings.wallpaper.photo")
        CUSTOM.matches(id) -> t("thread.wallpaper.custom")
        else -> WallData.NAMES[id]?.let { t(it) } ?: t("settings.wallpaper.plain")
    }

    private fun hex(s: String) = Color(android.graphics.Color.parseColor(s))

    private fun lum(c: Color): Double {
        fun lin(v: Float) = if (v <= 0.03928f) v / 12.92 else Math.pow((v + 0.055) / 1.055, 2.4)
        return 0.2126 * lin(c.red) + 0.7152 * lin(c.green) + 0.0722 * lin(c.blue)
    }

    // lib/bubbles.ts readBlueOn: the read ticks' blue that reads on this colour.
    private val BLUES = listOf("#0b2f8a", "#123fa8", "#1a4fc4", "#1f5fd8", "#2a6ff0", "#3f86ff", "#5c9dff", "#7ab2ff", "#9ac6ff", "#b9d8ff", "#d4e8ff")
    private fun readBlueOn(bg: Color): Color {
        val l = lum(bg)
        val lighter = BLUES.drop(5)
        val deeper = BLUES.take(5).reversed()
        val order = if (l < 0.25) lighter + deeper else deeper + lighter
        fun on(b: String): Double { val x = lum(hex(b)); return (maxOf(x, l) + 0.05) / (minOf(x, l) + 0.05) }
        return hex(order.firstOrNull { on(it) >= 4 } ?: order.maxBy { on(it) })
    }

    /** The palette a chat's bubbles take: bubbleColourStyle (a colour of its own) or bubbleAccentStyle ("Match theme"). */
    fun bubblePalette(base: Palette, choice: String, wall: String, photoHue: Int?): Palette {
        if (choice == AUTO_BUBBLE) {
            val hue = if (PHOTO.matches(wall)) photoHue else customHue(wall) ?: WallData.ACCENT[wall]
            hue ?: return base
            val dark = base.dark
            return base.copy(
                // Enough of its hue that one theme's is told from another's, and from the messages that come in.
                bubbleOut = oklch(if (dark) 0.42 else 0.865, if (dark) 0.082 else 0.08, hue.toDouble()),
                bubbleOutText = if (dark) Color(0xFFF2EDE3) else base.foreground,
                readOnOut = if (dark) Color(0xFF7AB2FF) else Color(0xFF1F5FD8),
            )
        }
        val colour = bubbleColour(choice) ?: return base
        if (colour == DEFAULT_BUBBLE_COLOUR) return base
        val c = hex(colour)
        return base.copy(bubbleOut = c, bubbleOutText = if (lum(c) > 0.4) Color(0xFF1D1B18) else Color.White, readOnOut = readBlueOn(c))
    }

    private fun customHue(id: String): Int? = CUSTOM.matchEntire(id)?.groupValues?.get(1)?.toIntOrNull()

    // ----- Drawing a theme -----

    private val memory = object : android.util.LruCache<String, Bitmap>(64 * 1024 * 1024) { override fun sizeOf(key: String, value: Bitmap) = value.allocationByteCount }

    /** The set of pictures in public/wallpapers; raised when they are redrawn (2: December 2026, painted again). */
    private const val PICTURE_SET = 2

    private suspend fun fileBitmap(file: String, maxSide: Int): Bitmap? = withContext(Dispatchers.IO) {
        memory.get("f:$file@$maxSide")?.let { return@withContext it }
        val ctx = ParleyApp.instance
        // Kept by name and set: when the pictures are redrawn (PICTURE_SET), a phone fetches the new ones once and drops the old.
        val dir = File(ctx.filesDir, "wallpapers").apply { mkdirs() }
        val disk = File(dir, "$file.$PICTURE_SET.webp")
        if (!disk.exists()) dir.listFiles { f -> f.name.startsWith("$file.") && f.name != disk.name }?.forEach { it.delete() }
        if (!disk.exists()) {
            // Tried again a few times: a request dropped once left that theme empty for good.
            var bytes: ByteArray? = null
            for (wait in longArrayOf(0, 600, 1800, 4000, 9000)) {
                kotlinx.coroutines.delay(wait)
                bytes = try { ParleyApp.instance.repo.engine.wallpaperFile(file) } catch (e: Exception) { null }
                if (bytes != null) break
            }
            if (bytes == null) return@withContext null
            // Written beside its place and then moved into it: leaving the screen half way through a write kept half a picture,
            // which never drew again.
            val part = File.createTempFile("part", null, dir)
            part.writeBytes(bytes)
            if (!part.renameTo(disk)) part.delete()
        }
        val got = runCatching { decode(disk.readBytes(), maxSide) }.getOrNull()
        // One kept broken by an earlier version goes, and is fetched whole next time.
        if (got == null) disk.delete()
        got?.also { memory.put("f:$file@$maxSide", it) }
    }

    private suspend fun assetBitmap(path: String, maxSide: Int): Bitmap? = withContext(Dispatchers.IO) {
        memory.get("a:$path@$maxSide")?.let { return@withContext it }
        val bytes = try { ParleyApp.instance.assets.open(path).use { it.readBytes() } } catch (e: Exception) { return@withContext null }
        decode(bytes, maxSide)?.also { memory.put("a:$path@$maxSide", it) }
    }

    /** A drawn theme's picture, read and kept for when it is shown at this size. */
    internal suspend fun warm(id: String, dark: Boolean, side: Int) { if (id.startsWith("doodle-")) assetBitmap(fullOf(id, dark), side) }
    private fun fullOf(id: String, dark: Boolean) = "wallpapers/full/$id-${if (dark) "d" else "l"}.webp"

    private fun decode(bytes: ByteArray, maxSide: Int): Bitmap? {
        val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size, o)
        var sample = 1
        while (maxOf(o.outWidth, o.outHeight) / (sample * 2) >= maxSide) sample *= 2
        return BitmapFactory.decodeByteArray(bytes, 0, bytes.size, BitmapFactory.Options().apply { inSampleSize = sample })
    }

    /** A sheet's small tile: the website's own tile picture, in the light theme or the dark. */
    private suspend fun tileBitmap(id: String, dark: Boolean): Bitmap? = assetBitmap("wallpapers/tiles/$id-${if (dark) "d" else "l"}.webp", 400)

    /**
     * StageWallpaper: the chat's theme drawn behind its messages (over the paper): a picture centred to cover (dimmed at night),
     * a colour, a drawn look, or a photo of the person's own under a light veil.
     */
    @Composable
    fun Layer(id: String, modifier: Modifier = Modifier, maxSide: Int? = null) {
        val c = P.colors
        val dark = c.dark
        if (id == "default" || id.isEmpty()) return
        val colour = WallData.COLOURS[id]
        val custom = CUSTOM.matchEntire(id)
        when {
            colour != null -> Box(modifier.fillMaxSize().background(Color(if (dark) colour.second else colour.first)))
            custom != null -> {
                val hue = custom.groupValues[1].toFloat()
                val light = custom.groupValues[2].toFloat() / 100f
                // oklch(calc(L * k + b) c h): k 1, b 0, c 0.045 in the light; k 0.8, b -56%, c 0.03 in the dark.
                val l = if (dark) light * 0.8f - 0.56f else light
                Box(modifier.fillMaxSize().background(oklch(l.toDouble(), if (dark) 0.03 else 0.045, hue.toDouble())))
            }
            else -> {
                val photo = PHOTO.matchEntire(id)?.groupValues?.get(1)
                // A small preview (a look's card) decodes the picture small: seven screen-sized pictures at once was a heavy load.
                val side = maxSide ?: (LocalConfiguration.current.screenHeightDp * 3)
                val bmp by produceState<Bitmap?>(remember(id, dark, side) { memory.get("a:${fullOf(id, dark)}@$side") }, id, dark) {
                    value = when {
                        photo != null -> ParleyApp.instance.repo.picture("/media/$photo", maxSide = side)
                        id.startsWith("plus-") || id.startsWith("doodle-") || id in DRAWN -> assetBitmap("wallpapers/full/$id-${if (dark) "d" else "l"}.webp", side)
                        else -> WallData.FILES[id]?.let { fileBitmap(if (dark && id in WallData.NIGHT) "$it-night" else it, side) }
                    }
                }
                // Its small copy, kept in the app, stands in until the whole picture is here (or where it can't be had).
                Crossfade(bmp, modifier.fillMaxSize(), animationSpec = tween(360), label = "wall") { b ->
                    if (b == null && photo == null) Box(Modifier.fillMaxSize()) { TileFill(id) }
                    if (b != null) Box(Modifier.fillMaxSize()) {
                        Image(b.remembered(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop, alignment = if (id.startsWith("plus-") || id.startsWith("doodle-") || id in DRAWN) Alignment.TopCenter else Alignment.Center)
                        // A photo of the person's own takes a light veil of the page (24%), and every picture the night's dimming.
                        if (photo != null) Box(Modifier.fillMaxSize().background(c.background.copy(alpha = 0.24f)))
                        if (dark && !(id.startsWith("plus-") || id.startsWith("doodle-") || id in DRAWN)) Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.38f)))
                    }
                }
            }
        }
    }

    /** glass-tone.ts: whether the top of a picture, where the name stands, is dark (true) or light (false); null without a picture. */
    @Composable
    fun topTone(id: String): Boolean? {
        val dark = P.colors.dark
        val photo = PHOTO.matchEntire(id)?.groupValues?.get(1)
        val tone by produceState<Boolean?>(tones["$id$dark"], id, dark) {
            tones["$id$dark"]?.let { value = it; return@produceState }
            value = null
            if (WallData.COLOURS[id] != null || CUSTOM.matches(id) || id == "default" || id.isEmpty() || (dark && !id.startsWith("photo-") && photo == null)) return@produceState
            val b = when {
                photo != null -> ParleyApp.instance.repo.picture("/media/$photo", maxSide = 128)
                WallData.FILES[id] != null -> tileBitmap(id, dark)
                else -> null
            } ?: return@produceState
            value = withContext(Dispatchers.Default) {
                val small = Bitmap.createScaledBitmap(b, 20, 40, true)
                var sum = 0.0
                for (y in 0 until 3) for (x in 5 until 13) { val p = small.getPixel(x, y); sum += (0.2126 * ((p shr 16) and 255) + 0.7152 * ((p shr 8) and 255) + 0.0722 * (p and 255)) / 255.0 }
                var l = sum / 24
                if (photo != null) l = l * 0.76 + (if (dark) 0.08 else 0.95) * 0.24
                // At night a picture is dimmed (the tile already is, a photo of one's own isn't).
                if (dark && photo != null) l *= 0.62
                l < 0.5
            }.also { tones["$id$dark"] = it }
        }
        return tone
    }
    private val tones = java.util.concurrent.ConcurrentHashMap<String, Boolean>()

    /** photo-accent.ts dominantHue: the photo's own colour, for "Match theme" bubbles on it. */
    suspend fun photoHue(id: String): Int? {
        val media = PHOTO.matchEntire(id)?.groupValues?.get(1) ?: return null
        val b = ParleyApp.instance.repo.picture("/media/$media", maxSide = 256) ?: return null
        return hueOf(b)
    }

    /** A picture's own colour, as a hue; null where it has none (black and white). */
    suspend fun hueOf(b: Bitmap): Int? {
        return withContext(Dispatchers.Default) {
            val small = Bitmap.createScaledBitmap(b, 40, 40, true)
            val bins = DoubleArray(36)
            val sums = DoubleArray(36)
            var total = 0.0
            for (y in 0 until 40) for (x in 0 until 40) {
                val p = small.getPixel(x, y)
                val r = ((p shr 16) and 255) / 255.0
                val g = ((p shr 8) and 255) / 255.0
                val bl = (p and 255) / 255.0
                val max = maxOf(r, g, bl)
                val min = minOf(r, g, bl)
                val chroma = max - min
                if (chroma < 0.08 || max < 0.12) continue
                var h = when (max) { r -> ((g - bl) / chroma) % 6; g -> (bl - r) / chroma + 2; else -> (r - g) / chroma + 4 }
                h = (h * 60 + 360) % 360
                val s = chroma / max
                val weight = s * s * (1 - Math.abs(max - 0.65))
                val bin = (h / 10).toInt() % 36
                bins[bin] += weight; sums[bin] += weight * h; total += weight
            }
            if (total < 1600 * 0.02) return@withContext null
            var best = 0
            var bestScore = -1.0
            for (i in 0 until 36) {
                val score = bins[(i + 35) % 36] * 0.5 + bins[i] + bins[(i + 1) % 36] * 0.5
                if (score > bestScore) { bestScore = score; best = i }
            }
            (if (bins[best] > 0) sums[best] / bins[best] else best * 10.0 + 5).toInt()
        }
    }

    // ----- The sheet -----

    /** What was picked last on this phone, the newest first: backgrounds ("walls") and bubble colours ("colours"). */
    private fun recent(kind: String): List<String> = ParleyApp.instance.getSharedPreferences("looks", 0).getString(kind, "").orEmpty().split('|').filter { it.isNotEmpty() }
    private fun used(kind: String, id: String) {
        if (id.isEmpty() || id == "default") return
        ParleyApp.instance.getSharedPreferences("looks", 0).edit().putString(kind, (listOf(id) + recent(kind).filter { it != id }).take(8).joinToString("|")).apply()
    }

    /** The chat as it is now, not as it was when a drawer was opened from it: changed in one drawer, the next one shows it. */
    private fun rawNow(chatId: String?, raw: String?): String? = if (chatId == null) raw else ParleyApp.instance.repo.chats.value.firstOrNull { it.id == chatId }?.rawJson ?: raw

    /**
     * Opens the chat themes, for one chat (its id and the chat as the server keeps it) or the default for every chat; or, with
     * `startTab` "chat", the chat colours, a drawer of their own.
     */
    fun open(chatId: String? = null, raw: String? = null, backgroundOnly: Boolean = false, startTab: String = "background") {
        val colours = startTab == "chat"
        Sheets.show(t(if (colours) "settings.appearance.chatColour" else "settings.chats.theme")) { _ -> if (colours) Colours(chatId, rawNow(chatId, raw)) else Body(chatId, rawNow(chatId, raw), backgroundOnly) }
    }

    /** A theme picked for something else (a folder's): over the form that asked, saved by it, not here. */
    fun pick(current: String, onPick: (String) -> Unit) = Sheets.push(t("thread.wallpaper.title")) { _ -> Body(null, null, true, current, onPick) }

    @Composable
    private fun Body(chatId: String?, raw: String?, backgroundOnly: Boolean, current: String? = null, onPick: ((String) -> Unit)? = null) {
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        val settings by repo.settings.collectAsStateWithLifecycle()
        // A pick shows at once, before the app has caught up (useQuickPick).
        var wall by remember { mutableStateOf(current ?: raw?.let { runCatching { JSONObject(it).optString("wallpaper") }.getOrNull() }?.ifEmpty { null } ?: if (chatId != null) "default" else settings.optString("wallpaperDefault", "default")) }
        var busy by remember { mutableStateOf(false) }
        var selecting by remember { mutableStateOf(false) }
        val picked = remember { mutableStateListOf<String>() }
        val plus = remember { app.parley.android.ui.settings.hasPlus() }
        val photos = remember(settings) {
            val out = mutableListOf<String>()
            val saved = settings.optJSONArray("wallpaperPhotos") ?: JSONArray()
            for (i in 0 until saved.length()) saved.optString(i).takeIf { PHOTO.matches(it) && it !in out }?.let { out.add(it) }
            listOf(settings.optString("wallpaperDefault"), wall).forEach { if (PHOTO.matches(it) && it !in out) out.add(it) }
            out
        }
        val setWall = { id: String ->
            wall = id
            used("walls", id)
            if (onPick != null) onPick(id)
            else
            if (chatId != null) repo.scope.launch { repo.tried { repo.engine.act(JSONObject().put("type", "chat").put("chatId", chatId).put("patch", JSONObject().put("wallpaper", id)).toString()) } }
            else everywhere(JSONObject().put("wallpaperDefault", id))
        }
        // A photo of the person's own: framed the shape of this screen, sent up as a JPEG, added to the list, and chosen.
        val screen = LocalConfiguration.current
        val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
            if (uri == null || busy) return@rememberLauncherForActivityResult
            busy = true
            scope.launch {
                val jpeg = withContext(Dispatchers.Default) { screenPhoto(context, uri, screen.screenWidthDp.toFloat() / screen.screenHeightDp) }
                if (jpeg == null) { busy = false; Toasts.show(t("errors.media.photoUnreadableTry")); return@launch }
                val media = try { repo.engine.uploadWallpaper(jpeg) } catch (e: Exception) { null }
                busy = false
                if (media == null) { Toasts.show(t("errors.network")); return@launch }
                val id = "photo:$media"
                repo.changeSettings(JSONObject().put("wallpaperPhotos", JSONArray((photos.filter { it != id } + id))))
                setWall(id)
            }
        }
        val removePicked = {
            val gone = picked.toSet()
            if (gone.isNotEmpty()) {
                val patch = JSONObject().put("wallpaperPhotos", JSONArray(photos.filter { it !in gone }))
                if (settings.optString("wallpaperDefault") in gone) patch.put("wallpaperDefault", "default")
                repo.changeSettings(patch)
                for (ch in repo.chats.value) if (chatWallpaper(ch.rawJson, JSONObject()) in gone) scope.launch { repo.tried { repo.engine.act(JSONObject().put("type", "chat").put("chatId", ch.id).put("patch", JSONObject().put("wallpaper", "default")).toString()) } }
                if (wall in gone) wall = "default"
                Toasts.show(t("thread.wallpaper.photosDeleted"))
                picked.clear(); selecting = false
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 20.dp)) {
            // One chat's bubble colour is a drawer of its own, over this one.
            if (chatId != null && !backgroundOnly) app.parley.android.ui.settings.SettingRow(Lucide.palette, t("settings.appearance.chatColour"), last = true) {
                Sheets.push(t("settings.appearance.chatColour")) { _ -> Colours(chatId, raw, wall) }
            }
            Column {
                Column {
                    if (selecting || photos.isNotEmpty()) Row(Modifier.fillMaxWidth().height(32.dp).padding(bottom = 0.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (selecting) {
                            Txt(t("thread.wallpaper.selected", "n" to picked.size), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.weight(1f))
                            Button(t("thread.wallpaper.cancel"), kind = ButtonKind.Ghost, small = true) { selecting = false; picked.clear() }
                            Button(t("thread.wallpaper.deleteSelected", "n" to picked.size), kind = ButtonKind.Danger, small = true, icon = Lucide.trash, enabled = picked.isNotEmpty() && !busy) { removePicked() }
                        } else {
                            Spacer(Modifier.weight(1f))
                            Button(t("thread.wallpaper.select"), kind = ButtonKind.Glass, small = true) { selecting = true }
                        }
                    }
                    if (selecting || photos.isNotEmpty()) Spacer(Modifier.height(8.dp))
                    val tiles = mutableListOf<@Composable () -> Unit>()
                    val photoTile = { id: String -> @Composable {
                            ThemeTile(t("settings.wallpaper.photo"), wall == id, picked = if (selecting) id in picked else null, onClick = { if (selecting) { if (id in picked) picked.remove(id) else picked.add(id) } else setWall(id) }) {
                                PhotoFill(id)
                            }
                    } }
                    tiles += {
                        ThemeTile(t("thread.wallpaper.uploadTile"), false, dashed = true, disabled = selecting || busy, onClick = { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }) {
                            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                                if (busy) Spinner(c.foreground, 20.dp)
                                else Box(Modifier.size(36.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.08f)), contentAlignment = Alignment.Center) { Icon(Lucide.imagePlus, c.foreground.copy(alpha = 0.8f), size = 18.dp, stroke = 1.8f) }
                            }
                        }
                    }
                    // In a chat the first is the one every chat has, drawn as that is; only where that is chosen is it the plain page.
                    val every = if (chatId != null) settings.optString("wallpaperDefault", "default").ifEmpty { "default" } else "default"
                    val tile = { id: String -> @Composable {
                        if (id == "default" && chatId != null) ThemeTile(t("thread.wallpaper.default"), wall == id || wall == every, disabled = selecting, onClick = { setWall(id) }) { if (PHOTO.matches(every)) PhotoFill(every) else TileFill(every) }
                        else ThemeTile(name(id), wall == id, disabled = selecting, onClick = { setWall(id) }) { TileFill(id) }
                    } }
                    // Beside Upload: the one in use, then the ones used lately, then the plain page, and the rest of one's own photos.
                    val before = remember { recent("walls") }
                    val known = { id: String -> if (PHOTO.matches(id)) id in photos else id == "default" || id in WallData.NAMES || CUSTOM.matches(id) }
                    // Each is here once: the one every chat has is the Default tile itself, and what is up here isn't again further down.
                    val lately = remember(photos, every) { (listOf(wall) + before.filter { it != "default" }).filter(known).filter { chatId == null || it != every }.distinct().take(if (wall == "default") 5 else 4) }
                    for (id in (lately + "default").distinct() + photos.filter { it !in lately && (chatId == null || it != every) }) tiles += if (PHOTO.matches(id)) photoTile(id) else tile(id)
                    Grid(tiles)
                    // In sections, as the website lists them: photographs, glass, doodles, pictures.
                    val rest = WallData.ARTWORK.filter { it != "default" && it !in lately && (chatId == null || it != every) }
                    for ((title, ids) in listOf(
                        "media.attach.photos" to rest.filter { it.startsWith("photo-") }, "thread.wallpaper.bubble.glass" to rest.filter { it.startsWith("glass-") },
                        "settings.wallpaper.doodles" to rest.filter { it.startsWith("doodle-") }, "settings.wallpaper.pictures" to rest.filter { !it.startsWith("photo-") && !it.startsWith("glass-") && !it.startsWith("doodle-") },
                    )) {
                        Txt(t(title), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.padding(top = 24.dp, bottom = 4.dp))
                        Grid(ids.map(tile))
                    }
                    if (plus) {
                        Txt(t("settings.plus.wallpapersGroup"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.padding(top = 24.dp, bottom = 4.dp))
                        Grid(WallData.PLUS.filter { it !in lately && (chatId == null || it != every) }.map { id -> @Composable { ThemeTile(name(id), wall == id, disabled = selecting, onClick = { setWall(id) }) { TileFill(id) } } })
                    }
                }
            }
        }
    }

    /** The colour of your bubbles, for one chat or every one: the chat as it will look, the colours, and any other mixed by hand. */
    @Composable
    private fun Colours(chatId: String?, raw: String?, wallNow: String? = null) {
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val scope = rememberCoroutineScope()
        val settings by repo.settings.collectAsStateWithLifecycle()
        val wall = wallNow ?: raw?.let { runCatching { JSONObject(it).optString("wallpaper") }.getOrNull() }?.ifEmpty { null } ?: if (chatId != null) "default" else settings.optString("wallpaperDefault", "default")
        var bubble by remember { mutableStateOf(raw?.let { runCatching { JSONObject(it).optString("bubble") }.getOrNull() }?.ifEmpty { null } ?: if (chatId != null) "default" else settings.optString("bubbleDefault", DEFAULT_BUBBLE)) }
        var mixing by remember { mutableStateOf(false) }
        var mixLive by remember { mutableStateOf<String?>(null) }
        val setBubble = { id: String ->
            bubble = id
            bubbleColour(id)?.let { used("colours", it) }
            if (chatId != null) repo.scope.launch { repo.tried { repo.engine.act(JSONObject().put("type", "chat").put("chatId", chatId).put("patch", JSONObject().put("bubble", id)).toString()) } }
            else everywhere(JSONObject().put("bubbleDefault", id))
        }
        // The Plus style of the bubbles stays: only their colour is chosen here.
        val style = bubbleShapeOf(if (bubble == "default") chatBubble(null, settings) else bubble)
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 20.dp)) {
        // The chat as it will look: its background, a bubble from them and one of yours in the colour picked.
        val effective = if (bubble == "default") chatBubble(null, settings) else bubble
        val bubbleHex = bubbleColour(effective)
        val defaultOn = (if (chatId != null) bubble == "default" else bubble == style) || bubbleHex == DEFAULT_BUBBLE_COLOUR
        val customOn = bubbleHex != null && bubbleHex != DEFAULT_BUBBLE_COLOUR && bubbleHex !in SET_COLOURS
        val preview = bubblePalette(c, "$DEFAULT_BUBBLE@${mixLive ?: bubbleHex ?: DEFAULT_BUBBLE_COLOUR}", wall, null)
        Box(Modifier.fillMaxWidth().height(132.dp).clip(RoundedCornerShape(22.dp)).background(c.background).border(1.dp, c.glassLine, RoundedCornerShape(22.dp))) {
            val shown = if (wall == "default" && chatId != null) settings.optString("wallpaperDefault", "default") else wall
            if (PHOTO.matches(shown)) PhotoFill(shown) else TileFill(shown, cover = true)
            Column(Modifier.fillMaxSize().padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterVertically)) {
                // Their line and yours, in real words with their times (plus-deck.tsx BubbleChat), yours in the colour picked.
                val words = P.type.body.copy(fontSize = 14.sp, lineHeight = 18.sp)
                val small = P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 15.sp)
                val nine = java.util.Calendar.getInstance().apply { set(java.util.Calendar.HOUR_OF_DAY, 9); set(java.util.Calendar.MINUTE, 41) }.timeInMillis
                Box(Modifier.fillMaxWidth(0.86f).wrapContentWidth(Alignment.Start).clip(RoundedCornerShape(topStart = 6.dp, topEnd = 18.dp, bottomEnd = 18.dp, bottomStart = 18.dp)).background(c.bubbleIn)) {
                    app.parley.android.ui.settings.PreviewWords(t("settings.appearance.previewIn").replace(Regex("\\p{So}"), "").trim(), app.parley.android.data.Fmt.clock(nine), words, small, c.foreground, c.mutedForeground, Modifier.padding(start = 13.dp, end = 11.dp, top = 8.dp, bottom = 7.dp))
                }
                Box(Modifier.align(Alignment.End).fillMaxWidth(0.86f).wrapContentWidth(Alignment.End).clip(RoundedCornerShape(topStart = 18.dp, topEnd = 6.dp, bottomEnd = 18.dp, bottomStart = 18.dp)).background(preview.bubbleOut)) {
                    app.parley.android.ui.settings.PreviewWords(t("settings.appearance.previewOut").replace(Regex("\\p{So}"), "").trim(), app.parley.android.data.Fmt.clock(nine + 60_000), words, small, preview.bubbleOutText, preview.bubbleOutText.copy(alpha = 0.65f), Modifier.padding(start = 13.dp, end = 11.dp, top = 8.dp, bottom = 7.dp))
                }
            }
        }
        Spacer(Modifier.height(12.dp))
        val dots = mutableListOf<@Composable () -> Unit>()
        // In a chat the first is the colour every chat has; followed, it alone is ringed.
        val every = if (chatId != null) bubbleColour(chatBubble(null, settings)) ?: DEFAULT_BUBBLE_COLOUR else DEFAULT_BUBBLE_COLOUR
        dots += { ColourDot(every, defaultOn) { setBubble(if (chatId != null) "default" else style) } }
        // The one in use and the ones used lately come first; the order is as it was when this opened, so nothing moves under a finger.
        val lately = remember { (listOfNotNull(bubbleHex.takeIf { !defaultOn }) + recent("colours")).filter { it != DEFAULT_BUBBLE_COLOUR && COLOUR.matches(it) }.distinct().take(6) }
        for (h in lately + SET_COLOURS.filter { it !in lately }) dots += { ColourDot(h, bubbleHex == h && !defaultOn) { setBubble("$style@$h") } }
        dots += { RainbowDot(customOn && !defaultOn && bubbleHex !in lately) { mixing = !mixing } }
        Column(Modifier.padding(top = 8.dp, start = 4.dp, end = 4.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            dots.chunked(8).forEach { row ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    row.forEach { Box(Modifier.weight(1f), contentAlignment = Alignment.Center) { it() } }
                    repeat(8 - row.size) { Spacer(Modifier.weight(1f)) }
                }
            }
        }
            Folding(mixing) {
                Box(Modifier.padding(top = 20.dp, bottom = 4.dp)) {
                    ColourMixer(bubbleHex ?: DEFAULT_BUBBLE_COLOUR, { mixLive = it }, { setBubble("$style@$it"); mixLive = null }) { mixing = false }
                }
            }
        }
    }

    /**
     * A part of a drawer that opens and folds away, and the drawer with it, as one: a single spring gives the part its height, and the
     * drawer is exactly as tall as what it holds at every step (its own spring stands aside).
     */
    @Composable
    internal fun Folding(open: Boolean, content: @Composable () -> Unit) {
        val sheet = app.parley.android.ui.components.LocalSheet.current
        val still = app.parley.android.ui.theme.LocalReduceMotion.current
        val k = remember { androidx.compose.animation.core.Animatable(if (open) 1f else 0f) }
        LaunchedEffect(open) {
            if (k.value == (if (open) 1f else 0f)) return@LaunchedEffect
            sheet?.selfSized = true
            try {
                if (still) k.snapTo(if (open) 1f else 0f) else k.animateTo(if (open) 1f else 0f, app.parley.android.ui.theme.Motion.springOf(if (open) 0.42f else 0.36f))
                androidx.compose.runtime.withFrameNanos { }
            } finally { sheet?.selfSized = false }
        }
        val there by remember { androidx.compose.runtime.derivedStateOf { k.value > 0.001f } }
        if (open || there) Box(
            Modifier.fillMaxWidth().graphicsLayer { clip = k.value < 0.999f }.layout { m, cons ->
                val p = m.measure(cons)
                layout(p.width, (p.height * k.value).toInt().coerceAtLeast(0)) { p.place(0, 0) }
            },
        ) { content() }
    }

    /** Three across, 12 between them and 16 between rows (grid-cols-3 gap-x-3 gap-y-4). */
    @Composable
    private fun Grid(tiles: List<@Composable () -> Unit>) {
        Column(Modifier.padding(top = 4.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            tiles.chunked(3).forEach { row ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    row.forEach { Box(Modifier.weight(1f)) { it() } }
                    repeat(3 - row.size) { Spacer(Modifier.weight(1f)) }
                }
            }
        }
    }

    /** pickers.tsx ThemeTile: the look at three to four, rounded 16, its name under it; a tick on the one chosen. */
    @Composable
    private fun ThemeTile(label: String, on: Boolean, dashed: Boolean = false, disabled: Boolean = false, picked: Boolean? = null, onClick: () -> Unit, fill: @Composable BoxScope.() -> Unit) {
        val c = P.colors
        Column(Modifier.fillMaxWidth().alpha(if (disabled) 0.45f else 1f), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Box {
                Box(
                    Modifier.fillMaxWidth().aspectRatio(0.75f).press(enabled = !disabled, scaleTo = 0.92f, onClick = onClick).clip(RoundedCornerShape(16.dp))
                        .background(if (dashed) c.foreground.copy(alpha = 0.025f) else c.background)
                        .then(
                            if (dashed) Modifier.drawBehind {
                                drawRoundRect(c.foreground.copy(alpha = 0.25f), cornerRadius = androidx.compose.ui.geometry.CornerRadius(16.dp.toPx()), style = Stroke(1.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 3.dp.toPx()))))
                            } else Modifier.border(1.dp, c.foreground.copy(alpha = 0.1f), RoundedCornerShape(16.dp)),
                        ),
                ) {
                    fill()
                    if (picked == true) Box(Modifier.fillMaxSize().border(2.dp, c.foreground, RoundedCornerShape(15.dp)).padding(2.dp).border(2.dp, c.background, RoundedCornerShape(13.dp)))
                    if (picked != null) Box(Modifier.align(Alignment.TopEnd).padding(8.dp)) { app.parley.android.ui.components.PickMark(picked) }
                }
                androidx.compose.animation.AnimatedVisibility(on && picked == null, Modifier.align(Alignment.TopEnd).padding(8.dp), enter = scaleIn(initialScale = 0.5f) + fadeIn(), exit = scaleOut(targetScale = 0.7f) + fadeOut()) {
                    Box(Modifier.size(24.dp).clip(CircleShape).background(c.foreground), contentAlignment = Alignment.Center) { Icon(Lucide.check, c.background, size = 13.dp, stroke = 2.8f) }
                }
            }
            Txt(label, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 15.6.sp), color = if (on) c.foreground else c.mutedForeground, weight = if (on) FontWeight.Medium else null, align = TextAlign.Center, maxLines = 2)
        }
    }

    /** A theme as its tile draws it: the website's own small picture of it. */
    @Composable
    private fun BoxScope.TileFill(id: String, cover: Boolean = false) {
        val dark = P.colors.dark
        val colour = WallData.COLOURS[id]
        if (colour != null) { Box(Modifier.matchParentSize().background(Color(if (dark) colour.second else colour.first))); return }
        if (CUSTOM.matches(id)) { Layer(id, Modifier.matchParentSize()); return }
        val bmp by produceState<Bitmap?>(null, id, dark) { value = tileBitmap(id, dark) }
        bmp?.let { Image(it.remembered(), null, Modifier.matchParentSize(), contentScale = ContentScale.Crop) }
    }

    @Composable
    private fun BoxScope.PhotoFill(id: String) {
        val media = PHOTO.matchEntire(id)?.groupValues?.get(1) ?: return
        val bmp by produceState<Bitmap?>(null, id) { value = ParleyApp.instance.repo.picture("/media/$media", maxSide = 480) }
        bmp?.let { Image(it.remembered(), null, Modifier.matchParentSize(), contentScale = ContentScale.Crop) }
    }

    /** BubbleColourTile: a sent bubble's colour as a circle up to 44; the chosen one ringed, with a little of the sheet between. */
    @Composable
    private fun ColourDot(hexColour: String, on: Boolean, onPick: () -> Unit) {
        val c = P.colors
        val fill = if (hexColour == DEFAULT_BUBBLE_COLOUR) c.bubbleOut else hex(hexColour)
        Box(Modifier.widthIn(max = 44.dp).fillMaxWidth().aspectRatio(1f), contentAlignment = Alignment.Center) {
            Box(Modifier.fillMaxSize().press(scaleTo = 0.9f, onClick = onPick).clip(CircleShape).background(fill).then(if (c.dark) Modifier.border(1.dp, Color(0x1AFFF8EB), CircleShape) else Modifier))
            if (on) Box(Modifier.fillMaxSize().padding(0.dp).drawBehind { drawCircle(c.foreground, size.minDimension / 2 + 3.5.dp.toPx(), style = Stroke(2.dp.toPx())) })
        }
    }

    @Composable
    private fun RainbowDot(on: Boolean, onToggle: () -> Unit) {
        val c = P.colors
        val rainbow = listOf(0xFFFF5F6D, 0xFFFFB347, 0xFFF7F35B, 0xFF5BE39A, 0xFF4FC3F7, 0xFF8F7CFF, 0xFFF06AC8, 0xFFFF5F6D).map { Color(it) }
        Box(Modifier.widthIn(max = 44.dp).fillMaxWidth().aspectRatio(1f), contentAlignment = Alignment.Center) {
            Box(Modifier.fillMaxSize().semantics { contentDescription = t("thread.wallpaper.customColour") }.press(scaleTo = 0.9f, onClick = onToggle).clip(CircleShape).drawBehind { drawCircle(Brush.sweepGradient(rainbow)) })
            if (on) Box(Modifier.fillMaxSize().drawBehind { drawCircle(c.foreground, size.minDimension / 2 + 3.5.dp.toPx(), style = Stroke(2.dp.toPx())) })
        }
    }

    private val HUES = listOf(0xFFFF0000, 0xFFFFFF00, 0xFF00FF00, 0xFF00FFFF, 0xFF0000FF, 0xFFFF00FF, 0xFFFF0000).map { Color(it) }

    /** pickers.tsx ColourMixer: a field for how strong and how light, the hue strip, and the colour with its code and Done. */
    @Composable
    internal fun ColourMixer(start: String, onLive: (String?) -> Unit, onCommit: (String) -> Unit, onDone: () -> Unit) {
        val c = P.colors
        val hsv = remember { FloatArray(3).also { android.graphics.Color.colorToHSV(android.graphics.Color.parseColor(start), it) } }
        var h by remember { mutableStateOf(hsv[0]) }
        var s by remember { mutableStateOf(hsv[1]) }
        var v by remember { mutableStateOf(hsv[2]) }
        val current = String.format("#%06x", android.graphics.Color.HSVToColor(floatArrayOf(h, s, v)) and 0xFFFFFF)
        // Read when called, never as it was when the gestures were first set up: the gestures are made once, and a commit that
        // kept the first colour it saw handed back the starting colour, not the one picked.
        val live = androidx.compose.runtime.rememberUpdatedState(onLive)
        val kept = androidx.compose.runtime.rememberUpdatedState(onCommit)
        fun now() = String.format("#%06x", android.graphics.Color.HSVToColor(floatArrayOf(h, s, v)) and 0xFFFFFF)
        val commit = { kept.value(now()) }
        Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
            // The square and the hue strip under it, each with a knob that lifts into glass (GlassPad).
            val r = 14.dp
            app.parley.android.ui.components.GlassPad(
                s, 1f - v, hex(current), { x, y -> s = x; v = 1f - y; live.value(now()) }, Modifier.fillMaxWidth().aspectRatio(1.6f), onDone = commit, solid = true,
            ) {
                val round = androidx.compose.ui.geometry.CornerRadius(18.dp.toPx())
                drawRoundRect(Brush.horizontalGradient(listOf(Color.White, Color.hsv(h, 1f, 1f)), startX = r.toPx(), endX = size.width - r.toPx()), cornerRadius = round)
                drawRoundRect(Brush.verticalGradient(listOf(Color.Transparent, Color.Black), startY = r.toPx(), endY = size.height - r.toPx()), cornerRadius = round)
            }
            app.parley.android.ui.components.GlassPad(
                h / 360f, null, Color.hsv(h, 1f, 1f), { x, _ -> h = x * 360f; live.value(now()) }, Modifier.fillMaxWidth().height(28.dp), onDone = commit,
            ) {
                val tall = 16.dp.toPx()
                drawRoundRect(Brush.horizontalGradient(HUES), Offset(0f, (size.height - tall) / 2f), androidx.compose.ui.geometry.Size(size.width, tall), androidx.compose.ui.geometry.CornerRadius(tall / 2f))
            }
            Row(Modifier.fillMaxWidth().padding(top = 2.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.size(36.dp).clip(CircleShape).background(hex(current)).border(1.dp, Color.Black.copy(alpha = 0.1f), CircleShape))
                Txt(current.uppercase(), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, modifier = Modifier.weight(1f))
                Button(t("common.done"), kind = ButtonKind.Glass, small = true) { onDone() }
            }
        }
    }

    /** A photo framed the shape of this screen from its middle, at most 3840 on its long side, a JPEG under 6 MB. */
    private fun screenPhoto(context: android.content.Context, uri: Uri, aspect: Float): ByteArray? = try {
        val src: Bitmap = if (android.os.Build.VERSION.SDK_INT >= 28) {
            android.graphics.ImageDecoder.decodeBitmap(android.graphics.ImageDecoder.createSource(context.contentResolver, uri)) { d, info, _ ->
                d.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
                val m = maxOf(info.size.width, info.size.height)
                if (m > 3840) d.setTargetSampleSize(m / 3840)
            }
        } else context.contentResolver.openInputStream(uri)!!.use { BitmapFactory.decodeStream(it) }
        val w: Int
        val hh: Int
        if (src.width / src.height.toFloat() > aspect) { hh = src.height; w = (hh * aspect).toInt() } else { w = src.width; hh = (w / aspect).toInt() }
        val cut = Bitmap.createBitmap(src, (src.width - w) / 2, (src.height - hh) / 2, w, hh)
        var q = 90
        var bytes: ByteArray
        do {
            val b = java.io.ByteArrayOutputStream()
            cut.compress(Bitmap.CompressFormat.JPEG, q, b)
            bytes = b.toByteArray()
            q -= 8
        } while (bytes.size > 6 * 1024 * 1024 && q > 40)
        bytes
    } catch (e: Exception) {
        null
    }
}
