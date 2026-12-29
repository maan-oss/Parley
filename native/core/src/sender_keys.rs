//! Sender keys for groups (lib/e2e/sender-keys.ts): a group message is sealed once with this device's Megolm session for the chat;
//! the session's key goes to each member device once, over Olm (with the pq1 layer). Same store keys and shapes as the web app.

use crate::api::failure_code;
use crate::e2e::{is_device_id, parse_payload, plain_of, plain_writes, Device, E2e, E2eError, R, ENVELOPE_VERSION};
use crate::store::Write;
use crate::util::now_ms;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use vodozemac::megolm::{self, ExportedSessionKey, GroupSession, GroupSessionPickle, InboundGroupSession, InboundGroupSessionPickle, MegolmMessage, SessionKey};

const ROTATE_MESSAGES: u32 = 100;
const ROTATE_MS: i64 = 7 * 24 * 3_600_000;
const SHARE_BATCH: usize = 200;
const MAX_PAGES: usize = 25;
const PAD_BLOCK: usize = 256;

#[derive(Serialize, Deserialize, Clone)]
struct Outbound {
    pickle: String,
    s: String,
    at: i64,
}

#[derive(Serialize, Deserialize, Clone)]
struct Inbound {
    pickle: String,
    chat: String,
    sender: String,
    sd: String,
    first: u32,
}

#[derive(Serialize, Deserialize, Clone)]
struct Placed {
    sd: String,
    s: String,
    i: u32,
    at: i64,
}

fn out_key(chat: &str) -> String {
    format!("mg-out:{chat}")
}
fn in_key(sender: &str, sd: &str, s: &str) -> String {
    format!("mg-in:{sender}:{sd}:{s}")
}
fn place_key(id: &str) -> String {
    format!("mg-msg:{id}")
}

fn pk(key: &str) -> [u8; 32] {
    crate::e2e::pickle_key(key)
}

pub fn is_session_id(s: &str) -> bool {
    s.len() == 43 && s.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'+' || c == b'/')
}

/// Whether a cipher is a group envelope (or the stub a saved copy keeps).
pub fn is_group_cipher(raw: &str) -> bool {
    raw.starts_with("{\"v\":2")
}

/// A group envelope's parts: (sending device, session id, Megolm body). None when it isn't one, or is only the stub.
pub fn parse_group_envelope(raw: &str) -> Option<(String, String, String)> {
    if raw.len() > 200_200 {
        return None;
    }
    let e: Value = serde_json::from_str(raw).ok()?;
    if e.get("v")?.as_i64()? != 2 {
        return None;
    }
    let sd = e.get("sd")?.as_str()?;
    let s = e.get("s")?.as_str()?;
    let b = e.get("b")?.as_str()?;
    if !is_device_id(sd) || !is_session_id(s) || b.is_empty() || !b.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'+' || c == b'/') {
        return None;
    }
    Some((sd.to_string(), s.to_string(), b.to_string()))
}

fn padded(payload: &Value) -> String {
    let text = payload.to_string();
    let len = text.encode_utf16().count();
    let pad = (PAD_BLOCK - (len % PAD_BLOCK)) % PAD_BLOCK;
    text + &" ".repeat(pad)
}

impl E2e {
    /// A session to read with, as it is kept; None when it isn't one or isn't new here.
    fn inbound_entry(&self, pickle_key: &str, session_key: &str, imported: bool, chat: &str, sender: &str, sd: &str, session_id: &str) -> Option<(String, Value)> {
        let session = if imported {
            InboundGroupSession::import(&ExportedSessionKey::from_base64(session_key).ok()?, megolm::SessionConfig::version_1())
        } else {
            InboundGroupSession::new(&SessionKey::from_base64(session_key).ok()?, megolm::SessionConfig::version_1())
        };
        if session.session_id() != session_id {
            return None;
        }
        let first = session.first_known_index();
        let key = in_key(sender, sd, session_id);
        if let Some(held) = self.store.get("sessions", &key).and_then(|v| serde_json::from_value::<Inbound>(v).ok()) {
            if held.chat != chat || held.first <= first {
                return None;
            }
        }
        let record = Inbound { pickle: session.pickle().encrypt(&pk(pickle_key)), chat: chat.to_string(), sender: sender.to_string(), sd: sd.to_string(), first };
        Some((key, serde_json::to_value(record).ok()?))
    }

