package app.parley.android.data

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.net.Uri
import android.provider.OpenableColumns
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.nio.ByteBuffer
import java.nio.charset.CodingErrorAction
import java.util.Calendar
import java.util.UUID
import java.util.zip.ZipEntry
import java.util.zip.ZipFile

/**
 * Reading a chat export from another app (the website's lib/import): WhatsApp's .zip or .txt, Telegram Desktop's result.json, a
 * Messenger or Instagram download, an iMessage chat.db or sms.db. All of it happens on this phone; each chat goes to the
 * engine (imports.rs), which keeps it and seals it to the account's other devices. The parsers are the website's, line for
 * line, so a file reads the same here as there.
 */
object ImportReader {
    data class Msg(val at: Long, val from: String, var kind: String, var text: String, val media: String? = null)
    data class Parsed(val title: String, val messages: List<Msg>, val senders: List<String>)
    data class PlanChat(val source: String, val title: String, val me: String, val senders: List<String>, val messages: List<Msg>)
    class Plan(val name: String, val chats: List<PlanChat>, val zip: ZipFile?, private val temp: List<File>) : AutoCloseable {
        override fun close() {
            runCatching { zip?.close() }
            temp.forEach { it.delete() }
        }
    }
    data class Result(val chats: Int, val messages: Int, val media: Int, val missing: Int)
    class NotAnExport : Exception("not an export")

    // ----- WhatsApp (whatsapp.ts) -----

    private val INVISIBLE = Regex("[‎‏‪-‮⁦-⁩﻿]")
    private const val SP = "[\\s  -   　]"
    private val ANDROID = Regex("^(\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}),? (\\d{1,2}[:.]\\d{2}(?:[:.]\\d{2})?)(?:$SP?([AaPp])\\.?[Mm]\\.?)? - (.*)$")
    private val IOS = Regex("^\\[(\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}),? (\\d{1,2}[:.]\\d{2}(?:[:.]\\d{2})?)(?:$SP?([AaPp])\\.?[Mm]\\.?)?] (.*)$")
    private val OMITTED = Regex("^<?(?:media|image|video|audio|voice|sticker|gif|document|contact card) omitted>?$", RegexOption.IGNORE_CASE)

    private class Raw(val a: Int, val b: Int, val c: Int, val time: String, val meridiem: String?, val rest: String)

    private fun startOf(line: String): Raw? {
        val m = ANDROID.find(line) ?: IOS.find(line) ?: return null
        val (date, time, meridiem, rest) = m.destructured
        val p = date.split('/', '.', '-').map { it.toIntOrNull() ?: 0 }
        return Raw(p[0], p[1], p[2], time, meridiem.ifEmpty { null }?.lowercase(), rest)
    }

    private fun dayFirst(lines: List<Raw>): Boolean {
        var firstIsDay = false
        var secondIsDay = false
        for (l in lines) {
            if (l.a > 12) firstIsDay = true
            if (l.b > 12) secondIsDay = true
        }
        return !(secondIsDay && !firstIsDay)
    }

    private fun timeOf(time: String, meridiem: String?): Triple<Int, Int, Int> {
        val parts = time.split(':', '.').map { it.toIntOrNull() ?: 0 }
        var h = parts[0]
        if (meridiem == "p" && h < 12) h += 12
        if (meridiem == "a" && h == 12) h = 0
        return Triple(h, parts[1], parts.getOrElse(2) { 0 })
    }

    private fun splitSender(rest: String): Pair<String, String>? {
        val i = rest.indexOf(": ")
        if (i <= 0) return null
        val from = rest.substring(0, i).replace(Regex("^~\\s*"), "").replace(' ', ' ').trim()
        if (from.isEmpty()) return null
        return from to rest.substring(i + 2)
    }

    private fun attachedFile(text: String): String? {
        val t = text.trim()
        Regex("^(.+?) \\(file attached\\)$").find(t)?.let { return it.groupValues[1].trim() }
        Regex("^<attached: (.+)>$").find(t)?.let { return it.groupValues[1].trim() }
        return null
    }

