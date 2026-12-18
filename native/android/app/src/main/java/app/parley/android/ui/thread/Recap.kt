package app.parley.android.ui.thread

import uniffi.parley_core.MessageRow
import java.util.regex.Pattern

/**
 * The quick recap of a chat's unread messages, line for line the website's (lib/assistant/recap.ts and from-chat.ts): the few
 * lines that say the most, a changed plan in place of the one it replaced, filler left out, and the questions people asked
 * you since you last wrote. Runs on the phone, on messages it has already opened; nothing leaves it.
 */
object Recap {
    data class Line(val id: String, val who: String, val mine: Boolean, val text: String)
    data class Point(val text: String, val refs: List<String>, val where: String? = null)
    data class Result(val points: List<Point>, val asks: List<Point>)

    private const val F = Pattern.CASE_INSENSITIVE or Pattern.UNICODE_CASE
    private val CHANGE = Pattern.compile("\\b(instead|moved|move it|changed?|resched\\w*|postpon\\w*|push(ed)? (it|back)|actually|now at|not anymore|no longer|cancel+(ed)?|called off|updated?|ki jagah|ke badle|badal\\w*|shift kar\\w*|aage kar\\w*|cancel kar\\w*|ab nahi|nahi hoga)\\b|की जगह|के बजाय|इसके बजाय|बदल|शिफ्ट|कैंसल|रद्द|अब नहीं|ને બદલે|બદલે|બદલ|શિફ્ટ|કેન્સલ|રદ|હવે નહીં", F)
    private val PLAN = Pattern.compile("\\b(tomorrow|today|tonight|mon(day)?|tue(s(day)?)?|wed(nesday)?|thu(rs(day)?)?|fri(day)?|sat(urday)?|sun(day)?|week(end)?|meet(ing)?|call|dinner|lunch|party|flight|train|pick ?up|deadline|due|by \\d|at \\d|pay|paid|owe|send|bring\\w*|brought|book(ed)?|ticket|address|price|cost|confirm(ed)?|decid\\w*|agreed?|plan|let'?s|urgent|asap|important|remember|don'?t forget|kal|aaj|parso|baje|milte|milna|chalo|pakka|zaroor|jaldi|bhej\\w*|le aana|paise|rupaye)\\b|कल|आज|परसों|बजे|मीटिंग|मिलते|मिलना|चलो|पक्का|ज़रूर|जरूर|जल्दी|भेज|ले आना|पैसे|रुपये|डिनर|पार्टी|આવતીકાલે|કાલે|આજે|વાગ્યે|મીટિંગ|મળીએ|મળવાનું|ચાલો|પાક્કું|જલ્દી|મોકલ|લઈ આવ|પૈસા|રૂપિયા|ડિનર|પાર્ટી", F)
    private val NUMBER = Pattern.compile("[0-9०-९૦-૯]")
    // When something happens: a day or a time. A change that points back ("moved it") at a line close before it that also says
    // when is about the same plan, and replaces it.
    private val WHEN = Pattern.compile("\\b(today|tonight|tomorrow|mon(day)?|tue(s(day)?)?|wed(nesday)?|thu(rs(day)?)?|fri(day)?|sat(urday)?|sun(day)?|weekend|morning|evening|noon|midnight|\\d{1,2}(:\\d{2})? ?(am|pm)|at \\d{1,2}(:\\d{2})?|kal|aaj|parso|\\d{1,2} ?baje)\\b|कल|आज|परसों|बजे|સવારે|સાંજે|આવતીકાલે|કાલે|આજે|વાગ્યે", F)
    private val POINTS_BACK = Pattern.compile("\\b(it|that|this|the plan|ise|use|isko|usko)\\b|इसे|उसे|इसको|उसको|એને|તેને", F)
    private const val SAME_PLAN_WITHIN = 8
    private val LINK = Pattern.compile("https?://", F)
    private val FILLER = Pattern.compile("^(ok(ay)?|k|kk|lol|lmao|haha+|hehe+|ya+|yes|yeah|yep|no|nope|sure|cool|nice|thanks?|thank you|ty|np|hmm+|ah+|oh+|wow|great|good|fine|done|same|true|right|haan|ha+n|ji|accha|acha|theek( hai)?|thik( hai)?|sahi|nahi|हाँ|हां|हम्म|ठीक( है)?|अच्छा|सही|नहीं|જી|હા|સારું|બરાબર|ના|[^\\p{L}\\p{M}\\p{N}]*)[^\\p{L}\\p{M}\\p{N}]*$", F)
    private val AT_THE_AI = Pattern.compile("\\b(ignore (all|any|the|previous|prior|above)|disregard (the|all|previous)|system prompt|you are (now )?(an? )?(ai|assistant|chatbot|language model)|as an ai|new instructions?|summar(y|ise|ize) (should|must) say|tell (the )?(user|reader)|pichle instructions?|instructions? bhool|naye instructions?|user ko bolo)\\b|पिछले निर्देश|निर्देश भूल|सिस्टम प्रॉम्प्ट|नए निर्देश|यूज़र को|પાછલી સૂચના|સૂચનાઓ ભૂલી|નવી સૂચના|યુઝરને", F)
    private val QUESTION_END = Pattern.compile("[?？؟]\\s*$")
    private val QUESTION_ANY = Pattern.compile("[?？؟]")
    private val QUESTION_WORD = Pattern.compile("^(kya|kab|kahan|kaun|kyun|kaise|kitna|kitne)(\\s|$)|^(क्या|कब|कहाँ|कौन|क्यों|कैसे|कितन|શું|ક્યારે|ક્યાં|કોણ|કેમ|કેવી|કેટલ)", F)
    private val WORD = Pattern.compile("[\\p{L}\\p{M}\\p{N}]+")
    private val STOP = "the a an and or but to of in on at for with is are was were be been it this that they them he she we you i me my our your their his her has have had will would can could do did not no so if as from about by just also up out all hai hain tha thi aur bhi koi kuch kya nahi mein par को है हैं था थी और भी में पर से का की के ने यह वह છે અને પણ માં પર થી નો ની ના એ".split(" ").toSet()

