package app.parley.android.ui.components

import androidx.compose.foundation.layout.fillMaxHeight
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P

/**
 * A question over the page (react/dialog.tsx of @moerat/liquid-glass, MIT): a panel of glass in the middle, 300 wide and 34 round,
 * that comes down onto it from a little larger over a light shade, with its answers on capsules, two side by side or more one
 * under another. Back and a tap outside answer Cancel.
 */
object Dialogs {
    enum class Kind { Plain, Main, Danger }
    class Action(val label: String, val kind: Kind = Kind.Plain, val run: () -> Unit = {})
    private class Spec(val id: Int, val title: String, val body: String?, val actions: List<Action>, val sheet: Boolean = false) { var leaving by mutableStateOf(false) }

    private val up = mutableStateListOf<Spec>()
    private var seq = 0

    val open get() = up.any { !it.leaving }

    fun show(title: String, body: String?, actions: List<Action>) {
        up.forEach { it.leaving = true }
        up.add(Spec(++seq, title, body, actions))
    }

    /**
     * iOS's action sheet (react/action-sheet.tsx): a choice between a few things to do, or whether to do something that can't be
     * undone in more than one way, as a stack of answers on a panel of glass at the foot of the screen, with Cancel apart under them.
     */
    fun choose(title: String?, body: String?, actions: List<Action>) {
        up.forEach { it.leaving = true }
        up.add(Spec(++seq, title.orEmpty(), body, actions, sheet = true))
    }

    fun close() { up.lastOrNull { !it.leaving }?.leaving = true }

    fun clear() = up.clear()

    @Composable
    fun Host() = up.toList().forEach { s -> androidx.compose.runtime.key(s.id) { if (s.sheet) Foot(s) else Panel(s) } }

