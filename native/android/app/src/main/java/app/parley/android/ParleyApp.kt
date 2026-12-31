package app.parley.android

import android.app.Application
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.ProcessLifecycleOwner
import app.parley.android.data.Repo
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import uniffi.parley_core.Engine

class ParleyApp : Application() {
    lateinit var repo: Repo
        private set
    /** Whether the app is on screen (alerts are drawn only while it isn't). */
    @Volatile var foreground = false
        private set

    override fun onCreate() {
        super.onCreate()
        if (android.os.Build.VERSION.SDK_INT >= 33) app.parley.android.ui.theme.EmojiFace.warm(this)
        instance = this
        // The website's words, in the language the account was last shown in (English until it says otherwise).
        app.parley.android.data.Words.init(this, getSharedPreferences("words", MODE_PRIVATE).getString("lang", "en") ?: "en")
        // The engine opens its database and keeps the account's copy; the screens read from it at once.
        // Each account on this phone keeps its own folder (data/Accounts.kt); the one in use opens.
        val engine = Engine.withKey(app.parley.android.data.Accounts.dir(this), System.getProperty("parley.server") ?: BuildConfig.SERVER, app.parley.android.data.KeyBox.key(this, "db"))
        repo = Repo(engine, CoroutineScope(SupervisorJob() + Dispatchers.Default + app.parley.android.data.steady))
        // The emoji the phone can draw, worked out in the background before the panel first opens.
        app.parley.android.ui.thread.EmojiSet.warm()
        ProcessLifecycleOwner.get().lifecycle.addObserver(object : DefaultLifecycleObserver {
            override fun onStart(owner: LifecycleOwner) {
                foreground = true
                app.parley.android.data.Front.shown(true)
                app.parley.android.calls.Ringer.shown()
                repo.foreground(true)
            }
            override fun onStop(owner: LifecycleOwner) {
                foreground = false
                repo.foreground(false)
                app.parley.android.data.Front.shown(false)
            }
        })
    }

    companion object {
        lateinit var instance: ParleyApp
            private set
    }
}
