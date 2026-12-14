package app.parley.android.ui.thread

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.settings.CatalogueGrid
import app.parley.android.ui.settings.ItemPicture
import app.parley.android.ui.settings.awayNow
import app.parley.android.ui.settings.categoryName
import app.parley.android.ui.settings.formatPrice
import app.parley.android.ui.settings.hoursLine
import app.parley.android.ui.settings.itemSheet
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// A chat with a business (business-view.tsx and composer.tsx): the greeting at the top of a new chat, the away note over the
// box, the item a customer is asking about (it goes with their next words), the items a business sends, and the business's
// quick replies ("/" at the start of the box). None of the business's own words are messages: they come from its profile.

/** The item a customer is asking about in each chat, waiting over the box until their words go with it. */
object BusinessAsk {
    val asks = mutableStateMapOf<String, JSONObject>()
}

/** A person's business card, or null. */
internal fun businessOf(userId: String?): JSONObject? {
    if (userId.isNullOrEmpty()) return null
    return runCatching { ParleyApp.instance.repo.engine.businessOf(userId).let { if (it == "null") null else JSONObject(it) } }.getOrNull()
}

/** lib/business.ts productCardOf: a catalogue item as a card for a message. */
internal fun productCardOf(item: JSONObject, seller: String): JSONObject = JSONObject()
    .put("id", item.optString("id")).put("seller", seller).put("name", item.optString("name"))
    .put("price", if (item.isNull("price") || !item.has("price")) JSONObject.NULL else item.optLong("price")).put("currency", item.optString("currency"))
    .apply {
        item.optString("description").takeIf { it.isNotEmpty() }?.let { put("description", it.take(280)) }
        (item.optJSONArray("photos")?.optString(0) ?: item.optString("photo")).takeIf { it.isNotEmpty() }?.let { put("photo", it) }
        item.optString("link").takeIf { it.isNotEmpty() }?.let { put("link", it) }
    }

/** lib/business.ts readProductCard: a card from a sealed message, checked before it is drawn. */
internal fun readProductCard(metaJson: String): JSONObject? {
    val p = runCatching { JSONObject(metaJson).optJSONObject("product") }.getOrNull() ?: return null
    if (p.optString("id").isEmpty() || p.optString("name").isEmpty() || p.optString("currency").isEmpty()) return null
    return p
}

private fun priceOf(card: JSONObject): String = if (card.isNull("price") || !card.has("price")) t("info.business.item.noPrice") else formatPrice(card.optLong("price"), card.optString("currency"))

/** Opens the chat with the item's seller with the item over the box: the chat there is, or a new one. */
internal fun askAbout(nav: Navigator, seller: String, item: JSONObject) {
    val repo = ParleyApp.instance.repo
    val card = productCardOf(item, seller)
    repo.scope.launch {
        val existing = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == seller }?.id
        val chatId = existing ?: runCatching { repo.engine.openDirect(seller) }.getOrNull()
        if (chatId == null) { Toasts.show(t("errors.network")); return@launch }
        BusinessAsk.asks[chatId] = card
        nav.toThread(chatId)
    }
}

/** The item being asked about, as the reply bar shows a message. It goes with the next words. */
@Composable
internal fun AskBar(chatId: String) {
    val c = P.colors
    val ask = BusinessAsk.asks[chatId]
    AnimatedVisibility(ask != null, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
        var last by remember { mutableStateOf(ask) }
        if (ask != null) last = ask
        val a = last ?: return@AnimatedVisibility
        val hue = app.parley.android.ParleyApp.instance.repo.person(a.optString("seller"))?.hue ?: 0
        Row(
            Modifier.padding(bottom = 8.dp).fillMaxWidth().glass(c, RoundedCornerShape(16.dp)).padding(start = 12.dp, end = 8.dp, top = 8.dp, bottom = 8.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            val (h1, h2) = app.parley.android.ui.theme.hueColors(hue)
            Box(Modifier.width(3.dp).height(40.dp).clip(CircleShape).background(androidx.compose.ui.graphics.Brush.verticalGradient(listOf(h1, h2))))
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Icon(Lucide.shoppingBag, c.foreground, size = 12.dp, stroke = 2f)
                    Txt(t("thread.business.asking"), P.type.caption.copy(fontSize = 12.5.sp), weight = FontWeight.SemiBold)
                }
                Txt("${a.optString("name")} · ${priceOf(a)}", P.type.caption.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, maxLines = 1)
            }
            a.optString("photo").takeIf { it.isNotEmpty() }?.let { ItemPicture(it, Modifier.size(40.dp).clip(RoundedCornerShape(9.dp)), 16.dp) }
            Box(Modifier.size(32.dp).clip(CircleShape).semantics { contentDescription = t("common.cancel") }.press(scaleTo = 0.92f) { BusinessAsk.asks.remove(chatId) }, contentAlignment = Alignment.Center) {
                Icon(Lucide.x, c.mutedForeground, size = 16.dp)
            }
        }
    }
}

