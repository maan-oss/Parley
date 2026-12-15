package app.parley.android.ui.theme

import androidx.compose.ui.graphics.Color

/**
 * Parley Plus's app colours and whole looks (app/globals.css [data-plus-theme] and [data-plus-look], and lib/plus-custom.ts for
 * a colour of one's own), as overrides on the palette. Written from the website's CSS by a script, so the two read the same.
 */
object PlusColours {
    /** The colour being mixed right now ("c-rrggbb"): the whole app wears it while the knob moves, before it is kept. */
    val live = androidx.compose.runtime.mutableStateOf<String?>(null)

    val THEMES: Map<String, Pair<Map<String, Long>, Map<String, Long>>> = mapOf(
        "tide" to (mapOf("metalTop" to 0xFF3A8A92, "metalMid" to 0xFF22616A, "metalBottom" to 0xFF163F46, "metalText" to 0xFFEFFCFC, "bubbleOut" to 0xFF7FD3E4, "bubbleOutText" to 0xFF06222A) to mapOf("metalTop" to 0xFFF1FDFD, "metalMid" to 0xFFC7F0F4, "metalBottom" to 0xFF8FDBE3, "metalText" to 0xFF0B2F35, "bubbleOut" to 0xFF5BD2EC, "bubbleOutText" to 0xFF05161D)),
        "ember" to (mapOf("metalTop" to 0xFFB5532F, "metalMid" to 0xFF8A3A1F, "metalBottom" to 0xFF5E2412, "metalText" to 0xFFFFF4EE, "bubbleOut" to 0xFFF6B48C, "bubbleOutText" to 0xFF2E1307) to mapOf("metalTop" to 0xFFFFF4EC, "metalMid" to 0xFFF8CDB0, "metalBottom" to 0xFFE89A70, "metalText" to 0xFF3B1807, "bubbleOut" to 0xFFF6A87C, "bubbleOutText" to 0xFF2E1307)),
        "fern" to (mapOf("metalTop" to 0xFF5C7F45, "metalMid" to 0xFF41602F, "metalBottom" to 0xFF2B4220, "metalText" to 0xFFF5FAEF, "bubbleOut" to 0xFFBFDCAA, "bubbleOutText" to 0xFF17290E) to mapOf("metalTop" to 0xFFF3F9EC, "metalMid" to 0xFFD6E8C6, "metalBottom" to 0xFFA9CB97, "metalText" to 0xFF1E3016, "bubbleOut" to 0xFFB3D996, "bubbleOutText" to 0xFF17290E)),
        "dusk" to (mapOf("metalTop" to 0xFF6A57A6, "metalMid" to 0xFF4A3B7D, "metalBottom" to 0xFF32275A, "metalText" to 0xFFF5F2FF, "bubbleOut" to 0xFFCBBCF6, "bubbleOutText" to 0xFF1D1440) to mapOf("metalTop" to 0xFFF6F3FF, "metalMid" to 0xFFDDD3F8, "metalBottom" to 0xFFB8A7EA, "metalText" to 0xFF241A47, "bubbleOut" to 0xFFC6B4F6, "bubbleOutText" to 0xFF1D1440)),
        "rose" to (mapOf("metalTop" to 0xFFA4487A, "metalMid" to 0xFF76305A, "metalBottom" to 0xFF521F40, "metalText" to 0xFFFFF2F8, "bubbleOut" to 0xFFF7BCD8, "bubbleOutText" to 0xFF3A0F26) to mapOf("metalTop" to 0xFFFFF1F8, "metalMid" to 0xFFF8D0E4, "metalBottom" to 0xFFE9A6C8, "metalText" to 0xFF3A0F26, "bubbleOut" to 0xFFF7BCD8, "bubbleOutText" to 0xFF3A0F26)),
        "ocean" to (mapOf("metalTop" to 0xFF5E8AEA, "metalMid" to 0xFF2563EB, "metalBottom" to 0xFF0D47C5, "metalText" to 0xFFF8F9FC, "bubbleOut" to 0xFFACC2F1, "bubbleOutText" to 0xFF0A152E) to mapOf("metalTop" to 0xFFF1F3F8, "metalMid" to 0xFFC3D1EE, "metalBottom" to 0xFF87A4E3, "metalText" to 0xFF0D1A35, "bubbleOut" to 0xFF6F95E6, "bubbleOutText" to 0xFF070F22)),
        "navy" to (mapOf("metalTop" to 0xFF335AA1, "metalMid" to 0xFF22417A, "metalBottom" to 0xFF13274B, "metalText" to 0xFFF8F9FC, "bubbleOut" to 0xFFB7C8E6, "bubbleOutText" to 0xFF0A172E) to mapOf("metalTop" to 0xFFF2F4F8, "metalMid" to 0xFFCAD4E8, "metalBottom" to 0xFF96ACD4, "metalText" to 0xFF0D1B35, "bubbleOut" to 0xFF839FD3, "bubbleOutText" to 0xFF071022)),
        "lavender" to (mapOf("metalTop" to 0xFFB19FE7, "metalMid" to 0xFF8A6EE0, "metalBottom" to 0xFF5F38D9, "metalText" to 0xFFF9F8FC, "bubbleOut" to 0xFFC1B4E9, "bubbleOutText" to 0xFF130A2E) to mapOf("metalTop" to 0xFFF3F1F8, "metalMid" to 0xFFD0C7EA, "metalBottom" to 0xFFA391D9, "metalText" to 0xFF170D35, "bubbleOut" to 0xFF937DD9, "bubbleOutText" to 0xFF0E0722)),
        "emerald" to (mapOf("metalTop" to 0xFF1BB680, "metalMid" to 0xFF0F8A5F, "metalBottom" to 0xFF07553A, "metalText" to 0xFFF8FCFB, "bubbleOut" to 0xFFADF0D9, "bubbleOutText" to 0xFF0A2E22) to mapOf("metalTop" to 0xFFF1F8F6, "metalMid" to 0xFFC3EEDF, "metalBottom" to 0xFF88E2C2, "metalText" to 0xFF0D3527, "bubbleOut" to 0xFF71E4BC, "bubbleOutText" to 0xFF072218)),
        "olive" to (mapOf("metalTop" to 0xFF8E9A3B, "metalMid" to 0xFF6B7428, "metalBottom" to 0xFF424817, "metalText" to 0xFFFBFCF8, "bubbleOut" to 0xFFDEE3BA, "bubbleOutText" to 0xFF2A2E0A) to mapOf("metalTop" to 0xFFF7F7F2, "metalMid" to 0xFFE3E6CC, "metalBottom" to 0xFFCAD09A, "metalText" to 0xFF30350D, "bubbleOut" to 0xFFC5CE88, "bubbleOutText" to 0xFF1F2207)),
        "lemon" to (mapOf("metalTop" to 0xFFEFD459, "metalMid" to 0xFFF2CD1D, "metalBottom" to 0xFFCBA907, "metalText" to 0xFF342D09, "bubbleOut" to 0xFFF2E5AC, "bubbleOutText" to 0xFF2E280A) to mapOf("metalTop" to 0xFFF8F7F1, "metalMid" to 0xFFEEE7C3, "metalBottom" to 0xFFE4D486, "metalText" to 0xFF352E0D, "bubbleOut" to 0xFFE8D36E, "bubbleOutText" to 0xFF221D07)),
        "gold" to (mapOf("metalTop" to 0xFFE1B64C, "metalMid" to 0xFFD9A31C, "metalBottom" to 0xFFA67C11, "metalText" to 0xFF342809, "bubbleOut" to 0xFFEEDCAF, "bubbleOutText" to 0xFF2E240A) to mapOf("metalTop" to 0xFFF8F6F1, "metalMid" to 0xFFEDE2C4, "metalBottom" to 0xFFE0C78A, "metalText" to 0xFF352A0D, "bubbleOut" to 0xFFE2C274, "bubbleOutText" to 0xFF221A07)),
        "sand" to (mapOf("metalTop" to 0xFFDCCAB3, "metalMid" to 0xFFCDB08A, "metalBottom" to 0xFFBD935D, "metalText" to 0xFF342109, "bubbleOut" to 0xFFDFD1BE, "bubbleOutText" to 0xFF2E1E0A) to mapOf("metalTop" to 0xFFF7F5F3, "metalMid" to 0xFFE3DACE, "metalBottom" to 0xFFCBB89F, "metalText" to 0xFF35240D, "bubbleOut" to 0xFFC8AF8E, "bubbleOutText" to 0xFF221607)),
        "cocoa" to (mapOf("metalTop" to 0xFF9F6441, "metalMid" to 0xFF7A4A2E, "metalBottom" to 0xFF4F2F1C, "metalText" to 0xFFFCF9F8, "bubbleOut" to 0xFFE1CABC, "bubbleOutText" to 0xFF2E170A) to mapOf("metalTop" to 0xFFF7F4F2, "metalMid" to 0xFFE5D6CD, "metalBottom" to 0xFFCEAE9C, "metalText" to 0xFF351C0D, "bubbleOut" to 0xFFCBA28A, "bubbleOutText" to 0xFF221107)),
        "coral" to (mapOf("metalTop" to 0xFFEF9988, "metalMid" to 0xFFEF6A50, "metalBottom" to 0xFFEF3713, "metalText" to 0xFF341009, "bubbleOut" to 0xFFF1B7AC, "bubbleOutText" to 0xFF2E100A) to mapOf("metalTop" to 0xFFF8F2F1, "metalMid" to 0xFFEECAC3, "metalBottom" to 0xFFE39687, "metalText" to 0xFF35140D, "bubbleOut" to 0xFFE6836F, "bubbleOutText" to 0xFF220B07)),
        "crimson" to (mapOf("metalTop" to 0xFFD7626C, "metalMid" to 0xFFD22F3C, "metalBottom" to 0xFFA4202A, "metalText" to 0xFFFCF8F8, "bubbleOut" to 0xFFE9B4B8, "bubbleOutText" to 0xFF2E0A0D) to mapOf("metalTop" to 0xFFF8F2F2, "metalMid" to 0xFFEAC7CA, "metalBottom" to 0xFFD99197, "metalText" to 0xFF350D10, "bubbleOut" to 0xFFD97D84, "bubbleOutText" to 0xFF220709)),
        "wine" to (mapOf("metalTop" to 0xFFA52F55, "metalMid" to 0xFF7D1F3D, "metalBottom" to 0xFF4D1125, "metalText" to 0xFFFCF8F9, "bubbleOut" to 0xFFE7B6C6, "bubbleOutText" to 0xFF2E0A15) to mapOf("metalTop" to 0xFFF8F2F4, "metalMid" to 0xFFE9C9D3, "metalBottom" to 0xFFD694A9, "metalText" to 0xFF350D1A, "bubbleOut" to 0xFFD6809B, "bubbleOutText" to 0xFF220710)),
        "graphite" to (mapOf("metalTop" to 0xFF656C77, "metalMid" to 0xFF4B5059, "metalBottom" to 0xFF2F3238, "metalText" to 0xFFF8F9FC, "bubbleOut" to 0xFFCBCED2, "bubbleOutText" to 0xFF0A172E) to mapOf("metalTop" to 0xFFF4F5F5, "metalMid" to 0xFFD6D8DB, "metalBottom" to 0xFFB0B4BA, "metalText" to 0xFF0D1B35, "bubbleOut" to 0xFFA5A9B1, "bubbleOutText" to 0xFF071122)),
        "ink" to (mapOf("metalTop" to 0xFF4A4742, "metalMid" to 0xFF1F1D1A, "metalBottom" to 0xFF12110F, "metalText" to 0xFFF5F1E8, "bubbleOut" to 0xFF1F1D1A, "bubbleOutText" to 0xFFFBF8F2) to mapOf("metalTop" to 0xFFFFFCF5, "metalMid" to 0xFFECE6DA, "metalBottom" to 0xFFCDC6B7, "metalText" to 0xFF1F1D1A, "bubbleOut" to 0xFFF2EDE3, "bubbleOutText" to 0xFF1F1D1A)),
    )

