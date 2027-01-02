package app.parley.android.home

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Bitmap
import android.os.Bundle
import android.widget.RemoteViews
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.toArgb
import app.parley.android.MainActivity
import app.parley.android.ParleyApp
import app.parley.android.R
import app.parley.android.data.Fmt
import app.parley.android.data.addDays
import app.parley.android.data.dayOf
import app.parley.android.data.t
import app.parley.android.push.ChatAlert
import app.parley.android.ui.calendar.Dates
import app.parley.android.ui.calendar.Entry
import app.parley.android.ui.calls.scheduleDay
import app.parley.android.ui.chats.PlanCoverArt
import app.parley.android.ui.chats.coverIsPicture
import app.parley.android.ui.chats.coverShown
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withTimeoutOrNull
import java.util.Calendar
import java.util.Date

/** Parley on the phone's home screen: a friend's newest photo, and what's next on the calendar. */
object HomeScreen {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default + app.parley.android.data.steady)
    private val one = Mutex()
    private var soon: Job? = null
    /** What each widget was last drawn from: the same again isn't drawn again. */
    private val drawn = HashMap<Int, String>()

    private fun ids(context: Context, of: Class<out AppWidgetProvider>): IntArray = runCatching { AppWidgetManager.getInstance(context)?.getAppWidgetIds(ComponentName(context, of)) }.getOrNull() ?: IntArray(0)
    fun has(context: Context, of: Class<out AppWidgetProvider> = PhotoWidget::class.java): Boolean = ids(context, of).isNotEmpty()

    /** Something they show may have changed: drawn again in a moment, once for however many changes come together. */
    @Synchronized fun touch() {
        soon?.cancel()
        soon = scope.launch { delay(900); draw(ParleyApp.instance) }
    }

    suspend fun draw(context: Context, again: Boolean = false) = one.withLock {
        val photos = ids(context, PhotoWidget::class.java); val nexts = ids(context, NextWidget::class.java)
        if (photos.isEmpty() && nexts.isEmpty()) return@withLock
        if (again) drawn.clear()
        if (photos.isNotEmpty()) runCatching { drawPhotos(context, photos) }.onFailure { android.util.Log.w("Widget", "photos: $it") }
        if (nexts.isNotEmpty()) runCatching { drawNext(context, nexts) }.onFailure { android.util.Log.w("Widget", "next: $it") }
    }

    private fun open(context: Context, url: String): PendingIntent = PendingIntent.getActivity(
        context, url.hashCode(),
        Intent(context, MainActivity::class.java).setAction("home:$url").putExtra("url", url).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )

    fun night(context: Context) = (context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES

    /** The size it has on the home screen held upright, in px: as the launcher lists it where it does (Android 12), else from its bounds. */
    private fun sizeOf(context: Context, id: Int): Pair<Int, Int> {
        val o: Bundle = AppWidgetManager.getInstance(context).getAppWidgetOptions(id)
        val m = context.resources.displayMetrics
        if (android.os.Build.VERSION.SDK_INT >= 31) {
            @Suppress("DEPRECATION") val all = o.getParcelableArrayList<android.util.SizeF>(AppWidgetManager.OPTION_APPWIDGET_SIZES)
            all?.filter { it.width > 0 && it.height > 0 }?.minByOrNull { it.width }?.let { return (it.width * m.density).toInt() to (it.height * m.density).toInt() }
        }
        val w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0).takeIf { it > 0 } ?: 160
        val h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0).takeIf { it > 0 } ?: 160
        return (w * m.density).toInt() to (h * m.density).toInt()
    }
    /** Two pictures of it, a light and a dark, are half the room each: a launcher turns away more than a screen and a half in all. */
    private fun scaleFor(context: Context, w: Int, h: Int, two: Boolean = false): Float {
        val m = context.resources.displayMetrics
        val room = minOf(1_100_000f, m.widthPixels.toFloat() * m.heightPixels * if (two) 0.55f else 1.1f)
        return minOf(1f, kotlin.math.sqrt(room / (w.toFloat() * h)))
    }

    /** Both looks go to the home screen where it can keep them (Android 12), so it turns dark with the phone at once. */
    private val both = android.os.Build.VERSION.SDK_INT >= 31
    private fun RemoteViews.picture(dark: Boolean, draw: (Boolean) -> Bitmap) {
        if (android.os.Build.VERSION.SDK_INT >= 31) setIcon(R.id.widget_picture, "setImageIcon", android.graphics.drawable.Icon.createWithBitmap(draw(false)), android.graphics.drawable.Icon.createWithBitmap(draw(true)))
        else setImageViewBitmap(R.id.widget_picture, draw(dark))
    }

    /** The day turns, or what is next is over: drawn again then, not at Android's next half hour. */
    private fun again(context: Context, at: Long) {
        val turn = PendingIntent.getBroadcast(context, 7, Intent(context, NextWidget::class.java).setAction(TURN), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        runCatching { context.getSystemService(android.app.AlarmManager::class.java)?.setWindow(android.app.AlarmManager.RTC, at, 60_000L, turn) }
    }
    internal const val TURN = "app.parley.android.widget.TURN"
    /** The clock, the place or the language changed under them. */
    internal val CHANGES = setOf(TURN, Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED, Intent.ACTION_LOCALE_CHANGED, Intent.ACTION_MY_PACKAGE_REPLACED)

    internal suspend fun faceOf(id: String, name: String, hue: Int): Bitmap = ChatAlert.face(name, hue, ParleyApp.instance.repo.person(id)?.photo.orEmpty())

    internal suspend fun shotsFor(most: Int): List<Pair<uniffi.parley_core.MessageRow, WidgetArt.Shot>> {
        val repo = ParleyApp.instance.repo
        val out = ArrayList<Pair<uniffi.parley_core.MessageRow, WidgetArt.Shot>>()
        for (m in HomePhotos.showing()) {
            if (out.size >= most) break
            val pic = withTimeoutOrNull(12_000) { repo.picture(m.media[0].src, maxSide = 1080) } ?: continue
            val name = repo.person(m.senderId)?.name ?: m.senderName
            out += m to WidgetArt.Shot(if (pic.config == Bitmap.Config.HARDWARE) pic.copy(Bitmap.Config.ARGB_8888, false) else pic, name.substringBefore(' '), faceOf(m.senderId, name, m.senderHue), m.body)
        }
        return out
    }

    /** The photo widget in its pieces: the newest photo cut to the room there is, whose it is, and the key. A wide one has the next two beside it. */
    internal fun photoViews(context: Context, w: Int, h: Int, shots: List<WidgetArt.Shot>, people: List<Bitmap>): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.widget_photo)
        val art = WidgetArt(context, context.resources.displayMetrics.density)
        fun show(id: Int, on: Boolean) = views.setViewVisibility(id, if (on) android.view.View.VISIBLE else android.view.View.GONE)
        fun small(b: Bitmap, side: Int): Bitmap { val k = side / minOf(b.width, b.height).toFloat(); return if (k >= 1f) b else Bitmap.createScaledBitmap(b, (b.width * k).toInt(), (b.height * k).toInt(), true) }
        val first = shots.firstOrNull()
        val side = first != null && w > h * 1.5f && shots.size > 2
        if (first != null) {
            views.setImageViewBitmap(R.id.widget_picture, small(first.photo, maxOf(w, h).coerceIn(240, 760)))
            if (side) { views.setImageViewBitmap(R.id.widget_two, small(shots[1].photo, (h / 2).coerceIn(160, 400))); views.setImageViewBitmap(R.id.widget_three, small(shots[2].photo, (h / 2).coerceIn(160, 400))) }
            views.setTextViewText(R.id.widget_name, first.name); views.setTextViewText(R.id.widget_line, first.line)
        }
        if (first == null) {
            val dark = night(context)
            if (android.os.Build.VERSION.SDK_INT >= 31) views.setIcon(R.id.widget_art, "setImageIcon", android.graphics.drawable.Icon.createWithResource(context, R.drawable.empty_photos), android.graphics.drawable.Icon.createWithResource(context, R.drawable.empty_photos_night))
            else views.setImageViewResource(R.id.widget_art, if (dark) R.drawable.empty_photos_night else R.drawable.empty_photos)
        }
        val faces = if (first != null) listOf(first.face) else people
        if (faces.isNotEmpty()) views.setImageViewBitmap(R.id.widget_face, art.faces(faces))
        views.setImageViewResource(R.id.widget_key, if (first == null && people.isEmpty()) R.drawable.widget_person else R.drawable.widget_camera)
        show(R.id.widget_picture, first != null); show(R.id.widget_shade, first != null); show(R.id.widget_art, first == null); show(R.id.widget_side, side)
        show(R.id.widget_face, faces.isNotEmpty()); show(R.id.widget_name, first != null); show(R.id.widget_line, !first?.line.isNullOrEmpty())
        return views
    }

    private suspend fun drawPhotos(context: Context, ids: IntArray) {
        val repo = ParleyApp.instance.repo
        val inside = repo.engine.signedIn()
        val people = if (inside) HomePhotos.load() else emptyList()
        val shots = if (inside) shotsFor(5) else emptyList()
        val dark = night(context)
        for (id in ids) {
            val (w, h) = sizeOf(context, id)
            val key = "$w $h $dark $people " + shots.joinToString { it.first.id + it.second.name + it.second.line }
            if (drawn[id] == key) continue
            val views = photoViews(context, w, h, shots.map { it.second }, people.take(3).mapNotNull { p -> repo.person(p)?.let { faceOf(it.id, it.name, it.hue) } }.takeIf { shots.isEmpty() }.orEmpty())
            views.setContentDescription(R.id.widget_picture, shots.firstOrNull()?.let { listOf(it.second.name, it.second.line).filter { s -> s.isNotEmpty() }.joinToString(", ") } ?: t("chats.home.title"))
            views.setContentDescription(R.id.widget_key, t(if (people.isEmpty()) "chats.home.people" else "media.attach.camera"))
            views.setOnClickPendingIntent(android.R.id.background, open(context, shots.firstOrNull()?.let { "/home-photos/${it.first.id}" } ?: "/home-photos"))
            views.setOnClickPendingIntent(R.id.widget_key, open(context, if (people.isEmpty()) "/home-photos" else "/home-photos/camera"))
            AppWidgetManager.getInstance(context).updateAppWidget(id, views)
            drawn[id] = key
        }
    }

    /** The next things on: what is on now or still to come, over the next two months. */
    internal fun coming(now: Long): List<Entry> = Dates.here().between(now, addDays(dayOf(now), 62)).filter { it.end > now }

    internal fun lineOf(e: Entry, now: Long, dark: Boolean): WidgetArt.Next {
        val day = if (e.firstDay <= dayOf(now)) null else scheduleDay(e.start, now)
        val time = if (e.allDay) t("chats.calendar.allDay") else Fmt.clock(e.start)
        val cover = e.plan?.cover?.let { c -> if (coverIsPicture(c)) PlanCoverArt.thumb(coverShown(c))?.asAndroidBitmap() else null }
        return WidgetArt.Next(Dates.tint(e.hue, dark).toArgb(), e.title, listOfNotNull(day, time).joinToString(", "), cover,
            // Where there is little room: "Sat 9:00 am".
            if (day == null) time else android.icu.text.DateFormat.getInstanceForSkeleton(if (e.firstDay - dayOf(now) < 6 * 86_400_000L) "EEE" else "MMMd", Fmt.javaLocale).format(Date(e.start)) + if (e.allDay) "" else " $time")
    }

    private fun drawNext(context: Context, ids: IntArray) {
        val now = System.currentTimeMillis()
        val dark = night(context)
        val list = if (ParleyApp.instance.repo.engine.signedIn()) coming(now).take(6) else emptyList()
        val weekday = android.icu.text.DateFormat.getInstanceForSkeleton("EEEE", Fmt.javaLocale).format(Date(now))
        val number = Fmt.plain(Calendar.getInstance().get(Calendar.DAY_OF_MONTH))
        val lines = list.map { lineOf(it, now, dark) }
        val other = if (both) list.map { lineOf(it, now, !dark) } else lines
        again(context, minOf(addDays(dayOf(now), 1), list.minOfOrNull { it.end } ?: Long.MAX_VALUE) + 1_000)
        for (id in ids) {
            val (w, h) = sizeOf(context, id)
            val key = "$w $h $dark $number " + lines.joinToString { it.title + it.whenWords + it.tint }
            if (drawn[id] == key) continue
            val k = scaleFor(context, w, h, both)
            val art = WidgetArt(context, context.resources.displayMetrics.density * k)
            val views = RemoteViews(context.packageName, R.layout.widget_next)
            views.picture(dark) { art.next((w * k).toInt(), (h * k).toInt(), it, weekday, number, if (it == dark) lines else other, t("chats.calendar.free")) }
            views.setContentDescription(R.id.widget_picture, "$weekday $number. " + (lines.firstOrNull()?.let { it.title + ", " + it.whenWords } ?: t("chats.calendar.free")))
            views.setOnClickPendingIntent(R.id.widget_picture, open(context, list.firstOrNull()?.takeIf { it.firstDay > dayOf(now) }?.let { "/calendar/${it.start}" } ?: "/calendar"))
            AppWidgetManager.getInstance(context).updateAppWidget(id, views)
            drawn[id] = key
        }
    }

    /** Android's own turn to draw them: put on the home screen, made another size, or half an hour on. What has come in is fetched first. */
    internal fun turn(receiver: AppWidgetProvider, context: Context, fetch: Boolean) {
        val done = receiver.goAsync()
        scope.launch {
            try {
                draw(context, again = true)
                if (fetch && ParleyApp.instance.repo.engine.signedIn() && !ParleyApp.instance.foreground) { withTimeoutOrNull(7_000) { runCatching { ParleyApp.instance.repo.engine.refresh() } }; draw(context) }
            } finally { runCatching { done.finish() } }
        }
    }

    /** Asks the launcher to put one on the home screen. False when it can't be asked: it is added by hand there. */
    fun pin(context: Context, of: Class<out AppWidgetProvider>): Boolean {
        val m = AppWidgetManager.getInstance(context) ?: return false
        return m.isRequestPinAppWidgetSupported && runCatching { m.requestPinAppWidget(ComponentName(context, of), null, null) }.getOrDefault(false)
    }
}

/** A friend's newest photo. */
class PhotoWidget : AppWidgetProvider() {
    override fun onReceive(context: Context, intent: Intent) { if (intent.action in HomeScreen.CHANGES) HomeScreen.turn(this, context, false) else super.onReceive(context, intent) }
    override fun onUpdate(context: Context, m: AppWidgetManager, ids: IntArray) = HomeScreen.turn(this, context, true)
    override fun onAppWidgetOptionsChanged(context: Context, m: AppWidgetManager, id: Int, o: Bundle) = HomeScreen.turn(this, context, false)
}

/** What's next on the calendar. */
class NextWidget : AppWidgetProvider() {
    override fun onReceive(context: Context, intent: Intent) { if (intent.action in HomeScreen.CHANGES) HomeScreen.turn(this, context, false) else super.onReceive(context, intent) }
    override fun onUpdate(context: Context, m: AppWidgetManager, ids: IntArray) = HomeScreen.turn(this, context, true)
    override fun onAppWidgetOptionsChanged(context: Context, m: AppWidgetManager, id: Int, o: Bundle) = HomeScreen.turn(this, context, false)
}
