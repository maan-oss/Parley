package app.parley.android.ui.settings

import app.parley.android.ui.components.glass
import android.content.Context
import android.content.Intent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Accounts
import app.parley.android.data.DeviceMedia
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.auth.Scene
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.SecondaryButton
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P

private const val DAY = 86_400_000L

/**
 * The phone's storage running out (storage-low.tsx): under 1 GB free it is almost full, under 150 MB nothing new is sure to be
 * saved. Said once by itself in a drawer, at most once a week (once a day when full), and on Settings' own card.
 */
object StorageLow {
    /** What the phone has free, for a test. */
    internal var pretend: Long? = null
    var free by mutableStateOf<Long?>(null)
        private set
    /** What is left, in words: whole megabytes. */
    internal val left get() = whole(free ?: 0L)
    internal fun whole(bytes: Long): String = android.icu.text.MeasureFormat.getInstance(Fmt.javaLocale, android.icu.text.MeasureFormat.FormatWidth.SHORT, android.icu.text.NumberFormat.getIntegerInstance(Fmt.javaLocale)).format(android.icu.util.Measure(bytes / 1_048_576L, android.icu.util.MeasureUnit.MEGABYTE))
    val low get() = (free ?: Long.MAX_VALUE) < 1_000_000_000L
    val full get() = (free ?: Long.MAX_VALUE) < 150_000_000L

    suspend fun look(c: Context) { free = pretend ?: DeviceMedia.room(c).first.takeIf { it > 0 } }

    suspend fun boot(c: Context, nav: Navigator) {
        look(c)
        val prefs = c.getSharedPreferences("storage-low", Context.MODE_PRIVATE)
        if (!low || Sheets.open || System.currentTimeMillis() - prefs.getLong("shown", 0L) < (if (full) DAY else 7 * DAY)) return
        prefs.edit().putLong("shown", System.currentTimeMillis()).apply()
        open(nav)
    }

    fun open(nav: Navigator) = Sheets.show(t(if (full) "settings.storageLow.full" else "settings.storageLow.title")) { close ->
        val context = LocalContext.current
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            SheetArt("storage")
            Txt(t("settings.storageLow.text", "free" to left), P.type.body.copy(fontSize = 15.sp, lineHeight = 22.sp), color = P.colors.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 340.dp).padding(top = 16.dp, bottom = 22.dp))
            PrimaryButton(t("settings.storage.manage"), Modifier.fillMaxWidth()) { close(); nav.push(Route.ManageStorage("")) }
            Spacer(Modifier.height(8.dp))
            SecondaryButton(t("settings.storageLow.phone"), Modifier.fillMaxWidth()) { close(); phoneStorage(context) }
        }
    }
}

/** How far something has got, under its picture (sheet-steps.tsx StepBar). null: under way, with no telling how far yet, so a piece goes along it. */
@Composable
internal fun StepBar(fraction: Float?) {
    val c = P.colors
    val far by androidx.compose.animation.core.animateFloatAsState(fraction ?: 0f, tween(500), label = "stepBar")
    val along by androidx.compose.animation.core.rememberInfiniteTransition(label = "going").animateFloat(0f, 1f, androidx.compose.animation.core.infiniteRepeatable(tween(1500, easing = androidx.compose.animation.core.CubicBezierEasing(0.5f, 0f, 0.5f, 1f)), androidx.compose.animation.core.RepeatMode.Reverse), label = "along")
    androidx.compose.foundation.Canvas(Modifier.size(168.dp, 5.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.1f))) {
        val wide = if (fraction == null) size.width * 0.36f else size.width * far
        drawRoundRect(c.foreground, androidx.compose.ui.geometry.Offset(if (fraction == null) (size.width - wide) * along else 0f, 0f), androidx.compose.ui.geometry.Size(wide, size.height), androidx.compose.ui.geometry.CornerRadius(size.height / 2))
    }
}

