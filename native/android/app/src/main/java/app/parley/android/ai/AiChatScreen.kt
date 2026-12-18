package app.parley.android.ai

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

/**
 * The Parley AI chat, as the website's (ai-chat.tsx drawn by assistant-chat.tsx): kept to the person's chats (Scope.kt). The box
 * takes a question; the bird's key beside it opens a sheet of chats and people to catch up on. The bird answers in a bubble:
 * typing dots, then its words or each point as it comes. A tap on a point opens the chat at that message; a hold copies.
 * With the on-device model (AiEngine) it writes in its own words; without it, the quick recap and the lines that answer.
 */
@Composable
fun AiChatScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val ctx = LocalContext.current
    LaunchedEffect(Unit) { AiEngine.init(ctx) }
    val engine by AiEngine.state.collectAsStateWithLifecycle()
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

    LaunchedEffect(turns.size, turns.lastOrNull()?.let { it.points.size + it.asks.size + it.text.length / 40 }) {
        if (turns.isNotEmpty()) list.animateScrollToItem(turns.size - 1 + 1)
    }

    fun work(turnId: String, block: suspend () -> Unit) {
        busy = turnId
        job = scope.launch {
            try {
                block()
            } catch (e: kotlinx.coroutines.CancellationException) {
                AiChatStore.update(turnId) { it.copy(stopped = true) }
                throw e
            } catch (_: Throwable) {
                AiChatStore.update(turnId) { t -> if (t.text.isEmpty() && t.points.isEmpty()) t.copy(text = t("thread.ai.notFound")) else t }
            } finally {
                busy = null
                pleased = true
            }
        }
    }

    fun ask(words: String) {
        if (busy != null) return
        AiChatStore.add(AiChatStore.Turn(user = true, text = words))
        val asked = Scope.intent(words, chatSubjects.map { Scope.Subject(it.id, it.kind, it.name) }, peopleSubjects.map { Scope.Subject(it.id, it.kind, it.name) })
        val subjectOf = { s: Scope.Subject? -> s?.let { x -> (chatSubjects + peopleSubjects).firstOrNull { it.id == x.id && it.kind == x.kind } } }
        when (asked) {
            Scope.Intent.Hello -> AiChatStore.add(AiChatStore.Turn(user = false, text = t("thread.ai.hi")))
            Scope.Intent.Outside -> AiChatStore.add(AiChatStore.Turn(user = false, text = t("thread.ai.tooMuch")))
            is Scope.Intent.CatchUp -> {
                val turn = AiChatStore.Turn(user = false, subject = subjectOf(asked.subject))
                AiChatStore.add(turn)
                work(turn.id) { AiWork.catchUp(turn.id, turn.subject, shown, meName, meFirst) }
            }
            is Scope.Intent.Ask -> {
                val turn = AiChatStore.Turn(user = false, subject = subjectOf(asked.subject))
                AiChatStore.add(turn)
                work(turn.id) { AiWork.answer(turn.id, asked.question, turn.subject, shown, meName, meFirst) }
            }
        }
    }

    fun pick(s: AiChatStore.Subject) {
        if (busy != null) return
        AiChatStore.add(AiChatStore.Turn(user = true, subject = s))
        val turn = AiChatStore.Turn(user = false, subject = s)
        AiChatStore.add(turn)
        work(turn.id) { AiWork.catchUp(turn.id, s, shown, meName, meFirst) }
    }

    LaunchedEffect(pleased) {
        if (pleased) { kotlinx.coroutines.delay(2400); pleased = false }
    }
    val mood = if (busy != null) FaceMood.Thinking else if (pleased) FaceMood.Happy else FaceMood.Idle
    val lastAnswer = turns.lastOrNull { !it.user }?.id

    Column(Modifier.fillMaxSize().background(c.background).windowInsetsPadding(WindowInsets.statusBars).imePadding()) {
        // Header: back, the bird, its name, and what it's reading while it works.
        Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            CircleButton(Lucide.arrowLeft, t("chats.backToChats")) { nav.pop() }
            Spacer(Modifier.width(8.dp))
            AssistantFace(38.dp, mood)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Txt("Parley AI", P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
                    Spacer(Modifier.width(6.dp))
                    AiBadge()
                }
                val reading = turns.firstOrNull { it.id == busy }
                if (reading != null) Txt(t("thread.ai.reading", "name" to (reading.subject?.name ?: t("chats.nav.chats"))), P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground, maxLines = 1)
            }
            var box by remember { mutableStateOf<Rect?>(null) }
            CircleButton(Lucide.ellipsis, t("common.more"), Modifier.onGloballyPositioned { box = it.boundsInWindow() }) {
                Menus.show(MenuSpec(buildList {
                    add(MenuItem("settings", t("assistant.chatSettings"), Lucide.settings2) { nav.push(Route.ChatSettings) })
                    if (turns.isNotEmpty()) add(MenuItem("clear", t("assistant.chatClear"), Lucide.trash, danger = true, divider = true) { job?.cancel(); AiChatStore.clear() })
                }, anchor = box))
            }
        }

        LazyColumn(Modifier.weight(1f).fillMaxWidth(), state = list, contentPadding = PaddingValues(horizontal = 12.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (turns.isEmpty()) item(key = "welcome") { Welcome(meFirst, engine) }
            items(turns, key = { it.id }) { turn ->
                if (turn.user) Asked(turn) else Answer(turn, live = turn.id == busy, face = if (turn.id == lastAnswer) mood else FaceMood.Idle, ctx = ctx) { r ->
                    val chatId = r.substringBefore('/')
                    val messageId = r.substringAfter('/', "")
                    if (chatId.isNotEmpty() && messageId.isNotEmpty()) nav.toThread(chatId, focus = messageId)
                }
            }
            item(key = "foot") { Spacer(Modifier.height(4.dp)) }
        }

        // The foot: the bird's catch-up key, the box, and send (stop while it writes).
        Row(
            Modifier.fillMaxWidth().windowInsetsPadding(WindowInsets.navigationBars).padding(start = 12.dp, end = 12.dp, top = 6.dp, bottom = 10.dp),
            verticalAlignment = Alignment.Bottom,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Box(
                Modifier.size(52.dp).semantics { contentDescription = t("thread.ai.catchUp"); role = Role.Button }
                    .press(enabled = busy == null) { showPicker(chatSubjects, peopleSubjects, ::pick) }.metal(c, CircleShape),
                contentAlignment = Alignment.Center,
            ) { Icon(Lucide.sparkles, c.metalText, size = 20.dp, stroke = 2f) }
            Row(
                Modifier.weight(1f).heightIn(min = 52.dp).clip(RoundedCornerShape(26.dp)).background(c.surface).padding(start = 16.dp, end = 6.dp, top = 6.dp, bottom = 6.dp),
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

@Composable
private fun Welcome(name: String, engine: AiEngine.State) {
    Column(Modifier.fillMaxWidth().padding(top = 48.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        AssistantFace(152.dp, FaceMood.Idle, plate = false)
        Spacer(Modifier.height(8.dp))
        Txt(t("thread.ai.hello", "name" to name), P.type.title.copy(fontSize = 28.sp), weight = FontWeight.SemiBold)
        // A phone that can't run the model (the website's line speaks of a browser) just gets quick recaps, with no notice.
        if (engine.phase != AiEngine.Phase.Unknown && engine.phase != AiEngine.Phase.Unsupported && !AiEngine.downloaded) {
            Spacer(Modifier.height(24.dp))
            EngineCard(engine, Modifier.widthIn(max = 420.dp).fillMaxWidth())
        }
    }
}

/** catch-up.tsx EngineCard: the model's download, with its size and progress; a line where this phone can't run it. */
@Composable
fun EngineCard(engine: AiEngine.State, modifier: Modifier = Modifier) {
    val c = P.colors
    if (engine.phase == AiEngine.Phase.Unsupported) {
        Txt(t("assistant.unsupported"), P.type.footnote, color = c.mutedForeground, modifier = modifier)
        return
    }
    val size = app.parley.android.data.Fmt.bytes(engine.choice.bytes)
    Column(modifier.clip(RoundedCornerShape(22.dp)).glass(c, RoundedCornerShape(22.dp)).padding(16.dp)) {
        Txt(t("assistant.getTitle"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.SemiBold)
        Spacer(Modifier.height(4.dp))
        Txt(t("assistant.getBody"), P.type.footnote, color = c.mutedForeground)
        if (engine.problem == AiEngine.Problem.Network) Txt(t("assistant.problemNetwork"), P.type.footnote, color = c.danger, modifier = Modifier.padding(top = 6.dp))
        if (engine.problem == AiEngine.Problem.Space) Txt(t("assistant.problemSpace", "size" to size), P.type.footnote, color = c.danger, modifier = Modifier.padding(top = 6.dp))
        Spacer(Modifier.height(14.dp))
        if (engine.phase == AiEngine.Phase.Downloading) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Box(Modifier.fillMaxWidth().height(6.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.1f))) {
                        Box(Modifier.fillMaxWidth(engine.progress.coerceAtLeast(0.02f)).height(6.dp).clip(CircleShape).metal(c, CircleShape))
                    }
                    Spacer(Modifier.height(6.dp))
                    val done = app.parley.android.data.Fmt.bytes((engine.progress * engine.total).toLong())
                    Txt(t("assistant.downloading", "done" to done, "size" to app.parley.android.data.Fmt.bytes(engine.total)), P.type.caption, color = c.mutedForeground)
                }
                Spacer(Modifier.width(10.dp))
                CircleButton(Lucide.x, t("assistant.cancel"), size = 32.dp, iconSize = 16.dp) { AiEngine.cancelDownload() }
            }
        } else {
            Row(
                Modifier.height(40.dp).clip(CircleShape).press { AiEngine.startDownload() }.metal(c, CircleShape).padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Icon(Lucide.download, c.metalText, size = 16.dp, stroke = 2f)
                Txt(t("assistant.download", "size" to size), P.type.footnote, color = c.metalText, weight = FontWeight.SemiBold)
            }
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

@Composable
private fun Answer(turn: AiChatStore.Turn, live: Boolean, face: FaceMood, ctx: Context, onJump: (String) -> Unit) {
    val c = P.colors
    val waiting = live && turn.text.isEmpty() && turn.points.isEmpty() && turn.asks.isEmpty()
    val nothing = !live && turn.text.isEmpty() && turn.points.isEmpty() && turn.asks.isEmpty()
    Row(Modifier.fillMaxWidth().padding(end = 36.dp), verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        AssistantFace(34.dp, face)
        Column(
            Modifier.clip(RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp, bottomEnd = 18.dp, bottomStart = 6.dp)).background(c.bubbleIn)
                .pointerInput(turn.id) { detectTapGestures(onLongPress = { copy(ctx, turn) }) }
                .animateContentSize()
                .padding(horizontal = if (waiting) 16.dp else 12.dp, vertical = if (waiting) 14.dp else 8.dp),
        ) {
            when {
                waiting -> TypingDots(c.mutedForeground)
                nothing -> Txt(t("thread.ai.nothing"), P.type.body, color = c.mutedForeground)
                else -> {
                    if (turn.text.isNotEmpty()) BasicText(bold(turn.text), style = P.type.body.copy(color = c.foreground, lineHeight = 22.sp), modifier = Modifier.padding(horizontal = 2.dp, vertical = 2.dp))
                    if (turn.text.isNotEmpty() && turn.points.isNotEmpty()) Box(Modifier.padding(vertical = 6.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.08f)))
                    turn.points.forEachIndexed { i, p -> PointRow(p, i, ask = false, onJump) }
                    if (turn.asks.isNotEmpty()) {
                        if (turn.points.isNotEmpty() || turn.text.isNotEmpty()) Box(Modifier.padding(top = 6.dp, bottom = 8.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.08f)))
                        Txt(t("thread.ai.waiting"), P.type.caption.copy(fontSize = 12.5.sp), color = c.badge, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp, bottom = 2.dp))
                        turn.asks.forEachIndexed { i, p -> PointRow(p, turn.points.size + i, ask = true, onJump) }
                    }
                    if (turn.stopped) Txt(t("thread.ai.stopped"), P.type.caption, color = c.mutedForeground, modifier = Modifier.padding(start = 6.dp, top = 2.dp))
                }
            }
        }
    }
}

