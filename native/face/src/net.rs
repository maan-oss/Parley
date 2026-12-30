//! Runs the two small networks of `Photos of me` (scripts/face-model.py writes them as plain steps): just the seven steps they
//! use, so neither the app nor the website carries a whole machine learning library for it.

/// Four numbers at once, where the machine has such registers.
#[cfg(target_arch = "aarch64")]
mod v {
    use std::arch::aarch64::*;
    pub type V = float32x4_t;
    #[inline(always)]
    pub unsafe fn zero() -> V {
        vdupq_n_f32(0.0)
    }
    #[inline(always)]
    pub unsafe fn load(p: *const f32) -> V {
        vld1q_f32(p)
    }
    #[inline(always)]
    pub unsafe fn save(p: *mut f32, a: V) {
        vst1q_f32(p, a)
    }
    #[inline(always)]
    pub unsafe fn more(a: V, x: V, w: *const f32) -> V {
        vfmaq_n_f32(a, x, *w)
    }
}
#[cfg(target_arch = "wasm32")]
mod v {
    use std::arch::wasm32::*;
    pub type V = v128;
    #[inline(always)]
    pub unsafe fn zero() -> V {
        f32x4_splat(0.0)
    }
    #[inline(always)]
    pub unsafe fn load(p: *const f32) -> V {
        v128_load(p as *const v128)
    }
    #[inline(always)]
    pub unsafe fn save(p: *mut f32, a: V) {
        v128_store(p as *mut v128, a)
    }
    #[inline(always)]
    pub unsafe fn more(a: V, x: V, w: *const f32) -> V {
        f32x4_add(a, f32x4_mul(x, v128_load32_splat(w as *const u32)))
    }
}
#[cfg(target_arch = "x86_64")]
mod v {
    use std::arch::x86_64::*;
    pub type V = __m128;
    #[inline(always)]
    pub unsafe fn zero() -> V {
        _mm_setzero_ps()
    }
    #[inline(always)]
    pub unsafe fn load(p: *const f32) -> V {
        _mm_loadu_ps(p)
    }
    #[inline(always)]
    pub unsafe fn save(p: *mut f32, a: V) {
        _mm_storeu_ps(p, a)
    }
    #[inline(always)]
    pub unsafe fn more(a: V, x: V, w: *const f32) -> V {
        _mm_add_ps(a, _mm_mul_ps(x, _mm_set1_ps(*w)))
    }
}
#[cfg(not(any(target_arch = "aarch64", target_arch = "wasm32", target_arch = "x86_64")))]
mod v {
    pub type V = [f32; 4];
    #[inline(always)]
    pub unsafe fn zero() -> V {
        [0.0; 4]
    }
    #[inline(always)]
    pub unsafe fn load(p: *const f32) -> V {
        *(p as *const [f32; 4])
    }
    #[inline(always)]
    pub unsafe fn save(p: *mut f32, a: V) {
        *(p as *mut [f32; 4]) = a
    }
    #[inline(always)]
    pub unsafe fn more(a: V, x: V, w: *const f32) -> V {
        let w = *w;
        [a[0] + x[0] * w, a[1] + x[1] * w, a[2] + x[2] * w, a[3] + x[3] * w]
    }
}

/// `c` planes of `h` rows of `w`.
#[derive(Clone, Debug, Default)]
pub struct Planes {
    pub c: usize,
    pub h: usize,
    pub w: usize,
    pub d: Vec<f32>,
}

enum Step {
    /// Every output is a mix of every input at a point (`side` 1) or of the nine round it (3). Weights packed for `mix`.
    Mix { side: usize, stride: usize, outs: usize, w: Vec<f32>, b: Vec<f32> },
    /// Each plane on its own, the nine round each point.
    Each { stride: usize, w: Vec<f32>, b: Vec<f32> },
    /// Below nothing: times this for each plane (none: nothing).
    Slope(Vec<f32>),
    Half,
    Twice,
    Plus(usize),
    /// Times and plus, for each plane (one: for all).
    Scale(Vec<f32>, Vec<f32>),
    Full { outs: usize, w: Vec<f32>, b: Vec<f32> },
}

pub struct Net {
    steps: Vec<(Step, usize, usize)>,
    /// After which step each value is no longer wanted.
    last: Vec<usize>,
    outs: Vec<usize>,
}

