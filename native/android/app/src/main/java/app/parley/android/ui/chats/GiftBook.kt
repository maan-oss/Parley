package app.parley.android.ui.chats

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
    private fun Act(icon: LineIcon, label: String, modifier: Modifier, enabled: Boolean = true, onClick: () -> Unit) {
        Column(modifier.heightIn(min = 72.dp).clip(RoundedCornerShape(22.dp)).background(Color.White.copy(alpha = if (enabled) 0.1f else 0.05f)).press(enabled = enabled, scaleTo = 0.96f, onClick = onClick).padding(horizontal = 6.dp, vertical = 10.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(5.dp, Alignment.CenterVertically)) {
            val ink = Color.White.copy(alpha = if (enabled) 1f else 0.4f)
            Icon(icon, ink, size = 20.dp, stroke = 1.9f)
            Txt(label, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 16.sp), color = ink, weight = FontWeight.SemiBold, align = TextAlign.Center, maxLines = 2)
        }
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
                RollText(giftPrice(big?.value?.sumOf { it.cents } ?: 0, big?.key ?: cur), P.type.largeTitle.copy(fontSize = 44.sp, lineHeight = 52.sp, letterSpacing = (-1.4).sp), Modifier.testTag("gift-total"), color = Color.White, weight = FontWeight.Bold)
                totals.drop(1).forEach { Txt(giftPrice(it.value.sumOf { g -> g.cents }, it.key), P.type.body.copy(fontSize = 17.sp), color = c.mutedForeground, weight = FontWeight.SemiBold) }
                val cash = big?.value?.filter { it.cash }?.sumOf { it.cents } ?: 0
                if (cash > 0 && big != null && big.value.any { !it.cash }) Txt(t("chats.plan.giftCashPart", "amount" to giftPrice(cash, big.key)), P.type.footnote.copy(fontSize = 14.sp), color = c.mutedForeground)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (to != null) Act(Lucide.qrCode, t("chats.plan.giftCard"), Modifier.weight(1f).testTag("gift-card")) { InviteSheets.show(t("chats.plan.giftCard")) { _ -> VenueCard(to, title, link) } }
                Act(Lucide.banknoteArrowUp, t("chats.plan.giftCash"), Modifier.weight(1f).testTag("gift-cash")) { adding = !adding }
                Act(Lucide.download, t("chats.plan.giftSave"), Modifier.weight(1f).testTag("gift-save"), enabled = seen.isNotEmpty()) { scope.launch { share(context, fileName(title) + ".csv", "text/csv", sheet(seen).toByteArray()) } }
            }
            Folds(adding) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    InviteField(name, { name = it }, t("chats.plan.giftName"), max = GIFT_NAME)
                    InviteField(amount, { v -> amount = v.filter { it.isDigit() || it == '.' || it == ',' } }, t("chats.plan.costAmount") + " (" + cur + ")", max = 12, number = true)
                    val cents = typedAmount(amount)?.let { Math.round(it * Math.pow(10.0, minorDigits(cur).toDouble())) }?.takeIf { it in 1..GIFT_CENTS_MAX } ?: 0
                    Box(Modifier.testTag("gift-cash-add")) { InviteButton(t("chats.plan.giftCash"), enabled = name.isNotBlank() && cents > 0 && !busy) {
                        busy = true
                        scope.launch { if (onAdd(giftJson(name, cents, cur, LetterArt.ready[0].second, cash = true))) { name = ""; amount = ""; adding = false } else Toasts.show(t("chats.plan.failed")); busy = false }
                    } }
                }
            }
            if (fresh.isNotEmpty()) Row(Modifier.fillMaxWidth().inviteGroup().press(scaleTo = 0.985f) { onOpen(fresh.first()) }.padding(horizontal = 14.dp, vertical = 11.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Letter(fresh.first().look, 62.dp, pose = remember(fresh.first().id) { LetterPose(turn = 1f) })
                Txt(t("chats.plan.giftToOpen", "count" to fresh.size), P.type.body.copy(fontSize = 16.sp), color = Color.White, weight = FontWeight.SemiBold)
            }
            if (list.isEmpty()) Txt(t("chats.plan.giftNone"), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(vertical = 20.dp))
            seen.forEach { g ->
                Row(Modifier.fillMaxWidth().inviteGroup().testTag("gift-row").press(enabled = !g.cash, scaleTo = 0.985f) { onOpen(g) }.padding(start = 14.dp, end = if (g.cash) 6.dp else 14.dp, top = 11.dp, bottom = 11.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    if (g.cash) Box(Modifier.size(62.dp, 41.dp), contentAlignment = Alignment.Center) { Icon(Lucide.banknoteArrowUp, c.mutedForeground, size = 24.dp, stroke = 1.7f) } else Letter(g.look, 62.dp)
                    Column(Modifier.weight(1f)) {
                        Txt(g.name, P.type.body.copy(fontSize = 16.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
                        Txt(g.words.ifEmpty { Fmt.date(g.at) }, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        if (g.cents > 0) Txt(g.price, P.type.body.copy(fontSize = 16.sp), color = Color.White, weight = FontWeight.SemiBold)
                        Row(Modifier.height(18.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (g.thanks.isNotEmpty()) Icon(Lucide.handHeart, Color.White.copy(alpha = 0.7f), size = 14.dp, stroke = 2f)
                            if (g.got || g.cash) Icon(Lucide.check, Color(0xFF7EE2A0), size = 15.dp, stroke = 2.6f)
                        }
                    }
                    if (g.cash) {
                        val sure = asked == g.id
                        Box(Modifier.height(40.dp).clip(CircleShape).background(if (sure) c.danger else Color.Transparent).semantics { contentDescription = t("common.delete") + ": " + g.name }.press(scaleTo = 0.92f) { if (sure) { asked = null; onRemove(g) } else asked = g.id }.padding(horizontal = 11.dp), contentAlignment = Alignment.Center) {
                            if (sure) Txt(t("common.delete"), P.type.footnote.copy(fontSize = 13.sp), color = Color.White, weight = FontWeight.SemiBold) else Icon(Lucide.trash2, c.mutedForeground, size = 17.dp, stroke = 1.9f)
                        }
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
        val img = androidx.compose.ui.graphics.ImageBitmap(w, h)
        val cream = Color(0xFFFFFAF0)
        val left = 130f; val top = 220f; val wide = w - 260f; val tall = h - 350f
        val shape = app.parley.android.ui.settings.qrShapeWhole(code)
        val q = 640f
        val most = wide - 150
        fun layout(text: String, size: Float, weight: Int, lines: Int): android.text.StaticLayout {
            val p = android.text.TextPaint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFF2C211B.toInt(); typeface = android.graphics.Typeface.create(android.graphics.Typeface.SANS_SERIF, weight, false); textSize = size }
            while (true) {
                val l = android.text.StaticLayout.Builder.obtain(text, 0, text.length, p, most.toInt()).setAlignment(android.text.Layout.Alignment.ALIGN_CENTER).setIncludePad(false).build()
                if (l.lineCount <= lines || p.textSize < 24f) return l
                p.textSize -= 3f
            }
        }
        val name = layout(title, 80f, 800, 2)
        val nameY = top + 172
        val qy = maxOf(nameY + name.height + 44, top + 350)
        androidx.compose.ui.graphics.drawscope.CanvasDrawScope().draw(androidx.compose.ui.unit.Density(1f), androidx.compose.ui.unit.LayoutDirection.Ltr, androidx.compose.ui.graphics.Canvas(img), Size(w.toFloat(), h.toFloat())) {
            drawRect(LetterArt.colour(look.paper))
            val tile = LetterArt.tile(look.pattern, look.print, 3.4f)
            if (tile != null) drawRect(tile)
            else {
                var x = -h.toFloat(); var i = 0
                while (x < w + h) { drawLine(if (i % 2 == 0) LetterArt.colour(look.print) else Color(0xFF2B4EC2), Offset(x, h.toFloat()), Offset(x + h, 0f), 46f); x += 130f; i++ }
                drawRect(LetterArt.colour(look.paper), Offset(52f, 52f), Size(w - 104f, h - 104f))
            }
            for (i in 1..9) drawRoundRect(Color(0xFF281408).copy(alpha = 0.035f), Offset(left - i * 4, top - i * 4 + 14), Size(wide + i * 8, tall + i * 8), CornerRadius(46f + i * 4))
            drawRoundRect(cream, Offset(left, top), Size(wide, tall), CornerRadius(46f))
            val s = 248f
            withTransform({ translate(w / 2f - s / 2, top + 14 - s / 2); rotate(-3.4f, Offset(s / 2, s / 2)) }) { stamp(LetterArt.picture("st-" + look.stamp), stampEdge(s), s) }
            if (shape != null) translate(w / 2f - q / 2, qy) { drawQr(shape, DESK_INK, q) }
        }
        val out = img.asAndroidBitmap()
        val g = android.graphics.Canvas(out)
        fun put(l: android.text.StaticLayout, y: Float, faint: Int = 255) { l.paint.alpha = faint; g.save(); g.translate((w - most) / 2, y); l.draw(g); g.restore() }
        put(name, nameY)
        val say = layout(scan, 44f, 700, 2)
        var y = qy + q + 44
        put(say, y); y += say.height + 14
        under.forEach { val l = layout(it, 34f, 500, 1); put(l, y, 180); y += l.height + 4 }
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
        LaunchedEffect(at, way) { card = withContext(Dispatchers.Default) { drawCard(LetterArt.ready[at].second, if (way == "upi" && upi != null) upi else link, title, scan, if (way == "upi") listOf(to.name, to.upi.orEmpty()).filter { it.isNotEmpty() } else emptyList()) } }
        suspend fun png() = withContext(Dispatchers.Default) { card?.let { b -> java.io.ByteArrayOutputStream().also { b.compress(Bitmap.CompressFormat.PNG, 100, it) }.toByteArray() } }
        Column(Modifier.fillMaxWidth().padding(top = 6.dp, bottom = 28.dp).testTag("gift-venue"), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (upi != null) Box(Modifier.padding(horizontal = 20.dp)) { app.parley.android.ui.components.Segmented(listOf("invite" to t("chats.plan.giftSend"), "upi" to "UPI"), way) { way = it } }
            Box(Modifier.width(290.dp).aspectRatio(1200f / 1700f).clip(RoundedCornerShape(14.dp)).background(Color.White.copy(alpha = 0.06f)).semantics { contentDescription = "$title. $scan" }) {
                card?.let { b -> Image(remember(b) { b.asImageBitmap() }, null, Modifier.fillMaxWidth().aspectRatio(1200f / 1700f), contentScale = ContentScale.Fit) }
            }
            Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                LetterArt.ready.forEachIndexed { i, (_, e) ->
                    Box(Modifier.size(48.dp).semantics { contentDescription = t("chats.plan.giftReady") + " " + Fmt.number(i + 1); selected = at == i }.press(scaleTo = 0.9f, haptic = true) { at = i }.then(if (at == i) Modifier.border(2.dp, Color.White, CircleShape) else Modifier).padding(5.dp).clip(CircleShape).drawBehind { drawRect(LetterArt.colour(e.paper)); LetterArt.tile(e.pattern, e.print, 0.6f * density)?.let { drawRect(it) } })
                }
            }
            Row(Modifier.padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f)) { GiftKey(t("common.share"), Lucide.share, Modifier.fillMaxWidth(), tall = 52.dp) { scope.launch { png()?.let { share(context, fileName(title) + ".png", "image/png", it) } } } }
                Box(Modifier.weight(1f)) { InviteButton(t("common.save")) { scope.launch { val ok = png()?.let { app.parley.android.ui.thread.savePicture(context, it) } == true; Toasts.show(t(if (ok) "chats.plan.saved" else "media.viewer.saveFailed")) } } }
            }
        }
    }
}
