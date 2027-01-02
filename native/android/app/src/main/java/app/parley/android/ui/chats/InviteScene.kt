package app.parley.android.ui.chats

import kotlinx.coroutines.flow.first
import android.graphics.Bitmap
import androidx.compose.animation.togetherWith
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.mutableDoubleStateOf
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** The small paintings the scenes have in front of their large ones (assets/invites), read once and kept while any is on screen. */
internal object InviteArt {
    private val kept = java.util.concurrent.ConcurrentHashMap<String, Bitmap>()
    fun open(name: String): Bitmap? = kept[name] ?: runCatching { ParleyApp.instance.assets.open("invites/$name.webp").use { android.graphics.BitmapFactory.decodeStream(it) } }.getOrNull()?.also { kept[name] = it }
    private val dyed = java.util.concurrent.ConcurrentHashMap<String, Bitmap>()
    /** What a look has in front of its picture, each in the colour its maker chose where it takes one. */
    fun of(s: InviteStyle): Map<String, Bitmap> = InviteDraw.art(s).mapNotNull { n ->
        val b = open(n) ?: return@mapNotNull null
        val k = InviteDraw.TINTED[n]
        val shade = s.shade
        n to if (k == null || shade == null) b else { if (dyed.size > 40) dyed.clear(); dyed.getOrPut("$n|$shade") { InviteDraw.recolour(b, InviteDraw.rgbOf(shade, k)) } }
    }.toMap()
}

/** An invite as one is looked at: sealed until it is opened, and when that was. (invite-scene.tsx) */
internal class Invite(style: InviteStyle, opened: Boolean) {
    /** How it moves and opens; changed as its maker changes it, its clock going on. */
    var style by mutableStateOf(style)
    /** Handfuls thrown by a tap on the picture itself. */
    val tosses = androidx.compose.runtime.mutableStateListOf<Toss>()
    fun toss(x: Float, y: Float) { if (style.fx == "none" || openedAt == null) return; while (tosses.size > 5) tosses.removeAt(0); tosses.add(Toss(x.toDouble(), y.toDouble(), clock)) }
    /** Seconds on the scene's own clock; it stops while the page isn't on screen. */
    var clock by mutableDoubleStateOf(40.0)
    var openedAt by mutableStateOf<Double?>(if (opened) -100.0 else null)
        private set
    /** Its words are there: from a moment before it is all the way open. */
    var shown by mutableStateOf(opened)
    val fresh = !opened
    fun open() { openedAt = clock }
    fun seal() { openedAt = null; shown = false }
    val since: Double get() = openedAt?.let { clock - it } ?: -1.0

    companion object {
        private val prefs get() = ParleyApp.instance.getSharedPreferences("invites-opened", android.content.Context.MODE_PRIVATE)
        fun wasOpened(id: String) = prefs.contains(id)
        fun keepOpened(id: String) {
            val old = prefs.all.entries.sortedBy { (it.value as? Long) ?: 0L }.dropLast(199).map { it.key }
            prefs.edit().apply { old.forEach { remove(it) }; putLong(id, System.currentTimeMillis()) }.apply()
        }
    }
}

/** Whether scenes stand still just now: a drawer is over them, or what they are on is moving and has the phone's whole time. */
internal val LocalSceneStill = androidx.compose.runtime.compositionLocalOf<() -> Boolean> { { false } }

