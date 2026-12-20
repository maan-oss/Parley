package app.parley.android.ui.settings

import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.ui.unit.IntOffset
import androidx.compose.foundation.layout.heightIn
import androidx.compose.animation.Crossfade
import androidx.compose.animation.togetherWith
import androidx.compose.runtime.DisposableEffect
import androidx.compose.animation.fadeOut
import androidx.compose.animation.fadeIn
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.expandVertically
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.animateFloat
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import app.parley.android.ui.components.softShadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalPalette
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.PlusColours
import app.parley.android.ui.thread.BubbleFace
import app.parley.android.ui.thread.LocalBubbleStyle
import app.parley.android.ui.thread.PLUS_BUBBLES
import app.parley.android.ui.thread.Wallpapers
import app.parley.android.ui.thread.bubbleShapeOf
import app.parley.android.ui.thread.bubbleStyled
import app.parley.android.ui.thread.easedBubbles
import org.json.JSONArray
import org.json.JSONObject

/**
 * With Plus, each thing it gives in its own drawer (plus.tsx, plus-pages.tsx, plus-looks.tsx): the sticker sets, the app's
 * colour, the ringtones, the lists, the whole looks, the bubbles and the chat's header. A pick shows at once and is saved to
 * the account, so the website and the account's other devices take it too.
 */
/** Whether this account has Parley Plus: the account's Plus switched on and its status saying so (usePlusPlace.has). */
fun hasPlus(): Boolean = runCatching {
    val e = app.parley.android.ParleyApp.instance.repo.engine
    e.single("plusOn") == "true" && org.json.JSONObject(e.single("plus")).optBoolean("plus")
}.getOrDefault(false)

object PlusDrawers {
    /** Opens the drawer for one of Plus's benefits; false when it has none of its own (pins, moving pictures). */
    fun open(key: String): Boolean {
        when (key) {
            "stickers" -> Sheets.show(t("settings.plus.row.stickers")) { _ -> StickersBody() }
            "colours" -> { mixerOpen.value = false; Sheets.show(t("settings.section.plusColour")) { _ -> ColoursBody() } }
            "ringtones" -> Sheets.show(t("settings.ringtone.title")) { close -> RingtonesBody(close) }
            "lists" -> Sheets.show(null) { close -> FoldersBody(close) }
            "looks" -> Sheets.show(t("settings.plus.row.looks")) { _ -> LooksBody() }
            // "Use premium chat themes": the chat themes themselves, for every chat.
            "wallpapers" -> app.parley.android.ui.thread.Wallpapers.open()
            "bubbles" -> Sheets.show(t("settings.plus.row.bubbles")) { _ -> BubblesBody() }
            "portrait" -> Sheets.show(t("settings.plus.chatStyle")) { _ -> HeaderBody() }
            else -> return false
        }
        return true
    }

    private fun save(patch: JSONObject) = ParleyApp.instance.repo.changeSettings(patch)

    // ----- Stickers -----

    private val SETS = listOf("ziggy" to "Ziggy", "bao" to "Bao", "kiko" to "Kiko")

