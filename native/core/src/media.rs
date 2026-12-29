//! Sealed files (lib/e2e/media.ts, lib/e2e/chunks.ts). A file's key travels inside the message that points to it.
//! Format 1: the file is nonce (12 bytes) + AES-256-GCM ciphertext. Format 2: parts of 4 MiB, each sealed with nonce
//! prefix(8) + part index (u32 BE) and additional data index, part count, size (hi, lo), all u32 BE.

use crate::b64;
use crate::model::MediaRef;
use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use serde_json::Value;

pub const PART_BYTES: usize = 4 * 1024 * 1024;
const TAG_BYTES: usize = 16;
/// The most one request may carry (lib/e2e/chunks.ts SINGLE_FILE_BYTES): larger files go in parts.
pub const SINGLE_FILE_BYTES: usize = 12 * 1024 * 1024;

/// A large file's key and layout (format 2): parts of 4 MiB, each sealed on its own.
pub struct Parted {
    cipher: Aes256Gcm,
    prefix: [u8; 8],
    pub size: usize,
    pub parts: usize,
}

impl Parted {
    pub fn part_count(size: usize) -> usize {
        size.div_ceil(PART_BYTES).max(1)
    }

    /// A new key for a file of `size` bytes: the layout, and its record as a message carries it.
    pub fn new(size: usize, mime: &str) -> (Parted, Value) {
        let key = crate::util::random_bytes(32);
        let mut prefix = [0u8; 8];
        prefix.copy_from_slice(&crate::util::random_bytes(8));
        let parts = Self::part_count(size);
        let record = serde_json::json!({ "k": b64::padded(&key), "t": mime, "format": 2, "size": size, "parts": parts, "prefix": b64::padded(&prefix) });
        (Parted { cipher: Aes256Gcm::new_from_slice(&key).expect("a 32-byte key"), prefix, size, parts }, record)
    }

    /// The layout a key record describes, when it is a format 2 one.
    pub fn of(record: &Value) -> Option<Parted> {
        if record.get("format").and_then(|f| f.as_i64()) != Some(2) {
            return None;
        }
        let key = b64::decode(record.get("k")?.as_str()?)?;
        let size = record.get("size")?.as_u64()? as usize;
        let parts = record.get("parts")?.as_u64()? as usize;
        let raw = b64::decode(record.get("prefix")?.as_str()?)?;
        if raw.len() != 8 || parts != Self::part_count(size) || size == 0 {
            return None;
        }
        let mut prefix = [0u8; 8];
        prefix.copy_from_slice(&raw);
        Some(Parted { cipher: Aes256Gcm::new_from_slice(&key).ok()?, prefix, size, parts })
    }

    pub fn plain_len(&self, idx: usize) -> usize {
        if idx < self.parts - 1 { PART_BYTES } else { self.size - PART_BYTES * (self.parts - 1) }
    }

    pub fn sealed_len(&self, idx: usize) -> usize {
        self.plain_len(idx) + TAG_BYTES
    }

    fn nonce_aad(&self, idx: usize) -> ([u8; 12], [u8; 16]) {
        let mut nonce = [0u8; 12];
        nonce[..8].copy_from_slice(&self.prefix);
        nonce[8..].copy_from_slice(&(idx as u32).to_be_bytes());
        let mut aad = [0u8; 16];
        aad[..4].copy_from_slice(&(idx as u32).to_be_bytes());
        aad[4..8].copy_from_slice(&(self.parts as u32).to_be_bytes());
        aad[8..12].copy_from_slice(&((self.size as u64 >> 32) as u32).to_be_bytes());
        aad[12..].copy_from_slice(&(self.size as u32).to_be_bytes());
        (nonce, aad)
    }

    pub fn seal(&self, idx: usize, plain: &[u8]) -> Option<Vec<u8>> {
        let (nonce, aad) = self.nonce_aad(idx);
        self.cipher.encrypt(Nonce::from_slice(&nonce), Payload { msg: plain, aad: &aad }).ok()
    }

    pub fn open(&self, idx: usize, sealed: &[u8]) -> Option<Vec<u8>> {
        let (nonce, aad) = self.nonce_aad(idx);
        self.cipher.decrypt(Nonce::from_slice(&nonce), Payload { msg: sealed, aad: &aad }).ok()
    }
}

