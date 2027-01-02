package app.parley.android.ui.theme

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.sp
import app.parley.android.R

/** Parley's colours, the same tokens as the website (app/globals.css). */
@Immutable
data class Palette(
    val dark: Boolean,
    val background: Color,
    val foreground: Color,
    val card: Color,
    val surface: Color,
    val muted: Color,
    val mutedForeground: Color,
    val border: Color,
    val primary: Color,
    val onPrimary: Color,
    val destructive: Color,
    val online: Color,
    val bubbleIn: Color,
    val bubbleOut: Color,
    val bubbleOutText: Color,
    val read: Color,
    val scrim: Color,
    /** A field's face, and a card's in a list: the glass's colour, solid (--field). */
    val field: Color,
    /** Floating glass (over content, with a blur): --glass. */
    val glass: Color,
    val glassLine: Color,
    val glassShadow: Color,
    /** Metal: the glossy fill of the active and primary controls, top to bottom, and its words. */
    val metalTop: Color,
    val metalMid: Color,
    val metalBottom: Color,
    val metalText: Color,
    /** A round control's own fill in a header (more, new, back). */
    val chrome: Color,
    /** The website's state colours (globals.css): an iPhone red for what deletes, the swipe actions' fills, the read blue, and
     *  "fresh" (news: a chat's time and count when it has something unread). */
    val danger: Color,
    val readFill: Color,
    val readText: Color,
    val fresh: Color,
    val freshInk: Color,
    val badge: Color,
    val badgeText: Color,
    val swipePin: Color,
    val swipeMute: Color,
    /** --live: what's happening now (typing dots, a live location); --live-ink its words ("online", "typing…"). */
    val live: Color,
    val liveInk: Color,
    /** --read-on-out: the read ticks on a sent bubble. */
    val readOnOut: Color,
) {
    /** High contrast is on (Appearance). */
    val contrasted: Boolean get() = glassLine.alpha > 0.49f
    /** Pure black: true black under plain greys. */
    val pure: Boolean get() = dark && background == Color.Black && !contrasted
    /** The dark look as it comes (not high contrast): its fields and keys are told apart by their face alone, with no line round them. */
    val plainDark: Boolean get() = dark && glassLine.alpha < 0.3f
}

val Light = Palette(
    dark = false,
    background = Color(0xFFF5F1E8),
    foreground = Color(0xFF1F1D1A),
    card = Color(0xFFFBF8F2),
    surface = Color(0xFFFBF8F2),
    muted = Color(0xFFEBE5D6),
    mutedForeground = Color(0xFF6B655A),
    border = Color(0xFFDDD5C2),
    primary = Color(0xFF1F1D1A),
    onPrimary = Color(0xFFF5F1E8),
    destructive = Color(0xFFB42318),
    online = Color(0xFF1E9E57),
    bubbleIn = Color(0xFFFFFFFF),
    bubbleOut = Color(0xFF1F1D1A),
    bubbleOutText = Color(0xFFF5F1E8),
    read = Color(0xFF3D6DF2),
    scrim = Color(0x66000000),
    field = Color(0xFFF9F6EF),
    glass = Color(0xB3FBF8F2),
    glassLine = Color(0x1A1F1D1A),
    glassShadow = Color(0x381F1D1A),
    metalTop = Color(0xFF4A4742),
    metalMid = Color(0xFF1F1D1A),
    metalBottom = Color(0xFF12110F),
    metalText = Color(0xFFF5F1E8),
    chrome = Color(0xFFE7E3DB),
    danger = Color(0xFFD70015),
    readFill = Color(0xFF3D6DF2),
    readText = Color(0xFFFFFFFF),
    fresh = Color(0xFF1F1D1A),
    freshInk = Color(0xFF1F1D1A),
    badge = Color(0xFF1F1D1A),
    badgeText = Color(0xFFFBF8F2),
    swipePin = Color(0xFF77716A),
    swipeMute = Color(0xFF5A554E),
    live = Color(0xFF1FAE63),
    liveInk = Color(0xFF137A43),
    readOnOut = Color(0xFF3F86FF),
)

