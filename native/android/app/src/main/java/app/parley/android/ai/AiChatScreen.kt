package app.parley.android.ai

import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.ground
import app.parley.android.ui.nav.railKey
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Words
import app.parley.android.data.languageInfo
import app.parley.android.data.t
import app.parley.android.ui.chats.TypingDots
import app.parley.android.ui.components.AssistantFace
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.FaceMood
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.Recap
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.runtime.mutableIntStateOf
import kotlinx.coroutines.delay
import app.parley.android.data.Fmt

/**
 * The Parley AI chat, as the website's (ai-chat.tsx drawn by assistant-chat.tsx). Every reply is written by the model on the
 * phone (AiEngine, asked by AiBrain): until it is downloaded, the foot of the chat is its download. The box takes a question;
 * the bird's key beside it opens a sheet of chats and people to catch up on. The bird answers in a bubble: typing dots, then its
 * words typed out as they come. A tap on a line opens the chat at the message it comes from; a hold copies.
 */

@Composable
fun AiChatScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val ctx = LocalContext.current
    LaunchedEffect(Unit) { AiEngine.init(ctx) }
    val engine by AiEngine.state.collectAsStateWithLifecycle()
    val ready = engine.phase in setOf(AiEngine.Phase.Present, AiEngine.Phase.Loading, AiEngine.Phase.Ready, AiEngine.Phase.Writing)
    // The model loads as the chat opens, so the first answer starts at once.
    LaunchedEffect(ready) { if (ready) AiEngine.warm() }
    val turns by AiChatStore.turns.collectAsStateWithLifecycle()
    val chats by repo.chats.collectAsStateWithLifecycle()
    val me by repo.me.collectAsStateWithLifecycle()
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf<String?>(null) }
    var job by remember { mutableStateOf<Job?>(null) }
    var text by remember { mutableStateOf("") }
    var pleased by remember { mutableStateOf(false) }
    val focus = LocalFocusManager.current
    val list = rememberLazyListState()
    val meName = me?.name.orEmpty()
    val meFirst = meName.substringBefore(' ').ifEmpty { meName }

    val shown = chats.filter { !it.locked }
    val chatSubjects = shown.sortedWith(compareByDescending<uniffi.parley_core.ChatRow> { it.unread > 0 }.thenByDescending { it.lastAt })
        .map { AiChatStore.Subject(it.id, "chat", it.name, it.hue, it.photo, it.unread) }
    val peopleSubjects = remember(shown, me?.id) {
        shown.flatMap { it.memberIds }.distinct().filter { it != me?.id }.mapNotNull { repo.person(it) }
            .sortedBy { it.name }.map { AiChatStore.Subject(it.id, "person", it.name, it.hue, it.photo, 0) }
    }

    // The PDFs in the chats shown, the newest read as the chat opens: the empty chat shows them and the first question finds them ready.
    var pdfs by remember { mutableStateOf<List<PdfAsk.Doc>>(emptyList()) }
    var fan by remember { mutableStateOf<List<android.graphics.Bitmap>>(emptyList()) }
    var looking by remember { mutableStateOf<List<android.graphics.Bitmap>>(emptyList()) }
    LaunchedEffect(shown.map { it.id to it.lastAt }) {
        val all = PdfAsk.docs(shown)
        if (chats.isNotEmpty()) PdfAsk.sweep(ctx, all.mapTo(HashSet()) { it.messageId })
        pdfs = all
    }
    LaunchedEffect(pdfs.take(3).map { it.messageId }) {
        val first = withContext(Dispatchers.IO) { PdfAsk.sort(ctx, pdfs.take(3)).first }
        PdfAsk.ready(ctx, first)
        fan = withContext(Dispatchers.IO) { first.mapNotNull { PdfAsk.faceOf(ctx, it) } }
    }

    /** Looks a question up in the PDFs: those here already and, on Wi-Fi, those not too big to fetch; or all, when asked to. */
    suspend fun lookUp(words: String, subject: AiChatStore.Subject?, all: Boolean = false): Pair<List<PdfHit>, Int> {
        // Named with a chat or a person, a question is about what is in that chat.
        val within = if (subject == null) pdfs else pdfs.filter { it.chatId == subject.id || (subject.kind == "person" && subject.id in it.memberIds) }
        val (now, later) = if (all) within to emptyList() else withContext(Dispatchers.IO) { PdfAsk.sort(ctx, within) }
        if (now.isEmpty()) return emptyList<PdfHit>() to later.size
        // The pile is on the screen before the answer is, however quickly that comes.
        looking = withContext(Dispatchers.IO) { now.take(6).mapNotNull { PdfAsk.faceOf(ctx, it) } }
        val known = looking.isNotEmpty()
        if (known) delay(60)
        val hits = try {
            PdfAsk.ask(ctx, words, now) { d -> if (!known && looking.size < 12) scope.launch { withContext(Dispatchers.IO) { PdfAsk.faceOf(ctx, d) }?.let { if (busy != null) looking = looking + it } } }
        } catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (e: Exception) { emptyList() }
        if (!known && looking.isNotEmpty()) delay(60)
        return hits to later.size
    }

    LaunchedEffect(turns.size, busy, turns.lastOrNull()?.let { it.points.size + it.asks.size + it.text.length / 40 }) {
        if (turns.isNotEmpty()) list.animateScrollToItem(turns.size - 1 + 1)
        // Its bubble opens as its words are typed out: once more when they are.
        if (busy == null && turns.isNotEmpty()) { delay(600); if (list.canScrollForward) list.animateScrollToItem(turns.size) }
    }

    fun run(turn: AiChatStore.Turn, block: suspend () -> Unit) {
        busy = turn.id
        job = scope.launch {
            try {
                block()
            } catch (e: kotlinx.coroutines.CancellationException) {
                AiChatStore.update(turn.id) { it.copy(stopped = true) }
                throw e
            } catch (e: Throwable) {
                android.util.Log.w("ParleyAI", "reply failed", e)
                AiChatStore.update(turn.id) { t -> if (t.text.isEmpty()) t.copy(text = t("assistant.chatFailed")) else t }
            } finally {
                busy = null
                looking = emptyList()
                pleased = true
            }
        }
    }

    fun ask(words: String) {
        if (busy != null) return
        val history = AiBrain.history(turns)
        AiChatStore.add(AiChatStore.Turn(user = true, text = words))
        val asked = Scope.intent(words, chatSubjects.map { Scope.Subject(it.id, it.kind, it.name) }, peopleSubjects.map { Scope.Subject(it.id, it.kind, it.name) })
        val subjectOf = { s: Scope.Subject? -> s?.let { x -> (chatSubjects + peopleSubjects).firstOrNull { it.id == x.id && it.kind == x.kind } } }
        val subject = when (asked) { is Scope.Intent.CatchUp -> subjectOf(asked.subject); is Scope.Intent.Ask -> subjectOf(asked.subject); else -> null }
        val turn = AiChatStore.Turn(user = false, subject = subject)
        AiChatStore.add(turn)
        run(turn) {
            // A PDF that says it is the best answer there is: the page itself. Where a message says it too, only a very sure one is.
            if (asked is Scope.Intent.Ask || asked is Scope.Intent.Outside) {
                val (hits, more) = lookUp(words, subject)
                val said = if (asked is Scope.Intent.Ask) withContext(Dispatchers.IO) { AiWork.found(asked, subject, shown, meName) } else emptyList()
                val best = hits.firstOrNull()
                if (best != null && best.sure && (best.score >= 1.0 || said.none { Scope.saysAll(words, it.text, listOfNotNull(subject?.name)) })) { AiChatStore.update(turn.id) { it.copy(pdfs = hits, more = more, text = best.answer.ifEmpty { best.text }) }; return@run }
                if (more > 0) AiChatStore.update(turn.id) { it.copy(more = more) }
                looking = emptyList()
                // Without the model: the messages that say it, or else the nearest page.
                if (!ready) {
                    AiChatStore.update(turn.id) {
                        if (said.isNotEmpty()) it.copy(points = said, text = said.joinToString("\n") { p -> p.text })
                        else if (best != null && asked is Scope.Intent.Ask) it.copy(pdfs = hits, text = best.text)
                        else it.copy(text = t(if (asked is Scope.Intent.Outside) "thread.ai.tooMuch" else "thread.ai.notFound"))
                    }
                    return@run
                }
            } else if (!ready) {
                val quick = if (asked is Scope.Intent.Hello) null else withContext(Dispatchers.IO) { AiWork.quick(subject, shown, meName) }
                AiChatStore.update(turn.id) { if (quick == null) it.copy(text = t("thread.ai.hi")) else it.copy(points = quick.first, asks = quick.second, text = quick.first.joinToString("\n") { p -> p.text }.ifEmpty { if (quick.second.isEmpty()) t("thread.ai.nothing") else "" }) }
                return@run
            }
            AiWork.reply(turn.id, words, asked, subject, history, shown, meName, meFirst)
        }
    }
    /** The PDFs left out are fetched and asked the same question, in the same answer. */
    fun askMore(turn: AiChatStore.Turn) {
        val words = turns.getOrNull(turns.indexOfFirst { it.id == turn.id } - 1)?.text.orEmpty()
        if (busy != null || words.isEmpty()) return
        AiChatStore.update(turn.id) { it.copy(text = "", points = emptyList(), pdfs = emptyList(), more = 0) }
        run(turn) {
            val (hits, _) = lookUp(words, turn.subject, all = true)
            AiChatStore.update(turn.id) { if (hits.isEmpty()) it.copy(text = t("thread.ai.notFound")) else it.copy(pdfs = hits, text = hits[0].answer.ifEmpty { hits[0].text }) }
        }
    }

    fun pick(s: AiChatStore.Subject) {
        if (busy != null || !ready) return
        val history = AiBrain.history(turns)
        AiChatStore.add(AiChatStore.Turn(user = true, subject = s))
        val turn = AiChatStore.Turn(user = false, subject = s)
        AiChatStore.add(turn)
        run(turn) { AiWork.reply(turn.id, "", Scope.Intent.CatchUp(Scope.Subject(s.id, s.kind, s.name)), s, history, shown, meName, meFirst) }
    }

    LaunchedEffect(pleased) {
        if (pleased) { kotlinx.coroutines.delay(2400); pleased = false }
    }
    val mood = if (busy != null) FaceMood.Thinking else if (pleased) FaceMood.Happy else FaceMood.Idle
    val lastAnswer = turns.lastOrNull { !it.user }?.id

    Column(Modifier.fillMaxSize().ground(c).windowInsetsPadding(WindowInsets.statusBars).imePadding()) {
        // Header: back, the bird, its name and mark, and what it's reading while it works.
        Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            if (!app.parley.android.ui.nav.LocalNoBack.current) CircleButton(Lucide.arrowLeft, t("chats.backToChats"), Modifier.railKey(0)) { nav.pop() }
            Spacer(Modifier.width(8.dp))
            AssistantFace(38.dp, mood)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Txt(t("assistant.name"), P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
                    Spacer(Modifier.width(6.dp))
                    AiBadge()
                }
                val reading = turns.firstOrNull { it.id == busy }
                AnimatedVisibility(reading?.subject != null, enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
                    Txt(t("thread.ai.reading", "name" to (reading?.subject?.name ?: "")), P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground, maxLines = 1)
                }
            }
            CircleButton(Lucide.settings, t("assistant.chatSettings"), Modifier.railKey(if (app.parley.android.ui.nav.LocalNoBack.current) 0 else 1)) { nav.push(Route.AiSettings) }
        }

        LazyColumn(Modifier.weight(1f).fillMaxWidth(), state = list, contentPadding = PaddingValues(horizontal = 12.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (turns.isEmpty()) item(key = "welcome") { Welcome(meFirst, fan) }
            items(turns, key = { it.id }) { turn ->
                if (turn.user) Asked(turn)
                else if (turn.pdfs.isNotEmpty() || (turn.id == busy && looking.isNotEmpty() && turn.text.isEmpty())) Column {
                    PdfAnswer(turn.pdfs, if (turn.id == busy || turn.id == lastAnswer) looking else emptyList(), live = turn.id == busy, onHold = { copy(ctx, turn) }) {
                        if (turn.id == turns.lastOrNull()?.id) scope.launch { list.animateScrollToItem(turns.size) }
                    }
                    if (turn.more > 0 && turn.id != busy) More(turn.more) { askMore(turn) }
                }
                else Column {
                    Answer(turn, live = turn.id == busy, face = if (turn.id == lastAnswer) mood else FaceMood.Idle, ctx = ctx) { r ->
                    val chatId = r.substringBefore('/')
                    val messageId = r.substringAfter('/', "")
                    if (chatId.isNotEmpty() && messageId.isNotEmpty()) nav.toThread(chatId, focus = messageId)
                }
                    if (turn.more > 0 && turn.id != busy) More(turn.more) { askMore(turn) }
                }
            }
            item(key = "foot") { Spacer(Modifier.height(4.dp)) }
        }

        // The model is offered with the empty chat, while it comes in, and when an answer needed it.
        val last = turns.lastOrNull()
        val offer = !ready && engine.phase != AiEngine.Phase.Unsupported && engine.phase != AiEngine.Phase.Unknown && (turns.isEmpty() || engine.phase == AiEngine.Phase.Downloading || engine.problem != null || (busy == null && last?.user == false && last.pdfs.isEmpty() && last.points.isEmpty()))
        AnimatedVisibility(offer, enter = fadeIn(tween(220)) + expandVertically(), exit = fadeOut(tween(140)) + shrinkVertically()) { Box(Modifier.padding(start = 12.dp, end = 12.dp, top = 6.dp)) { DownloadBar(engine) } }
        // The foot: the bird's catch-up key once the model is here, the box, and send (stop while it writes).
        AnimatedContent(
            ready,
            transitionSpec = { (fadeIn(tween(260, delayMillis = 80)) + scaleIn(initialScale = 0.96f)) togetherWith fadeOut(tween(160)) using SizeTransform(clip = false) },
            label = "foot",
            modifier = Modifier.fillMaxWidth().windowInsetsPadding(WindowInsets.navigationBars).padding(start = 12.dp, end = 12.dp, top = 6.dp, bottom = 10.dp),
        ) { here ->
            Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (here) Box(
                    Modifier.size(52.dp).semantics { contentDescription = t("thread.ai.catchUp"); role = Role.Button }
                        .press(enabled = busy == null) { showPicker(chatSubjects, peopleSubjects, ::pick) }.metal(c, CircleShape),
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.sparkles, c.metalText, size = 20.dp, stroke = 2f) }
                Row(
                    Modifier.weight(1f).heightIn(min = 52.dp).liquidGlass(c, RoundedCornerShape(26.dp)).padding(start = 16.dp, end = 6.dp, top = 6.dp, bottom = 6.dp),
                    verticalAlignment = Alignment.Bottom,
                ) {
                    Box(Modifier.weight(1f).heightIn(min = 40.dp).padding(vertical = 9.dp), contentAlignment = Alignment.CenterStart) {
                        if (text.isEmpty()) Txt(t("thread.ai.placeholder"), P.type.body, color = c.mutedForeground, maxLines = 1)
                        BasicTextField(
                            value = text,
                            onValueChange = { text = it },
                            textStyle = P.type.body.copy(color = c.foreground),
                            cursorBrush = SolidColor(c.foreground),
                            maxLines = 5,
                            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Default),
                            modifier = Modifier.fillMaxWidth().semantics { contentDescription = t("thread.ai.placeholder") },
                        )
                    }
                    AnimatedContent(busy != null, transitionSpec = { (scaleIn(initialScale = 0.5f) + fadeIn()) togetherWith (scaleOut(targetScale = 0.5f) + fadeOut()) }, label = "send") { writing ->
                        if (writing) {
                            Box(Modifier.size(40.dp).clip(CircleShape).background(c.foreground).semantics { contentDescription = t("thread.ai.stop"); role = Role.Button }.press { job?.cancel() }, contentAlignment = Alignment.Center) {
                                Box(Modifier.size(12.dp).clip(RoundedCornerShape(3.dp)).background(c.background))
                            }
                        } else {
                            val ok = text.isNotBlank()
                            Box(
                                Modifier.size(40.dp).semantics { contentDescription = t("thread.composer.send"); role = Role.Button }
                                    .press(enabled = ok) {
                                        val q = text.trim()
                                        text = ""
                                        focus.clearFocus()
                                        ask(q)
                                    }.then(if (ok) Modifier.metal(c, CircleShape) else Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.07f))),
                                contentAlignment = Alignment.Center,
                            ) { Icon(Lucide.send, if (ok) c.metalText else c.mutedForeground, size = 17.dp, stroke = 2f) }
                        }
                    }
                }
            }
        }
    }
}

