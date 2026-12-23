package app.parley.android.data

import uniffi.parley_core.MessageRow

/**
 * The checks behind Safety's two switches, on this phone alone: nothing read here is sent anywhere. The same rules as the
 * website's (lib/scam.ts, lib/identity-guard.ts), which says why each is there; a change there belongs here too.
 */
object SafetyRules {
    // ----- What scams do (lib/scam.ts) -----

    private val RULES: List<Pair<String, List<Regex>>> = listOf(
        "link" to listOf(
            """\bhttps?://\S+""",
            """\bwww\.\S+""",
        ),
        "shortLink" to listOf(
            """\b(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly|is\.gd|shorturl\.at|ow\.ly|tiny\.cc|t\.ly|s\.id|v\.gd|shorturl\.gg)/""",
            """\bhttps?://\d{1,3}(?:\.\d{1,3}){3}\b""",
            """\bxn--[a-z0-9-]+\.""",
            """\b(?:https?://|www\.)[^\s/]*\b(?:kyc|verify|verification|update|secure|login|signin|refund|reward|claim|bonus|unlock|reactivate)\b[^\s/]*\.[a-z]{2,}""",
        ),
        "app" to listOf(
            """\.apk\b""",
            """\b(?:install|download) (?:this|our) app\b""",
            """\b(?:anydesk|teamviewer|quicksupport|rustdesk|airdroid|ultraviewer)\b""",
        ),
        "screen" to listOf(
            """\b(?:share|show me) (?:your|the) (?:phone )?screen\b""",
            """\bscreen[- ]?shar(?:e|ing)\b""",
        ),
        "newNumber" to listOf(
            """\b(?:this is|it'?s) my new (?:number|phone|mobile)\b""",
            """\b(?:my )?new (?:number|phone number|mobile number)\b""",
            """\b(?:lost|broke|dropped|smashed|damaged) my (?:phone|mobile)\b""",
            """\bmy (?:phone|mobile) (?:is |got )?(?:broken|smashed|stolen|dead)\b""",
            """^\s*hi+ (?:mum|mom|mam|mummy|mommy|dad|daddy|papa|mama|maa|amma)\b""",
            """नया नंबर|मेरा नया नंबर""",
            """નવો નંબર""",
        ),
        "urgency" to listOf(
            """\b(?:urgent(?:ly)?|immediately|right now)\b""",
            """\bwithin \d+ hours?\b""",
            """\blast (?:warning|chance)\b""",
        ),
        "threat" to listOf(
            """\b(?:will be|has been|being|is) (?:blocked|suspended|closed|deactivated|disconnected|frozen|cancell?ed)\b""",
            """\bwithin \d+ hours?\b""",
            """\blast (?:warning|chance)\b""",
            """\b(?:arrest(?:ed)?|legal action|warrant|fir against)\b""",
        ),
        "money" to listOf(
            """\b(?:upi|gpay|google pay|phonepe|paytm|bitcoin|crypto)\b""",
            """₹\s?\d""",
        ),
        "pay" to listOf(
            """\b(?:send (?:me )?(?:the )?money|pay (?:now|the (?:fee|amount|charges?))|(?:processing|advance|registration|release|clearance|customs|delivery|activation) (?:fee|charges?)|advance payment|western union)\b""",
            """\b(?:in|with|buy(?: me)?|send(?: me)?) (?:\w+ ){0,2}gift cards?\b""",
            """\bpay (?:in|with|by) (?:bitcoin|crypto|usdt)\b""",
            """पैसे (?:भेजो|भेजें)""",
            """પૈસા (?:મોકલો|મોકલજો)""",
        ),
        "codes" to listOf(
            """\botp\b""",
            """\b[o0][\s.\-]{0,2}t[\s.\-]{0,2}p\b""",
            """one[- ]time (?:password|code|pin)""",
            """verification code""",
            """\b(?:your|share|send|tell me your) (?:pin|password|cvv|mpin)\b""",
            """\b(?:6|six|4|four)[- ]digit code\b""",
            """ओटीपी""",
            """ઓટીપી""",
        ),
        "prize" to listOf(
            """\byou(?:'ve| have)? (?:won|been selected)\b""",
            """\b(?:lottery|lucky draw|cashback reward|prize money|winner)\b""",
            """\bclaim (?:your|the) (?:prize|reward|gift)\b""",
            """इनाम|लॉटरी""",
            """ઇનામ|લોટરી""",
        ),
        "official" to listOf(
            """\b(?:bank|kyc|income tax|customs|courier|parcel|rbi|sebi|police|cyber cell|electricity board|aadhaar|pan card)\b""",
        ),
        "secrecy" to listOf(
            """\b(?:don'?t|do not) tell (?:anyone|anybody)\b""",
            """\bkeep (?:this|it) (?:a )?secret\b""",
        ),
        "job" to listOf(
            """\b(?:offering|offer you|hiring for|we have|i have|got) (?:a |an )?(?:part[- ]time|work[- ]from[- ]home|home[- ]based|online) (?:job|work|opportunity)\b""",
            """\b(?:part[- ]time|work[- ]from[- ]home|home[- ]based|online) (?:job|work) (?:opportunity|available|offer)\b""",
            """\b(?:earn|make|income of|salary of)\s+(?:₹|rs\.?\s?|inr\s?|\$|usd\s?)?\d[\d,]*k?\+?\s*(?:-\s*\d[\d,]*k?\s*)?(?:daily|per day|a day|/day|per hour|an hour|every day|per task|from home)\b""",
            """\b(?:like|subscribe to|follow|rate|review) (?:youtube |instagram |google )?(?:videos?|channels?|posts?|hotels?|products?|restaurants?) (?:and|to) (?:earn|get paid|make money)\b""",
            """\b(?:prepaid|merchant|daily) tasks?\b""",
            """\btelegram (?:group|channel) (?:for|to) (?:earn|tasks?|work)\b""",
        ),
        "investment" to listOf(
            """\bguaranteed (?:returns?|profits?|income|earnings)\b""",
            """\bdouble your (?:money|investment|amount)\b""",
            """\b\d{1,3}\s?% (?:daily|weekly|monthly|per day|per week|per month) (?:returns?|profits?|income|interest)\b""",
            """\b(?:returns?|profits?) of \d{1,3}\s?% (?:daily|weekly|monthly|a day|a week|a month|per day|per week|per month)\b""",
            """\b(?:trading|stock|share market|crypto|forex|ipo) (?:tips|signals|group|mentor|expert)\b""",
            """\b(?:risk[- ]free|zero[- ]risk) (?:investment|trading|returns?|profits?)\b""",
        ),
        "moneyRequest" to listOf(
            """\benter (?:your |the )?(?:upi )?(?:pin|mpin) to (?:receive|accept|get|claim)\b""",
            """\bscan (?:this|the) (?:qr(?: code)?|code) to (?:receive|get|claim|accept)\b""",
            """\b(?:send|share|give) (?:me )?your (?:upi id|upi pin|bank details|account number|card (?:number|details)|debit card|credit card)\b""",
        ),
    ).map { (k, l) -> k to l.map { Regex(it, RegexOption.IGNORE_CASE) } }

