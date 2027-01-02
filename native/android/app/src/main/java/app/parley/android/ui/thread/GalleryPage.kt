package app.parley.android.ui.thread

import app.parley.android.ui.components.glass
import app.parley.android.ui.remembered
import android.net.Uri
import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandHorizontally
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.shrinkHorizontally
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableFloatState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.photopicker.compose.EmbeddedPhotoPicker
import androidx.photopicker.compose.ExperimentalPhotoPickerComposeApi
import androidx.photopicker.compose.rememberEmbeddedPhotoPickerState
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch

/**
 * The phone's own photo picker drawn inside the dock, where the + menu was (Android 14 and later, with the picker's update
 * from Google Play). Parley never reads the photo library itself: only the photos picked here are shared with it.
 */
/**
 * Photos and videos picked in the dock's gallery, waiting in the chat's box for words to go with them (WhatsApp's caption):
 * they show as small tiles over the words, and the box's Send sends them with what was typed.
 */
object StagedMedia {
    val byChat = androidx.compose.runtime.mutableStateMapOf<String, List<Uri>>()
    /** How a chat sends them (ThreadScreen's sendPicked): the media and the words to go with them. */
    val send = HashMap<String, (List<Uri>, String) -> Unit>()
    fun of(chatId: String): List<Uri> = byChat[chatId].orEmpty()
    fun add(chatId: String, uris: List<Uri>) { byChat[chatId] = (of(chatId) + uris).distinct().take(30) }
    fun remove(chatId: String, uri: Uri) { val left = of(chatId) - uri; if (left.isEmpty()) byChat.remove(chatId) else byChat[chatId] = left }
}

object EmbeddedGallery {
    val available: Boolean by lazy {
        Build.VERSION.SDK_INT >= 34 && runCatching { android.os.ext.SdkExtensions.getExtensionVersion(Build.VERSION_CODES.UPSIDE_DOWN_CAKE) >= 15 }.getOrDefault(false)
    }

    /** Whether the phone's picker can be scrolled as its plain grid, with no search and no tabs over it (Google Play's update 23 and later). */
    val plainScrolls: Boolean by lazy { Build.VERSION.SDK_INT >= 34 && runCatching { android.os.ext.SdkExtensions.getExtensionVersion(Build.VERSION_CODES.UPSIDE_DOWN_CAKE) >= 23 }.getOrDefault(false) }

    /** What every picker here asks for: many, in order, in the app's own light or dark, and the plain grid to scroll. */
    @RequiresApi(34)
    fun look(most: Int, dark: Boolean, accent: Int? = null): android.widget.photopicker.EmbeddedPhotoPickerFeatureInfo {
        val night = if (dark) android.content.res.Configuration.UI_MODE_NIGHT_YES else android.content.res.Configuration.UI_MODE_NIGHT_NO
        fun base() = android.widget.photopicker.EmbeddedPhotoPickerFeatureInfo.Builder().setMaxSelectionLimit(most).setOrderedSelection(true).setThemeNightMode(night).also { b ->
            if (plainScrolls) runCatching { scrolls(b) }
        }
        // The app's colour on the picker's ticks; a colour it won't take (too light or too dark) leaves its own.
        return if (accent == null) base().build() else runCatching { base().setAccentColor(android.graphics.Color.pack(accent)).build() }.getOrElse { base().build() }
    }

    @android.annotation.SuppressLint("NewApi")
    private fun scrolls(b: android.widget.photopicker.EmbeddedPhotoPickerFeatureInfo.Builder) { b.setCollapsedModeScrollingEnabled(true) }

    /** The Gallery key in the + menu, itself: where it is is asked as the gallery is drawn, as the dock may have grown since. */
    var key: androidx.compose.ui.layout.LayoutCoordinates? = null
}

/**
 * The gallery: it grows out of the Gallery tile into the whole dock (the tile's tint becoming the dock's surface, its round
 * corners squaring off), then the picker shows in it. Each photo picked drops into a row along its top with a little spring,
 * and Send grows out of the corner with the count; a tap on a photo in the row lets it go again.
 */