/** The scene, alive over its painting: `away` is how far the page has gone up over it. */
@Composable
internal fun InviteLayer(invite: Invite, modifier: Modifier = Modifier, small: Boolean = false, away: () -> Float = { 0f }) {
    val still = LocalReduceMotion.current
    val style = invite.style
    val art by produceState<Map<String, Bitmap>?>(null, style.fx, style.open, style.shade) { value = withContext(Dispatchers.IO) { InviteArt.of(style) } }
    // The envelope's parts, each drawn once at this size, and only while there is one to see.
    val density = androidx.compose.ui.platform.LocalDensity.current.density
    var room by remember { mutableStateOf(androidx.compose.ui.unit.IntSize.Zero) }
    val letter = style.open == "envelope" && invite.openedAt?.let { it > 0 } != false
    val envelope by produceState<Map<String, Bitmap>>(emptyMap(), letter, room, style.shade) {
        value = if (!letter || room.width == 0) emptyMap() else withContext(Dispatchers.Default) { InviteDraw.fold((room.width / density).toDouble(), (room.height / density).toDouble(), density, style.shade, InviteArt.open("paper"), InviteArt.open("liner")) }
    }
    val lean = rememberLean(!small && !still)
    val held by androidx.compose.runtime.rememberUpdatedState(LocalSceneStill.current)
    LaunchedEffect(invite, still) {
        if (still) return@LaunchedEffect
        var last = 0L
        var slow = 0f
        var halved = false
        while (true) {
            if (held()) { androidx.compose.runtime.snapshotFlow { held() }.first { !it }; last = 0L }
            withFrameNanos { now ->
                if (last != 0L) {
                    val dt = (now - last) / 1e9
                    invite.clock += dt.coerceIn(0.0, 0.1)
                    lean.follow(dt.toFloat())
                    if (invite.tosses.isNotEmpty()) invite.tosses.removeAll { invite.clock - it.at > 2.7 }
                    // A phone that can't keep up draws it every other frame from then on, evenly, and has the rest of its time for the page.
                    slow = if (dt > 0.024 && dt < 0.2) slow + 1f else (slow - 0.5f).coerceAtLeast(0f)
                    if (slow > 24f) halved = true
                }
                last = now
            }
            if (halved) withFrameNanos { }
        }
    }
    androidx.compose.foundation.Canvas(modifier.fillMaxSize().onSizeChanged { room = it }.clipToBounds().graphicsLayer { alpha = 1f - away() * 0.75f }) {
        val o = invite.since
        // Its parts are a moment in the making: until they are there it is plain paper, never the invite it hides.
        if (letter && o < 0 && (art == null || envelope.isEmpty())) { drawRect(Color(InviteDraw.rgbOf(style.shade ?: InviteDraw.PAPER_COLOUR, -0.05) or (0xFF shl 24))); return@Canvas }
        val pictures = art ?: return@Canvas
        val dark = InviteDraw.back(style, invite.clock, o).first
        if (dark > 0f) drawRect(Color.Black.copy(alpha = dark))
        drawIntoCanvas { c ->
            val g = c.nativeCanvas
            g.save()
            g.scale(density, density)
            InviteDraw.draw(g, style, if (envelope.isEmpty()) pictures else pictures + envelope, (size.width / density).toDouble(), (size.height / density).toDouble(), invite.clock, o, invite.tosses, lean.x, lean.y)
            g.restore()
        }
    }
}

/** How far the phone leans from how it is being held, -1 to 1 each way (invite-scene.tsx watchLean): what is near moves by it. */
internal class Lean { var x by mutableFloatStateOf(0f); var y by mutableFloatStateOf(0f); var toX = 0f; var toY = 0f
    fun follow(dt: Float) { val k = (dt * 5f).coerceAtMost(1f); if (kotlin.math.abs(toX - x) > 0.002f) x += (toX - x) * k; if (kotlin.math.abs(toY - y) > 0.002f) y += (toY - y) * k }
}
@Composable
private fun rememberLean(on: Boolean): Lean {
    val lean = remember { Lean() }
    val context = androidx.compose.ui.platform.LocalContext.current
    val front by app.parley.android.data.Front.on.collectAsState(true)
    DisposableEffect(on, front) {
        val sensors = if (on && front) context.getSystemService(android.hardware.SensorManager::class.java) else null
        val feel = sensors?.getDefaultSensor(android.hardware.Sensor.TYPE_GRAVITY)
        val hear = object : android.hardware.SensorEventListener {
            // However it is being held is level, and becomes so again a little after it is held another way.
            var level = Float.NaN
            override fun onSensorChanged(e: android.hardware.SensorEvent) {
                val pitch = e.values[1] / 9.81f
                level = if (level.isNaN()) pitch else level + (pitch - level) * 0.01f
                lean.toX = (-e.values[0] / 9.81f * 2f).coerceIn(-1f, 1f); lean.toY = ((level - pitch) * 2f).coerceIn(-1f, 1f)
            }
            override fun onAccuracyChanged(s: android.hardware.Sensor?, a: Int) {}
        }
        if (feel != null) sensors.registerListener(hear, feel, android.hardware.SensorManager.SENSOR_DELAY_UI)
        onDispose { sensors?.unregisterListener(hear); lean.toX = 0f; lean.toY = 0f }
    }
    return lean
}

