package app.parley.android.ui.settings

import app.parley.android.ui.components.clearGlass
import androidx.compose.ui.zIndex
import app.parley.android.ui.remembered
import android.content.Context
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import app.parley.android.ui.components.softShadow
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.ImportReader
import app.parley.android.data.t
import app.parley.android.ui.components.Art
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.EmptyState
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.Skeleton
import app.parley.android.ui.components.SkeletonKind
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.menuDrawer
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.BubbleFace
import app.parley.android.ui.thread.Wallpapers
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/**
 * Imported chats (components/parley/imports.tsx and import-chats.tsx): chats brought in from WhatsApp, Telegram, Messenger,
 * Instagram or iMessage, read on this phone (data/ImportReader.kt), kept and sealed to the account's other devices by the
 * engine (imports.rs). A chat brought in on the website shows here too, and one brought in here shows there.
 */
object Imported {
    var list by mutableStateOf<List<JSONObject>?>(null)
    val SOURCE = mapOf("whatsapp" to "WhatsApp", "telegram" to "Telegram", "messenger" to "Messenger", "instagram" to "Instagram", "imessage" to "iMessage", "parley" to t("settings.plus.iconDefault"))
    val ORDER = listOf("whatsapp", "telegram", "messenger", "instagram", "imessage")

    suspend fun refresh() {
        val engine = ParleyApp.instance.repo.engine
        list = withContext(Dispatchers.IO) {
            runCatching { JSONArray(engine.importsList()).let { a -> List(a.length()) { a.getJSONObject(it) } } }.getOrDefault(emptyList())
        }
    }
}

/** lib/hues.ts hueFor: a stable colour for a name. */
fun hueForName(name: String): Int {
    val hues = intArrayOf(24, 200, 330, 150, 280, 15, 230, 60, 120, 300, 170)
    var h = 0L
    var i = 0
    while (i < name.length) {
        val cp = name.codePointAt(i)
        h = (h * 31 + name[i].code) and 0xFFFFFFFFL
        i += Character.charCount(cp)
    }
    return hues[(h % hues.size).toInt()]
}

/** useChatImport: one file at a time, from reading it to every chat in it stored and on its way to the other devices. */
object ImportFlow {
    var phase by mutableStateOf("idle")
    var source by mutableStateOf<String?>(null)
    var problem by mutableStateOf<String?>(null)
    var done by mutableStateOf(0)
    var total by mutableStateOf(0)
    var result by mutableStateOf<ImportReader.Result?>(null)
    /** A file another app shared to Parley (WhatsApp's Export chat, say), waiting for the Imports page to take it. */
    val shared = MutableStateFlow<Uri?>(null)
    private var plan: ImportReader.Plan? = null
    private val stored = HashSet<Int>()
    private val scope = MainScope()
    @Volatile private var running = false

    fun pick(context: Context, uri: Uri, from: String?) {
        if (running) return
        running = true
        val app = context.applicationContext
        source = from
        phase = "reading"
        problem = null
        result = null
        scope.launch {
            plan?.close()
            plan = null
            stored.clear()
            val name = ParleyApp.instance.repo.me.value?.name.orEmpty()
            val next = try {
                withContext(Dispatchers.IO) { ImportReader.plan(app, uri, name) }.also { if (it.chats.isEmpty()) { it.close(); throw ImportReader.NotAnExport() } }
            } catch (e: ImportReader.NotAnExport) {
                problem = "notExport"; phase = "idle"; running = false; return@launch
            } catch (e: Exception) {
                problem = "read"; phase = "idle"; running = false; return@launch
            }
            plan = next
            if (source == null) source = next.chats.first().source
            store()
        }
    }

    private suspend fun store() {
        val p = plan ?: run { running = false; return }
        phase = "saving"
        done = 0
        total = 0
        try {
            result = withContext(Dispatchers.IO) { ImportReader.save(p, stored) { d, n -> done = d; total = n } }
            phase = "done"
            p.close()
            plan = null
            Imported.refresh()
            scope.launch {
                runCatching { withContext(Dispatchers.IO) { ParleyApp.instance.repo.engine.importsSync() } }
                Imported.refresh()
            }
        } catch (e: Exception) {
            problem = "read"
            phase = "failed"
        } finally {
            running = false
        }
    }

    fun retry() {
        if (running || plan == null) return
        running = true
        scope.launch { store() }
    }

    fun reset() {
        if (running) return
        plan?.close()
        plan = null
        stored.clear()
        problem = null
        result = null
        source = null
        phase = "idle"
    }
}

// ----- the sources' marks (source-marks.tsx, Simple Icons, CC0) -----

private val MARKS = mapOf(
    "whatsapp" to "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z",
    "telegram" to "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
    // iMessage: Apple's mark, as the website's source-marks.tsx draws it.
    "imessage" to "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701",
    // A guest chat kept on making an account (the website's guest-keep.ts): Parley's own bubble.
    "parley" to "M12 2C6.48 2 2 5.94 2 10.8c0 2.6 1.28 4.94 3.3 6.55L4.4 21.5c-.1.5.42.88.86.62l4.3-2.42c.79.16 1.6.24 2.44.24 5.52 0 10-3.94 10-8.8S17.52 2 12 2Z",
    "messenger" to "M12 0C5.24 0 0 4.952 0 11.64c0 3.499 1.434 6.521 3.769 8.61a.96.96 0 0 1 .323.683l.065 2.135a.96.96 0 0 0 1.347.85l2.381-1.053a.96.96 0 0 1 .641-.046A13 13 0 0 0 12 23.28c6.76 0 12-4.952 12-11.64S18.76 0 12 0m6.806 7.44c.522-.03.971.567.63 1.094l-4.178 6.457a.707.707 0 0 1-.977.208l-3.87-2.504a.44.44 0 0 0-.49.007l-4.363 3.01c-.637.438-1.415-.317-.995-.966l4.179-6.457a.706.706 0 0 1 .977-.21l3.87 2.505c.15.097.344.094.491-.007l4.362-3.008a.7.7 0 0 1 .364-.13",
)

private val TILES = mapOf(
    "whatsapp" to (Color(0xFF2FD46F) to Color(0xFF12824A)),
    "telegram" to (Color(0xFF4FC3F2) to Color(0xFF1B74B6)),
    "messenger" to (Color(0xFF4FA8FF) to Color(0xFF7A3CFF)),
    "instagram" to (Color(0xFFFA7E1E) to Color(0xFF962FBF)),
    "imessage" to (Color(0xFF4A4E57) to Color(0xFF0C0D10)),
    "parley" to (Color(0xFF3A3835) to Color(0xFF141311)),
)

