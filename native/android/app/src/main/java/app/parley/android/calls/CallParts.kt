package app.parley.android.calls

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.layout
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import androidx.compose.runtime.collectAsState
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.min

// The website's call colours (globals.css --call-*), so a call looks the same in the app as it did on the web.
internal val Stage = Color(0xFF121110)
internal val CallCard = Color(0xFF23211D)
internal val Key = Color(0xFF2B2925)
internal val IslandFill = Color(0xF0100F0D)
internal val Ink = Color(0xFFF2EDE3)
internal val Dim = Color(0xFFA59E91)
internal val EndRed = Color(0xFFFF3B30)
internal val TakeGreen = Color(0xFF2E9E66)
internal val Chip = Color.White.copy(alpha = 0.12f)

internal fun hsl(h: Int, s: Float, l: Float, a: Float = 1f) = Color.hsl((((h % 360) + 360) % 360).toFloat(), s, l, a)

/** Whether the call is folded into the bar at the top of the app (call-mini.tsx), so the person can use the app during it. */
object CallUi {
    var minimised by mutableStateOf(false)
}

/** A clock that ticks twice a second while `running`, for a call's running time. */
@Composable
internal fun rememberNow(running: Boolean): Long {
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(running) { while (running) { now = System.currentTimeMillis(); delay(500) } }
    return now
}

internal fun clock(ms: Long): String {
    val s = (ms.coerceAtLeast(0) / 1000).toInt()
    return if (s >= 3600) "%d:%02d:%02d".format(s / 3600, s / 60 % 60, s % 60) else "%d:%02d".format(s / 60, s % 60)
}

/** call-light.ts callGlow: a soft round light in the person's colour behind their picture, and a faint wash from the top. */
@Composable
internal fun CallLight(hue: Int, modifier: Modifier = Modifier) {
    Canvas(modifier) {
        val w = size.width
        val h = size.height
        val ry = 0.62f * h
        val top = Offset(w / 2f, -0.14f * h)
        scale(scaleX = 1.5f * w / ry, scaleY = 1f, pivot = top) {
            drawCircle(Brush.radialGradient(0f to hsl(hue, .42f, .40f, .17f), .38f to hsl(hue, .40f, .34f, .07f), .66f to Color.Transparent, center = top, radius = ry), radius = ry, center = top)
        }
        val r = min(0.72f * min(w, h), 600.dp.toPx())
        val c = Offset(w / 2f, 0.46f * h)
        drawCircle(
            Brush.radialGradient(
                0f to hsl(hue, .62f, .56f, .36f), .14f to hsl(hue, .60f, .50f, .27f), .30f to hsl(hue, .56f, .44f, .18f),
                .50f to hsl(hue, .52f, .38f, .10f), .72f to hsl(hue, .48f, .34f, .04f), 1f to Color.Transparent,
                center = c, radius = r,
            ),
            radius = r, center = c,
        )
    }
}

/** call-light.ts callBackdrop: the light on a small call tile (the call bar's picture). */
internal fun backdrop(hue: Int) = Brush.radialGradient(0f to hsl(hue, .50f, .44f, .55f), .58f to hsl(hue, .45f, .28f, .24f), .92f to Color.Transparent)

/** WhatsApp's hang-up glyph: the handset turned down, filled. */
@Composable
internal fun HangUp(size: Dp, tint: Color = Color.White) {
    Icon(Glyphs.phone, tint, Modifier.rotate(135f), size = size, stroke = 1.4f, filled = true)
}

/** A round chip at the top of the call (TopButton): minimise, message, switch camera. */
@Composable
internal fun TopChip(icon: LineIcon, label: String, onClick: () -> Unit) {
    Box(
        Modifier.size(44.dp).semantics { contentDescription = label; role = Role.Button }.clip(CircleShape).background(Chip).press(haptic = true, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, Color.White, size = 19.dp, stroke = 2.1f) }
}

private val textShadow = Shadow(Color.Black.copy(alpha = 0.6f), Offset(0f, 2f), 6f)

