package app.parley.android.ui.thread

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Parley's stickers, drawn live: lib/sticker-rig.ts again, line for line where it matters; keep the two in step. One sharp picture on
 * a fine mesh, moved to where it should be at this very moment, and what flies round it drawn as shapes: as smooth as the screen is.
 * Everything is a function of the loop's phase p (0 to 1), at rest at 0. Used on the main thread only.
 */
class StickerRig(json: JSONObject) {
    /** A motion's or an effect's own numbers, by name. */
    private class Args(val kind: String, o: JSONObject) {
        private val nums = HashMap<String, Float>()
        private val lists = HashMap<String, FloatArray>()
        private val rows = HashMap<String, List<FloatArray>>()
        val flags = HashMap<String, Boolean>()
        var arms: List<Args> = emptyList()
        init {
            for (k in o.keys()) when (val v = o.get(k)) {
                is Number -> nums[k] = v.toFloat()
                is Boolean -> flags[k] = v
                is JSONArray -> when {
                    k == "arms" -> arms = (0 until v.length()).map { Args("arm", v.getJSONObject(it)) }
                    v.length() > 0 && v.get(0) is JSONArray -> rows[k] = (0 until v.length()).map { flat(v.getJSONArray(it)) }
                    else -> lists[k] = flat(v)
                }
            }
        }
        // A colour inside a row is laid out flat with the rest; true is 1.
        private fun flat(a: JSONArray): FloatArray { val out = ArrayList<Float>(); for (i in 0 until a.length()) when (val v = a.get(i)) { is JSONArray -> for (x in flat(v)) out += x; is Boolean -> out += if (v) 1f else 0f; is Number -> out += v.toFloat() }; return out.toFloatArray() }
        fun n(k: String, d: Float) = nums[k] ?: d
        fun has(k: String) = k in nums
        fun l(k: String): FloatArray = lists[k] ?: EMPTY
        fun lOr(k: String): FloatArray? = lists[k]
        fun r(k: String): List<FloatArray> = rows[k] ?: emptyList()
    }

    /** One local move: how much it takes hold of a point, and how far at p. */
    private class Warp(val w: (Float, Float) -> Float, val x: Float, val y: Float, val turn: ((Float) -> Float)?, val growX: ((Float) -> Float)? = null, val growY: ((Float) -> Float)? = null)

    private val foot = json.getJSONArray("foot").let { floatArrayOf(it.getDouble(0).toFloat(), it.getDouble(1).toFloat()) }
    private val body = parts(json, "body")
    private val fx = parts(json, "fx")
    private val behind = parts(json, "back")
    private val glints = json.optJSONArray("glint")?.let { a -> (0 until a.length()).map { Args("glint", a.getJSONObject(it)) } } ?: emptyList()
    private val lens: List<FloatArray> = json.optJSONArray("lens")?.let { a -> (0 until a.length()).map { i -> a.getJSONArray(i).let { l -> FloatArray(l.length()) { l.getDouble(it).toFloat() } } } } ?: emptyList()
    private val warps = ArrayList<Warp>()
    private val weights: List<FloatArray>
    private val mesh = FloatArray(N * N * 2)
    private val springs = HashMap<Int, FloatArray>()
    private var p = 0f
    // The body as a whole: dx, dy, turn, width, height.
    private val pose = FloatArray(5)
    private val pt = FloatArray(2)

    private fun parts(o: JSONObject, k: String): List<Args> = o.getJSONArray(k).let { a -> (0 until a.length()).map { a.getJSONArray(it).let { q -> Args(q.getString(0), q.getJSONObject(1)) } } }

    init {
        for (a in parts(json, "parts")) {
            fun amt(cycles: Float): (Float) -> Float { val beats = a.n("beats", 0f); val sharp = a.n("sharp", 1f); val cy = a.n("cycles", cycles); val ph = a.n("phase", 0f); return { q -> if (beats > 0f) half(mod1(q * beats), sharp) else osc(q, cy, ph) } }
            when (a.kind) {
                "limb", "prop" -> { val v = a.l("pivot"); val at = amt(2f); val deg = a.n("deg", 12f); val e = ellipse(a.l("region"), a.n("feather", 46f), a.n("rot", 0f)); val f = farFrom(v[0], v[1], a.n("r0", 26f), a.n("r1", 120f)); warps += Warp({ x, y -> e(x, y) * f(x, y) }, v[0], v[1], { rad(deg * at(it)) }) }
                "head" -> { val v = a.l("neck"); val f = a.n("feather", 90f) * 1.5f; val at = amt(1f); val deg = a.n("deg", 4f); warps += Warp({ _, y -> 1f - step(-0.5f, 0.5f, (y - v[1]) / f) }, v[0], v[1], { rad(deg * at(it)) }) }
                "mouth" -> { val m = a.l("at"); val wide = a.n("wide", 0.04f); val much = a.n("amount", 0.15f); val cy = a.n("cycles", 4f); warps += Warp(ellipse(floatArrayOf(m[0], m[1], m[2] * 1.15f, m[3] * 1.2f), 44f, 0f), m[0], m[1], null, { 1 + wide * wob(it, cy) }, { 1 + much * wob(it, cy) }) }
                "pop" -> { val m = a.l("at"); val much = a.n("amount", 0.14f); val beats = a.n("beats", 0f); val cy = a.n("cycles", 2f); val k = { q: Float -> 1 + much * (if (beats > 0f) swell(mod1(q * beats)) else wob(q, cy)) }; warps += Warp(ellipse(m, a.n("feather", 30f), 0f), m[0], m[1], null, k, k) }
                "stretch" -> { val m = a.l("at"); val an = a.lOr("anchor") ?: m; val much = a.n("amount", 0.3f); val beats = a.n("beats", 2f); warps += Warp(ellipse(m, a.n("feather", 30f), 0f), an[0], an[1], null, { 1 + much * half(mod1(it * beats), 2f) }, { 1f }) }
                "squeeze" -> for (arm in a.arms) { val v = arm.l("pivot"); val deg = arm.n("deg", 0f); val beats = a.n("beats", 2f); val e = ellipse(arm.l("region"), a.n("feather", 50f), 0f); val f = farFrom(v[0], v[1], 24f, 110f); warps += Warp({ x, y -> e(x, y) * f(x, y) }, v[0], v[1], { rad(deg * half(mod1(it * beats), 2f)) }) }
            }
        }
        weights = warps.map { w -> FloatArray(N * N) { w.w((it % N) * SIDE / GRID, (it / N) * SIDE / GRID) } }
    }

