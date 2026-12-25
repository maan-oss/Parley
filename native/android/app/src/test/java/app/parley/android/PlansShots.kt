package app.parley.android

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import app.parley.android.ui.AppRoot
import app.parley.android.ui.theme.ParleyTheme
import com.github.takahirom.roborazzi.captureRoboImage
import kotlinx.coroutines.runBlocking
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.util.UUID

/** Plans, the time wheel and the story screens, on the sizes of phone people have (PLANS agent's shots: pl-*.png). */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w360dp-h780dp-xxhdpi")
class PlansShots {
    @get:Rule val compose = createComposeRule()
    private val shots = System.getProperty("parley.shots") ?: "build/shots"
    private fun shot(n: String) { compose.waitForIdle(); compose.onRoot().captureRoboImage("$shots/pl-$n.png") }
    private fun me() = runBlocking { ParleyApp.instance.repo.signUp("Mia Chen", "mia" + UUID.randomUUID().toString().take(6), "Correct horse 7 battery!", "1990-01-01", "AU", "en", null) }
    private fun show(content: @Composable (app.parley.android.ui.nav.Navigator) -> Unit) = compose.setContent {
        ParleyTheme(false) {
            val scope = androidx.compose.runtime.rememberCoroutineScope()
            content(androidx.compose.runtime.remember { app.parley.android.ui.nav.Navigator(scope) })
        }
    }
    private fun file(name: String): android.net.Uri {
        val f = java.io.File(ParleyApp.instance.cacheDir, name)
        javaClass.getResourceAsStream("/$name")!!.use { i -> f.outputStream().use { i.copyTo(it) } }
        return android.net.Uri.fromFile(f)
    }

    private fun text(tag: String) {
        me()
        show { app.parley.android.ui.updates.TextStatusComposer(it) }
        shot("$tag-text")
        compose.onNodeWithContentDescription("Update text").performTextInput("Sunrise swim done. The water was perfect")
        compose.onNodeWithContentDescription("Backgrounds").performClick()
        compose.mainClock.advanceTimeBy(900)
        shot("$tag-text-colour")
    }
    @Test fun text360() = text("360")
    @Test @Config(qualifiers = "w412dp-h915dp-xxhdpi") fun text412() = text("412")
    @Test @Config(qualifiers = "w360dp-h640dp-xhdpi") fun textSmall() = text("640")

    private fun photo(tag: String) {
        me()
        show { app.parley.android.ui.updates.PhotoStatusComposer(it, file("editor-photo.jpg")) }
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Draw").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(900)
        shot("$tag-photo")
    }
    @Test fun photo360() = photo("360")
    @Test @Config(qualifiers = "w412dp-h915dp-xxhdpi") fun photo412() = photo("412")
    @Test @Config(qualifiers = "w360dp-h640dp-xhdpi") fun photoSmall() = photo("640")

    /** The photo moved and sized on its card with two fingers, then written on, then cropped; then the drawing tools. */
    @Test fun photoWork() {
        me()
        show { app.parley.android.ui.updates.PhotoStatusComposer(it, file("editor-photo.jpg")) }
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Draw").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(900)
        compose.onRoot().performTouchInput { pinch(Offset(width * .45f, height * .4f), Offset(width * .2f, height * .3f), Offset(width * .55f, height * .4f), Offset(width * .8f, height * .5f)) }
        compose.mainClock.advanceTimeBy(500); shot("work-1-pinched")
        compose.onNodeWithContentDescription("Undo").performClick()
        compose.mainClock.advanceTimeBy(500)
        compose.onNodeWithContentDescription("Filters").performClick()
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Mono").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithContentDescription("Warm").performClick(); repeat(20) { compose.mainClock.advanceTimeBy(50); Thread.sleep(30) }; shot("work-0-filter")
        compose.onNodeWithContentDescription("Filters").performClick(); compose.mainClock.advanceTimeBy(500)
        compose.onNodeWithContentDescription("Add text").performClick(); compose.mainClock.advanceTimeBy(500)
        compose.onNodeWithContentDescription("Text").performTextInput("Bondi at dusk"); compose.mainClock.advanceTimeBy(600); shot("work-2-writing")
        compose.onNodeWithText("Done").performClick(); compose.mainClock.advanceTimeBy(600); shot("work-3-written")
        compose.onNodeWithContentDescription("Draw").performClick(); compose.mainClock.advanceTimeBy(800); shot("work-4-draw")
        compose.onNodeWithText("Done").performClick(); compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithContentDescription("Crop and zoom").performClick(); compose.mainClock.advanceTimeBy(900); shot("work-5-crop")
    }

