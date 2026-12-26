package app.parley.android.ui.settings

import app.parley.android.ui.components.ground
import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Overlays
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// Bump to share (bump.tsx, bump-store.ts, bump-motion.ts): touch two phones together with Parley open on both, and each gets
// the other's contact card. Each phone feels the same knock and tells the server, which pairs the two that knocked together.
// It is silent. The screens take the whole phone and say as little as they can: a moving picture, one line, a button or two.

private const val LISTEN_MS = 60_000L
// A knock: the phone's acceleration (gravity left out) jumps past this, in m/s², and by this much from one reading to the next.
private const val KNOCK = 6.5f
private const val JOLT = 4f
// One knock bounces for a moment after; anything in this time is the same knock.
private const val SETTLE_MS = 900L

object Bump {
    /** off, listening, matched, saved, timeout, error. */
    var phase by mutableStateOf("off")
        private set
    var knocks by mutableStateOf(0)
        private set
    var person by mutableStateOf<JSONObject?>(null)
        private set
    var problem by mutableStateOf("")
        private set
    private var matchId = ""
    private var stopFeel: (() -> Unit)? = null
    private var timer: Job? = null
    private var watch: Job? = null
    private var run = 0

    private fun buzz(ms: Long, strong: Boolean) {
        val v = ParleyApp.instance.getSystemService(Vibrator::class.java) ?: return
        runCatching { if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(ms, if (strong) 255 else 90)) }
    }

    /** Opens the sheet and starts listening for a knock. */
    fun open() {
        Overlays.show { BumpSheet() }
        start()
    }

    private fun halt() {
        run++
        stopFeel?.invoke(); stopFeel = null
        timer?.cancel(); timer = null
        watch?.cancel(); watch = null
    }

    fun start() {
        if (phase == "listening" || phase == "matched") return
        val repo = ParleyApp.instance.repo
        val sm = ParleyApp.instance.getSystemService(Context.SENSOR_SERVICE) as SensorManager
        val linear = sm.getDefaultSensor(Sensor.TYPE_LINEAR_ACCELERATION)
        val sensor = linear ?: sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
        if (sensor == null) { phase = "error"; problem = t("settings.bump.motionOff"); return }
        val mine = ++run
        knocks = 0
        phase = "listening"
        // The server's word that two phones met comes over the live connection.
        watch = repo.scope.launch {
            repo.linkEvents.collect { e ->
                val ev = e.optJSONObject("bump") ?: return@collect
                if (ev.optString("kind") != "matched" || phase != "listening") return@collect
                halt()
                buzz(30, true)
                matchId = ev.optString("id")
                person = ev.optJSONObject("person")
                phase = "matched"
            }
        }
        // The phone feels for a knock from the first moment, not once the server has answered: a knock while it is still
        // being asked is kept and told the instant the server is listening, so a quick touch is never lost.
        // 0: the server isn't listening yet; 1: a knock is waiting for it; 2: it is listening.
        val ready = java.util.concurrent.atomic.AtomicInteger(0)
        val tell = { repo.scope.launch { repo.action("bumpKnock", "[]") }; Unit }
        var last = 0f
        var quietUntil = 0L
        val listener = object : SensorEventListener {
            override fun onSensorChanged(e: SensorEvent) {
                val (x, y, z) = Triple(e.values[0], e.values[1], e.values[2])
                val size = if (linear != null) Math.sqrt((x * x + y * y + z * z).toDouble()).toFloat() else Math.abs(Math.sqrt((x * x + y * y + z * z).toDouble()).toFloat() - 9.81f)
                val jolt = Math.abs(size - last)
                last = size
                val now = System.currentTimeMillis()
                if (now < quietUntil || size < KNOCK || jolt < JOLT) return
                quietUntil = now + SETTLE_MS
                if (phase != "listening") return
                buzz(18, true)
                knocks++
                if (!ready.compareAndSet(0, 1) && ready.get() == 2) tell()
            }
            override fun onAccuracyChanged(s: Sensor?, a: Int) {}
        }
        sm.registerListener(listener, sensor, SensorManager.SENSOR_DELAY_GAME)
        stopFeel = { sm.unregisterListener(listener) }
        repo.scope.launch {
            val res = repo.action("bumpListen", "[]")
            if (mine != run) return@launch
            if (res?.optBoolean("ok") != true) { halt(); phase = "error"; problem = failText(res); return@launch }
            if (ready.getAndSet(2) == 1) tell()
            timer = repo.scope.launch {
                delay(LISTEN_MS)
                if (mine != run) return@launch
                halt()
                repo.action("bumpStop", "[]")
                phase = "timeout"
            }
        }
    }

    fun cancel() {
        val was = phase
        halt()
        phase = "off"
        Overlays.close()
        if (was == "listening") ParleyApp.instance.repo.let { r -> r.scope.launch { r.action("bumpStop", "[]") } }
    }

    fun save() {
        if (phase != "matched") return
        val repo = ParleyApp.instance.repo
        repo.scope.launch {
            val res = repo.action("bumpAccept", JSONArray().put(matchId).toString())
            if (res?.optBoolean("ok") != true) { phase = "error"; problem = failText(res); return@launch }
            phase = "saved"
            buzz(40, false)
            runCatching { repo.refresh() }
            delay(1600)
            if (phase == "saved") { phase = "off"; Overlays.close() }
        }
    }

    fun notNow() { if (phase == "matched") { phase = "off"; Overlays.close() } }
}

