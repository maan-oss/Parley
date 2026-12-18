package app.parley.android.ui.thread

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
object EmbeddedGallery {
    val available: Boolean by lazy {
        Build.VERSION.SDK_INT >= 34 && runCatching { android.os.ext.SdkExtensions.getExtensionVersion(Build.VERSION_CODES.UPSIDE_DOWN_CAKE) >= 15 }.getOrDefault(false)
    }

    /** Where each tile of the + menu is on the screen, so the gallery can grow out of the one tapped. */
    val tiles = HashMap<String, Rect>()
}

/**
 * The gallery: it grows out of the Gallery tile into the whole dock (the tile's tint becoming the dock's surface, its round
 * corners squaring off), then the picker shows in it. Each photo picked drops into a row along its top with a little spring,
 * and Send grows out of the corner with the count; a tap on a photo in the row lets it go again.
 */
@OptIn(ExperimentalPhotoPickerComposeApi::class)
@RequiresApi(34)
@Composable
internal fun GalleryPage(from: Rect?, tint: Color, progress: MutableFloatState, onBack: () -> Unit, onSend: (List<Uri>) -> Unit, onFail: () -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    var picked by remember { mutableStateOf<List<Uri>>(emptyList()) }
    var leaving by remember { mutableStateOf(false) }
    val grow = remember { Animatable(0f) }
    val state = rememberEmbeddedPhotoPickerState(
        onSessionError = { onFail() },
        onUriPermissionGranted = { uris -> picked = (picked + uris).distinct() },
        onUriPermissionRevoked = { uris -> picked = picked - uris.toSet() },
        onSelectionComplete = { if (picked.isNotEmpty()) onSend(picked) },
    )
    LaunchedEffect(Unit) {
        state.isExpanded = true
        grow.animateTo(1f, spring(dampingRatio = 0.86f, stiffness = 340f)) { progress.floatValue = value.coerceIn(0f, 1f) }
    }
    // Shown once it has grown into place, and kept until it leaves: the picker is drawn by the phone over the app, so it can't
    // be part of the morph itself.
    var ready by remember { mutableStateOf(false) }
    if (!ready && !leaving && grow.value > 0.97f) ready = true
    val back = {
        if (!leaving) {
            leaving = true
            ready = false
            scope.launch {
                grow.animateTo(0f, spring(dampingRatio = 1f, stiffness = 520f)) { progress.floatValue = value.coerceIn(0f, 1f) }
                onBack()
            }
        }
    }
    androidx.activity.compose.BackHandler { back() }
    var here by remember { mutableStateOf(Offset.Zero) }
    BoxWithConstraints(Modifier.fillMaxSize().onGloballyPositioned { here = it.positionInWindow() }) {
        val w = constraints.maxWidth.toFloat()
        val h = constraints.maxHeight.toFloat()
        val start = from?.translate(-here.x, -here.y) ?: Rect(w / 2 - 80f, h / 2 - 80f, w / 2 + 80f, h / 2 + 80f)
        // The sheet: the tile's circle opening into the dock.
        Box(
            Modifier.fillMaxSize().drawBehind {
                val k = grow.value
                val kk = k.coerceIn(0f, 1f)
                val r = Rect(
                    androidx.compose.ui.util.lerp(start.left, 0f, k), androidx.compose.ui.util.lerp(start.top, 0f, k),
                    androidx.compose.ui.util.lerp(start.right, w, k), androidx.compose.ui.util.lerp(start.bottom, h, k),
                )
                val corner = androidx.compose.ui.util.lerp(start.minDimension / 2f, 0f, kk)
                drawRoundRect(lerp(tint, c.surface, kk), r.topLeft, r.size, CornerRadius(corner))
            },
        )
        Column(Modifier.fillMaxSize().graphicsLayer { alpha = ((grow.value - 0.45f) / 0.55f).coerceIn(0f, 1f); translationY = (1f - grow.value.coerceIn(0f, 1f)) * 24.dp.toPx() }) {
            // The gallery's name in the middle; once a photo is picked it morphs into the pill that adds them (the name
            // drawing in to a metal pill with the count), and back to the name when none are left.
            Box(Modifier.fillMaxWidth().height(52.dp).padding(horizontal = 10.dp)) {
                Box(
                    Modifier.align(Alignment.CenterStart).size(38.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)).semantics { contentDescription = t("common.back") }.press(scaleTo = 0.9f) { back() },
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.chevronLeft, c.foreground, size = 20.dp, stroke = 2f) }
                AnimatedContent(
                    picked.isNotEmpty(),
                    Modifier.align(Alignment.Center),
                    transitionSpec = {
                        (fadeIn(tween(180, delayMillis = 60)) + scaleIn(spring(dampingRatio = 0.72f, stiffness = 520f), initialScale = 0.7f)) togetherWith
                            (fadeOut(tween(120)) + scaleOut(tween(180), targetScale = 0.8f)) using
                            androidx.compose.animation.SizeTransform(clip = false) { _, _ -> spring(dampingRatio = 0.8f, stiffness = 480f) }
                    },
                    contentAlignment = Alignment.Center,
                    label = "add",
                ) { adding ->
                    if (!adding) Txt(t("media.attach.gallery"), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    else Row(
                        Modifier.height(38.dp).metal(c, CircleShape).semantics { contentDescription = t("thread.tray.add") }.press(scaleTo = 0.94f) { if (picked.isNotEmpty()) onSend(picked) }.padding(start = 14.dp, end = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Txt(t("thread.tray.add"), P.type.callout.copy(fontSize = 15.sp), color = c.metalText, weight = FontWeight.SemiBold, maxLines = 1)
                        Spacer(Modifier.width(8.dp))
                        Box(Modifier.size(26.dp).clip(CircleShape).background(c.metalText.copy(alpha = 0.16f)), contentAlignment = Alignment.Center) {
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
            AnimatedVisibility(picked.isNotEmpty(), enter = expandVertically(spring(dampingRatio = 0.9f, stiffness = 420f)) + fadeIn(tween(160)), exit = shrinkVertically(tween(220)) + fadeOut(tween(140))) {
                LazyRow(
                    Modifier.fillMaxWidth().height(66.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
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
                        embeddedPhotoPickerFeatureInfo = remember(accent, c.dark) {
                            val night = if (c.dark) android.content.res.Configuration.UI_MODE_NIGHT_YES else android.content.res.Configuration.UI_MODE_NIGHT_NO
                            // The app's colour on the picker's ticks; a colour it won't take (too light or too dark) leaves its own.
                            runCatching {
                                android.widget.photopicker.EmbeddedPhotoPickerFeatureInfo.Builder()
                                    .setMaxSelectionLimit(30).setOrderedSelection(true).setThemeNightMode(night)
                                    .setAccentColor(android.graphics.Color.pack(accent)).build()
                            }.getOrElse {
                                android.widget.photopicker.EmbeddedPhotoPickerFeatureInfo.Builder()
                                    .setMaxSelectionLimit(30).setOrderedSelection(true).setThemeNightMode(night).build()
                            }
                        },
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
            runCatching { context.contentResolver.loadThumbnail(uri, android.util.Size(180, 180), null) }.getOrNull()
        }
    }
    val pop = remember { Animatable(0f) }
    LaunchedEffect(Unit) { pop.animateTo(1f, spring(dampingRatio = 0.55f, stiffness = 480f)) }
    val c = P.colors
    Box(
        modifier.size(54.dp).graphicsLayer { val s = 0.5f + 0.5f * pop.value; scaleX = s; scaleY = s; alpha = pop.value.coerceIn(0f, 1f) }
            .clip(RoundedCornerShape(12.dp)).background(c.muted).press(scaleTo = 0.9f, onClick = onRemove),
    ) {
        // Loading: a small spinner where it will be, and the picture fades in over it.
        androidx.compose.animation.Crossfade(bmp, animationSpec = tween(200), label = "thumb") { b ->
            if (b != null) Image(b.remembered(), null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
            else Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { app.parley.android.ui.components.Spinner(c.mutedForeground, 16.dp) }
        }
        Box(Modifier.align(Alignment.TopEnd).padding(3.dp).size(18.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.5f)), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, Color.White, size = 11.dp, stroke = 2.4f)
        }
    }
}

/**
 * The + menu on a phone with the photo picker in it (like Claude's and WhatsApp's): the dock opens straight onto the photos,
 * with the other ways to add something as a row of small keys over them. Picking puts a number on each photo, in the order
 * picked, and Send with the count comes in at the top; it sends them as they are, with no editor in between. The dock opens at
 * this height and keeps it, so nothing in it jumps.
 */
@OptIn(ExperimentalPhotoPickerComposeApi::class)
@RequiresApi(34)
@Composable
internal fun AttachPanel(items: List<AttachItem>, tones: Map<String, Color>, onRun: (AttachItem) -> Unit, onSend: (List<Uri>) -> Unit, onFail: () -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    var picked by remember { mutableStateOf<List<Uri>>(emptyList()) }
    val state = rememberEmbeddedPhotoPickerState(
        onSessionError = { onFail() },
        onUriPermissionGranted = { uris -> picked = (picked + uris).distinct() },
        onUriPermissionRevoked = { uris -> picked = picked - uris.toSet() },
        onSelectionComplete = { if (picked.isNotEmpty()) onSend(picked) },
    )
    LaunchedEffect(Unit) { state.isExpanded = true }
    // The picker is drawn by the phone over the app, so it can't move with the dock: it shows once the dock has risen.
    var ready by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { kotlinx.coroutines.delay(330); ready = true }
    Column(Modifier.fillMaxSize()) {
        Box(Modifier.fillMaxWidth().height(48.dp).padding(horizontal = 16.dp)) {
            Txt(t("media.attach.gallery"), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.align(Alignment.CenterStart))
            androidx.compose.animation.AnimatedVisibility(
                picked.isNotEmpty(),
                Modifier.align(Alignment.CenterEnd),
                enter = fadeIn(tween(160)) + scaleIn(spring(dampingRatio = 0.72f, stiffness = 520f), initialScale = 0.7f),
                exit = fadeOut(tween(120)) + scaleOut(tween(160), targetScale = 0.8f),
            ) {
                Row(
                    Modifier.height(36.dp).metal(c, CircleShape).semantics { contentDescription = t("thread.composer.send") }.press(scaleTo = 0.94f) { if (picked.isNotEmpty()) onSend(picked) }.padding(start = 14.dp, end = 5.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Txt(t("thread.composer.send"), P.type.callout.copy(fontSize = 15.sp), color = c.metalText, weight = FontWeight.SemiBold, maxLines = 1)
                    Spacer(Modifier.width(8.dp))
                    Box(Modifier.size(26.dp).clip(CircleShape).background(c.metalText.copy(alpha = 0.16f)), contentAlignment = Alignment.Center) {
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
        // The other ways: Camera, Document, Location and the rest, each a small key with its own colour.
        LazyRow(
            Modifier.fillMaxWidth().semantics { contentDescription = t("thread.composer.attach") },
            contentPadding = PaddingValues(start = 12.dp, end = 12.dp, bottom = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            items(items.filter { it.key != "gallery" }, key = { it.key }) { item ->
                val tone = tones[item.key] ?: c.foreground
                Row(
                    Modifier.height(38.dp).clip(CircleShape).background(lerp(c.surface, tone, 0.12f))
                        .semantics(mergeDescendants = true) { contentDescription = item.label }
                        .press(scaleTo = 0.94f) { onRun(item) }.padding(start = 10.dp, end = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(7.dp),
                ) {
                    Icon(item.icon, lerp(c.foreground, tone, 0.92f), size = 18.dp, stroke = 1.9f)
                    Txt(item.label, P.type.callout.copy(fontSize = 14.sp), weight = FontWeight.Medium, maxLines = 1)
                }
            }
        }
        Box(Modifier.fillMaxWidth().weight(1f)) {
            if (ready) {
                val accent = c.primary.toArgb()
                EmbeddedPhotoPicker(
                    state,
                    Modifier.fillMaxSize(),
                    embeddedPhotoPickerFeatureInfo = remember(accent, c.dark) {
                        val night = if (c.dark) android.content.res.Configuration.UI_MODE_NIGHT_YES else android.content.res.Configuration.UI_MODE_NIGHT_NO
                        runCatching {
                            android.widget.photopicker.EmbeddedPhotoPickerFeatureInfo.Builder()
                                .setMaxSelectionLimit(30).setOrderedSelection(true).setThemeNightMode(night)
                                .setAccentColor(android.graphics.Color.pack(accent)).build()
                        }.getOrElse {
                            android.widget.photopicker.EmbeddedPhotoPickerFeatureInfo.Builder()
                                .setMaxSelectionLimit(30).setOrderedSelection(true).setThemeNightMode(night).build()
                        }
                    },
                )
            } else {
                // Where the photos will be, while the dock rises: the picker's own grid, quietly.
                Column(Modifier.fillMaxSize().padding(horizontal = 2.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    repeat(4) {
                        Row(Modifier.fillMaxWidth().weight(1f), horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                            repeat(3) { Box(Modifier.weight(1f).fillMaxSize().background(c.foreground.copy(alpha = 0.05f))) }
                        }
                    }
                }
            }
        }
    }
    @Suppress("UNUSED_VARIABLE") val keep = scope
}
