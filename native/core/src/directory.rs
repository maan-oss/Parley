//! Parley's key directory, the phone's side (lib/key-directory.ts says what it is, lib/e2e/key-directory.ts is the website's). The
//! server keeps every device key it hands out in one public log that can only grow, and signs each size of it. This phone checks,
//! behind everything else, that the keys it seals messages to are in that log and that the log never changes what it said before;
//! and it reads every entry for its own account, so a device slipped into the account by the server (or by whoever had got into it)
//! is found by the person it was meant to deceive.
//!
//! Sending never waits for any of it. A check that can't reach the server says nothing; only one that ran and failed does.

use crate::api::Api;
use crate::e2e::{ed25519_ok, Device};
use crate::store::Store;
use crate::util::now_ms;
use base64::Engine as _;
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::collections::HashMap;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};

type Hash = [u8; 32];

pub const PINNED_KEY: &str = "kt:key";
pub const LAST_HEAD: &str = "kt:head";
const OWN: &str = "kt:own";
const OWN_TOLD: &str = "kt:ownTold";
const AGAIN_MS: i64 = 6 * 60 * 60_000;

/// Nothing was learned: no network, or an answer that can't be read.
struct Unreachable;
type Found = Result<Option<&'static str>, Unreachable>;

// ----- The tree (lib/merkle.ts, RFC 9162) -----

fn leaf_hash(leaf: &str) -> Hash {
    let mut h = Sha256::new();
    h.update([0u8]);
    h.update(leaf.as_bytes());
    h.finalize().into()
}

fn node(left: &Hash, right: &Hash) -> Hash {
    let mut h = Sha256::new();
    h.update([1u8]);
    h.update(left);
    h.update(right);
    h.finalize().into()
}

/// Whether `path` shows this leaf at `index` in the tree of `size` leaves with this root.
fn included(index: u64, size: u64, leaf: Hash, path: &[Hash], root: &Hash) -> bool {
    if index >= size {
        return false;
    }
    let (mut f, mut s, mut r) = (index, size - 1, leaf);
    for p in path {
        if s == 0 {
            return false;
        }
        if f % 2 == 1 || f == s {
            r = node(p, &r);
            while f % 2 == 0 && f != 0 {
                f /= 2;
                s /= 2;
            }
        } else {
            r = node(&r, p);
        }
        f /= 2;
        s /= 2;
    }
    s == 0 && &r == root
}

/// Whether `path` shows that the tree of `to` leaves begins with the tree of `from` leaves.
fn grew(from: u64, to: u64, from_root: &Hash, to_root: &Hash, path: &[Hash]) -> bool {
    if from > to {
        return false;
    }
    if from == to {
        return path.is_empty() && from_root == to_root;
    }
    if from == 0 {
        return path.is_empty();
    }
    let mut whole;
    let path = if from.is_power_of_two() {
        whole = vec![*from_root];
        whole.extend_from_slice(path);
        &whole[..]
    } else {
        path
    };
    let Some((first, rest)) = path.split_first() else { return false };
    let (mut f, mut s) = (from - 1, to - 1);
    while f % 2 == 1 {
        f /= 2;
        s /= 2;
    }
    let (mut fr, mut sr) = (*first, *first);
    for c in rest {
        if s == 0 {
            return false;
        }
        if f % 2 == 1 || f == s {
            fr = node(c, &fr);
            sr = node(c, &sr);
            while f % 2 == 0 && f != 0 {
                f /= 2;
                s /= 2;
            }
        } else {
            sr = node(&sr, c);
        }
        f /= 2;
        s /= 2;
    }
    s == 0 && &fr == from_root && &sr == to_root
}

fn hash_of(v: &Value) -> Option<Hash> {
    base64::engine::general_purpose::STANDARD.decode(v.as_str()?).ok()?.try_into().ok()
}

fn path_of(v: &Value) -> Option<Vec<Hash>> {
    let list = v.as_array()?;
    if list.len() > 64 {
        return None;
    }
    list.iter().map(hash_of).collect()
}

// ----- What the server showed -----

#[derive(Clone)]
struct Head {
    size: u64,
    root: Hash,
    raw: Value,
}

fn head_of(v: &Value) -> Option<Head> {
    let size = v.get("size")?.as_u64().filter(|n| *n < (1 << 53))?;
    v.get("at")?.as_i64()?;
    v.get("sig")?.as_str()?;
    Some(Head { size, root: hash_of(v.get("root")?)?, raw: v.clone() })
}

