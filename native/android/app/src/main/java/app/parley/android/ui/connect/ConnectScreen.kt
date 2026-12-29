package app.parley.android.ui.connect

import androidx.compose.ui.draw.drawWithContent
import androidx.compose.foundation.layout.fillMaxHeight
import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.hinted
import androidx.compose.ui.layout.layout
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.input.pointer.pointerInput
import app.parley.android.ui.components.bleed
import app.parley.android.ui.components.foldAway
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.TabBarClearance
import app.parley.android.ui.components.Art
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.EmptyState
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.TitledList
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// people.tsx, as the website has it: Connect. For you (the people it suggests, each with why) and Requests (asked and
// asking). Set up in a sheet of four steps (meet-setup.tsx); everything a card says is the server's facts, worded here.

private const val HIDE_DAYS = 30
private const val NOTE_MAX = 140
private const val MAX_LANGUAGES = 8
private const val MAX_INTERESTS = 12
private val AREA_RANGES = listOf(2, 10, 25, 50)

/** lib/meet.ts WORLD_LANGUAGES: code, English name, its own name. */
private val WORLD_LANGUAGES = listOf(
    Triple("en", "English", "English"), Triple("hi", "Hindi", "हिन्दी"), Triple("bn", "Bengali", "বাংলা"), Triple("gu", "Gujarati", "ગુજરાતી"),
    Triple("pa", "Punjabi", "ਪੰਜਾਬੀ"), Triple("ta", "Tamil", "தமிழ்"), Triple("te", "Telugu", "తెలుగు"), Triple("mr", "Marathi", "मराठी"),
    Triple("kn", "Kannada", "ಕನ್ನಡ"), Triple("ml", "Malayalam", "മലയാളം"), Triple("ur", "Urdu", "اردو"), Triple("es", "Spanish", "Español"),
    Triple("fr", "French", "Français"), Triple("pt", "Portuguese", "Português"), Triple("ar", "Arabic", "العربية"), Triple("fa", "Persian", "فارسی"),
    Triple("tr", "Turkish", "Türkçe"), Triple("de", "German", "Deutsch"), Triple("it", "Italian", "Italiano"), Triple("nl", "Dutch", "Nederlands"),
    Triple("sv", "Swedish", "Svenska"), Triple("pl", "Polish", "Polski"), Triple("ru", "Russian", "Русский"), Triple("uk", "Ukrainian", "Українська"),
    Triple("el", "Greek", "Ελληνικά"), Triple("he", "Hebrew", "עברית"), Triple("zh", "Chinese", "中文"), Triple("ja", "Japanese", "日本語"),
    Triple("ko", "Korean", "한국어"), Triple("vi", "Vietnamese", "Tiếng Việt"), Triple("th", "Thai", "ไทย"), Triple("id", "Indonesian", "Bahasa Indonesia"),
    Triple("ms", "Malay", "Bahasa Melayu"), Triple("tl", "Filipino", "Filipino"), Triple("sw", "Swahili", "Kiswahili"), Triple("am", "Amharic", "አማርኛ"),
    Triple("ha", "Hausa", "Hausa"), Triple("yo", "Yoruba", "Yorùbá"), Triple("ig", "Igbo", "Igbo"), Triple("zu", "Zulu", "isiZulu"),
)
private val QUICK_LANGUAGES = listOf("en", "hi", "bn", "ta", "te", "mr", "gu", "pa", "kn", "ml", "ur", "es", "fr", "pt", "ar")
private val LANGUAGE_ORDER = QUICK_LANGUAGES + WORLD_LANGUAGES.map { it.first }.filter { it !in QUICK_LANGUAGES }
private fun nativeName(code: String) = WORLD_LANGUAGES.firstOrNull { it.first == code }?.third ?: code
private fun englishName(code: String) = WORLD_LANGUAGES.firstOrNull { it.first == code }?.second ?: code
/** The name shown under a language: in the language Parley is in, as the website shows it. */
private fun hereName(code: String) = app.parley.android.data.languageHere(if (code == "tl") "fil" else code, englishName(code))

/** meet-editors.tsx INTEREST_THEMES: each theme's interests, in its order. */
private val INTEREST_THEMES: List<Pair<String, List<String>>> = listOf(
    "meet.interestGroup.sport" to listOf("cricket", "football", "kabaddi", "badminton", "basketball", "tennis", "running", "swimming", "fitness", "yoga", "meditation", "martialArts", "hiking", "cycling"),
    "meet.interestGroup.screen" to listOf("music", "singing", "instruments", "dance", "movies", "tv", "anime", "comedy", "theatre", "podcasts", "gaming"),
    "meet.interestGroup.create" to listOf("art", "photography", "design", "crafts", "writing", "poetry", "books", "fashion"),
    "meet.interestGroup.home" to listOf("cooking", "baking", "food", "coffee", "gardening", "diy", "pets", "parenting"),
    "meet.interestGroup.learn" to listOf("coding", "business", "investing", "science", "space", "psychology", "philosophy", "history", "learnLanguages", "chess"),
    "meet.interestGroup.world" to listOf("travel", "nature", "camping", "cars", "motorbikes", "environment", "volunteering", "faith"),
)
private val INTEREST_ORDER = INTEREST_THEMES.flatMap { it.second }
private fun interestIcon(key: String) = app.parley.android.ui.icons.ObjectIcons.of(key)
private fun interestLabel(key: String) = t("meet.interest.$key")

/** The person's own Connect profile (state.meet): languages, interests, area, who can find them. */
private fun meetOf(): JSONObject = runCatching { JSONObject(ParleyApp.instance.repo.engine.single("meet")) }.getOrNull() ?: JSONObject()
private fun JSONObject.strings(k: String) = optJSONArray(k)?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()

/** act({ type: "meet", patch }): saved as each choice is made. */
private fun saveMeet(patch: JSONObject, after: () -> Unit = {}) {
    val repo = ParleyApp.instance.repo
    repo.scope.launch {
        repo.tried { repo.engine.act(JSONObject().put("type", "meet").put("patch", patch).toString()) }
        after()
    }
}

private fun first(name: String) = name.split(" ").firstOrNull()?.ifEmpty { null } ?: name