/** The top of a call (CallHeader): a chip column at each side, and the name over the call's status in the middle. */
@Composable
internal fun CallHeader(
    title: String,
    large: Boolean,
    overVideo: Boolean = false,
    start: @Composable () -> Unit = {},
    end: @Composable () -> Unit = {},
    status: @Composable () -> Unit,
) {
    Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 12.dp, end = 12.dp, top = 10.dp), verticalAlignment = Alignment.Top) {
        Column(Modifier.width(44.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) { start() }
        Column(Modifier.weight(1f).padding(top = if (large) 12.dp else 4.dp, start = 8.dp, end = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            val style = if (large) TextStyle(fontSize = 26.sp, lineHeight = 30.sp, letterSpacing = (-0.39).sp, fontWeight = FontWeight.SemiBold)
            else TextStyle(fontSize = 17.sp, lineHeight = 21.sp, fontWeight = FontWeight.SemiBold)
            Txt(title, P.type.title.merge(style).copy(shadow = if (overVideo) textShadow else null), color = Color.White, maxLines = 1, align = TextAlign.Center)
            Spacer(Modifier.height(if (large) 4.dp else 2.dp))
            status()
        }
        Column(Modifier.width(44.dp), horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(10.dp)) { end() }
    }
}

/** One line under the name: its words, with an icon before them (a lock, a crossed-out microphone). */
@Composable
internal fun StatusLine(text: String, large: Boolean, overVideo: Boolean = false, icon: LineIcon? = null) {
    val color = if (overVideo) Color.White.copy(alpha = 0.85f) else Dim
    Row(verticalAlignment = Alignment.CenterVertically) {
        if (icon != null) { Icon(icon, color, size = if (large) 13.dp else 12.dp, stroke = 2.4f); Spacer(Modifier.width(6.dp)) }
        Txt(text, P.type.callout.copy(fontSize = if (large) 15.sp else 13.5.sp, shadow = if (overVideo) textShadow else null), color = color, maxLines = 1, align = TextAlign.Center)
    }
}

enum class Beat { Incoming, Ringing, Placing }

/**
 * CallHalo: the person's picture, large, while there is no video. While a call comes in, or the other phone rings, it beats
 * with the ring: a ring in their colour runs out from it, the picture gives a small push and the light behind swells.
 * While the call is still being put through ("Calling"), a light runs round the picture instead.
 */
@Composable
internal fun CallHalo(name: String, hue: Int, photo: String, size: Dp, beat: Beat?, under: @Composable () -> Unit = {}) {
    val ring = remember { Animatable(1f) }
    val push = remember { Animatable(1f) }
    val aura = remember { Animatable(0f) }
    LaunchedEffect(beat) {
        if (beat == null || beat == Beat.Placing) return@LaunchedEffect
        val period = if (beat == Beat.Incoming) 2000L else 3000L
        while (true) {
            launch { ring.snapTo(0f); ring.animateTo(1f, tween(1250, easing = CubicBezierEasing(0.12f, 0.75f, 0.3f, 1f))) }
            launch { push.animateTo(1f, keyframes { durationMillis = 440; (if (beat == Beat.Ringing) 1.05f else 1.03f) at 70 using CubicBezierEasing(0.3f, 0f, 0.2f, 1f); 1f at 440 }) }
            launch { aura.snapTo(0f); aura.animateTo(1f, tween(950, easing = LinearEasing)) }
            delay(period)
        }
    }
    val breathe = rememberInfiniteTransition(label = "aura")
    val b by breathe.animateFloat(0f, 1f, infiniteRepeatable(tween(1200, easing = CubicBezierEasing(0.45f, 0f, 0.55f, 1f)), RepeatMode.Reverse), label = "b")
    val spin by breathe.animateFloat(0f, 360f, infiniteRepeatable(tween(950, easing = LinearEasing)), label = "spin")
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(size), contentAlignment = Alignment.Center) {
            if (beat != null) {
                // The light behind the picture: swelling slowly while it's being put through, pulsing with each ring after.
                val a = aura.value
                val swell = if (beat == Beat.Placing) 0.9f + 0.16f * b else if (a < 0.14f) 0.94f + 0.1f * (a / 0.14f) else 1.04f - 0.1f * ((a - 0.14f) / 0.86f)
                val glow = if (beat == Beat.Placing) 0.7f + 0.3f * b else if (a < 0.14f) 0.55f + 0.45f * (a / 0.14f) else 1f - 0.45f * ((a - 0.14f) / 0.86f)
                Canvas(Modifier.size(size * 1.6f).graphicsLayer { scaleX = swell; scaleY = swell; alpha = glow }) {
                    drawCircle(Brush.radialGradient(0f to hsl(hue, .70f, .60f, .42f), .45f to hsl(hue, .65f, .52f, .20f), .72f to hsl(hue, .60f, .45f, .07f), 1f to Color.Transparent))
                }
            }
            if (beat == Beat.Incoming || beat == Beat.Ringing) {
                val p = ring.value
                if (p < 1f) Box(Modifier.size(size).graphicsLayer { scaleX = 1f + 0.95f * p; scaleY = 1f + 0.95f * p; alpha = 0.65f * (1f - p) }.border(1.5.dp, hsl(hue, .75f, .80f, .5f), CircleShape))
            }
            if (beat == Beat.Placing) {
                val halo = hsl(hue, .75f, .80f)
                Canvas(Modifier.size(size + 14.dp)) {
                    val w = 2.5.dp.toPx()
                    rotate(spin) {
                        drawCircle(
                            Brush.sweepGradient(0f to Color.Transparent, .55f to Color.Transparent, .6f to halo.copy(alpha = .05f), .995f to halo.copy(alpha = .95f), 1f to Color.Transparent),
                            radius = this.size.minDimension / 2f - w / 2f, style = Stroke(w),
                        )
                    }
                }
            }
            Box(Modifier.graphicsLayer { scaleX = push.value; scaleY = push.value }) { Avatar(name, hue, photo, size) }
            // What hangs under the picture (their mute) takes no room, so the picture holds its place when it comes and goes.
            Box(Modifier.align(Alignment.BottomCenter).layout { m, c ->
                val p = m.measure(androidx.compose.ui.unit.Constraints())
                layout(0, 0) { p.place(-p.width / 2, 0) }
            }) { under() }
        }
    }
}

