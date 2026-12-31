//! Asks the sample papers the sample questions: cargo run --example ask [question]
fn main() {
    let dir = concat!(env!("CARGO_MANIFEST_DIR"), "/samples");
    let mut docs: Vec<(String, Vec<parley_pdf::Page>)> = std::fs::read_dir(dir).unwrap().filter_map(|f| { let p = f.unwrap().path(); (p.extension()? == "pdf").then(|| (p.file_stem().unwrap().to_string_lossy().into_owned(), parley_pdf::read(&std::fs::read(&p).unwrap()).unwrap())) }).collect();
    docs.sort_by(|a, b| a.0.cmp(&b.0));
    let show = |q: &str| { let h = parley_pdf::find(q, &docs); for h in h.iter().take(3) { println!("    {}{:.2} {} p{} [{}] {}", if h.sure { "" } else { "~" }, h.score, docs[h.doc].0, h.page + 1, h.answer, h.text); } h };
    if let Some(q) = std::env::args().nth(1) { show(&q); return }
    let cases: serde_json::Value = serde_json::from_str(&std::fs::read_to_string(std::env::var("CASES").unwrap_or(format!("{dir}/questions.json"))).unwrap()).unwrap();
    let (mut ok, mut n) = (0, 0);
    for c in cases.as_array().unwrap() {
        let (q, doc, page, want) = (c[0].as_str().unwrap(), c[1].as_str().unwrap(), c[2].as_u64().unwrap() as usize, c[3].as_str().unwrap());
        println!("{q}");
        let h = show(q);
        let good = if page == 0 { h.is_empty() } else { h.first().is_some_and(|h| docs[h.doc].0.starts_with(doc) && h.page + 1 == page && (want.is_empty() || want.split('|').any(|w| h.answer == w))) };
        println!("  {}", if good { "OK" } else { "-- WRONG" });
        n += 1; ok += good as usize;
    }
    println!("{ok} of {n}");
}
