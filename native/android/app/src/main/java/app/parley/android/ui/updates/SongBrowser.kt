package app.parley.android.ui.updates

import app.parley.android.ui.components.glassEnds
import app.parley.android.ui.components.moves
import android.Manifest
import android.content.ContentUris
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** A song on this phone, as the phone's music library lists it. */
data class PhoneSong(val uri: Uri, val title: String, val artist: String, val seconds: Double, val albumId: Long)

private val AUDIO_PERMISSION = if (Build.VERSION.SDK_INT >= 33) Manifest.permission.READ_MEDIA_AUDIO else Manifest.permission.READ_EXTERNAL_STORAGE

private fun canRead(context: Context) = ContextCompat.checkSelfPermission(context, AUDIO_PERMISSION) == PackageManager.PERMISSION_GRANTED

/** The music on this phone, newest first: songs only (no ringtones, notes or recordings), at least twenty seconds long. */
private fun phoneSongs(context: Context): List<PhoneSong> = runCatching {
    val out = ArrayList<PhoneSong>()
    val cols = arrayOf(MediaStore.Audio.Media._ID, MediaStore.Audio.Media.TITLE, MediaStore.Audio.Media.ARTIST, MediaStore.Audio.Media.DURATION, MediaStore.Audio.Media.ALBUM_ID)
    context.contentResolver.query(
        MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, cols,
        "${MediaStore.Audio.Media.IS_MUSIC} != 0 AND ${MediaStore.Audio.Media.DURATION} >= 20000", null,
        "${MediaStore.Audio.Media.DATE_ADDED} DESC",
    )?.use { c ->
        while (c.moveToNext() && out.size < 500) {
            val id = c.getLong(0)
            val artist = c.getString(2)?.takeIf { it.isNotBlank() && it != "<unknown>" }.orEmpty()
            out += PhoneSong(ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id), c.getString(1)?.trim().orEmpty().ifEmpty { "Music" }, artist, c.getLong(3) / 1000.0, c.getLong(4))
        }
    }
    out
}.getOrDefault(emptyList())

/** A song's cover from the phone's library, small, or null when it has none. */
private fun coverOf(context: Context, song: PhoneSong): Bitmap? = runCatching {
    if (Build.VERSION.SDK_INT >= 29) context.contentResolver.loadThumbnail(song.uri, android.util.Size(144, 144), null)
    else context.contentResolver.openInputStream(ContentUris.withAppendedId(Uri.parse("content://media/external/audio/albumart"), song.albumId))?.use { android.graphics.BitmapFactory.decodeStream(it) }
}.getOrNull()

private fun clock(s: Double) = "${(s / 60).toInt()}:${(s % 60).toInt().toString().padStart(2, '0')}"

/**
 * Choosing the song, as WhatsApp and Instagram open their music: a search at the top, then the songs as rows (cover, name,
 * artist and length), each with a play key to hear it before choosing, and a tap to choose it. Parley has no music catalogue of
 * its own, so the songs are the ones on this phone; a file from elsewhere (Drive, Downloads) is a tap away at the bottom.
 */
