//! End-to-end encryption, this device's side: lib/e2e/client.ts, line for line where it matters. Each app install is a device
//! with its own Olm account. A message is sealed with Olm for each device that should read it, and each Olm ciphertext is sealed
//! again by the pq1 layer (pq.rs). What this device reads is kept (an Olm message key is used up once read).
//!
//! All of it runs one piece at a time (`E2e::lock`), as the web app's `exclusive()` does.

use crate::api::{failure_code, Api, ApiError};
use crate::b64;
use crate::pq::{self, is_pq_body, kem_signed_text, needs_epoch, pq_key, pq_unwrap, pq_wrap, KemOwn, KemPublic, PqContext, PqPeer};
use crate::store::{Store, Write};
use crate::util::now_ms;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::Mutex;
use vodozemac::olm::{self, Account, AccountPickle, OlmMessage, PreKeyMessage, Session, SessionPickle};
use vodozemac::{Curve25519PublicKey, Ed25519PublicKey, Ed25519Signature};

const LOW_KEYS: i64 = 20;
const KEYS_PER_BATCH: usize = 40;
const DEVICE_CACHE_MS: i64 = 60_000;
pub const DIRECT_DEVICES_MS: i64 = 30 * 60_000;
const MAX_SESSIONS: usize = 4;
pub const ENVELOPE_VERSION: i64 = 1;

#[derive(Debug, Clone, thiserror::Error)]
#[error("{code}")]
pub struct E2eError {
    pub code: String,
}

impl E2eError {
    pub fn new(code: &str) -> E2eError {
        E2eError { code: code.to_string() }
    }
}

impl From<ApiError> for E2eError {
    fn from(e: ApiError) -> E2eError {
        match e {
            ApiError::SignedOut => E2eError::new("session.signInAgain"),
            ApiError::Network => E2eError::new("network"),
            _ => E2eError::new("e2e.badKeys"),
        }
    }
}

pub type R<T> = Result<T, E2eError>;

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Device {
    pub device_id: String,
    pub user_id: String,
    pub curve25519: String,
    pub ed25519: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub kem: Option<String>,
}

#[derive(Clone, Debug)]
pub struct Identity {
    pub device_id: String,
    pub pickle_key: String,
    pub curve25519: String,
    pub ed25519: String,
}

pub struct State {
    identity: Option<Identity>,
    devices: HashMap<String, (i64, Vec<Device>)>,
    pub newly_registered: bool,
}

pub struct E2e {
    pub store: Arc<Store>,
    pub api: Arc<Api>,
    pub lock: Mutex<State>,
    pub directory: Arc<crate::directory::Directory>,
}

pub fn pickle_key(key: &str) -> [u8; 32] {
    let mut hasher = Sha256::new();
    hasher.update(b"parley pickle v1\n");
    hasher.update(key.as_bytes());
    hasher.finalize().into()
}

pub fn ed25519_ok(key: &str, message: &str, signature: &str) -> bool {
    let Ok(key) = Ed25519PublicKey::from_base64(key) else { return false };
    let Ok(sig) = Ed25519Signature::from_base64(signature) else { return false };
    key.verify(message.as_bytes(), &sig).is_ok()
}

fn account_from(pickle: &str, key: &str) -> R<Account> {
    AccountPickle::from_encrypted(pickle, &pickle_key(key)).map(Account::from_pickle).map_err(|_| E2eError::new("e2e.badKeys"))
}

fn account_pickle(a: &Account, key: &str) -> String {
    a.pickle().encrypt(&pickle_key(key))
}

pub fn session_from(pickle: &str, key: &str) -> Option<Session> {
    SessionPickle::from_encrypted(pickle, &pickle_key(key)).ok().map(Session::from_pickle)
}

fn session_pickle(s: &Session, key: &str) -> String {
    s.pickle().encrypt(&pickle_key(key))
}

fn publishable(account: &Account) -> Vec<Value> {
    account
        .one_time_keys()
        .into_iter()
        .map(|(id, key)| {
            let public = key.to_base64();
            json!({ "keyId": id.to_base64(), "publicKey": public, "signature": account.sign(public.as_bytes()).to_base64() })
        })
        .collect()
}

/// A payload as it is sealed: `{v, body, meta, media?, ref?, gk?}`.
pub fn is_payload(v: &Value) -> bool {
    v.get("v").and_then(|x| x.as_i64()) == Some(ENVELOPE_VERSION) && v.get("body").map(|b| b.is_string()).unwrap_or(false) && v.get("meta").map(|m| m.is_object()).unwrap_or(false)
}

pub fn parse_payload(text: &str) -> Option<Value> {
    let v: Value = serde_json::from_str(text).ok()?;
    if is_payload(&v) {
        Some(v)
    } else {
        None
    }
}

