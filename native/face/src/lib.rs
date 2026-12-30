//! "Photos of me" in a plan's album: finds the faces in a photo (YuNet, MIT) and turns each into numbers that tell people
//! apart (SFace, Apache 2.0; its weights kept as whole numbers, scripts/face-model.py). Everything runs on the device; the
//! same code runs in the apps (native/core) and, as WebAssembly, on the website (lib/face/match.ts), so both find the same.
mod net;
use net::{dot, Net, Planes, Read};

/// A face: its box in the photo (0 to 1), how sure it is one, and its 128 numbers (length one).
#[derive(Clone, Debug)]
pub struct Face {
    pub x: f32,
    pub y: f32,
    pub w: f32,
    pub h: f32,
    pub score: f32,
    pub code: Vec<f32>,
}
pub const CODE: usize = 128;

/// Sides a photo is looked at in, a multiple of 32: wide, tall and square ones each have their own.
const SHAPES: [(usize, usize); 3] = [(480, 640), (640, 480), (576, 576)];
/// A face has to be at least this sure, and this many pixels wide in the photo, for its numbers to mean anything.
const SURE: f32 = 0.7;
const SMALL: f32 = 26.0;
/// No more faces than this from one photo, the biggest first.
const MOST: usize = 24;

pub struct Finder {
    finder: Net,
    coder: Net,
}

impl Finder {
    /// `file`: public/face/match-1/faces.bin. None when it isn't one, or isn't whole.
    pub fn new(file: &[u8]) -> Option<Self> {
        let mut r = Read(file.strip_prefix(b"PFM1")?);
        let (finder, coder) = (Net::read(&mut r)?, Net::read(&mut r)?);
        Some(Self { finder, coder })
    }

    /// Every face in a photo (`rgba`, `w` by `h`, upright), the biggest first.
    pub fn read(&self, rgba: &[u8], w: usize, h: usize) -> Option<Vec<Face>> {
        if w < 16 || h < 16 || rgba.len() < w * h * 4 {
            return Some(vec![]);
        }
        let (fw, fh) = (w as f32, h as f32);
        let ratio = fw / fh;
        let i = if ratio > 1.12 { 0 } else if ratio < 0.89 { 1 } else { 2 };
        let (sh, sw) = SHAPES[i];
        // Whole in the frame, from its top left corner, never made more than twice as big.
        let scale = (sw as f32 / fw).min(sh as f32 / fh).min(2.0);
        let (nw, nh) = (((fw * scale) as usize).min(sw), ((fh * scale) as usize).min(sh));
        let mut input = vec![0f32; 3 * sh * sw];
        shrink(rgba, w, h, nw, nh, |x, y, c| {
            let at = y * sw + x;
            input[at] = c[2];
            input[sh * sw + at] = c[1];
            input[2 * sh * sw + at] = c[0];
        });
        let out = self.finder.run(Planes { c: 3, h: sh, w: sw, d: input })?;
        if out.len() != 12 {
            return None;
        }
        let mut found: Vec<(f32, [f32; 4], [f32; 10])> = vec![];
        for (k, stride) in [8usize, 16, 32].into_iter().enumerate() {
            // One plane each for "a face's middle" and "anything here", four for its box, ten for eyes, nose and mouth.
            let (cls, obj, boxes, points) = (&out[k].d, &out[k + 3].d, &out[k + 6].d, &out[k + 9].d);
            let (cols, s, all) = (sw / stride, stride as f32, cls.len());
            let sure = |v: f32| 1.0 / (1.0 + (-v).exp());
            for n in 0..all {
                let score = (sure(cls[n]) * sure(obj[n])).sqrt();
                if score < SURE {
                    continue;
                }
                let (c, r) = ((n % cols) as f32, (n / cols) as f32);
                let b = [boxes[n], boxes[all + n], boxes[2 * all + n], boxes[3 * all + n]];
                let (cx, cy, bw, bh) = ((c + b[0]) * s, (r + b[1]) * s, b[2].exp() * s, b[3].exp() * s);
                let mut p = [0f32; 10];
                for q in 0..5 {
                    p[q * 2] = (points[q * 2 * all + n] + c) * s / scale;
                    p[q * 2 + 1] = (points[(q * 2 + 1) * all + n] + r) * s / scale;
                }
                found.push((score, [(cx - bw / 2.0) / scale, (cy - bh / 2.0) / scale, bw / scale, bh / scale], p));
            }
        }
        found.sort_by(|a, b| b.0.total_cmp(&a.0));
        let mut kept: Vec<(f32, [f32; 4], [f32; 10])> = vec![];
        for f in found {
            if kept.len() < 200 && kept.iter().all(|k| overlap(&k.1, &f.1) < 0.3) {
                kept.push(f);
            }
        }
        kept.retain(|k| k.1[2] >= SMALL);
        kept.sort_by(|a, b| (b.1[2] * b.1[3]).total_cmp(&(a.1[2] * a.1[3])));
        kept.truncate(MOST);
        kept.into_iter()
            .map(|(score, b, p)| {
                Some(Face { x: b[0] / fw, y: b[1] / fh, w: b[2] / fw, h: b[3] / fh, score, code: self.code(rgba, w, h, &p)? })
            })
            .collect()
    }

