package app.parley.android.data

import app.parley.android.ParleyApp
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import org.json.JSONObject

/**
 * lib/contact-cards.ts: what the person keeps about the people they know (Edit contact): their own name for someone, a number,
 * an email, a home address, a note and a photo. Only their own devices read it: the whole set is sealed under the account's key by the
 * engine before it leaves (settings.contactsCipher), so the server, and anyone who reaches it, sees nothing of it. A card never
 * changes who someone is on Parley: their own name stays on their profile.
 */
object ContactCards {
    data class Card(val nickname: String = "", val phone: String = "", val email: String = "", val address: String = "", val note: String = "", val at: Long = 0, val photo: String = "", val k: String = "", val t: String = "") {
        val empty: Boolean get() = nickname.isEmpty() && phone.isEmpty() && email.isEmpty() && address.isEmpty() && note.isEmpty() && photo.isEmpty()
    }

    const val NICKNAME_MAX = 40
    const val PHONE_MAX = 32
    const val EMAIL_MAX = 120
    const val ADDRESS_MAX = 240
    const val NOTE_MAX = 500
    private const val MAX_CARDS = 2000
    private val PHONE = Regex("^[+0-9 ()\\-.]{3,32}$")
    private val EMAIL = Regex("^[^\\s@]{1,64}@[^\\s@]{1,100}\\.[^\\s@]{2,24}$")
    private val PHOTO = Regex("^/media/[A-Za-z0-9_-]{8,64}$")
    private val ID = Regex("^[A-Za-z0-9_-]{1,64}$")

    /** Someone kept who isn't on Parley (yet): the card has an id of its own, and no account behind it. Older apps carry it along unseen. */
    private const val OUTSIDE = "c-"
    fun outside(id: String) = id.startsWith(OUTSIDE)
    fun newOutside() = OUTSIDE + java.util.UUID.randomUUID().toString().take(18)

    fun phoneOk(v: String) = v.isBlank() || PHONE.matches(v.trim())
    fun emailOk(v: String) = v.isBlank() || EMAIL.matches(v.trim())

    /** The cards by user id, opened; empty until read (and while this phone hasn't the account's key yet). */
    val cards = MutableStateFlow<Map<String, Card>>(emptyMap())
    private var readCipher: String? = null
    /** Saved here and not yet come back from the server: until it has, an older copy arriving is not taken over it. */
    private var waiting: String? = null
    private var waitUntil = 0L
    /** The set kept is there but couldn't be opened yet: saving over it would lose it. */
    private var shut = false

    private fun clean(v: String, max: Int, lines: Boolean = false): String {
        val noControl = if (lines) v.replace(Regex("[\\u0000-\\u0009\\u000B-\\u001F\\u007F]"), "") else v.replace(Regex("[\\u0000-\\u001F\\u007F]"), " ")
        return noControl.replace(Regex("[\\u202A-\\u202E\\u2066-\\u2069]"), "").trim().take(max)
    }

    /** A card as it is kept (cleanCard): each field checked, a number or an email that doesn't look like one left out. */
    fun clean(c: Card): Card = Card(
        clean(c.nickname, NICKNAME_MAX),
        clean(c.phone, PHONE_MAX).takeIf { PHONE.matches(it) }.orEmpty(),
        clean(c.email, EMAIL_MAX).takeIf { EMAIL.matches(it) }?.lowercase().orEmpty(),
        clean(c.address, ADDRESS_MAX, lines = true),
        clean(c.note, NOTE_MAX, lines = true),
        c.at,
        c.photo.takeIf { PHOTO.matches(it) }.orEmpty(),
        c.k.take(100),
        c.t.takeIf { it.startsWith("image/") }?.take(40).orEmpty(),
    )

    private fun fromJson(o: JSONObject): Map<String, Card> {
        val out = LinkedHashMap<String, Card>()
        for (id in o.keys()) {
            if (!ID.matches(id)) continue
            val j = o.optJSONObject(id) ?: continue
            val c = clean(Card(j.optString("nickname"), j.optString("phone"), j.optString("email"), j.optString("address"), j.optString("note"), j.optLong("at"), j.optString("photo"), j.optString("k"), j.optString("t")))
            if (!c.empty) out[id] = c
        }
        return out
    }

    private fun toJson(m: Map<String, Card>): JSONObject {
        val o = JSONObject()
        m.entries.sortedByDescending { it.value.at }.take(MAX_CARDS).forEach { (id, c) ->
            val j = JSONObject()
            if (c.nickname.isNotEmpty()) j.put("nickname", c.nickname)
            if (c.phone.isNotEmpty()) j.put("phone", c.phone)
            if (c.email.isNotEmpty()) j.put("email", c.email)
            if (c.address.isNotEmpty()) j.put("address", c.address)
            if (c.note.isNotEmpty()) j.put("note", c.note)
            if (c.photo.isNotEmpty()) { j.put("photo", c.photo); if (c.k.isNotEmpty()) j.put("k", c.k).put("t", c.t) }
            if (c.at > 0) j.put("at", c.at)
            o.put(id, j)
        }
        return o
    }

    /** Opens the sealed set again when the account's copy of it changed (another device saved it, or this one). */
    fun refresh(settings: JSONObject) {
        val cipher = settings.optString("contactsCipher")
        if (cipher == waiting) waiting = null
        if (cipher == readCipher) return
        if (waiting != null && System.currentTimeMillis() < waitUntil) return
        readCipher = cipher
        if (cipher.isEmpty()) { cards.value = emptyMap(); return }
        val repo = ParleyApp.instance.repo
        repo.scope.launch {
            val opened = runCatching { JSONObject(kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.contactCards() }) }.getOrNull() ?: return@launch
            if (readCipher == cipher) {
                shut = opened.length() == 0
                // Not opened: asked again the next time the account's settings come.
                if (shut) readCipher = null else cards.value = fromJson(opened)
            }
        }
    }

    /** Saves one person's card (an empty one takes it away): sealed here, then kept with the settings. */
    suspend fun save(userId: String, card: Card): Boolean {
        val repo = ParleyApp.instance.repo
        if (shut) {
            val opened = runCatching { JSONObject(kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.contactCards() }) }.getOrNull()
            if (opened == null || opened.length() == 0) return false
            cards.value = fromJson(opened)
            shut = false
        }
        val c = clean(card.copy(at = System.currentTimeMillis()))
        val next = cards.value.toMutableMap()
        if (c.empty) next.remove(userId) else next[userId] = c
        val json = toJson(next).toString()
        val cipher = try { kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.sealContactCards(json) } } catch (e: Exception) { android.util.Log.w("ContactCards", "seal failed: $e"); return false }
        cards.value = next
        readCipher = cipher
        waiting = cipher
        waitUntil = System.currentTimeMillis() + 60_000
        repo.changeSettings(JSONObject().put("contactsCipher", cipher))
        return true
    }

    /** The photo the person chose for someone, if any: shown in place of their own, to the person alone. */
    fun photo(userId: String?): String? = userId?.let { cards.value[it]?.photo?.takeIf { p -> p.isNotEmpty() } }

    /** The name the person gave someone, if any. */
    fun nickname(userId: String?): String? = userId?.let { cards.value[it]?.nickname?.takeIf { n -> n.isNotEmpty() } }
}