@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
@Composable
fun SongBrowser(onSong: (PhoneSong) -> Unit, onFile: () -> Unit, busy: Uri?) {
    val c = P.colors
    val context = LocalContext.current
    var allowed by remember { mutableStateOf(canRead(context)) }
    var songs by remember { mutableStateOf<List<PhoneSong>?>(null) }
    var needle by remember { mutableStateOf("") }
    val covers = remember { mutableStateMapOf<Uri, Bitmap?>() }
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok -> allowed = ok }
    LaunchedEffect(allowed) { if (allowed) songs = withContext(Dispatchers.IO) { phoneSongs(context) } }
    // One song heard at a time, from a third of the way in (a song's best-known part is rarely its start), for fifteen seconds.
    val player = remember { androidx.media3.exoplayer.ExoPlayer.Builder(context).build() }
    DisposableEffect(player) { onDispose { player.release() } }
    var hearing by remember { mutableStateOf<Uri?>(null) }
    LaunchedEffect(hearing) {
        val s = songs?.firstOrNull { it.uri == hearing }
        if (s == null) { player.pause(); return@LaunchedEffect }
        player.setMediaItem(androidx.media3.common.MediaItem.fromUri(s.uri))
        player.prepare()
        player.seekTo((s.seconds / 3 * 1000).toLong())
        player.play()
        kotlinx.coroutines.delay((MUSIC_SECONDS * 1000).toLong())
        hearing = null
    }

    Column(Modifier.fillMaxWidth()) {
        if (!allowed) {
            Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 8.dp).glass(c, RoundedCornerShape(22.dp)).padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Lucide.music, c.foreground, size = 30.dp, stroke = 1.7f)
                Txt(t("status.music.phoneTitle"), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 12.dp))
                Txt(t("status.music.phoneBody"), P.type.subhead, color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.padding(top = 4.dp, bottom = 16.dp))
                Button(t("status.music.allow"), Modifier.fillMaxWidth()) { ask.launch(AUDIO_PERMISSION) }
                Spacer(Modifier.size(8.dp))
                Button(t("status.music.fromFiles"), Modifier.fillMaxWidth(), kind = ButtonKind.Glass) { onFile() }
            }
            return@Column
        }
        app.parley.android.ui.chats.SearchBar(needle, { needle = it }, t("status.music.search"), Modifier.padding(start = 16.dp, end = 16.dp, bottom = 8.dp))
        val all = songs
        if (all == null) { Box(Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) { Spinner(c.foreground, 22.dp) }; return@Column }
        val q = needle.trim()
        val shown = if (q.isEmpty()) all else all.filter { it.title.contains(q, true) || it.artist.contains(q, true) }
        val list = androidx.compose.foundation.lazy.rememberLazyListState()
        LazyColumn(Modifier.fillMaxWidth().heightIn(max = 460.dp).glassEnds(list), state = list) {
            if (all.isEmpty()) item(key = "none") {
                Txt(t("status.music.noneOnPhone"), P.type.subhead, color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 32.dp, vertical = 28.dp))
            } else if (shown.isEmpty()) item(key = "nomatch") {
                Txt(t("calls.pick.noMatch"), P.type.subhead, color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 32.dp, vertical = 28.dp))
            }
            items(shown, key = { it.uri.toString() }) { s -> androidx.compose.foundation.layout.Column(moves()) {
                LaunchedEffect(s.uri) { if (!covers.containsKey(s.uri)) covers[s.uri] = withContext(Dispatchers.IO) { coverOf(context, s) } }
                Row(
                    Modifier.fillMaxWidth().press(scaleTo = 0.99f) { hearing = null; onSong(s) }.padding(horizontal = 20.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    SongCover(s.title, covers[s.uri], 48.dp, 8.dp)
                    Spacer(Modifier.width(14.dp))
                    Column(Modifier.weight(1f)) {
                        Txt(s.title, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 20.sp), weight = FontWeight.Medium, maxLines = 1)
                        Txt(listOf(s.artist, clock(s.seconds)).filter { it.isNotEmpty() }.joinToString(" · "), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1)
                    }
                    if (busy == s.uri) Box(Modifier.size(40.dp), contentAlignment = Alignment.Center) { Spinner(c.foreground, 18.dp) }
                    else Box(
                        Modifier.size(40.dp).semantics { contentDescription = if (hearing == s.uri) t("status.music.stop") else t("status.music.listen") }.press(scaleTo = 0.9f) { hearing = if (hearing == s.uri) null else s.uri },
                        contentAlignment = Alignment.Center,
                    ) {
                        Box(Modifier.size(32.dp).glass(c, CircleShape, shadow = false), contentAlignment = Alignment.Center) {
                            if (hearing == s.uri) Icon(Lucide.pause, c.foreground, size = 14.dp, stroke = 2.2f, filled = true)
                            else Icon(Lucide.play, c.foreground, Modifier.padding(start = 2.dp), size = 14.dp, stroke = 2.2f, filled = true)
                        }
                    }
                }
            } }
            item(key = "files") {
                Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f, onClick = onFile).padding(horizontal = 20.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(48.dp), contentAlignment = Alignment.Center) { Icon(Lucide.folderOpen, c.foreground, size = 22.dp, stroke = 1.8f) }
                    Spacer(Modifier.width(14.dp))
                    Txt(t("status.music.fromFiles"), P.type.bodyMedium.copy(fontSize = 15.5.sp), weight = FontWeight.Medium, modifier = Modifier.weight(1f))
                    Icon(Lucide.chevronRight, c.mutedForeground, size = 17.dp, stroke = 2f)
                }
            }
        }
    }
}
