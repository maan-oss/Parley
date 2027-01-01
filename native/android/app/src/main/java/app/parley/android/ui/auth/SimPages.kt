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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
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
private fun SimBody(onDone: () -> Unit) {
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val need = SimCheck.need
    var changing by remember { mutableStateOf(false) }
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

/** At the top of the chats while the three days run: what is needed, in one line. It goes when it is put right. */
@Composable
internal fun SimCard(modifier: Modifier) {
    val c = P.colors
    val need = SimCheck.need ?: return
    val title = t(when (need) { SimCheck.Need.Access -> "auth.sim.allowPhone"; SimCheck.Need.Pick -> "auth.sim.pick"; SimCheck.Need.Missing -> "auth.sim.missingTitle" })
    Row(
        modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp).press(scaleTo = 0.985f) { Sheets.show("") { close -> SimBody(close) } }.glass(c, RoundedCornerShape(22.dp)).padding(start = 14.dp, end = 16.dp, top = 12.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(Modifier.size(38.dp).background(c.foreground.copy(alpha = 0.08f), CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.smartphone, c.foreground, size = 19.dp) }
        Txt(title, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
        Icon(Lucide.chevronRight, c.mutedForeground, size = 18.dp)
    }
}

/** Over the app once the three days are over, until the SIM is back. */
@Composable
internal fun SimCover() {
    val c = P.colors
    Box(Modifier.fillMaxSize().background(c.background).takesTouches().statusBarsPadding().navigationBarsPadding().imePadding(), contentAlignment = Alignment.Center) {
        Column(Modifier.widthIn(max = 460.dp).verticalScroll(rememberScrollState()).padding(vertical = 24.dp)) { SimBody {} }
    }
    androidx.activity.compose.BackHandler { app.parley.android.MainActivity.current?.moveTaskToBack(true) }
}
