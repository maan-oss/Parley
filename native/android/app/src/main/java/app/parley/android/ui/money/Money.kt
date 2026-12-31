package app.parley.android.ui.money

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import app.parley.android.ParleyApp
import app.parley.android.data.Ledger
import app.parley.android.data.LedgerLine
import app.parley.android.data.t
import app.parley.android.ui.components.Toasts
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import uniffi.parley_core.MessageRow

/** Someone money is between: a person on Parley, or a name this person wrote down for themselves. */
class Payer(val id: String, val name: String, val hue: Int, val photo: String, val outside: Boolean = false) {
    val first: String get() = name.trim().substringBefore(' ')
}

/** What there is between this person and one other in one currency. `net` above zero: they owe this person. The log is newest first. */
class Balance(val id: String, val cur: String, val net: Long, val back: Long, val at: Long, val lines: List<LedgerLine>)

/** Everything this phone knows of who owes who (components/parley/money-data.ts). */
class Book(val ledger: Ledger, val mine: List<Balance>, private val names: Map<String, String>, val rows: Map<String, MessageRow>) {
    fun person(id: String): Payer {
        val repo = ParleyApp.instance.repo
        if (Ledger.outside(id)) return Payer(id, names[id] ?: "?", id.fold(7) { n, ch -> (n * 31 + ch.code) % 360 }, "", true)
        val u = if (id == repo.me.value?.id) repo.me.value else repo.person(id)
        return Payer(id, u?.name ?: "?", u?.hue ?: 0, u?.photo.orEmpty())
    }

    /** What is left of the bills split in one group, between this person and each of the others. */
    fun inGroup(chatId: String): List<Balance> {
        val me = ParleyApp.instance.repo.me.value?.id ?: return emptyList()
        val net = LinkedHashMap<Pair<String, String>, Long>()
        for ((bill, shares) in ledger.shares) {
            val m = rows[bill]?.takeIf { it.chatId == chatId } ?: continue
            val cur = JSONObject(m.metaJson).optJSONObject("bill")?.optString("cur") ?: continue
            for (s in shares) if (s.left > 0) { if (s.to == me) net.merge(s.from to cur, s.left, Long::plus) else if (s.from == me) net.merge(s.to to cur, -s.left, Long::plus) }
        }
        return net.map { (k, n) -> Balance(k.first, k.second, n, 0, 0, mine.firstOrNull { it.id == k.first && it.cur == k.second }?.lines.orEmpty()) }.sortedByDescending { kotlin.math.abs(it.net) }
    }

    companion object {
        val EMPTY = Book(Ledger.EMPTY, emptyList(), emptyMap(), emptyMap())
        /** The last one read, so a page opens with it there. */
        @Volatile var last: Book = EMPTY

        /** `locked`: with the locked chats' entries, for a card in a chat; the page leaves them out unless it is one's own. */
        fun read(only: String? = null, locked: Boolean = false): Book {
            val repo = ParleyApp.instance.repo
            val me = repo.me.value?.id ?: return EMPTY
            // Nothing from a blocked person, or from a stranger or a group not said yes to yet.
            val chats = repo.chats.value.filter { !(it.kind == "direct" && it.blocked) && it.screen.isEmpty() && it.kind != "announcement" }.associateBy { it.id }
            var rows = runCatching { repo.engine.moneyIn(null) }.getOrDefault(emptyList())
            val shut = if (locked) chats.values.filter { it.locked } else listOfNotNull(only?.let { chats[it] }?.takeIf { it.locked })
            for (c in shut) rows = rows + runCatching { repo.engine.moneyIn(c.id) }.getOrDefault(emptyList())
            val names = HashMap<String, String>()
            val items = rows.sortedBy { it.createdAt }.mapNotNull { m ->
                val c = chats[m.chatId] ?: return@mapNotNull null
                val members = (c.memberIds + me).toSet()
                if (members.size == 1) runCatching { val o = JSONObject(m.metaJson); (o.optJSONObject("bill") ?: o.optJSONObject("paid"))?.optJSONObject("names")?.let { n -> n.keys().forEach { k -> names[k] = n.optString(k) } } }
                Ledger.read(m, members, c.kind != "direct")
            }
            val l = Ledger.of(items)
            val mine = l.pairs.filter { it.a == me || it.b == me }.map { p ->
                val way = if (p.a == me) 1L else -1L
                Balance(if (p.a == me) p.b else p.a, p.cur, p.net * way, p.back, p.at, p.lines.map { LedgerLine(it.id, it.chatId, it.at, it.by, it.paid, it.what, it.total, it.cents * way, it.after * way) }.reversed())
            }.filter { Ledger.outside(it.id) || repo.person(it.id) != null }.sortedWith(compareByDescending<Balance> { kotlin.math.abs(it.net) }.thenByDescending { it.at })
            return Book(l, mine, names, rows.associateBy { it.id }).also { if (only == null && !locked) last = it }
        }

        fun forget() { last = EMPTY }

        /** Puts an entry where it goes: the chat it is about, the one with that person, or this person's own for someone not on Parley. */
        fun log(to: String, chatId: String?, body: String, meta: JSONObject, then: () -> Unit = {}) {
            val repo = ParleyApp.instance.repo
            repo.scope.launch {
                val sent = runCatching {
                    val chat = chatId ?: repo.openDirect(if (Ledger.outside(to)) repo.me.value!!.id else to)!!
                    repo.engine.sendKind(chat, "text", body, meta.toString(), null)
                }.isSuccess
                withContext(Dispatchers.Main) { if (sent) then() else Toasts.show(t("errors.network")) }
            }
        }

        /** An entry gone: its message is deleted while it still can be, and after that another one says it no longer counts. */
        fun takeBack(m: MessageRow, other: String) {
            if (System.currentTimeMillis() - m.createdAt < 60L * 60 * 60_000) ParleyApp.instance.repo.delete(m.id, true)
            else log(other, m.chatId, t("chats.money.takenWhat", "what" to m.body), JSONObject().put("moneyOff", m.id))
        }
    }
}

/** For a chat's cards: who has paid what, through every chat, read again when a message about money comes or goes. */
internal val LocalBook = compositionLocalOf { Book.EMPTY }

@Composable
internal fun rememberBook(messages: List<MessageRow>): Book {
    val key = remember(messages) { messages.filter(Ledger::isMoney).map { it.id to it.deleted } }
    var book by remember { mutableStateOf(Book.EMPTY) }
    if (key.isNotEmpty()) LaunchedEffect(key) { book = withContext(Dispatchers.IO) { Book.read(locked = true) } }
    return book
}
