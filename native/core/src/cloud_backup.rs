//! Chat backup, the phone's side (lib/e2e/cloud-backup.ts and lib/e2e/cloud-backup-crypto.ts, ported line for line so a backup
//! made here restores on the website and one made there restores here). A backup is made on the device, sealed before any of
//! it leaves, and sent in parts of 1 MiB, so the server only ever holds ciphertext. A restore on a new device needs no other
//! device: the recovery key opens it.
//!
//! What a backup holds, as JSON lines inside the sealed, gzipped stream: a header, every entry of the device's text store
//! ("plain": each message's text and its files' keys, a group's key, the vault key), the group sessions this device reads with,
//! and a trailer with the counts. Never the device's Olm identity or its sessions: a new device makes its own.

use crate::api::{Api, ApiError};
use crate::store::{Store, Write};
use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use hkdf::Hkdf;
use serde_json::{json, Map, Value};
use sha2::{Digest, Sha256};
use std::io::{Read, Write as _};
use std::sync::Mutex;

pub const VERSION: i64 = 1;
const MIN_VERSION: i64 = 1;
const CHUNK_BYTES: usize = 1 << 20;
const PAD_BYTES: usize = 64 << 10;
const FRAME_BYTES: usize = 4;
const TAG_BYTES: usize = 16;
const SEALED_PART_MAX: usize = CHUNK_BYTES + TAG_BYTES;
const PART_DATA: usize = CHUNK_BYTES - FRAME_BYTES;
const SALT_BYTES: usize = 16;
const CHECK_BYTES: usize = 16;
const RECOVERY_DIGITS: usize = 64;
const KEY_DIGITS: usize = 60;
const HELD: &str = "backup:key";
const LAST: &str = "backup:last";
const PAGE: i64 = 400;
// Kept on this device only (cloud-backup.ts LOCAL_ONLY).
const LOCAL_ONLY: [&str; 1] = ["vault:drops"];

pub type Failure = String;
fn failure(code: &str) -> Failure {
    format!("cloudBackup.{code}")
}

fn random(n: usize) -> Vec<u8> {
    let mut b = vec![0u8; n];
    getrandom::fill(&mut b).expect("random");
    b
}
fn b64(bytes: &[u8]) -> String {
    crate::b64::padded(bytes)
}
fn unb64(text: &str) -> Result<Vec<u8>, Failure> {
    crate::b64::decode_any(text).ok_or_else(|| failure("damaged"))
}

// ----- The recovery key -----

// Digits in the scripts people type them in (Devanagari, Gujarati, Bengali, Arabic and others), read as 0 to 9.
const DIGIT_BLOCKS: [u32; 20] = [0x0660, 0x06f0, 0x07c0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x0de6, 0x0e50, 0x0ed0, 0x0f20, 0x1040, 0x17e0, 0x1810, 0xff10];

fn digit_of(ch: char) -> Option<char> {
    if ch.is_ascii_digit() {
        return Some(ch);
    }
    let cp = ch as u32;
    DIGIT_BLOCKS.iter().find(|b| cp >= **b && cp <= **b + 9).map(|b| char::from(b'0' + (cp - b) as u8))
}

/// The 4 check digits for the 60 digits of a key: the first four bytes of a SHA-256, as a number under 10,000.
fn check_digits(body: &str) -> String {
    let d = Sha256::digest(format!("parley/recovery-key/v1/{body}").as_bytes());
    let n = u32::from_be_bytes([d[0], d[1], d[2], d[3]]);
    format!("{:04}", n % 10_000)
}

/// A new recovery key: 60 random digits (about 199 bits) and 4 check digits, 64 in all.
pub fn new_recovery_key() -> String {
    let mut body = String::new();
    while body.len() < KEY_DIGITS {
        for b in random(64) {
            // 250 is the largest multiple of ten under 256, so every digit is equally likely.
            if b < 250 && body.len() < KEY_DIGITS {
                body.push(char::from(b'0' + b % 10));
            }
        }
    }
    let check = check_digits(&body);
    body + &check
}

