package app.parley.android.home

import android.graphics.Bitmap
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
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
import app.parley.android.data.addDays
import app.parley.android.data.dayOf
import app.parley.android.data.t
import app.parley.android.ui.chats.PlanCoverArt
import app.parley.android.ui.components.BackHeader
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.PersonPicker
import app.parley.android.ui.components.PillPage
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.pageFoot
import app.parley.android.ui.components.press
import app.parley.android.ui.components.rememberTitleMorph
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.thread.WhoFace
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import uniffi.parley_core.MessageRow
import java.util.Calendar

/** Every photo sent for a home screen, read again as the chats change. */
@Composable
internal fun rememberHomePhotos(): List<MessageRow>? {
    val versions by ParleyApp.instance.repo.versionsFlow.collectAsStateWithLifecycle()
    val chats by ParleyApp.instance.repo.chats.collectAsStateWithLifecycle()
    val all by produceState<List<MessageRow>?>(null, versions, chats.size) { value = withContext(Dispatchers.IO) { HomePhotos.all() } }
    return all
}

/** Picks who: added to the people whose photos show on this phone's home screen, and whom its own are sent to. */
internal fun addPerson() {
    PersonPicker.showMany(t("chats.home.people"), HomePhotos.load()) { HomePhotos.set(it) }
}

/**
 * Home photos: until the widget is on the home screen, a phone's with it on, as it will look; then the newest photo. Under it the people
 * chosen, and every photo there has been by the day it was sent, a month at a time.
 */
@Composable
fun HomePhotosScreen(nav: Navigator) {
    val c = P.colors
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    val people by HomePhotos.people.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) { HomePhotos.load() }
    val all = rememberHomePhotos()
    val state = rememberLazyListState()
    val morph = rememberTitleMorph(state)
    // Looked at again each time the page is come back to: the widget may have been added, or taken away.
    var placed by remember { mutableStateOf(HomeScreen.has(context)) }
    val front by app.parley.android.data.Front.on.collectAsStateWithLifecycle()
    LaunchedEffect(front) { while (true) { placed = HomeScreen.has(context); app.parley.android.data.rest(1500) } }
    val showing = remember(all, people) { all.orEmpty().filter { !it.mine && it.senderId in people }.distinctBy { it.senderId } }
    val months = remember(all) { all.orEmpty().groupBy { monthStart(it.createdAt) }.toList().sortedByDescending { it.first } }
    PillPage(header = { BackHeader(t("chats.home.title"), onBack = { nav.pop() }, morph = { morph.value }) }) { top, fade ->
        LazyColumn(Modifier.fillMaxSize().then(fade).testTag("home-photos"), state, contentPadding = PaddingValues(top = top + 6.dp, bottom = pageFoot() + 128.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            if (all != null) item(key = "front") {
                if (!placed) Column(Modifier.fillMaxWidth().padding(bottom = 22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    PhoneFront(showing)
                    Button(t("chats.home.widget"), Modifier.padding(top = 2.dp).testTag("home-add-widget"), icon = Lucide.plus) { if (!HomeScreen.pin(context, PhotoWidget::class.java)) byHand() }
                } else showing.firstOrNull()?.let { m -> Newest(m) { nav.push(Route.HomeViewer(m.id)) } }
            }
            item(key = "people") {
                LazyRow(Modifier.fillMaxWidth().padding(bottom = 26.dp), contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp, if (people.size < 4) Alignment.CenterHorizontally else Alignment.Start)) {
                    items(people, key = { it }) { id ->
                        val p = repo.person(id) ?: return@items
                        var at by remember { mutableStateOf(Rect.Zero) }
                        Box(Modifier.animateItem().boundsInto { at = it }) {
                            WhoFace(p.name, p.hue, p.photo, false, 62.dp) {
                                Menus.show(MenuSpec(listOf(
                                    MenuItem("photo", t("media.attach.camera"), Lucide.camera) { nav.push(Route.HomeCamera(id)) },
                                    MenuItem("chat", t("meet.requests.openChat"), Lucide.messageCircle) { repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == id }?.let { nav.toThread(it.id) } },
                                    MenuItem("remove", t("calls.remove.remove"), Lucide.x, danger = true, divider = true) { HomePhotos.remove(id) },
                                ), anchor = at))
                            }
                        }
                    }
                    if (people.size < HomePhotos.MOST) item(key = "add") {
                        Column(Modifier.width(70.dp).semantics(mergeDescendants = true) { contentDescription = t("chats.home.people"); role = Role.Button }.press(scaleTo = 0.94f) { addPerson() }.testTag("home-add-person"), horizontalAlignment = Alignment.CenterHorizontally) {
                            Box(Modifier.size(68.dp), contentAlignment = Alignment.Center) { Box(Modifier.size(62.dp).glass(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.userPlus, c.foreground, size = 23.dp, stroke = 1.9f) } }
                        }
                    }
                }
            }
            if (all != null && all.isEmpty()) item(key = "text") {
                Txt(t("chats.home.text"), P.type.body.copy(fontSize = 15.5.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 320.dp).padding(horizontal = 24.dp))
            }
            items(months, key = { it.first }) { (month, photos) -> MonthOfPhotos(month, photos, Modifier.animateItem()) { nav.push(Route.HomeViewer(it.id)) } }
        }
        Box(Modifier.fillMaxSize().padding(bottom = pageFoot() + 22.dp), contentAlignment = Alignment.BottomCenter) {
            Box(
                Modifier.size(76.dp).metal(c, CircleShape).semantics { contentDescription = t(if (people.isEmpty()) "chats.home.people" else "media.attach.camera"); role = Role.Button }
                    .press(scaleTo = 0.92f, haptic = true) { if (people.isEmpty()) addPerson() else nav.push(Route.HomeCamera()) }.testTag("home-camera-key"),
                contentAlignment = Alignment.Center,
            ) { Icon(Lucide.camera, c.metalText, size = 29.dp, stroke = 1.9f) }
        }
    }
}