/// A pairwise envelope's shape, checked (lib/e2e/envelope.ts parseEnvelope).
pub fn parse_envelope(raw: &str) -> Option<Value> {
    if raw.len() > 4_000_000 {
        return None;
    }
    let e: Value = serde_json::from_str(raw).ok()?;
    if e.get("v").and_then(|v| v.as_i64()) != Some(1) {
        return None;
    }
    if !e.get("sd").and_then(|v| v.as_str()).map(is_device_id).unwrap_or(false) {
        return None;
    }
    let c = e.get("c")?.as_object()?;
    if c.len() > 1000 {
        return None;
    }
    for (device, entry) in c {
        if !is_device_id(device) {
            return None;
        }
        let t = entry.get("t").and_then(|t| t.as_i64());
        if t != Some(0) && t != Some(1) {
            return None;
        }
        if entry.get("b").and_then(|b| b.as_str()).map(|b| b.is_empty()).unwrap_or(true) {
            return None;
        }
    }
    Some(e)
}

pub fn is_device_id(s: &str) -> bool {
    (8..=64).contains(&s.len()) && s.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'_' || c == b'-')
}

/// What rememberPlain keeps of a payload: its text, details and file keys (not a group message's binding or a key share).
pub fn plain_of(p: &Value) -> Value {
    let mut out = json!({ "v": p.get("v").cloned().unwrap_or(json!(1)), "body": p.get("body").cloned().unwrap_or(json!("")), "meta": p.get("meta").cloned().unwrap_or(json!({})) });
    if let Some(media) = p.get("media") {
        out["media"] = media.clone();
    }
    out
}

/// The writes that keep a message's text and its files' keys.
pub fn plain_writes(items: &[(String, Value)]) -> Vec<Write> {
    let mut plain = Vec::new();
    let mut keys = Vec::new();
    for (id, p) in items {
        plain.push((id.clone(), plain_of(p)));
        if let Some(media) = p.get("media").and_then(|m| m.as_object()) {
            for (mid, m) in media {
                keys.push((mid.clone(), m.clone()));
            }
        }
    }
    vec![Write::set("plain", plain), Write::set("media", keys)]
}

impl E2e {
    pub fn new(store: Arc<Store>, api: Arc<Api>) -> E2e {
        let directory = Arc::new(crate::directory::Directory::new(store.clone(), api.clone()));
        E2e { store, api, directory, lock: Mutex::new(State { identity: None, devices: HashMap::new(), newly_registered: false }) }
    }

    async fn call_ok(&self, name: &str, args: Value) -> R<Value> {
        let v = self.api.call(name, args).await?;
        if let Some(code) = failure_code(&v) {
            return Err(E2eError { code });
        }
        Ok(v)
    }

    /// This device, registered with the server and holding enough one-time keys. Call with the lock held.
    pub async fn identity(&self, st: &mut State) -> R<Identity> {
        if let Some(id) = &st.identity {
            return Ok(id.clone());
        }
        let store = &self.store;
        let mut device_id = store.get_str("kv", "deviceId");
        let mut pickle_key = store.get_str("kv", "pickleKey");
        let mut pickled = store.get_str("kv", "account");
        if device_id.is_none() || pickle_key.is_none() || pickled.is_none() {
            let d = b64::random_id(16);
            let k = b64::random_id(32);
            let fresh = Account::new();
            let p = account_pickle(&fresh, &k);
            store
                .together(vec![Write::set("kv", vec![("pickleKey".into(), json!(k)), ("account".into(), json!(p)), ("deviceId".into(), json!(d))])])
                .map_err(|_| E2eError::new("e2e.store"))?;
            device_id = Some(d);
            pickle_key = Some(k);
            pickled = Some(p);
        }
        let (device_id, pickle_key, pickled) = (device_id.unwrap(), pickle_key.unwrap(), pickled.unwrap());
        let mut account = account_from(&pickled, &pickle_key)?;
        let keys = account.identity_keys();
        let (curve, ed) = (keys.curve25519.to_base64(), keys.ed25519.to_base64());
        let mut kem: Option<KemOwn> = store.get("kv", "kem").and_then(|v| serde_json::from_value(v).ok());
        let had_kem = kem.is_some();
        if kem.is_none() {
            let cur = pq::new_kem_key(&device_id, |t| account.sign(t.as_bytes()).to_base64(), now_ms()).ok_or_else(|| E2eError::new("e2e.badKeys"))?;
            let own = KemOwn { cur, old: vec![] };
            store.set("kv", "kem", &serde_json::to_value(&own).unwrap()).map_err(|_| E2eError::new("e2e.store"))?;
            kem = Some(own);
        }
        let kem = kem.unwrap();
        let unclaimed = self.api.call("e2eUnclaimed", json!([])).await?;
        let registered = store.get_str("kv", "registered");
        if registered.as_deref() != Some(&device_id) || unclaimed.is_null() || !had_kem {
            self.register(&mut account, &pickle_key, &device_id, &curve, &ed, &kem).await?;
            st.newly_registered = true;
        } else {
            self.top_up(&mut account, &pickle_key, unclaimed.as_i64().unwrap_or(0)).await;
            self.rotate_kem(&account, &device_id, &kem).await;
        }
        let id = Identity { device_id, pickle_key, curve25519: curve, ed25519: ed };
        st.identity = Some(id.clone());
        Ok(id)
    }