/// Reads the file's numbers one after another; None once it runs short.
pub struct Read<'a>(pub &'a [u8]);
impl Read<'_> {
    fn take(&mut self, n: usize) -> Option<&[u8]> {
        if n > self.0.len() {
            return None;
        }
        let (a, b) = self.0.split_at(n);
        self.0 = b;
        Some(a)
    }
    fn n(&mut self) -> Option<usize> {
        Some(u32::from_le_bytes(self.take(4)?.try_into().ok()?) as usize)
    }
    fn f(&mut self) -> Option<Vec<f32>> {
        let n = self.n()?;
        Some(self.take(n.checked_mul(4)?)?.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect())
    }
    /// Weights: one scale an output, then a whole number each.
    fn w(&mut self) -> Option<Vec<f32>> {
        let scale = self.f()?;
        let n = self.n()?;
        let each = n / scale.len().max(1);
        let q = self.take(n)?;
        if each == 0 || n % scale.len() != 0 {
            return None;
        }
        Some(q.chunks_exact(each).zip(&scale).flat_map(|(c, s)| c.iter().map(move |x| (*x as i8) as f32 * s)).collect())
    }
}

const OUTS: usize = 4;
const WIDE: usize = 8;

/// Weights for four outputs at a time, side by side for each input.
fn packed(w: &[f32], outs: usize) -> Vec<f32> {
    let ins = w.len() / outs;
    let groups = outs.div_ceil(OUTS);
    let mut p = vec![0f32; groups * OUTS * ins];
    for o in 0..outs {
        for i in 0..ins {
            p[(o / OUTS) * OUTS * ins + i * OUTS + o % OUTS] = w[o * ins + i];
        }
    }
    p
}

impl Net {
    pub fn read(r: &mut Read) -> Option<Net> {
        let (count, values) = (r.n()?, r.n()?);
        if count > 1000 || values > 1000 {
            return None;
        }
        let mut steps = Vec::with_capacity(count);
        let mut last = vec![0; values];
        for k in 0..count {
            let (code, from, to) = (r.n()?, r.n()?, r.n()?);
            let step = match code {
                0 => {
                    let (side, stride, outs) = (r.n()?, r.n()?, r.n()?);
                    let w = r.w()?;
                    let b = r.f()?;
                    if outs == 0 || w.len() % outs != 0 || b.len() != outs {
                        return None;
                    }
                    Step::Mix { side, stride, outs, w: packed(&w, outs), b }
                }
                1 => Step::Each { stride: r.n()?, w: r.w()?, b: r.f()? },
                2 => Step::Slope(r.f()?),
                3 => Step::Half,
                4 => Step::Twice,
                5 => Step::Plus(r.n()?),
                6 => Step::Scale(r.f()?, r.f()?),
                7 => {
                    let outs = r.n()?;
                    Step::Full { outs, w: r.w()?, b: r.f()? }
                }
                _ => return None,
            };
            if from >= values || to >= values {
                return None;
            }
            last[from] = k;
            if let Step::Plus(b) = step {
                *last.get_mut(b)? = k;
            }
            steps.push((step, from, to));
        }
        let n = r.n()?;
        let outs: Vec<usize> = (0..n.min(64)).map(|_| r.n().filter(|x| *x < values)).collect::<Option<_>>()?;
        for o in &outs {
            last[*o] = usize::MAX;
        }
        Some(Net { steps, last, outs })
    }