val Dark = Palette(
    dark = true,
    background = Color(0xFF141311),
    foreground = Color(0xFFF2EDE3),
    card = Color(0xFF1C1A17),
    surface = Color(0xFF23211D),
    muted = Color(0xFF262420),
    mutedForeground = Color(0xFFA59E91),
    border = Color(0xFF34312B),
    primary = Color(0xFFF2EDE3),
    onPrimary = Color(0xFF1A1916),
    destructive = Color(0xFFF2836F),
    online = Color(0xFF3DD07F),
    bubbleIn = Color(0xFF262420),
    bubbleOut = Color(0xFFF2EDE3),
    bubbleOutText = Color(0xFF1A1916),
    read = Color(0xFF7EA2FF),
    scrim = Color(0x99000000),
    field = Color(0xFF211F1C),
    glass = Color(0xB8262420),
    glassLine = Color(0x17F2EDE3),
    glassShadow = Color(0xA6000000),
    metalTop = Color(0xFFFFFCF5),
    metalMid = Color(0xFFECE6DA),
    metalBottom = Color(0xFFCDC6B7),
    metalText = Color(0xFF1F1D1A),
    chrome = Color(0xFF26241F),
    danger = Color(0xFFFF453A),
    readFill = Color(0xFF7EA2FF),
    readText = Color(0xFF10131A),
    fresh = Color(0xFFF3EFE6),
    freshInk = Color(0xFFF3EFE6),
    badge = Color(0xFFF3EFE6),
    badgeText = Color(0xFF1B1A17),
    swipePin = Color(0xFF5F5950),
    swipeMute = Color(0xFF48433C),
    live = Color(0xFF3ED283),
    liveInk = Color(0xFF5FE29B),
    readOnOut = Color(0xFF1F5FD8),
)

/** Inter, one variable file for every weight (the same face the website uses on Android). */
@OptIn(androidx.compose.ui.text.ExperimentalTextApi::class)
private fun inter(weight: Int): androidx.compose.ui.text.font.Font =
    if (android.os.Build.VERSION.SDK_INT >= 33) EmojiFace.InterWithEmoji(weight)
    else Font(R.font.inter, FontWeight(weight), variationSettings = FontVariation.Settings(FontVariation.weight(weight)))

@OptIn(androidx.compose.ui.text.ExperimentalTextApi::class)
val Inter = FontFamily(inter(400), inter(500), inter(600), inter(700), inter(800))

@Immutable
data class Type(
    val largeTitle: TextStyle,
    val title: TextStyle,
    val headline: TextStyle,
    val body: TextStyle,
    val bodyMedium: TextStyle,
    val callout: TextStyle,
    val subhead: TextStyle,
    val footnote: TextStyle,
    val caption: TextStyle,
    val tab: TextStyle,
)

// Line boxes as CSS draws them: exactly the line height, the letters centred in it (half the leading above, half below), and
// nothing trimmed off the first line's top or the last line's foot, so every padding measured on the website lands the same.
private val CssLines = androidx.compose.ui.text.style.LineHeightStyle(
    androidx.compose.ui.text.style.LineHeightStyle.Alignment.Center,
    androidx.compose.ui.text.style.LineHeightStyle.Trim.None,
)

private fun style(size: Number, weight: Int, line: Float = size.toFloat() * 1.3f, tracking: Float = 0f) =
    TextStyle(fontFamily = Inter, fontSize = size.toFloat().sp, fontWeight = FontWeight(weight), lineHeight = line.sp, letterSpacing = tracking.sp, lineHeightStyle = CssLines)

// The website's sizes at a phone's width (CSS px = dp): the large page titles, 15.5 for a row's words, 15 for a message, 14 for
// the line under a name, 13 for notes and chips, 12 for times, 11 for the tab bar.
val ParleyType = Type(
    largeTitle = style(34, 700, 40f, -0.75f),
    title = style(24, 700, 30f, -0.48f),
    headline = style(16, 600, 21f, -0.16f),
    body = style(15, 400, 21.3f, 0f),
    bodyMedium = style(15.5f, 500, 21.3f, 0f),
    callout = style(14.5f, 400, 20f, 0f),
    subhead = style(14, 400, 19.5f, 0f),
    footnote = style(13, 400, 18f, 0f),
    caption = style(12, 500, 16.5f, 0f),
    tab = style(11, 500, 13.75f, 0f),
)

