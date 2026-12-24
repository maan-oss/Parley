//! The archive of updates (lib/status-archive.ts): this person's own updates, kept after their day is over, the same on every
//! device of the account. Each is kept here as it was opened (its words and look, and its photo, clip or sound as a plain file in
//! the app's folder, archive/<id>.file and .poster), and sealed into the account's vault as one document with its files under it:
//! the same documents and files the website writes. One deleted leaves a marker in its place, so a device that was away lets it
//! go too instead of sending it back.

use crate::api::{Api, ApiError};
use crate::imports::{open_file, seal_file};
use crate::secret;
use crate::store::Store;
use crate::util::now_ms;
use serde_json::{json, Map, Value};
use sha2::{Digest, Sha256};
use std::collections::{HashMap, HashSet};
use std::path::PathBuf;

/// One sync at a time.
pub static RUN: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

const KEPT: &str = "statusArchive";
const NOTES: &str = "statusArchiveNotes";
const DOC_VERSION: i64 = 1;
const PREFIX: &str = "5a7a2c41";
pub const MAX_KEPT: usize = 300;
const FILE_MAX_BYTES: usize = 100 * 1024 * 1024;
/// How long one deleted is remembered: longer than an update can be up.
const LET_GO_MS: i64 = 2 * 24 * 60 * 60_000;
pub const LIVE_MS: i64 = 24 * 60 * 60_000;

fn s<'a>(v: &'a Value, k: &str) -> &'a str {
    v.get(k).and_then(|x| x.as_str()).unwrap_or("")
}
fn n(v: &Value, k: &str) -> i64 {
    v.get(k).and_then(|x| x.as_i64().or_else(|| x.as_f64().map(|f| f as i64))).unwrap_or(0)
}

/// status-archive-id.ts archiveDocId.
pub fn doc_id(update: &str) -> String {
    let h: String = Sha256::digest(format!("parley.status-archive:{update}").as_bytes()).iter().map(|b| format!("{b:02x}")).collect();
    format!("{PREFIX}-{}-4{}-8{}-{}", &h[0..4], &h[4..7], &h[7..10], &h[10..22])
}

/// Where a kept file is on this device; `part` is "file" or "poster".
pub fn path(dir: &str, id: &str, part: &str) -> PathBuf {
    let safe: String = id.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_').take(80).collect();
    PathBuf::from(dir.trim_end_matches('/')).join("archive").join(format!("{safe}.{}", if part == "poster" { "poster" } else { "file" }))
}

/// Every update kept here, newest first.
pub fn all(store: &Store) -> Vec<Value> {
    let mut out = Vec::new();
    let mut after: Option<String> = None;
    loop {
        let page = store.entries_page(KEPT, after.as_deref(), 200, "");
        let Some((last, _)) = page.last() else { break };
        after = Some(last.clone());
        out.extend(page.into_iter().map(|(_, v)| v));
    }
    out.sort_by_key(|v| -n(v, "createdAt"));
    out
}

fn note(store: &Store, k: &str) -> Map<String, Value> {
    store.get(NOTES, k).and_then(|v| v.as_object().cloned()).unwrap_or_default()
}
fn set_note(store: &Store, k: &str, v: Map<String, Value>) {
    let _ = store.set(NOTES, k, &Value::Object(v));
}

/// Never kept again: deleted from the archive, or from the status, here or on another device.
fn let_go(store: &Store, ids: &[String]) {
    let now = now_ms();
    let mut gone = note(store, "letGo");
    gone.retain(|_, at| now - at.as_i64().unwrap_or(0) < LET_GO_MS);
    for id in ids {
        gone.insert(id.clone(), json!(now));
    }
    set_note(store, "letGo", gone);
}

fn forget(store: &Store, dir: &str, id: &str) {
    let _ = store.delete(KEPT, id);
    for part in ["file", "poster"] {
        let _ = std::fs::remove_file(path(dir, id, part));
    }
}