    pub fn run(&self, input: Planes) -> Option<Vec<Planes>> {
        let mut at: Vec<Option<Planes>> = (0..self.last.len()).map(|_| None).collect();
        at[0] = Some(input);
        let mut room = vec![];
        for (k, (step, from, to)) in self.steps.iter().enumerate() {
            // The last to want it may write over it.
            let mut x = if self.last[*from] == k { at[*from].take()? } else { at[*from].as_ref()?.clone() };
            let n = x.h * x.w;
            let y = match step {
                Step::Mix { side: 1, stride: 1, outs, w, b } => {
                    if w.len() != outs.div_ceil(OUTS) * OUTS * x.c {
                        return None;
                    }
                    let mut y = Planes { c: *outs, h: x.h, w: x.w, d: vec![0.0; outs * n] };
                    mix(&x.d, x.c, n, w, b, &mut y.d, &mut room);
                    y
                }
                Step::Mix { stride, outs, w, b, .. } => {
                    let (h, wd) = (x.h.div_ceil(*stride), x.w.div_ceil(*stride));
                    if w.len() != outs.div_ceil(OUTS) * OUTS * x.c * 9 {
                        return None;
                    }
                    let mut nine = vec![0f32; x.c * 9 * h * wd];
                    for (c, p) in x.d.chunks_exact(n).enumerate() {
                        for q in 0..9 {
                            let (dy, dx) = (q / 3, q % 3);
                            let out = &mut nine[(c * 9 + q) * h * wd..(c * 9 + q + 1) * h * wd];
                            for yy in 0..h {
                                let sy = yy * stride + dy;
                                if sy < 1 || sy > x.h {
                                    continue;
                                }
                                let row = &p[(sy - 1) * x.w..sy * x.w];
                                for xx in 0..wd {
                                    let sx = xx * stride + dx;
                                    if sx >= 1 && sx <= x.w {
                                        out[yy * wd + xx] = row[sx - 1];
                                    }
                                }
                            }
                        }
                    }
                    let mut y = Planes { c: *outs, h, w: wd, d: vec![0.0; outs * h * wd] };
                    mix(&nine, x.c * 9, h * wd, w, b, &mut y.d, &mut room);
                    y
                }
                Step::Each { stride, w, b } => {
                    if w.len() != x.c * 9 || b.len() != x.c {
                        return None;
                    }
                    each(&x, *stride, w, b)
                }
                Step::Slope(s) => {
                    for (c, p) in x.d.chunks_exact_mut(n).enumerate() {
                        let k = s.get(c).copied().unwrap_or(0.0);
                        p.iter_mut().for_each(|v| *v = v.max(0.0) + k * v.min(0.0));
                    }
                    x
                }
                Step::Half => {
                    let (h, w) = (x.h / 2, x.w / 2);
                    let mut d = Vec::with_capacity(x.c * h * w);
                    for p in x.d.chunks_exact(n) {
                        for y in 0..h {
                            let (a, b) = (&p[y * 2 * x.w..], &p[(y * 2 + 1) * x.w..]);
                            d.extend((0..w).map(|i| a[i * 2].max(a[i * 2 + 1]).max(b[i * 2]).max(b[i * 2 + 1])));
                        }
                    }
                    Planes { c: x.c, h, w, d }
                }
                Step::Twice => {
                    let mut d = Vec::with_capacity(x.d.len() * 4);
                    for row in x.d.chunks_exact(x.w) {
                        for _ in 0..2 {
                            d.extend(row.iter().flat_map(|v| [*v, *v]));
                        }
                    }
                    // Rows were doubled within each plane, as planes are whole runs of rows.
                    Planes { c: x.c, h: x.h * 2, w: x.w * 2, d }
                }
                Step::Plus(b) => {
                    let o = at[*b].as_ref()?;
                    if o.d.len() != x.d.len() {
                        return None;
                    }
                    x.d.iter_mut().zip(&o.d).for_each(|(a, b)| *a += b);
                    x
                }
                Step::Scale(m, a) => {
                    for (c, p) in x.d.chunks_exact_mut(n).enumerate() {
                        let (m, a) = if m.len() == 1 { (m[0], a[0]) } else { (*m.get(c)?, *a.get(c)?) };
                        p.iter_mut().for_each(|v| *v = *v * m + a);
                    }
                    x
                }
                Step::Full { outs, w, b } => {
                    if w.len() != outs * x.d.len() || b.len() != *outs {
                        return None;
                    }
                    let d = w.chunks_exact(x.d.len()).zip(b).map(|(w, b)| b + dot(w, &x.d)).collect();
                    Planes { c: *outs, h: 1, w: 1, d }
                }
            };
            at[*to] = Some(y);
            if let Step::Plus(b) = step {
                if self.last[*b] == k {
                    at[*b] = None;
                }
            }
        }
        self.outs.iter().map(|o| at[*o].clone()).collect()
    }
}

pub fn dot(a: &[f32], b: &[f32]) -> f32 {
    let mut s = [0f32; 8];
    let (x, y) = (a.chunks_exact(8), b.chunks_exact(8));
    let rest: f32 = x.remainder().iter().zip(y.remainder()).map(|(a, b)| a * b).sum();
    for (p, q) in x.zip(y) {
        for i in 0..8 {
            s[i] += p[i] * q[i];
        }
    }
    s.iter().sum::<f32>() + rest
}