/** How near the painting has come: it draws back a little as it is opened, and then stays. */
internal fun Modifier.inviteBack(invite: Invite?): Modifier = if (invite == null) this else graphicsLayer { val k = (1.14 - 0.07 * InviteDraw.outCubic(invite.since / 2.6)).toFloat(); scaleX = k; scaleY = k }

/**
 * What it is hidden behind until it is tapped: the palace has its doors here (the canvas draws the others' curtain, balloons and dark),
 * and who it is from in the middle. The whole screen is the button.
 */
@Composable
internal fun InviteSeal(invite: Invite, name: String, face: @Composable () -> Unit, hello: String = "", wax: String = "", font: Int = 0, after: Long? = null, onOpen: () -> Unit) {
    val part = remember { Animatable(0f) }
    val words = remember { Animatable(0f) }
    val came = remember { Animatable(0f) }
    var gone by remember { mutableStateOf(false) }
    val view = androidx.compose.ui.platform.LocalView.current
    LaunchedEffect(Unit) { delay(150); came.animateTo(1f, spring(dampingRatio = 0.8f, stiffness = 210f)) }
    // Shown while it is being chosen, it opens by itself after a moment.
    LaunchedEffect(Unit) { if (after != null) { delay(after); if (invite.openedAt == null) onOpen() } }
    // (The page may be read again while it is sealed: a tap does what is so now, not what was when the seal was put on.)
    val opens = androidx.compose.runtime.rememberUpdatedState(onOpen)
    val opening = invite.openedAt != null
    LaunchedEffect(opening) {
        if (!opening) return@LaunchedEffect
        launch { words.animateTo(1f, tween(420, easing = CubicBezierEasing(0.3f, 0f, 0.7f, 1f))) }
        launch { delay(120); part.animateTo(1f, tween(1700, easing = CubicBezierEasing(0.45f, 0.02f, 0.18f, 1f))); gone = true }
        delay((InviteDraw.OPENS.getValue(invite.style.open) * 620).toLong())
        invite.shown = true
    }
    if (gone) return
    val go = {
        if (invite.openedAt == null) {
            view.performHapticFeedback(if (android.os.Build.VERSION.SDK_INT >= 30) android.view.HapticFeedbackConstants.CONFIRM else android.view.HapticFeedbackConstants.LONG_PRESS)
            opens.value()
        }
    }
    val said = hello.ifBlank { t("chats.plan.invited", "name" to name) }
    val open = invite.style.open
    val tap = t("chats.plan.tapOpen")
    Box(
        Modifier.fillMaxSize()
            .then(if (opening) Modifier else Modifier.semantics(mergeDescendants = true) { contentDescription = "$said. $tap"; role = Role.Button; onClick { go(); true } }.pointerInput(Unit) { detectTapGestures { go() } }),
    ) {
        if (open == "doors") Doors { part.value }
        // The whole of it darker towards the middle, with no edge to be seen, so the words read over flowers and balloons as over the night.
        if (open != "envelope") Box(Modifier.fillMaxSize().graphicsLayer { alpha = came.value.coerceIn(0f, 1f) * (1f - words.value) }.drawBehind {
            val r = size.width * 1.3f
            withTransform({ scale(1f, size.height * 0.62f / r, center) }) { drawRect(Brush.radialGradient(0f to Color.Black.copy(alpha = 0.66f), 0.34f to Color.Black.copy(alpha = 0.5f), 0.68f to Color.Black.copy(alpha = 0.26f), 1f to Color.Black.copy(alpha = 0.12f), center = center, radius = r), Offset(-size.width, -size.height * 3), androidx.compose.ui.geometry.Size(size.width * 3, size.height * 7)) }
        })
        if (open == "envelope") Letter(said, tap, waxOf(wax, name), font, invite.style.shade, { came.value }, { words.value })
        else Column(
            Modifier.align(Alignment.Center).padding(horizontal = 24.dp).graphicsLayer {
                val k = words.value
                alpha = came.value.coerceIn(0f, 1f) * (1f - k)
                val s = (0.94f + 0.06f * came.value) * (1f + 0.16f * k)
                scaleX = s; scaleY = s
                clip = false
            },
            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Box(Modifier.padding(top = if (open == "lamp") 136.dp else 0.dp), contentAlignment = Alignment.Center) {
                if (!LocalReduceMotion.current) Rings()
                face()
            }
            val style = planTitleStyle(font, P.type.largeTitle.copy(fontSize = 27.sp, lineHeight = 32.sp, letterSpacing = (-0.7).sp, shadow = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.5f), Offset(0f, 2f), 18f)))
            Txt(said, style, color = Color.White, weight = style.fontWeight, align = TextAlign.Center)
            Box(Modifier.height(50.dp).tile(CircleShape).padding(horizontal = 28.dp), contentAlignment = Alignment.Center) { Txt(tap, P.type.body.copy(fontSize = 16.5.sp), color = Color.White, weight = FontWeight.SemiBold) }
        }
    }
}