    /** The phone's local time for a date as written, rolling over as JavaScript's Date does (a 31 February is 3 March). */
    private fun local(y: Int, mo: Int, d: Int, h: Int, mi: Int, s: Int): Long =
        Calendar.getInstance().apply { clear(); set(y, mo - 1, d, h, mi, s) }.timeInMillis

    fun parseWhatsApp(source: String, title: String = "WhatsApp chat"): Parsed {
        // An iPhone export marks WhatsApp's own notices (the encryption notice, "changed the group name"…) with an invisible
        // left-to-right mark straight after the name; it is kept as a sign (\u0001) while the other invisible marks go.
        val raw = source.replace("\r\n", "\n").replace('\r', '\n').replace(": \u200e", ": \u0001").replace(INVISIBLE, "")
        val lines = raw.split('\n').map { it to startOf(it) }
        val first = dayFirst(lines.mapNotNull { it.second })
        val out = ArrayList<Msg>()
        for ((line, start) in lines) {
            if (start != null) {
                val (day, month, year) = if (first) Triple(start.a, start.b, start.c) else Triple(start.b, start.a, start.c)
                val full = if (year < 100) 2000 + year else year
                val (h, mi, s) = timeOf(start.time, start.meridiem)
                val at = local(full, month, day, h, mi, s)
                val sender = splitSender(start.rest)
                if (sender == null) { out += Msg(at, "", "system", start.rest); continue }
                val (from, marked) = sender
                val notice = marked.startsWith('\u0001')
                val body = marked.removePrefix("\u0001").replace("\u0001", "")
                val media = attachedFile(body)
                if (notice && media == null && !OMITTED.matches(body.trim())) { out += Msg(at, "", "system", body); continue }
                out += when {
                    media != null -> Msg(at, from, "media", "", media)
                    OMITTED.matches(body.trim()) -> Msg(at, from, "media", "")
                    else -> Msg(at, from, "text", body)
                }
            } else if (out.isNotEmpty() && line.isNotEmpty()) {
                // A line that starts no message belongs to the one before it.
                val last = out.last()
                last.text = if (last.text.isNotEmpty()) "${last.text}\n$line" else line
                if (last.kind == "media" && last.text.isNotEmpty()) last.kind = if (last.media != null) "media" else "text"
            }
        }
        return Parsed(title, out, senderList(out))
    }

    fun senderList(messages: List<Msg>): List<String> {
        val count = LinkedHashMap<String, Int>()
        for (m in messages) if (m.from.isNotEmpty() && m.kind != "system") count[m.from] = (count[m.from] ?: 0) + 1
        return count.entries.sortedByDescending { it.value }.map { it.key }
    }

    fun titleFromFileName(name: String): String {
        val base = name.replace(Regex("\\.(zip|txt)$", RegexOption.IGNORE_CASE), "")
        val m = Regex("^WhatsApp Chat (?:-|with) (.+)$", RegexOption.IGNORE_CASE).find(base)
        return (m?.groupValues?.get(1) ?: base).trim().ifEmpty { "WhatsApp chat" }
    }

    // ----- Telegram (telegram.ts) -----

    private fun tgText(v: Any?): String = when (v) {
        is String -> v
        is JSONArray -> (0 until v.length()).joinToString("") { i ->
            when (val p = v.opt(i)) { is String -> p; is JSONObject -> p.optString("text"); else -> "" }
        }
        else -> ""
    }

