package app.parley.android.data

import android.Manifest
import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.ComponentName
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.telephony.SubscriptionManager
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import app.parley.android.ParleyApp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import org.json.JSONArray

/** One SIM or eSIM in this phone. [id] is Android's subscription id, the same for that SIM as long as it is in this phone. */
data class Sim(val id: String, val slot: Int, val embedded: Boolean, val carrier: String, val number: String = "")

/** The SIMs in this phone (ParleySimPlugin.java in the older app). Reading them needs the phone permission, asked for only where a SIM is picked. */
object Sims {
    /** Both are one question to the person ("make and manage phone calls"): which SIMs there are, and the number a SIM says it has. */
    val PERMISSIONS = arrayOf(Manifest.permission.READ_PHONE_STATE, Manifest.permission.READ_PHONE_NUMBERS)

    /** Stands in for the phone in tests: null is a phone that hasn't been allowed. */
    var standIn: (() -> List<Sim>?)? = null

    /** A tablet with no room for a SIM has none to look for. */
    fun possible(context: Context): Boolean = standIn != null || context.packageManager.hasSystemFeature(PackageManager.FEATURE_TELEPHONY)

    fun allowed(context: Context): Boolean = standIn?.let { it() != null } ?: (context.checkSelfPermission(Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED)

    @Suppress("DEPRECATION")
    fun list(context: Context): List<Sim> {
        standIn?.let { return it().orEmpty() }
        val sm = context.getSystemService(SubscriptionManager::class.java) ?: return emptyList()
        // Some phones refuse even with the permission: as good as no SIMs.
        val active = try { sm.activeSubscriptionInfoList } catch (e: SecurityException) { null } ?: return emptyList()
        return active.filter { it.subscriptionId != SubscriptionManager.INVALID_SUBSCRIPTION_ID }.map { info ->
            val number = try { if (Build.VERSION.SDK_INT >= 33) sm.getPhoneNumber(info.subscriptionId) else info.number } catch (e: Exception) { null }
            Sim(info.subscriptionId.toString(), info.simSlotIndex, Build.VERSION.SDK_INT >= 28 && info.isEmbedded, info.carrierName?.toString().orEmpty(), number.orEmpty().filter(Char::isDigit))
        }
    }

    /** Whether a SIM can be the one with this number. Many SIMs don't say what number they have; one that says another is not it. */
    fun fits(sim: Sim, number: String): Boolean = sim.number.length < 10 || number.length < 10 || sim.number.takeLast(10) == number.takeLast(10)

    /** An Indian mobile, as it is stored: 91, then ten digits from 6 to 9 (lib/session-policy.ts isIndianMobile). */
    fun indian(number: String?): Boolean = number != null && Regex("^91[6-9]\\d{9}$").matches(number.filter(Char::isDigit))
}

/**
 * India's SIM rule (lib/session-policy.ts): an account with an Indian number is tied to the SIM that carries it. Parley looks for that
 * SIM when it opens, when it comes back to the front, and once a day by itself. When it isn't there, or can't be looked for, Parley
 * says so at the top of the chats; after three days it covers itself until the SIM is back. Nothing is deleted, and no account
 * without an Indian number is ever asked.
 */
object SimCheck {
    private const val GRACE = 3 * 24 * 3_600_000L
    private const val ASK_EVERY = 10 * 60_000L
    private const val TELL_EVERY = 12 * 3_600_000L

    enum class Need { Access, Pick, Missing }

    /** What is in the way, if anything, and whether its three days are over. */
    var need by mutableStateOf<Need?>(null)
        private set
    var covered by mutableStateOf(false)
        private set
    /** When the three days are over (the clock in milliseconds), while something is in the way: the chats count down to it. */
    var endsAt by mutableStateOf(0L)
        private set
    /** The account's own number, to tell its SIM from the others. */
    var number = ""
        private set

    private val one = Mutex()
    private var askedAt = 0L

    private fun prefs(context: Context) = context.getSharedPreferences("sim-check", Context.MODE_PRIVATE)

    /** What was known the last time, so the app opens as it was left: nothing is asked of the server first. */
    fun load(context: Context) {
        val p = prefs(context)
        val since = p.getLong("since", 0L)
        need = p.getString("need", null)?.let { n -> Need.entries.firstOrNull { it.name == n } }
        endsAt = if (need != null && since > 0) since + GRACE else 0L
        covered = endsAt in 1..System.currentTimeMillis()
    }

    /** The countdown has run out while the app is open. */
    fun timeUp() { if (need != null && endsAt in 1..System.currentTimeMillis()) covered = true }