    @Composable
    private fun StickersBody() {
        val c = P.colors
        var at by remember { mutableStateOf("ziggy") }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            // The three sets as tabs, a chip gliding under the one chosen.
            BoxWithConstraints(Modifier.fillMaxWidth().glass(c, CircleShape).padding(4.dp)) {
                val w = (maxWidth - 8.dp) / 3
                val x = animateDpAsState((w + 4.dp) * SETS.indexOfFirst { it.first == at }, spring(dampingRatio = 0.8f, stiffness = 500f), label = "chip")
                Box(Modifier.offset { IntOffset(x.value.roundToPx(), 0) }.width(w).height(40.dp).softShadow(CircleShape, Shadow(radius = 8.dp, spread = (-3).dp, color = Color.Black.copy(alpha = 0.3f), offset = DpOffset(0.dp, 2.dp))).clip(CircleShape).background(c.surface))
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    SETS.forEach { (id, title) ->
                        Row(Modifier.width(w).height(40.dp).clip(CircleShape).press(scaleTo = 0.96f) { at = id }, horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
                            SiteArt("/stickers/still/${if (id == "ziggy") "plus-hi" else "plus-$id-hi"}.webp?r=17", Modifier.size(24.dp))
                            Txt(title, P.type.subhead.copy(fontSize = 14.sp), color = if (id == at) c.foreground else c.mutedForeground, weight = FontWeight.Medium)
                        }
                    }
                }
            }
            Crossfade(at, animationSpec = tween(300), label = "set") { set ->
                val ids = app.parley.android.ui.thread.Stickers.packs.firstOrNull { it.id == set }?.ids.orEmpty()
                Column(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(26.dp)).background(setWash(set)).padding(10.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    ids.chunked(4).forEach { row ->
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            row.forEach { id -> SiteArt("/stickers/still/$id.webp?r=17", Modifier.weight(1f).aspectRatio(1f).padding(4.dp)) }
                        }
                    }
                }
            }
        }
    }

    private fun setWash(set: String): Brush = when (set) {
        "bao" -> Brush.linearGradient(listOf(Color(0xFFFFE9D6), Color(0xFFFFC9A3), Color(0xFFF3A273)))
        "kiko" -> Brush.linearGradient(listOf(Color(0xFFE7F2FF), Color(0xFFC9E2F0), Color(0xFF9FC6C8)))
        else -> Brush.linearGradient(listOf(Color(0xFFEFE4FF), Color(0xFFD9C6FF), Color(0xFFB9A2F5)))
    }

    // ----- App colour -----

    private val DOTS = listOf(
        "ink" to 0xFF2B2925, "ocean" to 0xFF2563EB, "navy" to 0xFF22417A, "dusk" to 0xFF5A49A0, "lavender" to 0xFF8A6EE0, "tide" to 0xFF2A7A84,
        "emerald" to 0xFF0F8A5F, "fern" to 0xFF4D7337, "olive" to 0xFF6B7428, "lemon" to 0xFFF2CD1D, "gold" to 0xFFD9A31C, "sand" to 0xFFCDB08A,
        "cocoa" to 0xFF7A4A2E, "ember" to 0xFFB04A26, "coral" to 0xFFEF6A50, "crimson" to 0xFFD22F3C, "wine" to 0xFF7D1F3D, "rose" to 0xFFA43D78, "graphite" to 0xFF4B5059,
    )

    private val mixerOpen = mutableStateOf(false)

    @Composable
    private fun ColoursBody() {
        val c = P.colors
        val settings by ParleyApp.instance.repo.settings.collectAsStateWithLifecycle()
        var chosen by remember { mutableStateOf(settings.optString("plusTheme").ifEmpty { "ink" }) }
        // Kept outside the drawer's content, so a colour picked from the row (which recolours the whole app) never folds the
        // mixer away under the finger: it stays open until Done or a second tap on the pipette.
        var mixing by mixerOpen
        // The colour under the finger in the mixer, shown at once on its own circle (the app takes it as the finger lifts).
        var liveHex by remember { mutableStateOf<String?>(null) }
        val custom = chosen.takeIf { it.startsWith("c-") && it.length == 8 }
        DisposableEffect(Unit) { onDispose { PlusColours.live.value = null } }
        val tiles: List<String?> = DOTS.map { it.first } + listOf(null)
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            tiles.chunked(4).forEach { row ->
                Row(Modifier.widthIn(max = 360.dp).fillMaxWidth().padding(bottom = 14.dp), horizontalArrangement = Arrangement.SpaceEvenly) {
                    row.forEach { id ->
                        val on = if (id == null) custom != null else id == chosen
                        val ring by animateFloatAsState(if (on) 1f else 0f, tween(200), label = "ring")
                        val label = if (id == null) t("thread.wallpaper.customColour") else t("settings.plus.colour.$id")
                        Box(
                            Modifier.size(68.dp).semantics { contentDescription = label }.press(scaleTo = 0.94f) {
                                if (id == null) mixing = !mixing
                                else if (id != chosen) { chosen = id; liveHex = null; app.parley.android.ui.theme.ThemeReveal.run { PlusColours.live.value = null; save(JSONObject().put("plusTheme", id)) } }
                            },
                            contentAlignment = Alignment.Center,
                        ) {
                            Box(Modifier.size(68.dp).graphicsLayer { alpha = ring }.border(2.5.dp, c.foreground, CircleShape))
                            if (id == null) {
                                // A colour of one's own: the rainbow until one is mixed, then that colour's metal with the pipette on it.
                                val turn by animateFloatAsState(if (mixing) -24f else 0f, spring(dampingRatio = 0.55f, stiffness = 420f), label = "pipette")
                                val grow by animateFloatAsState(if (mixing) 1.1f else 1f, spring(dampingRatio = 0.55f, stiffness = 420f), label = "pipetteSize")
                                val rainbow = listOf(0xFFE8615A, 0xFFE8B35A, 0xFF8CCF6A, 0xFF4FC2C9, 0xFF6B7CF0, 0xFFC66BE0, 0xFFE8615A).map { Color(it) }
                                // Its own colour drawn straight from the hex (not the app's metal, which only changes after the
                                // reveal), so the circle is always exactly the colour picked, the moment it is picked.
                                val own = (liveHex ?: custom?.let { "#" + it.substring(2) })?.let { Color(android.graphics.Color.parseColor(it)) }
                                val ownShown by androidx.compose.animation.animateColorAsState(own ?: Color.Transparent, tween(120), label = "own")
                                Box(
                                    Modifier.size(56.dp).clip(CircleShape)
                                        .then(
                                            if (own != null) Modifier.background(ownShown).background(Brush.verticalGradient(0f to Color.White.copy(alpha = 0.22f), 0.35f to Color.Transparent, 0.7f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.2f)))
                                            else Modifier.background(Brush.sweepGradient(rainbow)),
                                        ),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    val ink = if (own == null || own.luminance() < 0.55f) Color.White else Color(0xFF1A1A1A)
                                    Icon(Lucide.pipette, ink, size = 20.dp, modifier = Modifier.graphicsLayer { rotationZ = turn; scaleX = grow; scaleY = grow })
                                }
                            } else {
                                val hex = DOTS.first { it.first == id }.second
                                Box(
                                    Modifier.size(56.dp).clip(CircleShape).background(Color(hex))
                                        .background(Brush.verticalGradient(0f to Color.White.copy(alpha = 0.22f), 0.35f to Color.Transparent, 0.7f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.2f))),
                                )
                            }
                        }
                    }
                    repeat(4 - row.size) { Spacer(Modifier.size(68.dp)) }
                }
            }
            // The mixer folds open under the colours from the pipette, and folds away with Done or a second tap on it.
            AnimatedVisibility(mixing, enter = expandVertically(spring(dampingRatio = 0.9f, stiffness = 380f)) + fadeIn(tween(220)), exit = shrinkVertically(tween(260)) + fadeOut(tween(160))) {
                Box(Modifier.widthIn(max = 420.dp).fillMaxWidth().padding(top = 10.dp, bottom = 6.dp)) {
                    Wallpapers.ColourMixer(
                        start = custom?.let { "#" + it.substring(2) } ?: "#3a7bd5",
                        // The colour shows in the mixer as the finger moves; the whole app takes it once, as the finger lifts
                        // (recolouring every screen at each move of the finger is what froze the app).
                        onLive = { liveHex = it },
                        onCommit = { hex ->
                            liveHex = hex
                            val id = "c-" + hex.removePrefix("#").lowercase()
                            if (id != chosen) {
                                chosen = id
                                app.parley.android.ui.theme.ThemeReveal.run { PlusColours.live.value = null; save(JSONObject().put("plusTheme", id)) }
                            }
                        },
                        onDone = { mixing = false },
                    )
                }
            }
        }
    }

    // ----- Ringtones -----

    @Composable
    private fun RingtonesBody(close: () -> Unit) {
        val settings by ParleyApp.instance.repo.settings.collectAsStateWithLifecycle()
        val ring = settings.optString("ringtone", "classic").takeIf { app.parley.android.calls.Rings.isChoice(it) } ?: "classic"
        RingtoneWall(ring, plus = true, onLocked = {}, reopen = { open("ringtones") }) { v -> save(JSONObject().put("ringtone", v)) }
    }

    // ----- Lists -----

    @Composable
    private fun FoldersBody(close: () -> Unit) {
        val c = P.colors
        val folders by produceState(JSONArray(), app.parley.android.ui.chats.FolderEditor.saved) { value = runCatching { JSONArray(ParleyApp.instance.repo.engine.ownList("folders")) }.getOrDefault(JSONArray()) }
        // What each folder sets for its chats, under its name (plus-pages.tsx FoldersSheet summary).
        val summary = { f: JSONObject ->
            listOfNotNull(
                f.optString("wallpaper").takeIf { it.isNotEmpty() }?.let { app.parley.android.ui.thread.Wallpapers.name(it) },
                f.optString("tone").takeIf { it.isNotEmpty() }?.let { if (it == "silent") t("info.notify.silent") else t("settings.tone.$it") },
                f.optString("ringtone").takeIf { it.isNotEmpty() }?.let { ringtoneName(it) },
            ).joinToString(", ")
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                PerkArt("lists")
                Txt(t("settings.plus.title"), P.type.footnote.copy(fontSize = 13.5.sp), color = if (c.dark) c.metalTop else c.metalMid, weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 8.dp))
                Txt(t("settings.plus.row.lists"), P.type.title.copy(fontSize = 24.sp, lineHeight = 29.sp), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.padding(top = 4.dp))
                Txt(t("settings.plus.perkText.lists"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 8.dp).widthIn(max = 340.dp))
            }
            if (folders.length() > 0) Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                for (i in 0 until folders.length()) {
                    val f = folders.getJSONObject(i)
                    Row(
                        Modifier.fillMaxWidth().heightIn(min = 58.dp).press(scaleTo = 0.99f) {
                            val ids = f.optJSONArray("chatIds")?.let { a -> (0 until a.length()).map { a.optString(it) }.toSet() }.orEmpty()
                            app.parley.android.ui.chats.FolderEditor.open(f.optString("id"), f.optString("name"), ids, f.optJSONObject("rules"), over = true)
                        }.padding(horizontal = 16.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Icon(Lucide.folders, c.foreground, size = 20.dp, stroke = 1.8f)
                        Column(Modifier.weight(1f)) {
                            Txt(f.optString("name"), P.type.bodyMedium.copy(fontSize = 15.5.sp), maxLines = 1)
                            summary(f).takeIf { it.isNotEmpty() }?.let { Txt(it, P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground, maxLines = 1) }
                        }
                        Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.6f), size = 17.dp)
                    }
                    if (i < folders.length() - 1) Box(Modifier.padding(start = 48.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                }
            }
            Button(t("chats.folders.new"), Modifier.fillMaxWidth(), kind = ButtonKind.Glass, icon = Lucide.plus) {
                app.parley.android.ui.chats.FolderEditor.open(null, "", emptySet(), null, over = true)
            }
        }
    }

    // ----- Whole looks (plus-looks.tsx) -----

    private class Look(val id: String, val name: String, val colour: String, val wallpaper: String, val icon: String, val ringtone: String)

    private val LOOKS = listOf(
        Look("classic", "settings.plus.chatStyle.classic", "ink", "default", "default", "classic"),
        Look("dawn", "settings.plus.wallpaper.dawn", "coral", "plus-dawn", "sunset", "murmur"),
        Look("tide", "settings.plus.colour.tide", "tide", "plus-lagoon", "tide", "harbour"),
        Look("ember", "settings.plus.colour.ember", "ember", "plus-ember", "ember", "lantern"),
        Look("fern", "settings.plus.colour.fern", "fern", "plus-moss", "fern", "marimba"),
        Look("dusk", "settings.plus.colour.dusk", "dusk", "plus-nocturne", "dusk", "orbit"),
        Look("rose", "settings.plus.colour.rose", "rose", "plus-blossom", "rose", "carnival"),
    )

    @Composable
    private fun LooksBody() {
        val c = P.colors
        val settings by ParleyApp.instance.repo.settings.collectAsStateWithLifecycle()
        var current by remember { mutableStateOf(settings.optString("plusLook").ifEmpty { "classic" }) }
        // Each look as a phone big enough to read (about half the screen wide, the next one peeking in), the drawer no taller
        // than one row of them: the look is judged by its colours, so they're shown at a size where the colours can be seen.
        val cardW = (androidx.compose.ui.platform.LocalConfiguration.current.screenWidthDp * 0.5f).coerceIn(150f, 230f).dp
        Column(Modifier.fillMaxWidth().padding(bottom = 24.dp)) {
            Txt(t("settings.plus.looksNote"), P.type.subhead, color = c.mutedForeground, modifier = Modifier.padding(start = 20.dp, end = 20.dp, bottom = 12.dp))
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(start = 16.dp, end = 16.dp, top = 6.dp, bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                LOOKS.forEach { look ->
                    val on = look.id == current
                    // No shrink while it's held: scaling the little phone made its ring and hairlines shimmer and jump.
                    Column(Modifier.width(cardW).press(scaleTo = 1f) {
                        if (on) return@press
                        current = look.id
                        // A ringtone someone picked themselves stays; Parley's own, or one a look set, goes with the look.
                        val ring = settings.optString("ringtone", "classic")
                        val lookRing = ring == "classic" || LOOKS.any { it.ringtone == ring }
                        app.parley.android.ui.theme.ThemeReveal.run {
                            save(JSONObject().put("plusLook", if (look.id == "classic") "" else look.id).put("plusTheme", look.colour).put("appIcon", look.icon)
                                .put("wallpaperDefault", look.wallpaper).put("bubbleDefault", "plain").apply { if (lookRing) put("ringtone", look.ringtone) })
                        }
                    }) {
                        LookScreen(look, on)
                        Txt(t(look.name), P.type.bodyMedium.copy(fontSize = 14.5.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.padding(start = 6.dp, top = 10.dp))
                        Row(Modifier.padding(start = 6.dp, top = 2.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Icon(Lucide.music2, c.mutedForeground, size = 12.dp, stroke = 2f)
                            Txt(t("settings.ringtone.${look.ringtone}"), P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground, maxLines = 1)
                        }
                    }
                }
            }
        }
    }

    /** One look on a small phone, drawn in the look itself, whatever the page around it wears. */
    @Composable
    private fun LookScreen(look: Look, on: Boolean) {
        val base = if (P.colors.dark) app.parley.android.ui.theme.Dark else app.parley.android.ui.theme.Light
        val palette = remember(look.id, base) { PlusColours.apply(base, look.colour, if (look.id == "classic") null else look.id) }
        val outer = P.colors
        val ring by animateFloatAsState(if (on) 1f else 0f, tween(200), label = "lookRing")
        CompositionLocalProvider(LocalPalette provides palette) {
            val c = P.colors
            val shape = RoundedCornerShape(28.dp)
            Column(
                Modifier.fillMaxWidth().aspectRatio(0.52f)
                    .softShadow(shape, Shadow(radius = 28.dp, spread = (-20).dp, color = Color.Black.copy(alpha = 0.5f), offset = DpOffset(0.dp, 14.dp)))
                    .choiceRing(ring, 28.dp, outer.foreground, outer.border)
                    .clip(shape).background(c.background),
            ) {
                Row(Modifier.fillMaxWidth().background(c.chrome).padding(start = 12.dp, end = 12.dp, top = 14.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SiteArt(if (look.icon == "default") "/icon-192.png" else "/plus-icons/${look.icon}-192.png", Modifier.size(28.dp).clip(RoundedCornerShape(8.dp)))
                    Column {
                        Txt(PREVIEW_NAME, P.type.caption.copy(fontSize = 11.sp, lineHeight = 13.sp), color = c.foreground, weight = FontWeight.SemiBold, maxLines = 1)
                        Txt(t("common.presence.online"), P.type.caption.copy(fontSize = 9.sp, lineHeight = 11.sp), color = c.mutedForeground, maxLines = 1)
                    }
                }
                Box(Modifier.weight(1f).fillMaxWidth()) {
                    Wallpapers.Layer(look.wallpaper, maxSide = 640)
                    Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(10.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        PREVIEW_LINES.forEach { (mine, key) ->
                            Box(Modifier.fillMaxWidth(), contentAlignment = if (mine) Alignment.CenterEnd else Alignment.CenterStart) {
                                Box(
                                    Modifier.fillMaxWidth(0.86f).wrapContentWidth(if (mine) Alignment.End else Alignment.Start)
                                        .clip(if (mine) RoundedCornerShape(10.dp, 3.dp, 10.dp, 10.dp) else RoundedCornerShape(3.dp, 10.dp, 10.dp, 10.dp))
                                        .then(if (mine) Modifier.background(Brush.linearGradient(listOf(c.metalTop, c.metalMid))) else Modifier.background(c.bubbleIn))
                                        .padding(horizontal = 8.dp, vertical = 5.dp),
                                ) { Txt(plainLine(t(key)), P.type.caption.copy(fontSize = 9.5.sp, lineHeight = 12.sp), color = if (mine) c.metalText else c.foreground, maxLines = 2) }
                            }
                        }
                    }
                }
                Row(Modifier.fillMaxWidth().background(c.chrome).padding(10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Box(Modifier.weight(1f).height(28.dp).clip(CircleShape).background(c.field).border(1.dp, c.border, CircleShape).padding(horizontal = 10.dp), contentAlignment = Alignment.CenterStart) {
                        Txt(t("thread.composer.placeholder"), P.type.caption.copy(fontSize = 9.5.sp, lineHeight = 12.sp), color = c.mutedForeground, maxLines = 1)
                    }
                    Box(Modifier.size(28.dp).metal(c, CircleShape, lifted = false), contentAlignment = Alignment.Center) { Icon(Lucide.mic, c.metalText, size = 12.dp, stroke = 2.2f) }
                }
            }
        }
    }

    // ----- Bubbles -----

    @Composable
    private fun BubblesBody() {
        val c = P.colors
        val settings by ParleyApp.instance.repo.settings.collectAsStateWithLifecycle()
        val saved = settings.optString("bubbleDefault", "plain")
        var choice by remember { mutableStateOf(saved) }
        val shape = bubbleShapeOf(choice)
        val colour = choice.substringAfter('@', "").takeIf { it.isNotEmpty() }
        val wallDefault = settings.optString("wallpaperDefault")
        val wall = if (wallDefault.startsWith("plus-")) wallDefault else "plus-dawn"
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            // The chat in the style chosen, as it will look. One style eases into the next: corners, colours and shadows move
            // together (BubbleFace, easedBubbles).
            Box(Modifier.fillMaxWidth().height(176.dp).clip(RoundedCornerShape(26.dp))) {
                Wallpapers.Layer(wall, maxSide = 900)
                StyledChat(shape, colour, big = true, Modifier.align(Alignment.Center).padding(horizontal = 16.dp))
            }
            PLUS_BUBBLES.chunked(3).forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    row.forEach { id ->
                        val on = shape == id
                        val ring by androidx.compose.animation.animateColorAsState(if (on) c.metalMid else c.metalMid.copy(alpha = 0f), tween(260), label = "bubbleRing")
                        val wash by androidx.compose.animation.animateColorAsState(if (on) c.foreground.copy(alpha = 0.05f) else c.foreground.copy(alpha = 0f), tween(260), label = "bubbleWash")
                        Column(
                            Modifier.weight(1f).clip(RoundedCornerShape(20.dp))
                                .background(wash).border(2.dp, ring, RoundedCornerShape(20.dp))
                                .press(scaleTo = 0.97f) {
                                    val next = if (id == "plain" && saved == "auto") "auto" else if (colour != null) "$id@$colour" else id
                                    choice = next
                                    save(JSONObject().put("bubbleDefault", next))
                                }.padding(start = 6.dp, end = 6.dp, top = 6.dp, bottom = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Box(Modifier.fillMaxWidth().height(60.dp).clip(RoundedCornerShape(14.dp))) {
                                Wallpapers.Layer(wall, maxSide = 900)
                                StyledChat(id, colour, big = false, Modifier.align(Alignment.Center).padding(horizontal = 8.dp))
                            }
                            Txt(t("thread.wallpaper.bubble.$id"), P.type.subhead.copy(fontSize = 13.5.sp), color = if (on) c.foreground else c.foreground.copy(alpha = 0.7f), weight = if (on) FontWeight.SemiBold else FontWeight.Medium)
                        }
                    }
                }
            }
        }
    }

    /** BubbleChat: one bubble each way, in a style, as a chat draws them. */
    @Composable
    internal fun StyledChat(style: String, colour: String?, big: Boolean, modifier: Modifier) {
        val base = P.colors
        val palette = remember(base, style, colour) {
            val coloured = if (colour != null && colour.matches(Regex("#[0-9a-fA-F]{6}"))) {
                val cc = Color(android.graphics.Color.parseColor(colour))
                base.copy(bubbleOut = cc, bubbleOutText = if (cc.red * 0.299f + cc.green * 0.587f + cc.blue * 0.114f > 0.6f) Color(0xFF1D1B18) else Color.White)
            } else base
            bubbleStyled(coloured, style)
        }
        // Big ones ease from style to style (the small swatches are each one style and never change).
        CompositionLocalProvider(LocalPalette provides if (big) easedBubbles(palette, style) else palette, LocalBubbleStyle provides style, app.parley.android.ui.thread.LocalSoftBubbleShadow provides false) {
            val c = P.colors
            Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(if (big) 8.dp else 5.dp)) {
                if (big) {
                    // plus-deck.tsx BubbleChat: the words, and the time at the end of their last line.
                    val words = P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp)
                    val small = P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 16.sp)
                    // Each bubble as wide as its words need, at most 88% of the card (plus-deck.tsx max-w-[88%]).
                    Box(Modifier.fillMaxWidth(0.88f).align(Alignment.Start)) {
                        BubbleFace(false, true, Modifier) {
                            PreviewWords(t("settings.appearance.previewIn").replace(Regex("\\p{So}"), "").trim(), Fmt.clock(nineFortyOne()), words, small, c.foreground, c.mutedForeground, Modifier.padding(start = 14.dp, end = 12.dp, top = 8.dp, bottom = 7.dp))
                        }
                    }
                    Box(Modifier.fillMaxWidth(0.88f).align(Alignment.End), contentAlignment = Alignment.CenterEnd) {
                        BubbleFace(true, true, Modifier) {
                            PreviewWords(t("settings.appearance.previewOut").replace(Regex("\\p{So}"), "").trim(), Fmt.clock(nineFortyOne() + 60_000), words, small, c.bubbleOutText, c.bubbleOutText.copy(alpha = 0.65f), Modifier.padding(start = 14.dp, end = 12.dp, top = 8.dp, bottom = 7.dp))
                        }
                    }
                } else {
                    // The swatch's own two short lines, so each style is seen with words in it.
                    val tiny = P.type.caption.copy(fontSize = 9.5.sp, lineHeight = 11.sp)
                    BubbleFace(false, true, Modifier.align(Alignment.Start)) { Txt(plainLine(t("settings.plus.previewIn")), tiny, color = c.foreground, maxLines = 1, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)) }
                    BubbleFace(true, true, Modifier.align(Alignment.End)) { Txt(plainLine(t("settings.plus.previewOut")), tiny, color = c.bubbleOutText, maxLines = 1, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)) }
                }
            }
        }
    }

    private fun nineFortyOne(): Long = java.util.Calendar.getInstance().apply { set(java.util.Calendar.HOUR_OF_DAY, 9); set(java.util.Calendar.MINUTE, 41) }.timeInMillis

    // ----- The chat's header -----

    @Composable
    private fun HeaderBody() {
        val c = P.colors
        val settings by ParleyApp.instance.repo.settings.collectAsStateWithLifecycle()
        var style by remember { mutableStateOf(if (settings.optString("chatStyle") == "portrait") "portrait" else "classic") }
        val icon = settings.optString("appIcon").let { if (it.isEmpty() || it == "default") "/icon-192.png" else "/plus-icons/$it-192.png" }
        Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 24.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            listOf("classic", "portrait").forEach { id ->
                val on = style == id
                val ring by animateFloatAsState(if (on) 1f else 0f, tween(200), label = "styleRing")
                Column(Modifier.weight(1f).press(scaleTo = 0.97f) { if (style != id) { style = id; save(JSONObject().put("chatStyle", id)) } }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    val shape = RoundedCornerShape(24.dp)
                    Box(
                        Modifier.fillMaxWidth().height(208.dp)
                            .softShadow(shape, Shadow(radius = 28.dp, spread = (-18).dp, color = Color.Black.copy(alpha = 0.45f), offset = DpOffset(0.dp, 14.dp)))
                            .choiceRing(ring, 24.dp, c.foreground, c.border)
                            .clip(shape),
                    ) {
                        Wallpapers.Layer("plus-lagoon", maxSide = 900)
                        if (id == "classic") MiniClassic(icon) else MiniPortrait(icon, play = on)
                        Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(start = 10.dp, end = 10.dp, bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Box(Modifier.fillMaxWidth(0.88f).wrapContentWidth(Alignment.Start).clip(RoundedCornerShape(3.dp, 12.dp, 12.dp, 12.dp)).background(Color.White.copy(alpha = 0.92f)).padding(horizontal = 9.dp, vertical = 5.dp)) {
                                Txt(plainLine(t("settings.appearance.previewIn")), P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 13.sp), color = Color(0xFF1F1D1A), maxLines = 2)
                            }
                            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterEnd) {
                                Box(Modifier.fillMaxWidth(0.88f).wrapContentWidth(Alignment.End).clip(RoundedCornerShape(12.dp, 3.dp, 12.dp, 12.dp)).background(c.bubbleOut).padding(horizontal = 9.dp, vertical = 5.dp)) {
                                    Txt(plainLine(t("settings.appearance.previewOut")), P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 13.sp), color = c.bubbleOutText, maxLines = 2)
                                }
                            }
                        }
                    }
                    val ink by androidx.compose.animation.animateColorAsState(if (on) c.foreground else c.mutedForeground, tween(200), label = "styleInk")
                    Txt(t(if (id == "classic") "settings.plus.chatStyle.classic" else "settings.plus.chatStyle.portrait"), P.type.subhead.copy(fontSize = 14.sp), color = ink, weight = if (on) FontWeight.SemiBold else FontWeight.Medium)
                }
            }
        }
    }

    @Composable
    private fun MiniClassic(icon: String) {
        val c = P.colors
        Row(Modifier.fillMaxWidth().height(46.dp).background(c.surface.copy(alpha = 0.92f)).padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Icon(Lucide.arrowLeft, c.foreground, size = 14.dp, stroke = 2.2f)
            SiteArt(icon, Modifier.size(26.dp).clip(CircleShape))
            Column(Modifier.weight(1f)) {
                Txt(t("settings.plus.iconDefault"), P.type.caption.copy(fontSize = 12.sp, lineHeight = 13.sp), weight = FontWeight.SemiBold, maxLines = 1)
                Txt(t("common.presence.online"), P.type.caption.copy(fontSize = 9.5.sp, lineHeight = 11.sp), color = c.liveInk, weight = FontWeight.Medium, maxLines = 1)
            }
            Icon(app.parley.android.ui.icons.Glyphs.video, c.foreground, size = 14.dp, stroke = 1.8f)
            Icon(app.parley.android.ui.icons.Glyphs.phone, c.foreground, size = 13.dp, stroke = 1.8f)
        }
    }

    @Composable
    private fun MiniPortrait(icon: String, play: Boolean) {
        val c = P.colors
        val key = Modifier.size(24.dp).clip(CircleShape).background(c.field)
        // The call key opens into its two calls and folds back, again and again, while the drawer shows it (mini-call-pill).
        val still = app.parley.android.ui.theme.LocalReduceMotion.current
        val loop = androidx.compose.animation.core.rememberInfiniteTransition(label = "miniCall")
        val clock by loop.animateFloat(0f, 1f, androidx.compose.animation.core.infiniteRepeatable(tween(3200, easing = androidx.compose.animation.core.LinearEasing)), label = "miniClock")
        val ease = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)
        fun between(t: Float, a: Float, b: Float) = ease.transform(((t - a) / (b - a)).coerceIn(0f, 1f))
        val t = if (play && !still) clock else 0f
        val open = when { t < 0.22f -> 0f; t < 0.36f -> between(t, 0.22f, 0.36f); t < 0.72f -> 1f; t < 0.88f -> 1f - between(t, 0.72f, 0.88f); else -> 0f }
        val video = when { t < 0.26f -> 0f; t < 0.40f -> between(t, 0.26f, 0.40f); t < 0.70f -> 1f; t < 0.80f -> 1f - between(t, 0.70f, 0.80f); else -> 0f }
        Box(Modifier.fillMaxWidth().padding(8.dp)) {
            Box(key.align(Alignment.TopStart), contentAlignment = Alignment.Center) { Icon(Lucide.arrowLeft, c.foreground, size = 12.dp, stroke = 2.2f) }
            // In the small preview the picture and the name sit a little left of the middle, clear of the call key as it opens.
            Column(Modifier.align(Alignment.TopCenter).offset(x = (-10).dp), horizontalAlignment = Alignment.CenterHorizontally) {
                SiteArt(icon, Modifier.size(44.dp).clip(CircleShape))
                Column(Modifier.padding(top = 6.dp).clip(RoundedCornerShape(10.dp)).background(c.field).padding(horizontal = 8.dp, vertical = 3.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Txt(t("settings.plus.iconDefault"), P.type.caption.copy(fontSize = 11.sp, lineHeight = 12.sp), weight = FontWeight.SemiBold)
                }
            }
            Row(Modifier.align(Alignment.TopEnd), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                // The key's own box grows with its pill (a pill drawn past a box of 24 was cut back to 24, so it never showed).
                Box(Modifier.width(24.dp).height(24.dp + 26.dp * open)) {
                    Box(Modifier.fillMaxSize().clip(RoundedCornerShape(12.dp)).background(c.field))
                    Box(Modifier.size(24.dp), contentAlignment = Alignment.Center) { Icon(app.parley.android.ui.icons.Glyphs.phone, c.foreground, size = 11.dp, stroke = 1.8f) }
                    Box(
                        Modifier.offset(y = 26.dp).size(24.dp).graphicsLayer { alpha = video; translationY = -6.dp.toPx() * (1f - video); val sc = 0.85f + 0.15f * video; scaleX = sc; scaleY = sc },
                        contentAlignment = Alignment.Center,
                    ) { Icon(app.parley.android.ui.icons.Glyphs.video, c.foreground, size = 12.dp, stroke = 1.8f) }
                }
                Box(key, contentAlignment = Alignment.Center) { Icon(Lucide.ellipsis, c.foreground, size = 12.dp, stroke = 2f) }
            }
        }
    }
}