@OptIn(ExperimentalPhotoPickerComposeApi::class)
@RequiresApi(34)
@Composable
internal fun GalleryPage(tint: Color, progress: MutableFloatState, onBack: () -> Unit, onLeave: () -> Unit = {}, onSend: (List<Uri>) -> Unit, onFail: () -> Unit, onAll: () -> Unit = {}, onCount: (Int) -> Unit = {}, tall: Boolean = false, onTall: (Boolean) -> Unit = {}) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    var picked by remember { mutableStateOf<List<Uri>>(emptyList()) }
    // The dock makes room for the row of picked photos as it comes (its height follows the count).
    LaunchedEffect(picked.size) { onCount(picked.size) }
    var leaving by remember { mutableStateOf(false) }
    val grow = remember { Animatable(0f) }
    val state = rememberEmbeddedPhotoPickerState(
        onSessionError = { onFail() },
        onUriPermissionGranted = { uris -> picked = (picked + uris).distinct() },
        onUriPermissionRevoked = { uris -> picked = picked - uris.toSet() },
        onSelectionComplete = { if (picked.isNotEmpty()) onSend(picked) },
    )
    LaunchedEffect(Unit) {
        grow.animateTo(1f, spring(dampingRatio = 0.86f, stiffness = 340f)) { progress.floatValue = value.coerceIn(0f, 1f) }
    }
    // Only the photos: whole, the phone's picker puts a search and two tabs over them. Where its plain grid can't be scrolled yet, pulling
    // the drawer up opens the whole of it.
    LaunchedEffect(tall) { state.isExpanded = tall && !EmbeddedGallery.plainScrolls }
    // Shown once it has grown into place, and kept until it leaves: the picker is drawn by the phone over the app, so it can't
    // be part of the morph itself.
    var ready by remember { mutableStateOf(false) }
    if (!ready && !leaving && grow.value > 0.6f) ready = true
    val back = {
        if (!leaving) {
            leaving = true
            ready = false
            // The dock comes down with it, not after it.
            onLeave()
            scope.launch {
                grow.animateTo(0f, spring(dampingRatio = 1f, stiffness = 520f)) { progress.floatValue = value.coerceIn(0f, 1f) }
                onBack()
            }
        }
    }
    androidx.activity.compose.BackHandler { back() }
    val here = remember { arrayOfNulls<androidx.compose.ui.layout.LayoutCoordinates>(1) }
    BoxWithConstraints(Modifier.fillMaxSize().onGloballyPositioned { here[0] = it }) {
        val w = constraints.maxWidth.toFloat()
        val h = constraints.maxHeight.toFloat()
        val middle = Rect(w / 2 - 80f, h / 2 - 80f, w / 2 + 80f, h / 2 + 80f)
        fun start(): Rect {
            val key = EmbeddedGallery.key?.takeIf { it.isAttached } ?: return middle
            val page = here[0]?.takeIf { it.isAttached } ?: return middle
            val o = page.localPositionOf(key, Offset.Zero)
            val z = page.localPositionOf(key, Offset(key.size.width.toFloat(), key.size.height.toFloat()))
            return Rect(o.x, o.y, z.x, z.y)
        }
        // The sheet: the tile's circle opening into the dock.
        Box(
            Modifier.fillMaxSize().drawBehind {
                val k = grow.value
                val kk = k.coerceIn(0f, 1f)
                val start = start()
                val r = Rect(
                    androidx.compose.ui.util.lerp(start.left, 0f, k), androidx.compose.ui.util.lerp(start.top, 0f, k),
                    androidx.compose.ui.util.lerp(start.right, w, k), androidx.compose.ui.util.lerp(start.bottom, h, k),
                )
                val corner = androidx.compose.ui.util.lerp(start.minDimension / 2f, 0f, kk)
                drawRoundRect(lerp(tint, c.surface, kk), r.topLeft, r.size, CornerRadius(corner))
            },
        )
        Column(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = ((grow.value - 0.45f) / 0.55f).coerceIn(0f, 1f); translationY = (1f - grow.value.coerceIn(0f, 1f)) * 24.dp.toPx() }) {
            // Back at the start (its arrow alone, no ground of its own), the gallery's name in the middle, and at the end All
            // photos, which opens the phone's own full picker; once a photo is picked it morphs into Send with the count, and
            // back to All photos when none are left. Send puts them in the chat's box, for words to go with them.
            // The bar is also what the drawer is pulled by: up to the whole screen, down to its first height, and down again away.
            Box(Modifier.fillMaxWidth().height(60.dp).pointerInput(tall) {
                var gone = 0f
                detectVerticalDragGestures(onDragStart = { gone = 0f }, onDragEnd = {
                    if (gone < -20.dp.toPx()) onTall(true) else if (gone > 20.dp.toPx()) { if (tall) onTall(false) else back() }
                }) { ch, d -> gone += d; ch.consume() }
            }.padding(start = 6.dp, end = 6.dp, top = 8.dp)) {
                Box(Modifier.align(Alignment.TopCenter).size(36.dp, 5.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.18f)))
                Box(
                    Modifier.align(Alignment.CenterStart).size(40.dp).clip(CircleShape).semantics { contentDescription = t("common.back") }.press(scaleTo = 0.88f) { back() },
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.chevronLeft, c.foreground, size = 22.dp, stroke = 2f) }
                Txt(t("media.attach.gallery"), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.align(Alignment.Center))
                AnimatedContent(
                    picked.isNotEmpty(),
                    Modifier.align(Alignment.CenterEnd).padding(end = 4.dp),
                    transitionSpec = {
                        (fadeIn(tween(180, delayMillis = 60)) + scaleIn(spring(dampingRatio = 0.72f, stiffness = 520f), initialScale = 0.7f)) togetherWith
                            (fadeOut(tween(120)) + scaleOut(tween(180), targetScale = 0.8f)) using
                            androidx.compose.animation.SizeTransform(clip = false) { _, _ -> spring(dampingRatio = 0.8f, stiffness = 480f) }
                    },
                    contentAlignment = Alignment.CenterEnd,
                    label = "add",
                ) { adding ->
                    if (!adding) Box(
                        Modifier.height(34.dp).glass(c, CircleShape).press(scaleTo = 0.94f) { onAll() }.padding(horizontal = 13.dp),
                        contentAlignment = Alignment.Center,
                    ) { Txt(t("media.attach.allPhotos"), P.type.callout.copy(fontSize = 14.5.sp), weight = FontWeight.SemiBold, maxLines = 1) }
                    else Row(
                        Modifier.height(34.dp).metal(c, CircleShape).semantics { contentDescription = t("thread.composer.send") }.press(scaleTo = 0.94f) { if (picked.isNotEmpty()) onSend(picked) }.padding(start = 14.dp, end = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Txt(t("thread.composer.send"), P.type.callout.copy(fontSize = 15.sp), color = c.metalText, weight = FontWeight.SemiBold, maxLines = 1)
                        Spacer(Modifier.width(8.dp))
                        Box(Modifier.size(24.dp).clip(CircleShape).background(c.metalText.copy(alpha = 0.16f)), contentAlignment = Alignment.Center) {
                            AnimatedContent(
                                picked.size,
                                transitionSpec = {
                                    val up = targetState > initialState
                                    (slideInVertically(spring(dampingRatio = 0.8f, stiffness = 600f)) { if (up) it else -it } + fadeIn(tween(120))) togetherWith
                                        (slideOutVertically(tween(160)) { if (up) -it else it } + fadeOut(tween(100)))
                                },
                                label = "count",
                            ) { n -> Txt("$n", P.type.caption.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = c.metalText, weight = FontWeight.SemiBold) }
                        }
                    }
                }
            }
            // What's picked, in the order it was picked.
            app.parley.android.ui.components.Folds(picked.isNotEmpty()) {
                LazyRow(
                    Modifier.fillMaxWidth().height(50.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 5.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    items(picked, key = { it.toString() }) { uri ->
                        PickedThumb(uri, Modifier.animateItem()) {
                            picked = picked - uri
                            scope.launch { runCatching { state.deselectUri(uri) } }
                        }
                    }
                }
            }
            Box(Modifier.fillMaxWidth().weight(1f)) {
                if (ready) {
                    val accent = c.primary.toArgb()
                    EmbeddedPhotoPicker(
                        state,
                        Modifier.fillMaxSize(),
                        embeddedPhotoPickerFeatureInfo = remember(accent, c.dark) { EmbeddedGallery.look(30, c.dark, accent) },
                    )
                }
            }
        }
    }
}