    fn code(&self, rgba: &[u8], w: usize, h: usize, points: &[f32; 10]) -> Option<Vec<f32>> {
        let face = level(rgba, w, h, points);
        let mut v = self.coder.run(Planes { c: 3, h: 112, w: 112, d: face })?.pop()?.d;
        unit(&mut v);
        Some(v)
    }
}

fn overlap(a: &[f32; 4], b: &[f32; 4]) -> f32 {
    let w = (a[0] + a[2]).min(b[0] + b[2]) - a[0].max(b[0]);
    let h = (a[1] + a[3]).min(b[1] + b[3]) - a[1].max(b[1]);
    if w <= 0.0 || h <= 0.0 {
        return 0.0;
    }
    w * h / (a[2] * a[3] + b[2] * b[3] - w * h)
}

fn unit(v: &mut [f32]) {
    let n = v.iter().map(|x| x * x).sum::<f32>().sqrt().max(1e-9);
    v.iter_mut().for_each(|x| *x /= n);
}

/// The photo at `nw` by `nh`, each new pixel the mean of those it covers.
fn shrink(rgba: &[u8], w: usize, h: usize, nw: usize, nh: usize, mut put: impl FnMut(usize, usize, [f32; 3])) {
    let (rx, ry) = (w as f32 / nw as f32, h as f32 / nh as f32);
    let soft = rx <= 1.0;
    for y in 0..nh {
        let (y0, y1) = ((y as f32 * ry) as usize, (((y + 1) as f32 * ry) as usize).min(h));
        for x in 0..nw {
            if soft {
                put(x, y, at(rgba, w, h, (x as f32 + 0.5) * rx - 0.5, (y as f32 + 0.5) * ry - 0.5));
                continue;
            }
            let (x0, x1) = ((x as f32 * rx) as usize, (((x + 1) as f32 * rx) as usize).min(w));
            let mut s = [0u32; 3];
            let mut n = 0u32;
            for yy in y0..y1.max(y0 + 1) {
                for xx in x0..x1.max(x0 + 1) {
                    let i = (yy * w + xx) * 4;
                    s[0] += rgba[i] as u32;
                    s[1] += rgba[i + 1] as u32;
                    s[2] += rgba[i + 2] as u32;
                    n += 1;
                }
            }
            put(x, y, s.map(|v| v as f32 / n as f32));
        }
    }
}

/// A point between pixels; black outside the photo.
fn at(rgba: &[u8], w: usize, h: usize, x: f32, y: f32) -> [f32; 3] {
    let (x0, y0) = (x.floor(), y.floor());
    let (dx, dy) = (x - x0, y - y0);
    let mut out = [0f32; 3];
    for (ox, oy, k) in [(0, 0, (1.0 - dx) * (1.0 - dy)), (1, 0, dx * (1.0 - dy)), (0, 1, (1.0 - dx) * dy), (1, 1, dx * dy)] {
        let (px, py) = (x0 as i64 + ox, y0 as i64 + oy);
        if k > 0.0 && px >= 0 && py >= 0 && px < w as i64 && py < h as i64 {
            let i = (py as usize * w + px as usize) * 4;
            for c in 0..3 {
                out[c] += rgba[i + c] as f32 * k;
            }
        }
    }
    out
}