/**
 * plus.tsx's ring round the one chosen (0 0 0 2.5px background, 0 0 0 4.5px foreground): drawn outside the card, so choosing
 * never moves what is in it; the hairline round the others fades as the ring comes. `k` 0 to 1.
 */
internal fun Modifier.choiceRing(k: Float, radius: androidx.compose.ui.unit.Dp, ink: Color, line: Color): Modifier = this.drawWithContent {
    drawContent()
    val r = radius.toPx()
    if (k < 1f) {
        val w = 1.dp.toPx()
        drawRoundRect(line.copy(alpha = line.alpha * (1f - k)), topLeft = androidx.compose.ui.geometry.Offset(w / 2, w / 2), size = androidx.compose.ui.geometry.Size(size.width - w, size.height - w), cornerRadius = androidx.compose.ui.geometry.CornerRadius(r - w / 2), style = androidx.compose.ui.graphics.drawscope.Stroke(w))
    }
    if (k > 0f) {
        val w = 2.dp.toPx() * (0.6f + 0.4f * k)
        val o = 2.5.dp.toPx() + w / 2
        drawRoundRect(ink.copy(alpha = ink.alpha * k), topLeft = androidx.compose.ui.geometry.Offset(-o, -o), size = androidx.compose.ui.geometry.Size(size.width + 2 * o, size.height + 2 * o), cornerRadius = androidx.compose.ui.geometry.CornerRadius(r + o), style = androidx.compose.ui.graphics.drawscope.Stroke(w))
    }
}