    private fun tgTime(date: String): Long? = runCatching {
        java.time.LocalDateTime.parse(date).atZone(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli()
    }.getOrNull() ?: runCatching { java.time.OffsetDateTime.parse(date).toInstant().toEpochMilli() }.getOrNull()

    private fun tgChat(chat: JSONObject, fallback: String): Parsed {
        val out = ArrayList<Msg>()
        val list = chat.optJSONArray("messages") ?: JSONArray()
        for (i in 0 until list.length()) {
            val m = list.optJSONObject(i) ?: continue
            val at = m.optString("date").takeIf { it.isNotEmpty() }?.let(::tgTime) ?: continue
            if (m.optString("type") == "service") {
                val who = m.optString("actor").ifEmpty { m.optString("from") }
                out += Msg(at, "", "system", listOf(who, m.optString("action")).filter { it.isNotEmpty() }.joinToString(" "))
                continue
            }
            val from = m.optString("from").trim()
            val file = m.optString("photo").ifEmpty { m.optString("file") }
            val text = tgText(m.opt("text"))
            out += when {
                file.isNotEmpty() && file != "(File not included. Change data exporting settings to download.)" -> Msg(at, from, "media", text, file)
                m.optString("media_type") == "sticker" -> Msg(at, from, "text", m.optString("sticker_emoji").ifEmpty { "🙂" })
                file.isNotEmpty() -> Msg(at, from, "text", text.ifEmpty { "(media not included in the export)" })
                else -> Msg(at, from, "text", text)
            }
        }
        return Parsed(chat.optString("name").trim().ifEmpty { fallback }, out, senderList(out))
    }

    fun parseTelegram(root: JSONObject, fallback: String = "Telegram chat"): List<Parsed> {
        root.optJSONObject("chats")?.optJSONArray("list")?.let { list ->
            return (0 until list.length()).mapNotNull { list.optJSONObject(it) }.map { tgChat(it, "Telegram chat") }.filter { it.messages.isNotEmpty() }
        }
        if (root.optJSONArray("messages") != null) return listOf(tgChat(root, fallback))
        throw NotAnExport()
    }

    // ----- Messenger and Instagram (meta.ts) -----

    /** Meta writes UTF-8 bytes as Latin-1 characters ("é" arrives as "Ã©"): put back, when it is that. */
    fun metaText(s: String): String {
        if (s.none { it.code in 0x80..0xFF } || s.any { it.code > 0xFF }) return s
        return try {
            java.nio.charset.StandardCharsets.UTF_8.newDecoder().onMalformedInput(CodingErrorAction.REPORT).onUnmappableCharacter(CodingErrorAction.REPORT)
                .decode(ByteBuffer.wrap(ByteArray(s.length) { s[it].code.toByte() })).toString()
        } catch (e: Exception) {
            s
        }
    }

    private fun metaMessages(list: List<JSONObject>): List<Msg> {
        val out = ArrayList<Msg>()
        for (m in list) {
            if (!m.has("timestamp_ms")) continue
            val at = m.optLong("timestamp_ms")
            if (m.optBoolean("is_unsent")) { out += Msg(at, "", "system", "Unsent message"); continue }
            if (m.optString("type") == "Call") {
                val secs = m.optLong("call_duration")
                out += Msg(at, "", "system", if (secs == 0L) "Missed call" else "Call · ${maxOf(1, Math.round(secs / 60.0))} min")
                continue
            }
            val from = metaText(m.optString("sender_name"))
            val caption = m.optString("content").let { if (it.isEmpty()) "" else metaText(it) }
            val files = ArrayList<String>()
            for (k in listOf("photos", "videos", "audio_files", "files", "gifs")) {
                val a = m.optJSONArray(k) ?: continue
                for (i in 0 until a.length()) a.optJSONObject(i)?.optString("uri")?.takeIf { it.isNotEmpty() }?.let { files += it }
            }
            m.optJSONObject("sticker")?.optString("uri")?.takeIf { it.isNotEmpty() }?.let { files += it }
            if (files.isEmpty()) {
                val share = m.optJSONObject("share")
                val text = caption.ifEmpty { share?.optString("link").orEmpty() }.ifEmpty { share?.optString("share_text").orEmpty() }
                if (text.isNotEmpty()) out += Msg(at, from, "text", metaText(text))
                continue
            }
            files.forEachIndexed { i, f -> out += Msg(at, from, "media", if (i == 0) caption else "", f) }
        }
        return out.sortedBy { it.at }
    }

    private fun metaThread(pages: List<JSONObject>, fallback: String): Parsed {
        val messages = metaMessages(pages.flatMap { p -> p.optJSONArray("messages")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList() })
        val title = metaText(pages.firstOrNull { it.optString("title").isNotEmpty() }?.optString("title").orEmpty()).ifEmpty { fallback }
        return Parsed(title, messages, emptyList())
    }

    private fun metaOwner(threads: List<JSONObject>): String {
        val count = LinkedHashMap<String, Int>()
        for (t in threads) {
            val p = t.optJSONArray("participants") ?: continue
            val names = (0 until p.length()).mapNotNull { p.optJSONObject(it)?.optString("name")?.let(::metaText)?.takeIf { n -> n.isNotEmpty() } }.toSet()
            for (n in names) count[n] = (count[n] ?: 0) + 1
        }
        var best = ""
        var bestCount = 0
        for ((n, k) in count) if (k > bestCount) { best = n; bestCount = k }
        return best
    }

    private val META_THREAD = Regex("(^|/)messages/(inbox|archived_threads|message_requests|filtered_threads)/[^/]+/message_\\d+\\.json$", RegexOption.IGNORE_CASE)

    private fun isMetaPage(v: JSONObject): Boolean {
        val a = v.optJSONArray("messages") ?: return false
        return (0 until a.length()).any { a.optJSONObject(it)?.has("timestamp_ms") == true }
    }

    private fun metaSourceOf(names: List<String>) = if (names.any { it.contains("instagram", ignoreCase = true) }) "instagram" else "messenger"

    // ----- iMessage (imessage.ts) -----

    private const val APPLE_EPOCH_MS = 978307200000L

    fun appleTime(raw: Long): Long {
        if (raw == 0L) return 0
        val seconds = if (Math.abs(raw) > 100_000_000_000L) raw / 1e9 else raw.toDouble()
        return APPLE_EPOCH_MS + Math.round(seconds * 1000)
    }

    /** The text in an attributedBody: after "NSString", a '+', its length (one byte, or 0x81 and two, or 0x82 and four), the bytes. */
    fun attributedText(bytes: ByteArray): String? {
        val pat = "NSString".toByteArray()
        var at = -1
        outer@ for (i in 0..bytes.size - pat.size) {
            for (j in pat.indices) if (bytes[i + j] != pat[j]) continue@outer
            at = i; break
        }
        if (at < 0) return null
        var i = at + pat.size
        while (i < bytes.size && bytes[i] != 0x2b.toByte()) i++
        i += 1
        if (i >= bytes.size) return null
        val u = { k: Int -> if (k < bytes.size) bytes[k].toInt() and 0xFF else 0 }
        val (len, start) = when (u(i)) {
            0x81 -> (u(i + 1) or (u(i + 2) shl 8)).toLong() to i + 3
            0x82 -> ((u(i + 1).toLong()) or (u(i + 2).toLong() shl 8) or (u(i + 3).toLong() shl 16) or (u(i + 4).toLong() shl 24)) to i + 5
            else -> u(i).toLong() to i + 1
        }
        if (start + len > bytes.size) return null
        return try {
            java.nio.charset.StandardCharsets.UTF_8.newDecoder().onMalformedInput(CodingErrorAction.REPORT).decode(ByteBuffer.wrap(bytes, start, len.toInt())).toString()
        } catch (e: Exception) {
            null
        }
    }

    private fun attachmentPath(filename: String?): String {
        if (filename.isNullOrEmpty()) return ""
        val i = filename.indexOf("Attachments/")
        return if (i >= 0) filename.substring(i) else filename.substringAfterLast('/')
    }

    fun readMessagesDb(file: File, me: String): List<Parsed> {
        val db = SQLiteDatabase.openDatabase(file.path, null, SQLiteDatabase.OPEN_READONLY or SQLiteDatabase.NO_LOCALIZED_COLLATORS)
        try {
            fun rows(sql: String, each: (android.database.Cursor) -> Unit) = db.rawQuery(sql, null).use { c -> while (c.moveToNext()) each(c) }
            val handles = HashMap<Long, String>()
            rows("SELECT ROWID AS id, id AS address FROM handle") { handles[it.getLong(0)] = it.getString(1).orEmpty() }
            val people = HashMap<Long, MutableList<String>>()
            rows("SELECT chj.chat_id AS chat, h.id AS address FROM chat_handle_join chj JOIN handle h ON h.ROWID = chj.handle_id") { people.getOrPut(it.getLong(0)) { ArrayList() } += it.getString(1).orEmpty() }
            val attachments = HashMap<Long, MutableList<String>>()
            rows("SELECT j.message_id AS message, a.filename AS filename FROM message_attachment_join j JOIN attachment a ON a.ROWID = j.attachment_id") {
                attachments.getOrPut(it.getLong(0)) { ArrayList() } += attachmentPath(if (it.isNull(1)) null else it.getString(1))
            }
            val byChat = LinkedHashMap<Long, MutableList<Msg>>()
            rows(
                """SELECT m.ROWID AS id, m.text AS text, m.attributedBody AS body, m.date AS date, m.is_from_me AS fromMe,
                          m.handle_id AS handle, c.ROWID AS chat
                     FROM message m
                     JOIN chat_message_join j ON j.message_id = m.ROWID
                     JOIN chat c ON c.ROWID = j.chat_id
                    WHERE (m.associated_message_type IS NULL OR m.associated_message_type = 0)
                      AND (m.item_type IS NULL OR m.item_type = 0)
                    ORDER BY c.ROWID, m.date""",
            ) { r ->
                val id = r.getLong(0)
                val chat = r.getLong(6)
                val at = appleTime(r.getLong(3))
                val from = if (r.getLong(4) == 1L) me else handles[r.getLong(5)].orEmpty()
                val plain = if (r.isNull(1)) "" else r.getString(1).orEmpty().trim()
                val body = plain.ifEmpty { if (!r.isNull(2) && r.getType(2) == android.database.Cursor.FIELD_TYPE_BLOB) attributedText(r.getBlob(2))?.trim().orEmpty() else "" }
                val files = attachments[id].orEmpty()
                val list = byChat.getOrPut(chat) { ArrayList() }
                if (files.isNotEmpty()) files.forEachIndexed { i, media -> list += Msg(at, from, "media", if (i == 0) body else "", media) }
                else if (body.isNotEmpty()) list += Msg(at, from, "text", body)
            }
            val chats = ArrayList<Parsed>()
            rows("SELECT ROWID AS id, display_name AS name, chat_identifier AS identifier FROM chat ORDER BY ROWID") { c ->
                val list = byChat[c.getLong(0)]
                if (list.isNullOrEmpty()) return@rows
                val named = if (c.isNull(1)) "" else c.getString(1).orEmpty().trim()
                val title = named.ifEmpty { people[c.getLong(0)].orEmpty().joinToString(", ") }.ifEmpty { if (c.isNull(2)) "" else c.getString(2).orEmpty() }
                chats += Parsed(title, list, emptyList())
            }
            return chats
        } finally {
            db.close()
        }
    }

    // ----- the file (plan.ts) -----

    private val TYPES = mapOf(
        "jpg" to "image/jpeg", "jpeg" to "image/jpeg", "png" to "image/png", "webp" to "image/webp", "gif" to "image/gif", "heic" to "image/heic",
        "mp4" to "video/mp4", "mov" to "video/quicktime", "3gp" to "video/3gpp", "webm" to "video/webm",
        "opus" to "audio/ogg", "ogg" to "audio/ogg", "m4a" to "audio/mp4", "mp3" to "audio/mpeg", "aac" to "audio/aac",
        "pdf" to "application/pdf", "txt" to "text/plain", "vcf" to "text/vcard",
    )

    fun mimeOf(name: String): String = TYPES[name.lowercase().substringAfterLast('.', "")] ?: "application/octet-stream"

    private fun findEntry(entries: List<ZipEntry>, name: String): ZipEntry? = entries.firstOrNull { it.name == name } ?: entries.firstOrNull { it.name.endsWith("/$name") }

    /** A picked or shared file's own name, as the app that has it gives it. */
    fun nameOf(context: Context, uri: Uri): String {
        runCatching {
            context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c -> if (c.moveToFirst() && !c.isNull(0)) return c.getString(0) }
        }
        return uri.lastPathSegment?.substringAfterLast('/') ?: "export"
    }