/** A source's mark: its logo in its tile, which enters with a small turn and settles (import-chats.tsx SourceMark). */
@Composable
fun SourceMark(source: String, size: Dp = 56.dp, pulse: Boolean = false) {
    val reduce = LocalReduceMotion.current
    val (a, b) = TILES[source] ?: (Color.Gray to Color.DarkGray)
    val corner = if (size <= 36.dp) 11.dp else 20.dp
    val brush = if (source == "instagram") Brush.linearGradient(listOf(Color(0xFFFEDA75), Color(0xFFFA7E1E), Color(0xFFD62976), Color(0xFF962FBF), Color(0xFF4F5BD5)), Offset(0f, Float.POSITIVE_INFINITY), Offset(Float.POSITIVE_INFINITY, 0f))
    else Brush.linearGradient(listOf(a, b), Offset(0f, 0f), Offset(Float.POSITIVE_INFINITY, Float.POSITIVE_INFINITY))
    val enter = remember { Animatable(if (reduce) 1f else 0f) }
    LaunchedEffect(Unit) { if (!reduce) enter.animateTo(1f, spring(dampingRatio = 0.55f, stiffness = 420f)) }
    Box(contentAlignment = Alignment.Center) {
        if (pulse && !reduce) {
            val wave = rememberInfiniteTransition(label = "pulse")
            val k by wave.animateFloat(0f, 1f, infiniteRepeatable(tween(1600, easing = FastOutSlowInEasing), RepeatMode.Restart), label = "k")
            Box(Modifier.size(size).graphicsLayer { scaleX = 1f + 0.22f * k; scaleY = 1f + 0.22f * k; alpha = 0.45f * (1f - k) }.clip(RoundedCornerShape(corner)).background(brush))
        }
        Box(
            Modifier.size(size).graphicsLayer {
                val s = 0.5f + 0.5f * enter.value
                scaleX = s; scaleY = s; rotationZ = -10f * (1f - enter.value)
            }.clip(RoundedCornerShape(corner)).background(brush)
                .background(Brush.verticalGradient(0f to Color.White.copy(alpha = 0.18f), 0.06f to Color.Transparent)),
            contentAlignment = Alignment.Center,
        ) { SourceGlyph(source, size * 0.5f) }
    }
}

@Composable
private fun SourceGlyph(source: String, size: Dp) {
    val mark = MARKS[source]
    if (mark != null) {
        val path = remember(source) { PathParser().parsePathString(mark).toPath().apply { fillType = PathFillType.EvenOdd } }
        androidx.compose.foundation.Canvas(Modifier.size(size)) {
            scale(this.size.width / 24f, pivot = Offset.Zero) { drawPath(path, Color.White) }
        }
    } else if (source == "instagram") {
        // The camera outline: a rounded square, its lens and the dot.
        androidx.compose.foundation.Canvas(Modifier.size(size)) {
            val w = this.size.width
            val stroke = androidx.compose.ui.graphics.drawscope.Stroke(width = w * 0.095f)
            drawRoundRect(Color.White, topLeft = Offset(w * 0.06f, w * 0.06f), size = androidx.compose.ui.geometry.Size(w * 0.88f, w * 0.88f), cornerRadius = androidx.compose.ui.geometry.CornerRadius(w * 0.26f), style = stroke)
            drawCircle(Color.White, radius = w * 0.2f, center = Offset(w / 2, w / 2), style = stroke)
            drawCircle(Color.White, radius = w * 0.06f, center = Offset(w * 0.74f, w * 0.26f))
        }
    } else {
        // iMessage: a speech bubble.
        androidx.compose.foundation.Canvas(Modifier.size(size)) {
            val w = this.size.width
            drawOval(Color.White, topLeft = Offset(0f, w * 0.06f), size = androidx.compose.ui.geometry.Size(w, w * 0.78f))
            val tail = androidx.compose.ui.graphics.Path().apply { moveTo(w * 0.2f, w * 0.62f); quadraticTo(w * 0.18f, w * 0.88f, w * 0.04f, w * 0.96f); quadraticTo(w * 0.36f, w * 0.94f, w * 0.48f, w * 0.78f); close() }
            drawPath(tail, Color.White)
        }
    }
}

// ----- the page -----

@Composable
fun ImportsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val context = LocalContext.current
    val tick by repo.importsTick.collectAsStateWithLifecycle()
    LaunchedEffect(tick) { Imported.refresh() }
    // Chats brought in on the account's other devices come down when the page opens.
    LaunchedEffect(Unit) {
        runCatching { withContext(Dispatchers.IO) { repo.engine.importsSync() } }
        Imported.refresh()
    }
    // A file shared to Parley comes straight in, all of its chats; a contacts file goes to the contacts panel.
    val incoming by ImportFlow.shared.collectAsStateWithLifecycle()
    var sharedContacts by remember { mutableStateOf<Uri?>(null) }
    LaunchedEffect(incoming) {
        val uri = incoming ?: return@LaunchedEffect
        ImportFlow.shared.value = null
        if (ImportReader.nameOf(context, uri).lowercase().endsWith(".vcf")) sharedContacts = uri else ImportFlow.pick(context, uri, null)
    }
    SettingsPage(nav, t("settings.import.title")) {
        val list = Imported.list
        when {
            list == null -> Box(Modifier.padding(horizontal = 16.dp).padding(bottom = 16.dp)) { Skeleton(SkeletonKind.Rows, 4) }
            list.isEmpty() -> EmptyState(Art.Imports, t("settings.import.empty.title"), null, compact = true)
            else -> {
                if (list.any { it.optBoolean("pending") }) {
                    Txt(t("settings.import.syncing"), P.type.footnote.copy(fontSize = 13.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 12.dp))
                }
                Group { list.forEachIndexed { i, c -> ImportedRow(c, last = i == list.lastIndex) { nav.push(Route.ImportedChat(c.optString("id"))) } } }
            }
        }
        Column(Modifier.padding(horizontal = 16.dp)) {
            GroupTitleInline(t("settings.import.row.title"))
            ImportPanel()
            Spacer(Modifier.height(28.dp))
            ContactsFilePanel(nav, sharedContacts) { sharedContacts = null }
        }
    }
}

@Composable
private fun GroupTitleInline(text: String) {
    Txt(text, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 16.dp, bottom = 8.dp))
}

