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
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.R
import app.parley.android.ui.theme.P

/** The website's hand-inked pictures for empty screens (public/empty), black ink on nothing; at night the ink turns light. */
enum class Art(val res: Int) {
    Chats(R.drawable.empty_chats), Calls(R.drawable.empty_calls), Starred(R.drawable.empty_starred), Archived(R.drawable.empty_archived),
    Favourites(R.drawable.empty_favourites), Requests(R.drawable.empty_requests), Communities(R.drawable.empty_communities),
    Updates(R.drawable.empty_updates), Channels(R.drawable.empty_channels), People(R.drawable.empty_people), Contacts(R.drawable.empty_contacts),
    Photos(R.drawable.empty_photos), Docs(R.drawable.empty_docs), Links(R.drawable.empty_links), Audio(R.drawable.empty_audio),
    Search(R.drawable.empty_search), Filter(R.drawable.empty_filter), Locked(R.drawable.empty_locked), Devices(R.drawable.empty_devices),
    Settings(R.drawable.empty_settings), Comments(R.drawable.empty_comments), Offline(R.drawable.empty_offline), Qr(R.drawable.empty_qr),
    Business(R.drawable.empty_business), Family(R.drawable.empty_family), Broadcast(R.drawable.empty_broadcast), Storage(R.drawable.empty_storage),
    Imports(R.drawable.empty_imports), Duplicates(R.drawable.empty_duplicates), Expired(R.drawable.empty_expired),
}

/** The picture coming into focus as it appears (a little small and faint, then settled), as on the website. */
@Composable
fun EmptyArt(art: Art, size: Dp = 216.dp, modifier: Modifier = Modifier, settled: Boolean = false) {
    val c = P.colors
    // [settled]: already seen on this page (a tab switched to another empty one): drawn at rest, not brought in again.
    val shown = remember(art) { Animatable(if (settled) 1f else 0f) }
    LaunchedEffect(art) { shown.animateTo(1f, tween(500, easing = androidx.compose.animation.core.CubicBezierEasing(0.22f, 1f, 0.36f, 1f))) }
    Image(
        painterResource(art.res),
        null,
        modifier.size(size).graphicsLayer { alpha = shown.value; val s = 0.95f + 0.05f * shown.value; scaleX = s; scaleY = s },
        colorFilter = if (c.dark) ColorFilter.tint(c.foreground, BlendMode.SrcIn) else null,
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
        Column(Modifier.graphicsLayer { alpha = words.value; translationY = (1f - words.value) * 10.dp.toPx() }, horizontalAlignment = Alignment.CenterHorizontally) {
            Txt(title, P.type.headline.copy(fontSize = if (compact) 16.sp else 17.sp, lineHeight = if (compact) 22.sp else 23.sp, letterSpacing = (if (compact) -0.16f else -0.17f).sp), align = TextAlign.Center)
            if (text != null) {
                Spacer(Modifier.height(6.dp))
                Txt(text, P.type.callout.copy(lineHeight = 23.5.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 312.dp))
            }
            actions()
        }
    }
}
