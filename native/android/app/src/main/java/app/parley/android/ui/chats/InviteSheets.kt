package app.parley.android.ui.chats

import androidx.compose.ui.draw.drawBehind
import androidx.compose.foundation.layout.ime
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.layout.onGloballyPositioned
import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.hinted
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import app.parley.android.data.t
import app.parley.android.ui.components.SheetSpec
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.statusBars
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalWindowInfo
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch

/**
 * A drawer opened from a plan, a bill or money: the app's own drawer (Sheets.kt), in the app's own light or dark, so nothing of
 * them looks like another app. `done`: what the tick at the end of its bar does, for one that has to be finished. `fixed`: as
 * tall as a drawer goes, and what is in it scrolls what it wants to of itself.
 */
internal object InviteSheets {
    fun show(title: String, onDone: (() -> Unit)? = null, fixed: Boolean = false, content: @Composable ColumnScope.(close: () -> Unit) -> Unit) {
        val spec = SheetSpec(title) { close ->
            if (!fixed) content(close)
            else Column(Modifier.fillMaxWidth().height(wholeDrawer())) { content(close) }
        }
        if (onDone != null) { spec.centred = true; spec.done = { Sheets.close(); onDone() } }
        Sheets.show(spec)
    }

    /** One is up: the page under it holds still. */
    val up: Boolean get() = Sheets.open

    /** Gone at once (a test starting afresh, an account signed out). */
    fun clear() = Sheets.clear()

    /** What a drawer as tall as it can be has under its name. */
    @Composable
    private fun wholeDrawer(): androidx.compose.ui.unit.Dp {
        val d = LocalDensity.current
        val tall = with(d) { LocalWindowInfo.current.containerSize.height.toDp() }
        val top = with(d) { WindowInsets.statusBars.getTop(d).toDp() }; val foot = with(d) { WindowInsets.navigationBars.getBottom(d).toDp() }
        val most = tall - maxOf(76.dp, top + 56.dp)
        return (if (app.parley.android.ui.nav.WindowForm.now.two && tall >= 560.dp) minOf(most - 16.dp, 780.dp) else most) - 66.dp - foot
    }
}

/** A group of rows on a sheet, as an iPhone's inset grouped list draws them: the app's glass, softly rounded. */
@Composable
internal fun Modifier.inviteGroup(): Modifier = this.glass(P.colors, RoundedCornerShape(20.dp))

/** A text field on a sheet: its hint where the words will go, body size (17), in a group of its own. */
@Composable
internal fun InviteField(value: String, onChange: (String) -> Unit, hint: String, lines: Int = 1, max: Int = 200, capitalize: Boolean = true, number: Boolean = false, onDone: (() -> Unit)? = null) {
    val style = P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp, color = P.colors.foreground)
    Box(Modifier.fillMaxWidth().heightIn(min = if (lines > 1) (22 * lines + 28).dp else 50.dp).fieldGlass(P.colors, many = lines > 1).padding(horizontal = 20.dp, vertical = 14.dp), contentAlignment = if (lines > 1) Alignment.TopStart else Alignment.CenterStart) {
        val away = app.parley.android.ui.components.rememberHint()
        if (value.isEmpty()) away.Show { Txt(hint, style.copy(color = P.colors.foreground.copy(alpha = 0.5f)), maxLines = lines) }
        BasicTextField(
            value, { if (it.length <= max) onChange(if (lines > 1) it else it.replace('\n', ' ')) }, textStyle = style, cursorBrush = SolidColor(P.colors.foreground), singleLine = lines == 1,
            keyboardOptions = KeyboardOptions(keyboardType = if (number) androidx.compose.ui.text.input.KeyboardType.Decimal else androidx.compose.ui.text.input.KeyboardType.Text, capitalization = if (capitalize) KeyboardCapitalization.Sentences else KeyboardCapitalization.None, imeAction = if (lines > 1) ImeAction.Default else ImeAction.Done),
            keyboardActions = KeyboardActions(onDone = { onDone?.invoke() }),
            modifier = Modifier.hinted(away).fillMaxWidth().semantics { contentDescription = hint },
        )
    }
}

/** The one filled button at the foot of a sheet: the app's metal, full width. */
@Composable
internal fun InviteButton(label: String, enabled: Boolean = true, onClick: () -> Unit) {
    Box(
        Modifier.fillMaxWidth().height(52.dp).then(if (enabled) Modifier.metal(P.colors, CircleShape) else Modifier.glass(P.colors, CircleShape)).press(enabled = enabled, scaleTo = 0.97f, haptic = true, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Txt(label, P.type.headline.copy(fontSize = 17.sp), color = if (enabled) P.colors.metalText else P.colors.foreground.copy(alpha = 0.6f), weight = FontWeight.SemiBold) }
}