/** A launcher that can't be asked: how it is done there. */
private fun byHand() = Sheets.show(t("chats.home.widget")) { _ ->
    Column(Modifier.fillMaxWidth().padding(start = 24.dp, end = 24.dp, bottom = 28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        PhoneFront(emptyList())
        Txt(t("chats.home.hold"), P.type.body.copy(fontSize = 16.sp, lineHeight = 22.sp), align = TextAlign.Center)
    }
}

/**
 * The top of a phone, its home screen with the widget on it: the real one, drawn as the home screen will have it, with the photos there
 * are (or, before any, a few of Parley's own pictures) coming one after another.
 */
@Composable
private fun PhoneFront(showing: List<MessageRow>) {
    val context = LocalContext.current
    val still = LocalReduceMotion.current
    val density = LocalDensity.current
    val repo = ParleyApp.instance.repo
    val side = with(density) { 126.dp.toPx() }.toInt()
    val faces by produceState(emptyList<Bitmap>(), showing) {
        value = withContext(Dispatchers.IO) {
            val art = WidgetArt(context, density.density * 126f / 172f)
            val real = if (showing.isEmpty()) emptyList() else HomeScreen.shotsFor(4).map { it.second }
            val who = HomePhotos.load().mapNotNull { repo.person(it) }.ifEmpty { listOfNotNull(repo.me.value) }
            real.ifEmpty { listOf(24, 37, 45).mapIndexedNotNull { i, k -> PlanCoverArt.of(k)?.let { p -> who.getOrNull(i % maxOf(1, who.size))?.let { u -> WidgetArt.Shot(p.asAndroidBitmap(), u.name.substringBefore(' '), HomeScreen.faceOf(u.id, u.name, u.hue)) } } } }
                .map { art.photos(side, side, listOf(it)) }
        }
    }
    var at by remember { mutableIntStateOf(0) }
    LaunchedEffect(faces.size) { if (faces.size > 1 && !still) while (true) { app.parley.android.data.rest(2800); at++ } }
    val pop = remember { Animatable(if (still) 1f else 0f) }
    LaunchedEffect(faces.isNotEmpty()) { if (faces.isNotEmpty()) pop.animateTo(1f, Motion.springOf(0.5f, 0.28f)) }
    val rim = RoundedCornerShape(topStart = 46.dp, topEnd = 46.dp)
    Box(
        Modifier.width(290.dp).height(296.dp)
            // It fades away below, as a phone held in the hand would go on.
            .graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }
            .drawWithContent { drawContent(); drawRect(Brush.verticalGradient(0.7f to Color.Black, 0.98f to Color.Transparent), blendMode = BlendMode.DstIn) }
            .clip(rim).background(Color(0xFF14130F)).padding(start = 7.dp, end = 7.dp, top = 7.dp).clip(RoundedCornerShape(topStart = 39.dp, topEnd = 39.dp))
            .drawBehind {
                drawRect(Brush.linearGradient(listOf(Color(0xFF3E5C76), Color(0xFF7D8CA3), Color(0xFFE0B394)), Offset(0f, 0f), Offset(size.width * 0.7f, size.height)))
                drawRect(Brush.radialGradient(listOf(Color(0xB3F4C9A0), Color.Transparent), Offset(size.width, size.height * 0.75f), size.width * 0.85f))
                drawRect(Brush.radialGradient(listOf(Color(0x99294B63), Color.Transparent), Offset(0f, 0f), size.width * 0.8f))
            },
    ) {
        Txt(Fmt.clock(System.currentTimeMillis()), P.type.caption.copy(fontSize = 12.sp, fontFeatureSettings = "tnum"), color = Color.White, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 24.dp, top = 13.dp))
        Box(Modifier.align(Alignment.TopCenter).padding(top = 14.dp).size(11.dp).clip(CircleShape).background(Color(0xFF0B0B0A)))
        // The widget two wide and two tall among the apps, which stay plain shapes: it is the one thing to look at.
        val gap = 14.dp; val tile = 49.dp
        Box(Modifier.padding(start = 18.dp, top = 52.dp)) {
            for (row in 0 until 4) for (col in 0 until 4) if (row > 1 || col > 1) Box(Modifier.offset((tile + gap) * col + if (col > 1) 14.dp else 0.dp, (tile + gap + 6.dp) * row).size(tile).clip(RoundedCornerShape(14.dp)).background(Color.White.copy(alpha = 0.2f)))
            Box(Modifier.size(126.dp).graphicsLayer { val k = pop.value; scaleX = 0.7f + 0.3f * k; scaleY = 0.7f + 0.3f * k; alpha = k.coerceIn(0f, 1f); shadowElevation = 14.dp.toPx(); shape = RoundedCornerShape(26.dp); clip = false }) {
                if (faces.isNotEmpty()) Crossfade(at % faces.size, animationSpec = tween(700), label = "widget") { i -> faces.getOrNull(i)?.let { Image(it.asImageBitmap(), null, Modifier.fillMaxSize()) } }
            }
        }
    }
}

