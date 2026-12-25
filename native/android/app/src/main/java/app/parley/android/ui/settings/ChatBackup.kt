package app.parley.android.ui.settings

import app.parley.android.ui.components.hinted
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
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
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.GroupTitle
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Skeleton
import app.parley.android.ui.components.SkeletonKind
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

/**
 * Chat backup (components/parley/chat-backup.tsx), on the phone: an encrypted copy of your chats that only you can open, made on
 * this device and sealed before it leaves (the engine's cloud_backup.rs, the website's own format, so one made here restores
 * there and back). The phone protects it with a recovery key; a backup locked with a passkey is restored on the website.
 */
object Backup {
    /** The account's backup as the server has it (`backup`, `settings`, `device`), and whether this device holds its key. */
    var status by mutableStateOf<JSONObject?>(null)
    var failed by mutableStateOf(false)
    var running by mutableStateOf<JSONObject?>(null)

    suspend fun refresh() {
        val repo = ParleyApp.instance.repo
        try {
            status = JSONObject(withContext(Dispatchers.IO) { repo.engine.backupStatus() })
            failed = false
        } catch (e: Exception) {
            if (status == null) failed = true
        }
    }

    /**
     * backup-boot.tsx: a phone that has just signed in to an account with a backup is offered the restore at once; and backups
     * are made automatically while Parley is open on the device that makes them, when one is due (on Wi-Fi only when asked,
     * and not on a low battery).
     */
    suspend fun boot(context: android.content.Context) {
        val repo = ParleyApp.instance.repo
        refresh()
        val s = status ?: return
        val backup = s.optJSONObject("backup")
        if (repo.justSignedIn) {
            repo.justSignedIn = false
            if (backup != null && !s.optBoolean("held")) { unlockSheet(backup, restoring = true) {}; return }
        }
        val settings = s.optJSONObject("settings") ?: return
        val every = when (settings.optString("frequency")) { "daily" -> DAY; "weekly" -> 7 * DAY; "monthly" -> 30 * DAY; else -> return }
        if (!s.optBoolean("held") || settings.optString("deviceId") != s.optString("device")) return
        val completed = backup?.optLong("completedAt") ?: 0L
        if (completed > 0 && completed + every - 3_600_000L > System.currentTimeMillis()) return
        if (settings.optBoolean("wifiOnly") && !onWifi(context)) return
        val battery = context.getSystemService(android.content.Context.BATTERY_SERVICE) as android.os.BatteryManager
        if (!battery.isCharging && battery.getIntProperty(android.os.BatteryManager.BATTERY_PROPERTY_CAPACITY) in 1..19) return
        running = JSONObject().put("kind", "backup").put("phase", "prepare").put("fraction", 0)
        try {
            repo.engine.backupNow(settings.optBoolean("videos", true), "")
        } catch (_: Exception) {
        } finally {
            running = null
            refresh()
        }
    }

    private const val DAY = 24 * 3_600_000L

    private fun onWifi(context: android.content.Context): Boolean {
        val cm = context.getSystemService(android.content.Context.CONNECTIVITY_SERVICE) as android.net.ConnectivityManager
        val caps = cm.getNetworkCapabilities(cm.activeNetwork) ?: return false
        return caps.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI) || caps.hasTransport(android.net.NetworkCapabilities.TRANSPORT_ETHERNET)
    }

    /** The words for a refusal the engine answered with (errors.cloudBackup.*). */
    fun problem(e: Exception): String {
        val code = (e as? uniffi.parley_core.EngineException.Failed)?.code ?: e.message.orEmpty()
        return if (code.startsWith("cloudBackup.")) t("errors.$code") else failText(JSONObject().put("code", code))
    }
}

private fun whenText(ms: Long): String = t("settings.chatBackup.when", "day" to Fmt.dayLabel(ms), "time" to Fmt.clock(ms))

/** The row in Settings → Chats (and Account), with when the last backup was made. */
@Composable
fun ChatBackupRow(nav: Navigator, last: Boolean = true) {
    LaunchedEffect(Unit) { Backup.refresh() }
    val s = Backup.status
    val backup = s?.optJSONObject("backup")
    val sub = when {
        s == null || s.optJSONObject("settings") == null -> t("settings.chatBackup.rowOff")
        backup != null -> t("settings.chatBackup.rowLast", "when" to whenText(backup.optLong("madeAt")))
        else -> t("settings.chatBackup.rowNone")
    }
    SettingRow(Lucide.cloudUpload, t("settings.chatBackup.row"), sub, last = last) { nav.push(Route.ChatBackup) }
}