@Composable
private fun PointRow(p: Recap.Point, index: Int, ask: Boolean, onJump: (String) -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val shown = remember(p.text) { Animatable(if (still) 1f else 0f) }
    LaunchedEffect(p.text) { if (!still) shown.animateTo(1f, spring(dampingRatio = 0.85f, stiffness = 420f)) }
    val words = buildAnnotatedString {
        p.where?.let { withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) { append(it); append(" ") } }
        append(bold(p.text))
    }
    Row(
        Modifier.fillMaxWidth().graphicsLayer { alpha = shown.value.coerceIn(0f, 1f); translationY = (1f - shown.value) * 6.dp.toPx() }
            .clip(RoundedCornerShape(10.dp)).press(scaleTo = 0.98f) { p.refs.firstOrNull()?.let(onJump) }.padding(horizontal = 6.dp, vertical = 4.dp),
        verticalAlignment = Alignment.Top,
    ) {
        Box(Modifier.padding(top = 8.dp).size(6.dp).clip(CircleShape).background(if (ask) c.badge else c.foreground.copy(alpha = 0.3f)))
        Spacer(Modifier.width(10.dp))
        BasicText(words, style = P.type.body.copy(color = c.foreground, fontSize = 15.5.sp, lineHeight = 22.sp))
    }
}