/** lib/business.ts quickMatches: "/" at the start of the box, and what follows it, against each reply's shortcut. */
internal fun quickMatches(text: String): List<JSONObject> {
    val m = Regex("^/([\\p{L}\\p{M}\\p{N}_-]*)$").find(text) ?: return emptyList()
    val q = m.groupValues[1].lowercase()
    val all = ParleyApp.instance.repo.settings.value.optJSONArray("quickReplies") ?: return emptyList()
    return (0 until all.length()).mapNotNull { all.optJSONObject(it) }.filter { it.optString("shortcut").lowercase().startsWith(q) }.take(30)
}

/** A business's quick replies over the box, as the @ list is: each one's shortcut and its words. Picking one puts its words in. */
@Composable
internal fun QuickList(options: List<JSONObject>, onPick: (JSONObject) -> Unit, onManage: () -> Unit) {
    val c = P.colors
    Column(Modifier.padding(bottom = 8.dp).fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(c.surface).padding(bottom = 4.dp)) {
        Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 8.dp, top = 8.dp, bottom = 2.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Lucide.zap, c.mutedForeground, size = 12.dp, stroke = 2f)
            Txt(t("thread.business.quick.list"), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp).weight(1f))
            Box(Modifier.clip(CircleShape).press(scaleTo = 0.96f, onClick = onManage).padding(horizontal = 8.dp, vertical = 4.dp)) {
                Txt(t("thread.business.quick.manage"), P.type.caption.copy(fontSize = 12.sp), weight = FontWeight.SemiBold)
            }
        }
        Column(Modifier.heightIn(max = 268.dp).verticalScroll(rememberScrollState()).padding(horizontal = 6.dp)) {
            options.forEach { r ->
                Column(Modifier.fillMaxWidth().heightIn(min = 44.dp).clip(RoundedCornerShape(16.dp)).press(scaleTo = 0.99f) { onPick(r) }.padding(horizontal = 12.dp, vertical = 8.dp), verticalArrangement = Arrangement.Center) {
                    Txt("/" + r.optString("shortcut"), P.type.body.copy(fontSize = 13.5.sp, lineHeight = 16.sp, fontFamily = FontFamily.Monospace), weight = FontWeight.SemiBold)
                    Txt(r.optString("text"), P.type.caption.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 2, modifier = Modifier.padding(top = 2.dp))
                }
            }
        }
    }
}

/** The greeting, as a card at the top of a new chat with a business, made here from its public profile; nothing is sent. */
@Composable
internal fun GreetingCard(name: String, hue: Int, photo: String, card: JSONObject) {
    val c = P.colors
    val greeting = card.optString("greeting")
    if (greeting.isEmpty()) return
    Column(Modifier.padding(bottom = 12.dp).widthIn(max = 360.dp).fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(c.surface).padding(16.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Avatar(name, hue, photo, 34.dp)
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Txt(name, P.type.bodyMedium.copy(fontSize = 14.5.sp, lineHeight = 18.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                    BusinessMark(13.dp)
                }
                Txt(categoryName(card.optString("category")), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground, maxLines = 1)
            }
        }
        Txt(greeting, P.type.body.copy(fontSize = 15.sp, lineHeight = 24.sp), modifier = Modifier.padding(top = 12.dp))
    }
}

/** The Business mark: a small shop front beside a business's name. */
@Composable
internal fun BusinessMark(size: Dp = 14.dp) {
    Box(Modifier.semantics { contentDescription = t("info.business.markLabel") }) { Icon(Lucide.store, P.colors.mutedForeground, size = size, stroke = 1.9f) }
}