@Composable
private fun Tile(icon: LineIcon, large: Boolean = false) {
    val c = P.colors
    Icon(icon, c.foreground, size = if (large) 34.dp else 28.dp, stroke = 1.6f)
}

/** How far a backup or a restore has got, as the website's ProgressBlock: a bar and what it is doing. */
@Composable
private fun ProgressBlock(p: JSONObject) {
    val c = P.colors
    val fraction by animateFloatAsState(p.optDouble("fraction", 0.0).toFloat().coerceIn(0f, 1f), tween(300), label = "backupBar")
    val percent = "${(fraction * 100).toInt()}%"
    val label = when (p.optString("phase")) {
        "prepare" -> if (p.optString("kind") == "restore") t("settings.chatBackup.checking") else t("settings.chatBackup.preparing")
        "finish" -> t("settings.chatBackup.finishing")
        else -> if (p.optString("kind") == "restore") t("settings.chatBackup.restoring", "percent" to percent) else t("settings.chatBackup.backingUp", "percent" to percent)
    }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Box(Modifier.fillMaxWidth().height(8.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.08f))) {
            Box(Modifier.fillMaxWidth(fraction).height(8.dp).clip(CircleShape).background(c.foreground))
        }
        Row {
            Txt(label, P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, modifier = Modifier.weight(1f))
            if (p.optLong("bytes") > 0 && p.optString("kind") == "backup") Txt(t("settings.chatBackup.sent", "size" to Fmt.bytes(p.optLong("bytes"))), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground)
        }
    }
}

