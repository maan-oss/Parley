package app.parley.android.ui.chats

import androidx.compose.runtime.mutableStateMapOf
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.thread.planIn
import java.util.concurrent.ConcurrentHashMap
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

/** plan-name.ts: a plan by its name in the chat list, where its message is a bare link. Read once and kept in memory. */
internal object PlanNames {
    private val names = mutableStateMapOf<String, String>()
    private val asked = ConcurrentHashMap<String, Long>()
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO + app.parley.android.data.steady)

    /** The words with the plan's name where its link was ("Plans" until it has been read, or when it can't be). */
    fun words(body: String): String {
        if (!body.contains("/plan/")) return body
        val (id, key, link) = planIn(body) ?: return body
        val name = names[id]
        val now = System.currentTimeMillis()
        if (name == null && now - (asked[id] ?: 0L) > 60_000) {
            asked[id] = now
            scope.launch {
                val title = runCatching { org.json.JSONObject(ParleyApp.instance.repo.engine.openPlan(id, key)).optJSONObject("plan")?.optString("title") }.getOrNull()
                if (!title.isNullOrBlank()) names[id] = title
            }
        }
        return body.replace(link, name ?: t("chats.front.plans"))
    }
}