    @Composable
    private fun Panel(s: Spec) {
        val c = P.colors
        val still = LocalReduceMotion.current
        val scope = rememberCoroutineScope()
        // The panel settles on a spring without overshoot in 404 ms; it fades in within 160 and out within 135.
        val scale = remember { GlassSpring(if (still) 1f else 1.2f) }
        val alpha = remember { GlassSpring() }
        val shade = remember { GlassSpring() }
        val clock = remember { Clock(scope) { dt -> val a = scale.step(dt); val b = alpha.step(dt); shade.step(dt) || a || b } }
        LaunchedEffect(s.leaving) {
            if (!s.leaving) { scale.to(1f, 0.275f, 1f); alpha.to(1f, 0.16f, 1f); shade.to(1f, 0.22f, 1f); clock.wake() }
            else {
                alpha.to(0f, 0.135f, 1f); shade.to(0f, 0.15f, 1f); clock.wake()
                while (alpha.value > 0.008f || shade.value > 0.008f) androidx.compose.runtime.withFrameNanos { }
                up.remove(s)
            }
        }
        BackHandler(enabled = !s.leaving) { s.leaving = true }
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Box(
                Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; clock.tick; this.alpha = shade.value.coerceIn(0f, 1f) }.background(Color.Black.copy(alpha = if (c.dark) 0.48f else 0.2f))
                    .pointerInput(s) { detectTapGestures { s.leaving = true } },
            )
            Column(
                Modifier.padding(24.dp).width(300.dp)
                    .graphicsLayer { clock.tick; scaleX = scale.value; scaleY = scale.value; this.alpha = alpha.value.coerceIn(0f, 1f); clip = false; compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha }
                    .pointerInput(s) { detectTapGestures { } }
                    .semantics { paneTitle = s.title }
                    .liquidGlass(c, RoundedCornerShape(34.dp), deep = true)
                    .padding(start = 14.dp, end = 14.dp, top = 20.dp, bottom = 14.dp),
            ) {
                Txt(s.title, P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp, letterSpacing = (-0.37).sp), modifier = Modifier.padding(horizontal = 8.dp), weight = FontWeight.SemiBold)
                s.body?.takeIf { it.isNotBlank() }?.let { Txt(it, P.type.callout.copy(fontSize = 14.5.sp, lineHeight = 20.sp), color = c.foreground.copy(alpha = 0.84f), modifier = Modifier.padding(start = 8.dp, end = 8.dp, top = 8.dp)) }
                Spacer(Modifier.height(20.dp))
                if (s.actions.size == 2 && s.actions.all { it.label.length <= 14 }) Row(Modifier.height(androidx.compose.foundation.layout.IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(10.dp)) { s.actions.forEach { Answer(it, Modifier.weight(1f).fillMaxHeight()) { s.leaving = true } } }
                // Too long to stand side by side, each has a line of its own: what it does first, then the way out.
                else Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { (if (s.actions.size == 2) s.actions.reversed() else s.actions).forEach { Answer(it, Modifier.fillMaxWidth()) { s.leaving = true } } }
            }
        }
    }

    @Composable
    private fun Foot(s: Spec) {
        val c = P.colors
        val still = LocalReduceMotion.current
        val scope = rememberCoroutineScope()
        // It rises on a spring with a little give (0.82 in 0.32 s) and goes down at once (0.96 in 0.19 s); 1 is out of sight.
        val shift = remember { GlassSpring(if (still) 0f else 1f) }
        val alpha = remember { GlassSpring() }
        val shade = remember { GlassSpring() }
        val clock = remember { Clock(scope) { dt -> val a = shift.step(dt); val b = alpha.step(dt); shade.step(dt) || a || b } }
        LaunchedEffect(s.leaving) {
            if (!s.leaving) { shift.to(0f, 0.32f, 0.82f); alpha.to(1f, 0.16f, 1f); shade.to(1f, 0.22f, 1f); clock.wake() }
            else {
                if (!still) shift.to(1f, 0.19f, 0.96f)
                alpha.to(0f, 0.135f, 1f); shade.to(0f, 0.15f, 1f); clock.wake()
                while (alpha.value > 0.008f || shade.value > 0.008f) androidx.compose.runtime.withFrameNanos { }
                up.remove(s)
            }
        }
        BackHandler(enabled = !s.leaving) { s.leaving = true }
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.BottomCenter) {
            Box(
                Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; clock.tick; this.alpha = shade.value.coerceIn(0f, 1f) }.background(Color.Black.copy(alpha = if (c.dark) 0.48f else 0.2f))
                    .pointerInput(s) { detectTapGestures { s.leaving = true } },
            )
            Column(
                Modifier.navigationBarsPadding().padding(8.dp).widthIn(max = 380.dp).fillMaxWidth()
                    .graphicsLayer { clock.tick; translationY = shift.value * (size.height + 40.dp.toPx()); this.alpha = alpha.value.coerceIn(0f, 1f); clip = false; compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha }
                    .pointerInput(s) { detectTapGestures { } }
                    .semantics { paneTitle = s.title }
                    .liquidGlass(c, RoundedCornerShape(30.dp), deep = true)
                    .padding(10.dp),
                verticalArrangement = Arrangement.spacedBy(7.dp),
            ) {
                val middle = androidx.compose.ui.text.style.TextAlign.Center
                if (s.title.isNotBlank()) Txt(s.title, P.type.headline.copy(fontSize = 15.sp, lineHeight = 20.sp), modifier = Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 8.dp, bottom = if (s.body.isNullOrBlank()) 4.dp else 0.dp), weight = FontWeight.SemiBold, align = middle)
                s.body?.takeIf { it.isNotBlank() }?.let { Txt(it, P.type.callout.copy(fontSize = 14.sp, lineHeight = 19.sp), color = c.foreground.copy(alpha = 0.8f), modifier = Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, bottom = 8.dp), align = middle) }
                s.actions.forEach { Answer(it, Modifier.fillMaxWidth(), sheet = true) { s.leaving = true } }
                Answer(Action(t("common.cancel")), Modifier.fillMaxWidth().padding(top = 7.dp), sheet = true, strong = true) { s.leaving = true }
            }
        }
    }

    /** One answer: 42 high (48 in a sheet, where one that deletes is in red words rather than on red); the plain one a breath of ink in the glass, the main one the app's colour, what deletes red. */
    @Composable
    private fun Answer(a: Action, modifier: Modifier, sheet: Boolean = false, strong: Boolean = false, close: () -> Unit) {
        val c = P.colors
        val source = remember { MutableInteractionSource() }
        val pressed by source.collectIsPressedAsState()
        val kind = if (sheet) Kind.Plain else a.kind
        val face = when (kind) {
            Kind.Plain -> c.foreground.copy(alpha = if (pressed) 0.17f else 0.09f)
            Kind.Main -> if (pressed) c.metalTop else c.metalMid
            Kind.Danger -> if (pressed) c.danger.copy(alpha = 0.85f) else c.danger
        }
        val shown by androidx.compose.animation.animateColorAsState(face, androidx.compose.animation.core.tween(if (pressed) 80 else 140), label = "answer")
        Box(
            modifier.heightIn(min = if (sheet) 48.dp else 42.dp).clip(CircleShape).background(shown).semantics { role = Role.Button }
                .clickable(interactionSource = source, indication = null) { close(); a.run() }.padding(horizontal = 14.dp, vertical = 10.dp),
            contentAlignment = Alignment.Center,
        ) {
            Txt(a.label, P.type.body.copy(fontSize = 16.sp, lineHeight = 20.sp, letterSpacing = (-0.29).sp), color = if (sheet && a.kind == Kind.Danger) c.danger else when (kind) { Kind.Plain -> c.foreground; Kind.Main -> c.metalText; Kind.Danger -> Color.White }, weight = if (strong) FontWeight.SemiBold else if (kind == Kind.Plain) FontWeight.Medium else FontWeight.SemiBold, maxLines = 2, align = androidx.compose.ui.text.style.TextAlign.Center)
        }
    }
}

/** ui.tsx ConfirmSheet: a question before something that can't be undone: what it does, then Cancel and the button that does it. */
object Confirm {
    fun show(title: String, body: String, label: String, danger: Boolean = false, run: () -> Unit) = Dialogs.show(
        title, body, listOf(Dialogs.Action(t("common.cancel")), Dialogs.Action(label, if (danger) Dialogs.Kind.Danger else Dialogs.Kind.Main, run)),
    )
}