/** The phone's own page for freeing space, or its storage settings where it has none. */
internal fun phoneStorage(c: Context) {
    for (action in listOf(android.os.storage.StorageManager.ACTION_MANAGE_STORAGE, android.provider.Settings.ACTION_INTERNAL_STORAGE_SETTINGS, android.provider.Settings.ACTION_SETTINGS))
        if (runCatching { c.startActivity(Intent(action).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }.isSuccess) return
}

/** A drawer's picture: what it is about, drawn and moving as the sign-up's are. */
@Composable
internal fun SheetArt(name: String, size: androidx.compose.ui.unit.Dp = 132.dp, loop: Boolean = false) = Scene(name, Modifier.size(size), gap = app.parley.android.ui.components.sheetGround(P.colors), loop = loop)

/** Off for the tests of other pages, which count on where Settings' rows are. */
internal var settingsTipsOn = true

// The card for the next time Settings opens; and none decided yet, as the answers aren't in.
private const val NEXT = "next"
private const val UNDECIDED = "?"

/**
 * settings-tip.tsx: the card at the top of Settings, for the one thing most worth doing next. Storage running out comes first, then a
 * second code at sign-in, a chat backup, a passkey and another account. Only what is really missing is offered, one at a time. Put
 * away, a card doesn't come back (storage does after a week), and the next waits a day.
 */
@Composable
internal fun SettingsTip(nav: Navigator) {
    if (!settingsTipsOn) return
    val c = P.colors
    val context = LocalContext.current
    val me = ParleyApp.instance.repo.me.value?.id ?: return
    val prefs = remember(me) { context.getSharedPreferences("settings-tips-$me", Context.MODE_PRIVATE) }
    var tick by remember { mutableStateOf(0) }
    LaunchedEffect(me) {
        StorageLow.look(context)
        // Asked only while something could still be offered.
        if (listOf("twoStep", "backup", "passkey").any { !prefs.contains(it) }) { Security.load(); if (Backup.status == null) Backup.refresh() }
    }
    val now = remember(tick) { System.currentTimeMillis() }
    val gone = { k: String -> prefs.getLong(k, 0L) }
    val s = Backup.status
    val backed = s != null && (s.optJSONObject("backup") != null || s.optJSONObject("settings")?.optString("frequency").let { !it.isNullOrEmpty() && it != "off" })
    // The answers take a moment to come, and a card arriving then would push the rows down under a finger. So the card is
    // chosen for the next time Settings opens (NEXT), and the one chosen before is there from the first frame.
    val next = remember(tick, me, StorageLow.free, Security.twoStep, Security.passkeys, Backup.status) {
        when {
            StorageLow.low && now - gone("storage") > 7 * DAY -> "storage"
            // Nothing is chosen until every answer is in, so one card never turns into another.
            Security.twoStep == null || Security.passkeys == null || (s == null && gone("backup") == 0L) -> UNDECIDED
            now - listOf("twoStep", "backup", "passkey", "account").maxOf(gone) < DAY -> null
            else -> listOf("twoStep" to (Security.twoStep == false), "backup" to !backed, "passkey" to Security.passkeys.isNullOrEmpty(), "account" to (Accounts.list(context).size < 2))
                .firstOrNull { (k, missing) -> missing && gone(k) == 0L }?.first
        }
    }
    LaunchedEffect(next) { if (next != UNDECIDED && next != prefs.getString(NEXT, null)) prefs.edit().putString(NEXT, next).apply() }
    var chosen by remember(me) { mutableStateOf(prefs.getString(NEXT, null)) }
    // Settings is made ready before it is first opened, and stays made: out of sight, the card can change freely.
    val shown = app.parley.android.ui.components.LocalTabShown.current
    LaunchedEffect(shown, next) { if (!shown && next != UNDECIDED) { kotlinx.coroutines.delay(400); chosen = next } }
    // It stands while nothing says it has been seen to since.
    val tip = chosen?.takeIf { k ->
        when {
            k == "storage" -> now - gone(k) > 7 * DAY && StorageLow.low
            gone(k) != 0L || now - listOf("twoStep", "backup", "passkey", "account").maxOf(gone) < DAY -> false
            k == "twoStep" -> Security.twoStep != true
            k == "backup" -> !backed
            k == "passkey" -> Security.passkeys.isNullOrEmpty()
            else -> Accounts.list(context).size < 2
        }
    }
    // The card keeps its words while it folds away.
    var last by remember { mutableStateOf(tip) }
    if (tip != null) last = tip
    app.parley.android.ui.components.Folds(tip != null) {
        val k = last ?: return@Folds
        val ground = if (c.pure) Color(0xFF242424) else if (c.dark) Color(0xFF2A2722) else Color(0xFFFAF6EE)
        val title = when (k) { "storage" -> t(if (StorageLow.full) "settings.storageLow.full" else "settings.storageLow.title"); "backup" -> t("settings.chatBackup.offTitle"); "passkey" -> t("settings.tips.passkeyTitle"); "account" -> t("settings.accounts.add"); else -> t("settings.tips.protect") }
        val text = when (k) { "storage" -> t("settings.storageLow.text", "free" to StorageLow.left); else -> t("settings.tips.$k") }
        val action = when (k) { "storage" -> t("settings.storage.manage"); "twoStep" -> t("settings.strict.setUpTwoStep"); "backup" -> t("settings.chatBackup.turnOn"); "passkey" -> t("settings.passkeys.add"); else -> t("settings.accounts.add") }
        Box(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 20.dp).fillMaxWidth().glass(c, RoundedCornerShape(24.dp))) {
            Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                Scene(when (k) { "twoStep" -> "lock"; else -> k }, Modifier.size(84.dp), gap = ground)
                Column(Modifier.weight(1f)) {
                    Txt(title, P.type.headline.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(end = 28.dp))
                    Txt(text, P.type.subhead.copy(fontSize = 13.5.sp, lineHeight = 18.5.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp, bottom = 10.dp))
                    Button(action, small = true) {
                        when (k) { "storage" -> nav.push(Route.ManageStorage("")); "twoStep" -> TwoStep.open(); "backup" -> nav.push(Route.ChatBackup); "passkey" -> Passkeys.open(); else -> AccountsSheet.open() }
                    }
                }
            }
            Box(
                Modifier.align(Alignment.TopEnd).padding(4.dp).size(40.dp).clip(CircleShape).semantics { contentDescription = t("chats.alerts.dismiss") }
                    .press { prefs.edit().putLong(k, System.currentTimeMillis()).apply(); tick++ },
                contentAlignment = Alignment.Center,
            ) { Icon(Lucide.x, c.mutedForeground, size = 16.dp) }
        }
    }
}
