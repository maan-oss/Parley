package app.parley.android.ui.auth

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.Sim
import app.parley.android.data.SimCheck
import app.parley.android.data.Sims
import app.parley.android.data.t
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.PickMark
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.thread.takesTouches
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch

// The SIM an account with an Indian number is tied to (data/SimCheck.kt): picked at sign-up, and looked for after it.

/** The SIMs in this phone, one to a row. */
@Composable
internal fun SimRows(sims: List<Sim>, picked: String?, onPick: (String) -> Unit) {
    val c = P.colors
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        for (s in sims) Row(
            Modifier.fillMaxWidth().height(68.dp).semantics { role = Role.RadioButton; selected = s.id == picked }.press(scaleTo = 0.98f) { onPick(s.id) }.glass(c, RoundedCornerShape(24.dp)).padding(horizontal = 20.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Column(Modifier.weight(1f)) {
                Txt(if (s.embedded) t("auth.sim.esim") else t("auth.sim.slot", "slot" to s.slot + 1), P.type.body.copy(fontSize = 16.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
                if (s.carrier.isNotEmpty()) Txt(s.carrier, P.type.subhead.copy(fontSize = 14.sp), color = c.mutedForeground, maxLines = 1)
            }
            PickMark(s.id == picked)
        }
    }
}

/** Asks for the phone permission where a SIM is needed, and says what came of it. */
@Composable
internal fun rememberSimAccess(onAnswer: (Boolean) -> Unit): () -> Unit {
    val context = LocalContext.current
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { got ->
        val yes = got[android.Manifest.permission.READ_PHONE_STATE] == true
        // Turned down for good: Android doesn't ask again, so the app's own page in Settings is where it is allowed.
        if (!yes && (context as? android.app.Activity)?.shouldShowRequestPermissionRationale(android.Manifest.permission.READ_PHONE_STATE) == false && asked) {
            runCatching { context.startActivity(android.content.Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.fromParts("package", context.packageName, null))) }
        }
        asked = true
        onAnswer(yes)
    }
    return { if (Sims.allowed(context)) onAnswer(true) else ask.launch(Sims.PERMISSIONS) }
}
private var asked = false

/** What is in the way and what puts it right, for the drawer and the cover. */
@Composable
private fun SimBody(change: Boolean = false, onDone: () -> Unit) {
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val need = SimCheck.need
    var changing by remember { mutableStateOf(change) }
    var picked by remember { mutableStateOf<String?>(null) }
    var password by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(need) { if (need == null) onDone() }
    fun again() { if (busy) return; busy = true; scope.launch { SimCheck.look(fresh = true); busy = false } }
    val allow = rememberSimAccess { if (it) again() }
    val sims = remember(need, busy) { if (Sims.allowed(context)) Sims.list(context).filter { Sims.fits(it, SimCheck.number) } else emptyList() }
    val choosing = need == SimCheck.Need.Pick || changing
    LaunchedEffect(sims, choosing) { if (choosing && picked == null && sims.size == 1) picked = sims[0].id }
    Column(Modifier.fillMaxWidth().padding(horizontal = 22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Txt(
            t(when { need == SimCheck.Need.Access -> "auth.sim.allowPhone"; choosing -> "auth.sim.pick"; else -> "auth.sim.missingTitle" }),
            P.type.title.copy(fontSize = 23.sp, lineHeight = 29.sp, letterSpacing = (-0.4).sp), weight = FontWeight.Bold, align = TextAlign.Center,
        )
        Txt(
            t(when { need == SimCheck.Need.Access -> "auth.sim.noPermission"; choosing -> "auth.sim.pickHint"; else -> "auth.sim.missingBody" }),
            P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 8.dp).widthIn(max = 330.dp),
        )
        Spacer(Modifier.height(22.dp))
        if (choosing) {
            SimRows(sims, picked) { picked = it; error = null }
            // Another SIM than the one it was tied to: the password says it is the same person.
            if (changing) { Spacer(Modifier.height(14.dp)); HugeField(password, { password = it; error = null }, t("auth.field.password"), password = true, ime = ImeAction.Done, onDone = {}) }
            if (error != null) { Spacer(Modifier.height(10.dp)); ErrorLine(error) }
            Spacer(Modifier.height(18.dp))
            MainButton(t("common.next"), ready = picked != null && (!changing || password.isNotEmpty()), busy = busy) {
                val sim = picked ?: return@MainButton
                busy = true
                scope.launch {
                    error = if (changing) SimCheck.change(sim, password) else if (SimCheck.pick(sim)) null else t("errors.network")
                    busy = false
                }
            }
        } else {
            MainButton(t(if (need == SimCheck.Need.Access) "auth.sim.allowPhone" else "auth.sim.check"), busy = busy) { if (need == SimCheck.Need.Access) allow() else again() }
            if (need == SimCheck.Need.Missing && sims.isNotEmpty()) { Spacer(Modifier.height(10.dp)); GlassWide(t("auth.sim.pick")) { changing = true } }
        }
        Spacer(Modifier.height(24.dp))
    }
}

/** What is left of the three days, a second at a time. At nothing, the app covers itself. */
@Composable
private fun rememberLeft(): Long {
    val ends = SimCheck.endsAt
    var left by remember(ends) { mutableStateOf((ends - System.currentTimeMillis()).coerceAtLeast(0L)) }
    LaunchedEffect(ends) {
        if (ends == 0L) return@LaunchedEffect
        while (true) {
            left = (ends - System.currentTimeMillis()).coerceAtLeast(0L)
            if (left == 0L) { SimCheck.timeUp(); break }
            // On the second, so it never skips one.
            kotlinx.coroutines.delay(left % 1000L + 1L)
        }
    }
    return left
}

/** "2d 23:41:09": days while there are any, in the reader's own language, then the clock. */
internal fun simClock(left: Long): String {
    val s = (left + 999L) / 1000L
    val clock = String.format(app.parley.android.data.Fmt.javaLocale, "%02d:%02d:%02d", s % 86_400L / 3600L, s % 3600L / 60L, s % 60L)
    val days = s / 86_400L
    if (days == 0L) return clock
    return android.icu.text.MeasureFormat.getInstance(app.parley.android.data.Fmt.javaLocale, android.icu.text.MeasureFormat.FormatWidth.NARROW).format(android.icu.util.Measure(days, android.icu.util.MeasureUnit.DAY)) + " " + clock
}

/** At the top of the chats while the three days run: what is needed, and how long there is. It goes when it is put right. */
@Composable
internal fun SimCard(modifier: Modifier) {
    val c = P.colors
    val need = SimCheck.need ?: return
    val title = t(when (need) { SimCheck.Need.Access -> "auth.sim.allowPhone"; SimCheck.Need.Pick -> "auth.sim.pick"; SimCheck.Need.Missing -> "auth.sim.missingTitle" })
    val left = rememberLeft()
    val part = (left / (3f * 24f * 3_600_000f)).coerceIn(0f, 1f)
    Row(
        modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp).press(scaleTo = 0.985f) { Sheets.show("") { close -> SimBody(onDone = close) } }.glass(c, RoundedCornerShape(24.dp)).padding(start = 13.dp, end = 16.dp, top = 12.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(13.dp),
    ) {
        // The time as a ring that empties round the phone.
        Box(Modifier.size(46.dp).drawBehind {
            val w = 3.5.dp.toPx()
            val at = androidx.compose.ui.geometry.Offset(w / 2f, w / 2f)
            val room = androidx.compose.ui.geometry.Size(size.width - w, size.height - w)
            val line = androidx.compose.ui.graphics.drawscope.Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round)
            drawArc(c.foreground.copy(alpha = 0.12f), 0f, 360f, false, at, room, style = line)
            drawArc(c.foreground, -90f, -360f * part, false, at, room, style = line)
        }, contentAlignment = Alignment.Center) { Icon(Lucide.smartphone, c.foreground, size = 19.dp) }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(1.dp)) {
            Txt(title, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold)
            Txt(simClock(left), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp, fontFeatureSettings = "tnum"), weight = FontWeight.Medium, color = c.mutedForeground, maxLines = 1)
        }
        Icon(Lucide.chevronRight, c.mutedForeground, size = 18.dp)
    }
}

