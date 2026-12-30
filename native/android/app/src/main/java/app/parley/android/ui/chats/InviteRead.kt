package app.parley.android.ui.chats

import app.parley.android.ui.thread.Chip
import app.parley.android.ui.thread.Chips

/**
 * An event described in a line ("Riya's haldi on Saturday at 11am at Green Park"), read into the start of a plan: its name, when,
 * where, and the animated background that suits it. Read here on the phone by rules, so nothing said is sent anywhere. The same rules
 * as the website's (lib/invite-words.ts); InviteReadTest holds both to e2e/invite-words-cases.json.
 */
internal object InviteRead {
    class Guess(val title: String, val start: Long?, val place: String?, val cover: Int)

    private const val LETTER = "[\\p{L}\\p{M}\\p{N}]"
    private val SCENES = listOf(
        3 to "garba|navratri|navaratri|dandiya|raas|गरबा|नवरात्र|डांडिया|ગરબા|નવરાત્ર|દાંડિયા",
        1 to "haldi|mehn?di|mehendi|henna|pithi|holi|baby shower|godh ?bharai|seemant|brunch|garden|हल्दी|मेहंदी|मेहँदी|गोद ?भराई|होली|હલ્દી|હળદર|પીઠી|મહેંદી|સીમંત|હોળી",
        2 to "diwali|deepavali|deepawali|puja|pooja|lakshmi|chaturthi|aarti|bhajan|kirtan|satsang|housewarming|griha ?pravesh|दिवाली|दीपावली|पूजा|आरती|भजन|गृह ?प्रवेश|દિવાળી|પૂજા|આરતી|ભજન|ગૃહ ?પ્રવેશ|વાસ્તુ",
        4 to "eid|iftar|ramadan|ramzan|suhoor|nikah|walima|ईद|इफ़्तार|इफ्तार|निकाह|वलीमा|ઈદ|ઇફ્તાર|નિકાહ",
        6 to "birthday|bday|b-day|turning \\d+|turns \\d+|first birthday|kids|जन्मदिन|बर्थडे|જન્મદિવસ|બર્થડે|જન્મદિન",
        0 to "wedding|marriage|shaadi|shadi|vivah|sangeet|baraat|reception|engagement|sagai|roka|anniversary|lagna|lagan|शादी|विवाह|संगीत|सगाई|रिसेप्शन|सालगिरह|लग्न|લગ્ન|સંગીત|સગાઈ|રિસેપ્શન|એનિવર્સરી",
        5 to "new year|nye|party|rooftop|farewell|graduation|dj|drinks|celebration|christmas|xmas|bash|पार्टी|नया साल|नए साल|फेयरवेल|પાર્ટી|નવું વર્ષ|નવા વર્ષ",
    ).map { (n, words) -> n to Regex("(?<!$LETTER)(?:$words)", RegexOption.IGNORE_CASE) }

    private val PLACE = Regex("(?:^|[\\s,])(?:at|in|@|venue:?)\\s+(?!the\\s+(?:morning|evening|afternoon)\\b)([^,.;\n]{2,80}?)(?=\\s+(?:on|from|with|for)\\s|[,.;\n]|$)", RegexOption.IGNORE_CASE)
    private val PLACE_AFTER = Regex("(?:^|,\\s*|\\s)((?:[^\\s,.;]+\\s+){0,2}[^\\s,.;]+?)\\s*(?:में|पर|માં|પર|ખાતે)(?=[\\s,.;]|$)")
    private val TOWN = Regex("^,\\s*(\\p{Lu}[^,.;\n]{1,40})(?=[,.;\n]|$)")
    private val LEAD = Regex("^(?:please\\s+|hey\\s+|hi\\s+)*(?:come to|join us for|join me for|you(?:'|’)?re invited to|you are invited to|invite (?:for|to)|make (?:me )?an? invite for|an? invite for|it(?:'|’)?s|we(?:'|’)?re having|i(?:'|’)?m having|having)\\s+(?:an?\\s+|my\\s+|our\\s+|the\\s+)?", RegexOption.IGNORE_CASE)
    private val EDGE = Regex("^[\\s,.;:–—-]+|[\\s,.;:–—-]+$")
    private val LOOSE = Regex("(?:^|\\s)(?:on|at|in|from|this|next|by|the|को|से|ને|થી|રોજ)$", RegexOption.IGNORE_CASE)
    private val KEPT = Regex("^(?:night|evening|morning)\\s+(?=\\p{L})", RegexOption.IGNORE_CASE)
    private val SPACES = Regex("\\s+")

    private fun tidy(s: String): String {
        var out = s.replace(SPACES, " ").replace(Regex("\\s+([,.;])"), "$1").replace(Regex("([,;])(?:\\s*[,;])+"), "$1").replace(EDGE, "")
        while (true) { val was = out; out = out.replace(LOOSE, "").replace(EDGE, ""); if (out == was) return out }
    }
    private fun raised(s: String) = s.replaceFirstChar { it.titlecase() }

    fun read(text: String, now: Long): Guess? {
        val said = text.replace(SPACES, " ").trim().take(400)
        if (said.isEmpty()) return null
        val scene = SCENES.firstOrNull { it.second.containsMatchIn(said) }?.first ?: 5
        val time = Chips.find(said, now).filterIsInstance<Chip.When>().firstOrNull()
        var start: Long? = null
        var rest = said
        if (time != null) {
            // A day with no time to it: the evening of it.
            val at = if (time.time) time.at else java.util.Calendar.getInstance().apply { timeInMillis = time.at; set(java.util.Calendar.HOUR_OF_DAY, 18); set(java.util.Calendar.MINUTE, 0); set(java.util.Calendar.SECOND, 0); set(java.util.Calendar.MILLISECOND, 0) }.timeInMillis
            if (at > now) start = at
            val kept = if (time.start > 0) KEPT.find(said.substring(time.start, time.end))?.value?.length ?: 0 else 0
            rest = said.take(time.start + kept) + " , " + said.drop(time.end)
        }
        var place: String? = null
        (PLACE.find(rest) ?: PLACE_AFTER.find(rest))?.let { m ->
            place = tidy(m.groupValues[1]).take(160).ifEmpty { null }
            if (place != null) {
                var end = m.range.last + 1
                TOWN.find(rest.drop(end))?.let { town -> place = place + ", " + tidy(town.groupValues[1]); end += town.value.length }
                rest = rest.take(m.range.first) + " , " + rest.drop(end)
            }
        }
        val first = rest.split(Regex("[,.;\n]+")).map { tidy(it.replace(LEAD, "")) }.firstOrNull { p -> p.any { it.isLetter() } } ?: place ?: said
        return Guess(raised(tidy(first.replace(LEAD, "")).take(120)), start, place?.let(::raised), PLAN_SCENE_FIRST + scene)
    }
}
