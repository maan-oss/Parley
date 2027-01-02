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
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch

/**
 * A sheet on a plan's pages, set out as Apple's Human Interface Guidelines set an iPhone sheet out (Sheets): a grabber, Close
 * on the leading edge of its bar, its title in the middle, Done (when it has one) on the trailing edge; pulled down to put it
 * away; one at a time (a new one takes the place of the last). It wears the plan's own colour, dark, as Apple Invites' sheets
 * sit over an invitation, and rests at the height of what it holds (up to most of the screen, where it scrolls).
 */
internal object InviteSheets {
    private class Spec(val title: String, val done: String?, val onDone: (() -> Unit)?, val still: Boolean, val fixed: Boolean, val content: @Composable ColumnScope.(close: () -> Unit) -> Unit)

    private var current by mutableStateOf<Spec?>(null)
    private var leaving by mutableStateOf(false)
    // The pages that could draw it, the newest last: only that one does (a plan being changed lies over the plan's own page).
    private val hosts = mutableStateListOf<Any>()

    // `fixed`: as tall as a sheet goes, and what is in it scrolls what it wants to of itself.
    fun show(title: String, done: String? = null, onDone: (() -> Unit)? = null, still: Boolean = false, fixed: Boolean = false, content: @Composable ColumnScope.(close: () -> Unit) -> Unit) {
        leaving = false
        current = Spec(title, done, onDone, still, fixed, content)
    }

    /** Gone at once (a test starting afresh, an account signed out). */
    fun clear() { current = null; leaving = false }

    @Composable
    fun Host(tint: Color) {
        val token = remember { Any() }
        DisposableEffect(Unit) { hosts.add(token); onDispose { hosts.remove(token) } }
        if (hosts.lastOrNull() !== token) return
        val s = current ?: return
        val scope = rememberCoroutineScope()
        val shown = remember(s) { Animatable(0f) }
        val drag = remember(s) { Animatable(0f) }
        val close = { leaving = true }
        LaunchedEffect(s, leaving) {
            if (!leaving) shown.animateTo(1f, spring(dampingRatio = 0.9f, stiffness = 420f))
            else { shown.animateTo(0f, tween(220)); if (current === s) current = null; leaving = false }
        }
        androidx.activity.compose.BackHandler { close() }
        val ground = androidx.compose.ui.graphics.lerp(PlanTint.deep(tint), Color(0xFF1D1D21), 0.5f)
        val typing = remember(s) { Typing() }
        val keys = androidx.compose.foundation.layout.WindowInsets.ime
        val d = androidx.compose.ui.platform.LocalDensity.current
        // `still`: the phone's keys lie over the sheet's own, and it goes up only by what the field being typed in lacks.
        val lift = {
            val f = typing.field; val sheet = typing.sheet
            if (!s.still || f == null || !f.isAttached || sheet == null || !sheet.isAttached) 0f
            else (sheet.localBoundingBoxOf(f, clipBounds = false).bottom + 14f * d.density + keys.getBottom(d) - sheet.size.height).coerceAtLeast(0f).coerceAtMost(keys.getBottom(d).toFloat())
        }
        Box(Modifier.fillMaxSize().zIndex(6f)) {
            Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = shown.value.coerceIn(0f, 1f) }.background(Color.Black.copy(alpha = 0.45f)).pointerInput(Unit) { detectTapGestures { close() } })
            Column(
                Modifier.align(Alignment.BottomCenter).fillMaxWidth().heightIn(max = (LocalConfiguration.current.screenHeightDp * 0.92f).dp)
                    .graphicsLayer {
                        translationY = (1f - shown.value) * size.height + drag.value - lift()
                        // Rising or going it is one picture, so what is in it can't shift about as it goes.
                        if (shown.isRunning || leaving) compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen
                    }
                    .onGloballyPositioned { typing.sheet = it }
                    // Lifted off the screen's foot, its ground goes on under it to there.
                    .then(if (s.still) Modifier.drawBehind { val l = lift(); if (l > 0f) drawRect(ground, androidx.compose.ui.geometry.Offset(0f, size.height - 1f), androidx.compose.ui.geometry.Size(size.width, l + 1f)) } else Modifier)
                    .clip(RoundedCornerShape(topStart = 30.dp, topEnd = 30.dp)).background(ground)
                    .pointerInput(Unit) { detectTapGestures { } }
                    .then(if (s.still) Modifier else Modifier.imePadding()).navigationBarsPadding(),
            ) {
                // The grabber and the bar: this part pulls the sheet down.
                Column(
                    Modifier.fillMaxWidth().draggable(
                        orientation = Orientation.Vertical,
                        state = rememberDraggableState { d -> scope.launch { drag.snapTo((drag.value + d).coerceAtLeast(0f)) } },
                        onDragStopped = { v -> if (drag.value > 220f || v > 1400f) close() else drag.animateTo(0f, spring(dampingRatio = 0.85f, stiffness = 420f)) },
                    ),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Box(Modifier.padding(top = 7.dp).size(width = 38.dp, height = 5.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.3f)))
                    Box(Modifier.fillMaxWidth().height(56.dp).padding(horizontal = 14.dp)) {
                        Box(
                            Modifier.align(Alignment.CenterStart).size(36.dp).glass(P.colors, CircleShape)
                                .semantics { contentDescription = t("common.close") }.press(scaleTo = 0.92f) { close() },
                            contentAlignment = Alignment.Center,
                        ) { Icon(Lucide.x, Color.White, size = 17.dp, stroke = 2.4f) }
                        Txt(s.title, P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), color = Color.White, weight = FontWeight.SemiBold, align = TextAlign.Center, maxLines = 1, modifier = Modifier.align(Alignment.Center).padding(horizontal = 64.dp))
                        if (s.done != null) Box(
                            Modifier.align(Alignment.CenterEnd).height(36.dp).metal(P.colors, CircleShape).press(scaleTo = 0.95f) { s.onDone?.invoke(); close() }.padding(horizontal = 15.dp),
                            contentAlignment = Alignment.Center,
                        ) { Txt(s.done, P.type.subhead.copy(fontSize = 15.sp), color = P.colors.metalText, weight = FontWeight.Bold) }
                    }
                }
                androidx.compose.runtime.CompositionLocalProvider(LocalTyping provides typing) { Column(Modifier.weight(1f, fill = s.fixed).then(if (s.fixed) Modifier else Modifier.verticalScroll(rememberScrollState()))) { s.content(this, close) } }
            }
        }
    }
}

