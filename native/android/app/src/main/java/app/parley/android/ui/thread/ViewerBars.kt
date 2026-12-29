package app.parley.android.ui.thread

import android.graphics.Bitmap
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.PagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Photos
import app.parley.android.data.t
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.remembered
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import uniffi.parley_core.MediaRef
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.roundToInt

/**
 * What can be done with the photo being looked at, besides putting it away: share and save it stand either side at the foot (left
 * out where a chat keeps its photos in), the message's own things between them, and the rest behind the ⋯.
 */
class ViewerActs(
    val reply: (() -> Unit)? = null,
    val starred: Boolean = false,
    val star: (() -> Unit)? = null,
    val forward: (() -> Unit)? = null,
    val keep: Boolean = true,
    val more: List<MenuItem> = emptyList(),
)

/** How much of the window the bars take, so the photo stands clear between them. */
internal val VIEWER_TOP = 64.dp
internal fun viewerFoot(strip: Boolean): Dp = if (strip) 148.dp else 76.dp

/** The room at the top and foot of the window for a viewer's bars, the phone's own with them. */
@Composable
internal fun viewerRoom(strip: Boolean): Pair<Float, Float> = with(LocalDensity.current) {
    (WindowInsets.statusBars.getTop(this) + VIEWER_TOP.toPx()) to (WindowInsets.navigationBars.getBottom(this) + viewerFoot(strip).toPx())
}

/** The viewer's top, as in Apple's Photos: back, who sent it over when in the middle (their picture beside), and the ⋯. */
@Composable
fun ViewerTop(who: ViewerWho?, more: List<MenuItem>, modifier: Modifier = Modifier, onBack: () -> Unit) {
    val c = P.colors
    Box(modifier.statusBarsPadding().fillMaxWidth().height(VIEWER_TOP).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
        CircleButton(Lucide.chevronLeft, t("common.back"), Modifier.align(Alignment.CenterStart), onClick = onBack)
        if (who != null) Row(
            Modifier.padding(horizontal = 56.dp).height(46.dp).liquidGlass(c, CircleShape).padding(start = 6.dp, end = 18.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp),
        ) {
            app.parley.android.ui.components.Avatar(who.name, who.hue, who.photo, 34.dp)
            Column(Modifier.weight(1f, fill = false), horizontalAlignment = Alignment.CenterHorizontally) {
                Txt(who.name, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 19.sp), color = c.foreground, weight = FontWeight.SemiBold, maxLines = 1)
                Txt("${app.parley.android.ui.components.When.day(who.at)}, ${app.parley.android.ui.components.When.clock(who.at)}", P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp), color = c.foreground.copy(alpha = 0.72f), maxLines = 1)
            }
        }
        if (more.isNotEmpty()) CircleButton(Lucide.ellipsis, t("common.more"), Modifier.align(Alignment.CenterEnd)) { Menus.show(MenuSpec(more)) }
    }
}

