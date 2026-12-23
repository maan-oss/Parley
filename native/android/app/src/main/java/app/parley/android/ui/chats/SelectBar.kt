package app.parley.android.ui.chats

import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlin.math.roundToInt

// Choosing, the same everywhere (chats in the list, messages in a chat): a close and how many at the top, what can be done with
// them on a glass bar at the foot, and a circle sliding in at the start of each row. All of it runs on one clock, `k`, 0 to 1,
// so it comes and goes as one thing (select-bars.tsx on the website).

/** One thing the foot bar does: its icon over its name. */
internal class SelectKey(val label: String, val icon: LineIcon, val on: Boolean = true, val danger: Boolean = false, val run: () -> Unit)

/** A circle coming in from the side as [k] runs 0 to 1, with the 12 after it; what follows moves over by just as much. */
@Composable
internal fun PickSlot(k: () -> Float, mark: @Composable () -> Unit) = Box(Modifier.layout { m, _ ->
    val p = m.measure(androidx.compose.ui.unit.Constraints())
    val whole = p.width + 12.dp.toPx()
    val w = (whole * k()).roundToInt()
    layout(w, p.height) { p.placeWithLayer((w - whole).roundToInt(), 0) { val v = k(); alpha = v; val s = 0.6f + 0.4f * v; scaleX = s; scaleY = s } }
}) { mark() }

/** The top: a close, how many are chosen, and [more] at the end. Each on its own glass, nothing behind them. */
@Composable
internal fun SelectTop(count: Int, onClose: () -> Unit, modifier: Modifier = Modifier, more: (@Composable () -> Unit)? = null) {
    Row(
        modifier.fillMaxWidth().statusBarsPadding().height(66.dp).pointerInput(Unit) { detectTapGestures { } }.padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CircleButton(Lucide.x, t("chats.select.cancel"), onClick = onClose)
        Box(Modifier.weight(1f), contentAlignment = Alignment.Center) {
            Box(Modifier.glass(P.colors, CircleShape).padding(horizontal = 16.dp, vertical = 7.dp)) {
                Txt(t("chats.selected", "count" to count), P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 22.sp, letterSpacing = (-0.155).sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold, maxLines = 1)
            }
        }
        if (more != null) more() else Spacer(Modifier.size(44.dp))
    }
}

/** The bar at the foot, the tab bar's own size and place. */
@Composable
internal fun SelectFoot(keys: List<SelectKey>, k: () -> Float, modifier: Modifier = Modifier) {
    val c = P.colors
    Box(
        modifier.fillMaxWidth().navigationBarsPadding().padding(start = 12.dp, end = 12.dp, bottom = 10.dp)
            .graphicsLayer { val v = k(); translationY = (1f - v) * (size.height + 40.dp.toPx()); alpha = (v * 1.6f).coerceIn(0f, 1f) },
        contentAlignment = Alignment.BottomCenter,
    ) {
        Row(Modifier.widthIn(max = 400.dp).fillMaxWidth().height(62.dp).liquidGlass(c, CircleShape).padding(horizontal = 10.dp), verticalAlignment = Alignment.CenterVertically) {
            keys.forEach { key ->
                val ink = if (key.danger) c.danger else c.foreground
                Column(
                    Modifier.weight(1f).fillMaxHeight()
                        // Greyed piece by piece on one layer, or the key was drawn empty as it first went grey (see stepsAside).
                        .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (key.on) 1f else 0.38f }
                        .semantics(mergeDescendants = true) { contentDescription = key.label; role = Role.Button }.press(enabled = key.on, onClick = key.run),
                    horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(3.dp, Alignment.CenterVertically),
                ) {
                    Icon(key.icon, ink, size = 21.dp, stroke = 1.8f)
                    Txt(key.label, P.type.caption.copy(fontSize = 11.sp, lineHeight = 14.sp), color = ink, weight = FontWeight.Medium, maxLines = 1)
                }
            }
        }
    }
}