    async fn register(&self, account: &mut Account, pickle_key: &str, device_id: &str, curve: &str, ed: &str, kem: &KemOwn) -> R<()> {
        account.generate_one_time_keys(KEYS_PER_BATCH);
        account.generate_fallback_key();
        self.store.set("kv", "account", &json!(account_pickle(account, pickle_key))).map_err(|_| E2eError::new("e2e.store"))?;
        let fallback = account.fallback_key().into_iter().next().map(|(id, k)| (id.to_base64(), k.to_base64())).ok_or_else(|| E2eError::new("e2e.badKeys"))?;
        let input = json!({
            "deviceId": device_id,
            "curve25519": curve,
            "ed25519": ed,
            "oneTimeKeys": publishable(account),
            "fallbackKey": { "keyId": fallback.0, "publicKey": fallback.1, "signature": account.sign(fallback.1.as_bytes()).to_base64() },
            "kem": { "keyId": kem.cur.id, "publicKey": kem.cur.public, "signature": kem.cur.sig },
        });
        self.call_ok("e2eRegisterDevice", json!([input])).await?;
        account.mark_keys_as_published();
        self.store
            .together(vec![Write::set("kv", vec![("account".into(), json!(account_pickle(account, pickle_key))), ("registered".into(), json!(device_id))])])
            .map_err(|_| E2eError::new("e2e.store"))?;
        Ok(())
    }

    async fn top_up(&self, account: &mut Account, pickle_key: &str, unclaimed: i64) {
        if unclaimed >= LOW_KEYS {
            return;
        }
        account.generate_one_time_keys(KEYS_PER_BATCH);
        let fresh = publishable(account);
        if fresh.is_empty() {
            return;
        }
        if let Ok(v) = self.api.call("e2eAddKeys", json!([fresh])).await {
            if failure_code(&v).is_none() {
                account.mark_keys_as_published();
                let _ = self.store.set("kv", "account", &json!(account_pickle(account, pickle_key)));
            }
        }
    }

    async fn rotate_kem(&self, account: &Account, device_id: &str, kem: &KemOwn) {
        let now = now_ms();
        if now - kem.cur.at < pq::KEM_ROTATE_MS {
            return;
        }
        let Some(cur) = pq::new_kem_key(device_id, |t| account.sign(t.as_bytes()).to_base64(), now) else { return };
        let next = pq::rotated_kem(kem, cur, now);
        let _ = self.store.set("kv", "kem", &serde_json::to_value(&next).unwrap());
        let res = self.api.call("e2eRotateKem", json!([{ "keyId": next.cur.id, "publicKey": next.cur.public, "signature": next.cur.sig }])).await;
        let ok = matches!(&res, Ok(v) if failure_code(v).is_none());
        if !ok {
            let back = KemOwn { cur: kem.cur.clone(), old: next.old.into_iter().filter(|k| k.id != kem.cur.id).collect() };
            let _ = self.store.set("kv", "kem", &serde_json::to_value(&back).unwrap());
        }
    }

    /// Safety numbers over time (lib/e2e/key-notices.ts): a fingerprint of each person's device keys is kept, and when it changes
    /// (a new phone or browser, or one removed) the time is noted, so their chat can say their safety number changed. The first
    /// list only sets the starting point.
    fn note_keys(&self, user_id: &str, devices: &[Device]) {
        if devices.is_empty() {
            return;
        }
        let mut keys: Vec<&str> = devices.iter().map(|d| d.ed25519.as_str()).collect();
        keys.sort();
        keys.dedup();
        let now = keys.join(",");
        let before = self.store.get("kv", &format!("keys:{user_id}")).and_then(|v| v.as_str().map(|s| s.to_string()));
        if before.as_deref() == Some(now.as_str()) {
            return;
        }
        let _ = self.store.set("kv", &format!("keys:{user_id}"), &json!(now));
        if before.is_none() {
            return;
        }
        let mut list: Vec<i64> = self.store.get("kv", &format!("keyNotices:{user_id}")).and_then(|v| serde_json::from_value(v).ok()).unwrap_or_default();
        list.push(now_ms());
        let keep = list.len().saturating_sub(20);
        let _ = self.store.set("kv", &format!("keyNotices:{user_id}"), &json!(list[keep..].to_vec()));
    }