/** The newest photo, as large as the page, with whose it is on it. */
@Composable
private fun Newest(m: MessageRow, onOpen: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val photo by produceState(repo.cachedPicture(m.media[0].src), m.id) { value = repo.picture(m.media[0].src, 1440) }
    val shape = RoundedCornerShape(38.dp)
    val p = repo.person(m.senderId)
    Box(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp).widthIn(max = 520.dp).fillMaxWidth().aspectRatio(1f).clip(shape).background(P.colors.foreground.copy(alpha = 0.06f)).press(scaleTo = 0.985f, onClick = onOpen)) {
        photo?.let { Image(it.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
        Box(Modifier.fillMaxSize().background(Brush.verticalGradient(0.6f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.5f))))
        Row(Modifier.align(Alignment.BottomStart).padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
            app.parley.android.ui.components.Avatar(p?.name ?: m.senderName, m.senderHue, p?.photo.orEmpty(), 40.dp, Modifier.border(2.dp, Color.White, CircleShape))
            Column(Modifier.padding(start = 11.dp)) {
                Txt((p?.name ?: m.senderName).substringBefore(' '), P.type.headline.copy(fontSize = 18.sp, lineHeight = 22.sp), color = Color.White, weight = FontWeight.Bold, maxLines = 1)
                Txt(m.body.ifEmpty { app.parley.android.ui.components.When.day(m.createdAt) + ", " + Fmt.clock(m.createdAt) }, P.type.footnote.copy(fontSize = 13.5.sp), color = Color.White.copy(alpha = 0.85f), maxLines = 1)
            }
        }
    }
}