/** Parley's own short film (design/sim-film): the phone sneezes its SIM to the top of the shelves, and it comes all the way down again. Round and round, silent until the sound is asked for. */
@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
@Composable
private fun SimFilm(modifier: Modifier) {
    val context = LocalContext.current
    Box(modifier.clip(RoundedCornerShape(32.dp)).background(androidx.compose.ui.graphics.Color(0xFF1D1230))) {
        val still = app.parley.android.ui.theme.LocalReduceMotion.current || android.os.Build.FINGERPRINT == "robolectric"
        if (still) { androidx.compose.foundation.Image(androidx.compose.ui.res.painterResource(app.parley.android.R.drawable.sim_film), null, Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop); return@Box }
        val player = remember {
            androidx.media3.exoplayer.ExoPlayer.Builder(context).build().apply {
                setMediaItem(androidx.media3.common.MediaItem.fromUri("android.resource://${context.packageName}/${app.parley.android.R.raw.sim_film}"))
                repeatMode = androidx.media3.common.Player.REPEAT_MODE_ONE
                volume = 0f
                setAudioAttributes(androidx.media3.common.AudioAttributes.Builder().setUsage(androidx.media3.common.C.USAGE_MEDIA).setContentType(androidx.media3.common.C.AUDIO_CONTENT_TYPE_MOVIE).build(), false)
                prepare()
            }
        }
        var loud by remember { mutableStateOf(false) }
        LaunchedEffect(loud) { player.volume = if (loud) 1f else 0f }
        androidx.compose.runtime.DisposableEffect(Unit) { onDispose { player.release() } }
        // Only while it is looked at.
        androidx.lifecycle.compose.LifecycleStartEffect(player) { player.play(); onStopOrDispose { player.pause() } }
        androidx.media3.ui.compose.PlayerSurface(player, Modifier.fillMaxSize(), surfaceType = androidx.media3.ui.compose.SURFACE_TYPE_TEXTURE_VIEW)
        Box(
            Modifier.align(Alignment.BottomEnd).padding(14.dp).size(44.dp).semantics { role = Role.Button; contentDescription = t(if (loud) "calls.control.mute" else "calls.control.unmute") }.press(scaleTo = 0.94f) { loud = !loud }.background(androidx.compose.ui.graphics.Color.Black.copy(alpha = 0.42f), CircleShape),
            contentAlignment = Alignment.Center,
        ) { Icon(if (loud) Lucide.volume2 else Lucide.volumeX, androidx.compose.ui.graphics.Color.White, size = 20.dp) }
    }
}