    /// When a person's safety number changed, as this device saw it, oldest first.
    pub fn key_notices(&self, user_id: &str) -> Vec<i64> {
        self.store.get("kv", &format!("keyNotices:{user_id}")).and_then(|v| serde_json::from_value(v).ok()).unwrap_or_default()
    }

    /// Asks the server for some people's devices now, so a change of keys is noticed even when nothing was sent to them.
    pub async fn check_devices(&self, user_ids: &[String]) -> R<()> {
        let mut st = self.lock.lock().await;
        self.devices(&mut st, user_ids, true, 0).await.map(|_| ())
    }

    /// The devices of some people, cached for `max_age`. `fresh` asks the server again.
    pub async fn devices(&self, st: &mut State, user_ids: &[String], fresh: bool, max_age: i64) -> R<Vec<Device>> {
        let now = now_ms();
        let mut missing: Vec<String> = Vec::new();
        for id in user_ids {
            if missing.contains(id) {
                continue;
            }
            let stale = st.devices.get(id).map(|(at, _)| now - at > max_age).unwrap_or(true);
            if fresh || stale {
                missing.push(id.clone());
            }
        }
        if !missing.is_empty() {
            let res = self.call_ok("e2eDevices", json!([missing])).await?;
            let list: Vec<Device> = serde_json::from_value(res.get("devices").cloned().unwrap_or(json!([]))).unwrap_or_default();
            let owner = self.store.get_str("kv", "owner");
            for id in &missing {
                let theirs: Vec<Device> = list.iter().filter(|d| &d.user_id == id).cloned().collect();
                self.note_keys(id, &theirs);
                self.directory.queue(owner.as_deref(), id, &theirs);
                st.devices.insert(id.clone(), (now, theirs));
            }
        }
        Ok(user_ids.iter().flat_map(|id| st.devices.get(id).map(|(_, l)| l.clone()).unwrap_or_default()).collect())
    }

    fn sessions_with(&self, device_id: &str) -> Vec<String> {
        match self.store.get("sessions", device_id) {
            Some(Value::Array(a)) => a.into_iter().filter_map(|v| v.as_str().map(|s| s.to_string())).collect(),
            Some(Value::String(s)) => vec![s],
            _ => vec![],
        }
    }

