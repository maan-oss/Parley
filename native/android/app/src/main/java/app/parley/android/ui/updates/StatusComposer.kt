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

/** The colours offered for a text update, in the website's order (lib/look.ts STATUS_COLORS). */
internal val STATUS_BGS = listOf("teal", "green", "blue", "indigo", "violet", "magenta", "rose", "coral", "orange", "amber", "slate", "midnight", "cream")

/** A few words on a colour. Tap the colour to start typing (the keyboard never opens by itself), the palette for the next colour. */
@Composable
fun TextStatusComposer(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var text by remember { mutableStateOf("") }
    var bg by remember { mutableIntStateOf(0) }
    var sending by remember { mutableStateOf(false) }
    val focus = remember { FocusRequester() }
    val keyboard = LocalSoftwareKeyboardController.current
    val name = STATUS_BGS[bg]
    val ink = if (name == "cream") Color(0xFF1F1D1A) else Color.White
    val base by animateColorAsState(statusColour(name), tween(260), label = "bg")
    Box(Modifier.fillMaxSize().background(base).press(scaleTo = 1f) { focus.requestFocus(); keyboard?.show() }) {
        Box(Modifier.fillMaxSize().imePadding().padding(horizontal = 28.dp, vertical = 96.dp), contentAlignment = Alignment.Center) {
            if (text.isEmpty()) Txt("Type an update", P.type.largeTitle.copy(fontSize = 30.sp, lineHeight = 38.sp), color = ink.copy(alpha = 0.55f), align = TextAlign.Center)
            BasicTextField(
                text,
                { if (it.length <= 700) text = it },
                textStyle = P.type.largeTitle.copy(fontSize = 30.sp, lineHeight = 38.sp, color = ink, textAlign = TextAlign.Center),
                cursorBrush = SolidColor(ink),
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                modifier = Modifier.fillMaxWidth().focusRequester(focus),
            )
        }
        Row(Modifier.fillMaxWidth().statusBarsPadding().padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
            RoundIcon(Lucide.x, "Close", ink) { nav.pop() }
            Spacer(Modifier.weight(1f))
            RoundIcon(Lucide.palette, "Colour", ink) { bg = (bg + 1) % STATUS_BGS.size }
        }
        if (text.isNotBlank()) {
            Box(
                Modifier.align(Alignment.BottomEnd).imePadding().navigationBarsPadding().padding(16.dp).size(54.dp).clip(CircleShape).background(ink)
                    .press(enabled = !sending, haptic = true) {
                        sending = true
                        keyboard?.hide()
                        scope.launch {
                            if (repo.postStatus("text", text.trim(), name)) nav.pop() else {
                                sending = false
                                Toasts.show("Your update couldn't be shared. Check your connection and try again.")
                            }
                        }
                    },
                contentAlignment = Alignment.Center,
            ) { if (sending) Spinner(base, 22.dp) else Icon(Lucide.arrowUp, base, size = 24.dp, stroke = 2.2f) }
        }
    }
}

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
        Box(Modifier.statusBarsPadding().padding(12.dp)) { RoundIcon(Lucide.x, "Close", Color.White) { nav.pop() } }
        Row(Modifier.align(Alignment.BottomCenter).fillMaxWidth().imePadding().navigationBarsPadding().padding(12.dp), verticalAlignment = Alignment.Bottom) {
            Box(Modifier.weight(1f).heightIn(min = 48.dp).clip(RoundedCornerShape(24.dp)).background(Color(0xFF2A2A2C)).padding(horizontal = 18.dp, vertical = 13.dp)) {
                if (caption.isEmpty()) Txt("Add a caption", P.type.body, color = Color.White.copy(alpha = 0.6f))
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
            Box(
                Modifier.size(48.dp).clip(CircleShape).background(Color.White).press(enabled = !sending && prepared != null, haptic = true) {
                    val p = prepared ?: return@press
                    sending = true
                    scope.launch {
                        if (repo.postPhotoStatus(p, caption.trim())) nav.pop() else {
                            sending = false
                            Toasts.show("Your update couldn't be shared. Check your connection and try again.")
                        }
                    }
                },
                contentAlignment = Alignment.Center,
            ) { if (sending) Spinner(Color.Black, 20.dp) else Icon(Lucide.arrowUp, Color.Black, size = 22.dp, stroke = 2.2f) }
        }
    }
}

@Composable
private fun RoundIcon(icon: LineIcon, label: String, ink: Color, onClick: () -> Unit) {
    Box(
        Modifier.size(42.dp).semantics {
            contentDescription = label
            role = Role.Button
        }.clip(CircleShape).background(ink.copy(alpha = 0.16f)).press(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Icon(icon, ink, size = 20.dp, stroke = 2f)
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
        Box(Modifier.statusBarsPadding().padding(12.dp)) { RoundIcon(Lucide.x, "Close", Color.White) { nav.pop() } }
        Row(Modifier.align(Alignment.BottomCenter).fillMaxWidth().imePadding().navigationBarsPadding().padding(12.dp), verticalAlignment = Alignment.Bottom) {
            Box(Modifier.weight(1f).heightIn(min = 48.dp).clip(RoundedCornerShape(24.dp)).background(Color(0xFF2A2A2C)).padding(horizontal = 18.dp, vertical = 13.dp)) {
                if (sending) Txt("Making it ready and sharing…", P.type.body, color = Color.White.copy(alpha = 0.7f))
                else {
                    if (caption.isEmpty()) Txt("Add a caption", P.type.body, color = Color.White.copy(alpha = 0.6f))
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
            Box(
                Modifier.size(48.dp).clip(CircleShape).background(Color.White).press(enabled = !sending && info != null && failed == null, haptic = true) {
                    sending = true
                    scope.launch {
                        val problem = repo.postVideoStatus(context, uri, caption.trim())
                        if (problem == null) nav.pop() else {
                            sending = false
                            app.parley.android.ui.components.Toasts.show(problem)
                        }
                    }
                },
                contentAlignment = Alignment.Center,
            ) { if (sending) Spinner(Color.Black, 20.dp) else Icon(Lucide.arrowUp, Color.Black, size = 22.dp, stroke = 2.2f) }
        }
    }
}
