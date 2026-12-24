package app.parley.android.data

import java.text.Normalizer

/**
 * lib/link-check.ts: what a link's address alone gives away. Is it pretending to be somewhere it isn't, by borrowing a bank's or an
 * app's name, with letters from another alphabet, as a bare number, behind a shortener? Read on the phone, so no one is told
 * which links are opened. The lists are the website's own, and LinkCheckTest holds the two to the same answers.
 */
object LinkCheck {
    class Signal(val code: String, val weight: Int, val host: String = "", val brand: String = "")

    private class Brand(val name: String, val tokens: List<String>, val domains: List<String>)

    private val BRANDS = listOf(
        Brand("SBI", listOf("sbi", "onlinesbi", "yonosbi"), listOf("sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "onlinesbi.com", "sbicard.com", "yonobusiness.sbi", "sbi")),
        Brand("HDFC Bank", listOf("hdfc"), listOf("hdfcbank.com", "hdfc.com", "hdfcbank.bank.in", "hdfclife.com", "hdfcergo.com")),
        Brand("ICICI Bank", listOf("icici"), listOf("icicibank.com", "icici.bank.in", "iciciprulife.com", "icicilombard.com", "icicidirect.com")),
        Brand("Axis Bank", listOf("axisbank"), listOf("axisbank.com", "axis.bank.in")),
        Brand("Kotak", listOf("kotak"), listOf("kotak.com", "kotak.bank.in", "kotaksecurities.com")),
        Brand("Paytm", listOf("paytm"), listOf("paytm.com", "paytm.in", "paytmbank.com", "paytmmoney.com")),
        Brand("PhonePe", listOf("phonepe"), listOf("phonepe.com")),
        Brand("Google", listOf("gpay", "googlepay", "gmail"), listOf("google.com", "pay.google.com", "gpay.app.goo.gl", "gmail.com", "accounts.google.com")),
        Brand("NPCI / UPI", listOf("npci", "bhim"), listOf("npci.org.in", "bhimupi.org.in")),
        Brand("Aadhaar (UIDAI)", listOf("uidai", "aadhaar", "aadhar"), listOf("uidai.gov.in", "myaadhaar.uidai.gov.in")),
        Brand("Income Tax", listOf("incometax", "itrefund"), listOf("incometax.gov.in", "incometaxindia.gov.in")),
        Brand("EPFO", listOf("epfo"), listOf("epfindia.gov.in", "epfo.gov.in")),
        Brand("IRCTC", listOf("irctc"), listOf("irctc.co.in", "irctc.com")),
        Brand("India Post", listOf("indiapost"), listOf("indiapost.gov.in")),
        Brand("Amazon", listOf("amazon"), listOf("amazon.com", "amazon.in", "amazon.co.uk", "amazon.de", "amazon.com.au", "amazon.ca", "amazon.co.jp", "amazon.fr", "amazon.it", "amazon.es", "amazonpay.in", "amazon.ae", "amazon.sa", "amzn.to", "aws.amazon.com")),
        Brand("Flipkart", listOf("flipkart"), listOf("flipkart.com")),
        Brand("Apple", listOf("apple", "icloud"), listOf("apple.com", "icloud.com", "apple.co")),
        Brand("Microsoft", listOf("microsoft", "office365", "outlook"), listOf("microsoft.com", "office.com", "live.com", "outlook.com", "microsoftonline.com", "office365.com")),
        Brand("PayPal", listOf("paypal"), listOf("paypal.com", "paypal.me")),
        Brand("Netflix", listOf("netflix"), listOf("netflix.com")),
        Brand("WhatsApp", listOf("whatsapp"), listOf("whatsapp.com", "whatsapp.net", "wa.me")),
        Brand("Facebook", listOf("facebook"), listOf("facebook.com", "fb.com", "fb.me", "meta.com")),
        Brand("Instagram", listOf("instagram"), listOf("instagram.com")),
        Brand("DHL", listOf("dhl"), listOf("dhl.com", "dhl.de", "dhl.co.in")),
        Brand("FedEx", listOf("fedex"), listOf("fedex.com")),
        Brand("Blue Dart", listOf("bluedart"), listOf("bluedart.com")),
        Brand("Australia Post", listOf("auspost"), listOf("auspost.com.au")),
        Brand("Linkt", listOf("linkt"), listOf("linkt.com.au")),
        Brand("CommBank", listOf("commbank", "netbank"), listOf("commbank.com.au", "netbank.com.au")),
        Brand("Westpac", listOf("westpac"), listOf("westpac.com.au", "westpac.co.nz")),
        Brand("ANZ", listOf("anzbank", "anz-"), listOf("anz.com.au", "anz.com", "anz.co.nz")),
        Brand("NAB", listOf("nabbank", "nab-"), listOf("nab.com.au")),
        Brand("Telstra", listOf("telstra"), listOf("telstra.com.au", "telstra.com")),
        Brand("Optus", listOf("optus"), listOf("optus.com.au")),
        Brand("Services Australia", listOf("servicesaustralia", "centrelink", "medicare"), listOf("servicesaustralia.gov.au", "humanservices.gov.au")),
        Brand("ATO", listOf("atogov", "ato-gov", "atorefund", "ato-refund"), listOf("ato.gov.au")),
        Brand("myGov", listOf("mygov"), listOf("my.gov.au", "mygov.in")),
        Brand("Binance", listOf("binance"), listOf("binance.com", "binance.us")),
        Brand("Coinbase", listOf("coinbase"), listOf("coinbase.com")),
        Brand("MetaMask", listOf("metamask"), listOf("metamask.io")),
        Brand("Steam", listOf("steamcommunity", "steampowered"), listOf("steamcommunity.com", "steampowered.com")),
        Brand("Parley", listOf("parley"), listOf()),
    )

    private val SHORTENERS = """
        bit.ly tinyurl.com t.co goo.gl rb.gy cutt.ly is.gd shorturl.at ow.ly tiny.cc buff.ly rebrand.ly t.ly shorturl.asia s.id v.gd shorturl.gg bitly.ws 
        lnkd.in qrco.de short.gy tiny.one u.to clck.ru urlz.fr bl.ink
    """.trim().split(Regex("\\s+")).toSet()

    private val SHARED = """
        weebly.com wixsite.com 000webhostapp.com firebaseapp.com web.app netlify.app vercel.app github.io pages.dev workers.dev glitch.me repl.co replit.app 
        replit.dev ngrok.io ngrok-free.app ngrok.app trycloudflare.com blogspot.com webflow.io square.site godaddysites.com duckdns.org herokuapp.com 
        onrender.com surge.sh r2.dev azurewebsites.net web.core.windows.net framer.website framer.app carrd.co wordpress.com mystrikingly.com jimdosite.com 
        site123.me webnode.page yolasite.com ipfs.dweb.link fleek.co on.fleek.co gitbook.io notion.site canva.site
    """.trim().split(Regex("\\s+")).toSet()

    private val CHEAP = """
        zip mov top xyz tk ml ga cf gq click country kim work rest cam icu cyou cfd sbs bond buzz quest monster lol bar bid loan win men date review stream 
        gdn racing party science support help live online site store shop fun space website club info vip mobi best rocks pw
    """.trim().split(Regex("\\s+")).toSet()

    private val SECOND_LEVEL = """
        co com net org gov ac edu nic res gen firm ind bank ltd plc or ne go mil id asn
    """.trim().split(Regex("\\s+")).toSet()

    private val BAIT = Regex("""(?:^|[.-])(?:log-?in|sign-?in|verify|verification|secure|security|account|update|kyc|refund|reward|claim|bonus|unlock|re-?activate|wallet|recover|helpdesk|billing|payment|confirm|suspend(?:ed)?|blocked|validate|authenticate|auth|webscr|customer-?care|gift|prize|airdrop)(?:[.-]|$)""", RegexOption.IGNORE_CASE)
    private val APP_FILE = Regex("""\.(?:apk|apks|xapk|aab|exe|scr|bat|cmd|msi|msix|appx|jar|vbs|vbe|js|jse|wsf|ps1|hta|dmg|pkg|iso|img|lnk|reg)$""", RegexOption.IGNORE_CASE)

    // Letters from other alphabets that look like ours, each followed by ours.
    private val CONFUSABLE = "аaеeоoрpсcуyхxіiјjѕsԁdһhӏlɡgԛqԝwкkмmтtвbнhαaοoρpνvτtιiκkεeυuχxβbηnωwտsոnսuօoզq".chunked(2).associate { it[0] to it[1] }

    /** The part of a host its owner registered, and on a shared host the maker's own name under it. */
    fun siteOf(host: String): String {
        val parts = host.split('.').filter { it.isNotEmpty() }
        if (parts.size <= 2) return parts.joinToString(".")
        var take = if (parts.last().length == 2 && parts[parts.size - 2] in SECOND_LEVEL) 3 else 2
        for (n in 2..3) if (parts.size > n && parts.takeLast(n).joinToString(".") in SHARED) take = n + 1
        return parts.takeLast(minOf(take, parts.size)).joinToString(".")
    }

    private fun under(host: String, domain: String) = host == domain || host.endsWith(".$domain")

    private fun sharedHost(host: String): Boolean {
        val parts = host.split('.')
        return (2..3).any { n -> parts.size > n && parts.takeLast(n).joinToString(".") in SHARED }
    }

    private fun oddLetters(raw: String, host: String): Boolean {
        if (host.split('.').any { it.startsWith("xn--") }) return true
        val scripts = raw.codePoints().toArray().filter { Character.isLetter(it) }.map { Character.UnicodeScript.of(it) }.toSet()
        return Character.UnicodeScript.LATIN in scripts && listOf(Character.UnicodeScript.CYRILLIC, Character.UnicodeScript.GREEK, Character.UnicodeScript.ARMENIAN, Character.UnicodeScript.CHEROKEE).any { it in scripts }
    }

    /** A host as it reads at a glance: digits and letter pairs that pass for letters read as the letters they stand in for. */
    private fun asRead(host: String): String {
        var s = host.replace("rn", "m").replace("vv", "w").replace("cl", "d")
        for ((a, b) in listOf('0' to 'o', '1' to 'l', '|' to 'l', '3' to 'e', '4' to 'a', '5' to 's', '7' to 't', '8' to 'b', '9' to 'g', '$' to 's')) s = s.replace(a, b)
        return s
    }

    /** How many single letters must change to turn one word into the other. */
    private fun nearlySame(a: String, b: String): Int {
        if (kotlin.math.abs(a.length - b.length) > 2) return 3
        val d = Array(a.length + 1) { i -> IntArray(b.length + 1).also { it[0] = i } }
        for (j in 1..b.length) d[0][j] = j
        for (i in 1..a.length) for (j in 1..b.length) {
            d[i][j] = minOf(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + if (a[i - 1] == b[j - 1]) 0 else 1)
            if (i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1]) d[i][j] = minOf(d[i][j], d[i - 2][j - 2] + 1)
        }
        return d[a.length][b.length]
    }

    private fun typoBrand(host: String): String? {
        val label = siteOf(host).split('.')[0]
        if (label.length < 4) return null
        val read = asRead(label)
        for (brand in BRANDS) {
            if (brand.domains.any { under(host, it) }) return null
            for (d in brand.domains) {
                val own = siteOf(d).split('.')[0]
                if (own.length < 5 || own == label) continue
                if (read != label && read.contains(own)) return brand.name
                if (own.length >= 7 && nearlySame(read, own) <= (if (own.length >= 10) 2 else 1)) return brand.name
            }
        }
        return null
    }

    private fun borrowedBrand(host: String): String? {
        val flat = host.replace(Regex("[-_.]"), "")
        for (brand in BRANDS) {
            if (brand.tokens.none { if (it.endsWith("-")) host.contains(it) else flat.contains(it) }) continue
            if (brand.domains.any { under(host, it) }) return null
            if (brand.name == "Parley" && !BAIT.containsMatchIn(host)) continue
            if (Regex("""\.gov\.[a-z]{2}$|\.gov$|\.nic\.in$""").containsMatchIn(host) && brand.domains.all { !it.endsWith(".com") }) return null
            return brand.name
        }
        return null
    }

    /** Everything the address alone gives away, strongest first. */
    fun signals(href: String): List<Signal> {
        val link = href.trim()
        val full = if (Regex("^[a-z][a-z0-9+.-]*:", RegexOption.IGNORE_CASE).containsMatchIn(link)) link else "https://$link"
        val m = Regex("^(https?)://([^/?#]*)([^?#]*)(\\?[^#]*)?", RegexOption.IGNORE_CASE).find(full) ?: return emptyList()
        val scheme = m.groupValues[1].lowercase()
        val authority = m.groupValues[2]
        val path = m.groupValues[3]
        val query = m.groupValues[4]
        val rawHost = authority.substringAfterLast('@').let { if (it.startsWith("[")) it.substringBefore(']') + "]" else it.substringBefore(':') }.lowercase()
        if (rawHost.isEmpty()) return emptyList()
        val host = runCatching { java.net.IDN.toASCII(rawHost, java.net.IDN.ALLOW_UNASSIGNED) }.getOrDefault(rawHost).lowercase().removeSuffix(".")
        val port = authority.substringAfterLast('@').substringAfterLast(']').substringAfter(':', "")
        val site = siteOf(host)
        val out = mutableListOf<Signal>()
        if ('@' in authority) out += Signal("userinfo", 6, site)
        if (oddLetters(rawHost, host)) {
            val seen = Normalizer.normalize(rawHost, Normalizer.Form.NFKC).map { CONFUSABLE[it] ?: it }.joinToString("")
            val posing = BRANDS.firstOrNull { b -> b.domains.any { under(seen, it) } || b.tokens.any { !it.endsWith("-") && seen.replace(Regex("[-_.]"), "").contains(it) } }
            out += if (posing != null) Signal("letters", 8, host, posing.name) else Signal("letters", 6, host)
        }
        if (Regex("""^\d{1,3}(?:\.\d{1,3}){3}$""").matches(host) || host.startsWith("[") || Regex("""^(?:0x[0-9a-f]+|\d{8,10})$""").matches(host)) out += Signal("number", 4, host)
        val borrowed = borrowedBrand(host)
        if (borrowed != null) out += Signal("lookalike", 6, site, borrowed)
        else typoBrand(host)?.let { out += Signal("lookalike", 7, site, it) }
        if (APP_FILE.containsMatchIn(path)) out += Signal("app", 6, site)
        if (host in SHORTENERS) out += Signal("short", 1, host)
        // The small signs, which count only together.
        var small = 0.0
        val tld = host.substringAfterLast('.')
        if (tld in CHEAP) small += 1
        if (BAIT.containsMatchIn(host.dropLast(tld.length))) small += 1.5
        if (site.split('.')[0].count { it == '-' } >= 3) small += 1
        if (host.split('.').size >= 5) small += 1
        if (sharedHost(host)) small += 1
        if (port.isNotEmpty() && port != "80" && port != "443") small += 1.5
        if (host.length > 45) small += 0.5
        if (Regex("%[0-9a-f]{2}").containsMatchIn(rawHost)) small += 1.5
        val way = runCatching { java.net.URLDecoder.decode((path + query).replace("+", "%2B"), "UTF-8") }.getOrDefault(path + query).lowercase()
        if (borrowed == null && BRANDS.any { b -> b.name != "Parley" && b.tokens.any { !it.endsWith("-") && way.contains(it) } && b.domains.none { under(host, it) } }) small += 1
        if (Regex("log-?in|sign-?in|verify|kyc|otp|password|passcode|pin|wallet|seed|recover|unlock|refund|claim").containsMatchIn(way) && (tld in CHEAP || sharedHost(host) || host in SHORTENERS)) small += 1
        if (Regex("""[?&](?:url|redirect|next|goto|target|dest|r|u)=(?:https?%3a|https?:)""", RegexOption.IGNORE_CASE).containsMatchIn(query)) small += 1
        val name = site.split('.')[0]
        if (Regex("""^[\d-]{6,}$""").matches(name) || Regex("[bcdfghjklmnpqrstvwxz]{6,}").containsMatchIn(name)) small += 1
        val strong = out.any { it.weight >= 4 }
        if (small >= 2 || (strong && small >= 1)) out += Signal("address", minOf(3, maxOf(1, Math.round(small).toInt())), site)
        if (scheme == "http" && !host[0].isDigit()) out += Signal("insecure", 1, host)
        return out.sortedByDescending { it.weight }
    }

    /** "safe", "caution" or "danger": the weights add up, and a strong one alone is enough. */
    fun verdict(signals: List<Signal>): String {
        val score = signals.sumOf { it.weight }
        return if (score >= 6) "danger" else if (score >= 2) "caution" else "safe"
    }
}