/** Motion, one place: the curves every screen uses. */
object Motion {
    /** screen-push.tsx: iOS's push curve (quick to leave, long and soft to land), 340 ms in and 290 ms out. */
    val Push = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)
    /** A released pull carries on at the finger's speed and eases to rest. */
    val Release = CubicBezierEasing(0.2f, 0.8f, 0.3f, 1f)
    const val PushMs = 340
    const val PopMs = 290
    val push = tween<Float>(PushMs, easing = Push)
    val pushOffset = tween<IntOffset>(PushMs, easing = Push)
    val snappy = spring<Float>(dampingRatio = 0.86f, stiffness = 700f)
    val gentle = spring<Float>(dampingRatio = 1f, stiffness = Spring.StiffnessMediumLow)
    val press = spring<Float>(dampingRatio = 0.6f, stiffness = 900f)

    /** motion.ts: `spring` (everything that moves into place), `popSpring` (small things that pop), `sheetSpring`. */
    val webSpring = springOf<Float>(0.28f, 0f)
    val popSpring = springOf<Float>(0.26f, 0.25f)
    val sheetSpring = springOf<Float>(0.34f, 0f)
    /** The curve behind every timed fade (EASE), and its durations (DUR). */
    val Ease = CubicBezierEasing(0.22f, 1f, 0.36f, 1f)
    const val Fast = 100
    const val Base = 160
    const val Slow = 220

    /**
     * The website's springs (motion's visualDuration and bounce, ui.tsx `spring`, springCss) in Compose's terms. A spring of a
     * 0-to-1 amount runs all the way in (motion.ts REST): Compose's own stops within 1% and jumps the rest, and on a sheet or a
     * screen moved by that amount the last jump, at the very end of the move, read as a judder.
     */
    @Suppress("UNCHECKED_CAST")
    inline fun <reified T> springOf(visualDuration: Float, bounce: Float = 0f): androidx.compose.animation.core.SpringSpec<T> {
        val root = (2.0 * Math.PI / (visualDuration * 1.2)).toFloat()
        val rest: T? = if (T::class == Float::class) (0.0005f as T) else null
        return androidx.compose.animation.core.spring(dampingRatio = (1f - bounce).coerceIn(0.05f, 1f), stiffness = root * root, visibilityThreshold = rest)
    }
}

/** globals.css .dark.black: Pure black (Appearance), the page black and the surfaces a near-black. */
/** Every warm tone of the dark look is a plain grey or white here: beside true black, cream read as green. */
val Black = Dark.copy(
    background = Color(0xFF000000), foreground = Color(0xFFFFFFFF), card = Color(0xFF121212), surface = Color(0xFF141414), muted = Color(0xFF1F1F1F), mutedForeground = Color(0xFFA0A0A0),
    border = Color(0xFF2E2E2E), primary = Color(0xFFFFFFFF), onPrimary = Color(0xFF111111), bubbleIn = Color(0xFF1C1C1C), bubbleOut = Color(0xFFF4F4F4), bubbleOutText = Color(0xFF111111),
    field = Color(0xFF171717), glass = Color(0xB81C1C1C), glassLine = Color(0x17FFFFFF), metalTop = Color(0xFFFFFFFF), metalMid = Color(0xFFF4F4F4), metalBottom = Color(0xFFDEDEDE), metalText = Color(0xFF111111),
    chrome = Color(0xFF1C1C1C), fresh = Color(0xFFFFFFFF), freshInk = Color(0xFFFFFFFF), badge = Color(0xFFFFFFFF), badgeText = Color(0xFF111111), swipePin = Color(0xFF5A5A5A), swipeMute = Color(0xFF444444),
)

/** Whether the app's own colour is as good as black: no colour has been chosen. */
internal val Palette.inked: Boolean get() = maxOf(metalMid.red, metalMid.green, metalMid.blue).let { most -> most < 0.3f && most - minOf(metalMid.red, metalMid.green, metalMid.blue) < 0.08f }

val LocalPalette = androidx.compose.runtime.compositionLocalOf { Light }

/** Reduce motion (Appearance): html[data-reduce-motion] turns movement into a plain cut, so lifts, rises and springs read this. */
val LocalReduceMotion = staticCompositionLocalOf { false }
val LocalType = staticCompositionLocalOf { ParleyType }

