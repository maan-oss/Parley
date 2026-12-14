package app.parley.android.ui.updates

import android.graphics.Bitmap
import android.net.Uri
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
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
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Arrangement
import app.parley.android.data.Photos
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** A photo from the phone, with a caption, shared as an update. */
@Composable
fun PhotoStatusComposer(nav: Navigator, uri: Uri) {
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var prepared by remember(uri) { mutableStateOf<Photos.Prepared?>(null) }
    var failed by remember { mutableStateOf(false) }
    var caption by remember { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    val choice = remember { ShareChoice() }
    LaunchedEffect(uri) {
        prepared = withContext(Dispatchers.Default) { Photos.prepare(context, uri, Photos.HD) }
        if (prepared == null) failed = true
    }
    Box(Modifier.fillMaxSize().background(Color.Black)) {
        val bmp: Bitmap? = prepared?.bitmap
        when {
            bmp != null -> Image(bmp.asImageBitmap(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize())
            failed -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Txt("This photo couldn't be opened.", P.type.callout, color = Color.White) }
            else -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
        }
        Box(Modifier.statusBarsPadding().padding(12.dp)) { StageButton(t("status.compose.close"), false, onClick = { nav.pop() }) { Icon(Lucide.x, it, size = 20.dp, stroke = 2f) } }
        Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().imePadding().navigationBarsPadding().padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        AudienceChips(choice, false)
        Row(verticalAlignment = Alignment.Bottom) {
            Box(Modifier.weight(1f).heightIn(min = 48.dp).clip(RoundedCornerShape(24.dp)).background(Color(0xFF2A2A2C)).padding(horizontal = 18.dp, vertical = 13.dp)) {
                if (caption.isEmpty()) Txt(t("media.editor.caption"), P.type.body, color = Color.White.copy(alpha = 0.6f))
                BasicTextField(
                    caption,
                    { if (it.length <= 700) caption = it },
                    textStyle = P.type.body.copy(color = Color.White),
                    cursorBrush = SolidColor(Color.White),
                    maxLines = 4,
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                    modifier = Modifier.fillMaxWidth(),
                )
            }
            Spacer(Modifier.width(10.dp))
            if (sending) Box(Modifier.size(52.dp), contentAlignment = Alignment.Center) { Spinner(Color.White, 22.dp) }
            else ShareButton(t("status.compose.sharePhoto"), prepared != null, false, later = choice.at != null) {
                val p = prepared ?: return@ShareButton
                sending = true
                val later = choice.at
                scope.launch {
                    if (repo.postPhotoStatus(p, caption.trim(), choice.into(org.json.JSONObject()))) {
                        nav.pop()
                        if (later != null) Toasts.show(t("status.schedule.booked", "when" to scheduleWhen(later)))
                    } else {
                        sending = false
                        Toasts.show(t("errors.status.cantShare"))
                    }
                }
            }
        }
        }
    }
}

/** A video update: its still frame and length, a caption, and Share. Made smaller to fit (a minute, 16 MB) before it goes. */
@Composable
fun VideoStatusComposer(nav: Navigator, uri: Uri) {
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var info by remember(uri) { mutableStateOf<app.parley.android.data.Videos.Info?>(null) }
    var failed by remember { mutableStateOf<String?>(null) }
    var caption by remember { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    val choice = remember { ShareChoice() }
    LaunchedEffect(uri) {
        val i = withContext(Dispatchers.IO) { app.parley.android.data.Videos.info(context, uri) }
        info = i
        failed = when {
            i == null -> "This video couldn't be opened."
            i.durationS > 60.5 -> "Updates can be a minute long at most. Choose a shorter clip."
            else -> null
        }
    }
    Box(Modifier.fillMaxSize().background(Color.Black)) {
        val still = info?.poster
        if (still != null) Image(still.asImageBitmap(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize())
        else if (failed == null) Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
        failed?.let { Box(Modifier.fillMaxSize().padding(32.dp), contentAlignment = Alignment.Center) { Txt(it, P.type.callout, color = Color.White, align = androidx.compose.ui.text.style.TextAlign.Center) } }
        info?.let { v ->
            val s = v.durationS.toInt()
            Txt("%d:%02d".format(s / 60, s % 60), P.type.footnote, color = Color.White, modifier = Modifier.align(Alignment.TopEnd).statusBarsPadding().padding(top = 22.dp, end = 18.dp))
        }
        Box(Modifier.statusBarsPadding().padding(12.dp)) { StageButton(t("status.compose.close"), false, onClick = { nav.pop() }) { Icon(Lucide.x, it, size = 20.dp, stroke = 2f) } }
        Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().imePadding().navigationBarsPadding().padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        AudienceChips(choice, false)
        Row(verticalAlignment = Alignment.Bottom) {
            Box(Modifier.weight(1f).heightIn(min = 48.dp).clip(RoundedCornerShape(24.dp)).background(Color(0xFF2A2A2C)).padding(horizontal = 18.dp, vertical = 13.dp)) {
                if (sending) Txt(t("status.mine.sending", "percent" to ""), P.type.body, color = Color.White.copy(alpha = 0.7f))
                else {
                    if (caption.isEmpty()) Txt(t("media.editor.caption"), P.type.body, color = Color.White.copy(alpha = 0.6f))
                    BasicTextField(
                        caption,
                        { if (it.length <= 700) caption = it },
                        textStyle = P.type.body.copy(color = Color.White),
                        cursorBrush = SolidColor(Color.White),
                        maxLines = 4,
                        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }
            Spacer(Modifier.width(10.dp))
            if (sending) Box(Modifier.size(52.dp), contentAlignment = Alignment.Center) { Spinner(Color.White, 22.dp) }
            else ShareButton(t("status.compose.shareVideo"), info != null && failed == null, false, later = choice.at != null) {
                sending = true
                val later = choice.at
                scope.launch {
                    val problem = repo.postVideoStatus(context, uri, caption.trim(), choice.into(org.json.JSONObject()))
                    if (problem == null) {
                        nav.pop()
                        if (later != null) Toasts.show(t("status.schedule.booked", "when" to scheduleWhen(later)))
                    } else {
                        sending = false
                        Toasts.show(problem)
                    }
                }
            }
        }
        }
    }
}
