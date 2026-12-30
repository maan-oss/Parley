//! Reads photos from the command line, one line of numbers for each face: `cargo run --release --example read public/face/match-1/faces.bin photo…`
use std::time::Instant;
fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let t = Instant::now();
    let f = parley_face::Finder::new(&std::fs::read(&a[0]).unwrap()).unwrap();
    eprintln!("open {:?}", t.elapsed());
    for p in &a[1..] {
        let Ok(i) = image::open(p) else { continue };
        let i = i.to_rgba8();
        let t = Instant::now();
        let l = f.read(i.as_raw(), i.width() as usize, i.height() as usize).unwrap();
        eprintln!("{p} {} faces {:?}", l.len(), t.elapsed());
        for q in l {
            println!("{p}\t{:.4} {:.4} {:.4} {:.4} {:.3}\t{}", q.x, q.y, q.w, q.h, q.score, q.code.iter().map(|v| format!("{v:.5}")).collect::<Vec<_>>().join(" "));
        }
    }
}
