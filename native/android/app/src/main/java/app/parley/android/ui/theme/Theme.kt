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
)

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
    read = Color(0xFF5BB8F0),
    scrim = Color(0x66000000),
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
    bubbleIn = Color(0xFF23211D),
    bubbleOut = Color(0xFFF2EDE3),
    bubbleOutText = Color(0xFF1A1916),
    read = Color(0xFF6CC4FF),
    scrim = Color(0x99000000),
)

/** Inter, one variable file for every weight (the same face the website uses on Android). */
@OptIn(androidx.compose.ui.text.ExperimentalTextApi::class)
private fun inter(weight: Int) = Font(R.font.inter, FontWeight(weight), variationSettings = FontVariation.Settings(FontVariation.weight(weight)))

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

private fun style(size: Int, weight: Int, line: Float = size * 1.3f, tracking: Float = 0f) =
    TextStyle(fontFamily = Inter, fontSize = size.sp, fontWeight = FontWeight(weight), lineHeight = line.sp, letterSpacing = tracking.sp)

val ParleyType = Type(
    largeTitle = style(34, 700, 40f, -0.9f),
    title = style(22, 700, 28f, -0.4f),
    headline = style(17, 600, 22f, -0.2f),
    body = style(17, 400, 23f, -0.2f),
    bodyMedium = style(17, 500, 22f, -0.2f),
    callout = style(16, 400, 21f, -0.15f),
    subhead = style(15, 400, 20f, -0.1f),
    footnote = style(13, 400, 17f, 0f),
    caption = style(12, 500, 15f, 0f),
    tab = style(11, 500, 13f, 0f),
)

/** Motion, one place: the curves every screen uses. */
object Motion {
    /** iOS-like push and pop: fast out, long settle. */
    val Push = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)
    const val PushMs = 420
    val push = tween<Float>(PushMs, easing = Push)
    val pushOffset = tween<IntOffset>(PushMs, easing = Push)
    val snappy = spring<Float>(dampingRatio = 0.86f, stiffness = 700f)
    val gentle = spring<Float>(dampingRatio = 1f, stiffness = Spring.StiffnessMediumLow)
    val press = spring<Float>(dampingRatio = 0.6f, stiffness = 900f)
}

val LocalPalette = staticCompositionLocalOf { Light }
val LocalType = staticCompositionLocalOf { ParleyType }

object P {
    val colors: Palette @Composable get() = LocalPalette.current
    val type: Type @Composable get() = LocalType.current
}

@Composable
fun ParleyTheme(dark: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    CompositionLocalProvider(LocalPalette provides if (dark) Dark else Light, LocalType provides ParleyType, content = content)
}

/** The avatar gradient for a hue, as lib/hues.ts draws it: hsl(h 70% 62%) to hsl(h+40 65% 42%). */
fun hueColors(hue: Int): Pair<Color, Color> = Color.hsl(((hue % 360) + 360f) % 360f, 0.70f, 0.62f) to Color.hsl(((hue + 40) % 360 + 360f) % 360f, 0.65f, 0.42f)