    val LOOKS: Map<String, Pair<Map<String, Long>, Map<String, Long>>> = mapOf(
        "classic" to (mapOf("background" to 0xFFF5F1E8, "foreground" to 0xFF1F1D1A, "card" to 0xFFFBF8F2, "primary" to 0xFF1F1D1A, "onPrimary" to 0xFFF5F1E8, "muted" to 0xFFEBE5D6, "mutedForeground" to 0xFF6B655A, "border" to 0xFFDDD5C2, "glass" to 0xB2FBF8F2, "field" to 0xFFF9F6EF, "glassLine" to 0x1A1F1D1A, "glassShadow" to 0x381F1D1A, "chrome" to 0xFFFBF8F2, "surface" to 0xFFFBF8F2, "metalTop" to 0xFF4A4742, "metalMid" to 0xFF1F1D1A, "metalBottom" to 0xFF12110F, "metalText" to 0xFFF5F1E8, "bubbleIn" to 0xFFFFFFFF) to mapOf("background" to 0xFF141311, "foreground" to 0xFFF2EDE3, "card" to 0xFF1C1A17, "muted" to 0xFF262420, "mutedForeground" to 0xFFA59E91, "border" to 0xFF34312B, "glass" to 0xB8262420, "field" to 0xFF211F1C, "glassLine" to 0x17F2EDE3, "chrome" to 0xFF1F1D1A, "surface" to 0xFF23211D, "metalTop" to 0xFFFFFCF5, "metalMid" to 0xFFECE6DA, "metalBottom" to 0xFFCDC6B7, "metalText" to 0xFF1F1D1A, "bubbleIn" to 0xFF262420)),
        "dawn" to (mapOf("background" to 0xFFFFECE0, "foreground" to 0xFF281A12, "card" to 0xFFFFF5EF, "primary" to 0xFF281A12, "onPrimary" to 0xFFFFECE0, "muted" to 0xFFF9E0D1, "mutedForeground" to 0xFF765D4E, "border" to 0xFFECD1C1, "glass" to 0xFFFFF3EB, "field" to 0xFFFFF3EB, "glassLine" to 0x1A402718, "glassShadow" to 0x3846230C, "chrome" to 0xFFFFF5EF, "surface" to 0xFFFFF5EF, "bubbleIn" to 0xFFFFFCFA) to mapOf("background" to 0xFF180B05, "foreground" to 0xFFF5EAE4, "card" to 0xFF201209, "muted" to 0xFF2C1C13, "mutedForeground" to 0xFFB7A398, "border" to 0xFF3A2A20, "glass" to 0xFF23160E, "field" to 0xFF23160E, "glassLine" to 0x17F6E8E0, "chrome" to 0xFF25170E, "surface" to 0xFF291910, "bubbleIn" to 0xFF332218)),
        "tide" to (mapOf("background" to 0xFFDAF6FA, "foreground" to 0xFF0A2225, "card" to 0xFFECFBFD, "primary" to 0xFF0A2225, "onPrimary" to 0xFFDAF6FA, "muted" to 0xFFC9EDF1, "mutedForeground" to 0xFF436B6F, "border" to 0xFFB8DFE4, "glass" to 0xFFE7FAFC, "field" to 0xFFE7FAFC, "glassLine" to 0x1A02353A, "glassShadow" to 0x3800373E, "chrome" to 0xFFECFBFD, "surface" to 0xFFECFBFD, "bubbleIn" to 0xFFF8FFFF) to mapOf("background" to 0xFF001315, "foreground" to 0xFFE1F0F2, "card" to 0xFF021A1D, "muted" to 0xFF092528, "mutedForeground" to 0xFF91AEB1, "border" to 0xFF173336, "glass" to 0xFF061D20, "field" to 0xFF061D20, "glassLine" to 0x17DDEFF1, "chrome" to 0xFF051F22, "surface" to 0xFF052225, "bubbleIn" to 0xFF0D2B2F)),
        "ember" to (mapOf("background" to 0xFFFFE8E0, "foreground" to 0xFF2D1712, "card" to 0xFFFFF3EF, "primary" to 0xFF2D1712, "onPrimary" to 0xFFFFE8E0, "muted" to 0xFFFFDBD1, "mutedForeground" to 0xFF80584E, "border" to 0xFFF7CBC0, "glass" to 0xFFFFF0EB, "field" to 0xFFFFF0EB, "glassLine" to 0x1A482118, "glassShadow" to 0x3851180C, "chrome" to 0xFFFFF3EF, "surface" to 0xFFFFF3EF, "bubbleIn" to 0xFFFFFBFA) to mapOf("background" to 0xFF1C0805, "foreground" to 0xFFFAE8E4, "card" to 0xFF250F09, "muted" to 0xFF321813, "mutedForeground" to 0xFFBF9F97, "border" to 0xFF41261F, "glass" to 0xFF28130E, "field" to 0xFF28130E, "glassLine" to 0x17FBE6E0, "chrome" to 0xFF2A130E, "surface" to 0xFF2E1510, "bubbleIn" to 0xFF391E17)),
        "fern" to (mapOf("background" to 0xFFE7F5E3, "foreground" to 0xFF172114, "card" to 0xFFF3FAF1, "primary" to 0xFF172114, "onPrimary" to 0xFFE7F5E3, "muted" to 0xFFDAEBD4, "mutedForeground" to 0xFF576952, "border" to 0xFFCADEC4, "glass" to 0xFFF0F9ED, "field" to 0xFFF0F9ED, "glassLine" to 0x1A22331C, "glassShadow" to 0x381C3512, "chrome" to 0xFFF3FAF1, "surface" to 0xFFF3FAF1, "bubbleIn" to 0xFFFBFFFA) to mapOf("background" to 0xFF091206, "foreground" to 0xFFE8EFE6, "card" to 0xFF0F190C, "muted" to 0xFF192415, "mutedForeground" to 0xFF9FAD9A, "border" to 0xFF263222, "glass" to 0xFF131D10, "field" to 0xFF131D10, "glassLine" to 0x17E5EEE2, "chrome" to 0xFF131E10, "surface" to 0xFF162112, "bubbleIn" to 0xFF1E2A1A)),
        "dusk" to (mapOf("background" to 0xFFEEEDFF, "foreground" to 0xFF1D1C2C, "card" to 0xFFF7F6FF, "primary" to 0xFF1D1C2C, "onPrimary" to 0xFFEEEDFF, "muted" to 0xFFE3E2FF, "mutedForeground" to 0xFF615F7D, "border" to 0xFFD5D3F3, "glass" to 0xFFF5F4FF, "field" to 0xFFF5F4FF, "glassLine" to 0x1A2D2947, "glassShadow" to 0x382D2650, "chrome" to 0xFFF7F6FF, "surface" to 0xFFF7F6FF, "bubbleIn" to 0xFFFDFDFF) to mapOf("background" to 0xFF0E0D1C, "foreground" to 0xFFECEBF8, "card" to 0xFF151324, "muted" to 0xFF201E31, "mutedForeground" to 0xFFA6A5BC, "border" to 0xFF2D2B3F, "glass" to 0xFF191727, "field" to 0xFF191727, "glassLine" to 0x17EAE9F9, "chrome" to 0xFF1A1829, "surface" to 0xFF1C1B2D, "bubbleIn" to 0xFF252338)),
        "rose" to (mapOf("background" to 0xFFFFE8F2, "foreground" to 0xFF291820, "card" to 0xFFFFF4F9, "primary" to 0xFF291820, "onPrimary" to 0xFFFFE8F2, "muted" to 0xFFFBDBE8, "mutedForeground" to 0xFF785966, "border" to 0xFFEECCDA, "glass" to 0xFFFFF1F7, "field" to 0xFFFFF1F7, "glassLine" to 0x1A412330, "glassShadow" to 0x38471D31, "chrome" to 0xFFFFF4F9, "surface" to 0xFFFFF4F9, "bubbleIn" to 0xFFFFFCFE) to mapOf("background" to 0xFF190910, "foreground" to 0xFFF6E9EE, "card" to 0xFF211018, "muted" to 0xFF2D1A22, "mutedForeground" to 0xFFB9A0AA, "border" to 0xFF3B2730, "glass" to 0xFF24141B, "field" to 0xFF24141B, "glassLine" to 0x17F7E6EC, "chrome" to 0xFF26141C, "surface" to 0xFF2A171F, "bubbleIn" to 0xFF341F28)),
    )