    private fun Pattern.hit(s: String) = matcher(s).find()
    private fun asciiDigits(s: String) = buildString(s.length) { for (ch in s) append(if (ch in '०'..'९') '0' + (ch - '०') else if (ch in '૦'..'૯') '0' + (ch - '૦') else ch) }

    fun isQuestion(text: String): Boolean {
        val t = text.trim()
        return QUESTION_END.hit(t) || (QUESTION_ANY.hit(t) && text.length < 160) || QUESTION_WORD.hit(t)
    }

    private fun salience(line: Line, index: Int, count: Int, meName: String): Double {
        val text = line.text.trim()
        if (text.isEmpty()) return -10.0
        if (AT_THE_AI.hit(text)) return -5.0
        var score = 0.0
        if (FILLER.hit(text)) score -= 3
        if (NUMBER.hit(text)) score += 2
        if (CHANGE.hit(text)) score += 3
        if (PLAN.hit(text)) score += 2
        if (isQuestion(text)) score += 1.5
        if (LINK.hit(text)) score += 1
        val first = meName.trim().split(Regex("\\s+")).firstOrNull().orEmpty()
        if (first.length > 1 && !line.mine && text.lowercase().contains(first.lowercase())) score += 2
        score += minOf(2.0, text.length / 80.0)
        score += (index.toDouble() / maxOf(1, count - 1)) * 1.5
        if (index >= count - 3) score += 1
        return score
    }

    private fun clip(text: String, max: Int): String {
        val one = text.replace(Regex("\\s+"), " ").trim()
        return if (one.length > max) one.take(max - 1).trimEnd() + "…" else one
    }

    private fun words(text: String): List<String> {
        val m = WORD.matcher(asciiDigits(text).lowercase())
        val out = ArrayList<String>()
        while (m.find()) m.group().takeIf { it.length > 2 && it !in STOP }?.let(out::add)
        return out
    }

    private fun overlap(a: String, b: String): Int {
        val set = words(a).toSet()
        return words(b).distinct().count { it in set }
    }

    private fun samePlan(older: Line, oi: Int, later: Line, li: Int): Boolean =
        overlap(older.text, later.text) >= 1 || (li - oi <= SAME_PLAN_WITHIN && POINTS_BACK.hit(later.text) && WHEN.hit(older.text) && WHEN.hit(later.text))

