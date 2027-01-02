package app.parley.android.data

import kotlinx.coroutines.flow.first
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.util.LruCache
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import uniffi.parley_core.ChatRow
import uniffi.parley_core.Engine
import uniffi.parley_core.EngineEvent
import uniffi.parley_core.EngineException
import uniffi.parley_core.EngineListener
import uniffi.parley_core.MessageRow
import uniffi.parley_core.Person
import uniffi.parley_core.SignInOutcome

/** Everything the screens read and do, over the engine. Lists are snapshots: a new list for every change. */
class Repo(val engine: Engine, val scope: CoroutineScope) : EngineListener {
    private val _chats = MutableStateFlow(named(engine.chats()))
    val chats: StateFlow<List<ChatRow>> = _chats.asStateFlow()
    /** Goes up whenever the engine says something changed that no chat row shows (the archive kept or cleared). */
    val changed = MutableStateFlow(0)
    private val _me = MutableStateFlow(engine.me())
    val me: StateFlow<Person?> = _me.asStateFlow()
    private val _signedIn = MutableStateFlow(engine.signedIn())
    val signedIn: StateFlow<Boolean> = _signedIn.asStateFlow()
    private val _online = MutableStateFlow(false)
    val online: StateFlow<Boolean> = _online.asStateFlow()
    /** Who is typing where: chat id → (person id → "typing" / "recording"). */
    private val _typing = MutableStateFlow<Map<String, Map<String, String>>>(emptyMap())
    val typing: StateFlow<Map<String, Map<String, String>>> = _typing.asStateFlow()
    private val versions = MutableStateFlow<Map<String, Long>>(emptyMap())

    /** A number that moves each time a chat's messages change (a poll's votes, say). */
    /** Every chat's change count: changes when any chat's messages do (lists across chats, like Starred). */
    val versionsFlow: kotlinx.coroutines.flow.StateFlow<Map<String, Long>> get() = versions

    /** Counted from several threads at once (the engine's, and each thing being sent): a count lost would leave a message undrawn. */
    private fun touched(chatId: String) = versions.update { it + (chatId to ((it[chatId] ?: 0L) + 1)) }

    fun version(chatId: String): kotlinx.coroutines.flow.Flow<Long> = versions.map { it[chatId] ?: 0L }.distinctUntilChanged()
    /** A chat to open, from an alert that was tapped. */
    val openRequest = MutableStateFlow<String?>(null)
    /** A page to open, from a widget on the home screen that was tapped. */
    val openPage = MutableStateFlow<app.parley.android.ui.nav.Route?>(null)
    /** Bumped when the engine says the chats changed: imported chats (ui/settings/Imports.kt) read themselves again. */
    val importsTick = MutableStateFlow(0)
    private val chatsDirty = Channel<Unit>(Channel.CONFLATED)
    private val startLock = Mutex()

    init {
        // Who is signed in here, kept in the list of accounts on this phone (data/Accounts.kt) as they now show.
        scope.launch { _me.collect { m -> if (m != null && m.id.isNotEmpty()) runCatching { app.parley.android.data.Accounts.remember(app.parley.android.ParleyApp.instance, m.id, m.name, m.handle, m.hue, m.photo) } } }
        engine.setListener(this)
        scope.launch {
            for (u in chatsDirty) _chats.value = named(engine.chats())
        }
        if (_signedIn.value) scope.launch { start() }
    }

    override fun onEvent(event: EngineEvent) {
        if (event is EngineEvent.ChatsChanged || event is EngineEvent.MeChanged || event is EngineEvent.MessagesChanged || event is EngineEvent.SignedOut) forgetPeople()
        when (event) {
            is EngineEvent.ChatsChanged -> { chatsDirty.trySend(Unit); changed.update { it + 1 }; importsTick.update { it + 1 }; app.parley.android.ui.chats.FolderLooks.forget() }
            is EngineEvent.MessagesChanged -> { touched(event.chatId); app.parley.android.home.HomeScreen.touch() }
            is EngineEvent.Typing -> {
                val kind = event.kind
                _typing.update { all ->
                    val now = all[event.chatId].orEmpty()
                    all + (event.chatId to if (kind == null) now - event.userId else now + (event.userId to kind))
                }
            }
            is EngineEvent.Connection -> _online.value = event.online
            is EngineEvent.Call -> app.parley.android.calls.Calls.onEvent(event.json)
            is EngineEvent.Group -> app.parley.android.calls.GroupCalls.onEvent(event.json)
            is EngineEvent.Link -> try { org.json.JSONObject(event.json).optString("fileBack").takeIf { it.isNotEmpty() }?.let { id -> filesBack.update { it + (id to ((it[id] ?: 0) + 1)) } }; linkEvents.tryEmit(org.json.JSONObject(event.json)) } catch (e: Exception) {}
            is EngineEvent.Upload -> {
                val f = if (event.total > 0uL) (event.sent.toDouble() / event.total.toDouble()).toFloat() else 0f
                uploads.update { if (f >= 1f) it - event.messageId else it + (event.messageId to f) }
            }
            is EngineEvent.MeChanged -> {
                _me.value = engine.me()
                adoptSettings(readSettings())
                loadReminders()
            }
            is EngineEvent.SignedOut -> {
                app.parley.android.home.HomeScreen.touch()
                app.parley.android.ui.calendar.Dates.forget()
                app.parley.android.ui.money.Book.forget()
                _signedIn.value = false
                _chats.value = emptyList()
                _me.value = null
            }
        }
    }

    /** A chat's messages, oldest first, read again whenever they change. */
    fun messages(chatId: String, limit: Long = 400): Flow<List<MessageRow>> =
        versions.map { it[chatId] ?: 0L }.distinctUntilChanged().map { engine.messages(chatId, null, limit) }.flowOn(Dispatchers.Default)

    suspend fun start() = startLock.withLock {
        try {
            engine.start()
            _me.value = engine.me()
            _chats.value = named(engine.chats())
            loadReminders()
            resumeWaiting()
            app.parley.android.push.Alerts.register(app.parley.android.ParleyApp.instance)
        } catch (e: EngineException) {
            if (e.code() == "session.signInAgain") _signedIn.value = false
        }
    }

    fun foreground(on: Boolean) {
        if (_signedIn.value) engine.setAway(!on)
    }

    /** This phone has just signed in to an account (not opened one): the account's chat backup is offered once. */
    @Volatile var justSignedIn = false

    /** Signs in. Returns null when done, "code" when a two-step code is needed, or the failure's code. */
    suspend fun signIn(handle: String, password: String, code: String?, botToken: String?): String? = try {
        when (engine.signIn(handle, password, code, botToken)) {
            SignInOutcome.NEEDS_CODE -> "code"
            SignInOutcome.DONE -> {
                afterSignIn()
                justSignedIn = true
                null
            }
        }
    } catch (e: EngineException) {
        e.code()
    }

    /** Opens an account. With `holdUntilSaved`, the app stays on the sign-up screens (to show the recovery code) until finishSignUp. */
    suspend fun signUp(name: String, handle: String, password: String, birthDate: String, region: String?, language: String?, botToken: String?, holdUntilSaved: Boolean = false, phone: String = ""): Result<String> = try {
        // `phone`: the number's proof from PhoneProof, when sign-up proves one (the server reads a token there as the proof).
        val code = engine.signUp(name, handle, password, phone, birthDate, region, language, botToken)
        if (!holdUntilSaved) afterSignIn()
        Result.success(code)
    } catch (e: EngineException) {
        Result.failure(e)
    }

