package app.parley.android.home

import android.graphics.Bitmap
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.chats.LensView
import app.parley.android.ui.chats.ShotCamera
import app.parley.android.ui.chats.Shutter
import app.parley.android.ui.chats.rememberLens
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.pageFoot
import app.parley.android.ui.components.pageTop
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.thread.WhoFace
import app.parley.android.ui.theme.Dark
import app.parley.android.ui.theme.LocalPalette
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import uniffi.parley_core.MessageRow
import java.io.File
import kotlin.math.cos
import kotlin.math.sin

private const val LINE = 40

/**
 * The camera for the home screen: a square, as the widget is. One press takes it; a few words can go on it; Send, and it shrinks away
 * into the faces it is going to.
 */
@Composable
internal fun HomeCameraScreen(nav: Navigator, to: String?) = CompositionLocalProvider(LocalPalette provides Dark) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val focus = LocalFocusManager.current
    val still = LocalReduceMotion.current
    val repo = ParleyApp.instance.repo
    val people = remember { (listOfNotNull(to) + HomePhotos.reachable()).distinct() }
    var chosen by remember { mutableStateOf(if (to != null) setOf(to) else people.toSet()) }
    val (lens, refused) = rememberLens(front = true)
    var photo by remember { mutableStateOf<Bitmap?>(null) }
    var line by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var sending by remember { mutableStateOf(false) }
    val blink = remember { Animatable(0f) }
    val settle = remember { Animatable(1f) }
    val fly = remember { Animatable(0f) }
    var turns by remember { mutableIntStateOf(0) }
    val turn by animateFloatAsState(turns * 180f, spring(0.7f, 300f), label = "turn")
    var frame by remember { mutableStateOf(Rect.Zero) }
    val faces = remember { HashMap<String, Rect>() }
    val take: (Bitmap?) -> Unit = { b -> busy = false; if (b == null) Toasts.show(t("errors.media.photoUnreadable")) else { photo = b; line = ""; scope.launch { settle.snapTo(1.06f); settle.animateTo(1f, spring(0.6f, 260f)) } } }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) { busy = true; scope.launch { take(withContext(Dispatchers.IO) { runCatching { val f = File(context.cacheDir, "takes").apply { mkdirs() }.let { File(it, "home-pick.jpg") }; context.contentResolver.openInputStream(uri)!!.use { i -> f.outputStream().use { o -> i.copyTo(o) } }; HomePhotos.square(context, f, false).also { f.delete() } }.getOrNull() }) } }
    }
    val ready = lens != null && !refused && (lens.live || ShotCamera.pretend != null)
    val shoot: () -> Unit = {
        val l = lens
        if (ready && l != null && !busy) {
            busy = true
            feel.performHapticFeedback(HapticFeedbackType.LongPress)
            scope.launch { blink.snapTo(0.85f); blink.animateTo(0f, tween(420)) }
            scope.launch {
                val mirror = l.front
                val bytes = l.shoot()
                take(if (bytes == null) null else withContext(Dispatchers.IO) { runCatching { val f = File(context.cacheDir, "takes").apply { mkdirs() }.let { File(it, "home.jpg") }; f.writeBytes(bytes); HomePhotos.square(context, f, mirror).also { f.delete() } }.getOrNull() })
            }
        }
    }
    val send: () -> Unit = {
        val p = photo
        if (p != null && chosen.isNotEmpty() && !sending) {
            sending = true
            focus.clearFocus()
            feel.performHapticFeedback(HapticFeedbackType.LongPress)
            scope.launch {
                val going = repo.scope.async { HomePhotos.send(p, line.trim(), chosen.toList()) }
                if (!still) fly.animateTo(1f, tween(620, easing = androidx.compose.animation.core.CubicBezierEasing(0.5f, 0f, 0.1f, 1f)))
                val missed = runCatching { going.await() }.getOrDefault(chosen.toList())
                // The photo stays here for whoever it didn't reach, to send again: it is never lost.
                if (missed.isNotEmpty()) { chosen = missed.toSet(); sending = false; fly.animateTo(0f, tween(320)); Toasts.show(t("errors.media.uploadFailed")); return@launch }
                delay(180)
                nav.pop()
            }
        }
    }
    BackHandler(photo != null && !sending) { photo = null }
    Box(Modifier.fillMaxSize().background(Color(0xFF0C0B0A)).testTag("home-camera-page")) {
        Column(Modifier.fillMaxSize().padding(top = pageTop() + 8.dp, bottom = pageFoot() + 20.dp).imePadding(), horizontalAlignment = Alignment.CenterHorizontally) {
            Row(Modifier.fillMaxWidth().height(56.dp).padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                CircleButton(Lucide.x, t("common.close")) { nav.pop() }
                if (photo == null && lens?.hasLamp == true) CircleButton(Lucide.zap, t(if (lens.lamp) "settings.qr.torchOff" else "settings.qr.torchOn"), dark = lens.lamp) { lens.light() }
            }
            Spacer(Modifier.weight(0.6f))
            Box(
                Modifier.padding(horizontal = 12.dp).widthIn(max = 560.dp).fillMaxWidth().aspectRatio(1f).boundsInto { if (fly.value == 0f) frame = it }.graphicsLayer {
                    // Sent, it draws in and drops to the middle of the faces it goes to.
                    val k = fly.value
                    val goals = chosen.mapNotNull { faces[it] }
                    val gx = if (goals.isEmpty()) 0f else goals.map { it.center.x }.average().toFloat() - frame.center.x
                    val gy = if (goals.isEmpty()) 300f else goals.map { it.center.y }.average().toFloat() - frame.center.y
                    val s = settle.value * (1f - 0.93f * k)
                    scaleX = s; scaleY = s; translationX = gx * k * k; translationY = gy * k - 60.dp.toPx() * sin(k * Math.PI).toFloat(); rotationZ = -8f * sin(k * Math.PI).toFloat()
                    alpha = if (k > 0.86f) (1f - k) / 0.14f else 1f
                }.clip(RoundedCornerShape(46.dp)).background(Color.White.copy(alpha = 0.06f)),
            ) {
                val shot = photo
                if (shot == null) LensView(lens, Modifier.fillMaxSize()) else Image(shot.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                // Said no to: what to do about it is one press away. A photo from the phone can go all the same.
                if (refused && shot == null) Column(Modifier.align(Alignment.Center).padding(horizontal = 40.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(Lucide.cameraOff, Color.White.copy(alpha = 0.7f), size = 34.dp, stroke = 1.7f)
                    Txt(t("media.permission.cameraBlocked"), P.type.body.copy(fontSize = 16.sp), color = Color.White.copy(alpha = 0.8f), align = TextAlign.Center, modifier = Modifier.padding(top = 12.dp, bottom = 16.dp))
                    app.parley.android.ui.components.Button(t("chats.nav.settings"), Modifier.testTag("camera-settings"), app.parley.android.ui.components.ButtonKind.Glass, icon = Lucide.settings) {
                        runCatching { context.startActivity(android.content.Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.fromParts("package", context.packageName, null)).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
                    }
                }
                Box(Modifier.fillMaxSize().drawBehind { if (blink.value > 0f) drawRect(Color.White, alpha = blink.value) })
                if (shot != null) LineOn(line, Modifier.align(Alignment.BottomCenter).padding(bottom = 18.dp, start = 20.dp, end = 20.dp)) { line = it.replace('\n', ' ').take(LINE) }
            }
            Spacer(Modifier.height(22.dp))
            LazyRow(Modifier.fillMaxWidth(), contentPadding = PaddingValues(horizontal = 18.dp), horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally)) {
                items(people, key = { it }) { id ->
                    val p = repo.person(id) ?: return@items
                    val hop by animateFloatAsState(if (sending && id in chosen && fly.value > 0.8f) 1.14f else 1f, spring(0.4f, 500f), label = "hop")
                    Box(Modifier.boundsInto { faces[id] = it }.graphicsLayer { scaleX = hop; scaleY = hop; alpha = if (id in chosen) 1f else 0.55f }) {
                        WhoFace(p.name, p.hue, p.photo, id in chosen, 52.dp) { if (!sending) chosen = if (id in chosen) chosen - id else chosen + id }
                    }
                }
            }
            Spacer(Modifier.weight(1f))
            AnimatedContent(photo != null, Modifier.widthIn(max = 420.dp).fillMaxWidth().padding(horizontal = 30.dp), transitionSpec = { (fadeIn(tween(200)) + scaleIn(Motion.springOf(0.32f, 0.16f), 0.8f)) togetherWith (fadeOut(tween(110)) + scaleOut(tween(150), 0.85f)) }, label = "keys") { taken ->
                Box(Modifier.fillMaxWidth().height(84.dp)) {
                    if (!taken) {
                        Box(Modifier.align(Alignment.CenterStart)) { CircleButton(Lucide.images, t("media.attach.gallery")) { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) } }
                        Shutter(t("media.attach.camera"), ready && !busy, Modifier.align(Alignment.Center), Color.White, size = 84.dp, busy = busy, onShoot = shoot)
                        Box(Modifier.align(Alignment.CenterEnd).graphicsLayer { rotationZ = turn }) { CircleButton(Lucide.switchCamera, t("calls.control.flip"), enabled = ready) { turns++; lens?.turn() } }
                    } else {
                        Box(Modifier.align(Alignment.CenterStart)) { CircleButton(Lucide.rotateCcw, t("media.scan.retake"), enabled = !sending) { photo = null } }
                        val can = chosen.isNotEmpty() && !sending
                        Box(
                            Modifier.align(Alignment.Center).size(84.dp).graphicsLayer { alpha = if (can || sending) 1f else 0.4f }.clip(CircleShape).background(Color.White)
                                .semantics { contentDescription = t("chats.home.send"); role = Role.Button }.press(enabled = can, scaleTo = 0.92f, onClick = send).testTag("home-send"),
                            contentAlignment = Alignment.Center,
                        ) { Icon(Glyphs.send, Color.Black, size = 32.dp, stroke = 2f) }
                    }
                }
            }
        }
    }
}

