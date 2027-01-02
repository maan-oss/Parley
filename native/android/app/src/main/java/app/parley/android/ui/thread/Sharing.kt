package app.parley.android.ui.thread

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import app.parley.android.ui.chats.minor
import app.parley.android.ui.chats.typedMoney

/**
 * One amount between people, as it is being typed: who paid, who it is between, and what each one's comes to. It starts even; an
 * amount typed for someone is theirs, and what is left is shared by the rest. Whatever is typed, in whatever order, the shares
 * always come to exactly the total: an amount that no longer fits waits (and comes back when the total is large enough again).
 */
internal class Sharing(val me: String, others: List<String>, edit: Bill?, currency: String) {
    val everyone = listOf(me) + others
    val pair = others.size == 1
    var cur by mutableStateOf(edit?.cur ?: currency); private set
    var total by mutableStateOf(edit?.let { typedOf(it.cents, it.cur) }.orEmpty()); private set
    var payer by mutableStateOf(edit?.ids?.first() ?: me); private set
    /** Between two: all of it is the other one's. */
    var whole by mutableStateOf(edit != null && pair && edit.shares[0] == 0L); private set
    // A small group starts with everyone in it; a large one with nobody.
    private val picked = mutableStateListOf<String>().apply { if (edit != null) addAll(edit.ids) else { add(me); if (pair || others.size <= 8) addAll(others) } }
    // Amounts typed for someone, and the order they were typed in, the oldest first.
    private val set = mutableStateMapOf<String, String>()
    private val order = mutableStateListOf<String>()

    init { if (edit != null && !whole && !edit.even) for (k in 1 until edit.ids.size) { set[edit.ids[k]] = typedOf(edit.shares[k], edit.cur); order += edit.ids[k] } }

    val digits get() = minor(cur)
    val cents get() = centsOf(total)
    /** Whoever paid is first: they take what doesn't divide. */
    val ids get() = listOf(payer) + everyone.filter { it != payer && it in picked }
    private fun centsOf(typed: String) = typed.toBigDecimalOrNull()?.movePointRight(digits)?.toLong() ?: 0L

    /** The typed amounts that stand: the newest first, as long as they fit, and always somebody left to take the rest. */
    private fun held(): Map<String, Long> {
        val who = ids; val sum = cents
        val out = LinkedHashMap<String, Long>(); var used = 0L
        for (id in order.asReversed()) {
            val n = set[id]?.let(::centsOf) ?: continue
            if (id !in who || out.size >= who.size - 1 || used + n > sum) continue
            out[id] = n; used += n
        }
        return out
    }

    /** What each of [ids] has to pay, in their order; it always adds up to [cents]. */
    fun shares(): List<Long> {
        val who = ids
        if (who.size == 1) return listOf(cents)
        if (whole && pair) return listOf(0L, cents)
        val held = held()
        val free = who.filter { it !in held }
        val rest = free.zip(evenShares(cents - held.values.sum(), free.size)).toMap()
        return who.map { held[it] ?: rest.getValue(it) }
    }
    fun shareOf(id: String): Long = ids.indexOf(id).let { if (it < 0) 0L else shares()[it] }
    fun typedFor(id: String): String = set[id].orEmpty()
    fun own(id: String) = id in held()

    val ready get() = cents > 0 && ids.size > 1 && shares().drop(1).any { it > 0 }

    /** A key of the pad, for the total or (with [who]) for one person's part. */
    fun type(k: Char, who: String?) {
        if (who == null) { total = typedMoney(total, k, digits); return }
        whole = false
        var now = typedMoney(set[who].orEmpty(), k, digits)
        if (now.isEmpty()) { set -= who; order -= who; return }
        // Nobody's part is more than all of it.
        if (centsOf(now) > cents) now = typedOf(cents, cur)
        set[who] = now; order -= who; order += who
    }
    fun currency(c: String) { cur = c; total = total.substringBefore('.'); even() }
    fun paidBy(id: String) { payer = id; if (id !in picked) picked += id }
    fun toggle(id: String, most: Int) { if (id == payer) return; if (id in picked) { picked -= id; set -= id; order -= id } else if (ids.size < most) picked += id }
    fun even() { whole = false; set.clear(); order.clear() }
    fun all() { set.clear(); order.clear(); whole = true }

    companion object { fun typedOf(n: Long, cur: String): String = java.math.BigDecimal.valueOf(n, minor(cur)).stripTrailingZeros().toPlainString() }
}
