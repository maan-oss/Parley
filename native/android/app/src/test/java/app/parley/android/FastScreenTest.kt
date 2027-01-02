package app.parley.android

import androidx.activity.ComponentActivity
import app.parley.android.ui.theme.FastScreen
import app.parley.android.ui.theme.FastScreen.Mode
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [26, 34, 35], application = android.app.Application::class)
class FastScreenTest {
    @Test fun picks() {
        val phone = listOf(Mode(1, 1080, 2400, 60f), Mode(2, 1080, 2400, 90f), Mode(3, 1080, 2400, 120f), Mode(4, 1440, 3200, 120f), Mode(5, 1440, 3200, 60f))
        assertEquals("the fastest at the size it is at", 3, FastScreen.pick(1, phone))
        assertEquals("and never another size", 4, FastScreen.pick(5, phone))
        assertEquals("a sixty hertz screen is left alone", 0, FastScreen.pick(1, listOf(Mode(1, 1080, 2400, 60f))))
        assertEquals(0, FastScreen.pick(9, phone))
    }

    @Test fun asks() {
        val window = Robolectric.buildActivity(ComponentActivity::class.java).setup().get().window
        FastScreen.ask(window, true)
        if (android.os.Build.VERSION.SDK_INT >= 35) assertEquals(false, window.isFrameRatePowerSavingsBalanced)
        FastScreen.ask(window, false)
        if (android.os.Build.VERSION.SDK_INT >= 35) assertEquals(true, window.isFrameRatePowerSavingsBalanced)
        assertEquals(0, window.attributes.preferredDisplayModeId)
    }
}