    fun forget(context: Context) {
        prefs(context).edit().clear().apply()
        need = null; covered = false; number = ""; askedAt = 0L; endsAt = 0L
        context.getSystemService(JobScheduler::class.java)?.cancel(JOB)
    }

    private fun settle(context: Context, now: Need?) {
        val p = prefs(context)
        val since = if (now == null) 0L else p.getLong("since", 0L).takeIf { it > 0 } ?: System.currentTimeMillis()
        p.edit().putLong("since", since).putString("need", now?.name).apply()
        need = now
        endsAt = if (now == null) 0L else since + GRACE
        covered = now != null && System.currentTimeMillis() >= endsAt
    }

    /** Looks for the SIM. [fresh]: asks the server what the account is tied to, whenever it was last asked. */
    suspend fun look(fresh: Boolean = false) {
        val context = ParleyApp.instance
        val repo = ParleyApp.instance.repo
        if (!repo.signedIn.value) return
        one.withLock {
            val p = prefs(context)
            if (fresh || askedAt == 0L || System.currentTimeMillis() - askedAt > ASK_EVERY) {
                val res = repo.action("simBinding", "[]")
                // No connection: what the server said last time stands.
                if (res != null && res.optBoolean("ok")) {
                    askedAt = System.currentTimeMillis()
                    number = res.optString("phone")
                    p.edit().putBoolean("required", res.optBoolean("app") && res.optBoolean("required")).putString("sim", if (res.isNull("sim")) null else res.optString("sim")).putString("number", number).apply()
                }
            }
            if (number.isEmpty()) number = p.getString("number", "").orEmpty()
            if (!p.getBoolean("required", false) || !Sims.possible(context)) return settle(context, null)
            daily(context)
            if (!Sims.allowed(context)) return settle(context, Need.Access)
            val here = Sims.list(context)
            val tied = p.getString("sim", null)
            if (tied == null) {
                val could = here.filter { Sims.fits(it, number) }
                // One SIM it can be: tied without a question.
                if (could.size == 1) { if (!tie(could[0].id)) settle(context, Need.Pick) } else settle(context, if (could.isEmpty()) Need.Missing else Need.Pick)
                return
            }
            val there = here.any { it.id == tied }
            val told = p.getLong("told", 0L)
            if (p.getBoolean("there", !there) != there || System.currentTimeMillis() - told > TELL_EVERY) {
                if (repo.action("simFound", JSONArray().put(there).toString())?.optBoolean("ok") == true) p.edit().putBoolean("there", there).putLong("told", System.currentTimeMillis()).apply()
            }
            settle(context, if (there) null else Need.Missing)
        }
    }

    private suspend fun tie(sim: String): Boolean {
        val context = ParleyApp.instance
        val res = ParleyApp.instance.repo.action("bindSim", JSONArray().put(sim).toString())
        if (res?.optBoolean("ok") != true || res.isNull("sim")) return false
        prefs(context).edit().putString("sim", res.optString("sim")).apply()
        settle(context, null)
        return true
    }

    suspend fun pick(sim: String): Boolean = one.withLock { tie(sim) }

    /** The number is on another SIM now: the password says it is them. What went wrong, or null. */
    suspend fun change(sim: String, password: String): String? = one.withLock {
        val res = ParleyApp.instance.repo.action("changeSim", JSONArray().put(sim).put(password).toString()) ?: return@withLock t("errors.network")
        if (!res.optBoolean("ok")) return@withLock t("errors." + res.optString("code", "network"))
        prefs(ParleyApp.instance).edit().putString("sim", sim).putBoolean("there", true).putLong("told", System.currentTimeMillis()).apply()
        settle(ParleyApp.instance, null)
        null
    }

    // ----- Once a day, whether Parley is opened or not -----

    private const val JOB = 9_101

    private fun daily(context: Context) {
        val jobs = context.getSystemService(JobScheduler::class.java) ?: return
        if (jobs.getPendingJob(JOB) != null) return
        runCatching { jobs.schedule(JobInfo.Builder(JOB, ComponentName(context, SimJob::class.java)).setPeriodic(20 * 3_600_000L).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build()) }
    }
}

/** The daily look (SimCheck). */
class SimJob : JobService() {
    override fun onStartJob(params: JobParameters): Boolean {
        CoroutineScope(Dispatchers.Default).launch {
            runCatching { SimCheck.look() }
            jobFinished(params, false)
        }
        return true
    }

    override fun onStopJob(params: JobParameters): Boolean = false
}