    /// Seals a text for every device of `user_ids` (or only `only_device`), or for the devices `known` lists. Call with the lock
    /// held. Returns the envelope, ready to send.
    #[allow(clippy::too_many_arguments)]
    pub async fn seal(&self, st: &mut State, text: &str, user_ids: &[String], only_device: Option<&str>, fresh: bool, no_others: bool, known: Option<Vec<Device>>, group: Option<Option<String>>, list_age: i64) -> R<String> {
        let me = self.identity(st).await?;
        let listed = match known {
            Some(k) => k,
            None => self.devices(st, user_ids, list_age <= 0, list_age).await?,
        };
        let mut targets: Vec<Device> = listed.into_iter().filter(|d| d.device_id != me.device_id && only_device.map(|o| o == d.device_id).unwrap_or(true)).collect();
        if targets.is_empty() && !no_others {
            return Err(E2eError::new("e2e.noDevices"));
        }
        let group_arg = match &group {
            Some(Some(c)) => json!({ "chatId": c }),
            Some(None) => json!({ "chatId": null }),
            None => Value::Null,
        };
        let held: HashMap<String, Vec<String>> = targets.iter().map(|d| (d.device_id.clone(), self.sessions_with(&d.device_id))).collect();
        let pq_held: HashMap<String, PqPeer> = self
            .store
            .get_many("sessions", &targets.iter().map(|d| pq_key(&d.device_id)).collect::<Vec<_>>())
            .into_iter()
            .filter_map(|(k, v)| serde_json::from_value(v).ok().map(|p| (k, p)))
            .collect();
        let now = now_ms();
        let pickled = self.store.get_str("kv", "account").ok_or_else(|| E2eError::new("e2e.badKeys"))?;
        let account = account_from(&pickled, &me.pickle_key)?;

        let needed: Vec<&Device> = targets.iter().filter(|d| fresh || held.get(&d.device_id).map(|h| h.is_empty()).unwrap_or(true)).collect();
        let mut claims: HashMap<String, String> = HashMap::new();
        if !needed.is_empty() {
            let ids: Vec<&str> = needed.iter().map(|d| d.device_id.as_str()).collect();
            let res = self.call_ok("e2eClaim", json!([ids, group_arg])).await?;
            let list = res.get("claims").and_then(|c| c.as_array()).cloned().unwrap_or_default();
            for d in &needed {
                let claim = list.iter().find(|c| c.get("deviceId").and_then(|x| x.as_str()) == Some(&d.device_id)).ok_or_else(|| E2eError::new("e2e.noDevices"))?;
                let public = claim.get("publicKey").and_then(|x| x.as_str()).unwrap_or_default();
                let sig = claim.get("signature").and_then(|x| x.as_str()).unwrap_or_default();
                if !ed25519_ok(&d.ed25519, public, sig) {
                    return Err(E2eError::new("e2e.badKeys"));
                }
                claims.insert(d.device_id.clone(), public.to_string());
            }
        }
        let mut kems: HashMap<String, KemPublic> = HashMap::new();
        let epochs: Vec<String> = targets.iter().filter(|d| needs_epoch(pq_held.get(&pq_key(&d.device_id)), d.kem.as_deref(), now, fresh)).map(|d| d.device_id.clone()).collect();
        if !epochs.is_empty() {
            let res = self.call_ok("e2eKemKeys", json!([epochs, group_arg])).await?;
            let list = res.get("keys").and_then(|c| c.as_array()).cloned().unwrap_or_default();
            for d in targets.iter_mut().filter(|d| epochs.contains(&d.device_id)) {
                let k = list.iter().find(|k| k.get("deviceId").and_then(|x| x.as_str()) == Some(&d.device_id)).ok_or_else(|| E2eError::new("e2e.badKeys"))?;
                let key_id = k.get("keyId").and_then(|x| x.as_str()).unwrap_or_default();
                let public = k.get("publicKey").and_then(|x| x.as_str()).unwrap_or_default();
                let sig = k.get("signature").and_then(|x| x.as_str()).unwrap_or_default();
                if !ed25519_ok(&d.ed25519, &kem_signed_text(&d.device_id, key_id, public), sig) {
                    return Err(E2eError::new("e2e.badKeys"));
                }
                kems.insert(d.device_id.clone(), KemPublic { id: key_id.to_string(), key: public.to_string() });
                d.kem = Some(key_id.to_string());
            }
        }
        let mut entries = serde_json::Map::new();
        let mut updated: Vec<(String, Value)> = Vec::new();
        for d in &targets {
            let held_here = held.get(&d.device_id).cloned().unwrap_or_default();
            let claimed = claims.get(&d.device_id);
            let mut session = if let Some(otk) = claimed {
                let ik = Curve25519PublicKey::from_base64(&d.curve25519).map_err(|_| E2eError::new("e2e.badKeys"))?;
                let otk = Curve25519PublicKey::from_base64(otk).map_err(|_| E2eError::new("e2e.badKeys"))?;
                account.create_outbound_session(olm::SessionConfig::version_1(), ik, otk).map_err(|_| E2eError::new("e2e.badKeys"))?
            } else if let Some(first) = held_here.first() {
                session_from(first, &me.pickle_key).ok_or_else(|| E2eError::new("e2e.noDevices"))?
            } else {
                return Err(E2eError::new("e2e.noDevices"));
            };
            let message = session.encrypt(text.as_bytes()).map_err(|_| E2eError::new("e2e.badKeys"))?;
            let (t, bytes) = message.to_parts();
            let body = b64::nopad(&bytes);
            let ctx = PqContext { sd: &me.device_id, rd: &d.device_id, t: t as u8 };
            let (b, peer) = pq_wrap(pq_held.get(&pq_key(&d.device_id)), kems.get(&d.device_id), &ctx, &body, now, fresh).map_err(|_| E2eError::new("e2e.badKeys"))?;
            entries.insert(d.device_id.clone(), json!({ "t": t, "b": b }));
            let mut kept = vec![session_pickle(&session, &me.pickle_key)];
            if claimed.is_some() {
                kept.extend(held_here.iter().cloned());
            } else {
                kept.extend(held_here.iter().skip(1).cloned());
            }
            kept.truncate(MAX_SESSIONS);
            updated.push((d.device_id.clone(), json!(kept)));
            updated.push((pq_key(&d.device_id), serde_json::to_value(&peer).unwrap()));
        }
        self.store.together(vec![Write::set("sessions", updated)]).map_err(|_| E2eError::new("e2e.store"))?;
        Ok(json!({ "v": ENVELOPE_VERSION, "sd": me.device_id, "c": Value::Object(entries) }).to_string())
    }