/// Where the eyes, nose and corners of the mouth stand in the picture SFace was taught with.
const STAND: [[f32; 2]; 5] = [[38.2946, 51.6963], [73.5318, 51.5014], [56.0252, 71.7366], [41.5493, 92.3655], [70.7299, 92.2041]];

/// The face turned level and brought to 112 by 112, red, green and blue one after another.
fn level(rgba: &[u8], w: usize, h: usize, p: &[f32; 10]) -> Vec<f32> {
    // The turn, size and shift (no stretch) that bring the five points nearest to where they stand (least squares).
    let (mut mx, mut my, mut sx, mut sy) = (0f32, 0f32, 0f32, 0f32);
    for i in 0..5 {
        mx += p[i * 2] / 5.0;
        my += p[i * 2 + 1] / 5.0;
        sx += STAND[i][0] / 5.0;
        sy += STAND[i][1] / 5.0;
    }
    let (mut a, mut b, mut n) = (0f32, 0f32, 0f32);
    for i in 0..5 {
        let (x, y) = (p[i * 2] - mx, p[i * 2 + 1] - my);
        let (u, v) = (STAND[i][0] - sx, STAND[i][1] - sy);
        a += x * u + y * v;
        b += x * v - y * u;
        n += x * x + y * y;
    }
    let (a, b) = (a / n.max(1e-6), b / n.max(1e-6));
    // Turned round: from the 112 picture back to the photo.
    let d = (a * a + b * b).max(1e-9);
    // A big face is read as the mean of a few points for each pixel, so detail doesn't turn into noise.
    let step = 1.0 / d.sqrt();
    let k = (step.round() as usize).clamp(1, 4);
    let mut out = vec![0f32; 3 * 112 * 112];
    for y in 0..112 {
        for x in 0..112 {
            let mut c = [0f32; 3];
            for j in 0..k {
                for i in 0..k {
                    let u = x as f32 + (i as f32 + 0.5) / k as f32 - 0.5 - sx;
                    let v = y as f32 + (j as f32 + 0.5) / k as f32 - 0.5 - sy;
                    let q = at(rgba, w, h, (a * u + b * v) / d + mx, (a * v - b * u) / d + my);
                    for z in 0..3 {
                        c[z] += q[z];
                    }
                }
            }
            for z in 0..3 {
                out[z * 112 * 112 + y * 112 + x] = c[z] / (k * k) as f32;
            }
        }
    }
    out
}

/// What of an album is one's own: the photos it is sure of, and those worth asking about, the likeliest first; each with which of
/// the faces given is the one.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Mine {
    pub sure: Vec<(usize, usize)>,
    pub maybe: Vec<(usize, usize)>,
}

/// As alike as this to the selfie is the same person; as this to everything found so far too; and from here up it is asked.
/// Measured on public photo sets (native/face/README.md): higher misses more, lower shows strangers.
const LIKE: f32 = 0.45;
const GROW: f32 = 0.46;
const ASK: f32 = 0.37;