@Composable
fun ConnectScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    var meetTick by remember { mutableIntStateOf(0) }
    val meet = remember(app.parley.android.ui.changedTick(), chats, meetTick) { meetOf() }
    val hasProfile = meet.optJSONObject("area") != null || meet.strings("languages").isNotEmpty() || meet.strings("interests").isNotEmpty()
    var tab by rememberSaveable { mutableStateOf("for-you") }
    var filter by rememberSaveable { mutableStateOf("all") }
    var interest by rememberSaveable { mutableStateOf<String?>(null) }
    var reload by remember { mutableIntStateOf(0) }
    var cards by remember { mutableStateOf<List<JSONObject>?>(null) }
    var cardsFailed by remember { mutableStateOf(false) }
    var lists by remember { mutableStateOf<Pair<List<JSONObject>, List<JSONObject>>?>(null) }
    var listsFailed by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val pickingInterest = filter == "interests" && interest == null
    val setup = { meetSetupSheet { meetTick++; reload++ } }
    val bump: () -> Unit = { reload++ }

    LaunchedEffect(filter, interest, reload, meet.toString()) {
        if (pickingInterest || !hasProfile) return@LaunchedEffect
        val args = JSONArray().put(filter)
        if (filter == "interests") args.put(interest)
        val list = repo.actionList("meetPeople", args.toString())
        if (list == null) { cardsFailed = true; return@LaunchedEffect }
        cardsFailed = false
        cards = (0 until list.length()).map { list.getJSONObject(it) }
    }
    LaunchedEffect(Unit) { repo.linkEvents.collect { if (it.has("connections")) reload++ } }
    LaunchedEffect(reload) {
        val res = repo.action("meetRequests", "[]")
        if (res == null) { listsFailed = true; return@LaunchedEffect }
        listsFailed = false
        fun of(k: String) = res.optJSONArray(k)?.let { a -> (0 until a.length()).map { a.getJSONObject(it) } }.orEmpty()
        lists = of("incoming") to of("outgoing")
    }
    val requests = lists?.first?.size ?: 0

    fun notNow(card: JSONObject) {
        cards = cards?.filter { it.optString("id") != card.optString("id") }
        scope.launch {
            val res = repo.action("notNowPerson", JSONArray().put(card.optString("id")).toString())
            if (res == null || (res.has("ok") && !res.optBoolean("ok"))) { Toasts.show(app.parley.android.ui.settings.failText(res)); bump() }
            else Toasts.show(t("meet.hidden", "name" to first(card.optString("name")), "days" to HIDE_DAYS))
        }
    }
    fun takeBack(card: JSONObject) {
        val id = card.optString("requestId").ifEmpty { return }
        scope.launch {
            val res = repo.action("takeBackAsk", JSONArray().put(id).toString())
            if (res == null || !res.optBoolean("ok")) { Toasts.show(app.parley.android.ui.settings.failText(res)); return@launch }
            Toasts.show(t("meet.requests.takenBack")); bump()
        }
    }
    fun answer(card: JSONObject, action: String) {
        val id = card.optString("requestId").ifEmpty { return }
        scope.launch {
            val res = repo.action("answerAsk", JSONArray().put(id).put(action).toString())
            if (res == null || !res.optBoolean("ok")) { Toasts.show(app.parley.android.ui.settings.failText(res)); bump(); return@launch }
            if (action == "decline") { Toasts.show(t("meet.requests.declined")); bump(); return@launch }
            res.optString("chatId").takeIf { it.isNotEmpty() }?.let { chatId ->
                Toasts.show(t("meet.requests.accepted", "name" to card.optString("name")))
                repo.refresh()
                nav.toThread(chatId)
            }
        }
    }

    var moreAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    TitledList(
        t("meet.people.title"),
        bottom = TabBarClearance,
        actions = {
            CircleButton(Lucide.ellipsis, t("common.more"), Modifier.boundsInto { moreAt = it }) {
                Menus.show(MenuSpec(listOf(MenuItem("settings", t("meet.people.emptyButton"), Lucide.settings2) { setup() }), anchor = moreAt))
            }
        },
    ) {
        item(key = "tabs") {
            Box(Modifier.padding(horizontal = 16.dp)) {
                Segmented(listOf("for-you" to t("meet.people.forYou"), "requests" to if (requests > 0) "${t("meet.people.requests")} · ${Fmt.number(requests)}" else t("meet.people.requests")), tab) { tab = it }
            }
        }
        if (tab == "for-you") {
            if (hasProfile) item(key = "filters") {
                Column {
                    // The same sliding pill as the chats' folders.
                    app.parley.android.ui.components.SlidingChips(
                        listOf("all" to "meet.people.all", "nearby" to "meet.people.nearby", "languages" to "meet.people.languages", "interests" to "meet.people.interests").map { (v, k) -> app.parley.android.ui.components.ChipChoice(v, t(k)) },
                        filter, height = 36.dp, padding = PaddingValues(start = 16.dp, end = 16.dp, top = 24.dp, bottom = 8.dp),
                    ) { filter = it }
                    app.parley.android.ui.components.Folds(filter == "interests") { InterestRows(interest) { k -> interest = if (interest == k) null else k } }
                }
            }
            item(key = "for-you") {
                Box(Modifier.padding(top = 16.dp)) {
                    when {
                        !hasProfile -> EmptyState(Art.People, t("meet.people.setupTitle"), null, tight = true) {
                            Spacer(Modifier.height(20.dp)); Button(t("meet.people.setupButton"), onClick = setup)
                        }
                        pickingInterest -> EmptyState(Art.People, t("meet.people.interestPick"), null, tight = true)
                        cardsFailed -> EmptyState(Art.Offline, t("meet.people.loadFailed"), null, tight = true) { Spacer(Modifier.height(20.dp)); Button(t("meet.people.retry"), kind = ButtonKind.Glass, onClick = bump) }
                        cards == null -> app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Cards, 3)
                        cards!!.isEmpty() -> EmptyState(Art.People, t("meet.people.emptyTitle"), null, tight = true) { Spacer(Modifier.height(20.dp)); Button(t("meet.people.emptyButton"), kind = ButtonKind.Glass, onClick = setup) }
                        else -> Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            cards!!.forEach { card ->
                                PersonView(card) {
                                    Row(Modifier.padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Button(t("meet.card.sayHi"), Modifier.weight(1f), small = true, icon = Lucide.hand) { sayHiSheet(card) { Toasts.show(t("meet.sayHi.sent", "name" to card.optString("name"))); bump() } }
                                        Button(t("meet.card.notNow"), kind = ButtonKind.Glass, small = true) { notNow(card) }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        } else item(key = "requests") {
            val l = lists
            Box(Modifier.padding(top = 16.dp)) {
                when {
                    listsFailed -> EmptyState(Art.Offline, t("meet.people.loadFailed"), null, tight = true) { Spacer(Modifier.height(20.dp)); Button(t("meet.people.retry"), kind = ButtonKind.Glass, onClick = bump) }
                    l == null -> app.parley.android.ui.components.Skeleton(app.parley.android.ui.components.SkeletonKind.Rows, 4)
                    l.first.isEmpty() && l.second.isEmpty() -> EmptyState(Art.Requests, t("meet.requests.emptyTitle"), t("meet.requests.emptyText"), tight = true)
                    else -> Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(28.dp)) {
                        if (l.first.isNotEmpty()) Column {
                            Heading(t("meet.requests.incoming"))
                            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                l.first.forEach { card ->
                                    PersonView(card) {
                                        card.optString("note").takeIf { it.isNotBlank() }?.let { Note(it) }
                                        Row(Modifier.padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            Button(t("meet.requests.accept"), Modifier.weight(1f), small = true) { answer(card, "accept") }
                                            Button(t("meet.requests.decline"), Modifier.weight(1f), kind = ButtonKind.Glass, small = true) { answer(card, "decline") }
                                        }
                                        Row(Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.End) {
                                            Button(t("meet.requests.block"), kind = ButtonKind.Danger, small = true) { blockSheet(card) { bump() } }
                                        }
                                    }
                                }
                            }
                        }
                        if (l.second.isNotEmpty()) Column {
                            Heading(t("meet.requests.outgoing"))
                            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                l.second.forEach { card ->
                                    PersonView(card) {
                                        card.optString("note").takeIf { it.isNotBlank() }?.let { Note(it) }
                                        if (card.optString("relation") == "requested") Row(Modifier.fillMaxWidth().padding(top = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                                            Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                                Icon(Lucide.clock, P.colors.mutedForeground, size = 14.dp, stroke = 1.9f)
                                                Txt(t("meet.requests.waiting"), P.type.footnote.copy(fontSize = 13.sp), color = P.colors.mutedForeground, weight = FontWeight.Medium)
                                            }
                                            Button(t("meet.card.takeBack"), kind = ButtonKind.Glass, small = true) { takeBack(card) }
                                        } else Txt(t("meet.requests.notAccepted", "days" to HIDE_DAYS), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 21.sp), color = P.colors.mutedForeground, modifier = Modifier.padding(top = 16.dp))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun Heading(text: String) = Txt(text, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, end = 4.dp, bottom = 10.dp))

/** meet-editors.tsx Chip: a pill you press, glass, or metal when picked. */
@Composable
private fun MeetChip(text: String, selected: Boolean, enabled: Boolean = true, lead: app.parley.android.ui.icons.LineIcon? = null, onClick: () -> Unit) {
    val c = P.colors
    Row(
        Modifier.height(36.dp).alpha(if (enabled) 1f else 0.4f).then(if (selected) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape))
            .semantics { role = Role.Button }.press(enabled = enabled, scaleTo = 0.96f, onClick = onClick).padding(start = if (lead != null) 12.dp else 14.dp, end = 14.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        lead?.let { Icon(it, if (selected) c.metalText else c.foreground, size = 16.dp, stroke = 1.9f) }
        Txt(text, P.type.body.copy(fontSize = 14.sp, lineHeight = 18.sp), color = if (selected) c.metalText else c.foreground, weight = FontWeight.Medium, maxLines = 1)
    }
}

/** InterestRows: the six themes along a row, the chosen theme's interests under it, in a row that scrolls sideways. */
@Composable
private fun InterestRows(picked: String?, onPick: (String) -> Unit) {
    var theme by remember { mutableIntStateOf(INTEREST_THEMES.indexOfFirst { th -> picked in th.second }.coerceAtLeast(0)) }
    Column(Modifier.padding(top = 10.dp)) {
        ThemeRow(theme, picked = { i -> picked != null && picked in INTEREST_THEMES[i].second }, count = null, edge = 16.dp) { theme = it }
        app.parley.android.ui.components.SlidingChips(
            INTEREST_THEMES[theme].second.map { k -> app.parley.android.ui.components.ChipChoice(k, interestLabel(k), icon = interestIcon(k)) },
            picked, height = 36.dp,
        ) { onPick(it) }
    }
}

/** The themes, a quiet glass light under the one shown. */
@Composable
private fun ThemeRow(theme: Int, picked: (Int) -> Boolean, count: ((Int) -> Int)?, edge: Dp = 0.dp, onTheme: (Int) -> Unit) {
    // The quiet glass light slides from theme to theme on the chats' folders' spring.
    app.parley.android.ui.components.SlidingChips(
        INTEREST_THEMES.mapIndexed { i, th -> app.parley.android.ui.components.ChipChoice(i.toString(), t(th.first), badge = count?.invoke(i)?.takeIf { it > 0 }?.let { Fmt.number(it) }, dot = picked(i)) },
        theme.toString(), height = 32.dp, padding = PaddingValues(horizontal = edge), quiet = true,
    ) { onTheme(it.toInt()) }
}

/** PersonView: one person on a glass card, with why they are here and what can be done. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun PersonView(card: JSONObject, actions: @Composable () -> Unit) {
    val c = P.colors
    val name = card.optString("name")
    val km = if (card.isNull("km")) null else card.optDouble("km")
    val away = km?.let { if (it < 1) t("meet.card.nearAway") else t("meet.card.away", "km" to it.toInt()) }
    val near = km != null && km < 1
    val where = listOfNotNull(if (near) null else card.optString("areaLabel").ifEmpty { null }, away).joinToString(" · ")
    Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(16.dp)) {
        Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Avatar(name, card.optInt("hue"), card.optString("photo"), 52.dp, online = card.optBoolean("online"))
            Column(Modifier.weight(1f).padding(top = 2.dp)) {
                Txt(name, P.type.headline.copy(fontSize = 16.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, maxLines = 1)
                Txt("@" + card.optString("handle") + if (where.isNotEmpty()) " · $where" else "", P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 2.dp))
                card.optString("about").takeIf { it.isNotBlank() }?.let { Txt(it, P.type.body.copy(fontSize = 14.sp, lineHeight = 19.25.sp), color = c.foreground.copy(alpha = 0.8f), maxLines = 2, modifier = Modifier.padding(top = 6.dp)) }
            }
            if (!card.isNull("sentAt") && card.has("sentAt")) Txt(sentAgo(card.optLong("sentAt")), P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
        }
        val reasons = card.optJSONArray("reasons")
        if (reasons != null && reasons.length() > 0) {
            Spacer(Modifier.height(12.dp))
            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                for (i in 0 until reasons.length()) {
                    val r = reasons.getJSONObject(i)
                    val (icon, tint) = reasonLook(r.optString("kind"), c.dark)
                    Row(Modifier.clip(CircleShape).background(tint.first).padding(horizontal = 10.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(icon, tint.second, size = 15.dp, stroke = 2f)
                        Txt(reasonText(r), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), weight = FontWeight.Medium, maxLines = 1)
                    }
                }
            }
        }
        actions()
    }
}

/** A soft tint per kind of reason (Tailwind's sky, emerald, rose and amber), so each icon stands out from the glass. */
private fun reasonLook(kind: String, dark: Boolean): Pair<LineIcon, Pair<Color, Color>> = when (kind) {
    "nearby" -> Lucide.mapPin to (Color(0xFF0EA5E9).copy(alpha = 0.15f) to if (dark) Color(0xFF7DD3FC) else Color(0xFF0369A1))
    "language" -> Lucide.languages to (Color(0xFF10B981).copy(alpha = 0.15f) to if (dark) Color(0xFF6EE7B7) else Color(0xFF047857))
    "interest" -> Lucide.heart to (Color(0xFFF43F5E).copy(alpha = 0.15f) to if (dark) Color(0xFFFDA4AF) else Color(0xFFBE123C))
    else -> Lucide.users to (Color(0xFFF59E0B).copy(alpha = 0.2f) to if (dark) Color(0xFFFCD34D) else Color(0xFFB45309))
}

/** What a reason says, in the reader's language: the server gives the facts. */
private fun reasonText(r: JSONObject): String {
    fun list(k: String) = r.optJSONArray(k)?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
    return when (r.optString("kind")) {
        "nearby" -> if (r.optDouble("km") < 1) t("meet.reason.nearbyUnder") else t("meet.reason.nearby", "km" to r.optDouble("km").toInt())
        "language" -> t("meet.reason.language", "languages" to app.parley.android.ui.chats.nameList(list("codes").map { nativeName(it) }))
        "interest" -> t("meet.reason.interest", "interests" to app.parley.android.ui.chats.nameList(list("items").map { interestLabel(it) }))
        else -> t("meet.reason.mutual", "count" to r.optInt("count"))
    }
}

/** "3 min ago", "2 days ago". */
private fun sentAgo(at: Long): String {
    val f = android.icu.text.RelativeDateTimeFormatter.getInstance(Fmt.javaLocale)
    val minutes = Math.max(0, Math.round((System.currentTimeMillis() - at) / 60_000.0))
    if (minutes < 1) return f.format(android.icu.text.RelativeDateTimeFormatter.Direction.PLAIN, android.icu.text.RelativeDateTimeFormatter.AbsoluteUnit.NOW)
    if (minutes < 60) return f.format(minutes.toDouble(), android.icu.text.RelativeDateTimeFormatter.Direction.LAST, android.icu.text.RelativeDateTimeFormatter.RelativeUnit.MINUTES)
    val hours = Math.round(minutes / 60.0)
    if (hours < 24) return f.format(hours.toDouble(), android.icu.text.RelativeDateTimeFormatter.Direction.LAST, android.icu.text.RelativeDateTimeFormatter.RelativeUnit.HOURS)
    return f.format(Math.round(hours / 24.0).toDouble(), android.icu.text.RelativeDateTimeFormatter.Direction.LAST, android.icu.text.RelativeDateTimeFormatter.RelativeUnit.DAYS)
}

@Composable
private fun Note(text: String) {
    Box(Modifier.padding(top = 14.dp).fillMaxWidth().glass(P.colors, RoundedCornerShape(20.dp), shadow = false).padding(horizontal = 14.dp, vertical = 10.dp)) {
        Txt(text, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 23.5.sp))
    }
}

/** SayHiSheet: a short note with the ask (up to 140 characters). */
private fun sayHiSheet(card: JSONObject, onSent: () -> Unit) {
    val repo = ParleyApp.instance.repo
    Sheets.show(t("meet.sayHi.title", "name" to first(card.optString("name")))) { close ->
        val c = P.colors
        var note by remember { mutableStateOf("") }
        var busy by remember { mutableStateOf(false) }
        var error by remember { mutableStateOf<String?>(null) }
        val scope = rememberCoroutineScope()
        Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Column {
                Txt(t("meet.sayHi.noteLabel"), P.type.footnote.copy(fontSize = 13.sp), weight = FontWeight.Medium, modifier = Modifier.padding(start = 2.dp, bottom = 8.dp))
                Box(Modifier.fillMaxWidth().heightIn(min = 104.dp).fieldGlass(c, many = true).padding(horizontal = 20.dp, vertical = 14.dp)) {
                    val hint = app.parley.android.ui.components.rememberHint()
                    if (note.isEmpty()) hint.Show { Txt(t("meet.sayHi.notePlaceholder"), P.type.body.copy(fontSize = 16.sp, lineHeight = 26.sp), color = c.mutedForeground) }
                    BasicTextField(note, { if (it.length <= NOTE_MAX) note = it }, textStyle = P.type.body.copy(fontSize = 16.sp, lineHeight = 26.sp, color = c.foreground), cursorBrush = SolidColor(c.foreground), modifier = Modifier.hinted(hint).fillMaxWidth().semantics { contentDescription = t("meet.sayHi.noteLabel") })
                }
                Txt(t("meet.sayHi.count", "count" to note.length, "max" to NOTE_MAX), P.type.caption.copy(fontSize = 12.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, align = TextAlign.End, modifier = Modifier.fillMaxWidth().padding(top = 6.dp, end = 2.dp))
            }
            error?.let { Txt(it, P.type.footnote.copy(fontSize = 13.5.sp), color = c.danger) }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("meet.sayHi.cancel"), Modifier.weight(1f), kind = ButtonKind.Glass, onClick = close)
                Button(if (busy) t("meet.sayHi.sending") else t("meet.sayHi.send"), Modifier.weight(1f), enabled = !busy) {
                    busy = true; error = null
                    scope.launch {
                        val res = repo.action("askToTalk", JSONArray().put(card.optString("id")).put(note).toString())
                        busy = false
                        if (res == null || !res.optBoolean("ok")) { error = app.parley.android.ui.settings.failText(res); return@launch }
                        close(); onSent()
                    }
                }
            }
        }
    }
}

/** BlockSheet: blocking someone from their request. */
private fun blockSheet(card: JSONObject, onDone: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val name = first(card.optString("name"))
    Sheets.show(t("meet.requests.blockConfirm", "name" to name)) { close ->
        var busy by remember { mutableStateOf(false) }
        val scope = rememberCoroutineScope()
        Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Txt(t("meet.requests.blockText", "name" to name), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 23.5.sp), color = P.colors.mutedForeground)
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(t("meet.sayHi.cancel"), Modifier.weight(1f), kind = ButtonKind.Glass, onClick = close)
                Button(t("meet.requests.block"), Modifier.weight(1f), kind = ButtonKind.Destructive, enabled = !busy) {
                    busy = true
                    scope.launch {
                        val res = repo.action("answerAsk", JSONArray().put(card.optString("requestId")).put("block").toString())
                        busy = false
                        close()
                        if (res == null || !res.optBoolean("ok")) Toasts.show(app.parley.android.ui.settings.failText(res))
                        else { Toasts.show(t("meet.requests.blocked", "name" to card.optString("name"))); onDone() }
                    }
                }
            }
        }
    }
}

// ----- Setting up (meet-setup.tsx) -----

/** Four short steps in one sheet: the languages you speak, what you like, your area, and who can find you. Saved as made. */
/** The screen tests open the set-up straight. */
internal fun openMeetSetupForTest() = meetSetupSheet { }

private fun meetSetupSheet(onChanged: () -> Unit) {
    Sheets.show(t("meet.people.setupButton")) { close ->
        var step by remember { mutableIntStateOf(0) }
        var meet by remember { mutableStateOf(meetOf()) }
        fun save(patch: JSONObject) {
            patch.keys().forEach { meet.put(it, patch.get(it)) }
            meet = JSONObject(meet.toString())
            saveMeet(patch, onChanged)
        }
        val titles = listOf(t("meet.section.languages"), t("meet.section.interests"), t("meet.section.area"), t("meet.visibility.label"))
        // A search lifted (languages, interests): the drawer's name, the step dots, the step's title and the keys at its foot
        // fold away on the keys' curve, and come back when it is put down.
        var lifted by remember { mutableStateOf(false) }
        val sheet = app.parley.android.ui.components.LocalSheet.current
        androidx.compose.runtime.SideEffect { sheet?.folded = lifted }
        androidx.activity.compose.BackHandler(lifted) { lifted = false }
        val fold = androidx.compose.animation.core.animateFloatAsState(if (lifted) 1f else 0f, tween(380, easing = app.parley.android.ui.components.LiftCurve), label = "fold")
        // Its height takes back what the drawer's name gives up as it folds, so the drawer's top stays where it is while the
        // search rises: one movement from the press to the end, nothing settling after.
        val dens = androidx.compose.ui.platform.LocalDensity.current
        val baseH = (androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp * 0.78f).dp
        Column(Modifier.fillMaxWidth().layout { m, cons ->
            val h = (with(dens) { baseH.roundToPx() } + (sheet?.foldGives ?: 0) * fold.value).toInt().coerceAtMost(cons.maxHeight)
            val p = m.measure(cons.copy(minHeight = h, maxHeight = h))
            layout(p.width, h) { p.place(0, 0) }
        }) {
            Box(Modifier.fillMaxWidth().foldAway(fold).padding(top = 4.dp, bottom = 12.dp), contentAlignment = Alignment.Center) { app.parley.android.ui.auth.StepDots(step, 4) }
            // What runs on under the keys goes out softly, over all the steps at once: glass of its own on a step that slides in drew it empty.
            val ground = app.parley.android.ui.components.sheetGround(P.colors)
            AnimatedContent(step, Modifier.weight(1f).drawWithContent {
                drawContent()
                val tall = 28.dp.toPx()
                drawRect(androidx.compose.ui.graphics.Brush.verticalGradient(listOf(ground.copy(alpha = 0f), ground), size.height - tall, size.height), androidx.compose.ui.geometry.Offset(0f, size.height - tall))
            }, transitionSpec = {
                val way = if (targetState > initialState) 1 else -1
                (androidx.compose.animation.slideInHorizontally(tween(360)) { it * way }) togetherWith (androidx.compose.animation.slideOutHorizontally(tween(360)) { -it * way })
            }, label = "step") { s ->
                val focus = androidx.compose.ui.platform.LocalFocusManager.current
                Column(
                    Modifier.fillMaxWidth()
                        // A press on an open part of the drawer puts a lifted search down, what was picked kept.
                        .pointerInput(lifted) { if (lifted) detectTapGestures { focus.clearFocus(); lifted = false } }
                        .verticalScroll(rememberScrollState()).padding(start = 20.dp, end = 20.dp, bottom = 16.dp),
                ) {
                    Box(Modifier.foldAway(fold)) {
                        Txt(titles[s], P.type.largeTitle.copy(fontSize = 22.sp, lineHeight = 27.5.sp, letterSpacing = (-0.33).sp), weight = FontWeight.Bold, modifier = Modifier.padding(bottom = 16.dp))
                    }
                    when (s) {
                        0 -> LanguagesEditor(meet.strings("languages"), lifted, { lifted = it }) { save(JSONObject().put("languages", JSONArray(it))) }
                        1 -> InterestsEditor(meet.strings("interests"), lifted, { lifted = it }) { save(JSONObject().put("interests", JSONArray(it))) }
                        2 -> AreaEditor(meet.optJSONObject("area")) { save(JSONObject().put("area", it ?: JSONObject.NULL)) }
                        else -> VisibilityChoice(meet.optString("visibility", "everyone")) { save(JSONObject().put("visibility", it)) }
                    }
                }
            }
            Row(Modifier.fillMaxWidth().foldAway(fold).padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                AnimatedVisibility(step > 0) { Button(t("common.back"), kind = ButtonKind.Glass) { step-- } }
                Button(if (step == 3) t("common.done") else t("common.next"), Modifier.weight(1f)) { if (step == 3) close() else step++ }
            }
        }
    }
}

/**
 * Settings > Connect (meet-editors.tsx MeetSettings): four rows that say what is set, each opening its picker in a drawer, and one
 * for what others see and what Parley keeps. Each change is saved as it is made.
 */
@Composable
fun MeetSettingsScreen(nav: Navigator) {
    var meet by remember { mutableStateOf(meetOf()) }
    fun save(patch: JSONObject) {
        patch.keys().forEach { meet.put(it, patch.get(it)) }
        meet = JSONObject(meet.toString())
        saveMeet(patch) { }
    }
    val names = { l: List<String> -> if (l.isEmpty()) t("meet.section.none") else app.parley.android.ui.chats.nameList(l) }
    val area = meet.optJSONObject("area")
    val who = meet.optString("visibility", "everyone").ifEmpty { "everyone" }
    // Off for a supervised teen unless their parent turned it on: the server refuses it, and this says so.
    val sup = remember { app.parley.android.ui.settings.supervision() }
    if (sup != null && sup.optJSONObject("rules")?.optBoolean("meet") != true) return app.parley.android.ui.settings.SettingsPage(nav, t("meet.section.title")) {
        app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Family, t("settings.family.meetOff.title"), t("settings.family.meetOff.text", "name" to app.parley.android.ui.settings.firstName(sup.optJSONObject("parent")?.optString("name").orEmpty())))
    }
    app.parley.android.ui.settings.SettingsPage(nav, t("meet.section.title")) {
        app.parley.android.ui.settings.Group {
            app.parley.android.ui.settings.SettingRow(Lucide.languages, t("meet.section.languages"), names(meet.strings("languages").map { nativeName(it) })) {
                editSheet(t("meet.section.languages")) { lifted, onLift -> LanguagesEditor(meet.strings("languages"), lifted, onLift) { save(JSONObject().put("languages", JSONArray(it))) } }
            }
            app.parley.android.ui.settings.SettingRow(Lucide.heart, t("meet.section.interests"), names(meet.strings("interests").map { interestLabel(it) })) {
                editSheet(t("meet.section.interests")) { lifted, onLift -> InterestsEditor(meet.strings("interests"), lifted, onLift) { save(JSONObject().put("interests", JSONArray(it))) } }
            }
            app.parley.android.ui.settings.SettingRow(Lucide.mapPin, t("meet.section.area"), area?.let { it.optString("label") + " \u00b7 " + t("meet.within", "km" to it.optInt("range")) } ?: t("meet.range.any")) {
                editSheet(t("meet.section.area")) { _, _ -> AreaEditor(meet.optJSONObject("area")) { save(JSONObject().put("area", it ?: JSONObject.NULL)) } }
            }
            app.parley.android.ui.settings.SettingRow(Lucide.eye, t("meet.visibility.label"), t("meet.visibility.$who"), last = true) {
                editSheet(t("meet.visibility.label")) { _, _ -> VisibilityChoice(meet.optString("visibility", "everyone")) { save(JSONObject().put("visibility", it)) } }
            }
        }
        app.parley.android.ui.settings.Group {
            app.parley.android.ui.settings.SettingRow(Lucide.shieldCheck, t("meet.transparency.title"), last = true) { transparencySheet() }
        }
    }
}

private fun editSheet(title: String, editor: @Composable (Boolean, (Boolean) -> Unit) -> Unit) = Sheets.show(title) { close ->
    var lifted by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 6.dp, bottom = 24.dp)) {
        editor(lifted) { lifted = it }
        if (!lifted) app.parley.android.ui.components.Button(t("common.done"), Modifier.fillMaxWidth().padding(top = 24.dp)) { close() }
    }
}

