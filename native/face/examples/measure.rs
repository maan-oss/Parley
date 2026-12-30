//! How well albums sort, on photos of known people: a file with a line for each, `name<tab>photo`. Every album has `people` guests
//! with up to eight photos each; one more photo of the first is the selfie. native/face/README.md has what it said.
use std::collections::BTreeMap;
fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let people: usize = a[2].parse().unwrap();
    let f = parley_face::Finder::new(&std::fs::read(&a[0]).unwrap()).unwrap();
    let mut by: BTreeMap<String, Vec<Vec<f32>>> = BTreeMap::new();
    let (mut read, mut none) = (0, 0);
    for l in std::fs::read_to_string(&a[1]).unwrap().lines() {
        let (n, p) = l.split_once('\t').unwrap();
        let Ok(i) = image::open(p) else { continue };
        let mut i = i.to_rgba8();
        // A picture cut right to the face has no room round it to be found in.
        if i.width() < 200 {
            let mut big = image::RgbaImage::new(i.width() * 2, i.height() * 2);
            image::imageops::overlay(&mut big, &i, i.width() as i64 / 2, i.height() as i64 / 2);
            i = big;
        }
        read += 1;
        match f.read(i.as_raw(), i.width() as usize, i.height() as usize).unwrap().into_iter().next() {
            Some(q) => by.entry(n.into()).or_default().push(q.code),
            None => none += 1,
        }
    }
    let l: Vec<&Vec<Vec<f32>>> = by.values().filter(|v| v.len() >= 6).collect();
    let mut seed = 7u64;
    let mut roll = |n: usize| {
        seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((seed >> 33) as usize) % n
    };
    let (mut found, mut all, mut wrong, mut shown, mut asked, mut askright, mut empty) = (0, 0, 0, 0, 0, 0, 0);
    let rounds = 300;
    for _ in 0..rounds {
        let mut who: Vec<usize> = (0..l.len()).collect();
        for i in 0..people.min(l.len()) {
            let j = i + roll(l.len() - i);
            who.swap(i, j);
        }
        who.truncate(people);
        let own = l[who[0]];
        let me = roll(own.len());
        let mut pool: Vec<(usize, &[f32])> = vec![];
        for (i, c) in own.iter().enumerate().filter(|(i, _)| *i != me).take(8) {
            let _ = i;
            pool.push((pool.len(), c));
        }
        let mine = pool.len();
        for w in &who[1..] {
            for c in l[*w].iter().take(8) {
                pool.push((pool.len(), c));
            }
        }
        let m = parley_face::mine(&own[me], &pool, &[], &[]);
        all += mine;
        shown += m.sure.len();
        found += m.sure.iter().filter(|p| p.0 < mine).count();
        wrong += m.sure.iter().filter(|p| p.0 >= mine).count();
        asked += m.maybe.len();
        askright += m.maybe.iter().filter(|p| p.0 < mine).count();
        empty += m.sure.is_empty() as usize;
    }
    let r = |a: usize, b: usize| 100.0 * a as f64 / b.max(1) as f64;
    println!("{} photos read, {none} with no face; {} people\n{people} guests: finds {:.1}% (with those it asks about {:.1}%), {:.1}% of those shown are right, {:.2} wrong an album, asks about {:.1}, nothing at first in {:.1}%", read, l.len(), r(found, all), r(found + askright, all), r(shown - wrong, shown), wrong as f64 / rounds as f64, asked as f64 / rounds as f64, r(empty, rounds));
}
