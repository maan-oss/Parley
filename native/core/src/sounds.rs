//! The person's own sounds: ringtones made from a video or a song (lib/custom-sounds.ts). The phone cuts the part chosen into a
//! one-channel WAV itself (Kotlin's SoundMaker) and hands it here; this keeps it, and keeps the list in step with the account's
//! vault, so a sound made on the website rings here and one made here rings there. Each sound is one sealed vault document
//! (its name, length and picture) with the WAV sealed as a file under it, under the account's vault key: the same documents
//! and files the website writes.
//!
//! A sound's WAV lives in the app's folder (sounds/<id>.wav). Chosen as a ringtone by the id "sound:<id>".

use crate::api::{Api, ApiError};
use crate::imports::{open_file, seal_file};
use crate::secret;
use crate::store::Store;
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::path::PathBuf;

/// One sync at a time.
pub static RUN: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

const SOUNDS: &str = "ownSound";
const DROPS: &str = "ownSoundDrops";
const DOC_VERSION: i64 = 1;
pub const MAX_SOUNDS: usize = 12;
const PREFIX: &str = "50dd5e7d";

fn s<'a>(v: &'a Value, k: &str) -> &'a str {
    v.get(k).and_then(|x| x.as_str()).unwrap_or("")
}

fn bare(id: &str) -> &str {
    id.strip_prefix("sound:").unwrap_or(id)
}

/// The vault document a sound is kept in (sound-id.ts soundDocId): named from the sound's id, so every device names the same one.
pub fn doc_id(sound: &str) -> String {
    let h: String = Sha256::digest(format!("parley.sound:{}", bare(sound)).as_bytes()).iter().map(|b| format!("{b:02x}")).collect();
    format!("{PREFIX}-{}-4{}-8{}-{}", &h[0..4], &h[4..7], &h[7..10], &h[10..22])
}

/// Where a sound's WAV is kept on this device.
pub fn path(dir: &str, id: &str) -> PathBuf {
    let safe: String = bare(id).chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').take(64).collect();
    PathBuf::from(dir.trim_end_matches('/')).join("sounds").join(format!("{safe}.wav"))
}

fn all(store: &Store) -> Vec<Value> {
    let mut out = Vec::new();
    let mut after: Option<String> = None;
    loop {
        let page = store.entries_page(SOUNDS, after.as_deref(), 200, "");
        if page.is_empty() {
            break;
        }
        after = page.last().map(|(k, _)| k.clone());
        out.extend(page.into_iter().map(|(_, v)| v));
    }
    out.sort_by_key(|v| v.get("createdAt").and_then(|c| c.as_i64()).unwrap_or(0));
    out
}

fn listing(v: &Value) -> Value {
    json!({ "id": s(v, "id"), "name": s(v, "name"), "duration": v.get("duration").cloned().unwrap_or(json!(0)), "peaks": v.get("peaks").cloned().unwrap_or(json!([])), "createdAt": v.get("createdAt").cloned().unwrap_or(json!(0)) })
}

/// The sounds on this device, oldest first: [{id, name, duration, peaks, createdAt, path}] ("path" only once its WAV is here).
pub fn list(store: &Store, dir: &str) -> Value {
    Value::Array(
        all(store)
            .iter()
            .map(|v| {
                let mut l = listing(v);
                let p = path(dir, s(v, "id"));
                if p.exists() {
                    l["path"] = json!(p.to_string_lossy());
                }
                l
            })
            .collect(),
    )
}

/// Keeps a sound made on this device (its WAV already cut). It goes to the account's other devices at the next sync. Answers
/// its ringtone id ("sound:<id>").
pub fn add(store: &Store, dir: &str, wav: &[u8], name: &str, duration: f64, peaks: &Value, now: i64) -> Result<String, String> {
    if all(store).len() >= MAX_SOUNDS {
        return Err("settings.ringtone.full".into());
    }
    if wav.len() < 44 || &wav[0..4] != b"RIFF" {
        return Err("settings.ringtone.unreadable".into());
    }
    let id = uuid::Uuid::new_v4().to_string();
    let p = path(dir, &id);
    if let Some(parent) = p.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    std::fs::write(&p, wav).map_err(|_| "failed".to_string())?;
    let peaks: Vec<Value> = peaks.as_array().cloned().unwrap_or_default().into_iter().take(48).collect();
    let name: String = name.trim().chars().take(32).collect();
    let item = json!({ "id": id, "name": name, "duration": duration, "peaks": peaks, "createdAt": now });
    store.set(SOUNDS, &id, &item).map_err(|_| "failed".to_string())?;
    Ok(format!("sound:{id}"))
}

