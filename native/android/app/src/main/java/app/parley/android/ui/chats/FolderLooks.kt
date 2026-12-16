package app.parley.android.ui.chats

import app.parley.android.ParleyApp
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

/**
 * lib/folders.ts listSetting (Parley Plus, "Upgrade your folders"): what a chat takes from its folders, the first of the
 * person's folders the chat is in that sets it, in the order they are kept. A chat's own choice is read before this; a folder
 * only fills in where the chat follows the app.
 */
object FolderLooks {
    // Read once and again after each save; a state, so a chat drawn from it is drawn again once they are in.
    private var list by androidx.compose.runtime.mutableStateOf<List<JSONObject>>(emptyList())
    @Volatile private var readAt = -1

    private fun folders(): List<JSONObject> {
        val key = FolderEditor.saved
        if (readAt != key) {
            readAt = key
            val repo = ParleyApp.instance.repo
            repo.scope.launch {
                list = runCatching { JSONArray(repo.engine.ownList("folders")) }.getOrNull()
                    ?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } }.orEmpty()
            }
        }
        return list
    }

    /** Reads the folders again on the next look (sync brought a change from another device). */
    fun forget() { readAt = -1 }

    private fun inFolder(f: JSONObject, chatId: String, kind: String, unread: Int, muted: Boolean): Boolean {
        val r = f.optJSONObject("rules") ?: JSONObject()
        val ids = f.optJSONArray("chatIds")
        val picked = ids != null && (0 until ids.length()).any { ids.optString(it) == chatId }
        val taken = picked || (r.optBoolean("groups") && kind != "direct") || (r.optBoolean("direct") && kind == "direct") || (r.optBoolean("unread") && unread > 0)
        if (!taken) return false
        if (r.optBoolean("excludeRead") && unread == 0) return false
        if (r.optBoolean("excludeMuted") && muted) return false
        return true
    }

    /** `key`: "wallpaper", "tone" or "ringtone". Only for an account with Plus. */
    fun setting(chatId: String?, key: String): String? {
        if (chatId.isNullOrEmpty() || !app.parley.android.ui.settings.hasPlus()) return null
        val chat = ParleyApp.instance.repo.chats.value.firstOrNull { it.id == chatId } ?: return null
        for (f in folders()) {
            val v = f.optString(key)
            if (v.isNotEmpty() && inFolder(f, chat.id, chat.kind, chat.unread, chat.muted)) return v
        }
        return null
    }
}
