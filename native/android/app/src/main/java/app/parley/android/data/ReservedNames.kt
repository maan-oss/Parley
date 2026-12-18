package app.parley.android.data

import java.text.Normalizer

/**
 * lib/reserved-names.ts: names kept for Parley itself, so nobody can pass for Parley or Parley AI. A sealed group's name is never
 * read by the server, so the app turns it away here as the website does; a person's, channel's or open group's name is turned
 * away by the server too.
 */
object ReservedNames {
    private val LOOKALIKE = mapOf(
        'а' to 'a', 'в' to 'b', 'е' to 'e', 'ё' to 'e', 'к' to 'k', 'м' to 'm', 'н' to 'h', 'о' to 'o', 'р' to 'p', 'с' to 'c', 'т' to 't', 'у' to 'y', 'х' to 'x',
        'і' to 'i', 'ї' to 'i', 'ј' to 'j', 'ѕ' to 's', 'ԁ' to 'd', 'ӏ' to 'l', 'ɡ' to 'g',
        'α' to 'a', 'β' to 'b', 'ε' to 'e', 'η' to 'n', 'ι' to 'i', 'κ' to 'k', 'ν' to 'v', 'ο' to 'o', 'ρ' to 'p', 'τ' to 't', 'υ' to 'u', 'χ' to 'x', 'ω' to 'w',
    )
    private val DIGITS = mapOf('0' to 'o', '1' to 'l', '3' to 'e', '4' to 'a', '5' to 's', '7' to 't', '|' to 'l', '!' to 'l', '€' to 'e', '@' to 'a', '$' to 's')

    fun reserved(name: String): Boolean {
        val swapped = name.map { DIGITS[it] ?: it }.joinToString("")
        val plain = Normalizer.normalize(swapped, Normalizer.Form.NFKD).replace(Regex("\\p{M}"), "").lowercase()
        val key = buildString { for (ch in plain) { val m = LOOKALIKE[ch] ?: ch; if (Character.isLetter(m)) append(m) } }
        return "parley" in key || "parley" in key.replace('i', 'l')
    }
}