object P {
    val colors: Palette @Composable get() = LocalPalette.current
    val type: Type @Composable get() = LocalType.current
}

@Composable
fun ParleyTheme(dark: Boolean = isSystemInDarkTheme(), black: Boolean = false, contrast: Boolean = false, plusTheme: String? = null, content: @Composable () -> Unit) {
    // Parley Plus's app colour (lib/plus-look.ts), on the theme; pure black keeps its own page.
    val base = (if (black) Black else if (dark) Dark else Light).let { b ->
        if (plusTheme.isNullOrEmpty()) b else androidx.compose.runtime.remember(b, plusTheme) { PlusColours.apply(b, plusTheme) }
    }
    // globals.css html[data-contrast="high"]: words in full black or white, the quieter ones far darker, cards and bubbles set off
    // from the page, every edge a line one can see, and Apple's higher-contrast red.
    val own = !plusTheme.isNullOrEmpty()
    val palette = if (!contrast) base else if (dark) base.copy(
        background = Color.Black, foreground = Color.White, mutedForeground = Color(0xFFD9D4CA), card = Color(0xFF171614), surface = Color(0xFF1D1B18), field = Color(0xFF1D1B18), muted = Color(0xFF33302B),
        border = Color(0xFF8C867B), glass = Color(0xF2171614), glassLine = Color(0x80FFFFFF), bubbleIn = Color(0xFF33302B),
        bubbleOut = if (own) base.bubbleOut else Color.White, bubbleOutText = if (own) base.bubbleOutText else Color.Black, danger = Color(0xFFFF6961),
    ) else base.copy(
        background = Color.White, foreground = Color.Black, mutedForeground = Color(0xFF3A362F), card = Color.White, surface = Color.White, field = Color.White, muted = Color(0xFFE4DDCC),
        border = Color(0xFF7D7668), glass = Color(0xF2FFFFFF), glassLine = Color(0x8C000000), bubbleIn = Color(0xFFE9E4D9),
        bubbleOut = if (own) base.bubbleOut else Color.Black, bubbleOutText = if (own) base.bubbleOutText else Color.White, danger = Color(0xFFC00012),
    )
    CompositionLocalProvider(LocalPalette provides palette, LocalType provides ParleyType) { content() }
}

/** The avatar gradient for a hue, as lib/hues.ts draws it: hsl(h 70% 62%) to hsl(h+40 65% 42%). */
fun hueColors(hue: Int): Pair<Color, Color> = Color.hsl(((hue % 360) + 360f) % 360f, 0.70f, 0.62f) to Color.hsl(((hue + 40) % 360 + 360f) % 360f, 0.65f, 0.42f)

/** globals.css name-ink: a person's name in their colour, oklch(0.5 0.13 h+25), and oklch(0.79 0.11 h+25) in the dark. */
fun nameInk(hue: Int, dark: Boolean): Color = if (dark) oklch(0.79, 0.11, hue + 25.0) else oklch(0.5, 0.13, hue + 25.0)

/** name-ink-bright: a name quoted inside one of your own (dark) bubbles. */
fun nameInkBright(hue: Int): Color = oklch(0.86, 0.09, hue + 25.0)

/** CSS oklch() to sRGB, clipped to the gamut as a browser does. */
fun oklch(l: Double, c: Double, hDeg: Double): Color {
    val h = Math.toRadians(hDeg)
    val a = c * Math.cos(h)
    val b = c * Math.sin(h)
    val l1 = l + 0.3963377774 * a + 0.2158037573 * b
    val m1 = l - 0.1055613458 * a - 0.0638541728 * b
    val s1 = l - 0.0894841775 * a - 1.2914855480 * b
    val lc = l1 * l1 * l1
    val mc = m1 * m1 * m1
    val sc = s1 * s1 * s1
    fun enc(x: Double): Float {
        val v = x.coerceIn(0.0, 1.0)
        return (if (v <= 0.0031308) 12.92 * v else 1.055 * Math.pow(v, 1 / 2.4) - 0.055).toFloat()
    }
    return Color(
        enc(4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc),
        enc(-1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc),
        enc(-0.0041960863 * lc - 0.7034186147 * mc + 1.7076147010 * sc),
    )
}
