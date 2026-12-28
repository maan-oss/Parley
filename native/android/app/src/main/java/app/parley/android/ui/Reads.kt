package app.parley.android.ui

import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.asImageBitmap
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * A read from the engine's store that a screen shows: made once as the screen first draws (so it draws complete), then made
 * again off the main thread whenever [keys] change, so a busy chat list (every message changes it) never holds up a frame.
 */
@Composable
fun <T> rememberRead(vararg keys: Any?, read: () -> T): T {
    val state = remember { mutableStateOf(read()) }
    // The first draw has just read it: the read off the main thread is for the changes after (it used to read twice on open).
    val fresh = remember { booleanArrayOf(true) }
    LaunchedEffect(*keys) {
        if (fresh[0]) { fresh[0] = false; return@LaunchedEffect }
        val v = withContext(Dispatchers.IO) { runCatching(read) }
        v.onSuccess { state.value = it }
    }
    return state.value
}

/**
 * A decoded picture as Compose draws it, made once for each bitmap: wrapped anew on every recomposition, each Image took a new
 * painter and was drawn again even when nothing in it had changed.
 */
@Composable
fun android.graphics.Bitmap.remembered(): androidx.compose.ui.graphics.ImageBitmap = remember(this) { this.asImageBitmap() }

/** Goes up at every change the engine tells of. What is read from the engine beside the chats (calls, favourites, who is muted) is keyed on this: the chats' own list is the same as before when none of them changed, and those were left as they had been. */
@androidx.compose.runtime.Composable
internal fun changedTick(): Int = app.parley.android.ParleyApp.instance.repo.changed.collectAsStateWithLifecycle().value