/** The first look: the bird, hello, and what it is in three short lines. */
@Composable
private fun Welcome(name: String, fan: List<android.graphics.Bitmap>) {
    val c = P.colors
    Column(Modifier.fillMaxWidth().padding(top = 40.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        AssistantFace(152.dp, FaceMood.Idle, plate = false)
        Spacer(Modifier.height(8.dp))
        Txt(t("thread.ai.hello", "name" to name), P.type.title.copy(fontSize = 28.sp), weight = FontWeight.SemiBold)
        Spacer(Modifier.height(18.dp))
        if (fan.isNotEmpty()) {
            PdfFan(fan)
            Spacer(Modifier.height(10.dp))
            Txt(t("thread.ai.pdfHint"), P.type.callout.copy(fontSize = 15.sp), weight = FontWeight.Medium)
        } else Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            for ((icon, words) in listOf(Lucide.wifiOff to t("thread.ai.offline"), Lucide.lock to t("thread.ai.private"), Lucide.sparkles to t("thread.ai.helps"))) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Icon(icon, c.mutedForeground, size = 17.dp, stroke = 1.8f)
                    Txt(words, P.type.callout.copy(fontSize = 15.sp), color = c.mutedForeground)
                }
            }
        }
    }
}

/** PDFs that aren't on this phone yet: they are looked in when asked to. */
@Composable
private fun More(count: Int, onClick: () -> Unit) {
    val c = P.colors
    Box(Modifier.padding(top = 10.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.065f)).press(onClick = onClick).padding(horizontal = 14.dp, vertical = 9.dp)) {
        Txt(t("thread.ai.pdfMore", "count" to count.toString()), P.type.callout.copy(fontSize = 13.5.sp), weight = FontWeight.SemiBold)
    }
}