/// A key as typed: spaces, dashes and line breaks between digits are ignored, and digits in other scripts count.
pub fn parse_recovery_key(input: &str) -> Result<String, Failure> {
    let mut digits = String::new();
    let mut letters = false;
    for ch in input.chars() {
        if let Some(d) = digit_of(ch) {
            digits.push(d);
        } else if !(ch.is_whitespace() || "-‐‑‒–—―_.,·•/".contains(ch)) {
            letters = true;
        }
    }
    if letters {
        return Err(failure("keyLetters"));
    }
    if digits.len() < RECOVERY_DIGITS {
        return Err(failure("keyShort"));
    }
    if digits.len() > RECOVERY_DIGITS {
        return Err(failure("keyLong"));
    }
    if check_digits(&digits[..KEY_DIGITS]) != digits[KEY_DIGITS..] {
        return Err(failure("keyTypo"));
    }
    Ok(digits)
}

// ----- Keys -----

fn hkdf(ikm: &[u8], salt: &[u8], info: &str, len: usize) -> Vec<u8> {
    let mut out = vec![0u8; len];
    Hkdf::<Sha256>::new(Some(salt), ikm).expand(info.as_bytes(), &mut out).expect("hkdf length");
    out
}

/// The backup's master key, from the key's digits, the protection's salt and the account.
pub fn master_key(digits: &str, salt: &[u8], user_id: &str) -> Vec<u8> {
    hkdf(digits.as_bytes(), salt, &format!("parley/backup/master/v1/{user_id}"), 32)
}

/// The value the server keeps to tell a wrong key at once: 16 bytes from the master key, base64.
pub fn key_check(master: &[u8]) -> String {
    b64(&hkdf(master, &[], "parley/backup/check/v1", CHECK_BYTES))
}

fn data_key(master: &[u8], salt: &[u8]) -> Aes256Gcm {
    Aes256Gcm::new_from_slice(&hkdf(master, salt, "parley/backup/data/v1", 32)).expect("key length")
}

// ----- Parts -----

pub struct PartContext {
    pub version: i64,
    pub user_id: String,
    pub backup_id: String,
    pub compression: String,
}

fn nonce_of(index: u64) -> [u8; 12] {
    let mut n = [0u8; 12];
    n[4..8].copy_from_slice(&((index >> 32) as u32).to_be_bytes());
    n[8..12].copy_from_slice(&(index as u32).to_be_bytes());
    n
}

fn aad_of(ctx: &PartContext, index: u64, last: bool) -> String {
    format!("parley-backup/v{}/{}/{}/{}/{}/{}", ctx.version, ctx.user_id, ctx.backup_id, ctx.compression, index, if last { "last" } else { "more" })
}

fn seal_part(key: &Aes256Gcm, ctx: &PartContext, index: u64, last: bool, data: &[u8]) -> Vec<u8> {
    let used = FRAME_BYTES + data.len();
    let size = if last { CHUNK_BYTES.min(used.div_ceil(PAD_BYTES) * PAD_BYTES) } else { CHUNK_BYTES };
    let mut frame = vec![0u8; size];
    frame[..4].copy_from_slice(&(data.len() as u32).to_be_bytes());
    frame[FRAME_BYTES..FRAME_BYTES + data.len()].copy_from_slice(data);
    let aad = aad_of(ctx, index, last);
    key.encrypt(Nonce::from_slice(&nonce_of(index)), Payload { msg: &frame, aad: aad.as_bytes() }).expect("seal")
}

fn open_part(key: &Aes256Gcm, ctx: &PartContext, index: u64, last: bool, sealed: &[u8]) -> Result<Vec<u8>, Failure> {
    if sealed.len() < TAG_BYTES + FRAME_BYTES || sealed.len() > SEALED_PART_MAX {
        return Err(failure("damaged"));
    }
    let aad = aad_of(ctx, index, last);
    let frame = key.decrypt(Nonce::from_slice(&nonce_of(index)), Payload { msg: sealed, aad: aad.as_bytes() }).map_err(|_| failure("damaged"))?;
    let length = u32::from_be_bytes([frame[0], frame[1], frame[2], frame[3]]) as usize;
    if FRAME_BYTES + length > frame.len() || (!last && (frame.len() != CHUNK_BYTES || length != PART_DATA)) {
        return Err(failure("damaged"));
    }
    Ok(frame[FRAME_BYTES..FRAME_BYTES + length].to_vec())
}

