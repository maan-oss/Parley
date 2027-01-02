package app.parley.android.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.graphicsLayer

/**
 * What an empty field says of itself (globals.css, input:focus::placeholder): it goes as the field is tapped, so nothing stands under
 * the caret, and is back if the field is left empty. A search field keeps its own until something is typed.
 */
@Stable
class HintState {
    var focused by mutableStateOf(false)

    @Composable
    fun Show(content: @Composable () -> Unit) {
        val k = animateFloatAsState(if (focused) 0f else 1f, tween(140), label = "hint")
        Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = k.value * 0.66f }, propagateMinConstraints = true) { content() }
    }
}

@Composable
fun rememberHint(): HintState = remember { HintState() }

/** The field whose hint this is. */
fun Modifier.hinted(h: HintState): Modifier = this.onFocusChanged { h.focused = it.hasFocus }
