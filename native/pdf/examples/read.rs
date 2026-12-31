//! What is read of each PDF given: cargo run --example read a.pdf b.pdf
fn main() {
    if std::env::var("LOUD").is_err() { std::panic::set_hook(Box::new(|_| {})); }
    for f in std::env::args().skip(1) {
        let b = std::fs::read(&f).unwrap();
        let t = std::time::Instant::now();
        let r = std::thread::Builder::new().stack_size(16 << 20).spawn(move || parley_pdf::read(&b)).unwrap().join().unwrap();
        match r {
            Ok(p) => {
                println!("{f}: {} pages, {} lines, {} letters, {:?}", p.len(), p.iter().map(|p| p.segs.len()).sum::<usize>(), p.iter().flat_map(|p| &p.segs).map(|s| s.text.len()).sum::<usize>(), t.elapsed());
                if std::env::var("SHOW").is_ok() { for (i, p) in p.iter().enumerate() { for s in &p.segs { println!("  {} [{},{} {}x{}] {}", i + 1, s.x, s.y, s.w, s.h, s.text); } } }
                if let Ok(o) = std::env::var("JSON") { std::fs::write(o, parley_pdf::to_json(&p).to_string()).unwrap(); }
            }
            Err(e) => println!("{f}: {e:?} {:?}", t.elapsed()),
        }
    }
}
