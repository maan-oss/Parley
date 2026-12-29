package app.parley.android.ui.thread

import android.content.Context
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.LiveLocationService
import app.parley.android.data.Where
import app.parley.android.data.t
import app.parley.android.ui.components.glassEnds
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.Toggle
import app.parley.android.ui.components.softShadow
import app.parley.android.ui.map.MapCamera
import app.parley.android.ui.map.MapPin
import app.parley.android.ui.map.MapView
import app.parley.android.ui.theme.P
import androidx.compose.ui.graphics.toArgb
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.ceil
import kotlin.math.max
import kotlin.math.roundToInt

// Sharing a place from the message box (location-sheet.tsx): where you are now, or live for a while or until you arrive
// somewhere, on a real map. With somewhere to get to, a check in tells them if you haven't arrived by a time you pick: its
// message is sealed now and held by the server, which can't read it, and arriving takes it back.

internal class Spot(val lat: Double, val lng: Double, val name: String = "", val detail: String = "")

private const val HOUR = 3_600_000L
private const val UNTIL_ARRIVAL = 480
internal const val ARRIVE_WITHIN = 150.0

/** "15 minutes", "1 hour", "8 hours", in the app's language. */
private fun lengthWords(minutes: Int): String {
    val (n, unit) = if (minutes % 60 == 0) (minutes / 60) to android.icu.util.MeasureUnit.HOUR else minutes to android.icu.util.MeasureUnit.MINUTE
    return android.icu.text.MeasureFormat.getInstance(Fmt.javaLocale, android.icu.text.MeasureFormat.FormatWidth.WIDE).format(android.icu.util.Measure(n, unit))
}

/** Check in's first time: a walk's pace (12 minutes a kilometre) and a quarter of an hour, never under 30, on the next five. */
private fun suggestedBy(meters: Double): Long {
    val minutes = max(30, (meters / 1000 * 12).roundToInt() + 15)
    return ceil((System.currentTimeMillis() + minutes * 60_000.0) / 300_000).toLong() * 300_000
}

