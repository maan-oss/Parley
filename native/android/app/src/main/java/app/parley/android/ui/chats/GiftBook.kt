package app.parley.android.ui.chats

import app.parley.android.ui.components.glass
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.draw.drawBehind
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.horizontalScroll
import android.graphics.Bitmap
import android.graphics.Paint
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Folds
import app.parley.android.ui.components.RollText
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.drawQr
import app.parley.android.ui.settings.deviceCurrency
import app.parley.android.ui.settings.minorDigits
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

/** The book of who gave what, for the plan's maker alone (gift-book.tsx): the total, every envelope and cash gift, saved as a spreadsheet; and the card with a code for a table at the party, to send an envelope from. */
internal object GiftBook {
    fun show(to: GiftsTo?, title: String, link: String, onOpen: (GiftKept) -> Unit, onAdd: suspend (JSONObject) -> Boolean, onRemove: (GiftKept) -> Unit) {
        InviteSheets.show(t("chats.plan.giftBook")) { _ -> Book(to, title, link, onOpen, onAdd, onRemove) }
    }

    /** As a spreadsheet file (lib/plan-gifts.ts giftSheet): a cell a spreadsheet would run as a formula is kept as words. */
    internal fun sheet(list: List<GiftKept>): String {
        fun cell(s: String): String { val safe = if (s.isNotEmpty() && s[0] in "=+-@\t\r") "'$s" else s; return if (safe.any { it in "\",\n" }) "\"" + safe.replace("\"", "\"\"") + "\"" else safe }
        val heads = listOf(t("chats.plan.giftName"), t("chats.plan.costAmount"), t("chats.plan.currency"), t("chats.plan.giftGot"), t("chats.plan.giftNote"), t("chats.plan.giftAims"), t("thread.schedule.date"))
        val rows = list.map { g -> val d = minorDigits(g.cur); listOf(g.name, if (g.cents > 0) String.format(java.util.Locale.ROOT, "%.${d}f", g.cents / Math.pow(10.0, d.toDouble())) else "", if (g.cents > 0) g.cur else "", t(if (g.cash) "chats.plan.giftCashWord" else if (g.got) "chats.plan.giftGot" else if (g.cents > 0) "thread.info.sent" else "chats.plan.giftJustNote"), g.words, g.aim, Fmt.date(g.at)) }
        return "\uFEFF" + (listOf(heads) + rows).joinToString("\r\n") { r -> r.joinToString(",") { cell(it) } } + "\r\n"
    }

