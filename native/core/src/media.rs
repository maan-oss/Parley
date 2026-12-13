//! Sealed files (lib/e2e/media.ts, lib/e2e/chunks.ts). A file's key travels inside the message that points to it.
//! Format 1: the file is nonce (12 bytes) + AES-256-GCM ciphertext. Format 2: parts of 4 MiB, each sealed with nonce
//! prefix(8) + part index (u32 BE) and additional data index, part count, size (hi, lo), all u32 BE.

use crate::b64;
use crate::model::MediaRef;
use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use serde_json::Value;

const PART_BYTES: usize = 4 * 1024 * 1024;
const TAG_BYTES: usize = 16;

/// Opens a file with the key record kept for it (`{k, t, once?, format?, size?, parts?, prefix?}`).
pub fn open_file(record: &Value, bytes: &[u8]) -> Option<Vec<u8>> {
    let key = b64::decode(record.get("k")?.as_str()?)?;
    let cipher = Aes256Gcm::new_from_slice(&key).ok()?;
    if record.get("format").and_then(|f| f.as_i64()) == Some(2) {
        let size = record.get("size")?.as_u64()? as usize;
        let parts = record.get("parts")?.as_u64()? as usize;
        let prefix = b64::decode(record.get("prefix")?.as_str()?)?;
        if prefix.len() != 8 {
            return None;
        }
        let mut out = Vec::with_capacity(size);
        let mut at = 0usize;
        for idx in 0..parts {
            let plain_len = if idx < parts - 1 { PART_BYTES } else { size - PART_BYTES * (parts - 1) };
            let end = at + plain_len + TAG_BYTES;
            if end > bytes.len() {
                return None;
            }
            let mut nonce = [0u8; 12];
            nonce[..8].copy_from_slice(&prefix);
            nonce[8..].copy_from_slice(&(idx as u32).to_be_bytes());
            let mut aad = [0u8; 16];
            aad[..4].copy_from_slice(&(idx as u32).to_be_bytes());
            aad[4..8].copy_from_slice(&(parts as u32).to_be_bytes());
            aad[8..12].copy_from_slice(&((size as u64 >> 32) as u32).to_be_bytes());
            aad[12..].copy_from_slice(&(size as u32).to_be_bytes());
            out.extend(cipher.decrypt(Nonce::from_slice(&nonce), Payload { msg: &bytes[at..end], aad: &aad }).ok()?);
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
    let one = |src: &str, w: f64, h: f64| -> MediaRef {
        let record = media_id(src).and_then(|id| keys.and_then(|k| k.get(id)));
        MediaRef {
            src: src.to_string(),
            mime: record.and_then(|r| r.get("t")).and_then(|t| t.as_str()).unwrap_or("").to_string(),
            width: w as i32,
            height: h as i32,
            duration_ms: (get_i(meta, "duration") * 1000.0) as i64,
            thumb: meta.get("thumb").and_then(|t| t.as_str()).unwrap_or("").to_string(),
            size: get_i(meta, "size") as i64,
        }
    };
    match kind {
        "album" => meta
            .get("items")
            .and_then(|x| x.as_array())
            .map(|items| items.iter().filter_map(|it| Some(one(it.get("src")?.as_str()?, get_i(it, "w"), get_i(it, "h")))).collect())
            .unwrap_or_default(),
        _ => match meta.get("src").and_then(|x| x.as_str()) {
            Some(src) if !src.is_empty() => vec![one(src, get_i(meta, "w"), get_i(meta, "h"))],
            _ => vec![],
        },
    }
}