internal fun locationSheet(context: Context, chatId: String, answers: String? = null, way: Boolean = false) {
    val repo = ParleyApp.instance.repo
    Sheets.show(t("thread.location.share")) { close ->
        val c = P.colors
        // Where the phone last was, straight away; the fresh place takes over as it comes.
        var spot by remember { mutableStateOf(Where.last(context)) }
        // Send was pressed before there was a place: it goes the moment one is found.
        var goes by remember { mutableStateOf(false) }
        var lost by remember { mutableStateOf(false) }
        var ask by remember { mutableIntStateOf(0) }
        var live by remember { mutableStateOf(way) }
        var minutes by remember { mutableIntStateOf(15) }
        var arrive by remember { mutableStateOf(way) }
        var dest by remember { mutableStateOf<Spot?>(null) }
        var query by remember { mutableStateOf("") }
        var found by remember { mutableStateOf<List<Spot>?>(null) }
        var failed by remember { mutableStateOf(false) }
        var checkIn by remember { mutableStateOf<Long?>(null) }
        LaunchedEffect(ask) {
            lost = false
            val at = Where.now(context)
            if (at != null) spot = at else if (spot == null) { lost = true; goes = false }
        }
        // Looked up as it is typed, near here (only the area goes: rounded to a tenth of a degree).
        LaunchedEffect(query, dest) {
            val q = query.trim()
            if (q.length < 2 || dest != null) { found = null; failed = false; return@LaunchedEffect }
            delay(300)
            val near = spot?.let { JSONObject().put("lat", Math.round(it.latitude * 10) / 10.0).put("lng", Math.round(it.longitude * 10) / 10.0) } ?: JSONObject.NULL
            val res = repo.action("findDestination", JSONArray().put(q).put(near).toString())
            failed = res?.optBoolean("ok") != true
            found = res?.optJSONArray("places")?.let { a -> (0 until a.length()).map { a.getJSONObject(it) }.map { Spot(it.optDouble("lat"), it.optDouble("lng"), it.optString("label"), it.optString("detail")) } }.orEmpty()
        }
        val here = spot
        val away = if (here != null) dest?.let { metersBetween(here.latitude, here.longitude, it.lat, it.lng) } else null
        val there = away != null && away <= ARRIVE_WITHIN
        val small = P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp)

        Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Box(Modifier.fillMaxWidth().height(230.dp).clip(RoundedCornerShape(24.dp))) {
                val going = dest.takeIf { live && arrive }
                if (here == null) MapArt("share-location", true, Modifier.fillMaxSize())
                else RealMap(here.latitude, here.longitude, going, ask, Modifier.fillMaxSize())
                val words = when {
                    lost -> t("thread.location.unavailableTitle")
                    here == null -> t("thread.location.finding")
                    going != null && away != null -> t("thread.location.toGoPlace", "distance" to distance(away), "place" to going.name)
                    else -> null
                }
                if (words != null) Row(
                    Modifier.align(Alignment.BottomStart).padding(10.dp).height(32.dp).clip(CircleShape).background(c.card).padding(horizontal = 12.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    if (here == null && !lost) Spinner(c.mutedForeground, 13.dp)
                    Txt(words, P.type.footnote.copy(fontSize = 13.sp), weight = FontWeight.Medium, maxLines = 1)
                }
                Box(
                    Modifier.align(Alignment.TopEnd).padding(8.dp).size(40.dp).glass(c, CircleShape).semantics { contentDescription = t("media.location.relocate"); role = Role.Button }.press(scaleTo = 0.92f) { ask++ },
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.locateFixed, c.foreground, size = 18.dp, stroke = 1.9f) }
            }
            Segmented(listOf("current" to t("thread.location.mode.current"), "live" to t("thread.location.mode.live")), if (live) "live" else "current") { live = it == "live" }

            if (!live) Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Txt(
                    if (here == null) t(if (lost) "thread.location.unavailableBody" else "thread.location.waiting") else t("media.location.accuracy", "distance" to distance(max(1.0, here.accuracy.toDouble()))),
                    small, color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp),
                )
                fun send(at: android.location.Location) {
                    try { repo.engine.sendKind(chatId, "location", "", JSONObject().put("lat", at.latitude).put("lng", at.longitude).toString(), answers); close() } catch (e: Exception) { Toasts.show(t("errors.network")) }
                }
                LaunchedEffect(goes, here) { if (goes && here != null) { goes = false; send(here) } }
                PrimaryButton(t("thread.location.sendCurrent"), Modifier.fillMaxWidth(), enabled = !lost, busy = goes) { if (here != null) send(here) else goes = true }
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { listOf(15, 60, 480).forEach { m -> Choice(lengthWords(m), !arrive && minutes == m, Modifier.weight(1f)) { minutes = m; arrive = false } } }
                    Choice(t("thread.location.untilArrive"), arrive, Modifier.fillMaxWidth()) { arrive = true }
                }
                app.parley.android.ui.components.Folds(arrive) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        val to = dest
                        if (to != null) {
                            PlaceRow(to.name, if (there) t("thread.location.destHere", "distance" to distance(ARRIVE_WITHIN)) else away?.let { t("thread.location.destAway", "distance" to distance(it)) } ?: to.detail, Modifier.glass(c, RoundedCornerShape(20.dp)).padding(end = 6.dp)) {
                                Box(Modifier.size(40.dp).semantics { contentDescription = t("thread.location.destChange"); role = Role.Button }.press(scaleTo = 0.9f) { dest = null; checkIn = null }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 17.dp, stroke = 2.1f) }
                            }
                            // Check in: told only if they haven't arrived by then.
                            if (!there) Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp)).padding(horizontal = 14.dp, vertical = 12.dp)) {
                                Row(
                                    Modifier.fillMaxWidth().semantics { contentDescription = t("thread.checkIn.title"); role = Role.Switch; selected = checkIn != null }.press(scaleTo = 0.99f) { checkIn = if (checkIn == null) suggestedBy(away ?: 3000.0) else null },
                                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                                ) {
                                    Box(Modifier.size(36.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(Lucide.shieldCheck, c.foreground, size = 17.dp, stroke = 1.9f) }
                                    Column(Modifier.weight(1f)) {
                                        Txt(t("thread.checkIn.title"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.Medium)
                                        Txt(t("thread.checkIn.sub"), small, color = c.mutedForeground)
                                    }
                                    Toggle(checkIn != null)
                                }
                                val by = checkIn
                                app.parley.android.ui.components.Folds(by != null) {
                                    Row(Modifier.fillMaxWidth().padding(top = 10.dp, start = 48.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Txt(t("thread.checkIn.by", "time" to Fmt.clock(by ?: 0L)), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, modifier = Modifier.weight(1f))
                                        val now = System.currentTimeMillis()
                                        Step(Lucide.minus, t("thread.checkIn.earlier"), by != null && by - 900_000 >= now + 600_000) { checkIn = by!! - 900_000 }
                                        Step(Lucide.plus, t("thread.checkIn.later"), by != null && by + 900_000 <= now + 12 * HOUR) { checkIn = by!! + 900_000 }
                                    }
                                }
                            }
                        } else {
                            SearchField(query, { query = it.take(120) }, t("thread.location.destSearch"))
                            val list = found
                            if (failed) Txt(t("thread.location.searchFailed"), small, color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
                            else if (list != null && list.isEmpty()) Txt(t("thread.location.searchEmpty", "query" to query.trim()), small, color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
                            if (!list.isNullOrEmpty()) Column(rememberScrollState().let { s -> Modifier.heightIn(max = 190.dp).glassEnds(s).verticalScroll(s) }) {
                                list.forEach { p -> PlaceRow(p.name, p.detail, Modifier.clip(RoundedCornerShape(16.dp)).press(scaleTo = 0.98f) { dest = p }) {} }
                            }
                        }
                    }
                }
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    PrimaryButton(t(if (arrive) "thread.location.shareUntilArrive" else "thread.location.shareLive"), Modifier.fillMaxWidth(), enabled = here != null && (!arrive || (dest != null && !there))) {
                        val at = here ?: return@PrimaryButton
                        shareLive(context, chatId, at, if (arrive) UNTIL_ARRIVAL else minutes, dest.takeIf { arrive }, checkIn.takeIf { arrive }, answers)
                        close()
                    }
                    if (arrive && dest != null && !there) Txt(t("thread.location.destStops"), P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth())
                }
            }
        }
    }
}

