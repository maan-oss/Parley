//! A PDF's words and where they stand. Files come from anyone, so a page that can't be read is passed over and not the file, and it all
//! stops at a time and a size.

use crate::{Page, Seg};
use lopdf::{Dictionary, Document, Object, ObjectId};
use pdf_extract::{output_doc_page, MediaBox, OutputDev, OutputError, Transform};
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::time::Duration;
#[cfg(not(target_arch = "wasm32"))]
use std::time::Instant;
/// The web gives plain WebAssembly no clock: there, the page stops a worker that takes too long.
#[cfg(target_arch = "wasm32")]
#[derive(Clone, Copy, PartialEq, PartialOrd)]
struct Instant(u8);
#[cfg(target_arch = "wasm32")]
impl Instant {
    fn now() -> Self { Instant(0) }
}
#[cfg(target_arch = "wasm32")]
impl std::ops::Add<Duration> for Instant {
    type Output = Self;
    fn add(self, _: Duration) -> Self { Instant(1) }
}

const PAGES: usize = 400;
const LETTERS: usize = 2_000_000;
const TIME: Duration = Duration::from_secs(20);

#[derive(Debug, PartialEq, Clone, Copy)]
pub enum Why {
    /// Not a PDF, or one that is broken.
    Broken,
    /// It opens with a password.
    Locked,
}

#[derive(Clone)]
struct Letter {
    c: String,
    /// Where it starts and ends along its line and the line's height over the page's foot, in the page's own points, and how large it is.
    x0: f64,
    y0: f64,
    x1: f64,
    y1: f64,
    size: f64,
}

struct Taken {
    letters: Vec<Letter>,
    till: Instant,
}
impl OutputDev for Taken {
    fn begin_page(&mut self, _: u32, _: &MediaBox, _: Option<(f64, f64, f64, f64)>) -> Result<(), OutputError> { Ok(()) }
    fn end_page(&mut self) -> Result<(), OutputError> { Ok(()) }
    fn begin_word(&mut self) -> Result<(), OutputError> { Ok(()) }
    fn end_word(&mut self) -> Result<(), OutputError> { Ok(()) }
    fn end_line(&mut self) -> Result<(), OutputError> { Ok(()) }
    fn output_character(&mut self, trm: &Transform, width: f64, _: f64, font_size: f64, c: &str) -> Result<(), OutputError> {
        if self.letters.len() > LETTERS || (self.letters.len() % 512 == 0 && Instant::now() > self.till) {
            return Err(OutputError::from(std::io::Error::other("too long")));
        }
        // A letter lies along its transform's first row, `width` of the font's size long, and stands along the second.
        let (ax, ay) = (trm.m11 * font_size, trm.m12 * font_size);
        let up = (trm.m21 * trm.m21 + trm.m22 * trm.m22).sqrt() * font_size.abs();
        if !(up.is_finite() && trm.m31.is_finite() && trm.m32.is_finite()) || up <= 0.0 {
            return Ok(());
        }
        self.letters.push(Letter { c: c.to_string(), x0: trm.m31, y0: trm.m32, x1: trm.m31 + ax * width, y1: trm.m32 + ay * width, size: up });
        Ok(())
    }
}

fn inherited<'a>(doc: &'a Document, page: &'a Dictionary, key: &[u8]) -> Option<&'a Object> {
    let mut at = page;
    for _ in 0..32 {
        if let Ok(v) = at.get(key) {
            return doc.dereference(v).ok().map(|x| x.1);
        }
        at = at.get(b"Parent").ok().and_then(|p| doc.dereference(p).ok()).and_then(|x| x.1.as_dict().ok())?;
    }
    None
}
fn rect(doc: &Document, page: &Dictionary, key: &[u8]) -> Option<[f64; 4]> {
    let a = inherited(doc, page, key)?.as_array().ok()?;
    let n: Vec<f64> = a.iter().filter_map(|v| doc.dereference(v).ok().and_then(|x| x.1.as_float().ok())).map(|f| f as f64).collect();
    (n.len() == 4).then(|| [n[0].min(n[2]), n[1].min(n[3]), n[0].max(n[2]), n[1].max(n[3])])
}

