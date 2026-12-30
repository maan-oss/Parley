package app.parley.android.ui.chats

import app.parley.android.ui.components.metal
import app.parley.android.ui.components.glass
import android.net.Uri
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.annotation.RequiresApi
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.photopicker.compose.EmbeddedPhotoPicker
import androidx.photopicker.compose.ExperimentalPhotoPickerComposeApi
import androidx.photopicker.compose.rememberEmbeddedPhotoPickerState
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.EmbeddedGallery
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/** How many photos are picked at a time (lib/plan-rules.ts PLAN_PHOTOS_PICK), and how many one person and a plan hold. */
internal const val PLAN_PHOTOS_PICK = 20
internal const val PLAN_PHOTOS_EACH = 30
internal const val PLAN_PHOTOS_MAX = 600

/**
 * Add photos: a drawer over the plan, in the plan's own colour, as the chat's gallery is a drawer in its dock. Where the phone
 * has a picker of its own to set inside an app (EmbeddedGallery), it is here, with the camera under it (PlanCamera: it stays open for as many as wanted): each photo ticked drops into the row above the
 * grid, and a tap on one in the row lets it go. On an older phone a key opens the phone's picker over the app, and what it hands
 * back waits in the same row, with a way to pick more. Nothing is sent until Add is pressed; it says how many more will fit.
 */
internal fun albumPicker(room: Int, onAdd: (List<Uri>) -> Unit) {
    InviteSheets.show(t("chats.plan.addPhotos")) { closeSheet ->
        AlbumPicker(room) { uris -> onAdd(uris); closeSheet() }
    }
}

@Composable
private fun AlbumPicker(room: Int, onAdd: (List<Uri>) -> Unit) {
    val cap = room.coerceIn(1, PLAN_PHOTOS_PICK)
    val scope = rememberCoroutineScope()
    var picked by remember { mutableStateOf<List<Uri>>(emptyList()) }
    // The phone's own picker inside the drawer, until it says it can't be (then the phone's picker over the app, as below).
    var inside by remember { mutableStateOf(EmbeddedGallery.available) }
    var letGo by remember { mutableStateOf<(Uri) -> Unit>({}) }
    val over = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(maxOf(2, cap))) { uris ->
        picked = (picked + uris).distinct().take(cap)
    }
    var camera by remember { mutableStateOf(false) }
    if (camera) PlanCamera((cap - picked.size).coerceAtLeast(1), { camera = false }) { uris -> camera = false; picked = (picked + uris).distinct().take(cap) }
    val pickOver = { runCatching { over.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) } }
    app.parley.android.ui.components.FoldColumn(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 20.dp).testTag("plan-album-picker"), gap = 12.dp) {
        Txt(
            t("chats.plan.photosRoom", "count" to (room - picked.size).coerceAtLeast(0)),
            P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.68f), align = TextAlign.Center, modifier = Modifier.fillMaxWidth(),
        )
        // What's picked, in the order it was picked.
        app.parley.android.ui.components.Folds(picked.isNotEmpty()) {
            LazyRow(Modifier.fillMaxWidth().height(72.dp), contentPadding = PaddingValues(vertical = 4.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(picked, key = { it.toString() }) { uri ->
                    AlbumPick(uri, Modifier.animateItem()) { picked = picked - uri; letGo(uri) }
                }
            }
        }
        if (inside && Build.VERSION.SDK_INT >= 34) {
            AlbumGrid(
                cap,
                onGranted = { uris -> picked = (picked + uris).distinct().take(cap) },
                onRevoked = { uris -> picked = picked - uris.toSet() },
                onBroken = { inside = false },
                letGo = { letGo = it },
                modifier = Modifier.fillMaxWidth().height(372.dp).clip(RoundedCornerShape(20.dp)).background(Color.White.copy(alpha = 0.06f)),
            )
        } else if (picked.size < cap) {
            Row(
                Modifier.fillMaxWidth().height(52.dp).inviteGroup().press(scaleTo = 0.98f, haptic = true) { pickOver() },
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp, Alignment.CenterHorizontally),
            ) {
                Icon(Lucide.imagePlus, Color.White, size = 18.dp, stroke = 2f)
                Txt(t(if (picked.isEmpty()) "media.attach.photos" else "chats.plan.photosMore"), P.type.body.copy(fontSize = 17.sp), color = Color.White)
            }
        }
        if (picked.size < cap) Row(
            Modifier.fillMaxWidth().height(52.dp).inviteGroup().press(scaleTo = 0.98f, haptic = true) { camera = true }.testTag("plan-album-camera"),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp, Alignment.CenterHorizontally),
        ) {
            Icon(Lucide.camera, Color.White, size = 18.dp, stroke = 2f)
            Txt(t("media.attach.camera"), P.type.body.copy(fontSize = 17.sp), color = Color.White)
        }
        // Add, with how many: white once there is something to add.
        val some = picked.isNotEmpty()
        Row(
            Modifier.fillMaxWidth().height(52.dp).then(if (some) Modifier.metal(P.colors, CircleShape) else Modifier.glass(P.colors, CircleShape))
                .press(enabled = some, scaleTo = 0.98f, haptic = true) { scope.launch { onAdd(picked) } }.testTag("plan-album-add"),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp, Alignment.CenterHorizontally),
        ) {
            val ink = if (some) P.colors.metalText else Color.White.copy(alpha = 0.5f)
            Txt(t("chats.plan.addPhotos"), P.type.body.copy(fontSize = 17.sp), color = ink, weight = FontWeight.SemiBold)
            if (some) Box(Modifier.heightIn(min = 24.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.12f)).padding(horizontal = 8.dp), contentAlignment = Alignment.Center) {
                Txt(Fmt.number(picked.size), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = ink, weight = FontWeight.SemiBold)
            }
        }
    }
}

