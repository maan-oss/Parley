package app.parley.android.data

import org.json.JSONObject
import uniffi.parley_core.MessageRow
import kotlin.math.abs
import kotlin.math.sign

// Who owes who, worked out on this phone from the bills and payments people sent each other (meta.bill, meta.billPaid, meta.paid).
// lib/ledger.ts is the website's and says how it goes; e2e/ledger-cases.json holds both to the same answers.

class MoneyBill(val what: String, val cents: Long, val cur: String, val ids: List<String>, val shares: List<Long>, val pay: String = "")
class MoneyIn(
    val id: String, val chatId: String, val at: Long, val by: String, val bill: MoneyBill? = null,
    /** A share of a bill said to be paid in full: the bill, and whose. */
    val mark: Pair<String, String>? = null,
    val paid: MoneyPaid? = null,
    /** An entry taken back by whoever made it. */
    val off: String? = null,
)
class MoneyPaid(val from: String, val to: String, val cents: Long, val cur: String)
class MoneyShare(val bill: String, val from: String, val to: String, val cents: Long, var left: Long)

/** One line of the log between two people: what it changed, and where that left them. Above zero, `b` owes `a`. */
class LedgerLine(val id: String, val chatId: String, val at: Long, val by: String, val paid: Boolean, val what: String, val total: Long, val cents: Long, val after: Long)
class LedgerPair(val a: String, val b: String, val cur: String) {
    var net = 0L; internal set
    /** Paid back since they were last even: how far round the ring goes. */
    var back = 0L; internal set
    var at = 0L; internal set
    val lines = ArrayList<LedgerLine>()
    internal val open = ArrayList<MoneyShare>()
}
class Ledger(val pairs: List<LedgerPair>, val shares: Map<String, List<MoneyShare>>, val gone: Set<String>) {
    companion object {
        val EMPTY = Ledger(emptyList(), emptyMap(), emptySet())

        fun of(items: List<MoneyIn>): Ledger {
            val by = items.associateBy { it.id }
            val gone = items.filter { it.off != null && by[it.off]?.by == it.by }.mapTo(HashSet()) { it.off!! }
            val bills = items.filter { it.bill != null && it.id !in gone }.associateBy { it.id }
            // A mark can't come before its bill, whatever two phones' clocks say.
            fun at(x: MoneyIn) = if (x.mark != null) maxOf(x.at, (bills[x.mark.first]?.at ?: 0L) + 1) else x.at
            val pairs = LinkedHashMap<String, LedgerPair>()
            val shares = LinkedHashMap<String, List<MoneyShare>>()
            fun pair(x: String, y: String, cur: String): LedgerPair { val (a, b) = if (x < y) x to y else y to x; return pairs.getOrPut("$a $b $cur") { LedgerPair(a, b, cur) } }
            fun move(x: MoneyIn, from: String, to: String, cur: String, cents: Long, paid: Boolean, what: String, total: Long) {
                val p = pair(from, to, cur)
                val was = p.net
                val change = if (p.a == to) cents else -cents
                p.net += change
                if (p.net == 0L || p.net.sign != was.sign) p.back = 0 else if (paid && abs(p.net) < abs(was)) p.back += abs(cents)
                p.at = x.at
                p.lines += LedgerLine(x.id, x.chatId, x.at, x.by, paid, what, total, change, p.net)
                if (p.net == 0L) { p.open.forEach { it.left = 0 }; p.open.clear() }
            }
            for (x in items.filter { it.id !in gone && it.off == null }.sortedWith(compareBy<MoneyIn> { at(it) }.thenBy { it.id })) {
                val bill = x.bill; val mark = x.mark; val paid = x.paid
                if (bill != null) {
                    val mine = ArrayList<MoneyShare>()
                    shares[x.id] = mine
                    for (k in 1 until bill.ids.size) {
                        val part = bill.shares[k]
                        if (part <= 0) continue
                        val s = MoneyShare(x.id, bill.ids[k], bill.ids[0], part, part)
                        mine += s
                        pair(s.from, s.to, bill.cur).open += s
                        move(x, s.from, s.to, bill.cur, part, false, bill.what, bill.cents)
                    }
                } else if (mark != null) {
                    val of = bills[mark.first] ?: continue
                    val s = shares[mark.first]?.firstOrNull { it.from == mark.second } ?: continue
                    if (s.left <= 0 || x.by != s.from && x.by != s.to && x.by != of.by) continue
                    val left = s.left
                    s.left = 0
                    move(x, s.from, s.to, of.bill!!.cur, -left, true, of.bill.what, left)
                } else if (paid != null) {
                    var rest = paid.cents
                    for (s in pair(paid.from, paid.to, paid.cur).open) {
                        if (s.from != paid.from || s.left <= 0) continue
                        val n = minOf(rest, s.left)
                        s.left -= n; rest -= n
                        if (rest == 0L) break
                    }
                    move(x, paid.from, paid.to, paid.cur, -paid.cents, true, "", paid.cents)
                }
            }
            return Ledger(pairs.values.filter { it.lines.isNotEmpty() }, shares, gone)
        }

        /** Someone who isn't on Parley, in the notes a person keeps for themselves. */
        fun outside(id: String) = OUTSIDE.matches(id)
        private val OUTSIDE = Regex("^x:[A-Za-z0-9-]{8,40}$")
        private val CUR = Regex("[A-Z]{3}")

        fun isMoney(m: MessageRow) = m.kind == "text" && KEYS.any { "\"$it\":" in m.metaJson }
        private val KEYS = listOf("bill", "billPaid", "paid", "moneyOff")

        /**
         * What a message says about money, if it is one that may say it: a chat's own people only (anyone in a group), by one of those
         * it is between. People who aren't on Parley are only in one's own chat.
         */
        fun read(m: MessageRow, members: Collection<String>, group: Boolean): MoneyIn? {
            if (m.deleted || !isMoney(m)) return null
            val meta = runCatching { JSONObject(m.metaJson) }.getOrNull() ?: return null
            val own = members.size == 1
            fun may(id: String) = id.isNotEmpty() && if (outside(id)) own else group || id in members
            (meta.opt("moneyOff") as? String)?.let { return MoneyIn(m.id, m.chatId, m.createdAt, m.senderId, off = it) }
            meta.optJSONObject("bill")?.let { b ->
                val bill = billOf(b)?.takeIf { x -> x.ids.all(::may) && m.senderId in x.ids } ?: return null
                return MoneyIn(m.id, m.chatId, m.createdAt, m.senderId, bill = bill)
            }
            meta.optJSONObject("billPaid")?.let { return MoneyIn(m.id, m.chatId, m.createdAt, m.senderId, mark = it.optString("bill") to it.optString("who")) }
            val paid = meta.optJSONObject("paid")?.let(::paidOf) ?: return null
            return if (may(paid.from) && may(paid.to) && (m.senderId == paid.from || m.senderId == paid.to)) MoneyIn(m.id, m.chatId, m.createdAt, m.senderId, paid = paid) else null
        }

        fun billOf(b: JSONObject): MoneyBill? {
            val ids = b.optJSONArray("ids")?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
            val cents = whole(b.opt("cents")); val cur = b.optString("cur")
            if (cents <= 0 || !CUR.matches(cur) || ids.size !in 2..20 || ids.toSet().size != ids.size) return null
            val said = b.optJSONArray("shares")?.let { a -> (0 until a.length()).map { a.optLong(it, -1L) } }
            val each = cents / ids.size
            val shares = said?.takeIf { it.size == ids.size && it.all { n -> n >= 0 } && it.sum() == cents } ?: ids.indices.map { if (it == 0) cents - each * (ids.size - 1) else each }
            return MoneyBill(b.optString("what").trim(), cents, cur, ids, shares, b.optString("pay").trim().take(100))
        }

        fun paidOf(p: JSONObject): MoneyPaid? = MoneyPaid(p.optString("from"), p.optString("to"), whole(p.opt("cents")), p.optString("cur")).takeIf { it.cents > 0 && CUR.matches(it.cur) && it.from != it.to }

        /** A whole number a sum can be; anything else is no sum. */
        private fun whole(v: Any?): Long = (v as? Number)?.takeIf { (it is Int || it is Long) && it.toLong() in 1..9_007_199_254_740_991L }?.toLong() ?: 0L
    }
}
