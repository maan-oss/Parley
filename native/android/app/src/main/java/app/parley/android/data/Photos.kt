package app.parley.android.data

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Build
import android.util.Base64
import java.io.ByteArrayOutputStream
import kotlin.math.max
import kotlin.math.roundToInt

/**
 * Photos as they are sent, the same as the website sends them: at most 1280 pixels on the longer side (2560 for HD), WebP at
 * 0.86, turned the right way up, with nothing else from the camera kept (no location). And a tiny preview of about a kilobyte
 * that travels sealed in the message, so the photo shows blurred before it has loaded.
 */
object Photos {
    const val STANDARD = 1280
    const val HD = 2560

    class Prepared(val bytes: ByteArray, val mime: String, val width: Int, val height: Int, val thumb: String, val bitmap: Bitmap)

    fun prepare(context: Context, uri: Uri, maxSide: Int = STANDARD): Prepared? {
        val bmp = decode(context, uri, maxSide) ?: return null
        val out = ByteArrayOutputStream()
        val webp = Build.VERSION.SDK_INT >= 30
        @Suppress("DEPRECATION")
        bmp.compress(if (webp) Bitmap.CompressFormat.WEBP_LOSSY else Bitmap.CompressFormat.JPEG, 86, out)
        return Prepared(out.toByteArray(), if (webp) "image/webp" else "image/jpeg", bmp.width, bmp.height, thumbOf(bmp), bmp)
    }

    /** Decoded at the size it is sent at, in hardware where the phone can (ImageDecoder reads the camera's rotation itself). */
    fun decode(context: Context, uri: Uri, maxSide: Int): Bitmap? = try {
        if (Build.VERSION.SDK_INT >= 28) {
            ImageDecoder.decodeBitmap(ImageDecoder.createSource(context.contentResolver, uri)) { decoder, info, _ ->
                val w = info.size.width
                val h = info.size.height
                val scale = minOf(1f, maxSide.toFloat() / max(w, h))
                decoder.setTargetSize(max(1, (w * scale).roundToInt()), max(1, (h * scale).roundToInt()))
                decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
            }
        } else {
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
            var sample = 1
            while (max(bounds.outWidth, bounds.outHeight) / (sample * 2) >= maxSide) sample *= 2
            val raw = context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = sample }) }?.let { upright(context, uri, it) }
            raw?.let {
                val scale = minOf(1f, maxSide.toFloat() / max(it.width, it.height))
                if (scale < 1f) Bitmap.createScaledBitmap(it, (it.width * scale).roundToInt(), (it.height * scale).roundToInt(), true) else it
            }
        }
    } catch (e: Exception) {
        null
    }

    /** Turned as the camera was held: BitmapFactory leaves that to whoever reads the picture, and a portrait photo went out on its side. */
    private fun upright(context: Context, uri: Uri, b: Bitmap): Bitmap {
        val how = runCatching { context.contentResolver.openInputStream(uri)?.use { android.media.ExifInterface(it).getAttributeInt(android.media.ExifInterface.TAG_ORIENTATION, 1) } }.getOrNull() ?: 1
        val m = android.graphics.Matrix()
        when (how) {
            2 -> m.setScale(-1f, 1f)
            3 -> m.setRotate(180f)
            4 -> m.setScale(1f, -1f)
            5 -> { m.setRotate(90f); m.postScale(-1f, 1f) }
            6 -> m.setRotate(90f)
            7 -> { m.setRotate(-90f); m.postScale(-1f, 1f) }
            8 -> m.setRotate(-90f)
            else -> return b
        }
        return Bitmap.createBitmap(b, 0, 0, b.width, b.height, m, true)
    }

    /** The tiny preview: 28 pixels on the longer side, as a data: URL (lib/media/image.ts tinyThumb). */
    fun thumbOf(bmp: Bitmap): String {
        for (side in intArrayOf(28, 20)) {
            val scale = side.toFloat() / max(bmp.width, bmp.height)
            val small = Bitmap.createScaledBitmap(bmp, max(1, (bmp.width * scale).roundToInt()), max(1, (bmp.height * scale).roundToInt()), true)
            val out = ByteArrayOutputStream()
            val webp = Build.VERSION.SDK_INT >= 30
            @Suppress("DEPRECATION")
            small.compress(if (webp) Bitmap.CompressFormat.WEBP_LOSSY else Bitmap.CompressFormat.JPEG, 50, out)
            val url = "data:image/${if (webp) "webp" else "jpeg"};base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
            if (url.length <= 1400) return url
        }
        return ""
    }

    /** A data: URL's picture (a message's tiny preview). */
    fun fromDataUrl(url: String): Bitmap? {
        val comma = url.indexOf(',')
        if (!url.startsWith("data:image/") || comma < 0) return null
        return try {
            val bytes = Base64.decode(url.substring(comma + 1), Base64.DEFAULT)
            BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
        } catch (e: Exception) {
            null
        }
    }
}