    private fun poseAt(q0: Float, o: FloatArray) {
        o[0] = 0f; o[1] = 0f; o[2] = 0f; o[3] = 1f; o[4] = 1f
        for (a in body) when (a.kind) {
            "bounce" -> { val q = mod1(q0 * a.n("beats", 2f)); val up = half(q, 1.6f); val sq = (bump(q, 0.08f, 0.13f) + bump(q, 0.93f, 0.13f)) * a.n("squash", 0.06f); val st = up * a.n("stretch", 0.03f); o[1] -= a.n("amp", 24f) * up; o[4] *= 1 - sq + st; o[3] *= 1 + sq * 0.9f - st * 0.5f }
            "sway" -> o[2] += a.n("deg", 3f) * osc(q0, a.n("cycles", 1f), a.n("phase", 0f))
            "slide" -> o[0] += a.n("px", 10f) * osc(q0, a.n("cycles", 1f), a.n("phase", 0f))
            "breathe" -> { val s = wob(q0, a.n("cycles", 1f)) * a.n("amount", 0.03f); o[4] *= 1 + s; o[3] *= 1 - 0.45f * s }
            "float" -> o[1] -= a.n("amp", 16f) * osc(q0, a.n("cycles", 1f))
            "shake" -> { val e = a.lOr("env"); val k = (if (e != null) hold(q0, e[0], e[1], e[2], e[3]) else 1f) * osc(q0, a.n("freq", 8f)); o[0] += a.n("px", 6f) * k; o[2] += a.n("deg", 0f) * k }
            "pulse" -> { val k = 1 + a.n("amount", 0.05f) * swell(mod1(q0 * a.n("beats", 2f))); o[3] *= k; o[4] *= k }
            "jolt" -> { val s = bump(q0, a.n("at", 0.12f), a.n("width", 0.2f)); o[1] -= a.n("amp", 30f) * s; o[4] *= 1 + 0.05f * s; o[3] *= 1 - 0.03f * s }
            "bow" -> { val s = hold(q0, a.n("a", 0.1f), a.n("b", 0.35f), a.n("c", 0.6f), a.n("d", 0.85f)); o[2] += a.n("deg", 8f) * s; o[1] += a.n("drop", 6f) * s }
            "lean" -> o[2] += a.n("deg", 4f) * wob(q0, a.n("cycles", 1f))
        }
    }

    /** Draws it whole at a moment of its loop, [side] across from the canvas's own corner. */
    fun draw(c: Canvas, picture: Bitmap, at: Float, side: Float) {
        p = at
        poseAt(at, pose)
        val m = mesh
        var k = 0
        for (j in 0 until N) for (i in 0 until N) { m[k++] = i * SIDE / GRID; m[k++] = j * SIDE / GRID }
        for ((n, wp) in warps.withIndex()) {
            val w = weights[n]
            val turn = wp.turn?.invoke(at)
            val gx = wp.growX?.invoke(at) ?: 1f
            val gy = wp.growY?.invoke(at) ?: 1f
            for (v in w.indices) {
                val u = w[v]
                if (u == 0f) continue
                val dx = m[v * 2] - wp.x
                val dy = m[v * 2 + 1] - wp.y
                if (turn != null) { val co = cos(turn * u); val si = sin(turn * u); m[v * 2] = wp.x + dx * co - dy * si; m[v * 2 + 1] = wp.y + dx * si + dy * co }
                else { m[v * 2] = wp.x + dx * (1 + (gx - 1) * u); m[v * 2 + 1] = wp.y + dy * (1 + (gy - 1) * u) }
            }
        }
        val co = cos(rad(pose[2]))
        val si = sin(rad(pose[2]))
        for (v in 0 until N * N) { val x = (m[v * 2] - foot[0]) * pose[3]; val y = (m[v * 2 + 1] - foot[1]) * pose[4]; m[v * 2] = x * co - y * si + foot[0] + pose[0]; m[v * 2 + 1] = x * si + y * co + foot[1] + pose[1] }
        c.save()
        c.clipRect(0f, 0f, side, side)
        c.scale(side / SIDE, side / SIDE)
        for (a in behind) effect(c, a, true)
        for (a in fx) if (a.kind == "orbit") effect(c, a, true)
        c.drawBitmapMesh(picture, GRID, GRID, m, 0, null, 0, PICTURE)
        glint(c)
        for (a in fx) effect(c, a, false)
        c.restore()
    }

    /** Where a point of the picture is now: into [pt]. */
    private fun on(x0: Float, y0: Float, q: Float = p, o: FloatArray = pose): FloatArray {
        var x = x0
        var y = y0
        for (wp in warps) {
            val u = wp.w(x0, y0)
            if (u == 0f) continue
            val dx = x - wp.x
            val dy = y - wp.y
            if (wp.turn != null) { val a = wp.turn.invoke(q) * u; x = wp.x + dx * cos(a) - dy * sin(a); y = wp.y + dx * sin(a) + dy * cos(a) }
            else { x = wp.x + dx * (1 + (wp.growX!!(q) - 1) * u); y = wp.y + dy * (1 + (wp.growY!!(q) - 1) * u) }
        }
        val co = cos(rad(o[2]))
        val si = sin(rad(o[2]))
        val px = (x - foot[0]) * o[3]
        val py = (y - foot[1]) * o[4]
        pt[0] = px * co - py * si + foot[0] + o[0]
        pt[1] = px * si + py * co + foot[1] + o[1]
        return pt
    }