/** A few words on the photo, typed right on it: a dark pill as wide as they are. */
@Composable
private fun LineOn(line: String, modifier: Modifier, onLine: (String) -> Unit) {
    val focus = LocalFocusManager.current
    val style = P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp, color = Color.White, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center)
    BasicTextField(
        line, onLine, modifier.testTag("home-line").semantics { contentDescription = t("chats.home.line") }, textStyle = style, singleLine = true, cursorBrush = SolidColor(Color.White),
        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, imeAction = ImeAction.Done), keyboardActions = KeyboardActions(onDone = { focus.clearFocus() }),
        decorationBox = { inner ->
            Box(Modifier.clip(CircleShape).background(Color.Black.copy(alpha = 0.42f)).padding(horizontal = 18.dp, vertical = 11.dp), contentAlignment = Alignment.Center) {
                if (line.isEmpty()) Txt(t("chats.home.line"), style, color = Color.White.copy(alpha = 0.8f), maxLines = 1)
                Box(if (line.isEmpty()) Modifier else Modifier.widthIn(min = 20.dp)) { inner() }
            }
        },
    )
}

/**
 * Looking at them, one above another, each square over its own colours: whose it is and when, a heart for it, a word back in their chat,
 * or a photo of one's own.
 */
@Composable
internal fun HomeViewerScreen(nav: Navigator, messageId: String) = CompositionLocalProvider(LocalPalette provides Dark) {
    val repo = ParleyApp.instance.repo
    val all = rememberHomePhotos()
    val feel = LocalHapticFeedback.current
    Box(Modifier.fillMaxSize().background(Color(0xFF0C0B0A)).testTag("home-viewer")) {
        if (!all.isNullOrEmpty()) {
            val pager = rememberPagerState(all.indexOfFirst { it.id == messageId }.coerceAtLeast(0)) { all.size }
            VerticalPager(pager, Modifier.fillMaxSize(), beyondViewportPageCount = 1, key = { all.getOrNull(it)?.id ?: it }) { i -> all.getOrNull(i)?.let { m -> OnePhoto(m) { kotlin.math.abs(pager.currentPage - i + pager.currentPageOffsetFraction).coerceIn(0f, 1f) } } }
            val m = all.getOrNull(pager.currentPage)
            if (m != null) {
                val loved = m.reactions.any { it.mine && it.emoji == HEART }
                val beat = remember { Animatable(1f) }
                val burst = remember { Animatable(1f) }
                val scope = rememberCoroutineScope()
                if (burst.value < 1f) Hearts(burst.value)
                Row(Modifier.align(Alignment.BottomCenter).padding(bottom = pageFoot() + 26.dp).widthIn(max = 420.dp).fillMaxWidth().padding(horizontal = 30.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                    if (!m.mine) Key(t("thread.react.with", "emoji" to HEART), loved, Modifier.testTag("home-heart").graphicsLayer { scaleX = beat.value; scaleY = beat.value }) {
                        feel.performHapticFeedback(HapticFeedbackType.LongPress)
                        repo.react(m.id, if (loved) "" else HEART)
                        if (!loved) scope.launch { launch { burst.snapTo(0f); burst.animateTo(1f, tween(1100, easing = androidx.compose.animation.core.LinearEasing)) }; beat.animateTo(1.28f, tween(110)); beat.animateTo(1f, spring(0.35f, 420f)) }
                    } else Spacer(Modifier.size(56.dp))
                    Shutter(t("media.attach.camera"), true, Modifier, Color.White, size = 76.dp) { nav.push(Route.HomeCamera(if (m.mine) null else m.senderId)) }
                    RoundKey(Lucide.messageCircle, t("meet.requests.openChat")) { nav.toThread(m.chatId, focus = m.id) }
                }
            }
        }
        Box(Modifier.padding(start = 14.dp, top = pageTop() + 14.dp)) { CircleButton(Lucide.x, t("common.close")) { nav.pop() } }
    }
}

private const val HEART = "❤️"

@Composable
private fun RoundKey(icon: app.parley.android.ui.icons.LineIcon, label: String, onClick: () -> Unit) {
    Box(Modifier.size(56.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.14f)).semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.9f, onClick = onClick), contentAlignment = Alignment.Center) { Icon(icon, Color.White, size = 25.dp, stroke = 1.9f) }
}

