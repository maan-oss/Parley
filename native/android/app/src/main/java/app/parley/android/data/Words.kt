package app.parley.android.data

import android.content.Context
import android.icu.text.PluralRules
import org.json.JSONObject
import java.text.NumberFormat
import java.util.Locale

/**
 * The website's words, read from the same files it serves (public/i18n, bundled as assets/i18n by the build), and looked up
 * the way lib/i18n/index.ts looks them up: "area.name", a plural by the language's own rules ("name_one", "name_other"),
 * then the plain key, with {name} filled in and numbers written the language's way. English stands in for a word a
 * language doesn't have. So every label here reads exactly as it does on the website.
 */
object Words {
    private var context: Context? = null
    @Volatile private var lang = "en"
    @Volatile private var table: Map<String, Map<String, String>> = emptyMap()
    @Volatile private var english: Map<String, Map<String, String>> = emptyMap()
    private var plural: PluralRules = PluralRules.forLocale(Locale.ENGLISH)
    private var numbers: NumberFormat = NumberFormat.getInstance(Locale.ENGLISH)

    fun init(context: Context, language: String = "en") {
        this.context = context.applicationContext
        if (english.isEmpty()) english = read("en")
        use(language)
    }

    /** Switches to another language (the website's codes: "en", "hi", "pt-BR"...). */
    fun use(language: String) {
        val code = language.ifBlank { "en" }
        table = if (code == "en") english else read(code).ifEmpty { english }
        lang = if (table === english) "en" else code
        val locale = Locale.forLanguageTag(lang)
        plural = PluralRules.forLocale(locale)
        numbers = NumberFormat.getInstance(locale)
    }

    val language: String get() = lang

    private fun read(code: String): Map<String, Map<String, String>> {
        val ctx = context ?: return emptyMap()
        val json = try {
            ctx.assets.open("i18n/$code.json").bufferedReader().use { it.readText() }
        } catch (e: Exception) {
            return emptyMap()
        }
        val root = JSONObject(json)
        val out = HashMap<String, Map<String, String>>()
        for (area in root.keys()) {
            val o = root.getJSONObject(area)
            val m = HashMap<String, String>(o.length() * 2)
            for (k in o.keys()) m[k] = o.getString(k)
            out[area] = m
        }
        return out
    }

    private fun lookup(t: Map<String, Map<String, String>>, area: String, name: String, count: Number?): String? {
        val words = t[area] ?: return null
        if (count != null) {
            val form = plural.select(count.toDouble())
            (words["${name}_$form"] ?: words["${name}_other"])?.let { return it }
        }
        return words[name]
    }

    fun t(key: String, vars: Map<String, Any?> = emptyMap()): String {
        val dot = key.indexOf('.')
        if (dot < 0) return key
        val area = key.substring(0, dot)
        val name = key.substring(dot + 1)
        val count = vars["count"] as? Number
        val template = lookup(table, area, name, count) ?: lookup(english, area, name, count) ?: return key
        if (vars.isEmpty()) return template
        return Regex("\\{(\\w+)\\}").replace(template) { m ->
            when (val v = vars[m.groupValues[1]]) {
                null -> m.value
                is Number -> numbers.format(v)
                else -> v.toString()
            }
        }
    }

    fun number(n: Number): String = numbers.format(n)
}

/** Where the language last shown is kept, so the next start draws in it from the first frame. */
object ParleyAppPrefs {
    fun saveLanguage(lang: String) {
        app.parley.android.ParleyApp.instance.getSharedPreferences("words", Context.MODE_PRIVATE).edit().putString("lang", lang).apply()
    }
}

/** A word from the website: t("chats.title"), t("chats.select.count", "count" to 3). */
fun t(key: String, vararg vars: Pair<String, Any?>): String = Words.t(key, if (vars.isEmpty()) emptyMap() else vars.toMap())
