package app.parley.android.ui.settings

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalPalette
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.PlusColours
import app.parley.android.ui.thread.Wallpapers
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.pow
import kotlin.math.sin

// What each Plus benefit does, shown by using it (the website's plus-demo.tsx, scene for scene): a phone with Parley on it, a
// finger on the phone, and a camera that goes in to what is tapped and back out to what it changed. Everything that moves reads
// the one clock while it is drawn, so a frame never composes anything again. Under reduced motion it stands at the moment that
// shows the benefit. The phone is always close, running off one edge of its panel; each benefit has its own colours behind it,
// with slow sparkles, and what happens on the phone bursts out past its edge (STAGE).

private const val W = 300f
private const val H = 612f
private const val ROW = 60f
private const val LIST_TOP = 166f

private fun cl(v: Float) = v.coerceIn(0f, 1f)
private fun ease(v: Float): Float { val x = cl(v); return if (x < 0.5f) 4 * x * x * x else 1 - (-2 * x + 2).pow(3) / 2 }
private fun out(v: Float): Float = 1 - (1 - cl(v)).pow(3)
private fun spr(v: Float): Float = if (v <= 0f) 0f else 1 - exp(-6.5f * v) * cos(8.5f * v)
private fun mixed(a: Float, b: Float, k: Float) = a + (b - a) * k
/** From 0 to 1 over [d] seconds from [a], and back to 0 from [b]. */
private fun during(t: Float, a: Float, b: Float = 99f, d: Float = 0.4f, f: (Float) -> Float = ::ease) = f((t - a) / d) * (1 - ease((t - b) / 0.35f))

private class Cam(val at: Float, val x: Float, val y: Float, val zoom: Float)
private class Touch(val at: Float, val x: Float, val y: Float, val hold: Float = 0.12f)
private class Put(val o: Float = 1f, val x: Float = 0f, val y: Float = 0f, val s: Float = 1f, val r: Float = 0f)
private class Scene(val len: Float, val rest: Float, val cam: List<Cam>, val touch: List<Touch>, val view: @Composable BoxScope.(() -> Float) -> Unit)

/** Placed each frame by the clock: how clear, where, how large and how far turned. */
private fun Modifier.put(t: () -> Float, f: (Float) -> Put): Modifier = this.graphicsLayer {
    val p = f(t())
    alpha = cl(p.o); translationX = p.x.dp.toPx(); translationY = p.y.dp.toPx(); scaleX = p.s; scaleY = p.s; rotationZ = p.r
}

private val PICTO = Regex("\\p{So}\uFE0F?")
private fun line(key: String) = t(key).replace(PICTO, "").trim()
private const val IN1 = "settings.appearance.previewIn"
private const val OUT1 = "settings.appearance.previewOut"
private const val IN2 = "settings.plus.previewIn"
private const val OUT2 = "settings.plus.previewOut"

// The people on the phone. Names, not words to translate.
private val PEOPLE = listOf("Maya Chen" to 312, "Design team" to 208, "Jonas Weber" to 28, "Mum" to 352, "Priya Nair" to 158, "Football" to 96, "Leo Martin" to 262)
private val SAID = listOf(IN1, IN2, OUT2, OUT1, IN2, IN1, OUT2)

// ----- Around the phone (the website's STAGE, number for number) -----

private class Burst(val at: Float, val x: Float, val y: Float, val kind: String, val many: Int = 14)
private class Stage(val from: Long, val to: Long, vararg val bursts: Burst)
private val STAGE = mapOf(
    "stickers" to Stage(0xFF6F6BF2, 0xFFE36FC9, Burst(2.75f, 214f, 476f, "paper", 26)),
    "moving" to Stage(0xFF2F8FE8, 0xFF7FDDE0, Burst(2.15f, 150f, 104f, "star", 16)),
    "colours" to Stage(0xFFF08A4B, 0xFFE5528F, Burst(1.32f, 105f, 548f, "#2A7A84", 12), Burst(3.42f, 150f, 548f, "#B04A26", 12), Burst(4.62f, 240f, 548f, "#A43D78", 12)),
    "ringtones" to Stage(0xFF4F56E8, 0xFFB070F0, Burst(2.95f, 150f, 150f, "note", 8), Burst(4.05f, 150f, 150f, "note", 8), Burst(5.15f, 150f, 150f, "note", 8)),
    "lists" to Stage(0xFF14A394, 0xFF4C9BF0),
    "pins" to Stage(0xFFF2A33A, 0xFFEE6459, Burst(2.2f, 284f, 196f, "star", 12), Burst(4.3f, 284f, 196f, "star", 12)),
    "portrait" to Stage(0xFFF07FB0, 0xFF9078F2, Burst(1.4f, 150f, 88f, "star", 16)),
    "focus" to Stage(0xFF3F62E6, 0xFF43B9E6),
    "reactions" to Stage(0xFF388EEA, 0xFF5FD0DC, Burst(3.55f, 44f, 328f, "💯", 14)),
    "tags" to Stage(0xFF2FA56E, 0xFF94CF58),
)
private const val CLOSE = 0.86f
private const val NEAR = 0.81f
private val PAPER = listOf(0xFFFFD54A, 0xFFFF6B6B, 0xFF4DD0A5, 0xFF5AA9FF, 0xFFFFFFFF, 0xFFC58BFF)
private fun rnd(i: Int, k: Int): Float { val v = sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - kotlin.math.floor(v)).toFloat() }
private const val TURN = 6.2831855f

private fun starPath(r: Float) = androidx.compose.ui.graphics.Path().apply {
    moveTo(r, 0f)
    for (i in 1..4) { val a = i * TURN / 4; quadraticTo(0f, 0f, cos(a) * r, sin(a) * r) }
    close()
}
private val STAR = starPath(10f)