private fun monthStart(at: Long): Long = Calendar.getInstance().apply { timeInMillis = dayOf(at); set(Calendar.DAY_OF_MONTH, 1) }.timeInMillis

/** A month as its photos: each day's last one in the day's own place, the days without one a faint number. */
@Composable
private fun MonthOfPhotos(month: Long, photos: List<MessageRow>, modifier: Modifier, onOpen: (MessageRow) -> Unit) {
    val c = P.colors
    val cal = remember(month) { Calendar.getInstance().apply { timeInMillis = month } }
    val lead = remember(month) { (cal.get(Calendar.DAY_OF_WEEK) - Calendar.getInstance(Fmt.javaLocale).firstDayOfWeek + 7) % 7 }
    val days = remember(month) { cal.getActualMaximum(Calendar.DAY_OF_MONTH) }
    val by = remember(photos) { photos.groupBy { dayOf(it.createdAt) } }
    val today = dayOf(System.currentTimeMillis())
    Column(modifier.widthIn(max = 520.dp).fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 26.dp)) {
        val name = android.icu.text.DateFormat.getInstanceForSkeleton(if (cal.get(Calendar.YEAR) == Calendar.getInstance().get(Calendar.YEAR)) "LLLL" else "LLLLy", Fmt.javaLocale).format(java.util.Date(month))
        Txt(name.replaceFirstChar { it.titlecase(Fmt.javaLocale) }, P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp, bottom = 10.dp))
        for (r in 0 until (lead + days + 6) / 7) Row(Modifier.fillMaxWidth().padding(bottom = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            for (i in 0 until 7) {
                val n = r * 7 + i - lead + 1
                Box(Modifier.weight(1f).aspectRatio(1f), contentAlignment = Alignment.Center) {
                    if (n in 1..days) {
                        val day = addDays(month, n - 1)
                        val here = by[day].orEmpty()
                        if (here.isEmpty()) Txt(Fmt.plain(n), P.type.caption.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = if (day == today) c.danger else c.mutedForeground.copy(alpha = if (day > today) 0.35f else 0.7f), weight = FontWeight.Medium)
                        else DayPhoto(here, day) { onOpen(here.first()) }
                    }
                }
            }
        }
    }
}

@Composable
private fun DayPhoto(here: List<MessageRow>, day: Long, onOpen: () -> Unit) {
    val c = P.colors
    val label = android.icu.text.DateFormat.getInstanceForSkeleton("EEEEdMMMM", Fmt.javaLocale).format(java.util.Date(day)) + ", " + Fmt.number(here.size)
    Box(Modifier.fillMaxSize().semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.92f, onClick = onOpen).testTag("home-day")) {
        // More than one that day: the edge of the next shows behind.
        if (here.size > 1) Box(Modifier.fillMaxSize().padding(start = 3.dp, end = 3.dp, bottom = 5.dp).graphicsLayer { rotationZ = 5f }.clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.22f)))
        SmallPhoto(here.first(), Modifier.fillMaxSize().then(if (here.size > 1) Modifier.padding(top = 3.dp) else Modifier).clip(RoundedCornerShape(12.dp)))
    }
}

@Composable
internal fun SmallPhoto(m: MessageRow, modifier: Modifier, px: Int = 240) {
    val r = m.media.firstOrNull() ?: return
    val bmp = app.parley.android.ui.thread.gatedPicture(m, r, px)
    Box(modifier.background(P.colors.foreground.copy(alpha = 0.06f))) { bmp?.let { Image(it.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) } }
}
