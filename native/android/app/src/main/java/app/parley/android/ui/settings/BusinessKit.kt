package app.parley.android.ui.settings

import app.parley.android.ui.remembered
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Divider
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.ZoneId

// What a business shows (business-view.tsx and lib/business.ts): its pill, its hours on its own clock, its catalogue and an
// item opened, and the profile as a customer sees it. Business tools (BusinessScreen) and a business's contact info use it.

internal val BUSINESS_CATEGORIES = listOf("shop", "food", "grocery", "clothing", "beauty", "health", "education", "professional", "home", "auto", "travel", "events", "tech", "other")

internal fun categoryName(category: String) = t("settings.business.category.$category")

/** A minute of the day written as a time, the reader's way, whatever zone it is in. */
internal fun minuteText(minutes: Int): String {
    val cal = java.util.Calendar.getInstance().apply { set(java.util.Calendar.HOUR_OF_DAY, (minutes / 60) % 24); set(java.util.Calendar.MINUTE, minutes % 60); set(java.util.Calendar.SECOND, 0) }
    return Fmt.clock(cal.timeInMillis)
}

/** A day of the week by its number (Sunday 0), the reader's way. */
internal fun weekdayName(day: Int): String = java.text.DateFormatSymbols.getInstance(Fmt.javaLocale).weekdays[day + 1].replaceFirstChar { it.titlecase(Fmt.javaLocale) }

/** The days in the order the reader's calendar starts its week. */
internal fun weekOrder(): List<Int> {
    val first = java.util.Calendar.getInstance(Fmt.javaLocale).firstDayOfWeek - 1
    return (0 until 7).map { (first + it) % 7 }
}

internal fun dayHoursText(h: JSONObject?): String {
    if (h == null) return t("info.business.closedDay")
    if (h.optInt("open") == 0 && h.optInt("close") == 1440) return t("info.business.allDay")
    return t("info.business.dayHours", "open" to minuteText(h.optInt("open")), "close" to minuteText(h.optInt("close") % 1440))
}

/** The day of the week (Sunday 0) and the minute of the day at `at` in a time zone. */
private fun zonedClock(tz: String, at: Long): Pair<Int, Int> {
    val z = runCatching { ZoneId.of(tz) }.getOrDefault(ZoneId.systemDefault())
    val d = Instant.ofEpochMilli(at).atZone(z)
    return (d.dayOfWeek.value % 7) to (d.hour * 60 + d.minute)
}

private fun allDay(h: JSONObject) = h.optInt("open") == 0 && h.optInt("close") == 1440
private fun overnight(h: JSONObject) = !allDay(h) && h.optInt("close") <= h.optInt("open")
private fun dayOf(hours: JSONObject, d: Int): JSONObject? = hours.optJSONArray("days")?.let { if (it.isNull(d)) null else it.optJSONObject(d) }

internal fun openAt(hours: JSONObject, at: Long): Boolean {
    val (day, minutes) = zonedClock(hours.optString("tz"), at)
    val today = dayOf(hours, day)
    if (today != null && (allDay(today) || (if (overnight(today)) minutes >= today.optInt("open") else minutes >= today.optInt("open") && minutes < today.optInt("close")))) return true
    val before = dayOf(hours, (day + 6) % 7)
    return before != null && overnight(before) && minutes < before.optInt("close")
}

private fun nextOpening(hours: JSONObject, at: Long): Long? {
    if ((0 until 7).none { dayOf(hours, it) != null }) return null
    val step = 15 * 60_000L
    var t = Math.ceil(at.toDouble() / step).toLong() * step
    repeat(8 * 96) { if (openAt(hours, t)) return t; t += step }
    return null
}

private fun openingText(hours: JSONObject, now: Long): String? {
    val at = nextOpening(hours, now) ?: return null
    val today = zonedClock(hours.optString("tz"), now).first
    val (thenDay, thenMin) = zonedClock(hours.optString("tz"), at)
    val time = minuteText(thenMin)
    val ahead = (thenDay - today + 7) % 7
    if (ahead == 0 && at - now < 6 * 86_400_000L) return t("info.business.opensToday", "time" to time)
    if (ahead == 1) return t("info.business.opensTomorrow", "time" to time)
    return t("info.business.opensOn", "day" to weekdayName(thenDay), "time" to time)
}

