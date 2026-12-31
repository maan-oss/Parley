//! The device's own database: one SQLite file in the app's private storage.
//!
//! Two parts:
//! - `kv`: what the web app keeps in its IndexedDB encryption store (lib/e2e/store.ts), by namespace: "kv" (the device, its
//!   account, its post-quantum keys, small records), "sessions" (Olm sessions by device id, pq peers, Megolm sessions), "plain"
//!   (the text this device has read or sent, by message id), "media" (file keys by media id). Values are JSON.
//! - the account's copy: chats, people, status updates, calls and the single sections, each kept as the server sent it (sealed),
//!   so its sync hash matches the server's; and messages, kept sealed and opened side by side.
//!
//! Writes that must land together (a message's text with the Olm session that opened it) go in one transaction (`together`).

use rusqlite::{params, Connection, OptionalExtension};
use serde_json::Value;
use std::collections::HashMap;
use std::sync::Mutex;

/// Kept out of every list a screen draws: deleted for everyone, whether the sealed copy or the opened one says so.
const NOT_DELETED: &str = "AND COALESCE(json_extract(raw, '$.deleted'), 0) = 0 AND COALESCE(json_extract(opened, '$.deleted'), 0) = 0";

pub struct Write {
    pub ns: String,
    pub entries: Vec<(String, Option<Value>)>,
}

impl Write {
    pub fn set(ns: &str, entries: Vec<(String, Value)>) -> Write {
        Write { ns: ns.to_string(), entries: entries.into_iter().map(|(k, v)| (k, Some(v))).collect() }
    }

    pub fn delete(ns: &str, keys: Vec<String>) -> Write {
        Write { ns: ns.to_string(), entries: keys.into_iter().map(|k| (k, None)).collect() }
    }
}

/// Which messages Store::across looks for.
#[derive(Clone, Copy)]
pub enum Across {
    Home,
    Dates,
    Money,
}

pub struct Store {
    conn: Mutex<Connection>,
}

