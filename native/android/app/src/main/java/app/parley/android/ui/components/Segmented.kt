package app.parley.android.ui.components

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.ui.unit.IntOffset
import androidx.compose.animation.core.spring
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.P

/**
 * The website's segmented switch: a glass track 42 high with a metal thumb that slides to the chosen one (All and Missed on
 * Calls, the tabs of a chat's media).
 */
@Composable
fun Segmented(options: List<Pair<String, String>>, chosen: String, modifier: Modifier = Modifier, onChoose: (String) -> Unit) {
    val c = P.colors
    BoxWithConstraints(modifier.fillMaxWidth().height(42.dp).glass(c, CircleShape).padding(4.dp)) {
        val each = maxWidth / options.size
        val index = options.indexOfFirst { it.first == chosen }.coerceAtLeast(0)
        val at = animateDpAsState(each * index, app.parley.android.ui.theme.Motion.springOf(0.28f), label = "segment")
        Box(Modifier.offset { IntOffset(at.value.roundToPx(), 0) }.width(each).height(32.dp).metal(c, CircleShape, lifted = false))
        Row(Modifier.fillMaxWidth()) {
            options.forEach { (value, label) ->
                val on = value == chosen
                Box(
                    Modifier.weight(1f).height(32.dp).semantics { role = Role.Tab; selected = on }.press(scaleTo = 0.97f) { onChoose(value) },
                    contentAlignment = Alignment.Center,
                ) { Txt(label, P.type.footnote, color = if (on) c.metalText else c.mutedForeground, weight = FontWeight.Medium) }
            }
        }
    }
}
