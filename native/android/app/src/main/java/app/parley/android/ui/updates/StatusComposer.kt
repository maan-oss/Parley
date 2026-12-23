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
        story = true,
        head = {
            AudienceChips(choice, false, Modifier.weight(1f))
            if (music == null) StageButton(t("status.music.add"), false, onClick = { musicSheet(null, false) { music = it } }) { Icon(Lucide.music, it, size = 19.dp, stroke = 2f) }
        },
        over = { music?.let { song -> MusicChip(song, false, onEdit = { musicSheet(song, false) { music = it } }, onRemove = { music = null }) } },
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