@Composable
fun ChatBackupScreen(nav: Navigator) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var error by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(Unit) { Backup.refresh() }
    // The bar follows the engine's progress while a backup or a restore runs.
    LaunchedEffect(Backup.running != null) {
        while (Backup.running != null) {
            val now = repo.engine.backupProgress()
            if (now.isNotEmpty()) Backup.running = JSONObject(now)
            delay(120)
        }
    }
    val s = Backup.status
    val settings = s?.optJSONObject("settings")
    val backup = s?.optJSONObject("backup")
    val on = settings != null
    val held = s?.optBoolean("held") == true
    val mine = settings != null && settings.optString("deviceId") == s.optString("device")

    fun run(extra: JSONObject? = null) {
        error = null
        Backup.running = JSONObject().put("kind", "backup").put("phase", "prepare").put("fraction", 0)
        scope.launch {
            try {
                repo.engine.backupNow(extra?.optBoolean("videos", true) ?: settings?.optBoolean("videos", true) ?: true, extra?.toString() ?: "")
                Toasts.show(t("settings.chatBackup.doneToast"))
            } catch (e: Exception) {
                error = Backup.problem(e)
            } finally {
                Backup.running = null
                Backup.refresh()
            }
        }
    }
    fun patch(p: JSONObject) {
        error = null
        scope.launch {
            try { repo.engine.backupSettings(p.toString()) } catch (e: Exception) { error = Backup.problem(e) }
            Backup.refresh()
        }
    }
    // Back up now: at once on a device that holds the key; one that doesn't asks for it first, or starts afresh.
    val backUpNow = {
        if (held) run()
        else if (backup != null) unlockSheet(backup, restoring = false) { run() }
        else protectSheet(change = false) { run(JSONObject().put("frequency", "daily").put("videos", true).put("wifiOnly", false)) }
    }

    SettingsPage(nav, t("settings.section.chatBackup")) {
        Column(Modifier.padding(horizontal = 16.dp).padding(bottom = 24.dp)) {
            when {
                s == null -> Box(Modifier.fillMaxWidth().heightIn(min = 236.dp).glass(c, RoundedCornerShape(24.dp))) {
                    if (Backup.failed) Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Txt(t("errors.cloudBackup.network"), P.type.subhead.copy(fontSize = 14.sp), color = c.danger)
                        Button(t("common.tryAgain"), kind = ButtonKind.Glass, icon = Lucide.rotateCcw) { scope.launch { Backup.refresh() } }
                    } else Skeleton(SkeletonKind.Lines, 5)
                }
                !on && Backup.running == null -> Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    app.parley.android.ui.auth.Scene("backup", Modifier.size(148.dp))
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Txt(t("settings.chatBackup.offTitle"), P.type.headline.copy(fontSize = 18.sp, lineHeight = 23.sp), weight = FontWeight.SemiBold)
                        Txt(t("settings.chatBackup.offText"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.padding(top = 4.dp))
                    }
                    Button(t("settings.chatBackup.turnOn"), Modifier.fillMaxWidth(), icon = Lucide.cloudUpload) { protectSheet(change = false) { run(JSONObject().put("frequency", "daily").put("videos", true).put("wifiOnly", false)) } }
                    error?.let { Txt(it, P.type.footnote.copy(fontSize = 13.5.sp), color = c.danger) }
                }
                else -> Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(24.dp)).padding(20.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        Tile(Lucide.cloudUpload)
                        Column(Modifier.weight(1f)) {
                            Txt(if (backup != null) t("settings.chatBackup.onTitle") else t("settings.chatBackup.noneYetTitle"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), weight = FontWeight.SemiBold)
                            Txt(
                                when {
                                    backup == null -> t("settings.chatBackup.noneYet")
                                    backup.optString("deviceId").isNotEmpty() && backup.optString("deviceId") == s.optString("device") -> t("settings.chatBackup.madeHere")
                                    else -> t("settings.chatBackup.madeOn", "device" to deviceName(backup.optString("device")))
                                },
                                P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp),
                            )
                        }
                    }
                    if (backup != null) Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        for ((label, value) in listOf(t("settings.chatBackup.lastBackup") to whenText(backup.optLong("madeAt")), t("settings.chatBackup.size") to Fmt.bytes(backup.optLong("size")))) {
                            Column(Modifier.weight(1f).clip(RoundedCornerShape(18.dp)).background(c.foreground.copy(alpha = 0.045f)).padding(horizontal = 16.dp, vertical = 12.dp)) {
                                Txt(label, P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                                Txt(value, P.type.bodyMedium.copy(fontSize = 15.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold, maxLines = 2, modifier = Modifier.padding(top = 2.dp))
                            }
                        }
                    }
                    val note = when {
                        on && !mine && settings!!.optBoolean("deviceLive") && settings.optString("device").isNotEmpty() -> t("settings.chatBackup.otherDevice", "device" to deviceName(settings.optString("device")))
                        on && !mine && !settings!!.optBoolean("deviceLive") && backup != null -> t("settings.chatBackup.deviceGone")
                        else -> null
                    }
                    note?.let { Txt(it, P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 21.sp), color = c.mutedForeground) }
                    val running = Backup.running
                    AnimatedContent(running != null, transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(120)) }, label = "backupAction") { busy ->
                        if (busy && running != null) ProgressBlock(running)
                        else Button(t("settings.chatBackup.backUpNow"), Modifier.fillMaxWidth(), icon = Lucide.cloudUpload) { backUpNow() }
                    }
                    error?.let { Txt(it, P.type.footnote.copy(fontSize = 13.5.sp), color = c.danger) }
                }
            }
        }
        if (on) {
            GroupTitle(t("settings.chatBackup.settings"))
            Group {
                val freq = settings!!.optString("frequency", "daily")
                val options = listOf("daily", "weekly", "monthly", "off")
                SettingRow(Lucide.clock, t("settings.chatBackup.frequency"), t("settings.chatBackup.$freq")) {
                    Sheets.show(t("settings.chatBackup.frequency")) { close ->
                        app.parley.android.ui.components.RadioCard(options.map { Triple(it, t("settings.chatBackup.$it"), null) }, freq) { pick -> close(); patch(JSONObject().put("frequency", pick)) }
                    }
                }
                ToggleRow(t("settings.chatBackup.videos"), on = settings.optBoolean("videos", true), icon = Lucide.video) { patch(JSONObject().put("videos", it)) }
                ToggleRow(t("settings.chatBackup.wifi"), on = settings.optBoolean("wifiOnly"), icon = Lucide.wifi, last = true) { patch(JSONObject().put("wifiOnly", it)) }
            }
            GroupTitle(t("settings.chatBackup.protection"))
            Group {
                val passkey = backup?.optString("mode") == "passkey"
                SettingRow(if (passkey) Lucide.fingerprint else Lucide.keyRound, if (passkey) t("settings.chatBackup.byPasskey") else t("settings.chatBackup.byKey"), if (passkey) t("settings.chatBackup.byPasskeySub") else t("settings.chatBackup.byKeySub"), last = true) {
                    Sheets.show(t("settings.chatBackup.changeTitle")) { close ->
                        Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 24.dp)) {
                            Group { SettingRow(if (passkey) Lucide.keyRound else Lucide.rotateCcw, if (passkey) t("settings.chatBackup.useKey") else t("settings.chatBackup.changeKey"), last = true) { close(); protectSheet(change = true) { run() } } }
                        }
                    }
                }
            }
            Txt(t("settings.chatBackup.protectionNote"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.sp), color = c.mutedForeground, modifier = Modifier.padding(start = 32.dp, end = 32.dp, top = 0.dp, bottom = 24.dp))
            if (backup != null) Group { SettingRow(Lucide.archiveRestore, t("settings.chatBackup.restoreRow"), last = true) { unlockSheet(backup, restoring = true) {} } }
            Box(Modifier.height(16.dp))
            Group {
                SettingRow(Lucide.trash2, t("settings.chatBackup.turnOff"), t("settings.chatBackup.turnOffSub"), danger = true, chevron = false, last = true) {
                    Confirm.show(t("settings.chatBackup.turnOffTitle"), t("settings.chatBackup.turnOffBody"), t("settings.chatBackup.turnOffAction"), danger = true) {
                        scope.launch {
                            try {
                                repo.engine.backupOff()
                                Toasts.show(t("settings.chatBackup.turnedOff"))
                            } catch (e: Exception) { error = Backup.problem(e) }
                            Backup.refresh()
                        }
                    }
                }
            }
        }
    }
}

