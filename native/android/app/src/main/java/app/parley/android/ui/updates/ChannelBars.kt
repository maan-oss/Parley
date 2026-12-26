package app.parley.android.ui.updates

import app.parley.android.ui.nav.railKey
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.SEARCH_TYPE
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import org.json.JSONObject

// A channel's two bars (channel-bars.tsx). The top: a round back key, one long glass pill (the picture, the name, the
// followers under it), and the ⋯ key. Searched, the pill runs on over the ⋯ key and is the field; the back key never moves, and
// closes it. The foot: a round search key, a pill as high as a message box, a round share key. Searched, the search key and the
// pill are one pill that says which match is showing, with the keys to the older and the newer one in it.

private val GAP = 8.dp
private val FOOT = 48.dp

/** Coming up as `on` goes to 1. It fades what it draws piece by piece: a layer made as a fade began was drawn empty for its first frame. */
private fun Modifier.soft(live: Boolean, on: () -> Float) = (if (live) this else clearAndSetSemantics { }).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val v = on().coerceIn(0f, 1f); alpha = v; val s = 0.97f + 0.03f * v; scaleX = s; scaleY = s }

/** A key that gives its room to the pill beside it: gone over the first half. */
private fun Modifier.gives(k: () -> Float) = graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val v = (1f - k() * 2f).coerceIn(0f, 1f); alpha = v; val s = 0.6f + 0.4f * v; scaleX = s; scaleY = s }

/** `k`: how far the search has opened, 0 to 1 (a touch past, as it springs). */
@Composable
internal fun ChannelTop(ch: JSONObject, k: Float, find: String?, spots: HeadSpots, away: () -> Float, onBack: () -> Unit, onOpen: () -> Unit, onFind: (String) -> Unit, onDate: () -> Unit, more: @Composable () -> Unit) {
    val c = P.colors
    val on = find != null
    val focus = remember { FocusRequester() }
    val keys = LocalSoftwareKeyboardController.current
    LaunchedEffect(on) { if (on) { kotlinx.coroutines.delay(90); runCatching { focus.requestFocus() } } else keys?.hide() }
    BackHandler(enabled = on) { onBack() }
    BoxWithConstraints(Modifier.fillMaxWidth().height(44.dp)) {
        val full = maxWidth
        // In the strip down the side, or not there at all beside the list, the keys leave their room to the name.
        val rail = app.parley.android.ui.nav.LocalRail.current
        val back = on || !app.parley.android.ui.nav.LocalNoBack.current
        val lead = if (rail || !back) 0.dp else 44.dp + GAP
        val tail = if (rail) 0.dp else 44.dp + GAP
        if (back) CircleButton(Lucide.chevronLeft, t(if (on) "thread.search.close" else "common.back"), Modifier.railKey(0), size = 44.dp, iconSize = 26.dp) { onBack() }
        Box(Modifier.align(Alignment.CenterEnd).railKey(if (back) 1 else 0).gives { k }) { if (k < 0.5f) more() }
        Box(
            Modifier.offset(x = lead).width(full - lead - tail * (1f - k)).height(44.dp)
                .then(if (on) Modifier else Modifier.semantics { contentDescription = t("channels.info.title"); role = Role.Button }.press(scaleTo = 0.98f) { onOpen() }),
        ) {
            // The glass on its own under the words, so what it does as it stretches never touches them.
            Box(Modifier.matchParentSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - away() * 3.2f).coerceIn(0f, 1f); clip = false }.liquidGlass(c, CircleShape))
            // Both are always there, one of them unseen: nothing comes or goes in the middle of the change.
            Row(Modifier.fillMaxSize().soft(!on) { 1f - k * 1.8f }.padding(start = 4.dp, end = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                // What travels into the page isn't here while it is up there; the glass it stood on stays.
                val here = Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (away() > 0f) 0f else 1f }
                // Drawn at the page's size and brought down, so it is sharp at both.
                Box(Modifier.size(36.dp).onGloballyPositioned { spots.face = it.boundsInWindow() }.then(here)) { ChannelFace(ch, 36.dp) }
                Column(Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Txt(ch.optString("name"), P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 19.sp, letterSpacing = (-0.16).sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f, fill = false).onGloballyPositioned { spots.name = it.boundsInWindow() }.then(here))
                        if (ch.optBoolean("official")) app.parley.android.ai.AiBadge()
                    }
                    Txt(t("channels.followers", "count" to ch.optInt("followers")), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.onGloballyPositioned { spots.line = it.boundsInWindow() }.then(here))
                }
            }
            Row(Modifier.fillMaxSize().soft(on) { (k - 0.3f) / 0.6f }.padding(start = 15.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Lucide.search, c.mutedForeground, size = 18.dp, stroke = 2f)
                Box(Modifier.padding(start = 9.dp).weight(1f), contentAlignment = Alignment.CenterStart) {
                    val words = find.orEmpty()
                    if (words.isEmpty()) Txt(t("settings.search.placeholder"), SEARCH_TYPE, color = c.mutedForeground, maxLines = 1)
                    BasicTextField(
                        words, onFind, singleLine = true, enabled = on, textStyle = SEARCH_TYPE.copy(color = c.foreground), cursorBrush = SolidColor(c.foreground),
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                        modifier = Modifier.fillMaxWidth().focusRequester(focus).semantics { contentDescription = t("settings.search.placeholder") },
                    )
                }
                if (!find.isNullOrEmpty()) Small(Lucide.circleX, t("chats.search.clear"), c.mutedForeground, on) { onFind("") }
                Small(Lucide.calendarSearch, t("thread.search.byDate"), c.foreground, on) { onDate() }
            }
        }
    }
}

