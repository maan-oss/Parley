package app.parley.android.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * A read from the engine's store that a screen shows: made once as the screen first draws (so it draws complete), then made
 * again off the main thread whenever [keys] change, so a busy chat list (every message changes it) never holds up a frame.
 */
@Composable
fun <T> rememberRead(vararg keys: Any?, read: () -> T): T {
    val state = remember { mutableStateOf(read()) }
    LaunchedEffect(*keys) {
        val v = withContext(Dispatchers.IO) { runCatching(read) }
        v.onSuccess { state.value = it }
    }
    return state.value
}