/**
 * The model's download, where the box will be (catch-up.tsx EngineCard): one bar that turns from Download into its progress and
 * on into the box once it's here, each change a morph rather than a swap.
 */
@Composable
private fun DownloadBar(engine: AiEngine.State) {
    val c = P.colors
    if (engine.phase == AiEngine.Phase.Unsupported || engine.phase == AiEngine.Phase.Unknown) {
        if (engine.phase == AiEngine.Phase.Unsupported) Box(Modifier.fillMaxWidth().heightIn(min = 52.dp).glass(c, RoundedCornerShape(26.dp)).padding(horizontal = 18.dp), contentAlignment = Alignment.CenterStart) {
            Txt(t("thread.ai.unsupportedPhone"), P.type.callout, color = c.mutedForeground)
        }
        return
    }
    val downloading = engine.phase == AiEngine.Phase.Downloading
    val waiting = engine.problem == AiEngine.Problem.Wifi
    val size = Fmt.bytes(engine.choice.bytes)
    // The title, and under it only what's happening: how much has come in, Wi-Fi awaited, or what went wrong.
    val sub = modelLine(engine)
    Row(
        Modifier.fillMaxWidth().heightIn(min = 60.dp).glass(c, RoundedCornerShape(30.dp))
            .press(enabled = !downloading && !waiting, scaleTo = 0.985f) { AiEngine.startDownload() }
            .animateContentSize(spring(dampingRatio = 0.9f, stiffness = 380f))
            .padding(start = 8.dp, end = 10.dp, top = 8.dp, bottom = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        ModelKey(engine)
        Column(Modifier.weight(1f)) {
            Txt(if (downloading || waiting) t("assistant.getTitle") else "${t("assistant.getTitle")} · $size", P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
            AnimatedVisibility(sub != null, enter = fadeIn(tween(180)) + androidx.compose.animation.expandVertically(), exit = fadeOut(tween(120)) + androidx.compose.animation.shrinkVertically()) {
                AnimatedContent(sub ?: "", transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(120)) }, label = "sub") { words ->
                    Txt(words, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = if (engine.problem != null && !waiting) c.danger else c.mutedForeground, maxLines = 2)
                }
            }
        }
        AnimatedVisibility(downloading || waiting, enter = fadeIn() + scaleIn(initialScale = 0.7f), exit = fadeOut() + scaleOut(targetScale = 0.7f)) {
            CircleButton(Lucide.x, t("assistant.cancel"), size = 34.dp, iconSize = 16.dp) { AiEngine.cancelDownload() }
        }
    }
}