/** A chat in the list, as a chat row: its initials, its name with where it came from, its last line and when that was. */
@Composable
private fun ImportedRow(chat: JSONObject, last: Boolean, onOpen: () -> Unit) {
    val c = P.colors
    val title = chat.optString("title")
    val me = chat.optString("me")
    val senders = chat.optJSONArray("senders")?.length() ?: 0
    val l = chat.optJSONObject("last")
    val from = l?.optString("from").orEmpty()
    val who = if (l != null && senders > 1 && from.isNotEmpty()) (if (me.isNotEmpty() && from == me) t("common.you") else from.split(Regex("\\s+")).first()) else ""
    val line = if (l != null) (if (who.isNotEmpty()) "$who: ${l.optString("text")}" else l.optString("text")) else ""
    val rule = c.foreground.copy(alpha = 0.07f)
    Row(
        Modifier.fillMaxWidth()
            .then(if (last) Modifier else Modifier.drawBehindRule(rule, 78.dp))
            .press(scaleTo = 0.985f, onClick = onOpen).padding(horizontal = 16.dp, vertical = 11.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Avatar(title, hueForName(title), "", 48.dp)
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                // Where it came from sits by the name, so the last line has the row's whole width.
                Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Txt(title, P.type.bodyMedium.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                    Box(Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)).padding(horizontal = 6.dp, vertical = 1.dp)) {
                        Txt(Imported.SOURCE[chat.optString("source")].orEmpty(), P.type.caption.copy(fontSize = 11.sp, lineHeight = 15.sp), color = c.foreground.copy(alpha = 0.6f), weight = FontWeight.SemiBold, maxLines = 1)
                    }
                }
                Txt(Fmt.listTime(chat.optLong("lastAt")), P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground, maxLines = 1)
            }
            Txt(line.ifEmpty { t("settings.import.count", "count" to chat.optInt("messageCount")) }, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 19.sp), color = c.mutedForeground, maxLines = 2, modifier = Modifier.padding(top = 2.dp))
        }
    }
}

private fun Modifier.drawBehindRule(color: Color, start: Dp): Modifier =
    this.drawBehind { drawLine(color, Offset(start.toPx(), size.height - 0.5.dp.toPx()), Offset(size.width, size.height - 0.5.dp.toPx()), 1.dp.toPx()) }

/** ImportPanel: a tile for each app, then each step as it happens, reading, storing, done. */
@Composable
private fun ImportPanel() {
    val c = P.colors
    val context = LocalContext.current
    val reduce = LocalReduceMotion.current
    var picked by remember { mutableStateOf<String?>(null) }
    val chooser = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri -> if (uri != null) ImportFlow.pick(context, uri, picked) }
    val open = { which: String? -> picked = which; runCatching { chooser.launch(arrayOf("*/*")) } }
    val phase = ImportFlow.phase
    val from = ImportFlow.source ?: picked
    AnimatedContent(
        if (phase == "reading" || phase == "saving") "work" else phase,
        transitionSpec = { (fadeIn(tween(220, delayMillis = 60)) togetherWith fadeOut(tween(120))) },
        label = "import",
    ) { step ->
        Column {
            when (step) {
                "idle" -> {
                    val tiles = Imported.ORDER
                    tiles.chunked(2).forEachIndexed { row, pair ->
                        Row(Modifier.fillMaxWidth().padding(bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            pair.forEachIndexed { k, which ->
                                val i = row * 2 + k
                                val wide = pair.size == 1
                                SourceTile(which, wide, i, reduce, Modifier.weight(1f)) { open(which) }
                            }
                        }
                    }
                    HowToExport(always = false)
                    ImportFlow.problem?.let { ProblemLine(t(if (it == "notExport") "settings.import.error.notExport" else "settings.import.error.read")) }
                }
                "work" -> Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        if (from != null) SourceMark(from, pulse = true) else Box(Modifier.size(56.dp), contentAlignment = Alignment.Center) { Spinner(c.mutedForeground, 24.dp) }
                        Column(Modifier.weight(1f)) {
                            Txt(
                                if (ImportFlow.phase == "reading") t("settings.import.reading") else t("settings.import.saving", "done" to Fmt.number(ImportFlow.done), "total" to Fmt.number(ImportFlow.total)),
                                P.type.bodyMedium.copy(fontSize = 15.sp), weight = FontWeight.SemiBold,
                            )
                            if (from != null) Txt(Imported.SOURCE[from].orEmpty(), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
                        }
                    }
                    val pct = if (ImportFlow.phase == "reading") 0.35f else if (ImportFlow.total > 0) (ImportFlow.done.toFloat() / ImportFlow.total).coerceIn(0f, 1f) else 0f
                    val shown by animateFloatAsState(pct, spring(dampingRatio = 0.85f, stiffness = 180f), label = "bar")
                    Box(Modifier.fillMaxWidth().height(6.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.08f))) {
                        Box(Modifier.fillMaxWidth(shown).height(6.dp).metal(c, CircleShape, lifted = false))
                    }
                }
                "done" -> {
                    val r = ImportFlow.result
                    Row(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(20.dp), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        val pop = remember { Animatable(if (reduce) 1f else 0.3f) }
                        LaunchedEffect(Unit) { if (!reduce) pop.animateTo(1f, spring(dampingRatio = 0.5f, stiffness = 500f)) }
                        Box(Modifier.size(48.dp).graphicsLayer { scaleX = pop.value; scaleY = pop.value; alpha = pop.value.coerceIn(0f, 1f) }.metal(c, CircleShape, lifted = false), contentAlignment = Alignment.Center) {
                            Icon(Lucide.check, c.metalText, size = 21.dp, stroke = 2.4f)
                        }
                        Column(Modifier.weight(1f)) {
                            Txt(t("settings.import.done.title"), P.type.bodyMedium.copy(fontSize = 15.sp), weight = FontWeight.SemiBold)
                            if (r != null) {
                                Txt(listOfNotNull(t("settings.import.count", "count" to r.messages), if (r.media > 0) t("settings.import.files", "count" to r.media) else null).joinToString(" · "), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 8.dp))
                                if (r.missing > 0) Txt(t("settings.import.missing", "count" to r.missing), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 6.dp))
                            }
                        }
                    }
                    Box(Modifier.padding(top = 12.dp)) { Button(t("settings.import.another"), kind = ButtonKind.Ghost, small = true) { ImportFlow.reset() } }
                }
                "failed" -> Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    ProblemLine(t("settings.import.error.read"))
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(t("settings.import.another"), Modifier.weight(1f), kind = ButtonKind.Glass) { ImportFlow.reset(); open(from) }
                        Button(t("common.tryAgain"), Modifier.weight(1f)) { ImportFlow.retry() }
                    }
                    Button(t("common.cancel"), kind = ButtonKind.Ghost, small = true) { ImportFlow.reset() }
                }
            }
        }
    }
}

