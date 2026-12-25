package app.parley.android.data

/**
 * What a new password must be (lib/password-rule.ts on the website, which the server also holds it to): eight characters,
 * capitals and small letters, a number and a symbol, and not one that is tried first or the person's own name. Passwords made before this rule go on working.
 */
object PasswordRule {
    const val MIN = 8

    private val COMMON = listOf("parleymessenger", "administrator", "passwort", "password", "contrasena", "motdepasse", "sunshine", "princess", "football", "baseball", "superman", "liverpool", "whatsapp", "telegram", "instagram", "iloveyou", "trustno", "starwars", "whatever", "changeme", "computer", "internet", "samsung", "charlie", "welcome", "letmein", "cricket", "monkey", "dragon", "master", "shadow", "michael", "jordan", "batman", "summer", "winter", "spring", "autumn", "google", "secret", "qwerty", "azerty", "parley", "admin", "hello", "login", "india", "abc")
    private val ROWS = listOf("abcdefghijklmnopqrstuvwxyz", "01234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm", "azertyuiop", "1qaz2wsx3edc4rfv").flatMap { listOf(it, it.reversed()) }
    private val SWAPS = mapOf('0' to 'o', '1' to 'i', '3' to 'e', '4' to 'a', '5' to 's', '7' to 't', '@' to 'a', '$' to 's', '!' to 'i')
    private val YEAR = Regex("^(19|20)[0-9]{2}")

    /** How much of it is left to guess once the easy parts each count as one. */
    private fun leftToGuess(password: String, own: List<String>): Int {
        val plain = password.lowercase(java.util.Locale.ROOT)
        val read = plain.map { SWAPS[it] ?: it }.joinToString("")
        val words = own.map { it.lowercase(java.util.Locale.ROOT) }.filter { it.length >= 3 } + COMMON
        var left = 0
        val kept = mutableSetOf<Char>()
        var i = 0
        while (i < plain.length) {
            var easy = words.filter { plain.startsWith(it, i) || read.startsWith(it, i) }.maxOfOrNull { it.length } ?: 0
            for (row in ROWS) {
                var n = minOf(row.length, plain.length - i)
                while (n >= 3 && n > easy) { if (row.contains(plain.substring(i, i + n))) easy = n; n-- }
            }
            var same = 1
            while (i + same < plain.length && plain[i + same] == plain[i]) same++
            if (same >= 3 && same > easy) easy = same
            if (easy < 4 && YEAR.containsMatchIn(plain.substring(i))) easy = 4
            left++
            if (easy == 0) kept += plain[i]
            i += maxOf(1, easy)
        }
        return minOf(left, kept.size + 1)
    }

    /** [easy]: why it is no good though it has all four: "common", or "name" when it is only the person's own name that spoils it. */
    class Check(val long: Boolean, val cases: Boolean, val number: Boolean, val symbol: Boolean, val easy: String?) {
        val full get() = long && cases && number && symbol
        val ok get() = full && easy == null
    }

    fun check(password: String, own: List<String> = emptyList()): Check {
        val parts = own.flatMap { w -> listOf(w.replace(Regex("\\s+"), "")) + w.split(Regex("\\s+")) }
        return Check(
            password.length >= MIN,
            // A letter of a script that has no capitals (Hindi, Arabic, Chinese) counts as both.
            (Regex("\\p{Lu}").containsMatchIn(password) && Regex("\\p{Ll}").containsMatchIn(password)) || Regex("\\p{Lo}").containsMatchIn(password),
            Regex("\\p{Nd}").containsMatchIn(password),
            Regex("[\\p{P}\\p{S}]").containsMatchIn(password),
            if (leftToGuess(password, parts) >= 6) null else if (leftToGuess(password, emptyList()) >= 6) "name" else "common",
        )
    }

    /** A PIN that is tried first: one digit over and over, a run up or down, or two or three repeated. */
    fun easyPin(pin: String): Boolean {
        val steps = pin.zipWithNext { a, b -> (b - a + 10) % 10 }.toSet()
        return (steps.size == 1 && steps.first() in listOf(0, 1, 9)) || Regex("^(\\d{2})\\1\\1$").matches(pin) || Regex("^(\\d{3})\\1$").matches(pin)
    }
}