    fun signals(texts: List<String>): Set<String> {
        val found = LinkedHashSet<String>()
        for (text in texts.take(20)) for ((k, l) in RULES) if (k !in found && l.any { it.containsMatchIn(text) }) found += k
        return found
    }

    /** What the person did, most serious first: secret, app, pay, newNumber, hiddenLink, official, prize, job, investment. */
    fun reasons(texts: List<String>): List<String> {
        val s = signals(texts)
        fun has(vararg x: String) = x.any { it in s }
        return buildList {
            if (has("codes", "moneyRequest")) add("secret")
            if (has("app") || (has("screen") && has("official", "money", "pay", "codes", "moneyRequest"))) add("app")
            if (has("pay")) add("pay")
            if (has("newNumber")) add("newNumber")
            if (has("shortLink")) add("hiddenLink")
            if (has("official") && has("threat")) add("official")
            if (has("prize") && has("link", "shortLink", "money", "pay", "secrecy", "urgency", "codes", "moneyRequest")) add("prize")
            if (has("job")) add("job")
            if (has("investment")) add("investment")
        }
    }

    /** Why a chat a stranger started should warn; once answered, only the asks that come after a friendly opening count. */
    fun strangerReasons(senderId: String, messages: List<MessageRow>): List<String> {
        val live = messages.filter { !it.deleted }
        val all = reasons(live.filter { it.senderId == senderId && it.kind == "text" }.map { it.body })
        return if (live.any { it.mine }) all.filter { it in setOf("secret", "app", "newNumber") } else all
    }

    // ----- Someone using a name you know, and private numbers on their way out (lib/identity-guard.ts) -----

    private val LOOKALIKE = ("\u0430a\u0432b\u0435e\u0451e\u043ak\u043cm\u043dh\u043eo\u0440p\u0441c\u0442t\u0443y\u0445x\u0456i\u0457i\u0458j\u0455s\u0501d\u04cfl\u0261g" +
        "\u03b1a\u03b2b\u03b5e\u03b7n\u03b9i\u03bak\u03bdv\u03bfo\u03c1p\u03c4t\u03c5u\u03c7x\u03c9w").chunked(2).associate { it[0] to it[1] }