/** The sparkles behind the phone: each leaves the middle slowly, and twinkles. */
private fun DrawScope.dust(time: Float) {
    val px = density
    for (i in 0 until 34) {
        val life = 5 + rnd(i, 1) * 5; val k = (time / life + rnd(i, 2)) % 1f; val a = rnd(i, 3) * TURN; val far = (0.28f + k * 0.5f) * maxOf(size.width, size.height)
        withTransform({
            translate(size.width / 2 + cos(a) * far, size.height / 2 + sin(a) * far * 0.8f); rotate(rnd(i, 5) * 34, Offset.Zero)
            val s = (2 + rnd(i, 6) * 4.5f) / 10 * px; scale(s, s, Offset.Zero)
        }) { drawPath(STAR, Color.White, alpha = sin(k * TURN / 2) * (0.3f + 0.5f * rnd(i, 4))) }
    }
}

/** What bursts out of the phone, in the phone's own measure; [glyphs] are the burst's characters, laid out once. */
private fun DrawScope.burst(b: Burst, time: Float, glyphs: List<androidx.compose.ui.text.TextLayoutResult>) {
    val px = density
    val n = time - b.at
    if (n < 0 || n > 1.7f) return
    val note = b.kind == "note"
    for (i in 0 until b.many) {
        val a = -TURN / 4 + (rnd(i, 7) - 0.5f) * (if (note) 2.6f else TURN); val v = (if (note) 90 else 130) + rnd(i, 8) * 190
        val go = (1 - exp(-2.6f * n)) / 2.6f; val big = 0.7f + rnd(i, 9) * 0.7f
        val o = cl(n / 0.08f) * (1 - ease((n - 0.95f - rnd(i, 10) * 0.35f) / 0.4f))
        withTransform({ translate((b.x + cos(a) * v * go) * px, (b.y + sin(a) * v * go + (if (note) 0f else 60 * n * n)) * px) }) {
            when {
                b.kind == "paper" -> withTransform({ rotate((rnd(i, 11) * 6 + n * 5) * 57.3f, Offset.Zero); scale(big * px, cos(n * 9 + i) * big * px, Offset.Zero) }) {
                    drawRect(Color(PAPER[i % PAPER.size]), Offset(-5f, -3f), androidx.compose.ui.geometry.Size(10f, 6f), alpha = o)
                }
                b.kind == "star" -> withTransform({ rotate((rnd(i, 11) + n) * 57.3f, Offset.Zero); val s = 0.9f * big * (1 - 0.4f * cl(n)) * px; scale(s, s, Offset.Zero) }) { drawPath(STAR, Color.White, alpha = o) }
                b.kind[0] == '#' -> { drawCircle(Color(android.graphics.Color.parseColor(b.kind)), (6 * big).dp.toPx(), Offset.Zero, alpha = o); drawCircle(Color.White, (6 * big).dp.toPx(), Offset.Zero, alpha = o, style = Stroke(1.5.dp.toPx())) }
                else -> glyphs.getOrNull(i % maxOf(1, glyphs.size))?.let { g ->
                    withTransform({ rotate((rnd(i, 11) - 0.5f) * 52, Offset.Zero); scale(big, big, Offset.Zero) }) { drawText(g, Color.White, Offset(-g.size.width / 2f, -g.size.height / 2f), alpha = o) }
                }
            }
        }
    }
}

// ----- The parts of the phone's screen -----

@Composable
private fun Words(s: String, size: Float, modifier: Modifier = Modifier, color: Color = P.colors.foreground, weight: FontWeight = FontWeight.Normal, lines: Int = 1, align: TextAlign? = null) =
    Txt(s, P.type.body.copy(fontSize = size.sp, lineHeight = (size * 1.3f).sp, letterSpacing = 0.sp), color = color, weight = weight, maxLines = lines, modifier = modifier, align = align ?: TextAlign.Start)

@Composable
private fun BoxScope.Status(ink: Color = P.colors.foreground) = Row(Modifier.zIndex(5f).fillMaxWidth().height(36.dp).padding(horizontal = 24.dp), verticalAlignment = Alignment.CenterVertically) {
    Words("9:41", 11.5f, Modifier.weight(1f), ink, FontWeight.SemiBold)
    Box(Modifier.size(72.dp, 20.dp).background(Color.Black, CircleShape)); 
    Box(Modifier.weight(1f), contentAlignment = Alignment.CenterEnd) { Box(Modifier.size(18.dp, 9.dp).border(1.dp, ink, RoundedCornerShape(3.dp)).padding(2.5.dp)) { Box(Modifier.fillMaxSize().background(ink, RoundedCornerShape(1.dp))) } }
}

@Composable
private fun Key(icon: LineIcon, modifier: Modifier = Modifier, size: Dp = 40.dp, glyph: Dp = 18.dp) =
    Box(modifier.size(size).clip(CircleShape).background(P.colors.surface), contentAlignment = Alignment.Center) { Icon(icon, P.colors.foreground, size = glyph, stroke = 1.9f) }

