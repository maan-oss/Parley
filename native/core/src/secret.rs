//! A value sealed under a 32-byte content key with AES-256-GCM (lib/e2e/secret.ts): a group's name, a status update, a reaction.
//! Written `<nonce>.<ciphertext>`, both base64url without padding. Reactions (lib/e2e/reactions.ts) are sealed this way with
//! the message's own reaction key (meta.rk).

use crate::b64;
use crate::util::random_bytes;
use aes_gcm::aead::{Aead, KeyInit};
use aes_gcm::{Aes256Gcm, Nonce};
use serde_json::{json, Value};

const MAX_EMOJI: usize = 32;

/// A fresh key, as the web app writes one (standard base64 with padding).
pub fn new_key() -> String {
    b64::padded(&random_bytes(32))
}

fn cipher_of(key: &str) -> Option<Aes256Gcm> {
    let raw = b64::decode_any(key)?;
    if raw.len() != 32 {
        return None;
    }
    Aes256Gcm::new_from_slice(&raw).ok()
}

pub fn seal_with(key: &str, value: &Value) -> Option<String> {
    let cipher = cipher_of(key)?;
    let nonce = random_bytes(12);
    let sealed = cipher.encrypt(Nonce::from_slice(&nonce), value.to_string().as_bytes()).ok()?;
    Some(format!("{}.{}", b64::url(&nonce), b64::url(&sealed)))
}

/// Bytes sealed with a plan's key as lib/plans.ts sealBytes does: the 12-byte nonce, then the ciphertext.
pub fn seal_bytes_with(key: &str, bytes: &[u8]) -> Option<Vec<u8>> {
    let cipher = cipher_of(key)?;
    let nonce = random_bytes(12);
    let sealed = cipher.encrypt(Nonce::from_slice(&nonce), bytes).ok()?;
    let mut out = nonce;
    out.extend_from_slice(&sealed);
    Some(out)
}

/// lib/plans.ts openBytes.
pub fn open_bytes_with(key: &str, sealed: &[u8]) -> Option<Vec<u8>> {
    if sealed.len() < 29 {
        return None;
    }
    cipher_of(key)?.decrypt(Nonce::from_slice(&sealed[..12]), &sealed[12..]).ok()
}

pub fn open_with(key: &str, text: &str) -> Option<Value> {
    let mut parts = text.split('.');
    let (nonce, sealed) = (parts.next()?, parts.next()?);
    if parts.next().is_some() || nonce.is_empty() || sealed.is_empty() {
        return None;
    }
    let iv = b64::decode_any(nonce)?;
    if iv.len() != 12 {
        return None;
    }
    let plain = cipher_of(key)?.decrypt(Nonce::from_slice(&iv), b64::decode_any(sealed)?.as_slice()).ok()?;
    serde_json::from_slice(&plain).ok()
}

pub fn seal_reaction(key: &str, emoji: &str) -> Option<String> {
    if emoji.is_empty() {
        return Some(String::new());
    }
    seal_with(key, &json!({ "emoji": emoji }))
}

pub fn open_reaction(key: &str, cipher: &str) -> String {
    if cipher.is_empty() {
        return String::new();
    }
    match open_with(key, cipher).and_then(|v| v.get("emoji").and_then(|e| e.as_str()).map(|s| s.to_string())) {
        Some(e) if !e.is_empty() && e.encode_utf16().count() <= MAX_EMOJI => e,
        _ => String::new(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn round_trip() {
        let k = new_key();
        let s = seal_with(&k, &json!({"emoji": "x"})).unwrap();
        assert_eq!(open_reaction(&k, &s), "x");
    }
}
