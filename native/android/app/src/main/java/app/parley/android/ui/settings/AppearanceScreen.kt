package app.parley.android.ui.settings

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.GlassSlider
import app.parley.android.ui.components.GroupTitle
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.Segmented
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import kotlinx.coroutines.launch
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.BUBBLE_CORNERS
import app.parley.android.ui.theme.Black
import app.parley.android.ui.theme.CORNER_SIZES
import app.parley.android.ui.theme.Dark
import app.parley.android.ui.theme.Light
import app.parley.android.ui.theme.LocalMessageLook
import app.parley.android.ui.theme.LocalPalette
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.MESSAGE_SIZE
import app.parley.android.ui.theme.MESSAGE_SIZES
import app.parley.android.ui.theme.MESSAGE_STYLES
import app.parley.android.ui.theme.MessageLive
import app.parley.android.ui.theme.MessageLook
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.Palette
import app.parley.android.ui.theme.ThemeReveal
import app.parley.android.ui.theme.inStyleOf
import app.parley.android.ui.theme.messageLook
import app.parley.android.ui.theme.messageLookOf
import app.parley.android.ui.thread.BubbleFace
import app.parley.android.ui.thread.LocalBubbleStyle
import app.parley.android.ui.thread.Wallpapers
import app.parley.android.ui.thread.bubbleShapeOf
import app.parley.android.ui.thread.bubbleStyled
import org.json.JSONObject
import kotlin.math.hypot
import kotlin.math.roundToInt

// Appearance, part for part the website's (components/parley/appearance-section.tsx): light and dark, the size of messages over the
// chat it changes, the colour themes, the message styles, the corners, the app's text size, motion, and the language.

/** lib/text-scale.ts TEXT_STEPS. */
private val TEXT_STEPS = listOf(0.85, 0.9, 0.95, 1.0, 1.06, 1.12, 1.18, 1.25, 1.32, 1.4)
/** appearance.tsx ACCENTS. */
private val ACCENTS = listOf("#0a84ff", "#2aabee", "#0e9f9a", "#34c759", "#5856d6", "#8e44ec", "#e64a8b", "#e53935", "#f57c00", "#f2b705")

/** A colour theme: day, night or black, its wallpaper and its sent colour (appearance.tsx THEME_PRESETS). */
private class Preset(val id: String, val mode: String, val wall: String, val accent: String?) { val day get() = mode == "day" }
private val PRESETS = listOf(
    Preset("day", "day", "default", null), Preset("classic", "day", "doodle-travel", "#2aabee"), Preset("ocean", "day", "doodle-sea", "#0e9f9a"),
    Preset("garden", "day", "doodle-nature", "#34c759"), Preset("blossom", "day", "doodle-love", "#e64a8b"), Preset("sunset", "day", "doodle-food", "#f57c00"),
    Preset("night", "night", "default", null), Preset("black", "black", "default", null), Preset("midnight", "night", "doodle-space", "#5856d6"),
    Preset("deepSea", "night", "doodle-sea", "#2aabee"), Preset("aurora", "night", "doodle-party", "#c04bd8"), Preset("ember", "night", "doodle-cosy", "#f57c00"),
)
private fun presetFor(wall: String, mode: String) = PRESETS.firstOrNull { it.mode == mode && it.wall == wall } ?: PRESETS.first { it.mode == mode && it.wall == "default" }
private fun nameOf(p: Preset) = t("settings.appearance.theme" + p.id.replaceFirstChar { it.uppercase() })
private fun ground(mode: String) = when (mode) { "day" -> Light; "black" -> Black; else -> Dark }

private fun paletteOf(p: Preset, accent: String?, style: String): Palette =
    inStyleOf(if (accent == null) ground(p.mode) else Wallpapers.bubblePalette(ground(p.mode), "plain@$accent", p.wall, null), style)

/** themePatch: day or night, the wallpaper and the sent colour; a Plus finish on the bubbles stays. */
private fun patchOf(p: Preset, accent: String?, bubble: String): JSONObject {
    val shape = bubble.substringBefore('@').ifEmpty { "plain" }.let { if (it == "auto") "plain" else it }
    return JSONObject().put("theme", if (p.day) "light" else "dark").put("darkBlack", p.mode == "black").put("wallpaperDefault", p.wall).put("bubbleDefault", if (accent != null) "$shape@$accent" else shape)
}