#[derive(Debug, thiserror::Error)]
pub enum StoreError {
    #[error("database: {0}")]
    Db(#[from] rusqlite::Error),
    #[error("file: {0}")]
    File(#[from] std::io::Error),
    #[error("the locked copy did not match")]
    Lock,
}

const SCHEMA: &str = "
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA foreign_keys = OFF;
CREATE TABLE IF NOT EXISTS kv (ns TEXT NOT NULL, k TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY (ns, k)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS items (kind TEXT NOT NULL, id TEXT NOT NULL, pos INTEGER NOT NULL, raw TEXT NOT NULL, PRIMARY KEY (kind, id)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS single (k TEXT PRIMARY KEY, raw TEXT NOT NULL) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  chat_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  raw TEXT NOT NULL,
  opened TEXT
);
CREATE INDEX IF NOT EXISTS messages_by_chat ON messages (chat_id, created_at);
CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL) WITHOUT ROWID;
";

/// A database that isn't locked says what it is in its first bytes; a locked one is noise from its first byte.
fn is_plain(path: &str) -> bool {
    use std::io::Read;
    let mut head = [0u8; 16];
    std::fs::File::open(path).and_then(|mut f| f.read_exact(&mut head)).is_ok() && &head == b"SQLite format 3\0"
}

fn remove_db(path: &str) {
    for end in ["", "-wal", "-shm", "-journal"] {
        let _ = std::fs::remove_file(format!("{path}{end}"));
    }
}

fn key_words(key: &[u8]) -> zeroize::Zeroizing<String> {
    let mut out = zeroize::Zeroizing::new(String::with_capacity(8 + key.len() * 2));
    out.push_str("raw:hex:");
    for b in key {
        out.push_str(&format!("{b:02x}"));
    }
    out
}

fn open_locked(path: &str, key: &[u8]) -> Result<Connection, StoreError> {
    let conn = Connection::open(path)?;
    conn.pragma_update(None, "key", key_words(key).as_str())?;
    // The first read is what tells: a file locked with another key can't be read at all.
    conn.query_row("SELECT COUNT(*) FROM sqlite_master", [], |r| r.get::<_, i64>(0))?;
    Ok(conn)
}

/// How many rows each table has: what a copy is held against before it takes the original's place.
fn counts(conn: &Connection) -> rusqlite::Result<Vec<(String, i64)>> {
    let names: Vec<String> = conn.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")?.query_map([], |r| r.get(0))?.collect::<rusqlite::Result<_>>()?;
    names.into_iter().map(|n| Ok((n.clone(), conn.query_row(&format!("SELECT COUNT(*) FROM \"{n}\""), [], |r| r.get(0))?))).collect()
}

/// Locks a database that wasn't: a copy is made and locked, read back with the key and held against the original, and only then
/// takes its place. Stopped anywhere on the way, the original is still there and whole.
fn lock_file(path: &str, key: &[u8]) -> Result<(), StoreError> {
    let next = format!("{path}.new");
    let before = {
        let conn = Connection::open(path)?;
        // Everything waiting beside the file goes into it, so the file alone is the whole database.
        conn.query_row("PRAGMA wal_checkpoint(TRUNCATE)", [], |_| Ok(()))?;
        conn.pragma_update(None, "journal_mode", "DELETE")?;
        counts(&conn)?
    };
    std::fs::copy(path, &next)?;
    {
        let conn = Connection::open(&next)?;
        // Only a copy, thrown away if this stops: nothing is written twice for it.
        conn.pragma_update(None, "journal_mode", "OFF")?;
        conn.pragma_update(None, "synchronous", "OFF")?;
        conn.pragma_update(None, "rekey", key_words(key).as_str())?;
    }
    {
        let conn = open_locked(&next, key)?;
        let sound: String = conn.query_row("PRAGMA quick_check(1)", [], |r| r.get(0))?;
        if is_plain(&next) || sound != "ok" || counts(&conn)? != before {
            return Err(StoreError::Lock);
        }
    }
    std::fs::File::open(&next)?.sync_all()?;
    for end in ["-wal", "-shm", "-journal"] {
        let _ = std::fs::remove_file(format!("{path}{end}"));
    }
    std::fs::rename(&next, path)?;
    if let Some(dir) = std::path::Path::new(path).parent() {
        let _ = std::fs::File::open(dir).and_then(|d| d.sync_all());
    }
    Ok(())
}

impl StoreError {
    /// The file can't be read with this key: it was locked with another, and that key is gone.
    pub fn wrong_key(&self) -> bool {
        matches!(self, StoreError::Db(rusqlite::Error::SqliteFailure(e, _)) if e.code == rusqlite::ErrorCode::NotADatabase)
    }
}

impl Store {
    /// `key`: 32 bytes that lock the whole file (every page sealed with ChaCha20-Poly1305: messages, names and this device's
    /// private keys alike), or none, for a database in memory or where the phone can't keep a key. A database from before there
    /// was a key is locked with it the first time.
    pub fn open(path: &str, key: &[u8]) -> Result<Store, StoreError> {
        if path == ":memory:" || key.len() != 32 {
            let conn = if path == ":memory:" { Connection::open_in_memory()? } else { Connection::open(path)? };
            conn.execute_batch(SCHEMA)?;
            return Ok(Store { conn: Mutex::new(conn) });
        }
        // A copy that a stop in the middle left behind: the database itself is untouched until the copy is whole.
        remove_db(&format!("{path}.new"));
        if is_plain(path) {
            if let Err(e) = lock_file(path, key) {
                // No room for the copy, say. It goes on as it was, and is tried again the next time.
                log::warn!("the database could not be locked yet: {e}");
                remove_db(&format!("{path}.new"));
                return Store::open(path, &[]);
            }
        }
        let conn = open_locked(path, key)?;
        conn.execute_batch(SCHEMA)?;
        Ok(Store { conn: Mutex::new(conn) })
    }

    fn with<T>(&self, f: impl FnOnce(&mut Connection) -> rusqlite::Result<T>) -> Result<T, StoreError> {
        let mut conn = self.conn.lock().unwrap_or_else(|p| p.into_inner());
        Ok(f(&mut conn)?)
    }

    // ----- kv -----

    pub fn get(&self, ns: &str, key: &str) -> Option<Value> {
        self.with(|c| c.query_row("SELECT v FROM kv WHERE ns = ?1 AND k = ?2", params![ns, key], |r| r.get::<_, String>(0)).optional())
            .ok()
            .flatten()
            .and_then(|s| serde_json::from_str(&s).ok())
    }

    pub fn get_str(&self, ns: &str, key: &str) -> Option<String> {
        match self.get(ns, key) {
            Some(Value::String(s)) => Some(s),
            _ => None,
        }
    }

    pub fn get_many(&self, ns: &str, keys: &[String]) -> HashMap<String, Value> {
        let mut out = HashMap::new();
        let _ = self.with(|c| {
            let mut stmt = c.prepare_cached("SELECT v FROM kv WHERE ns = ?1 AND k = ?2")?;
            for k in keys {
                if let Some(s) = stmt.query_row(params![ns, k], |r| r.get::<_, String>(0)).optional()? {
                    if let Ok(v) = serde_json::from_str(&s) {
                        out.insert(k.clone(), v);
                    }
                }
            }
            Ok(())
        });
        out
    }

    pub fn set(&self, ns: &str, key: &str, value: &Value) -> Result<(), StoreError> {
        self.with(|c| c.execute("INSERT OR REPLACE INTO kv (ns, k, v) VALUES (?1, ?2, ?3)", params![ns, key, value.to_string()]).map(|_| ()))
    }

    pub fn delete(&self, ns: &str, key: &str) -> Result<(), StoreError> {
        self.with(|c| c.execute("DELETE FROM kv WHERE ns = ?1 AND k = ?2", params![ns, key]).map(|_| ()))
    }

    /// Several writes in one transaction: all of them land, or none.
    pub fn together(&self, writes: Vec<Write>) -> Result<(), StoreError> {
        self.with(|c| {
            let tx = c.transaction()?;
            {
                let mut put = tx.prepare_cached("INSERT OR REPLACE INTO kv (ns, k, v) VALUES (?1, ?2, ?3)")?;
                let mut del = tx.prepare_cached("DELETE FROM kv WHERE ns = ?1 AND k = ?2")?;
                for w in &writes {
                    for (k, v) in &w.entries {
                        match v {
                            Some(v) => put.execute(params![w.ns, k, v.to_string()])?,
                            None => del.execute(params![w.ns, k])?,
                        };
                    }
                }
            }
            tx.commit()
        })
    }

    pub fn count_prefix(&self, ns: &str, prefix: &str) -> i64 {
        self.with(|c| c.query_row("SELECT COUNT(*) FROM kv WHERE ns = ?1 AND k >= ?2 AND k < ?3", params![ns, prefix, format!("{prefix}\u{10ffff}")], |r| r.get(0)))
            .unwrap_or(0)
    }

    /// One page of a namespace's entries in key order, after `after` (from the start when None), within `prefix`.
    pub fn entries_page(&self, ns: &str, after: Option<&str>, limit: i64, prefix: &str) -> Vec<(String, Value)> {
        let from = after.map(|a| format!("{a}\u{0}")).unwrap_or_else(|| prefix.to_string());
        self.with(|c| {
            let mut stmt = c.prepare_cached("SELECT k, v FROM kv WHERE ns = ?1 AND k >= ?2 AND k < ?3 ORDER BY k LIMIT ?4")?;
            let rows = stmt.query_map(params![ns, from, format!("{prefix}\u{10ffff}"), limit], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))?;
            Ok(rows.filter_map(|r| r.ok()).filter_map(|(k, v)| serde_json::from_str(&v).ok().map(|v| (k, v))).collect())
        })
        .unwrap_or_default()
    }

    /// Everything this device keeps for an account, gone (sign-out, or another account signing in). What it knows of the public key
    /// directory stays (directory.rs): it is about the one log, not the account, and a server can't get a fresh start by signing
    /// someone out.
    pub fn clear_all(&self) -> Result<(), StoreError> {
        self.with(|c| c.execute_batch("DELETE FROM kv WHERE NOT (ns = 'kv' AND k IN ('kt:key', 'kt:head')); DELETE FROM items; DELETE FROM single; DELETE FROM messages; DELETE FROM meta;"))
    }

    // ----- meta -----

    pub fn meta(&self, key: &str) -> Option<String> {
        self.with(|c| c.query_row("SELECT v FROM meta WHERE k = ?1", params![key], |r| r.get(0)).optional()).ok().flatten()
    }

    pub fn set_meta(&self, key: &str, value: &str) -> Result<(), StoreError> {
        self.with(|c| c.execute("INSERT OR REPLACE INTO meta (k, v) VALUES (?1, ?2)", params![key, value]).map(|_| ()))
    }

    // ----- the account's copy -----

    /// A keyed collection (chats, statuses, calls, users) in its order, as the server sent each item.
    pub fn items(&self, kind: &str) -> Vec<Value> {
        self.with(|c| {
            let mut stmt = c.prepare_cached("SELECT raw FROM items WHERE kind = ?1 ORDER BY pos")?;
            let rows = stmt.query_map(params![kind], |r| r.get::<_, String>(0))?;
            Ok(rows.filter_map(|r| r.ok()).filter_map(|s| serde_json::from_str(&s).ok()).collect())
        })
        .unwrap_or_default()
    }

    /// Replaces a whole keyed collection.
    pub fn replace_items(&self, kind: &str, list: &[Value]) -> Result<(), StoreError> {
        self.with(|c| {
            let tx = c.transaction()?;
            tx.execute("DELETE FROM items WHERE kind = ?1", params![kind])?;
            {
                let mut put = tx.prepare_cached("INSERT OR REPLACE INTO items (kind, id, pos, raw) VALUES (?1, ?2, ?3, ?4)")?;
                for (i, v) in list.iter().enumerate() {
                    let id = v.get("id").and_then(|x| x.as_str()).unwrap_or_default();
                    put.execute(params![kind, id, i as i64, v.to_string()])?;
                }
            }
            tx.commit()
        })
    }

    pub fn singles(&self) -> HashMap<String, Value> {
        self.with(|c| {
            let mut stmt = c.prepare("SELECT k, raw FROM single")?;
            let rows = stmt.query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))?;
            Ok(rows.filter_map(|r| r.ok()).filter_map(|(k, s)| serde_json::from_str(&s).ok().map(|v| (k, v))).collect())
        })
        .unwrap_or_default()
    }

    pub fn set_single(&self, key: &str, value: Option<&Value>) -> Result<(), StoreError> {
        self.with(|c| match value {
            Some(v) => c.execute("INSERT OR REPLACE INTO single (k, raw) VALUES (?1, ?2)", params![key, v.to_string()]).map(|_| ()),
            None => c.execute("DELETE FROM single WHERE k = ?1", params![key]).map(|_| ()),
        })
    }

    /// Messages: the sealed copy as the server sent it, and the opened one (None while it hasn't been opened).
    pub fn put_messages(&self, rows: &[(Value, Option<Value>)]) -> Result<(), StoreError> {
        self.with(|c| {
            let tx = c.transaction()?;
            {
                let mut put = tx.prepare_cached("INSERT OR REPLACE INTO messages (id, chat_id, created_at, raw, opened) VALUES (?1, ?2, ?3, ?4, ?5)")?;
                for (raw, opened) in rows {
                    let id = raw.get("id").and_then(|x| x.as_str()).unwrap_or_default();
                    let chat = raw.get("chatId").and_then(|x| x.as_str()).unwrap_or_default();
                    let at = raw.get("createdAt").and_then(|x| x.as_i64()).unwrap_or(0);
                    put.execute(params![id, chat, at, raw.to_string(), opened.as_ref().map(|o| o.to_string())])?;
                }
            }
            tx.commit()
        })
    }

    pub fn set_opened(&self, id: &str, opened: &Value) -> Result<(), StoreError> {
        self.with(|c| c.execute("UPDATE messages SET opened = ?2 WHERE id = ?1", params![id, opened.to_string()]).map(|_| ()))
    }

    /// The chat a file came in: the one with a message that names it.
    pub fn chat_of_file(&self, id: &str) -> Option<String> {
        if id.is_empty() || !id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_') {
            return None;
        }
        self.with(|c| c.query_row("SELECT chat_id FROM messages WHERE instr(COALESCE(opened, raw), ?1) > 0 OR instr(raw, ?1) > 0 ORDER BY created_at DESC LIMIT 1", params![id], |r| r.get::<_, String>(0)).optional()).ok().flatten()
    }

    pub fn message(&self, id: &str) -> Option<(Value, Option<Value>)> {
        self.with(|c| {
            c.query_row("SELECT raw, opened FROM messages WHERE id = ?1", params![id], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?))).optional()
        })
        .ok()
        .flatten()
        .and_then(|(raw, opened)| Some((serde_json::from_str(&raw).ok()?, opened.and_then(|o| serde_json::from_str(&o).ok()))))
    }

    /// A chat's newest `limit` messages before `before` (ms), oldest first, opened where they have been.
    pub fn chat_messages(&self, chat_id: &str, before: Option<i64>, limit: i64) -> Vec<(Value, Option<Value>)> {
        self.chat_rows_where(chat_id, before, limit, "")
    }

    /// The same, as the screens show them: a message deleted for everyone keeps its marker here (so it can't come back with a
    /// sync), but it is never handed to a screen.
    pub fn shown_messages(&self, chat_id: &str, before: Option<i64>, limit: i64) -> Vec<(Value, Option<Value>)> {
        self.chat_rows_where(chat_id, before, limit, NOT_DELETED)
    }

    fn chat_rows_where(&self, chat_id: &str, before: Option<i64>, limit: i64, only: &str) -> Vec<(Value, Option<Value>)> {
        self.with(|c| {
            let mut stmt = c.prepare_cached(&format!("SELECT raw, opened FROM messages WHERE chat_id = ?1 AND created_at < ?2 {only} ORDER BY created_at DESC LIMIT ?3"))?;
            let rows = stmt.query_map(params![chat_id, before.unwrap_or(i64::MAX), limit], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?)))?;
            let mut out: Vec<(Value, Option<Value>)> = rows
                .filter_map(|r| r.ok())
                .filter_map(|(raw, opened)| Some((serde_json::from_str(&raw).ok()?, opened.and_then(|o| serde_json::from_str(&o).ok()))))
                .collect();
            out.reverse();
            Ok(out)
        })
        .unwrap_or_default()
    }

    /// The newest message of each chat, for the chat list: the one before it when the newest was deleted.
    pub fn last_messages(&self) -> HashMap<String, (Value, Option<Value>)> {
        // Chat by chat down the (chat_id, created_at) index, so the list reads a few rows per chat rather than
        // opening every message there is (lib/pins.ts lastShown: a pin message never shows as a chat's latest).
        self.with(|c| {
            let chats: Vec<String> = {
                let mut st = c.prepare_cached("SELECT DISTINCT chat_id FROM messages")?;
                let ids = st.query_map([], |r| r.get::<_, String>(0))?.filter_map(|r| r.ok()).collect();
                ids
            };
            let mut one = c.prepare_cached(&format!(
                "SELECT raw, opened FROM messages WHERE chat_id = ?1 AND COALESCE(json_extract(opened, '$.kind'), '') != 'pin' {NOT_DELETED} ORDER BY created_at DESC LIMIT 1"
            ))?;
            let mut out = HashMap::new();
            for chat in chats {
                let row = one.query_row(params![chat], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?))).optional()?;
                if let Some((raw, opened)) = row {
                    if let Ok(v) = serde_json::from_str(&raw) {
                        out.insert(chat, (v, opened.and_then(|o| serde_json::from_str(&o).ok())));
                    }
                }
            }
            Ok(out)
        })
        .unwrap_or_default()
    }

    pub fn delete_message(&self, id: &str) -> Result<(), StoreError> {
        self.with(|c| c.execute("DELETE FROM messages WHERE id = ?1", params![id]).map(|_| ()))
    }

    /// Every message of a chat created at or before `upto` (a chat cleared or left), or all of it.
    pub fn delete_chat_messages(&self, chat_id: &str) -> Result<(), StoreError> {
        self.with(|c| c.execute("DELETE FROM messages WHERE chat_id = ?1", params![chat_id]).map(|_| ()))
    }

    /// Messages still sealed (couldn't be opened yet), newest first: tried again when keys arrive.
    pub fn unopened(&self, limit: i64) -> Vec<Value> {
        self.with(|c| {
            let mut stmt = c.prepare_cached("SELECT raw FROM messages WHERE opened IS NULL ORDER BY created_at DESC LIMIT ?1")?;
            let rows = stmt.query_map(params![limit], |r| r.get::<_, String>(0))?;
            Ok(rows.filter_map(|r| r.ok()).filter_map(|s| serde_json::from_str(&s).ok()).collect())
        })
        .unwrap_or_default()
    }

    /// Sets a true/false field on a kept message, sealed and opened copies both (a star shows before the server's echo).
    pub fn set_flag(&self, id: &str, field: &str, value: bool) -> Result<(), StoreError> {
        let path = format!("$.{field}");
        let v = if value { "true" } else { "false" };
        self.with(|c| {
            c.execute(
                "UPDATE messages SET raw = json_set(raw, ?2, json(?3)), opened = CASE WHEN opened IS NULL THEN NULL ELSE json_set(opened, ?2, json(?3)) END WHERE id = ?1",
                params![id, path, v],
            )
            .map(|_| ())
        })
    }

    /// Starred messages, newest first: every chat's, or one chat's.
    pub fn starred(&self, chat_id: Option<&str>, limit: i64) -> Vec<(Value, Option<Value>)> {
        self.with(|c| {
            let mut stmt = c.prepare_cached(&format!(
                "SELECT raw, opened FROM messages WHERE json_extract(raw, '$.starred') = 1 AND (?1 IS NULL OR chat_id = ?1) {NOT_DELETED} ORDER BY created_at DESC LIMIT ?2"
            ))?;
            let rows = stmt.query_map(params![chat_id, limit], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?)))?;
            Ok(rows
                .filter_map(|r| r.ok())
                .filter_map(|(raw, opened)| Some((serde_json::from_str(&raw).ok()?, opened.and_then(|o| serde_json::from_str(&o).ok()))))
                .collect())
        })
        .unwrap_or_default()
    }

    /// A chat's shared things, newest first, as the chat info gathers them: messages of these kinds, or (with `links`) any whose
    /// words hold a web link. Not deleted ones, nor view once.
    pub fn shared(&self, chat_id: &str, kinds: &[&str], links: bool, limit: i64) -> Vec<(Value, Option<Value>)> {
        let which = if links {
            "json_extract(opened, '$.body') LIKE '%http%'".to_string()
        } else {
            format!("json_extract(opened, '$.kind') IN ({})", kinds.iter().map(|k| format!("'{}'", k.replace('\'', ""))).collect::<Vec<_>>().join(","))
        };
        let sql = format!(
            "SELECT raw, opened FROM messages WHERE chat_id = ?1 AND opened IS NOT NULL AND {which} \
             AND COALESCE(json_extract(opened, '$.deleted'), 0) = 0 AND COALESCE(json_extract(opened, '$.meta.viewOnce'), 0) = 0 \
             ORDER BY created_at DESC LIMIT ?2"
        );
        self.with(|c| {
            let mut stmt = c.prepare_cached(&sql)?;
            let rows = stmt.query_map(params![chat_id, limit], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?)))?;
            Ok(rows
                .filter_map(|r| r.ok())
                .filter_map(|(raw, opened)| Some((serde_json::from_str(&raw).ok()?, opened.and_then(|o| serde_json::from_str(&o).ok()))))
                .collect())
        })
        .unwrap_or_default()
    }

    /// Messages from every chat (or one), newest first: the ones the calendar is made of (events, and words that carry a plan's
    /// link), the photos sent for a home screen, or who owes who. Not deleted ones.
    pub fn across(&self, chat_id: Option<&str>, which: Across, limit: i64) -> Vec<(Value, Option<Value>)> {
        // The words a row must hold are looked for in its text first: reading every message as JSON is what costs.
        let (quick, which) = match which {
            Across::Home => ("opened LIKE '%\"home\":true%'", "json_extract(opened, '$.kind') = 'image' AND COALESCE(json_extract(opened, '$.meta.home'), 0) = 1"),
            Across::Dates => (
                "(opened LIKE '%\"kind\":\"event\"%' OR opened LIKE '%/plan/%')",
                "(json_extract(opened, '$.kind') = 'event' OR (json_extract(opened, '$.kind') = 'text' AND json_extract(opened, '$.body') LIKE '%/plan/%'))",
            ),
            Across::Money => (
                "(opened LIKE '%\"bill\":%' OR opened LIKE '%\"billPaid\":%' OR opened LIKE '%\"paid\":%' OR opened LIKE '%\"moneyOff\":%')",
                "json_extract(opened, '$.kind') = 'text' AND COALESCE(json_type(opened, '$.meta.bill'), json_type(opened, '$.meta.billPaid'), json_type(opened, '$.meta.paid'), json_type(opened, '$.meta.moneyOff')) IS NOT NULL",
            ),
        };
        let sql = format!(
            "SELECT raw, opened FROM messages WHERE (?1 IS NULL OR chat_id = ?1) AND opened IS NOT NULL AND {quick} AND {which} \
             AND COALESCE(json_extract(opened, '$.deleted'), 0) = 0 ORDER BY created_at DESC LIMIT ?2"
        );
        self.with(|c| {
            let mut stmt = c.prepare_cached(&sql)?;
            let rows = stmt.query_map(params![chat_id, limit], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?)))?;
            Ok(rows
                .filter_map(|r| r.ok())
                .filter_map(|(raw, opened)| Some((serde_json::from_str(&raw).ok()?, opened.and_then(|o| serde_json::from_str(&o).ok()))))
                .collect())
        })
        .unwrap_or_default()
    }

    /// What this device keeps, by kind (Settings → Storage and data, Saved here): texts, photos and videos, documents and their
    /// size. Not deleted ones.
    pub fn saved_counts(&self) -> (i64, i64, i64, i64) {
        self.with(|c| {
            c.query_row(
                "SELECT \
                   SUM(CASE WHEN json_extract(opened, '$.kind') = 'text' THEN 1 ELSE 0 END), \
                   SUM(CASE WHEN json_extract(opened, '$.kind') IN ('image','sticker','voice') THEN 1 ELSE 0 END), \
                   SUM(CASE WHEN json_extract(opened, '$.kind') = 'document' THEN 1 ELSE 0 END), \
                   SUM(CASE WHEN json_extract(opened, '$.kind') = 'document' THEN COALESCE(json_extract(opened, '$.meta.size'), 0) ELSE 0 END) \
                 FROM messages WHERE opened IS NOT NULL AND COALESCE(json_extract(opened, '$.deleted'), 0) = 0",
                [],
                |r| Ok((r.get::<_, Option<i64>>(0)?.unwrap_or(0), r.get::<_, Option<i64>>(1)?.unwrap_or(0), r.get::<_, Option<i64>>(2)?.unwrap_or(0), r.get::<_, Option<i64>>(3)?.unwrap_or(0))),
            )
        })
        .unwrap_or((0, 0, 0, 0))
    }

    /// A chat's pin messages and the messages pinned the old way (pinnedAt), oldest first, to work out what is pinned now.
    pub fn pins(&self, chat_id: &str) -> Vec<(Value, Option<Value>)> {
        self.with(|c| {
            let mut stmt = c.prepare_cached(
                "SELECT raw, opened FROM messages WHERE chat_id = ?1 AND (json_extract(opened, '$.kind') = 'pin' OR json_extract(raw, '$.pinnedAt') IS NOT NULL) ORDER BY created_at ASC",
            )?;
            let rows = stmt.query_map(params![chat_id], |r| Ok((r.get::<_, String>(0)?, r.get::<_, Option<String>>(1)?)))?;
            Ok(rows
                .filter_map(|r| r.ok())
                .filter_map(|(raw, opened)| Some((serde_json::from_str(&raw).ok()?, opened.and_then(|o| serde_json::from_str(&o).ok()))))
                .collect())
        })
        .unwrap_or_default()
    }

    /// How many of a chat's kept messages are at or after this one: how far back it sits from the newest.
    pub fn position(&self, chat_id: &str, id: &str) -> Option<i64> {
        self.with(|c| {
            c.query_row(
                &format!("SELECT COUNT(*) FROM messages WHERE chat_id = ?1 AND created_at >= (SELECT created_at FROM messages WHERE id = ?2) {NOT_DELETED}"),
                params![chat_id, id],
                |r| r.get::<_, i64>(0),
            )
            .optional()
        })
        .ok()
        .flatten()
    }

    /// Opened messages whose words hold `needle`, newest first: in one chat, or in all.
    pub fn search_in(&self, chat_id: Option<&str>, needle: &str, limit: i64) -> Vec<Value> {
        let like = format!("%{}%", needle.replace('%', "").replace('_', ""));
        self.with(|c| {
            let mut stmt = c.prepare_cached(
                "SELECT opened FROM messages WHERE opened IS NOT NULL AND (?1 IS NULL OR chat_id = ?1) AND json_extract(opened, '$.body') LIKE ?2 \
                 AND COALESCE(json_extract(opened, '$.deleted'), 0) = 0 AND COALESCE(json_extract(opened, '$.kind'), '') != 'system' ORDER BY created_at DESC LIMIT ?3",
            )?;
            let rows = stmt.query_map(params![chat_id, like, limit], |r| r.get::<_, String>(0))?;
            Ok(rows.filter_map(|r| r.ok()).filter_map(|s| serde_json::from_str(&s).ok()).collect())
        })
        .unwrap_or_default()
    }

    /// Full-text-free search over opened bodies (small accounts); replaced by FTS5 later.
    pub fn search(&self, needle: &str, limit: i64) -> Vec<Value> {
        let like = format!("%{}%", needle.replace('%', "").replace('_', ""));
        self.with(|c| {
            let mut stmt = c.prepare_cached("SELECT opened FROM messages WHERE opened IS NOT NULL AND json_extract(opened, '$.body') LIKE ?1 ORDER BY created_at DESC LIMIT ?2")?;
            let rows = stmt.query_map(params![like, limit], |r| r.get::<_, String>(0))?;
            Ok(rows.filter_map(|r| r.ok()).filter_map(|s| serde_json::from_str(&s).ok()).collect())
        })
        .unwrap_or_default()
    }
}