    @Test fun chatPhoto() {
        show { app.parley.android.ui.thread.PhotoEditor(file("editor-photo.jpg"), allowViewOnce = true, sendLabel = "Send photo", maxCaption = 1000, allowOriginal = true, onCancel = {}) { } }
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Draw").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(900); shot("chat-photo")
    }

    @Test fun collage() {
        me()
        show { app.parley.android.ui.updates.CollageComposer(it, listOf("col1.jpg", "col2.jpg", "col3.jpg").map(::file)) }
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Photo 3 of 3").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(900); shot("collage")
        compose.onNodeWithContentDescription("Photo 1 of 3").performClick(); compose.mainClock.advanceTimeBy(700); shot("collage-picked")
    }

    @Test fun video() {
        me()
        val ctx = ParleyApp.instance
        val uri = android.net.Uri.fromFile(java.io.File(ctx.cacheDir, "clip.mp4").apply { writeBytes(ByteArray(4096)) })
        val ds = org.robolectric.shadows.util.DataSource.toDataSource(ctx, uri)
        for ((k, v) in listOf(android.media.MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH to "1280", android.media.MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT to "720", android.media.MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION to "0", android.media.MediaMetadataRetriever.METADATA_KEY_DURATION to "12000", android.media.MediaMetadataRetriever.METADATA_KEY_BITRATE to "2900000"))
            org.robolectric.shadows.ShadowMediaMetadataRetriever.addMetadata(ds, k, v)
        for (k in 0 until 10) org.robolectric.shadows.ShadowMediaMetadataRetriever.addScaledFrame(ds, ((k + 0.5) / 10 * 12.0 * 1_000_000).toLong(), 160, 160, javaClass.getResourceAsStream("/vframe$k.png")!!.use { android.graphics.BitmapFactory.decodeStream(it) })
        show { app.parley.android.ui.updates.VideoStatusEditor(it, uri) }
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Crop and zoom").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(1200); shot("video")
        compose.onNodeWithContentDescription("Crop and zoom").performClick(); compose.mainClock.advanceTimeBy(1200); shot("video-crop")
    }