/** Away notes hidden in this visit, by chat: Hide puts one away until the app is opened again or the business's state changes. */
private val hiddenAway = mutableStateMapOf<String, String>()

/** The away note over the box, while the business is closed by its hours or has turned on Away now. */
@Composable
internal fun AwayBar(chatId: String, partnerName: String, card: JSONObject?) {
    val c = P.colors
    var now by remember { mutableStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) { while (true) { delay(30_000); now = System.currentTimeMillis() } }
    val showing = card != null && awayNow(card, now)
    val sign = card?.let { "${it.optString("away")}|${it.optBoolean("awayNow")}|$showing" } ?: ""
    val hidden = hiddenAway[chatId] == sign
    AnimatedVisibility(showing && !hidden, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
        val k = card ?: return@AnimatedVisibility
        val line = hoursLine(k, now)
        Row(
            Modifier.padding(bottom = 8.dp).fillMaxWidth().glass(c, RoundedCornerShape(16.dp)).padding(start = 12.dp, end = 8.dp, top = 10.dp, bottom = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(Modifier.padding(top = 2.dp).size(32.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(Lucide.moonStar, c.foreground, size = 16.dp, stroke = 1.9f) }
            Column(Modifier.weight(1f).padding(vertical = 2.dp)) {
                Txt(t("thread.business.awayTitle", "name" to partnerName.split(" ").first()), P.type.caption.copy(fontSize = 13.sp), weight = FontWeight.SemiBold, maxLines = 1)
                Txt(k.optString("away"), P.type.body.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = c.foreground.copy(alpha = 0.85f), maxLines = 3, modifier = Modifier.padding(top = 2.dp))
                if (line?.first == "closed" && line.third != null) Txt(line.third!!, P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 4.dp))
            }
            Box(Modifier.size(32.dp).clip(CircleShape).semantics { contentDescription = t("thread.business.awayHide") }.press(scaleTo = 0.92f) { hiddenAway[chatId] = sign }, contentAlignment = Alignment.Center) {
                Icon(Lucide.x, c.mutedForeground, size = 16.dp)
            }
        }
    }
}

/** messages.tsx ProductMessage: a catalogue item a business sent: its picture, name, price and a line of its description. */
@Composable
internal fun ProductBlock(m: uniffi.parley_core.MessageRow, fg: Color, meta: Color, time: String, ticks: String?, onAsk: (JSONObject) -> Unit) {
    val card = remember(m.metaJson) { readProductCard(m.metaJson) }
    if (card == null) {
        Column(Modifier.padding(start = 12.dp, end = 12.dp, top = 8.dp, bottom = 6.dp)) {
            Row(Modifier.padding(vertical = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Lucide.shoppingBag, fg.copy(alpha = 0.75f), size = 16.dp)
                Txt(t("thread.preview.product"), P.type.body.copy(fontSize = 14.sp), color = fg.copy(alpha = 0.75f))
            }
            Box(Modifier.align(Alignment.End)) { MetaRow(time, meta, ticks, m.edited) }
        }
        return
    }
    val shown = { itemSheet(JSONObject(card.toString()).put("photos", JSONArray().apply { card.optString("photo").takeIf { it.isNotEmpty() }?.let { put(it) } }), if (m.mine) null else ({ onAsk(card) })) }
    Column(Modifier.width(264.dp)) {
        Column(Modifier.padding(3.dp).fillMaxWidth().clip(RoundedCornerShape(15.dp)).background(fg.copy(alpha = if (m.mine) 0.08f else 0.045f)).press(scaleTo = 0.99f, onClick = shown)) {
            card.optString("photo").takeIf { it.isNotEmpty() }?.let { ItemPicture(it, Modifier.fillMaxWidth().aspectRatio(4f / 3f), 34.dp) }
            Row(Modifier.padding(start = 12.dp, end = 12.dp, top = 10.dp, bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                if (card.optString("photo").isEmpty()) ItemPicture(null, Modifier.size(48.dp).clip(RoundedCornerShape(12.dp)), 20.dp)
                Column(Modifier.weight(1f)) {
                    Txt(card.optString("name"), P.type.body.copy(fontSize = 15.sp, lineHeight = 19.sp), color = fg, weight = FontWeight.SemiBold, maxLines = 2)
                    Txt(priceOf(card), P.type.body.copy(fontSize = 14.sp, fontFeatureSettings = "tnum"), color = fg.copy(alpha = 0.9f), weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 2.dp))
                    card.optString("description").takeIf { it.isNotEmpty() }?.let { Txt(it, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = fg.copy(alpha = 0.75f), maxLines = 2, modifier = Modifier.padding(top = 4.dp)) }
                }
            }
        }
        Box(Modifier.fillMaxWidth().padding(start = 8.dp, end = 8.dp, top = 2.dp, bottom = 6.dp), contentAlignment = Alignment.CenterEnd) { MetaRow(time, meta, ticks, m.edited) }
        Box(Modifier.fillMaxWidth().height(1.dp).background(fg.copy(alpha = 0.12f)))
        Row(Modifier.fillMaxWidth().height(44.dp)) {
            Box(Modifier.weight(1f).fillMaxWidth().height(44.dp).press(scaleTo = 0.98f, onClick = shown), contentAlignment = Alignment.Center) {
                Txt(t("thread.business.product.view"), P.type.body.copy(fontSize = 14.sp), color = fg, weight = FontWeight.SemiBold)
            }
            if (!m.mine) {
                Box(Modifier.width(1.dp).height(44.dp).background(fg.copy(alpha = 0.12f)))
                Row(Modifier.weight(1f).height(44.dp).press(scaleTo = 0.98f) { onAsk(card) }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center) {
                    Icon(Lucide.messageCircle, fg, size = 16.dp, stroke = 1.9f)
                    Txt(t("info.business.item.ask"), P.type.body.copy(fontSize = 14.sp), color = fg, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp))
                }
            }
        }
    }
}