@Composable
fun AppearanceScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    val set = { patch: JSONObject -> repo.changeSettings(patch) }
    val theme = s.optString("theme", "light")
    val system = androidx.compose.foundation.isSystemInDarkTheme()
    val c = P.colors
    val dark = c.dark
    val hours = s.optJSONObject("darkHours") ?: JSONObject().put("from", 21 * 60).put("to", 7 * 60)
    val clockOf = { m: Int -> Fmt.clock(java.util.Calendar.getInstance().apply { set(java.util.Calendar.HOUR_OF_DAY, m / 60); set(java.util.Calendar.MINUTE, m % 60) }.timeInMillis) }
    val wall = s.optString("wallpaperDefault", "default").ifEmpty { "default" }
    val bubble = s.optString("bubbleDefault", Wallpapers.DEFAULT_BUBBLE).ifEmpty { Wallpapers.DEFAULT_BUBBLE }
    val accent = bubble.substringAfter('@', "").takeIf { it.length == 7 }
    val preset = presetFor(wall, if (!dark) "day" else if (s.optBoolean("darkBlack")) "black" else "night")
    val look = messageLookOf(s)
    var themes by remember { mutableStateOf(false) }
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    // Leaving with a finger still on a slider keeps nothing half chosen.
    DisposableEffect(Unit) { onDispose { MessageLive.size = null; MessageLive.corners = null; MessageLive.scale = null } }

    Box(Modifier.fillMaxSize()) {
        val scroll = rememberScrollState()
        SettingsPage(nav, t("settings.section.appearance"), scroll = scroll, actions = {
            // appearance-section.tsx AppearanceNightKey: night or day, the themes, and the look back as it came once it was changed.
            var at by remember { mutableStateOf(Rect.Zero) }
            CircleButton(Lucide.ellipsis, t("common.more"), Modifier.onGloballyPositioned { at = it.boundsInWindow() }) {
                val changed = (s.has("messageSize") && s.optInt("messageSize") != MESSAGE_SIZE) || (s.has("bubbleCorners") && s.optInt("bubbleCorners") != BUBBLE_CORNERS) || s.optString("messageStyle", "bubbles").ifEmpty { "bubbles" } != "bubbles"
                Menus.show(MenuSpec(listOfNotNull(
                    MenuItem("night", t(if (dark) "settings.appearance.toDay" else "settings.appearance.toNight"), if (dark) Lucide.sun else Lucide.moonStar) {
                        // Once the menu has gone, so it isn't in the picture the new colours open over.
                        scope.launch { kotlinx.coroutines.withTimeoutOrNull(1200) { while (Menus.spec != null) kotlinx.coroutines.delay(16) }; ThemeReveal.run(turns = true) { set(JSONObject().put("theme", if (dark) "light" else "dark")) } }
                    },
                    if (changed) MenuItem("reset", t("settings.appearance.resetLook"), Lucide.rotateCcw, divider = true) { set(JSONObject().put("messageSize", MESSAGE_SIZE).put("bubbleCorners", BUBBLE_CORNERS).put("messageStyle", "bubbles")) } else null,
                ), anchor = at))
            }
        }) {
            GroupTitle(t("settings.appearance.theme"))
            Segmented(
                listOf("light" to t("settings.appearance.themeLight"), "dark" to t("settings.appearance.themeDark"), "auto" to t("settings.appearance.themeAuto")),
                if (theme == "schedule") "auto" else theme, Modifier.padding(start = 16.dp, end = 16.dp, bottom = 12.dp),
            ) { v ->
                // Only where the colours will truly turn is there anything to open out: Light to Automatic by day is the same page.
                val next = when (v) { "dark" -> true; "light" -> false; else -> system }
                ThemeReveal.run(turns = next != dark) { set(JSONObject().put("theme", v)) }
            }
            val auto = theme == "auto" || theme == "schedule"
            Unfold(theme != "light") {
                Column {
                    Group {
                        ToggleRow(t("settings.appearance.black"), on = s.optBoolean("darkBlack"), icon = Lucide.moonStar, last = !auto) { v -> ThemeReveal.run(turns = dark) { set(JSONObject().put("darkBlack", v)) } }
                        Unfold(auto) {
                            ToggleRow(
                                t("settings.appearance.schedule"),
                                if (theme == "schedule") t("settings.appearance.scheduleSub", "from" to clockOf(hours.optInt("from")), "to" to clockOf(hours.optInt("to"))) else t("settings.appearance.scheduleOff"),
                                theme == "schedule", icon = Lucide.clock3, last = theme != "schedule",
                            ) { on -> set(if (on) JSONObject().put("theme", "schedule").put("darkHours", hours) else JSONObject().put("theme", "auto")) }
                        }
                        Unfold(theme == "schedule") {
                            Column {
                                for ((k, label) in listOf("from" to t("settings.appearance.darkFrom"), "to" to t("settings.appearance.darkTo"))) TimeRow(label, hours.optInt(k), last = k == "to") { v ->
                                    if (v != hours.optInt(if (k == "from") "to" else "from")) set(JSONObject().put("darkHours", JSONObject(hours.toString()).put(k, v)))
                                }
                            }
                        }
                    }
                }
            }
            Spacer(Modifier.height(12.dp))

            // The size of messages, the chat it changes, and what else that chat is made of: one card.
            GroupTitle(t("settings.appearance.messageSize"))
            Group {
                val size = MessageLive.size ?: look.size
                SliderRow(t("settings.appearance.messageSize"), size, MESSAGE_SIZES, onLive = { MessageLive.size = it }) { v -> set(JSONObject().put("messageSize", v)); MessageLive.size = null }
                Preview(wall, bubble)
                SettingRow(Lucide.wallpaper, t("settings.chats.theme"), Wallpapers.name(wall)) { Wallpapers.open() }
                SettingRow(Lucide.messageCircle, t("settings.appearance.chatColour"), if (bubble == "auto") t("thread.wallpaper.bubble.auto") else accent?.uppercase() ?: t("thread.wallpaper.default"), last = true) { Wallpapers.open(startTab = "chat") }
            }

            GroupTitle(t("settings.appearance.corners"))
            Group {
                SliderRow(t("settings.appearance.corners"), MessageLive.corners ?: look.corners, CORNER_SIZES, start = { CornerGlyph() }, onLive = { MessageLive.corners = it }) { v -> set(JSONObject().put("bubbleCorners", v)); MessageLive.corners = null }
            }

            // Everything else about the look, a plain row each; what they look like is inside them.
            Spacer(Modifier.height(12.dp))
            Group {
                val plus = hasPlus()
                val locked = t("settings.plus.makeYoursLocked").removeSuffix(".")
                // Parley Plus's own: open to an account that has it. (The phone app never sells Plus, so there is nowhere to go from here.)
                @Composable fun plusRow(icon: app.parley.android.ui.icons.LineIcon, title: String, sub: String?, last: Boolean = false, open: () -> Unit) =
                    SettingRow(icon, title, if (plus) sub else locked, last = last, chevron = plus) { if (plus) open() else app.parley.android.ui.components.Toasts.show(t("settings.plus.makeYoursLocked")) }
                SettingRow(Lucide.palette, t("settings.appearance.colourTheme"), nameOf(preset)) { themes = true }
                plusRow(Lucide.messageSquareText, t("settings.appearance.messageStyle"), styleName(look.style)) { PlusDrawers.open("bubbles") }
                plusRow(Lucide.smartphone, t("settings.section.plusColour"), null) { PlusDrawers.open("colours") }
                plusRow(Lucide.panelTop, t("settings.plus.chatStyle"), null, last = true) { PlusDrawers.open("portrait") }
            }

            GroupTitle(t("settings.a11y.motion"))
            Group {
                ToggleRow(t("settings.a11y.reduceMotion"), on = s.optBoolean("reduceMotion"), icon = Lucide.zap) { set(JSONObject().put("reduceMotion", it)) }
                ToggleRow(t("settings.appearance.pictureList"), on = s.optBoolean("pictureList", false), icon = Lucide.layoutGrid) { set(JSONObject().put("pictureList", it)) }
                ToggleRow(t("settings.a11y.highContrast"), on = s.optBoolean("highContrast"), icon = Lucide.contrast) { set(JSONObject().put("highContrast", it)) }
                ToggleRow(t("settings.a11y.haptics"), on = s.optBoolean("haptics", true), icon = Lucide.vibrate, last = true) { set(JSONObject().put("haptics", it)) }
            }
            Group {
                val lang by repo.language.collectAsStateWithLifecycle()
                SettingRow(Lucide.globe, t("common.language"), app.parley.android.data.languageInfo(lang).native, last = true) { pickLanguage() }
            }

            GroupTitle(t("settings.a11y.textSize"))
            // The whole app is drawn at the size under the finger, as it moves; the page is moved along with it, so the slider stays
            // where it is being held.
            var stay by remember { mutableStateOf(Float.NaN) }
            Box(Modifier.onGloballyPositioned {
                val y = it.positionInWindow().y
                if (MessageLive.scale == null) { stay = Float.NaN; return@onGloballyPositioned }
                if (stay.isNaN()) stay = y else if (kotlin.math.abs(y - stay) > 1f) scroll.dispatchRawDelta(y - stay)
            }) { Group {
                val at = TEXT_STEPS.indices.minBy { kotlin.math.abs(TEXT_STEPS[it] - (MessageLive.scale ?: s.optDouble("textScale", 1.0))) }
                Row(Modifier.fillMaxWidth().height(60.dp).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Txt("A", P.type.body.copy(fontSize = 13.sp), weight = FontWeight.SemiBold)
                    GlassSlider(at.toFloat(), { MessageLive.scale = TEXT_STEPS[it.roundToInt()] }, Modifier.weight(1f), 0f..TEXT_STEPS.lastIndex.toFloat(), label = t("settings.a11y.textSize"), onDone = { MessageLive.scale?.let { set(JSONObject().put("textScale", it)) }; MessageLive.scale = null })
                    Txt("A", P.type.body.copy(fontSize = 21.sp), weight = FontWeight.SemiBold)
                }
            } }
        }
        AnimatedVisibility(themes, enter = slideInHorizontally(Motion.pushOffset) { it }, exit = slideOutHorizontally(androidx.compose.animation.core.tween(Motion.PopMs, easing = Motion.Push)) { it }) {
            ThemePage(preset, accent, look.style, bubble) { themes = false }
        }
    }
}