    private fun glint(c: Canvas) {
        if (lens.isEmpty()) return
        for (g in glints) {
            val t = mod1(p * g.n("cycles", 1f) - g.n("at", 0.3f)) / 0.4f
            if (t >= 1f) continue
            val b = g.l("box")
            val x = b[0] - 120 + (b[2] - b[0] + 260) * easeInOut(t)
            c.save()
            SCRATCH.rewind()
            for (l in lens) { for (i in l.indices step 2) { val q = on(l[i], l[i + 1]); if (i == 0) SCRATCH.moveTo(q[0], q[1]) else SCRATCH.lineTo(q[0], q[1]) }; SCRATCH.close() }
            c.clipPath(SCRATCH)
            for (n in 0..1) {
                val off = if (n == 0) 0f else 52f
                val w = if (n == 0) 34f else 13f
                FILL.shader = null
                FILL.color = Color.argb(if (n == 0) 217 else 153, 255, 255, 255)
                SCRATCH.rewind()
                SCRATCH.moveTo(x + off + 60, b[1] - 40); SCRATCH.lineTo(x + off + 60 + w, b[1] - 40); SCRATCH.lineTo(x + off - 60 + w, b[3] + 60); SCRATCH.lineTo(x + off - 60, b[3] + 60); SCRATCH.close()
                c.drawPath(SCRATCH, FILL)
            }
            c.restore()
        }
    }

    /** Something that lives [life] of a loop from its birth, however that falls over the loop's join. */
    private inline fun live(birth: Float, life: Float, draw: (Float) -> Unit) { val age = mod1(p - birth) / life; if (age <= 1f) draw(age) }

