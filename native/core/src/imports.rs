//! Chats brought in from other apps (lib/import/store.ts and lib/import/vault.ts). The phone reads an export itself (Kotlin's
//! ImportReader) and hands each chat here; this keeps them, and keeps them in step with the account's vault, so a chat brought
//! in on the website shows here and one brought in here shows there. The vault holds each chat as one sealed document and each
//! file sealed on its own, under the account's vault key: the same documents, files and key the website writes, byte for byte.
//!
//! A chat's files are kept in the app's folder (imports/<chat>/<file>). A chat that came from the vault fetches its files when
//! it is opened, rather than all at once, so a phone on mobile data isn't made to download every photo of every chat.

use crate::api::{Api, ApiError};
use crate::b64;
use crate::secret;
use crate::store::{Store, Write};
use crate::util::random_bytes;
use aes_gcm::aead::{Aead, KeyInit};
use aes_gcm::{Aes256Gcm, Nonce};
use serde_json::{json, Map, Value};
use std::collections::HashSet;
use std::path::PathBuf;

/// One sync at a time.
pub static RUN: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

const CHATS: &str = "importChat";
const MESSAGES: &str = "importMessages";
const LAST: &str = "importLast";
const DROPS: &str = "importDrops";
const DOC_VERSION: i64 = 1;
/// The most a file may be to be synced (vault.ts FILE_MAX_BYTES). A larger one stays on the device that has it.
const FILE_MAX_BYTES: u64 = 100 * 1024 * 1024;
/// The status archive's and the person's own sounds' documents share the vault (status-archive-id.ts, sound-id.ts).
const NOT_CHATS: [&str; 2] = ["5a7a2c41-", "50dd5e7d-"];

fn s<'a>(v: &'a Value, k: &str) -> &'a str {
    v.get(k).and_then(|x| x.as_str()).unwrap_or("")
}

/// Where a file the chat keeps lives on this device. The key is "<chat id>/<the file's name in the export>", and the name
/// can hold folders ("photos/photo_1.jpg"), so it is flattened into one safe file name.
pub fn media_path(dir: &str, key: &str) -> PathBuf {
    let (chat, name) = key.split_once('/').unwrap_or(("_", key));
    let safe = |t: &str| -> String {
        let out: String = t.chars().map(|c| if c.is_alphanumeric() || matches!(c, '.' | '-' | '_') { c } else { '_' }).collect();
        let out = out.trim_start_matches('.').to_string();
        if out.is_empty() { "_".to_string() } else { out.chars().take(160).collect() }
    };
    PathBuf::from(dir.trim_end_matches('/')).join("imports").join(safe(chat)).join(safe(name))
}

fn chat_dir(dir: &str, chat_id: &str) -> PathBuf {
    media_path(dir, &format!("{chat_id}/x")).parent().map(|p| p.to_path_buf()).unwrap_or_default()
}

pub fn details(store: &Store, id: &str) -> Option<Value> {
    store.get(CHATS, id)
}

pub fn messages(store: &Store, id: &str) -> Vec<Value> {
    store.get(MESSAGES, id).and_then(|v| v.as_array().cloned()).unwrap_or_default()
}

/// The last thing said in a chat, for its row (imports.tsx lastOf): a person's words, or the name of a file.
fn last_of(messages: &[Value]) -> Value {
    for m in messages.iter().rev() {
        if s(m, "kind") == "system" {
            continue;
        }
        let text = s(m, "text").split_whitespace().collect::<Vec<_>>().join(" ");
        let media = s(m, "kind") == "media";
        if !text.is_empty() || media {
            let shown = if text.is_empty() { s(m, "media").to_string() } else { text.clone() };
            return json!({ "from": s(m, "from"), "text": shown, "media": media && text.is_empty() });
        }
    }
    Value::Null
}

fn put_chat(store: &Store, details: &Value, messages: &[Value]) -> Result<(), String> {
    let id = s(details, "id").to_string();
    store
        .together(vec![
            Write::set(CHATS, vec![(id.clone(), details.clone())]),
            Write::set(MESSAGES, vec![(id.clone(), Value::Array(messages.to_vec()))]),
            Write::set(LAST, vec![(id, last_of(messages))]),
        ])
        .map_err(|_| "failed".to_string())
}

fn put_messages(store: &Store, id: &str, messages: &[Value]) {
    let _ = store.together(vec![
        Write::set(MESSAGES, vec![(id.to_string(), Value::Array(messages.to_vec()))]),
        Write::set(LAST, vec![(id.to_string(), last_of(messages))]),
    ]);
}