/** Brings the card in use into the middle of its row: there as the page opens, and gliding when another is chosen. */
@Composable
private fun BringChosen(along: androidx.compose.foundation.ScrollState, index: Int, step: Dp) {
    val density = androidx.compose.ui.platform.LocalDensity.current
    var first by remember { mutableStateOf(true) }
    LaunchedEffect(index, along.maxValue) {
        if (index < 0 || along.maxValue == Int.MAX_VALUE) return@LaunchedEffect
        val to = with(density) { (step * index + 16.dp + step / 2).roundToPx() } - along.viewportSize / 2
        if (first) along.scrollTo(to.coerceIn(0, along.maxValue)) else along.animateScrollTo(to.coerceIn(0, along.maxValue), Motion.springOf(0.4f, 0f))
        first = false
    }
}

@Composable
private fun Unfold(on: Boolean, content: @Composable () -> Unit) =
    AnimatedVisibility(on, enter = expandVertically(Motion.springOf(0.34f)) + fadeIn(), exit = shrinkVertically(Motion.springOf(0.3f)) + fadeOut()) { content() }

/** A slider over whole numbers with the number at its end; `onLive` follows the finger, `onDone` keeps what it was let go on. */
@Composable
private fun SliderRow(label: String, value: Int, range: IntRange, start: (@Composable () -> Unit)? = null, onLive: (Int) -> Unit, onDone: (Int) -> Unit) {
    var last by remember { mutableStateOf(value) }
    Row(Modifier.fillMaxWidth().height(56.dp).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        start?.invoke()
        GlassSlider(value.toFloat(), { last = it.roundToInt(); onLive(last) }, Modifier.weight(1f), range.first.toFloat()..range.last.toFloat(), label = label, onDone = { onDone(last) })
        Txt(value.toString(), P.type.body.copy(fontSize = 16.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold, align = TextAlign.End, modifier = Modifier.widthIn(min = 24.dp))
    }
}

/** appearance.tsx CornerGlyph: a round corner. */
@Composable
private fun CornerGlyph() {
    val ink = P.colors.foreground
    Canvas(Modifier.size(20.dp)) {
        val u = size.width / 20f
        drawPath(Path().apply { moveTo(4 * u, 17 * u); lineTo(4 * u, 11 * u); arcTo(Rect(4 * u, 4 * u, 18 * u, 18 * u), 180f, 90f, false); lineTo(17 * u, 4 * u) }, ink, style = Stroke(2 * u, cap = StrokeCap.Round))
    }
}

internal fun styleName(style: String) = t(when (style) { "tail" -> "thread.wallpaper.bubble.classic"; "gradient" -> "chats.plan.shelfGradients"; "glass" -> "thread.wallpaper.bubble.glass"; else -> "settings.appearance.style" + style.replaceFirstChar { it.uppercase() } })

private fun words(key: String) = t(key).replace(Regex("\\p{So}"), "").trim()

/** The chat the sliders and styles change, in real words on the wallpaper in use, drawn by the same bubbles every chat has. */
@Composable
private fun Preview(wall: String, bubble: String) {
    val base = P.colors
    val style = bubbleShapeOf(bubble)
    val hue by androidx.compose.runtime.produceState<Int?>(null, wall, bubble) { value = if (bubble == "auto") Wallpapers.photoHue(wall) else null }
    val rule = base.foreground.copy(alpha = 0.07f)
    val palette = remember(base, bubble, wall, hue) { bubbleStyled(Wallpapers.bubblePalette(base, bubble, wall, hue), style) }
    CompositionLocalProvider(LocalPalette provides app.parley.android.ui.thread.easedBubbles(palette, style), LocalBubbleStyle provides style) {
        Box(Modifier.fillMaxWidth().height(IntrinsicSize.Min).background(base.background).drawWithContent {
            drawContent()
            drawLine(rule, Offset.Zero, Offset(size.width, 0f), 1.dp.toPx()); drawLine(rule, Offset(0f, size.height), Offset(size.width, size.height), 1.dp.toPx())
        }.clearAndSetSemantics {}) {
            Wallpapers.Layer(wall, Modifier.matchParentSize(), maxSide = 720)
            Chat(Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 16.dp))
        }
    }
}