/** A picked photo in the row: it drops in from a little smaller with a spring, and a tap lets it go. */
@Composable
private fun PickedThumb(uri: Uri, modifier: Modifier, onRemove: () -> Unit) {
    val context = LocalContext.current
    val bmp by produceState<android.graphics.Bitmap?>(null, uri) {
        value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            pickedThumb(context, uri, 180)
        }
    }
    val pop = remember { Animatable(0f) }
    LaunchedEffect(Unit) { pop.animateTo(1f, spring(dampingRatio = 0.55f, stiffness = 480f)) }
    val c = P.colors
    Box(
        modifier.size(40.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val s = 0.5f + 0.5f * pop.value; scaleX = s; scaleY = s; alpha = pop.value.coerceIn(0f, 1f) }
            .clip(RoundedCornerShape(12.dp)).background(c.muted).press(scaleTo = 0.9f, onClick = onRemove),
    ) {
        // Loading: a small spinner where it will be, and the picture fades in over it.
        androidx.compose.animation.Crossfade(bmp, animationSpec = tween(200), label = "thumb") { b ->
            if (b != null) Image(b.remembered(), null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
            else Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { app.parley.android.ui.components.Spinner(c.mutedForeground, 16.dp) }
        }
        Box(Modifier.align(Alignment.TopEnd).padding(2.dp).size(15.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.5f)), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, Color.White, size = 9.dp, stroke = 2.4f)
        }
    }
}