/** The letters pressed into the wax: its maker's own, or theirs from their name. */
internal fun waxOf(wax: String, name: String): String = wax.trim().ifEmpty { name.trim().split(Regex("\\s+")).take(2).mapNotNull { it.firstOrNull()?.uppercase() }.joinToString("") }.take(4)

/** An envelope's wax over its flap, broken in two by the tap, and the words written under it. (The canvas draws the envelope.) */
@Composable
private fun Letter(said: String, tap: String, letters: String, font: Int, shade: String?, came: () -> Float, gone: () -> Float) {
    val wax by produceState<Bitmap?>(null) { value = withContext(Dispatchers.IO) { InviteArt.open("wax") } }
    val fall = remember { Animatable(0f) }
    val going = gone() > 0f
    LaunchedEffect(going) { if (going) fall.animateTo(1f, tween(950, easing = CubicBezierEasing(0.5f, 0f, 0.9f, 0.6f))) }
    val dark = InviteDraw.light(shade ?: InviteDraw.PAPER_COLOUR) > 150
    val ink = if (dark) Color(0xFF4A3423) else Color.White
    androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxSize()) {
        val mid = maxHeight * InviteDraw.WAX_AT.toFloat()
        for (left in listOf(true, false)) Box(
            Modifier.align(Alignment.TopCenter).padding(top = mid - 69.dp).size(138.dp).graphicsLayer {
                val p = fall.value; val c = came()
                alpha = c.coerceIn(0f, 1f) * (1f - ((p - 0.6f) / 0.4f).coerceIn(0f, 1f))
                val s = 1.25f - 0.25f * c; scaleX = s; scaleY = s
                translationX = (if (left) -46f else 50f) * density * p; translationY = 300f * density * p * p
                rotationZ = (if (left) -58f else 66f) * p
                shape = if (left) WAX_LEFT else WAX_RIGHT; clip = true
            },
            contentAlignment = Alignment.Center,
        ) {
            wax?.let { Image(remember(it) { it.asImageBitmap() }, null, Modifier.fillMaxSize()) }
            Txt(letters, P.type.largeTitle.copy(fontFamily = inviteFont(5), fontSize = if (letters.length > 2) 25.sp else 37.sp, letterSpacing = 0.sp, shadow = androidx.compose.ui.graphics.Shadow(Color(0x99FFAAA0), Offset(0f, 3f), 1f)), color = Color(0xFF43040D), weight = FontWeight.Bold, maxLines = 1)
        }
        Column(
            Modifier.align(Alignment.TopCenter).padding(top = mid + 94.dp, start = 36.dp, end = 36.dp).graphicsLayer { val g = gone(); alpha = came().coerceIn(0f, 1f) * (1f - g * 1.4f).coerceAtLeast(0f); translationY = ((1f - came()) * 10f + g * 60f) * density },
            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(20.dp),
        ) {
            val style = planTitleStyle(if (font == 0) 6 else font, P.type.largeTitle.copy(fontSize = 27.sp, lineHeight = 32.sp, letterSpacing = (-0.3).sp))
            Txt(said, style, color = ink, weight = style.fontWeight, align = TextAlign.Center)
            Box(Modifier.height(46.dp).then(if (dark) Modifier.background(ink.copy(alpha = 0.09f), CircleShape).border(1.dp, ink.copy(alpha = 0.2f), CircleShape) else Modifier.tile(CircleShape)).padding(horizontal = 24.dp), contentAlignment = Alignment.Center) { Txt(tap, P.type.body.copy(fontSize = 16.sp), color = ink, weight = FontWeight.SemiBold) }
        }
    }
}
private fun half(vararg p: Pair<Float, Float>) = androidx.compose.foundation.shape.GenericShape { s, _ -> p.forEachIndexed { i, (x, y) -> if (i == 0) moveTo(x * s.width, y * s.height) else lineTo(x * s.width, y * s.height) }; close() }
private val WAX_LEFT = half(-0.1f to -0.1f, 0.54f to -0.1f, 0.45f to 0.22f, 0.56f to 0.45f, 0.44f to 0.7f, 0.51f to 1.1f, -0.1f to 1.1f)
private val WAX_RIGHT = half(0.54f to -0.1f, 1.1f to -0.1f, 1.1f to 1.1f, 0.51f to 1.1f, 0.44f to 0.7f, 0.56f to 0.45f, 0.45f to 0.22f)