/** A message in, your reply quoting it, and one more in. */
@Composable
private fun Chat(modifier: Modifier) {
    val c = P.colors
    val size = messageLook().size
    val text = P.type.body.copy(fontSize = size.sp, lineHeight = (size * 1.42f).sp)
    val stamp = P.type.caption.copy(fontSize = 11.sp, lineHeight = 13.sp, fontWeight = FontWeight.Normal)
    val now = remember { System.currentTimeMillis() }
    @Composable fun theirs(words: String, at: Long, tail: Boolean) = Box(Modifier.fillMaxWidth(0.82f), contentAlignment = Alignment.CenterStart) {
        BubbleFace(false, tail) { Column(Modifier.padding(horizontal = 12.dp, vertical = 6.dp)) {
            Txt(words, text, color = c.foreground)
            Txt(Fmt.clock(at), stamp, color = c.mutedForeground, modifier = Modifier.align(Alignment.End))
        } }
    }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        theirs(words("settings.appearance.previewIn"), now - 120_000, true)
        Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterEnd) {
            Box(Modifier.fillMaxWidth(0.82f), contentAlignment = Alignment.CenterEnd) {
                val ink = c.bubbleOutText
                BubbleFace(true, true) { Column(Modifier.width(IntrinsicSize.Max).padding(horizontal = 8.dp).padding(top = 7.dp, bottom = 6.dp)) {
                    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(8.dp)).background(ink.copy(alpha = 0.12f)).drawBehind { drawRect(ink, size = androidx.compose.ui.geometry.Size(3.dp.toPx(), this.size.height)) }.padding(start = 11.dp, end = 10.dp, top = 3.dp, bottom = 3.dp)) {
                        val small = P.type.body.copy(fontSize = (size * 0.84f).sp, lineHeight = (size * 1.1f).sp)
                        Txt(words("settings.appearance.previewWho"), small, color = ink, weight = FontWeight.SemiBold, maxLines = 1)
                        Txt(words("settings.appearance.previewIn"), small, color = ink.copy(alpha = 0.8f), maxLines = 1)
                    }
                    Txt(words("settings.appearance.previewOut"), text, color = ink, modifier = Modifier.padding(start = 4.dp, end = 4.dp, top = 4.dp))
                    Row(Modifier.align(Alignment.End).padding(end = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                        Txt(Fmt.clock(now - 60_000), stamp, color = ink.copy(alpha = 0.7f))
                        Icon(Lucide.checkCheck, c.readOnOut, size = 14.dp, stroke = 2.2f)
                    }
                } }
            }
        }
        theirs(words("settings.appearance.previewMore"), now, true)
    }
}