/// To be marked deleted in the vault at the next sync. Called while the update is still here, for its files' names.
fn drop_from_vault(store: &Store, ids: &[String]) {
    let mut drops = note(store, "drops");
    for id in ids {
        let vault = store.get(KEPT, id).and_then(|u| u.get("vault").cloned()).unwrap_or(json!({}));
        let files: Vec<&str> = ["file", "poster"].iter().filter_map(|p| vault.get(*p)).map(|f| s(f, "id")).filter(|f| !f.is_empty()).collect();
        drops.insert(doc_id(id), json!({ "id": id, "files": files }));
    }
    set_note(store, "drops", drops);
}

/// Whether this update can be kept now (it isn't already, and wasn't deleted).
pub fn wants(store: &Store, id: &str) -> bool {
    store.get(KEPT, id).is_none() && !note(store, "letGo").contains_key(id)
}

/// What is kept of an update's look (status-archive.ts keptMeta): no file paths, keys or a poll's results.
pub fn kept_meta(meta: &Value) -> Value {
    let mut out = Map::new();
    for k in ["caption", "w", "h", "thumb", "font", "ink", "words", "decor", "duration", "wave", "collage", "mentions", "reshare", "preview"] {
        if let Some(v) = meta.get(k).filter(|v| !v.is_null() && **v != json!("") && **v != json!([])) {
            out.insert(k.into(), v.clone());
        }
    }
    if let Some(m) = meta.get("music").filter(|m| m.is_object()) {
        // The song's name shows with the update; its sound isn't kept.
        let mut m = m.clone();
        m["src"] = json!("");
        out.insert("music".into(), m);
    }
    if let Some(st) = meta.get("sticker").filter(|x| s(x, "kind") == "question") {
        out.insert("sticker".into(), st.clone());
    }
    Value::Object(out)
}

/// One part of an update with its type.
pub type Part = (Vec<u8>, String);

fn write(dir: &str, id: &str, part: &str, bytes: &[u8]) -> bool {
    let p = path(dir, id, part);
    if let Some(parent) = p.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    std::fs::write(p, bytes).is_ok()
}

/// Keeps one of this person's updates. `update`: {id, kind, body, bg, meta, createdAt, close?}.
pub fn keep(store: &Store, dir: &str, update: &Value, file: Option<Part>, poster: Option<Part>) -> bool {
    let id = s(update, "id").to_string();
    let mut u = update.clone();
    u["keptAt"] = json!(now_ms());
    for (part, got) in [("file", &file), ("poster", &poster)] {
        if let Some((bytes, mime)) = got {
            if !write(dir, &id, part, bytes) {
                return false;
            }
            u[format!("{part}Mime")] = json!(mime);
        }
    }
    let ok = store.set(KEPT, &id, &u).is_ok();
    trim(store, dir);
    ok
}

/// Only the newest stay, here and in the vault.
fn trim(store: &Store, dir: &str) {
    let over: Vec<String> = all(store).iter().skip(MAX_KEPT).map(|u| s(u, "id").to_string()).collect();
    if !over.is_empty() {
        drop_from_vault(store, &over);
        for id in &over {
            forget(store, dir, id);
        }
    }
}

