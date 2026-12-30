package app.parley.android.calls

import android.content.Context
import android.media.RingtoneManager
import android.net.Uri
import android.provider.Settings
import app.parley.android.ParleyApp
import app.parley.android.data.t
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

/**
 * The phone's own ringtones (its maker's, and any the person has added to it), to ring for Parley's calls too. Chosen on this phone
 * and kept on it: another device doesn't have them, and goes on ringing with the ringtone the account has.
 */
object PhoneRings {
    /** A choice's id, wherever ringtones are named by one: "phone:" and the sound's address on this phone. */
    fun isPhone(id: String?) = id != null && id.startsWith("phone:")
    fun uriOf(id: String): Uri = Uri.parse(id.removePrefix("phone:"))

    private val prefs get() = ParleyApp.instance.getSharedPreferences("phone-ring", Context.MODE_PRIVATE)
    private val _chosen by lazy { MutableStateFlow(prefs.getString("id", null)) }
    val chosen: StateFlow<String?> get() = _chosen

    fun choose(id: String?) {
        prefs.edit().apply { if (id == null) { remove("id"); remove("name") } else { putString("id", id); putString("name", names[id]) } }.apply()
        _chosen.value = id
    }

    // Each one's name as the phone lists it, for the one chosen to be called by.
    @Volatile private var names: Map<String, String> = emptyMap()

    /** Whatever the phone itself rings with, now and whenever that is changed. */
    val same = "phone:" + Settings.System.DEFAULT_RINGTONE_URI

    fun name(id: String): String =
        if (id == same) t("settings.ringtone.phoneOwn")
        else prefs.getString("name", null)?.takeIf { id == _chosen.value } ?: runCatching { RingtoneManager.getRingtone(ParleyApp.instance, uriOf(id))?.getTitle(ParleyApp.instance) }.getOrNull()?.takeIf { it.isNotBlank() } ?: t("settings.ringtone.phone")

    /** Every ringtone on this phone, by name, as its own settings list them. Reads its media store: off the main thread. */
    fun all(context: Context): List<Pair<String, String>> = runCatching {
        val m = RingtoneManager(context).apply { setType(RingtoneManager.TYPE_RINGTONE) }
        val c = m.cursor
        buildList { while (c.moveToNext()) add("phone:" + m.getRingtoneUri(c.position) to c.getString(RingtoneManager.TITLE_COLUMN_INDEX).orEmpty()) }.filter { it.second.isNotBlank() }.distinctBy { it.second }.also { names = it.toMap() }
    }.getOrDefault(emptyList())
}
