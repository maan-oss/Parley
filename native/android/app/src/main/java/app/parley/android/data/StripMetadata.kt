package app.parley.android.data

import java.io.ByteArrayOutputStream

/**
 * lib/media/strip-metadata.ts: a photo sent as the original file goes without where it was taken or what took it. JPEG loses
 * its Exif (all but which way up it is), XMP, Photoshop data and comments; PNG its text, Exif and time chunks; WebP its EXIF
 * and XMP chunks. The picture's own bytes are not touched. Null when the file isn't one of these or can't be read.
 */
object StripMetadata {
    fun bytes(b: ByteArray): ByteArray? = when {
        b.size > 2 && u(b, 0) == 0xff && u(b, 1) == 0xd8 -> jpeg(b)
        b.size > 8 && u(b, 0) == 0x89 && ascii(b, 1, "PNG") -> png(b)
        b.size > 12 && ascii(b, 0, "RIFF") && ascii(b, 8, "WEBP") -> webp(b)
        else -> null
    }

    private fun u(b: ByteArray, at: Int) = b[at].toInt() and 0xff
    private fun ascii(b: ByteArray, at: Int, s: String) = at + s.length <= b.size && s.indices.all { u(b, at + it) == s[it].code }

    // The one thing kept from the Exif block: which way up the picture is (1 to 8).
    private fun orientationOf(seg: ByteArray): Int {
        if (!ascii(seg, 0, "Exif\u0000\u0000")) return 1
        val t = 6
        if (seg.size < t + 8) return 1
        val little = u(seg, t) == 0x49 && u(seg, t + 1) == 0x49
        fun u16(at: Int) = if (little) u(seg, at) or (u(seg, at + 1) shl 8) else (u(seg, at) shl 8) or u(seg, at + 1)
        fun u32(at: Int): Long = if (little) (u(seg, at).toLong() or (u(seg, at + 1).toLong() shl 8) or (u(seg, at + 2).toLong() shl 16) or (u(seg, at + 3).toLong() shl 24))
        else ((u(seg, at).toLong() shl 24) or (u(seg, at + 1).toLong() shl 16) or (u(seg, at + 2).toLong() shl 8) or u(seg, at + 3).toLong())
        val ifd = t + u32(t + 4).toInt()
        if (ifd < 0 || ifd + 2 > seg.size) return 1
        val count = u16(ifd)
        for (i in 0 until count) {
            val e = ifd + 2 + i * 12
            if (e + 12 > seg.size) break
            if (u16(e) == 0x0112) { val v = u16(e + 8); return if (v in 1..8) v else 1 }
        }
        return 1
    }

    private fun orientationBlock(o: Int): ByteArray {
        val payload = byteArrayOf(0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0x00, 0x2a, 0, 0, 0, 0x08, 0x00, 0x01, 0x01, 0x12, 0x00, 0x03, 0, 0, 0, 0x01, 0x00, o.toByte(), 0, 0, 0, 0, 0, 0)
        val len = payload.size + 2
        return byteArrayOf(0xff.toByte(), 0xe1.toByte(), (len shr 8).toByte(), (len and 0xff).toByte()) + payload
    }

    private fun jpeg(b: ByteArray): ByteArray? {
        val parts = ArrayList<ByteArray>()
        parts.add(b.copyOfRange(0, 2))
        var at = 2
        var changed = false
        var orientation = 1
        var insertAt = 1
        while (at + 4 <= b.size) {
            if (u(b, at) != 0xff) return null
            val marker = u(b, at + 1)
            if (marker == 0xff) { at++; continue }
            if (marker == 0xda) { parts.add(b.copyOfRange(at, b.size)); break }
            if (marker == 0x01 || marker in 0xd0..0xd7) { parts.add(b.copyOfRange(at, at + 2)); at += 2; continue }
            val len = (u(b, at + 2) shl 8) or u(b, at + 3)
            if (len < 2 || at + 2 + len > b.size) return null
            val payload = b.copyOfRange(at + 4, at + 2 + len)
            val exif = marker == 0xe1 && ascii(payload, 0, "Exif\u0000\u0000")
            val xmp = marker == 0xe1 && (ascii(payload, 0, "http://ns.adobe.com/xap/1.0/") || ascii(payload, 0, "http://ns.adobe.com/xmp/extension/"))
            if (exif) orientation = orientationOf(payload)
            if (exif || xmp || marker == 0xed || marker == 0xfe) changed = true
            else {
                parts.add(b.copyOfRange(at, at + 2 + len))
                if (marker == 0xe0) insertAt = parts.size
            }
            at += 2 + len
        }
        if (!changed) return b
        if (orientation != 1) parts.add(insertAt, orientationBlock(orientation))
        return join(parts)
    }

    private val PNG_DROP = setOf("tEXt", "zTXt", "iTXt", "eXIf", "tIME")

    private fun png(b: ByteArray): ByteArray? {
        val parts = ArrayList<ByteArray>()
        parts.add(b.copyOfRange(0, 8))
        var at = 8
        var changed = false
        while (at + 12 <= b.size) {
            val len = ((u(b, at).toLong() shl 24) or (u(b, at + 1).toLong() shl 16) or (u(b, at + 2).toLong() shl 8) or u(b, at + 3).toLong())
            val type = String(CharArray(4) { u(b, at + 4 + it).toChar() })
            val end = at + 12 + len
            if (end > b.size) return null
            if (type in PNG_DROP) changed = true else parts.add(b.copyOfRange(at, end.toInt()))
            at = end.toInt()
            if (type == "IEND") break
        }
        return if (changed) join(parts) else b
    }

    private fun webp(b: ByteArray): ByteArray? {
        val parts = ArrayList<ByteArray>()
        var at = 12
        var changed = false
        var vp8x: ByteArray? = null
        while (at + 8 <= b.size) {
            val type = String(CharArray(4) { u(b, at + it).toChar() })
            val size = u(b, at + 4).toLong() or (u(b, at + 5).toLong() shl 8) or (u(b, at + 6).toLong() shl 16) or (u(b, at + 7).toLong() shl 24)
            val end = at + 8 + size + (size and 1)
            if (end > b.size + 1) return null
            val chunk = b.copyOfRange(at, minOf(end, b.size.toLong()).toInt())
            if (type == "EXIF" || type == "XMP ") changed = true
            else {
                if (type == "VP8X") vp8x = chunk
                parts.add(chunk)
            }
            at = end.toInt()
        }
        if (!changed) return b
        vp8x?.let { if (it.size > 8) it[8] = (it[8].toInt() and 0x0c.inv()).toByte() }
        val body = join(parts)
        val riff = body.size + 4
        val head = byteArrayOf(0x52, 0x49, 0x46, 0x46, (riff and 0xff).toByte(), ((riff shr 8) and 0xff).toByte(), ((riff shr 16) and 0xff).toByte(), ((riff shr 24) and 0xff).toByte(), 0x57, 0x45, 0x42, 0x50)
        return head + body
    }

    private fun join(parts: List<ByteArray>): ByteArray = ByteArrayOutputStream(parts.sumOf { it.size }).also { o -> parts.forEach { o.write(it) } }.toByteArray()
}