/** The time is up: the SIM has to go back in, and there is something to watch while it does. */
@Composable
private fun SimWait(onChange: () -> Unit) {
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf(false) }
    val other = remember(SimCheck.need, busy) { Sims.allowed(context) && Sims.list(context).any { Sims.fits(it, SimCheck.number) } }
    // Looked for by itself while this is open: the SIM goes in and Parley is there, with nothing to tap.
    LaunchedEffect(Unit) { while (true) { kotlinx.coroutines.delay(3_000); SimCheck.look() } }
    Column(Modifier.fillMaxSize().padding(horizontal = 22.dp).padding(top = 16.dp, bottom = 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        androidx.compose.foundation.layout.BoxWithConstraints(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
            val wide = minOf(maxWidth, maxHeight * 0.75f)
            SimFilm(Modifier.size(wide, wide / 0.75f))
        }
        Txt(
            t("auth.sim.missingTitle"), P.type.title.copy(fontSize = 24.sp, lineHeight = 30.sp, letterSpacing = (-0.4).sp, lineBreak = androidx.compose.ui.text.style.LineBreak.Heading),
            weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.padding(top = 20.dp),
        )
        Txt(t("auth.sim.watch"), P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 6.dp).widthIn(max = 330.dp))
        Spacer(Modifier.height(20.dp))
        MainButton(t("auth.sim.check"), busy = busy) { if (!busy) { busy = true; scope.launch { SimCheck.look(fresh = true); busy = false } } }
        if (other) { Spacer(Modifier.height(10.dp)); GlassWide(t("auth.sim.pick"), onClick = onChange) }
    }
}

/** Over the app once the three days are over, until the SIM is back. */
@Composable
internal fun SimCover() {
    val c = P.colors
    var changing by remember { mutableStateOf(false) }
    Box(Modifier.fillMaxSize().background(c.background).takesTouches().statusBarsPadding().navigationBarsPadding().imePadding(), contentAlignment = Alignment.Center) {
        if (SimCheck.need == SimCheck.Need.Missing && !changing) Box(Modifier.widthIn(max = 460.dp)) { SimWait { changing = true } }
        else Column(Modifier.widthIn(max = 460.dp).verticalScroll(rememberScrollState()).padding(vertical = 24.dp)) { SimBody(change = changing) { changing = false } }
    }
    androidx.activity.compose.BackHandler { if (changing) changing = false else app.parley.android.MainActivity.current?.moveTaskToBack(true) }
}