    /** Reads a file's chats (plan.ts planFile). Throws NotAnExport when it isn't an export this app knows. */
    fun plan(context: Context, uri: Uri, profileName: String): Plan {
        val name = nameOf(context, uri)
        val lower = name.lowercase()
        val type = context.contentResolver.getType(uri).orEmpty()
        val me = profileName.trim()
        val temp = ArrayList<File>()
        val copy = File(context.cacheDir, "import-${UUID.randomUUID()}").also { temp += it }
        (context.contentResolver.openInputStream(uri) ?: throw java.io.IOException("unreadable")).use { input -> copy.outputStream().use { input.copyTo(it) } }

        var source: String
        var owner = ""
        var zip: ZipFile? = null
        val chats: List<Parsed>
        val isZip = lower.endsWith(".zip") || type == "application/zip" || type == "application/x-zip-compressed" || copy.inputStream().use { s -> ByteArray(2).also { s.read(it) }.contentEquals(byteArrayOf(0x50, 0x4B)) }
        try {
            if (isZip) {
                val z = ZipFile(copy).also { zip = it }
                val entries = z.entries().toList().filter { !it.isDirectory }
                val text = { e: ZipEntry -> z.getInputStream(e).bufferedReader().use { it.readText() } }
                val telegram = entries.firstOrNull { Regex("(^|/)result\\.json$", RegexOption.IGNORE_CASE).containsMatchIn(it.name) }
                val imessage = entries.firstOrNull { Regex("(^|/)(chat|sms)\\.db$", RegexOption.IGNORE_CASE).containsMatchIn(it.name) }
                val metaFiles = entries.filter { META_THREAD.containsMatchIn(it.name) }
                when {
                    telegram != null -> { source = "telegram"; chats = parseTelegram(JSONObject(text(telegram)), titleFromFileName(name)) }
                    imessage != null -> {
                        source = "imessage"
                        val db = File(context.cacheDir, "import-${UUID.randomUUID()}.db").also { temp += it }
                        z.getInputStream(imessage).use { input -> db.outputStream().use { input.copyTo(it) } }
                        chats = readMessagesDb(db, me.ifEmpty { "Me" })
                    }
                    metaFiles.isNotEmpty() -> {
                        source = metaSourceOf(metaFiles.map { it.name })
                        val folders = LinkedHashMap<String, MutableList<JSONObject>>()
                        for (e in metaFiles) folders.getOrPut(e.name.substringBeforeLast('/', "")) { ArrayList() } += JSONObject(text(e))
                        owner = metaOwner(folders.values.map { it[0] })
                        chats = folders.map { (folder, pages) -> metaThread(pages, folder.substringAfterLast('/').ifEmpty { titleFromFileName(name) }) }
                    }
                    else -> {
                        val txt = entries.firstOrNull { it.name.endsWith("_chat.txt", true) } ?: entries.firstOrNull { it.name.endsWith(".txt", true) } ?: throw NotAnExport()
                        source = "whatsapp"
                        chats = listOf(parseWhatsApp(text(txt), titleFromFileName(name)))
                    }
                }
            } else if (lower.endsWith(".json") || type == "application/json") {
                val value = JSONObject(copy.readText())
                if (isMetaPage(value)) { source = metaSourceOf(listOf(name)); chats = listOf(metaThread(listOf(value), titleFromFileName(name))) }
                else { source = "telegram"; chats = parseTelegram(value, titleFromFileName(name)) }
            } else if (lower.endsWith(".txt") || type.startsWith("text/")) {
                source = "whatsapp"
                chats = listOf(parseWhatsApp(copy.readText(), titleFromFileName(name)))
            } else if (Regex("\\.(db|sqlite|sqlite3)$").containsMatchIn(lower) || type == "application/x-sqlite3") {
                source = "imessage"
                chats = readMessagesDb(copy, me.ifEmpty { "Me" })
            } else throw NotAnExport()
        } catch (e: NotAnExport) {
            runCatching { zip?.close() }; temp.forEach { it.delete() }; throw e
        } catch (e: org.json.JSONException) {
            runCatching { zip?.close() }; temp.forEach { it.delete() }; throw NotAnExport()
        } catch (e: android.database.sqlite.SQLiteException) {
            runCatching { zip?.close() }; temp.forEach { it.delete() }; throw NotAnExport()
        } catch (e: java.util.zip.ZipException) {
            runCatching { zip?.close() }; temp.forEach { it.delete() }; throw NotAnExport()
        }

        val profile = me.lowercase()
        val plan = chats.map { c ->
            val senders = c.senders.ifEmpty { senderList(c.messages) }
            val picked = senders.firstOrNull { it.trim().lowercase() == profile } ?: (if (owner.isNotEmpty() && owner in senders) owner else "")
            PlanChat(source, c.title, picked, senders, c.messages)
        }.filter { it.messages.isNotEmpty() }
        return Plan(name, plan, zip, temp)
    }

