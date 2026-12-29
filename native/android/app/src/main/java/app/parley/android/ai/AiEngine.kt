package app.parley.android.ai

import app.parley.android.data.steady
import android.app.ActivityManager
import android.content.Context
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.asCoroutineDispatcher
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Parley AI's on-device model in the app, as lib/assistant/engine.ts is on the website: downloaded once into the app's private
 * storage (checked by size, and by SHA-256 where the publisher gives one), memory-mapped by llama.cpp (ParleyAiNative) so only
 * a few hundred MB of the phone's own memory is used, loaded only to write, and let go of after a minute and a half without a
 * request. Nothing about a chat leaves the phone: the only network use is the model file's download.
 */
object AiEngine {
    enum class Phase { Unknown, Unsupported, Absent, Downloading, Present, Loading, Ready, Writing }
    enum class Problem { Network, Space, Load, Run, Wifi }

    data class Model(val id: String, val name: String, val file: String, val repo: String, val bytes: Long, val exact: Boolean, val sha256: String? = null, val minMemoryGb: Int) {
        val url get() = "https://huggingface.co/$repo/resolve/main/$file"
    }

    // One model: Gemma 4 E2B (Google's quantization-aware 4-bit build), chosen on graded runs of real chats through this engine
    // (AiEvalHostTest): it caught up on busy group chats without handing one person's task to another, and answered questions
    // from the right message, where Qwen3.5 2B, half the download and a little quicker to write, mixed people up. Its per-layer
    // embeddings are read from the file as they are needed, so it keeps little of the phone's memory.
    val MODEL = Model("gemma4e2b", "Gemma 4 E2B", "gemma-4-E2B-it-qat-UD-Q4_K_XL.gguf", "unsloth/gemma-4-e2b-it-qat-GGUF", 2_620_370_976, exact = true, sha256 = "e531007218dfab990486a5de7676a6932d6ea8dea233d1f698d7c21cf8a16889", minMemoryGb = 4)

    data class State(val phase: Phase = Phase.Unknown, val choice: Model = MODEL, val progress: Float = 0f, val total: Long = 0, val size: Long = 0, val problem: Problem? = null, val tight: Boolean = false)

    private val _state = MutableStateFlow(State())
    val state: StateFlow<State> = _state.asStateFlow()