    private fun effect(c: Canvas, a: Args, back: Boolean) {
        val p = p
        when (a.kind) {
            "tears_spray" -> a.r("c").forEachIndexed { i, (b, side, sp, sz) -> live(b, 0.42f) { age ->
                val t = age * 0.42f
                val dir = if (side > 0f) 1f else -1f
                val from = springs.getOrPut(i) { val q = mod1(b); val e = a.r("eyes")[side.toInt()]; on(e[0], e[1], q, FloatArray(5).also { poseAt(q, it) }).copyOf() }
                val vx = dir * 520 * sp
                val vy = -400 * sp
                tear(c, from[0] + vx * t, from[1] + vy * t + 1350 * t * t, (a.n("size", 22f) - 5 * age) * sz, atan2(-vx, vy + 2700 * t) * (if (age > 0.25f) 1f else age * 4), min(1f, age * 9) * (1 - step(0.72f, 1f, age)))
            } }
            "tears_well" -> a.r("eyes").forEachIndexed { i, e -> val (x, y) = on(e[0], e[1]); tear(c, x + (a.lOr("dx")?.get(i) ?: if (i > 0) 6f else -6f), y + 8, a.n("size", 15f) * (1 + 0.25f * wob(p, a.n("cycles", 4f)))) }
            "tear_streams" -> a.r("eyes").forEachIndexed { i, e ->
                val d = if (i > 0) 1f else -1f
                val (ex, ey) = on(e[0], e[1])
                val len = a.n("length", 210f)
                fun ax(t: Float) = ex + d * (10 + 60 * t + 40 * t * t)
                fun ay(t: Float) = ey + 10 + len * t
                SCRATCH.rewind()
                for (k in 0..12) if (k == 0) SCRATCH.moveTo(ax(0f), ay(0f)) else SCRATCH.lineTo(ax(k / 12f), ay(k / 12f))
                line(c, SCRATCH, 58f, Color.WHITE); line(c, SCRATCH, 44f, INK); line(c, SCRATCH, 34f, rgb(0.55f, 0.84f, 1f))
                for (k in 0..2) { val t = mod1(p * 3 + k / 3f + i * 0.17f); val t0 = max(0.02f, t - 0.07f); val t1 = min(0.98f, t + 0.03f); LINE.color = Color.argb(230, 255, 255, 255); LINE.strokeWidth = 9f; c.drawLine(ax(t0) - d * 6, ay(t0), ax(t1) - d * 6, ay(t1), LINE) }
                val rate = Math.round(a.n("rate", 8f) * 0.75f)
                for (k in 0 until rate) live(k / rate.toFloat() + i * 0.06f, 0.34f) { age -> val t = age * 0.3f; tear(c, ax(1f) + d * 160 * t, ay(1f) + 600 * t + 1500 * t * t, 18 - 3 * age, 0.15f * -d, 1 - step(0.55f, 1f, age)) }
                tear(c, ex + d * 4, ey + 4, 18 + 2.5f * wob(p, 6f))
            }
            "lines" -> {
                val k = if (a.has("beats")) half(mod1(p * a.n("beats", 2f)), 2f) else 0.6f + 0.4f * wob(p, a.n("cycles", 2f))
                val h = a.l("head")
                val (cx, cy) = on(h[0], h[1])
                SCRATCH.rewind()
                for (side in SIDES) for (deg in LINES_AT) { val ux = sin(rad(deg)) * side; val uy = -cos(rad(deg)); val r0 = h[2] + 22 + 6 * k; val r1 = h[2] + 48 + 30 * k; SCRATCH.moveTo(cx + ux * r0, cy + uy * r0); SCRATCH.lineTo(cx + ux * r1, cy + uy * r1) }
                strokes(c, a.lOr("colour"), rgb(1f, 0.74f, 0.16f), 10f, 7f, step(0.05f, 0.45f, k))
            }
            "hearts_rise" -> { val b = a.l("box"); for (h in a.r("c")) live(h[0], a.n("life", 0.8f)) { age -> heart(c, h[1] + 14 * sin(age * TAU * 1.2f + h[1]), b[3] - (b[3] - b[1]) * easeOut(age).pow(0.9f), a.n("size", 34f) * h[2] * outBack(age / 0.25f), h[3] * (1 - age) + 0.15f * sin(age * TAU), 1 - step(0.72f, 1f, age), h[4], h[5], h[6]) } }
            "heart_pop" -> { val q = a.l("at"); val (ox, oy) = on(q[0], q[1]); for ((b, dir, sz) in a.r("c")) live(b, a.n("life", 0.45f)) { age -> val g = -HALF_PI + dir * a.n("spread", 1f); val d = a.n("dist", 170f) * easeOut(age); heart(c, ox + cos(g) * d, oy + sin(g) * d - 40 * age, a.n("size", 30f) * sz * outBack(age / 0.3f), dir * 0.3f, 1 - step(0.65f, 1f, age)) } }
            "kiss" -> {
                val q = a.l("at")
                val (ox, oy) = on(q[0], q[1])
                val d = a.n("dir", 1f)
                live(a.n("at_phase", 0.2f), a.n("life", 0.6f)) { age ->
                    for (k in 2 downTo 1) { val t = age - 0.12f * k; if (t > 0) heart(c, ox + d * 300 * easeOut(t), oy - 120 * easeOut(t), 10f, 0f, 1 - step(0.4f, 0.9f, age)) }
                    heart(c, ox + d * 300 * easeOut(age), oy - 120 * easeOut(age) + 40 * sin(age * TAU), 44 * outBack(age / 0.4f), d * 0.2f * sin(age * 6), 1 - step(0.75f, 1f, age))
                }
            }
            "sparkles" -> { val pts = a.r("points"); val ph = a.lOr("phases"); val col = a.lOr("colour"); pts.forEachIndexed { k, (x, y, r) -> val s = wob(p, a.n("cycles", 2f), ph?.get(k) ?: (k / pts.size.toFloat())); sparkle(c, x, y, r * (0.35f + 0.65f * s), 0.4f * s, step(0f, 0.25f, s), if (col != null) rgb(col[0], col[1], col[2]) else rgb(1f, 0.82f, 0.2f)) } }
            "zees" -> { val q = a.l("at"); val (ox, oy) = on(q[0], q[1]); val n = a.n("n", 3f).toInt(); for (k in 0 until n) live(k / n.toFloat(), 0.95f) { age -> val s = (a.n("size", 30f) + 34 * age) * FXS; put(c, ZED, ox + a.n("dx", 160f) * age + 18 * sin(age * TAU), oy - a.n("rise", 260f) * age, s, rgb(0.38f, 0.47f, 0.95f), 0, max(3.5f, s * 0.08f), max(6f, s * 0.14f), -0.15f + 0.1f * sin(age * TAU), min(1f, age / 0.15f) * (1 - step(0.7f, 1f, age))) } }
            "bubble" -> {
                val r = a.n("r", 30f) * FXS * (0.45f + 0.75f * wob(p, a.n("cycles", 1f)))
                val q = a.l("at")
                val (x0, y0) = on(q[0], q[1])
                val x = x0 + cos(0.6f) * r * 0.75f
                val y = y0 + sin(0.6f) * r * 0.75f
                LINE.strokeWidth = 12f; LINE.color = Color.WHITE; c.drawCircle(x, y, r + 2, LINE)
                FILL.shader = null; FILL.color = Color.argb(153, 184, 230, 255); c.drawCircle(x, y, r + 2, FILL)
                LINE.strokeWidth = 4.5f; LINE.color = INK; c.drawCircle(x, y, r + 2, LINE)
                FILL.color = Color.argb(230, 255, 255, 255); c.drawCircle(x - r * 0.3f, y - r * 0.35f, r * 0.22f, FILL)
            }
            "confetti" -> { val b = a.l("box"); for (h in a.r("c")) live(h[0], a.n("life", 0.9f)) { age ->
                val y = b[1] + (b[3] - b[1]) * age
                val x = h[1] + 26 * sin(age * TAU * 1.5f + h[5])
                val rot = h[5] + h[6] * age * 9
                val show = min(1f, age * 12) * (1 - step(0.85f, 1f, age))
                val col = rgb(h[2], h[3], h[4])
                if (h[7] > 0f) put(c, CIRCLE, x, y, 9 * FXS, col, 0, 4.5f, 6.5f, 0f, show) else paper(c, x, y, 26f, 12 * abs(cos(rot * 1.3f)) + 5, rot, col, show)
            } }
            "burst" -> { val q = a.l("at"); val (ox, oy) = on(q[0], q[1]); for (h in a.r("c")) live(h[0], 0.5f) { age -> val g = a.n("angle", -0.6f) + h[1] * a.n("spread", 0.9f); val t = age * 0.5f; paper(c, ox + cos(g) * 700 * h[2] * t, oy + sin(g) * 700 * h[2] * t + 1300 * t * t, 22f, 10 + 6 * abs(sin(h[6] + age * 12)), h[6] + age * 10, rgb(h[3], h[4], h[5]), min(1f, age * 8) * (1 - step(0.7f, 1f, age))) } }
            "steam" -> a.r("points").forEachIndexed { k, q ->
                val (x, y) = on(q[0], q[1])
                val h = a.n("height", 150f)
                val ph = p * a.n("speed", 1f) + k * 0.37f
                fun sx(t: Float) = x + 22 * sin(TAU * (t * 1.3f - ph) + k) * (0.4f + t)
                for (n in 0..1) { LINE.color = if (n == 0) Color.rgb(199, 204, 219) else Color.WHITE; for (i in 0 until 18) { val t = i / 18f; val w = 15 * sin(PI.toFloat() * min(1f, 0.22f + t * 0.78f)).coerceAtLeast(0f).pow(0.8f); if (w < 1.5f) continue; LINE.strokeWidth = w + (if (n == 0) 8 * (w / 15) else 0f); val t1 = (i + 1) / 18f; c.drawLine(sx(t), y - h * t, sx(t1), y - h * t1, LINE) } }
            }
            "flames" -> a.r("points").forEachIndexed { k, q -> val (x, y) = on(q[0], q[1]); val f = 1 + 0.16f * osc(p, 5f, k * 0.3f) + 0.07f * osc(p, 8f, k * 0.2f); val r = a.n("size", 16f) * 0.95f; put(c, DROP, x, y - r * f, r, rgb(1f, 0.5f, 0.1f), rgb(1f, 0.95f, 0.55f), 3.5f, 6f, 0.16f * osc(p, 3f, k * 0.5f), 1f, f) }
            "rings" -> { val q = a.l("at"); val (x, y) = on(q[0], q[1]); val col = a.lOr("colour"); for (side in 0..1) for (k in 0..2) { val ph = mod1(p * a.n("speed", 3f) + k / 3f); val s = sqrt((1 - ph) * step(0f, 0.15f, ph)); if (s < 0.05f) continue; val r = 30 + 70 * ph; BOX.set(x - r, y - r, x + r, y + r); for (n in 0..1) { LINE.strokeWidth = (if (n == 0) 22f else 9f) * s; LINE.color = if (n == 0) Color.WHITE else if (col != null) rgb(col[0], col[1], col[2]) else rgb(0.25f, 0.72f, 0.45f); c.drawArc(BOX, side * 180f - 34.4f, 68.8f, false, LINE) } } }
            "notes" -> { val q = a.l("at"); val (ox, oy) = on(q[0], q[1]); val n = a.n("n", 3f).toInt(); for (k in 0 until n) live(k / n.toFloat(), 0.9f) { age -> put(c, if (k % 2 == 1) NOTES else NOTE, ox + a.n("dx", 120f) * age * (if (k % 2 == 1) -0.6f else 1f) + 20 * sin(age * TAU), oy - a.n("rise", 200f) * age, (34 + 8 * age) * FXS, when (k % 3) { 0 -> rgb(0.42f, 0.45f, 1f); 1 -> rgb(1f, 0.36f, 0.6f); else -> rgb(0.2f, 0.75f, 0.85f) }, 0, 4f, 7f, 0.2f * sin(age * TAU), min(1f, age / 0.15f) * (1 - step(0.7f, 1f, age))) } }
            "sweat" -> { val q = a.l("at"); val (x, y) = on(q[0], q[1]); val t = mod1(p * a.n("cycles", 1f)); tear(c, x + 4 * t, y + a.n("slide", 60f) * easeInOut(t), a.n("size", 20f), 0f, step(0f, 0.12f, t) * (1 - step(0.8f, 1f, t))) }
            "shock" -> {
                val h = a.l("head")
                val (cx, cy) = on(h[0], h[1])
                val r0 = h[2] + 20
                val r1 = h[2] + 40 + 42 * (0.55f + 0.45f * abs(osc(p, a.n("cycles", 4f) / 2)))
                SCRATCH.rewind()
                for (side in SIDES) for (deg in SHOCK_AT) { val ux = sin(rad(deg)) * side; val uy = -cos(rad(deg)); SCRATCH.moveTo(cx + ux * r0, cy + uy * r0); SCRATCH.lineTo(cx + ux * (r0 + r1) / 2 + uy * 12 * side, cy + uy * (r0 + r1) / 2 - ux * 12 * side); SCRATCH.lineTo(cx + ux * r1, cy + uy * r1) }
                strokes(c, a.lOr("colour"), rgb(1f, 0.76f, 0.15f), 10f, 7f, 1f)
            }
            "orbit" -> { val q = a.l("center"); val (cx, cy) = on(q[0], q[1]); val n = a.n("n", 4f).toInt(); for (k in 0 until n) { val g = TAU * (p * a.n("cycles", 1f) + k / n.toFloat()); val z = sin(g); if ((z < 0) != back) continue; val r = a.n("size", 26f) * (0.75f + 0.3f * z) * FXS; put(c, STAR, cx + a.n("rx", 220f) * cos(g), cy + a.n("ry", 60f) * z, r, rgb(1f, 0.8f, 0.15f), rgb(1f, 0.95f, 0.6f), max(3.5f, r * 0.1f), max(5f, r * 0.2f), TAU * p) } }
            "bubbles" -> { val q = a.l("at"); val (ox, oy) = on(q[0], q[1]); for ((b, dx, r) in a.r("c")) live(b, 0.7f) { age -> put(c, CIRCLE, ox + dx + 8 * sin(age * TAU * 2), oy - a.n("rise", 160f) * age, r * FXS * 0.8f, rgb(1f, 0.92f, 0.55f), 0, 4f, 6f, 0f, min(1f, age * 8) * (1 - step(0.7f, 1f, age))) } }
            "dust" -> for (k in 0..2) { val ph = mod1(p * a.n("speed", 2f) + k / 3f); val q = a.l("at"); put(c, CIRCLE, q[0] + a.n("dir", -1f) * 160 * ph, q[1] - 30 * ph, 16 + 30 * easeOut(ph), rgb(0.93f, 0.92f, 0.9f), 0, 4f, 6f, 0f, (1 - ph) * step(0f, 0.1f, ph)) }
            "speed" -> { val b = a.l("box"); val n = a.n("n", 4f).toInt(); for (k in 0 until n) { val ph = mod1(p * a.n("speed", 3f) + k * 0.29f); val y = b[1] + (b[3] - b[1]) * (k + 0.5f) / n; val x = b[2] - (b[2] - b[0]) * ph; SCRATCH.rewind(); SCRATCH.moveTo(x, y); SCRATCH.lineTo(x + 70 + 40 * (k % 2), y); strokes(c, null, rgb(0.72f, 0.75f, 0.82f), 8f, 6f, sin(PI.toFloat() * ph)) } }
            "anger" -> {
                val q = a.l("at")
                val (x, y) = on(q[0], q[1])
                put(c, VEIN, x, y, a.n("size", 34f) * (1 + 0.25f * half(mod1(p * a.n("beats", 3f)), 2f)) * FXS, rgb(0.95f, 0.15f, 0.2f), 0, 4f, 7f, 0.2f)
                a.r("puffs").forEachIndexed { k, (px, py, d) -> val (ax, ay) = on(px, py); for (j in 2 downTo 0) { val t = mod1(p * 2 + k * 0.5f - j * 0.14f); put(c, CIRCLE, ax + d * 120 * t, ay - 80 * t, (14 + 22 * t) * FXS, rgb(0.95f, 0.95f, 0.97f), 0, 4f, 6f, 0f, (1 - t) * step(0f, 0.1f, t)) } }
            }
            "blush" -> for (h in a.r("cheeks")) { val (x, y) = on(h[0], h[1]); c.save(); c.translate(x, y); c.scale(h[2], h[3]); SOFT.alpha = (255 * a.n("alpha", 0.5f) * (0.4f + 0.6f * wob(p, a.n("cycles", 2f)))).toInt().coerceIn(0, 255); c.drawCircle(0f, 0f, 1f, SOFT); c.restore() }
            "thought" -> {
                val q = a.l("at")
                val (x, y) = on(q[0], q[1])
                val d = a.n("dir", 1f)
                val s = a.n("scale", 1.6f)
                val gone = 1 - step(0.86f, 0.97f, p)
                for (k in 0..1) put(c, CIRCLE, x + (if (k == 0) 0f else d * 26) * s, y + (if (k == 0) 0f else -34f) * s, (if (k == 0) 9f else 14f) * s, Color.WHITE, 0, 4f, 7f, 0f, if (p > k * 0.1f) outBack((p - k * 0.1f) / 0.12f) * gone else 0f)
                val k = if (p > 0.22f) outBack((p - 0.22f) / 0.16f) * sqrt(gone) else 0f
                if (k > 0.02f) {
                    c.save()
                    c.translate(x + d * 110 * s, y - 140 * s)
                    c.scale(s * k, s * k)
                    line(c, CLOUD, 15f, Color.WHITE); line(c, CLOUD, 6.5f, INK)
                    FILL.shader = null; FILL.color = Color.WHITE; c.drawPath(CLOUD, FILL)
                    FILL.color = INK
                    for (i in 0..2) { val u = step(0.36f + i * 0.09f, 0.43f + i * 0.09f, p); c.drawCircle(-34f + i * 34, 3 - 7 * max(0f, osc(p, 3f, -i * 0.12f)) * u, 9 * u, FILL) }
                    c.restore()
                }
            }
            "rays" -> {
                val q = a.l("at")
                val loose = a.flags["attached"] == false
                val o = if (loose) q else on(q[0], q[1])
                val n = a.n("n", 12f).toInt()
                val r0 = a.n("r0", 200f)
                val r1 = a.n("r1", 420f)
                c.save()
                c.translate(o[0], o[1])
                c.rotate(360f * p / n)
                SCRATCH.rewind()
                for (k in 0 until n) { val t = TAU * k / n; SCRATCH.moveTo(cos(t - 0.12f) * r0, sin(t - 0.12f) * r0); SCRATCH.lineTo(cos(t - 0.19f) * r1, sin(t - 0.19f) * r1); SCRATCH.lineTo(cos(t + 0.19f) * r1, sin(t + 0.19f) * r1); SCRATCH.lineTo(cos(t + 0.12f) * r0, sin(t + 0.12f) * r0); SCRATCH.close() }
                val al = (a.n("alpha", 0.55f) * 255).toInt()
                FILL.color = Color.WHITE
                FILL.shader = glows.getOrPut("r$r0,$r1,$al") { RadialGradient(0f, 0f, r1, intArrayOf(Color.argb(al, 255, 217, 89), Color.argb(al, 255, 217, 89), Color.argb(0, 255, 217, 89)), floatArrayOf(0f, r0 / r1, 1f), Shader.TileMode.CLAMP) }
                c.drawPath(SCRATCH, FILL)
                FILL.shader = null
                c.restore()
            }
            "sun" -> { val (x, y) = a.l("at"); val r = a.n("r", 70f); for (k in 0..7) { val g = TAU * (k + p) / 8; val l = r + 36 + 8 * wob(p, 2f, k / 8f); put(c, BAR, x + cos(g) * l, y + sin(g) * l, 40f, rgb(1f, 0.72f, 0.15f), 0, 4f, 7f, g, 1f, 0.85f) }; put(c, CIRCLE, x, y, r, rgb(1f, 0.7f, 0.12f), rgb(1f, 0.95f, 0.55f), 5f, 9f) }
            "moon" -> { val (x, y) = a.l("at"); put(c, MOON, x, y + 6 * osc(p), a.n("r", 66f), rgb(1f, 0.8f, 0.25f), rgb(1f, 0.96f, 0.7f), 5f, 9f, 0.06f * osc(p, 1f, 0.2f)) }
            "clap" -> {
                val q = mod1(p * a.n("beats", 4f)) / 0.5f
                if (q <= 1f) {
                    val v = a.l("at")
                    val (x, y) = on(v[0], v[1])
                    val r0 = a.n("r", 70f) + 40 * easeOut(q)
                    val r1 = r0 + 34 + 26 * (1 - q)
                    SCRATCH.rewind()
                    for (side in 0..1) for (deg in CLAP_AT) { val t = rad(deg) + side * PI.toFloat(); val ux = cos(t); val uy = sin(t) - 0.2f; SCRATCH.moveTo(x + ux * r0, y + uy * r0); SCRATCH.lineTo(x + ux * r1, y + uy * r1) }
                    strokes(c, null, rgb(1f, 0.76f, 0.16f), 12f, 8f, min(1f, q * 8) * (1 - step(0.55f, 1f, q)))
                }
            }
            "rain", "snow", "embers" -> {
                val b = a.l("box")
                val life = when (a.kind) { "rain" -> 0.5f; "snow" -> 0.9f; else -> 0.6f }
                val wave = when (a.kind) { "rain" -> 0f; "snow" -> 22f; else -> 16f }
                for ((at, x0, sz) in a.r("c")) live(at, a.n("life", life)) { age ->
                    val x = x0 + wave * sin(age * TAU)
                    val show = step(0f, 0.12f, age) * (1 - step(0.85f, 1f, age))
                    when (a.kind) {
                        "rain" -> tear(c, x, b[1] + (b[3] - b[1]) * age, a.n("size", 20f) * sz, 0f, show)
                        "snow" -> put(c, CIRCLE, x, b[1] + (b[3] - b[1]) * age, 13 * sz * FXS, rgb(0.86f, 0.94f, 1f), 0, 4f, 6f, 0f, show)
                        else -> put(c, CIRCLE, x, b[3] + (b[1] - b[3]) * age, 13 * sz * (1 - 0.5f * age) * FXS, rgb(1f, 0.62f - 0.25f * age, 0.1f), 0, 4f, 6f, 0f, show)
                    }
                }
            }
            "popcorn" -> { val q = a.l("at"); for ((b, dx, h, r) in a.r("c")) live(b, 0.45f) { age -> put(c, CORN, q[0] + dx * age, q[1] - h * 4 * age * (1 - age) + 40 * age, r, rgb(1f, 0.95f, 0.72f), 0, 4f, 7f, age * 5, step(0f, 0.1f, age) * (1 - step(0.86f, 1f, age))) } }
        }
    }