    fun nameKey(name: String): String = java.text.Normalizer.normalize(name, java.text.Normalizer.Form.NFKD).replace(Regex("\\p{M}"), "").lowercase(java.util.Locale.ROOT)
        .map { LOOKALIKE[it] ?: it }.filter { it.isLetter() }.joinToString("")

    private fun oneEditApart(a: String, b: String): Boolean {
        if (a == b || kotlin.math.abs(a.length - b.length) > 1) return false
        var i = 0; var j = 0; var edits = 0
        while (i < a.length && j < b.length) {
            if (a[i] == b[j]) { i++; j++; continue }
            if (++edits > 1) return false
            if (a.length > b.length) i++ else if (b.length > a.length) j++ else { i++; j++ }
        }
        return edits + (a.length - i) + (b.length - j) <= 1
    }

    /** The contact (id to name) a stranger's name copies, if any. */
    fun copiedName(id: String, name: String, contacts: List<Pair<String, String>>): Pair<String, String>? {
        val key = nameKey(name)
        if (key.length < 3) return null
        return contacts.firstOrNull { (cid, cname) ->
            val other = nameKey(cname)
            cid != id && other.length >= 3 && (other == key || (key.length >= 8 && oneEditApart(key, other)))
        }
    }

    private fun luhn(d: String): Boolean = d.reversed().mapIndexed { i, c -> var n = c - '0'; if (i % 2 == 1) { n *= 2; if (n > 9) n -= 9 }; n }.sum() % 10 == 0
    private val VD = listOf("0123456789", "1234067895", "2340178956", "3401289567", "4012395678", "5987604321", "6598710432", "7659821043", "8765932104", "9876543210")
    private val VP = listOf("0123456789", "1576283094", "5803796142", "8916043527", "9453126870", "4286573901", "2793806415", "7046913258")
    private fun verhoeff(d: String): Boolean { var c = 0; d.reversed().forEachIndexed { i, x -> c = VD[c][VP[i % 8][x - '0'] - '0'] - '0' }; return c == 0 }
    private fun weighed(d: String, w: List<Int>) = w.indices.sumOf { (d[it] - '0') * w[it] }
    private fun tfn(d: String) = weighed(d, listOf(1, 4, 3, 7, 5, 8, 6, 9, 10)) % 11 == 0
    private fun medicare(d: String) = d[0] in '2'..'6' && weighed(d, listOf(1, 3, 7, 9, 1, 3, 7, 9)) % 10 == d[8] - '0'

    private val PASSWORD = Regex("""\b(?:my |the |our )?(?:password|passcode|passwd|pwd|mpin|upi pin|atm pin|cvv)\s*(?:is|=|:|-)\s*\S{3,}""", RegexOption.IGNORE_CASE)
    private val PAN = Regex("""\b[A-Z]{3}[PCHFATBLJG][A-Z]\d{4}[A-Z]\b""")
    private val SSN = Regex("""\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b""")
    private val RUN = Regex("""(?<![\d])\d(?:[ -]?\d){7,22}(?![\d])""")
    private val CODE = Regex("""\b(?:otp|code|pin)\b[^\d]{0,12}\d(?:[ -]?\d){3,7}\b""", RegexOption.IGNORE_CASE)

    /** What private number words about to be sent hold ("card", "code", "password" or "id"), or null. `codeRisk`: a bare short number counts too. */
    fun privateIn(text: String, codeRisk: Boolean): String? {
        if (PASSWORD.containsMatchIn(text)) return "password"
        if (PAN.containsMatchIn(text) || SSN.containsMatchIn(text)) return "id"
        fun named(re: String) = Regex(re, RegexOption.IGNORE_CASE).containsMatchIn(text)
        for (m in RUN.findAll(text)) {
            val d = m.value.filter { it in '0'..'9' }
            if (d.toSet().size == 1) continue
            if (d.length in 13..19 && luhn(d)) return "card"
            if (d.length == 12 && d[0] in '2'..'9' && verhoeff(d) && (Regex("""\d{4}[ -]\d{4}[ -]\d{4}""").matches(m.value) || named("""aadha?ar|\buid\b|आधार"""))) return "id"
            if (d.length == 10 && medicare(d) && named("medicare")) return "id"
            if (d.length == 9 && tfn(d) && named("""\btfn\b|tax file""")) return "id"
        }
        if (codeRisk) {
            if (Regex("""\d{4,8}""").matches(text.trim().replace(Regex("[ -]"), ""))) return "code"
            if (CODE.containsMatchIn(text)) return "code"
        }
        return null
    }

    /** How long after a contact's safety number changes an ask for money or a code from them is worth a check. */
    const val TAKEOVER_MS = 7 * 24 * 60 * 60 * 1000L
}