/** meet-editors.tsx TransparencyPanel, and everything Parley keeps, to download. */
private fun transparencySheet() = Sheets.show(t("meet.transparency.title")) { _ ->
    val c = P.colors
    Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 6.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        for ((icon, key) in listOf(Lucide.eye to "shows", Lucide.shieldCheck to "keeps", Lucide.info to "why")) Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Icon(icon, c.foreground, Modifier.padding(top = 2.dp), size = 20.dp, stroke = 1.8f)
            Column(Modifier.weight(1f)) {
                Txt(t("meet.transparency.$key"), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp), weight = FontWeight.Medium)
                Txt(t("meet.transparency.${key}Text"), P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 21.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
            }
        }
        Box(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) { app.parley.android.ui.settings.DownloadDataRow(last = true) }
    }
}

/**
 * LanguagesEditor: the ones picked as metal chips (tap to take off); under them a search and the whole list. With `onLift`, the
 * search lifts (search-fold.tsx): pressed, it goes to the top and draws in for Cancel while the rest folds away, and the
 * languages show as rows, a picked one with its mark in colour at the end; a press anywhere else puts it down, picks kept.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun LanguagesEditor(value: List<String>, lifted: Boolean, onLift: (Boolean) -> Unit, onChange: (List<String>) -> Unit) {
    val c = P.colors
    var query by remember { mutableStateOf("") }
    val full = value.size >= MAX_LANGUAGES
    val fold = androidx.compose.animation.core.animateFloatAsState(if (lifted) 1f else 0f, tween(380, easing = app.parley.android.ui.components.LiftCurve), label = "langFold")
    if (value.isNotEmpty()) FlowRow(Modifier.foldAway(fold).padding(bottom = 20.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        value.forEach { code ->
            Row(
                Modifier.height(40.dp).metal(c, CircleShape).semantics { contentDescription = t("meet.speak.remove", "language" to hereName(code)); role = Role.Button }
                    .press(scaleTo = 0.96f) { onChange(value - code) }.padding(start = 14.dp, end = 12.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Txt(nativeName(code), P.type.body.copy(fontSize = 14.sp), color = c.metalText, weight = FontWeight.Medium)
                Icon(Lucide.x, c.metalText.copy(alpha = 0.7f), size = 14.dp, stroke = 2.4f)
            }
        }
    }
    if (full && !lifted) { Txt(t("meet.speak.limit", "max" to MAX_LANGUAGES), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 21.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp)); return }
    app.parley.android.ui.chats.SearchBar(query, { query = it }, t("meet.speak.search"), lifted = lifted, onLift = { onLift(true) }, onDrop = { onLift(false) })
    androidx.compose.runtime.LaunchedEffect(lifted) { if (!lifted) query = "" }
    val q = query.trim().lowercase()
    val rows = LANGUAGE_ORDER.filter { lifted || it !in value }.filter { q.isEmpty() || englishName(it).lowercase().contains(q) || hereName(it).lowercase().contains(q) || nativeName(it).lowercase().contains(q) || it == q }
        .sortedBy { if (q.isEmpty()) 0 else if (englishName(it).lowercase().startsWith(q) || nativeName(it).lowercase().startsWith(q)) 0 else 1 }
    Spacer(Modifier.height(16.dp))
    if (rows.isEmpty()) Txt(t("meet.speak.noMatch", "query" to query.trim()), P.type.body.copy(fontSize = 13.5.sp, lineHeight = 21.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
    else Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
        rows.forEachIndexed { i, code ->
            val on = code in value
            if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
            Row(Modifier.fillMaxWidth().press(scaleTo = 1f) { if (on) onChange(value - code) else if (!full) onChange(value + code) }.padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.size(32.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)), contentAlignment = Alignment.Center) { Icon(Lucide.languages, c.mutedForeground, size = 16.dp, stroke = 1.9f) }
                Column(Modifier.weight(1f)) {
                    Txt(nativeName(code), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.Medium, maxLines = 1)
                    if (hereName(code) != nativeName(code)) Txt(hereName(code), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1)
                }
                PickedMark(on)
            }
        }
    }
}

/** At a row's end: a plus while not picked, a tick in the app's colour once picked, going over on a spring. */
@Composable
private fun PickedMark(on: Boolean) {
    val c = P.colors
    androidx.compose.animation.Crossfade(on, animationSpec = tween(180), label = "picked") { picked ->
        if (picked) Box(Modifier.size(28.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.check, c.metalText, size = 15.dp, stroke = 2.6f) }
        else Box(Modifier.size(28.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)), contentAlignment = Alignment.Center) { Icon(Lucide.plus, c.mutedForeground, size = 15.dp, stroke = 2f) }
    }
}

