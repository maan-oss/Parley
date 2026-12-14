package app.parley.android.ui.thread

import androidx.compose.foundation.border
import app.parley.android.data.code
import androidx.compose.runtime.DisposableEffect
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.sp
import android.graphics.Bitmap
import android.net.Uri
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import app.parley.android.ParleyApp
import app.parley.android.data.Photos
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlin.math.abs

/** A photo full screen: pinch or double-tap to zoom, drag down to put it away. */
@Composable
fun PhotoViewer(src: String, onClose: () -> Unit) {
    val repo = ParleyApp.instance.repo
    var bmp by remember(src) { mutableStateOf<Bitmap?>(repo.cachedPicture(src)) }
    LaunchedEffect(src) { if (bmp == null) bmp = repo.picture(src, maxSide = 4096) }
    var scale by remember { mutableFloatStateOf(1f) }
    var offset by remember { mutableStateOf(Offset.Zero) }
    val drop = remember { Animatable(0f) }
    val appear = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    LaunchedEffect(Unit) { appear.animateTo(1f, spring(dampingRatio = 0.9f, stiffness = 500f)) }
    val fade = (1f - abs(drop.value) / 900f).coerceIn(0f, 1f) * appear.value
    Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = fade))) {
        bmp?.let { b ->
            Image(
                b.asImageBitmap(),
                null,
                contentScale = ContentScale.Fit,
                modifier = Modifier
                    .fillMaxSize()
                    .pointerInput(src) {
                        detectTapGestures(onDoubleTap = {
                            if (scale > 1f) {
                                scale = 1f
                                offset = Offset.Zero
                            } else scale = 2.5f
                        })
                    }
                    .pointerInput(src) {
                        detectTransformGestures { _, pan, zoom, _ ->
                            scale = (scale * zoom).coerceIn(1f, 6f)
                            offset = if (scale > 1f) offset + pan else Offset.Zero
                        }
                    }
                    .pointerInput(src) {
                        detectVerticalDragGestures(
                            onDragEnd = {
                                scope.launch {
                                    if (abs(drop.value) > 180f) {
                                        drop.animateTo(drop.value * 4f)
                                        onClose()
                                    } else drop.animateTo(0f, spring(dampingRatio = 0.75f, stiffness = 500f))
                                }
                            },
                        ) { change, dy ->
                            if (scale <= 1f) {
                                change.consume()
                                scope.launch { drop.snapTo(drop.value + dy) }
                            }
                        }
                    }
                    .graphicsLayer {
                        scaleX = scale * (0.92f + 0.08f * appear.value)
                        scaleY = scale * (0.92f + 0.08f * appear.value)
                        translationX = offset.x
                        translationY = offset.y + drop.value
                    },
            )
        } ?: Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
        Box(
            Modifier.statusBarsPadding().padding(12.dp).size(42.dp).graphicsLayer { alpha = fade }.clip(CircleShape).background(Color.White.copy(alpha = 0.16f)).press(onClick = onClose),
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.x, Color.White, size = 20.dp, stroke = 2f) }
    }
}

/** A photo picked to send: seen full size first, with a caption, then sent. */
@Composable
fun PhotoSend(uri: Uri, chatId: String, replyTo: String?, onDone: () -> Unit) {
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var preview by remember(uri) { mutableStateOf<Bitmap?>(null) }
    var caption by remember { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    var once by remember { mutableStateOf(false) }
    LaunchedEffect(uri) { preview = withContext(Dispatchers.Default) { Photos.prepare(context, uri)?.bitmap } }
    Box(Modifier.fillMaxSize().background(Color.Black)) {
        preview?.let { Image(it.asImageBitmap(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize()) } ?: Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
        Box(Modifier.statusBarsPadding().padding(12.dp).size(42.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.16f)).press(onClick = onDone), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, Color.White, size = 20.dp, stroke = 2f)
        }
        Row(Modifier.align(Alignment.BottomCenter).fillMaxWidth().imePadding().navigationBarsPadding().padding(12.dp), verticalAlignment = Alignment.Bottom) {
            OnceCaption(caption, { caption = it }, once, { once = !once }, Modifier.weight(1f))
            Spacer(Modifier.width(10.dp))
            Box(
                Modifier.size(48.dp).clip(CircleShape).background(Color.White).press(enabled = !sending && preview != null, haptic = true) {
                    sending = true
                    scope.launch {
                        if (once) repo.sendPhotoOnce(context, chatId, uri) else repo.sendPhoto(context, chatId, uri, caption.trim(), replyTo)
                        onDone()
                    }
                },
                contentAlignment = Alignment.Center,
            ) {
                if (sending) Spinner(Color.Black, 20.dp) else Icon(Lucide.arrowUp, Color.Black, size = 22.dp, stroke = 2.2f)
            }
        }
    }
}