/// `me`: the selfie's numbers. `faces`: every face of the album, as (photo, numbers). `yes` and `no`: photos already answered for.
/// The surest are found first; what they have in common then finds the harder ones (another angle, other light).
pub fn mine(me: &[f32], faces: &[(usize, &[f32])], yes: &[usize], no: &[usize]) -> Mine {
    if me.len() != CODE {
        return Mine::default();
    }
    let photos = faces.iter().map(|f| f.0 + 1).max().unwrap_or(0);
    // The face in each photo most like `to`; one photo holds one of anyone.
    let best = |to: &[f32], keep: &mut Vec<(f32, usize)>| {
        keep.clear();
        keep.resize(photos, (-1.0, usize::MAX));
        for (i, (p, code)) in faces.iter().enumerate() {
            let s = dot(to, code);
            if s > keep[*p].0 {
                keep[*p] = (s, i);
            }
        }
    };
    let (mut first, mut second) = (vec![], vec![]);
    best(me, &mut first);
    let mut sure: Vec<bool> = (0..photos).map(|p| !no.contains(&p) && (first[p].0 > LIKE || (yes.contains(&p) && first[p].1 != usize::MAX))).collect();
    let mut score: Vec<f32> = first.iter().map(|f| f.0).collect();
    for _ in 0..6 {
        let mut order: Vec<usize> = (0..photos).filter(|p| sure[*p]).collect();
        if order.is_empty() {
            break;
        }
        order.sort_by(|a, b| score[*b].total_cmp(&score[*a]));
        let mut mean = me.to_vec();
        for p in order.iter().take(20) {
            mean.iter_mut().zip(faces[first[*p].1].1).for_each(|(m, c)| *m += c);
        }
        unit(&mut mean);
        best(&mean, &mut second);
        let mut more = false;
        for p in 0..photos {
            let i = second[p].1;
            if i == usize::MAX || no.contains(&p) {
                continue;
            }
            let s = 0.35 * dot(me, faces[i].1).max(0.0) + 0.65 * second[p].0;
            if s > score[p] {
                score[p] = s;
                if !sure[p] {
                    first[p].1 = i;
                }
            }
            if s > GROW && !sure[p] {
                sure[p] = true;
                more = true;
            }
        }
        if !more {
            break;
        }
    }
    let ranked = |want: &dyn Fn(usize) -> bool| {
        let mut l: Vec<usize> = (0..photos).filter(|p| want(*p)).collect();
        l.sort_by(|a, b| score[*b].total_cmp(&score[*a]));
        l.into_iter().map(|p| (p, first[p].1)).collect()
    };
    Mine { sure: ranked(&|p| sure[p]), maybe: ranked(&|p| !sure[p] && score[p] > ASK && !no.contains(&p)) }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Numbers that lean `lean` of the way towards `to`, the rest their own.
    fn face(to: usize, lean: f32, own: usize) -> Vec<f32> {
        let mut v = vec![0f32; CODE];
        v[to] = lean;
        v[40 + own] = (1.0 - lean * lean).sqrt();
        v
    }
    fn album(l: &[Vec<f32>]) -> Vec<(usize, &[f32])> {
        l.iter().enumerate().map(|(i, c)| (i, c.as_slice())).collect()
    }

    #[test]
    fn finds_the_sure_and_asks_about_the_rest() {
        let me = face(0, 1.0, 0);
        let l = [face(0, 0.8, 1), face(1, 0.9, 2), face(0, 0.4, 3), face(0, 0.2, 4)];
        let m = mine(&me, &album(&l), &[], &[]);
        assert_eq!(m.sure, vec![(0, 0)]);
        assert_eq!(m.maybe, vec![(2, 2)]);
    }

    #[test]
    fn what_the_sure_have_in_common_finds_harder_ones() {
        // Another side of the same face: far from the selfie, near the photos the selfie finds.
        let me = face(0, 1.0, 0);
        let mut side = vec![0f32; CODE];
        (side[0], side[7], side[60]) = (0.36, 0.7, 0.6);
        unit(&mut side);
        let mut both = |own: usize| {
            let mut v = vec![0f32; CODE];
            (v[0], v[7], v[70 + own]) = (0.62, 0.6, 0.5);
            unit(&mut v);
            v
        };
        let l = [both(1), both(2), both(3), side.clone(), face(9, 1.0, 5)];
        assert!(dot(&me, &side) < LIKE);
        let m = mine(&me, &album(&l), &[], &[]);
        assert_eq!(m.sure.iter().map(|x| x.0).filter(|p| *p == 3).count(), 1);
        assert!(m.sure.iter().all(|x| x.0 != 4));
    }

    #[test]
    fn answers_are_kept() {
        let me = face(0, 1.0, 0);
        let l = [face(0, 0.8, 1), face(0, 0.39, 2), face(0, 0.4, 3)];
        let m = mine(&me, &album(&l), &[1], &[0]);
        assert!(m.sure.iter().any(|x| x.0 == 1));
        assert!(m.sure.iter().chain(&m.maybe).all(|x| x.0 != 0));
    }

    #[test]
    fn one_face_a_photo() {
        let me = face(0, 1.0, 0);
        let (a, b) = (face(0, 0.6, 1), face(0, 0.9, 2));
        assert_eq!(mine(&me, &[(0, &a), (0, &b)], &[], &[]).sure, vec![(0, 1)]);
    }

    /// The real networks read a picture with nobody in it as empty, and a broken file is refused.
    #[test]
    fn opens_its_file() {
        let file = std::fs::read(concat!(env!("CARGO_MANIFEST_DIR"), "/../../public/face/match-1/faces.bin")).unwrap();
        let f = Finder::new(&file).unwrap();
        assert!(f.read(&[120u8; 300 * 200 * 4], 300, 200).unwrap().is_empty());
        assert!(Finder::new(&file[..file.len() / 2]).is_none());
        assert!(Finder::new(b"PFM1").is_none());
    }
}