    private fun Palette.with(values: Map<String, Long>): Palette {
        var p = this
        for ((k, v) in values) {
            val c = Color(v)
            p = when (k) {
                "background" -> p.copy(background = c); "foreground" -> p.copy(foreground = c); "card" -> p.copy(card = c)
                "surface" -> p.copy(surface = c); "muted" -> p.copy(muted = c); "mutedForeground" -> p.copy(mutedForeground = c)
                "border" -> p.copy(border = c); "primary" -> p.copy(primary = c); "onPrimary" -> p.copy(onPrimary = c)
                "glass" -> p.copy(glass = c); "field" -> p.copy(field = c); "glassLine" -> p.copy(glassLine = c); "glassShadow" -> p.copy(glassShadow = c)
                "metalTop" -> p.copy(metalTop = c); "metalMid" -> p.copy(metalMid = c); "metalBottom" -> p.copy(metalBottom = c); "metalText" -> p.copy(metalText = c)
                "chrome" -> p.copy(chrome = c); "bubbleOut" -> p.copy(bubbleOut = c); "bubbleOutText" -> p.copy(bubbleOutText = c); "bubbleIn" -> p.copy(bubbleIn = c)
                else -> p
            }
        }
        return p
    }

    private fun hsl(h: Int, s: Double, l: Double): Color = Color.hsl(h.toFloat(), (s.coerceIn(0.0, 100.0) / 100).toFloat(), (l.coerceIn(0.0, 100.0) / 100).toFloat())