pub fn read(bytes: &[u8]) -> Result<Vec<Page>, Why> {
    let till = Instant::now() + TIME;
    let doc = catch_unwind(AssertUnwindSafe(|| Document::load_mem(bytes))).map_err(|_| Why::Broken)?;
    let mut doc = doc.map_err(|e| if format!("{e:?}").to_lowercase().contains("password") { Why::Locked } else { Why::Broken })?;
    if doc.is_encrypted() {
        // Most are only kept from being changed, and open with no password.
        let open = catch_unwind(AssertUnwindSafe(|| doc.decrypt("").is_ok())).unwrap_or(false);
        if !open {
            return Err(Why::Locked);
        }
    }
    let pages: Vec<(u32, ObjectId)> = catch_unwind(AssertUnwindSafe(|| doc.get_pages().into_iter().collect())).map_err(|_| Why::Broken)?;
    if pages.is_empty() {
        return Err(Why::Broken);
    }
    let mut out = Vec::new();
    for (n, id) in pages.into_iter().take(PAGES) {
        let mut got = Taken { letters: Vec::new(), till };
        if Instant::now() < till {
            let done = catch_unwind(AssertUnwindSafe(|| output_doc_page(&doc, &mut got, n)));
            if cfg!(debug_assertions) && std::env::var("LOUD").is_ok() {
                eprintln!("page {n}: {done:?}");
            }
        }
        let none = Dictionary::new();
        let dict = doc.get_object(id).and_then(|o| o.as_dict()).unwrap_or(&none);
        let media = rect(&doc, dict, b"MediaBox").unwrap_or([0.0, 0.0, 612.0, 792.0]);
        // What is shown of a page is its crop box, turned.
        let b = rect(&doc, dict, b"CropBox").map(|c| [c[0].max(media[0]), c[1].max(media[1]), c[2].min(media[2]), c[3].min(media[3])]).filter(|c| c[2] - c[0] > 1.0 && c[3] - c[1] > 1.0).unwrap_or(media);
        let turn = inherited(&doc, dict, b"Rotate").and_then(|r| r.as_i64().ok()).unwrap_or(0).rem_euclid(360) / 90;
        out.push(lay(got.letters, b, turn));
    }
    Ok(out)
}

/// A sign that belongs to the letter before it.
fn joins(c: char) -> bool {
    let c = c as u32;
    (0x300..0x370).contains(&c) || ((0x900..0xd80).contains(&c) && matches!(c & 0x7f, 0x00..=0x03 | 0x3c | 0x3e..=0x4d))
}
/// The short i of Hindi, Gujarati and their kin is drawn before the letter it is said after, and a file may give it in the order it is
/// drawn: put back in the order it is written, so words can be found.
fn in_order(run: &mut [(String, f64, f64)]) {
    let short_i = |s: &str| s.chars().count() == 1 && s.chars().all(|c| { let c = c as u32; (0x900..0xd80).contains(&c) && c & 0x7f == 0x3f });
    let letter = |s: &str| s.chars().next().is_some_and(|c| { let c = c as u32; (0x900..0xd80).contains(&c) && (0x15..=0x39).contains(&(c & 0x7f)) });
    let halant = |s: &str| s.chars().last().is_some_and(|c| { let c = c as u32; (0x900..0xd80).contains(&c) && c & 0x7f == 0x4d });
    let mut i = 0;
    while i + 1 < run.len() {
        let after = i > 0 && letter(&run[i - 1].0) && !halant(&run[i - 1].0) && run[i].1 + 0.01 >= run[i - 1].2 && i + 1 < run.len() && !letter(&run[i + 1].0);
        if short_i(&run[i].0) && letter(&run[i + 1].0) && !after {
            let mut j = i + 1;
            while j + 1 < run.len() && (halant(&run[j].0) && letter(&run[j + 1].0) || halant(&run[j + 1].0) && run[j + 1].0.chars().count() == 1) {
                j += 1;
            }
            run[i..=j].rotate_left(1);
            i = j;
        }
        i += 1;
    }
}