/** "Muted" under the other person's picture while their microphone is off. */
@Composable
internal fun MutedPill(text: String) {
    Row(Modifier.padding(top = 24.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.1f)).padding(horizontal = 12.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(Lucide.micOff, Ink, size = 14.dp, stroke = 2.3f)
        Spacer(Modifier.width(6.dp))
        Txt(text, P.type.footnote.copy(fontSize = 13.sp), color = Ink, maxLines = 1)
    }
}

/** The controls' island: a black rounded bar floating over the foot of the screen (ControlBar). */
@Composable
internal fun Island(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Box(modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 12.dp, bottom = 16.dp), contentAlignment = Alignment.Center) {
        val shape = RoundedCornerShape(26.dp)
        Row(
            Modifier.shadow(28.dp, shape, ambientColor = Color.Black, spotColor = Color.Black).clip(shape).background(IslandFill).border(1.dp, Color.White.copy(alpha = 0.06f), shape).padding(horizontal = 14.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) { content() }
    }
}

/** A round key on the island (CallButton): white while its thing is on, slate while it's off. */
@Composable
internal fun IslandKey(icon: LineIcon, label: String, on: Boolean, enabled: Boolean = true, onClick: () -> Unit) {
    Box(
        Modifier.size(52.dp).semantics { contentDescription = label; role = Role.Button }.graphicsLayer { alpha = if (enabled) 1f else 0.35f }
            .clip(CircleShape).background(if (on) Color.White else Key).press(enabled = enabled, scaleTo = 0.92f, haptic = true, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, if (on) Stage else Ink, size = 22.dp, stroke = 2f) }
}