    /// One page of the sessions to read with, exported for a backup (lib/e2e/sender-keys.ts exportInbound): each one's sender,
    /// device, chat, id and key from its first known message. Returns the page, the key to go on from (None at the end), and how
    /// many entries were looked at.
    pub async fn export_inbound(&self, after: Option<&str>, limit: i64) -> (Vec<Value>, Option<String>, usize) {
        let me = {
            let mut st = self.lock.lock().await;
            match self.identity(&mut st).await {
                Ok(me) => me,
                Err(_) => return (Vec::new(), None, 0),
            }
        };
        let page = self.store.entries_page("sessions", after, limit, "mg-in:");
        let mut rows = Vec::new();
        for (key, value) in &page {
            let s = key.rsplit(':').next().unwrap_or_default();
            let Ok(held) = serde_json::from_value::<Inbound>(value.clone()) else { continue };
            if !is_session_id(s) {
                continue;
            }
            let Ok(pickle) = InboundGroupSessionPickle::from_encrypted(&held.pickle, &pk(&me.pickle_key)) else { continue };
            let mut session = InboundGroupSession::from_pickle(pickle);
            let Some(k) = session.export_at(session.first_known_index()) else { continue };
            rows.push(serde_json::json!({ "sender": held.sender, "sd": held.sd, "chat": held.chat, "s": s, "k": k.to_base64() }));
        }
        let next = if (page.len() as i64) < limit { None } else { page.last().map(|(k, _)| k.clone()) };
        (rows, next, page.len())
    }

    /// Keeps the sessions a restored backup carried (importInbound): each must be the session it says, filed under the sender,
    /// device and chat it came with. Returns how many were new or wider here.
    pub async fn import_inbound(&self, rows: &[Value]) -> usize {
        let me = {
            let mut st = self.lock.lock().await;
            match self.identity(&mut st).await {
                Ok(me) => me,
                Err(_) => return 0,
            }
        };
        let mut writes = Vec::new();
        for r in rows {
            let (Some(sender), Some(sd), Some(chat), Some(s), Some(k)) = (r.get("sender").and_then(|v| v.as_str()), r.get("sd").and_then(|v| v.as_str()), r.get("chat").and_then(|v| v.as_str()), r.get("s").and_then(|v| v.as_str()), r.get("k").and_then(|v| v.as_str())) else { continue };
            if !is_session_id(s) {
                continue;
            }
            if let Some(entry) = self.inbound_entry(&me.pickle_key, k, true, chat, sender, sd, s) {
                writes.push(entry);
            }
        }
        let kept = writes.len();
        if kept > 0 {
            let _ = self.store.together(vec![crate::store::Write::set("sessions", writes)]);
        }
        kept
    }