#[cfg(test)]
mod last_tests {
    use super::*;
    use serde_json::json;

    /// Each chat's newest message that isn't a pin, read quickly from many.
    #[test]
    fn newest_not_pin() {
        let dir = std::env::temp_dir().join(format!("parley-last-{}", std::process::id()));
        let _ = std::fs::remove_file(&dir);
        let st = Store::open(dir.to_str().unwrap(), &[]).unwrap();
        let mut rows = Vec::new();
        for chat in 0..60 {
            for n in 0..500i64 {
                let raw = json!({"id": format!("m{chat}-{n}"), "chatId": format!("c{chat}"), "createdAt": n});
                let kind = if n == 499 && chat % 2 == 0 { "pin" } else { "text" };
                // In one chat the newest three were deleted for everyone: nothing of them shows.
                rows.push((raw, Some(json!({"kind": kind, "body": "x".repeat(300), "deleted": chat == 3 && n > 496}))));
            }
        }
        st.put_messages(&rows).unwrap();
        let t = std::time::Instant::now();
        let last = st.last_messages();
        eprintln!("last_messages over 30000: {:?}", t.elapsed());
        assert_eq!(last.len(), 60);
        assert_eq!(last["c0"].0["id"], "m0-498");
        assert_eq!(last["c1"].0["id"], "m1-499");
        assert_eq!(last["c3"].0["id"], "m3-496");
        assert_eq!(st.shown_messages("c3", None, 2).last().unwrap().0["id"], "m3-496");
        assert_eq!(st.shown_messages("c3", None, 2).len(), 2);
        assert_eq!(st.chat_messages("c3", None, 2).last().unwrap().0["id"], "m3-499");
        assert_eq!(st.position("c3", "m3-496"), Some(1));
        let _ = std::fs::remove_file(&dir);
    }
}

