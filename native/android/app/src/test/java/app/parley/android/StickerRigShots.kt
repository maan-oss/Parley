package app.parley.android

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import app.parley.android.ui.thread.StickerRig
import org.json.JSONObject
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** Every sticker drawn by StickerRig.kt, to lay beside the website's (lib/sticker-rig.ts): at rest and part way through its loop. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], application = android.app.Application::class)
class StickerRigShots {
    private val live = generateSequence(File(".").absoluteFile) { it.parentFile }.map { File(it, "public/stickers/live") }.first { it.isDirectory }

    @Test fun every() {
        val specs = JSONObject(File(live, "rigs.json").readText())
        val ids = specs.keys().asSequence().sorted().toList()
        check(ids.size == 120) { "${ids.size} stickers" }
        val cell = 192
        val sheets = PHASES.map { Bitmap.createBitmap(15 * cell, 8 * cell, Bitmap.Config.ARGB_8888).also { b -> b.eraseColor(android.graphics.Color.rgb(214, 218, 226)) } }
        ids.forEachIndexed { i, id ->
            val art = BitmapFactory.decodeFile(File(live, "$id.webp").path, BitmapFactory.Options().apply { inSampleSize = 2 })
            val rig = StickerRig(specs.getJSONObject(id))
            PHASES.forEachIndexed { k, p -> Canvas(sheets[k]).run { translate((i % 15 * cell).toFloat(), (i / 15 * cell).toFloat()); rig.draw(this, art, p, cell.toFloat()) } }
            art.recycle()
        }
        // The loop joins: its end is where it began.
        val a = BitmapFactory.decodeFile(File(live, "${ids[0]}.webp").path)
        for (id in ids.take(12)) {
            val rig = StickerRig(specs.getJSONObject(id))
            val (x, y) = listOf(0f, 0.99999f).map { p -> Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888).also { rig.draw(Canvas(it), a, p, 96f) } }
            var far = 0
            for (u in 0 until 96 step 3) for (v in 0 until 96 step 3) if (kotlin.math.abs((x.getPixel(u, v) ushr 24) - (y.getPixel(u, v) ushr 24)) > 40) far++
            check(far < 12) { "$id jumps at the join: $far" }
        }
        val out = File(live.parentFile!!.parentFile!!.parentFile, "native/shots").apply { mkdirs() }
        PHASES.forEachIndexed { k, p -> File(out, "906-rig-${(p * 100).toInt()}.png").outputStream().use { sheets[k].compress(Bitmap.CompressFormat.PNG, 100, it) } }
    }

    private companion object { val PHASES = listOf(0f, 0.3f) }
}