#[cfg(target_arch = "wasm32")]
mod web {
    //! The website's side: plain calls and memory, no bindings (public/face/match-1/worker.js).
    use super::*;
    static mut FINDER: Option<Finder> = None;
    static mut OUT: Vec<f32> = Vec::new();

    #[no_mangle]
    pub extern "C" fn room(n: usize) -> *mut u8 {
        let mut v = Vec::<u8>::with_capacity(n);
        let p = v.as_mut_ptr();
        std::mem::forget(v);
        p
    }
    /// # Safety
    /// `p` came from `room(n)`.
    #[no_mangle]
    pub unsafe extern "C" fn free(p: *mut u8, n: usize) {
        drop(Vec::from_raw_parts(p, 0, n));
    }
    /// # Safety
    /// A filled span from `room`.
    #[no_mangle]
    pub unsafe extern "C" fn open(a: *const u8, n: usize) -> i32 {
        match Finder::new(std::slice::from_raw_parts(a, n)) {
            Some(f) => {
                *&raw mut FINDER = Some(f);
                1
            }
            None => 0,
        }
    }
    /// How many faces, each 5 + 128 numbers at `out()`; -1 when it couldn't be read.
    /// # Safety
    /// `p` is a filled span of `w * h * 4` from `room`.
    #[no_mangle]
    pub unsafe extern "C" fn read(p: *const u8, w: usize, h: usize) -> i32 {
        let Some(f) = (*&raw mut FINDER).as_ref() else { return -1 };
        let Some(l) = f.read(std::slice::from_raw_parts(p, w * h * 4), w, h) else { return -1 };
        let out = &mut *&raw mut OUT;
        out.clear();
        for q in &l {
            out.extend([q.x, q.y, q.w, q.h, q.score]);
            out.extend(&q.code);
        }
        l.len() as i32
    }
    /// `p`: the selfie's numbers, then each face's photo and numbers, then the photos said yes to, then no. Answers how many are
    /// sure; `out()` holds those (the photo, then which face), a count of the maybes, and them.
    /// # Safety
    /// `p` is a filled span of f32 from `room`, 4-aligned.
    #[no_mangle]
    pub unsafe extern "C" fn sort(p: *const f32, faces: usize, yes: usize, no: usize) -> i32 {
        let v = std::slice::from_raw_parts(p, CODE + faces * (CODE + 1) + yes + no);
        let (me, rest) = v.split_at(CODE);
        let (fs, rest) = rest.split_at(faces * (CODE + 1));
        let l: Vec<(usize, &[f32])> = fs.chunks(CODE + 1).map(|c| (c[0] as usize, &c[1..])).collect();
        let n: Vec<usize> = rest.iter().map(|x| *x as usize).collect();
        let m = mine(me, &l, &n[..yes], &n[yes..]);
        let out = &mut *&raw mut OUT;
        out.clear();
        out.extend(m.sure.iter().flat_map(|x| [x.0 as f32, x.1 as f32]));
        out.push(m.maybe.len() as f32);
        out.extend(m.maybe.iter().flat_map(|x| [x.0 as f32, x.1 as f32]));
        m.sure.len() as i32
    }
    #[no_mangle]
    pub extern "C" fn out() -> *const f32 {
        unsafe { (*&raw const OUT).as_ptr() }
    }
}