    /// Opens an envelope sent to this device by one of the devices of `sender_id`. `keep` makes what to keep from the text, written
    /// in the same transaction as the session that opened it. None when this device can't read it. Call with the lock held.
    pub async fn decrypt(&self, st: &mut State, envelope: &Value, sender_id: &str, keep: impl FnOnce(&str) -> Vec<Write>) -> Option<String> {
        let me = self.identity(st).await.ok()?;
        let mine = envelope.get("c")?.get(&me.device_id)?;
        let sd = envelope.get("sd")?.as_str()?.to_string();
        let t = mine.get("t")?.as_i64()? as u8;
        let b = mine.get("b")?.as_str()?.to_string();
        let mut sender = self.devices(st, &[sender_id.to_string()], false, DEVICE_CACHE_MS).await.ok()?.into_iter().find(|d| d.device_id == sd);
        if sender.is_none() {
            sender = self.devices(st, &[sender_id.to_string()], true, 0).await.ok()?.into_iter().find(|d| d.device_id == sd);
        }
        let sender = sender?;
        let peer: Option<PqPeer> = self.store.get("sessions", &pq_key(&sd)).and_then(|v| serde_json::from_value(v).ok());
        let mut body = b.clone();
        let mut peer_next: Option<PqPeer> = None;
        if is_pq_body(&b) {
            let own: KemOwn = self.store.get("kv", "kem").and_then(|v| serde_json::from_value(v).ok())?;
            let (opened, next) = pq_unwrap(peer.as_ref(), &own, &PqContext { sd: &sd, rd: &me.device_id, t }, &b, now_ms())?;
            body = opened;
            peer_next = Some(next);
        } else if peer.as_ref().and_then(|p| p.latest.as_ref()).is_some() {
            return None;
        }
        let pickled = self.store.get_str("kv", "account")?;
        let mut account = account_from(&pickled, &me.pickle_key).ok()?;
        let held = self.sessions_with(&sd);
        let mut session: Option<Session> = None;
        let mut text: Option<String> = None;
        let mut rest: Vec<String> = Vec::new();
        let mut spent_account: Option<String> = None;
        let bytes = b64::decode(&body)?;
        if t == 0 {
            let mut matched: Option<usize> = None;
            if let Ok(pre) = PreKeyMessage::from_base64(&body) {
                for (i, p) in held.iter().enumerate() {
                    if let Some(candidate) = session_from(p, &me.pickle_key) {
                        if pre.session_keys() == candidate.session_keys() {
                            session = Some(candidate);
                            matched = Some(i);
                            break;
                        }
                    }
                }
            }
            if let Some(s) = session.as_mut() {
                let message = OlmMessage::from_parts(0, &bytes).ok()?;
                text = String::from_utf8(s.decrypt(&message).ok()?).ok();
            } else {
                let pre = PreKeyMessage::from_base64(&body).ok()?;
                let ik = Curve25519PublicKey::from_base64(&sender.curve25519).ok()?;
                let started = account.create_inbound_session(olm::SessionConfig::version_1(), ik, &pre).ok()?;
                text = String::from_utf8(started.plaintext).ok();
                session = Some(started.session);
                spent_account = Some(account_pickle(&account, &me.pickle_key));
            }
            rest = held.iter().enumerate().filter(|(i, _)| Some(*i) != matched).map(|(_, p)| p.clone()).collect();
        } else {
            let message = OlmMessage::from_parts(t as usize, &bytes).ok()?;
            for (i, p) in held.iter().enumerate() {
                if let Some(mut candidate) = session_from(p, &me.pickle_key) {
                    if let Ok(plain) = candidate.decrypt(&message) {
                        text = String::from_utf8(plain).ok();
                        session = Some(candidate);
                        rest = held.iter().enumerate().filter(|(j, _)| *j != i).map(|(_, p)| p.clone()).collect();
                        break;
                    }
                }
            }
            session.as_ref()?;
        }
        let session = session?;
        let text = text?;
        let mut writes: Vec<Write> = Vec::new();
        if let Some(a) = spent_account {
            writes.push(Write::set("kv", vec![("account".into(), json!(a))]));
        }
        let mut kept = vec![session_pickle(&session, &me.pickle_key)];
        kept.extend(rest);
        kept.truncate(MAX_SESSIONS);
        let mut sessions = vec![(sd.clone(), json!(kept))];
        if let Some(p) = peer_next {
            sessions.push((pq_key(&sd), serde_json::to_value(&p).unwrap()));
        }
        writes.push(Write::set("sessions", sessions));
        writes.extend(keep(&text));
        self.store.together(writes).ok()?;
        Some(text)
    }

    // ----- What the rest of the engine calls (each takes the lock) -----