@Composable
private fun BumpSheet() {
    val c = P.colors
    val me by ParleyApp.instance.repo.me.collectAsStateWithLifecycle()
    val rise = remember { Animatable(1f) }
    LaunchedEffect(Unit) { rise.animateTo(0f, spring(dampingRatio = 0.86f, stiffness = 380f)) }
    val close = { if (Bump.phase == "matched") Bump.notNow() else Bump.cancel() }
    BackHandler { close() }
    // A phone that goes to the background stops listening.
    val owner = LocalLifecycleOwner.current
    DisposableEffect(owner) {
        val obs = LifecycleEventObserver { _, ev -> if (ev == Lifecycle.Event.ON_STOP && Bump.phase == "listening") Bump.cancel() }
        owner.lifecycle.addObserver(obs)
        onDispose { owner.lifecycle.removeObserver(obs) }
    }
    BoxWithConstraints(Modifier.fillMaxSize().graphicsLayer { translationY = rise.value * size.height }.ground(c).semantics { contentDescription = t("settings.bump.title") }) {
        AnimatedContent(Bump.phase, transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(180)) }, label = "bump", modifier = Modifier.fillMaxSize()) { phase ->
            Box(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding()) {
                when (phase) {
                    "listening" -> Listening(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "")
                    "matched", "saved" -> Bump.person?.let { Match(it, saved = phase == "saved") }
                    "timeout" -> Stopped(t("settings.bump.timeout")) { Button(t("settings.bump.again")) { Bump.start() } }
                    "error" -> Stopped(Bump.problem) { Button(t("common.done"), kind = ButtonKind.Glass) { Bump.cancel() } }
                    else -> {}
                }
            }
        }
    }
}