/** The phone's own grid of recent photos, set inside the drawer (the chat's gallery sets the same one in its dock). */
@RequiresApi(34)
@OptIn(ExperimentalPhotoPickerComposeApi::class)
@Composable
private fun AlbumGrid(cap: Int, onGranted: (List<Uri>) -> Unit, onRevoked: (List<Uri>) -> Unit, onBroken: () -> Unit, letGo: ((Uri) -> Unit) -> Unit, modifier: Modifier) {
    val scope = rememberCoroutineScope()
    val state = rememberEmbeddedPhotoPickerState(
        onSessionError = { onBroken() },
        onUriPermissionGranted = onGranted,
        onUriPermissionRevoked = onRevoked,
        onSelectionComplete = {},
    )
    // The phone draws its picker over the app, so it shows once the drawer has come to rest; collapsed, it is a plain grid.
    var ready by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        state.isExpanded = false
        letGo { uri -> scope.launch { runCatching { state.deselectUri(uri) } } }
        delay(420)
        ready = true
    }
    Box(modifier) {
        if (ready) EmbeddedPhotoPicker(
            state,
            Modifier.fillMaxSize(),
            embeddedPhotoPickerFeatureInfo = remember(cap) {
                android.widget.photopicker.EmbeddedPhotoPickerFeatureInfo.Builder()
                    .setMaxSelectionLimit(cap).setOrderedSelection(true).setThemeNightMode(android.content.res.Configuration.UI_MODE_NIGHT_YES).build()
            },
        )
    }
}

/** A picked photo in the row: it drops in from a little smaller with a spring, and a tap lets it go. */
@Composable
private fun AlbumPick(uri: Uri, modifier: Modifier, onRemove: () -> Unit) {
    val context = LocalContext.current
    val bmp by produceState<android.graphics.Bitmap?>(null, uri) {
        value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            runCatching {
                if (Build.VERSION.SDK_INT >= 29 && uri.scheme != "file") context.contentResolver.loadThumbnail(uri, android.util.Size(240, 240), null)
                else context.contentResolver.openInputStream(uri)?.use { android.graphics.BitmapFactory.decodeStream(it, null, android.graphics.BitmapFactory.Options().apply { inSampleSize = 8 }) }
            }.getOrNull()
        }
    }
    val pop = remember { Animatable(0f) }
    LaunchedEffect(Unit) { pop.animateTo(1f, spring(dampingRatio = 0.6f, stiffness = 480f)) }
    Box(
        modifier.size(64.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val s = 0.6f + 0.4f * pop.value; scaleX = s; scaleY = s; alpha = pop.value.coerceIn(0f, 1f) }
            .clip(RoundedCornerShape(14.dp)).background(Color.White.copy(alpha = 0.1f))
            .semantics { contentDescription = t("calls.remove.remove") }.press(scaleTo = 0.92f, onClick = onRemove),
    ) {
        bmp?.let { Image(it.asImageBitmap(), null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize()) }
        Box(Modifier.align(Alignment.TopEnd).padding(4.dp).size(20.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.55f)), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, Color.White, size = 11.dp, stroke = 2.6f)
        }
    }
}
