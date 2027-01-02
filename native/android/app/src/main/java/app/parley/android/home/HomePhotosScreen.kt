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
 * Home photos: the newest from each of the people chosen, large, one beside the next, each with a key that sends one back; the people;
 * the widget, until it is on the home screen; and every photo there has been, newest first.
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
    var asked by remember { mutableStateOf(false) }
    val showing = remember(all, people) { all.orEmpty().filter { !it.mine && it.senderId in people }.distinctBy { it.senderId } }
    val months = remember(all) { all.orEmpty().sortedByDescending { it.createdAt }.groupBy { monthStart(it.createdAt) }.toList().sortedByDescending { it.first } }
    PillPage(header = { BackHeader(t("chats.home.title"), onBack = { nav.pop() }, morph = { morph.value }) }) { top, fade ->
        LazyColumn(Modifier.fillMaxSize().then(fade).testTag("home-photos"), state, contentPadding = PaddingValues(top = top + 8.dp, bottom = pageFoot() + 124.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            if (all != null) item(key = "front") {
                if (showing.isNotEmpty()) Newest(showing, onOpen = { nav.push(Route.HomeViewer(it.id)) }, onBack = { nav.push(Route.HomeCamera(it)) })
                else Column(Modifier.fillMaxWidth().padding(start = 24.dp, end = 24.dp, top = 8.dp, bottom = 26.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Image(androidx.compose.ui.res.painterResource(if (c.dark) app.parley.android.R.drawable.empty_photos_night else app.parley.android.R.drawable.empty_photos), null, Modifier.height(168.dp))
                    Txt(t("chats.home.text"), P.type.body.copy(fontSize = 16.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 260.dp).padding(top = 10.dp))
                }
            }
            item(key = "people") {
                LazyRow(Modifier.fillMaxWidth().padding(bottom = 22.dp), contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp, if (people.size < 4) Alignment.CenterHorizontally else Alignment.Start)) {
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
                            Txt(t("chats.plan.add"), P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.sp), color = c.mutedForeground, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.padding(top = 5.dp))
                        }
                    }
                }
            }
            if (all != null && !placed) item(key = "widget") {
                WidgetCard(showing, asked) { asked = true; HomeScreen.pin(context, PhotoWidget::class.java) }
            }
            for ((month, photos) in months) {
                item(key = "m$month") { MonthName(month, Modifier.animateItem()) }
                items(photos.chunked(3), key = { it.first().id }) { row ->
                    Row(Modifier.animateItem().widthIn(max = 520.dp).fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        for (i in 0 until 3) row.getOrNull(i).let { m -> if (m == null) Box(Modifier.weight(1f)) else Past(m, Modifier.weight(1f)) { nav.push(Route.HomeViewer(m.id)) } }
                    }
                }
            }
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

/**
 * The widget as it will look, small, beside the words that put it there. Not every home screen can be asked, and some say they were and do
 * nothing: once pressed, how it is done by hand is written under it.
 */
@Composable
private fun WidgetCard(showing: List<MessageRow>, asked: Boolean, onAdd: () -> Unit) {
    val c = P.colors
    val face by produceState<Bitmap?>(null, showing.firstOrNull()?.id) { value = withContext(Dispatchers.IO) { showing.firstOrNull()?.let { ParleyApp.instance.repo.picture(it.media[0].src, 320) } } }
    Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 26.dp).widthIn(max = 520.dp).fillMaxWidth().glass(c, RoundedCornerShape(28.dp), shadow = false).press(scaleTo = 0.985f, haptic = true, onClick = onAdd).testTag("home-add-widget").padding(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(64.dp).clip(RoundedCornerShape(18.dp)).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) {
                val b = face
                if (b != null) Image(b.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                else Image(androidx.compose.ui.res.painterResource(if (c.dark) app.parley.android.R.drawable.empty_photos_night else app.parley.android.R.drawable.empty_photos), null, Modifier.size(50.dp))
            }
            Txt(t("chats.home.widget"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold, maxLines = 2, modifier = Modifier.weight(1f).padding(horizontal = 14.dp))
            Box(Modifier.size(40.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.plus, c.metalText, size = 20.dp, stroke = 2.4f) }
        }
        app.parley.android.ui.components.Folds(asked) { Txt(t("chats.home.hold"), P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), color = c.mutedForeground, modifier = Modifier.padding(start = 4.dp, end = 4.dp, top = 12.dp)) }
    }
}

