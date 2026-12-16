package app.parley.android.ui.theme

import android.content.Context
import android.graphics.Typeface
import android.graphics.fonts.Font
import android.graphics.fonts.FontFamily
import androidx.annotation.RequiresApi
import androidx.compose.ui.text.ExperimentalTextApi
import androidx.compose.ui.text.font.AndroidFont
import androidx.compose.ui.text.font.FontLoadingStrategy
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import app.parley.android.R
import java.util.concurrent.ConcurrentHashMap

/**
 * Parley's own emoji: Noto Color Emoji drawn from its outlines (COLRv1), so an emoji is sharp at any size, from a reaction
 * to one grown across a photo, where the phone's emoji font is a picture made for small text and goes soft when grown. The
 * same set on every phone, as other messengers do. Android 13 and later draw these outlines; earlier phones keep their own.
 *
 * Every text in the app gets them: Inter is built with these faces behind it, then the phone's own fonts for anything else.
 */
@RequiresApi(33)
object EmojiFace {
    private val PARTS = intArrayOf(
        R.font.emoji_emoji, R.font.emoji_0, R.font.emoji_1, R.font.emoji_2, R.font.emoji_3, R.font.emoji_4, R.font.emoji_5,
        R.font.emoji_6, R.font.emoji_7, R.font.emoji_8, R.font.emoji_9, R.font.emoji_10,
    )
    @Volatile private var families: List<FontFamily>? = null
    private val faces = ConcurrentHashMap<Int, Typeface>()

    private fun families(context: Context): List<FontFamily> = families ?: synchronized(this) {
        families ?: PARTS.toList().mapNotNull { id: Int -> runCatching { FontFamily.Builder(Font.Builder(context.resources, id).build()).build() }.getOrNull() }.also { families = it }
    }

    /** Inter at [weight], with the emoji behind it. */
    fun typeface(context: Context, weight: Int): Typeface = faces.getOrPut(weight) {
        runCatching {
            val inter = Font.Builder(context.resources, R.font.inter).setWeight(weight).setFontVariationSettings("'wght' $weight").build()
            val b = Typeface.CustomFallbackBuilder(FontFamily.Builder(inter).build())
            families(context).forEach { b.addCustomFallback(it) }
            b.setSystemFallback("sans-serif").setStyle(android.graphics.fonts.FontStyle(weight, android.graphics.fonts.FontStyle.FONT_SLANT_UPRIGHT)).build()
        }.getOrElse { Typeface.create(Typeface.DEFAULT, weight, false) }
    }

    /** The emoji alone (with the phone's fonts behind), for drawing an emoji onto a picture. */
    fun emojiOnly(context: Context): Typeface? = runCatching {
        val fs = families(context)
        if (fs.isEmpty()) return null
        val b = Typeface.CustomFallbackBuilder(fs.first())
        fs.drop(1).forEach { b.addCustomFallback(it) }
        b.setSystemFallback("sans-serif").build()
    }.getOrNull()

    /** Read the faces once, off the main thread, before the first screen asks for them. */
    fun warm(context: Context) { Thread { runCatching { families(context.applicationContext); typeface(context.applicationContext, 400) } }.start() }

    @OptIn(ExperimentalTextApi::class)
    class InterWithEmoji(private val w: Int) : AndroidFont(
        FontLoadingStrategy.Blocking,
        Loader,
        FontVariation.Settings(FontVariation.weight(w)),
    ) {
        override val weight: FontWeight = FontWeight(w)
        override val style: FontStyle = FontStyle.Normal
        override fun equals(other: Any?) = other is InterWithEmoji && other.w == w
        override fun hashCode() = w
    }

    @OptIn(ExperimentalTextApi::class)
    private object Loader : AndroidFont.TypefaceLoader {
        override fun loadBlocking(context: Context, font: AndroidFont): Typeface = typeface(context, (font as InterWithEmoji).weight.weight)
        override suspend fun awaitLoad(context: Context, font: AndroidFont): Typeface = loadBlocking(context, font)
    }
}
