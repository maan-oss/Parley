package app.parley.android

import app.parley.android.data.PasswordRule
import org.junit.Assert.assertEquals
import org.junit.Test

/** The same answers as the website's rule (lib/password-rule.ts): length, both cases, a number, a symbol, then why it is too easy. */
class PasswordRuleTest {
    @Test
    fun sameAsTheWebsite() {
        val own = listOf("mayaf", "Maya Fernandes")
        val wants = mapOf(
            "Moss7!k" to "0111",
            "Moss7!kt" to "1111",
            "Passw0rd!" to "1111 common",
            "short1" to "0010",
            "password123" to "1010 common",
            "Password2024!" to "1111 common",
            "Qwerty12345!" to "1111 common",
            "P4ssw0rd99!" to "1111 common",
            "Summer2024!" to "1111 common",
            "Aaaaaaaaa1!" to "1111 common",
            "Maya199412!" to "1111 name",
            "MayaFernandes1!" to "1111 name",
            "Mayaf-River-9" to "1111",
            "ILoveYou123!" to "1111 common",
            "Correct horse battery" to "1100",
            "correct horse 7 battery" to "1010",
            "Correct horse 7 battery!" to "1111",
            "Auth-Pass-1" to "1111",
            "Auth-Pass-12" to "1111",
            "9Lantern!river" to "1111",
            "kettle7orbit!" to "1011",
            "KETTLE7ORBIT!" to "1011",
            "Tr33house-moss" to "1111",
            "पासवर्ड मेरा नया १२" to "1110",
            "पासवर्ड-मेरा-नया-१२" to "1111",
            "ω7Κύμα-θάλασσα" to "1111",
            "Kettle 7 orbit" to "1110",
            "" to "0000 common",
        )
        for ((p, want) in wants) assertEquals(p, want, PasswordRule.check(p, own).let { c -> listOf(c.long, c.cases, c.number, c.symbol).joinToString("") { if (it) "1" else "0" } + (c.easy?.let { " $it" } ?: "") })
        for (p in listOf("000000", "123456", "654321", "121212", "123123", "890123")) assertEquals(p, true, PasswordRule.easyPin(p))
        for (p in listOf("482163", "739205", "112358", "246802")) assertEquals(p, false, PasswordRule.easyPin(p))
    }
}