    /// Seals a group message (or an edit) once, with this device's session for the chat. Returns the group envelope.
    pub async fn seal_for_group(&self, chat_id: &str, message_id: &str, payload: &Value, refresh: bool, members: Option<&[String]>) -> R<String> {
        let mut st = self.lock.lock().await;
        let me = self.identity(&mut st).await?;
        let owner = self.store.get_str("kv", "owner").unwrap_or_default();
        let now = now_ms();
        let mut kept: Option<Outbound> = self.store.get("sessions", &out_key(chat_id)).and_then(|v| serde_json::from_value(v).ok());
        let mut session: Option<GroupSession> = None;
        let mut fresh = false;
        if let Some(k) = &kept {
            if let Ok(p) = GroupSessionPickle::from_encrypted(&k.pickle, &pk(&me.pickle_key)) {
                let s = GroupSession::from_pickle(p);
                let worn = s.message_index() >= ROTATE_MESSAGES || now - k.at >= ROTATE_MS;
                if !worn {
                    session = Some(s);
                }
            }
        }
        let begin = |kept: &mut Option<Outbound>, session: &mut Option<GroupSession>| -> R<()> {
            let s = GroupSession::new(megolm::SessionConfig::version_1());
            let out = Outbound { pickle: s.pickle().encrypt(&pk(&me.pickle_key)), s: s.session_id(), at: now };
            let mut writes = vec![Write::set("sessions", vec![(out_key(chat_id), serde_json::to_value(&out).unwrap())])];
            if let Some(entry) = self.inbound_entry(&me.pickle_key, &s.session_key().to_base64(), false, chat_id, &owner, &me.device_id, &out.s) {
                writes.push(Write::set("sessions", vec![entry]));
            }
            self.store.together(writes).map_err(|_| E2eError::new("e2e.store"))?;
            *kept = Some(out);
            *session = Some(s);
            Ok(())
        };
        if session.is_none() {
            begin(&mut kept, &mut session)?;
            fresh = true;
        }
        if fresh || refresh {
            let mut targets = self.api.call("groupSendTargets", json!([chat_id, kept.as_ref().unwrap().s])).await?;
            if let Some(code) = failure_code(&targets) {
                return Err(E2eError { code });
            }
            if targets.get("rotate").and_then(|r| r.as_bool()) == Some(true) && !fresh {
                begin(&mut kept, &mut session)?;
                targets = self.api.call("groupSendTargets", json!([chat_id, kept.as_ref().unwrap().s])).await?;
                if let Some(code) = failure_code(&targets) {
                    return Err(E2eError { code });
                }
            }
            if targets.get("rotate").and_then(|r| r.as_bool()) == Some(true) {
                return Err(E2eError::new("e2e.groupRotate"));
            }
            let missing: Vec<Device> = serde_json::from_value::<Vec<Device>>(targets.get("missing").cloned().unwrap_or(json!([])))
                .unwrap_or_default()
                .into_iter()
                .filter(|d| d.device_id != me.device_id)
                .collect();
            if let Some(shown) = members {
                if missing.iter().any(|d| !shown.contains(&d.user_id)) {
                    return Err(E2eError::new("e2e.groupHidden"));
                }
            }
            let s = session.as_ref().unwrap();
            let share = json!({ "v": ENVELOPE_VERSION, "body": "", "meta": {}, "gk": { "c": chat_id, "s": kept.as_ref().unwrap().s, "sd": me.device_id, "k": s.session_key().to_base64() } }).to_string();
            let mut i = 0;
            loop {
                let part: Vec<Device> = missing.iter().skip(i).take(SHARE_BATCH).cloned().collect();
                let entries = if part.is_empty() {
                    json!({})
                } else {
                    let env: Value = serde_json::from_str(&self.seal(&mut st, &share, &[], None, false, true, Some(part), Some(Some(chat_id.to_string())), 0).await?).unwrap_or(json!({}));
                    env.get("c").cloned().unwrap_or(json!({}))
                };
                let res = self.api.call("shareGroupKeys", json!([chat_id, kept.as_ref().unwrap().s, me.device_id, entries])).await?;
                if let Some(code) = failure_code(&res) {
                    return Err(E2eError { code });
                }
                i += SHARE_BATCH;
                if i >= missing.len() {
                    break;
                }
            }
        }
        let s = session.as_mut().unwrap();
        let k = kept.unwrap();
        let index = s.message_index();
        let mut sealed = payload.clone();
        sealed["ref"] = json!({ "m": message_id, "c": chat_id, "at": now });
        let body = s.encrypt(padded(&sealed).as_bytes()).to_base64();
        let out = Outbound { pickle: s.pickle().encrypt(&pk(&me.pickle_key)), ..k.clone() };
        self.store
            .together(vec![
                Write::set("sessions", vec![(out_key(chat_id), serde_json::to_value(&out).unwrap())]),
                Write::set("kv", vec![(place_key(message_id), serde_json::to_value(Placed { sd: me.device_id.clone(), s: k.s.clone(), i: index, at: now }).unwrap())]),
            ])
            .map_err(|_| E2eError::new("e2e.store"))?;
        Ok(json!({ "v": 2, "sd": me.device_id, "s": k.s, "b": body }).to_string())
    }