@Composable
private fun SourceTile(which: String, wide: Boolean, index: Int, reduce: Boolean, modifier: Modifier, onClick: () -> Unit) {
    val c = P.colors
    val enter = remember { Animatable(if (reduce) 1f else 0f) }
    LaunchedEffect(Unit) { if (!reduce) { delay(80L + index * 70L); enter.animateTo(1f, spring(dampingRatio = 0.8f, stiffness = 380f)) } }
    val shape = RoundedCornerShape(22.dp)
    val body: @Composable () -> Unit = {
        SourceMark(which)
        Column {
            Txt(Imported.SOURCE[which].orEmpty(), P.type.bodyMedium.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
            Txt(t("settings.import.source.$which"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
        }
    }
    val m = modifier.graphicsLayer {
        alpha = enter.value
        translationY = (1f - enter.value) * 14.dp.toPx()
        val s = 0.96f + 0.04f * enter.value
        scaleX = s; scaleY = s
    }.glass(c, shape).press(scaleTo = 0.97f, onClick = onClick).semantics { contentDescription = "${Imported.SOURCE[which]}. ${t("settings.import.source.$which")}" }.padding(16.dp)
    if (wide) Row(m, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) { body() }
    else Column(m.heightIn(min = 148.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) { body() }
}

@Composable
private fun ProblemLine(text: String) {
    Row(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Icon(Lucide.circleAlert, P.colors.danger, Modifier.padding(top = 2.dp), size = 14.dp)
        Txt(text, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = P.colors.danger)
    }
}

/** How to get each app's export, under a line that opens it in place. */
@Composable
private fun HowToExport(always: Boolean) {
    val c = P.colors
    var open by remember { mutableStateOf(always) }
    val turn by animateFloatAsState(if (open) 180f else 0f, spring(dampingRatio = 0.8f, stiffness = 500f), label = "turn")
    Column(Modifier.padding(top = 6.dp)) {
        Row(
            Modifier.clip(CircleShape).clickable(interactionSource = null, indication = null) { open = !open }.padding(vertical = 6.dp, horizontal = 4.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Txt(t("settings.import.how.title"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.Medium)
            Icon(Lucide.chevronDown, c.mutedForeground, Modifier.graphicsLayer { rotationZ = turn }, size = 15.dp, stroke = 2f)
        }
        AnimatedVisibility(open, enter = expandVertically(spring(dampingRatio = 0.9f, stiffness = 380f)) + fadeIn(), exit = shrinkVertically(tween(220)) + fadeOut(tween(160))) {
            Column(Modifier.padding(top = 10.dp).fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                Imported.ORDER.forEachIndexed { i, which ->
                    Row(
                        Modifier.fillMaxWidth().then(if (i == Imported.ORDER.lastIndex) Modifier else Modifier.drawBehindRule(c.foreground.copy(alpha = 0.07f), 66.dp)).padding(horizontal = 16.dp, vertical = 14.dp),
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        SourceMark(which, 36.dp)
                        Column(Modifier.weight(1f)) {
                            Txt(Imported.SOURCE[which].orEmpty(), P.type.bodyMedium.copy(fontSize = 14.5.sp), weight = FontWeight.SemiBold)
                            Txt(t("settings.import.how.$which"), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 20.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
                        }
                    }
                }
            }
        }
    }
}

// ----- contacts from a file (contacts-file.tsx, lib/import/vcard.ts) -----

private data class VCardEntry(val name: String, val phones: List<String>)

private fun parseVCard(source: String): List<VCardEntry> {
    val lines = ArrayList<String>()
    for (line in source.replace("\r\n", "\n").replace('\r', '\n').split('\n')) {
        if ((line.startsWith(" ") || line.startsWith("\t")) && lines.isNotEmpty()) lines[lines.lastIndex] = lines.last() + line.substring(1) else lines += line
    }
    val out = ArrayList<VCardEntry>()
    var card: HashMap<String, String>? = null
    var phones = ArrayList<String>()
    val value = { l: String -> l.indexOf(':').let { if (it < 0) "" else l.substring(it + 1).trim() } }
    for (line in lines) {
        val key = line.split(':', ';').first().uppercase()
        val vcard = Regex(":\\s*VCARD\\s*$", RegexOption.IGNORE_CASE).containsMatchIn(line)
        if (key == "BEGIN" && vcard) { card = HashMap(); phones = ArrayList() }
        else if (key == "END" && card != null && vcard) {
            val fn = card["FN"]
            val name = if (!fn.isNullOrEmpty()) fn else (card["N"] ?: "").split(';').let { p -> listOf(p.getOrElse(1) { "" }, p.getOrElse(0) { "" }) }.map { it.trim() }.filter { it.isNotEmpty() }.joinToString(" ")
            val unique = phones.filter { it.isNotEmpty() }.distinct()
            if (name.isNotEmpty() || unique.isNotEmpty()) out += VCardEntry(name.ifEmpty { unique[0] }, unique)
            card = null
        } else if (card != null) {
            if (key == "TEL") phones += value(line).replace(Regex("^tel:", RegexOption.IGNORE_CASE), "")
            else if (key == "FN" || key == "N") card[key] = value(line).replace(";", if (key == "N") ";" else " ").trim()
        }
    }
    return out
}

@Composable
private fun ContactsFilePanel(nav: Navigator, incoming: Uri?, onRead: () -> Unit) {
    val c = P.colors
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var cards by remember { mutableStateOf<List<VCardEntry>?>(null) }
    var found by remember { mutableStateOf<List<JSONObject>?>(null) }
    var busy by remember { mutableStateOf(false) }
    var problem by remember { mutableStateOf(false) }
    val read = { uri: Uri ->
        scope.launch {
            val parsed = withContext(Dispatchers.IO) { runCatching { context.contentResolver.openInputStream(uri)?.bufferedReader()?.use { parseVCard(it.readText()) } }.getOrNull().orEmpty() }
            found = null
            if (parsed.none { it.phones.isNotEmpty() }) { cards = null; problem = true } else { problem = false; cards = parsed }
        }
    }
    LaunchedEffect(incoming) { if (incoming != null) { read(incoming); onRead() } }
    val chooser = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri -> if (uri != null) read(uri) }
    val withNumbers = cards?.filter { it.phones.isNotEmpty() }.orEmpty()
    Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Txt(t("settings.import.contacts.title"), P.type.bodyMedium.copy(fontSize = 15.sp), weight = FontWeight.SemiBold)
        val list = found
        when {
            list != null -> if (list.isEmpty()) Txt(t("chats.new.importNone"), P.type.subhead.copy(fontSize = 14.sp), color = c.mutedForeground)
            else Column {
                list.forEachIndexed { i, p ->
                    Row(
                        Modifier.fillMaxWidth().press(scaleTo = 0.985f) {
                            if (busy) return@press
                            busy = true
                            scope.launch {
                                try { nav.toThread(repo.engine.openDirect(p.optString("id"))) } catch (e: Exception) { Toasts.show(t("errors.network")) }
                                busy = false
                            }
                        }.padding(vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Avatar(p.optString("name"), p.optInt("hue"), p.optString("photo"), 40.dp)
                        Column(Modifier.weight(1f)) {
                            Txt(p.optString("name"), P.type.bodyMedium.copy(fontSize = 15.sp), maxLines = 1)
                            Txt("@" + p.optString("handle"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                        }
                        Icon(Lucide.messageCircle, c.mutedForeground, size = 18.dp)
                    }
                }
            }
            cards != null -> {
                Txt(t("settings.import.contacts.count", "count" to withNumbers.size), P.type.subhead.copy(fontSize = 14.sp), color = c.mutedForeground)
                Button(t("settings.import.contacts.find"), Modifier.fillMaxWidth(), busy = busy, icon = Lucide.users) {
                    busy = true
                    scope.launch {
                        try {
                            val region = java.util.Locale.getDefault().country.ifEmpty { null }
                            val res = JSONObject(repo.engine.callAction("findByNumbers", JSONArray().put(JSONArray(withNumbers.flatMap { it.phones })).put(region ?: JSONObject.NULL).toString()))
                            if (res.has("people")) {
                                val a = res.getJSONArray("people")
                                found = List(a.length()) { a.getJSONObject(it) }
                            } else Toasts.show(failText(res))
                        } catch (e: Exception) {
                            Toasts.show(t("errors.network"))
                        }
                        busy = false
                    }
                }
            }
            else -> Button(t("settings.import.contacts.choose"), Modifier.fillMaxWidth(), kind = ButtonKind.Glass, icon = Lucide.contact) { runCatching { chooser.launch(arrayOf("text/vcard", "text/x-vcard", "text/directory", "*/*")) } }
        }
        if (problem) ProblemLine(t("settings.import.contacts.error"))
    }
}

// ----- one imported chat -----

@Composable
fun ImportedChatScreen(nav: Navigator, id: String) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val tick by repo.importsTick.collectAsStateWithLifecycle()
    // undefined while reading (Unit), null when this device has no such chat.
    val opened by produceState<Any?>(Unit, id, tick) {
        value = withContext(Dispatchers.IO) { repo.engine.importsChat(id).takeIf { it.isNotEmpty() }?.let { JSONObject(it) } }
    }
    // Files that came from another device are fetched while the chat is open.
    LaunchedEffect(id) { withContext(Dispatchers.IO) { runCatching { repo.engine.importsFetch(id) } } }
    val data = opened as? JSONObject
    val chat = data?.optJSONObject("chat")
    val messages = remember(data) { data?.optJSONArray("messages")?.let { a -> List(a.length()) { a.getJSONObject(it) } }.orEmpty() }
    val themeSettings by repo.settings.collectAsStateWithLifecycle()
    val wallId = Wallpapers.chatWallpaper(null, themeSettings)

    Column(Modifier.fillMaxSize().background(c.background)) {
        // The header: back, the chat's picture and name, where it came from and how long it is, and its menu.
        // The same bar as a chat's own (ThreadScreen ThreadHeader): the card colour with its soft shadow, 62 high, the chevron
        // at 29, the picture at 38 and the name at 15.5 with its line under it, so an imported chat reads as a chat.
        Box(
            Modifier.fillMaxWidth().zIndex(1f)
                .softShadow(androidx.compose.ui.graphics.RectangleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 2.dp, color = androidx.compose.ui.graphics.Color.Black.copy(alpha = 0.05f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
                .softShadow(androidx.compose.ui.graphics.RectangleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 50.dp, spread = (-28).dp, color = c.glassShadow, offset = androidx.compose.ui.unit.DpOffset(0.dp, 24.dp)))
                .background(c.card)
                .statusBarsPadding(),
        ) {
        Row(Modifier.fillMaxWidth().height(62.dp).padding(start = 2.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(40.dp).semantics { contentDescription = t("common.back") }.press { nav.pop() }, contentAlignment = Alignment.Center) {
                Icon(Lucide.chevronLeft, c.foreground, size = 29.dp, stroke = 2.1f)
            }
            if (chat != null) { Avatar(chat.optString("title"), hueForName(chat.optString("title")), "", 38.dp); Spacer(Modifier.width(10.dp)) }
            Column(Modifier.weight(1f)) {
                Txt(chat?.optString("title") ?: t("settings.import.title"), P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 19.4.sp, letterSpacing = (-0.155).sp), maxLines = 1)
                if (chat != null) Txt(listOf(Imported.SOURCE[chat.optString("source")].orEmpty(), t("settings.import.count", "count" to chat.optInt("messageCount"))).joinToString(" · "), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 1.dp))
            }
            if (chat != null) Box(
                Modifier.size(40.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)).semantics { contentDescription = t("common.more") }
                    .press(scaleTo = 0.9f) {
                        val hasMedia = messages.any { it.has("mediaKey") || it.has("vault") }
                        menuDrawer(
                            chat.optString("title"),
                            listOfNotNull(
                                if (hasMedia) MenuItem("media", t("settings.import.media.clear"), Lucide.imageOff) {
                                    Confirm.show(t("settings.import.media.clearTitle"), t("settings.import.media.clearText"), t("settings.import.media.clearConfirm"), danger = true) {
                                        scope.launch(Dispatchers.IO) { repo.engine.importsClearMedia(id) }
                                    }
                                } else null,
                                MenuItem("remove", t("settings.import.remove"), Lucide.trash, danger = true) {
                                    Confirm.show(t("settings.import.remove.title"), t("settings.import.remove.text"), t("settings.import.remove.confirm"), danger = true) {
                                        scope.launch {
                                            withContext(Dispatchers.IO) { repo.engine.importsRemove(id) }
                                            Imported.refresh()
                                            nav.pop()
                                        }
                                    }
                                },
                            ),
                        )
                    },
                contentAlignment = Alignment.Center,
            ) { Icon(Lucide.ellipsis, c.foreground, size = 20.dp, stroke = 2f) }
        }
        }
        Box(Modifier.weight(1f).fillMaxWidth()) {
            Wallpapers.Layer(wallId)
            when {
                opened == Unit -> {
                    var slow by remember { mutableStateOf(false) }
                    LaunchedEffect(Unit) { delay(300); slow = true }
                    if (slow) Skeleton(SkeletonKind.Bubbles)
                }
                chat == null -> EmptyState(Art.Imports, t("settings.import.empty.title"), null, Modifier.fillMaxSize())
                else -> ImportedLines(chat, messages)
            }
        }
        if (chat != null) ContinueBar(nav, chat)
        if (chat != null) GroupMoveBar(nav, chat)
    }
}

private const val RUN_MS = 6 * 60_000L

private fun sameRun(a: JSONObject?, b: JSONObject): Boolean =
    a != null && a.optString("kind") != "system" && b.optString("kind") != "system" && a.optString("from") == b.optString("from") && Math.abs(b.optLong("at") - a.optLong("at")) < RUN_MS

private sealed interface Line {
    data class Day(val at: Long) : Line
    data class Msg(val m: JSONObject, val prev: JSONObject?, val next: JSONObject?) : Line
}

private fun dayKey(at: Long): Long = java.util.Calendar.getInstance().apply { timeInMillis = at; set(java.util.Calendar.HOUR_OF_DAY, 0); set(java.util.Calendar.MINUTE, 0); set(java.util.Calendar.SECOND, 0); set(java.util.Calendar.MILLISECOND, 0) }.timeInMillis

/** The chat a day at a time, opening at its end, as a chat does; the day stays in view at the top while its messages pass. */
@Composable
private fun ImportedLines(chat: JSONObject, messages: List<JSONObject>) {
    val c = P.colors
    val lines = remember(messages) {
        val out = ArrayList<Line>()
        var day = Long.MIN_VALUE
        messages.forEachIndexed { i, m ->
            val d = dayKey(m.optLong("at"))
            val newDay = d != day
            if (newDay) { out += Line.Day(m.optLong("at")); day = d }
            val prev = if (!newDay && i > 0) messages[i - 1] else null
            val next = messages.getOrNull(i + 1)?.takeIf { dayKey(it.optLong("at")) == d }
            out += Line.Msg(m, prev, next)
        }
        out
    }
    val list = rememberLazyListState(initialFirstVisibleItemIndex = (lines.size).coerceAtLeast(0))
    val topDay by remember(lines) {
        derivedStateOf {
            val first = list.firstVisibleItemIndex
            (first downTo 0).firstNotNullOfOrNull { (lines.getOrNull(it) as? Line.Day)?.at } ?: (lines.firstOrNull() as? Line.Day)?.at
        }
    }
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val bubbleMax = (maxWidth - 24.dp) * 0.84f
        LazyColumn(Modifier.fillMaxSize(), state = list, contentPadding = androidx.compose.foundation.layout.PaddingValues(start = 12.dp, end = 12.dp, top = 12.dp, bottom = 32.dp)) {
            item(key = "note") {
                Box(Modifier.fillMaxWidth().padding(bottom = 12.dp), contentAlignment = Alignment.Center) {
                    Row(Modifier.widthIn(max = 420.dp).fillMaxWidth(0.92f).glass(c, RoundedCornerShape(14.dp)).padding(horizontal = 12.dp, vertical = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(Lucide.lock, c.mutedForeground, Modifier.padding(top = 2.dp), size = 13.dp)
                        Txt(t("settings.import.viewer.note"), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground)
                    }
                }
            }
            itemsIndexed(lines, key = { i, _ -> i }) { _, line ->
                when (line) {
                    is Line.Day -> Box(Modifier.fillMaxWidth().padding(vertical = 8.dp), contentAlignment = Alignment.Center) { DayPill(Fmt.dayLabel(line.at)) }
                    is Line.Msg -> ImportedLine(line.m, chat, line.prev, line.next, bubbleMax)
                }
            }
        }
        // The day of the messages at the top, held there while scrolling (thread.tsx's sticky day).
        val scrolling = list.isScrollInProgress
        val stuck by animateFloatAsState(if (scrolling && list.firstVisibleItemIndex > 1) 1f else 0f, tween(if (scrolling) 120 else 600, delayMillis = if (scrolling) 0 else 900), label = "stuck")
        if (stuck > 0f && topDay != null) Box(Modifier.fillMaxWidth().padding(top = 8.dp).graphicsLayer { alpha = stuck }, contentAlignment = Alignment.TopCenter) { DayPill(Fmt.dayLabel(topDay!!)) }
    }
}

@Composable
private fun DayPill(label: String) {
    val c = P.colors
    Box(
        Modifier.dropShadowCompat().clip(CircleShape).background(c.surface).padding(horizontal = 12.dp, vertical = 4.dp),
    ) { Txt(label, P.type.caption.copy(fontSize = 12.sp, lineHeight = 18.sp), color = c.mutedForeground, weight = FontWeight.Medium) }
}

private fun Modifier.dropShadowCompat(): Modifier =
    this.softShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 16.dp, spread = (-10).dp, color = Color.Black.copy(alpha = 0.35f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 6.dp)))

/** One line: a note from the app it came from, or a bubble. The importer's own messages sit on the end side, as sent ones do. */
@Composable
private fun ImportedLine(m: JSONObject, chat: JSONObject, prev: JSONObject?, next: JSONObject?, bubbleMax: Dp) {
    val c = P.colors
    if (m.optString("kind") == "system") {
        Box(Modifier.fillMaxWidth().padding(vertical = 6.dp), contentAlignment = Alignment.Center) {
            Box(Modifier.fillMaxWidth(0.85f).wrapContentWidth(Alignment.CenterHorizontally)) {
                Txt(m.optString("text"), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center,
                    modifier = Modifier.glass(c, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 6.dp))
            }
        }
        return
    }
    val me = chat.optString("me")
    val from = m.optString("from")
    val mine = me.isNotEmpty() && from == me
    val first = !sameRun(prev, m)
    val lastInRun = next == null || !sameRun(m, next)
    val senders = chat.optJSONArray("senders")?.length() ?: 0
    val showName = first && !mine && from.isNotEmpty() && senders > 2
    val media = m.optString("kind") == "media"
    val fg = if (mine) c.bubbleOutText else c.foreground
    val meta = if (mine) c.bubbleOutText.copy(alpha = 0.7f) else c.mutedForeground
    val time = Fmt.clock(m.optLong("at"))
    Row(
        Modifier.fillMaxWidth().padding(top = if (first) 8.dp else 3.dp, bottom = if (lastInRun) 2.dp else 0.dp)
            .padding(start = if (mine) 40.dp else 0.dp, end = if (mine) 0.dp else 40.dp),
        horizontalArrangement = if (mine) Arrangement.End else Arrangement.Start,
    ) {
        BubbleFace(mine, first, Modifier.widthIn(min = 64.dp, max = bubbleMax).then(if (media) Modifier.padding(0.dp) else Modifier)) {
            if (showName) {
                val hue = hueForName(from.ifEmpty { chat.optString("title") })
                Txt(from, P.type.footnote.copy(fontSize = 12.5.sp), color = if (c.dark) Color.hsl(hue.toFloat(), 0.7f, 0.72f) else Color.hsl(hue.toFloat(), 0.52f, 0.4f), weight = FontWeight.SemiBold, maxLines = 1,
                    modifier = Modifier.padding(start = 12.dp, end = 12.dp, top = 6.dp))
            }
            if (media) Box(Modifier.padding(4.dp)) { ImportedMedia(m) }
            val text = m.optString("text")
            if (text.isNotEmpty()) {
                // The words with the time floated at the end of the last line, as the chat's own bubbles have it.
                Box(Modifier.padding(start = 12.dp, end = 12.dp, top = if (showName) 2.dp else 6.dp, bottom = 6.dp)) {
                    app.parley.android.ui.thread.BodyWithMeta(text, fg, meta, time, null, false, Modifier)
                }
            } else {
                Box(Modifier.padding(start = 8.dp, end = 10.dp, top = 2.dp, bottom = 6.dp).align(Alignment.End)) { Txt(time, P.type.caption.copy(fontSize = 11.sp, lineHeight = 11.sp), color = meta) }
            }
        }
    }
}


/** A file from the export: a picture shows where it is, a video shows its first frame, a sound plays; a tap opens it. */
@Composable
private fun ImportedMedia(m: JSONObject) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val context = LocalContext.current
    val key = m.optString("mediaKey")
    val mime = m.optString("mime")
    val name = m.optString("media")
    val dashed = @Composable { icon: app.parley.android.ui.icons.LineIcon, label: String ->
        Row(
            Modifier.clip(RoundedCornerShape(12.dp)).border(1.dp, c.foreground.copy(alpha = 0.25f), RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Icon(icon, c.mutedForeground, size = 16.dp, stroke = 1.8f)
            Txt(label, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground)
        }
    }
    when {
        m.optBoolean("cleared") -> dashed(Lucide.imageOff, t("settings.import.media.cleared"))
        key.isEmpty() && m.has("vault") && !m.optBoolean("missing") -> Box(Modifier.width(260.dp).height(160.dp).clip(RoundedCornerShape(12.dp))) { Skeleton(SkeletonKind.Block) }
        key.isEmpty() || m.optBoolean("missing") -> dashed(Lucide.fileX, t("settings.import.media.missing"))
        else -> {
            val file = remember(key) { File(repo.engine.importsMediaPath(key)) }
            val openIt = { openFile(context, file, mime.ifEmpty { ImportReader.mimeOf(name) }, name) }
            when {
                mime.startsWith("image/") || mime.startsWith("video/") -> {
                    val video = mime.startsWith("video/")
                    val bmp by produceState<android.graphics.Bitmap?>(null, key) { value = withContext(Dispatchers.IO) { if (video) frameOf(file) else decodeSampled(file, 720) } }
                    val ratio = bmp?.let { (it.width.toFloat() / it.height).coerceIn(0.6f, 1.8f) } ?: 1.4f
                    Box(Modifier.width(260.dp).aspectRatio(ratio).clip(RoundedCornerShape(16.dp)).background(c.foreground.copy(alpha = 0.06f)).press(scaleTo = 0.98f, onClick = openIt).semantics { contentDescription = name }, contentAlignment = Alignment.Center) {
                        bmp?.let { Image(it.remembered(), name, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
                        if (video) Box(Modifier.size(48.dp).clearGlass(CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.play, Color.White, Modifier.offset(x = 1.dp), size = 22.dp, filled = true) }
                    }
                }
                mime.startsWith("audio/") -> AudioRow(file, name)
                else -> Row(
                    Modifier.widthIn(max = 280.dp).clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.06f)).press(scaleTo = 0.98f, onClick = openIt).padding(10.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Icon(Lucide.fileText, c.foreground, size = 20.dp, stroke = 1.8f)
                    Txt(name, P.type.subhead.copy(fontSize = 14.sp), maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                    Txt(Fmt.bytes(m.optLong("size")), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground)
                }
            }
        }
    }
}

@Composable
private fun AudioRow(file: File, name: String) {
    val c = P.colors
    var player by remember { mutableStateOf<android.media.MediaPlayer?>(null) }
    var playing by remember { mutableStateOf(false) }
    var at by remember { mutableStateOf(0f) }
    DisposableEffect(file) { onDispose { player?.release(); player = null } }
    LaunchedEffect(playing) {
        while (playing) {
            player?.let { p -> if (p.duration > 0) at = p.currentPosition.toFloat() / p.duration }
            delay(120)
        }
    }
    Row(Modifier.width(240.dp).padding(4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Box(
            Modifier.size(40.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.08f)).semantics { contentDescription = name }.press(scaleTo = 0.9f) {
                val p = player ?: runCatching {
                    android.media.MediaPlayer().apply {
                        setDataSource(file.path); prepare()
                        setOnCompletionListener { playing = false; at = 0f }
                    }
                }.getOrNull()?.also { player = it }
                if (p == null) return@press
                if (p.isPlaying) { p.pause(); playing = false } else { p.start(); playing = true }
            },
            contentAlignment = Alignment.Center,
        ) { Icon(if (playing) Lucide.pause else Lucide.play, c.foreground, Modifier.offset(x = if (playing) 0.dp else 1.dp), size = 18.dp, filled = true) }
        Box(Modifier.weight(1f).height(4.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.12f))) {
            Box(Modifier.fillMaxWidth(at.coerceIn(0f, 1f)).height(4.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.6f)))
        }
    }
}

private fun decodeSampled(file: File, max: Int): android.graphics.Bitmap? = runCatching {
    val bounds = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
    android.graphics.BitmapFactory.decodeFile(file.path, bounds)
    var sample = 1
    while (bounds.outWidth / (sample * 2) >= max && bounds.outHeight / (sample * 2) >= max) sample *= 2
    android.graphics.BitmapFactory.decodeFile(file.path, android.graphics.BitmapFactory.Options().apply { inSampleSize = sample })
}.getOrNull()

private fun frameOf(file: File): android.graphics.Bitmap? = runCatching {
    android.media.MediaMetadataRetriever().let { r ->
        try { r.setDataSource(file.path); r.getFrameAtTime(0) } finally { r.release() }
    }
}.getOrNull()

/** Opens a file with the app that shows it, through a read-only copy kept for that one view (documents in chats do the same). */
private fun openFile(context: Context, file: File, mime: String, name: String) {
    try {
        val dir = File(context.cacheDir, "docs").apply { mkdirs() }
        val copy = File(dir, name.substringAfterLast('/').replace(Regex("[^A-Za-z0-9._-]"), "_").ifEmpty { "file" })
        file.copyTo(copy, overwrite = true)
        val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", copy)
        context.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW).setDataAndType(uri, mime).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION or android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
    } catch (e: Exception) {
        Toasts.show(t("settings.import.error.read"))
    }
}

/**
 * Under an imported chat with one person (imports.tsx ContinueBar): the way to carry on with them here. The first time, the
 * importer says who they are on Parley; after that it opens their chat, where this history also shows at the top.
 */
@Composable
private fun ContinueBar(nav: Navigator, chat: JSONObject) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf(false) }
    val me = chat.optString("me")
    val senders = chat.optJSONArray("senders")?.let { a -> List(a.length()) { a.optString(it) } }.orEmpty()
    val others = senders.filter { it.isNotEmpty() && it != me }
    if (me.isEmpty() || others.size != 1) return
    val id = chat.optString("id")
    val peer = chat.optString("peer").takeIf { it.isNotEmpty() }?.let { repo.person(it) }
    val open = { userId: String ->
        busy = true
        scope.launch {
            try { nav.toThread(repo.engine.openDirect(userId)) } catch (e: Exception) { Toasts.show(t("errors.network")) }
            busy = false
        }
    }
    Column(Modifier.fillMaxWidth().background(c.surface.copy(alpha = 0.9f)).drawBehind { drawLine(c.foreground.copy(alpha = 0.07f), Offset(0f, 0f), Offset(size.width, 0f), 1.dp.toPx()) }.navigationBarsPadding().padding(horizontal = 16.dp, vertical = 12.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (peer != null) {
                Button(t("settings.import.link.message", "name" to peer.name.substringBefore(' ')), Modifier.weight(1f), busy = busy, icon = Lucide.messageCircle) { open(peer.id) }
            } else {
                Button(t("settings.import.link.continue"), Modifier.weight(1f), busy = busy, icon = Lucide.messageCircle) {
                    app.parley.android.ui.components.PersonPicker.show(t("settings.import.link.pick", "name" to others[0])) { p ->
                        scope.launch(Dispatchers.IO) { repo.engine.importsLink(id, p.id) }
                        open(p.id)
                    }
                }
                Button(t("settings.invite.short"), kind = ButtonKind.Glass, icon = Lucide.userPlus) {
                    app.parley.android.ui.chats.InviteSheet.open(t("settings.import.link.invite", "name" to others[0])) { url -> t("settings.invite.forName", "name" to others[0].split(Regex("\\s+")).first(), "url" to url) }
                }
            }
        }
    }
}