    /**
     * A server action that may sign in (Engine.signInAction: signUp with all it can carry, oauthSignIn), its answer as JSON.
     * With `hold`, the app stays on the sign-up screens (to show the recovery code) until finishSignUp.
     */
    suspend fun signInAction(name: String, args: org.json.JSONArray, hold: Boolean = false): Result<org.json.JSONObject> = try {
        val res = org.json.JSONObject(withContext(Dispatchers.IO) { engine.signInAction(name, args.toString()) })
        if (!hold && (res.optBoolean("signedIn") || res.has("recoveryCode"))) {
            afterSignIn()
            justSignedIn = true
        }
        Result.success(res)
    } catch (e: EngineException) {
        Result.failure(e)
    }

    /** Forgot the password: the recovery code sets a new one and signs in, held (like sign-up) to show the new code. */
    suspend fun recover(handle: String, recoveryCode: String, password: String, botToken: String?): Result<String> = try {
        Result.success(engine.recover(handle, recoveryCode, password, botToken))
    } catch (e: EngineException) {
        Result.failure(e)
    }

    /** The recovery code has been saved: into the app. `photo` is the one chosen while making the account, now there is one to hold it. */
    fun finishSignUp(photo: ByteArray? = null) {
        scope.launch {
            afterSignIn()
            if (photo != null) setPhoto(photo)
        }
    }

    /** The site key of the check that a person is signing in, when the server asks for one. */
    suspend fun botSiteKey(): String? = try { engine.botSiteKey() } catch (e: Exception) { null }

    private suspend fun afterSignIn() {
        _me.value = engine.me()
        _chats.value = named(engine.chats())
        _signedIn.value = true
        start()
    }

    suspend fun signOut() {
        app.parley.android.push.ChatAlert.forget(app.parley.android.ParleyApp.instance)
        engine.signOut()
        _signedIn.value = false
        forgetLooks()
    }

    /** After the account is gone (deleted): this phone forgets it, as signing out does, whatever the server says to the goodbye. */
    suspend fun signedOutHere() {
        try { engine.signOut() } catch (e: Exception) {}
        _signedIn.value = false
        forgetLooks()
    }

    /**
     * Signed out, the account's own look goes with it: Plus's app colours, a whole look, the chat theme and text size. The sign-in
     * screens show in Parley's own colours (they used to keep the last account's), keeping only light, dark or automatic.
     */
    private fun forgetLooks() {
        SimCheck.forget(app.parley.android.ParleyApp.instance)
        app.parley.android.home.HomeScreen.touch()
        // And the face Photos of me was shown, with what it found.
        app.parley.android.ui.chats.FaceMatch.forget(app.parley.android.ParleyApp.instance)
        val was = settings.value
        settings.value = org.json.JSONObject().apply {
            was.optString("theme").takeIf { it.isNotEmpty() }?.let { put("theme", it) }
            if (was.has("darkHours")) put("darkHours", was.optJSONObject("darkHours"))
        }
        app.parley.android.ui.theme.PlusColours.live.value = null
        // Nor is anything it was still changing carried over to whoever signs in next.
        settingsJob?.cancel()
        synchronized(settingsLock) {
            settingsPending = org.json.JSONObject()
            settingsBefore = org.json.JSONObject()
            settingsInflight = org.json.JSONObject()
            settingsLanded.clear()
            keepWaiting()
        }
    }

    /** The account's own phone number, as Settings → Account shows it. */
    fun myPhone(): String = try { engine.myPhone() } catch (e: Exception) { "" }

    /** `quiet`: with no sound at the other end; `moment`: the second of the voice or video message it answers. */
    fun send(chatId: String, text: String, replyTo: String?, mentions: List<String> = emptyList(), everyone: Boolean = false, quiet: Boolean = false, moment: Int? = null): String? = try {
        if (!quiet && moment == null && mentions.isEmpty() && !everyone) engine.sendText(chatId, text, replyTo)
        else engine.sendTextMore(chatId, text, replyTo, mentions, everyone, org.json.JSONObject().apply { if (quiet) put("silent", true); if (moment != null) put("replyAt", moment) }.toString())
    } catch (e: EngineException) {
        null
    }

    /** How large a photo goes: as Settings says (full quality, or HD), one alone as well as several together. */
    private fun photoSide(): Int = if (settings.value.optBoolean("fullQualityPhotos", false)) 4096 else if (hdByDefault()) Photos.HD else Photos.STANDARD
    private fun hdByDefault() = settings.value.optString("mediaQuality", "standard") == "hd"

    /**
     * Sends photos picked together as one album (one photo goes as a photo): each sized off the main thread, three at a time,
     * then sealed and sent. It shows in the chat at once. False when none could be read.
     */
    suspend fun sendAlbum(context: android.content.Context, chatId: String, uris: List<android.net.Uri>, caption: String, replyTo: String?): Boolean = withContext(Dispatchers.Default) {
        val side = photoSide()
        val prepared = kotlinx.coroutines.coroutineScope {
            uris.chunked(3).flatMap { batch -> batch.map { u -> async { Photos.prepare(context, u, side) } }.map { it.await() } }
        }.filterNotNull()
        if (prepared.isEmpty()) return@withContext false
        val id = try {
            engine.sendAlbum(chatId, prepared.map { uniffi.parley_core.AlbumPhoto(it.bytes, it.mime, it.width, it.height, it.thumb) }, caption, replyTo)
        } catch (e: EngineException) { return@withContext false }
        // The pictures just made are the ones the album shows: kept, so it draws at once without opening them again.
        engine.messages(chatId, null, 8).firstOrNull { it.id == id }?.media?.forEachIndexed { k, m -> prepared.getOrNull(k)?.let { pictures.put(m.src, it.bitmap) } }
        touched(chatId)
        true
    }

    /**
     * Photos and videos picked together, as the one album they were picked as, in that order; returns at once. The videos are made
     * smaller one after another first, the chat saying so meanwhile, as for one alone. One that can't be read is left out.
     */
    fun startAlbum(context: android.content.Context, chatId: String, uris: List<android.net.Uri>, caption: String, replyTo: String?) {
        val ctx = context.applicationContext
        val video = uris.associateWith { ctx.contentResolver.getType(it)?.startsWith("video/") == true }
        if (video.values.none { it }) {
            scope.launch { if (!sendAlbum(ctx, chatId, uris, caption, replyTo)) app.parley.android.ui.components.Toasts.show(t("errors.media.uploadFailed")) }
            return
        }
        preparing.update { it + (chatId to ((it[chatId] ?: 0) + 1)) }
        scope.launch(Dispatchers.Default) {
            val side = photoSide()
            val shown = HashMap<Int, android.graphics.Bitmap>()
            val clips = ArrayList<java.io.File>()
            val items = ArrayList<uniffi.parley_core.AlbumPhoto>()
            val ok = try {
                for (u in uris) {
                    if (video[u] == true) {
                        val v = Videos.prepare(ctx, u) ?: continue
                        clips += v.file
                        val still = v.poster ?: continue
                        items += uniffi.parley_core.AlbumPhoto(still, "image/jpeg", v.width, v.height, v.thumb, v.file.absolutePath, v.durationS)
                    } else Photos.prepare(ctx, u, side)?.let { shown[items.size] = it.bitmap; items += uniffi.parley_core.AlbumPhoto(it.bytes, it.mime, it.width, it.height, it.thumb) }
                }
                if (items.isEmpty()) false else {
                    Usage.mediaOut(ctx, items.sumOf { it.bytes.size.toLong() } + clips.sumOf { it.length() })
                    val id = engine.sendAlbum(chatId, items, caption, replyTo)
                    engine.messages(chatId, null, 8).firstOrNull { it.id == id }?.media?.forEachIndexed { k, m -> shown[k]?.let { pictures.put(m.src, it) } }
                    touched(chatId)
                    true
                }
            } catch (e: EngineException) { false } finally {
                clips.forEach { it.delete() }
                preparing.update { it + (chatId to ((it[chatId] ?: 1) - 1)) }
            }
            if (!ok) app.parley.android.ui.components.Toasts.show(t("errors.media.uploadFailed"))
            else if (items.size < uris.size) app.parley.android.ui.components.Toasts.show(t("thread.native.someNotSent"))
        }
    }