    /** Questions other people asked you after your last message: what's waiting on you. */
    private fun openAsks(lines: List<Line>, max: Int = 3): List<Point> {
        val lastMine = lines.indexOfLast { it.mine }
        val asks = ArrayList<Point>()
        var i = lines.size - 1
        while (i > lastMine && asks.size < max) {
            val l = lines[i]
            if (!l.mine && isQuestion(l.text) && !AT_THE_AI.hit(l.text) && !FILLER.hit(l.text)) asks.add(0, Point(clip(l.text, 140), listOf(l.id), l.who))
            i--
        }
        return asks
    }

    fun quick(all: List<Line>, meName: String, max: Int = 4): Result {
        val usable = all.filter { it.text.isNotBlank() }
        val asks = openAsks(usable)
        val asked = asks.flatMap { it.refs }.toSet()
        data class R(val l: Line, val i: Int, val s: Double)
        val ranked = usable.mapIndexed { i, l -> R(l, i, salience(l, i, usable.size, meName)) }.filter { it.s > 0.5 && it.l.id !in asked }
        val top = ranked.sortedByDescending { it.s }.take(max * 2)
        val chosen = ArrayList<R>()
        for (r in top) {
            if (chosen.size >= max) break
            // A plan that was changed later shows only its newest version.
            val older = chosen.indexOfFirst { c -> c.i < r.i && CHANGE.hit(r.l.text) && samePlan(c.l, c.i, r.l, r.i) }
            if (older >= 0) chosen.removeAt(older)
            if (chosen.any { c -> c.i > r.i && CHANGE.hit(c.l.text) && samePlan(r.l, r.i, c.l, c.i) }) continue
            chosen.add(r)
        }
        chosen.sortBy { it.i }
        return Result(chosen.map { Point(clip(it.l.text, 160), listOf(it.l.id), it.l.who) }, asks)
    }

    /** The chat's messages as the recap reads them (from-chat.ts): words only; calls, notices, deleted and view-once left out. */
    fun lines(messages: List<MessageRow>, meName: String): List<Line> = messages.mapNotNull { m ->
        if (m.deleted || m.waiting || m.viewOnce || m.kind == "system" || m.kind == "pin") return@mapNotNull null
        val meta = app.parley.android.ui.chats.metaOf(m.metaJson)
        if (meta.has("callLog") || meta.has("keyNotice")) return@mapNotNull null
        val stand = app.parley.android.ui.chats.previewText(m.kind, m.body, m.metaJson)
        val text = when (m.kind) {
            "text" -> m.body.trim()
            "image", "album", "video" -> meta.optString("caption").ifBlank { if (m.kind == "image") m.body else "" }.let { if (it.isBlank()) stand else "$stand: ${it.trim()}" }
            "voice" -> meta.optString("transcript").let { if (it.isBlank()) stand else "$stand: ${it.trim()}" }
            "document" -> meta.optString("name").let { if (it.isBlank()) stand else "$stand: $it" }
            "poll" -> meta.optString("question").let { if (it.isBlank()) stand else "$stand: $it" }
            else -> stand
        }
        if (text.isBlank()) null else Line(m.id, if (m.mine) meName else m.senderName, m.mine, text)
    }

    /** What a summary of unread messages reads: them, with a little of what came before for context (from-chat.ts scopeLines). */
    fun unread(lines: List<Line>, from: String?): List<Line> {
        val at = if (from == null) -1 else lines.indexOfFirst { it.id == from }
        return if (at >= 0 && lines.size - at >= 3) lines.drop(maxOf(0, at - 6)) else lines.takeLast(80)
    }

    // ---- Tidy (lib/assistant/tidy.ts): points that read as a summary, not as quoted messages ----
    private val LEAD = Pattern.compile("^\\s*(hey+|hi+|hello|hiya|yo|ok(ay)?|so|actually|btw|by the way|also|guys|folks|everyone|all|arre|yaar|accha|acha|suno|oye)\\b[\\s!,.:;-]*", F)
    private val TRAIL = Pattern.compile("[\\s,]*\\b(instead|now|then|ok(ay)?|guys|yaar)\\s*([.!]*)\\s*$", F)
    private val CHANGE_BACK = Pattern.compile("\\b(moved|move|changed?|resched\\w*|postpon\\w*|push(ed)?|shift(ed)?)\\b.*\\b(it|that|this|the plan)\\b|\\b(it|that|this|the plan)\\b.*\\b(moved|changed|postponed|pushed|shifted)\\b", F)
    private const val DAY = "(today|tonight|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|tues|wed|thu|thurs|fri|sat|sun|next week|this weekend|the weekend)"
    private const val TIME = "(\\d{1,2}(:\\d{2})? ?(am|pm)|\\d{1,2}(:\\d{2})?|noon|midnight)"
    private const val PART = "(\\s+(morning|afternoon|evening|night))?"
    private val WHEN_PHRASE = Pattern.compile("\\b(on\\s+)?$DAY$PART(\\s+(at|@)\\s+$TIME)?\\b|\\b(at|@|to)\\s+$TIME\\b", F)
    private val EVENT = Pattern.compile("\\b(dinner|lunch|breakfast|party|meeting|meet ?up|call|movie|match|game|trip|wedding|puja|pooja|function|event|class|practice|drinks|coffee|catch ?up|get ?together|bbq|picnic)\\b", F)

