package app.parley.android.data

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns
import androidx.core.content.FileProvider
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

/** Documents: picked from the phone to send, and opened from a chat in whatever app the phone has for them. */
object Documents {
    class Picked(val file: File, val name: String, val mime: String, val size: Long)

    /** A copy of a picked file in this app's cache, with its name and type as the phone gave them. */
    suspend fun copy(context: Context, uri: Uri, named: String? = null): Picked? = withContext(Dispatchers.IO) {
        try {
            val r = context.contentResolver
            var name = t("thread.preview.document")
            var size = -1L
            r.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null)?.use { c ->
                if (c.moveToFirst()) {
                    c.getString(0)?.let { name = it }
                    if (!c.isNull(1)) size = c.getLong(1)
                }
            }
            val mime = r.getType(uri) ?: "application/octet-stream"
            val dir = File(context.cacheDir, "outgoing").apply { mkdirs() }
            val out = File(dir, "doc-${System.nanoTime()}")
            r.openInputStream(uri)?.use { input -> out.outputStream().use { input.copyTo(it, 1 shl 16) } } ?: return@withContext null
            Picked(out, (named ?: name).take(200), if (named != null && named.endsWith(".pdf")) "application/pdf" else mime, if (size >= 0) size else out.length())
        } catch (e: Exception) {
            null
        }
    }

    /** Where a document from a chat is kept once opened: its own folder, so its name stays as the sender gave it. */
    fun fileFor(context: Context, messageId: String, name: String): File {
        val safe = name.replace(Regex("[/\\\u0000]"), "_").ifBlank { "Document" }
        return File(File(context.cacheDir, "docs/$messageId").apply { mkdirs() }, safe)
    }

    /** Shows a document in the app the phone has for its type. False when there is none. */
    fun open(context: Context, file: File, mime: String): Boolean {
        val uri = FileProvider.getUriForFile(context, context.packageName + ".files", file)
        val intent = Intent(Intent.ACTION_VIEW).setDataAndType(uri, mime.ifBlank { "application/octet-stream" }).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        return try {
            context.startActivity(Intent.createChooser(intent, null).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            true
        } catch (e: Exception) {
            false
        }
    }

    /** "2.4 MB", "640 KB". */
    fun sizeText(bytes: Long): String = when {
        bytes >= 1024L * 1024 * 1024 -> "%.1f GB".format(bytes / 1024.0 / 1024 / 1024)
        bytes >= 1024L * 1024 -> "%.1f MB".format(bytes / 1024.0 / 1024)
        bytes >= 1024 -> "${bytes / 1024} KB"
        else -> "$bytes bytes"
    }
}
