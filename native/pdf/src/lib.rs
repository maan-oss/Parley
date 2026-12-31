//! Ask My Chats for PDFs. `read` turns a PDF into its words and where each letter stands on the page. `find` takes a question and some read PDFs and answers with the places that answer it: the
//! line, the few words in it that are the answer, and the boxes to draw a highlighter over. No model, no network, nothing leaves.

mod find;
mod read;

pub use find::{find, Hit};
pub use read::{read, Why};

/// A run of words on one line: its letters, its box, and where each letter starts, all in ten-thousandths of the page as it is shown.
#[derive(Clone, Debug, Default)]
pub struct Seg {
    pub text: String,
    pub x: i32,
    pub y: i32,
    pub w: i32,
    pub h: i32,
    /// Where each letter starts, and the last ends: one more than there are letters.
    pub at: Vec<i32>,
}
#[derive(Clone, Debug, Default)]
pub struct Page {
    /// The page's own size in points, as it is shown.
    pub w: f64,
    pub h: f64,
    pub segs: Vec<Seg>,
}

use serde_json::{json, Value};

pub fn to_json(pages: &[Page]) -> Value {
    Value::Array(pages.iter().map(|p| json!({ "w": p.w, "h": p.h, "l": p.segs.iter().map(|s| json!([s.text, s.x, s.y, s.w, s.h, s.at])).collect::<Vec<_>>() })).collect())
}
pub fn from_json(v: &Value) -> Vec<Page> {
    let n = |v: &Value| v.as_f64().unwrap_or(0.0) as i32;
    v.as_array().into_iter().flatten().map(|p| Page {
        w: p["w"].as_f64().unwrap_or(1.0),
        h: p["h"].as_f64().unwrap_or(1.0),
        segs: p["l"].as_array().into_iter().flatten().map(|s| Seg { text: s[0].as_str().unwrap_or("").to_string(), x: n(&s[1]), y: n(&s[2]), w: n(&s[3]), h: n(&s[4]), at: s[5].as_array().into_iter().flatten().map(n).collect() }).collect(),
    }).collect()
}
pub fn hits_json(hits: &[Hit]) -> Value {
    let boxes = |b: &[[i32; 4]]| Value::Array(b.iter().map(|x| json!(x)).collect());
    Value::Array(hits.iter().map(|h| json!({ "doc": h.doc, "page": h.page, "text": h.text, "answer": h.answer, "line": boxes(&h.line), "mark": boxes(&h.mark), "sure": h.sure, "score": (h.score * 1000.0).round() / 1000.0 })).collect())
}

#[cfg(target_arch = "wasm32")]
mod web {
    //! The website's side: plain calls and memory, no bindings (lib/pdf-ask.ts).
    static mut OUT: Vec<u8> = Vec::new();
    #[no_mangle]
    pub extern "C" fn room(n: usize) -> *mut u8 {
        let mut v = Vec::<u8>::with_capacity(n);
        let p = v.as_mut_ptr();
        std::mem::forget(v);
        p
    }
    #[no_mangle]
    pub extern "C" fn out() -> *const u8 {
        unsafe { (*&raw const OUT).as_ptr() }
    }
    /// A PDF's bytes at `p`: its pages as JSON, or "locked" or "broken" in quotes.
    /// # Safety
    /// As `ask`.
    #[no_mangle]
    pub unsafe extern "C" fn read(p: *mut u8, n: usize) -> usize {
        let given = Vec::from_raw_parts(p, n, n);
        *&raw mut OUT = match super::read(&given) { Ok(p) => super::to_json(&p).to_string(), Err(super::Why::Locked) => "\"locked\"".into(), Err(_) => "\"broken\"".into() }.into_bytes();
        (*&raw const OUT).len()
    }
    /// {q, docs: [{name, pages}]} as JSON at `p` (from `room(n)`, taken back here); how long the answer at `out()` is.
    /// # Safety
    /// `p` is a filled span of `n` from `room(n)`.
    #[no_mangle]
    pub unsafe extern "C" fn ask(p: *mut u8, n: usize) -> usize {
        let given = Vec::from_raw_parts(p, n, n);
        let v: serde_json::Value = serde_json::from_slice(&given).unwrap_or_default();
        let docs: Vec<(String, Vec<super::Page>)> = v["docs"].as_array().into_iter().flatten().map(|d| (d["name"].as_str().unwrap_or("").to_string(), super::from_json(&d["pages"]))).collect();
        *&raw mut OUT = super::hits_json(&super::find(v["q"].as_str().unwrap_or(""), &docs)).to_string().into_bytes();
        (*&raw const OUT).len()
    }
}

/// lopdf asks for chance only to lock a PDF, which is never done here: on the web there is none to give.
#[cfg(all(target_arch = "wasm32", getrandom_backend = "custom"))]
#[no_mangle]
unsafe extern "Rust" fn __getrandom_v03_custom(_: *mut u8, _: usize) -> Result<(), getrandom::Error> {
    Err(getrandom::Error::UNSUPPORTED)
}
