package app.parley.android.ui.chats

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

/** The book of who gave what, for the plan's maker alone (gift-book.tsx): the total, every envelope and cash gift, saved as a spreadsheet; and the card with their UPI code for a table at the venue. */
internal object GiftBook {
    fun show(to: GiftsTo?, title: String, onOpen: (GiftKept) -> Unit, onAdd: suspend (JSONObject) -> Boolean, onRemove: (GiftKept) -> Unit) {
        InviteSheets.show(t("chats.plan.giftBook")) { _ -> Book(to, title, onOpen, onAdd, onRemove) }
    }

    /** As a spreadsheet file (lib/plan-gifts.ts giftSheet): a cell a spreadsheet would run as a formula is kept as words. */
    internal fun sheet(list: List<GiftKept>): String {
        fun cell(s: String): String { val safe = if (s.isNotEmpty() && s[0] in "=+-@\t\r") "'$s" else s; return if (safe.any { it in "\",\n" }) "\"" + safe.replace("\"", "\"\"") + "\"" else safe }
        val heads = listOf(t("chats.plan.giftName"), t("chats.plan.costAmount"), t("chats.plan.currency"), t("chats.plan.giftGot"), t("chats.plan.giftWish"), t("thread.schedule.date"))
        val rows = list.map { g -> val d = minorDigits(g.cur); listOf(g.name, String.format(java.util.Locale.ROOT, "%.${d}f", g.cents / Math.pow(10.0, d.toDouble())), g.cur, t(if (g.cash) "chats.plan.giftCashWord" else if (g.got) "chats.plan.giftGot" else "thread.info.sent"), g.words, Fmt.date(g.at)) }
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
    private fun Book(to: GiftsTo?, title: String, onOpen: (GiftKept) -> Unit, onAdd: suspend (JSONObject) -> Boolean, onRemove: (GiftKept) -> Unit) {
        val c = P.colors
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        val list = GiftStages.kept
        // Unopened ones stay a surprise: they are in neither the list nor the total until they are opened.
        val seen = list.filter { it.cash || it.opened }.sortedByDescending { it.at }
        val fresh = list.filter { !it.cash && !it.opened }
        val totals = seen.groupBy { it.cur }.entries.sortedByDescending { it.value.size }
        val cur = if (to?.upi?.isNotEmpty() == true) "INR" else deviceCurrency()
        var adding by remember { mutableStateOf(false) }
        var name by remember { mutableStateOf("") }
        var amount by remember { mutableStateOf("") }
        var busy by remember { mutableStateOf(false) }
        var asked by remember { mutableStateOf<String?>(null) }
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 28.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                val big = totals.firstOrNull()
                RollText(giftPrice(big?.value?.sumOf { it.cents } ?: 0, big?.key ?: cur), P.type.largeTitle.copy(fontSize = 44.sp, lineHeight = 52.sp, letterSpacing = (-1.4).sp), Modifier.testTag("gift-total"), color = Color.White, weight = FontWeight.Bold)
                totals.drop(1).forEach { Txt(giftPrice(it.value.sumOf { g -> g.cents }, it.key), P.type.body.copy(fontSize = 17.sp), color = c.mutedForeground, weight = FontWeight.SemiBold) }
                val cash = big?.value?.filter { it.cash }?.sumOf { it.cents } ?: 0
                if (cash > 0 && big != null && big.value.any { !it.cash }) Txt(t("chats.plan.giftCashPart", "amount" to giftPrice(cash, big.key)), P.type.footnote.copy(fontSize = 14.sp), color = c.mutedForeground)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (to != null && to.upi.isNotEmpty()) Act(Lucide.qrCode, t("chats.plan.giftCard"), Modifier.weight(1f).testTag("gift-card")) { InviteSheets.show(t("chats.plan.giftCard")) { _ -> VenueCard(to, title) } }
                Act(Lucide.banknoteUp, t("chats.plan.giftCash"), Modifier.weight(1f).testTag("gift-cash")) { adding = !adding }
                Act(Lucide.download, t("chats.plan.giftSave"), Modifier.weight(1f).testTag("gift-save"), enabled = seen.isNotEmpty()) { scope.launch { share(context, fileName(title) + ".csv", "text/csv", sheet(seen).toByteArray()) } }
            }
            Folds(adding) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    InviteField(name, { name = it }, t("chats.plan.giftName"), max = GIFT_NAME)
                    InviteField(amount, { v -> amount = v.filter { it.isDigit() || it == '.' || it == ',' } }, t("chats.plan.costAmount") + " (" + cur + ")", max = 12, number = true)
                    val cents = typedAmount(amount)?.let { Math.round(it * Math.pow(10.0, minorDigits(cur).toDouble())) }?.takeIf { it in 1..GIFT_CENTS_MAX } ?: 0
                    Box(Modifier.testTag("gift-cash-add")) { InviteButton(t("chats.plan.giftCash"), enabled = name.isNotBlank() && cents > 0 && !busy) {
                        busy = true
                        scope.launch { if (onAdd(giftJson(name, cents, cur, 0, "", cash = true))) { name = ""; amount = ""; adding = false } else Toasts.show(t("chats.plan.failed")); busy = false }
                    } }
                }
            }
            if (fresh.isNotEmpty()) Row(Modifier.fillMaxWidth().inviteGroup().press(scaleTo = 0.985f) { onOpen(fresh.first()) }.padding(horizontal = 14.dp, vertical = 11.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Envelope(fresh.first().env, 56.dp, pose = remember(fresh.first().id) { EnvelopePose(turn = 1f) })
                Txt(t("chats.plan.giftToOpen", "count" to fresh.size), P.type.body.copy(fontSize = 16.sp), color = Color.White, weight = FontWeight.SemiBold)
            }
            if (list.isEmpty()) Txt(t("chats.plan.giftNone"), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(vertical = 20.dp))
            seen.forEach { g ->
                Row(Modifier.fillMaxWidth().inviteGroup().testTag("gift-row").press(enabled = !g.cash, scaleTo = 0.985f) { onOpen(g) }.padding(start = 14.dp, end = if (g.cash) 6.dp else 14.dp, top = 11.dp, bottom = 11.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    if (g.cash) Box(Modifier.size(56.dp, 38.dp), contentAlignment = Alignment.Center) { Icon(Lucide.banknoteUp, c.mutedForeground, size = 24.dp, stroke = 1.7f) } else Envelope(g.env, 56.dp)
                    Column(Modifier.weight(1f)) {
                        Txt(g.name, P.type.body.copy(fontSize = 16.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
                        Txt(g.words.ifEmpty { Fmt.date(g.at) }, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Txt(g.price, P.type.body.copy(fontSize = 16.sp), color = Color.White, weight = FontWeight.SemiBold)
                        Row(Modifier.height(18.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (g.thanks.isNotEmpty()) Icon(Lucide.handHeart, Color(0xFFFFD98A), size = 14.dp, stroke = 2f)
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

    /** The card, at the size of a printed one (1200 by 1700): the envelope's paper stood upright, a cream plate, and the code. The same picture is shown, saved and shared. */
    internal fun drawCard(env: Int, to: GiftsTo, title: String): Bitmap {
        val w = 1200; val h = 1700
        val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val g = android.graphics.Canvas(out)
        val soft = Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)
        g.drawColor(android.graphics.Color.argb(255, 165, 18, 18))
        InviteArt.open("env-" + ENVELOPES[env].id)?.let { b -> g.save(); g.translate(w / 2f, h / 2f); g.rotate(90f); g.drawBitmap(b, null, android.graphics.RectF(-h / 2f, -w / 2f, h / 2f, w / 2f), soft); g.restore() }
        val plate = android.graphics.RectF(150f, 190f, w - 150f, h - 190f)
        g.drawRoundRect(plate, 54f, 54f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFFFCF6E9.toInt(); setShadowLayer(50f, 0f, 18f, 0x66000000) })
        g.drawRoundRect(android.graphics.RectF(plate).apply { inset(24f, 24f) }, 36f, 36f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFFC79A45.toInt(); style = Paint.Style.STROKE; strokeWidth = 4f })
        InviteArt.open("coin")?.let { g.drawBitmap(it, null, android.graphics.RectF(w / 2f - 105, 85f, w / 2f + 105, 295f), soft) }
        val most = plate.width() - 150
        fun words(text: String, size: Float, face: android.graphics.Typeface, y: Float, lines: Int = 1, faint: Int = 255): Float {
            val p = android.text.TextPaint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFF4A2410.toInt(); alpha = faint; typeface = face; textSize = size }
            var l: android.text.StaticLayout
            while (true) {
                l = android.text.StaticLayout.Builder.obtain(text, 0, text.length, p, most.toInt()).setAlignment(android.text.Layout.Alignment.ALIGN_CENTER).setIncludePad(false).build()
                if (l.lineCount <= lines || p.textSize < 24f) break
                p.textSize -= 3f
            }
            g.save(); g.translate((w - most) / 2, y); l.draw(g); g.restore()
            return y + l.height
        }
        val bold = android.graphics.Typeface.create(android.graphics.Typeface.SERIF, android.graphics.Typeface.BOLD)
        val plain = android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.NORMAL)
        var y = words(title, 76f, bold, plate.top + 128, 2)
        y = words(t("chats.plan.giftTitle"), 44f, plain, y + 18)
        val q = 580f
        val top = maxOf(y + 44, plate.top + 390)
        g.drawRoundRect(android.graphics.RectF(w / 2f - q / 2 - 34, top, w / 2f + q / 2 + 34, top + q + 68), 44f, 44f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.WHITE })
        app.parley.android.ui.settings.qrShapeWhole(to.code())?.let { s ->
            val img = androidx.compose.ui.graphics.ImageBitmap(q.toInt(), q.toInt())
            androidx.compose.ui.graphics.drawscope.CanvasDrawScope().draw(androidx.compose.ui.unit.Density(1f), androidx.compose.ui.unit.LayoutDirection.Ltr, androidx.compose.ui.graphics.Canvas(img), androidx.compose.ui.geometry.Size(q, q)) { drawQr(s, Color(0xFF1F1712), q) }
            g.drawBitmap(img.asAndroidBitmap(), w / 2f - q / 2, top + 34, soft)
        }
        y = words(t("chats.plan.giftScan"), 40f, android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.BOLD), top + q + 90)
        if (to.name.isNotEmpty()) y = words(to.name, 34f, plain, y + 12, faint = 190)
        words(to.upi, 34f, plain, y + 4, faint = 190)
        return out
    }

    @Composable
    private fun VenueCard(to: GiftsTo, title: String) {
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        var env by remember { mutableIntStateOf(0) }
        var card by remember { mutableStateOf<Bitmap?>(null) }
        LaunchedEffect(env) { card = withContext(Dispatchers.Default) { drawCard(env, to, title) } }
        suspend fun png() = withContext(Dispatchers.Default) { card?.let { b -> java.io.ByteArrayOutputStream().also { b.compress(Bitmap.CompressFormat.PNG, 100, it) }.toByteArray() } }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 6.dp, bottom = 28.dp).testTag("gift-venue"), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Box(Modifier.width(290.dp).aspectRatio(1200f / 1700f).clip(RoundedCornerShape(14.dp)).background(Color.White.copy(alpha = 0.06f)).semantics { contentDescription = title + ". " + t("chats.plan.giftScan") + ": " + to.upi }) {
                card?.let { b -> Image(remember(b) { b.asImageBitmap() }, null, Modifier.fillMaxWidth().aspectRatio(1200f / 1700f), contentScale = ContentScale.Fit) }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                ENVELOPES.forEachIndexed { i, e ->
                    val img = remember(e.id) { InviteArt.open("env-" + e.id)?.asImageBitmap() }
                    Box(Modifier.size(44.dp).then(if (env == i) Modifier.border(2.dp, Color.White, CircleShape) else Modifier).padding(4.dp).clip(CircleShape).background(e.colour).semantics { contentDescription = t("chats.plan.giftEnvelope") + " " + Fmt.number(i + 1); selected = env == i }.press(scaleTo = 0.9f, haptic = true) { env = i }) {
                        if (img != null) Image(img, null, Modifier.size(36.dp), contentScale = ContentScale.Crop)
                    }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f)) { GiftKey(t("common.share"), Lucide.share, Modifier.fillMaxWidth(), tall = 52.dp) { scope.launch { png()?.let { share(context, fileName(title) + ".png", "image/png", it) } } } }
                Box(Modifier.weight(1f)) { InviteButton(t("common.save")) { scope.launch { val ok = png()?.let { app.parley.android.ui.thread.savePicture(context, it) } == true; Toasts.show(t(if (ok) "chats.plan.saved" else "media.viewer.saveFailed")) } } }
            }
        }
    }
}