/** A group of rows on a sheet, as an iPhone's inset grouped list draws them: a shade lighter than the sheet, softly rounded. */
internal fun Modifier.inviteGroup(): Modifier = this.clip(RoundedCornerShape(18.dp)).background(Color.White.copy(alpha = 0.08f))

/** On a sheet with a pad of its own keys: where the field being typed in is, so the phone's keys come over that pad and nothing else moves. */
private class Typing { var field by mutableStateOf<androidx.compose.ui.layout.LayoutCoordinates?>(null); var sheet: androidx.compose.ui.layout.LayoutCoordinates? = null }
private val LocalTyping = androidx.compose.runtime.staticCompositionLocalOf<Typing?> { null }

/** A text field on a sheet: its hint where the words will go, body size (17), in a group of its own. */
@Composable
internal fun InviteField(value: String, onChange: (String) -> Unit, hint: String, lines: Int = 1, max: Int = 200, capitalize: Boolean = true, number: Boolean = false, onDone: (() -> Unit)? = null) {
    val style = P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp, color = Color.White)
    val typing = LocalTyping.current
    val here = remember { arrayOf<androidx.compose.ui.layout.LayoutCoordinates?>(null) }
    Box(Modifier.onGloballyPositioned { here[0] = it }.onFocusChanged { if (it.hasFocus) typing?.field = here[0] }.fillMaxWidth().heightIn(min = if (lines > 1) (22 * lines + 28).dp else 50.dp).fieldGlass(P.colors, many = lines > 1).padding(horizontal = 20.dp, vertical = 14.dp), contentAlignment = if (lines > 1) Alignment.TopStart else Alignment.CenterStart) {
        val away = app.parley.android.ui.components.rememberHint()
        if (value.isEmpty()) away.Show { Txt(hint, style.copy(color = Color.White.copy(alpha = 0.5f)), maxLines = lines) }
        BasicTextField(
            value, { if (it.length <= max) onChange(if (lines > 1) it else it.replace('\n', ' ')) }, textStyle = style, cursorBrush = SolidColor(Color.White), singleLine = lines == 1,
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
    ) { Txt(label, P.type.headline.copy(fontSize = 17.sp), color = if (enabled) P.colors.metalText else Color.White.copy(alpha = 0.6f), weight = FontWeight.SemiBold) }
}