/** A card's ring, drawn in as it is chosen and out as another is. */
@Composable
private fun Modifier.chosen(on: Boolean, corner: Dp): Modifier {
    val v by animateFloatAsState(if (on) 1f else 0f, Motion.springOf(0.3f, 0.2f), label = "ring")
    val ink = P.colors.foreground
    return drawBehind {
        if (v < 0.01f) return@drawBehind
        val out = 4.dp.toPx() * v; val w = 2.5.dp.toPx()
        drawRoundRect(ink.copy(alpha = v.coerceIn(0f, 1f)), Offset(-out + w / 2, -out + w / 2), androidx.compose.ui.geometry.Size(size.width + out * 2 - w, size.height + out * 2 - w), androidx.compose.ui.geometry.CornerRadius(corner.toPx() + out - w / 2), style = Stroke(w))
    }
}

/** The message styles (a drawer): the chat in the one chosen, each easing into the next, and the styles to pick from under it. */
@Composable
internal fun MessageStyleBody() {
    val repo = ParleyApp.instance.repo
    val s by repo.settings.collectAsStateWithLifecycle()
    val c = P.colors
    val wall = s.optString("wallpaperDefault", "default").ifEmpty { "default" }
    val bubble = s.optString("bubbleDefault", Wallpapers.DEFAULT_BUBBLE).ifEmpty { Wallpapers.DEFAULT_BUBBLE }
    val accent = bubble.substringAfter('@', "").takeIf { it.length == 7 }
    val preset = presetFor(wall, if (!c.dark) "day" else if (s.optBoolean("darkBlack")) "black" else "night")
    val look = messageLookOf(s)
    Column(Modifier.fillMaxWidth().padding(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
        Box(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp).clip(RoundedCornerShape(26.dp)).border(1.dp, c.foreground.copy(alpha = 0.08f), RoundedCornerShape(26.dp))) { Preview(wall, bubble) }
        val along = rememberScrollState()
        BringChosen(along, MESSAGE_STYLES.indexOf(look.style), 116.dp)
        Row(Modifier.fillMaxWidth().horizontalScroll(along).padding(horizontal = 20.dp, vertical = 6.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            for (o in MESSAGE_STYLES) StyleCard(o, preset, accent, o == look.style) { repo.changeSettings(JSONObject().put("messageStyle", o)) }
        }
    }
}

@Composable
private fun ThemeCard(p: Preset, accent: String?, style: String, on: Boolean, pick: () -> Unit) {
    val c = P.colors
    val name = nameOf(p)
    Column(Modifier.width(116.dp).semantics { selected = on; role = Role.RadioButton }.press(scaleTo = 0.96f) { pick() }, horizontalAlignment = Alignment.CenterHorizontally) {
        val pal = remember(p, accent, style) { paletteOf(p, accent, if (style == "plain") "bubbles" else style) }
        Box(Modifier.fillMaxWidth().height(136.dp).chosen(on, 22.dp).clip(RoundedCornerShape(22.dp)).background(pal.background).border(1.dp, c.foreground.copy(alpha = 0.08f), RoundedCornerShape(22.dp))) {
            CompositionLocalProvider(LocalPalette provides pal, LocalBubbleStyle provides "plain", LocalMessageLook provides MessageLook(corners = 10, style = if (style == "plain") "bubbles" else style)) {
                Wallpapers.Layer(p.wall, Modifier.matchParentSize(), maxSide = 420)
                // A little chat: two in, two out.
                Column(Modifier.fillMaxSize().padding(11.dp), verticalArrangement = Arrangement.spacedBy(6.dp, Alignment.Bottom)) {
                    for ((mine, w, h) in listOf(Triple(false, 0.58f, 18), Triple(false, 0.74f, 28), Triple(true, 0.52f, 18), Triple(true, 0.7f, 28)))
                        Box(Modifier.align(if (mine) Alignment.End else Alignment.Start).fillMaxWidth(w)) { BubbleFace(mine, false) { Spacer(Modifier.fillMaxWidth().height(h.dp)) } }
                }
            }
        }
        Txt(name, P.type.subhead, color = if (on) c.foreground else c.mutedForeground, weight = if (on) FontWeight.SemiBold else FontWeight.Normal, maxLines = 1, modifier = Modifier.padding(top = 8.dp))
    }
}

@Composable
private fun StyleCard(style: String, p: Preset, accent: String?, on: Boolean, pick: () -> Unit) {
    val c = P.colors
    val name = styleName(style)
    Column(Modifier.width(104.dp).semantics { selected = on; role = Role.RadioButton }.press(scaleTo = 0.96f) { pick() }, horizontalAlignment = Alignment.CenterHorizontally) {
        val pal = remember(p, accent, style) { paletteOf(p, accent, style) }
        Box(Modifier.fillMaxWidth().height(92.dp).chosen(on, 18.dp).clip(RoundedCornerShape(18.dp)).background(pal.background).border(1.dp, c.foreground.copy(alpha = 0.1f), RoundedCornerShape(18.dp))) {
            CompositionLocalProvider(LocalPalette provides pal, LocalBubbleStyle provides "plain", LocalMessageLook provides MessageLook(corners = 13, style = style)) {
                Wallpapers.Layer(p.wall, Modifier.matchParentSize(), maxSide = 420)
                Column(Modifier.fillMaxSize().padding(horizontal = 10.dp).clearAndSetSemantics {}, verticalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterVertically)) {
                    val word = P.type.body.copy(fontSize = 15.sp, lineHeight = 19.sp)
                    for (mine in listOf(false, true)) BubbleFace(mine, true, Modifier.align(if (mine) Alignment.End else Alignment.Start)) {
                        Txt("Aa", word, color = if (mine) pal.bubbleOutText else pal.foreground, weight = FontWeight.Medium, modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp))
                    }
                }
            }
        }
        Txt(name, P.type.footnote, color = if (on) c.foreground else c.mutedForeground, weight = if (on) FontWeight.SemiBold else FontWeight.Normal, maxLines = 1, modifier = Modifier.padding(top = 8.dp))
    }
}

