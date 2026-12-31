package app.parley.android.data

import android.graphics.Bitmap
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.math.sqrt

/** A PDF's pages as pictures, drawn by Android itself on this phone. */
class PdfPages private constructor(private val pages: Pages) {
    /** What draws them: Android's PdfRenderer, or a stand-in where there is no Android (the screen tests). */
    interface Pages {
        /** Each page's width and height, in points. */
        val sizes: List<Pair<Int, Int>>
        fun draw(page: Int, wide: Int, tall: Int): Bitmap
        fun close()
    }
    val sizes = pages.sizes
    // PdfRenderer has one page open at a time.
    private val turn = Mutex()
    private var over = false

    /** The page (from 0) this many pixels wide, or as near it as memory bears. */
    suspend fun draw(page: Int, wide: Int, most: Int = 6_000_000): Bitmap? = withContext(Dispatchers.IO) {
        turn.withLock {
            val (w, h) = sizes.getOrNull(page) ?: return@withLock null
            if (over) return@withLock null
            val tall = wide.toDouble() * h / w
            val k = minOf(1.0, sqrt(most / (wide * tall)))
            runCatching { pages.draw(page, (wide * k).toInt().coerceAtLeast(1), (tall * k).toInt().coerceAtLeast(1)) }.getOrNull()
        }
    }
    suspend fun close() = withContext(Dispatchers.IO) { turn.withLock { if (!over) { over = true; runCatching { pages.close() } } } }

    private class Phone(file: File) : Pages {
        private val fd = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY)
        private val r = try { PdfRenderer(fd) } catch (e: Throwable) { fd.close(); throw e }
        override val sizes = (0 until r.pageCount).map { i -> r.openPage(i).use { it.width.coerceAtLeast(1) to it.height.coerceAtLeast(1) } }
        override fun draw(page: Int, wide: Int, tall: Int): Bitmap {
            val b = Bitmap.createBitmap(wide, tall, Bitmap.Config.ARGB_8888)
            b.eraseColor(android.graphics.Color.WHITE)
            r.openPage(page).use { it.render(b, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY) }
            return b
        }
        override fun close() { r.close(); fd.close() }
    }

    companion object {
        var stand: ((File) -> Pages)? = null

        /** Null for one that is locked or isn't whole. */
        suspend fun open(file: File): PdfPages? = withContext(Dispatchers.IO) { runCatching { PdfPages(stand?.invoke(file) ?: Phone(file)) }.getOrNull() }
        fun isPdf(name: String, mime: String = "") = name.endsWith(".pdf", ignoreCase = true) || mime == "application/pdf"
    }
}
