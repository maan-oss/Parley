//! Ask your PDFs (native/pdf) for the apps: a PDF's words and where they stand, and where in some PDFs a question is answered.
use parley_pdf::{find, from_json, hits_json, read, to_json, Why};

/// A PDF's words, as JSON to keep and to ask (native/pdf to_json); or why there are none: "locked", "broken", or "picture" where it
/// has pages and not a word on them.
#[derive(uniffi::Record)]
pub struct PdfWords {
    pub words: String,
    pub why: String,
    pub pages: u32,
}
#[derive(uniffi::Record)]
pub struct PdfAsked {
    pub name: String,
    pub words: String,
}

/// Off to the side with room to go deep, and back with nothing if it stops: PDFs come from anyone.
fn aside<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> Option<T> {
    std::thread::Builder::new().stack_size(16 << 20).spawn(f).ok()?.join().ok()
}

#[uniffi::export]
pub fn pdf_read(path: String) -> PdfWords {
    let none = |why: &str| PdfWords { words: "[]".into(), why: why.into(), pages: 0 };
    let Ok(bytes) = std::fs::read(&path) else { return none("broken") };
    match aside(move || read(&bytes)) {
        Some(Ok(pages)) => PdfWords { why: if pages.iter().all(|p| p.segs.is_empty()) { "picture".into() } else { String::new() }, pages: pages.len() as u32, words: to_json(&pages).to_string() },
        Some(Err(Why::Locked)) => none("locked"),
        _ => none("broken"),
    }
}
/// The places that answer, the best first, as JSON (native/pdf hits_json, each with its page's `w` and `h` and the PDF's `pages`).
#[uniffi::export]
pub fn pdf_find(question: String, docs: Vec<PdfAsked>) -> String {
    aside(move || {
        let docs: Vec<_> = docs.into_iter().map(|d| (d.name, from_json(&serde_json::from_str(&d.words).unwrap_or_default()))).collect();
        let mut v = hits_json(&find(&question, &docs));
        for h in v.as_array_mut().into_iter().flatten() {
            let (d, p) = (h["doc"].as_u64().unwrap_or(0) as usize, h["page"].as_u64().unwrap_or(0) as usize);
            h["w"] = docs[d].1[p].w.into();
            h["h"] = docs[d].1[p].h.into();
            h["pages"] = docs[d].1.len().into();
        }
        v.to_string()
    })
    .unwrap_or_else(|| "[]".into())
}

#[cfg(test)]
mod tests {
    #[test]
    fn asks_a_file() {
        let at = concat!(env!("CARGO_MANIFEST_DIR"), "/../pdf/samples/");
        let r = super::pdf_read(format!("{at}Lease - 14 Banksia St.pdf"));
        assert_eq!((r.why.as_str(), r.pages), ("", 3));
        let hits = super::pdf_find("how much is the bond".into(), vec![super::PdfAsked { name: "Lease".into(), words: r.words }]);
        assert!(hits.contains("\"$2,560\"") && hits.contains("\"pages\":3"), "{hits}");
        assert_eq!(super::pdf_read(format!("{at}make.mjs")).why, "broken");
    }
}