private const val BIG = 1200

/** One look of the preview, opening over the last as a circle. */
private class ThemeFlood(val preset: Preset, val accent: String?, val fromKey: Boolean, open: Float) { val radius = Animatable(open) }

/**
 * appearance-section.tsx ThemePage: a theme drawn large in real words, a key to see the day's themes or the night's, the themes to
 * swipe through, the chat colours, and Apply. The preview floods into each one picked.
 */
@Composable
private fun ThemePage(current: Preset, accentNow: String?, style: String, bubble: String, close: () -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val dark = c.dark
    BackHandler { close() }
    var pick by remember { mutableStateOf(current) }
    var accent by remember { mutableStateOf(accentNow) }
    var lastDay by remember { mutableStateOf(if (current.day) current else PRESETS.first { it.id == "day" }) }
    var lastNight by remember { mutableStateOf(if (!current.day) current else PRESETS.first { it.id == "night" }) }
    val floods = remember { mutableStateListOf(ThemeFlood(current, accentNow, false, 1f)) }
    fun show(p: Preset, a: String?, fromKey: Boolean = false) {
        if (p === pick && a == accent) return
        pick = p; accent = a
        if (p.day) lastDay = p else lastNight = p
        floods.add(ThemeFlood(p, a, fromKey, if (still) 1f else 0f))
        if (still) while (floods.size > 1) floods.removeAt(0)
    }
    // Each theme's whole picture is read before it is asked for, so none floods in as its small tile first.
    LaunchedEffect(Unit) { for (p in PRESETS.sortedBy { it.day != current.day }) Wallpapers.warm(p.wall, !p.day, BIG) }
    // Under it, nothing of the page is reached.
    Column(Modifier.fillMaxSize().background(c.background).press(scaleTo = 1f) {}.statusBarsPadding().navigationBarsPadding().padding(bottom = 14.dp)) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            CircleButton(Lucide.chevronLeft, t("common.back"), onClick = close)
            Txt(t("settings.appearance.colourTheme"), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, align = TextAlign.Center, maxLines = 1, modifier = Modifier.weight(1f).padding(horizontal = 8.dp))
            CircleButton(if (pick.day) Lucide.moonStar else Lucide.sun, t(if (pick.day) "settings.appearance.toNight" else "settings.appearance.toDay")) { val to = if (pick.day) lastNight else lastDay; show(to, to.accent, true) }
        }
        Box(Modifier.weight(1f).fillMaxWidth().padding(horizontal = 16.dp).clip(RoundedCornerShape(28.dp)).border(1.dp, c.foreground.copy(alpha = 0.08f), RoundedCornerShape(28.dp))) {
            for (f in floods) androidx.compose.runtime.key(f) {
                LaunchedEffect(f) {
                    if (f.radius.value < 1f) { f.radius.animateTo(1f, tween(600, easing = Motion.Push)); val i = floods.indexOf(f); repeat(i) { floods.removeAt(0) } }
                }
                val pal = remember(f, style) { paletteOf(f.preset, f.accent, style) }
                Box(Modifier.fillMaxSize().drawWithContent {
                    val k = f.radius.value
                    if (k >= 1f) return@drawWithContent drawContent()
                    if (k <= 0f) return@drawWithContent
                    val at = if (f.fromKey) Offset(size.width - 30.dp.toPx(), -20.dp.toPx()) else Offset(size.width / 2, size.height)
                    clipPath(Path().apply { addOval(Rect(at, hypot(size.width, size.height + 20.dp.toPx()) * k)) }) { this@drawWithContent.drawContent() }
                }.background(pal.background).clearAndSetSemantics {}) {
                    CompositionLocalProvider(LocalPalette provides pal, LocalBubbleStyle provides "plain") {
                        Wallpapers.Layer(f.preset.wall, Modifier.matchParentSize(), maxSide = BIG)
                        Chat(Modifier.fillMaxWidth().align(Alignment.Center).padding(horizontal = 14.dp))
                    }
                }
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = 12.dp).horizontalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            for (p in PRESETS.filter { it.day == pick.day }) androidx.compose.runtime.key(p.id) { ThemeCard(p, if (p === pick) accent else p.accent, style, p === pick) { show(p, p.accent) } }
        }
        Row(Modifier.fillMaxWidth().padding(top = 4.dp).horizontalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            for (a in listOf(pick.accent) + ACCENTS.filter { it != pick.accent }) {
                val on = a == accent
                val k by animateDpAsState(if (on) 28.dp else 36.dp, Motion.springOf(0.3f, 0.25f), label = "dot")
                Box(Modifier.size(36.dp).semantics { selected = on; role = Role.RadioButton; contentDescription = a ?: nameOf(pick) }.press(scaleTo = 0.9f) { show(pick, a) }.then(if (on) Modifier.border(2.dp, c.foreground, CircleShape) else Modifier), contentAlignment = Alignment.Center) {
                    Box(Modifier.size(k).clip(CircleShape).background(a?.let { Color(android.graphics.Color.parseColor(it)) } ?: ground(pick.mode).bubbleOut))
                }
            }
        }
        Button(t("settings.appearance.apply"), Modifier.fillMaxWidth().padding(horizontal = 16.dp).padding(top = 12.dp)) {
            val patch = patchOf(pick, accent, bubble)
            close()
            ThemeReveal.run(turns = !pick.day != dark || pick.mode == "black") { ParleyApp.instance.repo.changeSettings(patch) }
        }
    }
}