/** Share ETA, from the card already looked at (EtaShare.kt): live, until arriving there. */
internal fun shareWay(context: Context, chatId: String, at: android.location.Location, dest: Spot) = shareLive(context, chatId, at, UNTIL_ARRIVAL, dest, null, null)

/** Starts the share, and with a check in books the message that goes only if they haven't arrived (composer.tsx shareLive). */
private fun shareLive(context: Context, chatId: String, at: android.location.Location, minutes: Int, dest: Spot?, checkIn: Long?, answers: String?) {
    val repo = ParleyApp.instance.repo
    repo.scope.launch {
        val now = System.currentTimeMillis()
        val to = dest?.let { JSONObject().put("lat", it.lat).put("lng", it.lng).apply { if (it.name.isNotEmpty()) put("name", it.name) } }
        val id = try { repo.engine.shareLiveLocation(chatId, at.latitude, at.longitude, minutes.toUInt(), answers, to?.toString()) } catch (e: Exception) { Toasts.show(t("errors.network")); return@launch }
        LiveLocationService.start(context, id, now + minutes * 60_000L, to?.let { JSONObject(it.toString()).put("chat", chatId).put("from", now) })
        if (dest == null || checkIn == null) return@launch
        val name = repo.me.value?.name.orEmpty().trim().split(" ").first()
        val time = Fmt.clock(checkIn)
        val words = if (dest.name.isNotEmpty()) t("thread.checkIn.alertPlace", "name" to name, "place" to dest.name, "time" to time) else t("thread.checkIn.alert", "name" to name, "time" to time)
        val held = withContext(Dispatchers.IO) { runCatching { JSONObject(repo.engine.scheduleText(chatId, words, id, checkIn)) }.getOrNull() }
        if (held?.optBoolean("ok") == true && held.optString("id").isNotEmpty()) LiveLocationService.checkIn(context, id, held.optString("id")) else Toasts.show(t("thread.checkIn.failed"))
    }
}

@Composable
private fun Choice(words: String, on: Boolean, modifier: Modifier, onClick: () -> Unit) {
    val c = P.colors
    Box(
        modifier.height(44.dp).then(if (on) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape)).semantics { role = Role.RadioButton; selected = on }.press(scaleTo = 0.97f, haptic = true, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Txt(words, P.type.subhead.copy(fontSize = 14.sp), color = if (on) c.metalText else c.foreground, weight = FontWeight.Medium, maxLines = 1) }
}