/** The newest photo from each, as large as the page, the next one's edge in sight. */
@Composable
private fun Newest(showing: List<MessageRow>, onOpen: (MessageRow) -> Unit, onBack: (String) -> Unit) {
    val repo = ParleyApp.instance.repo
    val pages = androidx.compose.foundation.pager.rememberPagerState { showing.size }
    val one = showing.size == 1
    // A new one is the first, and is come back to.
    LaunchedEffect(showing.first().id) { if (pages.currentPage != 0) pages.animateScrollToPage(0) }
    androidx.compose.foundation.pager.HorizontalPager(
        pages, Modifier.fillMaxWidth().padding(bottom = 24.dp).testTag("home-newest"), contentPadding = PaddingValues(start = 16.dp, end = if (one) 16.dp else 44.dp), pageSpacing = 10.dp, beyondViewportPageCount = 1, key = { showing[it].id },
    ) { i ->
        val m = showing[i]
        val p = repo.person(m.senderId)
        val name = (p?.name ?: m.senderName).substringBefore(' ')
        val photo by produceState(repo.cachedPicture(m.media[0].src), m.id) { value = repo.picture(m.media[0].src, 1080) }
        Box(Modifier.fillMaxWidth().aspectRatio(0.94f).clip(RoundedCornerShape(34.dp)).background(P.colors.foreground.copy(alpha = 0.06f)).press(scaleTo = 0.985f) { onOpen(m) }) {
            photo?.let { Image(it.asImageBitmap(), name, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
            Box(Modifier.fillMaxSize().background(Brush.verticalGradient(0.58f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.55f))))
            Row(Modifier.align(Alignment.BottomStart).fillMaxWidth().padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                app.parley.android.ui.components.Avatar(p?.name ?: m.senderName, m.senderHue, p?.photo.orEmpty(), 42.dp, Modifier.border(2.dp, Color.White, CircleShape))
                Column(Modifier.weight(1f).padding(start = 11.dp, end = 10.dp)) {
                    Txt(name, P.type.headline.copy(fontSize = 18.sp, lineHeight = 22.sp), color = Color.White, weight = FontWeight.Bold, maxLines = 1)
                    Txt(m.body.ifEmpty { app.parley.android.ui.components.When.day(m.createdAt) + ", " + Fmt.clock(m.createdAt) }, P.type.footnote.copy(fontSize = 13.5.sp), color = Color.White.copy(alpha = 0.88f), maxLines = 1)
                }
                app.parley.android.ui.components.CameraKey(t("media.attach.camera"), size = 44.dp, ring = Color.Transparent) { onBack(m.senderId) }
            }
        }
    }
}

private fun monthStart(at: Long): Long = Calendar.getInstance().apply { timeInMillis = dayOf(at); set(Calendar.DAY_OF_MONTH, 1) }.timeInMillis

@Composable
private fun MonthName(month: Long, modifier: Modifier) {
    val name = remember(month) {
        val here = Calendar.getInstance().get(Calendar.YEAR) == Calendar.getInstance().apply { timeInMillis = month }.get(Calendar.YEAR)
        android.icu.text.DateFormat.getInstanceForSkeleton(if (here) "LLLL" else "LLLLy", Fmt.javaLocale).format(java.util.Date(month)).replaceFirstChar { it.titlecase(Fmt.javaLocale) }
    }
    Txt(name, P.type.headline.copy(fontSize = 20.sp, lineHeight = 26.sp, letterSpacing = (-0.3).sp), weight = FontWeight.Bold, modifier = modifier.widthIn(max = 520.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 10.dp))
}

/** One there has been: the photo, the day it came, and whose it is. */
@Composable
private fun Past(m: MessageRow, modifier: Modifier, onOpen: () -> Unit) {
    val p = ParleyApp.instance.repo.person(m.senderId)
    val day = remember(m.id) { android.icu.text.DateFormat.getInstanceForSkeleton("dMMM", Fmt.javaLocale).format(java.util.Date(m.createdAt)) }
    val name = p?.name ?: m.senderName
    Box(modifier.aspectRatio(1f).clip(RoundedCornerShape(18.dp)).semantics(mergeDescendants = true) { contentDescription = "$name, $day"; role = Role.Button }.press(scaleTo = 0.95f, onClick = onOpen).testTag("home-day")) {
        SmallPhoto(m, Modifier.fillMaxSize(), 360)
        Box(Modifier.fillMaxSize().background(Brush.verticalGradient(0.6f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.5f))))
        Row(Modifier.align(Alignment.BottomStart).padding(7.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            app.parley.android.ui.components.Avatar(name, m.senderHue, p?.photo.orEmpty(), 22.dp, Modifier.border(1.2.dp, Color.White, CircleShape))
            Txt(day, P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp, fontFeatureSettings = "tnum"), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
        }
    }
}

@Composable
internal fun SmallPhoto(m: MessageRow, modifier: Modifier, px: Int = 240) {
    val r = m.media.firstOrNull() ?: return
    val bmp = app.parley.android.ui.thread.gatedPicture(m, r, px)
    Box(modifier.background(P.colors.foreground.copy(alpha = 0.06f))) { bmp?.let { Image(it.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) } }
}