private fun closingText(hours: JSONObject, now: Long): String? {
    val (day, minutes) = zonedClock(hours.optString("tz"), now)
    val today = dayOf(hours, day)
    val before = dayOf(hours, (day + 6) % 7)
    if (before != null && overnight(before) && minutes < before.optInt("close")) return t("info.business.closesAt", "time" to minuteText(before.optInt("close")))
    if (today == null) return null
    if (allDay(today)) return t("info.business.allDay")
    return t("info.business.closesAt", "time" to minuteText(today.optInt("close") % 1440))
}

/** Open or closed now, and when that changes: (state, title, sub). */
internal fun hoursLine(card: JSONObject, now: Long): Triple<String, String, String?>? {
    val hours = card.optJSONObject("hours")
    val away = card.optString("away")
    if (hours == null) return if (card.optBoolean("awayNow") && away.isNotEmpty()) Triple("away", t("info.business.awayNow"), null) else null
    val open = openAt(hours, now)
    if (open && card.optBoolean("awayNow") && away.isNotEmpty()) return Triple("away", t("info.business.awayNow"), closingText(hours, now))
    return if (open) Triple("open", t("info.business.openNow"), closingText(hours, now)) else Triple("closed", t("info.business.closedNow"), openingText(hours, now))
}

/** Whether a customer should see the business's away note now. */
internal fun awayNow(card: JSONObject, at: Long): Boolean {
    if (card.optString("away").isEmpty()) return false
    return card.optBoolean("awayNow") || (card.optJSONObject("hours")?.let { !openAt(it, at) } ?: false)
}

// ----- Money (lib/money.ts) -----

internal val CURRENCIES = listOf(
    "INR", "USD", "EUR", "GBP", "AUD", "CAD", "NZD", "SGD", "AED", "SAR", "QAR", "KWD", "BHD", "OMR", "PKR", "BDT", "LKR", "NPR",
    "IDR", "MYR", "PHP", "THB", "VND", "JPY", "KRW", "CNY", "HKD", "TWD", "BRL", "MXN", "ARS", "COP", "CLP", "PEN", "NGN", "KES",
    "GHS", "ZAR", "EGP", "MAD", "TRY", "ILS", "RUB", "UAH", "PLN", "CZK", "HUF", "RON", "SEK", "NOK", "DKK", "CHF",
)

internal fun minorDigits(currency: String): Int = runCatching { java.util.Currency.getInstance(currency).defaultFractionDigits.coerceAtLeast(0) }.getOrDefault(2)

/** A price for people to read, in their own language's way: "₹1,299", "1.299,50 €". */
internal fun formatPrice(price: Long, currency: String): String {
    val digits = minorDigits(currency)
    val value = price / Math.pow(10.0, digits.toDouble())
    return runCatching {
        val f = android.icu.text.NumberFormat.getCurrencyInstance(Fmt.javaLocale)
        f.currency = android.icu.util.Currency.getInstance(currency)
        val whole = value == Math.floor(value)
        f.minimumFractionDigits = if (whole) 0 else digits
        f.maximumFractionDigits = digits
        f.format(value)
    }.getOrDefault("$currency ${"%.${digits}f".format(value)}")
}