    /** Sends a photo picked from the phone: sized and sealed off the main thread; it shows in the chat at once. */
    suspend fun sendPhoto(context: android.content.Context, chatId: String, uri: android.net.Uri, caption: String, replyTo: String?): Boolean = withContext(Dispatchers.Default) {
        val p = Photos.prepare(context, uri, photoSide()) ?: return@withContext false
        val id = try { engine.sendPhoto(chatId, p.bytes, p.mime, p.width, p.height, p.thumb, caption, replyTo) } catch (e: EngineException) { return@withContext false }
        Usage.mediaOut(app.parley.android.ParleyApp.instance, p.bytes.size.toLong())
        engine.messages(chatId, null, 8).firstOrNull { it.id == id }?.media?.firstOrNull()?.let { pictures.put(it.src, p.bitmap) }
        touched(chatId)
        true
    }

    /**
     * Sends a photo made in the photo editor, and returns at once (the editor closes as the website's does): the picture as
     * edited, its caption, or view once (no thumbnail or caption travels with it then).
     */
    fun sendEditedPhoto(chatId: String, p: Photos.Prepared, caption: String, replyTo: String?, once: Boolean) {
        scope.launch(Dispatchers.Default) {
            val ok = try {
                if (once) {
                    val meta = org.json.JSONObject().put("w", p.width).put("h", p.height).put("viewOnce", true)
                    engine.sendMedia(chatId, "image", p.bytes, p.mime, meta.toString(), "", null)
                } else {
                    val id = engine.sendPhoto(chatId, p.bytes, p.mime, p.width, p.height, p.thumb, caption, replyTo)
                    engine.messages(chatId, null, 8).firstOrNull { it.id == id }?.media?.firstOrNull()?.let { pictures.put(it.src, p.bitmap) }
                }
                Usage.mediaOut(app.parley.android.ParleyApp.instance, p.bytes.size.toLong())
                touched(chatId)
                true
            } catch (e: EngineException) {
                false
            }
            if (!ok) app.parley.android.ui.components.Toasts.show(t("errors.media.uploadFailed"))
        }
    }

    /** Sends a photo that opens once: no thumbnail or caption travels with it, so nothing of it shows until it is opened. */
    suspend fun sendPhotoOnce(context: android.content.Context, chatId: String, uri: android.net.Uri): Boolean = withContext(Dispatchers.Default) {
        val p = Photos.prepare(context, uri, photoSide()) ?: return@withContext false
        val meta = org.json.JSONObject().put("w", p.width).put("h", p.height).put("viewOnce", true)
        try { engine.sendMedia(chatId, "image", p.bytes, p.mime, meta.toString(), "", null) } catch (e: EngineException) { return@withContext false }
        Usage.mediaOut(app.parley.android.ParleyApp.instance, p.bytes.size.toLong())
        touched(chatId)
        true
    }

    /** How far each sending message's files have gone up, 0 to 1, by message id. */
    val uploads = MutableStateFlow<Map<String, Float>>(emptyMap())

    /** Chats with a video being made ready to send, and how many: the chat shows a row for each until its message appears. */
    val preparing = MutableStateFlow<Map<String, Int>>(emptyMap())

    /** Starts a video on its way and returns at once; the work goes on if the chat is closed. */
    fun startVideo(context: android.content.Context, chatId: String, uri: android.net.Uri, caption: String, replyTo: String?, once: Boolean = false, hd: Boolean = hdByDefault(), gif: Boolean = false) {
        val appContext = context.applicationContext
        preparing.update { it + (chatId to ((it[chatId] ?: 0) + 1)) }
        scope.launch {
            val ok = try { sendVideo(appContext, chatId, uri, caption, replyTo, once, hd, gif) } finally {
                preparing.update { it + (chatId to ((it[chatId] ?: 1) - 1)) }
            }
            if (!ok) app.parley.android.ui.components.Toasts.show(t("thread.native.videoFailed"))
        }
    }

    /** Sends a video picked from the phone: made smaller on the phone when it is larger than a chat needs, then sealed and sent
     * in parts. */
    suspend fun sendVideo(context: android.content.Context, chatId: String, uri: android.net.Uri, caption: String, replyTo: String?, once: Boolean = false, hd: Boolean = hdByDefault(), gif: Boolean = false): Boolean {
        val v = when {
            gif || hd -> {
                val dur = withContext(Dispatchers.IO) { Videos.info(context, uri) }?.durationS ?: return false
                Videos.prepareEdited(context, uri, Videos.Edit(0.0, if (gif) minOf(dur, 6.0) else dur, 0, false, null, false), hd = hd && !gif, gif = gif)
            }
            else -> Videos.prepare(context, uri)
        } ?: return false
        return withContext(Dispatchers.IO) {
            val meta = org.json.JSONObject().put("duration", v.durationS).put("w", v.width).put("h", v.height)
            if (gif) meta.put("gif", true)
            // A view once video goes without its still frame or thumbnail: nothing of it shows before it is opened.
            if (once) meta.put("viewOnce", true) else if (v.thumb.isNotEmpty()) meta.put("thumb", v.thumb)
            try {
                Usage.mediaOut(app.parley.android.ParleyApp.instance, v.file.length())
                engine.sendFile(chatId, "video", v.file.absolutePath, "video/mp4", meta.toString(), if (once) "" else caption, if (once) null else replyTo, if (once) null else v.poster, if (android.os.Build.VERSION.SDK_INT >= 30) "image/webp" else "image/jpeg")
                // A GIF made here is kept under Made by you, to send again from the GIF tab.
                if (gif) app.parley.android.ui.thread.GifShelf.addOwn(v.file, v.poster, v.width, v.height, v.durationS)
                v.file.delete()
                touched(chatId)
                true
            } catch (e: EngineException) {
                v.file.delete()
                false
            }
        }
    }

    /** Sends a document picked from the phone, up to 4 GB: sealed and sent in parts, carrying on if the network drops. */
    fun startDocument(context: android.content.Context, chatId: String, uri: android.net.Uri, replyTo: String?, named: String? = null) {
        val appContext = context.applicationContext
        scope.launch {
            val d = Documents.copy(appContext, uri, named)
            val ok = d != null && withContext(Dispatchers.IO) {
                val meta = org.json.JSONObject().put("name", d.name).put("size", d.size)
                try {
                    Usage.mediaOut(app.parley.android.ParleyApp.instance, d.file.length())
                    engine.sendFile(chatId, "document", d.file.absolutePath, d.mime, meta.toString(), "", replyTo, null, "")
                    true
                } catch (e: EngineException) {
                    false
                } finally {
                    d.file.delete()
                }
            }
            if (!ok) app.parley.android.ui.components.Toasts.show(t("thread.native.someNotSent"))
        }
    }