    /// Makes this device the signed-in account's: a device made for another account is forgotten first.
    pub async fn own_device(&self, user_id: &str) -> R<Identity> {
        let mut st = self.lock.lock().await;
        let owner = self.store.get_str("kv", "owner");
        if owner.as_deref() != Some(user_id) {
            if owner.is_some() {
                st.identity = None;
                st.devices.clear();
                let _ = self.store.clear_all();
            }
            let _ = self.store.set("kv", "owner", &json!(user_id));
        }
        self.identity(&mut st).await
    }

    pub async fn forget(&self) {
        let mut st = self.lock.lock().await;
        st.identity = None;
        st.devices.clear();
        let _ = self.store.clear_all();
    }

    pub fn plain_for(&self, message_id: &str) -> Option<Value> {
        self.store.get("plain", message_id)
    }

    pub fn remember_plain(&self, message_id: &str, payload: &Value) {
        let _ = self.store.together(plain_writes(&[(message_id.to_string(), payload.clone())]));
    }

    pub fn forget_plain(&self, message_id: &str) {
        let _ = self.store.delete("plain", message_id);
    }

    /// A one-to-one message: sealed for the devices known here (up to half an hour old) unless `refresh`; the server refuses an
    /// envelope missing a device (e2e.directDevices) and the caller seals again with `refresh`.
    pub async fn seal_for_direct(&self, payload: &Value, user_ids: &[String], no_others: bool, refresh: bool) -> R<String> {
        let mut st = self.lock.lock().await;
        let age = if refresh { 0 } else { DIRECT_DEVICES_MS };
        self.seal(&mut st, &payload.to_string(), user_ids, None, false, no_others, None, None, age).await
    }

    pub async fn seal_for(&self, payload: &Value, user_ids: &[String], no_others: bool) -> R<String> {
        let mut st = self.lock.lock().await;
        self.seal(&mut st, &payload.to_string(), user_ids, None, false, no_others, None, None, 0).await
    }

    /// One message again, for the one device that asked for it (lib/e2e/client.ts sealForDevice), with a fresh session: whatever
    /// pairing failed is replaced.
    pub async fn seal_for_device(&self, payload: &Value, user_id: &str, device_id: &str) -> R<String> {
        let mut st = self.lock.lock().await;
        self.seal(&mut st, &payload.to_string(), &[user_id.to_string()], Some(device_id), true, false, None, None, 0).await
    }

    /// Seals a payload for the devices the server listed for it (a status update's audience): an entry for each but this one.
    pub async fn seal_to_devices(&self, payload: &Value, devices: Vec<Device>) -> R<String> {
        let mut st = self.lock.lock().await;
        self.seal(&mut st, &payload.to_string(), &[], None, false, true, Some(devices), None, 0).await
    }

    /// A group's key for the devices the server listed for it (lib/e2e/group.ts keyEnvelopeFor); `chat_id` None for a group not
    /// made yet. The claims say which group they are for, so the server can check each person may have the key.
    pub async fn seal_group_key(&self, payload: &Value, devices: Vec<Device>, chat_id: Option<String>) -> R<String> {
        let mut st = self.lock.lock().await;
        self.seal(&mut st, &payload.to_string(), &[], None, false, true, Some(devices), Some(chat_id), 0).await
    }

    /// A batch of earlier messages for the one device of this account that asked for them (lib/e2e/client.ts sealHistoryBatch).
    pub async fn seal_history(&self, text: &str, user_id: &str, device_id: &str) -> R<String> {
        let mut st = self.lock.lock().await;
        self.seal(&mut st, text, &[user_id.to_string()], Some(device_id), false, false, None, None, 0).await
    }

    /// One page of what this device keeps opened (the texts of messages, and the groups' keys under "group:<id>"), in id order.
    pub fn plain_page(&self, after: Option<&str>, limit: i64) -> Vec<(String, Value)> {
        self.store.entries_page("plain", after, limit, "")
    }

    /// A call signal's text for every device of the other person (lib/e2e/client.ts sealSignalText). Their device list may be
    /// a minute old: a call's signals come seconds apart, and each fresh ask is a trip the call's setup waits on.
    pub async fn seal_signal(&self, text: &str, user_id: &str) -> R<String> {
        let mut st = self.lock.lock().await;
        self.seal(&mut st, text, &[user_id.to_string()], None, false, false, None, None, 60_000).await
    }

    /// Opens a call signal sealed to this device by one of `user_id`'s devices. Nothing is kept but the session it moved on.
    pub async fn open_signal(&self, cipher: &str, user_id: &str) -> Option<String> {
        let mut st = self.lock.lock().await;
        let envelope = parse_envelope(cipher)?;
        self.decrypt(&mut st, &envelope, user_id, |_| vec![]).await
    }