/** Days, hours, minutes and seconds left, each in the reader's own words, going down as it is watched; nothing once it has begun. */
@Composable
internal fun InviteCountdown(to: Long, modifier: Modifier = Modifier) {
    var now by remember { mutableStateOf(System.currentTimeMillis()) }
    // Woken just past each second of what is left (not of the clock): woken a hair before one, it said the same second twice and then missed one.
    LaunchedEffect(to) { while (true) { val t = System.currentTimeMillis(); now = t; delay(((to - t) % 1000L).let { if (it < 0) it + 1000 else it } + 8L) } }
    val left = (to - now) / 1000
    if (left <= 0) return
    val parts = listOf(android.icu.util.MeasureUnit.DAY to left / 86_400, android.icu.util.MeasureUnit.HOUR to left / 3600 % 24, android.icu.util.MeasureUnit.MINUTE to left / 60 % 60, android.icu.util.MeasureUnit.SECOND to left % 60)
    val slim = androidx.compose.ui.platform.LocalConfiguration.current.screenWidthDp < 360
    Row(modifier.semantics(mergeDescendants = true) { }, horizontalArrangement = Arrangement.spacedBy(if (slim) 6.dp else 8.dp)) {
        (if (left >= 86_400) parts else parts.drop(1)).forEach { (unit, n) ->
            val (figure, word) = app.parley.android.data.Fmt.unit(unit, n)
            Column(Modifier.weight(1f, fill = false).tile(androidx.compose.foundation.shape.RoundedCornerShape(16.dp)).padding(horizontal = if (slim) 5.dp else 8.dp).padding(top = 7.dp, bottom = 8.dp).widthIn(min = 46.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                // Figure by figure, so only what changes turns, and nothing round it is laid out again.
                Row { for ((i, f) in figure.withIndex()) androidx.compose.runtime.key(figure.length - i) {
                    androidx.compose.animation.AnimatedContent(f, transitionSpec = { (androidx.compose.animation.slideInVertically(tween(240, easing = app.parley.android.ui.theme.Motion.Push)) { -it } + androidx.compose.animation.fadeIn(tween(160))).togetherWith(androidx.compose.animation.slideOutVertically(tween(240, easing = app.parley.android.ui.theme.Motion.Push)) { it } + androidx.compose.animation.fadeOut(tween(140))) using androidx.compose.animation.SizeTransform(clip = true) { _, _ -> androidx.compose.animation.core.snap() } }, label = "left") {
                        Txt("$it", P.type.headline.copy(fontSize = 21.sp, lineHeight = 25.sp, fontFeatureSettings = "tnum"), color = Color.White, weight = FontWeight.SemiBold)
                    }
                } }
                Txt(word, P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = Color.White.copy(alpha = 0.8f), maxLines = 1)
            }
        }
    }
}

// ----- What its name is set in, and written in -----

private val faces = HashMap<Int, androidx.compose.ui.text.font.FontFamily>()
/** The faces of lib/plans.ts PLAN_FONTS from 4 on (res/font/invite_N, SIL Open Font License): each read when first wanted. */
internal fun inviteFont(n: Int): androidx.compose.ui.text.font.FontFamily = synchronized(faces) {
    faces.getOrPut(n) {
        val file = when (n) { 4 -> app.parley.android.R.font.invite_4; 5 -> app.parley.android.R.font.invite_5; 6 -> app.parley.android.R.font.invite_6; 7 -> app.parley.android.R.font.invite_7; 8 -> app.parley.android.R.font.invite_8; 9 -> app.parley.android.R.font.invite_9; 10 -> app.parley.android.R.font.invite_10; 12 -> app.parley.android.R.font.invite_12; 13 -> app.parley.android.R.font.invite_13; else -> app.parley.android.R.font.invite_11 }
        val bold = n == 5 || n == 6 || n == 9
        androidx.compose.ui.text.font.FontFamily(androidx.compose.ui.text.font.Font(file, if (bold) FontWeight.Bold else FontWeight.Normal, if (n == 6) androidx.compose.ui.text.font.FontStyle.Italic else androidx.compose.ui.text.font.FontStyle.Normal))
    }
}
internal const val PLAN_INKS = 4
internal fun inkBrush(ink: Int): Brush? = when (ink) {
    1 -> Brush.verticalGradient(0.08f to Color(0xFFFFF3CF), 0.42f to Color(0xFFF0CD7B), 0.74f to Color(0xFFC9943A), 1f to Color(0xFFF3D48B))
    2 -> Brush.verticalGradient(0.1f to Color(0xFFFFE9EE), 0.55f to Color(0xFFFFB3C4), 1f to Color(0xFFFF8BA6))
    3 -> androidx.compose.ui.graphics.SolidColor(Color(0xFFFBEED3))
    else -> null
}
/** Words in one of the inks; gold has a light pass over it now and then. */
@Composable
internal fun InkTxt(text: String, style: androidx.compose.ui.text.TextStyle, ink: Int, modifier: Modifier = Modifier, maxLines: Int = Int.MAX_VALUE, alpha: Float = 1f, shines: Boolean = true) {
    val brush = inkBrush(ink)
    if (brush == null) return Txt(text, style, color = Color.White.copy(alpha = alpha), weight = style.fontWeight, align = TextAlign.Center, modifier = modifier, maxLines = maxLines)
    val shine = if (shines && ink == 1 && !LocalReduceMotion.current) rememberInfiniteTransition(label = "gold").animateFloat(0f, 1f, infiniteRepeatable(tween(6500, delayMillis = 600, easing = LinearEasing), RepeatMode.Restart), label = "gold") else null
    androidx.compose.foundation.text.BasicText(
        text,
        modifier.then(
            if (shine == null) Modifier
            else Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }.drawWithContent {
                drawContent()
                val p = shine.value / 0.34f
                if (p < 1f) { val x = (-0.4f + 1.8f * p) * size.width; val w = 0.18f * size.width + 20f; drawRect(Brush.linearGradient(0f to Color.Transparent, 0.5f to Color.White.copy(alpha = 0.95f), 1f to Color.Transparent, start = Offset(x - w, 0f), end = Offset(x + w, w * 0.5f)), blendMode = androidx.compose.ui.graphics.BlendMode.SrcAtop) }
            },
        ),
        style = style.copy(brush = brush, textAlign = TextAlign.Center), maxLines = maxLines, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
    )
}

