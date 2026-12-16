package app.parley.android.ui.updates

import app.parley.android.ui.remembered
import android.graphics.Bitmap
import android.net.Uri
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.height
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

/** A photo from the phone, opened in the photo editor (status-composer.tsx PhotoComposer), shared as an update. */
@Composable
fun PhotoStatusComposer(nav: Navigator, uri: Uri) {
    val repo = ParleyApp.instance.repo
    val context = androidx.compose.ui.platform.LocalContext.current
    val choice = remember { ShareChoice() }
    // Music on a photo update (status-composer.tsx PhotoComposer): it plays while the photo is up, its name in the top bar.
    var music by remember { androidx.compose.runtime.mutableStateOf<MusicPick?>(null) }
    // The people a caption can name: those you have a chat with (status-composer.tsx mentionPeople).
    val mentionable = remember { repo.chats.value.filter { it.kind == "direct" && !it.blocked }.mapNotNull { ch -> ch.otherId?.takeIf { it != repo.me.value?.id }?.let { repo.person(it) } }.distinctBy { it.id } }
    app.parley.android.ui.thread.PhotoEditor(
        uri,
        allowViewOnce = false,
        sendLabel = t("status.compose.sharePhoto"),
        maxCaption = 700,
        footer = {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                AudienceChips(choice, false)
                androidx.compose.animation.AnimatedContent(music, transitionSpec = { (androidx.compose.animation.fadeIn() + androidx.compose.animation.scaleIn(initialScale = 0.9f)) togetherWith (androidx.compose.animation.fadeOut() + androidx.compose.animation.scaleOut(targetScale = 0.9f)) }, label = "musicChip") { song ->
                    if (song != null) MusicChip(song, false, onEdit = { musicSheet(song, false) { music = it } }, onRemove = { music = null })
                    else Row(
                        Modifier.height(36.dp).glassDark(CircleShape).press(scaleTo = 0.96f) { musicSheet(null, false) { music = it } }.padding(start = 12.dp, end = 14.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Icon(Lucide.music, Color.White, size = 14.dp, stroke = 2f)
                        Txt(t("status.music.add"), P.type.footnote.copy(fontSize = 13.sp), color = Color.White, weight = androidx.compose.ui.text.font.FontWeight.Medium)
                    }
                }
            }
        },
        mentionPeople = mentionable,
        onCancel = { nav.pop() },
    ) { e ->
        val later = choice.at
        val share = choice.into(org.json.JSONObject())
        if (e.mentions.isNotEmpty()) share.put("mentions", org.json.JSONArray(e.mentions.map { org.json.JSONObject().put("id", it.id).put("name", it.name) }))
        music?.let { song ->
            val extra = soundMeta(context, song, null) ?: run { Toasts.show(t("errors.media.uploadFailed")); return@PhotoEditor }
            extra.keys().forEach { share.put(it, extra.get(it)) }
        }
        if (repo.postPhotoStatus(e.photo, e.caption, share)) {
            nav.pop()
            if (later != null) Toasts.show(t("status.schedule.booked", "when" to scheduleWhen(later)))
        } else Toasts.show(t("errors.status.cantShare"))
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
        if (still != null) Image(still.remembered(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize())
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
