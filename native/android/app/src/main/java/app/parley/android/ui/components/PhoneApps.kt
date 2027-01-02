package app.parley.android.ui.components

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.core.graphics.drawable.toBitmap
import app.parley.android.data.t
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.thread.openLink

/** An app's own icon as this phone shows it; null when the app isn't here. */
@Composable
internal fun rememberAppIcon(pkg: String?): ImageBitmap? {
    if (pkg == null) return null
    val context = LocalContext.current
    return remember(pkg) { runCatching { context.packageManager.getApplicationIcon(pkg).toBitmap(120, 120).asImageBitmap() }.getOrNull() }
}

internal const val GOOGLE_CALENDAR = "com.google.android.calendar"

/** Open in Maps: with one maps app on the phone it opens there; with several, a menu of them (their own icons and names) comes out
 * of the button; with none, Google Maps on the web. */
internal fun openInMaps(context: Context, geo: String, web: String) {
    val uri = Uri.parse(geo)
    fun view(pkg: String) = Intent(Intent.ACTION_VIEW, uri).setPackage(pkg).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    fun go(pkg: String) { try { context.startActivity(view(pkg)) } catch (e: Exception) { openLink(context, web) } }
    val pm = context.packageManager
    val apps = runCatching { pm.queryIntentActivities(Intent(Intent.ACTION_VIEW, uri), 0) }.getOrDefault(emptyList())
        .distinctBy { it.activityInfo.packageName }.map { it.activityInfo.packageName to it.activityInfo.applicationInfo.loadLabel(pm).toString() }
        .sortedWith(compareBy({ it.first != "com.google.android.apps.maps" }, { it.second.lowercase() }))
    when (apps.size) {
        0 -> openLink(context, web)
        1 -> go(apps[0].first)
        else -> Menus.show(MenuSpec(apps.take(6).map { (pkg, name) -> MenuItem(pkg, name, Lucide.mapPin, app = pkg) { go(pkg) } }, title = t("thread.location.openMaps")))
    }
}

/** The flag of a currency's country (assets/flags), round, with a hairline so a white one doesn't run into the page. */
@Composable
internal fun CurrencyFlag(code: String, size: androidx.compose.ui.unit.Dp) {
    val context = LocalContext.current
    // Read off the thread that draws, once each: a menu of fifty currencies opened fifty of them as it was coming up.
    val flag = androidx.compose.runtime.produceState(FLAGS[code], code) { if (value == null) value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { context.assets.open("flags/${code.lowercase()}.webp").use { android.graphics.BitmapFactory.decodeStream(it) }?.asImageBitmap() }.getOrNull()?.also { FLAGS[code] = it } } }.value
    if (flag == null) { androidx.compose.foundation.layout.Spacer(Modifier.size(size)); return }
    androidx.compose.foundation.Image(flag, null, Modifier.size(size).clip(CircleShape).border(0.5.dp, Color.Black.copy(alpha = 0.14f), CircleShape), contentScale = ContentScale.Crop)
}

private val FLAGS = java.util.concurrent.ConcurrentHashMap<String, androidx.compose.ui.graphics.ImageBitmap>()