    /// Ok(Some) opened, Ok(None) missing (no session that opens it yet), Err(()) can't be read.
    async fn open_group_unlocked(&self, message_id: &str, chat_id: &str, sender_id: &str, cipher: &str, fresh: bool) -> Result<Option<Value>, ()> {
        let (sd, s, b) = parse_group_envelope(cipher).ok_or(())?;
        let me = {
            let mut st = self.lock.lock().await;
            self.identity(&mut st).await.map_err(|_| ())?
        };
        let Some(held) = self.store.get("sessions", &in_key(sender_id, &sd, &s)).and_then(|v| serde_json::from_value::<Inbound>(v).ok()) else { return Ok(None) };
        if held.chat != chat_id {
            return Err(());
        }
        let pickle = InboundGroupSessionPickle::from_encrypted(&held.pickle, &pk(&me.pickle_key)).map_err(|_| ())?;
        let mut session = InboundGroupSession::from_pickle(pickle);
        let message = MegolmMessage::from_base64(&b).map_err(|_| ())?;
        let out = match session.decrypt(&message) {
            Ok(o) => o,
            Err(megolm::DecryptionError::UnknownMessageIndex(..)) => return Ok(None),
            Err(_) => return Err(()),
        };
        let text = String::from_utf8(out.plaintext).map_err(|_| ())?;
        let payload = parse_payload(text.trim_end()).ok_or(())?;
        let r = payload.get("ref").ok_or(())?;
        if r.get("m").and_then(|m| m.as_str()) != Some(message_id) || r.get("c").and_then(|c| c.as_str()) != Some(chat_id) {
            return Err(());
        }
        let at = r.get("at").and_then(|a| a.as_i64()).ok_or(())?;
        if fresh {
            if let Some(before) = self.store.get("kv", &place_key(message_id)).and_then(|v| serde_json::from_value::<Placed>(v).ok()) {
                if before.at > at {
                    return Err(());
                }
            }
        }
        let plain = plain_of(&payload);
        let mut writes = plain_writes(&[(message_id.to_string(), plain.clone())]);
        writes.push(Write::set("kv", vec![(place_key(message_id), serde_json::to_value(Placed { sd, s, i: out.message_index, at }).unwrap())]));
        self.store.together(writes).map_err(|_| ())?;
        Ok(Some(plain))
    }

    /// Opens a group message, keeping its text. When no session here opens it, the keys waiting on the server are taken first.
    pub async fn open_group_message(&self, message_id: &str, chat_id: &str, sender_id: &str, cipher: &str, fresh: bool) -> Option<Value> {
        if !fresh {
            if let Some(kept) = self.plain_for(message_id) {
                return Some(kept);
            }
        }
        match self.open_group_unlocked(message_id, chat_id, sender_id, cipher, fresh).await {
            Ok(Some(p)) => Some(p),
            Err(()) => None,
            Ok(None) => {
                if self.take_group_keys().await > 0 {
                    self.open_group_unlocked(message_id, chat_id, sender_id, cipher, fresh).await.ok().flatten()
                } else {
                    None
                }
            }
        }
    }

    /// The key to send with an answer to Ask again (sender-keys.ts groupKeyFor): this device's session for the message, from that
    /// message on, never before it. None when this device has none.
    pub async fn group_key_for(&self, message_id: &str) -> Option<Value> {
        let me = {
            let mut st = self.lock.lock().await;
            self.identity(&mut st).await.ok()?
        };
        let placed = self.store.get("kv", &place_key(message_id)).and_then(|v| serde_json::from_value::<Placed>(v).ok())?;
        let owner = self.store.get_str("kv", "owner")?;
        let held = self.store.get("sessions", &in_key(&owner, &placed.sd, &placed.s)).and_then(|v| serde_json::from_value::<Inbound>(v).ok())?;
        let pickle = InboundGroupSessionPickle::from_encrypted(&held.pickle, &pk(&me.pickle_key)).ok()?;
        let mut session = InboundGroupSession::from_pickle(pickle);
        if session.first_known_index() > placed.i {
            return None;
        }
        let k = session.export_at(placed.i)?.to_base64();
        Some(json!({ "c": held.chat, "s": placed.s, "sd": placed.sd, "k": k, "x": true, "i": placed.i }))
    }