@Composable
private fun Asked(turn: AiChatStore.Turn) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().padding(start = 60.dp), horizontalArrangement = Arrangement.End) {
        Row(
            Modifier.clip(RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp, bottomStart = 18.dp, bottomEnd = 6.dp)).background(c.bubbleOut)
                .padding(start = if (turn.subject != null) 6.dp else 14.dp, end = 14.dp, top = 6.dp, bottom = 6.dp).heightIn(min = 26.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            val s = turn.subject
            if (s != null) Avatar(s.name, s.hue, s.photo, 26.dp)
            Txt(if (s != null) t("thread.ai.catchMe", "name" to s.name) else turn.text, P.type.body, color = c.bubbleOutText, modifier = Modifier.padding(vertical = if (s != null) 0.dp else 2.dp))
        }
    }
}

/**
 * A reply: typing dots until the first words, then the words typed out at an even pace however they arrive, a line at a time.
 * Done, each line that comes from messages opens the first of them; what's waiting on the person follows under its heading.
 */
@Composable
private fun Answer(turn: AiChatStore.Turn, live: Boolean, face: FaceMood, ctx: Context, onJump: (String) -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val waiting = live && turn.text.isEmpty()
    // How much of the answer shows: all of it at once for an answer from before, typed out for one being written now.
    var typed by remember(turn.id) { mutableIntStateOf(if (live && !still) 0 else Int.MAX_VALUE) }
    LaunchedEffect(turn.id, turn.text) {
        while (typed < turn.text.length) {
            val left = turn.text.length - typed
            typed = (typed + maxOf(1, left / 18)).coerceAtMost(turn.text.length)
            delay(16)
        }
    }
    val shownText = turn.text.take(typed)
    val typing = live || typed < turn.text.length
    val lines = shownText.split('\n').filter { it.isNotBlank() }
    Row(Modifier.fillMaxWidth().padding(end = 36.dp), verticalAlignment = Alignment.Bottom) {
        Column(
            Modifier.clip(RoundedCornerShape(topStart = 6.dp, topEnd = 18.dp, bottomEnd = 18.dp, bottomStart = 18.dp)).background(c.bubbleIn)
                .pointerInput(turn.id) { detectTapGestures(onLongPress = { copy(ctx, turn) }) }
                .animateContentSize(spring(dampingRatio = 0.9f, stiffness = 420f))
                .padding(horizontal = if (waiting) 16.dp else 12.dp, vertical = if (waiting) 14.dp else 8.dp),
        ) {
            if (waiting) TypingDots(c.mutedForeground)
            else {
                lines.forEachIndexed { i, line ->
                    val point = if (!typing) turn.points.firstOrNull { it.text == line.replace("**", "").trim() } else null
                    val ref = point?.refs?.firstOrNull()
                    val last = i == lines.lastIndex
                    val words = buildAnnotatedString {
                        append(bold(line))
                        // The pen: a soft mark at the end of what's typed while it writes.
                        if (typing && last) withStyle(SpanStyle(color = c.mutedForeground)) { append(" ▍") }
                    }
                    BasicText(
                        words,
                        style = P.type.body.copy(color = c.foreground, fontSize = 15.5.sp, lineHeight = 22.sp),
                        modifier = Modifier.clip(RoundedCornerShape(10.dp))
                            .then(if (ref != null) Modifier.press(scaleTo = 0.98f) { onJump(ref) } else Modifier)
                            .padding(horizontal = 4.dp, vertical = 3.dp),
                    )
                }
                if (!typing && turn.asks.isNotEmpty()) {
                    Box(Modifier.padding(top = 6.dp, bottom = 8.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.08f)))
                    Txt(t("thread.ai.waiting"), P.type.caption.copy(fontSize = 12.5.sp), color = c.badge, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, bottom = 2.dp))
                    turn.asks.forEach { p ->
                        val words = buildAnnotatedString {
                            p.where?.let { withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) { append(it); append(" ") } }
                            append(bold(p.text))
                        }
                        BasicText(
                            words,
                            style = P.type.body.copy(color = c.foreground, fontSize = 15.5.sp, lineHeight = 22.sp),
                            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).press(scaleTo = 0.98f) { p.refs.firstOrNull()?.let(onJump) }.padding(horizontal = 4.dp, vertical = 3.dp),
                        )
                    }
                }
                if (turn.stopped) Txt(t("thread.ai.stopped"), P.type.caption, color = c.mutedForeground, modifier = Modifier.padding(start = 4.dp, top = 2.dp))
            }
        }
    }
}

