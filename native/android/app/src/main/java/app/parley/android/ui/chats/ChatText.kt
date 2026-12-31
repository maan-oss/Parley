package app.parley.android.ui.chats

import app.parley.android.data.t
import app.parley.android.data.Words
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.CallRow

/** A chat's latest line as the list shows it (chat-list.tsx Preview): an icon, the words, "@you" in them, a missed call in red. */
data class PreviewLine(val icon: LineIcon? = null, val text: String, val you: String? = null, val missed: Boolean = false)

fun metaOf(json: String?): JSONObject = try { if (json.isNullOrEmpty()) JSONObject() else JSONObject(json) } catch (e: Exception) { JSONObject() }

/** lib/format-text.ts plainMarks: the words without their marks (*bold*, _italic_, ~struck~, `code`, ```blocks```). */
// Built once: every row of the chat list strips its line on each redraw.
private val BLOCK_MARK = Regex("```[A-Za-z0-9_+#.-]{0,24}\\n([\\s\\S]*?)\\n```")
private val CODE_MARK = Regex("`([^`\\n]+)`")
private val SPAN_MARKS = listOf("\\*", "_", "~").map { mark -> Regex("(?<![\\w$mark])$mark(?=\\S)([^\\n]*?\\S)$mark(?![\\w$mark])") }

fun plainMarks(text: String): String {
    if (text.none { it == '`' || it == '*' || it == '_' || it == '~' }) return text
    var s = text.replace(BLOCK_MARK, "$1")
    s = s.replace(CODE_MARK, "$1")
    for (r in SPAN_MARKS) s = s.replace(r, "$1")
    return s
}

/** lib/notices.ts systemText: a group's own line from its key, in the reader's language; an old one keeps its saved words. */
fun systemText(body: String, meta: JSONObject): String {
    val n = meta.optJSONObject("notice") ?: return body
    val key = n.optString("key")
    if (!key.startsWith("notices.")) return body
    val vars = n.optJSONObject("vars")
    val out = mutableListOf<Pair<String, Any?>>()
    vars?.keys()?.forEach { k ->
        when (val v = vars.get(k)) {
            is Number -> out += k to v
            is String -> out += k to v.ifEmpty { t("thread.someone") }
            is JSONArray -> {
                val names = (0 until v.length()).mapNotNull { v.opt(it) as? String }.map { it.ifEmpty { t("thread.someone") } }
                out += k to joinNames(names)
            }
        }
    }
    val text = t(key, *out.toTypedArray())
    return if (text == key) body else text
}

/** "Ada, Ben and Cat", the language's own way of listing names (Intl.ListFormat, conjunction). */
fun joinNames(names: List<String>): String =
    if (android.os.Build.VERSION.SDK_INT >= 33) android.icu.text.ListFormatter.getInstance(app.parley.android.data.Fmt.javaLocale, android.icu.text.ListFormatter.Type.AND, android.icu.text.ListFormatter.Width.WIDE).format(names)
    else when (names.size) {
        0 -> ""
        1 -> names[0]
        else -> names.dropLast(1).joinToString(", ") + " and " + names.last()
    }

/** activity.tsx placeLabel. */
fun placeLabel(place: String?): String = when {
    place.isNullOrEmpty() -> t("thread.preview.location")
    place == "My current location" -> t("thread.location.current")
    place == "Live location" -> t("thread.preview.live")
    else -> place
}

/**
 * chat-list.tsx previewOf: the last message as the chat list shows it. `body` is the message's words (the engine's preview text
 * for a text message), `meta` its details.
 */