/**
 * Under an imported group chat: moving the group itself to Parley, as the website's GroupMoveBar (imports.tsx). Move makes a Parley
 * group of the same name with this person in it and the chat from before at its top; then the invite, worded to paste back into
 * the group where it came from, and how many of its people are here so far.
 */
@Composable
private fun GroupMoveBar(nav: Navigator, chat: JSONObject) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val context = androidx.compose.ui.platform.LocalContext.current
    var busy by remember { mutableStateOf(false) }
    val me = chat.optString("me")
    val senders = chat.optJSONArray("senders")?.let { a -> List(a.length()) { a.optString(it) } }.orEmpty()
    val others = senders.filter { it.isNotEmpty() && it != me }
    if (others.size < 2) return
    val id = chat.optString("id")
    val title = chat.optString("title").trim()
    val chats by repo.chats.collectAsStateWithLifecycle()
    val group = chat.optString("peer").takeIf { it.isNotEmpty() }?.let { p -> chats.firstOrNull { it.id == p && it.kind == "group" } }
    val source = Imported.SOURCE[chat.optString("source")].orEmpty()
    fun invite(groupId: String) {
        scope.launch {
            val url = try { repo.engine.inviteLink(groupId, false) } catch (e: Exception) { null }
            if (url == null) return@launch Toasts.show(t("errors.network"))
            val text = t("settings.import.move.message", "name" to title, "url" to url)
            app.parley.android.ui.components.Sheets.show(t("settings.import.move.inviteTitle")) { close ->
                Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Txt(t("settings.import.move.inviteText", "source" to source), P.type.body.copy(fontSize = 14.sp, lineHeight = 21.sp), color = c.mutedForeground)
                    Txt(text, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 21.sp), modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(c.foreground.copy(alpha = 0.045f)).padding(14.dp))
                    Button(t("info.share.section"), Modifier.fillMaxWidth().height(48.dp), icon = Lucide.share2) {
                        context.startActivity(android.content.Intent.createChooser(android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, text), null))
                        close()
                    }
                    Button(t("groups.invite.copy"), Modifier.fillMaxWidth().height(48.dp), ButtonKind.Ghost, icon = Lucide.copy) {
                        context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText(t("settings.plus.iconDefault"), text))
                        Toasts.show(t("groups.invite.copied"))
                    }
                }
            }
        }
    }
    Column(Modifier.fillMaxWidth().background(c.surface.copy(alpha = 0.9f)).drawBehind { drawLine(c.foreground.copy(alpha = 0.07f), Offset(0f, 0f), Offset(size.width, 0f), 1.dp.toPx()) }.navigationBarsPadding().padding(horizontal = 16.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        if (group != null) {
            val here = group.memberIds.count { it != repo.me.value?.id }
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Lucide.users, c.mutedForeground, size = 15.dp, stroke = 2f)
                Txt(t("settings.import.move.here", "count" to here, "total" to others.size), P.type.caption.copy(fontSize = 13.5.sp), color = c.mutedForeground)
            }
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (group != null) {
                Button(t("settings.import.move.open"), Modifier.weight(1f), icon = Lucide.messageCircle) { nav.toThread(group.id) }
                Button(t("settings.invite.short"), kind = ButtonKind.Glass, icon = Lucide.userPlus) { invite(group.id) }
            } else {
                Button(if (busy) t("settings.import.move.moving") else t("settings.import.move.action"), Modifier.weight(1f), busy = busy, icon = Lucide.users) {
                    busy = true
                    scope.launch {
                        val made = try { repo.engine.newGroup(title.take(100).ifEmpty { t("settings.import.move.untitled") }, "", emptyList()) } catch (e: Exception) { null }
                        if (made == null) Toasts.show(t("errors.network"))
                        else {
                            kotlinx.coroutines.withContext(Dispatchers.IO) { repo.engine.importsLink(id, made) }
                            invite(made)
                        }
                        busy = false
                    }
                }
            }
        }
    }
}