/** Waiting: rings drift out from the photo in the middle, one line, and Cancel. Each knock felt is answered at once. */
@Composable
private fun Listening(name: String, hue: Int, photo: String) {
    val c = P.colors
    val spin = rememberInfiniteTransition(label = "rings")
    val ring = (0 until 3).map { i -> spin.animateFloat(0f, 1f, infiniteRepeatable(tween(3600, delayMillis = 0, easing = LinearEasing), RepeatMode.Restart, initialStartOffset = androidx.compose.animation.core.StartOffset(i * 1200)), label = "ring$i") }
    val breathe by spin.animateFloat(1f, 1.035f, infiniteRepeatable(tween(1300, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "breathe")
    val give = remember { Animatable(1f) }
    val pulse = remember { Animatable(0f) }
    LaunchedEffect(Bump.knocks) {
        if (Bump.knocks == 0) return@LaunchedEffect
        launch { give.snapTo(1f); give.animateTo(0.9f, tween(115)); give.animateTo(1f, tween(400)) }
        launch { pulse.snapTo(1f); pulse.animateTo(0f, tween(900)) }
    }
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val big = maxOf(maxWidth, maxHeight) * 1.4f
        ring.forEach { p ->
            Box(
                Modifier.align(Alignment.Center).size(big).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val s = 0.05f + 0.95f * p.value; scaleX = s; scaleY = s; alpha = 0.7f * (1f - p.value) }
                    .border(1.dp, c.foreground.copy(alpha = 0.25f), CircleShape),
            )
        }
        Column(Modifier.fillMaxSize().padding(horizontal = 24.dp, vertical = 48.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.SpaceBetween) {
            Txt(t("settings.bump.listenTitle"), P.type.largeTitle.copy(fontSize = 28.sp, lineHeight = 32.sp, letterSpacing = (-0.56).sp), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.widthIn(max = 300.dp))
            Box(contentAlignment = Alignment.Center) {
                Box(Modifier.size(124.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val s = 1f + 1.4f * (1f - pulse.value); scaleX = s; scaleY = s; alpha = 0.8f * pulse.value }.border(2.dp, c.foreground.copy(alpha = 0.4f), CircleShape))
                Box(Modifier.graphicsLayer { scaleX = breathe * give.value; scaleY = breathe * give.value }.size(124.dp).clip(CircleShape).background(c.background), contentAlignment = Alignment.Center) {
                    Avatar(name, hue, photo, 112.dp)
                }
            }
            Button(t("common.cancel"), Modifier.fillMaxWidth().widthIn(max = 280.dp), ButtonKind.Glass) { Bump.cancel() }
        }
    }
}

/** The match: the other person's card grows out of the top, their picture large, their name big over two lines. */
@Composable
private fun Match(person: JSONObject, saved: Boolean) {
    val c = P.colors
    val grow = remember { Animatable(if (saved) 1f else 0f) }
    LaunchedEffect(Unit) { grow.animateTo(1f, spring(dampingRatio = 0.8f, stiffness = 180f)) }
    val tick = remember { Animatable(if (saved) 0f else 0f) }
    LaunchedEffect(saved) { if (saved) tick.animateTo(1f, spring(dampingRatio = 0.55f, stiffness = 600f)) }
    val name = person.optString("name")
    val space = name.indexOf(' ')
    val lines = if (space > 0) listOf(name.substring(0, space), name.substring(space + 1)) else listOf(name)
    val hue = person.optInt("hue")
    Column(Modifier.fillMaxSize().padding(start = 12.dp, end = 12.dp, top = 12.dp, bottom = 16.dp)) {
        Box(
            Modifier.weight(1f).fillMaxWidth().graphicsLayer {
                val s = 0.6f + 0.4f * grow.value
                scaleX = s; scaleY = s; alpha = grow.value
                transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0.5f, 0f)
            }.clip(RoundedCornerShape(44.dp)).bannerTone(hue, true)
                .background(Brush.verticalGradient(0f to Color.Black.copy(alpha = 0.12f), 0.5f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.4f))),
            contentAlignment = Alignment.Center,
        ) {
            Column(Modifier.padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Box {
                    Box(Modifier.size(158.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.35f)), contentAlignment = Alignment.Center) {
                        Avatar(name, hue, person.optString("photo"), 148.dp)
                    }
                    if (saved) Box(
                        Modifier.align(Alignment.BottomEnd).offset(x = 4.dp, y = 4.dp).graphicsLayer { scaleX = tick.value; scaleY = tick.value }
                            .size(52.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.8f)).padding(4.dp).metal(c, CircleShape),
                        contentAlignment = Alignment.Center,
                    ) { Icon(Lucide.check, c.metalText, size = 22.dp, stroke = 3f) }
                }
                Column(Modifier.padding(top = 24.dp).semantics { contentDescription = name }, horizontalAlignment = Alignment.CenterHorizontally) {
                    lines.forEach { Txt(it, P.type.largeTitle.copy(fontSize = 38.sp, lineHeight = 40.sp, letterSpacing = (-1.14).sp), color = Color.White, weight = FontWeight.ExtraBold, maxLines = 1, align = TextAlign.Center) }
                }
                Txt("@" + person.optString("handle"), P.type.body.copy(fontSize = 16.sp), color = Color.White.copy(alpha = 0.8f), weight = FontWeight.Medium, modifier = Modifier.padding(top = 10.dp))
                person.optString("about").takeIf { it.isNotBlank() }?.let { Txt(it, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = Color.White.copy(alpha = 0.85f), maxLines = 2, align = TextAlign.Center, modifier = Modifier.padding(top = 12.dp).widthIn(max = 280.dp)) }
            }
        }
        if (saved) Box(Modifier.fillMaxWidth().height(98.dp).semantics { liveRegion = LiveRegionMode.Polite }, contentAlignment = Alignment.Center) {
            Txt(t("settings.bump.saved"), P.type.title.copy(fontSize = 22.sp, letterSpacing = (-0.44).sp), weight = FontWeight.SemiBold)
        } else Column(Modifier.fillMaxWidth().padding(top = 12.dp, start = 4.dp, end = 4.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Box(Modifier.fillMaxWidth().height(54.dp).metal(c, CircleShape).press(scaleTo = 0.97f) { Bump.save() }, contentAlignment = Alignment.Center) {
                Txt(t("settings.bump.save"), P.type.bodyMedium.copy(fontSize = 16.5.sp), color = c.metalText, weight = FontWeight.SemiBold)
            }
            Box(Modifier.fillMaxWidth().height(44.dp).press(scaleTo = 0.98f) { Bump.notNow() }, contentAlignment = Alignment.Center) {
                Txt(t("settings.bump.notNow"), P.type.body.copy(fontSize = 15.sp), color = c.foreground.copy(alpha = 0.8f), weight = FontWeight.Medium)
            }
        }
    }
}

/** The last screens (no match, or something went wrong): a phone, one line, and one button. */
@Composable
private fun Stopped(line: String, action: @Composable () -> Unit) {
    val c = P.colors
    Column(Modifier.fillMaxSize().padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(32.dp, Alignment.CenterVertically)) {
        Box(Modifier.size(104.dp).glass(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.smartphone, c.mutedForeground, size = 34.dp, stroke = 1.5f) }
        Txt(line, P.type.largeTitle.copy(fontSize = 24.sp, lineHeight = 31.sp, letterSpacing = (-0.48).sp), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.widthIn(max = 300.dp).semantics { liveRegion = LiveRegionMode.Polite })
        action()
    }
}