fn drops(store: &Store) -> Vec<Value> {
    store.get(DROPS, "list").and_then(|v| v.as_array().cloned()).unwrap_or_default()
}

/// Deletes a sound here and, at the next sync, on the account's other devices.
pub fn remove(store: &Store, dir: &str, id: &str) {
    let id = bare(id).to_string();
    let Some(item) = store.get(SOUNDS, &id) else { return };
    let doc = item.get("vault").map(|v| s(v, "doc").to_string()).filter(|d| !d.is_empty()).unwrap_or_else(|| doc_id(&id));
    let file = item.get("vault").and_then(|v| v.get("file")).map(|f| s(f, "id").to_string()).unwrap_or_default();
    let mut list: Vec<Value> = drops(store).into_iter().filter(|d| s(d, "doc") != doc).collect();
    list.push(json!({ "doc": doc, "file": file }));
    let _ = store.set(DROPS, "list", &Value::Array(list));
    let _ = store.delete(SOUNDS, &id);
    let _ = std::fs::remove_file(path(dir, &id));
}

fn err(e: ApiError) -> String {
    match e {
        ApiError::SignedOut => "session.signInAgain".into(),
        ApiError::Network => "network".into(),
        _ => "failed".into(),
    }
}

async fn put_doc(api: &Api, key: &str, doc: &str, value: &Value) -> Result<i64, String> {
    let sealed = secret::seal_with(key, value).ok_or("failed")?;
    let res = api.put_bytes(&format!("/api/vault/chat/{doc}"), sealed.into_bytes()).await.map_err(err)?;
    res.get("rev").and_then(|r| r.as_i64()).ok_or_else(|| "failed".to_string())
}

async fn remove_remote(api: &Api, p: &str) -> bool {
    api.send_json(reqwest::Method::DELETE, p, &json!({})).await.is_ok()
}

/// Sends a sound this device made and the vault hasn't (custom-sounds.ts send): the document first, then the file under it,
/// then the document again naming the file.
async fn send(store: &Store, api: &Api, dir: &str, key: &str, item: &Value) -> Result<(), String> {
    let id = s(item, "id").to_string();
    let wav = std::fs::read(path(dir, &id)).map_err(|_| "failed".to_string())?;
    let doc = doc_id(&id);
    let (sealed, file_key) = seal_file(&wav).ok_or("failed")?;
    let file_id = uuid::Uuid::new_v4().to_string();
    let file = json!({ "id": file_id, "key": file_key, "mime": "audio/wav", "size": wav.len() });
    let l = listing(item);
    put_doc(api, key, &doc, &json!({ "v": DOC_VERSION, "sound": l })).await?;
    api.put_bytes(&format!("/api/vault/media/{file_id}?chat={doc}"), sealed).await.map_err(err)?;
    let mut with_file = l.clone();
    with_file["file"] = file.clone();
    let rev = put_doc(api, key, &doc, &json!({ "v": DOC_VERSION, "sound": with_file })).await?;
    // Deleted while it went up: it comes out of the vault again at the next sync.
    let Some(mut now) = store.get(SOUNDS, &id) else {
        let mut list: Vec<Value> = drops(store).into_iter().filter(|d| s(d, "doc") != doc).collect();
        list.push(json!({ "doc": doc, "file": file_id }));
        let _ = store.set(DROPS, "list", &Value::Array(list));
        return Ok(());
    };
    now["vault"] = json!({ "doc": doc, "rev": rev, "file": file });
    store.set(SOUNDS, &id, &now).map_err(|_| "failed".to_string())
}