/** The red key that ends a call, last on the island. */
@Composable
internal fun EndKey(label: String, enabled: Boolean = true, onClick: () -> Unit) {
    Box(
        Modifier.size(52.dp).semantics { contentDescription = label; role = Role.Button }.graphicsLayer { alpha = if (enabled) 1f else 0.35f }
            .clip(CircleShape).background(EndRed).press(enabled = enabled, scaleTo = 0.92f, haptic = true, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { HangUp(23.dp) }
}

enum class Tone { End, Accept, Key, Light }

/** A large round key with its name under it, at the foot of a ring or of an ended call (LabelledKey). */
@Composable
internal fun LabelledKey(label: String, tone: Tone, pulse: Boolean = false, onClick: () -> Unit, content: @Composable () -> Unit) {
    Column(Modifier.width(96.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(contentAlignment = Alignment.Center) {
            if (pulse) {
                // call-answer: a ring of the key's green spreading out from it and fading.
                val t = rememberInfiniteTransition(label = "answer")
                val p by t.animateFloat(0f, 1f, infiniteRepeatable(tween(1800, easing = FastOutSlowInEasing)), label = "p")
                val q = (p / 0.7f).coerceAtMost(1f)
                Canvas(Modifier.size(68.dp)) {
                    drawCircle(TakeGreen.copy(alpha = 0.55f * (1f - q)), radius = 34.dp.toPx() + 16.dp.toPx() * q)
                }
            }
            val fill = when (tone) { Tone.End -> EndRed; Tone.Accept -> TakeGreen; Tone.Key -> Key; Tone.Light -> Color.White }
            Box(
                Modifier.size(68.dp).semantics { contentDescription = label; role = Role.Button }.clip(CircleShape).background(fill).press(scaleTo = 0.92f, haptic = true, onClick = onClick),
                contentAlignment = Alignment.Center,
            ) { content() }
        }
        Spacer(Modifier.height(10.dp))
        Txt(label, P.type.footnote.copy(fontSize = 13.5.sp), color = Ink, maxLines = 1, align = TextAlign.Center)
    }
}

/** The answer keys of a ring: decline on the start side, accept in the middle, and a third (message) on the end side. */
@Composable
internal fun AnswerKeys(
    video: Boolean,
    declineLabel: String,
    acceptLabel: String,
    onDecline: () -> Unit,
    onAccept: () -> Unit,
    onMessage: (() -> Unit)?,
    messageLabel: String = "",
) {
    Row(
        Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 22.dp),
        horizontalArrangement = Arrangement.Center,
    ) {
        Row(Modifier.width(if (onMessage != null) 360.dp else 300.dp), horizontalArrangement = Arrangement.SpaceBetween) {
            LabelledKey(declineLabel, Tone.End, onClick = onDecline) { HangUp(30.dp) }
            LabelledKey(acceptLabel, Tone.Accept, pulse = true, onClick = onAccept) { Icon(if (video) Glyphs.video else Glyphs.phone, Color.White, size = 29.dp, stroke = 1.6f, filled = !video) }
            if (onMessage != null) LabelledKey(messageLabel, Tone.Key, onClick = onMessage) { Icon(Lucide.messageSquareText, Ink, size = 27.dp, stroke = 1.9f) }
        }
    }
}

/** The ended call's one key: Done, white with a cross. */
@Composable
internal fun DoneKey(label: String, onClick: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(bottom = 22.dp), horizontalArrangement = Arrangement.Center) {
        LabelledKey(label, Tone.Light, onClick = onClick) { Icon(Lucide.x, Stage, size = 26.dp, stroke = 2.2f) }
    }
}

/** The fade at the top and the foot of the screen while a picture fills it, so the white words and keys read over it. */
@Composable
internal fun Scrims(shown: Boolean) {
    Box(Modifier.fillMaxSize().graphicsLayer { alpha = if (shown) 1f else 0f }) {
        Box(Modifier.fillMaxWidth().height(128.dp).background(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.55f), Color.Transparent))))
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(176.dp).background(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.55f)))))
    }
}