@Composable
private fun BoxScope.Head(who: String, hue: Int, modifier: Modifier = Modifier) = Row(
    modifier.zIndex(4f).padding(start = 12.dp, end = 12.dp, top = 40.dp).fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
) {
    Key(Lucide.chevronLeft, glyph = 19.dp)
    Row(Modifier.weight(1f).height(40.dp).clip(CircleShape).background(P.colors.surface).padding(start = 4.dp, end = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Avatar(who, hue, "", 32.dp); Words(who, 13.5f, weight = FontWeight.SemiBold)
    }
    Key(Glyphs.video)
}

@Composable
private fun Said(key: String, mine: Boolean, modifier: Modifier = Modifier) {
    val c = P.colors
    Box(modifier.fillMaxWidth(), contentAlignment = if (mine) Alignment.CenterEnd else Alignment.CenterStart) {
        Box(
            Modifier.widthIn(max = 216.dp).clip(if (mine) RoundedCornerShape(18.dp, 18.dp, 5.dp, 18.dp) else RoundedCornerShape(18.dp, 18.dp, 18.dp, 5.dp))
                .background(if (mine) c.bubbleOut else c.bubbleIn).padding(horizontal = 12.dp, vertical = 7.dp),
        ) { Words(line(key), 13f, color = if (mine) c.bubbleOutText else c.foreground, lines = 3) }
    }
}

@Composable
private fun BoxScope.Composer() = Row(Modifier.zIndex(4f).align(Alignment.BottomCenter).padding(start = 12.dp, end = 12.dp, bottom = 20.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
    Key(Lucide.plus)
    Row(Modifier.weight(1f).height(40.dp).clip(CircleShape).background(P.colors.surface).padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Icon(Lucide.smile, P.colors.mutedForeground, size = 18.dp, stroke = 1.8f); Words(t("thread.composer.placeholder"), 13f, color = P.colors.mutedForeground)
    }
    Box(Modifier.size(40.dp).metal(P.colors, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.mic, P.colors.metalText, size = 17.dp, stroke = 2f) }
}

@Composable
private fun Line(i: Int, modifier: Modifier = Modifier, face: (@Composable () -> Unit)? = null, end: (@Composable () -> Unit)? = null, beside: (@Composable RowScope.() -> Unit)? = null) {
    val (who, hue) = PEOPLE[i]
    Row(modifier.fillMaxWidth().height(60.dp).background(P.colors.background).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        if (face != null) face() else Avatar(who, hue, "", 42.dp)
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) { Words(who, 14f, weight = FontWeight.SemiBold); beside?.invoke(this) }
            Words(line(SAID[i]), 12.5f, color = P.colors.mutedForeground)
        }
        end?.invoke()
    }
}

private fun rowAt(i: Int) = Modifier.offset(y = (LIST_TOP + i * ROW).dp)

@Composable
private fun Chip(s: String, on: Boolean = false, modifier: Modifier = Modifier) = Box(
    modifier.height(28.dp).then(if (on) Modifier.metal(P.colors, CircleShape) else Modifier.clip(CircleShape).background(P.colors.surface)).padding(horizontal = 12.dp), contentAlignment = Alignment.Center,
) { Words(s, 12f, color = if (on) P.colors.metalText else P.colors.foreground, weight = FontWeight.Medium) }

@Composable
private fun BoxScope.ListTop(chips: @Composable RowScope.() -> Unit) = Box(Modifier.zIndex(3f).fillMaxWidth().height(166.dp).background(P.colors.background)) {
    Words(t("chats.nav.chats"), 25f, Modifier.padding(start = 16.dp, top = 42.dp), weight = FontWeight.Bold)
    Key(Lucide.ellipsis, Modifier.align(Alignment.TopEnd).padding(end = 16.dp, top = 44.dp), 36.dp, 17.dp)
    Box(Modifier.padding(start = 16.dp, end = 16.dp, top = 88.dp).fillMaxWidth().height(36.dp).clip(CircleShape).background(P.colors.surface).padding(start = 12.dp), contentAlignment = Alignment.CenterStart) { Icon(Lucide.search, P.colors.mutedForeground, size = 14.dp) }
    Row(Modifier.offset(y = 133.dp).padding(horizontal = 16.dp).wrapContentSize(Alignment.CenterStart, unbounded = true), horizontalArrangement = Arrangement.spacedBy(6.dp), content = chips)
}

@Composable
private fun BoxScope.Tray(tall: Dp, modifier: Modifier, content: @Composable () -> Unit) =
    Box(Modifier.zIndex(6f).align(Alignment.BottomCenter).then(modifier).fillMaxWidth().height(tall).shadow(22.dp, RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp)).background(P.colors.background)) { content() }

@Composable private fun Ground() = Box(Modifier.fillMaxSize().background(P.colors.background))
@Composable private fun Wall(id: String) = Wallpapers.Layer(id, maxSide = 700)