fun previewOf(kind: String, body: String, meta: JSONObject, mine: Boolean, senderFirst: String, meId: String, meName: String, contactName: (String) -> String, now: Long): PreviewLine {
    // Not opened on this device yet (its key is still on its way): said as a message, never an empty "Ada:".
    if (meta.optBoolean("undecryptable")) return PreviewLine(app.parley.android.ui.icons.Lucide.clock3, t("thread.preview.message"))
    if (meta.optBoolean("viewOnce")) {
        val opened = meta.optJSONArray("openedBy")?.let { a -> if (mine) a.length() > 0 else (0 until a.length()).any { a.optString(it) == meId } } ?: false
        val videoNote = kind == "video" && meta.optBoolean("videoNote")
        return PreviewLine(if (opened) Glyphs.viewOnceOpened else Glyphs.viewOnce, if (opened) t("media.viewOnce.opened") else if (kind == "text") t("media.viewOnce.textNoun") else if (kind == "voice") t("thread.preview.voice") else if (videoNote) t("thread.preview.videoNote") else if (kind == "video") t("thread.preview.video") else t("thread.preview.photo"))
    }
    val caption = meta.optString("caption")
    val gif = (kind == "video" || kind == "image") && meta.optBoolean("gif")
    return when (kind) {
        "text" -> {
            if (meta.optInt("locAsk") == 1) return PreviewLine(Lucide.locateFixed, t(if (mine) "thread.askLocation.menu" else "thread.askLocation.preview"))
            if (meta.optBoolean("statusMention")) return PreviewLine(Lucide.atSign, t("thread.preview.statusMention"))
            val direct = !mine && meta.optJSONArray("mentions")?.let { a -> (0 until a.length()).any { a.optString(it) == meId } } == true && !meta.optBoolean("mentionRole")
            val tag = "@$meName"
            PreviewLine(text = plainMarks(PlanNames.words(body)), you = if (direct && body.contains(tag)) tag else null)
        }
        "image" -> PreviewLine(Lucide.image, caption.ifEmpty { if (gif) t("thread.preview.gif") else t("thread.preview.photo") })
        "album" -> PreviewLine(Lucide.image, caption.ifEmpty { albumWords(meta) })
        "video" -> when {
            meta.optBoolean("videoNote") -> PreviewLine(Glyphs.videoNote, t("thread.preview.videoNote"))
            gif -> PreviewLine(Glyphs.video, caption.ifEmpty { t("thread.preview.gif") })
            else -> PreviewLine(Glyphs.video, caption.ifEmpty { t("thread.preview.video") })
        }
        "document" -> PreviewLine(Lucide.fileText, meta.optString("name").ifEmpty { t("thread.preview.document") })
        "voice" -> meta.optJSONObject("song")?.optString("title")?.takeIf { it.isNotEmpty() }?.let { PreviewLine(Lucide.music, it) } ?: PreviewLine(Lucide.mic, t("thread.preview.voiceLength", "seconds" to Math.round(meta.optDouble("duration", 0.0)).toInt()))
        "contact" -> PreviewLine(Lucide.contact, t("thread.preview.contactNamed", "name" to contactName(meta.optString("contactId"))))
        "poll" -> PreviewLine(Lucide.chartColumn, t("thread.preview.pollNamed", "question" to meta.optString("question")))
        "event" -> PreviewLine(Lucide.calendarDays, t("thread.preview.eventNamed", "title" to meta.optString("title")))
        "product" -> PreviewLine(Lucide.shoppingBag, meta.optJSONObject("product")?.optString("name")?.ifEmpty { null } ?: t("thread.preview.product"))
        "location" -> {
            val live = meta.optJSONObject("live")
            when {
                live != null -> PreviewLine(Lucide.mapPin, if (live.optBoolean("ended") || now >= live.optLong("until")) t("thread.preview.liveEnded") else t("thread.preview.live"))
                meta.optBoolean("arrived") -> PreviewLine(Lucide.mapPin, meta.optString("place").ifEmpty { null }?.let { t("thread.preview.arrivedAt", "place" to it) } ?: t("thread.preview.arrived"))
                else -> PreviewLine(Lucide.mapPin, placeLabel(meta.optString("place")))
            }
        }
        "sticker" -> PreviewLine(Lucide.sticker, if (meta.has("stickerPack") && (meta.optJSONArray("items")?.length() ?: 0) > 0) t("thread.preview.stickerPack") else t("thread.preview.sticker"))
        "system" -> meta.optJSONObject("callLog")?.let { callPreview(it) } ?: PreviewLine(text = systemText(body, meta))
        "pin" -> PreviewLine(Lucide.pin, if (mine) t("thread.pinNoticeYou") else t("thread.pinNotice", "name" to senderFirst))
        else -> PreviewLine(text = t("thread.preview.message"))
    }
}

/** A call as a chat's latest line: "Video call", "Missed voice call", "Group video call", "Voice chat ended". */
fun callPreview(call: JSONObject): PreviewLine {
    if (call.optBoolean("voiceChat")) return PreviewLine(Lucide.audioLines, t("group-call.voiceChat.ended"))
    val video = call.optString("media") == "video"
    val group = call.optString("chatId").isNotEmpty()
    val missed = call.optString("direction") == "in" && call.optString("result") != "answered"
    if (missed) return PreviewLine(if (video) Lucide.videoOff else Lucide.phoneMissed, t(if (group) (if (video) "calls.bubble.groupMissedVideo" else "calls.bubble.groupMissedVoice") else if (video) "calls.bubble.missedVideo" else "calls.bubble.missedVoice"), missed = true)
    return PreviewLine(if (video) Glyphs.video else Glyphs.phone, t(if (group) (if (video) "calls.bubble.groupVideo" else "calls.bubble.groupVoice") else if (video) "calls.bubble.video" else "calls.bubble.voice"))
}