/**
 * The call folded into a bar at the top of the app (call-mini.tsx): the person's picture on their light, their name over the
 * running time, mute and end. A tap on it opens the call again.
 */
@Composable
internal fun CallBar(name: String, hue: Int, photo: String, status: String, muted: Boolean, onOpen: () -> Unit, onMute: (() -> Unit)?, onEnd: () -> Unit, endLabel: String, muteLabel: String) {
    val c = P.colors
    Row(
        Modifier.fillMaxWidth().statusBarsPadding().padding(start = 12.dp, end = 12.dp, top = 6.dp)
            .glass(c, RoundedCornerShape(22.dp), floating = true).press(scaleTo = 0.98f, onClick = onOpen).padding(8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(Modifier.size(width = 56.dp, height = 48.dp).clip(RoundedCornerShape(15.dp)).background(Stage).background(backdrop(hue)), contentAlignment = Alignment.Center) {
            Avatar(name, hue, photo, 32.dp)
        }
        Column(Modifier.weight(1f)) {
            Txt(name, P.type.subhead.copy(fontSize = 14.sp, fontWeight = FontWeight.SemiBold), color = c.foreground, maxLines = 1)
            Txt(status, P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, maxLines = 1)
        }
        if (onMute != null) {
            Box(
                Modifier.size(40.dp).semantics { contentDescription = muteLabel; role = Role.Button }.clip(CircleShape)
                    .background(if (muted) c.foreground else c.foreground.copy(alpha = 0.08f)).press(scaleTo = 0.92f, haptic = true, onClick = onMute),
                contentAlignment = Alignment.Center,
            ) { Icon(if (muted) Lucide.micOff else Lucide.mic, if (muted) c.background else c.foreground, size = 18.dp, stroke = 2f) }
        }
        Box(
            Modifier.size(40.dp).semantics { contentDescription = endLabel; role = Role.Button }.clip(CircleShape).background(EndRed).press(scaleTo = 0.92f, haptic = true, onClick = onEnd),
            contentAlignment = Alignment.Center,
        ) { HangUp(19.dp) }
    }
}

enum class Foot { Ring, Live, Ended }

/**
 * The foot of a call screen: the ring's keys, the island, or Done. One fixed height for all three, so the picture above
 * holds its place, and one changes into the next in place: the old keys shrink a little as they fade, the new grow in.
 */
@Composable
internal fun CallFoot(foot: Foot, modifier: Modifier = Modifier, content: @Composable (Foot) -> Unit) {
    androidx.compose.animation.AnimatedContent(
        foot,
        modifier.fillMaxWidth().navigationBarsPadding().height(128.dp),
        transitionSpec = {
            (androidx.compose.animation.fadeIn(tween(220, delayMillis = 80)) + androidx.compose.animation.scaleIn(androidx.compose.animation.core.spring(dampingRatio = 0.82f, stiffness = 420f), initialScale = 0.9f)) togetherWith
                (androidx.compose.animation.fadeOut(tween(150)) + androidx.compose.animation.scaleOut(tween(180), targetScale = 0.92f)) using androidx.compose.animation.SizeTransform(clip = false)
        },
        contentAlignment = Alignment.BottomCenter,
        label = "foot",
    ) { f -> Box(Modifier.fillMaxWidth().height(128.dp), contentAlignment = Alignment.BottomCenter) { content(f) } }
}

/** How much room the call bar takes at the top of the app, under the status bar. */
internal val CallBarRoom = 70.dp

/** The Speaker key's picture: the loudspeaker, or where the sound goes while it's off (a Bluetooth or wired headset). */
@Composable
internal fun speakerIcon(speaker: Boolean): LineIcon {
    val out by CallAudio.out.collectAsState()
    return when {
        speaker -> Lucide.volume2
        out == CallAudio.Out.Bluetooth -> Lucide.bluetooth
        out == CallAudio.Out.Headset -> Lucide.headphones
        else -> Lucide.volume2
    }
}