/// Whether this code can open a backup of a given format version.
fn version_problem(version: i64) -> Option<Failure> {
    if version < 1 {
        return Some(failure("damaged"));
    }
    if version > VERSION {
        return Some(failure("newer"));
    }
    if version < MIN_VERSION {
        return Some(failure("tooOld"));
    }
    None
}

// ----- What this device keeps -----

/// The master key this device keeps once backup is on here (or it restored a backup), with how the backup is protected.
fn held(store: &Store, user_id: &str) -> Option<Value> {
    store.get("kv", HELD).filter(|h| h.get("userId").and_then(|u| u.as_str()) == Some(user_id))
}

fn keep(store: &Store, user_id: &str, master: &[u8], salt: &str, check: &str) {
    let _ = store.set("kv", HELD, &json!({ "v": 1, "userId": user_id, "master": b64(master), "mode": "key", "salt": salt, "check": check, "prf": Value::Null, "at": crate::util::now_ms() }));
}

/// Progress of a backup or a restore, read by the screen: {kind, phase, fraction, bytes, total}.
pub static PROGRESS: Mutex<Option<Value>> = Mutex::new(None);
fn tell(v: Option<Value>) {
    *PROGRESS.lock().unwrap() = v;
}

// ----- The server -----

/// The refusal a server answer carries: its code (cloudBackup.*), or one from its status.
fn refusal(v: &Value) -> Option<Failure> {
    v.get("error").and_then(|e| e.as_str()).map(|e| if e.starts_with("cloudBackup.") { e.to_string() } else { failure("failed") })
}
fn net(e: ApiError) -> Failure {
    match e {
        ApiError::Network => failure("network"),
        ApiError::SignedOut => "session.signInAgain".to_string(),
        ApiError::Status(413) => failure("tooLarge"),
        ApiError::Status(429) => failure("tooMany"),
        ApiError::Status(s) if s >= 500 => failure("network"),
        _ => failure("failed"),
    }
}
async fn send(api: &Api, method: reqwest::Method, path: &str, body: &Value) -> Result<Value, Failure> {
    let v = api.send_json(method, path, body).await.map_err(net)?;
    match refusal(&v) {
        Some(code) => Err(code),
        None => Ok(v),
    }
}

/// The account's backup as the server has it, its settings and this device; and whether this device holds its key.
pub async fn status(store: &Store, api: &Api, user_id: &str) -> Result<Value, Failure> {
    let mut v = api.get_json("/api/backup").await.map_err(net)?;
    if let Some(code) = refusal(&v) {
        return Err(code);
    }
    let check = v.pointer("/backup/check").and_then(|c| c.as_str()).map(str::to_string);
    let mine = held(store, user_id);
    let holds = mine.as_ref().map(|h| match &check {
        Some(c) => h.get("check").and_then(|x| x.as_str()) == Some(c.as_str()),
        None => true,
    });
    v["held"] = json!(holds.unwrap_or(false));
    v["protected"] = json!(mine.is_some());
    v["last"] = store.get("kv", LAST).unwrap_or(Value::Null);
    Ok(v)
}

pub async fn save_settings(api: &Api, patch: &Value) -> Result<Value, Failure> {
    Ok(send(api, reqwest::Method::PATCH, "/api/backup", patch).await?.get("settings").cloned().unwrap_or(Value::Null))
}

/// Turns backup off: the server deletes every backup of the account and its settings, and this device forgets its key.
pub async fn turn_off(store: &Store, api: &Api) -> Result<(), Failure> {
    send(api, reqwest::Method::DELETE, "/api/backup", &json!({})).await?;
    let _ = store.delete("kv", HELD);
    let _ = store.delete("kv", LAST);
    Ok(())
}

/// Turns on protection with a recovery key the person has written down and confirmed. The next backup carries the salt and check.
pub fn protect_with_key(store: &Store, user_id: &str, key: &str) -> Result<(), Failure> {
    let digits = parse_recovery_key(key)?;
    let salt = random(SALT_BYTES);
    let master = master_key(&digits, &salt, user_id);
    keep(store, user_id, &master, &b64(&salt), &key_check(&master));
    Ok(())
}

