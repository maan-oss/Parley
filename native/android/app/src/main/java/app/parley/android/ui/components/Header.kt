package app.parley.android.ui.components

import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.foundation.layout.size
import androidx.compose.ui.unit.sp
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/**
 * A tab's list with its big title. The title is big and plain at the top; once it has scrolled out of view, it comes back as a
 * small centred pill at the top middle. No band sits behind either: the pill and the buttons each have their own background.
 */
@Composable
fun TitledList(
    title: String,
    modifier: Modifier = Modifier,
    state: LazyListState = rememberLazyListState(),
    bottom: Dp = 0.dp,
    actions: @Composable RowScope.() -> Unit = {},
    content: LazyListScope.() -> Unit,
) {
    val scrolled by remember { derivedStateOf { state.firstVisibleItemIndex > 0 || state.firstVisibleItemScrollOffset > 70 } }
    val shown by animateFloatAsState(if (scrolled) 1f else 0f, Motion.snappy, label = "pill")
    Box(modifier.fillMaxSize()) {
        LazyColumn(
            state = state,
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(top = WindowInsets.statusBars.asPaddingValues().calculateTopPadding(), bottom = bottom),
        ) {
            item(key = "title", contentType = "title") {
                Row(Modifier.fillMaxWidth().padding(start = 18.dp, end = 14.dp, top = 8.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                    Txt(title, P.type.largeTitle, modifier = Modifier.weight(1f), maxLines = 1)
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
                }
            }
            content()
        }
        if (shown > 0.01f) TitlePill(title, shown, Modifier.align(Alignment.TopCenter))
    }
}

@Composable
fun TitlePill(title: String, shown: Float, modifier: Modifier = Modifier) {
    val c = P.colors
    Box(
        modifier
            .statusBarsPadding()
            .padding(top = 6.dp)
            .graphicsLayer {
                alpha = shown
                val s = 0.85f + 0.15f * shown
                scaleX = s
                scaleY = s
                translationY = (1f - shown) * -12f
            }
            .shadow(8.dp, CircleShape, ambientColor = Color.Black.copy(alpha = 0.12f), spotColor = Color.Black.copy(alpha = 0.12f))
            .clip(CircleShape)
            .background(c.card)
            .border(0.5.dp, c.border, CircleShape)
            .padding(horizontal = 16.dp, vertical = 8.dp),
    ) { Txt(title, P.type.headline.copy(fontSize = P.type.subhead.fontSize), maxLines = 1) }
}

/** A pushed screen's top: the back arrow with the big name beside it in the same row, and its own buttons. */
@Composable
fun BackHeader(title: String, onBack: () -> Unit, modifier: Modifier = Modifier, actions: @Composable RowScope.() -> Unit = {}) {
    // The website's page header: a plain back arrow, the page's name large beside it (28 bold), its own keys at the end.
    Row(modifier.fillMaxWidth().statusBarsPadding().padding(start = 6.dp, end = 6.dp, top = 10.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.size(40.dp).semantics { contentDescription = "Back"; role = androidx.compose.ui.semantics.Role.Button }.press(onClick = onBack),
            contentAlignment = Alignment.Center,
        ) { app.parley.android.ui.icons.Icon(Lucide.chevronLeft, P.colors.foreground, size = 24.dp, stroke = 2f) }
        Spacer(Modifier.width(6.dp))
        Txt(title, P.type.title.copy(fontSize = 28.sp, lineHeight = 40.sp, letterSpacing = (-0.56).sp), modifier = Modifier.weight(1f), maxLines = 1)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
    }
}

/** Section label above a group of rows. */
@Composable
fun SectionLabel(text: String, modifier: Modifier = Modifier) {
    Txt(text, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), color = P.colors.mutedForeground, modifier = modifier.padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 6.dp), weight = androidx.compose.ui.text.font.FontWeight.SemiBold)
}

object When {
    private fun sameDay(a: Calendar, b: Calendar) = a.get(Calendar.YEAR) == b.get(Calendar.YEAR) && a.get(Calendar.DAY_OF_YEAR) == b.get(Calendar.DAY_OF_YEAR)

    fun clock(ms: Long): String = SimpleDateFormat("h:mm a", Locale.getDefault()).format(Date(ms)).lowercase(Locale.getDefault())

    /** For the chat list: a time today, "Yesterday", a weekday this week, or a date. */
    fun short(ms: Long): String {
        if (ms <= 0) return ""
        val now = Calendar.getInstance()
        val at = Calendar.getInstance().apply { timeInMillis = ms }
        val yesterday = (now.clone() as Calendar).apply { add(Calendar.DAY_OF_YEAR, -1) }
        return when {
            sameDay(now, at) -> clock(ms)
            sameDay(yesterday, at) -> "Yesterday"
            System.currentTimeMillis() - ms < 6L * 86_400_000 -> SimpleDateFormat("EEEE", Locale.getDefault()).format(Date(ms))
            else -> SimpleDateFormat("d/M/yy", Locale.getDefault()).format(Date(ms))
        }
    }

    /** For the day labels in a chat. */
    fun day(ms: Long): String {
        val now = Calendar.getInstance()
        val at = Calendar.getInstance().apply { timeInMillis = ms }
        val yesterday = (now.clone() as Calendar).apply { add(Calendar.DAY_OF_YEAR, -1) }
        return when {
            sameDay(now, at) -> "Today"
            sameDay(yesterday, at) -> "Yesterday"
            System.currentTimeMillis() - ms < 6L * 86_400_000 -> SimpleDateFormat("EEEE", Locale.getDefault()).format(Date(ms))
            now.get(Calendar.YEAR) == at.get(Calendar.YEAR) -> SimpleDateFormat("EEE d MMM", Locale.getDefault()).format(Date(ms))
            else -> SimpleDateFormat("d MMM yyyy", Locale.getDefault()).format(Date(ms))
        }
    }

    fun dayKey(ms: Long): Long {
        val at = Calendar.getInstance().apply { timeInMillis = ms }
        return at.get(Calendar.YEAR) * 1000L + at.get(Calendar.DAY_OF_YEAR)
    }

    fun lastSeen(ms: Long?): String {
        if (ms == null || ms <= 0) return ""
        return "last seen ${day(ms).lowercase(Locale.getDefault()).let { if (it == "today" || it == "yesterday") it else "on $it" }} at ${clock(ms)}"
    }
}