    /**
     * Stores each chat (plan.ts saveImport): every file a chat refers to is copied out of the archive to where the engine keeps
     * it, and a file the export doesn't contain is marked missing. `done` says which chats are already stored, so a retry after
     * a failure doesn't store one twice.
     */
    fun save(plan: Plan, done: MutableSet<Int>, onProgress: (Int, Int) -> Unit): Result {
        val engine = app.parley.android.ParleyApp.instance.repo.engine
        val todo = plan.chats.withIndex().filter { it.index !in done }
        val total = todo.sumOf { 1 + it.value.messages.mapNotNull { m -> m.media }.toSet().size }
        var progress = 0
        var chats = 0; var messages = 0; var media = 0; var missing = 0
        val entries = plan.zip?.entries()?.toList()?.filter { !it.isDirectory }.orEmpty()
        // An export brought in before, whole: it is here already, so it isn't put in a second time (one whose media was cleared is).
        val here = runCatching { JSONArray(engine.importsList()).let { a -> List(a.length()) { a.getJSONObject(it) } } }.getOrDefault(emptyList())
        for ((index, chat) in todo) {
            val twin = here.firstOrNull { h -> h.optString("source") == chat.source && h.optString("title") == chat.title && h.optInt("messageCount") == chat.messages.size && h.optLong("firstAt") == (chat.messages.minOfOrNull { it.at } ?: 0L) && h.optLong("lastAt") == (chat.messages.maxOfOrNull { it.at } ?: 0L) }
            if (twin != null && !engine.importsChat(twin.optString("id")).contains("\"cleared\":true")) {
                done += index
                chats += 1
                messages += chat.messages.size
                progress += 1 + chat.messages.mapNotNull { it.media }.toSet().size
                onProgress(progress, total)
                continue
            }
            val id = UUID.randomUUID().toString()
            val files = HashMap<String, Triple<String, String, Long>?>()
            for (name in chat.messages.mapNotNull { it.media }.toSet()) {
                val entry = plan.zip?.let { findEntry(entries, name) }
                if (entry != null) {
                    val key = "$id/$name"
                    val dest = File(engine.importsMediaPath(key))
                    dest.parentFile?.mkdirs()
                    plan.zip.getInputStream(entry).use { input -> dest.outputStream().use { input.copyTo(it) } }
                    files[name] = Triple(key, mimeOf(name), dest.length())
                    media += 1
                } else {
                    files[name] = null
                    missing += 1
                }
                progress += 1
                onProgress(progress, total)
            }
            val list = JSONArray()
            for (m in chat.messages) {
                val o = JSONObject().put("at", m.at).put("from", m.from).put("kind", m.kind).put("text", m.text)
                if (m.media != null) {
                    o.put("media", m.media)
                    val f = files[m.media]
                    if (f != null) o.put("mediaKey", f.first).put("mime", f.second).put("size", f.third) else o.put("missing", true)
                }
                list.put(o)
            }
            engine.importsSave(
                JSONObject().put("id", id).put("source", chat.source).put("title", chat.title).put("me", chat.me)
                    .put("senders", JSONArray(chat.senders)).put("messages", list).toString(),
            )
            done += index
            chats += 1
            messages += chat.messages.size
            progress += 1
            onProgress(progress, total)
        }
        return Result(chats, messages, media, missing)
    }
}
