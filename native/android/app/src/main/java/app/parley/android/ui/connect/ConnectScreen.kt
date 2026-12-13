package app.parley.android.ui.connect

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import app.parley.android.ui.TabBarClearance
import app.parley.android.ui.components.Chip
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.TitledList
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P

@Composable
fun ConnectScreen(nav: Navigator) {
    var requests by rememberSaveable { mutableStateOf(false) }
    TitledList("Connect", bottom = TabBarClearance, actions = { CircleButton(Lucide.ellipsis, "More") { app.parley.android.ui.components.Toasts.show("Coming to the native app next") } }) {
        item(key = "tabs") {
            androidx.compose.foundation.layout.Row(Modifier.padding(horizontal = 16.dp, vertical = 6.dp), horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(8.dp)) {
                Chip("For you", !requests) { requests = false }
                Chip("Requests", requests) { requests = true }
            }
        }
        item(key = "body") {
            Column(Modifier.fillMaxWidth().padding(horizontal = 36.dp, vertical = 40.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                TwoPeople()
                Spacer(Modifier.height(24.dp))
                Txt(if (requests) "No requests yet" else "Find people you can talk with", P.type.headline, align = TextAlign.Center)
                Spacer(Modifier.height(8.dp))
                Txt(
                    if (requests) "When someone says hi, it shows up here." else "People who speak your languages, live close by or share your interests. Each suggestion says why it's here.",
                    P.type.subhead,
                    color = P.colors.mutedForeground,
                    align = TextAlign.Center,
                )
                if (!requests) {
                    Spacer(Modifier.height(20.dp))
                    PrimaryButton("Find people", Modifier.width(200.dp)) { nav.push(Route.NewChat) }
                }
            }
        }
    }
}

/** The two-people sketch, in Parley's hand-drawn line style. */
@Composable
private fun TwoPeople() {
    val ink = P.colors.foreground
    Canvas(Modifier.size(160.dp, 100.dp)) {
        val s = size.width / 160f
        val st = Stroke(width = 2.2f * s, cap = StrokeCap.Round)
        for (x in listOf(30f, 130f)) {
            drawCircle(ink, 9f * s, Offset(x * s, 20f * s), style = st)
            drawRoundRect(ink, topLeft = Offset((x - 10f) * s, 32f * s), size = androidx.compose.ui.geometry.Size(20f * s, 32f * s), cornerRadius = androidx.compose.ui.geometry.CornerRadius(8f * s), style = st)
            drawLine(ink, Offset((x - 5f) * s, 64f * s), Offset((x - 6f) * s, 88f * s), st.width, StrokeCap.Round)
            drawLine(ink, Offset((x + 5f) * s, 64f * s), Offset((x + 6f) * s, 88f * s), st.width, StrokeCap.Round)
        }
        drawLine(ink, Offset(48f * s, 46f * s), Offset(112f * s, 46f * s), st.width, StrokeCap.Round, pathEffect = PathEffect.dashPathEffect(floatArrayOf(2f * s, 7f * s)))
        drawLine(ink, Offset(8f * s, 92f * s), Offset(152f * s, 92f * s), st.width, StrokeCap.Round)
    }
}
