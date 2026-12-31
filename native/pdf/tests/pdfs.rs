//! The sample papers, read and asked (samples/questions.json: question, paper, page, answer; page 0 = nothing answers it).
use parley_pdf::{find, read, Page, Why};
fn dir() -> String { concat!(env!("CARGO_MANIFEST_DIR"), "/samples").into() }
fn docs() -> Vec<(String, Vec<Page>)> {
    let mut d: Vec<_> = std::fs::read_dir(dir()).unwrap().filter_map(|f| { let p = f.unwrap().path(); (p.extension()? == "pdf").then(|| (p.file_stem().unwrap().to_string_lossy().into_owned(), read(&std::fs::read(&p).unwrap()).unwrap())) }).collect();
    d.sort_by(|a, b| a.0.cmp(&b.0));
    d
}
#[test]
fn answers() {
    let docs = docs();
    let cases: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(format!("{}/questions.json", dir())).unwrap()).unwrap();
    let mut wrong = Vec::new();
    for c in cases.as_array().unwrap() {
        let (q, doc, page, want) = (c[0].as_str().unwrap(), c[1].as_str().unwrap(), c[2].as_u64().unwrap() as usize, c[3].as_str().unwrap());
        let h = find(q, &docs);
        let good = if page == 0 { h.is_empty() } else { h.first().is_some_and(|h| docs[h.doc].0.starts_with(doc) && h.page + 1 == page && (want.is_empty() || want.split('|').any(|w| h.answer == w))) };
        if !good { wrong.push(format!("{q}: {:?}", h.first().map(|h| (&docs[h.doc].0, h.page + 1, &h.answer)))) }
        for h in &h { assert!(!h.line.is_empty() && !h.mark.is_empty() && h.line.iter().chain(&h.mark).all(|b| b[0] >= 0 && b[1] >= 0 && b[2] > 0 && b[3] > 0 && b[0] + b[2] <= 10000 && b[1] + b[3] <= 10000), "{q}: {h:?}") }
    }
    assert!(wrong.is_empty(), "{wrong:#?}");
}
#[test]
fn reads_hindi() {
    let d = docs();
    let all: String = d.iter().find(|d| d.0.starts_with("किराया")).unwrap().1[0].segs.iter().map(|s| s.text.clone() + "\n").collect();
    for w in ["किरायेदार का नाम", "अनिता वर्मा", "शांति नगर, इंदौर", "सुरक्षा जमा"] { assert!(all.contains(w), "{w}: {all}") }
}
#[test]
fn survives_rubbish() {
    assert_eq!(read(b"not a pdf").unwrap_err(), Why::Broken);
    let b = std::fs::read(format!("{}/School newsletter.pdf", dir())).unwrap();
    for k in 1..40 {
        // Cut short, and with bytes changed: a reason or some words, never a crash.
        let _ = read(&b[..b.len() * k / 40]);
        let mut c = b.clone();
        for i in (k * 97..c.len()).step_by(1009) { c[i] = c[i].wrapping_add(k as u8) }
        let _ = read(&c);
    }
}