@Composable
private fun Rings() {
    val go = rememberInfiniteTransition(label = "seal")
    for (from in listOf(0f, 0.5f)) {
        val k by go.animateFloat(0f, 1f, infiniteRepeatable(tween(2600, easing = LinearEasing), RepeatMode.Restart), label = "ring")
        Box(Modifier.size(94.dp).graphicsLayer { val p = (k + from) % 1f; val e = 1f - (1f - p) * (1f - p); scaleX = 1f + 0.62f * e; scaleY = scaleX; alpha = 0.8f * (1f - e) }.border(1.5.dp, Color.White.copy(alpha = 0.55f), CircleShape))
    }
}

@Composable
private fun Doors(part: () -> Float) {
    val doors by produceState<Pair<Bitmap?, Bitmap?>?>(null) { value = withContext(Dispatchers.IO) { InviteArt.open("door-l") to InviteArt.open("door-r") } }
    Row(Modifier.fillMaxSize()) {
        for (left in listOf(true, false)) Box(
            Modifier.weight(1f).fillMaxHeight().graphicsLayer {
                rotationY = (if (left) -104f else 104f) * part()
                transformOrigin = TransformOrigin(if (left) 0f else 1f, 0.5f)
                cameraDistance = 22f * density
                alpha = if (part() > 0.88f) 0f else 1f
            }.background(Color(0xFF3A1026)),
        ) {
            (if (left) doors?.first else doors?.second)?.let { Image(remember(it) { it.asImageBitmap() }, null, Modifier.fillMaxSize(), contentScale = if (it.height * 0.5f > it.width) ContentScale.FillBounds else ContentScale.Crop) }
            // The light that falls in along the gap, the shade a door takes as it turns away, and the gap itself.
            Box(Modifier.fillMaxSize().drawBehind {
                val p = part()
                val lit = if (p <= 0f) 0f else (p * 5f).coerceAtMost(1f) * (1f - 0.5f * p)
                val from = if (left) size.width else 0f; val to = if (left) 0f else size.width
                if (lit > 0f) drawRect(Brush.horizontalGradient(0f to Color(0xFFFFC478).copy(alpha = 0.75f * lit), 0.12f to Color(0xFFFFA050).copy(alpha = 0.16f * lit), 0.34f to Color.Transparent, startX = from, endX = to))
                drawRect(Color.Black.copy(alpha = 0.55f * p))
                val gap = 28.dp.toPx()
                drawRect(Brush.horizontalGradient(0f to Color.Black.copy(alpha = 0.5f), 1f to Color.Transparent, startX = from, endX = if (left) from - gap else gap))
            })
        }
    }
}