@Composable
private fun Small(icon: LineIcon, label: String, ink: Color, on: Boolean, onClick: () -> Unit) =
    Box(Modifier.size(38.dp).semantics { contentDescription = label; role = Role.Button }.then(if (on) Modifier.press(scaleTo = 0.9f) { onClick() } else Modifier), contentAlignment = Alignment.Center) { Icon(icon, ink, size = 19.dp, stroke = 1.9f) }

@Composable
private fun Step(icon: LineIcon, label: String, on: Boolean, onClick: () -> Unit) =
    Box(Modifier.size(38.dp).semantics { contentDescription = label; role = Role.Button }.press(enabled = on, scaleTo = 0.9f) { onClick() }, contentAlignment = Alignment.Center) { Icon(icon, P.colors.foreground.copy(alpha = if (on) 1f else 0.35f), size = 20.dp, stroke = 2f) }

@Composable
private fun FootKey(icon: LineIcon, label: String, modifier: Modifier = Modifier, enabled: Boolean = true, onClick: () -> Unit) {
    val c = P.colors
    Box(modifier.size(FOOT).semantics { contentDescription = label; role = Role.Button }.press(enabled = enabled) { onClick() }.liquidGlass(c, CircleShape), contentAlignment = Alignment.Center) {
        Icon(icon, c.foreground.copy(alpha = if (enabled) 1f else 0.35f), size = 21.dp, stroke = 2f)
    }
}

/** What the pill does while nothing is searched. `strong`: the one thing to do here (following). */
internal class FootDoes(val label: String, val strong: Boolean, val run: () -> Unit)