@Composable
private fun Step(icon: app.parley.android.ui.icons.LineIcon, label: String, enabled: Boolean, onClick: () -> Unit) {
    val c = P.colors
    Box(Modifier.size(40.dp).glass(c, CircleShape).semantics { contentDescription = label; role = Role.Button }.press(enabled = enabled, scaleTo = 0.9f, onClick = onClick), contentAlignment = Alignment.Center) {
        Icon(icon, c.foreground.copy(alpha = if (enabled) 1f else 0.35f), size = 17.dp, stroke = 2f)
    }
}

@Composable
private fun PlaceRow(name: String, detail: String, modifier: Modifier, end: @Composable () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().then(modifier).padding(start = 12.dp, top = 9.dp, bottom = 9.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Box(Modifier.size(36.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(Lucide.mapPin, c.foreground, size = 17.dp, stroke = 1.9f) }
        Column(Modifier.weight(1f)) {
            Txt(name, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.Medium, maxLines = 1)
            if (detail.isNotEmpty()) Txt(detail, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 2)
        }
        end()
    }
}

// ----- The map -----

/** You on the map, and where you're going: both in sight, a dotted line between. It can be moved and pinched. */
@Composable
internal fun RealMap(lat: Double, lng: Double, dest: Spot?, again: Int, modifier: Modifier) {
    val c = P.colors
    val me = ParleyApp.instance.repo.me.value
    BoxWithConstraints(modifier) {
        val w = maxWidth.value.toDouble(); val h = maxHeight.value.toDouble()
        fun look() = if (dest == null) Triple(MapCamera.xOf(lng), MapCamera.yOf(lat), 15.6) else MapCamera.around(listOf(lat to lng, dest.lat to dest.lng), w - 110, h - 90, 16.0)
        val camera = remember { val (x, y, z) = look(); MapCamera(lat, lng, z).also { it.x = x; it.y = y } }
        // Somewhere to go picked or let go, or "find me again": back to everyone in sight. Moved by hand, it stays put as you do.
        var framed by remember { mutableStateOf(dest to again) }
        LaunchedEffect(lat, lng, dest, again) {
            val fresh = framed != (dest to again)
            if (fresh) { framed = dest to again; camera.moved = false }
            if (!camera.moved) { val (x, y, z) = look(); if (fresh) camera.glide(x, y, z) else { camera.x = x; camera.y = y; camera.zoom = z } }
        }
        val ink = c.foreground.copy(alpha = 0.75f).toArgb()
        MapView(
            camera, Modifier.fillMaxSize(),
            pins = listOfNotNull(
                dest?.let { d -> MapPin(d.lat, d.lng, 20f) { Box(Modifier.size(34.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.flag, c.metalText, size = 16.dp, stroke = 2f) } } },
                MapPin(lat, lng, 26f) { Avatar(me?.name.orEmpty(), me?.hue ?: 0, me?.photo.orEmpty(), 38.dp, Modifier.softShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 10.dp, color = Color.Black.copy(alpha = 0.3f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 3.dp)))) },
            ),
            under = if (dest == null) null else { at -> val a = at(lat, lng); val b = at(dest.lat, dest.lng); drawLine(a.first, a.second, b.first, b.second, dotted(ink, density())) },
        )
        MapCredit(Modifier.align(Alignment.BottomEnd))
    }
}

internal fun density() = android.content.res.Resources.getSystem().displayMetrics.density
internal fun dotted(ink: Int, density: Float) = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
    style = android.graphics.Paint.Style.STROKE; color = ink; strokeWidth = 3f * density; strokeCap = android.graphics.Paint.Cap.ROUND
    pathEffect = android.graphics.DashPathEffect(floatArrayOf(0.1f, 7f * density), 0f)
}

/** Whose map it is, as its licence asks. */
@Composable
internal fun MapCredit(modifier: Modifier) {
    Txt("© OpenStreetMap", P.type.caption.copy(fontSize = 9.sp, lineHeight = 11.sp), color = P.colors.foreground.copy(alpha = 0.55f), modifier = modifier.padding(horizontal = 7.dp, vertical = 5.dp))
}
