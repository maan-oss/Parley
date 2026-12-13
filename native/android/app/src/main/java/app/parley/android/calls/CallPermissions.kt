package app.parley.android.calls

import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.core.content.ContextCompat
import app.parley.android.ParleyApp

/**
 * The microphone (and for video the camera), asked for when a call needs them, from anywhere: a call button, Accept, or the
 * camera button in a call. [Host] sits at the root of the screens and owns the system's permission prompt.
 */
object CallPermissions {
    private var pending: ((Boolean) -> Unit)? = null
    private var launch: ((Array<String>) -> Unit)? = null

    fun ask(video: Boolean, then: (Boolean) -> Unit) {
        val need = listOfNotNull(Manifest.permission.RECORD_AUDIO, if (video) Manifest.permission.CAMERA else null)
        val ctx = ParleyApp.instance
        val missing = need.filter { ContextCompat.checkSelfPermission(ctx, it) != PackageManager.PERMISSION_GRANTED }
        if (missing.isEmpty()) return then(true)
        val l = launch ?: return then(false)
        pending = then
        l(missing.toTypedArray())
    }

    @Composable
    fun Host() {
        val launcher = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { result ->
            val p = pending
            pending = null
            p?.invoke(result.values.all { it })
        }
        LaunchedEffect(launcher) { launch = { launcher.launch(it) } }
    }
}