fn signed_by(key: &str, h: &Head) -> bool {
    let words = format!("parley key directory v1\n{}\n{}\n{}", h.size, h.raw["root"].as_str().unwrap_or(""), h.raw["at"].as_i64().unwrap_or(0));
    ed25519_ok(key, &words, h.raw["sig"].as_str().unwrap_or(""))
}

struct Leaf {
    account: String,
    device: String,
    curve25519: String,
    ed25519: String,
    add: bool,
}

fn leaf_of(text: &str) -> Option<Leaf> {
    let v: Value = serde_json::from_str(text).ok()?;
    if v.get("v")?.as_i64()? != 1 {
        return None;
    }
    let s = |k: &str| v.get(k).and_then(|x| x.as_str()).filter(|x| !x.is_empty()).map(|x| x.to_string());
    Some(Leaf { account: s("account")?, device: s("device")?, curve25519: s("curve25519")?, ed25519: s("ed25519")?, add: match s("op")?.as_str() { "add" => true, "remove" => false, _ => return None } })
}

fn placed(entry: &Value, head: &Head) -> bool {
    let (Some(leaf), Some(index), Some(path)) = (entry["leaf"].as_str(), entry["index"].as_u64(), path_of(&entry["path"])) else { return false };
    included(index, head.size, leaf_hash(leaf), &path, &head.root)
}

pub fn fingerprint(devices: &[Device]) -> String {
    let mut all: Vec<String> = devices.iter().map(|d| format!("{}:{}:{}", d.device_id, d.ed25519, d.curve25519)).collect();
    all.sort();
    all.join(",")
}

// ----- The checks -----

pub struct Directory {
    store: Arc<Store>,
    api: Arc<Api>,
    waiting: Mutex<HashMap<String, Vec<Device>>>,
    draining: AtomicBool,
    /// One at a time: they share the last head checked.
    one: tokio::sync::Mutex<()>,
}

impl Directory {
    pub fn new(store: Arc<Store>, api: Arc<Api>) -> Directory {
        Directory { store, api, waiting: Mutex::new(HashMap::new()), draining: AtomicBool::new(false), one: tokio::sync::Mutex::new(()) }
    }

    async fn get(&self, path: &str) -> Result<Value, Unreachable> {
        // A busy server, or one that is being put right, has said nothing about the log.
        self.api.get_answer(path).await.filter(|(status, _)| *status == 200).map(|(_, v)| v).ok_or(Unreachable)
    }

    async fn served_key(&self) -> Result<String, Unreachable> {
        let v = self.get("/api/kt/key").await?;
        v["key"].as_str().filter(|k| k.len() == 43).map(|k| k.to_string()).ok_or(Unreachable)
    }

    /// The directory's own key: kept the first time it is read, and the only one believed from then on.
    async fn pinned(&self) -> Result<String, Unreachable> {
        if let Some(k) = self.store.get_str("kv", PINNED_KEY) {
            return Ok(k);
        }
        let k = self.served_key().await?;
        self.store.set("kv", PINNED_KEY, &json!(k)).map_err(|_| Unreachable)?;
        Ok(k)
    }

    /// A head the server showed: signed with the kept key, and the same history as the last one checked here.
    async fn accept(&self, head: &Head) -> Found {
        let key = self.pinned().await?;
        if !signed_by(&key, head) {
            let now = self.served_key().await.unwrap_or_else(|_| key.clone());
            return Ok(Some(if now != key { "keyChanged" } else { "signature" }));
        }
        let Some(last) = self.store.get("kv", LAST_HEAD).and_then(|v| head_of(&v)) else {
            let _ = self.store.set("kv", LAST_HEAD, &head.raw);
            return Ok(None);
        };
        if head.size == last.size {
            return Ok(if head.root == last.root { None } else { Some("fork") });
        }
        let (older, newer) = if head.size < last.size { (head, &last) } else { (&last, head) };
        // Refusing a proof between two heads it signed is as telling as a proof that fails.
        let answer = match self.api.get_answer(&format!("/api/kt/consistency?from={}&to={}", older.size, newer.size)).await {
            Some((200, v)) => v,
            Some((400, _)) => Value::Null,
            _ => return Err(Unreachable),
        };
        if !path_of(&answer["path"]).is_some_and(|p| grew(older.size, newer.size, &older.root, &newer.root, &p)) {
            return Ok(Some("fork"));
        }
        if newer.size == head.size {
            let _ = self.store.set("kv", LAST_HEAD, &head.raw);
        }
        Ok(None)
    }