/**
 * InterestsEditor: a search, the themes (with how many are picked in each), and the theme's interests as chips. With the search
 * lifted, the themes and the count fold away and the interests show as rows, a picked one marked in colour at the end.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun InterestsEditor(value: List<String>, lifted: Boolean, onLift: (Boolean) -> Unit, onChange: (List<String>) -> Unit) {
    val c = P.colors
    var query by remember { mutableStateOf("") }
    var theme by remember { mutableIntStateOf(INTEREST_THEMES.indexOfFirst { th -> th.second.any { it in value } }.coerceAtLeast(0)) }
    val full = value.size >= MAX_INTERESTS
    val q = query.trim().lowercase()
    val found = if (q.isEmpty()) null else INTEREST_ORDER.filter { interestLabel(it).lowercase().contains(q) || it.lowercase().contains(q) }
    val shown = if (!found.isNullOrEmpty()) found else INTEREST_THEMES[theme].second
    val fold = androidx.compose.animation.core.animateFloatAsState(if (lifted) 1f else 0f, tween(380, easing = app.parley.android.ui.components.LiftCurve), label = "intFold")
    app.parley.android.ui.chats.SearchBar(query, { query = it }, t("meet.speak.interests.search"), lifted = lifted, onLift = { onLift(true) }, onDrop = { onLift(false) })
    androidx.compose.runtime.LaunchedEffect(lifted) { if (!lifted) query = "" }
    // How many are picked stands beside the drawer's close, out of the chips' way.
    val sheet = app.parley.android.ui.components.LocalSheet.current
    androidx.compose.runtime.SideEffect { sheet?.note = if (value.isNotEmpty()) t("meet.speak.interests.count", "count" to value.size, "max" to MAX_INTERESTS) else "" }
    androidx.compose.runtime.DisposableEffect(sheet) { onDispose { sheet?.note = "" } }
    if (found.isNullOrEmpty()) Box(Modifier.bleed(20.dp).foldAway(fold).padding(top = 14.dp)) {
        ThemeRow(theme, picked = { false }, count = { i -> INTEREST_THEMES[i].second.count { it in value } }, edge = 20.dp) { theme = it }
    }
    if (found != null && found.isEmpty()) Txt(t("meet.speak.interests.noMatch", "query" to query.trim()), P.type.body.copy(fontSize = 13.5.sp, lineHeight = 21.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp, vertical = 4.dp))
    // Wide enough for the chips' shadows, which a fade in a layer of their own size cut off at the sides.
    androidx.compose.animation.AnimatedContent(lifted, Modifier.bleed(20.dp), transitionSpec = { (fadeIn(tween(220, 80)) togetherWith fadeOut(tween(120))) using androidx.compose.animation.SizeTransform(clip = false) }, label = "intView") { asRows ->
        if (asRows) Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 18.dp).fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
            shown.forEachIndexed { i, k ->
                val on = k in value
                if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                Row(Modifier.fillMaxWidth().press(scaleTo = 1f) { if (on) onChange(value - k) else if (!full) onChange(value + k) }.padding(horizontal = 16.dp, vertical = 11.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Box(Modifier.size(32.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)), contentAlignment = Alignment.Center) { Icon(interestIcon(k), c.foreground, size = 17.dp, stroke = 1.9f) }
                    Txt(interestLabel(k), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                    PickedMark(on)
                }
            }
        } else FlowRow(Modifier.padding(start = 20.dp, end = 20.dp, top = 14.dp, bottom = 22.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            shown.forEach { k ->
                val on = k in value
                MeetChip(interestLabel(k), on, enabled = on || !full, lead = interestIcon(k)) { onChange(if (on) value - k else value + k) }
            }
        }
    }
}

/** AreaEditor: how far to look (2, 10, 25, 50 km, or anywhere), and the area, from the phone's spot or a place looked up. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun AreaEditor(value: JSONObject?, onChange: (JSONObject?) -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    var want by remember { mutableStateOf<Int?>(null) }
    var kept by remember { mutableStateOf(value) }
    var editing by remember { mutableStateOf(false) }
    var query by remember { mutableStateOf("") }
    var places by remember { mutableStateOf<List<JSONObject>?>(null) }
    var notice by remember { mutableStateOf<String?>(null) }
    var locating by remember { mutableStateOf(false) }
    var searching by remember { mutableStateOf(false) }
    val reach: Any = value?.optInt("range") ?: want ?: "any"
    fun save(area: JSONObject?) { if (area != null) kept = area; onChange(area) }
    fun choose(p: JSONObject) {
        save(JSONObject().put("label", p.optString("label")).put("lat", p.optDouble("lat")).put("lng", p.optDouble("lng")).put("range", value?.optInt("range") ?: want ?: kept?.optInt("range") ?: 10))
        want = null; places = null; query = ""; notice = null; editing = false
    }
    LaunchedEffect(query) {
        val q = query.trim()
        if (q.length < 2) { places = null; notice = null; searching = false; return@LaunchedEffect }
        kotlinx.coroutines.delay(260)
        searching = true
        val res = repo.action("findPlace", JSONArray().put(q).toString())
        searching = false
        if (res == null || !res.optBoolean("ok")) { places = null; notice = app.parley.android.ui.settings.failText(res); return@LaunchedEffect }
        val list = res.optJSONArray("places")?.let { a -> (0 until a.length()).map { a.getJSONObject(it) } }.orEmpty()
        notice = if (list.isEmpty()) t("meet.nearby.noResults", "query" to q) else null
        places = list.ifEmpty { null }
    }
    val ask = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestPermission()) { ok ->
        if (!ok) { locating = false; notice = t("meet.nearby.denied") }
    }
    fun locate() {
        if (locating) return
        if (!app.parley.android.data.Where.allowed(context)) { ask.launch(android.Manifest.permission.ACCESS_COARSE_LOCATION); return }
        locating = true; notice = null; places = null
        scope.launch {
            val spot = app.parley.android.data.Where.now(context)
            if (spot == null) { locating = false; notice = t("meet.nearby.failed"); return@launch }
            val r2 = { v: Double -> Math.round(v * 100) / 100.0 }
            val res = repo.action("placeAtSpot", JSONArray().put(r2(spot.latitude)).put(r2(spot.longitude)).toString())
            locating = false
            when {
                res == null || !res.optBoolean("ok") -> notice = app.parley.android.ui.settings.failText(res)
                res.optJSONObject("place") == null -> notice = t("meet.nearby.failed")
                else -> choose(res.getJSONObject("place"))
            }
        }
    }
    Txt(t("meet.nearby.range"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, bottom = 10.dp))
    val reaches = AREA_RANGES.map { km -> Triple<Any, String, String>(km, t("meet.range.km", "km" to km), t("meet.range.$km")) } + Triple<Any, String, String>("any", t("meet.range.any"), t("meet.range.anyText"))
    val icons = mapOf<Any, LineIcon>(2 to Lucide.footprints, 10 to Lucide.bike, 25 to Lucide.building2, 50 to Lucide.carFront, "any" to Lucide.globe2)
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        reaches.chunked(2).forEach { pair ->
            Row(Modifier.height(androidx.compose.foundation.layout.IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                pair.forEach { (v, title, text) ->
                    val on = v == reach
                    Row(
                        Modifier.weight(1f).fillMaxHeight().heightIn(min = 78.dp).then(if (on) Modifier.metal(c, RoundedCornerShape(20.dp)) else Modifier.glass(c, RoundedCornerShape(20.dp)))
                            .semantics { role = Role.RadioButton }.press(scaleTo = 0.98f) {
                                if (v == "any") { want = null; editing = false; if (value != null) onChange(null) }
                                else if (value != null) save(JSONObject(value.toString()).put("range", v as Int))
                                else if (kept != null) save(JSONObject(kept.toString()).put("range", v as Int))
                                else want = v as Int
                            }.padding(start = 16.dp, end = 12.dp, top = 12.dp, bottom = 12.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Column(Modifier.weight(1f)) {
                            Txt(title, P.type.headline.copy(fontSize = 17.sp, lineHeight = 21.sp, letterSpacing = (-0.17).sp), color = if (on) c.metalText else c.foreground, weight = FontWeight.SemiBold)
                            Txt(text, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = if (on) c.metalText.copy(alpha = 0.75f) else c.mutedForeground, modifier = Modifier.padding(top = 4.dp))
                        }
                        Icon(icons.getValue(v), if (on) c.metalText else c.mutedForeground, size = 24.dp, stroke = 1.7f, modifier = Modifier.padding(top = 2.dp))
                    }
                }
            }
        }
    }
    if (reach != "any") Column(Modifier.padding(top = 28.dp)) {
        Txt(t("meet.nearby.yourArea"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, bottom = 10.dp))
        if (value != null && !editing) Row(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(start = 14.dp, end = 12.dp, top = 12.dp, bottom = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Icon(Lucide.mapPin, c.foreground, size = 28.dp, stroke = 1.9f)
            Txt(value.optString("label"), P.type.body.copy(fontSize = 16.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
            Button(t("meet.nearby.change"), kind = ButtonKind.Glass, small = true) { editing = true }
        } else Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Button(if (locating) t("meet.nearby.locating") else t("meet.nearby.useLocation"), Modifier.fillMaxWidth(), kind = ButtonKind.Glass, icon = Lucide.locateFixed, enabled = !locating) { locate() }
            Box {
                SearchField(query, { query = it }, t("meet.nearby.placeholder"))
                if (searching) Box(Modifier.align(Alignment.CenterEnd).padding(end = 12.dp)) { Spinner(c.mutedForeground, 16.dp) }
            }
            notice?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 21.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp)) }
            places?.let { list ->
                Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                    list.forEachIndexed { i, p ->
                        if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                        Row(Modifier.fillMaxWidth().press(scaleTo = 1f) { choose(p) }.padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Icon(Lucide.mapPin, c.mutedForeground, size = 16.dp, stroke = 1.9f)
                            Txt(p.optString("label"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1)
                        }
                    }
                }
            }
            if (editing) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                Button(t("common.cancel"), kind = ButtonKind.Ghost, small = true) { editing = false; places = null; notice = null; query = "" }
            }
        }
    }
}

/** VisibilityChoice: who can find you: everyone, your contacts, or nobody, each with what it means. */
@Composable
private fun VisibilityChoice(value: String, onChange: (String) -> Unit) {
    val c = P.colors
    Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
        listOf("everyone", "contacts", "nobody").forEachIndexed { i, v ->
            val on = v == value
            if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
            Row(
                Modifier.fillMaxWidth().semantics { role = Role.RadioButton; contentDescription = t("meet.visibility.$v") }.press(scaleTo = 1f) { onChange(v) }.padding(horizontal = 16.dp, vertical = 14.dp),
                horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Box(
                    Modifier.padding(top = 1.dp).size(22.dp).then(if (on) Modifier.metal(c, CircleShape) else Modifier.border(1.5.dp, c.foreground.copy(alpha = 0.25f), CircleShape)),
                    contentAlignment = Alignment.Center,
                ) { if (on) Box(Modifier.size(8.dp).clip(CircleShape).background(c.metalText)) }
                Column(Modifier.weight(1f)) {
                    Txt(t("meet.visibility.$v"), P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp), weight = FontWeight.Medium)
                    Txt(t("meet.visibility.${v}Text"), P.type.body.copy(fontSize = 13.5.sp, lineHeight = 18.6.sp), color = if (on) c.mutedForeground else c.mutedForeground.copy(alpha = 0.75f), modifier = Modifier.padding(top = 4.dp))
                }
            }
        }
    }
}