    companion object {
        const val SIDE = 1024f
        const val GRID = 32
        const val LOOP_NANOS = 1_500_000_000L
        private const val N = GRID + 1
        private const val TAU = (PI * 2).toFloat()
        private const val HALF_PI = (PI / 2).toFloat()
        private const val FXS = 1.75f
        private val INK = Color.rgb(43, 26, 43)
        private val EMPTY = FloatArray(0)
        private val SIDES = floatArrayOf(-1f, 1f)
        private val LINES_AT = floatArrayOf(38f, 58f, 78f)
        private val SHOCK_AT = floatArrayOf(30f, 55f, 80f)
        private val CLAP_AT = floatArrayOf(-35f, 0f, 35f)

        private fun clamp(x: Float) = x.coerceIn(0f, 1f)
        private fun mod1(x: Float) = ((x % 1f) + 1f) % 1f
        private fun rad(d: Float) = d * PI.toFloat() / 180f
        private fun step(a: Float, b: Float, x: Float): Float { val t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
        private fun easeOut(t: Float): Float { val u = 1 - clamp(t); return 1 - u * u * u }
        private fun easeInOut(t0: Float): Float { val t = clamp(t0); return if (t < 0.5f) 4 * t * t * t else { val u = -2 * t + 2; 1 - u * u * u / 2 } }
        private fun outBack(t0: Float): Float { val t = clamp(t0) - 1; return 1 + 2.7f * t * t * t + 1.7f * t * t }
        private fun hold(t: Float, a: Float, b: Float, c: Float, d: Float) = if (t <= a || t >= d) 0f else if (t < b) easeInOut((t - a) / (b - a)) else if (t <= c) 1f else 1 - easeInOut((t - c) / (d - c))
        private fun bump(p: Float, at: Float, width: Float): Float { val d = (mod1(p - at + 0.5f) - 0.5f) / (width / 2.5f); return exp(-d * d) }
        private fun osc(p: Float, cycles: Float = 1f, phase: Float = 0f) = sin(TAU * (p * cycles + phase))
        private fun wob(p: Float, cycles: Float = 1f, phase: Float = 0f) = 0.5f - 0.5f * cos(TAU * (p * cycles + phase))
        private fun half(q: Float, sharp: Float = 1f) = sin(PI.toFloat() * q).coerceAtLeast(0f).let { if (sharp == 1f) it else it.pow(sharp) }
        private fun swell(q: Float) = bump(q, 0.16f, 0.16f) + 0.65f * bump(q, 0.38f, 0.16f)
        private fun rgb(r: Float, g: Float, b: Float) = Color.rgb((clamp(r) * 255 + 0.5f).toInt(), (clamp(g) * 255 + 0.5f).toInt(), (clamp(b) * 255 + 0.5f).toInt())
        private fun ellipse(e: FloatArray, feather: Float, rot: Float): (Float, Float) -> Float { val co = cos(rot); val si = sin(rot); val k = feather / max(e[2], e[3]); return { x, y -> val dx = x - e[0]; val dy = y - e[1]; clamp((1 + k - hypot((dx * co + dy * si) / e[2], (-dx * si + dy * co) / e[3])) / (2 * k)).pow(1.5f) } }
        private fun farFrom(px: Float, py: Float, r0: Float, r1: Float): (Float, Float) -> Float = { x, y -> clamp((hypot(x - px, y - py) - r0) / (r1 - r0)) }

        private val PICTURE = Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)
        private val FILL = Paint(Paint.ANTI_ALIAS_FLAG)
        private val LINE = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeJoin = Paint.Join.ROUND; strokeCap = Paint.Cap.ROUND }
        private val SOFT = Paint(Paint.ANTI_ALIAS_FLAG).apply { shader = RadialGradient(0f, 0f, 1f, Color.rgb(255, 115, 153), Color.argb(0, 255, 115, 153), Shader.TileMode.CLAMP) }
        private val SCRATCH = Path()
        private val BOX = RectF()
        private val glows = HashMap<String, Shader>()
        private fun glow(inner: Int, outer: Int) = glows.getOrPut("$inner,$outer") { RadialGradient(-0.3f, -0.35f, 1.5f, intArrayOf(inner, inner, outer), floatArrayOf(0f, 0.067f, 1f), Shader.TileMode.CLAMP) }