    @Composable
    private fun Act(icon: LineIcon, label: String, said: String, modifier: Modifier, enabled: Boolean = true, onClick: () -> Unit) {
        Row(modifier.height(48.dp).glass(P.colors, CircleShape).semantics(mergeDescendants = true) { contentDescription = said }.press(enabled = enabled, scaleTo = 0.96f, onClick = onClick).padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)) {
            val ink = P.colors.foreground.copy(alpha = if (enabled) 1f else 0.4f)
            Icon(icon, ink, size = 17.dp, stroke = 2f)
            Txt(label, P.type.subhead.copy(fontSize = 15.sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
        }
    }

    /** Whether it has come, in the ring that is ticked when an envelope is opened: empty until then. */
    @Composable
    private fun Got(on: Boolean) {
        val said = t("chats.plan.giftGot")
        if (on) Box(Modifier.size(19.dp).background(Color(0xFF7EE2A0), CircleShape).semantics { contentDescription = said }, contentAlignment = Alignment.Center) { Icon(Lucide.check, Color(0xFF10301F), size = 12.dp, stroke = 3.4f) }
        else Box(Modifier.size(19.dp).border(1.75.dp, P.colors.foreground.copy(alpha = 0.32f), CircleShape))
    }

    @Composable
    private fun Book(to: GiftsTo?, title: String, link: String, onOpen: (GiftKept) -> Unit, onAdd: suspend (JSONObject) -> Boolean, onRemove: (GiftKept) -> Unit) {
        val c = P.colors
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        val list = GiftStages.kept
        // Unopened ones stay a surprise: they are in neither the list nor the total until they are opened.
        val seen = list.filter { it.cash || it.opened }.sortedByDescending { it.at }
        val fresh = list.filter { !it.cash && !it.opened }
        val totals = seen.filter { it.cents > 0 }.groupBy { it.cur }.entries.sortedByDescending { it.value.size }
        val cur = to?.currency ?: deviceCurrency()
        var adding by remember { mutableStateOf(false) }
        var name by remember { mutableStateOf("") }
        var amount by remember { mutableStateOf("") }
        var busy by remember { mutableStateOf(false) }
        var asked by remember { mutableStateOf<String?>(null) }
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 28.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            if (totals.isNotEmpty() || to?.ways?.isNotEmpty() == true) Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                val big = totals.firstOrNull()
                val sum = giftPrice(big?.value?.sumOf { it.cents } ?: 0, big?.key ?: cur)
                RollText(sum, P.type.largeTitle.copy(fontSize = 44.sp * amountFit(sum, 12), lineHeight = 52.sp, letterSpacing = (-1.4).sp), Modifier.testTag("gift-total"), color = P.colors.foreground, weight = FontWeight.Bold)
                totals.drop(1).forEach { Txt(giftPrice(it.value.sumOf { g -> g.cents }, it.key), P.type.body.copy(fontSize = 17.sp), color = c.mutedForeground, weight = FontWeight.SemiBold) }
                val cash = big?.value?.filter { it.cash }?.sumOf { it.cents } ?: 0
                if (cash > 0 && big != null && big.value.any { !it.cash }) Txt(t("chats.plan.giftCashPart", "amount" to giftPrice(cash, big.key)), P.type.footnote.copy(fontSize = 14.sp), color = c.mutedForeground)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (to != null) Act(Lucide.qrCode, t("channels.info.qr"), t("chats.plan.giftCard"), Modifier.weight(1f).testTag("gift-card")) { InviteSheets.show(t("channels.info.qr")) { _ -> VenueCard(to, title, link) } }
                Act(Lucide.plus, t("chats.plan.giftCashWord"), t("chats.plan.giftCash"), Modifier.weight(1f).testTag("gift-cash")) { adding = !adding }
                Act(Lucide.download, t("common.save"), t("chats.plan.giftSave"), Modifier.weight(1f).testTag("gift-save"), enabled = seen.isNotEmpty()) { scope.launch { share(context, fileName(title) + ".csv", "text/csv", sheet(seen).toByteArray()) } }
            }
            Folds(adding) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    InviteField(name, { name = it }, t("chats.plan.giftName"), max = GIFT_NAME)
                    InviteField(amount, { v -> amount = v.filter { it.isDigit() || it == '.' || it == ',' } }, t("chats.plan.costAmount") + " (" + cur + ")", max = 18, number = true)
                    val cents = typedAmount(amount)?.let { Math.round(it * Math.pow(10.0, minorDigits(cur).toDouble())) }?.takeIf { it in 1..GIFT_CENTS_MAX } ?: 0
                    Box(Modifier.testTag("gift-cash-add")) { InviteButton(t("chats.plan.giftCash"), enabled = name.isNotBlank() && cents > 0 && !busy) {
                        busy = true
                        scope.launch { if (onAdd(giftJson(name, cents, cur, LetterArt.sets[0], cash = true))) { name = ""; amount = ""; adding = false } else Toasts.show(t("chats.plan.failed")); busy = false }
                    } }
                }
            }
            if (fresh.isNotEmpty()) Row(Modifier.fillMaxWidth().inviteGroup().press(scaleTo = 0.985f) { onOpen(fresh.first()) }.padding(horizontal = 14.dp, vertical = 11.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Letter(fresh.first().look, 62.dp, pose = remember(fresh.first().id) { LetterPose(turn = 1f) })
                Txt(t("chats.plan.giftToOpen", "count" to fresh.size), P.type.body.copy(fontSize = 16.sp), color = P.colors.foreground, weight = FontWeight.SemiBold)
            }
            if (list.isEmpty()) Txt(t("chats.plan.giftNone"), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(vertical = 20.dp))
            seen.forEach { g ->
                val sure = g.cash && asked == g.id
                val got = g.got || g.cash
                Row(Modifier.fillMaxWidth().inviteGroup().testTag("gift-row").press(scaleTo = 0.985f) { if (g.cash) asked = if (sure) null else g.id else onOpen(g) }.padding(horizontal = 14.dp, vertical = 11.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    if (g.cash) { val notes = remember { LetterArt.picture("cash") }; Box(Modifier.size(62.dp, 41.dp), contentAlignment = Alignment.Center) { if (notes != null) Image(notes, null, Modifier.requiredSize(66.dp, 35.dp), contentScale = ContentScale.Fit, filterQuality = androidx.compose.ui.graphics.FilterQuality.High) } } else Letter(g.look, 62.dp)
                    Column(Modifier.weight(1f)) {
                        Txt(g.name, P.type.body.copy(fontSize = 16.sp), color = P.colors.foreground, weight = FontWeight.SemiBold, maxLines = 1)
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (g.thanks.isNotEmpty()) Icon(Lucide.handHeart, c.mutedForeground, size = 14.dp, stroke = 2f)
                            Txt(g.words.ifEmpty { Fmt.date(g.at) }, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                        }
                    }
                    if (sure) Box(Modifier.height(40.dp).clip(CircleShape).background(c.danger).semantics { contentDescription = t("common.delete") + ": " + g.name }.press(scaleTo = 0.95f) { asked = null; onRemove(g) }.padding(horizontal = 16.dp), contentAlignment = Alignment.Center) { Txt(t("common.delete"), P.type.footnote.copy(fontSize = 14.sp), color = Color.White, weight = FontWeight.SemiBold) }
                    else if (g.cents > 0) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Txt(g.price, P.type.body.copy(fontSize = 16.sp * amountFit(g.price, 12), fontFeatureSettings = "tnum"), color = if (got) P.colors.foreground else c.mutedForeground, weight = FontWeight.SemiBold, maxLines = 1)
                        Got(got)
                    }
                }
            }
        }
    }

    private fun fileName(title: String) = title.replace(Regex("[^\\p{L}\\p{N} _-]+"), "").trim().take(60).ifEmpty { "Parley" }

    private suspend fun share(context: android.content.Context, name: String, mime: String, bytes: ByteArray) {
        val file = withContext(Dispatchers.IO) { runCatching { val dir = java.io.File(context.cacheDir, "docs/share").apply { mkdirs(); listFiles()?.forEach { it.delete() } }; java.io.File(dir, name).apply { writeBytes(bytes) } }.getOrNull() } ?: return
        val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", file)
        val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType(mime).putExtra(android.content.Intent.EXTRA_STREAM, uri).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
        runCatching { context.startActivity(android.content.Intent.createChooser(send, null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }

    // ----- The card for the venue -----

    /** The card, at the size of a printed one (1200 by 1700): the paper and print of an envelope, its stamp, and the code. The same picture is shown, saved and shared. */
    internal fun drawCard(look: LetterLook, code: String, title: String, scan: String, under: List<String>): Bitmap {
        val w = 1200; val h = 1700
        val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val g = android.graphics.Canvas(out)
        val fine = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
        // The paper stood on its end, larger than it is cut, so its own edges aren't seen.
        LetterArt.paint("front", look.paper, 1050)?.let { p -> g.save(); g.translate(w / 2f, h / 2f); g.rotate(90f); g.drawBitmap(p.asAndroidBitmap(), null, android.graphics.RectF(-h * 0.54f, -w * 0.54f, h * 0.54f, w * 0.54f), fine); g.restore() }
        val left = 120f; val top = 150f; val wide = w - 240f; val tall = h - 300f
        for (i in 1..12) g.drawRoundRect(android.graphics.RectF(left - i * 3 + 6, top - i * 3 + 18, left + wide + i * 3 + 6, top + tall + i * 3 + 18), i * 3f, i * 3f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0x0B140C04 })
        LetterArt.picture("card")?.let { g.drawBitmap(it.asAndroidBitmap(), null, android.graphics.RectF(left, top, left + wide, top + tall), fine) }
        LetterArt.picture("st-" + look.stamp)?.let { g.drawBitmap(it.asAndroidBitmap(), null, android.graphics.RectF(w / 2f - 118, top + 64, w / 2f + 118, top + 300), fine) }
        val most = wide - 150
        fun layout(text: String, size: Float, font: Int, lines: Int): android.text.StaticLayout {
            val p = android.text.TextPaint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFF2B2621.toInt(); typeface = runCatching { app.parley.android.ParleyApp.instance.resources.getFont(font) }.getOrNull(); textSize = size }
            while (true) {
                val l = android.text.StaticLayout.Builder.obtain(text, 0, text.length, p, most.toInt()).setAlignment(android.text.Layout.Alignment.ALIGN_CENTER).setIncludePad(false).build()
                if (l.lineCount <= lines || p.textSize < 26f) return l
                p.textSize -= 3f
            }
        }
        fun put(l: android.text.StaticLayout, y: Float) { g.save(); g.translate((w - most) / 2, y); l.draw(g); g.restore() }
        val name = layout(title, 104f, app.parley.android.R.font.invite_12, 2)
        put(name, top + 326)
        val q = 560f; val qy = maxOf(top + 326 + name.height + 40, top + 500)
        app.parley.android.ui.settings.qrShapeWhole(code)?.let { shape ->
            val img = androidx.compose.ui.graphics.ImageBitmap(q.toInt(), q.toInt())
            androidx.compose.ui.graphics.drawscope.CanvasDrawScope().draw(androidx.compose.ui.unit.Density(1f), androidx.compose.ui.unit.LayoutDirection.Ltr, androidx.compose.ui.graphics.Canvas(img), Size(q, q)) { drawQr(shape, if (LetterArt.light(look.paper) < 0.42f) LetterArt.colour(look.paper) else CARD_INK, q) }
            g.drawBitmap(img.asAndroidBitmap(), w / 2f - q / 2, qy, fine)
        }
        val say = layout(scan, 54f, app.parley.android.R.font.invite_13, 2)
        var y = qy + q + 46
        put(say, y); y += say.height + 10
        under.forEach { val l = layout(it, 38f, app.parley.android.R.font.invite_13, 1); l.paint.color = 0xFF6B6156.toInt(); put(l, y); y += l.height + 4 }
        return out
    }

    @Composable
    private fun VenueCard(to: GiftsTo, title: String, link: String) {
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        var at by remember { mutableIntStateOf(0) }
        var way by remember { mutableStateOf("invite") }
        val upi = to.code()
        val scan = t(if (way == "upi") "chats.plan.giftScan" else "chats.plan.giftScanInvite")
        var card by remember { mutableStateOf<Bitmap?>(null) }
        LaunchedEffect(at, way) { card = withContext(Dispatchers.Default) { drawCard(LetterArt.sets[at], if (way == "upi" && upi != null) upi else link, title, scan, if (way == "upi") listOf(to.name, to.upi.orEmpty()).filter { it.isNotEmpty() } else emptyList()) } }
        suspend fun png() = withContext(Dispatchers.Default) { card?.let { b -> java.io.ByteArrayOutputStream().also { b.compress(Bitmap.CompressFormat.PNG, 100, it) }.toByteArray() } }
        Column(Modifier.fillMaxWidth().padding(top = 6.dp, bottom = 28.dp).testTag("gift-venue"), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (upi != null) Box(Modifier.padding(horizontal = 20.dp)) { app.parley.android.ui.components.Segmented(listOf("invite" to t("chats.plan.giftSend"), "upi" to "UPI"), way) { way = it } }
            Box(Modifier.width(290.dp).aspectRatio(1200f / 1700f).clip(RoundedCornerShape(14.dp)).background(P.colors.foreground.copy(alpha = 0.06f)).semantics { contentDescription = "$title. $scan" }) {
                card?.let { b -> Image(remember(b) { b.asImageBitmap() }, null, Modifier.fillMaxWidth().aspectRatio(1200f / 1700f), contentScale = ContentScale.Fit) }
            }
            Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                LetterArt.sets.forEachIndexed { i, e ->
                    val img = rememberPaper("front", e.paper, 64.dp)
                    Box(Modifier.size(48.dp).semantics { contentDescription = t("chats.plan.giftPaper") + " " + Fmt.number(i + 1); selected = at == i }.press(scaleTo = 0.9f, haptic = true) { at = i }.then(if (at == i) Modifier.border(1.5.dp, P.colors.foreground, CircleShape) else Modifier).padding(5.dp).clip(CircleShape).drawBehind { drawRect(LetterArt.colour(e.paper)); whole(img, Size(size.height * 1.45f, size.height)) })
                }
            }
            Row(Modifier.padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f)) { GiftKey(t("common.share"), Lucide.share, Modifier.fillMaxWidth(), tall = 52.dp) { scope.launch { png()?.let { share(context, fileName(title) + ".png", "image/png", it) } } } }
                Box(Modifier.weight(1f)) { InviteButton(t("common.save")) { scope.launch { val ok = png()?.let { app.parley.android.ui.thread.savePicture(context, it) } == true; Toasts.show(t(if (ok) "chats.plan.saved" else "media.viewer.saveFailed")) } } }
            }
        }
    }
}