/**
 * A preview bubble's words and time (plus-deck.tsx BubbleChat): the bubble as wide as its longest line, the time at the end of the
 * last line when it fits there, else just under it at the end. Never wider than the words need.
 */
@Composable
internal fun PreviewWords(words: String, time: String, style: androidx.compose.ui.text.TextStyle, timeStyle: androidx.compose.ui.text.TextStyle, ink: Color, timeInk: Color, modifier: Modifier) {
    val laid = remember { arrayOfNulls<androidx.compose.ui.text.TextLayoutResult>(1) }
    androidx.compose.ui.layout.Layout(
        modifier = modifier,
        content = {
            androidx.compose.foundation.text.BasicText(words, style = style.copy(color = ink), onTextLayout = { laid[0] = it })
            androidx.compose.foundation.text.BasicText(time, style = timeStyle.copy(color = timeInk, fontFeatureSettings = "tnum"), maxLines = 1)
        },
    ) { m, cons ->
        val text = m[0].measure(cons.copy(minWidth = 0))
        val stamp = m[1].measure(androidx.compose.ui.unit.Constraints())
        val gap = 8.dp.roundToPx()
        val l = laid[0]
        var left = 0f
        var right = text.width.toFloat()
        if (l != null && l.lineCount > 0) {
            left = (0 until l.lineCount).minOf { l.getLineLeft(it) }
            right = (0 until l.lineCount).maxOf { l.getLineRight(it) }
        }
        val tight = kotlin.math.ceil(right - left).toInt().coerceAtMost(text.width)
        val lastRight = (l?.let { it.getLineRight(it.lineCount - 1) - left } ?: right).let { kotlin.math.ceil(it).toInt() }
        val inline = lastRight + gap + stamp.width <= cons.maxWidth
        val width = if (inline) maxOf(tight, lastRight + gap + stamp.width) else maxOf(tight, stamp.width)
        val height = if (inline) text.height else text.height + stamp.height
        layout(width, height) {
            text.place(-kotlin.math.floor(left).toInt(), 0)
            stamp.place(width - stamp.width, height - stamp.height + if (inline) 1.dp.roundToPx() else 0)
        }
    }
}

/** The little phones' chat (plus-showcase.tsx LINES): the app's own sample lines, received and sent in turn. */
private val PREVIEW_LINES = listOf(false to "settings.appearance.previewIn", true to "settings.appearance.previewOut", false to "settings.plus.previewIn", true to "settings.plus.previewOut")
/** The person a little phone is talking to. A name, not a word to translate. */
private const val PREVIEW_NAME = "Maya Chen"
private val PICTOGRAPHS = Regex("\\p{So}\uFE0F?")
private fun plainLine(s: String) = s.replace(PICTOGRAPHS, "").trim()