/// Opens the account's backup with a recovery key as typed. Throws a typo, a key too short or a wrong key before anything is
/// downloaded; on success this device keeps the key, as the device that made it does.
pub fn unlock_with_key(store: &Store, user_id: &str, meta: &Value, input: &str) -> Result<(), Failure> {
    let digits = parse_recovery_key(input)?;
    let salt = meta.get("salt").and_then(|s| s.as_str()).ok_or_else(|| failure("damaged"))?;
    let check = meta.get("check").and_then(|s| s.as_str()).ok_or_else(|| failure("damaged"))?;
    if meta.get("mode").and_then(|m| m.as_str()) == Some("passkey") {
        return Err(failure("passkeyUnsupported"));
    }
    let master = master_key(&digits, &unb64(salt)?, user_id);
    if key_check(&master) != check {
        return Err(failure("wrongKey"));
    }
    keep(store, user_id, &master, salt, check);
    Ok(())
}

fn without_videos(p: &Value) -> Value {
    let Some(media) = p.get("media").and_then(|m| m.as_object()) else { return p.clone() };
    let kept: Map<String, Value> = media.iter().filter(|(_, m)| !m.get("t").and_then(|t| t.as_str()).map(|t| t.starts_with("video/")).unwrap_or(false)).map(|(k, v)| (k.clone(), v.clone())).collect();
    if kept.len() == media.len() {
        return p.clone();
    }
    let mut out = p.clone();
    out["media"] = Value::Object(kept);
    out
}

/// The parts of a backup as they fill: sealed whole (1 MiB each), handed out to be sent.
struct PartWriter<'a> {
    key: &'a Aes256Gcm,
    ctx: &'a PartContext,
    buffer: Vec<u8>,
    index: u64,
    ready: Vec<(u64, Vec<u8>)>,
}

impl std::io::Write for PartWriter<'_> {
    fn write(&mut self, bytes: &[u8]) -> std::io::Result<usize> {
        let mut at = 0;
        while at < bytes.len() {
            let take = (PART_DATA - self.buffer.len()).min(bytes.len() - at);
            self.buffer.extend_from_slice(&bytes[at..at + take]);
            at += take;
            if self.buffer.len() == PART_DATA {
                let sealed = seal_part(self.key, self.ctx, self.index, false, &self.buffer);
                self.ready.push((self.index, sealed));
                self.index += 1;
                self.buffer.clear();
            }
        }
        Ok(bytes.len())
    }
    fn flush(&mut self) -> std::io::Result<()> {
        Ok(())
    }
}

async fn send_part(api: &Api, backup_id: &str, index: u64, sealed: Vec<u8>) -> Result<(), Failure> {
    let path = format!("/api/backup/{backup_id}/parts/{index}");
    for attempt in 0..5u32 {
        match api.put_bytes(&path, sealed.clone()).await {
            Ok(v) => {
                if let Some(code) = refusal(&v) {
                    return Err(code);
                }
                return Ok(());
            }
            Err(ApiError::Network) | Err(ApiError::Status(500..=599)) if attempt < 4 => {
                tokio::time::sleep(std::time::Duration::from_millis(800 * 2u64.pow(attempt))).await;
            }
            Err(e) => return Err(net(e)),
        }
    }
    Err(failure("network"))
}