/** At the top of a chat with someone: the history with them brought in from another app (imported-earlier.tsx). */
@Composable
fun ImportedEarlier(userId: String, onOpen: (String) -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val tick by repo.importsTick.collectAsStateWithLifecycle()
    LaunchedEffect(tick) { if (Imported.list == null || tick > 0) Imported.refresh() }
    val mine = Imported.list.orEmpty().filter { it.optString("peer") == userId }
    if (mine.isEmpty()) return
    Column(Modifier.fillMaxWidth().padding(bottom = 12.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        for (chat in mine) {
            Row(
                Modifier.widthIn(max = 380.dp).softShadow(RoundedCornerShape(16.dp), androidx.compose.ui.graphics.shadow.Shadow(radius = 16.dp, spread = (-10).dp, color = Color.Black.copy(alpha = 0.35f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 6.dp)))
                    .clip(RoundedCornerShape(16.dp)).background(c.surface).press(scaleTo = 0.98f) { onOpen(chat.optString("id")) }.padding(horizontal = 14.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Icon(Lucide.history, c.foreground.copy(alpha = 0.6f), size = 14.dp, stroke = 2.1f)
                Txt(t("thread.intro.imported", "source" to Imported.SOURCE[chat.optString("source")].orEmpty()), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.foreground.copy(alpha = 0.8f), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                Txt(t("settings.import.count", "count" to chat.optInt("messageCount")), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1)
            }
        }
    }
}