/// One run (custom-sounds.ts runSync): deletions made here go, sounds made here go up, sounds made elsewhere come down, and
/// one taken out of the vault on another device goes here too. Answers whether the list here changed.
pub async fn sync(store: &Store, api: &Api, dir: &str, key: &str) -> Result<bool, String> {
    let state = api.get_json("/api/vault").await.map_err(err)?;
    let mut remote: Vec<(String, i64)> = state
        .get("chats")
        .and_then(|c| c.as_array())
        .cloned()
        .unwrap_or_default()
        .iter()
        .map(|c| (s(c, "id").to_string(), c.get("rev").and_then(|r| r.as_i64()).unwrap_or(0)))
        .filter(|(id, _)| id.starts_with(&format!("{PREFIX}-")))
        .collect();
    // Deletions made here.
    let mut left = Vec::new();
    for d in drops(store) {
        let doc = s(&d, "doc").to_string();
        let had = remote.iter().any(|(id, _)| *id == doc);
        if had && !remove_remote(api, &format!("/api/vault/chat/{doc}")).await {
            left.push(d);
            continue;
        }
        if !s(&d, "file").is_empty() {
            let _ = remove_remote(api, &format!("/api/vault/media/{}", s(&d, "file"))).await;
        }
        remote.retain(|(id, _)| *id != doc);
    }
    let _ = store.set(DROPS, "list", &Value::Array(left.clone()));
    let dropping: Vec<String> = left.iter().map(|d| s(d, "doc").to_string()).collect();
    let mut changed = false;
    // This device's: taken out elsewhere, or not sent yet.
    for item in all(store) {
        let id = s(&item, "id").to_string();
        let doc = item.get("vault").map(|v| s(v, "doc").to_string()).unwrap_or_default();
        if !doc.is_empty() {
            if !remote.iter().any(|(r, _)| *r == doc) {
                let _ = store.delete(SOUNDS, &id);
                let _ = std::fs::remove_file(path(dir, &id));
                changed = true;
            }
            continue;
        }
        // One that can't be sent now is tried at the next sync.
        let _ = send(store, api, dir, key, &item).await;
    }
    // The others' sounds not here yet.
    let known: Vec<String> = all(store).iter().filter_map(|v| v.get("vault").map(|x| s(x, "doc").to_string())).collect();
    for (doc, rev) in remote {
        if known.contains(&doc) || dropping.contains(&doc) {
            continue;
        }
        let Ok(bytes) = api.get_bytes(&format!("/api/vault/chat/{doc}")).await else { continue };
        let Ok(text) = String::from_utf8(bytes) else { continue };
        let Some(opened) = secret::open_with(key, &text) else { continue };
        if opened.get("v").and_then(|v| v.as_i64()) != Some(DOC_VERSION) {
            continue;
        }
        let Some(sound) = opened.get("sound").cloned() else { continue };
        let Some(file) = sound.get("file").cloned() else { continue };
        let id = s(&sound, "id").to_string();
        if id.is_empty() || store.get(SOUNDS, &id).is_some() {
            continue;
        }
        let Ok(sealed) = api.get_bytes(&format!("/api/vault/media/{}", s(&file, "id"))).await else { continue };
        let Some(wav) = open_file(&sealed, s(&file, "key")) else { continue };
        let p = path(dir, &id);
        if let Some(parent) = p.parent() {
            let _ = std::fs::create_dir_all(parent);
        }
        if std::fs::write(&p, wav).is_err() {
            continue;
        }
        let mut item = listing(&sound);
        item["vault"] = json!({ "doc": doc, "rev": rev, "file": file });
        if store.set(SOUNDS, &id, &item).is_ok() {
            changed = true;
        }
    }
    Ok(changed)
}

#[cfg(test)]
mod tests {
    #[test]
    fn doc_id_matches_the_website() {
        // sound-id.ts soundDocId("abc"): sha256("parley.sound:abc").
        let id = super::doc_id("sound:abc");
        assert!(id.starts_with("50dd5e7d-"));
        assert_eq!(id.len(), "50dd5e7d-xxxx-4xxx-8xxx-xxxxxxxxxxxx".len());
        assert_eq!(id, super::doc_id("abc"));
        assert_eq!(id, "50dd5e7d-5e44-46ba-80a5-d62ba8c81925");
    }
}
