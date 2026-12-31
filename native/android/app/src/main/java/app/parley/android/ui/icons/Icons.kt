package app.parley.android.ui.icons

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** A line icon on a 24-unit grid: lucide's, or one of Parley's own glyphs. Paths are parsed once. */
@Immutable
class LineIcon(val name: String, vararg val data: String) {
    /** A transform on the drawing (an SVG group's), and whether a filled shape's inner rings are holes (even-odd). */
    var matrix: androidx.compose.ui.graphics.Matrix? = null
    var evenOdd = false
    val paths: List<Path> by lazy {
        data.map { d ->
            PathParser().parsePathString(d).toPath().also { p ->
                matrix?.let { p.transform(it) }
                if (evenOdd) p.fillType = androidx.compose.ui.graphics.PathFillType.EvenOdd
            }
        }
    }
}

/** Parley's own glyphs (components/parley/nav-glyphs.tsx). */
object Glyphs {
    val updates = LineIcon(
        "updates",
        "M2.5,12a9.5,9.5 0 1,0 19,0a9.5,9.5 0 1,0 -19,0",
        "M9.4,9.6a2.6,2.6 0 1,0 5.2,0a2.6,2.6 0 1,0 -5.2,0",
        "M7.7 18c.5-2.6 2.2-4.1 4.3-4.1s3.8 1.5 4.3 4.1z",
    )
    val connectHand = LineIcon(
        "connect-hand",
        "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2",
        "M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2",
        "M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8",
        "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
    ).apply {
        // translate(-0.6 0.9) rotate(-12 12 12) scale(0.95) translate(0.6 0.6)
        matrix = androidx.compose.ui.graphics.Matrix().apply {
            translate(-0.6f, 0.9f); translate(12f, 12f); rotateZ(-12f); translate(-12f, -12f); scale(0.95f, 0.95f); translate(0.6f, 0.6f)
        }
    }
    val connectSwish = LineIcon("connect-swish", "M20.3 1.5c1 .5 1.8 1.3 2.2 2.4")
    val connect = connectHand
    /** nav-glyphs.tsx UpdatesGlyph: an unbroken ring with the person filled in inside it. */
    val updatesRing = LineIcon("updates-ring", "M2.5,12a9.5,9.5 0 1,0 19,0a9.5,9.5 0 1,0 -19,0")
    val updatesPerson = LineIcon("updates-person", "M9.4,9.6a2.6,2.6 0 1,0 5.2,0a2.6,2.6 0 1,0 -5.2,0", "M7.7 18c.5-2.6 2.2-4.1 4.3-4.1s3.8 1.5 4.3 4.1z")
    /** shell.tsx SolidGear: the gear, solid, with its centre cut out. */
    val gearSolid = LineIcon(
        "gear-solid",
        "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915M9,12a3,3 0 1,0 6,0a3,3 0 1,0 -6,0",
    ).apply { evenOdd = true }
    /** nav-glyphs.tsx: Channels (drawn at 1.5, 2.1 open), Communities (1.6, 2.2 open), Requests (1.6). */
    val channels = LineIcon(
        "channels",
        "M9.7,12.5a2.3,2.3 0 1,0 4.6,0a2.3,2.3 0 1,0 -4.6,0",
        "M7.99 8.04A4.62 4.62 0 0 0 7.99 15.96M16.01 8.04A4.62 4.62 0 0 1 16.01 15.96",
        "M5.94 5.5A7.58 7.58 0 0 0 5.94 18.5M18.06 5.5A7.58 7.58 0 0 1 18.06 18.5",
    )
    val communities = LineIcon(
        "communities",
        "M9,7.8a3,3 0 1,0 6,0a3,3 0 1,0 -6,0",
        "M6.7 19.3c0-3.3 2.3-5.6 5.3-5.6s5.3 2.3 5.3 5.6",
        "M2.8,10.2a2.1,2.1 0 1,0 4.2,0a2.1,2.1 0 1,0 -4.2,0",
        "M1.6 18.3c0-2.4 1.5-3.9 3.4-3.9.45 0 .85.07 1.2.2",
        "M17,10.2a2.1,2.1 0 1,0 4.2,0a2.1,2.1 0 1,0 -4.2,0",
        "M22.4 18.3c0-2.4-1.5-3.9-3.4-3.9-.45 0-.85.07-1.2.2",
    )
    val requests = LineIcon(
        "requests",
        "M2.8 14h4.3l1.5 2.4h6.8l1.5-2.4h4.3",
        "M2.8 14v4.2a2 2 0 0 0 2 2h14.4a2 2 0 0 0 2-2V14",
        "M9 3.2h6a2.2 2.2 0 0 1 2.2 2.2v2.7a2.2 2.2 0 0 1-2.2 2.2h-2.4l-2.4 1.9v-1.9H9a2.2 2.2 0 0 1-2.2-2.2V5.4A2.2 2.2 0 0 1 9 3.2z",
    )
    /** glyphs.tsx PlanGlyph: a calendar page with a spark at its corner. */
    val plan = LineIcon(
        "parley-plan", "M8 2.75v3.5", "M16 2.75v3.5", "M20 11.25V7.5a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v10.5a3 3 0 0 0 3 3h4.5", "M4 9.5h16",
        "M17.75 12.75c.35 2 1.6 3.25 3.6 3.6-2 .35-3.25 1.6-3.6 3.6-.35-2-1.6-3.25-3.6-3.6 2-.35 3.25-1.6 3.6-3.6z",
    )
    /** glyphs.tsx Send: the composer's send key, an arrow up out of two arcs. */
    val send = LineIcon("parley-send", "M4.6 11.6 12 4.2l7.4 7.4", "M12 5.2V20.6")
    /** glyphs.tsx StrictShield: a shield with a keyhole. */
    val strict = LineIcon(
        "parley-strict",
        "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
        "M9.75,10.5a2.25,2.25 0 1,0 4.5,0a2.25,2.25 0 1,0 -4.5,0",
        "M12 12.75V16",
    )
    /** call-glyphs.tsx: the call keys, on a 2.1 line. */
    val video = LineIcon(
        "video-glyph",
        "M6.2,5.6h5a4.2,4.2 0 0 1 4.2,4.2v4.4a4.2,4.2 0 0 1 -4.2,4.2h-5a4.2,4.2 0 0 1 -4.2,-4.2v-4.4a4.2,4.2 0 0 1 4.2,-4.2Z",
        "M15.4 10.1l4.3-2.6c.83-.5 1.9.1 1.9 1.07v6.86c0 .97-1.07 1.57-1.9 1.07l-4.3-2.6",
    )
    val phone = LineIcon(
        "phone-glyph",
        "M6.2 2.9c.95-.33 2 .1 2.43.98l1.3 2.66c.4.82.2 1.8-.5 2.4l-1.18 1c-.37.32-.46.86-.2 1.27a12.6 12.6 0 0 0 4.66 4.66c.42.25.95.17 1.27-.2l1-1.18c.6-.7 1.58-.9 2.4-.5l2.66 1.3c.88.43 1.31 1.48.98 2.43l-.45 1.3a3.1 3.1 0 0 1-3.32 2.06C10.6 20.1 3.9 13.4 3.08 6.78A3.1 3.1 0 0 1 5.14 3.35z",
    )
    /** ui.tsx ViewOnceIcon (a ring with a 1 in it) and VideoNoteIcon (a ring round a small camera; its body is filled). */
    val viewOnce = LineIcon("view-once", "M3,12a9,9 0 1,0 18,0a9,9 0 1,0 -18,0", "M10.2 9.4 12.7 7.6v8.8")
    /** The same once opened: its ring dashed, a tick for the 1. */
    val viewOnceOpened = LineIcon("view-once-opened", "M12.00 3.00A9 9 0 0 1 14.34 3.31M16.87 4.43A9 9 0 0 1 18.67 5.95M20.19 8.26A9 9 0 0 1 20.88 10.52M20.91 13.28A9 9 0 0 1 20.27 15.55M18.80 17.89A9 9 0 0 1 17.04 19.46M14.54 20.64A9 9 0 0 1 12.21 21.00M9.46 20.64A9 9 0 0 1 7.31 19.68M5.20 17.89A9 9 0 0 1 3.90 15.92M3.09 13.28A9 9 0 0 1 3.06 10.92M3.81 8.26A9 9 0 0 1 5.07 6.26M7.13 4.43A9 9 0 0 1 9.27 3.42", "m8.6 12.3 2.4 2.4 4.5-5")
    val videoNote = LineIcon("video-note", "M2.75,12a9.25,9.25 0 1,0 18.5,0a9.25,9.25 0 1,0 -18.5,0", "M8.5,9.1h3.9a1.5,1.5 0 0 1 1.5,1.5v2.8a1.5,1.5 0 0 1 -1.5,1.5h-3.9a1.5,1.5 0 0 1 -1.5,-1.5v-2.8a1.5,1.5 0 0 1 1.5,-1.5Z", "M14.6 11.15 17 9.75v4.5l-2.4-1.4Z")
    /** invite.tsx: the apps a link is most often sent through, as their own marks. */
    val instagram = LineIcon("instagram", "M9,4h6a5,5 0 0 1 5,5v6a5,5 0 0 1 -5,5h-6a5,5 0 0 1 -5,-5v-6a5,5 0 0 1 5,-5Z", "M8.4,12a3.6,3.6 0 1,0 7.2,0a3.6,3.6 0 1,0 -7.2,0", "M16.3,7.1a0.6,0.6 0 1,0 1.2,0a0.6,0.6 0 1,0 -1.2,0")
    val whatsappBubble = LineIcon("whatsapp-bubble", "M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z")
    val whatsappPhone = LineIcon("whatsapp-phone", "M12 4.6a7.4 7.4 0 0 0-6.3 11.3l.2.3-.7 2.6 2.7-.7.3.2A7.4 7.4 0 1 0 12 4.6Zm4.3 10.4c-.2.5-1 1-1.5 1-.4.1-.9.1-1.4-.1a12 12 0 0 1-5.4-4.4c-.5-.7-.9-1.6-.9-2.4 0-.9.5-1.3.7-1.5.2-.2.4-.2.5-.2h.4c.1 0 .3 0 .4.3l.6 1.4c.1.1.1.3 0 .4l-.2.4-.3.3c-.1.1-.2.3-.1.5.2.3.7 1.1 1.4 1.7.9.8 1.7 1.1 2 1.2.2.1.4.1.5-.1l.6-.7c.1-.2.3-.2.5-.1l1.4.7c.2.1.4.2.4.3.1.1.1.6-.1 1.1Z")
    val telegram = LineIcon("telegram", "m5.2 11.6 11.6-4.5c.5-.2 1 .1.8 1l-2 9.3c-.1.6-.5.8-1 .5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5.1c.3-.2-.1-.4-.4-.2l-6.9 4.4-3-.9c-.6-.2-.7-.6.1-.9Z")
    /** ui.tsx HdIcon: HD in a rounded frame. */
    val hd = LineIcon("hd", "M6,5h12a3.5,3.5 0 0 1 3.5,3.5v7a3.5,3.5 0 0 1 -3.5,3.5h-12a3.5,3.5 0 0 1 -3.5,-3.5v-7a3.5,3.5 0 0 1 3.5,-3.5Z", "M7 9.25v5.5M7 12h3.6M10.6 9.25v5.5M13.6 9.25v5.5h1.3a2.75 2.75 0 0 0 0-5.5Z")
    /** colour-popover.tsx StrokeIcon: a squiggle, drawn thin and thick at the ends of a size slider (on a 28 by 20 box). */
    val squiggle = LineIcon("squiggle", "M3.5 13.5C7 6.5 9.5 6.5 11.5 12.5S16 17 19 9.5 22.5 6 24.5 6.5")
    /** Parley's single tick and double tick, drawn for message status at 16 units. */
    val tick = LineIcon("tick", "M4 12.5l4.2 4.2L19 6")
    val ticks = LineIcon("ticks", "M1.5 12.5l4.2 4.2L16.5 6", "M11 16.2l.5.5L22.3 6")
}

/** Draws a line icon. `filled` fills its shapes too (a tab that is open). */
private val SOLID = setOf("play", "pause")

@Composable
fun Icon(icon: LineIcon, tint: Color, modifier: Modifier = Modifier, size: Dp = 22.dp, stroke: Float = 1.9f, filled: Boolean = false) {
    Canvas(modifier.size(size)) {
        val s = this.size.minDimension / 24f
        scale(s, s, pivot = Offset.Zero) {
            val st = Stroke(width = stroke, cap = StrokeCap.Round, join = StrokeJoin.Round)
            for (p in icon.paths) {
                // Play and pause are solid shapes: a line round them too would close the gap between the bars.
                if (icon.name in SOLID) { drawPath(p, tint, style = Fill); continue }
                if (filled) drawPath(p, tint, style = Fill)
                drawPath(p, tint, style = st)
            }
        }
    }
}