        private fun line(c: Canvas, path: Path, width: Float, colour: Int) { LINE.strokeWidth = width; LINE.color = colour; c.drawPath(path, LINE) }
        /** The lines in [SCRATCH]: a white edge, then the colour. They come and go by their thickness. */
        private fun strokes(c: Canvas, own: FloatArray?, other: Int, width: Float, border: Float, show: Float) { if (show < 0.03f) return; val k = sqrt(show); line(c, SCRATCH, (width * 1.45f + 2.4f * border) * k, Color.WHITE); line(c, SCRATCH, width * 1.45f * k, if (own != null) rgb(own[0], own[1], own[2]) else other) }
        /** A shape in the stickers' own style. It comes and goes by growing and shrinking, never by fading. */
        private fun put(c: Canvas, s: Path, x: Float, y: Float, r0: Float, fill: Int, light: Int, line: Float, border: Float, rot: Float = 0f, show: Float = 1f, flat: Float = 1f, shineX: Float = 9f, shineY: Float = 0f) {
            if (show < 0.02f || r0 <= 0f) return
            val k = sqrt(show)
            val r = r0 * k
            c.save()
            c.translate(x, y)
            if (rot != 0f) c.rotate(rot * 180f / PI.toFloat())
            c.scale(r, r * flat)
            line(c, s, (line + 2 * border) * k / r, Color.WHITE)
            FILL.color = fill
            FILL.shader = if (light != 0) glow(light, fill) else null
            c.drawPath(s, FILL)
            FILL.shader = null
            line(c, s, line * k / r, INK)
            if (shineX < 9f) { FILL.color = Color.argb(230, 255, 255, 255); c.translate(shineX, shineY); c.rotate(-34.4f); BOX.set(-0.28f, -0.16f, 0.28f, 0.16f); c.drawOval(BOX, FILL) }
            c.restore()
        }
        private fun heart(c: Canvas, x: Float, y: Float, r0: Float, rot: Float = 0f, show: Float = 1f, cr: Float = 1f, cg: Float = 0.27f, cb: Float = 0.42f) { val r = r0 * FXS; put(c, HEART, x, y, r, rgb(cr, cg, cb), rgb(cr + 0.25f, cg + 0.25f, cb + 0.25f), max(4f, r * 0.11f), max(6f, r * 0.2f), rot, show, 1f, -0.45f, -0.45f) }
        private fun tear(c: Canvas, x: Float, y: Float, r0: Float, rot: Float = 0f, show: Float = 1f) { val r = r0 * FXS * 0.85f; put(c, DROP, x, y, r, rgb(0.32f, 0.68f, 0.96f), rgb(0.78f, 0.95f, 1f), max(3.5f, r * 0.16f), max(5f, r * 0.3f), rot, show, 1f, -0.35f, -0.2f) }
        private fun sparkle(c: Canvas, x: Float, y: Float, r0: Float, rot: Float, show: Float, col: Int) { val r = r0 * FXS; put(c, SPARK, x, y, r, col, 0, max(3f, r * 0.1f), max(5f, r * 0.2f), rot, show) }
        private fun paper(c: Canvas, x: Float, y: Float, w: Float, h: Float, rot: Float, col: Int, show: Float) = put(c, BAR, x, y, w * FXS, col, 0, 4.5f, 6.5f, rot, show, h / w * 2)

