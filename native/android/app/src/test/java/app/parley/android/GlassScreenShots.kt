package app.parley.android

import android.graphics.BitmapFactory
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.GlassOver
import app.parley.android.ui.components.KeyPart
import app.parley.android.ui.components.PillKey
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.components.rememberGlassSource
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.ParleyTheme
import com.github.takahirom.roborazzi.captureRoboImage
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** Every control made of glass, in its states, over a photo, a list and the plain page, light and dark: set beside the reference. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w393dp-h852dp-xxhdpi")
class GlassScreenShots {
    @get:Rule val compose = createComposeRule()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private val photos = File(shots).parentFile!!.parentFile!!.let { File(it, "public/plan-covers") }

    @Composable
    private fun Behind(kind: Int) {
        val c = P.colors
        when (kind) {
            0 -> Image(BitmapFactory.decodeFile(System.getenv("GLASS_PHOTO") ?: "/tmp/glassref/surf.png").asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
            1 -> Column(Modifier.fillMaxSize().padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                for ((k, n) in listOf("Ravi Kumar", "Harbour Kitchen", "Sam Okafor", "Lena Brooks", "Saturday walk").withIndex()) Row(verticalAlignment = Alignment.CenterVertically) {
                    val (a, b) = app.parley.android.ui.theme.hueColors(k * 70 + 20)
                    Box(Modifier.size(48.dp).background(androidx.compose.ui.graphics.Brush.linearGradient(listOf(a, b)), CircleShape))
                    Column(Modifier.padding(start = 12.dp)) { Txt(n, P.type.headline); Txt("I booked the table at Harbour Kitchen for seven", P.type.subhead, color = c.mutedForeground, maxLines = 1) }
                }
            }
        }
    }

    @Composable
    private fun Pane(kind: Int, h: Int, over: @Composable ColumnScope.() -> Unit) {
        val src = rememberGlassSource(P.colors.background)
        Box(Modifier.fillMaxWidth().height(h.dp).clipToBounds()) {
            Box(Modifier.fillMaxSize().glassSource(src)) { Behind(kind) }
            GlassOver(src) { Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp), content = over) }
        }
    }

    @Composable
    private fun Pieces() {
        val c = P.colors
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            CircleButton(Lucide.chevronLeft, "Back") {}
            CircleButton(Lucide.ellipsis, "More") {}
            CircleButton(Lucide.plus, "New") {}
            CircleButton(Lucide.camera, "Camera", dark = true) {}
            PillKey(onClick = {}) { Txt("Select", P.type.headline) }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            PillKey(padding = 0.dp) { KeyPart(Lucide.search, "Search") {}; KeyPart(Lucide.ellipsis, "More2") {} }
            Box(Modifier.width(120.dp).height(44.dp).liquidGlass(c, CircleShape, tint = androidx.compose.ui.graphics.Color(0xCC0A84FF)), contentAlignment = Alignment.Center) { Txt("Tinted", P.type.headline, color = androidx.compose.ui.graphics.Color.White) }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Box(Modifier.width(200.dp).height(110.dp).liquidGlass(c, RoundedCornerShape(28.dp), deep = true).padding(18.dp)) { Txt("A menu's panel", P.type.body) }
            Box(Modifier.width(120.dp).height(110.dp).press {}.glass(c, RoundedCornerShape(22.dp)).padding(18.dp)) { Txt("A card", P.type.body) }
        }
    }

    private fun board(dark: Boolean, name: String) {
        compose.setContent { ParleyTheme(dark) { Column(Modifier.fillMaxSize().background(P.colors.background)) { for (k in 0..2) Pane(k, 284) { Pieces() } } } }
        compose.waitForIdle()
        compose.onRoot().captureRoboImage("$shots/$name.png")
    }

    @Test fun glassLight() = board(false, "g0-light")
    @Test fun glassDark() = board(true, "g0-dark")

    @Composable
    private fun Controls(k: Int) {
        val c = P.colors
        var on by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(true) }
        var v by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(0.6f) }
        var seg by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf("all") }
        var tab by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(0) }
        var page by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(1) }
        val g = if (k == 0) androidx.compose.ui.graphics.Color(0xFF0B5E7C) else c.background
        Row(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
            app.parley.android.ui.components.GlassSwitch(on, { on = it }, label = "sw$k", ground = g)
            app.parley.android.ui.components.GlassSwitch(false, {}, ground = g)
            app.parley.android.ui.components.PageDots(5, page) { page = it }
        }
        app.parley.android.ui.components.GlassSlider(v, { v = it }, label = "sl$k", ground = g)
        Box(Modifier.fillMaxWidth()) { app.parley.android.ui.components.Segmented(listOf("all" to "All", "missed" to "Missed", "saved" to "Saved"), seg) { seg = it } }
        val icons = listOf(Lucide.messageCircle, Lucide.camera, Lucide.search, Lucide.plus, Lucide.settings)
        app.parley.android.ui.components.LensBar(5, tab, false, Modifier.fillMaxWidth().height(62.dp), 4.dp, Modifier.liquidGlass(c, CircleShape), { tab = it }) { open ->
            Row(Modifier.fillMaxSize().padding(horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                for ((i, ic) in icons.withIndex()) Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                    val t = if (open) c.foreground else c.foreground.copy(alpha = 0.66f)
                    app.parley.android.ui.icons.Icon(ic, t, size = 23.dp, stroke = if (open) 2.2f else 1.8f)
                    Txt(listOf("Chats", "Updates", "Connect", "Calls", "Settings")[i], P.type.tab, color = t)
                }
            }
        }
        CircleButton(Lucide.ellipsis, "key$k") {}
    }

    private fun controls(dark: Boolean, name: String) {
        compose.mainClock.autoAdvance = false
        compose.setContent { ParleyTheme(dark) { Column(Modifier.fillMaxSize().background(P.colors.background)) { for (k in listOf(0, 1)) Pane(if (k == 0) 0 else 2, 420) { Controls(k) } } } }
        compose.mainClock.advanceTimeBy(600)
        val root = compose.onRoot()
        root.captureRoboImage("$shots/$name-rest.png")
        val w = 393f
        File(shots).listFiles()?.filter { it.name.startsWith("$name-") && !it.name.endsWith("rest.png") }?.forEach { it.delete() }
        // Pressed, held, slid and let go, frame by frame, with real touches, the photo's pane first.
        fun hold(n: String, x: Float, y: Float, slide: Float) {
            val d = compose.density.density
            root.performTouchInput { down(androidx.compose.ui.geometry.Offset(x * d, y * d)) }
            for (f in 0 until 5) { compose.mainClock.advanceTimeBy(32); root.captureRoboImage("$shots/$name-$n-a$f.png") }
            root.performTouchInput { repeat(8) { moveBy(androidx.compose.ui.geometry.Offset(slide * d / 8f, 0f), 16) } }
            for (f in 0 until 4) { compose.mainClock.advanceTimeBy(32); root.captureRoboImage("$shots/$name-$n-b$f.png") }
            root.performTouchInput { up() }
            for (f in 0 until 8) { compose.mainClock.advanceTimeBy(48); root.captureRoboImage("$shots/$name-$n-c$f.png") }
            compose.mainClock.advanceTimeBy(1200)
        }
        for ((k, top) in listOf(0 to 0f, 1 to 420f)) {
            hold("sw$k", 16f + 44f, top + 34f, -16f)
            hold("sl$k", 16f + 0.6f * (w - 32f - 37f) + 18.5f, top + 16f + 36f + 14f + 22f, 60f)
            hold("sg$k", 70f, top + 16f + 36f + 14f + 44f + 14f + 20f, 110f)
            hold("tb$k", 50f, top + 16f + 36f + 14f + 44f + 14f + 40f + 14f + 31f, 100f)
            hold("key$k", 38f, top + 16f + 36f + 14f + 44f + 14f + 40f + 14f + 62f + 14f + 22f, 60f)
        }
        compose.mainClock.autoAdvance = true
    }

    @Test fun controlsLight() = controls(false, "g1-light")
    @Test fun controlsDark() = controls(true, "g1-dark")

    /** A drawer that floats and one as tall as it can be, a popover with its tip, an action sheet, and keys over a dark picture. */
    private fun panels(dark: Boolean, name: String) {
        app.parley.android.ui.components.Sheets.clear(); app.parley.android.ui.components.Dialogs.clear()
        File(shots).listFiles()?.filter { it.name.startsWith("$name-") }?.forEach { it.delete() }
        compose.mainClock.autoAdvance = false
        compose.setContent { ParleyTheme(dark) {
            val src = rememberGlassSource(P.colors.background)
            Box(Modifier.fillMaxSize().background(P.colors.background)) {
                Box(Modifier.fillMaxSize().glassSource(src)) {
                    val own = rememberGlassSource(P.colors.background)
                    Box(Modifier.fillMaxSize().glassSource(own)) { Behind(0) }
                    GlassOver(own) { app.parley.android.ui.components.AdaptiveGlass { here -> Row(here.fillMaxWidth().padding(16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        CircleButton(Lucide.chevronLeft, "Back") {}; PillKey(onClick = {}) { Txt("Select", P.type.headline) }; CircleButton(Lucide.ellipsis, "More") {}
                    } } }
                    app.parley.android.ui.components.Sheets.Host()
                }
                GlassOver(src) { app.parley.android.ui.components.Popovers.Host(); app.parley.android.ui.components.Dialogs.Host() }
            }
        } }
        val root = compose.onRoot()
        var n = 0
        fun shot(tag: String) = root.captureRoboImage("$shots/$name-${(n++).toString().padStart(2, '0')}-$tag.png")
        // The reading of what is behind is taken on another thread.
        repeat(24) { compose.mainClock.advanceTimeBy(100); root.captureToImage(); Thread.sleep(15); org.robolectric.shadows.ShadowLooper.idleMainLooper() }
        shot("keys")
        val sheets = app.parley.android.ui.components.Sheets
        sheets.show("Mute") { Column(Modifier.fillMaxWidth().height(230.dp).padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) { app.parley.android.ui.components.SearchField("", {}, "Search"); Txt("8 hours", P.type.body); Txt("Always", P.type.body) } }
        for (f in 0 until 4) { compose.mainClock.advanceTimeBy(64); shot("rise") }
        compose.mainClock.advanceTimeBy(900); shot("drawer"); compose.runOnIdle { sheets.close() }; for (f in 0 until 4) { compose.mainClock.advanceTimeBy(80); shot("shut") }; compose.mainClock.advanceTimeBy(700)
        sheets.show("Everything") { Column(Modifier.fillMaxWidth().height(1200.dp).padding(horizontal = 20.dp)) { repeat(30) { Txt("Row $it", P.type.body) } } }
        compose.mainClock.advanceTimeBy(1400); shot("tall"); compose.runOnIdle { sheets.close() }; for (f in 0 until 4) { compose.mainClock.advanceTimeBy(80); shot("shut") }; compose.mainClock.advanceTimeBy(700)
        val d = compose.density.density
        app.parley.android.ui.components.Popovers.show(androidx.compose.ui.geometry.Rect(230f * d, 260f * d, 330f * d, 300f * d), "Type", 250, 136) { Column(Modifier.fillMaxWidth().height(120.dp).padding(8.dp)) { Txt("Video", P.type.body); Txt("Voice", P.type.body) } }
        for (f in 0 until 7) { compose.mainClock.advanceTimeBy(48); shot("pop") }
        compose.mainClock.advanceTimeBy(700); shot("popped"); app.parley.android.ui.components.Popovers.close()
        for (f in 0 until 3) { compose.mainClock.advanceTimeBy(48); shot("unpop") }
        compose.mainClock.advanceTimeBy(700)
        app.parley.android.ui.components.actionDrawer("Your photo", listOf(app.parley.android.ui.components.SheetAction("Choose photo", Lucide.camera) {}, app.parley.android.ui.components.SheetAction("Remove photo", Lucide.x, true) {}))
        for (f in 0 until 5) { compose.mainClock.advanceTimeBy(48); shot("act") }
        compose.mainClock.advanceTimeBy(700); shot("acted")
        // Leave nothing up for the test after this one.
        app.parley.android.ui.components.Dialogs.clear(); app.parley.android.ui.components.Sheets.clear()
        compose.mainClock.autoAdvance = true
    }
    @Test fun panelsLight() = panels(false, "g4-light")
    @Test fun panelsDark() = panels(true, "g4-dark")

    /** The colour pickers' knobs, held and slid. */
    @Test fun pads() {
        compose.mainClock.autoAdvance = false
        compose.setContent { ParleyTheme(false) { Column(Modifier.fillMaxSize().background(P.colors.background)) {
            Box(Modifier.fillMaxWidth().height(320.dp).padding(16.dp)) { app.parley.android.ui.thread.Wallpapers.ColourMixer("#3f8f6b", {}, {}, {}) }
            Box(Modifier.fillMaxWidth().height(260.dp).background(androidx.compose.ui.graphics.Color(0xFF1B1A18)).padding(16.dp)) {
                var hex by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf("#c0563bcc") }
                app.parley.android.ui.updates.ColourPicker(hex, alpha = true, light = false) { hex = it }
            }
        } } }
        compose.mainClock.advanceTimeBy(600)
        val root = compose.onRoot()
        val d = compose.density.density
        root.captureRoboImage("$shots/g3-pads-rest.png")
        fun hold(n: String, x: Float, y: Float, sx: Float, sy: Float) {
            root.performTouchInput { down(androidx.compose.ui.geometry.Offset(x * d, y * d)); moveBy(androidx.compose.ui.geometry.Offset(12f * d, 0f), 16) }
            for (f in 0 until 5) { compose.mainClock.advanceTimeBy(40); root.captureRoboImage("$shots/g3-pads-$n-a$f.png") }
            root.performTouchInput { repeat(6) { moveBy(androidx.compose.ui.geometry.Offset(sx * d / 6f, sy * d / 6f), 16) } }
            for (f in 0 until 2) { compose.mainClock.advanceTimeBy(40); root.captureRoboImage("$shots/g3-pads-$n-b$f.png") }
            root.performTouchInput { up() }
            for (f in 0 until 4) { compose.mainClock.advanceTimeBy(70); root.captureRoboImage("$shots/g3-pads-$n-c$f.png") }
            compose.mainClock.advanceTimeBy(1200)
        }
        hold("sq", 120f, 90f, 90f, 40f)
        hold("hue", 150f, 224f, 60f, 0f)
        hold("col", 150f, 320f + 16f + 38f, 60f, 0f)
        hold("clear", 150f, 320f + 16f + 38f + 136f, 60f, 0f)
        compose.mainClock.autoAdvance = true
    }

    /** A page of rows with a key at its corner, whose menu, a question and a notice are opened over it and filmed. */
    private fun floats(dark: Boolean, name: String, kind: Int) {
        app.parley.android.ui.components.Menus.clear(); app.parley.android.ui.components.Dialogs.clear(); app.parley.android.ui.components.Toasts.clear()
        File(shots).listFiles()?.filter { it.name.startsWith("$name-") }?.forEach { it.delete() }
        compose.mainClock.autoAdvance = false
        compose.setContent { ParleyTheme(dark) {
            val src = rememberGlassSource(P.colors.background)
            Box(Modifier.fillMaxSize().background(P.colors.background)) {
                Box(Modifier.fillMaxSize().glassSource(src)) {
                    Behind(kind)
                    val own = rememberGlassSource(P.colors.background)
                    Box(Modifier.fillMaxSize().glassSource(own)) { Behind(kind) }
                    GlassOver(own) { Row(Modifier.fillMaxWidth().padding(16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.End)) {
                        var at by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
                        fun item(k: String, l: String, i: app.parley.android.ui.icons.LineIcon, danger: Boolean = false, div: Boolean = false) = app.parley.android.ui.components.MenuItem(k, l, i, danger, divider = div) {}
                        CircleButton(Lucide.ellipsis, "More", Modifier.boundsInto { at = it }) {
                            app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(listOf(item("a", "Select chats", Lucide.check), item("b", "Mark all as read", Lucide.messageCircle), item("c", "Starred", Lucide.camera), item("d", "Archive", Lucide.settings, div = true), item("e", "Delete all", Lucide.x, true, true)), anchor = at))
                        }
                        CircleButton(Lucide.plus, "New") {}
                    } }
                }
                GlassOver(src) {
                    app.parley.android.ui.components.Menus.Host()
                    app.parley.android.ui.components.Dialogs.Host()
                    app.parley.android.ui.components.Toasts.Host()
                }
            }
        } }
        compose.mainClock.advanceTimeBy(300)
        val root = compose.onRoot()
        var n = 0
        fun film(tag: String, frames: Int, by: Long) { for (f in 0 until frames) { compose.mainClock.advanceTimeBy(by); root.captureRoboImage("$shots/$name-$tag${(n++).toString().padStart(2, '0')}.png") } }
        compose.onNodeWithContentDescription("More").performTouchInput { down(center) }
        film("press", 2, 48)
        compose.onNodeWithContentDescription("More").performTouchInput { up() }
        film("open", 14, 32)
        compose.mainClock.advanceTimeBy(700); film("rest", 1, 16)
        app.parley.android.ui.components.Menus.close()
        film("shut", 14, 32)
        compose.mainClock.advanceTimeBy(800); film("back", 1, 16)
        app.parley.android.ui.components.Confirm.show("Delete this chat?", "It goes from this phone and your other devices. Messages others have stay with them.", "Delete", true) {}
        film("ask", 6, 48)
        compose.mainClock.advanceTimeBy(500); film("asked", 1, 16)
        app.parley.android.ui.components.Dialogs.close(); compose.mainClock.advanceTimeBy(700)
        app.parley.android.ui.components.Toasts.show("Ravi moved to Archive")
        film("note", 6, 48)
        app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("common.copied"))
        compose.mainClock.advanceTimeBy(900); film("noted", 1, 16)
        compose.mainClock.autoAdvance = true
    }
    @Test fun floatsLight() = floats(false, "g2-light", 1)
    @Test fun floatsDark() = floats(true, "g2-dark", 0)
}
