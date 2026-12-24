package app.parley.android.ui.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.P

/**
 * A choice of a few, side by side on one glass bar (All and Missed on Calls, a chat's media): the chosen one on a soft pill inside
 * the bar. Taken, the pill lifts into a lens and is slid to another; a tap on another carries it there.
 */
@Composable
fun Segmented(options: List<Pair<String, String>>, chosen: String, modifier: Modifier = Modifier, tall: androidx.compose.ui.unit.Dp = 40.dp, lead: (@Composable (String) -> Unit)? = null, onChoose: (String) -> Unit) {
    val c = P.colors
    val at = options.indexOfFirst { it.first == chosen }.coerceAtLeast(0)
    LensBar(options.size, at, true, modifier.fillMaxWidth().height(tall), 3.dp, Modifier.liquidGlass(c, CircleShape), { options.getOrNull(it)?.let { o -> onChoose(o.first) } }) { on ->
        Row(Modifier.fillMaxSize().padding(horizontal = 3.dp), verticalAlignment = Alignment.CenterVertically) {
            options.forEach { (value, label) ->
                Box(
                    Modifier.weight(1f).fillMaxHeight().padding(horizontal = 6.dp)
                        .then(if (on) Modifier.clearAndSetSemantics { } else Modifier.semantics(mergeDescendants = true) { role = Role.Tab; selected = value == chosen; onClick { onChoose(value); true } }),
                    contentAlignment = Alignment.Center,
                ) {
                    if (lead == null) Words(label, on)
                    else Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(6.dp)) { lead(value); Words(label, on) }
                }
            }
        }
    }
}

@Composable
private fun Words(label: String, on: Boolean) { val c = P.colors; Txt(label, P.type.subhead, color = if (on) c.foreground else c.foreground.copy(alpha = 0.62f), weight = FontWeight.SemiBold, maxLines = 1) }