/// Deletes updates from the archive here and, at the next sync, everywhere.
pub fn remove(store: &Store, dir: &str, ids: &[String]) {
    let_go(store, ids);
    drop_from_vault(store, ids);
    for id in ids {
        forget(store, dir, id);
    }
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

async fn open_doc(api: &Api, key: &str, doc: &str) -> Option<Value> {
    let text = String::from_utf8(api.get_bytes(&format!("/api/vault/chat/{doc}")).await.ok()?).ok()?;
    secret::open_with(key, &text).filter(|d| n(d, "v") == DOC_VERSION)
}

async fn remove_remote(api: &Api, p: &str) -> bool {
    api.send_json(reqwest::Method::DELETE, p, &json!({})).await.is_ok()
}

fn document(u: &Value) -> Value {
    let mut d = json!({ "id": u["id"], "kind": u["kind"], "body": u["body"], "bg": u["bg"], "meta": u["meta"], "createdAt": u["createdAt"] });
    if u.get("close") == Some(&json!(true)) {
        d["close"] = json!(true);
    }
    d
}

/// Sends one kept here that the vault hasn't: the document, its files under it, then the document again naming them.
async fn send(store: &Store, api: &Api, dir: &str, key: &str, u: &Value, doc: &str) -> Result<i64, String> {
    let id = s(u, "id").to_string();
    let mut update = document(u);
    let mut rev = put_doc(api, key, doc, &json!({ "v": DOC_VERSION, "update": update })).await?;
    let mut vault = json!({ "doc": doc });
    let mut any = false;
    for part in ["file", "poster"] {
        let Ok(plain) = std::fs::read(path(dir, &id, part)) else { continue };
        if plain.is_empty() || plain.len() > FILE_MAX_BYTES {
            continue;
        }
        let (sealed, file_key) = seal_file(&plain).ok_or("failed")?;
        let file_id = uuid::Uuid::new_v4().to_string();
        let mime = Some(s(u, &format!("{part}Mime"))).filter(|m| !m.is_empty()).unwrap_or("application/octet-stream");
        api.put_bytes(&format!("/api/vault/media/{file_id}?chat={doc}"), sealed).await.map_err(err)?;
        let r = json!({ "id": file_id, "key": file_key, "mime": mime, "size": plain.len() });
        update[part] = r.clone();
        vault[part] = r;
        any = true;
    }
    if any {
        rev = put_doc(api, key, doc, &json!({ "v": DOC_VERSION, "update": update })).await?;
    }
    vault["rev"] = json!(rev);
    // Deleted while it went up: it is on the list of deletions already, and its files go with it.
    let Some(mut now) = store.get(KEPT, &id) else {
        let mut drops = note(store, "drops");
        let files: Vec<&str> = ["file", "poster"].iter().filter_map(|p| vault.get(*p)).map(|f| s(f, "id")).collect();
        drops.insert(doc.to_string(), json!({ "id": id, "files": files }));
        set_note(store, "drops", drops);
        return Ok(rev);
    };
    now["vault"] = vault;
    store.set(KEPT, &id, &now).map_err(|_| "failed".to_string())?;
    Ok(rev)
}

/// It has a file, and its document names none yet: the other device is still sending it.
fn waits(up: &Value) -> bool {
    s(up, "kind") != "text" && !up.get("file").map(|f| f.is_object()).unwrap_or(false)
}

/// One run (status-archive.ts runSync). Answers whether what is kept here changed.
pub async fn sync(store: &Store, api: &Api, dir: &str, key: &str) -> Result<bool, String> {
    let state = api.get_json("/api/vault").await.map_err(err)?;
    let mut remote: HashMap<String, i64> = state
        .get("chats")
        .and_then(|c| c.as_array())
        .into_iter()
        .flatten()
        .map(|c| (s(c, "id").to_string(), n(c, "rev")))
        .filter(|(id, _)| id.starts_with(&format!("{PREFIX}-")))
        .collect();
    let now = now_ms();
    let mut marks = note(store, "marks");
    let mut changed = false;
    // Deletions made here: each document becomes a marker.
    for (doc, d) in note(store, "drops") {
        let Ok(rev) = put_doc(api, key, &doc, &json!({ "v": DOC_VERSION, "gone": { "id": d["id"], "at": now } })).await else { continue };
        for f in d["files"].as_array().into_iter().flatten().filter_map(|f| f.as_str()) {
            let _ = remove_remote(api, &format!("/api/vault/media/{f}")).await;
        }
        remote.insert(doc.clone(), rev);
        marks.insert(doc.clone(), json!({ "rev": rev, "at": now }));
        let mut left = note(store, "drops");
        left.remove(&doc);
        set_note(store, "drops", left);
    }
    let gone_here = |id: &str| {
        let_go(store, &[id.to_string()]);
        let had = store.get(KEPT, id).is_some();
        forget(store, dir, id);
        had
    };
    // Taken out of the vault on another device.
    for u in all(store) {
        let doc = u.get("vault").map(|v| s(v, "doc").to_string()).unwrap_or_default();
        if !doc.is_empty() && !remote.contains_key(&doc) {
            changed |= gone_here(s(&u, "id"));
        }
    }
    // Markers past their time go.
    for (doc, m) in marks.clone() {
        if remote.get(&doc) != Some(&n(&m, "rev")) {
            marks.remove(&doc);
        } else if now - n(&m, "at") > LET_GO_MS {
            let _ = remove_remote(api, &format!("/api/vault/chat/{doc}")).await;
            remote.remove(&doc);
            marks.remove(&doc);
        }
    }
    // Kept here, not in the vault yet.
    for u in all(store) {
        if u.get("vault").is_some() {
            continue;
        }
        let id = s(&u, "id").to_string();
        let doc = doc_id(&id);
        if note(store, "drops").contains_key(&doc) {
            continue;
        }
        if let Some(rev) = remote.get(&doc).copied() {
            if marks.get(&doc).map(|m| n(m, "rev")) == Some(rev) {
                changed |= gone_here(&id);
                continue;
            }
            // Not to be read now (no connection): left for the next run rather than sent over it.
            let Some(there) = open_doc(api, key, &doc).await else { continue };
            if let Some(g) = there.get("gone") {
                marks.insert(doc.clone(), json!({ "rev": rev, "at": n(g, "at") }));
                changed |= gone_here(&id);
                continue;
            }
            let up = &there["update"];
            if up.is_object() && !(waits(up) && path(dir, &id, "file").exists()) {
                if let Some(mut mine) = store.get(KEPT, &id) {
                    mine["vault"] = json!({ "doc": doc, "rev": rev, "file": up["file"], "poster": up["poster"] });
                    let _ = store.set(KEPT, &id, &mine);
                }
                continue;
            }
        }
        match send(store, api, dir, key, &u, &doc).await {
            Ok(rev) => {
                remote.insert(doc, rev);
            }
            // The rest go at the next run.
            Err(code) if code == "network" => break,
            Err(_) => {}
        }
    }
    // What the others kept or deleted.
    let have: HashMap<String, Value> = all(store).into_iter().filter_map(|u| Some((s(u.get("vault")?, "doc").to_string(), u))).collect();
    let dropping: HashSet<String> = note(store, "drops").keys().cloned().collect();
    for (doc, rev) in &remote {
        let mine = have.get(doc);
        if mine.map(|u| n(&u["vault"], "rev")) == Some(*rev) || dropping.contains(doc) || marks.get(doc).map(|m| n(m, "rev")) == Some(*rev) {
            continue;
        }
        let Some(there) = open_doc(api, key, doc).await else { continue };
        if let Some(g) = there.get("gone") {
            marks.insert(doc.clone(), json!({ "rev": rev, "at": n(g, "at") }));
            changed |= gone_here(s(g, "id"));
            continue;
        }
        let up = &there["update"];
        let id = s(up, "id").to_string();
        if id.is_empty() || waits(up) || note(store, "letGo").contains_key(&id) {
            continue;
        }
        let mut kept = document(up);
        let mut whole = true;
        for part in ["file", "poster"] {
            let r = &up[part];
            if !r.is_object() {
                continue;
            }
            kept[format!("{part}Mime")] = r["mime"].clone();
            let same = mine.map(|u| s(&u["vault"][part], "id") == s(r, "id")).unwrap_or(false) && path(dir, &id, part).exists();
            if same {
                continue;
            }
            let plain = match api.get_bytes(&format!("/api/vault/media/{}", s(r, "id"))).await {
                Ok(sealed) => open_file(&sealed, s(r, "key")),
                Err(_) => None,
            };
            let ok = plain.map(|p| write(dir, &id, part, &p)).unwrap_or(false);
            whole &= ok || part == "poster";
        }
        if !whole {
            continue;
        }
        kept["keptAt"] = mine.map(|u| u["keptAt"].clone()).unwrap_or(json!(now));
        kept["vault"] = json!({ "doc": doc, "rev": rev, "file": up["file"], "poster": up["poster"] });
        changed |= store.set(KEPT, &id, &kept).is_ok();
    }
    set_note(store, "marks", marks);
    if changed {
        trim(store, dir);
    }
    Ok(changed)
}

#[cfg(test)]
mod tests {
    #[test]
    fn doc_id_matches_the_website() {
        assert_eq!(super::doc_id("abc"), "5a7a2c41-925f-4f48-8e03-55225e0924d2");
    }
}