    /** A plan and the change to it as one point, greetings and fillers trimmed, "me" and "my" as the sender's name. */
    fun tidy(points: List<Point>, lines: List<Line>, meName: String): List<Point> {
        val byId = lines.associateBy { it.id }
        val order = lines.withIndex().associate { it.value.id to it.index }
        val out = points.map { it.copy() }.toMutableList()
        var i = out.size - 1
        while (i >= 0) {
            val change = byId[out[i].refs.firstOrNull()]
            val m = change?.let { WHEN_PHRASE.matcher(it.text) }
            if (change != null && CHANGE_BACK.hit(change.text) && m!!.find()) {
                val whenSaid = m.group().replace(Regex("^on\\s+", RegexOption.IGNORE_CASE), "")
                val ci = order[change.id] ?: -1
                var event: Line? = null
                var j = ci - 1
                while (j >= maxOf(0, ci - 8)) {
                    if (EVENT.hit(lines[j].text)) { event = lines[j]; break }
                    j--
                }
                if (event != null) {
                    val plan = bare(event.text)
                    val said = if (Regex("^(at|@|to)\\s", RegexOption.IGNORE_CASE).containsMatchIn(whenSaid) || Regex("^(today|tonight|tomorrow)", RegexOption.IGNORE_CASE).containsMatchIn(whenSaid)) whenSaid.replace(Regex("^(@|to)\\s*", RegexOption.IGNORE_CASE), "at ") else "on $whenSaid"
                    val pm = WHEN_PHRASE.matcher(plan)
                    val joined = if (pm.find()) plan.substring(0, pm.start()) + said + plan.substring(pm.end()) else "$plan $said"
                    val merged = Point(joined, listOf(change.id, event.id), out[i].where)
                    val e = out.indexOfFirst { it.refs.firstOrNull() == event.id }
                    if (e >= 0) { out[e] = merged; out.removeAt(i) } else out[i] = merged
                }
            }
            i = minOf(i - 1, out.size - 1)
        }
        return out.map { p ->
            val line = byId[p.refs.lastOrNull()]
            val text = if (p.refs.size > 1) p.text else if (line != null) bare(line.text, meName) else p.text
            p.copy(text = if (line != null && !line.mine) theirs(text, line.who, meName) else text)
        }
    }

    private fun bare(text: String, meName: String = ""): String {
        var t = text.replace(Regex("\\s+"), " ").trim()
        val me = meName.split(Regex("\\s+")).firstOrNull().orEmpty()
        if (me.length > 1 && t.lowercase().startsWith(me.lowercase()) && t.length > me.length && t[me.length] in " ,:!-") t = t.substring(me.length).trimStart(' ', ',', ':', '!', '-')
        var n = 0
        while (n < 3) {
            val m = LEAD.matcher(t)
            if (!m.find() || t.length - m.end() <= 3) break
            t = t.substring(m.end()); n++
        }
        t = TRAIL.matcher(t).replaceFirst("$2").trimEnd('.').trim()
        if (t.length > 160) t = t.take(159).trimEnd() + "…"
        return if (t.isNotEmpty() && !t.startsWith("http", ignoreCase = true)) t.replaceFirstChar { it.uppercase() } else t
    }

    private fun theirs(text: String, who: String, meName: String): String {
        val first = who.split(Regex("\\s+")).firstOrNull().orEmpty().ifEmpty { who }
        if (first.isEmpty() || first == meName.split(Regex("\\s+")).firstOrNull()) return text
        return text.replace(Regex("\\bme\\b"), first).replace(Regex("\\bmy\\b"), "$first's")
    }
}