fn put_details(store: &Store, details: &Value) {
    let _ = store.set(CHATS, s(details, "id"), details);
}

fn all_details(store: &Store) -> Vec<Value> {
    let mut out = Vec::new();
    let mut after: Option<String> = None;
    loop {
        let page = store.entries_page(CHATS, after.as_deref(), 200, "");
        if page.is_empty() {
            break;
        }
        after = page.last().map(|(k, _)| k.clone());
        out.extend(page.into_iter().map(|(_, v)| v));
    }
    out
}

/// Every imported chat on this device, the latest first, each with its last line ("last").
pub fn list(store: &Store) -> Value {
    let mut chats = all_details(store);
    chats.sort_by_key(|c| std::cmp::Reverse(c.get("lastAt").and_then(|v| v.as_i64()).unwrap_or(0)));
    Value::Array(
        chats
            .into_iter()
            .map(|mut c| {
                let last = store.get(LAST, s(&c, "id")).unwrap_or(Value::Null);
                c["last"] = last;
                c
            })
            .collect(),
    )
}

/// Stores a chat read from an export (plan.ts saveImport): `chat` is {id, source, title, me, senders, messages}, each message
/// as the website keeps it ({at, from, kind, text, media?, mediaKey?, mime?, size?, missing?}). Its files are already in
/// place (media_path). It is pending until the vault has it.
pub fn save(store: &Store, chat: &Value, now: i64) -> Result<Value, String> {
    let id = s(chat, "id").to_string();
    if id.is_empty() {
        return Err("failed".into());
    }
    let messages = chat.get("messages").and_then(|m| m.as_array()).cloned().unwrap_or_default();
    let (mut first, mut last) = (i64::MAX, i64::MIN);
    for m in &messages {
        let at = m.get("at").and_then(|v| v.as_i64()).unwrap_or(0);
        first = first.min(at);
        last = last.max(at);
    }
    let details = json!({
        "id": id,
        "source": s(chat, "source"),
        "title": s(chat, "title"),
        "me": s(chat, "me"),
        "senders": chat.get("senders").cloned().unwrap_or(json!([])),
        "messageCount": messages.len(),
        "mediaCount": messages.iter().filter(|m| s(m, "kind") == "media").count(),
        "firstAt": if first == i64::MAX { 0 } else { first },
        "lastAt": if last == i64::MIN { 0 } else { last },
        "importedAt": now,
        "pending": true,
    });
    put_chat(store, &details, &messages)?;
    Ok(details)
}

pub fn has_pending(store: &Store) -> bool {
    all_details(store).iter().any(|c| c.get("pending").and_then(|p| p.as_bool()).unwrap_or(false))
}

// ---- removals waiting to reach the server ----

fn drops(store: &Store) -> Vec<Value> {
    store.get(DROPS, "list").and_then(|v| v.as_array().cloned()).unwrap_or_default()
}

fn add_drops(store: &Store, items: Vec<Value>) {
    if items.is_empty() {
        return;
    }
    let mut all = drops(store);
    all.extend(items);
    let _ = store.set(DROPS, "list", &Value::Array(all));
}

async fn remove_remote(api: &Api, path: &str) -> bool {
    match api.send_json(reqwest::Method::DELETE, path, &json!({})).await {
        // A missing item is already gone, which is what was wanted (a refusal below 500 answers with its error).
        Ok(_) => true,
        Err(_) => false,
    }
}

async fn send_drops(store: &Store, api: &Api) {
    let items = drops(store);
    if items.is_empty() {
        return;
    }
    let mut left = Vec::new();
    for d in items {
        let path = if s(&d, "kind") == "chat" { format!("/api/vault/chat/{}", s(&d, "id")) } else { format!("/api/vault/media/{}", s(&d, "id")) };
        if !remove_remote(api, &path).await {
            left.push(d);
        }
    }
    let _ = store.set(DROPS, "list", &Value::Array(left));
}

/// Removes a chat from this device, and from the vault once it can be reached (vault.ts removeImportedChat).
pub fn remove(store: &Store, dir: &str, id: &str) {
    let details = details(store, id);
    let messages = messages(store, id);
    let mut items = Vec::new();
    if details.as_ref().and_then(|d| d.get("rev")).is_some() || messages.iter().any(|m| m.get("vault").is_some()) {
        items.push(json!({ "kind": "chat", "id": id }));
    }
    for m in &messages {
        if let Some(v) = m.get("vault") {
            items.push(json!({ "kind": "file", "id": s(v, "id") }));
        }
    }
    let _ = store.together(vec![Write::delete(CHATS, vec![id.to_string()]), Write::delete(MESSAGES, vec![id.to_string()]), Write::delete(LAST, vec![id.to_string()])]);
    let _ = std::fs::remove_dir_all(chat_dir(dir, id));
    add_drops(store, items);
}

