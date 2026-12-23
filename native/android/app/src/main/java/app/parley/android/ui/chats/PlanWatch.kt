package app.parley.android.ui.chats

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.app.NotificationManagerCompat
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.Toggle
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

/** The plans this phone asked to hear about, each with its key: an alert's words are sealed with it, and opening one needs it. */
object PlanWatches {
    private fun prefs(context: Context) = context.getSharedPreferences("parley.plans", Context.MODE_PRIVATE)
    fun key(context: Context, id: String): String? = prefs(context).getString(id, null)
    fun set(context: Context, id: String, key: String?) = prefs(context).edit().apply { if (key != null) putString(id, key) else remove(id) }.apply()
}

/** Get updates (plan-news.tsx PlanWatch): a bell, what it does in two lines, and its switch. */
@Composable
internal fun PlanWatch(id: String, planKey: String, modifier: Modifier) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var on by remember(id) { mutableStateOf(PlanWatches.key(context, id) != null) }
    var busy by remember { mutableStateOf(false) }
    fun turn(next: Boolean) {
        if (busy) return
        busy = true; on = next
        scope.launch {
            val ok = withContext(Dispatchers.IO) { runCatching { JSONObject(ParleyApp.instance.repo.engine.planWatch(id, next)).optBoolean("ok") }.getOrDefault(false) }
            if (ok) PlanWatches.set(context, id, planKey.takeIf { next }) else { on = !next; Toasts.show(t("errors.network")) }
            busy = false
        }
    }
    val ask = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestPermission()) { ok -> if (ok) turn(true) }
    Row(
        modifier.semantics { contentDescription = t("chats.plan.notifyMe"); role = Role.Switch; selected = on }.press(scaleTo = 0.99f) {
            when {
                on || NotificationManagerCompat.from(context).areNotificationsEnabled() -> turn(!on)
                android.os.Build.VERSION.SDK_INT >= 33 && context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED -> ask.launch(android.Manifest.permission.POST_NOTIFICATIONS)
                // Turned off for Parley in the phone's settings: that page is where it is put back on.
                else -> runCatching { context.startActivity(android.content.Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, context.packageName).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
            }
        }.padding(horizontal = 20.dp, vertical = 18.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Box(Modifier.size(40.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.12f)), contentAlignment = Alignment.Center) { Icon(Lucide.bell, Color.White, size = 20.dp, stroke = 1.9f) }
        Column(Modifier.weight(1f)) {
            Txt(t("chats.plan.notifyMe"), P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp), color = Color.White, weight = FontWeight.SemiBold)
            Txt(t(if (on) "chats.plan.notifyOn" else "chats.plan.notifyOff"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.7f))
        }
        Toggle(on)
    }
}
