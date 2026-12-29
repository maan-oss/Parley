package app.parley.android.ui.components

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.imePadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.node.ModifierNodeElement
import androidx.compose.ui.node.requireDensity
import androidx.compose.ui.node.requireLayoutCoordinates
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.relocation.BringIntoViewModifierNode
import androidx.compose.ui.relocation.bringIntoView
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

/**
 * A page that goes on behind the phone's keys, rather than ending at them: as they slide away, what was under them is already there, with
 * no empty band. It is as much longer at its foot as the keys are high, so its end can still be scrolled clear; and whatever is typed in
 * on it is brought up over the keys, not only into the window. Straight after the page's verticalScroll.
 */
fun Modifier.underKeys(): Modifier = composed {
    val ime = WindowInsets.ime
    this.then(AboveKeys(ime)).imePadding()
}

/** The same for a list: its own padding, and at its foot the keys' height. Read as the list is laid out, never composing it again. */
@Composable
fun underKeys(top: Dp, bottom: Dp): PaddingValues {
    val ime = WindowInsets.ime
    val d = LocalDensity.current
    return remember(ime, d, top, bottom) { KeysPadding(top, bottom, ime, d) }
}

private class KeysPadding(val top: Dp, val bottom: Dp, val ime: WindowInsets, val d: Density) : PaddingValues {
    override fun calculateTopPadding() = top
    override fun calculateBottomPadding() = bottom + with(d) { ime.getBottom(d).toDp() }
    override fun calculateLeftPadding(layoutDirection: LayoutDirection) = 0.dp
    override fun calculateRightPadding(layoutDirection: LayoutDirection) = 0.dp
}

private data class AboveKeys(val ime: WindowInsets) : ModifierNodeElement<AboveKeysNode>() {
    override fun create() = AboveKeysNode(ime)
    override fun update(node: AboveKeysNode) { node.ime = ime }
}

private class AboveKeysNode(var ime: WindowInsets) : Modifier.Node(), BringIntoViewModifierNode {
    /** What was asked for last: asked for again as the keys come up over it. */
    private var last: Pair<LayoutCoordinates, () -> Rect?>? = null

    override fun onAttach() {
        coroutineScope.launch {
            snapshotFlow { ime.getBottom(requireDensity()) }.collectLatest { keys ->
                if (keys <= 0) last = null else { delay(50); last?.let { ask(it.first, it.second) } }
            }
        }
    }

    override suspend fun bringIntoView(childCoordinates: LayoutCoordinates, boundsProvider: () -> Rect?) {
        last = childCoordinates to boundsProvider
        ask(childCoordinates, boundsProvider)
    }

    private suspend fun ask(child: LayoutCoordinates, bounds: () -> Rect?) = bringIntoView {
        val at = if (isAttached && child.isAttached) bounds() else null
        if (at == null) null else {
            val d = requireDensity()
            val keys = ime.getBottom(d)
            val here = at.translate(requireLayoutCoordinates().localPositionOf(child, androidx.compose.ui.geometry.Offset.Zero))
            if (keys > 0) Rect(here.left, here.top, here.right, here.bottom + keys + with(d) { 24.dp.toPx() }) else here
        }
    }
}