    /// Opens an envelope sent to this device, keeping what it read. `fresh` opens an edit, which replaces what was kept.
    pub async fn open_envelope(&self, message_id: &str, sender_id: &str, cipher: &str, fresh: bool) -> Option<Value> {
        let mut st = self.lock.lock().await;
        if !fresh {
            if let Some(kept) = self.plain_for(message_id) {
                return Some(kept);
            }
        }
        let envelope = parse_envelope(cipher)?;
        let id = message_id.to_string();
        let text = self.decrypt(&mut st, &envelope, sender_id, move |opened| match parse_payload(opened) {
            Some(p) => plain_writes(&[(id, p)]),
            None => vec![],
        }).await?;
        parse_payload(&text)
    }

    /// Opens a batch of earlier messages another device of this account sealed for this one (lib/e2e/history.ts). Their texts,
    /// and the keys of encrypted groups it carries, are kept with the session that opened it. Returns how many messages it held.
    pub async fn open_history_batch(&self, cipher: &str, user_id: &str) -> Option<usize> {
        let mut st = self.lock.lock().await;
        let envelope = parse_envelope(cipher)?;
        let mut count = 0usize;
        let counted = &mut count;
        self.decrypt(&mut st, &envelope, user_id, |text| {
            let Ok(v) = serde_json::from_str::<Value>(text) else { return vec![] };
            if v.get("v").and_then(|x| x.as_i64()) != Some(ENVELOPE_VERSION) {
                return vec![];
            }
            let mut items: Vec<(String, Value)> = Vec::new();
            for m in v.get("messages").and_then(|x| x.as_array()).into_iter().flatten() {
                let (Some(id), Some(p)) = (m.get("id").and_then(|x| x.as_str()), m.get("p")) else { continue };
                if id.is_empty() || id.len() > 100 || !is_payload(p) {
                    continue;
                }
                items.push((id.to_string(), p.clone()));
            }
            *counted = items.len();
            for k in v.get("keys").and_then(|x| x.as_array()).into_iter().flatten() {
                let (Some(chat), Some(key)) = (k.get("chatId").and_then(|x| x.as_str()), k.get("key").and_then(|x| x.as_str())) else { continue };
                items.push((format!("group:{chat}"), json!({ "v": ENVELOPE_VERSION, "body": "", "meta": { "key": key } })));
            }
            plain_writes(&items)
        })
        .await?;
        Some(count)
    }

    /// Opens a draft's envelope (not kept as a message).
    pub async fn open_sealed(&self, cipher: &str, user_id: &str) -> Option<Value> {
        let mut st = self.lock.lock().await;
        let envelope = parse_envelope(cipher)?;
        let text = self.decrypt(&mut st, &envelope, user_id, |_| vec![]).await?;
        parse_payload(&text)
    }

    pub async fn device_id(&self) -> Option<String> {
        let mut st = self.lock.lock().await;
        self.identity(&mut st).await.ok().map(|i| i.device_id)
    }

    pub async fn take_new_registration(&self) -> bool {
        let mut st = self.lock.lock().await;
        std::mem::replace(&mut st.newly_registered, false)
    }

    /// Whether a person's keys are in the public key directory, looked at now: Some(when), Some(0) for a check that failed, None when
    /// it couldn't be made.
    pub async fn directory_check(&self, user_id: &str) -> Option<i64> {
        let devices = {
            let mut st = self.lock.lock().await;
            self.devices(&mut st, &[user_id.to_string()], true, 0).await.ok()?
        };
        self.directory.check(user_id, &devices).await;
        self.directory.state(user_id, &devices).map(|at| at.unwrap_or(0))
    }

    /// Reads this account's own entries in the directory. Some(problem) for a finding not told yet.
    pub async fn directory_audit(&self) -> Option<String> {
        let me = {
            let mut st = self.lock.lock().await;
            self.identity(&mut st).await.ok()?
        };
        let owner = self.store.get_str("kv", "owner")?;
        self.directory.audit(&owner, &me.device_id, &me.curve25519, &me.ed25519).await
    }

    /// 60 digits both sides can work out from the same devices (the safety number).
    pub async fn safety_number(&self, user_ids: &[String]) -> R<String> {
        let mut st = self.lock.lock().await;
        let me = self.identity(&mut st).await?;
        let devices = self.devices(&mut st, user_ids, true, 0).await?;
        let mut keys: Vec<String> = std::iter::once(me.ed25519.clone()).chain(devices.into_iter().map(|d| d.ed25519)).collect();
        keys.sort();
        keys.dedup();
        let digest = sha2::Sha512::digest(keys.join("\n").as_bytes());
        let mut digits = String::new();
        for i in (0..60).step_by(5) {
            let mut n: u64 = 0;
            for j in 0..5 {
                n = n * 256 + digest[i + j] as u64;
            }
            digits.push_str(&format!("{:05}", n % 100000));
        }
        Ok(digits)
    }
}