/// The letters as lines on the page as it is shown.
fn lay(letters: Vec<Letter>, b: [f64; 4], turn: i64) -> Page {
    let (bw, bh) = ((b[2] - b[0]).max(1.0), (b[3] - b[1]).max(1.0));
    let (w, h) = if turn % 2 == 1 { (bh, bw) } else { (bw, bh) };
    let shown = |x: f64, y: f64| -> (f64, f64) {
        let (x, y) = (x - b[0], y - b[1]);
        match turn {
            1 => (y, x),
            2 => (bw - x, y),
            3 => (bh - y, bw - x),
            _ => (x, bh - y),
        }
    };
    let mut segs: Vec<Seg> = Vec::new();
    let mut run: Vec<(String, f64, f64)> = Vec::new();
    let (mut base, mut size) = (0.0f64, 0.0f64);
    let flush = |run: &mut Vec<(String, f64, f64)>, base: f64, size: f64, segs: &mut Vec<Seg>| {
        while run.last().is_some_and(|r| r.0.trim().is_empty()) {
            run.pop();
        }
        if run.iter().any(|r| !r.0.trim().is_empty()) {
            let k = |v: f64, of: f64| (v / of * 10000.0).round() as i32;
            in_order(run);
            let (mut text, mut at) = (String::new(), Vec::new());
            for (c, x0, x1) in run.iter() {
                let n = c.chars().count().max(1);
                for (i, ch) in c.chars().enumerate() {
                    text.push(ch);
                    at.push(k(x0 + (x1 - x0) * i as f64 / n as f64, w));
                }
            }
            let end = run.iter().fold(f64::MIN, |a, r| a.max(r.2));
            at.push(k(end, w));
            let (x, top) = (run[0].1, base - size * 0.8);
            if end > 0.0 && x < w && top < h && base > 0.0 {
                segs.push(Seg { text, x: k(x, w), y: k(top, h), w: k(end - x, w), h: k(size * 1.04, h), at });
            }
        }
        run.clear();
    };
    for l in letters {
        let ((x0, y0), (x1, y1)) = (shown(l.x0, l.y0), shown(l.x1, l.y1));
        // Words that run up or down the page (a margin's stamp) aren't read.
        if (y1 - y0).abs() > (x1 - x0).abs() && (x1 - x0).abs() + (y1 - y0).abs() > 0.01 {
            continue;
        }
        let (x0, x1) = (x0.min(x1), x0.max(x1));
        if l.c == pdf_extract::MORE {
            if let Some(last) = run.last_mut().filter(|r| x0 - r.2 < l.size && x1 > r.2) { last.2 = x1 }
            continue;
        }
        let c: String = l.c.chars().filter(|c| !c.is_control() && *c != '\u{fffd}' && *c != '\u{ad}').map(|c| if c.is_whitespace() { ' ' } else { c }).collect();
        let c = match c.as_str() { "\u{fb00}" => "ff".into(), "\u{fb01}" => "fi".into(), "\u{fb02}" => "fl".into(), "\u{fb03}" => "ffi".into(), "\u{fb04}" => "ffl".into(), _ => c };
        if c.is_empty() {
            continue;
        }
        if let Some(last) = run.last() {
            let gap = x0 - last.2;
            let s = size.max(l.size);
            if (y0 - base).abs() > s * 0.35 || gap > s * 1.6 || gap < -s * 0.6 {
                flush(&mut run, base, size, &mut segs);
            } else if gap > s * 0.17 && !last.0.ends_with(' ') && c != " " && !c.starts_with(joins) {
                let from = last.2;
                run.push((" ".into(), from, x0));
            }
        }
        if run.is_empty() {
            if c == " " {
                continue;
            }
            base = y0;
            size = l.size;
        }
        size = size.max(l.size);
        run.push((c, x0, x1.max(x0)));
    }
    flush(&mut run, base, size, &mut segs);
    // Bold made by printing twice.
    segs.dedup_by(|a, b| a.text == b.text && (a.x - b.x).abs() < 40 && (a.y - b.y).abs() < 40);
    Page { w, h, segs }
}