/** The currency a new item starts in: the one of the country this phone is set for, else US dollars. */
internal fun deviceCurrency(): String {
    val region = Fmt.javaLocale.country.ifEmpty { java.util.Locale.getDefault().country }
    val euro = setOf("AT", "BE", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK")
    if (region in euro) return "EUR"
    val c = runCatching { java.util.Currency.getInstance(java.util.Locale("", region)).currencyCode }.getOrNull()
    return if (c != null && c in CURRENCIES) c else "USD"
}

/** What the price field shows for a saved price: the number alone. */
internal fun priceText(price: Long?, currency: String): String {
    if (price == null) return ""
    val digits = minorDigits(currency)
    val value = price / Math.pow(10.0, digits.toDouble())
    return if (value == Math.floor(value)) value.toLong().toString() else "%.${digits}f".format(java.util.Locale.ROOT, value)
}

/** lib/business.ts parsePrice: "" is no price (null); anything that isn't a price is -1. */
internal fun parsePrice(text: String, currency: String): Long? {
    val raw = text.replace(Regex("[\\s  ']"), "")
    if (raw.isEmpty()) return null
    if (!Regex("^\\d[\\d.,]*$").matches(raw)) return -1
    val digits = minorDigits(currency)
    val last = maxOf(raw.lastIndexOf('.'), raw.lastIndexOf(','))
    var whole = raw
    var fraction = ""
    if (last >= 0) {
        val tail = raw.substring(last + 1)
        val marks = raw.filter { it == '.' || it == ',' }
        val decimal = tail.isNotEmpty() && tail.length <= digits && (marks.length == 1 || raw[last] != marks[0])
        if (decimal) { whole = raw.substring(0, last); fraction = tail }
    }
    whole = whole.replace(Regex("[.,]"), "")
    if (!Regex("^\\d+$").matches(whole) || (fraction.isNotEmpty() && !Regex("^\\d+$").matches(fraction))) return -1
    val w = whole.toBigInteger().multiply(java.math.BigInteger.TEN.pow(digits))
    val minor = w + (if (fraction.isNotEmpty()) fraction.padEnd(digits, '0').toBigInteger() else java.math.BigInteger.ZERO)
    return if (minor <= java.math.BigInteger.valueOf(1_000_000_000_000L)) minor.toLong() else -1
}

/** lib/business.ts cleanUrl: "shop.in" becomes "https://shop.in/"; "" stays ""; anything else that isn't one is null. */
internal fun cleanUrl(raw: String, max: Int): String? {
    val text = raw.trim()
    if (text.isEmpty()) return ""
    if (text.length > max) return null
    val withScheme = if (Regex("^[a-z][a-z0-9+.-]*:", RegexOption.IGNORE_CASE).containsMatchIn(text)) text else "https://$text"
    return runCatching {
        val u = java.net.URI(withScheme)
        if (u.scheme?.lowercase() !in setOf("http", "https")) return null
        val host = u.host ?: return null
        if (!host.contains('.') || u.userInfo != null) return null
        val href = java.net.URI(u.scheme.lowercase(), null, host.lowercase(), u.port, u.rawPath?.ifEmpty { "/" } ?: "/", u.rawQuery, u.rawFragment).toString()
        if (href.length <= max) href else null
    }.getOrNull()
}

internal fun cleanEmail(raw: String): String? {
    val text = raw.trim()
    if (text.isEmpty()) return ""
    return if (text.length <= 128 && Regex("^[^\\s@<>\"]{1,64}@[^\\s@<>\"]+\\.[^\\s@<>\".]{2,}$").matches(text)) text else null
}

// ----- Pieces -----

/** The pill under a business's name: the mark, "Business" and its category. */
@Composable
internal fun BusinessPill(card: JSONObject) {
    val c = P.colors
    Row(
        Modifier.padding(top = 6.dp).glass(c, CircleShape).padding(horizontal = 12.dp, vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Icon(Lucide.store, c.foreground, size = 13.dp, stroke = 2f)
        Txt(t("info.business.mark"), P.type.caption.copy(fontSize = 12.5.sp), weight = FontWeight.Medium, maxLines = 1)
        Txt("·", P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground)
        Txt(categoryName(card.optString("category")), P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium, maxLines = 1)
    }
}

/** A picture of an item, or a shopping bag on a soft tint when it has none (or its picture has gone). */
@Composable
internal fun ItemPicture(src: String?, modifier: Modifier, iconSize: Dp = 26.dp) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val bmp by produceState<Bitmap?>(src?.let { repo.cachedPicture(it) }, src) { if (!src.isNullOrEmpty() && value == null) value = repo.picture(src, 900) }
    Box(modifier.background(c.foreground.copy(alpha = 0.05f)), contentAlignment = Alignment.Center) {
        val b = bmp
        if (b != null) Image(b.remembered(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        else Icon(Lucide.shoppingBag, c.mutedForeground, size = iconSize, stroke = 1.6f)
    }
}

internal fun priceWords(item: JSONObject): String =
    if (item.isNull("price") || !item.has("price")) t("info.business.item.noPrice") else formatPrice(item.optLong("price"), item.optString("currency"))

/** The catalogue as a grid of tiles, three across: the picture, the name and the price. */
@Composable
internal fun CatalogueGrid(items: List<JSONObject>, limit: Int? = null, onOpen: (JSONObject) -> Unit) {
    val c = P.colors
    val shown = if (limit != null) items.take(limit) else items
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        shown.chunked(3).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                row.forEach { item ->
                    Column(
                        Modifier.weight(1f).semantics { contentDescription = t("info.business.item.open", "name" to item.optString("name")) }.press(scaleTo = 0.96f) { onOpen(item) },
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        ItemPicture(item.optJSONArray("photos")?.optString(0), Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(16.dp)))
                        Column(Modifier.padding(horizontal = 2.dp)) {
                            Txt(item.optString("name"), P.type.caption.copy(fontSize = 13.sp, lineHeight = 16.sp), weight = FontWeight.Medium, maxLines = 1)
                            Txt(priceWords(item), P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 2.dp))
                        }
                    }
                }
                repeat(3 - row.size) { Box(Modifier.weight(1f)) }
            }
        }
    }
}