/** lib/call-rows.ts lastCalls: each chat's newest call (a group's by its id, a person's by theirs). Call links belong to none. */
fun lastCalls(calls: List<CallRow>): Map<String, CallRow> {
    val out = HashMap<String, CallRow>()
    for (c in calls) {
        if (metaOf(c.rawJson).optBoolean("link")) continue
        val key = if (c.chatId.isNotEmpty()) "g:${c.chatId}" else "u:${c.userId}"
        val was = out[key]
        if (was == null || c.at > was.at) out[key] = c
    }
    return out
}

fun lastCallIn(chatId: String, kind: String, otherId: String?, index: Map<String, CallRow>): CallRow? =
    if (kind == "group") index["g:$chatId"] else otherId?.let { index["u:$it"] }

/** activity.tsx nameList: "Ada, Ben" the short unit way. */
fun nameList(names: List<String>): String =
    if (android.os.Build.VERSION.SDK_INT >= 33) android.icu.text.ListFormatter.getInstance(app.parley.android.data.Fmt.javaLocale, android.icu.text.ListFormatter.Type.UNITS, android.icu.text.ListFormatter.Width.SHORT).format(names)
    else names.joinToString(", ")

/**
 * activity.tsx activityLine: what the people in a chat are doing, as one line ("typing", "recording audio", or with names in a
 * group). Someone recording is named before anyone typing, and a video before a voice message. Returns (kind, words).
 */
fun activityLine(typers: List<Pair<String, String>>, direct: Boolean, list: Boolean): Pair<String, String>? {
    if (typers.isEmpty()) return null
    val kind = listOf("recordingVideo", "recording", "typing").firstOrNull { k -> typers.any { it.second == k } } ?: "typing"
    val who = typers.filter { it.second == kind }.map { it.first }
    if (direct && who.size == 1) return kind to t(when (kind) { "recordingVideo" -> "chats.recordingVideo"; "recording" -> "chats.recording"; else -> "chats.typing" })
    val area = if (list) "chats" else "thread"
    val key = when (kind) { "recordingVideo" -> "$area.recordingVideoNames"; "recording" -> "$area.recordingNames"; else -> "$area.typingNames" }
    return kind to t(key, "names" to nameList(who), "count" to who.size)
}

// One formatter per language, not one per muted row each time the list is drawn.
private var narrow: Pair<java.util.Locale, android.icu.text.MeasureFormat>? = null
private fun narrowFormat(): android.icu.text.MeasureFormat {
    val loc = app.parley.android.data.Fmt.javaLocale
    narrow?.takeIf { it.first == loc }?.let { return it.second }
    return android.icu.text.MeasureFormat.getInstance(loc, android.icu.text.MeasureFormat.FormatWidth.NARROW).also { narrow = loc to it }
}

/** lib/mute.ts muteLeftShort: how long a mute has left, narrow ("45m", "8h", "3d"); null for none or always. */
fun muteLeftShort(mutedUntil: Long, now: Long): String? {
    if (mutedUntil <= now) return null
    val hour = 3_600_000L
    val left = maxOf(0L, mutedUntil - now - 60_000)
    val fmt = narrowFormat()
    val (n, unit) = when {
        left < hour -> maxOf(1L, Math.ceil(left / 60_000.0).toLong()) to android.icu.util.MeasureUnit.MINUTE
        left < 24 * hour -> Math.ceil(left.toDouble() / hour).toLong() to android.icu.util.MeasureUnit.HOUR
        else -> Math.ceil(left.toDouble() / (24 * hour)).toLong() to android.icu.util.MeasureUnit.DAY
    }
    return fmt.format(android.icu.util.Measure(n, unit))
}

val currentLanguage: String get() = Words.language

/** What an album holds, in words: so many photos, and a video where there is one. */
internal fun albumWords(meta: JSONObject): String {
    val clips = meta.optJSONArray("clips")?.length() ?: 0
    val photos = (meta.optJSONArray("items")?.length() ?: 0) - clips
    return listOfNotNull(if (photos > 0) t("thread.preview.photos", "count" to photos) else null, if (clips > 0) t("thread.preview.video") else null).joinToString(", ")
}