/// Makes a backup now and sends it, part by part. The account's current backup stays on the server until this one is complete.
pub async fn back_up(store: &Store, api: &Api, e2e: &crate::e2e::E2e, user_id: &str, videos: bool, settings: &Value) -> Result<Value, Failure> {
    let held = held(store, user_id).ok_or_else(|| failure("noKey"))?;
    let master = unb64(held.get("master").and_then(|m| m.as_str()).unwrap_or_default())?;
    tell(Some(json!({ "kind": "backup", "phase": "prepare", "fraction": 0 })));
    let data_salt = random(SALT_BYTES);
    let made_at = crate::util::now_ms();
    let mut start = json!({ "version": VERSION, "mode": "key", "salt": held["salt"], "check": held["check"], "prf": Value::Null, "dataSalt": b64(&data_salt), "compression": "gzip", "madeAt": made_at });
    if settings.is_object() {
        start["settings"] = settings.clone();
    }
    let id = send(api, reqwest::Method::POST, "/api/backup", &start).await?.get("id").and_then(|v| v.as_str()).map(str::to_string).ok_or_else(|| failure("failed"))?;
    let result = async {
        let ctx = PartContext { version: VERSION, user_id: user_id.to_string(), backup_id: id.clone(), compression: "gzip".into() };
        let key = data_key(&master, &data_salt);
        let total = (store.count_prefix("plain", "") + store.count_prefix("sessions", "mg-in:")).max(1) as f64;
        let mut read = 0f64;
        let mut sent = 0usize;
        let mut writer = flate2::write::GzEncoder::new(PartWriter { key: &key, ctx: &ctx, buffer: Vec::with_capacity(PART_DATA), index: 0, ready: Vec::new() }, flate2::Compression::default());
        let mut counts = (0i64, 0i64);
        // Sends what has filled, a part at a time.
        macro_rules! drain {
            () => {
                let ready = std::mem::take(&mut writer.get_mut().ready);
                for (n, sealed) in ready {
                    sent += sealed.len();
                    send_part(api, &id, n, sealed).await?;
                    tell(Some(json!({ "kind": "backup", "phase": "send", "fraction": (read / total).min(0.97), "bytes": sent })));
                }
            };
        }
        let header = json!({ "k": "parley-backup", "v": VERSION, "u": user_id, "id": id, "at": made_at, "videos": videos });
        writer.write_all(format!("{header}\n").as_bytes()).map_err(|_| failure("failed"))?;
        // Every entry of the text store, a page at a time.
        let mut after: Option<String> = None;
        loop {
            let page = store.entries_page("plain", after.as_deref(), PAGE, "");
            for (id, value) in &page {
                read += 1.0;
                if LOCAL_ONLY.contains(&id.as_str()) || !value.is_object() {
                    continue;
                }
                let p = if videos { value.clone() } else { without_videos(value) };
                writer.write_all(format!("{}\n", json!({ "m": id, "p": p })).as_bytes()).map_err(|_| failure("failed"))?;
                counts.0 += 1;
            }
            drain!();
            if (page.len() as i64) < PAGE {
                break;
            }
            after = page.last().map(|(k, _)| k.clone());
        }
        // The group sessions this device reads with, exported from their first known message.
        let mut after: Option<String> = None;
        loop {
            let (rows, next, seen) = e2e.export_inbound(after.as_deref(), PAGE).await;
            read += seen as f64;
            for s in rows {
                writer.write_all(format!("{}\n", json!({ "s": s })).as_bytes()).map_err(|_| failure("failed"))?;
                counts.1 += 1;
            }
            drain!();
            match next {
                Some(n) => after = Some(n),
                None => break,
            }
        }
        writer.write_all(format!("{}\n", json!({ "end": { "m": counts.0, "s": counts.1 } })).as_bytes()).map_err(|_| failure("failed"))?;
        let mut parts = writer.finish().map_err(|_| failure("failed"))?;
        let last = seal_part(&key, &ctx, parts.index, true, &parts.buffer);
        parts.ready.push((parts.index, last));
        let count = parts.index + 1;
        for (n, sealed) in std::mem::take(&mut parts.ready) {
            sent += sealed.len();
            send_part(api, &id, n, sealed).await?;
        }
        tell(Some(json!({ "kind": "backup", "phase": "finish", "fraction": 0.98, "bytes": sent })));
        let done = send(api, reqwest::Method::POST, &format!("/api/backup/{id}"), &json!({ "parts": count, "size": sent })).await?;
        let backup = done.get("backup").cloned().unwrap_or(Value::Null);
        let _ = store.set("kv", LAST, &json!({ "id": backup["id"], "madeAt": backup["madeAt"] }));
        tell(Some(json!({ "kind": "backup", "phase": "done", "fraction": 1, "bytes": sent })));
        Ok::<Value, Failure>(backup)
    }
    .await;
    if result.is_err() {
        // A backup cut off halfway is dropped on the server; the one before it stays.
        let _ = api.send_json(reqwest::Method::DELETE, &format!("/api/backup/{id}"), &json!({})).await;
        tell(None);
    }
    result
}

fn is_payload(p: &Value) -> bool {
    p.is_object() && p.get("v").and_then(|v| v.as_i64()) == Some(1) && p.get("body").map(|b| b.is_string()).unwrap_or(false) && p.get("meta").map(|m| m.is_object()).unwrap_or(false) && p.get("media").map(|m| m.is_object()).unwrap_or(true)
}