/** Its music: a tune that goes round with no seam (assets/invites, scripts/invite-music.py), or its maker's own song (`own` gives its file), only while the page is in front. */
@Composable
internal fun rememberInviteMusic(tune: String?, own: suspend () -> java.io.File? = { null }): InviteMusic {
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val music = remember(tune) { InviteMusic(tune, scope, own) }
    DisposableEffect(music) { onDispose { music.stop() } }
    LaunchedEffect(music) { app.parley.android.data.Front.on.collect { music.front(it) } }
    return music
}

@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
internal class InviteMusic(private val tune: String?, private val scope: kotlinx.coroutines.CoroutineScope, private val own: suspend () -> java.io.File?) {
    val has get() = tune != null
    var on by mutableStateOf(false)
        private set
    private var player: androidx.media3.exoplayer.ExoPlayer? = null

    private var going: kotlinx.coroutines.Job? = null
    fun play() {
        if (tune == null || on) return
        on = true
        if (!tune.startsWith("own")) return start("asset:///invites/$tune.m4a", false)
        going = scope.launch(Dispatchers.Main.immediate) {
            val file = runCatching { own() }.getOrNull()
            if (file == null) { on = false; return@launch }
            start(android.net.Uri.fromFile(file).toString(), true)
            // A stretch cut out of a song starts and ends mid-sound: it comes in quickly and goes out over a second and a half, so going round
            // again is a breath and not a jump (invite-scene.tsx softEnds).
            while (on) {
                player?.let { p -> val at = p.currentPosition; val left = p.duration - at; if (p.duration > 0) p.volume = 0.85f * (at / 120f).coerceIn(0f, 1f) * (left / 1500f).coerceIn(0f, 1f) }
                delay(30)
            }
        }
    }
    private fun start(uri: String, mine: Boolean) {
        runCatching {
            player = androidx.media3.exoplayer.ExoPlayer.Builder(ParleyApp.instance).build().apply {
                setAudioAttributes(androidx.media3.common.AudioAttributes.Builder().setUsage(androidx.media3.common.C.USAGE_MEDIA).setContentType(androidx.media3.common.C.AUDIO_CONTENT_TYPE_MUSIC).build(), true)
                setMediaItem(androidx.media3.common.MediaItem.fromUri(uri))
                repeatMode = androidx.media3.common.Player.REPEAT_MODE_ONE
                volume = if (mine) 0f else 0.85f
                prepare()
                play()
            }
        }.onFailure { android.util.Log.w("invite", "its music", it); stop() }
    }
    fun stop() { on = false; going?.cancel(); player?.release(); player = null }
    fun front(yes: Boolean) { player?.playWhenReady = yes }
}