    async fn prove(&self, user_id: &str, devices: &[Device]) -> Found {
        let ids: Vec<String> = devices.iter().map(|d| crate::util::encoded(&d.device_id)).collect();
        let answer = self.get(&format!("/api/kt/proof?user={}&devices={}", crate::util::encoded(user_id), ids.join(","))).await?;
        let (Some(head), Some(entries)) = (head_of(&answer["head"]), answer["entries"].as_array()) else { return Err(Unreachable) };
        if let Some(bad) = self.accept(&head).await? {
            return Ok(Some(bad));
        }
        for d in devices {
            let Some((entry, leaf)) = entries.iter().find_map(|e| leaf_of(e["leaf"].as_str()?).filter(|l| l.device == d.device_id).map(|l| (e, l))) else { return Ok(Some("missing")) };
            if leaf.account != user_id || !leaf.add || leaf.ed25519 != d.ed25519 || leaf.curve25519 != d.curve25519 {
                return Ok(Some("mismatch"));
            }
            if !placed(entry, &head) {
                return Ok(Some("proof"));
            }
        }
        Ok(None)
    }

    fn kept(&self, user_id: &str) -> Option<Value> {
        self.store.get("kv", &format!("kt:check:{user_id}"))
    }

    /// Checks one person's keys now. None when the server couldn't be asked.
    pub async fn check(&self, user_id: &str, devices: &[Device]) -> Option<bool> {
        if devices.is_empty() {
            return None;
        }
        let _one = self.one.lock().await;
        let problem = self.prove(user_id, devices).await.ok()?;
        if let Some(p) = problem {
            log::warn!("key directory: {p}");
        }
        let _ = self.store.set("kv", &format!("kt:check:{user_id}"), &json!({ "at": now_ms(), "ok": problem.is_none(), "fp": fingerprint(devices), "problem": problem }));
        Some(problem.is_none())
    }

    /// The last answer for these keys: when they were found in the directory, or None in `Some` for a check that failed.
    pub fn state(&self, user_id: &str, devices: &[Device]) -> Option<Option<i64>> {
        let kept = self.kept(user_id).filter(|k| k["fp"].as_str() == Some(fingerprint(devices).as_str()))?;
        Some(if kept["ok"].as_bool() == Some(true) { kept["at"].as_i64() } else { None })
    }

    /// Devices the server has just listed: checked in a while, one person at a time, unless these same keys were not long ago.
    pub fn queue(self: &Arc<Self>, own: Option<&str>, user_id: &str, devices: &[Device]) {
        if devices.is_empty() || own == Some(user_id) {
            return;
        }
        if self.kept(user_id).is_some_and(|k| k["ok"].as_bool() == Some(true) && k["fp"].as_str() == Some(fingerprint(devices).as_str()) && now_ms() - k["at"].as_i64().unwrap_or(0) < AGAIN_MS) {
            return;
        }
        self.waiting.lock().unwrap().insert(user_id.to_string(), devices.to_vec());
        if self.draining.swap(true, Ordering::SeqCst) {
            return;
        }
        let me = self.clone();
        tokio::spawn(async move {
            tokio::time::sleep(std::time::Duration::from_millis(1500)).await;
            loop {
                let next = {
                    let mut w = me.waiting.lock().unwrap();
                    let id = w.keys().next().cloned();
                    id.and_then(|id| w.remove_entry(&id))
                };
                let Some((id, list)) = next else { break };
                me.check(&id, &list).await;
                tokio::time::sleep(std::time::Duration::from_millis(400)).await;
            }
            me.draining.store(false, Ordering::SeqCst);
        });
    }

    /// Reads every entry the directory holds for this account and plays them through: each key left must be a device the account
    /// has. Some(problem) when something is wrong that hasn't been told yet.
    pub async fn audit(&self, user_id: &str, device_id: &str, curve25519: &str, ed25519: &str) -> Option<String> {
        let _one = self.one.lock().await;
        let (problem, unknown) = self.replay(user_id, device_id, curve25519, ed25519).await.ok()?;
        let said = problem.map(|p| format!("{p}:{}", unknown.join(","))).unwrap_or_default();
        let told = self.store.get_str("kv", OWN_TOLD).unwrap_or_default();
        let _ = self.store.set("kv", OWN_TOLD, &json!(said));
        let _ = self.store.set("kv", OWN, &json!({ "at": now_ms(), "ok": problem.is_none(), "problem": problem, "unknown": unknown }));
        problem.filter(|_| said != told).map(|p| p.to_string())
    }