/** The key in 16 groups of 4, as it is shown and written down (chat-backup.tsx KeyPlate). */
@Composable
private fun KeyPlate(key: String) {
    val c = P.colors
    Column(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(c.foreground.copy(alpha = 0.045f)).padding(16.dp).semantics { contentDescription = t("settings.chatBackup.keyAria") },
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        key.chunked(4).chunked(4).forEach { row ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                row.forEach { g -> Txt(g, P.type.body.copy(fontSize = 19.sp, fontFamily = FontFamily.Monospace, letterSpacing = 1.5.sp), weight = FontWeight.SemiBold, align = TextAlign.Center, modifier = Modifier.weight(1f)) }
            }
        }
    }
}

/** A field for digits, solid behind it as every field in Parley. */
@Composable
private fun DigitsField(value: String, hint: String, onChange: (String) -> Unit, modifier: Modifier = Modifier) {
    val c = P.colors
    Box(modifier.heightIn(min = 52.dp).clip(RoundedCornerShape(16.dp)).background(c.card).padding(horizontal = 16.dp, vertical = 14.dp)) {
        val away = app.parley.android.ui.components.rememberHint()
        if (value.isEmpty()) away.Show { Txt(hint, P.type.body.copy(fontSize = 16.sp), color = c.mutedForeground) }
        BasicTextField(
            value, onChange,
            textStyle = P.type.body.copy(fontSize = 16.sp, fontFamily = FontFamily.Monospace, color = c.foreground, letterSpacing = 1.sp),
            cursorBrush = SolidColor(c.foreground),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            modifier = Modifier.hinted(away).fillMaxWidth().semantics { contentDescription = hint },
        )
    }
}

/**
 * Turning protection on, or changing the key (chat-backup.tsx ProtectSheet): a new 64-digit key to write down, then two of its
 * groups typed back so the person knows they have it. Then the first backup (or the next one) is made with it.
 */
fun protectSheet(change: Boolean, onProtected: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val key = repo.engine.backupNewKey()
    val picks = (1..16).shuffled().take(2).sorted()
    val b = picks[0] to picks[1]
    Sheets.show(t("settings.chatBackup.keyTitle")) { close ->
        val c = P.colors
        val context = androidx.compose.ui.platform.LocalContext.current
        var confirming by remember { mutableStateOf(false) }
        var first by remember { mutableStateOf("") }
        var second by remember { mutableStateOf("") }
        var wrong by remember { mutableStateOf(false) }
        AnimatedContent(confirming, transitionSpec = { fadeIn(tween(200)) togetherWith fadeOut(tween(140)) }, label = "protectStep") { step ->
            Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                if (!step) {
                    Txt(t("settings.chatBackup.keyBody"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground)
                    KeyPlate(key)
                    Button(t("settings.chatBackup.copy"), Modifier.fillMaxWidth(), ButtonKind.Glass, icon = Lucide.copy) {
                        (context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("Parley recovery key", key.chunked(4).joinToString(" ")))
                        Toasts.show(t("settings.chatBackup.copied"))
                    }
                    Button(t("settings.chatBackup.saved"), Modifier.fillMaxWidth()) { confirming = true }
                } else {
                    Txt(t("settings.chatBackup.confirmBody", "a" to b.first, "b" to b.second), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground)
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Txt(t("settings.chatBackup.group", "n" to b.first), P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                            DigitsField(first, "0000", { first = it.filter(Char::isDigit).take(4); wrong = false })
                        }
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Txt(t("settings.chatBackup.group", "n" to b.second), P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                            DigitsField(second, "0000", { second = it.filter(Char::isDigit).take(4); wrong = false })
                        }
                    }
                    if (wrong) Txt(t("settings.chatBackup.confirmWrong"), P.type.footnote.copy(fontSize = 13.sp), color = c.danger)
                    Button(if (change) t("settings.chatBackup.confirmChange") else t("settings.chatBackup.confirm"), Modifier.fillMaxWidth(), enabled = first.length == 4 && second.length == 4) {
                        val groups = key.chunked(4)
                        if (groups[b.first - 1] != first || groups[b.second - 1] != second) { wrong = true; return@Button }
                        try {
                            repo.engine.backupProtect(key)
                            close()
                            onProtected()
                        } catch (e: Exception) { Toasts.show(Backup.problem(e)) }
                    }
                    Button(t("settings.chatBackup.showAgain"), Modifier.fillMaxWidth(), ButtonKind.Ghost) { confirming = false }
                }
            }
        }
    }
}