/** The heart: an outline, filled in red once it is given. */
@Composable
private fun Key(label: String, on: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val k by animateFloatAsState(if (on) 1f else 0f, spring(0.42f, 420f), label = "heart")
    Box(modifier.size(56.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.14f)).semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.88f, onClick = onClick), contentAlignment = Alignment.Center) {
        Icon(Lucide.heart, Color.White, Modifier.graphicsLayer { alpha = 1f - k.coerceIn(0f, 1f) }, size = 26.dp, stroke = 1.9f)
        Icon(Lucide.heart, Color(0xFFFF4B5C), Modifier.graphicsLayer { alpha = k.coerceIn(0f, 1f); scaleX = 0.4f + 0.6f * k; scaleY = 0.4f + 0.6f * k }, size = 28.dp, stroke = 2f, filled = true)
    }
}

/** A heart given: a few rise from the key and drift apart as they go. */
@Composable
private fun Hearts(k: Float) {
    val drift = remember { List(9) { i -> Triple(((i * 47) % 100) / 100f - 0.5f, 0.55f + ((i * 31) % 45) / 100f, 16 + (i * 13) % 20) } }
    Box(Modifier.fillMaxSize()) {
        drift.forEachIndexed { i, (side, tall, size) ->
            val t0 = i * 0.045f; val u = ((k - t0) / (1f - t0)).coerceIn(0f, 1f)
            if (u > 0f) Icon(Lucide.heart, Color(0xFFFF4B5C), Modifier.align(Alignment.BottomStart).padding(start = 46.dp, bottom = 70.dp).graphicsLayer {
                val up = 1f - (1f - u) * (1f - u)
                translationX = (side * 150f + 18f * sin(u * 7f + i)) * density; translationY = -up * tall * 460f * density
                val s = if (u < 0.2f) u / 0.2f else 1f; scaleX = s; scaleY = s; rotationZ = 16f * cos(u * 5f + i); alpha = if (u > 0.6f) (1f - u) / 0.4f else 1f
            }, size = size.dp, stroke = 2f, filled = true)
        }
    }
}

