package app.parley.android.ui

import android.app.Activity
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.components.Say
import app.parley.android.ui.components.StateButton
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import com.google.android.play.core.appupdate.AppUpdateInfo
import com.google.android.play.core.appupdate.AppUpdateManager
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.InstallStateUpdatedListener
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.InstallStatus
import com.google.android.play.core.install.model.UpdateAvailability

/**
 * A new version of Parley on Google Play, taken without leaving the app: asked for as Parley opens, downloaded behind while the
 * person goes on, and put in when they say so. Parley from anywhere but Play is never told of one, and shows nothing.
 */
object AppUpdate {
    sealed interface Step { data object None : Step; data object Offered : Step; data class Coming(val f: Float) : Step; data object Here : Step; data object Going : Step }

    var step by mutableStateOf<Step>(Step.None)
        internal set
    private var later = false
    private var info: AppUpdateInfo? = null
    private var manager: AppUpdateManager? = null
    private val heard = InstallStateUpdatedListener { s ->
        when (s.installStatus()) {
            InstallStatus.PENDING -> step = Step.Coming(0f)
            InstallStatus.DOWNLOADING -> step = Step.Coming(if (s.totalBytesToDownload() > 0) s.bytesDownloaded().toFloat() / s.totalBytesToDownload() else 0f)
            InstallStatus.DOWNLOADED -> step = Step.Here
            InstallStatus.INSTALLING -> step = Step.Going
            InstallStatus.CANCELED, InstallStatus.FAILED -> step = Step.Offered
            else -> {}
        }
    }

    fun look(activity: Activity) {
        if (later || step != Step.None) return
        val m = manager ?: runCatching { AppUpdateManagerFactory.create(activity.applicationContext) }.getOrNull()?.also { it.registerListener(heard); manager = it } ?: return
        m.appUpdateInfo.addOnSuccessListener { i ->
            info = i
            if (i.installStatus() == InstallStatus.DOWNLOADED) step = Step.Here
            else if (i.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE && i.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)) step = Step.Offered
        }
    }

    fun press(activity: Activity) {
        when (step) {
            Step.Offered -> info?.let { i -> runCatching { manager?.startUpdateFlow(i, activity, AppUpdateOptions.defaultOptions(AppUpdateType.FLEXIBLE)) } }
            Step.Here -> { step = Step.Going; manager?.completeUpdate()?.addOnFailureListener { step = Step.Here } }
            else -> {}
        }
    }

    fun notNow() { later = true; step = Step.None }
}

/** The notice at the top as Parley opens: one line and one button that goes through it all. */
@Composable
fun AppUpdateNotice(modifier: Modifier = Modifier) {
    val activity = androidx.activity.compose.LocalActivity.current
    LaunchedEffect(activity) { activity?.let { AppUpdate.look(it) } }
    val c = P.colors
    val step = AppUpdate.step
    AnimatedVisibility(
        step != AppUpdate.Step.None, modifier.statusBarsPadding(),
        enter = slideInVertically(Motion.springOf(0.42f, 0.14f)) { -it - 60 } + fadeIn(tween(160)),
        exit = slideOutVertically(tween(260, easing = Motion.Push)) { -it - 60 } + fadeOut(tween(200)),
    ) {
        Row(
            Modifier.padding(horizontal = 14.dp, vertical = 8.dp).widthIn(max = 420.dp).fillMaxWidth().height(56.dp).liquidGlass(c, CircleShape).padding(start = 20.dp, end = 10.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            // It is only called ready when it is: while it comes down and goes in, Parley is being updated.
            Txt(t(if (step is AppUpdate.Step.Coming || step == AppUpdate.Step.Going) "chats.update.updating" else "chats.update.ready"), P.type.headline.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
            StateButton(
                when (step) {
                    is AppUpdate.Step.Coming -> Say.Percent(step.f)
                    AppUpdate.Step.Here -> Say.Word(t("chats.update.restart"))
                    AppUpdate.Step.Going -> Say.Ring(null)
                    else -> Say.Word(t("settings.install.action"))
                },
                onTap = if (activity != null && (step == AppUpdate.Step.Offered || step == AppUpdate.Step.Here)) ({ AppUpdate.press(activity) }) else null,
            )
            if (step == AppUpdate.Step.Offered || step == AppUpdate.Step.Here) Box(Modifier.size(34.dp).semantics { contentDescription = t("chats.update.later") }.press(scaleTo = 0.9f) { AppUpdate.notNow() }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 17.dp, stroke = 2.2f) }
        }
    }
}