/** One item, opened: its photos (swipe between them), name, price, description and link, and Ask about this for a customer. */
internal fun itemSheet(item: JSONObject, onAsk: (() -> Unit)?) {
    Sheets.show(item.optString("name")) { close ->
        val c = P.colors
        val context = LocalContext.current
        val photos = item.optJSONArray("photos")?.let { a -> (0 until a.length()).map { a.optString(it) } } ?: emptyList()
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Box(Modifier.fillMaxWidth().aspectRatio(4f / 3f).clip(RoundedCornerShape(22.dp))) {
                if (photos.isEmpty()) ItemPicture(null, Modifier.fillMaxSize(), 40.dp)
                else {
                    val pager = rememberPagerState { photos.size }
                    HorizontalPager(pager, Modifier.fillMaxSize()) { i ->
                        ItemPicture(photos[i], Modifier.fillMaxSize().semantics { if (photos.size > 1) contentDescription = t("info.business.item.photo", "n" to i + 1, "count" to photos.size) }, 40.dp)
                    }
                    if (photos.size > 1) Row(Modifier.align(Alignment.BottomCenter).padding(bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        photos.indices.forEach { i -> Box(Modifier.size(6.dp).clip(CircleShape).background(Color.White.copy(alpha = if (i == pager.currentPage) 1f else 0.5f))) }
                    }
                }
            }
            Column(Modifier.padding(horizontal = 4.dp)) {
                Txt(priceWords(item), P.type.title.copy(fontSize = 20.sp, lineHeight = 24.sp, letterSpacing = (-0.2).sp, fontFeatureSettings = "tnum"), weight = FontWeight.Bold)
                item.optString("description").takeIf { it.isNotBlank() }?.let { Txt(it, P.type.body.copy(fontSize = 15.sp, lineHeight = 24.sp), color = c.foreground.copy(alpha = 0.9f), modifier = Modifier.padding(top = 8.dp)) }
            }
            val link = item.optString("link")
            if (link.isNotEmpty() || onAsk != null) Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                if (link.isNotEmpty()) Button(t("info.business.item.openLink"), Modifier.weight(1f).height(44.dp), ButtonKind.Glass, icon = Lucide.externalLink) {
                    runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(link)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
                }
                if (onAsk != null) Button(t("info.business.item.ask"), Modifier.weight(1f).height(44.dp), icon = Lucide.messageCircle) { close(); onAsk() }
            }
        }
    }
}

/** A business's catalogue, asked for by its owner's id (businessCatalogue), or null while it comes or when it can't. */
internal suspend fun loadCatalogue(ownerId: String): List<JSONObject>? {
    val res = ParleyApp.instance.repo.action("businessCatalogue", JSONArray().put(ownerId).toString()) ?: return null
    if (res.optBoolean("ok") != true) return null
    val a = res.optJSONArray("items") ?: return emptyList()
    return (0 until a.length()).mapNotNull { a.optJSONObject(it) }
}