@Composable
private fun OnePhoto(m: MessageRow, away: () -> Float) {
    val repo = ParleyApp.instance.repo
    val r = m.media[0]
    val photo by produceState(repo.cachedPicture(r.src), m.id) { value = repo.picture(r.src, 1440) }
    val tiny = remember(r.thumb) { app.parley.android.data.Photos.fromDataUrl(r.thumb)?.let { softened(it, 32, 5) } }
    val chat = repo.chat(m.chatId)
    val me = repo.me.value
    val p = repo.person(m.senderId)
    Box(Modifier.fillMaxSize()) {
        // Its own colours, far out of focus, fill the page round it.
        tiny?.let { Image(it.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop, filterQuality = FilterQuality.High) }
        Box(Modifier.fillMaxSize().background(Brush.verticalGradient(0f to Color.Black.copy(alpha = 0.42f), 0.5f to Color.Black.copy(alpha = 0.3f), 1f to Color.Black.copy(alpha = 0.62f))))
        Column(Modifier.fillMaxSize().padding(bottom = 96.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
            Box(Modifier.padding(horizontal = 14.dp).widthIn(max = 560.dp).fillMaxWidth().aspectRatio(1f).graphicsLayer { val k = away(); scaleX = 1f - 0.12f * k; scaleY = 1f - 0.12f * k }.clip(RoundedCornerShape(46.dp)).background(Color.White.copy(alpha = 0.08f))) {
                photo?.let { Image(it.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
                if (m.body.isNotEmpty()) Txt(m.body, P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp), color = Color.White, weight = FontWeight.SemiBold, align = TextAlign.Center, modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 18.dp, start = 20.dp, end = 20.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.42f)).padding(horizontal = 18.dp, vertical = 11.dp))
            }
            Row(Modifier.padding(top = 20.dp).graphicsLayer { alpha = 1f - away() * 1.6f }, verticalAlignment = Alignment.CenterVertically) {
                if (m.mine && chat != null && me != null) {
                    Avatar(me.name, me.hue, me.photo, 34.dp)
                    Icon(Lucide.chevronRight, Color.White.copy(alpha = 0.6f), Modifier.padding(horizontal = 5.dp), size = 16.dp, stroke = 2.4f)
                    Avatar(chat.name, chat.hue, chat.photo, 34.dp)
                } else Avatar(p?.name ?: m.senderName, m.senderHue, p?.photo.orEmpty(), 34.dp)
                Txt((if (m.mine) chat?.name.orEmpty() else p?.name ?: m.senderName).substringBefore(' '), P.type.headline.copy(fontSize = 17.sp), color = Color.White, weight = FontWeight.Bold, maxLines = 1, modifier = Modifier.padding(start = 10.dp))
                Txt(When.day(m.createdAt).let { d -> if (app.parley.android.data.dayOf(m.createdAt) == app.parley.android.data.dayOf(System.currentTimeMillis())) Fmt.clock(m.createdAt) else d }, P.type.body.copy(fontSize = 15.sp), color = Color.White.copy(alpha = 0.66f), maxLines = 1, modifier = Modifier.padding(start = 8.dp))
                if (m.mine && m.reactions.isNotEmpty()) Icon(Lucide.heart, Color(0xFFFF4B5C), Modifier.padding(start = 10.dp), size = 18.dp, stroke = 2f, filled = true)
            }
        }
    }
}