#[cfg(test)]
mod lock_tests {
    use super::*;
    use serde_json::json;

    fn place(name: &str) -> String {
        let dir = std::env::temp_dir().join(format!("parley-lock-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        dir.join("parley.db").to_string_lossy().into_owned()
    }
    fn everything(path: &str) -> Vec<u8> {
        ["", "-wal", "-shm"].iter().flat_map(|e| std::fs::read(format!("{path}{e}")).unwrap_or_default()).collect()
    }
    fn holds(bytes: &[u8], words: &str) -> bool {
        bytes.windows(words.len()).any(|w| w == words.as_bytes())
    }

    #[test]
    fn nothing_readable_on_the_disk() {
        let path = place("new");
        let s = Store::open(&path, &[7; 32]).unwrap();
        s.set("kv", "secret", &json!("meet me at the harbour at nine")).unwrap();
        assert!(!holds(&everything(&path), "harbour"));
        assert!(!holds(&everything(&path), "SQLite format 3"));
        drop(s);
        assert!(!holds(&everything(&path), "harbour"));
        assert_eq!(Store::open(&path, &[7; 32]).unwrap().get_str("kv", "secret").as_deref(), Some("meet me at the harbour at nine"));
    }

    #[test]
    fn an_older_one_is_locked_whole() {
        let path = place("old");
        {
            let s = Store::open(&path, &[]).unwrap();
            for i in 0..3000 {
                s.set("plain", &format!("m{i}"), &json!({ "body": format!("harbour {i}") })).unwrap();
            }
        }
        assert!(holds(&everything(&path), "harbour"));
        // One stopped halfway before.
        std::fs::write(format!("{path}.new"), b"half").unwrap();
        let s = Store::open(&path, &[9; 32]).unwrap();
        assert_eq!(s.count_prefix("plain", "m"), 3000);
        assert_eq!(s.get("plain", "m2999"), Some(json!({ "body": "harbour 2999" })));
        s.set("plain", "after", &json!("harbour later")).unwrap();
        assert!(!holds(&everything(&path), "harbour"));
        assert!(!std::path::Path::new(&format!("{path}.new")).exists());
        drop(s);
        assert_eq!(Store::open(&path, &[9; 32]).unwrap().count_prefix("plain", "m"), 3000);
    }

    /// How long a large one takes: cargo test --release lock_tests::large -- --ignored --nocapture
    #[test]
    #[ignore]
    fn large() {
        let path = place("large");
        let words = "a message about as long as people write them, now and then a little longer ".repeat(8);
        {
            let s = Store::open(&path, &[]).unwrap();
            for page in 0..160 {
                s.together(vec![Write::set("plain", (0..1000).map(|i| (format!("m{page}-{i}"), json!({ "body": words }))).collect())]).unwrap();
            }
        }
        let size = std::fs::metadata(&path).unwrap().len() / 1_000_000;
        let at = std::time::Instant::now();
        let s = Store::open(&path, &[5; 32]).unwrap();
        println!("{size} MB locked in {:?}", at.elapsed());
        let at = std::time::Instant::now();
        assert_eq!(s.count_prefix("plain", "m"), 160_000);
        println!("all of it read in {:?}", at.elapsed());
        drop(s);
        let at = std::time::Instant::now();
        let s = Store::open(&path, &[5; 32]).unwrap();
        println!("opened again in {:?}", at.elapsed());
        let at = std::time::Instant::now();
        for i in 0..5000 {
            s.get("plain", &format!("m{}-{}", i % 160, i % 1000));
        }
        println!("5000 read one by one in {:?}", at.elapsed());
        remove_db(&path);
    }

    #[test]
    fn another_key_opens_nothing_and_harms_nothing() {
        let path = place("wrong");
        Store::open(&path, &[1; 32]).unwrap().set("kv", "a", &json!("b")).unwrap();
        assert!(Store::open(&path, &[2; 32]).err().unwrap().wrong_key());
        assert_eq!(Store::open(&path, &[1; 32]).unwrap().get_str("kv", "a").as_deref(), Some("b"));
    }

    #[test]
    fn a_changed_byte_is_noticed() {
        let path = place("tamper");
        {
            let s = Store::open(&path, &[3; 32]).unwrap();
            for i in 0..500 {
                s.set("plain", &format!("m{i}"), &json!("words")).unwrap();
            }
        }
        let mut b = std::fs::read(&path).unwrap();
        let at = b.len() / 2;
        b[at] ^= 1;
        std::fs::write(&path, b).unwrap();
        let bad = Store::open(&path, &[3; 32]).and_then(|s| s.with(|c| c.query_row("PRAGMA quick_check(1)", [], |r| r.get::<_, String>(0))));
        assert!(bad.is_err() || bad.unwrap() != "ok");
    }
}