/// Removes a chat's files here and from the vault, and keeps its messages (vault.ts clearImportedMedia).
pub fn clear_media(store: &Store, dir: &str, id: &str) {
    let Some(mut details) = details(store, id) else { return };
    let mut gone = Vec::new();
    let kept: Vec<Value> = messages(store, id)
        .into_iter()
        .map(|mut m| {
            if let Some(v) = m.get("vault") {
                gone.push(json!({ "kind": "file", "id": s(v, "id") }));
            }
            if m.get("mediaKey").is_some() || m.get("vault").is_some() {
                if let Some(o) = m.as_object_mut() {
                    for k in ["mediaKey", "mime", "size", "vault"] {
                        o.remove(k);
                    }
                    o.insert("cleared".into(), json!(true));
                }
            }
            m
        })
        .collect();
    put_messages(store, id, &kept);
    let _ = std::fs::remove_dir_all(chat_dir(dir, id));
    add_drops(store, gone);
    details["pending"] = json!(true);
    put_details(store, &details);
}

/// Says who on Parley an imported chat was with, or (None) that it was with no one here (vault.ts linkImportedChat).
pub fn link(store: &Store, id: &str, peer: Option<&str>) {
    let Some(mut details) = details(store, id) else { return };
    if let Some(o) = details.as_object_mut() {
        match peer {
            Some(p) if !p.is_empty() => {
                o.insert("peer".into(), json!(p));
            }
            _ => {
                o.remove("peer");
            }
        }
        o.insert("pending".into(), json!(true));
    }
    put_details(store, &details);
}

// ---- the vault ----

fn doc_of(details: &Value, messages: &[Value]) -> Value {
    let mut chat = details.clone();
    if let Some(o) = chat.as_object_mut() {
        o.remove("rev");
        o.remove("pending");
    }
    let messages: Vec<Value> = messages
        .iter()
        .map(|m| {
            let mut c = m.clone();
            if let Some(o) = c.as_object_mut() {
                o.remove("mediaKey");
            }
            c
        })
        .collect();
    json!({ "v": DOC_VERSION, "chat": chat, "messages": messages })
}

async fn put_doc(api: &Api, key: &str, chat_id: &str, doc: &Value) -> Result<i64, String> {
    let sealed = secret::seal_with(key, doc).ok_or("failed")?;
    let res = api.put_bytes(&format!("/api/vault/chat/{chat_id}"), sealed.into_bytes()).await.map_err(err)?;
    res.get("rev").and_then(|r| r.as_i64()).ok_or_else(|| res.get("error").and_then(|e| e.as_str()).unwrap_or("failed").to_string())
}

fn err(e: ApiError) -> String {
    match e {
        ApiError::SignedOut => "session.signInAgain".into(),
        ApiError::Network => "network".into(),
        _ => "failed".into(),
    }
}

/// Seals a file for the vault as the website does (media.ts encryptFile): a fresh 32-byte key, and the 12-byte nonce before
/// the ciphertext. Answers the sealed bytes and the key, base64 with padding.
pub fn seal_file(plain: &[u8]) -> Option<(Vec<u8>, String)> {
    let raw = random_bytes(32);
    let nonce = random_bytes(12);
    let cipher = Aes256Gcm::new_from_slice(&raw).ok()?;
    let sealed = cipher.encrypt(Nonce::from_slice(&nonce), plain).ok()?;
    let mut out = nonce;
    out.extend(sealed);
    Some((out, b64::padded(&raw)))
}

pub fn open_file(sealed: &[u8], key: &str) -> Option<Vec<u8>> {
    if sealed.len() < 12 {
        return None;
    }
    let raw = b64::decode_any(key)?;
    let cipher = Aes256Gcm::new_from_slice(&raw).ok()?;
    cipher.decrypt(Nonce::from_slice(&sealed[..12]), &sealed[12..]).ok()
}