/// Restores the account's backup on this device with the key it now holds. Only text this device doesn't have is written, so
/// nothing newer is replaced. Returns {messages, sessions, madeAt}.
pub async fn restore(store: &Store, api: &Api, e2e: &crate::e2e::E2e, user_id: &str, meta: &Value) -> Result<Value, Failure> {
    let version = meta.get("version").and_then(|v| v.as_i64()).unwrap_or(0);
    if let Some(p) = version_problem(version) {
        return Err(p);
    }
    let held = held(store, user_id).ok_or_else(|| failure("noKey"))?;
    if held.get("check") != meta.get("check") {
        return Err(failure("noKey"));
    }
    let master = unb64(held.get("master").and_then(|m| m.as_str()).unwrap_or_default())?;
    let backup_id = meta.get("id").and_then(|v| v.as_str()).ok_or_else(|| failure("damaged"))?.to_string();
    let compression = meta.get("compression").and_then(|v| v.as_str()).unwrap_or("gzip").to_string();
    let ctx = PartContext { version, user_id: user_id.to_string(), backup_id: backup_id.clone(), compression: compression.clone() };
    let key = data_key(&master, &unb64(meta.get("dataSalt").and_then(|v| v.as_str()).unwrap_or_default())?);
    let parts = meta.get("parts").and_then(|v| v.as_u64()).unwrap_or(0);
    let size = meta.get("size").and_then(|v| v.as_f64()).unwrap_or(0.0);
    let made_at = meta.get("madeAt").cloned().unwrap_or(Value::Null);
    tell(Some(json!({ "kind": "restore", "phase": "prepare", "fraction": 0 })));
    // The parts, opened in order, into one stream (a backup is a few MiB at most for most people).
    let mut plain = Vec::new();
    let mut fetched = 0usize;
    for index in 0..parts {
        let path = format!("/api/backup/{backup_id}/parts/{index}");
        let mut sealed = None;
        for attempt in 0..5u32 {
            match api.get_bytes(&path).await {
                Ok(b) => {
                    sealed = Some(b);
                    break;
                }
                Err(ApiError::Network) | Err(ApiError::Status(500..=599)) if attempt < 4 => tokio::time::sleep(std::time::Duration::from_millis(800 * 2u64.pow(attempt))).await,
                Err(ApiError::Status(404)) => return Err(failure("none")),
                Err(e) => return Err(net(e)),
            }
        }
        let sealed = sealed.ok_or_else(|| failure("network"))?;
        fetched += sealed.len();
        plain.extend(open_part(&key, &ctx, index, index + 1 == parts, &sealed)?);
        tell(Some(json!({ "kind": "restore", "phase": "fetch", "fraction": if size > 0.0 { (fetched as f64 / size).min(0.98) } else { 0.5 }, "bytes": fetched, "total": size })));
    }
    let text = if compression == "gzip" {
        let mut out = String::new();
        flate2::read::GzDecoder::new(&plain[..]).read_to_string(&mut out).map_err(|_| failure("damaged"))?;
        out
    } else {
        String::from_utf8(plain).map_err(|_| failure("damaged"))?
    };
    let mut header = false;
    let mut trailer: Option<(i64, i64)> = None;
    let mut seen = (0i64, 0i64);
    let mut result = (0i64, 0i64);
    let mut texts: Vec<(String, Value)> = Vec::new();
    let mut sessions: Vec<Value> = Vec::new();
    for line in text.split('\n') {
        if line.is_empty() {
            continue;
        }
        let value: Value = serde_json::from_str(line).map_err(|_| failure("damaged"))?;
        if !header {
            if value.get("k").and_then(|k| k.as_str()) != Some("parley-backup") {
                return Err(failure("damaged"));
            }
            let v = value.get("v").and_then(|v| v.as_i64()).unwrap_or(0);
            if v > VERSION {
                return Err(failure("newer"));
            }
            if v != version || value.get("u").and_then(|u| u.as_str()) != Some(user_id) || value.get("id").and_then(|i| i.as_str()) != Some(backup_id.as_str()) || value.get("at") != Some(&made_at) || !value.get("videos").map(|x| x.is_boolean()).unwrap_or(false) {
                return Err(failure("damaged"));
            }
            header = true;
            continue;
        }
        if trailer.is_some() {
            return Err(failure("damaged"));
        }
        if let (Some(m), Some(p)) = (value.get("m").and_then(|m| m.as_str()), value.get("p")) {
            if m.is_empty() || m.len() > 200 || !is_payload(p) {
                return Err(failure("damaged"));
            }
            texts.push((m.to_string(), p.clone()));
            seen.0 += 1;
        } else if let Some(s) = value.get("s").filter(|s| s.is_object()) {
            sessions.push(s.clone());
            seen.1 += 1;
        } else if let Some(end) = value.get("end").filter(|e| e.is_object()) {
            trailer = Some((end.get("m").and_then(|x| x.as_i64()).unwrap_or(-1), end.get("s").and_then(|x| x.as_i64()).unwrap_or(-1)));
        } else {
            return Err(failure("damaged"));
        }
    }
    if !header || trailer != Some(seen) {
        return Err(failure("damaged"));
    }
    // Only text this device doesn't have yet.
    for chunk in texts.chunks(500) {
        let missing: Vec<(String, Value)> = chunk.iter().filter(|(id, _)| store.get("plain", id).is_none()).cloned().collect();
        result.0 += missing.len() as i64;
        if !missing.is_empty() {
            let _ = store.together(vec![Write::set("plain", missing)]);
        }
    }
    result.1 = e2e.import_inbound(&sessions).await as i64;
    tell(Some(json!({ "kind": "restore", "phase": "done", "fraction": 1, "bytes": fetched, "total": size })));
    Ok(json!({ "messages": result.0, "sessions": result.1, "madeAt": made_at }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keys_check_and_parse() {
        let k = new_recovery_key();
        assert_eq!(k.len(), 64);
        assert_eq!(parse_recovery_key(&k).unwrap(), k);
        let spaced: String = k.chars().collect::<Vec<_>>().chunks(4).map(|c| c.iter().collect::<String>()).collect::<Vec<_>>().join(" ");
        assert_eq!(parse_recovery_key(&spaced).unwrap(), k);
        let mut wrong = k.clone().into_bytes();
        wrong[3] = if wrong[3] == b'1' { b'2' } else { b'1' };
        assert_eq!(parse_recovery_key(std::str::from_utf8(&wrong).unwrap()).unwrap_err(), "cloudBackup.keyTypo");
    }

    /// The same key, check and sealed part as the website's WebCrypto makes (computed with Node from cloud-backup-crypto.ts).
    #[test]
    fn matches_the_website() {
        let body = "123456789012345678901234567890123456789012345678901234567890";
        assert_eq!(format!("{body}{}", check_digits(body)), "1234567890123456789012345678901234567890123456789012345678908372");
        let key = parse_recovery_key("1234 5678 9012 3456 7890 1234 5678 9012 3456 7890 1234 5678 9012 3456 7890 8372").unwrap();
        let master = master_key(&key, &[7u8; 16], "u1");
        assert_eq!(key_check(&master), "5bFQ6AHoNnAejE+dzMDVlA==");
        let ctx = PartContext { version: 1, user_id: "u1".into(), backup_id: "b1".into(), compression: "gzip".into() };
        let sealed = seal_part(&data_key(&master, &[9u8; 16]), &ctx, 0, true, &[1, 2, 3]);
        let tag: String = sealed[sealed.len() - 16..].iter().map(|b| format!("{b:02x}")).collect();
        assert_eq!(tag, "ff1754082b36019b1fdf67e98f6edbee");
    }

    #[test]
    fn parts_round_trip() {
        let master = master_key(&new_recovery_key(), &[7u8; 16], "u1");
        let key = data_key(&master, &[9u8; 16]);
        let ctx = PartContext { version: 1, user_id: "u1".into(), backup_id: "b1".into(), compression: "gzip".into() };
        let data = vec![42u8; 1000];
        let sealed = seal_part(&key, &ctx, 0, true, &data);
        assert_eq!(sealed.len(), PAD_BYTES + TAG_BYTES);
        assert_eq!(open_part(&key, &ctx, 0, true, &sealed).unwrap(), data);
        assert!(open_part(&key, &ctx, 1, true, &sealed).is_err());
    }
}
