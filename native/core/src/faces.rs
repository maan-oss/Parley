//! Photos of me (native/face) for the apps: the two networks opened once and shared by every thread that reads a photo.
use parley_face::Finder;
use std::sync::RwLock;

static FINDER: RwLock<Option<Finder>> = RwLock::new(None);

/// A face in a photo: its box, 0 to 1 of the photo, and its 128 numbers.
#[derive(uniffi::Record)]
pub struct FoundFace {
    pub x: f32,
    pub y: f32,
    pub w: f32,
    pub h: f32,
    pub code: Vec<f32>,
}
/// A face and which photo of the album it is in.
#[derive(uniffi::Record)]
pub struct FaceIn {
    pub photo: u32,
    pub code: Vec<f32>,
}
/// Which of the faces given are one's own, the likeliest first, and which to ask about.
#[derive(uniffi::Record)]
pub struct FacesSorted {
    pub sure: Vec<u32>,
    pub maybe: Vec<u32>,
}

/// `file`: public/face/match-1/faces.bin. False when it isn't one, or isn't whole.
#[uniffi::export]
pub fn face_open(file: Vec<u8>) -> bool {
    let finder = Finder::new(&file);
    let ok = finder.is_some();
    if let Ok(mut f) = FINDER.write() {
        *f = finder;
    }
    ok
}
/// Lets the networks go (some 40 MB).
#[uniffi::export]
pub fn face_close() {
    if let Ok(mut f) = FINDER.write() {
        *f = None;
    }
}
/// Every face in a photo (its pixels, upright, four bytes each), the biggest first; None when it couldn't be read.
#[uniffi::export]
pub fn face_read(rgba: Vec<u8>, w: u32, h: u32) -> Option<Vec<FoundFace>> {
    let f = FINDER.read().ok()?;
    Some(f.as_ref()?.read(&rgba, w as usize, h as usize)?.into_iter().map(|q| FoundFace { x: q.x, y: q.y, w: q.w, h: q.h, code: q.code }).collect())
}
#[uniffi::export]
pub fn face_sort(me: Vec<f32>, faces: Vec<FaceIn>, yes: Vec<u32>, no: Vec<u32>) -> FacesSorted {
    let l: Vec<(usize, &[f32])> = faces.iter().filter(|f| f.code.len() == parley_face::CODE).map(|f| (f.photo as usize, f.code.as_slice())).collect();
    if l.len() != faces.len() {
        return FacesSorted { sure: vec![], maybe: vec![] };
    }
    let n = |v: Vec<u32>| v.into_iter().map(|x| x as usize).collect::<Vec<_>>();
    let m = parley_face::mine(&me, &l, &n(yes), &n(no));
    FacesSorted { sure: m.sure.into_iter().map(|x| x.1 as u32).collect(), maybe: m.maybe.into_iter().map(|x| x.1 as u32).collect() }
}