/** business-view.tsx BusinessDetails: the profile on the contact info screen (or the owner's preview), with the catalogue. */
@Composable
internal fun BusinessDetails(userId: String, card: JSONObject, preview: Boolean, onAsk: ((JSONObject) -> Unit)? = null, inset: Boolean = true) {
    val c = P.colors
    val context = LocalContext.current
    var week by remember { mutableStateOf(false) }
    var tries by remember { mutableStateOf(0) }
    var now by remember { mutableStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) { while (true) { kotlinx.coroutines.delay(30_000); now = System.currentTimeMillis() } }
    val count = card.optInt("items")
    var failedLoad by remember { mutableStateOf(false) }
    val items by produceState<List<JSONObject>?>(null, userId, count, tries) {
        failedLoad = false
        value = if (count == 0) emptyList() else loadCatalogue(userId).also { if (it == null) failedLoad = true }
    }
    val line = hoursLine(card, now)
    val hours = card.optJSONObject("hours")
    val open = { uri: String -> runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(uri)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }; Unit }
    val side = if (inset) 16.dp else 0.dp
    app.parley.android.ui.components.Card(Modifier.padding(start = side, end = side, bottom = if (inset) 24.dp else 20.dp)) { Column {
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 14.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Box(Modifier.size(24.dp).padding(top = 2.dp), contentAlignment = Alignment.Center) { Icon(Lucide.store, c.foreground, size = 20.dp, stroke = 1.8f) }
            Column(Modifier.weight(1f)) {
                Txt(categoryName(card.optString("category")), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                card.optString("description").takeIf { it.isNotBlank() }?.let { Txt(it, P.type.body.copy(fontSize = 15.sp, lineHeight = 24.sp), modifier = Modifier.padding(top = 2.dp)) }
            }
        }
        if (hours != null) {
            Divider(start = 54.dp)
            val ink = when (line?.first) { "open" -> c.freshInk; "closed", "away" -> c.danger; else -> c.foreground }
            SettingRow(Lucide.clock, line?.second ?: t("info.business.hours"), sub = line?.third, chevron = false, last = !week && card.optString("address").isEmpty() && card.optString("website").isEmpty() && card.optString("email").isEmpty(),
                trailing = { Icon(Lucide.chevronDown, c.mutedForeground.copy(alpha = 0.7f), Modifier.rotate(if (week) 180f else 0f), size = 18.dp) }, titleColor = ink) { week = !week }
            AnimatedVisibility(week, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
                val today = zonedClock(hours.optString("tz"), now).first
                Column(Modifier.fillMaxWidth().padding(start = 54.dp, end = 16.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    weekOrder().forEach { d ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            val w = if (d == today) FontWeight.SemiBold else FontWeight.Normal
                            val col = if (d == today) c.foreground else c.foreground.copy(alpha = 0.85f)
                            Txt(weekdayName(d), P.type.body.copy(fontSize = 14.sp), color = col, weight = w)
                            Txt(dayHoursText(dayOf(hours, d)), P.type.body.copy(fontSize = 14.sp, fontFeatureSettings = "tnum"), color = col, weight = w)
                        }
                    }
                    val mine = ZoneId.systemDefault()
                    val theirs = runCatching { ZoneId.of(hours.optString("tz")) }.getOrNull()
                    if (theirs != null && theirs.rules.getOffset(Instant.ofEpochMilli(now)) != mine.rules.getOffset(Instant.ofEpochMilli(now))) {
                        Txt(t("info.business.theirTime", "city" to hours.optString("tz").substringAfterLast('/').replace('_', ' ')), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 4.dp))
                    }
                }
            }
        }
        val rest = listOfNotNull(
            card.optString("address").takeIf { it.isNotBlank() }?.let { Triple(Lucide.mapPin, it to t("info.business.address")) { open("https://www.google.com/maps/search/?api=1&query=${Uri.encode(it)}") } },
            card.optString("website").takeIf { it.isNotBlank() }?.let { w -> Triple(Lucide.globe, (runCatching { Uri.parse(w).host?.removePrefix("www.") }.getOrNull() ?: w) to t("info.business.website")) { open(w) } },
            card.optString("email").takeIf { it.isNotBlank() }?.let { e -> Triple(Lucide.mail, e to t("info.business.email")) { open("mailto:$e") } },
        )
        rest.forEachIndexed { i, (icon, words, run) ->
            Divider(start = 54.dp)
            SettingRow(icon, words.first, sub = words.second, chevron = false, last = i == rest.lastIndex, onClick = run)
        }
    } }
    if (count > 0) {
        Row(Modifier.fillMaxWidth().padding(start = side + 4.dp, end = side + 4.dp, bottom = 8.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Txt(t("info.business.catalogue"), P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
            val list = items
            if (list != null && list.size > 6) Txt(t("info.business.catalogueCount", "count" to list.size), P.type.footnote.copy(fontSize = 12.5.sp), weight = FontWeight.SemiBold,
                modifier = Modifier.press(scaleTo = 0.96f) { Sheets.show(t("info.business.catalogue")) { _ -> Box(Modifier.padding(start = 20.dp, end = 20.dp, bottom = 24.dp)) { CatalogueGrid(list) { itemSheet(it, if (preview) null else onAsk?.let { a -> { a(it) } }) } } } })
        }
        Box(Modifier.padding(start = side, end = side, bottom = if (inset) 24.dp else 0.dp).fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(12.dp)) {
            val list = items
            when {
                list == null && failedLoad -> Column(Modifier.fillMaxWidth().padding(vertical = 20.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Txt(t("info.business.catalogueFailed"), P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground)
                    Button(t("common.tryAgain"), kind = ButtonKind.Glass, small = true) { tries++ }
                }
                list == null -> app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Rows, 3)
                list.isEmpty() -> Txt(t("info.business.catalogueEmpty"), P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(vertical = 24.dp))
                else -> CatalogueGrid(list, 6) { itemSheet(it, if (preview) null else onAsk?.let { a -> { a(it) } }) }
            }
        }
    }
}
