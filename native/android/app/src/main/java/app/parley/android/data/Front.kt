package app.parley.android.data

import app.parley.android.ParleyApp
import app.parley.android.calls.Calls
import app.parley.android.calls.GroupCalls
import app.parley.android.ui.chats.Earlier
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

/** Whether Parley is on screen, for whatever repeats while it is, and for the live connection, which goes a while after it isn't. */
object Front {
    /** On until told otherwise, so what repeats never waits for a first word that doesn't come. */
    val on = MutableStateFlow(true)
    /** This phone's alerts are registered with the server: messages and calls reach it with no connection held open. */
    @Volatile var alerted = false

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default + app.parley.android.data.steady)
    private var leaving: Job? = null
    /** Long enough to copy a code from another app and come back to a connection still open. */
    private const val STAY_MS = 60_000L

    @Synchronized fun shown(yes: Boolean) {
        on.value = yes
        leaving?.cancel()
        if (yes) ParleyApp.instance.repo.engine.park(false) else leave()
    }

    /** A call is ringing here with Parley out of sight: connected, so it is answered as quickly as with Parley open. */
    @Synchronized fun ringing() {
        if (on.value) return
        leaving?.cancel()
        ParleyApp.instance.repo.engine.park(false)
        leave()
    }

    // Lets the connection go once nothing needs it. Held open through the night it kept the phone's radio awake (a word from the
    // server every 15 seconds, and this phone's own twice a minute) for messages that come as alerts all the same.
    private fun leave() {
        leaving = scope.launch {
            delay(STAY_MS)
            while (busy()) delay(15_000)
            ParleyApp.instance.repo.engine.park(true)
        }
    }

    /** In a call, taking earlier messages from another device, sending a file, or on a phone alerts don't reach. */
    private fun busy() = !alerted || Calls.view.value != null || GroupCalls.view.value != null || Earlier.coming.value in listOf("waiting", "arriving") || ParleyApp.instance.repo.uploads.value.isNotEmpty()
}

/** A wait between two turns of something that repeats on a screen: out of sight it waits until Parley is back, and then goes at once. */
suspend fun rest(ms: Long) {
    delay(ms)
    if (!Front.on.value) Front.on.first { it }
}

/**
 * For work that goes on behind the screens: something unforeseen there (an answer in a shape not known, a file that went away)
 * ends that piece of work, and not the whole app.
 */
internal val steady = kotlinx.coroutines.CoroutineExceptionHandler { _, e -> android.util.Log.e("Parley", "background work", e) }
