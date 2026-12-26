package app.parley.android.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.R
import app.parley.android.ui.theme.P

/** The website's pictures for empty screens (public/empty): solid shapes in the app's ink with a sand tone, each with one drawn for the night. */
enum class Art(val res: Int, val night: Int) {
    Chats(R.drawable.empty_chats, R.drawable.empty_chats_night), Calls(R.drawable.empty_calls, R.drawable.empty_calls_night), Starred(R.drawable.empty_starred, R.drawable.empty_starred_night), Archived(R.drawable.empty_archived, R.drawable.empty_archived_night),
    Favourites(R.drawable.empty_favourites, R.drawable.empty_favourites_night), Requests(R.drawable.empty_requests, R.drawable.empty_requests_night), Communities(R.drawable.empty_communities, R.drawable.empty_communities_night),
    Updates(R.drawable.empty_updates, R.drawable.empty_updates_night), Channels(R.drawable.empty_channels, R.drawable.empty_channels_night), People(R.drawable.empty_people, R.drawable.empty_people_night), Contacts(R.drawable.empty_contacts, R.drawable.empty_contacts_night),
    Photos(R.drawable.empty_photos, R.drawable.empty_photos_night), Docs(R.drawable.empty_docs, R.drawable.empty_docs_night), Links(R.drawable.empty_links, R.drawable.empty_links_night), Audio(R.drawable.empty_audio, R.drawable.empty_audio_night),
    Search(R.drawable.empty_search, R.drawable.empty_search_night), Filter(R.drawable.empty_filter, R.drawable.empty_filter_night), Locked(R.drawable.empty_locked, R.drawable.empty_locked_night), Devices(R.drawable.empty_devices, R.drawable.empty_devices_night),
    Settings(R.drawable.empty_settings, R.drawable.empty_settings_night), Comments(R.drawable.empty_comments, R.drawable.empty_comments_night), Offline(R.drawable.empty_offline, R.drawable.empty_offline_night), Qr(R.drawable.empty_qr, R.drawable.empty_qr_night),
    Business(R.drawable.empty_business, R.drawable.empty_business_night), Family(R.drawable.empty_family, R.drawable.empty_family_night), Broadcast(R.drawable.empty_broadcast, R.drawable.empty_broadcast_night), Storage(R.drawable.empty_storage, R.drawable.empty_storage_night),
    Imports(R.drawable.empty_imports, R.drawable.empty_imports_night), Duplicates(R.drawable.empty_duplicates, R.drawable.empty_duplicates_night), Expired(R.drawable.empty_expired, R.drawable.empty_expired_night),
}

/** The picture coming into focus as it appears (a little small and faint, then settled), as on the website. */
@Composable
fun EmptyArt(art: Art, size: Dp = 216.dp, modifier: Modifier = Modifier, settled: Boolean = false) {
    val c = P.colors
    // [settled]: already seen on this page (a tab switched to another empty one): drawn at rest, not brought in again.
    val shown = remember(art) { Animatable(if (settled) 1f else 0f) }
    LaunchedEffect(art) { shown.animateTo(1f, tween(500, easing = androidx.compose.animation.core.CubicBezierEasing(0.22f, 1f, 0.36f, 1f))) }
    Image(
        painterResource(if (c.dark) art.night else art.res),
        null,
        modifier.size(size).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = shown.value; val s = 0.95f + 0.05f * shown.value; scaleX = s; scaleY = s },
    )
}

/**
 * ui.tsx Empty: a picture, what is missing (17 semibold; 16 when compact), what to do (14.5, relaxed), and one way on. Compact
 * (a filter with nothing in it) is smaller and closer; tight sits closer to the top.
 */
@Composable
fun EmptyState(art: Art, title: String, text: String?, modifier: Modifier = Modifier, artSize: Dp? = null, compact: Boolean = false, tight: Boolean = false, settled: Boolean = false, actions: @Composable () -> Unit = {}) {
    val c = P.colors
    val conf = androidx.compose.ui.platform.LocalConfiguration.current
    val size = artSize ?: if (compact) 152.dp else (conf.screenWidthDp * 0.48f).coerceIn(168f, 208f).dp
    // The words and the way on come in just after the picture, rising a little into place: one arrival, not a picture fading
    // in over words already sitting there.
    val words = remember(art, title) { Animatable(if (settled) 1f else 0f) }
    LaunchedEffect(art, title) { if (words.value < 1f) { kotlinx.coroutines.delay(90); words.animateTo(1f, tween(420, easing = androidx.compose.animation.core.CubicBezierEasing(0.22f, 1f, 0.36f, 1f))) } }
    Column(modifier.fillMaxWidth().padding(horizontal = 32.dp, vertical = if (compact) 40.dp else if (tight) 32.dp else 56.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        EmptyArt(art, size, settled = settled)
        Spacer(Modifier.height(if (compact) 14.dp else 20.dp))
        Column(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = words.value; translationY = (1f - words.value) * 10.dp.toPx() }, horizontalAlignment = Alignment.CenterHorizontally) {
            Txt(title, P.type.headline.copy(fontSize = if (compact) 16.sp else 17.sp, lineHeight = if (compact) 22.sp else 23.sp, letterSpacing = (if (compact) -0.16f else -0.17f).sp), align = TextAlign.Center)
            if (text != null) {
                Spacer(Modifier.height(6.dp))
                Txt(text, P.type.callout.copy(lineHeight = 23.5.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 312.dp))
            }
            actions()
        }
    }
}