/** The music key's mark: four bars going while it plays, lying flat when it doesn't. */
@Composable
internal fun MusicBars(on: Boolean) {
    val still = LocalReduceMotion.current
    var clock by remember { mutableDoubleStateOf(0.0) }
    LaunchedEffect(on, still) { if (on && !still) { val from = withFrameNanos { it }; while (true) withFrameNanos { clock = (it - from) / 1e9 } } }
    val up = remember { Animatable(0f) }
    LaunchedEffect(on) { up.animateTo(if (on) 1f else 0f, tween(300)) }
    androidx.compose.foundation.Canvas(Modifier.width(20.dp).height(17.dp)) {
        val w = 3.dp.toPx(); val gap = (size.width - 4 * w) / 3
        for (i in 0 until 4) {
            val go = 0.63f + 0.37f * kotlin.math.sin(clock * (6.2 + i * 0.7) + i * 1.9).toFloat()
            val tall = size.height * (0.24f + (go - 0.24f) * up.value)
            drawRoundRect(Color.White.copy(alpha = 0.7f + 0.3f * up.value), Offset(i * (w + gap), (size.height - tall) / 2), androidx.compose.ui.geometry.Size(w, tall), androidx.compose.ui.geometry.CornerRadius(w / 2))
        }
    }
}

/** A name coming in word by word: each word whole, so no script's letters are pulled apart. */
@OptIn(androidx.compose.foundation.layout.ExperimentalLayoutApi::class)
@Composable
internal fun InviteWords(text: String, style: androidx.compose.ui.text.TextStyle, modifier: Modifier = Modifier, ink: Int = 0) {
    val still = LocalReduceMotion.current
    val gap = androidx.compose.ui.platform.LocalDensity.current.let { d -> androidx.compose.ui.text.rememberTextMeasurer().let { m -> remember(style) { with(d) { m.measure(" ", style).size.width.toDp() } } } }
    androidx.compose.foundation.layout.FlowRow(modifier.semantics(mergeDescendants = true) { contentDescription = text }, horizontalArrangement = Arrangement.spacedBy(gap, Alignment.CenterHorizontally)) {
        text.trim().split(Regex("\\s+")).forEachIndexed { i, word ->
            val k = remember { Animatable(if (still) 1f else 0f) }
            LaunchedEffect(Unit) { delay(55L * i); k.animateTo(1f, spring(dampingRatio = 0.76f, stiffness = 150f)) }
            InkTxt(word, style, ink, Modifier.graphicsLayer { alpha = k.value.coerceIn(0f, 1f); translationY = (1f - k.value) * 26.dp.toPx() })
        }
    }
}