/** A picked photo or video, small. Android 9 and older can't make one, so it is made here. */
private fun pickedThumb(context: android.content.Context, uri: Uri, side: Int): android.graphics.Bitmap? = runCatching {
    if (Build.VERSION.SDK_INT >= 29) return@runCatching context.contentResolver.loadThumbnail(uri, android.util.Size(side, side), null)
    if (context.contentResolver.getType(uri)?.startsWith("video/") != true) return@runCatching app.parley.android.data.Photos.decode(context, uri, side)
    val r = android.media.MediaMetadataRetriever()
    try { r.setDataSource(context, uri); r.frameAtTime } finally { r.release() }
}.getOrNull()

/** A photo waiting in the chat's box (StagedMedia): small, with its × to take it out again. */
@Composable
internal fun StagedThumb(uri: Uri, modifier: Modifier, onRemove: () -> Unit) {
    val context = LocalContext.current
    val bmp by produceState<android.graphics.Bitmap?>(null, uri) {
        value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            pickedThumb(context, uri, 144)
        }
    }
    val c = P.colors
    Box(modifier.size(46.dp).clip(RoundedCornerShape(10.dp)).background(c.muted)) {
        androidx.compose.animation.Crossfade(bmp, animationSpec = tween(200), label = "staged") { b ->
            if (b != null) Image(b.remembered(), null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
        }
        Box(
            Modifier.align(Alignment.TopEnd).padding(2.dp).size(18.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.55f))
                .semantics { contentDescription = t("calls.remove.remove") }.press(scaleTo = 0.85f, onClick = onRemove),
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.x, Color.White, size = 11.dp, stroke = 2.4f) }
    }
}