/** **bold** as the model writes names and times; nothing else is marked up. */
private fun bold(text: String): AnnotatedString = buildAnnotatedString {
    var rest = text
    while (true) {
        val a = rest.indexOf("**")
        val b = if (a >= 0) rest.indexOf("**", a + 2) else -1
        if (a < 0 || b < 0) { append(rest); break }
        append(rest.substring(0, a))
        withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) { append(rest.substring(a + 2, b)) }
        rest = rest.substring(b + 2)
    }
}

private fun copy(ctx: Context, turn: AiChatStore.Turn) {
    val lines = (turn.points + turn.asks).map { "• " + (it.where?.let { w -> "$w: " } ?: "") + it.text.replace("**", "") }
    val text = listOfNotNull(turn.subject?.name, turn.text.replace("**", "").ifEmpty { null }).plus(lines).joinToString("\n")
    (ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("Parley AI", text))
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

/** The work behind the chat: catching up and finding what was said, on the device. */
object AiWork {
    private const val PERSON_LINES = 120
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

    private fun linesFor(subject: AiChatStore.Subject?, chats: List<uniffi.parley_core.ChatRow>, meName: String): Pair<List<Recap.Line>, Boolean> {
        if (subject?.kind == "chat") {
            val chat = chats.firstOrNull { it.id == subject.id } ?: return emptyList<Recap.Line>() to false
            val (lines, from) = linesOf(chat, meName)
            return Recap.unread(lines, from) to (chat.kind != "direct")
        }
        if (subject?.kind == "person") {
            val all = ArrayList<Recap.Line>()
            val repo = ParleyApp.instance.repo
            for (chat in chats) {
                val direct = chat.kind == "direct" && subject.id in chat.memberIds
                if (!direct && subject.id !in chat.memberIds) continue
                val messages = repo.engine.messages(chat.id, null, 400L)
                val byId = messages.associateBy { ref(chat.id, it.id) }
                for (l in Recap.lines(messages, meName).map { it.copy(id = ref(chat.id, it.id)) }) if (direct || byId[l.id]?.senderId == subject.id) all.add(l)
            }
            return all.takeLast(PERSON_LINES) to false
        }
        val all = ArrayList<Recap.Line>()
        for (chat in chats) all.addAll(linesOf(chat, meName).first.takeLast(SEARCH_PER_CHAT))
        return all to true
    }

    private fun language() = languageInfo(Words.language).name

    suspend fun catchUp(turnId: String, subject: AiChatStore.Subject?, chats: List<uniffi.parley_core.ChatRow>, meName: String, meFirst: String) {
        if (subject == null) {
            val points = ArrayList<Recap.Point>()
            val asks = ArrayList<Recap.Point>()
            for (chat in chats.filter { it.unread > 0 }.sortedByDescending { it.unread }.take(5)) {
                val (lines, from) = withContext(Dispatchers.IO) { linesOf(chat, meName) }
                val scoped = Recap.unread(lines, from)
                val q = Recap.quick(scoped, meName, 2)
                Recap.tidy(q.points, scoped, meName).forEach { points.add(it.copy(where = chat.name)) }
                Recap.tidy(q.asks, scoped, meName).forEach { asks.add(it.copy(where = chat.name)) }
                AiChatStore.update(turnId) { it.copy(points = points.toList(), asks = asks.toList()) }
            }
            return
        }
        val (lines, many) = withContext(Dispatchers.IO) { linesFor(subject, chats, meName) }
        val quick = Recap.quick(lines, meName)
        val names = { ps: List<Recap.Point> -> ps.map { it.copy(where = if (many) it.where?.substringBefore(' ') else null) } }
        val asks = names(Recap.tidy(quick.asks, lines, meName))
        val quickPoints = names(Recap.tidy(quick.points, lines, meName))
        if (!AiEngine.downloaded || lines.size < 3) {
            AiChatStore.update(turnId) { it.copy(points = quickPoints, asks = asks) }
            return
        }
        val (system, user) = Recap.buildPrompt(lines, meFirst, language(), many || subject.kind == "person")
        var answer = ""
        var count = 0
        AiEngine.generate(system, user).collect { piece ->
            answer += piece
            val done = answer.substring(0, answer.lastIndexOf('\n') + 1)
            val points = Recap.groundRecap(Recap.parseAnswer(done, lines), lines, meName)
            if (points.size != count) {
                count = points.size
                AiChatStore.update(turnId) { it.copy(points = points) }
            }
        }
        val points = Recap.groundRecap(Recap.parseAnswer(answer, lines), lines, meName)
        AiChatStore.update(turnId) { it.copy(points = points.ifEmpty { quickPoints }, asks = asks) }
    }

    suspend fun answer(turnId: String, question: String, subject: AiChatStore.Subject?, chats: List<uniffi.parley_core.ChatRow>, meName: String, meFirst: String) {
        val (lines, _) = withContext(Dispatchers.IO) { linesFor(subject, chats, meName) }
        val found = Scope.findLines(question, lines, 4, listOfNotNull(subject?.name))
        if (found.isEmpty()) {
            AiChatStore.update(turnId) { it.copy(text = t("thread.ai.notFound")) }
            return
        }
        val chatOf = { id: String -> chats.firstOrNull { it.id == id.substringBefore('/') } }
        val withChats = subject == null || subject.kind == "person"
        // As the plan stands: a line found with the change to it after, as one point (Recap.withChanges, Recap.tidy).
        val asked = Recap.withChanges(found, lines)
        val tidied = Recap.tidy(asked.map { Recap.Point(it.text, listOf(it.id)) }, lines, meName)
        val byId = lines.associateBy { it.id }
        val sources = tidied.map { p ->
            val l = byId[p.refs.last()]
            val chat = l?.let { chatOf(it.id) }
            // A one-to-one chat's name is the person: their name once, not twice.
            val who = if (l != null && !l.mine && chat?.kind != "direct") l.who.substringBefore(' ') else ""
            p.copy(where = listOf(if (withChats) chat?.name.orEmpty() else "", who).filter { it.isNotEmpty() }.joinToString(" · ").ifEmpty { null })
        }
        if (!AiEngine.downloaded) {
            AiChatStore.update(turnId) { it.copy(points = sources.take(3)) }
            return
        }
        val index = lines.withIndex().associate { it.value.id to it.index }
        val near = sortedSetOf<Int>()
        for (l in asked) {
            val i = index[l.id] ?: 0
            for (j in (i - 2).coerceAtLeast(0)..(i + 2).coerceAtMost(lines.size - 1)) near.add(j)
        }
        val context = near.map { lines[it] }
        val (system, user) = Scope.askPrompt(question, context, meFirst, language())
        var text = ""
        val cite = Regex("\\s*\\[\\d+(?:\\]\\[\\d+)*\\]")
        AiEngine.generate(system, user, maxTokens = 160).collect { piece ->
            text += piece
            val shown = text.replace(cite, "").trim()
            if (!shown.startsWith("NOT")) AiChatStore.update(turnId) { it.copy(text = shown) }
        }
        val clean = text.replace(Regex("<think>[\\s\\S]*?</think>"), "").replace(cite, "").trim()
        if (clean.isEmpty() || clean.contains("NOT FOUND", ignoreCase = true)) AiChatStore.update(turnId) { it.copy(text = "", points = sources.take(3)) }
        else AiChatStore.update(turnId) { it.copy(text = clean, points = sources.take(2)) }
    }
}