/// Sends a chat this device has and the vault doesn't (vault.ts pushChat): the document first (the chat's row has to exist
/// before its files can be stored), then its files, then the document again with the files it now refers to.
async fn push_chat(store: &Store, api: &Api, dir: &str, key: &str, id: &str) -> Result<(), String> {
    let Some(details) = details(store, id) else { return Ok(()) };
    let mut messages = messages(store, id);
    let mut rev = put_doc(api, key, id, &doc_of(&details, &messages)).await?;
    let mut stored = false;
    for m in messages.iter_mut() {
        if m.get("vault").is_some() || s(m, "media").is_empty() || s(m, "mediaKey").is_empty() {
            continue;
        }
        let path = media_path(dir, s(m, "mediaKey"));
        let size = std::fs::metadata(&path).map(|x| x.len()).unwrap_or(0);
        if size == 0 || size > FILE_MAX_BYTES {
            continue;
        }
        let Ok(plain) = std::fs::read(&path) else { continue };
        let Some((sealed, file_key)) = seal_file(&plain) else { continue };
        let file_id = uuid::Uuid::new_v4().to_string();
        let res = api.put_bytes(&format!("/api/vault/media/{file_id}?chat={id}"), sealed).await.map_err(err);
        if let Err(e) = res {
            if stored {
                put_messages(store, id, &messages);
            }
            return Err(e);
        }
        let mime = if s(m, "mime").is_empty() { "application/octet-stream".to_string() } else { s(m, "mime").to_string() };
        let size = m.get("size").and_then(|v| v.as_u64()).unwrap_or(size);
        m["vault"] = json!({ "id": file_id, "key": file_key, "mime": mime, "size": size });
        stored = true;
    }
    if stored {
        rev = put_doc(api, key, id, &doc_of(&details, &messages)).await?;
    }
    let mut next = details.clone();
    next["rev"] = json!(rev);
    next["pending"] = json!(false);
    put_chat(store, &next, &messages)
}

/// Brings this device's copy of a chat up to the revision the server has (vault.ts pullDoc). Files this device already
/// holds stay linked; the rest are fetched when the chat is opened (fetch_files).
async fn pull_doc(store: &Store, api: &Api, dir: &str, key: &str, id: &str, rev: i64) -> Result<(), String> {
    let bytes = api.get_bytes(&format!("/api/vault/chat/{id}")).await.map_err(err)?;
    let text = String::from_utf8(bytes).map_err(|_| "failed")?;
    let Some(doc) = secret::open_with(key, &text) else { return Ok(()) };
    let fits = doc.get("v").and_then(|v| v.as_i64()) == Some(DOC_VERSION) && doc.get("chat").map(|c| s(c, "id") == id).unwrap_or(false) && doc.get("messages").map(|m| m.is_array()).unwrap_or(false);
    if !fits {
        return Ok(());
    }
    let mut chat = doc["chat"].clone();
    chat["id"] = json!(id);
    chat["rev"] = json!(rev);
    chat["pending"] = json!(false);
    let messages: Vec<Value> = doc["messages"]
        .as_array()
        .cloned()
        .unwrap_or_default()
        .into_iter()
        .map(|mut m| {
            let local = format!("{id}/{}", s(&m, "media"));
            if m.get("vault").is_some() && !s(&m, "media").is_empty() && media_path(dir, &local).exists() {
                m["mediaKey"] = json!(local);
            }
            m
        })
        .collect();
    put_chat(store, &chat, &messages)
}

/// Downloads the files of a chat this device doesn't have yet, and keeps only the files it still uses (vault.ts fetchFiles).
/// Answers how many came down.
pub async fn fetch_files(store: &Store, api: &Api, dir: &str, id: &str) -> usize {
    let Some(d) = details(store, id) else { return 0 };
    if d.get("pending").and_then(|p| p.as_bool()).unwrap_or(false) {
        return 0;
    }
    let mut messages = messages(store, id);
    let mut fetched = 0;
    let mut changed = false;
    for m in messages.iter_mut() {
        let Some(v) = m.get("vault").cloned() else { continue };
        if s(m, "media").is_empty() {
            continue;
        }
        let local = format!("{id}/{}", s(m, "media"));
        let path = media_path(dir, &local);
        if s(m, "mediaKey") == local && path.exists() {
            continue;
        }
        if !path.exists() {
            let Ok(sealed) = api.get_bytes(&format!("/api/vault/media/{}", s(&v, "id"))).await else { continue };
            let Some(plain) = open_file(&sealed, s(&v, "key")) else { continue };
            if let Some(parent) = path.parent() {
                let _ = std::fs::create_dir_all(parent);
            }
            if std::fs::write(&path, plain).is_err() {
                continue;
            }
            fetched += 1;
        }
        m["mediaKey"] = json!(local);
        m["mime"] = v.get("mime").cloned().unwrap_or(Value::Null);
        m["size"] = v.get("size").cloned().unwrap_or(Value::Null);
        changed = true;
    }
    if changed {
        put_messages(store, id, &messages);
    }
    // Files the chat no longer refers to.
    let keep: HashSet<PathBuf> = messages.iter().filter(|m| !s(m, "mediaKey").is_empty()).map(|m| media_path(dir, s(m, "mediaKey"))).collect();
    if let Ok(entries) = std::fs::read_dir(chat_dir(dir, id)) {
        for e in entries.flatten() {
            if !keep.contains(&e.path()) {
                let _ = std::fs::remove_file(e.path());
            }
        }
    }
    fetched
}