/** A customer's words about a catalogue item carry the item, shown over them as a reply's quote is. */
@Composable
internal fun AskedQuote(card: JSONObject, fg: Color) {
    Row(
        Modifier.padding(bottom = 6.dp).fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(fg.copy(alpha = 0.07f)).padding(start = 8.dp, end = 6.dp, top = 6.dp, bottom = 6.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Box(Modifier.width(3.dp).height(34.dp).clip(CircleShape).background(fg.copy(alpha = 0.5f)))
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                Icon(Lucide.shoppingBag, fg, size = 12.dp, stroke = 2f)
                Txt(card.optString("name"), P.type.caption.copy(fontSize = 12.5.sp), color = fg, weight = FontWeight.SemiBold, maxLines = 1)
            }
            Txt(priceOf(card), P.type.caption.copy(fontSize = 12.5.sp, fontFeatureSettings = "tnum"), color = fg.copy(alpha = 0.75f), maxLines = 1)
        }
        card.optString("photo").takeIf { it.isNotEmpty() }?.let { ItemPicture(it, Modifier.size(36.dp).clip(RoundedCornerShape(8.dp)), 14.dp) }
    }
}

/** composer.tsx's Catalogue (from the + menu): the business's own items; one picked goes into the chat as a card. */
internal fun sendItemSheet(nav: Navigator, chatId: String, replyTo: String?) {
    Sheets.show(t("thread.business.sendTitle")) { close ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val res by produceState<JSONObject?>(null) { value = repo.action("myBusiness", "[]") ?: JSONObject().put("ok", false) }
        Box(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp)) {
            val r = res
            when {
                r == null -> Box(Modifier.fillMaxWidth().height(160.dp), contentAlignment = Alignment.Center) { Spinner(c.mutedForeground) }
                !r.optBoolean("ok") -> Txt(t("thread.business.sendFailed"), P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(vertical = 32.dp))
                (r.optJSONArray("items")?.length() ?: 0) == 0 -> Column(Modifier.fillMaxWidth().padding(vertical = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Txt(t("thread.business.sendEmpty"), P.type.body.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 300.dp))
                    Button(t("thread.business.sendOpen"), kind = ButtonKind.Glass, small = true) { close(); nav.push(Route.Business) }
                }
                else -> {
                    val items = r.optJSONArray("items")!!.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } }
                    val me = repo.me.value?.id ?: ""
                    CatalogueGrid(items) { item ->
                        close()
                        runCatching { repo.engine.sendKind(chatId, "product", "", JSONObject().put("product", productCardOf(item, me)).toString(), replyTo) }
                            .onFailure { Toasts.show(t("errors.network")) }
                    }
                }
            }
        }
    }
}