    /// Keeps the session an answer to Ask again carried (importGroupKey). `sender`: whose device answered, which the server checked
    /// is the message's sender.
    pub async fn import_group_key(&self, gk: &Value, sender: &str) -> bool {
        let g = |k: &str| gk.get(k).and_then(|v| v.as_str()).unwrap_or_default().to_string();
        let (c, s, sd, k) = (g("c"), g("s"), g("sd"), g("k"));
        if c.is_empty() || k.is_empty() || !is_session_id(&s) || !is_device_id(&sd) || gk.get("x").and_then(|x| x.as_bool()) != Some(true) {
            return false;
        }
        self.import_inbound(&[json!({ "sender": sender, "sd": sd, "chat": c, "s": s, "k": k })]).await > 0
    }

    /// Keeps the sessions some shares carry (rows the server listed, or that came live). Returns (stored, taken).
    pub async fn store_group_keys(&self, rows: &[Value]) -> (usize, usize) {
        let mut st = self.lock.lock().await;
        let Ok(me) = self.identity(&mut st).await else { return (0, 0) };
        let mut stored = 0;
        let mut taken: Vec<String> = Vec::new();
        for r in rows {
            let get = |k: &str| r.get(k).and_then(|v| v.as_str()).unwrap_or_default().to_string();
            let (device, sender, sd, chat, sid) = (get("device"), get("senderId"), get("senderDevice"), get("chatId"), get("sessionId"));
            if device != me.device_id || !is_session_id(&sid) || !is_device_id(&sd) || chat.is_empty() || sender.is_empty() {
                continue;
            }
            if self.store.get("sessions", &in_key(&sender, &sd, &sid)).is_some() {
                taken.push(sid);
                continue;
            }
            let Some(entry) = r.get("entry").cloned() else { continue };
            let envelope = json!({ "v": ENVELOPE_VERSION, "sd": sd, "c": { me.device_id.clone(): entry } });
            let pickle_key = me.pickle_key.clone();
            let mut kept = false;
            let kept_ref = &mut kept;
            let opened = self
                .decrypt(&mut st, &envelope, &sender, |text| {
                    let Some(p) = parse_payload(text) else { return vec![] };
                    let Some(gk) = p.get("gk") else { return vec![] };
                    let g = |k: &str| gk.get(k).and_then(|v| v.as_str()).unwrap_or_default().to_string();
                    if g("c") != chat || g("s") != sid || g("sd") != sd || gk.get("x").is_some() {
                        return vec![];
                    }
                    match self.inbound_entry(&pickle_key, &g("k"), false, &chat, &sender, &sd, &sid) {
                        Some(e) => {
                            *kept_ref = true;
                            vec![Write::set("sessions", vec![e])]
                        }
                        None => vec![],
                    }
                })
                .await;
            let _ = opened;
            taken.push(sid);
            if kept {
                stored += 1;
            }
        }
        drop(st);
        let count = taken.len();
        if !taken.is_empty() {
            let _ = self.api.call("ackGroupKeys", json!([taken])).await;
        }
        (stored, count)
    }

    /// Takes the keys waiting on the server for this device, page by page.
    pub async fn take_group_keys(&self) -> usize {
        let mut stored = 0;
        for _ in 0..MAX_PAGES {
            let Ok(res) = self.api.call("fetchGroupKeys", json!([])).await else { break };
            if failure_code(&res).is_some() {
                break;
            }
            let keys = res.get("keys").and_then(|k| k.as_array()).cloned().unwrap_or_default();
            if keys.is_empty() {
                break;
            }
            let (s, taken) = self.store_group_keys(&keys).await;
            stored += s;
            if taken == 0 {
                break;
            }
        }
        stored
    }
}