/**
 * The caption box of a photo or video about to go, with the view once switch at its end (a "1" in a circle, as WhatsApp has it).
 * With view once on there is no caption: nothing of the file shows before it is opened.
 */
@Composable
fun OnceCaption(caption: String, onCaption: (String) -> Unit, once: Boolean, onToggle: () -> Unit, modifier: Modifier = Modifier) {
    Row(modifier.heightIn(min = 48.dp).clip(RoundedCornerShape(24.dp)).background(Color(0xFF2A2A2C)).padding(start = 18.dp, end = 8.dp, top = 7.dp, bottom = 7.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.weight(1f).padding(vertical = 6.dp)) {
            if (once) Txt("Opens once. No caption.", P.type.body, color = Color.White.copy(alpha = 0.6f), maxLines = 1)
            else {
                if (caption.isEmpty()) Txt("Add a caption", P.type.body, color = Color.White.copy(alpha = 0.6f))
                BasicTextField(
                    caption,
                    onCaption,
                    textStyle = P.type.body.copy(color = Color.White),
                    cursorBrush = SolidColor(Color.White),
                    maxLines = 4,
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }
        Spacer(Modifier.width(8.dp))
        Box(
            Modifier
                .size(34.dp)
                .clip(CircleShape)
                .background(if (once) Color.White else Color.Transparent)
                .then(if (once) Modifier else Modifier.border(1.6.dp, Color.White.copy(alpha = 0.85f), CircleShape))
                .semantics { contentDescription = if (once) "View once on" else "View once off"; role = androidx.compose.ui.semantics.Role.Switch }
                .press(haptic = true, onClick = onToggle),
            contentAlignment = Alignment.Center,
        ) { OnceMark(if (once) Color.Black else Color.White, 15.sp) }
    }
}

/** The "1" that marks view once. */
@Composable
fun OnceMark(color: Color, size: androidx.compose.ui.unit.TextUnit) {
    Txt("1", P.type.headline.copy(fontSize = size, lineHeight = size), color = color, weight = androidx.compose.ui.text.font.FontWeight.Bold)
}

/**
 * A view once photo or video, opened its one time: fetched and opened in memory (a video goes through a file that is deleted on
 * close), with screenshots and screen recording blocked while it shows.
 */
@Composable
fun OnceViewer(messageId: String, video: Boolean, onClose: () -> Unit) {
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    var bmp by remember { mutableStateOf<Bitmap?>(null) }
    var file by remember { mutableStateOf<java.io.File?>(null) }
    DisposableEffect(Unit) {
        val window = (context as? android.app.Activity)?.window
        window?.addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE)
        onDispose {
            window?.clearFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE)
            file?.delete()
        }
    }
    LaunchedEffect(messageId) {
        val bytes = try { repo.engine.openViewOnce(messageId) } catch (e: uniffi.parley_core.EngineException) {
            app.parley.android.ui.components.Toasts.show(if (e.code() == "media.viewOnceOpened") "This has been opened already." else "This couldn't be opened. Check your connection.")
            onClose()
            return@LaunchedEffect
        }
        if (video) {
            file = withContext(Dispatchers.IO) {
                java.io.File(context.cacheDir, "once").apply { mkdirs() }.let { dir -> java.io.File(dir, "$messageId.mp4").apply { writeBytes(bytes) } }
            }
        } else {
            bmp = withContext(Dispatchers.Default) {
                val o = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
                android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, o)
                var sample = 1
                while (maxOf(o.outWidth, o.outHeight) / sample > 4096) sample *= 2
                android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, android.graphics.BitmapFactory.Options().apply { inSampleSize = sample })
            }
        }
    }
    Box(Modifier.fillMaxSize().background(Color.Black).pointerInput(Unit) { detectTapGestures { } }) {
        val f = file
        when {
            bmp != null -> Image(bmp!!.asImageBitmap(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize())
            f != null -> OncePlayer(f)
            else -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
        }
        Row(Modifier.statusBarsPadding().padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(42.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.16f)).press(onClick = onClose).semantics { contentDescription = "Close" }, contentAlignment = Alignment.Center) {
                Icon(Lucide.x, Color.White, size = 20.dp, stroke = 2f)
            }
            Spacer(Modifier.width(12.dp))
            Txt(if (video) "View once video" else "View once photo", P.type.headline, color = Color.White)
        }
    }
}

@Composable
private fun OncePlayer(f: java.io.File) {
    val context = LocalContext.current
    val player = remember { androidx.media3.exoplayer.ExoPlayer.Builder(context).build() }
    DisposableEffect(Unit) { onDispose { player.release() } }
    LaunchedEffect(f) {
        player.setMediaItem(androidx.media3.common.MediaItem.fromUri(Uri.fromFile(f)))
        player.prepare()
        player.playWhenReady = true
    }
    androidx.media3.ui.compose.PlayerSurface(player = player, modifier = Modifier.fillMaxSize())
}
