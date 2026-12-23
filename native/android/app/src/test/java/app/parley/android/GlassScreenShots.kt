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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.GlassOver
import app.parley.android.ui.components.KeyPart
import app.parley.android.ui.components.PillKey
import app.parley.android.ui.components.Txt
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
}