/// Opens a file with the key record kept for it (`{k, t, once?, format?, size?, parts?, prefix?}`).
pub fn open_file(record: &Value, bytes: &[u8]) -> Option<Vec<u8>> {
    let key = b64::decode(record.get("k")?.as_str()?)?;
    let cipher = Aes256Gcm::new_from_slice(&key).ok()?;
    if let Some(big) = Parted::of(record) {
        let mut out = Vec::with_capacity(big.size);
        let mut at = 0usize;
        for idx in 0..big.parts {
            let end = at + big.plain_len(idx) + TAG_BYTES;
            if end > bytes.len() {
                return None;
            }
            out.extend(big.open(idx, &bytes[at..end])?);
            at = end;
        }
        return Some(out);
    }
    if bytes.len() < 12 + TAG_BYTES {
        return None;
    }
    cipher.decrypt(Nonce::from_slice(&bytes[..12]), &bytes[12..]).ok()
}

/// Seals a file in format 1 (up to 12 MB). Returns (sealed bytes, key record as a message carries it).
pub fn seal_file(plain: &[u8], mime: &str) -> Option<(Vec<u8>, Value)> {
    let key = crate::util::random_bytes(32);
    let nonce = crate::util::random_bytes(12);
    let cipher = Aes256Gcm::new_from_slice(&key).ok()?;
    let sealed = cipher.encrypt(Nonce::from_slice(&nonce), plain).ok()?;
    let mut out = nonce;
    out.extend(sealed);
    Some((out, serde_json::json!({ "k": b64::padded(&key), "t": mime })))
}

fn media_id(src: &str) -> Option<&str> {
    src.strip_prefix("/media/").filter(|id| (8..=64).contains(&id.len()))
}

/// The files a message points to, for the screens.
pub fn refs_of(kind: &str, meta: &Value, plain: Option<&Value>) -> Vec<MediaRef> {
    let keys = plain.and_then(|p| p.get("media"));
    let get_i = |v: &Value, k: &str| v.get(k).and_then(|x| x.as_f64()).unwrap_or(0.0);
    let one = |src: &str, w: f64, h: f64, thumb: &str| -> MediaRef {
        let record = media_id(src).and_then(|id| keys.and_then(|k| k.get(id)));
        MediaRef {
            src: src.to_string(),
            mime: record.and_then(|r| r.get("t")).and_then(|t| t.as_str()).unwrap_or("").to_string(),
            width: w as i32,
            height: h as i32,
            duration_ms: (get_i(meta, "duration") * 1000.0) as i64,
            thumb: thumb.to_string(),
            size: get_i(meta, "size") as i64,
            clip: String::new(),
        }
    };
    match kind {
        "album" => meta
            .get("items")
            .and_then(|x| x.as_array())
            // An album's first four photos have tiny previews (meta.thumbs), in order.
            .map(|items| {
                let thumbs = meta.get("thumbs").and_then(|t| t.as_array());
                // Its videos (meta.clips): each stands in `items` as its still, the clip itself named by which one it is.
                let clips = meta.get("clips").and_then(|c| c.as_array());
                items
                    .iter()
                    .enumerate()
                    .filter_map(|(k, it)| Some(one(it.get("src")?.as_str()?, get_i(it, "w"), get_i(it, "h"), thumbs.and_then(|t| t.get(k)).and_then(|t| t.as_str()).unwrap_or(""))))
                    .enumerate()
                    .map(|(k, mut r)| {
                        if let Some(c) = clips.and_then(|c| c.iter().find(|c| c.get("i").and_then(|i| i.as_u64()) == Some(k as u64))) {
                            if let Some(src) = c.get("src").and_then(|x| x.as_str()).filter(|x| media_id(x).is_some()) {
                                r.clip = src.to_string();
                                r.duration_ms = (get_i(c, "duration") * 1000.0) as i64;
                                r.size = get_i(c, "size") as i64;
                            }
                        }
                        r
                    })
                    .collect()
            })
            .unwrap_or_default(),
        _ => match meta.get("src").and_then(|x| x.as_str()) {
            Some(src) if !src.is_empty() => vec![one(src, get_i(meta, "w"), get_i(meta, "h"), meta.get("thumb").and_then(|t| t.as_str()).unwrap_or(""))],
            _ => vec![],
        },
    }
}