/** The viewer's foot: which of how many in plain words, the strip of small pictures, and the keys. */
@Composable
fun ViewerFoot(acts: ViewerActs, src: String?, modifier: Modifier = Modifier, count: String? = null, /** The video this is the still of, for saving and sharing. */ clip: String = "", strip: (@Composable () -> Unit)? = null) {
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    Column(modifier.fillMaxWidth().navigationBarsPadding(), horizontalAlignment = Alignment.CenterHorizontally) {
        if (count != null) Txt(count, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.Medium, maxLines = 1)
        if (strip != null) { Spacer(Modifier.height(8.dp)); strip(); Spacer(Modifier.height(4.dp)) }
        Row(Modifier.fillMaxWidth().height(76.dp).padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
            if (acts.keep && src != null) CircleButton(Lucide.share2, t("common.share")) { scope.launch { if (clip.isEmpty()) sharePhoto(context, src) else shareClip(context, clip) } } else Box(Modifier.size(44.dp))
            val keys = listOfNotNull(
                acts.reply?.let { Triple(Lucide.reply, t("thread.msg.reply"), it) },
                acts.star?.let { Triple(if (acts.starred) Lucide.starOff else Lucide.star, t(if (acts.starred) "thread.msg.unstar" else "thread.msg.star"), it) },
                acts.forward?.let { Triple(Lucide.forward, t("thread.msg.forward"), it) },
            )
            if (keys.isNotEmpty()) Row(Modifier.height(46.dp).liquidGlass(c, CircleShape).padding(horizontal = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                keys.forEach { (icon, label, act) -> FootKey(icon, label, act) }
            }
            if (acts.keep && src != null) CircleButton(Lucide.download, t("media.viewer.save")) {
                scope.launch { app.parley.android.ui.components.Toasts.show(t(if (clip.isEmpty()) (if (savePhoto(context, src)) "media.viewer.savedPhoto" else "media.viewer.saveFailed") else if (saveClip(context, clip)) "media.viewer.savedPhoto" else "media.viewer.saveFailed")) }
            } else Box(Modifier.size(44.dp))
        }
    }
}

@Composable
private fun FootKey(icon: LineIcon, label: String, onClick: () -> Unit) = Box(
    Modifier.size(width = 54.dp, height = 46.dp).semantics { contentDescription = label; role = Role.Button }.press(haptic = true, onClick = onClick),
    contentAlignment = Alignment.Center,
) { Icon(icon, P.colors.foreground, size = 21.dp, stroke = 2f) }

private val THUMB = 26.dp
private val THUMB_WIDE = 38.dp
private val THUMB_TALL = 38.dp
private val THUMB_GAP = 2.dp
private val THUMB_ROOM = 8.dp
private const val AROUND = 14

/**
 * The strip of small pictures under the photo: the one shown stands wider with room round it, in the middle, and they pass from one
 * to the next as the photos are swiped. Drawn along with a finger it runs through them; a tap goes to one.
 */
@Composable
fun FilmStrip(items: List<MediaRef>, pager: PagerState, modifier: Modifier = Modifier) {
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val step = with(LocalDensity.current) { (THUMB + THUMB_GAP).toPx() }
    val now by rememberUpdatedState(items.size)
    val rtl = androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl
    Layout(
        modifier = modifier.fillMaxWidth().height(THUMB_TALL).clipToBounds()
            .graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }
            .drawWithContent {
                drawContent()
                val e = 28.dp.toPx() / size.width
                drawRect(Brush.horizontalGradient(0f to Color.Transparent, e to Color.Black, 1f - e to Color.Black, 1f to Color.Transparent), blendMode = BlendMode.DstIn)
            }
            .pointerInput(rtl) {
                var at = 0f
                detectHorizontalDragGestures(
                    onDragStart = { at = pager.currentPage + pager.currentPageOffsetFraction },
                    onDragEnd = { scope.launch { pager.animateScrollToPage(at.roundToInt().coerceIn(0, now - 1)) } },
                    onDragCancel = { scope.launch { pager.animateScrollToPage(pager.currentPage) } },
                ) { change, dx ->
                    change.consume()
                    val was = at.roundToInt()
                    at = (at - (if (rtl) -dx else dx) / step).coerceIn(0f, (now - 1).toFloat())
                    val page = at.roundToInt()
                    if (page != was) feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                    scope.launch { pager.scrollToPage(page, (at - page).coerceIn(-0.5f, 0.5f)) }
                }
            },
        content = {
            val first = (pager.currentPage - AROUND).coerceAtLeast(0)
            val last = (pager.currentPage + AROUND).coerceAtMost(items.lastIndex)
            for (i in first..last) key(i) { Thumb(items[i], i, items.size, pager.currentPage == i, Modifier.stripIndex(i)) { scope.launch { pager.animateScrollToPage(i) } } }
        },
    ) { measurables, cons ->
        val p = pager.currentPage + pager.currentPageOffsetFraction
        val thin = THUMB.toPx(); val wide = THUMB_WIDE.toPx(); val gap = THUMB_GAP.toPx(); val room = THUMB_ROOM.toPx()
        fun near(i: Int) = (1f - abs(i - p)).coerceIn(0f, 1f)
        fun wideOf(i: Int) = thin + (wide - thin) * near(i)
        val first = (measurables.firstOrNull()?.parentData as? StripIndex)?.i ?: 0
        val widths = measurables.map { wideOf((it.parentData as StripIndex).i) }
        val placed = measurables.mapIndexed { k, m -> m.measure(Constraints.fixed(widths[k].roundToInt(), cons.maxHeight)) }
        // Where each starts, the first at 0; then the whole run set so that where we are now is in the middle.
        val starts = FloatArray(widths.size)
        var x = 0f
        for (k in widths.indices) { val r = room * near(first + k); x += r; starts[k] = x; x += widths[k] + r + gap }
        fun mid(i: Int) = (i - first).coerceIn(0, widths.lastIndex.coerceAtLeast(0)).let { starts[it] + widths[it] / 2f }
        val lo = floor(p).toInt(); val hi = ceil(p).toInt()
        val here = if (widths.isEmpty()) 0f else mid(lo) + (mid(hi) - mid(lo)) * (p - lo)
        layout(cons.maxWidth, cons.maxHeight) { placed.forEachIndexed { k, q -> q.placeRelative((cons.maxWidth / 2f + starts[k] - here).roundToInt(), 0) } }
    }
}

private class StripIndex(val i: Int)
private fun Modifier.stripIndex(i: Int): Modifier = this.then(object : androidx.compose.ui.layout.ParentDataModifier {
    override fun androidx.compose.ui.unit.Density.modifyParentData(parentData: Any?): Any = StripIndex(i)
})

@Composable
private fun Thumb(r: MediaRef, index: Int, count: Int, on: Boolean, modifier: Modifier, onClick: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val tiny = remember(r.thumb) { if (r.thumb.isNotEmpty()) Photos.fromDataUrl(r.thumb) else null }
    val bmp by produceState<Bitmap?>(repo.cachedPicture(r.src), r.src) { if (value == null) value = repo.picture(r.src, 900) }
    val b = bmp ?: tiny
    Box(
        modifier.semantics { contentDescription = t("media.viewer.label", "index" to index + 1, "count" to count); role = Role.Button; selected = on }
            .press(scaleTo = 0.94f, onClick = onClick).clip(RoundedCornerShape(5.dp)).background(P.colors.foreground.copy(alpha = 0.1f)),
    ) { if (b != null) Image(b.remembered(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
}
