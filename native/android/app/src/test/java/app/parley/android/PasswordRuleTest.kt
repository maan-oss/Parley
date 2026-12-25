package app.parley.android

import app.parley.android.data.PasswordRule
import org.junit.Assert.assertEquals
import org.junit.Test

/** The same answers as the website's rule (lib/password-rule.ts): long, mixed, hard for each. */
class PasswordRuleTest {
    @Test
    fun sameAsTheWebsite() {
        val own = listOf("mayaf", "Maya Fernandes")
        val wants = mapOf(
            "short1" to "011",
            "password123" to "110",
            "Password2024!" to "110",
            "qwerty12345" to "110",
            "P4ssw0rd99" to "110",
            "summer2024!" to "110",
            "1234567890a" to "110",
            "aaaaaaaaa1" to "110",
            "maya199412" to "110",
            "iloveyou123" to "110",
            "abababab12" to "110",
            "parley2026!" to "110",
            "mayafernandes1" to "110",
            "correct horse battery" to "101",
            "abc123abc123" to "110",
            "auth-pass-1" to "111",
            "big-pass-1" to "111",
            "ben-pass-22" to "111",
            "enc-pass-4" to "111",
            "fast-pass-2" to "111",
            "correct horse 7 battery" to "111",
            "kettle7orbit" to "111",
            "Tr33house-moss" to "111",
            "पासवर्ड मेरा नया १२" to "111",
            "long-enough-1" to "111",
            "qrc-pass-1" to "111",
            "stm-pass-9" to "111",
            "9Lantern!river" to "111",
            "zxcvbnm1990" to "110",
            "MayaF-Maya-99" to "110",
            "ω7κύμα-θάλασσα" to "111",
            "" to "000",
        )
        for ((p, want) in wants) assertEquals(p, want, PasswordRule.check(p, own).let { listOf(it.long, it.mixed, it.hard) }.joinToString("") { if (it) "1" else "0" })
        for (p in listOf("000000", "123456", "654321", "121212", "123123", "890123")) assertEquals(p, true, PasswordRule.easyPin(p))
        for (p in listOf("482163", "739205", "112358", "246802")) assertEquals(p, false, PasswordRule.easyPin(p))
    }
}