    private fun panels(tag: String, dark: Boolean) {
        me()
        compose.setContent { ParleyTheme(dark) { androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.background(app.parley.android.ui.theme.P.colors.surface)) { app.parley.android.ui.thread.EmojiPanel(onPick = {}, onSticker = {}, onCreateSticker = {}, onGif = {}, onMakeGif = {}, height = androidx.compose.ui.unit.Dp(330f)) } } }
        compose.mainClock.advanceTimeBy(1500); shot("$tag-emoji")
        compose.onRoot().performTouchInput { swipeUp(startY = height * .7f, endY = height * .25f, durationMillis = 300) }
        compose.mainClock.advanceTimeBy(900); shot("$tag-emoji-scrolled")
        compose.onNodeWithText("Stickers").performClick(); repeat(30) { compose.mainClock.advanceTimeBy(50); Thread.sleep(30) }; shot("$tag-stickers")
    }
    @Test fun panelsLight() = panels("light", false)
    @Test fun panelsDark() = panels("dark", true)

    /** The wheel, dragged and thrown, its steps told once each and its end exactly on a row. */
    @Test fun wheel() {
        var at = java.util.Calendar.getInstance().apply { set(2026, 11, 24, 13, 27, 0) }.timeInMillis
        val state = androidx.compose.runtime.mutableStateOf(at)
        compose.setContent { ParleyTheme(false) { androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.then(androidx.compose.ui.Modifier)) { app.parley.android.ui.calls.TimeWheels(state.value) { state.value = it } } } }
        shot("wheel-0")
        compose.mainClock.autoAdvance = false
        val w = compose.onNodeWithContentDescription("Minute")
        w.performTouchInput { down(center); repeat(5) { moveBy(Offset(0f, -40f)); advanceEventTime(16) } }
        compose.mainClock.advanceTimeByFrame(); shot("wheel-1-dragging")
        w.performTouchInput { repeat(4) { moveBy(Offset(0f, -50f), 12) }; up() }
        repeat(8) { compose.mainClock.advanceTimeByFrame() }
        shot("wheel-2-running")
        repeat(150) { compose.mainClock.advanceTimeByFrame() }
        shot("wheel-3-settled")
        println("wheel minute " + java.util.Calendar.getInstance().apply { timeInMillis = state.value }.get(java.util.Calendar.MINUTE))
    }

    /** The shared album, from its photos lying loose to one person's, held and let go with a finger. */
    private fun album(tag: String, dark: Boolean) {
        val names = listOf("Theo", "Priya", "Sam", "Ines")
        val pics = (1..26).map { i -> app.parley.android.ui.chats.AlbumPhoto("p$i", names[(i * 7 / 3) % 4], 1_796_000_000_000L + i * 14_400_000L) }
        val art = (16..39).map { n -> ParleyApp.instance.assets.open("plan-covers/t$n.webp").use { android.graphics.BitmapFactory.decodeStream(it) }.let { it.asImageBitmap() } }
        app.parley.android.ui.chats.PlanPhotos.keepForTests("trip", pics.mapIndexed { i, p -> p.id to art[i % art.size] })
        app.parley.android.ui.chats.PlanAlbumDrawer.show(app.parley.android.ui.chats.AlbumOf("trip", "k", "Dolomites", pics) { w -> app.parley.android.ui.chats.AlbumFace(w, names.indexOf(w) * 80 + 20, "") })
        compose.setContent { ParleyTheme(dark) { app.parley.android.ui.chats.PlanAlbumDrawer.Host() } }
        compose.mainClock.autoAdvance = false
        fun run(ms: Long) { repeat((ms / 48).toInt() + 1) { androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications(); compose.mainClock.advanceTimeBy(48) } }
        fun snap(n: String) = compose.onRoot().captureRoboImage("$shots/pl-$tag-album-$n.png")
        run(3000); snap("1-loose")
        compose.onRoot().performTouchInput { down(Offset(width / 2f, height * .5f)) }
        run(1000); snap("2-held")
        compose.onRoot().performTouchInput { up() }
        run(1500); snap("3-let-go")
        compose.onRoot().performTouchInput { down(Offset(width / 2f, height * .5f)) }
        run(6000); compose.onRoot().performTouchInput { up() }
        run(1500); snap("4-all")
        compose.onNodeWithText("See all 26 photos").performClick()
        run(2500); snap("5-people")
        compose.onAllNodesWithContentDescription("Theo")[0].performClick()
        run(2500); snap("6-person")
        compose.onNodeWithContentDescription("When it was taken").performTouchInput { swipeLeft(startX = width * .8f, endX = width * .4f, durationMillis = 200) }
        run(90); snap("7-moving"); run(2000); snap("8-moved")
        compose.onAllNodesWithContentDescription("Back").let { it[it.fetchSemanticsNodes().size - 1] }.performClick()
        run(200); snap("9-closing"); run(1500); snap("10-back"); app.parley.android.ui.chats.PlanAlbumDrawer.close()
    }
    @Test fun albumLight() = album("light", false)
    @Test fun albumDark() = album("dark", true)

    @Test fun costs() {
        fun cost(what: String, cents: Long, vararg with: String) = org.json.JSONObject().put("what", what).put("cents", cents).apply { if (with.isNotEmpty()) put("with", org.json.JSONArray(with.toList())) }
        fun who(id: String, name: String, vararg paid: org.json.JSONObject) = app.parley.android.ui.chats.Person(id, org.json.JSONObject().put("name", name).put("choice", "yes").put("paid", org.json.JSONArray(paid.toList())))
        val people = listOf(who("me", "Mia", cost("Tram tickets", 1840), cost("Dinner at the port", 9650)), who("t", "Theo", cost("Boat for the day", 24000)), who("p", "Priya"), who("s", "Sam", cost("Groceries", 5210)))
        compose.setContent { ParleyTheme(false) { androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.theme.LocalPalette provides app.parley.android.ui.chats.invitePalette(app.parley.android.ui.theme.P.colors)) {
            androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.background(androidx.compose.ui.graphics.Color(0xFF23384A))) {
                app.parley.android.ui.chats.PlanCosts(org.json.JSONObject().put("currency", "EUR").put("title", "Lisbon"), people, "me", "me", 200, false, androidx.compose.ui.graphics.Color(0xFFBFE0FF), androidx.compose.ui.graphics.Color(0xFF23384A), androidx.compose.ui.Modifier, {}) { }
            } } } }
        compose.mainClock.advanceTimeBy(1500); shot("costs")
    }

    /** A plan's bare link in the chat with yourself reads as the plan's name in the list. */
    @Test fun planRow() {
        me()
        val repo = ParleyApp.instance.repo
        val start = System.currentTimeMillis() + 5 * 86_400_000L
        val plan = org.json.JSONObject().put("v", 1).put("title", "Drive down the coast").put("times", org.json.JSONArray().put(org.json.JSONObject().put("start", start))).put("fixed", 0).put("bring", org.json.JSONArray()).put("cover", 3)
        val made = org.json.JSONObject(runBlocking { repo.engine.makePlan(plan.toString(), "Mia Chen") })
        runBlocking { val self = repo.openDirect(repo.me.value!!.id)!!; repo.send(self, made.getString("link"), null); repo.refresh() }
        app.parley.android.ui.Tabs.current
        compose.setContent { ParleyTheme(false) { app.parley.android.ui.AppRoot() } }
        compose.waitUntil(20_000) { compose.onAllNodes(androidx.compose.ui.test.hasText("Drive down the coast", substring = true)).fetchSemanticsNodes().isNotEmpty() }
        assert(compose.onAllNodes(androidx.compose.ui.test.hasText("/plan/", substring = true)).fetchSemanticsNodes().isEmpty())
        compose.mainClock.advanceTimeBy(900); shot("plan-row")
    }

    /** Eight photos: the first across the top, then left and right in turn, one left over across its own row. */
    @Test fun collageMany() {
        me()
        show { app.parley.android.ui.updates.CollageComposer(it, List(8) { i -> listOf("col1.jpg", "col2.jpg", "col3.jpg", "editor-photo.jpg")[i % 4] }.map(::file)) }
        compose.waitUntil(20_000) { compose.onAllNodesWithContentDescription("Photo 8 of 8").fetchSemanticsNodes().isNotEmpty() }
        compose.mainClock.advanceTimeBy(900); shot("collage-8")
    }

    /** A sticker held, the finger slid to another, let go; then held on for its menu; and the delete key, pressed and held. */
    @Test fun peek() {
        me()
        var gone = 0
        compose.setContent { ParleyTheme(false) { androidx.compose.foundation.layout.Box(androidx.compose.ui.Modifier.then(androidx.compose.ui.Modifier)) {
            androidx.compose.foundation.layout.Column {
                androidx.compose.foundation.layout.Spacer(androidx.compose.ui.Modifier.then(androidx.compose.foundation.layout.PaddingValues(top = androidx.compose.ui.unit.Dp(330f)).let { p -> androidx.compose.ui.Modifier.padding(p) }))
                app.parley.android.ui.thread.EmojiPanel(onPick = {}, onSticker = {}, onCreateSticker = {}, onGif = {}, onMakeGif = {}, onDelete = { gone++ }, height = androidx.compose.ui.unit.Dp(440f))
            }
            app.parley.android.ui.thread.StickerPeek.Host()
        } } }
        compose.mainClock.advanceTimeBy(1500); shot("delete-key")
        compose.mainClock.autoAdvance = false
        fun run(ms: Long) { repeat((ms / 16).toInt()) { androidx.compose.runtime.snapshots.Snapshot.sendApplyNotifications(); compose.mainClock.advanceTimeBy(16) } }
        compose.onNodeWithContentDescription("Delete").performTouchInput { down(center) }; run(1200)
        compose.onNodeWithContentDescription("Delete").performTouchInput { up() }; run(200)
        println("wheel deleted $gone"); assert(gone in 6..14)
        compose.onNodeWithText("Stickers").performClick(); repeat(30) { run(48); Thread.sleep(30) }
        val stickers = compose.onAllNodes(hasContentDescription("Send sticker", substring = true))
        val a = stickers[0].fetchSemanticsNode().boundsInRoot.center; val b = stickers[2].fetchSemanticsNode().boundsInRoot.center
        compose.onRoot().performTouchInput { down(a) }; run(500); Thread.sleep(300); run(300); compose.onRoot().captureRoboImage("$shots/pl-peek-1.png")
        val first = app.parley.android.ui.thread.StickerPeek.shown?.ref
        compose.onRoot().performTouchInput { repeat(8) { moveTo(androidx.compose.ui.geometry.lerp(a, b, (it + 1) / 8f), 16) } }; run(300); Thread.sleep(300); run(100)
        val second = app.parley.android.ui.thread.StickerPeek.shown?.ref
        compose.onRoot().captureRoboImage("$shots/pl-peek-2.png")
        compose.onRoot().performTouchInput { up() }; run(400)
        println("wheel peek $first to $second then ${app.parley.android.ui.thread.StickerPeek.shown?.ref}")
        assert(first != null && second != null && first != second && app.parley.android.ui.thread.StickerPeek.shown == null)
        compose.onRoot().performTouchInput { down(a) }; run(1400); compose.onRoot().performTouchInput { up() }; run(500)
        assert(app.parley.android.ui.thread.StickerPeek.menu)
        compose.onRoot().captureRoboImage("$shots/pl-peek-3.png")
        compose.onNodeWithText("Add to favourites").performClick(); run(400)
        assert(app.parley.android.ui.thread.StickerPeek.shown == null && app.parley.android.ui.thread.StickerShelf.favourites().isNotEmpty())
    }
}