/** **bold** as the model writes names and times; nothing else is marked up. */
private fun bold(text: String): AnnotatedString = buildAnnotatedString {
    var rest = text
    while (true) {
        val a = rest.indexOf("**")
        val b = if (a >= 0) rest.indexOf("**", a + 2) else -1
        if (a < 0 || b < 0) { append(rest.replace("**", "")); break }
        append(rest.substring(0, a))
        withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) { append(rest.substring(a + 2, b)) }
        rest = rest.substring(b + 2)
    }
}

private fun copy(ctx: Context, turn: AiChatStore.Turn) {
    val asks = turn.asks.map { (it.where?.let { w -> "$w: " } ?: "") + it.text.replace("**", "") }
    val pdf = turn.pdfs.firstOrNull()
    val text = if (pdf != null) listOf(pdf.said, pdf.text, pdf.name).filter { it.isNotBlank() }.joinToString("\n") else listOf(turn.text.replace("**", "")).plus(asks).filter { it.isNotBlank() }.joinToString("\n")
    (ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText(t("assistant.name"), text))
}

/** ai-chat.tsx PickSheet: your chats and your people, unread first, with a search. */
private fun showPicker(chats: List<AiChatStore.Subject>, people: List<AiChatStore.Subject>, onPick: (AiChatStore.Subject) -> Unit) {
    Sheets.show(t("thread.ai.catchUp")) { close ->
        var tab by remember { mutableStateOf("chat") }
        var q by remember { mutableStateOf("") }
        val c = P.colors
        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Segmented(listOf("chat" to t("chats.nav.chats"), "person" to t("thread.ai.people")), tab) { tab = it }
            SearchField(q, { q = it }, t("common.search"))
            val list = (if (tab == "chat") chats else people).filter { q.isBlank() || it.name.contains(q.trim(), ignoreCase = true) }
            Column(Modifier.fillMaxWidth().heightIn(max = 440.dp).verticalScroll(rememberScrollState())) {
                for (s in list) Row(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).press(scaleTo = 0.99f) { close(); onPick(s) }.padding(horizontal = 4.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Avatar(s.name, s.hue, s.photo, 44.dp)
                    Txt(s.name, P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                    if (s.unread > 0) Box(Modifier.height(22.dp).widthIn(min = 22.dp).clip(CircleShape).background(c.badge).padding(horizontal = 6.dp), contentAlignment = Alignment.Center) {
                        Txt(if (s.unread > 99) "99+" else s.unread.toString(), P.type.caption.copy(fontSize = 12.sp), color = c.badgeText, weight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

/** The work behind the chat: which messages the model reads, and its answer read back, on the device. */
object AiWork {
    private const val PERSON_LINES = 40
    private const val SEARCH_PER_CHAT = 150

    private fun ref(chatId: String, id: String) = "$chatId/$id"

    private fun linesOf(chat: uniffi.parley_core.ChatRow, meName: String): Pair<List<Recap.Line>, String?> {
        val repo = ParleyApp.instance.repo
        val messages = repo.engine.messages(chat.id, null, 400L)
        val lines = Recap.lines(messages, meName).map { it.copy(id = ref(chat.id, it.id)) }
        val theirs = messages.filter { !it.mine && it.kind != "system" && it.kind != "pin" }
        val first = if (chat.unread > 0) theirs.getOrNull((theirs.size - chat.unread).coerceAtLeast(0)) else null
        return lines to first?.let { ref(chat.id, it.id) }
    }

    // The messages as the model reads them: "send it to me" from Ann reads as "send it to Ann", so it never takes Ann's "me"
    // for the reader.
    private fun forModel(lines: List<Recap.Line>, meFirst: String = "", direct: Boolean = false) = AiBrain.forModel(lines, meFirst, direct)

    private fun language() = languageInfo(Words.language).name

    /** The messages that say it, as points, for a phone without the model. */
    fun found(asked: Scope.Intent.Ask, subject: AiChatStore.Subject?, chats: List<uniffi.parley_core.ChatRow>, meName: String): List<Recap.Point> {
        val scoped = if (subject == null) chats else chats.filter { it.id == subject.id || (subject.kind == "person" && subject.id in it.memberIds) }
        val pool = scoped.flatMap { linesOf(it, meName).first.takeLast(SEARCH_PER_CHAT) }
        // A plan with the change that came to it later, as one.
        val near = Recap.withChanges(Scope.findLines(asked.question, pool, 3, listOfNotNull(subject?.name)), pool)
        return Recap.tidy(near.map { Recap.Point(it.text, listOf(it.id), null) }, near, meName)
    }
    /** A quick recap without the model: the points, and what waits on one. */
    fun quick(subject: AiChatStore.Subject?, chats: List<uniffi.parley_core.ChatRow>, meName: String): Pair<List<Recap.Point>, List<Recap.Point>> {
        val lines = if (subject != null) chats.filter { it.id == subject.id || (subject.kind == "person" && subject.id in it.memberIds) }.flatMap { linesOf(it, meName).first.takeLast(PERSON_LINES) }
        else chats.filter { it.unread > 0 }.flatMap { c -> linesOf(c, meName).first.takeLast(c.unread) }
        val given = AiBrain.worthReading(lines)
        val r = Recap.quick(given, meName)
        return Recap.tidy(r.points, given, meName) to Recap.tidy(r.asks, given, meName)
    }

    suspend fun reply(
        turnId: String, words: String, intent: Scope.Intent, subject: AiChatStore.Subject?, history: List<Pair<String, String>>,
        chats: List<uniffi.parley_core.ChatRow>, meName: String, meFirst: String,
    ) {
        var given = emptyList<Recap.Line>()
        var asks = emptyList<Recap.Point>()
        var maxTokens = 160
        val prompt: String = withContext(Dispatchers.IO) {
            when (intent) {
                is Scope.Intent.CatchUp -> {
                    maxTokens = 170
                    when (subject?.kind) {
                        "chat" -> {
                            val chat = chats.firstOrNull { it.id == subject.id }
                            val (lines, from) = chat?.let { linesOf(it, meName) } ?: (emptyList<Recap.Line>() to null)
                            val unread = Recap.unread(lines, from).let { if (from != null) it else emptyList() }
                            given = AiBrain.worthReading(if (unread.isNotEmpty()) unread else lines.takeLast(AiBrain.RECENT_LINES))
                            if (unread.isNotEmpty()) asks = Recap.tidy(Recap.quick(given, meName).asks, given, meName)
                            AiBrain.catchUp(subject.name, forModel(given, meFirst, chat?.kind == "direct"), unread.isNotEmpty(), asksShown = asks.isNotEmpty(), me = meFirst)
                        }
                        "person" -> {
                            val repo = ParleyApp.instance.repo
                            val all = ArrayList<Recap.Line>()
                            for (chat in chats) {
                                val direct = chat.kind == "direct" && subject.id in chat.memberIds
                                if (!direct && subject.id !in chat.memberIds) continue
                                val messages = repo.engine.messages(chat.id, null, 400L)
                                val byId = messages.associateBy { ref(chat.id, it.id) }
                                for (l in Recap.lines(messages, meName).map { it.copy(id = ref(chat.id, it.id)) }) if (direct || byId[l.id]?.senderId == subject.id) all.add(l)
                            }
                            given = AiBrain.worthReading(all.takeLast(PERSON_LINES))
                            AiBrain.catchUp(subject.name, forModel(given), unread = false, me = meFirst)
                        }
                        else -> {
                            val all = ArrayList<Recap.Line>()
                            for (chat in chats.filter { it.unread > 0 }.sortedByDescending { it.unread }.take(5)) {
                                val (lines, from) = linesOf(chat, meName)
                                all.addAll(Recap.unread(lines, from).takeLast(10).map { it.copy(who = if (chat.kind == "direct") it.who else "${it.who} (in ${chat.name})") })
                            }
                            given = AiBrain.worthReading(all)
                            AiBrain.catchUp("everything I haven't read", forModel(given), unread = true, me = meFirst)
                        }
                    }
                }
                is Scope.Intent.Ask -> {
                    val pool = ArrayList<Recap.Line>()
                    val scoped = if (subject == null) chats else chats.filter { it.id == subject.id || (subject.kind == "person" && subject.id in it.memberIds) }
                    for (chat in scoped) pool.addAll(linesOf(chat, meName).first.takeLast(SEARCH_PER_CHAT).map { l -> if (subject == null && chat.kind != "direct") l.copy(who = "${l.who} (in ${chat.name})") else l })
                    val found = Scope.findLines(intent.question, pool, 4, listOfNotNull(subject?.name))
                    val asked = Recap.withChanges(found, pool)
                    val index = pool.withIndex().associate { it.value.id to it.index }
                    val near = sortedSetOf<Int>()
                    for (l in asked) {
                        val i = index[l.id] ?: 0
                        for (j in (i - 2).coerceAtLeast(0)..(i + 2).coerceAtMost(pool.size - 1)) near.add(j)
                    }
                    given = near.map { pool[it] }
                    AiBrain.question(words, forModel(given))
                }
                Scope.Intent.Outside -> { maxTokens = 90; AiBrain.question(words, emptyList(), outside = true) }
                Scope.Intent.Hello -> { maxTokens = 110; AiBrain.question(words, emptyList(), wasSearched = false) }
            }
        }
        val messages = listOf("system" to AiBrain.system(meFirst, language())) + history + listOf("user" to prompt)
        var raw = ""
        AiEngine.generate(messages, maxTokens = maxTokens, temperature = 0.15f).collect { piece ->
            raw += piece
            val shown = AiBrain.shown(raw)
            AiChatStore.live(turnId) { it.copy(text = shown) }
        }
        // What's waiting on the person shows under its own heading, so a line that only says it again goes.
        val asked = asks.flatMap { it.refs }.toSet()
        val points = AiBrain.lines(raw, given, meName).filter { p -> p.refs.isEmpty() || !p.refs.all { it in asked } }
        val text = points.joinToString("\n") { it.text }.ifBlank { AiBrain.shown(raw) }
        AiChatStore.update(turnId) { it.copy(text = text, points = points, asks = asks) }
    }
}