    // One worker thread for load, generate and unload, as the engine wants; downloads on the IO pool.
    private val worker = Executors.newSingleThreadExecutor { r -> Thread(r, "parley-ai").apply { priority = Thread.NORM_PRIORITY - 1 } }.asCoroutineDispatcher()
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO + steady)
    private lateinit var app: Context
    @Volatile private var handle = 0L
    private var loadedFile: String? = null
    private var backends = -1
    private var idle: Job? = null
    private var download: Job? = null
    private val stopDownload = AtomicBoolean(false)
    // Kept loaded a while after the last answer, so the next one starts at once.
    private const val IDLE_MS = 300_000L
    // The model's weights stay in the system's file cache, so a longer context costs only the engine's own working memory.
    private const val CONTEXT = 4096

    val downloaded get() = state.value.phase in setOf(Phase.Present, Phase.Loading, Phase.Ready, Phase.Writing)

    // Settings → Parley AI: the model comes down only on Wi-Fi (an unmetered network) unless this is turned off. On by default:
    // 1.2 GB is a lot of mobile data. Asked on mobile data, the download waits and starts by itself once Wi-Fi is there.
    private val _wifiOnly = MutableStateFlow(true)
    val wifiOnly: StateFlow<Boolean> = _wifiOnly.asStateFlow()
    private var waitingFor: android.net.ConnectivityManager.NetworkCallback? = null

    fun setWifiOnly(on: Boolean) {
        _wifiOnly.value = on
        app.getSharedPreferences("parley-ai", Context.MODE_PRIVATE).edit().putBoolean("wifiOnly", on).apply()
        if (!on && state.value.problem == Problem.Wifi) startDownload()
        if (!on) stopWaiting()
    }

    private fun connectivity() = app.getSystemService(Context.CONNECTIVITY_SERVICE) as android.net.ConnectivityManager

    private fun onWifi(): Boolean = runCatching {
        val cm = connectivity()
        val caps = cm.getNetworkCapabilities(cm.activeNetwork) ?: return@runCatching false
        caps.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_NOT_METERED)
    }.getOrDefault(true)

    private fun waitForWifi() {
        if (waitingFor != null) return
        val cb = object : android.net.ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: android.net.Network) {
                stopWaiting()
                if (state.value.problem == Problem.Wifi) startDownload()
            }
        }
        val req = android.net.NetworkRequest.Builder()
            .addCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .addCapability(android.net.NetworkCapabilities.NET_CAPABILITY_NOT_METERED)
            .build()
        runCatching { connectivity().registerNetworkCallback(req, cb); waitingFor = cb }
    }

    private fun stopWaiting() {
        waitingFor?.let { runCatching { connectivity().unregisterNetworkCallback(it) } }
        waitingFor = null
    }

    private fun folder() = File(app.filesDir, "ai").apply { mkdirs() }
    private fun fileOf(m: Model) = File(folder(), m.file)

    fun init(context: Context) {
        if (::app.isInitialized) return
        app = context.applicationContext
        _wifiOnly.value = app.getSharedPreferences("parley-ai", Context.MODE_PRIVATE).getBoolean("wifiOnly", true)
        val choice = MODEL
        // Files of models Parley AI no longer uses go.
        scope.launch(Dispatchers.IO) { folder().listFiles()?.filter { it.name != MODEL.file && it.name != MODEL.file + ".part" }?.forEach { it.delete() } }
        val memGb = (app.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager).let { am -> ActivityManager.MemoryInfo().also(am::getMemoryInfo).totalMem / 1_000_000_000.0 }
        if (!ParleyAiNative.linked) {
            _state.value = State(Phase.Unsupported, choice)
            return
        }
        val kept = fileOf(choice)
        _state.value = State(if (kept.exists()) Phase.Present else Phase.Absent, choice, size = if (kept.exists()) kept.length() else 0, tight = memGb < choice.minMemoryGb)
    }

    fun startDownload() {
        if (!ParleyAiNative.linked || download?.isActive == true) return
        val m = state.value.choice
        if (_wifiOnly.value && !onWifi()) {
            _state.value = _state.value.copy(phase = Phase.Absent, problem = Problem.Wifi)
            waitForWifi()
            return
        }
        stopDownload.set(false)
        _state.value = _state.value.copy(phase = Phase.Downloading, progress = 0f, total = m.bytes, problem = null)
        download = scope.launch {
            try {
                fetch(m)
                _state.value = _state.value.copy(phase = Phase.Present, size = fileOf(m).length(), progress = 1f)
            } catch (e: Exception) {
                val cancelled = stopDownload.get()
                val msg = e.message.orEmpty().lowercase()
                _state.value = _state.value.copy(phase = Phase.Absent, problem = if (cancelled) null else if ("space" in msg) Problem.Space else Problem.Network)
            }
        }
    }

    fun cancelDownload() {
        stopDownload.set(true)
        stopWaiting()
        if (state.value.problem == Problem.Wifi) _state.value = _state.value.copy(problem = null)
    }

    fun delete() {
        scope.launch {
            withContext(worker) { release() }
            fileOf(MODEL).delete()
            File(fileOf(MODEL).path + ".part").delete()
            _state.value = _state.value.copy(phase = if (ParleyAiNative.linked) Phase.Absent else Phase.Unsupported, size = 0, progress = 0f)
        }
    }

    // Resumes a part-downloaded file, then checks its size and (where known) its SHA-256 before keeping it.
    private fun fetch(m: Model) {
        val target = fileOf(m)
        val part = File(target.path + ".part")
        var have = if (part.exists()) part.length() else 0L
        if (m.exact && have > m.bytes) { part.delete(); have = 0 }
        if (folder().usableSpace < (m.bytes - have) + 64L * 1024 * 1024) throw IOException("no space")
        val conn = URL(m.url).openConnection() as HttpURLConnection
        conn.connectTimeout = 20_000
        conn.readTimeout = 30_000
        conn.instanceFollowRedirects = true
        if (have > 0) conn.setRequestProperty("Range", "bytes=$have-")
        val code = conn.responseCode
        if (code == 200) have = 0 else if (code != 206) throw IOException("http $code")
        val total = if (code == 206) have + conn.contentLengthLong else conn.contentLengthLong.takeIf { it > 0 } ?: m.bytes
        var last = 0L
        try {
            conn.inputStream.use { input ->
                FileOutputStream(part, have > 0).use { out ->
                    val buf = ByteArray(1 shl 16)
                    var loaded = have
                    while (true) {
                        val n = input.read(buf)
                        if (n <= 0) break
                        if (stopDownload.get()) throw IOException("cancelled")
                        out.write(buf, 0, n)
                        loaded += n
                        val now = System.currentTimeMillis()
                        if (now - last > 250) {
                            last = now
                            _state.value = _state.value.copy(progress = (loaded.toFloat() / total).coerceIn(0f, 1f), total = total)
                        }
                    }
                }
            }
        } finally {
            conn.disconnect()
        }
        if (m.exact && part.length() != m.bytes) { part.delete(); throw IOException("size mismatch") }
        if (m.sha256 != null && !m.sha256.equals(digest(part), ignoreCase = true)) { part.delete(); throw IOException("hash mismatch") }
        target.delete()
        if (!part.renameTo(target)) throw IOException("could not keep the file")
    }

    private fun digest(f: File): String {
        val md = MessageDigest.getInstance("SHA-256")
        FileInputStream(f).use { input ->
            val buf = ByteArray(1 shl 20)
            while (true) {
                val n = input.read(buf)
                if (n <= 0) break
                md.update(buf, 0, n)
            }
        }
        return md.digest().joinToString("") { "%02x".format(it) }
    }

    // On a phone with memory to spare, the weights are laid out for its processor's matrix instructions as they load: reading a
    // chat's messages then takes about half the time, for a copy of the weights in the app's memory while Parley AI is open.
    private fun repack(): Boolean = runCatching {
        val am = app.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        val mem = ActivityManager.MemoryInfo().also(am::getMemoryInfo)
        mem.totalMem >= 7_000_000_000L && !am.isLowRamDevice
    }.getOrDefault(false)

    // The phone's big cores: more threads than that only wait on each other.
    private fun threads() = (Runtime.getRuntime().availableProcessors() / 2).coerceIn(2, 4)

    // On the worker thread only.
    private fun ensureLoaded() {
        val m = state.value.choice
        if (handle != 0L && loadedFile == m.file) return
        release()
        if (backends < 0) backends = ParleyAiNative.loadBackends((app.applicationInfo.nativeLibraryDir ?: "").toByteArray())
        if (backends <= 0) throw IOException("no backend")
        _state.value = _state.value.copy(phase = Phase.Loading)
        try {
            handle = ParleyAiNative.load(fileOf(m).path.toByteArray(), emptyArray(), CONTEXT, threads(), repack(), arrayOfNulls(1))
            loadedFile = m.file
        } catch (e: Throwable) {
            _state.value = _state.value.copy(phase = Phase.Present, problem = Problem.Load)
            throw e
        }
        _state.value = _state.value.copy(phase = Phase.Ready, problem = null)
    }

    private fun release() {
        if (handle != 0L) ParleyAiNative.unload(handle)
        handle = 0L
        loadedFile = null
        if (downloaded) _state.value = _state.value.copy(phase = Phase.Present)
    }

    /**
     * The model's reply to [system] and [user], in pieces of whole UTF-8 text as they are written. Collecting stops it when the
     * collector stops (the person leaves or presses stop), keeping what was written.
     */
    fun generate(system: String, user: String, maxTokens: Int = 320, temperature: Float = 0.2f): Flow<String> = generate(listOf("system" to system, "user" to user), maxTokens, temperature)

    /** Loads the model ahead of the first question (the Parley AI chat opening), so the answer starts at once. */
    fun warm() {
        if (!downloaded) return
        idle?.cancel()
        scope.launch(worker) {
            runCatching { ensureLoaded() }
            idle = scope.launch {
                delay(IDLE_MS)
                withContext(worker) { release() }
            }
        }
    }

    /** The model's reply to a conversation (system, then user and assistant turns), in pieces as they are written. */
    fun generate(messages: List<Pair<String, String>>, maxTokens: Int = 320, temperature: Float = 0.2f): Flow<String> = callbackFlow {
        idle?.cancel()
        val done = AtomicBoolean(false)
        val job = launch(worker) {
            try {
                ensureLoaded()
                _state.value = _state.value.copy(phase = Phase.Writing)
                ParleyAiNative.generate(
                    handle,
                    messages.map { it.first.toByteArray() }.toTypedArray(),
                    messages.map { it.second.toByteArray() }.toTypedArray(),
                    maxTokens, temperature, 0.9f, FloatArray(0),
                ) { bytes -> trySend(String(bytes, Charsets.UTF_8)) }
                close()
            } catch (e: Throwable) {
                if (!done.get()) _state.value = _state.value.copy(problem = Problem.Run)
                close(e)
            } finally {
                if (handle != 0L) _state.value = _state.value.copy(phase = Phase.Ready)
            }
        }
        awaitClose {
            done.set(true)
            if (handle != 0L && job.isActive) ParleyAiNative.cancel(handle)
            idle = scope.launch {
                delay(IDLE_MS)
                withContext(worker) { release() }
            }
        }
    }.flowOn(Dispatchers.Default)
}
