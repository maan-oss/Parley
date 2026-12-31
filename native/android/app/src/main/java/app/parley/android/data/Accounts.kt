package app.parley.android.data

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.os.Process
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/**
 * More than one account on this phone (accounts.tsx), up to five. Each account keeps its own copy, keys and database in a folder
 * of its own: the first in the app's files folder as before, the others under files/accounts. The one in use is opened as the
 * app starts; switching starts the app again in the other (a short fade, as the website's veil). An account being added has a
 * fresh folder of its own; until it is signed in, closing it goes back to the one it was added from.
 */
object Accounts {
    const val MAX = 5
    private const val PREFS = "accounts"

    data class Account(val dir: String, val id: String, val name: String, val handle: String, val hue: Int, val photo: String)

    private fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    /** The folder of the account in use: "" is the app's files folder itself. */
    fun current(context: Context): String = prefs(context).getString("current", "") ?: ""

    fun dir(context: Context): String = current(context).let { if (it.isEmpty()) context.filesDir.absolutePath else File(context.filesDir, it).absolutePath }

    fun list(context: Context): List<Account> {
        val a = runCatching { JSONArray(prefs(context).getString("list", "[]")) }.getOrDefault(JSONArray())
        return (0 until a.length()).mapNotNull { a.optJSONObject(it) }.map { Account(it.optString("dir"), it.optString("id"), it.optString("name"), it.optString("handle"), it.optInt("hue"), it.optString("photo")) }
    }

    private fun save(context: Context, list: List<Account>) {
        val a = JSONArray()
        list.forEach { a.put(JSONObject().put("dir", it.dir).put("id", it.id).put("name", it.name).put("handle", it.handle).put("hue", it.hue).put("photo", it.photo)) }
        prefs(context).edit().putString("list", a.toString()).apply()
    }

    /** Who is signed in here now, kept for the list (name, username, picture) as the account last showed them. */
    fun remember(context: Context, id: String, name: String, handle: String, hue: Int, photo: String) {
        if (id.isEmpty()) return
        val dir = current(context)
        // The same account signed in again in another folder replaces the older entry (and its folder goes).
        val others = list(context).filter { it.dir != dir }
        others.filter { it.id == id }.forEach { gone -> dropFolder(context, gone.dir) }
        save(context, others.filter { it.id != id } + Account(dir, id, name, handle, hue, photo))
        prefs(context).edit().remove("addingFrom").apply()
    }

    /** An account is being added and isn't signed in yet: where to go back to if it is closed. */
    fun addingFrom(context: Context): String? = prefs(context).getString("addingFrom", null)

    /** Adds an account: a fresh folder, and the app starts again in it at the welcome screen. */
    fun add(activity: Activity) {
        val from = current(activity)
        val dir = "accounts/" + java.util.UUID.randomUUID().toString()
        File(activity.filesDir, dir).mkdirs()
        prefs(activity).edit().putString("addingFrom", from).putString("current", dir).commit()
        restart(activity)
    }

    /** Closes an account being added before it was signed in: its empty folder goes, and the app goes back. */
    fun cancelAdd(activity: Activity) {
        val from = addingFrom(activity) ?: return
        val dir = current(activity)
        prefs(activity).edit().putString("current", from).remove("addingFrom").commit()
        if (dir.isNotEmpty()) dropFolder(activity, dir)
        restart(activity)
    }

    fun switchTo(activity: Activity, dir: String) {
        if (dir == current(activity)) return
        prefs(activity).edit().putString("current", dir).remove("addingFrom").commit()
        restart(activity)
    }

    /**
     * After this account signed out here: it leaves the list, and the app goes on in the next account (or to the welcome screen
     * when none is left). True when the app is starting again in another account.
     */
    fun afterSignOut(activity: Activity): Boolean {
        val dir = current(activity)
        val rest = list(activity).filter { it.dir != dir }
        save(activity, rest)
        if (dir.isNotEmpty()) dropFolder(activity, dir)
        val next = rest.firstOrNull() ?: run {
            if (dir.isNotEmpty()) { prefs(activity).edit().putString("current", "").commit(); restart(activity); return true }
            return false
        }
        prefs(activity).edit().putString("current", next.dir).commit()
        restart(activity)
        return true
    }

    /** Takes another account off this phone: it signs out there (its session ends on the server) and its folder goes. */
    suspend fun remove(context: Context, account: Account, server: String) {
        if (account.dir == current(context)) return
        val path = if (account.dir.isEmpty()) context.filesDir.absolutePath else File(context.filesDir, account.dir).absolutePath
        runCatching {
            val engine = uniffi.parley_core.Engine.withKey(path, server, KeyBox.key(context, "db"))
            engine.signOut()
            engine.destroy()
        }
        save(context, list(context).filter { it.dir != account.dir })
        if (account.dir.isNotEmpty()) dropFolder(context, account.dir) else dropRootData(context)
    }

    private fun dropFolder(context: Context, dir: String) {
        if (dir.isEmpty() || !dir.startsWith("accounts/")) return
        runCatching { File(context.filesDir, dir).deleteRecursively() }
    }

    /** The first account's things, kept in the files folder itself: its database and files, not the other accounts' folders. */
    private fun dropRootData(context: Context) {
        context.filesDir.listFiles()?.filter { it.name != "accounts" }?.forEach { f ->
            if (f.name.startsWith("parley.db") || f.name == "outbox" || f.name == "drafts" || f.name == "media" || f.name == "cache") runCatching { f.deleteRecursively() }
        }
    }

    /** Starts the app again (in the account now in use): a small activity in a process of its own ends this one and opens the app. */
    fun restart(activity: Activity) {
        val intent = Intent(activity, Restart::class.java).putExtra("pid", Process.myPid())
        activity.startActivity(intent)
        activity.overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out)
        activity.finishAffinity()
        Runtime.getRuntime().exit(0)
    }

    /** Runs in ":restart": waits for the app's process to end, then opens the app afresh. */
    class Restart : Activity() {
        override fun onCreate(savedInstanceState: Bundle?) {
            super.onCreate(savedInstanceState)
            val pid = intent.getIntExtra("pid", -1)
            if (pid > 0) Process.killProcess(pid)
            val launch = packageManager.getLaunchIntentForPackage(packageName)?.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
            if (launch != null) startActivity(launch)
            overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out)
            finish()
            Runtime.getRuntime().exit(0)
        }
    }
}