    /** lib/plus-custom.ts: a colour of one's own ("c-rrggbb"), its metal and its sent bubbles from its hue, strength and lightness. */
    private fun custom(base: Palette, hex: String): Palette {
        val n = hex.toLongOrNull(16) ?: return base
        val r = ((n shr 16) and 255) / 255.0; val g = ((n shr 8) and 255) / 255.0; val b = (n and 255) / 255.0
        val max = maxOf(r, g, b); val min = minOf(r, g, b)
        val l0 = (max + min) / 2; val d = max - min
        val s0 = if (d == 0.0) 0.0 else d / (1 - Math.abs(2 * l0 - 1))
        var h0 = 0.0
        if (d != 0.0) h0 = when (max) { r -> ((g - b) / d) % 6; g -> (b - r) / d + 2; else -> (r - g) / d + 4 }
        val h = Math.round((h0 * 60 + 360) % 360).toInt()
        val s = Math.round(s0 * 100).toDouble(); val l = Math.round(l0 * 100).toDouble()
        val mid = l.coerceIn(22.0, 46.0)
        return if (!base.dark) base.copy(
            metalTop = hsl(h, s * 0.85, mid + 13), metalMid = hsl(h, s, mid), metalBottom = hsl(h, s, mid - 13), metalText = Color.White,
            bubbleOut = hsl(h, minOf(s, 80.0) * 0.8, 80.0), bubbleOutText = hsl(h, 60.0, 11.0),
        ) else base.copy(
            metalTop = hsl(h, minOf(s, 70.0) * 0.5, 96.0), metalMid = hsl(h, minOf(s, 75.0) * 0.65, 86.0), metalBottom = hsl(h, minOf(s, 80.0) * 0.7, 72.0), metalText = hsl(h, 55.0, 13.0),
            bubbleOut = hsl(h, minOf(s, 80.0) * 0.8, 66.0), bubbleOutText = hsl(h, 60.0, 8.0),
        )
    }

    /** The palette with the account's Plus look and app colour on it (applyPlusLook): the look first, then the colour. */
    fun apply(base: Palette, theme: String?, look: String?): Palette {
        var p = base
        LOOKS[look]?.let { (light, dark) -> p = p.with(if (base.dark) dark else light) }
        if (theme != null && theme.startsWith("c-") && theme.length == 8) return custom(p, theme.substring(2))
        THEMES[theme]?.let { (light, dark) -> p = p.with(if (base.dark) dark else light) }
        return p
    }
}