@Composable
internal fun ChannelFoot(k: Float, find: String?, count: Int, at: Int, listing: Boolean, does: FootDoes?, onStep: (Int) -> Unit, onListing: (Boolean) -> Unit, onSearch: () -> Unit, onShare: () -> Unit) {
    val c = P.colors
    val on = find != null
    BoxWithConstraints(Modifier.fillMaxWidth().navigationBarsPadding().padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 10.dp)) {
        val full = maxWidth
        Box(Modifier.gives { k }) { if (k < 0.5f) FootKey(Lucide.search, t("common.search")) { onSearch() } }
        val room = FOOT + GAP
        Box(
            Modifier.offset(x = room * (1f - k)).width(full - room - room * (1f - k)).height(FOOT)
                .then(if (!on && does != null) Modifier.semantics { role = Role.Button }.press(scaleTo = 0.98f) { does.run() } else Modifier),
        ) {
            Box(Modifier.matchParentSize().then(if (does?.strong == true && k < 0.5f) Modifier.metal(c, CircleShape) else Modifier.liquidGlass(c, CircleShape)))
            if (does != null) Box(Modifier.fillMaxSize().soft(!on) { 1f - k * 1.8f }, contentAlignment = Alignment.Center) {
                Txt(does.label, P.type.headline.copy(fontSize = 16.sp), color = if (does.strong) c.metalText else c.foreground, weight = FontWeight.SemiBold, maxLines = 1)
            }
            Row(Modifier.fillMaxSize().soft(on) { (k - 0.3f) / 0.6f }.padding(start = 20.dp, end = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                val words = find.orEmpty().isNotBlank()
                Txt(
                    when { count == 0 -> if (words) t("thread.pdf.find.none") else t("thread.pdf.find.count", "n" to Fmt.number(0), "count" to Fmt.number(0)); listing -> t("thread.search.found", "count" to count); else -> t("thread.pdf.find.count", "n" to Fmt.number(at + 1), "count" to Fmt.number(count)) },
                    P.type.body.copy(fontSize = 15.sp, fontFeatureSettings = "tnum"), color = if (count == 0) c.mutedForeground else c.foreground, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f),
                )
                // The older and the newer match, in the bar itself: over its end they stood on the post being read.
                if (count > 1 && !listing) {
                    Step(Lucide.chevronUp, t("thread.pdf.find.previous"), on && at + 1 < count) { onStep(1) }
                    Step(Lucide.chevronDown, t("thread.pdf.find.next"), on && at > 0) { onStep(-1) }
                }
                if (count > 0 || listing) Box(Modifier.height(36.dp).semantics { role = Role.Button }.press(scaleTo = 0.95f) { onListing(!listing) }.padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
                    Txt(t(if (listing) "thread.search.asChat" else "thread.search.asList"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.SemiBold, maxLines = 1)
                }
            }
        }
        FootKey(Lucide.share, t("common.share"), Modifier.align(Alignment.TopEnd)) { onShare() }
    }
}

/** What was found, as a list: the picture, the name, the day it was posted at the far end, and how it starts. */
@Composable
internal fun ChannelFound(ch: JSONObject, posts: List<JSONObject>, find: String, top: Dp, foot: Dp, onOpen: (JSONObject) -> Unit) {
    val c = P.colors
    val year = remember { java.time.LocalDate.now().year }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(top = top + 62.dp, bottom = foot + 8.dp)) {
        items(posts, key = { it.optString("id") }) { p ->
            val at = p.optLong("at")
            val day = remember(at) {
                val same = java.time.Instant.ofEpochMilli(at).atZone(java.time.ZoneId.systemDefault()).year == year
                android.icu.text.DateFormat.getInstanceForSkeleton(if (same) "dMMM" else "dMMMy", Fmt.javaLocale).format(java.util.Date(at))
            }
            val body = p.optString("body").trim().ifEmpty { p.optJSONObject("poll")?.optString("question").orEmpty() }.replace('\n', ' ')
            val line = c.foreground.copy(alpha = 0.08f)
            Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { onOpen(p) }.padding(start = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                ChannelFace(ch, 52.dp)
                Column(Modifier.weight(1f).drawBehind { drawLine(line, Offset(0f, size.height), Offset(size.width, size.height), 1f) }.padding(end = 16.dp, top = 12.dp, bottom = 12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Txt(ch.optString("name"), P.type.headline.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
                        Txt(day, P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, maxLines = 1)
                    }
                    val hit = body.lowercase().indexOf(find)
                    // From its beginning, or a little before the word when that is far in.
                    val words = if (hit > 60) "…" + body.substring(body.lastIndexOf(' ', hit - 24) + 1) else body
                    val from = words.lowercase().indexOf(find)
                    androidx.compose.foundation.text.BasicText(
                        buildAnnotatedString {
                            if (words.isEmpty()) append(t("channels.picture"))
                            else if (from < 0 || find.isEmpty()) append(words)
                            else { append(words.substring(0, from)); withStyle(SpanStyle(color = c.foreground, fontWeight = FontWeight.SemiBold)) { append(words.substring(from, from + find.length)) }; append(words.substring(from + find.length)) }
                        },
                        style = P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp, color = c.mutedForeground), maxLines = 2, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis, modifier = Modifier.padding(top = 2.dp),
                    )
                }
            }
        }
    }
}