/**
 * Opening the account's backup with its recovery key (chat-backup.tsx UnlockSheet): to restore it here, or to carry on making
 * backups from this device. The key is checked before anything is downloaded; a restore shows its progress and what came back.
 */
fun unlockSheet(meta: JSONObject, restoring: Boolean, onUnlocked: () -> Unit) {
    val repo = ParleyApp.instance.repo
    Sheets.show(if (restoring) t("settings.chatBackup.restoreTitle") else t("settings.chatBackup.unlockTitle")) { close ->
        val c = P.colors
        val scope = rememberCoroutineScope()
        var typed by remember { mutableStateOf("") }
        var busy by remember { mutableStateOf(false) }
        var problem by remember { mutableStateOf<String?>(null) }
        var done by remember { mutableStateOf<JSONObject?>(null) }
        var progress by remember { mutableStateOf<JSONObject?>(null) }
        LaunchedEffect(busy) {
            while (busy) {
                repo.engine.backupProgress().takeIf { it.isNotEmpty() }?.let { progress = JSONObject(it) }
                delay(120)
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            val result = done
            if (result != null) {
                val n = result.optInt("messages")
                Txt(t("settings.chatBackup.restoredTitle"), P.type.headline.copy(fontSize = 18.sp), weight = FontWeight.SemiBold)
                Txt(if (n > 0) t("settings.chatBackup.restored", "count" to n) else t("settings.chatBackup.restoredNone"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground)
                Button(t("settings.chatBackup.close"), Modifier.fillMaxWidth()) { close() }
                return@Column
            }
            Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(c.foreground.copy(alpha = 0.045f)).padding(horizontal = 16.dp, vertical = 12.dp)) {
                Txt(t("settings.chatBackup.restoreFrom", "when" to whenText(meta.optLong("madeAt"))), P.type.bodyMedium.copy(fontSize = 15.sp), weight = FontWeight.SemiBold)
                Txt(t("settings.chatBackup.restoreSize", "size" to Fmt.bytes(meta.optLong("size")), "device" to deviceName(meta.optString("device"))), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
            }
            if (meta.optString("mode") == "passkey") {
                Txt(t("errors.cloudBackup.passkeyUnsupported"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 21.sp), color = c.mutedForeground)
                Button(t("settings.chatBackup.notNow"), Modifier.fillMaxWidth(), ButtonKind.Glass) { close() }
                return@Column
            }
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Txt(t("settings.chatBackup.keyLabel"), P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                DigitsField(typed, t("settings.chatBackup.keyPlaceholder"), { typed = it; problem = null }, Modifier.fillMaxWidth())
                val count = typed.count { it.isDigit() }
                Txt(t("settings.chatBackup.keyCount", "count" to count), P.type.caption.copy(fontSize = 12.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground)
            }
            progress?.takeIf { busy }?.let { ProgressBlock(it) }
            problem?.let { Txt(it, P.type.footnote.copy(fontSize = 13.5.sp), color = c.danger) }
            Button(if (restoring) t("settings.chatBackup.restore") else t("settings.chatBackup.unlock"), Modifier.fillMaxWidth(), busy = busy, enabled = !busy && typed.isNotBlank()) {
                busy = true
                problem = null
                scope.launch {
                    try {
                        withContext(Dispatchers.Default) { repo.engine.backupUnlock(meta.toString(), typed) }
                        if (restoring) {
                            done = JSONObject(repo.engine.backupRestore(meta.toString()))
                            Backup.refresh()
                        } else {
                            close()
                            onUnlocked()
                        }
                    } catch (e: Exception) {
                        problem = Backup.problem(e)
                    } finally {
                        busy = false
                    }
                }
            }
            if (restoring) Button(t("settings.chatBackup.notNow"), Modifier.fillMaxWidth(), ButtonKind.Ghost) { close() }
        }
    }
}