/// One run (vault.ts runSync): removals waiting here, then the chats waiting to be sent, then what is new on the server, and
/// a chat the server no longer has was removed on another device. Answers whether anything here changed.
pub async fn sync(store: &Store, api: &Api, dir: &str, key: &str) -> Result<bool, String> {
    let before = list(store).to_string();
    send_drops(store, api).await;
    for c in all_details(store) {
        if c.get("pending").and_then(|p| p.as_bool()).unwrap_or(false) {
            // One that can't be sent now is tried on the next run.
            let _ = push_chat(store, api, dir, key, s(&c, "id")).await;
        }
    }
    send_drops(store, api).await;
    let state = api.get_json("/api/vault").await.map_err(err)?;
    let remote: Vec<(String, i64)> = state
        .get("chats")
        .and_then(|c| c.as_array())
        .cloned()
        .unwrap_or_default()
        .iter()
        .map(|c| (s(c, "id").to_string(), c.get("rev").and_then(|r| r.as_i64()).unwrap_or(0)))
        .filter(|(id, _)| !id.is_empty() && !NOT_CHATS.iter().any(|p| id.starts_with(p)))
        .collect();
    let local: Map<String, Value> = all_details(store).into_iter().map(|c| (s(&c, "id").to_string(), c)).collect();
    for (id, rev) in &remote {
        let have = local.get(id);
        if have.map(|h| h.get("pending").and_then(|p| p.as_bool()).unwrap_or(false)).unwrap_or(false) {
            continue;
        }
        if have.and_then(|h| h.get("rev")).and_then(|r| r.as_i64()) != Some(*rev) {
            let _ = pull_doc(store, api, dir, key, id, *rev).await;
        }
    }
    let ids: HashSet<&String> = remote.iter().map(|(id, _)| id).collect();
    for (id, c) in &local {
        let pending = c.get("pending").and_then(|p| p.as_bool()).unwrap_or(false);
        if !pending && c.get("rev").is_some() && !ids.contains(id) {
            let _ = store.together(vec![Write::delete(CHATS, vec![id.clone()]), Write::delete(MESSAGES, vec![id.clone()]), Write::delete(LAST, vec![id.clone()])]);
            let _ = std::fs::remove_dir_all(chat_dir(dir, id));
        }
    }
    Ok(list(store).to_string() != before)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn files_round_trip_and_paths_stay_inside() {
        let (sealed, key) = seal_file(b"hello pier").unwrap();
        assert_eq!(open_file(&sealed, &key).unwrap(), b"hello pier");
        assert!(open_file(&sealed[1..], &key).is_none());
        let p = media_path("/data", "abc/../../etc/passwd");
        assert!(p.starts_with("/data/imports/abc"));
        assert_eq!(p.file_name().unwrap().to_str().unwrap(), "_.._etc_passwd");
        let q = media_path("/data", "abc/photos/photo_1.jpg");
        assert_eq!(q, PathBuf::from("/data/imports/abc/photos_photo_1.jpg"));
    }

    #[test]
    fn save_list_remove() {
        let store = Store::open(":memory:", &[]).unwrap();
        let chat = json!({ "id": "c1", "source": "whatsapp", "title": "Ana", "me": "Maan", "senders": ["Ana", "Maan"], "messages": [
            { "at": 1000, "from": "Ana", "kind": "text", "text": "Hi  there" },
            { "at": 2000, "from": "Maan", "kind": "media", "text": "", "media": "IMG-1.jpg", "missing": true },
            { "at": 3000, "from": "", "kind": "system", "text": "Ana left" }
        ]});
        let d = save(&store, &chat, 5).unwrap();
        assert_eq!(d["messageCount"], json!(3));
        assert_eq!(d["mediaCount"], json!(1));
        assert_eq!(d["lastAt"], json!(3000));
        let l = list(&store);
        assert_eq!(l[0]["last"]["text"], json!("IMG-1.jpg"));
        assert!(has_pending(&store));
        remove(&store, "/nonexistent", "c1");
        assert_eq!(list(&store), json!([]));
    }
}