    /**
     * An audio file from the phone, sent as something to play in the chat (composer.tsx onAudioFile): kind voice, with how long
     * it runs and a wave of its own drawn from its size, as the website sends one.
     */
    private fun songOf(r: android.media.MediaMetadataRetriever, file: String, into: org.json.JSONObject) {
        val title = r.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_TITLE)?.trim().orEmpty()
        into.put("title", title.ifEmpty { file.substringBeforeLast('.').replace('_', ' ').trim() }.take(120).ifEmpty { return })
        r.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_ARTIST)?.trim()?.takeIf { it.isNotEmpty() }?.let { into.put("artist", it.take(120)) }
        val art = r.embeddedPicture?.let { android.graphics.BitmapFactory.decodeByteArray(it, 0, it.size) } ?: return
        val side = minOf(art.width, art.height)
        val small = android.graphics.Bitmap.createScaledBitmap(android.graphics.Bitmap.createBitmap(art, (art.width - side) / 2, (art.height - side) / 2, side, side), 480, 480, true)
        // As good as fits a message, which keeps its cover under 60,000 letters.
        val jpeg = listOf(86, 76, 66, 54, 40).firstNotNullOfOrNull { q -> java.io.ByteArrayOutputStream().also { small.compress(android.graphics.Bitmap.CompressFormat.JPEG, q, it) }.toByteArray().takeIf { it.size < 43_000 } }
        if (jpeg != null) into.put("art", "data:image/jpeg;base64," + android.util.Base64.encodeToString(jpeg, android.util.Base64.NO_WRAP))
    }

    fun startAudio(context: android.content.Context, chatId: String, uri: android.net.Uri, replyTo: String?) {
        val appContext = context.applicationContext
        scope.launch {
            val d = Documents.copy(appContext, uri)
            val ok = d != null && withContext(Dispatchers.IO) {
                try {
                    val song = org.json.JSONObject()
                    val seconds = runCatching {
                        val r = android.media.MediaMetadataRetriever()
                        try { r.setDataSource(d.file.absolutePath); runCatching { songOf(r, d.name, song) }; (r.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLongOrNull() ?: 0L) / 1000.0 } finally { r.release() }
                    }.getOrDefault(0.0)
                    var x = (d.size % 97) * 9301L + 49297L
                    val wave = org.json.JSONArray()
                    repeat(28) { x = (x * 9301L + 49297L) % 233280L; wave.put(0.2 + x / 233280.0 * 0.8) }
                    val meta = org.json.JSONObject().put("duration", Math.round(seconds)).put("wave", wave).apply { if (song.has("title")) put("song", song) }
                    Usage.mediaOut(app.parley.android.ParleyApp.instance, d.file.length())
                    engine.sendFile(chatId, "voice", d.file.absolutePath, d.mime.ifEmpty { "audio/mpeg" }, meta.toString(), "", replyTo, null, "")
                    true
                } catch (e: EngineException) {
                    false
                } finally {
                    d.file.delete()
                }
            }
            if (!ok) app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("errors.media.uploadFailed"))
        }
    }

    /** Makes a group with these people; its name is sealed on this phone. The new chat's id, or null when it couldn't be made. */
    suspend fun newGroup(name: String, description: String, memberIds: List<String>): String? = withContext(Dispatchers.IO) {
        try {
            engine.newGroup(name, description, memberIds)
        } catch (e: EngineException) {
            null
        }
    }

    /** This person's settings as the server keeps them, updated at once when they change one here. */
    val settings = MutableStateFlow(readSettings())

    /**
     * The server's copy of the settings, taken in without undoing what this device has just changed: a change still waiting
     * to go, or on its way, stays as picked (the server's echo of an earlier pick used to flip the app's colours back and
     * forth, each flip recolouring every screen). Nothing is set when nothing differs, so the screens aren't drawn again.
     */
    private fun adoptSettings(server: org.json.JSONObject) {
        synchronized(settingsLock) {
            settingsPending.keys().forEach { k -> server.put(k, settingsPending.get(k)) }
            settingsInflight.keys().forEach { k -> if (!settingsPending.has(k)) server.put(k, settingsInflight.get(k)) }
            // One the server has taken holds until this phone's copy of it changes: a copy from a moment before it landed came in just
            // after, and put the switch back.
            settingsLanded.entries.removeAll { (k, v) -> server.opt(k)?.toString() != v.second }
            settingsLanded.forEach { (k, v) -> if (!settingsPending.has(k) && !settingsInflight.has(k)) server.put(k, v.first) }
        }
        if (server.toString() != settings.value.toString()) settings.value = server
        ContactCards.refresh(server)
        // A ringtone of one's own chosen on another device: its sound is fetched now, so the next call rings with it.
        val ring = server.optString("ringtone")
        if (ring.startsWith("sound:") && ring != soundFetched) {
            soundFetched = ring
            scope.launch(kotlinx.coroutines.Dispatchers.IO) {
                val here = runCatching { org.json.JSONArray(engine.soundsList()) }.getOrNull()?.let { a -> (0 until a.length()).any { "sound:" + a.getJSONObject(it).optString("id") == ring && a.getJSONObject(it).optString("path").isNotEmpty() } } ?: false
                if (!here) runCatching { engine.soundsSync() }
            }
        }
    }
    private var soundFetched: String? = null

    private fun readSettings(): org.json.JSONObject = try { org.json.JSONObject(engine.settings()) } catch (e: Exception) { org.json.JSONObject() }

    init {
        // A name given someone (or taken away) shows at once, in the chat list and everywhere a person is drawn.
        scope.launch {
            var first = true
            ContactCards.cards.collect {
                if (first) { first = false; return@collect }
                forgetPeople()
                _chats.value = named(engine.chats())
            }
        }
    }

    /** The language the screens are drawn in; the root redraws when it changes. */
    val language = MutableStateFlow(Words.language)

    init {
        // Menus and labels in the account's language (Settings, Language), as the website shows them.
        scope.launch {
            settings.collect { s ->
                val lang = s.optString("language", "")
                if (lang.isNotEmpty() && lang != Words.language) {
                    Words.use(lang)
                    ParleyAppPrefs.saveLanguage(Words.language)
                    language.value = Words.language
                }
            }
        }
    }

    /** reminder-store.ts: the person's reminders this device has opened ({id, at, content}), the newest of a message standing for it. */
    val reminders = MutableStateFlow<List<org.json.JSONObject>>(emptyList())

    fun loadReminders() {
        scope.launch {
            val raw = try { engine.reminders() } catch (e: Exception) { "[]" }
            val arr = try { org.json.JSONArray(raw) } catch (e: Exception) { org.json.JSONArray() }
            loadCallbacks()
            reminders.value = (0 until arr.length()).mapNotNull { arr.optJSONObject(it) }.filter { it.optJSONObject("content")?.optInt("v") == 1 }
        }
    }

    /** call-reminders.tsx: the reminders to call someone back ({id, callId, userId, media, at}), soonest first. */
    val callbacks = MutableStateFlow<List<org.json.JSONObject>>(emptyList())

    fun loadCallbacks() {
        val arr = try { org.json.JSONArray(engine.single("callbacks")) } catch (e: Exception) { org.json.JSONArray() }
        callbacks.value = (0 until arr.length()).mapNotNull { arr.optJSONObject(it) }.sortedBy { it.optLong("at") }
    }

    /** One for each call: set again, it moves. It shows at once and is put back if it can't be kept. */
    fun remindCall(call: uniffi.parley_core.CallRow, at: Long, id: String?, set: () -> Unit) {
        val r = org.json.JSONObject().put("id", id?.ifEmpty { null } ?: java.util.UUID.randomUUID().toString()).put("callId", call.id).put("userId", call.userId).put("media", call.media).put("at", at)
        callbacks.update { l -> (l.filter { it.optString("callId") != call.id } + r).sortedBy { it.optLong("at") } }
        scope.launch { if (tried { engine.act(org.json.JSONObject().put("type", "remindCall").put("reminder", r).toString()) }) set() else loadCallbacks() }
    }

    fun unremindCall(id: String, gone: () -> Unit) {
        callbacks.update { l -> l.filter { it.optString("id") != id } }
        scope.launch { if (tried { engine.act(org.json.JSONObject().put("type", "unremindCall").put("id", id).toString()) }) gone() else loadCallbacks() }
    }

    /** The reminder set on one message, if any. */
    fun reminderOf(messageId: String): org.json.JSONObject? = reminders.value.lastOrNull { it.optJSONObject("content")?.optString("messageId") == messageId }

    /** reminders.tsx setReminder: null when set, or the failure's code ("chats.reminderLocked" when this device can't seal it yet). */
    suspend fun setReminder(id: String, at: Long, content: org.json.JSONObject): String? = try {
        engine.setReminder(id, at, content.toString())
        loadReminders()
        null
    } catch (e: EngineException) { e.code() } catch (e: Exception) { "failed" }

    fun unremind(id: String) {
        scope.launch {
            try { engine.act(org.json.JSONObject().put("type", "unremind").put("id", id).toString()) } catch (e: Exception) {}
            loadReminders()
        }
    }

    /**
     * Changes some settings: shown at once, then sent. Changes made in quick succession go together as one (the last value of
     * each wins), so flicking through colours or rings sends one change, not twenty. A change that can't reach the server yet
     * (no connection, the server busy) stays as chosen and is sent again until it lands; only one the server refuses is put
     * back, with the server's own reason.
     */
    fun changeSettings(patch: org.json.JSONObject) {
        val prior = settings.value
        // Picking what is already there changes nothing, and draws nothing again.
        if (patch.keys().asSequence().all { k -> prior.has(k) && prior.get(k).toString() == patch.get(k).toString() }) return
        val after = org.json.JSONObject(prior.toString())
        patch.keys().forEach { after.put(it, patch.get(it)) }
        settings.value = after
        synchronized(settingsLock) {
            patch.keys().forEach { k ->
                if (!settingsBefore.has(k)) settingsBefore.put(k, prior.opt(k) ?: org.json.JSONObject.NULL)
                settingsPending.put(k, patch.get(k))
            }
        }
        keepWaiting()
        settingsJob?.cancel()
        // Only the wait is started over by a newer change, never a change already on its way: cancelled there, it was forgotten, and
        // the next thing switched put the last one back (High contrast on, then Picture mode, and the contrast flipped).
        settingsJob = scope.launch { kotlinx.coroutines.delay(350); scope.launch { settingsTurn.withLock { flushSettings() } } }
    }

    /** The changes not on the server yet, kept on the phone: made without a connection, they still go after the app was closed. */
    private val waitingPrefs by lazy { app.parley.android.ParleyApp.instance.getSharedPreferences("settings-waiting", android.content.Context.MODE_PRIVATE) }
    private fun keepWaiting() = synchronized(settingsLock) {
        val all = org.json.JSONObject()
        settingsInflight.keys().forEach { all.put(it, settingsInflight.get(it)) }
        settingsPending.keys().forEach { all.put(it, settingsPending.get(it)) }
        val me = _me.value?.id.orEmpty()
        runCatching { waitingPrefs.edit().apply { if (all.length() == 0 || me.isEmpty()) clear() else putString("for", me).putString("patch", all.toString()) }.apply() }
        Unit
    }

    /** What an earlier run of the app couldn't send, sent now (only for the account that made it). */
    private fun resumeWaiting() {
        val me = _me.value?.id.orEmpty()
        val patch = runCatching { if (me.isNotEmpty() && waitingPrefs.getString("for", "") == me) org.json.JSONObject(waitingPrefs.getString("patch", "").orEmpty()) else null }.getOrNull() ?: return
        if (synchronized(settingsLock) { settingsPending.length() > 0 || settingsInflight.length() > 0 }) return
        changeSettings(patch)
    }

    /** Votes go one after another, so the last one made is the last one counted. */
    private val votes = kotlinx.coroutines.sync.Mutex()
    private val settingsLock = Any()
    /** One send at a time, in the order they were made. */
    private val settingsTurn = kotlinx.coroutines.sync.Mutex()
    private var settingsPending = org.json.JSONObject()
    private var settingsBefore = org.json.JSONObject()
    private var settingsInflight = org.json.JSONObject()
    private val settingsLanded = HashMap<String, Pair<Any, String?>>()
    private var settingsJob: kotlinx.coroutines.Job? = null

    private suspend fun flushSettings() {
        val (patch, before) = synchronized(settingsLock) {
            val p = settingsPending; val b = settingsBefore
            settingsPending = org.json.JSONObject(); settingsBefore = org.json.JSONObject()
            p.keys().forEach { k -> settingsInflight.put(k, p.get(k)) }
            p to b
        }
        val sent = org.json.JSONObject(patch.toString())
        try { sendSettings(patch, before) } finally {
            synchronized(settingsLock) {
                val copy = readSettings()
                sent.keys().forEach { k ->
                    if (settingsInflight.opt(k)?.toString() == sent.opt(k)?.toString()) settingsInflight.remove(k)
                    // (Refused, it has been put back already.)
                    val ours = sent.opt(k)?.toString()
                    if (settings.value.opt(k)?.toString() == ours && copy.opt(k)?.toString() != ours) settingsLanded[k] = sent.get(k) to copy.opt(k)?.toString() else settingsLanded.remove(k)
                }
                keepWaiting()
            }
        }
    }

    private suspend fun sendSettings(patch: org.json.JSONObject, before: org.json.JSONObject) {
        if (patch.length() == 0) return
        var wait = 1500L
        val whose = _me.value?.id
        while (_me.value?.id == whose && _signedIn.value) {
            val code = try { engine.setSettings(patch.toString()); null } catch (e: EngineException) { e.code() } catch (e: Exception) { "network" }
            if (code == null) return
            val passing = code == "network" || code == "engine.stopped" || code.startsWith("server.") || code == "session.moved"
            if (!passing) {
                // Refused: put back what this change replaced, unless a newer change of the same setting is on its way.
                val back = org.json.JSONObject(settings.value.toString())
                synchronized(settingsLock) { before.keys().forEach { k -> if (!settingsPending.has(k)) { val v = before.get(k); if (v == org.json.JSONObject.NULL) back.remove(k) else back.put(k, v) } } }
                settings.value = back
                val words = app.parley.android.data.t("errors.$code")
                app.parley.android.ui.components.Toasts.show(if (words != "errors.$code") words else app.parley.android.data.t("errors.network"))
                return
            }
            // For as long as it takes (it used to be given up after some minutes, still showing as changed), and not while out of sight.
            rest(wait)
            wait = (wait * 2).coerceAtMost(30_000L)
            // A newer change of the same keys takes over from this one.
            synchronized(settingsLock) { patch.keys().asSequence().toList().forEach { if (settingsPending.has(it)) patch.remove(it) } }
            if (patch.length() == 0) return
        }
    }

    suspend fun setProfile(name: String, about: String): Boolean = try { engine.setProfile(name, about); true } catch (e: EngineException) { false }

    /** Does something on the server, and says so when it couldn't be done: "Chat cleared" is said only of a chat that was. */
    suspend fun tried(what: suspend () -> Unit): Boolean = try { what(); true } catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (e: Exception) {
        app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("errors.network"))
        false
    }

    /** Blocks someone, or unblocks them: someone thought blocked who isn't is worse than not having tried. */
    suspend fun block(userId: String, on: Boolean): Boolean = tried { engine.block(userId, on) }

    suspend fun setPhoto(jpeg: ByteArray): Boolean = try { engine.setPhoto(jpeg, "image/jpeg"); _me.value = engine.me(); true } catch (e: EngineException) { false }

    /** The wide banner above the profile photo (3:1), or none with empty bytes. */
    suspend fun setBanner(jpeg: ByteArray): Boolean = try { engine.setBanner(jpeg, "image/jpeg"); _me.value = engine.me(); true } catch (e: EngineException) { false }

    /** Linking a device (device-link.tsx LINK_EVENT): the code was used, the new session exists, or the request closed. */
    val linkEvents = kotlinx.coroutines.flow.MutableSharedFlow<org.json.JSONObject>(extraBufferCapacity = 8)

    /** One of the plain account calls (devices, username, deleting the account), its answer as JSON. */
    suspend fun action(name: String, argsJson: String): org.json.JSONObject? = withContext(Dispatchers.IO) {
        try { org.json.JSONObject(engine.callAction(name, argsJson)) } catch (e: Exception) { null }
    }

    /** The same, for a function whose answer is a list rather than a result (meetPeople). Null when it couldn't be asked. */
    suspend fun actionList(name: String, argsJson: String): org.json.JSONArray? = withContext(Dispatchers.IO) {
        try { org.json.JSONArray(engine.callAction(name, argsJson)) } catch (e: Exception) { null }
    }

    /** What a screen needs to show anything at all: asked for until it comes, so one opened without a connection fills in by itself. */
    suspend fun load(name: String, argsJson: String = "[]"): org.json.JSONObject = untilHere { action(name, argsJson) }.also { if (it.optBoolean("ok")) answers[name + argsJson] = it }
    private val answers = java.util.concurrent.ConcurrentHashMap<String, org.json.JSONObject>()
    /** What [load] had last for the same question: shown at once as a page or a drawer opens again, and then put right. */
    fun had(name: String, argsJson: String = "[]"): org.json.JSONObject? = answers[name + argsJson]
    suspend fun loadList(name: String, argsJson: String = "[]"): org.json.JSONArray = untilHere { actionList(name, argsJson) }
    private suspend fun <T : Any> untilHere(ask: suspend () -> T?): T {
        var wait = 2_000L
        while (true) {
            ask()?.let { return it }
            rest(wait)
            wait = (wait * 3 / 2).coerceAtMost(20_000L)
        }
    }

    /** Votes in a poll (all the choices at once; none takes the vote back). */
    /** [failed]: it didn't go, for what was shown at once to be put back. */
    fun vote(messageId: String, choices: List<Int>, failed: () -> Unit = {}) {
        scope.launch {
            try { votes.withLock { engine.vote(messageId, choices.map { it.toUInt() }) } } catch (e: EngineException) {
                failed()
                app.parley.android.ui.components.Toasts.show(t("thread.native.voteFailed"))
            }
        }
    }

    /**
     * Shares (or books, with "\$at" in the meta) an update with its look in `meta` (font, ink, decor, mentions) and who it goes
     * to ("\$audience", "\$scope"). Null once it's gone; otherwise what went wrong, as the website's failure.
     */
    suspend fun postStatusMeta(kind: String, text: String, bg: String, meta: org.json.JSONObject): org.json.JSONObject? = try {
        engine.postStatus(kind, text, bg, ByteArray(0), "", meta.toString())
        null
    } catch (e: EngineException) {
        val code = (e as? EngineException.Failed)?.code ?: e.message.orEmpty()
        org.json.JSONObject().put("code", if (code == "network" || code.isBlank()) "network" else code)
    }

    /** Shares a text update. False when it couldn't go (no connection, or the server said no). */
    suspend fun postStatus(kind: String, text: String, bg: String): Boolean = try {
        engine.postStatus(kind, text, bg, ByteArray(0), "", "{}")
        true
    } catch (e: EngineException) {
        false
    }

    /** Shares a photo as an update, sized for a full screen. */
    suspend fun postPhotoStatus(p: Photos.Prepared, caption: String, share: org.json.JSONObject? = null): Boolean = withContext(Dispatchers.Default) {
        val meta = org.json.JSONObject().put("w", p.width).put("h", p.height).put("thumb", p.thumb)
        share?.keys()?.forEach { meta.put(it, share.get(it)) }
        if (caption.isNotEmpty()) meta.put("caption", caption)
        try {
            engine.postStatus("photo", "", "", p.bytes, p.mime, meta.toString())
            true
        } catch (e: EngineException) {
            false
        }
    }

    /** Shares a video update made in the video editor: already cut and made; `extra` is what goes with it (decor, who sees it). */
    suspend fun postEditedVideoStatus(v: Videos.Prepared, caption: String, extra: org.json.JSONObject): String? = withContext(Dispatchers.IO) {
        try {
            if (v.file.length() > 16L * 1024 * 1024) return@withContext t("errors.status.videoTooBig", "mb" to 16)
            val meta = org.json.JSONObject().put("w", v.width).put("h", v.height).put("duration", v.durationS).put("thumb", v.thumb)
            if (caption.isNotEmpty()) meta.put("caption", caption)
            extra.keys().forEach { meta.put(it, extra.get(it)) }
            engine.postVideoStatus(v.file.absolutePath, v.poster ?: ByteArray(0), if (android.os.Build.VERSION.SDK_INT >= 30) "image/webp" else "image/jpeg", meta.toString())
            null
        } catch (e: EngineException) {
            if (e.code() == "status.videoTooBig") t("errors.status.videoTooBig", "mb" to 16) else t("errors.status.cantShare")
        } finally {
            v.file.delete()
        }
    }

    /** Shares a video update: made smaller on the phone to fit (a minute, 16 MB), then sealed with its still frame. */
    suspend fun postVideoStatus(context: android.content.Context, uri: android.net.Uri, caption: String, share: org.json.JSONObject? = null): String? {
        val v = Videos.prepare(context, uri, Videos.STATUS_BITRATE) ?: return t("errors.media.videoUnreadable")
        return withContext(Dispatchers.IO) {
            try {
                if (v.file.length() > 16L * 1024 * 1024) return@withContext t("status.native.tooBig")
                val meta = org.json.JSONObject().put("w", v.width).put("h", v.height).put("duration", Math.round(v.durationS * 10) / 10.0).put("thumb", v.thumb)
                if (caption.isNotEmpty()) meta.put("caption", caption)
                share?.keys()?.forEach { meta.put(it, share.get(it)) }
                engine.postVideoStatus(v.file.absolutePath, v.poster ?: ByteArray(0), if (android.os.Build.VERSION.SDK_INT >= 30) "image/webp" else "image/jpeg", meta.toString())
                null
            } catch (e: EngineException) {
                if (e.code() == "status.videoTooBig") t("status.native.tooBig") else t("errors.status.cantShare")
            } finally {
                v.file.delete()
            }
        }
    }

    fun sendVoice(chatId: String, done: VoiceRecorder.Done, replyTo: String?, moment: Int? = null, once: Boolean = false): String? = try {
        val meta = org.json.JSONObject().put("duration", done.durationS)
        // One that opens once says nothing of itself before it is opened, its bars included.
        if (once) meta.put("viewOnce", true) else meta.put("wave", org.json.JSONArray(done.wave))
        if (moment != null) meta.put("replyAt", moment)
        Usage.mediaOut(app.parley.android.ParleyApp.instance, done.bytes.size.toLong())
        engine.sendMedia(chatId, "voice", done.bytes, "audio/mp4", meta.toString(), "", replyTo)
    } catch (e: EngineException) {
        null
    }

    /** A round video message: made square and small, then on its way. */
    fun sendNote(chatId: String, take: NoteTake, from: Float, to: Float, replyTo: String?, moment: Int?, once: Boolean) {
        scope.launch(Dispatchers.Main) {
            val v = take.finish(from, to) ?: return@launch
            val id = withContext(Dispatchers.IO) {
                val meta = org.json.JSONObject().put("duration", v.durationS).put("w", v.width).put("h", v.height).put("videoNote", true)
                if (once) meta.put("viewOnce", true) else if (v.thumb.isNotEmpty()) meta.put("thumb", v.thumb)
                if (moment != null) meta.put("replyAt", moment)
                try {
                    Usage.mediaOut(app.parley.android.ParleyApp.instance, v.file.length())
                    engine.sendFile(chatId, "video", v.file.absolutePath, "video/mp4", meta.toString(), "", replyTo, if (once) null else v.poster, if (android.os.Build.VERSION.SDK_INT >= 30) "image/webp" else "image/jpeg")
                } catch (e: EngineException) { null } finally { v.file.delete() }
            }
            withContext(Dispatchers.Main) {
                if (id == null) app.parley.android.ui.components.Toasts.show(t("errors.media.uploadFailed"))
            }
        }
    }

    fun react(messageId: String, emoji: String) = engine.react(messageId, emoji)
    fun read(chatId: String) {
        engine.markRead(chatId)
        app.parley.android.push.ChatAlert.clear(app.parley.android.ParleyApp.instance, chatId)
    }
    fun typing(chatId: String, on: Boolean) = engine.typing(chatId, if (on) "typing" else null)
    /** Gone from the screen in the same moment: held up in its menu it goes from there, and the engine's part is off the main thread. */
    fun delete(messageId: String, everyone: Boolean) {
        app.parley.android.ui.components.Menus.vanish(messageId)
        scope.launch { engine.deleteMessage(messageId, everyone) }
    }
    fun star(messageId: String, value: Boolean) = engine.star(messageId, value)
    fun retry(messageId: String) = engine.retry(messageId)
    suspend fun findPeople(q: String): List<Person> = engine.findPeople(q)
    suspend fun openDirect(userId: String): String? = try { engine.openDirect(userId) } catch (e: EngineException) { null }
    suspend fun handleTaken(h: String) = withContext(Dispatchers.IO) { engine.handleTaken(h) }
    suspend fun refresh() = engine.refresh()
    // A person as the engine knows them, kept for a moment: a screen asks on every redraw (a colour change redraws the whole
    // chat at once, and each ask crossed into the engine). Anything that can change a name or picture lets them all go.
    private val people = HashMap<String, Pair<Long, Person?>>()
    fun person(id: String): Person? {
        val now = android.os.SystemClock.uptimeMillis()
        synchronized(people) { people[id]?.takeIf { now - it.first < 2_000 }?.let { return it.second } }
        val p = engine.person(id)?.let { named(it) }
        synchronized(people) { people[id] = now to p }
        return p
    }

    /** Their own name on their profile, where the person gave them one of their own (ContactCards). */
    fun profileName(id: String): String? = if (ContactCards.nickname(id) != null) engine.person(id)?.name else null

    /** Someone the person named themselves shows by that name (lib/contact-cards.ts withCards). */
    private fun named(p: uniffi.parley_core.Person): uniffi.parley_core.Person = ContactCards.cards.value[p.id]?.let { p.copy(name = it.nickname.ifEmpty { p.name }, photo = it.photo.ifEmpty { p.photo }) } ?: p
    private fun named(rows: List<ChatRow>): List<ChatRow> {
        val cards = ContactCards.cards.value
        if (cards.isEmpty()) return rows
        return rows.map { r -> if (r.kind == "direct") r.otherId?.let { cards[it] }?.let { r.copy(name = it.nickname.ifEmpty { r.name }, photo = it.photo.ifEmpty { r.photo }) } ?: r else r }
    }
    private fun forgetPeople() = synchronized(people) { people.clear() }
    fun chat(id: String): ChatRow? = _chats.value.firstOrNull { it.id == id } ?: engine.chat(id)

    // ----- Pictures: opened by the engine, decoded once, kept in memory -----

    // Sized to the phone: a sixteenth of its memory, between 48 and 160 MB (a bitmap's pixels live outside the app's Java
    // heap). At a flat 48 MB only seven or eight photos fitted, so scrolling back through a chat of photos decoded them again.
    private val pictures = object : LruCache<String, Bitmap>(pictureBudget()) {
        override fun sizeOf(key: String, value: Bitmap) = value.allocationByteCount
    }
    private fun pictureBudget(): Int {
        val total = try {
            val am = app.parley.android.ParleyApp.instance.getSystemService(android.app.ActivityManager::class.java)
            android.app.ActivityManager.MemoryInfo().also { am.getMemoryInfo(it) }.totalMem
        } catch (e: Exception) { 0L }
        return (total / 16).coerceIn(48L * 1024 * 1024, 160L * 1024 * 1024).toInt()
    }
    // Pictures being fetched and decoded, by address: a second ask for one already on its way (the same photo in a bubble and
    // its reply quote, a face in two rows) waits for it instead of fetching and decoding it again.
    private val picturesComing = java.util.concurrent.ConcurrentHashMap<String, kotlinx.coroutines.Deferred<Bitmap?>>()
    private val pictureLock = Mutex()

    fun cachedPicture(src: String): Bitmap? = pictures.get(src)
    /** A picture just picked, kept under a name of its own: it is shown at once, while it is made ready and sent. */
    fun showPicked(b: Bitmap): String { val src = "picked:" + java.util.UUID.randomUUID(); wholePictures += src; pictures.put(src, b); return src }
    /** What was picked is now the server's [src]: the same picture, with nothing to fetch. */
    fun pickedIs(picked: String, src: String) { val b = pictures.get(picked) ?: return; if (src.isNotEmpty()) { wholePictures += src; pictures.put(src, b) } }
    /** Taken off this phone (Manage storage): not kept in memory either. */
    fun forgetPicture(src: String) { pictures.remove(src); wholePictures -= src }

    // ----- GIFs (Parley's GIPHY proxy, /api/gifs; nothing is asked of GIPHY by the phone) -----

    class Gif(val id: String, val title: String, val w: Int, val h: Int, val preview: String, val still: String, val src: String, val type: String, /** A fuller preview, for a tile that has settled ("" where there is none). */ val sharp: String = "")

    /** A page of GIFs: trending when `query` is blank, else a search. Null when this server has no GIF search or can't reach it. */
    suspend fun gifPage(query: String, offset: Int): Pair<List<Gif>, Int?>? = withContext(Dispatchers.IO) {
        val q = org.json.JSONObject().put("list", if (query.isBlank()) "trending" else "search").put("offset", offset)
        if (query.isNotBlank()) q.put("q", query.trim())
        val text = try { engine.gifs(q.toString()) } catch (e: EngineException) { return@withContext null }
        if (text.isBlank()) return@withContext null
        val o = try { org.json.JSONObject(text) } catch (e: org.json.JSONException) { return@withContext null }
        if (o.has("configured") && !o.optBoolean("configured")) return@withContext null
        val arr = o.optJSONArray("gifs") ?: org.json.JSONArray()
        val list = (0 until arr.length()).mapNotNull { k ->
            val g = arr.optJSONObject(k) ?: return@mapNotNull null
            val send = g.optJSONObject("send") ?: return@mapNotNull null
            Gif(g.optString("id"), g.optString("title"), g.optInt("w"), g.optInt("h"), g.optString("preview"), g.optString("still"), send.optString("src"), send.optString("type"))
        }
        list to (if (o.isNull("next")) null else o.optInt("next"))
    }

    private val gifFiles = object : LruCache<String, ByteArray>(24 * 1024 * 1024) {
        override fun sizeOf(key: String, value: ByteArray) = value.size
    }

    private var gifWrites = 0
    /** No more than 60 MB of them, and none older than a week. */
    private fun trimGifs(dir: java.io.File) {
        val old = System.currentTimeMillis() - 7L * 86_400_000
        var left = 60L * 1024 * 1024
        dir.listFiles().orEmpty().sortedByDescending { it.lastModified() }.forEach { f -> left -= f.length(); if (left < 0 || f.lastModified() < old) f.delete() }
    }

    /** A GIF tile's or still's bytes, kept a while. */
    suspend fun gifBytes(path: String): ByteArray? = gifFiles.get(path) ?: withContext(Dispatchers.IO) {
        // On the phone too, a week: seen once, a GIF isn't fetched again.
        val file = java.io.File(app.parley.android.ParleyApp.instance.cacheDir, "gifs/" + java.security.MessageDigest.getInstance("SHA-256").digest(path.toByteArray()).joinToString("") { "%02x".format(it) }.take(40))
        val had = runCatching { file.takeIf { it.length() > 0 }?.readBytes() }.getOrNull()
        if (had != null) { gifFiles.put(path, had); return@withContext had }
        try {
            engine.gifFile(path).also { b ->
                gifFiles.put(path, b)
                runCatching {
                    val dir = file.parentFile!!.apply { mkdirs() }
                    java.io.File(dir, file.name + ".part").let { it.writeBytes(b); it.renameTo(file) }
                    if (gifWrites++ % 24 == 0) trimGifs(dir)
                }
            }
        } catch (e: EngineException) { null }
    }

    /** Sends a GIF as the website does: its file fetched through Parley, sealed and uploaded, marked gif inside the message. */
    suspend fun sendGif(chatId: String, gif: Gif, replyTo: String?): Boolean = withContext(Dispatchers.IO) {
        val bytes = try { engine.gifFile(gif.src) } catch (e: EngineException) { return@withContext false }
        val kind = if (gif.type.startsWith("video/")) "video" else "image"
        val meta = org.json.JSONObject().put("w", gif.w).put("h", gif.h).put("gif", true)
        try { engine.sendMedia(chatId, kind, bytes, gif.type, meta.toString(), "", replyTo) } catch (e: EngineException) { return@withContext false }
        Usage.mediaOut(app.parley.android.ParleyApp.instance, bytes.size.toLong())
        touched(chatId)
        true
    }

    /** Pictures kept at their full size, so no request for a bigger one need decode them again. */
    private val wholePictures = java.util.Collections.newSetFromMap(java.util.concurrent.ConcurrentHashMap<String, Boolean>())

    suspend fun picture(src: String, maxSide: Int = 1600): Bitmap? {
        // One kept for a small place (an avatar, a tile) isn't stretched over a big one: that size is decoded again.
        pictures.get(src)?.let { if (maxOf(it.width, it.height) >= maxSide || src in wholePictures) return it }
        val key = "$src|$maxSide"
        val coming = picturesComing[key] ?: scope.async(Dispatchers.IO, start = kotlinx.coroutines.CoroutineStart.LAZY) { loadPicture(src, maxSide) }.let { mine ->
            picturesComing.putIfAbsent(key, mine) ?: mine.also { it.invokeOnCompletion { picturesComing.remove(key, mine) } }
        }
        return try { coming.await() } catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (e: Exception) { null }
    }

    /** Files that came back to the server from someone's device after it had let them go, and how many times. */
    private val filesBack = MutableStateFlow<Map<String, Int>>(emptyMap())

    /**
     * What [get] fetches of [src]. A file the server has let go (nobody opened it for a month) is asked for in its chat by the engine,
     * and got once somebody's device has sent it back: waited for here, for as long as whoever wants it does.
     */
    suspend fun <T> comingBack(src: String, onWait: () -> Unit = {}, get: suspend () -> T): T {
        val id = src.substringAfterLast('/')
        while (true) {
            val seen = filesBack.value[id] ?: 0
            try { return get() } catch (e: EngineException) {
                if (e.code() != "media.gone") throw e
                onWait()
                filesBack.first { (it[id] ?: 0) > seen }
            }
        }
    }

    /** A file saved where it is opened from. False when it can't be had; one gone from the server is waited for some minutes, and says so. */
    suspend fun saveFile(src: String, path: String): Boolean = try {
        kotlinx.coroutines.withTimeoutOrNull(5 * 60_000L) {
            comingBack(src, { app.parley.android.ui.components.Toasts.show(t("media.fromChat")) }) { engine.saveMedia(src, path) }
            true
        } ?: false
    } catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (e: Exception) { false }

    private suspend fun loadPicture(src: String, maxSide: Int): Bitmap? {
        pictures.get(src)?.let { if (maxOf(it.width, it.height) >= maxSide || src in wholePictures) return it }
        val bytes = try { comingBack(src) { engine.media(src) } } catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (e: Exception) { return null }
        Usage.mediaIn(app.parley.android.ParleyApp.instance, bytes.size.toLong())
        val bmp = decodeAt(bytes, maxSide, src) ?: return null
        pictureLock.withLock { val kept = pictures.get(src); if (kept == null || maxOf(kept.width, kept.height) < maxOf(bmp.width, bmp.height)) pictures.put(src, bmp) }
        return bmp
    }

    /** Decoded straight to the size it is shown at (not the next power of two above it), so it takes no more memory than it needs. */
    private fun decodeAt(bytes: ByteArray, maxSide: Int, src: String): Bitmap? {
        if (android.os.Build.VERSION.SDK_INT >= 28) {
            try {
                var whole = false
                val bmp = android.graphics.ImageDecoder.decodeBitmap(android.graphics.ImageDecoder.createSource(java.nio.ByteBuffer.wrap(bytes))) { d, info, _ ->
                    val w = info.size.width
                    val h = info.size.height
                    val scale = minOf(1f, maxSide.toFloat() / maxOf(w, h, 1))
                    whole = scale >= 1f
                    if (!whole) d.setTargetSize(maxOf(1, (w * scale).toInt()), maxOf(1, (h * scale).toInt()))
                    // Drawn into other pictures (wallpapers, stickers in the photo editor), so kept in ordinary memory.
                    d.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
                }
                if (whole) wholePictures += src
                return bmp
            } catch (e: Exception) {
                // An image ImageDecoder won't take: the older decoder below tries it.
            }
        }
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
        var sample = 1
        while (bounds.outWidth / (sample * 2) >= maxSide || bounds.outHeight / (sample * 2) >= maxSide) sample *= 2
        val bmp = BitmapFactory.decodeByteArray(bytes, 0, bytes.size, BitmapFactory.Options().apply { inSampleSize = sample }) ?: return null
        if (sample == 1) wholePictures += src
        return bmp
    }
}

fun EngineException.code(): String = when (this) {
    is EngineException.Failed -> this.code
}