/// `n` points of `ins` planes, mixed into `b.len()` planes: eight points and four outputs at a time.
fn mix(x: &[f32], ins: usize, n: usize, w: &[f32], b: &[f32], out: &mut [f32], room: &mut Vec<f32>) {
    let outs = b.len();
    room.clear();
    room.resize(ins * WIDE, 0.0);
    for s in (0..n).step_by(WIDE) {
        let k = WIDE.min(n - s);
        for i in 0..ins {
            let to = &mut room[i * WIDE..i * WIDE + WIDE];
            to[..k].copy_from_slice(&x[i * n + s..i * n + s + k]);
        }
        for g in 0..outs.div_ceil(OUTS) {
            let mut r = [[0f32; WIDE]; OUTS];
            // Within `room` (ins * 8) and `w` (groups * 4 * ins), both sized for it by the caller.
            unsafe {
                let mut a = [v::zero(); 8];
                let (mut p, mut q) = (room.as_ptr(), w.as_ptr().add(g * OUTS * ins));
                for _ in 0..ins {
                    let (l, h) = (v::load(p), v::load(p.add(4)));
                    a[0] = v::more(a[0], l, q);
                    a[1] = v::more(a[1], h, q);
                    a[2] = v::more(a[2], l, q.add(1));
                    a[3] = v::more(a[3], h, q.add(1));
                    a[4] = v::more(a[4], l, q.add(2));
                    a[5] = v::more(a[5], h, q.add(2));
                    a[6] = v::more(a[6], l, q.add(3));
                    a[7] = v::more(a[7], h, q.add(3));
                    p = p.add(WIDE);
                    q = q.add(OUTS);
                }
                for i in 0..OUTS {
                    v::save(r[i].as_mut_ptr(), a[i * 2]);
                    v::save(r[i].as_mut_ptr().add(4), a[i * 2 + 1]);
                }
            }
            for i in 0..OUTS.min(outs - g * OUTS) {
                let o = g * OUTS + i;
                let to = &mut out[o * n + s..o * n + s + k];
                for j in 0..k {
                    to[j] = r[i][j] + b[o];
                }
            }
        }
    }
}

fn each(x: &Planes, stride: usize, w: &[f32], b: &[f32]) -> Planes {
    let (h, wd) = (x.h.div_ceil(stride), x.w.div_ceil(stride));
    let mut d = vec![0f32; x.c * h * wd];
    // A plane with one empty point all round.
    let (ph, pw) = (x.h + 2, x.w + 2);
    let mut pad = vec![0f32; ph * pw];
    for c in 0..x.c {
        let p = &x.d[c * x.h * x.w..(c + 1) * x.h * x.w];
        for y in 0..x.h {
            pad[(y + 1) * pw + 1..(y + 1) * pw + 1 + x.w].copy_from_slice(&p[y * x.w..(y + 1) * x.w]);
        }
        let k = &w[c * 9..c * 9 + 9];
        let out = &mut d[c * h * wd..(c + 1) * h * wd];
        for y in 0..h {
            let s = y * stride * pw;
            let (r0, r1, r2) = (&pad[s..s + pw], &pad[s + pw..s + 2 * pw], &pad[s + 2 * pw..s + 3 * pw]);
            let to = &mut out[y * wd..(y + 1) * wd];
            if stride == 1 {
                let (a0, a1, a2) = (&r0[..wd], &r0[1..1 + wd], &r0[2..2 + wd]);
                let (b0, b1, b2) = (&r1[..wd], &r1[1..1 + wd], &r1[2..2 + wd]);
                let (c0, c1, c2) = (&r2[..wd], &r2[1..1 + wd], &r2[2..2 + wd]);
                for i in 0..wd {
                    to[i] = b[c] + a0[i] * k[0] + a1[i] * k[1] + a2[i] * k[2] + b0[i] * k[3] + b1[i] * k[4] + b2[i] * k[5] + c0[i] * k[6] + c1[i] * k[7] + c2[i] * k[8];
                }
            } else {
                for i in 0..wd {
                    let j = i * stride;
                    to[i] = b[c] + r0[j] * k[0] + r0[j + 1] * k[1] + r0[j + 2] * k[2] + r1[j] * k[3] + r1[j + 1] * k[4] + r1[j + 2] * k[5] + r2[j] * k[6] + r2[j + 1] * k[7] + r2[j + 2] * k[8];
                }
            }
        }
    }
    Planes { c: x.c, h, w: wd, d }
}