/** At the foot over the writing bar, or [top] down from the top. */
@Composable
private fun BoxScope.Chat(vararg said: Pair<String, Boolean>, top: Float = 0f) =
    Column(Modifier.align(if (top > 0f) Alignment.TopCenter else Alignment.BottomCenter).padding(start = 12.dp, end = 12.dp, top = top.dp, bottom = if (top > 0f) 0.dp else 76.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) { said.forEach { (k, mine) -> Said(k, mine) } }

@Composable
private fun NameTile(who: String) = Box(Modifier.padding(top = 8.dp).clip(CircleShape).background(P.colors.surface).padding(horizontal = 14.dp, vertical = 4.dp)) { Words(who, 13.5f, weight = FontWeight.SemiBold) }

// ----- The scenes -----

private val STICKERS = listOf("plus-hi", "plus-laughing", "plus-partyFace", "plus-inLove", "plus-cool", "plus-starStruck", "plus-bao-hi", "plus-bao-laughing", "plus-kiko-hi", "plus-kiko-cool", "plus-kiko-balloon", "plus-kiko-hug")
private val TURNS = listOf("ink" to 0xFF2B2925, "tide" to 0xFF2A7A84, "ember" to 0xFFB04A26, "fern" to 0xFF4D7337, "rose" to 0xFFA43D78)
private val MINE = listOf("🔥", "👏", "🥹", "💯", "🫶", "👀")
private val THEIRS = listOf("👍", "❤️", "😂", "😮", "😢", "🙏")

private val SCENES: Map<String, Scene> = mapOf(
    "stickers" to Scene(6.4f, 4.4f, listOf(Cam(0f, 150f, 306f, 0f), Cam(0.6f, 150f, 484f, 1.15f), Cam(3f, 150f, 452f, 1.15f), Cam(5.3f, 150f, 306f, 0f)), listOf(Touch(1f, 76f, 572f), Touch(2.3f, 186f, 408f))) { t ->
        val open = { n: Float -> during(n, 1.15f, 2.55f, 0.5f, ::out) }
        Wall("plus-dawn"); Status(); Head("Maya Chen", 312)
        Column(Modifier.align(Alignment.BottomCenter).put(t) { n -> Put(y = mixed(136f, 0f, out((n - 2.6f) / 0.45f)) - open(n) * 184) }.padding(start = 12.dp, end = 12.dp, bottom = 76.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Said(IN1, false)
            SiteArt("/stickers/still/plus-partyFace.webp?r=18", Modifier.align(Alignment.End).size(128.dp).put(t) { n -> Put(cl((n - 2.65f) / 0.1f), s = spr((n - 2.65f) / 0.8f), r = sin(maxOf(0f, n - 3.2f) * 5) * 5 * during(n, 3.2f, 5.2f)) })
        }
        Composer()
        Tray(256.dp, Modifier.put(t) { n -> Put(y = (1 - open(n)) * 262) }) {
            Column(Modifier.padding(12.dp, 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                STICKERS.chunked(4).forEachIndexed { r, row -> Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { row.forEachIndexed { i, id -> SiteArt("/stickers/still/$id.webp?r=18", Modifier.weight(1f).aspectRatio(1f).padding(4.dp).then(if (r == 0 && i == 2) Modifier.put(t) { n -> Put(s = 1 - 0.14f * during(n, 2.3f, 2.45f, 0.1f)) } else Modifier)) } } }
            }
        }
    },
    "moving" to Scene(6f, 3.4f, listOf(Cam(0f, 150f, 306f, 0f), Cam(0.6f, 150f, 262f, 1.15f), Cam(2.1f, 150f, 146f, 1.3f), Cam(4.3f, 150f, 306f, 0f)), listOf(Touch(1.7f, 150f, 196f))) { t ->
        Ground(); ListTop { Chip(t("chats.filter.all"), true); Chip(t("chats.filter.unread")) }
        for (i in 0..6) Line(i, rowAt(i), face = if (i == 0) ({ MovingFace(true, Modifier.size(42.dp)) }) else null)
        Box(Modifier.zIndex(4f).fillMaxSize().put(t) { n -> Put(x = (1 - during(n, 1.85f, 5.1f, 0.5f)) * (W + 10)) }) {
            Wall("plus-moss")
            Column(Modifier.align(Alignment.TopCenter).padding(top = 48.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                MovingFace(true, Modifier.size(110.dp).put(t) { n -> Put(s = 0.5f + 0.5f * spr((n - 2f) / 0.8f)) }.border(3.dp, P.colors.surface, CircleShape)); NameTile("Maya Chen")
            }
            Chat(IN1 to false, OUT1 to true); Composer()
        }
        Status()
    },
    "colours" to Scene(7.2f, 2.6f, listOf(Cam(0f, 150f, 306f, 0f), Cam(0.5f, 150f, 476f, 1.15f), Cam(2f, 150f, 440f, 1.22f), Cam(2.9f, 150f, 476f, 1.15f), Cam(4.9f, 150f, 440f, 1.22f), Cam(5.9f, 150f, 306f, 0f)), listOf(Touch(1.2f, 105f, 548f), Touch(3.3f, 150f, 548f), Touch(4.5f, 240f, 548f))) { t ->
        val at by remember { derivedStateOf { val n = t(); if (n > 7.05f) 0 else if (n > 4.6f) 4 else if (n > 3.4f) 2 else if (n > 1.3f) 1 else 0 } }
        val base = P.colors
        CompositionLocalProvider(LocalPalette provides remember(at, base) { PlusColours.apply(base, TURNS[at].first) }) {
            Ground(); Status(); Head("Maya Chen", 312)
            Column(Modifier.align(Alignment.BottomStart).padding(start = 12.dp, end = 12.dp, bottom = 152.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Said(IN1, false); Said(OUT1, true); Said(IN2, false); Said(OUT2, true)
            }
            Tray(136.dp, Modifier) {
                Column(Modifier.fillMaxWidth().padding(top = 16.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Words(t("settings.section.plusColour"), 13f, weight = FontWeight.SemiBold)
                    Row(horizontalArrangement = Arrangement.spacedBy(9.dp)) { TURNS.forEachIndexed { i, (_, hex) -> Box(Modifier.size(36.dp).drawBehind { if (i == at) drawCircle(base.foreground, size.width / 2 + 3.dp.toPx(), style = Stroke(2.dp.toPx())) }.background(Color(hex), CircleShape)) } }
                }
            }
        }
    },
    "ringtones" to Scene(6.8f, 4.2f, listOf(Cam(0f, 150f, 306f, 0f), Cam(0.6f, 150f, 236f, 1.2f), Cam(2.5f, 150f, 188f, 1.2f), Cam(4.3f, 150f, 306f, 0f)), listOf(Touch(1.3f, 150f, 250f))) { t ->
        Ground(); Status()
        Words(t("settings.ringtone.title"), 22f, Modifier.padding(start = 16.dp, top = 46.dp), weight = FontWeight.Bold)
        Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 98.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            listOf("marimba", "orbit", "kite", "harbour", "lantern", "pebbles", "parade", "carnival", "murmur").chunked(3).forEachIndexed { r, row ->
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) { row.forEachIndexed { i, id -> val (a, b) = RING_COVERS.getValue(id); CoverTile(id, a, b, Modifier.weight(1f).aspectRatio(1f).then(if (r == 1 && i == 1) Modifier.put(t) { n -> Put(s = 1 - 0.07f * during(n, 1.3f, 1.45f, 0.1f) + 0.08f * during(n, 1.5f, 2.6f, 0.3f)) } else Modifier).clip(RoundedCornerShape(20.dp))) } }
            }
        }
        val ring = { n: Float -> during(n, 2.55f, 6.1f, 0.45f) }
        val buzz = { n: Float -> if (n > 2.9f && n < 6f && n % 1.1f < 0.55f) sin(n * 70) else 0f }
        Box(Modifier.zIndex(5f).fillMaxSize().put(t) { n -> Put(ring(n) * 2, y = (1 - ring(n)) * 60) }.background(Color(0xFF12110F))) {
            Status(Color.White)
            Column(Modifier.align(Alignment.TopCenter).padding(top = 92.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Box(Modifier.size(112.dp).drawBehind { val n = t(); for (i in 0..2) { val q = ((maxOf(0f, n - 2.8f) + i * 0.5f) % 1.5f) / 1.5f; drawCircle(Color.White.copy(alpha = (1 - q) * 0.5f), size.width / 2 * (1 + q * 0.75f), style = Stroke(2.dp.toPx())) } }, contentAlignment = Alignment.Center) {
                    Avatar("Maya Chen", 312, "", 104.dp, Modifier.put(t) { n -> Put(x = buzz(n) * 1.6f) })
                }
                Words("Maya Chen", 22f, Modifier.padding(top = 24.dp), Color.White, FontWeight.Bold)
            }
            Row(Modifier.align(Alignment.BottomCenter).padding(start = 48.dp, end = 48.dp, bottom = 56.dp).fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Box(Modifier.size(60.dp).background(Color(0xFFE5372E), CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.phoneOff, Color.White, size = 24.dp) }
                Box(Modifier.size(60.dp).put(t) { n -> Put(r = buzz(n) * 9) }.background(Color(0xFF1FA35A), CircleShape), contentAlignment = Alignment.Center) { Icon(Glyphs.phone, Color.White, size = 24.dp) }
            }
        }
    },
    "lists" to Scene(7f, 4.6f, listOf(Cam(0f, 150f, 306f, 0f), Cam(0.6f, 150f, 226f, 1.15f), Cam(2.4f, 150f, 146f, 1.15f), Cam(5f, 150f, 306f, 0f)), listOf(Touch(1.3f, 150f, 262f))) { t ->
        Ground(); Status()
        Words(t("chats.folders.edit"), 22f, Modifier.padding(start = 16.dp, top = 46.dp), weight = FontWeight.Bold)
        Row(Modifier.padding(start = 16.dp, end = 16.dp, top = 92.dp).fillMaxWidth().height(56.dp).clip(RoundedCornerShape(20.dp)).background(P.colors.surface).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) { Icon(Lucide.users, P.colors.foreground, size = 18.dp); Words(t("chats.filter.favorites"), 15f, weight = FontWeight.SemiBold) }
        Words(t("settings.plus.listTheme"), 13f, Modifier.padding(start = 16.dp, top = 164.dp), P.colors.mutedForeground, FontWeight.SemiBold)
        Row(Modifier.padding(start = 16.dp, end = 16.dp, top = 190.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            listOf("plus-dawn", "plus-lagoon", "plus-blossom").forEachIndexed { i, id -> Box(Modifier.weight(1f).height(136.dp).clip(RoundedCornerShape(18.dp))) { Wall(id); if (i == 1) Box(Modifier.fillMaxSize().put(t) { n -> Put(during(n, 1.35f, 6.4f, 0.15f)) }.border(3.dp, P.colors.foreground, RoundedCornerShape(18.dp))) } }
        }
        val on = listOf(2.4f, 3.5f, 4.6f)
        listOf(3, 0, 2).forEachIndexed { i, p ->
            Box(Modifier.zIndex(5f).fillMaxSize().put(t) { n -> val k = during(n, on[i], 6.2f, 0.5f); val back = if (i < 2) during(n, on[i + 1], d = 0.5f) else 0f; Put(if (k > 0) 1f else 0f, (1 - k) * (W + 8) - back * 70, s = 1 - back * 0.05f) }.clip(RoundedCornerShape(30.dp))) {
                Wall("plus-lagoon"); Status(); Head(PEOPLE[p].first, PEOPLE[p].second)
                Chat((if (i == 1) IN2 else IN1) to false, (if (i == 1) OUT2 else OUT1) to true, top = 100f); Composer()
            }
        }
    },
    "pins" to Scene(7.4f, 5.2f, listOf(Cam(0f, 150f, 306f, 0f), Cam(0.5f, 150f, 392f, 1.15f), Cam(1.9f, 150f, 264f, 1.15f), Cam(2.9f, 150f, 404f, 1.15f), Cam(4f, 150f, 264f, 1.15f), Cam(5.6f, 150f, 306f, 0f)), listOf(Touch(1.1f, 120f, 376f, 0.5f), Touch(3.3f, 120f, 436f, 0.4f))) { t ->
        Ground(); Status(); ListTop { Chip(t("chats.filter.all"), true); Chip(t("chats.filter.unread")) }
        val a = { n: Float -> during(n, 1.75f, 6.7f, 0.55f) }; val b = { n: Float -> during(n, 3.85f, 6.7f, 0.55f) }
        val lift = { i: Int, n: Float -> if (i == 3) during(n, 1.2f, 2.2f, 0.3f) else if (i == 4) during(n, 3.4f, 4.3f, 0.3f) else 0f }
        for (i in 0..6) {
            val order = { n: Float -> when (i) { 3 -> mixed(3f, 0f, a(n)) + (if (a(n) > 0.5f) b(n) else 0f); 4 -> mixed(4f, 0f, b(n)); 0, 1, 2 -> i + a(n) + b(n); else -> i.toFloat() } }
            Box(rowAt(i).zIndex(if (i == 4) 2f else if (i == 3) 1f else 0f).graphicsLayer { val n = t(); val k = lift(i, n); translationY = ((order(n) - i) * ROW).dp.toPx(); scaleX = 1 + k * 0.035f; scaleY = scaleX; shadowElevation = k * 14.dp.toPx() }) {
                Line(i, end = { Box(Modifier.put(t) { n -> Put(if (i < 3) 1f else if (i == 3) during(n, 1.65f, 6.7f, 0.2f) else if (i == 4) during(n, 3.75f, 6.7f, 0.2f) else 0f, r = 45f) }) { Icon(Lucide.pin, P.colors.mutedForeground, size = 15.dp) } })
            }
        }
    },
    "portrait" to Scene(6.4f, 3f, listOf(Cam(0f, 150f, 306f, 0f), Cam(0.5f, 150f, 142f, 1.15f), Cam(2.5f, 188f, 112f, 1.4f), Cam(3.9f, 150f, 142f, 1.15f), Cam(4.8f, 150f, 306f, 0f)), listOf(Touch(1.1f, 130f, 62f), Touch(2.9f, 232f, 62f))) { t ->
        val k = { n: Float -> during(n, 1.2f, 5.6f) }
        Wall("plus-blossom"); Status(); Head("Maya Chen", 312, Modifier.put(t) { n -> Put(1 - k(n), y = -k(n) * 8) })
        Box(Modifier.zIndex(4f).padding(start = 12.dp, end = 12.dp, top = 40.dp).fillMaxWidth().put(t) { n -> Put(k(n)) }) {
            Key(Lucide.chevronLeft, glyph = 19.dp)
            Column(Modifier.align(Alignment.TopCenter), horizontalAlignment = Alignment.CenterHorizontally) { Avatar("Maya Chen", 312, "", 92.dp, Modifier.put(t) { n -> Put(s = if (n < 5.6f) 0.4f + 0.6f * spr((n - 1.2f) / 0.8f) else 1f) }.border(3.dp, P.colors.surface, CircleShape)); NameTile("Maya Chen") }
            val tall = { n: Float -> 40 + 42 * during(n, 3f, 4.6f) }
            val ink = P.colors.surface
            Box(Modifier.align(Alignment.TopEnd).padding(end = 48.dp).width(40.dp).height(82.dp).drawBehind { drawRoundRect(ink, size = androidx.compose.ui.geometry.Size(size.width, tall(t()).dp.toPx()), cornerRadius = androidx.compose.ui.geometry.CornerRadius(20.dp.toPx())) }) {
                Box(Modifier.size(40.dp), contentAlignment = Alignment.Center) { Icon(Glyphs.phone, P.colors.foreground, size = 17.dp) }
                Box(Modifier.offset(y = 41.dp).size(40.dp).put(t) { n -> Put(during(n, 3.1f, 4.55f, 0.3f)) }, contentAlignment = Alignment.Center) { Icon(Glyphs.video, P.colors.foreground, size = 18.dp) }
            }
            Key(Lucide.ellipsis, Modifier.align(Alignment.TopEnd), glyph = 17.dp)
        }
        Chat(IN1 to false, OUT1 to true, top = 196f); Composer()
    },
    "focus" to Scene(8f, 3.2f, listOf(Cam(0f, 150f, 306f, 0f), Cam(0.6f, 150f, 214f, 1.15f), Cam(1.9f, 150f, 122f, 1.18f), Cam(4f, 150f, 336f, 1.15f), Cam(6.2f, 150f, 306f, 0f)), listOf(Touch(3.2f, 150f, 62f))) { t ->
        val c = P.colors
        Ground(); Status(); ListTop { Chip(t("settings.mode.focus") + " · 9:00–17:00", true, Modifier.put(t) { n -> Put(0.35f + 0.65f * during(n, 0.9f, 7.4f, 0.3f), s = 0.92f + 0.08f * (if (n < 7f) spr((n - 0.9f) / 0.7f) else 1f)) }); Chip(t("chats.filter.all")) }
        for (i in 0..6) if (i != 3) Line(i, rowAt(i)) else Line(3, rowAt(3).graphicsLayer { }, end = {
            Row(Modifier.put(t) { n -> Put(during(n, 4.7f, 7.3f, 0.3f), s = 0.6f + 0.4f * spr((n - 4.7f) / 0.7f)) }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Icon(Lucide.bellOff, c.mutedForeground, size = 15.dp); Box(Modifier.size(20.dp).background(c.foreground.copy(alpha = 0.15f), CircleShape), contentAlignment = Alignment.Center) { Words("1", 11f, weight = FontWeight.SemiBold) }
            }
        })
        Box(rowAt(3).fillMaxWidth().height(60.dp).drawBehind { drawRect(c.foreground.copy(alpha = 0.06f * during(t(), 4.6f, 5.7f, 0.25f))) })
        val a = { n: Float -> if (n < 3.4f) spr((n - 2.1f) / 0.8f) else 1 - ease((n - 3.4f) / 0.35f) }
        Row(Modifier.zIndex(6f).padding(start = 12.dp, end = 12.dp, top = 40.dp).fillMaxWidth().graphicsLayer { val k = a(t()); alpha = cl(k * 2); translationY = (1 - k) * -90.dp.toPx(); shadowElevation = 10.dp.toPx() * cl(k); shape = RoundedCornerShape(22.dp) }.background(c.background, RoundedCornerShape(22.dp)).padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Avatar("Design team", 208, "", 38.dp); Column { Words("Design team", 13.5f, weight = FontWeight.SemiBold); Words(line(IN1), 12.5f, color = c.mutedForeground) }
        }
    },
    "reactions" to Scene(6.8f, 3.4f, listOf(Cam(0f, 150f, 306f, 0f), Cam(0.5f, 150f, 284f, 1.15f), Cam(1.6f, 150f, 262f, 1.2f), Cam(3.6f, 150f, 300f, 1.2f), Cam(5.3f, 150f, 306f, 0f)), listOf(Touch(1f, 110f, 306f, -0.3f), Touch(3.2f, 161f, 246f))) { t ->
        val open = { n: Float -> during(n, 1.35f, 3.6f, 0.3f) }
        Wall("plus-dawn"); Status(); Head("Maya Chen", 312)
        Box(Modifier.zIndex(4f).fillMaxSize().put(t) { n -> Put(open(n)) }.background(Color.Black.copy(alpha = 0.25f)))
        Box(Modifier.zIndex(5f).padding(start = 12.dp, end = 12.dp, top = 286.dp)) {
            Said(IN1, false, Modifier.graphicsLayer { transformOrigin = TransformOrigin(0.3f, 0.5f); val s = 1 - 0.03f * during(t(), 1f, 1.4f, 0.3f); scaleX = s; scaleY = s })
            Box(Modifier.padding(start = 12.dp, top = 30.dp).put(t) { n -> Put(cl((n - 3.5f) / 0.1f) * (1 - ease((n - 6.2f) / 0.3f)), s = spr((n - 3.5f) / 0.7f)) }.clip(CircleShape).background(P.colors.background).padding(horizontal = 9.dp, vertical = 3.dp)) { Words(MINE[3], 13f) }
        }
        Row(Modifier.zIndex(6f).padding(start = 12.dp, top = 224.dp).graphicsLayer { val n = t(); val k = open(n); transformOrigin = TransformOrigin(0.1f, 1f); alpha = cl(k * 2); translationY = (1 - k) * 16.dp.toPx(); val s = 0.8f + 0.2f * (if (n < 3.6f) spr((n - 1.35f) / 0.7f) else k); scaleX = s; scaleY = s }.clip(CircleShape).background(P.colors.background).padding(horizontal = 6.dp, vertical = 2.dp)) {
            for (i in 0..5) Box(Modifier.size(42.dp), contentAlignment = Alignment.Center) {
                val k = { n: Float -> spr((n - 2f - i * 0.09f) / 0.6f) }
                Words(THEIRS[i], 24f, Modifier.put(t) { n -> Put(1 - cl(k(n) * 1.4f), y = -k(n) * 14, s = 1 - cl(k(n)) * 0.4f) })
                Words(MINE[i], 24f, Modifier.put(t) { n -> Put(cl(k(n) * 1.4f), y = (1 - k(n)) * 16, s = 0.5f + 0.5f * k(n) + (if (i == 3) 0.35f * during(n, 3.15f, 3.6f, 0.12f) else 0f)) })
            }
        }
        Composer()
    },
    "tags" to Scene(6f, 3.4f, listOf(Cam(0f, 150f, 306f, 0f), Cam(0.5f, 150f, 264f, 1.15f), Cam(2.1f, 150f, 410f, 1.15f), Cam(3.5f, 150f, 264f, 1.15f), Cam(4.7f, 150f, 306f, 0f)), emptyList()) { t ->
        Ground(); Status(); ListTop { Chip(t("chats.filter.all"), true); Chip(t("chats.filter.favorites")); Chip(t("chats.filter.groups")) }
        val words = listOf("favorites" to 1, "groups" to 0, "favorites" to 1, "favorites" to 1, "personal" to 2, "groups" to 0, "personal" to 2)
        for (i in 0..6) Line(i, rowAt(i), beside = { FolderTag(t("chats.filter." + words[i].first), words[i].second, Modifier.put(t) { n -> Put(cl((n - 1f - i * 0.28f) / 0.1f) * (1 - ease((n - 5.5f) / 0.3f)), s = spr((n - 1f - i * 0.28f) / 0.7f)) }) })
    },
)

internal fun hasDemo(perk: String): Boolean = perk in SCENES

private val TAG_HUES = listOf(215, 340, 150, 32, 265, 190, 8, 95)

/** A folder's name on a chat's row, in the folder's own tint (chat-list.tsx FolderTags). */
@Composable
internal fun FolderTag(name: String, at: Int, modifier: Modifier = Modifier) {
    val dark = P.colors.dark
    val hue = TAG_HUES[at % TAG_HUES.size].toFloat()
    Box(modifier.widthIn(max = 104.dp).clip(CircleShape).background(Color.hsl(hue, 0.7f, 0.5f, 0.15f)).padding(horizontal = 6.dp, vertical = 1.dp)) {
        Txt(name, P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 15.sp), color = if (dark) Color.hsl(hue, 0.75f, 0.78f) else Color.hsl(hue, 0.55f, 0.36f), weight = FontWeight.SemiBold, maxLines = 1)
    }
}

/** The phone doing [perk]. */
@Composable
internal fun PlusDemo(perk: String, modifier: Modifier = Modifier, tall: Dp = 320.dp, playing: Boolean = true) {
    val scene = SCENES[perk] ?: return
    val still = LocalReduceMotion.current
    val clock = remember(perk) { mutableFloatStateOf(if (still) scene.rest else 0f) }
    // The sparkles' own clock, which never starts again.
    val all = remember(perk) { mutableFloatStateOf(0f) }
    val stage = STAGE.getValue(perk)
    val measure = androidx.compose.ui.text.rememberTextMeasurer()
    val glyphs = remember(perk) {
        val kind = stage.bursts.firstOrNull()?.kind.orEmpty()
        (if (kind == "note") listOf("\u266A", "\u266B") else if (kind.isEmpty() || kind.length > 2 || kind[0] == '#') emptyList() else listOf(kind)).map { measure.measure(it, androidx.compose.ui.text.TextStyle(fontSize = 21.sp)) }
    }
    LaunchedEffect(perk, still, playing) {
        if (still) { clock.floatValue = scene.rest; return@LaunchedEffect }
        if (!playing) return@LaunchedEffect
        val began = withFrameNanos { it }
        while (true) withFrameNanos { val n = (it - began) / 1_000_000_000.0; clock.floatValue = (n % scene.len).toFloat(); all.floatValue = n.toFloat() }
    }
    val t = { clock.floatValue }
    CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides LayoutDirection.Ltr) {
        BoxWithConstraints(modifier.fillMaxWidth().height(tall).clip(RoundedCornerShape(28.dp)).background(Brush.linearGradient(listOf(Color(stage.from), Color(stage.to)))).drawBehind { dust(all.floatValue) }.clearAndSetSemantics { }) {
            val wide = maxWidth.value
            // Where the camera stands (plus-demo.tsx camera): a stop with no zoom is where it rests, the phone most of the panel
            // wide, its top or its foot, whichever the benefit is at, just inside.
            val half = tall.value / 2 / CLOSE
            val home = if ((scene.cam.getOrNull(1)?.y ?: 0f) > H / 2) H + 24 - half else half - 24
            val camera = { n: Float ->
                var x = 0f; var y = 0f; var z = 0f
                scene.cam.forEachIndexed { i, c ->
                    val k = if (i == 0) 1f else ease((n - c.at) / 0.8f)
                    if (k > 0f) { val rest = c.zoom == 0f; x = mixed(x, if (rest) W / 2 else c.x, k); y = mixed(y, if (rest) home else c.y, k); z = mixed(z, if (rest) CLOSE else c.zoom * NEAR, k) }
                }
                Triple(x, y, z)
            }
            val placed: androidx.compose.ui.graphics.GraphicsLayerScope.() -> Unit = {
                val (x, y, z) = camera(t())
                transformOrigin = TransformOrigin(0f, 0f); scaleX = z; scaleY = z
                translationX = (wide / 2 - x * z).dp.toPx(); translationY = (tall.value / 2 - y * z).dp.toPx()
            }
            Box(
                Modifier.wrapContentSize(Alignment.TopStart, unbounded = true).requiredSize(W.dp, H.dp).graphicsLayer(placed).shadow(26.dp, RoundedCornerShape(42.dp), clip = false).drawBehind { val b = 7.dp.toPx(); drawRoundRect(Color(0xFF111111), Offset(-b, -b), androidx.compose.ui.geometry.Size(size.width + 2 * b, size.height + 2 * b), androidx.compose.ui.geometry.CornerRadius(49.dp.toPx())) },
            ) {
                Box(Modifier.fillMaxSize().clip(RoundedCornerShape(42.dp)).background(P.colors.background)) {
                    scene.view(this, t)
                    Box(Modifier.zIndex(7f).align(Alignment.BottomCenter).padding(bottom = 7.dp).size(104.dp, 4.dp).background(P.colors.foreground.copy(alpha = 0.6f), CircleShape))
                    // The finger: in a little before each tap, pressing, and away.
                    Spacer(
                        Modifier.zIndex(9f).fillMaxSize().drawBehind {
                            val n = t()
                            val f = scene.touch.firstOrNull { n >= it.at - 0.45f && n <= it.at + kotlin.math.abs(it.hold) + 0.4f } ?: return@drawBehind
                            // Under nothing: tapped twice, in that long.
                            val hold = kotlin.math.abs(f.hold)
                            val o = cl((n - f.at + 0.45f) / 0.25f) * (1 - cl((n - f.at - hold - 0.1f) / 0.25f)) * 0.92f
                            val near = ease((n - f.at + 0.45f) / 0.4f)
                            val press = if (f.hold < 0) maxOf(0f, sin(cl((n - f.at + 0.06f) / 0.16f) * 3.1415927f), sin(cl((n - f.at - hold + 0.08f) / 0.16f) * 3.1415927f)) else cl((n - f.at + 0.06f) / 0.1f) * (1 - cl((n - f.at - hold) / 0.12f))
                            val at = Offset((f.x + (1 - near) * 26).dp.toPx(), (f.y + (1 - near) * 34).dp.toPx())
                            val r = 17.dp.toPx() * (1 - press * 0.24f)
                            drawCircle(Color.Black.copy(alpha = 0.3f * o), r, at); drawCircle(Color.White.copy(alpha = 0.9f * o), r, at, style = Stroke(2.dp.toPx()))
                        },
                    )
                }
            }
            if (stage.bursts.isNotEmpty()) Spacer(Modifier.wrapContentSize(Alignment.TopStart, unbounded = true).requiredSize(W.dp, H.dp).graphicsLayer(placed).drawBehind { for (b in stage.bursts) burst(b, t(), glyphs) })
        }
    }
}