    async fn replay(&self, user_id: &str, device_id: &str, curve25519: &str, ed25519: &str) -> Result<(Option<&'static str>, Vec<String>), Unreachable> {
        let answer = self.get("/api/kt/entries").await?;
        let (Some(head), Some(entries), Some(devices)) = (head_of(&answer["head"]), answer["entries"].as_array(), answer["devices"].as_array()) else { return Err(Unreachable) };
        if let Some(bad) = self.accept(&head).await? {
            return Ok((Some(bad), vec![]));
        }
        let mut entries: Vec<&Value> = entries.iter().collect();
        entries.sort_by_key(|e| e["index"].as_u64().unwrap_or(0));
        let mut active: HashMap<String, Leaf> = HashMap::new();
        for e in entries {
            let Some(leaf) = e["leaf"].as_str().and_then(leaf_of).filter(|l| l.account == user_id) else { return Ok((Some("mismatch"), vec![])) };
            if !placed(e, &head) {
                return Ok((Some("proof"), vec![]));
            }
            if leaf.add {
                active.insert(leaf.device.clone(), leaf);
            } else {
                active.remove(&leaf.device);
            }
        }
        let mut unknown: Vec<String> = active
            .values()
            .filter(|l| l.device != device_id && !devices.iter().any(|d| d["deviceId"].as_str() == Some(&l.device) && d["ed25519"].as_str() == Some(&l.ed25519) && d["curve25519"].as_str() == Some(&l.curve25519)))
            .map(|l| l.device.clone())
            .collect();
        unknown.sort();
        if !unknown.is_empty() {
            return Ok((Some("unknownDevice"), unknown));
        }
        let mine = active.get(device_id).is_some_and(|l| l.ed25519 == ed25519 && l.curve25519 == curve25519);
        Ok((if mine { None } else { Some("ownMissing") }, vec![]))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The tree over some leaves, and its proofs, straight from the RFC's own definitions.
    fn root(l: &[Hash]) -> Hash {
        match l.len() {
            0 => Sha256::digest(b"").into(),
            1 => l[0],
            n => {
                let k = n.next_power_of_two() / 2;
                node(&root(&l[..k]), &root(&l[k..]))
            }
        }
    }
    fn inclusion(m: usize, l: &[Hash]) -> Vec<Hash> {
        if l.len() < 2 {
            return vec![];
        }
        let k = l.len().next_power_of_two() / 2;
        let mut p = if m < k { inclusion(m, &l[..k]) } else { inclusion(m - k, &l[k..]) };
        p.push(if m < k { root(&l[k..]) } else { root(&l[..k]) });
        p
    }
    fn consistency(m: usize, l: &[Hash], whole: bool) -> Vec<Hash> {
        if m == l.len() {
            return if whole { vec![] } else { vec![root(l)] };
        }
        let k = l.len().next_power_of_two() / 2;
        let mut p = if m <= k { consistency(m, &l[..k], whole) } else { consistency(m - k, &l[k..], false) };
        p.push(if m <= k { root(&l[k..]) } else { root(&l[..k]) });
        p
    }

    #[test]
    fn proofs_hold_and_lies_do_not() {
        let leaves: Vec<Hash> = (0..40).map(|i| leaf_hash(&format!("leaf {i}"))).collect();
        for n in 1..=40usize {
            let r = root(&leaves[..n]);
            for i in 0..n {
                let p = inclusion(i, &leaves[..n]);
                assert!(included(i as u64, n as u64, leaves[i], &p, &r), "{i} of {n}");
                assert!(!included(i as u64, n as u64, leaf_hash("another"), &p, &r));
                assert!(n == 1 || !included(((i + 1) % n) as u64, n as u64, leaves[i], &p, &r));
            }
            for m in 1..n {
                let p = consistency(m, &leaves[..n], true);
                let before = root(&leaves[..m]);
                assert!(grew(m as u64, n as u64, &before, &r, &p), "{m} to {n}");
                assert!(!grew(m as u64, n as u64, &leaf_hash("rewritten"), &r, &p));
                assert!(!grew(m as u64, n as u64, &before, &leaf_hash("forked"), &p));
            }
        }
    }
}