        // ----- shapes, at a size of 1 -----
        private fun path(draw: Path.() -> Unit) = Path().apply(draw)
        private fun Path.oval(cx: Float, cy: Float, rx: Float, ry: Float, deg: Float) { val o = Path(); o.addOval(RectF(-rx, -ry, rx, ry), Path.Direction.CW); o.transform(Matrix().apply { setRotate(deg); postTranslate(cx, cy) }); addPath(o) }
        private val HEART = path { moveTo(0f, 0.95f); cubicTo(-0.15f, 0.8f, -1.05f, 0.25f, -1.05f, -0.3f); cubicTo(-1.05f, -0.78f, -0.62f, -1.02f, -0.32f, -1f); cubicTo(-0.12f, -0.98f, 0f, -0.8f, 0f, -0.62f); cubicTo(0f, -0.8f, 0.12f, -0.98f, 0.32f, -1f); cubicTo(0.62f, -1.02f, 1.05f, -0.78f, 1.05f, -0.3f); cubicTo(1.05f, 0.25f, 0.15f, 0.8f, 0f, 0.95f); close() }
        private val DROP = path { moveTo(0f, -1.55f); cubicTo(0.45f, -0.85f, 1f, -0.25f, 1f, 0.25f); arcTo(RectF(-1f, -0.75f, 1f, 1.25f), 0f, 180f); cubicTo(-1f, -0.25f, -0.45f, -0.85f, 0f, -1.55f); close() }
        private val STAR = path { for (i in 0 until 10) { val r = if (i % 2 == 1) 0.5f else 1f; val a = -HALF_PI + i * PI.toFloat() / 5; if (i == 0) moveTo(r * cos(a), r * sin(a)) else lineTo(r * cos(a), r * sin(a)) }; close() }
        private val SPARK = path { val k = 0.22f; moveTo(0f, -1f); cubicTo(k, -k, k, -k, 1f, 0f); cubicTo(k, k, k, k, 0f, 1f); cubicTo(-k, k, -k, k, -1f, 0f); cubicTo(-k, -k, -k, -k, 0f, -1f); close() }
        private val CIRCLE = path { addCircle(0f, 0f, 1f, Path.Direction.CW) }
        private val ZED = path { moveTo(-0.55f, -0.6f); lineTo(0.6f, -0.6f); lineTo(0.6f, -0.38f); lineTo(-0.18f, 0.38f); lineTo(0.62f, 0.38f); lineTo(0.62f, 0.6f); lineTo(-0.62f, 0.6f); lineTo(-0.62f, 0.38f); lineTo(0.16f, -0.38f); lineTo(-0.55f, -0.38f); close() }
        private fun Path.stem() { oval(-0.35f, 0.55f, 0.42f, 0.3f, -22.9f); addRect(-0.02f, -0.75f, 0.12f, 0.57f, Path.Direction.CW) }
        private val NOTE = path { stem(); moveTo(0.1f, -0.75f); cubicTo(0.5f, -0.5f, 0.75f, -0.3f, 0.55f, 0.15f); cubicTo(0.55f, -0.2f, 0.35f, -0.35f, 0.1f, -0.4f); close() }
        private val NOTES = path { stem(); oval(0.85f, 0.35f, 0.42f, 0.3f, -22.9f); addRect(1.06f, -0.95f, 1.2f, 0.37f, Path.Direction.CW); moveTo(-0.02f, -0.75f); lineTo(1.2f, -0.95f); lineTo(1.2f, -0.7f); lineTo(-0.02f, -0.5f); close() }
        private val VEIN = path { val one = Path().apply { moveTo(0.18f, -0.95f); cubicTo(0.18f, -0.4f, 0.4f, -0.18f, 0.95f, -0.18f); lineTo(0.95f, 0.12f); cubicTo(0.3f, 0.12f, -0.12f, -0.3f, -0.12f, -0.95f); close() }; for (i in 0..3) addPath(one, Matrix().apply { setRotate(i * 90f) }) }
        private val MOON = path { arcTo(RectF(-1f, -1f, 1f, 1f), 21.86f, 257.74f, true); arcTo(RectF(0.5f - 0.78f, -0.28f - 0.78f, 0.5f + 0.78f, -0.28f + 0.78f), 244.77f, -188.05f); close() }
        private val CORN = path { for (q in floatArrayOf(0f, 2.1f, 4.2f)) addCircle(0.6f * cos(q), 0.6f * sin(q), 0.72f, Path.Direction.CW) }
        private val BAR = path { addRoundRect(RectF(-0.5f, -0.25f, 0.5f, 0.25f), 0.175f, 0.175f, Path.Direction.CW) }
        private val CLOUD = path { addCircle(-60f, 10f, 34f, Path.Direction.CW); addCircle(-25f, -18f, 42f, Path.Direction.CW); addCircle(22f, -20f, 40f, Path.Direction.CW); addCircle(60f, 6f, 34f, Path.Direction.CW); addCircle(0f, 22f, 38f, Path.Direction.CW) }
    }
}
