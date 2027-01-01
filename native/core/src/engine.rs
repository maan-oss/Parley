//! The engine the native apps hold: the account's copy on this device, kept current with the server (delta sync and the live
//! stream), opened with this device's keys, and the way changes go out (sealed, then committed). One per signed-in account.

use crate::api::{failure_code, Api, ApiError, SyncAnswer};
use crate::e2e::{E2e, ENVELOPE_VERSION};
use crate::model::*;
use crate::secret;
use crate::sender_keys::is_group_cipher;
use crate::store::{Across, Store};
use crate::sync::{self, single_hash, SINGLE_KEYS};
use crate::util::{now_ms, uuid};
use serde_json::{json, Map, Value};
use std::collections::{HashMap, HashSet};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, RwLock};
use std::time::Duration;
use tokio::sync::{Mutex as AsyncMutex, Notify};

/// What an event says of itself (lib/types.ts Meta), and so what a change to one can replace. Its key and its answers stay.
const EVENT_KEYS: &[&str] = &["title", "startsAt", "eventEnds", "allDay", "repeat", "tz", "place", "details", "remind", "guests", "callUrl"];
/// Meta the server writes itself, never sealed by the sender (lib/e2e/flow.ts SERVER_META).
const SERVER_META: &[&str] = &["copies", "preview", "openedBy", "askedBy", "resent", "live", "notice", "votes", "rsvps", "answers", "reacts", "voteAt"];
/// Meta sent in the clear beside the envelope (lib/e2e/envelope.ts CLEAR_META_KEYS).
const CLEAR_META: &[&str] = &["src", "poster", "items", "viewOnce", "contactId", "videoNote", "keep", "silent"];
/// The server refused a message because its keys must reach more devices: sealed again, fresh, and sent again.
const RESEAL: &[&str] = &["e2e.groupDevices", "e2e.groupRotate", "e2e.directDevices"];
/// How many parts of a large file go up at once (upload_parted).
const PARTS_AT_ONCE: usize = 3;

#[derive(Default)]
struct Copy {
    me: Option<Value>,
    chats: Vec<Value>,
    users: Vec<Value>,
    statuses: Vec<Value>,
    calls: Vec<Value>,
    singles: HashMap<String, Value>,
    presence: HashMap<String, (bool, Value)>,
    cursor: String,
    /// Chats a message has come in that the last sync didn't know of: not read yet, whatever the server's count here says.
    fresh: HashSet<String>,
    /// Opened names of encrypted groups, by chat id.
    names: HashMap<String, String>,
    /// Opened photos of encrypted groups (their sealed references, as paths whose file keys are kept), by chat id.
    group_photos: HashMap<String, String>,
    /// Sealed profiles as opened here, by user id: (what they were opened from, about line, photo path, banner path).
    profiles: HashMap<String, (String, String, String, String)>,
}

impl Copy {
    fn user(&self, id: &str) -> Option<&Value> {
        self.users.iter().find(|u| u.get("id").and_then(|x| x.as_str()) == Some(id))
    }
    /// How many wait to be read in a chat: at least one when a message has come that the last sync didn't know of.
    fn unread(&self, chat: &Value) -> i64 {
        i(chat, "unread").max(self.fresh.contains(s(chat, "id")) as i64)
    }

    fn chat(&self, id: &str) -> Option<&Value> {
        self.chats.iter().find(|c| c.get("id").and_then(|x| x.as_str()) == Some(id))
    }
    fn me_id(&self) -> String {
        self.me.as_ref().and_then(|m| m.get("id")).and_then(|x| x.as_str()).unwrap_or_default().to_string()
    }
}

fn s<'a>(v: &'a Value, k: &str) -> &'a str {
    v.get(k).and_then(|x| x.as_str()).unwrap_or("")
}
fn i(v: &Value, k: &str) -> i64 {
    v.get(k).and_then(|x| x.as_i64().or_else(|| x.as_f64().map(|f| f as i64))).unwrap_or(0)
}
fn b(v: &Value, k: &str) -> bool {
    v.get(k).map(sync::truthy).unwrap_or(false)
}
fn strs(v: &Value, k: &str) -> Vec<String> {
    v.get(k).and_then(|x| x.as_array()).map(|a| a.iter().filter_map(|x| x.as_str().map(|s| s.to_string())).collect()).unwrap_or_default()
}

pub struct Inner {
    pub dir: String,
    pub store: Arc<Store>,
    pub api: Arc<Api>,
    pub e2e: Arc<E2e>,
    copy: RwLock<Copy>,
    listener: RwLock<Option<Arc<dyn EngineListener>>>,
    client_id: String,
    sync_lock: AsyncMutex<()>,
    sync_wanted: Notify,
    send_lock: AsyncMutex<()>,
    outbox_lock: std::sync::Mutex<()>,
    /// Something is waiting in the outbox, or the connection is back: the outbox is tried again.
    sends_wanted: Notify,
    /// Changes to messages and chats still to reach the server (a reaction, an edit, a star), oldest first; kept on the
    /// device too (meta "ops"), so one made with no signal goes when it returns, even after a restart.
    ops: std::sync::Mutex<Vec<Value>>,
    /// What was deleted here, and whether for everyone: a copy the server sent before it knew must not bring it back.
    erased: std::sync::Mutex<HashMap<String, bool>>,
    ops_wanted: Notify,
    /// This person's updates changed, or the vault did: the archive of updates is looked at again (archive_worker).
    archive_wanted: Notify,
    archive_sync: AtomicBool,
    live: AtomicBool,
    started: AtomicBool,
    away: AtomicBool,
    /// The app is out of sight and what comes will come as an alert: no stream is held, so the phone's radio can sleep.
    parked: AtomicBool,
    parked_changed: Notify,
    /// How long (ms) after the last sync the next one asked for may wait: the shortest of what was asked (want_sync_after).
    sync_gap: AtomicU64,
    /// When a message last came in or went out: in a conversation, what follows it (ticks, reads) keeps its pace too.
    talked: std::sync::Mutex<Option<std::time::Instant>>,
    /// Each chat's newest draft written here, by number; those the server doesn't have yet; and one sent at a time.
    draft_turns: std::sync::Mutex<HashMap<String, u64>>,
    drafts_due: std::sync::Mutex<HashMap<String, u64>>,
    draft_lock: tokio::sync::Mutex<()>,
    /// Files to send back to the server ("": ask which are wanted), one at a time.
    supply: std::sync::Mutex<Vec<String>>,
    supply_lock: tokio::sync::Mutex<()>,
    supplied: AtomicBool,
    typing_seq: AtomicU64,
    /// Files kept since this start, so the kept files are trimmed now and then rather than on every one.
    kept_writes: AtomicU64,
    /// The other person in each one-to-one call this device is part of, by call id: whose devices a signal is sealed to,
    /// and whose a signal that comes is opened as.
    calls: std::sync::Mutex<HashMap<String, String>>,
    /// One profile-key run at a time (two would both seal a profile for the first time).
    profile_lock: tokio::sync::Mutex<()>,
    /// Link cards by address (lib/e2e/flow.ts cardFor), asked for as a link is typed and kept ten minutes.
    cards: std::sync::Mutex<HashMap<String, (std::time::Instant, Arc<tokio::sync::OnceCell<Option<Value>>>)>>,
    /// Own-sealed values as this device has seen them (lib/e2e/own.ts): words → cipher, and cipher → words, so sealing words
    /// already held gives the same cipher back and an unchanged list hashes as the server's does.
    own: std::sync::Mutex<(HashMap<String, String>, HashMap<String, Value>)>,
    /// On a device that has just signed in, while the offer to bring the earlier messages here waits for an answer: the other
    /// device's name (lib/e2e/history.ts earlierOffer).
    earlier_offer: std::sync::Mutex<Option<String>>,
}

/// Whether a send that failed this way is tried again later (no connection, or the server is busy) rather than given up.
fn not_now(code: &str) -> bool {
    code == "network" || code.starts_with("server.5") || code == "server.429" || code == "server.408"
}

/// An event's details as they may be kept: a name and a start are needed, words are kept to their lengths, and anything else that
/// was given is left out.
fn event_meta(given: &Value) -> Result<Value, EngineError> {
    let words = |k: &str, most: usize| s(given, k).trim().chars().take(most).collect::<String>();
    let (title, starts) = (words("title", 120), i(given, "startsAt"));
    if title.is_empty() || starts <= 0 {
        return Err(fail("thread.event.needTitle"));
    }
    let mut meta = json!({ "title": title, "startsAt": starts });
    if i(given, "eventEnds") > starts {
        meta["eventEnds"] = json!(i(given, "eventEnds"));
    }
    if ["daily", "weekly", "monthly", "yearly"].contains(&s(given, "repeat")) {
        meta["repeat"] = given["repeat"].clone();
    }
    for (k, most) in [("place", 200), ("details", 1000), ("tz", 64), ("callUrl", 300)] {
        let v = words(k, most);
        if !v.is_empty() {
            meta[k] = json!(v);
        }
    }
    for k in ["allDay", "guests"] {
        if b(given, k) {
            meta[k] = json!(true);
        }
    }
    if let Some(n) = given.get("remind").and_then(|r| r.as_i64()) {
        meta["remind"] = json!(n);
    }
    Ok(meta)
}

/// An event's new details laid over the ones it had: what it no longer has goes too.
fn lay_event(meta: &mut Map<String, Value>, next: Option<&Value>) {
    let Some(next) = next.and_then(|n| n.as_object()) else { return };
    for k in EVENT_KEYS {
        meta.remove(*k);
    }
    for (k, v) in next {
        meta.insert(k.clone(), v.clone());
    }
}

/// The first web link in some words, as the website finds it (lib/message-meta.ts firstLink): http or https, up to a space or
/// a quote or angle bracket, without the punctuation that ends a sentence or a bracket it didn't open.
pub fn first_link(body: &str) -> Option<String> {
    let lower = body.to_ascii_lowercase();
    let start = [lower.find("https://"), lower.find("http://")].into_iter().flatten().min()?;
    let rest = &body[start..];
    let end = rest.find(|c: char| c.is_whitespace() || c == '<' || c == '>' || c == '"').unwrap_or(rest.len());
    let mut url = &rest[..end];
    loop {
        let Some(last) = url.chars().last() else { return None };
        if ".,;:!?'".contains(last) {
            url = &url[..url.len() - 1];
        } else if last == ')' && url.matches('(').count() < url.matches(')').count() {
            url = &url[..url.len() - 1];
        } else if last == ']' && !url.contains('[') {
            url = &url[..url.len() - 1];
        } else {
            break;
        }
    }
    let after = url.split_once("://").map(|(_, r)| r).unwrap_or("");
    if url.len() > 2048 || after.is_empty() || after.starts_with('/') {
        return None;
    }
    Some(url.to_string())
}

/// The link a card is made for: not an invite or a plan, whose key rides after # and must not reach the server.
fn card_link(body: &str) -> Option<String> {
    let url = first_link(body)?;
    for part in ["/join/", "/plan/"] {
        if let Some(i) = url.find(part) {
            if url[i + part.len()..].contains('#') {
                return None;
            }
        }
    }
    Some(url)
}

#[uniffi::export(with_foreign)]
pub trait EngineListener: Send + Sync {
    fn on_event(&self, event: EngineEvent);
}

const PUSH_LEVEL: i64 = 2;

#[derive(uniffi::Object)]
pub struct Engine {
    rt: tokio::runtime::Runtime,
    inner: Arc<Inner>,
}

/// How long a plan is kept past its last time (lib/plans.ts planKeepUntil): a month, or a year when it takes gifts.
fn plan_keep(plan: &Value) -> i64 {
    (if plan.get("gifts").is_some_and(|g| g.is_object()) { 365 } else { 30 }) * 86_400_000i64
}

/// A plan route's answer as the screens read it: {ok:true, ...} or {code}.
fn plan_out(res: Result<Value, ApiError>) -> String {
    match res {
        Ok(v) if v.get("error").is_none() => {
            let mut v = v;
            if v.is_object() {
                v["ok"] = json!(true);
            } else {
                v = json!({ "ok": true });
            }
            v.to_string()
        }
        Ok(v) => json!({ "code": v.get("error").and_then(|e| e.as_str()).unwrap_or("failed") }).to_string(),
        Err(ApiError::Network) => json!({ "code": "network" }).to_string(),
        Err(_) => json!({ "code": "failed" }).to_string(),
    }
}

fn fail(code: &str) -> EngineError {
    EngineError::code(code)
}

fn net_code(e: ApiError) -> String {
    match e {
        ApiError::Network => "network".to_string(),
        ApiError::Status(s) => format!("server.{s}"),
        ApiError::SignedOut => "session.signInAgain".to_string(),
        _ => "failed".to_string(),
    }
}

fn api_err(e: ApiError) -> EngineError {
    match e {
        ApiError::SignedOut => fail("session.signInAgain"),
        ApiError::Network => fail("network"),
        ApiError::Moved => fail("session.moved"),
        ApiError::Status(code) => fail(&format!("server.{code}")),
        ApiError::Decode => fail("server.decode"),
    }
}

// The largest file sent back for someone else who asks.
const SEND_BACK_MOST: usize = 64 * 1024 * 1024;

impl Engine {
    fn open_up(data_dir: String, server: String, key: Vec<u8>) -> Arc<Engine> {
        let key = zeroize::Zeroizing::new(key);
        #[cfg(target_os = "android")]
        android_logger::init_once(android_logger::Config::default().with_max_level(log::LevelFilter::Info).with_tag("ParleyCore"));
        let rt = tokio::runtime::Builder::new_multi_thread().worker_threads(2).thread_name("parley-core").enable_all().build().expect("a runtime");
        let path = if data_dir == ":memory:" { ":memory:".to_string() } else { format!("{}/parley.db", data_dir.trim_end_matches('/')) };
        let store = Arc::new(match Store::open(&path, &key) {
            Ok(s) => s,
            // Locked with a key this phone no longer has (its key store was cleared): what is in it can't be read by anyone, this app
            // included. It is put aside and the app starts signed out, rather than never starting again.
            Err(e) if e.wrong_key() => {
                log::error!("the database's key is gone: it starts again empty");
                for end in ["", "-wal", "-shm"] {
                    let _ = std::fs::rename(format!("{path}{end}"), format!("{path}.lost{end}"));
                }
                Store::open(&path, &key).expect("a new device database")
            }
            Err(e) => panic!("the device database: {e}"),
        });
        drop(key);
        let api = Arc::new(Api::new(&server, store.clone()));
        let e2e = Arc::new(E2e::new(store.clone(), api.clone()));
        let client_id = match store.meta("client") {
            Some(c) => c,
            None => {
                let c = uuid();
                let _ = store.set_meta("client", &c);
                c
            }
        };
        let waiting_ops = store.meta("ops").and_then(|l| serde_json::from_str(&l).ok()).unwrap_or_default();
        let inner = Arc::new(Inner {
            dir: data_dir.clone(),
            store,
            api,
            e2e,
            copy: RwLock::new(Copy::default()),
            listener: RwLock::new(None),
            client_id,
            sync_lock: AsyncMutex::new(()),
            sync_wanted: Notify::new(),
            send_lock: AsyncMutex::new(()),
            outbox_lock: std::sync::Mutex::new(()),
            sends_wanted: Notify::new(),
            ops: std::sync::Mutex::new(waiting_ops),
            erased: std::sync::Mutex::new(HashMap::new()),
            ops_wanted: Notify::new(),
            archive_wanted: Notify::new(),
            archive_sync: AtomicBool::new(true),
            live: AtomicBool::new(false),
            started: AtomicBool::new(false),
            away: AtomicBool::new(false),
            parked: AtomicBool::new(false),
            parked_changed: Notify::new(),
            sync_gap: AtomicU64::new(u64::MAX),
            talked: std::sync::Mutex::new(None),
            draft_turns: Default::default(),
            drafts_due: Default::default(),
            draft_lock: Default::default(),
            supply: Default::default(),
            supply_lock: Default::default(),
            supplied: AtomicBool::new(false),
            typing_seq: AtomicU64::new(1),
            kept_writes: AtomicU64::new(0),
            calls: std::sync::Mutex::new(HashMap::new()),
            profile_lock: tokio::sync::Mutex::new(()),
            cards: std::sync::Mutex::new(HashMap::new()),
            own: std::sync::Mutex::new((HashMap::new(), HashMap::new())),
            earlier_offer: std::sync::Mutex::new(None),
        });
        inner.load_copy();
        // Drafts an earlier run couldn't send.
        for (k, v) in inner.store.entries_page("kv", None, 2000, "draft:") {
            if b(&v, "due") {
                let id = k.trim_start_matches("draft:").to_string();
                inner.draft_turns.lock().unwrap().insert(id.clone(), 1);
                inner.drafts_due.lock().unwrap().insert(id, 1);
            }
        }
        Arc::new(Engine { rt, inner })
    }
}

#[uniffi::export]
impl Engine {
    /// `data_dir`: the app's private folder; `server`: "https://parleymessenger.com".
    #[uniffi::constructor]
    pub fn new(data_dir: String, server: String) -> Arc<Engine> {
        Engine::open_up(data_dir, server, Vec::new())
    }

    /// The same, with the device's database locked by a 32-byte key the app keeps in the phone's own key store.
    #[uniffi::constructor]
    pub fn with_key(data_dir: String, server: String, key: Vec<u8>) -> Arc<Engine> {
        Engine::open_up(data_dir, server, key)
    }

    pub fn set_listener(&self, listener: Arc<dyn EngineListener>) {
        *self.inner.listener.write().unwrap() = Some(listener);
    }

    /// Whether this device holds a signed-in account (it can open straight to the chats, from the copy kept here).
    pub fn signed_in(&self) -> bool {
        self.inner.api.cookies.has_session() && self.inner.copy.read().unwrap().me.is_some()
    }

    pub async fn sign_in(&self, handle: String, password: String, code: Option<String>, bot_token: Option<String>) -> Result<SignInOutcome, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let mut input = json!({ "handle": handle, "password": password });
                if let Some(c) = code {
                    input["code"] = json!(c);
                }
                if let Some(t) = bot_token {
                    input["botToken"] = json!(t);
                }
                let res = inner.api.call("signIn", json!([input])).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                if res.get("needsCode").and_then(|x| x.as_bool()) == Some(true) {
                    return Ok(SignInOutcome::NeedsCode);
                }
                inner.after_sign_in().await?;
                Ok(SignInOutcome::Done)
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Forgot the password: the recovery code saved at sign-up sets a new one and signs in (recoverAccount). Returns the new
    /// recovery code to show once (the old one is used up).
    pub async fn recover(&self, handle: String, recovery_code: String, password: String, bot_token: Option<String>) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let mut input = json!({ "handle": handle, "recoveryCode": recovery_code, "password": password });
                if let Some(t) = bot_token {
                    input["botToken"] = json!(t);
                }
                let res = inner.api.call("recoverAccount", json!([input])).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                let fresh = res.get("value").and_then(|v| v.get("recoveryCode")).or_else(|| res.get("recoveryCode")).and_then(|x| x.as_str()).unwrap_or_default().to_string();
                inner.after_sign_in().await?;
                Ok(fresh)
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Opens an account. Returns the recovery code to show once.
    #[allow(clippy::too_many_arguments)]
    pub async fn sign_up(&self, name: String, handle: String, password: String, phone: String, birth_date: String, region: Option<String>, language: Option<String>, bot_token: Option<String>) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let mut input = json!({ "name": name, "handle": handle, "password": password, "phone": phone, "birthDate": birth_date });
                if let Some(r) = region {
                    input["region"] = json!(r);
                }
                if let Some(l) = language {
                    input["language"] = json!(l);
                }
                if let Some(t) = bot_token {
                    input["botToken"] = json!(t);
                }
                let res = inner.api.call("signUp", json!([input])).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.after_sign_in().await?;
                Ok(s(&res, "recoveryCode").to_string())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Calls a server action that may sign in (signUp with more than sign_up sends, oauthSignIn). When its answer says the
    /// account is in (`signedIn`, or a `recoveryCode`), the account is brought up as after sign_in. Returns the answer as JSON.
    pub async fn sign_in_action(&self, name: String, args_json: String) -> Result<String, EngineError> {
        // Only the ones that start a session here (creating an account, Google or Apple).
        if !["signUp", "oauthSignIn"].contains(&name.as_str()) {
            return Err(fail("failed"));
        }
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let args: serde_json::Value = serde_json::from_str(&args_json).map_err(|_| fail("engine.badArgs"))?;
                let res = inner.api.call(&name, args).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                let signed = res.get("signedIn").and_then(|x| x.as_bool()) == Some(true) || res.get("recoveryCode").and_then(|x| x.as_str()).is_some();
                if signed {
                    inner.after_sign_in().await?;
                }
                Ok(res.to_string())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// The site key of the check that a person is signing in (Cloudflare Turnstile), or None when the server has it off.
    pub async fn bot_site_key(&self) -> Option<String> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.api.call("botCheckSiteKey", json!([])).await.ok().and_then(|v| v.as_str().map(|s| s.to_string())) }).await.ok().flatten()
    }

    /// Whether a username is taken (as it is typed on the sign-up screen).
    pub async fn handle_taken(&self, handle: String) -> bool {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.api.call("handleTaken", json!([handle])).await.ok().and_then(|v| v.as_bool()).unwrap_or(false) }).await.unwrap_or(false)
    }

    /// Brings the account up: this device's keys, a sync, the keys waiting for it, and the live connection. Safe to call again.
    pub async fn start(&self) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.start().await }).await.map_err(|_| fail("engine.stopped"))?
    }

    pub async fn sign_out(&self) {
        let inner = self.inner.clone();
        let _ = self
            .rt
            .spawn(async move {
                let _ = inner.api.call("signOut", json!([])).await;
                inner.forget_account().await;
            })
            .await;
    }

    /// The app moved to the background (true) or came back (false).
    /// Lets the live stream go (the app has been out of sight a while, and alerts reach this phone), or opens it again. What
    /// came meanwhile comes with one sync when it opens.
    pub fn park(&self, on: bool) {
        if self.inner.parked.swap(on, Ordering::SeqCst) != on {
            self.inner.parked_changed.notify_one();
        }
    }

    pub fn set_away(&self, away: bool) {
        self.inner.away.store(away, Ordering::SeqCst);
        if !away {
            // Back in sight: a wait between two tries to connect ends now.
            self.inner.parked_changed.notify_one();
        }
        let inner = self.inner.clone();
        self.rt.spawn(async move {
            let _ = inner.api.alive(&inner.client_id, away).await;
            if !away {
                inner.want_sync();
            }
        });
    }

    pub fn me(&self) -> Option<Person> {
        let copy = self.inner.copy.read().unwrap();
        copy.me.as_ref().map(|m| self.inner.person_of(m, &copy))
    }

    /// The account's own phone number as the server keeps it (Settings → Account → Phone number), or "".
    pub fn my_phone(&self) -> String {
        let copy = self.inner.copy.read().unwrap();
        copy.me.as_ref().map(|m| s(m, "phone").to_string()).unwrap_or_default()
    }

    pub fn person(&self, id: String) -> Option<Person> {
        let copy = self.inner.copy.read().unwrap();
        copy.user(&id).map(|u| self.inner.person_of(u, &copy))
    }

    /// A person's business profile as everyone sees it (lib/business.ts BusinessCard), or "null" for someone who isn't one.
    pub fn business_of(&self, id: String) -> String {
        let copy = self.inner.copy.read().unwrap();
        copy.user(&id).and_then(|u| u.get("business").cloned()).filter(|b| b.is_object()).map(|b| b.to_string()).unwrap_or_else(|| "null".into())
    }

    /// The chat list, newest first, pinned chats on top. Archived and locked chats are included (the screens filter).
    pub fn chats(&self) -> Vec<ChatRow> {
        self.inner.chat_rows()
    }

    pub fn chat(&self, id: String) -> Option<ChatRow> {
        self.inner.chat_rows().into_iter().find(|c| c.id == id)
    }

    /// A chat's messages: the newest `limit` before `before` (ms), oldest first.
    pub fn messages(&self, chat_id: String, before: Option<i64>, limit: i64) -> Vec<MessageRow> {
        self.inner.message_rows(&chat_id, before, limit)
    }

    /// Sends a text. It shows at once (ticks "sending"); sealing and sending follow. Returns the message's id.
    pub fn send_text(&self, chat_id: String, body: String, reply_to: Option<String>) -> Result<String, EngineError> {
        let id = self.inner.queue_message(&chat_id, "text", body, json!({}), reply_to)?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// Sends a text to a group naming people in it with @ (their ids) or everyone (admins only; the server says no otherwise).
    /// The mentions travel sealed in the message, as the website's do, so only the group sees who was named.
    pub fn send_text_mentioning(&self, chat_id: String, body: String, reply_to: Option<String>, mentions: Vec<String>, mention_all: bool) -> Result<String, EngineError> {
        let mut meta = json!({});
        if !mentions.is_empty() {
            meta["mentions"] = json!(mentions.into_iter().take(64).collect::<Vec<_>>());
        }
        if mention_all {
            meta["mentionAll"] = json!(true);
        }
        let id = self.inner.queue_message(&chat_id, "text", body, meta, reply_to)?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// Sends a text with more to it: `more_json` holds "silent" (its alert makes no sound) and "replyAt" (the second of the voice or
    /// video message it answers).
    pub fn send_text_more(&self, chat_id: String, body: String, reply_to: Option<String>, mentions: Vec<String>, mention_all: bool, more_json: String) -> Result<String, EngineError> {
        let more: Value = serde_json::from_str(&more_json).unwrap_or(json!({}));
        let mut meta = json!({});
        if b(&more, "silent") {
            meta["silent"] = json!(true);
        }
        if let Some(at) = more.get("replyAt").and_then(|v| v.as_f64()).filter(|v| *v >= 0.0) {
            meta["replyAt"] = json!(at);
        }
        if !mentions.is_empty() {
            meta["mentions"] = json!(mentions.into_iter().take(64).collect::<Vec<_>>());
        }
        if mention_all {
            meta["mentionAll"] = json!(true);
        }
        let id = self.inner.queue_message(&chat_id, "text", body, meta, reply_to)?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// Takes back a message sent a moment ago: gone from everyone's chat with nothing left in its place (lib/message-policy.ts
    /// UNDO_WINDOW_MS; after that the server says no and it is there again).
    pub fn undo_send(&self, message_id: String) {
        let Some((raw, opened)) = self.inner.store.message(&message_id) else { return };
        if s(&raw, "senderId") != self.inner.copy.read().unwrap().me_id() {
            return;
        }
        let was = json!({ "raw": raw, "opened": opened });
        self.inner.erased.lock().unwrap().insert(message_id.clone(), false);
        let going = ["sending", "failed"].contains(&s(&raw, "ticks"));
        if going {
            self.inner.drop_outbox(&message_id);
        }
        let _ = self.inner.store.delete_message(&message_id);
        self.inner.notify(EngineEvent::MessagesChanged { chat_id: s(&raw, "chatId").to_string() });
        self.inner.notify(EngineEvent::ChatsChanged);
        // One still on its way may have got there: the server is told either way, and one it never had is no matter.
        self.inner.queue_op(json!({ "type": "delete", "messageId": message_id, "forEveryone": true, "undo": true }), was);
    }

    /// Books a text to go later (provider.tsx scheduleSend): sealed now for every device in the chat, kept by the server and sent
    /// at `send_at`, or, at lib/when-online.ts WHEN_ONLINE, as soon as someone else in the chat is online. Answers the server's
    /// result as JSON ({ok, id} or a failure with its code).
    pub async fn schedule_text(&self, chat_id: String, body: String, reply_to: Option<String>, send_at: i64) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                const WHEN_ONLINE: i64 = 8_640_000_000_000_000;
                if chat_id.starts_with("bl_") {
                    return Err(fail("schedule.textOnly"));
                }
                let me = inner.copy.read().unwrap().me_id();
                let gone = inner.copy.read().unwrap().chat(&chat_id).map(|c| c.get("exited").map(sync::truthy).unwrap_or(false)).unwrap_or(true);
                if gone {
                    return Err(fail("chats.gone"));
                }
                let now = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_millis() as i64).unwrap_or(0);
                let message = json!({
                    "id": uuid(),
                    "chatId": chat_id,
                    "senderId": me,
                    "kind": "text",
                    "body": body,
                    "meta": {},
                    "replyToId": reply_to,
                    "forwarded": false,
                    "createdAt": if send_at == WHEN_ONLINE { now } else { send_at },
                    "ticks": "sending",
                    "starred": false,
                    "deleted": false,
                    "edited": false,
                    "reactions": {},
                });
                let wire = inner.seal_insert_as(&message, false, true).await.map_err(|code| fail(&code))?;
                let res = inner.api.call("scheduleMessage", json!([wire, send_at])).await.map_err(api_err)?;
                Ok(res.to_string())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// The words of a message this device sealed (a booked one, before it goes), or None when this device doesn't have them.
    pub fn sealed_words(&self, message_id: String) -> Option<String> {
        self.inner.e2e.plain_for(&message_id).and_then(|p| p.get("body").and_then(|b| b.as_str()).map(|b| b.to_string())).filter(|b| !b.is_empty())
    }

    /// Keeps the words typed in a chat and not sent yet, sealed to this person's own devices (lib/e2e/client.ts sealDraft), so the
    /// website and their other phones show the draft too. "" clears it.
    pub fn set_draft(&self, chat_id: String, text: String) {
        let inner = self.inner.clone();
        // The newest words win, however long an earlier draft takes to seal: one cleared by sending must not come back.
        let turn = {
            let mut turns = inner.draft_turns.lock().unwrap();
            let t = turns.entry(chat_id.clone()).or_insert(0);
            *t += 1;
            *t
        };
        self.rt.spawn(async move { inner.set_draft(&chat_id, &text, turn).await });
    }

    /// Starts on the card for the first link in words being written, so the message doesn't wait for it when it's sent.
    pub fn warm_link(&self, text: String) {
        let Some(url) = card_link(&text) else { return };
        let inner = self.inner.clone();
        self.rt.spawn(async move {
            let _ = inner.link_card(&url).await;
        });
    }

    /// Sends a photo (already sized and encoded by the app: WebP or JPEG). It is sealed here with a key of its own, which travels
    /// inside the message; the sealed file goes up before the message does. Shows at once. Returns the message's id.
    pub fn send_photo(&self, chat_id: String, bytes: Vec<u8>, mime: String, width: i32, height: i32, thumb: String, caption: String, reply_to: Option<String>) -> Result<String, EngineError> {
        let dir = format!("{}/outbox", self.inner.dir.trim_end_matches('/'));
        std::fs::create_dir_all(&dir).map_err(|_| fail("store"))?;
        let (media_id, file) = self.inner.seal_bytes(&dir, &bytes, &mime)?;
        let mut meta = json!({ "src": format!("/media/{media_id}"), "w": width, "h": height });
        if !thumb.is_empty() {
            meta["thumb"] = json!(thumb);
        }
        let id = self.inner.queue_message_with(&chat_id, "image", caption, meta, reply_to, vec![file])?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// Sends a photo for someone's home screen: a photo like any other in the chat, marked (sealed, `meta.home`) so the widget on
    /// their phone shows it if they have let this person's photos there. Returns the message's id.
    pub fn send_home_photo(&self, chat_id: String, bytes: Vec<u8>, mime: String, width: i32, height: i32, thumb: String, caption: String) -> Result<String, EngineError> {
        let dir = format!("{}/outbox", self.inner.dir.trim_end_matches('/'));
        std::fs::create_dir_all(&dir).map_err(|_| fail("store"))?;
        let (media_id, file) = self.inner.seal_bytes(&dir, &bytes, &mime)?;
        let mut meta = json!({ "src": format!("/media/{media_id}"), "w": width, "h": height, "home": true });
        if !thumb.is_empty() {
            meta["thumb"] = json!(thumb);
        }
        let id = self.inner.queue_message_with(&chat_id, "image", caption.trim().chars().take(80).collect(), meta, None, vec![file])?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// The photos sent for a home screen, to this person and by them, newest first. A locked chat's stay out of it, as do ones
    /// whose chat's timer has run out.
    pub fn home_photos(&self, limit: i64) -> Vec<MessageRow> {
        self.inner.rows_across(None, Across::Home, limit)
    }

    /// What the calendar is made of, from every chat (or one): events, and words that carry a plan's link. A locked chat's are
    /// only shown for that chat.
    pub fn dates_in(&self, chat_id: Option<String>) -> Vec<MessageRow> {
        self.inner.rows_across(chat_id.as_deref(), Across::Dates, 2000)
    }

    /// Sends several photos as one album (lib/types.ts: kind "album", meta.items in the clear for the server, the first four
    /// photos' tiny previews and the caption sealed), as the website does. Each photo is sealed with a key of its own; they go up
    /// before the message does. One photo goes as a photo. Shows at once. Returns the message's id.
    pub fn send_album(&self, chat_id: String, photos: Vec<crate::model::AlbumPhoto>, caption: String, reply_to: Option<String>) -> Result<String, EngineError> {
        if photos.is_empty() || photos.len() > 100 {
            return Err(fail("media.tooManyPhotos"));
        }
        if photos.len() == 1 {
            let p = photos.into_iter().next().unwrap();
            if !p.clip_path.is_empty() {
                let meta = json!({ "duration": p.duration, "w": p.width, "h": p.height, "thumb": p.thumb });
                return self.send_file(chat_id, "video".into(), p.clip_path, "video/mp4".into(), meta.to_string(), caption, reply_to, Some(p.bytes), p.mime);
            }
            return self.send_photo(chat_id, p.bytes, p.mime, p.width, p.height, p.thumb, caption, reply_to);
        }
        let dir = format!("{}/outbox", self.inner.dir.trim_end_matches('/'));
        std::fs::create_dir_all(&dir).map_err(|_| fail("store"))?;
        let mut items = Vec::new();
        let mut thumbs = Vec::new();
        let mut files = Vec::new();
        let mut clips = Vec::new();
        for (k, p) in photos.iter().enumerate() {
            let (media_id, file) = self.inner.seal_bytes(&dir, &p.bytes, &p.mime)?;
            items.push(json!({ "src": format!("/media/{media_id}"), "w": p.width, "h": p.height }));
            if k < 4 {
                thumbs.push(p.thumb.clone());
            }
            files.push(file);
            // A video goes as its still, in the clear like any photo, and its clip named inside the sealed part: an app from before
            // albums held videos shows the still.
            if !p.clip_path.is_empty() {
                let size = std::fs::metadata(&p.clip_path).map_err(|_| fail("media.lost"))?.len() as usize;
                if size == 0 {
                    return Err(fail("media.uploadEmpty"));
                }
                let (clip, file) = self.inner.seal_out(&dir, &p.clip_path, "video/mp4", size)?;
                clips.push(json!({ "i": k, "src": format!("/media/{clip}"), "duration": p.duration, "size": size }));
                files.push(file);
            }
        }
        let mut meta = json!({ "items": items });
        if !clips.is_empty() {
            meta["clips"] = json!(clips);
        }
        if thumbs.iter().all(|t| !t.is_empty()) {
            meta["thumbs"] = json!(thumbs);
        }
        if !caption.trim().is_empty() {
            meta["caption"] = json!(caption.trim());
        }
        let id = self.inner.queue_message_with(&chat_id, "album", String::new(), meta, reply_to, files)?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// Older messages of a chat from the server, a page at a time (as the chat is scrolled up). Returns whether more remain.
    pub async fn load_older(&self, chat_id: String) -> bool {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.load_older(&chat_id).await }).await.unwrap_or(false)
    }

    /// Something done to a whole chat on this person's side: "clear" (its messages go), "remove" (the chat goes from the list) or
    /// "report" (sent to Parley for review; a one-to-one chat's last messages go with it, as on the website).
    pub async fn chat_op(&self, chat_id: String, kind: String) -> Result<(), EngineError> {
        if !["clear", "remove", "report"].contains(&kind.as_str()) {
            return Err(fail("failed"));
        }
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let mut op = json!({ "type": kind, "chatId": chat_id });
                if kind == "report" {
                    op["at"] = json!(inner.server_now());
                }
                let res = inner.api.commit(&op, &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                if kind == "clear" || kind == "remove" {
                    let _ = inner.store.delete_chat_messages(&chat_id);
                    inner.notify(EngineEvent::MessagesChanged { chat_id: chat_id.clone() });
                }
                inner.sync().await;
                inner.notify(EngineEvent::ChatsChanged);
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Blocks someone (or unblocks them): they can't message or call this person, and each other's updates leave.
    pub async fn block(&self, user_id: String, value: bool) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let res = inner.api.commit(&json!({ "type": "block", "userId": user_id, "value": value }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                inner.notify(EngineEvent::ChatsChanged);
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Adds a chat to Favourites or takes it out (the person for a one-to-one chat, the chat for a group).
    pub async fn set_favorite(&self, chat_id: String, value: bool) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let target = {
                    let copy = inner.copy.read().unwrap();
                    let me = copy.me_id();
                    let chat = copy.chat(&chat_id).cloned().ok_or_else(|| fail("chats.gone"))?;
                    if s(&chat, "kind") == "direct" { strs(&chat, "memberIds").into_iter().find(|m| *m != me).unwrap_or(chat_id.clone()) } else { chat_id.clone() }
                };
                // Shown as it was set at once; put back if it didn't go through. (Waiting for the answer on a slow line, the switch went
                // back by itself and then over again.)
                let before = {
                    let mut copy = inner.copy.write().unwrap();
                    let was = copy.singles.get("favorites").cloned().unwrap_or(json!([]));
                    let mut list: Vec<Value> = was.as_array().cloned().unwrap_or_default().into_iter().filter(|x| x.as_str() != Some(target.as_str())).collect();
                    if value {
                        list.push(json!(target));
                    }
                    copy.singles.insert("favorites".into(), Value::Array(list));
                    was
                };
                inner.notify(EngineEvent::ChatsChanged);
                let res = inner.api.commit(&json!({ "type": "favorite", "userId": target, "value": value }), &inner.client_id).await.map_err(api_err);
                let failed = match &res {
                    Err(_) => true,
                    Ok(r) => failure_code(r).is_some(),
                };
                if failed {
                    inner.copy.write().unwrap().singles.insert("favorites".into(), before);
                    inner.notify(EngineEvent::ChatsChanged);
                }
                if let Some(code) = failure_code(&res?) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                inner.notify(EngineEvent::ChatsChanged);
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// The communities this person is in (lib/types.ts Community), with the chats of each they have.
    pub fn communities(&self) -> Vec<crate::model::CommunityRow> {
        let copy = self.inner.copy.read().unwrap();
        let list = copy.singles.get("communities").and_then(|c| c.as_array()).cloned().unwrap_or_default();
        list.iter()
            .filter(|c| b(c, "joined"))
            .map(|c| {
                let id = s(c, "id").to_string();
                let ann = s(c, "announcementChatId").to_string();
                // A sealed community's name is its announcements' name as this device opened it.
                let name = if c.get("nameCipher").is_some() || s(c, "name").is_empty() {
                    copy.names.get(&ann).cloned().unwrap_or_else(|| "Community".to_string())
                } else {
                    s(c, "name").to_string()
                };
                let mut chat_ids: Vec<String> = copy.chats.iter().filter(|ch| s(ch, "communityId") == id && s(ch, "id") != ann).map(|ch| s(ch, "id").to_string()).collect();
                if copy.chats.iter().any(|ch| s(ch, "id") == ann) {
                    chat_ids.insert(0, ann.clone());
                }
                crate::model::CommunityRow { name, description: s(c, "description").to_string(), hue: i(c, "hue") as i32, announcement_chat_id: ann, chat_ids, admin: b(c, "admin"), id }
            })
            .collect()
    }

    /// The people this person has blocked.
    pub fn blocked(&self) -> Vec<String> {
        let copy = self.inner.copy.read().unwrap();
        copy.singles.get("blocked").and_then(|b| b.as_array()).map(|a| a.iter().filter_map(|x| x.as_str().map(|s| s.to_string())).collect()).unwrap_or_default()
    }

    /// This person's disappearing-messages timer for a chat: "off", "24h", "7d" or "90d". New messages and the ones already
    /// there go once they are older than it (starred ones stay), on this person's side, as on the website.
    pub async fn set_chat_timer(&self, chat_id: String, timer: String) -> Result<(), EngineError> {
        if !["off", "24h", "7d", "90d"].contains(&timer.as_str()) {
            return Err(fail("settings.timerUnavailable"));
        }
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let res = inner.api.commit(&json!({ "type": "chat", "chatId": chat_id, "patch": { "disappearing": timer } }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                inner.notify(EngineEvent::MessagesChanged { chat_id });
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Pins, archives or mutes a chat (None leaves that as it is).
    pub fn set_chat(&self, chat_id: String, pinned: Option<bool>, archived: Option<bool>, muted: Option<bool>) {
        let mut patch = Map::new();
        if let Some(p) = pinned {
            patch.insert("pinned".into(), json!(p));
        }
        if let Some(a) = archived {
            patch.insert("archived".into(), json!(a));
        }
        if let Some(m) = muted {
            patch.insert("mutedUntil".into(), if m { json!("always") } else { json!(0) });
        }
        self.inner.queue_op(json!({ "type": "chat", "chatId": chat_id, "patch": Value::Object(patch) }), Value::Null);
    }

    /// One of the website's own changes, as act() sends it (lib/ops.ts), for those that carry nothing sealed: a chat's pin,
    /// mute, archive or unread mark, a shortcut, the Favourites order. Sent, then the copy is synced and the list redrawn.
    pub async fn act(&self, op: String) -> Result<(), EngineError> {
        let op: Value = serde_json::from_str(&op).map_err(|_| fail("failed"))?;
        let kind = s(&op, "type").to_string();
        match kind.as_str() {
            // Booked calls (calls.tsx, schedule.tsx) carry no sealed note from here: the server keeps them as they are.
            "shortcut" | "favorite" | "favorites" | "read" | "star" | "removeCall" | "clearCalls" | "schedule" | "reschedule" | "unschedule" | "remindCall" | "unremindCall" => {}
            // A chat's info (info.tsx): advanced chat privacy, join approval, a group's rules, a contact taken off or put back,
            // and a member's tag (sealed here first, member_tag_cipher).
            "chatPrivacy" | "joinApproval" | "groupPermissions" | "slowMode" | "removeContact" | "memberTag" | "chatTone" => {}
            // Updates (updates.tsx): someone's updates muted or not; a reaction to one (status-viewer.tsx react, the emoji in the
            // clear as the website sends it, "" taking it back); one of your own deleted.
            "muteUpdates" | "statusReact" | "removeStatus" => {}
            // Connect (meet-setup.tsx): the languages, interests, area and who can find you, as each is picked.
            "meet" => {}
            // A reminder taken off (reminders.tsx).
            "unremind" => {}
            "chat" => {
                // Only the list's own marks: what else a chat holds (its draft, timer, wallpaper) has exports of its own.
                let ok = op.get("patch").and_then(|p| p.as_object()).map(|p| p.keys().all(|k| ["pinned", "archived", "mutedUntil", "unread", "locked", "wallpaper", "bubble", "tone", "vibrate", "mediaDownload"].contains(&k.as_str()))).unwrap_or(false);
                if !ok {
                    return Err(fail("sync.notAllowed"));
                }
            }
            _ => return Err(fail("sync.notAllowed")),
        }
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let res = inner.api.commit(&op, &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                inner.notify(EngineEvent::ChatsChanged);
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// The person's folders, labels or broadcast lists ("folders", "labels", "broadcasts") with their names opened (lib/e2e/own.ts):
    /// sealed under the account's vault key, so the server keeps "" and a cipher. One this device can't open yet keeps "".
    pub async fn own_list(&self, key: String) -> String {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.own_list(&key).await.to_string() }).await.unwrap_or_else(|_| "[]".into())
    }

    /// The person's reminders (reminders.tsx), each opened with the account's vault key: [{id, at, content}], soonest first.
    /// One this device can't open yet has a null content.
    pub async fn reminders(&self) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let list = inner.copy.read().unwrap().singles.get("reminders").cloned().unwrap_or(json!([]));
                let vault = inner.account_key(false).await;
                let mut out = Vec::new();
                for r in list.as_array().cloned().unwrap_or_default() {
                    let content = vault.as_deref().and_then(|v| inner.own_open(v, s(&r, "cipher"))).unwrap_or(Value::Null);
                    out.push(json!({ "id": s(&r, "id"), "at": i(&r, "at"), "content": content }));
                }
                Value::Array(out).to_string()
            })
            .await
            .unwrap_or_else(|_| "[]".into())
    }

    /// Sets a reminder (reminders.tsx setReminder): its content sealed for this person's own devices, the time in the clear
    /// for the server to send the alert at. Setting one with the same id moves it.
    pub async fn set_reminder(&self, id: String, at: i64, content_json: String) -> Result<(), EngineError> {
        let content: Value = serde_json::from_str(&content_json).map_err(|_| fail("failed"))?;
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let vault = inner.account_key(true).await.ok_or_else(|| fail("chats.reminderLocked"))?;
                let cipher = secret::seal_with(&vault, &content).ok_or_else(|| fail("failed"))?;
                let res = inner.api.commit(&json!({ "type": "remind", "reminder": { "id": id, "at": at, "cipher": cipher } }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// A few of the website's own JSON routes, used as they are: Plus's status and its renewal (plus.tsx). Whitelisted.
    pub async fn route(&self, method: String, path: String, body_json: String) -> Result<String, EngineError> {
        const ALLOWED: &[(&str, &str)] = &[("GET", "/api/billing/status"), ("POST", "/api/billing/renewal")];
        if !ALLOWED.iter().any(|(m, p)| *m == method && *p == path) {
            return Err(fail("sync.notAllowed"));
        }
        let body: Value = serde_json::from_str(&body_json).unwrap_or(json!({}));
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                if method == "GET" {
                    let bytes = inner.api.get_bytes(&path).await.map_err(api_err)?;
                    return Ok(String::from_utf8_lossy(&bytes).to_string());
                }
                let res = inner.api.send_json(reqwest::Method::POST, &path, &body).await.map_err(api_err)?;
                Ok(res.to_string())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Something sealed for this person's own devices (a reminder's alert), opened; "null" when it can't be.
    pub async fn open_own(&self, cipher: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move { inner.account_key(false).await.and_then(|v| inner.own_open(&v, &cipher)).unwrap_or(Value::Null).to_string() })
            .await
            .unwrap_or_else(|_| "null".into())
    }

    /// Saves the person's folders or labels, each name sealed for their own devices before it goes (lib/e2e/own.ts sealName).
    /// Saves a broadcast list (broadcast.tsx): its name sealed for this person's own devices (lib/e2e/own.ts sealBroadcast), the
    /// people on it in the clear for the server to send to. `list_json` is {id, name, recipients}; the id is "bl_" and a random part.
    pub async fn set_broadcast(&self, list_json: String) -> Result<(), EngineError> {
        let list: Value = serde_json::from_str(&list_json).map_err(|_| fail("failed"))?;
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let vault = inner.account_key(true).await.ok_or_else(|| fail("own.locked"))?;
                let name: String = s(&list, "name").split_whitespace().collect::<Vec<_>>().join(" ");
                if name.is_empty() {
                    return Err(fail("broadcast.nameMissing"));
                }
                let cipher = inner.own_seal(&vault, &json!(name.chars().take(60).collect::<String>())).ok_or_else(|| fail("failed"))?;
                let now = inner.server_now();
                let sealed = json!({
                    "id": s(&list, "id"),
                    "name": "",
                    "nameCipher": cipher,
                    "recipients": list.get("recipients").cloned().unwrap_or(json!([])),
                    "createdAt": list.get("createdAt").and_then(|x| x.as_i64()).unwrap_or(now),
                    "lastAt": list.get("lastAt").and_then(|x| x.as_i64()).unwrap_or(now),
                });
                let res = inner.api.commit(&json!({ "type": "broadcastList", "list": sealed }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                inner.notify(EngineEvent::MeChanged);
                inner.notify(EngineEvent::ChatsChanged);
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Deletes a broadcast list (its thread goes with it; what reached each person stays in their chat).
    pub async fn remove_broadcast(&self, id: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let res = inner.api.commit(&json!({ "type": "removeBroadcast", "id": id }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                let _ = inner.store.delete_chat_messages(&id);
                inner.sync().await;
                inner.notify(EngineEvent::MeChanged);
                inner.notify(EngineEvent::ChatsChanged);
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Where a message sent to a broadcast list went (lib/groups.ts broadcastTicks, BroadcastInfoSheet): each person's own copy,
    /// as JSON [{userId, chatId, messageId, ticks, readAt, deliveredAt}]; a copy not on this device has ticks "".
    pub fn broadcast_copies(&self, message_id: String) -> String {
        let Some((raw, opened)) = self.inner.store.message(&message_id) else { return "[]".into() };
        let m = opened.unwrap_or(raw);
        let copies = m.pointer("/meta/copies").and_then(|c| c.as_array()).cloned().unwrap_or_default();
        let out: Vec<Value> = copies
            .iter()
            .map(|c| {
                let copy = self.inner.store.message(s(c, "messageId")).map(|(r, _)| r);
                let ticks = copy.as_ref().map(|x| s(x, "ticks").to_string()).unwrap_or_default();
                let at = |k: &str| copy.as_ref().and_then(|x| x.pointer(&format!("/ticksAt/{k}"))).and_then(|x| x.as_i64()).unwrap_or(0);
                json!({ "userId": s(c, "userId"), "chatId": s(c, "chatId"), "messageId": s(c, "messageId"), "ticks": ticks, "readAt": at("read"), "deliveredAt": at("delivered") })
            })
            .collect();
        Value::Array(out).to_string()
    }

    /// What this person keeps about the people they know (lib/contact-cards.ts): their own name for someone, a number, an email,
    /// an address, a note, by user id (JSON). Opened here from the sealed copy the account keeps (settings.contactsCipher); "{}"
    /// with none, or while this device doesn't hold the account's key yet.
    pub async fn contact_cards(&self) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let cipher = inner.copy.read().unwrap().singles.get("settings").map(|v| s(v, "contactsCipher").to_string()).unwrap_or_default();
                if cipher.is_empty() {
                    return "{}".to_string();
                }
                let Some(vault) = inner.account_key(false).await else { return "{}".to_string() };
                let Some(cards) = inner.own_open(&vault, &cipher).filter(|v| v.is_object()) else { return "{}".to_string() };
                // A photo chosen for someone is an encrypted file: its key is kept where files are opened from.
                for c in cards.as_object().into_iter().flat_map(|o| o.values()) {
                    let id = s(c, "photo").strip_prefix("/media/").unwrap_or_default();
                    if id.len() >= 8 && !s(c, "k").is_empty() && s(c, "t").starts_with("image/") {
                        let _ = inner.store.set("media", id, &json!({ "k": s(c, "k"), "t": s(c, "t") }));
                    }
                }
                cards.to_string()
            })
            .await
            .unwrap_or_else(|_| "{}".into())
    }

    /// A photo of the person's own for someone they know (Edit contact): encrypted here with a key of its own and uploaded, so the
    /// server keeps a file it can't open. JSON {photo, k, t} for the card, which is itself sealed for their own devices.
    pub async fn upload_contact_photo(&self, jpeg: Vec<u8>) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let (sealed, record) = crate::media::seal_file(&jpeg, "image/jpeg").ok_or("media.seal")?;
                let mid = crate::b64::random_id(16);
                let res = inner.api.put_media(&mid, sealed).await.map_err(net_code)?;
                if let Some(code) = failure_code(&res) {
                    return Err(code);
                }
                let _ = inner.store.set("media", &mid, &record);
                Ok(json!({ "photo": format!("/media/{mid}"), "k": s(&record, "k"), "t": "image/jpeg" }).to_string())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
            .map_err(|c: String| fail(&c))
    }

    /// Seals the person's contact cards for their own devices, for settings.contactsCipher ("" for none). Nothing about them ever
    /// leaves in the clear: with no account key here, it fails (own.locked) rather than send them.
    pub async fn seal_contact_cards(&self, cards: String) -> Result<String, EngineError> {
        let value: Value = serde_json::from_str(&cards).map_err(|_| fail("failed"))?;
        if !value.is_object() {
            return Err(fail("failed"));
        }
        if value.as_object().map(|o| o.is_empty()).unwrap_or(true) {
            return Ok(String::new());
        }
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let vault = inner.account_key(true).await.ok_or_else(|| fail("own.locked"))?;
                inner.own_seal(&vault, &value).ok_or_else(|| fail("failed"))
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    pub async fn set_own_list(&self, key: String, list: String) -> Result<(), EngineError> {
        if key != "folders" && key != "labels" {
            return Err(fail("sync.notAllowed"));
        }
        let list: Value = serde_json::from_str(&list).map_err(|_| fail("failed"))?;
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let vault = inner.account_key(true).await.ok_or_else(|| fail("own.locked"))?;
                let mut sealed = Vec::new();
                for item in list.as_array().cloned().unwrap_or_default() {
                    let mut item = item;
                    let name = s(&item, "name").trim().to_string();
                    let cipher = inner.own_seal(&vault, &json!(name)).ok_or_else(|| fail("failed"))?;
                    item["name"] = json!("");
                    item["nameCipher"] = json!(cipher);
                    sealed.push(item);
                }
                let op = if key == "folders" { json!({ "type": "folders", "folders": sealed }) } else { json!({ "type": "labels", "labels": sealed }) };
                let res = inner.api.commit(&op, &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                inner.notify(EngineEvent::ChatsChanged);
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Changes the words of one of this person's messages. The edit is sealed like the message was.
    pub fn edit_message(&self, message_id: String, body: String) {
        self.inner.edit(&message_id, &body);
    }

    /// Opens a view once photo or video, the one time: the server records the open (and tells the sender), serves the file
    /// once, and it is opened here in memory only. The key is forgotten afterwards. Fails with "media.viewOnceOpened" when it
    /// has been opened already (on any device).
    pub async fn open_view_once(&self, message_id: String) -> Result<Vec<u8>, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let res = inner.api.call("openViewOnceMessage", json!([message_id])).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                // View once words: read here before the open is recorded, and handed over as they are; the row says Opened from then on.
                let field = |k: &str| res.get(k).or_else(|| res.get("data").and_then(|d| d.get(k))).and_then(|x| x.as_str()).unwrap_or_default().to_string();
                if field("kind") == "text" {
                    let words = inner.store.message(&message_id).and_then(|(_, o)| o).map(|o| s(&o, "body").to_string()).unwrap_or_default();
                    let _ = inner.store.set("onceOpened", &message_id, &json!(true));
                    if let Some((raw, _)) = inner.store.message(&message_id) {
                        inner.notify(EngineEvent::MessagesChanged { chat_id: s(&raw, "chatId").to_string() });
                    }
                    inner.want_sync();
                    return Ok(words.into_bytes());
                }
                let src = res.get("src").and_then(|x| x.as_str()).or_else(|| res.get("data").and_then(|d| d.get("src")).and_then(|x| x.as_str())).unwrap_or_default().to_string();
                let Some(id) = src.strip_prefix("/media/").map(|x| x.to_string()) else { return Err(fail("media.viewOnceGone")) };
                let _ = inner.store.set("onceOpened", &message_id, &json!(true));
                let bytes = inner.api.get_bytes(&src).await.map_err(api_err)?;
                let record = inner.store.get("media", &id).ok_or_else(|| fail("media.badKey"))?;
                let plain = crate::media::open_file(&record, &bytes).ok_or_else(|| fail("media.badKey"))?;
                let _ = inner.store.delete("media", &id);
                if let Some((raw, _)) = inner.store.message(&message_id) {
                    inner.notify(EngineEvent::MessagesChanged { chat_id: s(&raw, "chatId").to_string() });
                }
                inner.want_sync();
                Ok(plain)
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Asks the sender of a view once message, opened here, to send it again. "" once asked, or why it couldn't be.
    pub async fn ask_view_once(&self, message_id: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                match inner.api.call("askViewOnceAgain", json!([message_id])).await {
                    Ok(res) => {
                        inner.want_sync();
                        failure_code(&res).unwrap_or_default()
                    }
                    Err(_) => "media.viewOnceFailed".to_string(),
                }
            })
            .await
            .unwrap_or_else(|_| "media.viewOnceFailed".into())
    }

    /// Sends a view once message of this person's once more, as a new message: its words, or its file opened here and sealed anew
    /// under a key of its own. "" once it is on its way, or why it isn't.
    pub async fn resend_view_once(&self, message_id: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let Some((_, Some(m))) = inner.store.message(&message_id) else { return "media.viewOnceGone".to_string() };
                let (chat, kind, old) = (s(&m, "chatId").to_string(), s(&m, "kind").to_string(), m.get("meta").cloned().unwrap_or(json!({})));
                let sent = if kind == "text" {
                    inner.queue_message_with(&chat, "text", s(&m, "body").to_string(), json!({ "viewOnce": true }), None, vec![])
                } else {
                    let src = s(&old, "src").to_string();
                    let record = src.strip_prefix("/media/").and_then(|id| inner.store.get("media", id));
                    let (Some(record), Ok(bytes)) = (record, inner.api.get_bytes(&src).await) else { return "media.photoNotLoaded".to_string() };
                    let Some(plain) = crate::media::open_file(&record, &bytes) else { return "media.photoNotLoaded".to_string() };
                    let Some((sealed, record)) = crate::media::seal_file(&plain, s(&record, "t")) else { return "media.uploadFailed".to_string() };
                    let media_id = crate::b64::random_id(16);
                    let dir = format!("{}/outbox", inner.dir.trim_end_matches('/'));
                    if std::fs::create_dir_all(&dir).is_err() || std::fs::write(format!("{dir}/{media_id}"), &sealed).is_err() || inner.store.set("media", &media_id, &record).is_err() {
                        return "media.uploadFailed".to_string();
                    }
                    let mut meta = json!({ "viewOnce": true, "src": format!("/media/{media_id}") });
                    for k in ["w", "h", "duration", "videoNote"] {
                        if let Some(v) = old.get(k) {
                            meta[k] = v.clone();
                        }
                    }
                    inner.queue_message_with(&chat, &kind, String::new(), meta, None, vec![json!({ "id": media_id })])
                };
                if sent.is_err() {
                    return "media.uploadFailed".to_string();
                }
                let going = inner.clone();
                tokio::spawn(async move { going.deliver_pending().await });
                // Said to everyone who asked: this one can't be asked for again.
                let _ = inner.api.call("viewOnceSentAgain", json!([message_id])).await;
                inner.want_sync();
                String::new()
            })
            .await
            .unwrap_or_else(|_| "media.uploadFailed".into())
    }

    /// Sends a file of any kind (a voice message, a video, a document): sealed here with a key of its own, put on the server, then
    /// the message. `meta_json` is the message's details (duration, wave, w, h, name, size...); its `src` is filled in here.
    pub fn send_media(&self, chat_id: String, kind: String, bytes: Vec<u8>, mime: String, meta_json: String, caption: String, reply_to: Option<String>) -> Result<String, EngineError> {
        let dir = format!("{}/outbox", self.inner.dir.trim_end_matches('/'));
        std::fs::create_dir_all(&dir).map_err(|_| fail("store"))?;
        let (media_id, file) = self.inner.seal_bytes(&dir, &bytes, &mime)?;
        let mut meta: Value = serde_json::from_str(&meta_json).unwrap_or(json!({}));
        if !meta.is_object() {
            meta = json!({});
        }
        meta["src"] = json!(format!("/media/{media_id}"));
        let id = self.inner.queue_message_with(&chat_id, &kind, caption, meta, reply_to, vec![file])?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// Shares an update: words on a colour (`bg`), or a photo or clip (`bytes`, with `mime`) and its caption in `meta_json`
    /// (caption, w, h, thumb, duration). Sealed here under a key of its own, which goes to everyone who may see it.
    /// A new plan (plan-sheet.tsx): sealed here with a key of its own that lives only in its link (after the "#", so no server
    /// ever sees it), kept by the server for a month after its last time, and its maker's own answer (going, every time works).
    /// `plan_json` is lib/plans.ts PlanBody. Answers {id, key, link}. Its look (what its link shows in other apps,
    /// lib/plans.ts planLookOf) goes beside it in the clear.
    pub async fn make_plan(&self, plan_json: String, name: String) -> Result<String, EngineError> {
        let plan: Value = serde_json::from_str(&plan_json).map_err(|_| fail("failed"))?;
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let key = crate::b64::url(&crate::util::random_bytes(32));
                let body = secret::seal_with(&key, &plan).ok_or_else(|| fail("failed"))?;
                let times = plan.get("times").and_then(|t| t.as_array()).cloned().unwrap_or_default();
                if times.is_empty() {
                    return Err(fail("failed"));
                }
                let last = times.iter().map(|t| t.get("end").and_then(|e| e.as_i64()).unwrap_or(i(t, "start") + 3_600_000)).max().unwrap_or(0);
                let res = inner.api.send_json(reqwest::Method::POST, "/api/plans", &json!({ "body": body, "expiresAt": last + plan_keep(&plan), "look": plan_look(&plan), "approve": b(&plan, "approve") })).await.map_err(api_err)?;
                let id = s(&res, "id").to_string();
                if id.is_empty() {
                    return Err(fail(res.get("error").and_then(|e| e.as_str()).unwrap_or("failed")));
                }
                let answer = json!({ "name": name, "choice": "yes", "can": (0..times.len()).collect::<Vec<_>>(), "bring": [] });
                if let Some(sealed) = secret::seal_with(&key, &answer) {
                    let _ = inner.api.send_json(reqwest::Method::POST, &format!("/api/plans/{id}/answer"), &json!({ "sealed": sealed })).await;
                }
                let link = format!("{}/plan/{id}#k={key}", inner.api.origin());
                Ok(json!({ "id": id, "key": key, "link": link }).to_string())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// A plan as its card in a chat shows it (plan-card.tsx): opened with the key from its link. JSON {plan, cancelled, going},
    /// "gone" when the server has no such plan, "badKey" when the key doesn't open it, "" when it couldn't be asked.
    pub async fn open_plan(&self, id: String, key: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                if !id.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-') || id.len() != 22 {
                    return "gone".to_string();
                }
                let bytes = match inner.api.get_bytes(&format!("/api/plans/{id}")).await {
                    Ok(b) => b,
                    Err(ApiError::Status(404)) => return "gone".into(),
                    Err(_) => return String::new(),
                };
                let Ok(wire) = serde_json::from_slice::<Value>(&bytes) else { return String::new() };
                let Some(plan) = secret::open_with(&key, s(&wire, "body")) else { return "badKey".into() };
                let mut going = 0i64;
                for a in wire.get("answers").and_then(|x| x.as_array()).cloned().unwrap_or_default() {
                    if let Some(answer) = secret::open_with(&key, s(&a, "sealed")) {
                        if s(&answer, "choice") == "yes" {
                            going += 1 + answer.get("plus").and_then(|p| p.as_i64()).unwrap_or(0).clamp(0, 50);
                        }
                    }
                }
                json!({ "plan": plan, "cancelled": b(&wire, "cancelled"), "going": going }).to_string()
            })
            .await
            .unwrap_or_default()
    }

    /// The whole plan as its page shows it (plan-view.tsx): the plan, everyone's answers opened with its key, who made it, who
    /// this account is, and whether it was called off. JSON {plan, people:[{who, at, answer}], creator, me, cancelled, version},
    /// "gone", "badKey", or "" when it couldn't be asked.
    pub async fn plan_page(&self, id: String, key: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                if !id.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-') || id.len() != 22 {
                    return "gone".to_string();
                }
                let bytes = match inner.api.get_bytes(&format!("/api/plans/{id}")).await {
                    Ok(b) => b,
                    Err(ApiError::Status(404)) => return "gone".into(),
                    Err(_) => return String::new(),
                };
                let Ok(wire) = serde_json::from_slice::<Value>(&bytes) else { return String::new() };
                let Some(plan) = secret::open_with(&key, s(&wire, "body")) else { return "badKey".into() };
                let mut people = Vec::new();
                for a in wire.get("answers").and_then(|x| x.as_array()).cloned().unwrap_or_default() {
                    if let Some(answer) = secret::open_with(&key, s(&a, "sealed")) {
                        people.push(json!({ "who": s(&a, "who"), "at": a.get("at").cloned().unwrap_or(json!(0)), "answer": answer, "waiting": b(&a, "waiting") }));
                    }
                }
                // Each photo stands at when it was taken, where its sealed note says so (lib/plans.ts photoTime).
                let mut album = wire.get("photos").cloned().unwrap_or(json!([]));
                for p in album.as_array_mut().into_iter().flatten() {
                    let added = p.get("at").and_then(|x| x.as_i64()).unwrap_or(0);
                    let taken = p.get("meta").and_then(|m| m.as_str()).and_then(|m| secret::open_with(&key, m)).and_then(|m| m.get("t").and_then(|t| t.as_f64())).unwrap_or(0.0) as i64;
                    if taken > added - 60 * 86_400_000 && taken < added + 3_600_000 {
                        p["at"] = json!(taken.min(added));
                    }
                }
                // Gifts (lib/plan-gifts.ts): all of them for its maker, and only their own for anyone else, as the server sends them.
                let mut gifts = Vec::new();
                for g in wire.get("gifts").and_then(|x| x.as_array()).cloned().unwrap_or_default() {
                    if let Some(gift) = secret::open_with(&key, s(&g, "sealed")) {
                        let reply = g.get("reply").and_then(|r| r.as_str()).and_then(|r| secret::open_with(&key, r)).unwrap_or(json!({}));
                        gifts.push(json!({ "id": s(&g, "id"), "who": s(&g, "who"), "at": g.get("at").cloned().unwrap_or(json!(0)), "gift": gift, "reply": reply }));
                    }
                }
                json!({
                    "plan": plan,
                    "people": people,
                    "gifts": gifts,
                    // Its maker lets each guest in (someone's answer is "waiting" until then).
                    "approve": b(&wire, "approve"),
                    "creator": wire.get("creator").cloned().unwrap_or(json!({})),
                    // Its photos (each {id, who, at}): the album, and the plan's own pictures among them.
                    "photos": album,
                    "me": wire.get("me").cloned().unwrap_or(Value::Null),
                    "cancelled": b(&wire, "cancelled"),
                    "version": wire.get("version").cloned().unwrap_or(json!(0)),
                })
                .to_string()
            })
            .await
            .unwrap_or_default()
    }

    /// An envelope sent from a plan (plan-api.ts giveGift): the gift (lib/plan-gifts.ts Gift) sealed with the plan's key, with a line for
    /// its maker's alert when `note_title` is given. JSON {ok:true} or {code}.
    pub async fn plan_gift(&self, id: String, key: String, gift_json: String, note_title: String, note_body: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let sealed = serde_json::from_str::<Value>(&gift_json).ok().and_then(|g| secret::seal_with(&key, &g));
                let Some(sealed) = sealed else { return json!({ "code": "failed" }).to_string() };
                let mut req = json!({ "sealed": sealed });
                if !note_title.is_empty() {
                    let note = json!({ "title": note_title.chars().take(120).collect::<String>(), "body": note_body.chars().take(400).collect::<String>() });
                    if let Some(n) = secret::seal_with(&key, &note) {
                        req["note"] = json!(n);
                    }
                }
                plan_out(inner.api.send_json(reqwest::Method::POST, &format!("/api/plans/{id}/gifts"), &req).await)
            })
            .await
            .unwrap_or_default()
    }

    /// What a plan's maker does with an envelope (plan-api.ts replyGift): opened, received, a note back; or, with an empty `reply_json`,
    /// the envelope taken out (removeGift: by its maker, or whoever gave it). JSON {ok:true} or {code}.
    pub async fn plan_gift_reply(&self, id: String, key: String, gift: String, reply_json: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let path = format!("/api/plans/{id}/gifts");
                if reply_json.is_empty() {
                    return plan_out(inner.api.send_json(reqwest::Method::DELETE, &path, &json!({ "gift": gift })).await);
                }
                let sealed = serde_json::from_str::<Value>(&reply_json).ok().and_then(|r| secret::seal_with(&key, &r));
                let Some(sealed) = sealed else { return json!({ "code": "failed" }).to_string() };
                plan_out(inner.api.send_json(reqwest::Method::PATCH, &path, &json!({ "gift": gift, "reply": sealed })).await)
            })
            .await
            .unwrap_or_default()
    }

    /// This account's answer to a plan (plan-api.ts sendAnswer), sealed with its key; "" takes it back. JSON {ok:true} or {code}.
    pub async fn plan_answer(&self, id: String, key: String, answer_json: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let sealed = if answer_json.trim().is_empty() {
                    Value::Null
                } else {
                    let Ok(answer) = serde_json::from_str::<Value>(&answer_json) else { return json!({ "code": "failed" }).to_string() };
                    match secret::seal_with(&key, &answer) {
                        Some(x) => json!(x),
                        None => return json!({ "code": "failed" }).to_string(),
                    }
                };
                plan_out(inner.api.send_json(reqwest::Method::POST, &format!("/api/plans/{id}/answer"), &json!({ "sealed": sealed })).await)
            })
            .await
            .unwrap_or_default()
    }

    /// What a plan's maker says to someone's answer (plan-api.ts letIn, dropAnswer): lets them in, or takes the answer out. JSON
    /// {ok:true} or {code}.
    pub async fn plan_guest(&self, id: String, who: String, let_in: bool) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let how = if let_in { reqwest::Method::PATCH } else { reqwest::Method::DELETE };
                plan_out(inner.api.send_json(how, &format!("/api/plans/{id}/answer"), &json!({ "who": who })).await)
            })
            .await
            .unwrap_or_default()
    }

    /// Whether this account's phones are told when a plan changes (plan-news.tsx PlanWatch, for the app). JSON {ok:true} or {code}.
    pub async fn plan_watch(&self, id: String, on: bool) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let how = if on { reqwest::Method::POST } else { reqwest::Method::DELETE };
                plan_out(inner.api.send_json(how, &format!("/api/plans/{id}/watch"), &json!({ "phone": true })).await)
            })
            .await
            .unwrap_or_default()
    }

    /// What a plan's maker's app sealed about a change (an alert's planNote), opened with the plan's key: JSON {title, body}, or "".
    pub fn plan_note(&self, key: String, sealed: String) -> String {
        secret::open_with(&key, &sealed).map(|v| v.to_string()).unwrap_or_default()
    }

    /// Its maker's change to a plan (plan-api.ts changePlan): the plan (lib/plans.ts PlanBody) sealed again, kept a month past
    /// its last time, and, with `note_title`, a line told to everyone who asked to hear. JSON {ok:true} or {code}.
    pub async fn plan_change(&self, id: String, key: String, plan_json: String, note_title: String, note_body: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let Ok(plan) = serde_json::from_str::<Value>(&plan_json) else { return json!({ "code": "failed" }).to_string() };
                let Some(body) = secret::seal_with(&key, &plan) else { return json!({ "code": "failed" }).to_string() };
                let times = plan.get("times").and_then(|t| t.as_array()).cloned().unwrap_or_default();
                let last = times.iter().map(|t| t.get("end").and_then(|e| e.as_i64()).unwrap_or(i(t, "start") + 3_600_000)).max().unwrap_or(0);
                let mut req = json!({ "body": body, "expiresAt": last + plan_keep(&plan), "look": plan_look(&plan), "approve": b(&plan, "approve") });
                if !note_title.is_empty() {
                    let note = json!({ "title": note_title.chars().take(120).collect::<String>(), "body": note_body.chars().take(400).collect::<String>() });
                    if let Some(sealed) = secret::seal_with(&key, &note) {
                        req["note"] = json!(sealed);
                    }
                }
                plan_out(inner.api.send_json(reqwest::Method::PUT, &format!("/api/plans/{id}"), &req).await)
            })
            .await
            .unwrap_or_default()
    }

    /// A photo added to a plan (plan-photos.tsx addPhoto): the photo and its small copy (JPEGs made on the phone) each sealed
    /// with the plan's key, sent as one with the small copy's length first. Its maker's own photo is how a plan gets a
    /// background of its own (PlanBody.photo). JSON {id} or {code}.
    pub async fn plan_photo_add(&self, id: String, key: String, photo: Vec<u8>, thumb: Vec<u8>) -> String {
        self.plan_photo_put(id, key, photo, thumb, Vec::new(), 0).await
    }

    /// One of the day's photos: as plan_photo_add, with a middling copy (empty: none) for finding faces in, between the other two,
    /// and when it was taken (0: not known), sealed too.
    pub async fn plan_photo_put(&self, id: String, key: String, photo: Vec<u8>, thumb: Vec<u8>, middle: Vec<u8>, taken: i64) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let (Some(small), Some(full)) = (secret::seal_bytes_with(&key, &thumb), secret::seal_bytes_with(&key, &photo)) else {
                    return json!({ "code": "failed" }).to_string();
                };
                let n = small.len();
                let mut body = small;
                let mut extra = vec![("X-Thumb-Bytes", n.to_string())];
                if !middle.is_empty() {
                    let Some(mid) = secret::seal_bytes_with(&key, &middle) else { return json!({ "code": "failed" }).to_string() };
                    extra.push(("X-Middle-Bytes", mid.len().to_string()));
                    body.extend_from_slice(&mid);
                }
                if taken > 0 {
                    if let Some(meta) = secret::seal_with(&key, &json!({ "t": taken })) {
                        extra.push(("X-Photo-Meta", meta));
                    }
                }
                body.extend_from_slice(&full);
                match inner.api.post_bytes_with(&format!("/api/plans/{id}/photos"), body, &extra).await {
                    Ok(v) if v.get("id").and_then(|x| x.as_str()).is_some() => json!({ "id": s(&v, "id") }).to_string(),
                    Ok(v) => json!({ "code": v.get("error").and_then(|e| e.as_str()).unwrap_or("failed") }).to_string(),
                    Err(_) => json!({ "code": "network" }).to_string(),
                }
            })
            .await
            .unwrap_or_default()
    }

    /// The picture its maker chose for a plan's link in other apps (a JPEG, not sealed: it is there for whoever is sent the link).
    /// JSON {at} (when it was put there, which the plan then says: PlanBody.card.pic) or {code}.
    pub async fn plan_card_put(&self, id: String, jpeg: Vec<u8>) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                match inner.api.put_bytes(&format!("/api/plans/{id}/card"), jpeg).await {
                    Ok(v) if v.get("at").and_then(|x| x.as_i64()).is_some() => json!({ "at": v["at"] }).to_string(),
                    Ok(v) => json!({ "code": v.get("error").and_then(|e| e.as_str()).unwrap_or("failed") }).to_string(),
                    Err(_) => json!({ "code": "network" }).to_string(),
                }
            })
            .await
            .unwrap_or_default()
    }

    /// A plan's link picture as it would be (app/api/plans/card), drawn by the server as it draws the real one: a JPEG, empty when it
    /// can't be had. `picture`: one of its maker's own not yet saved; `id`: the plan whose saved one to use (empty for a new plan).
    pub async fn plan_card_draw(&self, plan_json: String, picture: Vec<u8>, id: String) -> Vec<u8> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let Ok(plan) = serde_json::from_str::<Value>(&plan_json) else { return Vec::new() };
                let mut body = json!({ "look": plan_look(&plan) });
                if !picture.is_empty() {
                    use base64::Engine as _;
                    body["picture"] = json!(base64::engine::general_purpose::STANDARD.encode(&picture));
                }
                if !id.is_empty() {
                    body["plan"] = json!(id);
                }
                inner.api.json_for_bytes("/api/plans/card", &body).await.unwrap_or_default()
            })
            .await
            .unwrap_or_default()
    }

    /// A plan's photo taken off by whoever added it, or by its maker (a background photo given up). JSON {ok:true} or {code}.
    pub async fn plan_photo_remove(&self, id: String, photo_id: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move { plan_out(inner.api.send_json(reqwest::Method::DELETE, &format!("/api/plans/{id}/photos/{photo_id}"), &json!({})).await) })
            .await
            .unwrap_or_default()
    }

    /// A plan's photo opened with its key (`small`: the grid's copy); empty when it can't be had.
    pub async fn plan_photo(&self, id: String, key: String, photo_id: String, small: bool) -> Vec<u8> {
        self.plan_photo_sized(id, key, photo_id, if small { "?small" } else { "" }).await
    }

    /// A plan's photo in the size faces are looked for in.
    pub async fn plan_photo_middle(&self, id: String, key: String, photo_id: String) -> Vec<u8> {
        self.plan_photo_sized(id, key, photo_id, "?middle").await
    }

    /// Fetches what one of the website's own files holds, whole (the face networks); empty when it can't be had.
    pub async fn site_file(&self, path: String) -> Vec<u8> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.api.get_bytes(&path).await.unwrap_or_default() }).await.unwrap_or_default()
    }
}

impl Engine {
    async fn plan_photo_sized(&self, id: String, key: String, photo_id: String, size: &'static str) -> Vec<u8> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                if !photo_id.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-') || photo_id.len() != 16 {
                    return Vec::new();
                }
                let path = format!("/api/plans/{id}/photos/{photo_id}{size}");
                match inner.api.get_bytes(&path).await {
                    Ok(b) => secret::open_bytes_with(&key, &b).unwrap_or_default(),
                    Err(_) => Vec::new(),
                }
            })
            .await
            .unwrap_or_default()
    }

}

#[uniffi::export]
impl Engine {
    /// Its maker calls a plan off (plan-api.ts callOffPlan), telling everyone who asked to hear. JSON {ok:true} or {code}.
    pub async fn plan_call_off(&self, id: String, key: String, note_title: String, note_body: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let note = json!({ "title": note_title.chars().take(120).collect::<String>(), "body": note_body.chars().take(400).collect::<String>() });
                let req = match secret::seal_with(&key, &note) {
                    Some(sealed) => json!({ "note": sealed }),
                    None => json!({}),
                };
                plan_out(inner.api.send_json(reqwest::Method::DELETE, &format!("/api/plans/{id}"), &req).await)
            })
            .await
            .unwrap_or_default()
    }

    /// A group's board (board-live.ts): its key opened with the group's, and everything on it opened with that key. JSON
    /// {id, key, open, link, meta, version, members, items:[{id, by, at, edited, pinned, item, state}]}; {"none":true} while the
    /// group has no board; "locked" when this device hasn't the group's key; "" when it couldn't be asked.
    pub async fn board_open(&self, chat_id: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let bytes = match inner.api.get_bytes(&format!("/api/boards/chat/{chat_id}")).await {
                    Ok(b) => b,
                    Err(_) => return String::new(),
                };
                let Ok(res) = serde_json::from_slice::<Value>(&bytes) else { return String::new() };
                let board = res.get("board").cloned().unwrap_or(Value::Null);
                if board.is_null() {
                    return json!({ "none": true }).to_string();
                }
                match inner.board_key(&chat_id, s(&board, "keyCipher")) {
                    Some(key) => inner.board_view(&board, &key).to_string(),
                    None => "locked".into(),
                }
            })
            .await
            .unwrap_or_default()
    }

    /// The group's board made (board-live.ts ensureBoard): a new key, sealed under the group's. Two made at once keep the
    /// first, whose key comes back to use. The same JSON as board_open, or {code}.
    pub async fn board_make(&self, chat_id: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let Some(group_key) = inner.group_key(&chat_id) else { return json!({ "code": "e2e.badKeys" }).to_string() };
                let key = crate::b64::url(&crate::util::random_bytes(32));
                let Some(key_cipher) = secret::seal_with(&group_key, &json!(key)) else { return json!({ "code": "failed" }).to_string() };
                let res = match inner.api.send_json(reqwest::Method::POST, &format!("/api/boards/chat/{chat_id}"), &json!({ "keyCipher": key_cipher })).await {
                    Ok(v) => v,
                    Err(ApiError::Network) => return json!({ "code": "network" }).to_string(),
                    Err(_) => return json!({ "code": "failed" }).to_string(),
                };
                if let Some(code) = res.get("error").and_then(|e| e.as_str()) {
                    return json!({ "code": code }).to_string();
                }
                let board = res.get("board").cloned().unwrap_or(Value::Null);
                match inner.board_key(&chat_id, s(&board, "keyCipher")) {
                    Some(key) => inner.board_view(&board, &key).to_string(),
                    None => json!({ "code": "e2e.badKeys" }).to_string(),
                }
            })
            .await
            .unwrap_or_default()
    }

    /// Something added to a board (board-live.ts addToBoard), sealed with its key. `item_json` is lib/boards.ts BoardItem.
    /// JSON {ok:true, id} or {code}.
    pub async fn board_add(&self, chat_id: String, key: String, item_json: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let Ok(item) = serde_json::from_str::<Value>(&item_json) else { return json!({ "code": "failed" }).to_string() };
                let Some(body) = secret::seal_with(&key, &item) else { return json!({ "code": "failed" }).to_string() };
                plan_out(inner.api.send_json(reqwest::Method::POST, &format!("/api/boards/chat/{chat_id}/items"), &json!({ "body": body })).await)
            })
            .await
            .unwrap_or_default()
    }

    /// A change to one thing on a board: its words (`item_json`, whoever added it or an admin), the ticks on a list
    /// (`state_json`, anyone in the group), or pinning it (`pinned`: 1 pins, 0 unpins, -1 leaves it). Empty strings leave those
    /// parts as they are. JSON {ok:true} or {code}.
    pub async fn board_change(&self, chat_id: String, key: String, item_id: String, item_json: String, state_json: String, pinned: i32) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let mut req = json!({});
                if !item_json.trim().is_empty() {
                    let Ok(item) = serde_json::from_str::<Value>(&item_json) else { return json!({ "code": "failed" }).to_string() };
                    let Some(body) = secret::seal_with(&key, &item) else { return json!({ "code": "failed" }).to_string() };
                    req["body"] = json!(body);
                }
                if !state_json.trim().is_empty() {
                    let Ok(state) = serde_json::from_str::<Value>(&state_json) else { return json!({ "code": "failed" }).to_string() };
                    let Some(sealed) = secret::seal_with(&key, &state) else { return json!({ "code": "failed" }).to_string() };
                    req["state"] = json!(sealed);
                }
                if pinned >= 0 {
                    req["pinned"] = json!(pinned == 1);
                }
                plan_out(inner.api.send_json(reqwest::Method::PUT, &format!("/api/boards/chat/{chat_id}/items/{item_id}"), &req).await)
            })
            .await
            .unwrap_or_default()
    }

    /// What this person has now seen of a board (board-live.ts seenOnBoard): the things pinned to it and its Start here.
    pub async fn board_seen(&self, chat_id: String, ids: Vec<String>) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move { plan_out(inner.api.send_json(reqwest::Method::PATCH, &format!("/api/boards/chat/{chat_id}"), &json!({ "seen": ids })).await) })
            .await
            .unwrap_or_default()
    }

    /// The thing on a board a new member is pointed to first (board-live.ts startBoardAt), or none (""). JSON {ok:true} or {code}.
    pub async fn board_start(&self, chat_id: String, item_id: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let start = if item_id.is_empty() { Value::Null } else { json!(item_id) };
                plan_out(inner.api.send_json(reqwest::Method::PUT, &format!("/api/boards/chat/{chat_id}"), &json!({ "start": start })).await)
            })
            .await
            .unwrap_or_default()
    }

    /// Something taken off a board (whoever added it, or an admin). JSON {ok:true} or {code}.
    pub async fn board_remove(&self, chat_id: String, item_id: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move { plan_out(inner.api.send_json(reqwest::Method::DELETE, &format!("/api/boards/chat/{chat_id}/items/{item_id}"), &json!({})).await) })
            .await
            .unwrap_or_default()
    }

    /// On a device that has just signed in: the offer to bring the earlier messages here, while it waits for an answer. JSON
    /// {from} (the other device's name, "" when it has none), or "" when there is none.
    pub fn earlier_offer(&self) -> String {
        self.inner.earlier_offer.lock().unwrap().as_ref().map(|from| json!({ "from": from }).to_string()).unwrap_or_default()
    }

    /// The offer answered or put away: it doesn't come back.
    pub fn close_earlier_offer(&self) {
        *self.inner.earlier_offer.lock().unwrap() = None;
    }

    /// Asks the account's other devices to share their earlier messages with this one (lib/e2e/history.ts askForEarlier); with
    /// `again`, afresh. JSON {requested, id, from} or {code}.
    /// `since`: how far back to bring them (ms since 1970); 0 for everything.
    pub async fn earlier_ask(&self, again: bool, since: i64, chats: Vec<String>) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                *inner.earlier_offer.lock().unwrap() = None;
                match inner.api.call("requestHistory", json!([again, since, chats])).await {
                    Ok(v) => match failure_code(&v) {
                        Some(code) => json!({ "code": code }).to_string(),
                        None => json!({ "requested": v.get("requested").cloned().unwrap_or(json!(false)), "id": v.get("id").cloned().unwrap_or(Value::Null), "from": v.get("from").cloned().unwrap_or(json!("")) }).to_string(),
                    },
                    Err(e) => json!({ "code": net_code(e) }).to_string(),
                }
            })
            .await
            .unwrap_or_default()
    }

    /// Shares what this device can read with the device of this account that asked (`requester`), once the person approved it
    /// here (lib/e2e/history.ts shareEarlier): the texts in batches of at most 200 messages and 512 KB, the groups' keys with the
    /// first, each sealed to that device alone. "" when every batch went, or the refusal's code.
    pub async fn earlier_share(&self, request_id: String, requester: String) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let me = inner.copy.read().unwrap().me_id();
                // How far back the device that asked wants them (0 for everything), and the chats it picked (none for all of them).
                let scope = match inner.api.call("historyRequestScope", json!([request_id])).await {
                    Ok(v) => v,
                    Err(e) => return net_code(e),
                };
                let since = scope.get("since").and_then(|v| v.as_i64()).unwrap_or(0);
                let only: std::collections::HashSet<String> = scope.get("chats").and_then(|c| c.as_array()).map(|a| a.iter().filter_map(|x| x.as_str().map(String::from)).collect()).unwrap_or_default();
                let mut items: Vec<(i64, Value)> = Vec::new();
                let mut keys: Vec<Value> = Vec::new();
                let mut after: Option<String> = None;
                loop {
                    let page = inner.e2e.plain_page(after.as_deref(), 500);
                    if page.is_empty() {
                        break;
                    }
                    after = page.last().map(|(k, _)| k.clone());
                    for (id, p) in page {
                        if let Some(chat) = id.strip_prefix("group:") {
                            if let Some(key) = p.get("meta").and_then(|m| m.get("key")).and_then(|k| k.as_str()) {
                                keys.push(json!({ "chatId": chat, "key": key }));
                            }
                            continue;
                        }
                        if id.is_empty() || id.len() > 100 || !p.get("body").map(|b| b.is_string()).unwrap_or(false) {
                            continue;
                        }
                        let row = inner.store.message(&id).map(|(row, _)| row);
                        let at = row.as_ref().and_then(|r| r.get("createdAt")).and_then(|x| x.as_i64()).unwrap_or(0);
                        if at < since {
                            continue;
                        }
                        if !only.is_empty() && !row.as_ref().and_then(|r| r.get("chatId")).and_then(|c| c.as_str()).map(|c| only.contains(c)).unwrap_or(false) {
                            continue;
                        }
                        let mut payload = json!({ "v": crate::e2e::ENVELOPE_VERSION, "body": p.get("body").cloned().unwrap_or(json!("")), "meta": p.get("meta").cloned().filter(|m| m.is_object()).unwrap_or(json!({})) });
                        if let Some(media) = p.get("media").filter(|m| m.is_object()) {
                            payload["media"] = media.clone();
                        }
                        items.push((at, json!({ "id": id, "p": payload })));
                    }
                }
                // Newest first, so the chats at the top of the new device's list fill in before old ones do.
                items.sort_by(|a, b| b.0.cmp(&a.0));
                // Batches of at most 200 messages and 512 KB of text; always at least one, so the device that asked learns the
                // share is over.
                let mut batches: Vec<Vec<Value>> = vec![Vec::new()];
                let mut bytes = 0usize;
                for (_, item) in items {
                    let size = item.to_string().len();
                    let full = batches.last().map(|b| !b.is_empty() && (b.len() >= 200 || bytes + size > 512 * 1024)).unwrap_or(false);
                    if full {
                        batches.push(Vec::new());
                        bytes = 0;
                    }
                    batches.last_mut().unwrap().push(item);
                    bytes += size;
                }
                let last = batches.len() - 1;
                for (seq, messages) in batches.into_iter().enumerate() {
                    let mut batch = json!({ "v": crate::e2e::ENVELOPE_VERSION, "messages": messages });
                    if seq == 0 && !keys.is_empty() {
                        batch["keys"] = json!(keys);
                    }
                    let cipher = match inner.e2e.seal_history(&batch.to_string(), &me, &requester).await {
                        Ok(c) => c,
                        Err(e) => return e.code,
                    };
                    match inner.api.call("sendHistoryBatch", json!([request_id, cipher, seq, seq == last, last + 1])).await {
                        Ok(v) => {
                            if let Some(code) = failure_code(&v) {
                                return code;
                            }
                        }
                        Err(e) => return net_code(e),
                    }
                }
                String::new()
            })
            .await
            .unwrap_or_else(|_| "e2e.historyFailed".to_string())
    }

    /// The board itself (board-live.ts setBoardFace): its face as its link shows it (`meta_json`, lib/boards.ts BoardMeta, sealed
    /// with its key; empty leaves it), whether anyone with the link can see it (`open`: 1, 0, or -1 to leave it), and a new link
    /// (`reset`). JSON {ok:true, id, open} or {code}.
    pub async fn board_face(&self, chat_id: String, key: String, meta_json: String, open: i32, reset: bool) -> String {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let mut req = json!({});
                if !meta_json.trim().is_empty() {
                    let Ok(meta) = serde_json::from_str::<Value>(&meta_json) else { return json!({ "code": "failed" }).to_string() };
                    let Some(sealed) = secret::seal_with(&key, &meta) else { return json!({ "code": "failed" }).to_string() };
                    req["meta"] = json!(sealed);
                }
                if open >= 0 {
                    req["open"] = json!(open == 1);
                }
                if reset {
                    req["reset"] = json!(true);
                }
                plan_out(inner.api.send_json(reqwest::Method::PUT, &format!("/api/boards/chat/{chat_id}"), &req).await)
            })
            .await
            .unwrap_or_default()
    }

    /// A poll sticker's own key pair (status-stickers.tsx newPollKeys): JSON {pub, priv}. The private half goes in the update's
    /// meta as "pollKey", which post_status sends only to this person's own devices.
    pub fn new_poll_keys(&self) -> String {
        let (public, private) = crate::poll::new_keys();
        json!({ "pub": public, "priv": private }).to_string()
    }

    /// A vote on someone's poll sticker (status-viewer.tsx vote): sealed to the poll for its poster, and under the update's key for
    /// this person's other devices. The pick shows here at once.
    pub async fn status_vote(&self, status_id: String, choice: u32) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let (st, me) = {
                    let c = inner.copy.read().unwrap();
                    (c.statuses.iter().find(|x| s(x, "id") == status_id).cloned(), c.me_id())
                };
                let st = st.ok_or_else(|| fail("status.gone"))?;
                let payload = inner.e2e.open_envelope(&status_id, s(&st, "userId"), s(&st, "envelope"), false).await.ok_or_else(|| fail("thread.waiting"))?;
                let key = payload.pointer("/meta/key").and_then(|k| k.as_str()).ok_or_else(|| fail("thread.waiting"))?.to_string();
                let content = secret::open_with(&key, s(&st, "cipher")).ok_or_else(|| fail("thread.waiting"))?;
                let public = content.pointer("/meta/sticker/pub").and_then(|p| p.as_str()).ok_or_else(|| fail("failed"))?.to_string();
                let cipher = crate::poll::seal_vote(&public, &status_id, &me, choice).ok_or_else(|| fail("failed"))?;
                let own = crate::poll::seal_own(&key, choice).ok_or_else(|| fail("failed"))?;
                let _ = inner.store.set("kv", &format!("vote:{status_id}"), &json!(choice));
                inner.notify(EngineEvent::ChatsChanged);
                let res = inner.api.commit(&json!({ "type": "statusVote", "statusId": status_id, "userId": me, "at": inner.server_now(), "cipher": cipher, "self": own }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.want_sync();
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    pub async fn post_status(&self, kind: String, text: String, bg: String, bytes: Vec<u8>, mime: String, meta_json: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.post_status(&kind, &text, &bg, bytes, &mime, &meta_json, None).await }).await.map_err(|_| fail("failed"))?.map_err(|code| fail(&code))
    }

    // ----- Chat backup (cloud_backup.rs, lib/e2e/cloud-backup.ts) -----

    /// The account's backup as the server has it ({backup, settings, device, maxBytes}), with whether this device holds its key
    /// (`held`), has one at all (`protected`), and the last one it made (`last`).
    pub async fn backup_status(&self) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let me = inner.copy.read().unwrap().me_id();
                crate::cloud_backup::status(&inner.store, &inner.api, &me).await.map(|v| v.to_string())
            })
            .await
            .map_err(|_| fail("failed"))?
            .map_err(|c| fail(&c))
    }

    /// Changes how often backups are made, whether videos' keys go in, Wi-Fi only, or takes making them over to this device.
    pub async fn backup_settings(&self, patch_json: String) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let patch: Value = serde_json::from_str(&patch_json).unwrap_or(json!({}));
                crate::cloud_backup::save_settings(&inner.api, &patch).await.map(|v| v.to_string())
            })
            .await
            .map_err(|_| fail("failed"))?
            .map_err(|c| fail(&c))
    }

    /// Turns backup off: every backup of the account goes, and this device forgets its key.
    pub async fn backup_off(&self) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { crate::cloud_backup::turn_off(&inner.store, &inner.api).await }).await.map_err(|_| fail("failed"))?.map_err(|c| fail(&c))
    }

    /// A new recovery key: 64 digits, the last 4 a check.
    pub fn backup_new_key(&self) -> String {
        crate::cloud_backup::new_recovery_key()
    }

    /// Protects backups with a recovery key the person has written down and typed back.
    pub fn backup_protect(&self, key: String) -> Result<(), EngineError> {
        let me = self.inner.copy.read().unwrap().me_id();
        crate::cloud_backup::protect_with_key(&self.inner.store, &me, &key).map_err(|c| fail(&c))
    }

    /// Opens the account's backup (`meta_json`, from backup_status) with a recovery key as typed.
    pub fn backup_unlock(&self, meta_json: String, key: String) -> Result<(), EngineError> {
        let me = self.inner.copy.read().unwrap().me_id();
        let meta: Value = serde_json::from_str(&meta_json).map_err(|_| fail("cloudBackup.damaged"))?;
        crate::cloud_backup::unlock_with_key(&self.inner.store, &me, &meta, &key).map_err(|c| fail(&c))
    }

    /// Makes a backup now and sends it. Answers the backup as the server lists it.
    pub async fn backup_now(&self, videos: bool, settings_json: String) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let me = inner.copy.read().unwrap().me_id();
                let settings: Value = serde_json::from_str(&settings_json).unwrap_or(Value::Null);
                crate::cloud_backup::back_up(&inner.store, &inner.api, &inner.e2e, &me, videos, &settings).await.map(|v| v.to_string())
            })
            .await
            .map_err(|_| fail("failed"))?
            .map_err(|c| fail(&c))
    }

    /// Restores the account's backup (`meta_json`) with the key this device holds; then the messages it couldn't open are tried
    /// again with what came back. Answers {messages, sessions, madeAt}.
    pub async fn backup_restore(&self, meta_json: String) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let me = inner.copy.read().unwrap().me_id();
                let meta: Value = serde_json::from_str(&meta_json).map_err(|_| "cloudBackup.damaged".to_string())?;
                let out = crate::cloud_backup::restore(&inner.store, &inner.api, &inner.e2e, &me, &meta).await?;
                inner.reopen_waiting().await;
                inner.notify(EngineEvent::ChatsChanged);
                Ok::<String, String>(out.to_string())
            })
            .await
            .map_err(|_| fail("failed"))?
            .map_err(|c| fail(&c))
    }

    /// Which of these files ([{id, chatId}]) this phone may let go to make room, as a list of ids: only those the server now keeps
    /// for good. `send`: one that has left the server is sent back first (over Wi-Fi, as the app asks).
    pub async fn files_may_go(&self, items_json: String, send: bool) -> Vec<String> {
        let inner = self.inner.clone();
        let items = serde_json::from_str(&items_json).unwrap_or(Value::Null);
        self.rt.spawn(async move { inner.may_go(items, send).await }).await.unwrap_or_default()
    }

    /// How far a backup or a restore has got: {kind, phase, fraction, bytes, total}, or "" when none is running.
    pub fn backup_progress(&self) -> String {
        crate::cloud_backup::PROGRESS.lock().unwrap().as_ref().map(|v| v.to_string()).unwrap_or_default()
    }

    // ----- The person's own sounds (lib/custom-sounds.ts, sounds.rs) -----

    /// The sounds of the person's own on this device, oldest first: [{id, name, duration, peaks, createdAt, path}], "path" (the
    /// WAV here) once it has come down.
    pub fn sounds_list(&self) -> String {
        crate::sounds::list(&self.inner.store, &self.inner.dir).to_string()
    }

    /// Keeps a sound cut on this device (a one-channel WAV at wav_path, read and kept here) as one of the person's own, and
    /// sends it to the account's other devices. Answers its ringtone id ("sound:<id>").
    pub fn sounds_add(&self, wav_path: String, name: String, duration: f64, peaks_json: String) -> Result<String, EngineError> {
        let wav = std::fs::read(&wav_path).map_err(|_| fail("settings.ringtone.unreadable"))?;
        let peaks: Value = serde_json::from_str(&peaks_json).unwrap_or(json!([]));
        let id = crate::sounds::add(&self.inner.store, &self.inner.dir, &wav, &name, duration, &peaks, now_ms()).map_err(|c| fail(&c))?;
        self.after_sounds_change();
        Ok(id)
    }

    /// Deletes one of the person's own sounds here and on the account's other devices.
    pub fn sounds_remove(&self, id: String) {
        crate::sounds::remove(&self.inner.store, &self.inner.dir, &id);
        self.after_sounds_change();
    }

    /// Brings the person's own sounds in line with the account's vault. Answers whether the list here changed.
    pub async fn sounds_sync(&self) -> bool {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.sounds_sync().await }).await.unwrap_or(false)
    }

    fn after_sounds_change(&self) {
        self.inner.notify(EngineEvent::MeChanged);
        let inner = self.inner.clone();
        self.rt.spawn(async move {
            let _ = inner.sounds_sync().await;
        });
    }

    // ----- Chats brought in from other apps (lib/import/*, imports.rs) -----

    /// Every imported chat on this device, latest first, as the website keeps their details, each with its last line ("last").
    pub fn imports_list(&self) -> String {
        crate::imports::list(&self.inner.store).to_string()
    }

    /// One imported chat: {chat, messages}, or "" when this device has no such chat.
    pub fn imports_chat(&self, id: String) -> String {
        match crate::imports::details(&self.inner.store, &id) {
            Some(chat) => json!({ "chat": chat, "messages": crate::imports::messages(&self.inner.store, &id) }).to_string(),
            None => String::new(),
        }
    }

    /// Where a file of an imported chat ("<chat id>/<its name in the export>") is kept on this device.
    pub fn imports_media_path(&self, key: String) -> String {
        crate::imports::media_path(&self.inner.dir, &key).to_string_lossy().to_string()
    }

    /// Stores one chat read from an export ({id, source, title, me, senders, messages}; its files already at
    /// imports_media_path). It is sent to the account's other devices by the next imports_sync. Answers its details.
    pub fn imports_save(&self, chat_json: String) -> Result<String, EngineError> {
        let chat: Value = serde_json::from_str(&chat_json).map_err(|_| fail("failed"))?;
        let out = crate::imports::save(&self.inner.store, &chat, now_ms()).map_err(|c| fail(&c))?;
        self.inner.notify(EngineEvent::ChatsChanged);
        Ok(out.to_string())
    }

    /// Removes an imported chat here and, once the vault can be reached, on the account's other devices.
    pub fn imports_remove(&self, id: String) {
        crate::imports::remove(&self.inner.store, &self.inner.dir, &id);
        self.after_import_change();
    }

    /// Removes an imported chat's files here and on the account's other devices, and keeps its messages.
    pub fn imports_clear_media(&self, id: String) {
        crate::imports::clear_media(&self.inner.store, &self.inner.dir, &id);
        self.after_import_change();
    }

    /// Says who on Parley an imported chat was with ("" for no one), here and on the account's other devices.
    pub fn imports_link(&self, id: String, peer: String) {
        crate::imports::link(&self.inner.store, &id, Some(peer.as_str()).filter(|p| !p.is_empty()));
        self.after_import_change();
    }

    fn after_import_change(&self) {
        self.inner.notify(EngineEvent::ChatsChanged);
        let inner = self.inner.clone();
        self.rt.spawn(async move {
            let _ = inner.imports_sync().await;
        });
    }

    /// Brings the imported chats in line with the account's vault: sends what is waiting here, fetches what is new. Answers
    /// whether anything here changed.
    pub async fn imports_sync(&self) -> Result<bool, EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.imports_sync().await }).await.map_err(|_| fail("failed"))?.map_err(|c| fail(&c))
    }

    /// Fetches the files of an imported chat that came from another device. Answers how many came down.
    pub async fn imports_fetch(&self, id: String) -> u32 {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let n = crate::imports::fetch_files(&inner.store, &inner.api, &inner.dir, &id).await;
                if n > 0 {
                    inner.notify(EngineEvent::ChatsChanged);
                }
                n as u32
            })
            .await
            .unwrap_or(0)
    }

    /// GIF search through Parley's GIPHY proxy (/api/gifs): `query_json` is {list: "trending"|"search"|"categories", q, offset}.
    /// Answers the page as JSON ({gifs, next}), or "" when this server has no GIF search.
    pub async fn gifs(&self, query_json: String) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let body: Value = serde_json::from_str(&query_json).map_err(|_| fail("failed"))?;
                match inner.api.send_json(reqwest::Method::POST, "/api/gifs", &body).await {
                    Ok(v) => Ok(v.to_string()),
                    Err(ApiError::Status(404)) => Ok(String::new()),
                    Err(e) => Err(api_err(e)),
                }
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// A GIF's file from Parley's proxy (/api/gifs/<id>/<file>): a tile, its still, or the clip that goes into a chat.
    pub async fn gif_file(&self, path: String) -> Result<Vec<u8>, EngineError> {
        if !path.starts_with("/api/gifs/") {
            return Err(fail("failed"));
        }
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.api.get_bytes(&path).await.map_err(api_err) }).await.map_err(|_| fail("engine.stopped"))?
    }

    /// Shares a video update (at most a minute, 16 MB): the clip and its still frame, each sealed under a key of its own that
    /// goes inside the update's sealed content, as the website's status composer sends them. `meta_json` holds w, h, duration,
    /// thumb and caption.
    pub async fn post_video_status(&self, path: String, poster: Vec<u8>, poster_mime: String, meta_json: String) -> Result<(), EngineError> {
        let bytes = std::fs::read(&path).map_err(|_| fail("media.lost"))?;
        if bytes.len() > 16 * 1024 * 1024 {
            return Err(fail("status.videoTooBig"));
        }
        let inner = self.inner.clone();
        self.rt
            .spawn(async move { inner.post_status("video", "", "dusk", bytes, "video/mp4", &meta_json, Some((poster, poster_mime))).await })
            .await
            .map_err(|_| fail("failed"))?
            .map_err(|code| fail(&code))
    }

    /// Sends a file from this phone's storage at `path` (a video, a document): sealed with a key of its own, in one piece up to
    /// 12 MB and in parts of 4 MiB beyond that, so no file is ever held in memory whole. `poster` is a video's still frame,
    /// sent ahead of it. The message shows at once; the files go up before it does, and a send that stops carries on.
    #[allow(clippy::too_many_arguments)]
    pub fn send_file(&self, chat_id: String, kind: String, path: String, mime: String, meta_json: String, caption: String, reply_to: Option<String>, poster: Option<Vec<u8>>, poster_mime: String) -> Result<String, EngineError> {
        let size = std::fs::metadata(&path).map_err(|_| fail("media.lost"))?.len() as usize;
        if size == 0 {
            return Err(fail("media.uploadEmpty"));
        }
        let dir = format!("{}/outbox", self.inner.dir.trim_end_matches('/'));
        std::fs::create_dir_all(&dir).map_err(|_| fail("store"))?;
        let mut meta: Value = serde_json::from_str(&meta_json).unwrap_or(json!({}));
        if !meta.is_object() {
            meta = json!({});
        }
        let mut files = Vec::new();
        if let Some(still) = poster.filter(|p| !p.is_empty()) {
            let (sealed, record) = crate::media::seal_file(&still, &poster_mime).ok_or_else(|| fail("media.seal"))?;
            let pid = crate::b64::random_id(16);
            std::fs::write(format!("{dir}/{pid}"), &sealed).map_err(|_| fail("store"))?;
            self.inner.store.set("media", &pid, &record).map_err(|_| fail("store"))?;
            meta["poster"] = json!(format!("/media/{pid}"));
            files.push(json!({ "id": pid }));
        }
        let (media_id, file) = self.inner.seal_out(&dir, &path, &mime, size)?;
        files.push(file);
        meta["src"] = json!(format!("/media/{media_id}"));
        meta["size"] = json!(size);
        let id = self.inner.queue_message_with(&chat_id, &kind, caption, meta, reply_to, files)?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// A file a message points to, opened and written to `path` as it arrives (for playing a video, opening a document).
    pub async fn save_media(&self, src: String, path: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.save_media(&src, &path).await }).await.map_err(|_| fail("engine.stopped"))?
    }

    /// Makes a group with these people. Its name and description are sealed under a new key, which goes to the members' devices;
    /// the server keeps neither in the clear (lib/e2e/group.ts sealNewGroup). Returns the new chat's id.
    pub async fn new_group(&self, name: String, description: String, member_ids: Vec<String>) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.new_group(&name, &description, member_ids).await }).await.map_err(|_| fail("engine.stopped"))?.map_err(|c| fail(&c))
    }

    // ----- One-to-one calls (lib/call-signal.ts): the media goes device to device; the setup travels sealed -----

    /// The STUN and TURN servers for a call's connection, as the website's RTCIceServer list (JSON).
    pub async fn ice_servers(&self) -> String {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.api.call("iceServers", json!([])).await.ok() }).await.ok().flatten().map(|v| v.to_string()).unwrap_or_else(|| "[]".into())
    }

    /// Calls someone ("voice" or "video"). It rings on their devices; what happens next comes as Call events.
    pub async fn place_call(&self, other_id: String, media: String) -> Result<CallStart, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let res = inner.api.call("placeCall", json!([other_id, media, inner.client_id])).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                let call_id = s(&res, "callId").to_string();
                if !call_id.is_empty() {
                    inner.calls.lock().unwrap().insert(call_id.clone(), other_id);
                }
                Ok(CallStart { call_id, status: s(&res, "status").to_string() })
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Answers a call that rings here. With `accept`, `answer_json` is this side's answer ({kind:"answer", sdp, of?}), sealed
    /// and sent with the yes, so the caller connects as soon as it hears it.
    pub async fn answer_call(&self, call_id: String, accept: bool, answer_json: Option<String>) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let answer = match (accept, answer_json) {
                    (true, Some(a)) => Some(inner.seal_signal(&call_id, &a).await.map_err(|c| fail(&c))?),
                    _ => None,
                };
                let mut args = vec![json!(call_id), json!(accept), json!(inner.client_id)];
                if let Some(a) = answer {
                    args.push(a);
                }
                let res = inner.api.call("answerCall", Value::Array(args)).await.map_err(api_err)?;
                if !accept {
                    inner.calls.lock().unwrap().remove(&call_id);
                }
                match failure_code(&res) {
                    Some(code) => Err(fail(&code)),
                    None => Ok(()),
                }
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Sends the other person in a call one setup message (offer, answer, candidate, camera or microphone note), sealed to
    /// their devices. `payload_json` is lib/protocol.ts SignalPayload.
    pub async fn send_signal(&self, call_id: String, payload_json: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let sealed = inner.seal_signal(&call_id, &payload_json).await.map_err(|c| fail(&c))?;
                let res = inner.api.call("signal", json!([call_id, sealed])).await.map_err(api_err)?;
                match failure_code(&res) {
                    Some(code) => Err(fail(&code)),
                    None => Ok(()),
                }
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// The caller of a screened call (place_call answered "screen") says why they're calling: the words go sealed to the devices of the
    /// person called, whose phone rings with them. The call's status then: "ringing", "busy" and so on.
    pub async fn screen_reason(&self, call_id: String, words: String) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let words: String = words.trim().chars().take(300).collect();
                if words.is_empty() {
                    return Err(fail("calls.reasonEmpty"));
                }
                let sealed = inner.seal_signal(&call_id, &json!({ "kind": "reason", "text": words }).to_string()).await.map_err(|c| fail(&c))?;
                let res = inner.api.call("screenReason", json!([call_id, s(&sealed, "cipher")])).await.map_err(api_err)?;
                match failure_code(&res) {
                    Some(code) => Err(fail(&code)),
                    None => Ok(s(&res, "status").to_string()),
                }
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Ends a call (or stops it ringing).
    pub fn hang_up(&self, call_id: String) {
        let inner = self.inner.clone();
        self.rt.spawn(async move {
            let _ = inner.api.call("hangUp", json!([call_id])).await;
            inner.calls.lock().unwrap().remove(&call_id);
        });
    }

    /// One of the website's account functions by name, with its arguments as a JSON array; its answer as JSON. For the plain
    /// account calls the settings screens make (devices, username, deleting the account). An account deleted here is
    /// forgotten on this device too.
    pub async fn call_action(&self, name: String, args_json: String) -> Result<String, EngineError> {
        const ALLOWED: &[&str] = &[
            // A plan's place found by typing (plan-place.tsx), the tiles for its small map (plan-map.ts), and a link's own
            // card for a plan's links (plan-form.tsx).
            "findVenue",
            "findDestination",
            "placeMap",
            "linkPreviewFor",
            // A message this phone can't open, asked for again (messages.tsx AskAgain).
            "askAgain",
            // The room a one-to-one call moved to as the other person added someone (Calls.kt, "upgrade").
            "joinCallLink",
            // A call link opened in the app (CallLobby.kt): what it is, joining it, and its waiting room.
            "peekCallLink",
            "openCallLink",
            "cancelJoinRequest",
            "answerJoinRequest",
            // Bump to share (bump.tsx), Family (family.tsx), Business tools (business-tools.tsx), broadcast lists (broadcast.tsx).
            "bumpAccept",
            "bumpKnock",
            "bumpListen",
            "bumpRechannel",
            "bumpReport",
            "bumpStop",
            "familyCode",
            "cancelFamilyCode",
            "confirmFamily",
            "setFamilyRules",
            "endFamily",
            "familyAsks",
            "decideFamilyAsk",
            "checkFamilyCode",
            "joinFamily",
            "withdrawFamilyJoin",
            "askToEndFamily",
            "keepFamily",
            "familyClock",
            "myBusiness",
            "setBusinessAccount",
            "saveBusinessProfile",
            "businessCatalogue",
            "saveCatalogueItem",
            "removeCatalogueItem",
            "broadcastContacts",

            // A Parley code scanned (qr-code.tsx): who it is, and the chat with them.
            "contactCard",
            "openContactLink",
            // Connect (people.tsx, meet-editors.tsx): suggestions, requests, and the place looked up by name or by the phone's spot.
            "meetPeople",
            "meetRequests",
            "askToTalk",
            "answerAsk",
            "notNowPerson",
            "takeBackAsk",
            "findPlace",
            "placeAtSpot",
            // Updates: the channels one may post an update to, and the updates booked for later (status-schedule.tsx).
            "postingChannels",
            "listScheduledStatuses",
            "cancelScheduledStatusUpdate",
            // Messages booked to go later (scheduled-bar.tsx): the chat's list, sending one now, taking one back.
            "listScheduled",
            "sendScheduledMessageNow",
            "cancelScheduledMessage",
            "getDevices",
            "removeDevice",
            "nameDevice",
            "signOutOtherDevices",
            "usernameStatus",
            "changeUsername",
            "deleteAccount",
            "handleTaken",
            // Chat lock (lib/server/chat-lock.ts): one PIN for every locked chat, checked on the server.
            "chatLockStatus",
            "openLockedChats",
            "lockChat",
            "unlockChat",
            "changeChatLockPin",
            "turnOffChatLock",
            // Channels (app/channel-actions.ts): public, so plain JSON both ways.
            "channelOverview",
            "channelView",
            "followChannelAction",
            "setChannelMuted",
            "markChannelSeen",
            "reactToPost",
            "voteInPoll",
            "channelComments",
            "commentOnPost",
            "deleteChannelComment",
            "postToChannel",
            "scheduleChannelPost",
            "editScheduledChannelPost",
            "cancelScheduledChannelPost",
            "sendScheduledChannelPostNow",
            "createChannelAction",
            "deleteChannelPost",
            "editChannelPost",
            "reportChannelAction",
            // A channel's page for the people who run it (channel-info.tsx): its words, picture, address, how it works, who helps
            // and who follows, how it is doing, clearing it and deleting it.
            "editChannelAction",
            "checkChannelLink",
            "setChannelComments",
            "setChannelSlow",
            "setChannelKeep",
            "setChannelVisibility",
            "channelAdmins",
            "setChannelAdmin",
            "channelSubscribers",
            "removeChannelSubscriber",
            "channelInsights",
            "clearChannelPosts",
            "deleteChannelAction",
            // Why a chat was reported (components/parley/feedback.tsx); the report itself is the "report" op (chat_op).
            "sendReportReason",
            // Accept on a message request, Stay on a group's safety card.
            "decideChatScreen",
            // Report a bug (components/parley/feedback.tsx), and the person's own contact link for inviting someone (invite.tsx).
            "sendFeedback",
            "myContactLink",
            "myContactCode",
            // Calls (calls.tsx, call-link.tsx): a new call link, taking one back, what one is, and whether someone can be called.
            "newCallLink",
            "revokeCallLink",
            "peekCallLink",
            "callableUser",
            // Account (settings.tsx, account-security.tsx): the password, the phone, two-step, passkeys and the recovery code.
            "changePassword",
            "setPhone",
            "securityStatus",
            "setupTwoStep",
            "confirmTwoStep",
            "disableTwoStep",
            "passkeysList",
            "passkeyRemove",
            "regenerateRecoveryCode",
            // Linking a computer (device-link.tsx): its code, taking it back, and allowing or refusing the browser that used it.
            "startDeviceLink",
            "cancelDeviceLink",
            "decideDeviceLink",
            // A group's pending join requests (join-requests.tsx); deciding one goes through decide_join_request.
            "joinRequests",
            // People found by the numbers in the phone's contacts, free usernames made from a name, and sign-ins on other devices.
            "findByNumbers",
            "suggestHandles",
            "recentSignIns",
            // The SIM an account with an Indian number is tied to (SimCheck.kt): what it is, tying it, whether it is there, a new one.
            "simBinding",
            "bindSim",
            "simFound",
            "changeSim",
            // How many looked at one's photo this week (settings.tsx PhotoViewsRow), and the channels one runs (channel-manage.tsx).
            "myPhotoViews",
            "managedChannels",
        ];
        if !ALLOWED.contains(&name.as_str()) {
            return Err(fail("failed"));
        }
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let args: Value = serde_json::from_str(&args_json).map_err(|_| fail("failed"))?;
                let res = inner.api.call(&name, args).await.map_err(api_err)?;
                if name == "deleteAccount" && failure_code(&res).is_none() {
                    inner.forget_account().await;
                } else if name == "changeUsername" && failure_code(&res).is_none() {
                    inner.sync().await;
                    inner.notify(EngineEvent::MeChanged);
                } else if ["lockChat", "unlockChat", "turnOffChatLock", "decideChatScreen"].contains(&name.as_str()) && failure_code(&res).is_none() {
                    inner.sync().await;
                    inner.notify(EngineEvent::ChatsChanged);
                }
                Ok(res.to_string())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Changes some of this person's settings (lib/types.ts Settings): privacy, notifications, chats. `patch_json` holds only
    /// what changes. Who may see the profile changes who holds its key, so the key is kept where it should be after.
    pub async fn set_settings(&self, patch_json: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let patch: Value = serde_json::from_str(&patch_json).map_err(|_| fail("settings.privacyUnavailable"))?;
                let res = inner.api.commit(&json!({ "type": "settings", "patch": patch }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                inner.keep_profile_keys().await;
                inner.notify(EngineEvent::MeChanged);
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// One of the account's own lists as the server keeps it (JSON, "null" when there is none): "shortcuts", "folders",
    /// "labels", "favorites", "broadcasts", "mutedUpdates", "communities", "plus"... The screens read it as the website's
    /// state does (State in lib/types.ts), so what they show is worked out the same way.
    pub fn single(&self, key: String) -> String {
        self.inner.copy.read().unwrap().singles.get(&key).map(|v| v.to_string()).unwrap_or_else(|| "null".into())
    }

    /// This person's settings as the server keeps them (JSON), for the settings screens.
    pub fn settings(&self) -> String {
        self.inner.copy.read().unwrap().singles.get("settings").map(|v| v.to_string()).unwrap_or_else(|| "{}".into())
    }

    /// Changes this person's name and about line.
    pub async fn set_profile(&self, name: String, about: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.set_profile(&name, &about).await }).await.map_err(|_| fail("engine.stopped"))?.map_err(|c| fail(&c))
    }

    /// Sets this person's profile photo (a small square JPEG), or removes it with empty bytes.
    pub async fn set_photo(&self, bytes: Vec<u8>, mime: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.set_picture("photo", bytes, &mime).await }).await.map_err(|_| fail("engine.stopped"))?.map_err(|c| fail(&c))
    }

    /// A group's photo or banner, changed by whoever may edit its info (info.tsx): an encrypted group's goes as an encrypted file
    /// with its reference sealed under the group's key (lib/e2e/group.ts sealGroupPhoto, sealGroupBanner); a legacy group's plain.
    /// Empty bytes take it away. `field` is "photo" or "banner".
    pub async fn set_chat_picture(&self, chat_id: String, field: String, bytes: Vec<u8>, mime: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let kind = if field == "banner" { "chatBanner" } else { "chatPhoto" };
                let of = if field == "banner" { format!("group-banner:{chat_id}") } else { format!("group:{chat_id}") };
                let encrypted = inner.copy.read().unwrap().chat(&chat_id).map(|c| c.get("nameCipher").is_some()).unwrap_or(false);
                let mut op = json!({ "type": kind, "chatId": chat_id, "src": "" });
                if kind == "chatPhoto" {
                    op["message"] = Value::Null;
                }
                if bytes.is_empty() {
                    if encrypted {
                        op["cipher"] = json!("");
                    }
                } else if encrypted {
                    let key = inner.group_key(&chat_id).ok_or("e2e.badKeys")?;
                    let (sealed, record) = crate::media::seal_file(&bytes, &mime).ok_or("media.seal")?;
                    let mid = crate::b64::random_id(16);
                    let res = inner.api.put_media(&mid, sealed).await.map_err(net_code)?;
                    if let Some(code) = failure_code(&res) {
                        return Err(code);
                    }
                    let _ = inner.store.set("media", &mid, &record);
                    let src = format!("/media/{mid}");
                    let cipher = secret::seal_with(&key, &json!({ "v": 1, "of": of, "src": src, "k": s(&record, "k"), "t": mime })).ok_or("e2e.badKeys")?;
                    op["src"] = json!(src);
                    op["cipher"] = json!(cipher);
                } else {
                    let mid = crate::b64::random_id(16);
                    let res = inner.api.put_media_as(&mid, bytes, &mime).await.map_err(net_code)?;
                    if let Some(code) = failure_code(&res) {
                        return Err(code);
                    }
                    op["src"] = json!(format!("/media/{mid}"));
                }
                let res = inner.api.commit(&op, &inner.client_id).await.map_err(net_code)?;
                if let Some(code) = failure_code(&res) {
                    return Err(code);
                }
                inner.sync().await;
                inner.notify(EngineEvent::ChatsChanged);
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
            .map_err(|c: String| fail(&c))
    }

    /// A group's banner as this device opens it: an encrypted group's sealed reference opened with its key, a legacy group's
    /// plain path, or "" when it has none (its colour is drawn).
    pub fn chat_banner(&self, chat_id: String) -> String {
        let chat = match self.inner.copy.read().unwrap().chat(&chat_id) {
            Some(c) => c.clone(),
            None => return String::new(),
        };
        match chat.get("bannerCipher").and_then(|c| c.as_str()) {
            Some("") => String::new(),
            Some(cipher) => self.inner.group_key(&chat_id).and_then(|k| self.inner.open_photo_ref(&k, &format!("group-banner:{chat_id}"), cipher)).unwrap_or_default(),
            None => s(&chat, "banner").to_string(),
        }
    }

    /// A group's member tags (member-tags.tsx), each opened with the group's key: a JSON object of user id to tag.
    pub fn member_tags(&self, chat_id: String) -> String {
        let chat = match self.inner.copy.read().unwrap().chat(&chat_id) {
            Some(c) => c.clone(),
            None => return "{}".into(),
        };
        let Some(key) = self.inner.group_key(&chat_id) else { return "{}".into() };
        let mut out = Map::new();
        if let Some(Value::Object(tags)) = chat.get("tagCiphers") {
            for (user, cipher) in tags {
                if let Some(Value::String(text)) = cipher.as_str().and_then(|c| secret::open_with(&key, c)) {
                    out.insert(user.clone(), json!(text));
                }
            }
        }
        Value::Object(out).to_string()
    }

    /// A member's tag sealed under the group's key (member-tags.tsx sealTag): "" clears it. Fails when this device doesn't hold
    /// the group's key yet. The cipher then goes in a "memberTag" op through act().
    pub fn member_tag_cipher(&self, chat_id: String, text: String) -> Result<String, EngineError> {
        let clean: String = text.split_whitespace().collect::<Vec<_>>().join(" ").chars().take(30).collect::<String>().trim().to_string();
        if clean.is_empty() {
            return Ok(String::new());
        }
        let key = self.inner.group_key(&chat_id).ok_or_else(|| fail("groups.tags.noKey"))?;
        secret::seal_with(&key, &json!(clean)).ok_or_else(|| fail("e2e.badKeys"))
    }

    /// A group's invite link as the website shows it (lib/e2e/group.ts inviteLinkOf): /join/<token>, and for an encrypted group
    /// also #<link key>. `reset` makes a new one, and the old one stops working.
    pub async fn invite_link(&self, chat_id: String, reset: bool) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let encrypted = inner.copy.read().unwrap().chat(&chat_id).map(|c| c.get("nameCipher").is_some()).unwrap_or(false);
                let origin = inner.api.origin().to_string();
                if !encrypted {
                    let res = inner.api.call("inviteLink", json!([chat_id, reset])).await.map_err(net_code)?;
                    if let Some(code) = failure_code(&res) {
                        return Err(code);
                    }
                    return Ok(format!("{origin}/join/{}", s(&res, "token")));
                }
                let key = inner.group_key(&chat_id).ok_or("e2e.badKeys")?;
                let link_key = secret::new_key();
                let key_cipher = secret::seal_with(&link_key, &json!(key)).ok_or("e2e.badKeys")?;
                let link_cipher = secret::seal_with(&key, &json!(link_key)).ok_or("e2e.badKeys")?;
                let res = inner.api.call("inviteLink", json!([chat_id, reset, { "keyCipher": key_cipher, "linkCipher": link_cipher }])).await.map_err(net_code)?;
                if let Some(code) = failure_code(&res) {
                    return Err(code);
                }
                let shown = secret::open_with(&key, s(&res, "linkCipher")).and_then(|v| v.as_str().map(String::from)).ok_or("e2e.badKeys")?;
                let fragment = shown.replace('+', "-").replace('/', "_").trim_end_matches('=').to_string();
                Ok(format!("{origin}/join/{}#{fragment}", s(&res, "token")))
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
            .map_err(|c: String| fail(&c))
    }

    /// One of the website's chat-theme pictures (public/wallpapers): its WebP, as the server serves it to anyone.
    pub async fn wallpaper_file(&self, name: String) -> Result<Vec<u8>, EngineError> {
        if !name.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-') || name.is_empty() {
            return Err(fail("failed"));
        }
        let inner = self.inner.clone();
        self.rt
            .spawn(async move { inner.api.get_bytes(&format!("/wallpapers/{name}.webp")).await.map_err(net_code) })
            .await
            .map_err(|_| fail("engine.stopped"))?
            .map_err(|c: String| fail(&c))
    }

    /// A photo of the person's own for a chat's background (pickers.tsx saveAdjusted): uploaded as it is, as the website's
    /// uploadBlob does, under a new id, which is returned. Its id goes into the settings' wallpaperPhotos.
    pub async fn upload_wallpaper(&self, jpeg: Vec<u8>) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let mid = crate::b64::random_id(16);
                let res = inner.api.put_media_as(&mid, jpeg, "image/jpeg").await.map_err(net_code)?;
                if let Some(code) = failure_code(&res) {
                    return Err(code);
                }
                Ok(mid)
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
            .map_err(|c: String| fail(&c))
    }

    /// Everything the account holds, as the website's Download your data builds it (app/api/export/route.ts): a ZIP.
    pub async fn export_data(&self) -> Result<Vec<u8>, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move { inner.api.get_bytes("/api/export").await.map_err(|e| net_code(e)) })
            .await
            .map_err(|_| fail("engine.stopped"))?
            .map_err(|c: String| fail(&c))
    }

    /// Sets the wide banner above the profile photo (a 3:1 JPEG), or removes it with empty bytes. Sealed as the photo is.
    pub async fn set_banner(&self, bytes: Vec<u8>, mime: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.set_picture("banner", bytes, &mime).await }).await.map_err(|_| fail("engine.stopped"))?.map_err(|c| fail(&c))
    }

    /// A poll, opened: its question and options, and every ballot opened with its key and counted.
    pub fn poll(&self, message_id: String) -> Option<PollView> {
        let (raw, opened) = self.inner.store.message(&message_id)?;
        let m = opened.unwrap_or(raw.clone());
        let meta = m.get("meta")?;
        let key = s(meta, "key").to_string();
        let me = self.inner.copy.read().unwrap().me_id();
        let options: Vec<String> = meta.get("options").and_then(|o| o.as_array()).map(|a| a.iter().map(|o| s(o, "text").to_string()).collect()).unwrap_or_default();
        let hide = b(meta, "hideVoters");
        let votes = raw.get("meta").and_then(|x| x.get("votes")).or_else(|| meta.get("votes")).and_then(|v| v.as_object()).cloned().unwrap_or_default();
        let mut out: Vec<PollOption> = options.iter().map(|t| PollOption { text: t.clone(), count: 0, mine: false, voter_ids: vec![] }).collect();
        let mut voters = 0;
        for (voter, cipher) in votes {
            let Some(ballot) = cipher.as_str().filter(|_| !key.is_empty()).and_then(|c| secret::open_with(&key, c)) else { continue };
            let Some(choices) = ballot.get("choices").and_then(|c| c.as_array()) else { continue };
            let mut counted = false;
            let mut seen = HashSet::new();
            for c in choices.iter().filter_map(|c| c.as_u64()) {
                let Some(o) = out.get_mut(c as usize) else { continue };
                if !seen.insert(c) {
                    continue;
                }
                o.count += 1;
                counted = true;
                if voter == me {
                    o.mine = true;
                }
                if !hide {
                    o.voter_ids.push(voter.clone());
                }
            }
            if counted {
                voters += 1;
            }
        }
        let ends = meta.get("endsAt").and_then(|e| e.as_i64()).unwrap_or(0);
        Some(PollView {
            question: s(meta, "question").to_string(),
            multi: b(meta, "multi"),
            options: out,
            voters,
            ended: ends > 0 && crate::util::now_ms() > ends,
            quiz_answer: meta.get("quiz").and_then(|q| q.get("answer")).and_then(|a| a.as_i64()).map(|a| a as i32).unwrap_or(-1),
        })
    }

    /// Votes in a poll: this person's whole choice (empty takes the vote back), sealed under the poll's key.
    pub async fn vote(&self, message_id: String, choices: Vec<u32>) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let (raw, opened) = inner.store.message(&message_id).ok_or_else(|| fail("chats.gone"))?;
                let key = opened.unwrap_or(raw).get("meta").map(|m| s(m, "key").to_string()).filter(|k| !k.is_empty()).ok_or_else(|| fail("message.notPoll"))?;
                let cipher = secret::seal_with(&key, &json!({ "choices": choices })).ok_or_else(|| fail("e2e.badKeys"))?;
                let me = inner.copy.read().unwrap().me_id();
                let res = inner.api.commit(&json!({ "type": "vote", "messageId": message_id, "cipher": cipher, "userId": me, "at": crate::util::now_ms() }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    // ----- Group calls, mesh (components/parley/group-call-mesh.ts): this app joins as one that doesn't frame-encrypt, so the
    // server runs the call as direct connections between everyone in it, each set up by a sealed offer and answer -----

    /// Starts a group call in a chat ("voice" or "video"), ringing `ring` (everyone when empty). Answers the server's JSON
    /// ({ok, callId, status} or a failure).
    pub async fn start_group_call(&self, chat_id: String, media: String, ring: Vec<String>, tab: String) -> Result<String, EngineError> {
        let ring = if ring.is_empty() { Value::Null } else { json!(ring) };
        self.group_action("startGroupCall", json!([chat_id, media, true, ring, tab])).await
    }

    /// Joins a group call that is live (from its ring, or the chat's Join). Answers {ok, callId, mode, participants}.
    pub async fn join_group_call(&self, call_id: String, tab: String) -> Result<String, EngineError> {
        self.group_action("joinGroupCall", json!([call_id, true, tab])).await
    }

    pub async fn leave_group_call(&self, call_id: String) -> Result<String, EngineError> {
        self.group_action("leaveGroupCall", json!([call_id])).await
    }

    /// Whether this person's camera, screen and microphone are on, for the others' tiles.
    pub async fn group_state(&self, call_id: String, video: bool, screen: bool, muted: bool) -> Result<String, EngineError> {
        self.group_action("groupState", json!([call_id, video, screen, muted])).await
    }

    /// Sends one offer or answer (`payload_json`: {kind, sdp}) to someone in a mesh call, sealed to their devices.
    pub async fn group_signal(&self, call_id: String, to: String, payload_json: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let payload: Value = serde_json::from_str(&payload_json).map_err(|_| fail("calls.badSignal"))?;
                let cipher = inner.e2e.seal_signal(&payload.to_string(), &to).await.map_err(|e| fail(&e.code))?;
                let res = inner.api.call("groupSignal", json!([call_id, to, cipher])).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Makes an event in a chat (lib/e2e/event.ts): its name, start (and end), place and details sealed in the message under a key
    /// of its own, which each answer is sealed with too.
    #[allow(clippy::too_many_arguments)]
    pub fn send_event(&self, chat_id: String, title: String, starts_at: i64, ends_at: i64, place: String, details: String) -> Result<String, EngineError> {
        let title = title.trim().chars().take(120).collect::<String>();
        if title.is_empty() || starts_at <= 0 {
            return Err(fail("thread.event.needTitle"));
        }
        let mut meta = json!({ "title": title, "startsAt": starts_at, "key": secret::new_key() });
        if ends_at > starts_at {
            meta["eventEnds"] = json!(ends_at);
        }
        if !place.trim().is_empty() {
            meta["place"] = json!(place.trim().chars().take(200).collect::<String>());
        }
        if !details.trim().is_empty() {
            meta["details"] = json!(details.trim().chars().take(1000).collect::<String>());
        }
        let id = self.inner.queue_message_with(&chat_id, "event", String::new(), meta, None, vec![])?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// Makes an event with everything the website's can have (lib/types.ts: startsAt, eventEnds, allDay, repeat, tz, place, details,
    /// remind, guests, callUrl), its details in `meta_json`.
    pub fn send_event_with(&self, chat_id: String, meta_json: String) -> Result<String, EngineError> {
        let given: Value = serde_json::from_str(&meta_json).map_err(|_| fail("failed"))?;
        let mut meta = event_meta(&given)?;
        meta["key"] = json!(secret::new_key());
        let id = self.inner.queue_message_with(&chat_id, "event", String::new(), meta, None, vec![])?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// Changes an event this person made: its details are sealed afresh, under the key everyone's answers already use, so those
    /// stay. Shows at once.
    pub fn change_event(&self, message_id: String, meta_json: String) -> Result<(), EngineError> {
        let given: Value = serde_json::from_str(&meta_json).map_err(|_| fail("failed"))?;
        let next = event_meta(&given)?;
        self.inner.edit_event(&message_id, next);
        Ok(())
    }

    /// An event opened: its details, and everyone's answers counted from the sealed ones (or plain ones from before sealing).
    pub fn event(&self, message_id: String) -> Option<EventView> {
        let (raw, opened) = self.inner.store.message(&message_id)?;
        let m = opened.unwrap_or(raw.clone());
        let meta = m.get("meta")?;
        let key = s(meta, "key").to_string();
        let me = self.inner.copy.read().unwrap().me_id();
        let mut answers: HashMap<String, String> = HashMap::new();
        if let Some(Value::Object(plain)) = raw.get("meta").and_then(|x| x.get("rsvps")).or_else(|| meta.get("rsvps")) {
            for (who, c) in plain {
                if let Some(c) = c.as_str() {
                    answers.insert(who.clone(), c.to_string());
                }
            }
        }
        if let Some(Value::Object(sealed)) = raw.get("meta").and_then(|x| x.get("answers")).or_else(|| meta.get("answers")) {
            for (who, cipher) in sealed {
                let Some(open) = cipher.as_str().filter(|_| !key.is_empty()).and_then(|c| secret::open_with(&key, c)) else { continue };
                match open.get("choice").and_then(|c| c.as_str()) {
                    Some(c) if ["yes", "maybe", "no"].contains(&c) => {
                        answers.insert(who.clone(), c.to_string());
                    }
                    _ => {
                        answers.remove(who);
                    }
                }
            }
        }
        let pick = |want: &str| answers.iter().filter(|(_, c)| c.as_str() == want).map(|(w, _)| w.clone()).collect::<Vec<_>>();
        Some(EventView {
            title: s(meta, "title").to_string(),
            starts_at: i(meta, "startsAt"),
            ends_at: i(meta, "eventEnds"),
            place: s(meta, "place").to_string(),
            details: s(meta, "details").to_string(),
            going: pick("yes"),
            maybe: pick("maybe"),
            not_going: pick("no"),
            mine: answers.get(&me).cloned().unwrap_or_default(),
        })
    }

    /// Answers an event: "yes", "maybe" or "no", sealed with the event's key; None takes the answer back.
    pub async fn rsvp(&self, message_id: String, choice: Option<String>) -> Result<(), EngineError> {
        if let Some(c) = &choice {
            if !["yes", "maybe", "no"].contains(&c.as_str()) {
                return Err(fail("failed"));
            }
        }
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let (raw, opened) = inner.store.message(&message_id).ok_or_else(|| fail("chats.gone"))?;
                let key = opened.unwrap_or(raw).get("meta").map(|m| s(m, "key").to_string()).filter(|k| !k.is_empty()).ok_or_else(|| fail("message.notEvent"))?;
                let cipher = secret::seal_with(&key, &json!({ "choice": choice })).ok_or_else(|| fail("e2e.badKeys"))?;
                let me = inner.copy.read().unwrap().me_id();
                let res = inner.api.commit(&json!({ "type": "rsvp", "messageId": message_id, "userId": me, "cipher": cipher }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Sends a message with no file of its own: a place ("location", meta {place, lat, lng}), a person ("contact", meta
    /// {contactId}), one of Parley's stickers ("sticker", meta {sticker}), a business's catalogue item ("product", meta
    /// {product}), or a customer's words about one ("text" with meta {product}). Its details are sealed like any message's.
    pub fn send_kind(&self, chat_id: String, kind: String, body: String, meta_json: String, reply_to: Option<String>) -> Result<String, EngineError> {
        if !matches!(kind.as_str(), "location" | "contact" | "sticker" | "product" | "text") {
            return Err(fail("failed"));
        }
        let meta: Value = serde_json::from_str(&meta_json).map_err(|_| fail("failed"))?;
        let has = |k: &str| meta.get(k).map(|p| p.is_object()).unwrap_or(false);
        // A text with meta asks where someone is (location-ask.tsx), says who owes who (lib/ledger.ts), or carries an item asked about, or the update it answers (status-viewer.tsx sendReply, a mention's note).
        if (kind == "product" && !has("product")) || (kind == "text" && !has("product") && !has("status") && !has("statusMention") && meta.get("locAsk").is_none() && !is_money(&meta)) {
            return Err(fail("failed"));
        }
        let mut meta = meta;
        if kind == "text" && is_money(&meta) {
            meta["keep"] = json!(true);
        }
        let id = self.inner.queue_message_with(&chat_id, &kind, body, meta, reply_to, vec![])?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// Who owes who, from every chat (or one): the bills, the payments and the entries taken back (data/Ledger.kt works it out). A
    /// locked chat's are only shown for that chat.
    pub fn money_in(&self, chat_id: Option<String>) -> Vec<MessageRow> {
        self.inner.rows_across(chat_id.as_deref(), Across::Money, 20_000)
    }

    /// One tile of the map (lib/server/map-tiles.ts): streets as shapes, which the app draws itself. Through Parley's own server, so
    /// no map company learns who is looking where. Empty when it couldn't be had.
    pub async fn map_tile(&self, z: u32, x: u32, y: u32) -> Vec<u8> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.api.get_bytes(&format!("/api/map/t/{z}/{x}/{y}")).await.unwrap_or_default() }).await.unwrap_or_default()
    }

    /// Starts sharing this phone's live location in a chat for 15, 60 or 480 minutes (lib/message-meta.ts LIVE_DURATIONS): a
    /// location message whose later positions are sealed with a key of its own that the message carries. Returns its id.
    pub fn share_live_location(&self, chat_id: String, lat: f64, lng: f64, minutes: u32, reply_to: Option<String>, dest_json: Option<String>) -> Result<String, EngineError> {
        if ![15, 60, 480].contains(&minutes) || !lat.is_finite() || !lng.is_finite() || lat.abs() > 90.0 || lng.abs() > 180.0 {
            return Err(fail("location.liveLength"));
        }
        let now = self.inner.server_now();
        let meta = json!({ "place": "Live location", "lat": lat, "lng": lng, "live": { "until": now + minutes as i64 * 60_000, "at": now }, "key": secret::new_key() });
        let mut meta = meta;
        // "Until I arrive": where it stops by itself ({lat, lng, name?}), sealed in the message like the first position.
        if let Some(dest) = dest_json.and_then(|d| serde_json::from_str::<Value>(&d).ok()).filter(|d| d.is_object()) {
            meta["dest"] = dest;
        }
        let id = self.inner.queue_message_with(&chat_id, "location", String::new(), meta, reply_to, vec![])?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// A new position for one of this phone's live shares, sealed with the share's key (the server keeps only the sealed text).
    pub async fn live_position(&self, message_id: String, lat: f64, lng: f64) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let (raw, opened) = inner.store.message(&message_id).ok_or_else(|| fail("location.notLive"))?;
                let m = opened.as_ref().unwrap_or(&raw);
                let key = m.get("meta").and_then(|x| x.get("key")).and_then(|x| x.as_str()).ok_or_else(|| fail("location.notLive"))?.to_string();
                let cipher = secret::seal_with(&key, &json!({ "lat": lat, "lng": lng })).ok_or_else(|| fail("e2e.badEnvelope"))?;
                let res = inner.api.commit(&json!({ "type": "liveLocation", "messageId": message_id, "cipher": cipher, "at": inner.server_now() }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.want_sync();
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Stops one of this phone's live shares early.
    pub async fn stop_live(&self, message_id: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let res = inner.api.commit(&json!({ "type": "liveStop", "messageId": message_id, "at": inner.server_now() }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Sends a poll: its question and options sealed in the message, with a key of its own for the ballots.
    pub fn send_poll(&self, chat_id: String, question: String, options: Vec<String>, multi: bool) -> Result<String, EngineError> {
        let opts: Vec<Value> = options.iter().map(|o| o.trim()).filter(|o| !o.is_empty()).take(12).map(|o| json!({ "text": o.chars().take(100).collect::<String>(), "votes": [] })).collect();
        if question.trim().is_empty() || opts.len() < 2 {
            return Err(fail("thread.poll.needOptions"));
        }
        let meta = json!({ "question": question.trim().chars().take(255).collect::<String>(), "multi": multi, "options": opts, "key": secret::new_key() });
        let id = self.inner.queue_message_with(&chat_id, "poll", String::new(), meta, None, vec![])?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    // ----- Groups: who is in them, and changing that -----

    /// A group's name, description and members.
    pub fn group_info(&self, chat_id: String) -> Option<GroupInfo> {
        let copy = self.inner.copy.read().unwrap();
        let chat = copy.chat(&chat_id)?.clone();
        let me = copy.me_id();
        let admins = strs(&chat, "admins");
        let maker = s(&chat, "createdBy").to_string();
        let name = copy.names.get(&chat_id).cloned().unwrap_or_else(|| s(&chat, "name").to_string());
        let key = self.inner.e2e.plain_for(&format!("group:{chat_id}")).and_then(|p| p.get("meta").and_then(|m| m.get("key")).and_then(|k| k.as_str()).map(String::from));
        let description = match (s(&chat, "descriptionCipher"), &key) {
            ("", _) => s(&chat, "description").to_string(),
            (c, Some(k)) => secret::open_with(k, c).and_then(|v| v.as_str().map(String::from)).unwrap_or_default(),
            _ => String::new(),
        };
        let mut members: Vec<Member> = strs(&chat, "memberIds")
            .iter()
            .map(|id| {
                let person = if *id == me { copy.me.as_ref().map(|u| self.inner.person_of(u, &copy)) } else { copy.user(id).map(|u| self.inner.person_of(u, &copy)) };
                Member {
                    person: person.unwrap_or(Person { id: id.clone(), name: "Someone".into(), handle: String::new(), hue: 0, photo: String::new(), banner: String::new(), about: String::new(), online: false, mode: String::new(), last_seen: None, is_me: *id == me }),
                    admin: admins.contains(id),
                    maker: *id == maker,
                }
            })
            .collect();
        members.sort_by(|a, b| b.person.is_me.cmp(&a.person.is_me).then(b.admin.cmp(&a.admin)).then(a.person.name.to_lowercase().cmp(&b.person.name.to_lowercase())));
        Some(GroupInfo { name, description, i_am_admin: admins.contains(&me), encrypted: chat.get("nameCipher").is_some(), members })
    }

    /// Adds people to a group, with its key sealed to their devices so they can read its name and messages.
    pub async fn add_members(&self, chat_id: String, user_ids: Vec<String>) -> Result<Vec<String>, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let key = inner.e2e.plain_for(&format!("group:{chat_id}")).and_then(|p| p.get("meta").and_then(|m| m.get("key")).and_then(|k| k.as_str()).map(String::from));
                let mut args = vec![json!(chat_id), json!(user_ids)];
                if let Some(key) = key {
                    let res = inner.api.call("groupDevices", json!([chat_id, user_ids])).await.map_err(api_err)?;
                    if let Some(code) = failure_code(&res) {
                        return Err(fail(&code));
                    }
                    let devices: Vec<crate::e2e::Device> = serde_json::from_value(res.get("devices").cloned().unwrap_or(json!([]))).unwrap_or_default();
                    let payload = json!({ "v": ENVELOPE_VERSION, "body": "", "meta": { "key": key } });
                    args.push(json!(inner.e2e.seal_group_key(&payload, devices, Some(chat_id.clone())).await.map_err(|e| fail(&e.code))?));
                }
                let res = inner.api.call("addGroupMembers", Value::Array(args)).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                Ok(strs(&res, "added"))
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Approves or declines someone asking to join a group (join-requests.tsx): approving seals an encrypted group's key to their
    /// devices, as adding them does.
    pub async fn decide_join_request(&self, chat_id: String, user_id: String, approve: bool) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let mut args = vec![json!(chat_id), json!(user_id), json!(approve)];
                if approve {
                    if let Some(key) = inner.group_key(&chat_id) {
                        let res = inner.api.call("groupDevices", json!([chat_id, [user_id]])).await.map_err(api_err)?;
                        if let Some(code) = failure_code(&res) {
                            return Err(fail(&code));
                        }
                        let devices: Vec<crate::e2e::Device> = serde_json::from_value(res.get("devices").cloned().unwrap_or(json!([]))).unwrap_or_default();
                        let payload = json!({ "v": ENVELOPE_VERSION, "body": "", "meta": { "key": key } });
                        args.push(json!(inner.e2e.seal_group_key(&payload, devices, Some(chat_id.clone())).await.map_err(|e| fail(&e.code))?));
                    }
                }
                let res = inner.api.call("decideJoinRequest", Value::Array(args)).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Changes a group: "exit" (leave it), "removeMember" or "admin" (with `user_id`, and `value` for admin).
    pub async fn group_change(&self, chat_id: String, kind: String, user_id: String, value: bool) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let me = inner.copy.read().unwrap().me_id();
                let op = match kind.as_str() {
                    "exit" => json!({ "type": "exit", "chatId": chat_id, "userId": me, "message": null }),
                    "removeMember" => json!({ "type": "removeMember", "chatId": chat_id, "userId": user_id, "message": null }),
                    "admin" => json!({ "type": "admin", "chatId": chat_id, "userId": user_id, "value": value, "message": null }),
                    _ => return Err(fail("failed")),
                };
                let res = inner.api.commit(&op, &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// Renames a group (and changes its description), sealed under its key for an encrypted group.
    pub async fn edit_group(&self, chat_id: String, name: String, description: String) -> Result<(), EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let key = inner.e2e.plain_for(&format!("group:{chat_id}")).and_then(|p| p.get("meta").and_then(|m| m.get("key")).and_then(|k| k.as_str()).map(String::from));
                let name = name.trim().chars().take(100).collect::<String>();
                let description = description.trim().chars().take(500).collect::<String>();
                if name.is_empty() {
                    return Err(fail("chats.group.nameNeeded"));
                }
                let patch = match key {
                    Some(k) => json!({
                        "nameCipher": secret::seal_with(&k, &json!(name)).ok_or_else(|| fail("e2e.badKeys"))?,
                        "descriptionCipher": if description.is_empty() { String::new() } else { secret::seal_with(&k, &json!(description)).ok_or_else(|| fail("e2e.badKeys"))? },
                    }),
                    None => json!({ "name": name, "description": description }),
                };
                let res = inner.api.commit(&json!({ "type": "groupInfo", "chatId": chat_id, "patch": patch, "message": null }), &inner.client_id).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                inner.open_group_names().await;
                inner.notify(EngineEvent::ChatsChanged);
                Ok(())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// A message's details as this device opened them (JSON), "{}" when it isn't here.
    pub fn message_meta(&self, message_id: String) -> String {
        self.inner.store.message(&message_id).map(|(raw, opened)| opened.unwrap_or(raw).get("meta").cloned().unwrap_or(json!({})).to_string()).unwrap_or_else(|| "{}".into())
    }

    /// Forwards a message to other chats (at most five at once, lib/forwarding.ts), its files by the same keys, each copy
    /// counting one more forward inside its sealed details. A message forwarded many times goes to one chat at a time.
    pub fn forward(&self, message_id: String, chat_ids: Vec<String>) -> Result<u32, EngineError> {
        let (raw, opened) = self.inner.store.message(&message_id).ok_or_else(|| fail("chats.gone"))?;
        let m = opened.unwrap_or(raw);
        let kind = s(&m, "kind").to_string();
        if b(&m, "deleted") || matches!(kind.as_str(), "system" | "call" | "poll" | "event") {
            return Err(fail("forward.notThis"));
        }
        let before = m.get("meta").and_then(|x| x.get("forwards")).and_then(|x| x.as_i64()).unwrap_or(if b(&m, "forwarded") { 1 } else { 0 }).clamp(0, 1000);
        if chat_ids.is_empty() || chat_ids.len() > 5 || (before >= 5 && chat_ids.len() > 1) {
            return Err(fail("forward.tooMany"));
        }
        let mut meta = m.get("meta").cloned().unwrap_or(json!({}));
        if let Value::Object(o) = &mut meta {
            for k in SERVER_META.iter().chain(["rk", "forwards", "viewOnce", "edited", "pinned", "locAsk", "bill", "billPaid", "paid", "moneyOff", "keep"].iter()) {
                o.remove(*k);
            }
        }
        meta["forwards"] = json!(before + 1);
        let mut sent = 0;
        for chat in chat_ids {
            if self.inner.queue_message_full(&chat, &kind, s(&m, "body").to_string(), meta.clone(), None, vec![], true).is_ok() {
                sent += 1;
            }
        }
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(sent)
    }

    /// Tries a message that failed to send again.
    pub fn retry(&self, message_id: String) {
        let inner = self.inner.clone();
        self.rt.spawn(async move {
            if let Some((mut raw, _)) = inner.store.message(&message_id) {
                raw["ticks"] = json!("sending");
                let _ = inner.store.put_messages(&[(raw.clone(), Some(raw.clone()))]);
                let _ = inner.store.set("kv", &format!("outbox:{message_id}"), &raw);
                inner.change_outbox(|list| if !list.contains(&message_id) { list.push(message_id.clone()) });
                inner.notify(EngineEvent::MessagesChanged { chat_id: s(&raw, "chatId").to_string() });
            }
            inner.deliver_pending().await;
        });
    }

    /// A reaction from this person, or "" to take theirs back.
    pub fn react(&self, message_id: String, emoji: String) {
        self.inner.react(&message_id, &emoji);
    }

    /// Everything in a chat has been seen.
    pub fn mark_read(&self, chat_id: String) {
        let inner = self.inner.clone();
        self.rt.spawn(async move {
            let unread = {
                let copy = inner.copy.read().unwrap();
                copy.chat(&chat_id).map(|c| copy.unread(c)).unwrap_or(0)
            };
            if unread == 0 {
                return;
            }
            inner.copy.write().unwrap().fresh.remove(&chat_id);
            if inner.api.commit(&json!({ "type": "read", "chatId": chat_id }), &inner.client_id).await.is_err() {
                inner.want_sync();
                return;
            }
            // Read, on the server too: it shows now, and the sync that says the same can wait a little.
            if !inner.copy.read().unwrap().fresh.contains(&chat_id) {
                if let Some(c) = inner.copy.write().unwrap().chats.iter_mut().find(|c| s(c, "id") == chat_id) {
                    c["unread"] = json!(0);
                }
            }
            inner.notify(EngineEvent::ChatsChanged);
            inner.want_sync_after(900);
        });
    }

    /// Gone here at once; the server's copy (and, for everyone, the others') follows, when there is a connection.
    pub fn delete_message(&self, message_id: String, for_everyone: bool) {
        let Some((raw, opened)) = self.inner.store.message(&message_id) else { return };
        let was = json!({ "raw": raw, "opened": opened });
        self.inner.erased.lock().unwrap().insert(message_id.clone(), for_everyone);
        // One that never got through isn't tried again.
        if ["sending", "failed"].contains(&s(&raw, "ticks")) {
            self.inner.drop_outbox(&message_id);
        }
        if for_everyone {
            let mut gone = raw.clone();
            gone["deleted"] = json!(true);
            let _ = self.inner.store.put_messages(&[(gone.clone(), Some(gone))]);
        } else {
            let _ = self.inner.store.delete_message(&message_id);
        }
        self.inner.notify(EngineEvent::MessagesChanged { chat_id: s(&raw, "chatId").to_string() });
        self.inner.queue_op(json!({ "type": "delete", "messageId": message_id, "forEveryone": for_everyone }), was);
    }

    pub fn star(&self, message_id: String, value: bool) {
        let inner = self.inner.clone();
        // Shown at once; the server's copy follows with the next sync.
        if self.inner.store.set_flag(&message_id, "starred", value).is_ok() {
            if let Some((raw, _)) = self.inner.store.message(&message_id) {
                self.inner.notify(EngineEvent::MessagesChanged { chat_id: s(&raw, "chatId").to_string() });
            }
        }
        inner.queue_op(json!({ "type": "star", "messageId": message_id, "value": value }), Value::Null);
    }

    /// "Typing…" for the people in a chat; None when it stops.
    pub fn typing(&self, chat_id: String, kind: Option<String>) {
        let inner = self.inner.clone();
        let seq = self.inner.typing_seq.fetch_add(1, Ordering::SeqCst);
        self.rt.spawn(async move { inner.api.typing(&chat_id, kind.as_deref(), seq).await });
    }

    pub async fn find_people(&self, query: String) -> Vec<Person> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let res = inner.api.call("findPeople", json!([query])).await.unwrap_or(json!([]));
                let copy = inner.copy.read().unwrap();
                res.as_array().map(|a| a.iter().map(|u| inner.person_of(u, &copy)).collect()).unwrap_or_default()
            })
            .await
            .unwrap_or_default()
    }

    /// The one-to-one chat with someone, made if needed. Returns its id.
    pub async fn open_direct(&self, user_id: String) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt
            .spawn(async move {
                let res = inner.api.call("openDirect", json!([user_id])).await.map_err(api_err)?;
                if let Some(code) = failure_code(&res) {
                    return Err(fail(&code));
                }
                inner.sync().await;
                Ok(s(&res, "chatId").to_string())
            })
            .await
            .map_err(|_| fail("engine.stopped"))?
    }

    /// The safety number with the people in a chat.
    pub async fn safety_number(&self, user_ids: Vec<String>) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.e2e.safety_number(&user_ids).await.map_err(|e| fail(&e.code)) }).await.map_err(|_| fail("engine.stopped"))?
    }

    /// When someone's safety number changed, as this device saw it (their devices' keys changed), oldest first.
    pub fn key_notices(&self, user_id: String) -> Vec<i64> {
        if user_id == self.inner.copy.read().unwrap().me_id() {
            return Vec::new();
        }
        self.inner.e2e.key_notices(&user_id)
    }

    /// Whether someone's keys are in Parley's public key directory, checked now: when they were found there, 0 when the check failed
    /// (the keys may not be theirs), None when it couldn't be made.
    pub async fn directory_check(&self, user_id: String) -> Option<i64> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.e2e.directory_check(&user_id).await }).await.ok().flatten()
    }

    /// Reads every entry the directory holds for this account. "unknownDevice" when it lists a device this account doesn't have,
    /// another word when the directory itself doesn't add up; None when all is well, was told already, or couldn't be asked.
    pub async fn directory_audit(&self) -> Option<String> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.e2e.directory_audit().await }).await.ok().flatten()
    }

    /// Looks at someone's devices again now (as a chat with them opens), so a change of keys shows soon.
    pub async fn check_devices(&self, user_ids: Vec<String>) {
        let inner = self.inner.clone();
        let _ = self.rt.spawn(async move { inner.e2e.check_devices(&user_ids).await }).await;
    }

    /// Asks the server for what changed, now.
    pub async fn refresh(&self) {
        let inner = self.inner.clone();
        let _ = self.rt.spawn(async move { inner.sync().await }).await;
    }

    /// Starred messages, newest first: every chat's (None) or one chat's.
    pub fn starred(&self, chat_id: Option<String>) -> Vec<MessageRow> {
        let rows = self.inner.store.starred(chat_id.as_deref(), 500);
        let copy = self.inner.copy.read().unwrap();
        let me = copy.me_id();
        rows.into_iter().map(|(raw, opened)| self.inner.row_of(&raw, opened.as_ref(), &copy, &me)).collect()
    }

    /// Words found in one chat's messages, newest first.
    pub fn search_chat(&self, chat_id: String, text: String) -> Vec<MessageRow> {
        if text.trim().is_empty() {
            return Vec::new();
        }
        let ttl = self.inner.chat_timer(&chat_id);
        let now = self.inner.server_now();
        let rows: Vec<Value> = self.inner.store.search_in(Some(&chat_id), text.trim(), 500).into_iter().filter(|m| !expired(m, ttl, now)).collect();
        let copy = self.inner.copy.read().unwrap();
        let me = copy.me_id();
        rows.into_iter().map(|o| self.inner.row_of(&o, Some(&o), &copy, &me)).collect()
    }

    /// Pins or unpins a message for everyone in its chat, for a day, a week, a month or always. The pin travels as a message of
    /// its own (kind "pin"), sealed like any other, so the server never learns which message is pinned (lib/pins.ts).
    pub fn pin_message(&self, chat_id: String, message_id: String, value: bool, span: String) -> Result<String, EngineError> {
        let pin = if value {
            let span = if ["day", "week", "month", "always"].contains(&span.as_str()) { span } else { "always".to_string() };
            json!({ "target": message_id, "value": true, "span": span })
        } else {
            json!({ "target": message_id, "value": false })
        };
        let id = self.inner.queue_message(&chat_id, "pin", String::new(), json!({ "pin": pin }), None)?;
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.deliver_pending().await });
        Ok(id)
    }

    /// The messages pinned in a chat now, newest pin first, at most ten (lib/pins.ts pinnedNow): the latest change to each
    /// message wins, a timed pin ends by itself, and a deleted message is no longer pinned.
    pub fn pinned(&self, chat_id: String) -> Vec<MessageRow> {
        const MAX_PINS: usize = 10;
        let day = 24 * 3_600_000i64;
        let now = self.inner.server_now();
        let mut all: HashMap<String, (i64, Option<i64>)> = HashMap::new();
        let rows = self.inner.store.pins(&chat_id);
        for (raw, opened) in &rows {
            let m = opened.as_ref().unwrap_or(raw);
            let at = i(raw, "pinnedAt");
            if at > 0 && !b(m, "deleted") && s(m, "kind") != "pin" {
                let until = raw.get("pinnedUntil").and_then(|x| x.as_i64());
                all.insert(s(m, "id").to_string(), (at, until));
            }
        }
        for (raw, opened) in &rows {
            let Some(m) = opened.as_ref() else { continue };
            if s(m, "kind") != "pin" || b(m, "deleted") {
                continue;
            }
            let Some(pin) = m.get("meta").and_then(|x| x.get("pin")) else { continue };
            let target = s(pin, "target");
            if target.is_empty() || target.len() > 64 {
                continue;
            }
            let at = i(raw, "createdAt");
            if b(pin, "value") {
                let until = match s(pin, "span") {
                    "day" => Some(at + day),
                    "week" => Some(at + 7 * day),
                    "month" => Some(at + 30 * day),
                    _ => None,
                };
                all.insert(target.to_string(), (at, until));
            } else {
                all.remove(target);
            }
        }
        let copy = self.inner.copy.read().unwrap();
        let me = copy.me_id();
        let mut live: Vec<(i64, MessageRow)> = all
            .into_iter()
            .filter(|(_, (_, until))| until.map(|u| u > now).unwrap_or(true))
            .filter_map(|(id, (at, _))| {
                let (raw, opened) = self.inner.store.message(&id)?;
                let m = opened.as_ref().unwrap_or(&raw);
                if b(m, "deleted") || s(m, "chatId") != chat_id {
                    return None;
                }
                Some((at, self.inner.row_of(&raw, opened.as_ref(), &copy, &me)))
            })
            .collect();
        live.sort_by(|a, b| b.0.cmp(&a.0));
        live.into_iter().take(MAX_PINS).map(|(_, r)| r).collect()
    }

    /// A chat's media, links, docs or audio (`tab`), newest first, for the chat info's gallery. Gone ones (the chat's timer)
    /// are left out.
    pub fn shared(&self, chat_id: String, tab: String) -> Vec<MessageRow> {
        let (kinds, links): (&[&str], bool) = match tab.as_str() {
            "media" => (&["image", "video", "album"], false),
            "docs" => (&["document"], false),
            "audio" => (&["voice"], false),
            "links" => (&[], true),
            _ => return Vec::new(),
        };
        let ttl = self.inner.chat_timer(&chat_id);
        let now = self.inner.server_now();
        let rows = self.inner.store.shared(&chat_id, kinds, links, 1000);
        let copy = self.inner.copy.read().unwrap();
        let me = copy.me_id();
        rows.into_iter()
            .filter(|(raw, opened)| !expired(opened.as_ref().unwrap_or(raw), ttl, now))
            .filter(|(raw, opened)| !links || first_link(s(opened.as_ref().unwrap_or(raw), "body")).is_some())
            .map(|(raw, opened)| self.inner.row_of(&raw, opened.as_ref(), &copy, &me))
            .collect()
    }

    /// How many photos, videos, links and documents a chat holds, for the row that opens its gallery.
    pub fn shared_count(&self, chat_id: String) -> i32 {
        let ttl = self.inner.chat_timer(&chat_id);
        let now = self.inner.server_now();
        let live = |rows: Vec<(Value, Option<Value>)>, links: bool| {
            rows.iter()
                .filter(|(raw, opened)| {
                    let m = opened.as_ref().unwrap_or(raw);
                    !expired(m, ttl, now) && (!links || first_link(s(m, "body")).is_some())
                })
                .map(|(raw, opened)| if links { 1 } else { opened.as_ref().unwrap_or(raw).get("meta").and_then(|x| x.get("items")).and_then(|x| x.as_array()).map(|a| a.len().max(1)).unwrap_or(1) })
                .sum::<usize>() as i32
        };
        live(self.inner.store.shared(&chat_id, &["image", "video", "album", "document"], false, 5000), false) + live(self.inner.store.shared(&chat_id, &[], true, 5000), true)
    }

    /// What this device keeps (Settings → Storage and data, Saved here): {texts, media, docs, docBytes, statusesMine, statusesOthers}.
    pub fn saved_counts(&self) -> String {
        let (texts, media, docs, doc_bytes) = self.inner.store.saved_counts();
        let me = self.inner.copy.read().unwrap().me.as_ref().map(|m| s(m, "id").to_string()).unwrap_or_default();
        let statuses = self.inner.store.items("statuses");
        let mine = statuses.iter().filter(|x| s(x, "userId") == me).count();
        json!({ "texts": texts, "media": media, "docs": docs, "docBytes": doc_bytes, "statusesMine": mine, "statusesOthers": statuses.len() - mine }).to_string()
    }

    /// How far back a message sits from its chat's newest (1 for the newest), for jumping to it; None if it isn't kept here.
    pub fn position(&self, chat_id: String, message_id: String) -> Option<i64> {
        self.inner.store.position(&chat_id, &message_id)
    }

    /// Text search over the messages opened on this device.
    pub fn search(&self, text: String) -> Vec<MessageRow> {
        if text.trim().is_empty() {
            return Vec::new();
        }
        let now = self.inner.server_now();
        let rows: Vec<Value> = self.inner.store.search_in(None, text.trim(), 100).into_iter().filter(|m| !expired(m, self.inner.chat_timer(s(m, "chatId")), now)).collect();
        let copy = self.inner.copy.read().unwrap();
        let me = copy.me_id();
        rows.into_iter().map(|o| self.inner.row_of(&o, Some(&o), &copy, &me)).collect()
    }

    /// The archive (archive.rs): this person's own updates whose day is over, newest first. Their files are read with `media`.
    pub fn archive_list(&self) -> Vec<StatusView> {
        let now = self.inner.server_now();
        crate::archive::all(&self.inner.store).iter().filter(|u| now - i(u, "createdAt") >= crate::archive::LIVE_MS).map(|u| self.inner.archived_view(u)).collect()
    }

    /// Where a kept update's photo, clip or sound is on this device ("" when it has none here).
    pub fn archive_file(&self, id: String) -> String {
        let p = crate::archive::path(&self.inner.dir, &id, "file");
        if p.exists() { p.to_string_lossy().to_string() } else { String::new() }
    }

    /// Deletes updates from the archive, on every device of the account.
    pub fn archive_remove(&self, ids: Vec<String>) {
        crate::archive::remove(&self.inner.store, &self.inner.dir, &ids);
        self.inner.notify(EngineEvent::ChatsChanged);
        self.inner.archive_sync.store(true, Ordering::SeqCst);
        self.inner.archive_wanted.notify_one();
    }

    /// Everything in the archive deleted, those still up on the status too.
    pub fn archive_clear(&self) {
        self.archive_remove(crate::archive::all(&self.inner.store).iter().map(|u| s(u, "id").to_string()).collect());
    }

    /// A file's bytes from the server, opened with the key the message carried. `src` is the message's "/media/<id>".
    pub async fn media(&self, src: String) -> Result<Vec<u8>, EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.media(&src).await }).await.map_err(|_| fail("engine.stopped"))?
    }

    /// Someone's status updates, oldest first, opened with the keys sealed to this device.
    pub async fn statuses_of(&self, user_id: String) -> Vec<StatusView> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.statuses_of(&user_id).await }).await.unwrap_or_default()
    }

    /// This person has seen a status update.
    pub fn view_status(&self, id: String) {
        // Seen at once here, as the website marks it: the person's ring and the Updates list move it to Viewed straight away
        // rather than after the next sync.
        {
            let mut copy = self.inner.copy.write().unwrap();
            for st in copy.statuses.iter_mut() {
                if s(st, "id") == id {
                    st["viewed"] = json!(true);
                }
            }
        }
        self.inner.notify(EngineEvent::ChatsChanged);
        self.inner.queue_op(json!({ "type": "viewStatus", "id": id }), Value::Null);
    }

    /// The call history, newest first.
    pub fn calls(&self) -> Vec<CallRow> {
        let copy = self.inner.copy.read().unwrap();
        let mut rows: Vec<CallRow> = copy
            .calls
            .iter()
            .map(|c| {
                let uid = s(c, "userId").to_string();
                let u = copy.user(&uid);
                CallRow {
                    id: s(c, "id").to_string(),
                    name: u.map(|u| s(u, "name").to_string()).unwrap_or_default(),
                    hue: u.map(|u| i(u, "hue") as i32).unwrap_or(0),
                    photo: u.map(|u| s(u, "photo").to_string()).unwrap_or_default(),
                    media: s(c, "media").to_string(),
                    direction: s(c, "direction").to_string(),
                    result: s(c, "result").to_string(),
                    at: i(c, "at"),
                    duration_s: i(c, "duration"),
                    user_id: uid,
                    chat_id: s(c, "chatId").to_string(),
                    raw_json: c.to_string(),
                }
            })
            .collect();
        rows.sort_by(|a, b| b.at.cmp(&a.at));
        rows
    }

    /// Who has status updates up, newest first; this person's own first.
    pub fn status_people(&self) -> Vec<StatusPerson> {
        let copy = self.inner.copy.read().unwrap();
        let me = copy.me_id();
        let mut by: Vec<StatusPerson> = Vec::new();
        // Oldest first, so each person's pieces go round from the top in the order their updates were shared (StoryRing).
        let mut list: Vec<&Value> = copy.statuses.iter().collect();
        list.sort_by_key(|st| i(st, "createdAt"));
        for st in list {
            let uid = s(st, "userId").to_string();
            let at = i(st, "createdAt");
            let viewed = b(st, "viewed") || uid == me;
            let close = s(st, "audience") == "close";
            if let Some(p) = by.iter_mut().find(|p| p.user_id == uid) {
                p.count += 1;
                p.unseen += (!viewed) as i32;
                p.pieces.push(if viewed { '1' } else { '0' });
                if at >= p.latest_at {
                    p.latest_at = at;
                    p.close = close;
                }
            } else {
                let person = copy.user(&uid).map(|u| self.inner.person_of(u, &copy));
                by.push(StatusPerson {
                    name: person.as_ref().map(|p| p.name.clone()).unwrap_or_default(),
                    hue: person.as_ref().map(|p| p.hue).unwrap_or(0),
                    photo: person.as_ref().map(|p| p.photo.clone()).unwrap_or_default(),
                    count: 1,
                    unseen: (!viewed) as i32,
                    latest_at: at,
                    mine: uid == me,
                    pieces: if viewed { "1".into() } else { "0".into() },
                    close,
                    user_id: uid,
                });
            }
        }
        by.sort_by(|a, b| b.mine.cmp(&a.mine).then((b.unseen > 0).cmp(&(a.unseen > 0))).then(b.latest_at.cmp(&a.latest_at)));
        by
    }

    /// This install's push token (Firebase on Android, APNs on iPhone), for alerts while the app is closed. `seal_key` is the
    /// install's own 32-byte key (base64): the server seals each alert's words with it, so Google and Apple can't read them.
    /// `PUSH_LEVEL` tells the server what this app does with a push (lib/server/native-push.ts): 2 stops a ring when its call is over.
    pub async fn register_push(&self, platform: String, token: String, seal_key: String) -> bool {
        let inner = self.inner.clone();
        self.rt.spawn(async move { matches!(inner.api.call("registerNativePush", json!([platform, token, seal_key, PUSH_LEVEL])).await, Ok(v) if failure_code(&v).is_none()) }).await.unwrap_or(false)
    }

    /// Asks the account's other devices again for the messages from before this one.
    pub async fn ask_for_earlier(&self) -> bool {
        let inner = self.inner.clone();
        self.rt.spawn(async move { matches!(inner.api.call("requestHistory", json!([true])).await, Ok(v) if failure_code(&v).is_none()) }).await.unwrap_or(false)
    }

    pub fn device_id(&self) -> Option<String> {
        self.inner.store.get_str("kv", "deviceId")
    }
}

impl Engine {
    async fn group_action(&self, name: &'static str, args: Value) -> Result<String, EngineError> {
        let inner = self.inner.clone();
        self.rt.spawn(async move { inner.api.call(name, args).await.map(|v| v.to_string()).map_err(api_err) }).await.map_err(|_| fail("engine.stopped"))?
    }
}

impl Inner {
    fn notify(&self, ev: EngineEvent) {
        let l = self.listener.read().unwrap().clone();
        if let Some(l) = l {
            l.on_event(ev);
        }
    }

    pub fn server_now(&self) -> i64 {
        now_ms() + self.api.skew.load(Ordering::Relaxed)
    }

    // ----- The copy -----

    fn load_copy(&self) {
        let mut c = self.copy.write().unwrap();
        c.chats = self.store.items("chats");
        c.users = self.store.items("users");
        c.statuses = self.store.items("statuses");
        c.calls = self.store.items("calls");
        c.singles = self.store.singles();
        c.me = c.singles.get("me").cloned();
        c.cursor = self.store.meta("cursor").unwrap_or_default();
        c.presence = self
            .store
            .meta("presence")
            .and_then(|p| serde_json::from_str::<Vec<(String, bool, Value)>>(&p).ok())
            .map(|rows| rows.into_iter().map(|(id, on, last)| (id, (on, last))).collect())
            .unwrap_or_default();
        c.names = self.store.meta("names").and_then(|n| serde_json::from_str(&n).ok()).unwrap_or_default();
    }

    fn save_presence(&self, copy: &Copy) {
        let rows: Vec<(String, bool, Value)> = copy.presence.iter().map(|(k, (on, last))| (k.clone(), *on, last.clone())).collect();
        let _ = self.store.set_meta("presence", &serde_json::to_string(&rows).unwrap_or_default());
    }

    fn have(&self) -> Value {
        let copy = self.copy.read().unwrap();
        let pairs = |list: &Vec<Value>, hash: fn(&Value) -> String| -> Value { Value::Array(list.iter().map(|x| json!([s(x, "id"), hash(x)])).collect()) };
        let mut users = Map::new();
        for u in &copy.users {
            users.insert(s(u, "id").to_string(), json!(sync::user_hash(u)));
        }
        let mut one = Map::new();
        for key in SINGLE_KEYS {
            one.insert(key.to_string(), json!(single_hash(key, copy.singles.get(*key))));
        }
        let rows: Vec<(String, bool, Value)> = copy
            .users
            .iter()
            .map(|u| {
                let id = s(u, "id").to_string();
                let (on, last) = copy.presence.get(&id).cloned().unwrap_or((b(u, "online"), u.get("lastSeen").cloned().unwrap_or(Value::Null)));
                (id, on, last)
            })
            .collect();
        json!({
            "chats": pairs(&copy.chats, sync::chat_hash),
            "statuses": pairs(&copy.statuses, sync::status_hash),
            "calls": pairs(&copy.calls, sync::call_hash),
            "users": Value::Object(users),
            "one": Value::Object(one),
            "presence": sync::presence_hash(&rows),
        })
    }

    async fn after_sign_in(&self) -> Result<(), EngineError> {
        // The new session's account, and everything else about it, comes with the first full load.
        self.full_reload().await?;
        Ok(())
    }

    async fn start(self: &Arc<Self>) -> Result<(), EngineError> {
        if !self.api.cookies.has_session() {
            return Err(fail("session.signInAgain"));
        }
        let me = self.copy.read().unwrap().me_id();
        if me.is_empty() || self.copy.read().unwrap().cursor.is_empty() {
            self.full_reload().await?;
        }
        let me = self.copy.read().unwrap().me_id();
        self.e2e.own_device(&me).await.map_err(|e| fail(&e.code))?;
        // A device that has just registered offers to bring the messages from before it here, when another device of the
        // account could share them. Nothing is asked of that device until the person says so (earlier_ask).
        if self.e2e.take_new_registration().await {
            if let Ok(v) = self.api.call("earlierSource", json!([])).await {
                if failure_code(&v).is_none() && v.get("other").and_then(|o| o.as_bool()) == Some(true) {
                    let from = v.get("from").and_then(|f| f.as_str()).unwrap_or_default().to_string();
                    *self.earlier_offer.lock().unwrap() = Some(from.clone());
                    self.notify(EngineEvent::Link { json: json!({ "earlierOffer": { "from": from } }).to_string() });
                }
            }
        }
        if self.started.swap(true, Ordering::SeqCst) {
            self.want_sync();
            return Ok(());
        }
        let this = self.clone();
        tokio::spawn(async move { this.sync_worker().await });
        self.sync().await;
        self.e2e.take_group_keys().await;
        self.take_earlier().await;
        self.reopen_waiting().await;
        self.open_group_names().await;
        let this = self.clone();
        tokio::spawn(async move { this.keep_profile_keys().await });
        let this = self.clone();
        tokio::spawn(async move { this.live_loop().await });
        let this = self.clone();
        this.find_unsent();
        tokio::spawn(async move { this.sends_worker().await });
        let this = self.clone();
        tokio::spawn(async move { this.ops_worker().await });
        let this = self.clone();
        tokio::spawn(async move { this.archive_worker().await });
        self.sends_wanted.notify_one();
        self.ops_wanted.notify_one();
        self.archive_wanted.notify_one();
        Ok(())
    }

    async fn forget_account(&self) {
        self.e2e.forget().await;
        let _ = std::fs::remove_dir_all(format!("{}/imports", self.dir.trim_end_matches('/')));
        let _ = std::fs::remove_dir_all(format!("{}/cache/media", self.dir.trim_end_matches('/')));
        let _ = std::fs::remove_dir_all(format!("{}/archive", self.dir.trim_end_matches('/')));
        self.api.cookies.clear();
        self.ops.lock().unwrap().clear();
        let _ = self.store.set_meta("ops", "[]");
        *self.copy.write().unwrap() = Copy::default();
        self.started.store(false, Ordering::SeqCst);
        self.notify(EngineEvent::SignedOut);
    }

    /// Everything again, from the server (a first load, or a copy too old for a delta).
    async fn full_reload(&self) -> Result<(), EngineError> {
        let state = self.api.call("fetchState", json!([])).await.map_err(api_err)?;
        if state.get("me").is_none() {
            return Err(fail("session.signInAgain"));
        }
        let me_id = s(&state["me"], "id").to_string();
        // Another account's device data is never used for this one.
        if self.store.get_str("kv", "owner").map(|o| o != me_id).unwrap_or(false) {
            self.e2e.own_device(&me_id).await.map_err(|e| fail(&e.code))?;
        }
        let list = |k: &str| state.get(k).and_then(|x| x.as_array()).cloned().unwrap_or_default();
        let users: Vec<Value> = match state.get("users") {
            Some(Value::Object(m)) => m.values().cloned().collect(),
            _ => vec![],
        };
        {
            let mut c = self.copy.write().unwrap();
            c.chats = list("chats");
            c.statuses = list("statuses");
            self.archive_wanted.notify_one();
            c.calls = list("calls");
            c.users = users;
            c.singles.clear();
            for key in SINGLE_KEYS {
                if let Some(v) = state.get(*key) {
                    if !v.is_null() {
                        c.singles.insert(key.to_string(), v.clone());
                    }
                }
            }
            c.me = c.singles.get("me").cloned();
            c.presence = c.users.iter().map(|u| (s(u, "id").to_string(), (b(u, "online"), u.get("lastSeen").cloned().unwrap_or(Value::Null)))).collect();
            c.cursor = s(&state, "cursor").to_string();
            let _ = self.store.replace_items("chats", &c.chats);
            let _ = self.store.replace_items("statuses", &c.statuses);
            let _ = self.store.replace_items("calls", &c.calls);
            let _ = self.store.replace_items("users", &c.users);
            for key in SINGLE_KEYS {
                let _ = self.store.set_single(key, c.singles.get(*key));
            }
            self.save_presence(&c);
            let _ = self.store.set_meta("cursor", &c.cursor);
        }
        // Messages: every chat's newest page, replacing what was kept, with this device's own sends still on their way.
        let mut raws: Vec<Value> = Vec::new();
        if let Some(Value::Object(by_chat)) = state.get("messages") {
            for (chat, msgs) in by_chat {
                let _ = self.delete_chat_messages_keeping_sends(chat);
                if let Some(a) = msgs.as_array() {
                    raws.extend(a.iter().cloned());
                }
            }
        }
        self.e2e.own_device(&me_id).await.map_err(|e| fail(&e.code))?;
        self.open_and_store(raws).await;
        self.open_group_names().await;
        self.notify(EngineEvent::MeChanged);
        self.notify(EngineEvent::ChatsChanged);
        Ok(())
    }

    fn delete_chat_messages_keeping_sends(&self, chat: &str) -> Result<(), crate::store::StoreError> {
        let pending: Vec<(Value, Option<Value>)> = self.store.chat_messages(chat, None, 10_000).into_iter().filter(|(r, _)| s(r, "ticks") == "sending" || s(r, "ticks") == "failed").collect();
        self.store.delete_chat_messages(chat)?;
        self.store.put_messages(&pending)
    }

    fn want_sync(&self) {
        self.want_sync_after(0);
    }

    /// For what the server says has changed: at once, or about one each second while messages go back and forth.
    fn want_sync_paced(&self) {
        let talking = self.talked.lock().unwrap().is_some_and(|t| t.elapsed() < Duration::from_secs(2));
        self.want_sync_after(if talking { 900 } else { 0 });
    }

    fn want_sync_after(&self, gap_ms: u64) {
        self.sync_gap.fetch_min(gap_ms, Ordering::SeqCst);
        self.sync_wanted.notify_one();
    }

    async fn sync_worker(self: Arc<Self>) {
        let mut last: Option<std::time::Instant> = None;
        loop {
            self.sync_wanted.notified().await;
            // A burst of events makes one sync. Messages in a fast conversation, which have shown already (handle_event "ops"),
            // make one about each second, as each goes over the whole account; anything else asks for it sooner.
            loop {
                let since = last.map(|t| t.elapsed()).unwrap_or(Duration::MAX);
                // None said (it was taken by the sync before, just as this was asked for): now.
                let gap = self.sync_gap.load(Ordering::SeqCst);
                let left = Duration::from_millis(if gap == u64::MAX { 0 } else { gap }).saturating_sub(since);
                if left.is_zero() {
                    break;
                }
                tokio::select! {
                    _ = tokio::time::sleep(left) => {}
                    _ = self.sync_wanted.notified() => {}
                }
            }
            tokio::time::sleep(Duration::from_millis(60)).await;
            self.sync_gap.store(u64::MAX, Ordering::SeqCst);
            // One the line or the server dropped is asked for again: what it would have brought isn't said twice.
            let mut wait = 2;
            while !self.sync().await {
                if !self.started.load(Ordering::SeqCst) || !self.live.load(Ordering::SeqCst) {
                    break; // Asked for again when the stream opens ("hello").
                }
                tokio::time::sleep(Duration::from_secs(wait)).await;
                wait = (wait * 2).min(30);
            }
            last = Some(std::time::Instant::now());
        }
    }

    /// Asks the server for what changed since this copy's cursor, and folds it in.
    /// False when it didn't get through (no connection, a busy server).
    pub async fn sync(&self) -> bool {
        let _one = self.sync_lock.lock().await;
        let cursor = self.copy.read().unwrap().cursor.clone();
        if cursor.is_empty() {
            return self.full_reload().await.is_ok();
        }
        let me = self.copy.read().unwrap().me_id();
        let have = self.have();
        let fresh = self.copy.read().unwrap().fresh.clone();
        match self.api.sync(&cursor, &have, &me).await {
            SyncAnswer::Delta(delta) => {
                // The server's count of what waits says it from here.
                self.copy.write().unwrap().fresh.retain(|c| !fresh.contains(c));
                self.apply_delta(delta).await;
                self.open_drafts().await;
            }
            SyncAnswer::SignedOut => self.forget_account().await,
            SyncAnswer::Moved => {}
            SyncAnswer::Failed => return false,
        }
        true
    }

    async fn apply_delta(&self, delta: Value) {
        if delta.get("reset").and_then(|r| r.as_bool()) == Some(true) {
            let _ = self.full_reload().await;
            return;
        }
        let mut chats_changed = false;
        let mut me_changed = false;
        let mut singles_changed = false;
        {
            let mut c = self.copy.write().unwrap();
            fn apply_list(list: &mut Vec<Value>, d: &Value) -> bool {
                let set = d.get("set").and_then(|x| x.as_array()).cloned().unwrap_or_default();
                let ids: Option<Vec<String>> = d.get("ids").and_then(|x| x.as_array()).map(|a| a.iter().filter_map(|v| v.as_str().map(|s| s.to_string())).collect());
                if set.is_empty() && ids.is_none() {
                    return false;
                }
                let mut by_id: HashMap<String, Value> = list.drain(..).map(|v| (s(&v, "id").to_string(), v)).collect();
                let order: Vec<String> = match &ids {
                    Some(ids) => ids.clone(),
                    None => {
                        let mut o: Vec<String> = Vec::new();
                        // Keep the order held (set holds only changed items).
                        o.extend(by_id.keys().cloned());
                        o
                    }
                };
                let held_order: Vec<String> = if ids.is_none() { order } else { order };
                for item in set {
                    by_id.insert(s(&item, "id").to_string(), item);
                }
                let mut out = Vec::new();
                for id in held_order {
                    if let Some(v) = by_id.remove(&id) {
                        out.push(v);
                    }
                }
                // With ids, the list is exactly those: anything held that isn't among them has gone (a removed chat, an
                // expired update). Without, nothing was left out of the order above.
                if ids.is_none() {
                    out.extend(by_id.into_values());
                }
                *list = out;
                true
            }
            // Keep the held order for lists without ids: rebuild from the original order.
            fn apply_keyed(list: &mut Vec<Value>, d: Option<&Value>) -> bool {
                let Some(d) = d else { return false };
                if d.get("ids").is_some() {
                    return apply_list(list, d);
                }
                let set = d.get("set").and_then(|x| x.as_array()).cloned().unwrap_or_default();
                if set.is_empty() {
                    return false;
                }
                let mut fresh: HashMap<String, Value> = set.into_iter().map(|v| (s(&v, "id").to_string(), v)).collect();
                for item in list.iter_mut() {
                    if let Some(v) = fresh.remove(s(item, "id")) {
                        *item = v;
                    }
                }
                list.extend(fresh.into_values());
                true
            }
            if apply_keyed(&mut c.chats, delta.get("chats")) {
                chats_changed = true;
                let _ = self.store.replace_items("chats", &c.chats);
            }
            let me = c.me_id();
            let mine: Vec<(String, i64)> = c.statuses.iter().filter(|x| s(x, "userId") == me).map(|x| (s(x, "id").to_string(), i(x, "createdAt"))).collect();
            if apply_keyed(&mut c.statuses, delta.get("statuses")) {
                let _ = self.store.replace_items("statuses", &c.statuses);
                // One of this person's gone before its day is over was deleted: it leaves the archive too.
                let now = self.server_now();
                let gone: Vec<String> = mine.into_iter().filter(|(id, at)| now - at < crate::archive::LIVE_MS - 60_000 && !c.statuses.iter().any(|x| s(x, "id") == id)).map(|(id, _)| id).collect();
                if !gone.is_empty() {
                    crate::archive::remove(&self.store, &self.dir, &gone);
                    self.archive_sync.store(true, Ordering::SeqCst);
                }
                self.archive_wanted.notify_one();
            }
            if apply_keyed(&mut c.calls, delta.get("calls")) {
                // A call logged, or taken off: the Calls tab, the chat it stands in and that chat's line in the list read it again.
                chats_changed = true;
                let _ = self.store.replace_items("calls", &c.calls);
            }
            if let Some(u) = delta.get("users") {
                if apply_keyed(&mut c.users, Some(u)) {
                    chats_changed = true;
                    let _ = self.store.replace_items("users", &c.users);
                }
            }
            if let Some(Value::Object(one)) = delta.get("one") {
                for (k, v) in one {
                    if v.is_null() {
                        c.singles.remove(k);
                        let _ = self.store.set_single(k, None);
                    } else {
                        c.singles.insert(k.clone(), v.clone());
                        let _ = self.store.set_single(k, Some(v));
                    }
                    if k == "me" {
                        c.me = c.singles.get("me").cloned();
                        me_changed = true;
                    } else {
                        // Reminders, folders, the meet profile and the rest: the screens that read them read them again.
                        singles_changed = true;
                    }
                }
            }
            if let Some(Value::Array(rows)) = delta.get("presence") {
                c.presence = rows
                    .iter()
                    .filter_map(|r| {
                        let a = r.as_array()?;
                        Some((a.first()?.as_str()?.to_string(), (a.get(1).and_then(|x| x.as_i64()) == Some(1), a.get(2).cloned().unwrap_or(Value::Null))))
                    })
                    .collect();
                self.save_presence(&c);
                chats_changed = true;
            }
        }
        let mut touched: HashSet<String> = HashSet::new();
        if let Some(Value::Object(fresh)) = delta.get("fresh") {
            for chat in fresh.keys() {
                let _ = self.delete_chat_messages_keeping_sends(chat);
                touched.insert(chat.clone());
            }
        }
        if let Some(Value::Array(gone)) = delta.get("gone") {
            for g in gone {
                let (Some(chat), Some(id)) = (g.get(0).and_then(|x| x.as_str()), g.get(1).and_then(|x| x.as_str())) else { continue };
                if id.is_empty() {
                    let _ = self.store.delete_chat_messages(chat);
                } else {
                    let _ = self.store.delete_message(id);
                }
                touched.insert(chat.to_string());
            }
        }
        if let Some(Value::Array(msgs)) = delta.get("messages") {
            touched.extend(self.open_and_store(msgs.clone()).await);
        }
        if let Some(cur) = delta.get("cursor").and_then(|x| x.as_str()) {
            self.copy.write().unwrap().cursor = cur.to_string();
            let _ = self.store.set_meta("cursor", cur);
        }
        if chats_changed {
            self.open_group_names_only().await;
        }
        // Someone's sealed profile may have changed, or its key come (users and me ride in the delta's singles).
        if chats_changed || me_changed || delta.get("users").is_some() {
            self.open_profiles().await;
        }
        if me_changed || singles_changed {
            self.notify(EngineEvent::MeChanged);
        }
        if chats_changed || !touched.is_empty() {
            self.notify(EngineEvent::ChatsChanged);
        }
        for chat in touched {
            self.notify(EngineEvent::MessagesChanged { chat_id: chat });
        }
    }

    /// Opens messages as they came from the server and keeps them. Returns the chats they belong to.
    async fn open_and_store(&self, mut raws: Vec<Value>) -> HashSet<String> {
        raws.sort_by_key(|m| i(m, "createdAt"));
        let mut touched = HashSet::new();
        let mut batch: Vec<(Value, Option<Value>)> = Vec::new();
        for raw in raws {
            let id = s(&raw, "id").to_string();
            if id.is_empty() {
                continue;
            }
            touched.insert(s(&raw, "chatId").to_string());
            let held = self.store.message(&id);
            // An edit is opened afresh (its envelope is new); anything else opens from what was kept.
            let edited_again = b(&raw, "edited") && held.as_ref().map(|(r, _)| s(r, "cipher") != s(&raw, "cipher")).unwrap_or(true);
            let opened = self.open_message(&raw, edited_again).await;
            batch.push((raw, opened));
            if batch.len() >= 50 {
                self.keep_erased(&mut batch);
                let _ = self.store.put_messages(&batch);
                batch.clear();
            }
        }
        self.keep_erased(&mut batch);
        let _ = self.store.put_messages(&batch);
        touched
    }

    /// Messages on their way into the store that were deleted here meanwhile: deleted they stay (or out of it, for one deleted
    /// for this person only), so undoing something still being sent never flashes it back.
    fn keep_erased(&self, batch: &mut Vec<(Value, Option<Value>)>) {
        // A star just put on or taken off, still on its way: the server's copy from before it would flick it back.
        let stars: HashMap<String, bool> = self.ops.lock().unwrap().iter().filter(|e| s(&e["op"], "type") == "star").map(|e| (s(&e["op"], "messageId").to_string(), b(&e["op"], "value"))).collect();
        if !stars.is_empty() {
            for (raw, opened) in batch.iter_mut() {
                if let Some(on) = stars.get(s(raw, "id")).copied() {
                    raw["starred"] = json!(on);
                    if let Some(o) = opened {
                        o["starred"] = json!(on);
                    }
                }
            }
        }
        let mut erased = self.erased.lock().unwrap().clone();
        for e in self.ops.lock().unwrap().iter().filter(|e| s(&e["op"], "type") == "delete") {
            erased.insert(s(&e["op"], "messageId").to_string(), b(&e["op"], "forEveryone") && !b(&e["op"], "undo"));
        }
        if erased.is_empty() {
            return;
        }
        batch.retain(|(raw, _)| erased.get(s(raw, "id")) != Some(&false));
        for (raw, opened) in batch.iter_mut() {
            if erased.contains_key(s(raw, "id")) && !b(raw, "deleted") {
                raw["deleted"] = json!(true);
                *opened = Some(raw.clone());
            }
        }
    }

    /// A message as the screens show it: text and details opened, reactions opened. None while it can't be opened here.
    async fn open_message(&self, raw: &Value, fresh: bool) -> Option<Value> {
        let cipher = s(raw, "cipher").to_string();
        let mut out = raw.clone();
        if let Value::Object(m) = &mut out {
            m.remove("cipher");
        }
        if cipher.is_empty() || b(raw, "deleted") {
            return Some(self.with_reactions(out));
        }
        let id = s(raw, "id");
        let payload = if is_group_cipher(&cipher) {
            match self.e2e.open_group_message(id, s(raw, "chatId"), s(raw, "senderId"), &cipher, fresh).await {
                Some(p) => Some(p),
                None if fresh => self.e2e.plain_for(id),
                None => None,
            }
        } else {
            match self.e2e.open_envelope(id, s(raw, "senderId"), &cipher, fresh).await {
                Some(p) => Some(p),
                None if fresh => self.e2e.plain_for(id),
                None => None,
            }
        }?;
        out["body"] = payload.get("body").cloned().unwrap_or(json!(""));
        let mut meta = payload.get("meta").and_then(|m| m.as_object()).cloned().unwrap_or_default();
        if let Some(Value::Object(clear)) = raw.get("meta") {
            for (k, v) in clear {
                meta.insert(k.clone(), v.clone());
            }
        }
        meta.remove("undecryptable");
        out["meta"] = Value::Object(meta);
        Some(self.with_reactions(out))
    }

    fn reaction_key(&self, m: &Value) -> Option<String> {
        if let Some(rk) = m.get("meta").and_then(|x| x.get("rk")).and_then(|x| x.as_str()) {
            return Some(rk.to_string());
        }
        self.e2e.plain_for(s(m, "id")).and_then(|p| p.get("meta").and_then(|x| x.get("rk")).and_then(|x| x.as_str()).map(|s| s.to_string()))
    }

    fn with_reactions(&self, mut m: Value) -> Value {
        self.with_waiting(&mut m);
        let reacts = m.get("meta").and_then(|x| x.get("reacts")).and_then(|x| x.as_object()).cloned().unwrap_or_default();
        if reacts.is_empty() {
            return m;
        }
        let Some(key) = self.reaction_key(&m) else { return m };
        let sealed: HashSet<&String> = reacts.keys().collect();
        let mut out: Map<String, Value> = Map::new();
        if let Some(Value::Object(plain)) = m.get("reactions") {
            for (emoji, users) in plain {
                let left: Vec<Value> = users.as_array().map(|a| a.iter().filter(|u| u.as_str().map(|s| !sealed.contains(&s.to_string())).unwrap_or(false)).cloned().collect()).unwrap_or_default();
                if !left.is_empty() {
                    out.insert(emoji.clone(), Value::Array(left));
                }
            }
        }
        for (person, cipher) in &reacts {
            let emoji = secret::open_reaction(&key, cipher.as_str().unwrap_or(""));
            if !emoji.is_empty() {
                let entry = out.entry(emoji).or_insert_with(|| json!([]));
                if let Value::Array(a) = entry {
                    a.push(json!(person));
                }
            }
        }
        m["reactions"] = Value::Object(out);
        m
    }

    /// Messages that couldn't be opened, tried again (keys may have arrived since), newest first, a page at a time until a page
    /// opens nothing more (a batch of earlier messages can bring thousands).
    async fn answer_asked_again(&self, event: &Value) {
        let message_id = s(event, "messageId");
        let Some(mut kept) = self.e2e.plain_for(message_id) else { return };
        if let Some(gk) = self.e2e.group_key_for(message_id).await {
            kept["gk"] = gk;
        }
        if let Ok(cipher) = self.e2e.seal_for_device(&kept, s(event, "requester"), s(event, "device")).await {
            let _ = self.api.call("answerAgain", json!([s(event, "id"), cipher])).await;
        }
    }

    /// Whether the answer could be read.
    async fn take_answer(&self, event: &Value) -> bool {
        let Ok(res) = self.api.call("fetchResend", json!([s(event, "id")])).await else { return false };
        if failure_code(&res).is_some() {
            return false;
        }
        let sender = s(&res, "sender");
        let Some(payload) = self.e2e.open_envelope(s(&res, "messageId"), sender, s(&res, "cipher"), true).await else { return false };
        if let Some(gk) = payload.get("gk") {
            self.e2e.import_group_key(gk, sender).await;
        }
        true
    }

    async fn reopen_waiting(&self) {
        let mut touched = HashSet::new();
        let mut tried: HashSet<String> = HashSet::new();
        loop {
            let waiting: Vec<Value> = self.store.unopened(500).into_iter().filter(|m| !tried.contains(s(m, "id"))).collect();
            if waiting.is_empty() {
                break;
            }
            let mut opened_any = false;
            for raw in waiting {
                tried.insert(s(&raw, "id").to_string());
                if let Some(opened) = self.open_message(&raw, false).await {
                    let _ = self.store.set_opened(s(&raw, "id"), &opened);
                    touched.insert(s(&raw, "chatId").to_string());
                    opened_any = true;
                }
            }
            if !opened_any {
                break;
            }
        }
        for chat in &touched {
            self.notify(EngineEvent::MessagesChanged { chat_id: chat.clone() });
        }
        if !touched.is_empty() {
            self.notify(EngineEvent::ChatsChanged);
        }
    }

    /// Encrypted groups' names, opened with each group's key (lib/e2e/group.ts).
    async fn open_group_names(&self) {
        self.open_group_names_only().await;
        self.open_profiles().await;
    }

    async fn open_group_names_only(&self) {
        let chats: Vec<Value> = self.copy.read().unwrap().chats.iter().filter(|c| c.get("nameCipher").is_some()).cloned().collect();
        let mut names = HashMap::new();
        let mut photos = HashMap::new();
        for chat in chats {
            let id = s(&chat, "id").to_string();
            let cache = format!("group:{id}");
            let mut key = self.e2e.plain_for(&cache).and_then(|p| p.get("meta").and_then(|m| m.get("key")).and_then(|k| k.as_str()).map(|s| s.to_string()));
            if key.is_none() {
                let (env, from) = (s(&chat, "keyEnvelope"), s(&chat, "keyFrom"));
                if !env.is_empty() && !from.is_empty() {
                    key = self.e2e.open_envelope(&cache, from, env, false).await.and_then(|p| p.get("meta").and_then(|m| m.get("key")).and_then(|k| k.as_str()).map(|s| s.to_string()));
                }
            }
            if let Some(k) = key {
                // The group's photo, sealed under the same key as its name (set_chat_picture): its path, with its file's key kept.
                let photo_cipher = s(&chat, "photoCipher");
                if !photo_cipher.is_empty() {
                    if let Some(src) = self.open_photo_ref(&k, &format!("group:{id}"), photo_cipher) {
                        photos.insert(id.clone(), src);
                    }
                }
                if let Some(Value::String(name)) = secret::open_with(&k, s(&chat, "nameCipher")) {
                    names.insert(id, name);
                }
            }
        }
        let _ = self.store.set_meta("names", &serde_json::to_string(&names).unwrap_or_default());
        let mut copy = self.copy.write().unwrap();
        copy.names = names;
        copy.group_photos = photos;
    }

    /// Earlier messages another device of this account has sealed for this one: opened, kept, and acknowledged.
    async fn take_earlier(&self) -> usize {
        let me = self.copy.read().unwrap().me_id();
        let mut stored = 0;
        for _ in 0..200 {
            let Ok(res) = self.api.call("fetchHistoryBatches", json!([])).await else { break };
            let batches = res.get("batches").and_then(|b| b.as_array()).cloned().unwrap_or_default();
            if batches.is_empty() {
                break;
            }
            for b in batches {
                if let Some(n) = self.e2e.open_history_batch(s(&b, "cipher"), &me).await {
                    stored += n;
                }
                let acked = self.api.call("ackHistoryBatch", json!([s(&b, "requestId"), b.get("seq").cloned().unwrap_or(json!(0))])).await;
                if !matches!(&acked, Ok(v) if failure_code(v).is_none()) {
                    return stored;
                }
            }
        }
        stored
    }

    // ----- The live connection -----

    /// Until the stream is to be let go.
    async fn until_parked(&self) {
        while !self.parked.load(Ordering::SeqCst) {
            self.parked_changed.notified().await;
        }
    }

    async fn live_loop(self: Arc<Self>) {
        let mut backoff = 1u64;
        // What the app was last told: parked, it isn't told of a connection let go on purpose.
        let mut told = false;
        let me = self.copy.read().unwrap().me_id();
        // Says the device is still here every 45 seconds (the server lets a quiet stream go after two minutes).
        let this = self.clone();
        tokio::spawn(async move {
            loop {
                tokio::time::sleep(Duration::from_secs(45)).await;
                if !this.started.load(Ordering::SeqCst) {
                    return;
                }
                if this.live.load(Ordering::SeqCst) {
                    let _ = this.api.alive(&this.client_id, this.away.load(Ordering::SeqCst)).await;
                }
            }
        });
        loop {
            if !self.started.load(Ordering::SeqCst) {
                return;
            }
            while self.parked.load(Ordering::SeqCst) {
                self.parked_changed.notified().await;
                backoff = 1;
            }
            let (tx, mut rx) = tokio::sync::mpsc::unbounded_channel::<Value>();
            let this = self.clone();
            let handler = tokio::spawn(async move {
                while let Some(ev) = rx.recv().await {
                    this.handle_event(ev).await;
                    // Files to send back go on their own, so what else is heard isn't kept waiting for them.
                    let supply: Vec<String> = this.supply.lock().unwrap().drain(..).collect();
                    if !supply.is_empty() {
                        let this = this.clone();
                        tokio::spawn(async move {
                            let _one = this.supply_lock.lock().await;
                            for id in supply {
                                if id.is_empty() { this.answer_wanted().await } else { { this.send_file_back(&id, SEND_BACK_MOST).await; } }
                            }
                        });
                    }
                }
            });
            let events = self.api.events(&me, &self.client_id, self.away.load(Ordering::SeqCst), |ev| {
                if !self.live.swap(true, Ordering::SeqCst) {
                    self.notify(EngineEvent::Connection { online: true });
                    told = true;
                    backoff = 1;
                }
                let _ = tx.send(ev);
            });
            let result = tokio::select! {
                r = events => Some(r),
                _ = self.until_parked() => None,
            };
            drop(tx);
            let _ = handler.await;
            self.live.store(false, Ordering::SeqCst);
            let Some(result) = result else { continue };
            if told {
                told = false;
                self.notify(EngineEvent::Connection { online: false });
            }
            match result {
                Err(ApiError::SignedOut) => {
                    self.forget_account().await;
                    return;
                }
                Err(ApiError::Moved) => return,
                _ => {}
            }
            tokio::select! {
                _ = tokio::time::sleep(Duration::from_secs(backoff)) => backoff = (backoff * 2).min(15),
                _ = self.parked_changed.notified() => backoff = 1,
            }
        }
    }

    async fn handle_event(&self, ev: Value) {
        match s(&ev, "type") {
            "hello" => {
                // What others in this person's chats were waiting for before Parley opened here, asked once a run.
                if !self.supplied.swap(true, Ordering::SeqCst) {
                    self.supply.lock().unwrap().push(String::new());
                }
                // Connected: whatever happened while away comes with one sync, and whatever was written meanwhile goes.
                self.want_sync();
                self.sends_wanted.notify_one();
                self.ops_wanted.notify_one();
                self.archive_sync.store(true, Ordering::SeqCst);
                self.archive_wanted.notify_one();
            }
            "ops" => {
                // New messages open and show at once; everything else (and the cursor) comes with the sync that follows.
                let mut touched = HashSet::new();
                // Only messages, in chats held here: they show from this, and the sync can wait a little if one has just been.
                let mut calm = false;
                // Only messages in chats held here, and their ticks, keep a conversation's pace. Anything else (a chat not known yet,
                // a change to one, a reaction) is got at once.
                let mut other = true;
                if let Some(Value::Array(ops)) = ev.get("ops") {
                    {
                        let copy = self.copy.read().unwrap();
                        let known = |id: &str| copy.chats.iter().any(|c| s(c, "id") == id);
                        let said = |o: &Value| s(o, "type") == "insert" && o.get("message").is_some_and(|m| known(s(m, "chatId")));
                        calm = !ops.is_empty() && ops.iter().all(said);
                        other = !ops.iter().all(|o| said(o) || matches!(s(o, "type"), "ticks" | "read"));
                    }
                    if ops.iter().any(|o| s(o, "type") == "profileKeys") {
                        self.keep_profile_keys().await;
                    }
                    let inserts: Vec<Value> = ops.iter().filter(|o| s(o, "type") == "insert").filter_map(|o| o.get("message").cloned()).collect();
                    if !inserts.is_empty() {
                        let me = self.copy.read().unwrap().me_id();
                        let fresh: Vec<String> = ops.iter().filter(|o| s(o, "type") == "insert" && b(o, "bumpUnread")).filter_map(|o| o.get("message")).filter(|m| s(m, "senderId") != me && s(m, "kind") != "system" && !b(m, "deleted")).map(|m| s(m, "chatId").to_string()).collect();
                        touched = self.open_and_store(inserts).await;
                        self.copy.write().unwrap().fresh.extend(fresh);
                    }
                }
                // Delivered and read show as they are heard; the sync after them can wait its turn.
                for o in ev.get("ops").and_then(|o| o.as_array()).into_iter().flatten().filter(|o| s(o, "type") == "ticks") {
                    let ids: Vec<&str> = o.get("messageIds").and_then(|a| a.as_array()).map(|a| a.iter().filter_map(|x| x.as_str()).collect()).unwrap_or_default();
                    touched.extend(self.mark_ticks(&ids, s(o, "ticks"), o.get("at").and_then(|a| a.as_i64())));
                }
                for chat in &touched {
                    self.notify(EngineEvent::MessagesChanged { chat_id: chat.clone() });
                }
                if !touched.is_empty() {
                    self.notify(EngineEvent::ChatsChanged);
                }
                if calm {
                    *self.talked.lock().unwrap() = Some(std::time::Instant::now());
                }
                if other {
                    self.want_sync();
                } else {
                    self.want_sync_paced();
                }
            }
            "rev" => self.want_sync_paced(),
            "typing" => {
                let on = ev.get("on").and_then(|x| x.as_bool()).unwrap_or(false);
                self.notify(EngineEvent::Typing { chat_id: s(&ev, "chatId").to_string(), user_id: s(&ev, "userId").to_string(), kind: if on { Some(s(&ev, "kind").to_string()) } else { None } });
            }
            "groupKeys" => {
                if let Some(Value::Array(keys)) = ev.get("keys") {
                    let (stored, _) = self.e2e.store_group_keys(keys).await;
                    if stored > 0 {
                        self.reopen_waiting().await;
                    }
                }
            }
            "history" => {
                // A request from another device of this account, its end, or a batch on its way: the screens hear of each
                // (the ask to share, and the note while this device waits).
                if let Some(event) = ev.get("event") {
                    self.notify(EngineEvent::Link { json: json!({ "history": event }).to_string() });
                }
                if ev.get("event").and_then(|e| e.get("kind")).and_then(|k| k.as_str()) == Some("batch") {
                    if self.take_earlier().await > 0 {
                        self.reopen_waiting().await;
                        self.open_group_names().await;
                        self.notify(EngineEvent::ChatsChanged);
                    }
                }
            }
            // Someone couldn't open a message of this person's and asked for it again, or the answer to such an ask from here came
            // (lib/e2e/resend.ts). Any device that holds the words answers; without this one, an ask to someone who only has the
            // app was never answered.
            "resend" => {
                let Some(event) = ev.get("event") else { return };
                if s(event, "kind") == "request" {
                    self.answer_asked_again(event).await;
                } else if self.take_answer(event).await {
                    self.reopen_waiting().await;
                    self.notify(EngineEvent::ChatsChanged);
                }
            }
            // A message's file whose bytes have left the server (lib/server/file-supply.ts): someone in the chat wants it, and this
            // phone sends it back if it has it; or it is whole there again, and what waited for it opens it.
            "file" => {
                let id = s(&ev, "id").to_string();
                if b(&ev, "back") {
                    self.file_back(&id);
                } else {
                    self.supply.lock().unwrap().push(id);
                }
            }
            // Someone said hi (or answered, or took it back), and a comment on a channel's post that is open: the screens showing them
            // ask again.
            "connections" => self.notify(EngineEvent::Link { json: json!({ "connections": true }).to_string() }),
            "channel" => self.notify(EngineEvent::Link { json: json!({ "channelPost": s(&ev, "postId") }).to_string() }),
            "groupShare" => self.want_sync(),
            "vault" => {
                self.want_sync();
                let _ = self.account_key(false).await;
                self.open_profiles().await;
                // An imported chat brought in, changed or removed on another device.
                let _ = self.imports_sync().await;
                // A sound of the person's own made or deleted on another device.
                let _ = self.sounds_sync().await;
                // An update another device kept in the archive, or deleted from it.
                self.archive_sync.store(true, Ordering::SeqCst);
                self.archive_wanted.notify_one();
            }
            "call" => {
                if let Some(event) = ev.get("event").cloned() {
                    self.call_event(event).await;
                }
            }
            // Bump to share (lib/server/bump.ts): the server paired this phone with another that knocked at the same moment.
            "bump" => {
                if let Some(event) = ev.get("event") {
                    self.notify(EngineEvent::Link { json: json!({ "bump": event }).to_string() });
                }
            }
            // Linking a device (lib/server/device-link.ts): the code was used, the new session exists, or the request closed.
            "link" => {
                if let Some(event) = ev.get("event") {
                    self.notify(EngineEvent::Link { json: event.to_string() });
                }
            }
            "group" => {
                if let Some(mut event) = ev.get("event").cloned() {
                    // A mesh call's offer or answer is sealed to this person's devices by the one who sent it: opened here.
                    if s(&event, "kind") == "signal" {
                        let from = s(&event, "from").to_string();
                        let cipher = event.get("payload").map(|p| s(p, "cipher").to_string()).unwrap_or_default();
                        let Some(text) = self.e2e.open_signal(&cipher, &from).await else { return };
                        let Ok(payload) = serde_json::from_str::<Value>(&text) else { return };
                        if !matches!(s(&payload, "kind"), "offer" | "answer") {
                            return;
                        }
                        event["payload"] = payload;
                    }
                    self.notify(EngineEvent::Group { json: event.to_string() });
                }
            }
            _ => {}
        }
    }

    /// A call event from the server: a ring is noted (whose call it is) and passed on with the signals the caller sent while it
    /// rang; a signal is opened as the other person's before it is passed on; the end of a call forgets it.
    async fn call_event(&self, mut event: Value) {
        let call_id = s(&event, "callId").to_string();
        match s(&event, "kind") {
            "ring" => {
                let from = event.get("from").map(|f| s(f, "id").to_string()).unwrap_or_default();
                if from.is_empty() {
                    return;
                }
                self.calls.lock().unwrap().insert(call_id.clone(), from);
                let early = event.get("early").and_then(|e| e.as_array()).cloned().unwrap_or_default();
                // A screened call: what the caller said they're calling about, opened for the ring.
                let sealed = event.get("reason").and_then(|r| r.as_str()).filter(|r| !r.is_empty()).map(|r| json!({ "kind": "sealed", "cipher": r }));
                let reason = match sealed {
                    Some(sealed) => self.open_signal(&call_id, &sealed).await.map(|p| s(&p, "text").chars().take(300).collect::<String>()),
                    None => None,
                };
                if let Value::Object(m) = &mut event {
                    m.remove("early");
                    m.insert("reason".into(), json!(reason.unwrap_or_default()));
                }
                self.notify(EngineEvent::Call { json: event.to_string() });
                for sealed in early {
                    if let Some(payload) = self.open_signal(&call_id, &sealed).await {
                        self.notify(EngineEvent::Call { json: json!({ "kind": "signal", "callId": call_id, "payload": payload }).to_string() });
                    }
                }
            }
            "signal" => {
                let Some(sealed) = event.get("payload").cloned() else { return };
                if let Some(payload) = self.open_signal(&call_id, &sealed).await {
                    self.notify(EngineEvent::Call { json: json!({ "kind": "signal", "callId": call_id, "payload": payload }).to_string() });
                }
            }
            "live" => {
                if let Some(with) = event.get("with").map(|w| s(w, "id").to_string()).filter(|w| !w.is_empty()) {
                    self.calls.lock().unwrap().insert(call_id.clone(), with);
                }
                // Whether the device the call is on is this one, or another of this person's ("unknown" from an older browser).
                let on = match s(&event, "tab") {
                    "" => "unknown",
                    t if t == self.client_id => "here",
                    _ => "elsewhere",
                };
                event["on"] = json!(on);
                self.notify(EngineEvent::Call { json: event.to_string() });
            }
            "ended" | "declined" => {
                self.calls.lock().unwrap().remove(&call_id);
                self.notify(EngineEvent::Call { json: event.to_string() });
            }
            _ => self.notify(EngineEvent::Call { json: event.to_string() }),
        }
    }

    /// Seals one signal for the other person's devices (lib/call-signal.ts sealCallSignal): {kind:"sealed", cipher}.
    async fn seal_signal(&self, call_id: &str, payload_json: &str) -> Result<Value, String> {
        let other = self.calls.lock().unwrap().get(call_id).cloned().ok_or("calls.gone")?;
        let payload: Value = serde_json::from_str(payload_json).map_err(|_| "calls.badSignal".to_string())?;
        let cipher = self.e2e.seal_signal(&payload.to_string(), &other).await.map_err(|e| e.code)?;
        if cipher.len() > 200_000 {
            return Err("calls.badSignal".into());
        }
        Ok(json!({ "kind": "sealed", "cipher": cipher }))
    }

    /// Opens a signal sealed by the other person in a call. None when this device can't read it, or it isn't one.
    async fn open_signal(&self, call_id: &str, sealed: &Value) -> Option<Value> {
        if s(sealed, "kind") != "sealed" {
            return None;
        }
        let other = self.calls.lock().unwrap().get(call_id).cloned()?;
        let text = self.e2e.open_signal(s(sealed, "cipher"), &other).await?;
        let payload: Value = serde_json::from_str(&text).ok()?;
        matches!(s(&payload, "kind"), "offer" | "answer" | "ice" | "video" | "mic" | "react" | "hand" | "restart" | "reason").then_some(payload)
    }

    // ----- Sending -----

    fn queue_message(&self, chat_id: &str, kind: &str, body: String, meta: Value, reply_to: Option<String>) -> Result<String, EngineError> {
        self.queue_message_with(chat_id, kind, body, meta, reply_to, Vec::new())
    }

    /// Bytes sealed into the outbox. More than one request may carry go as a file does, in parts.
    fn seal_bytes(&self, dir: &str, bytes: &[u8], mime: &str) -> Result<(String, Value), EngineError> {
        if bytes.len() > crate::media::SINGLE_FILE_BYTES {
            let path = format!("{dir}/{}.new", crate::b64::random_id(16));
            std::fs::write(&path, bytes).map_err(|_| fail("store"))?;
            return self.seal_out(dir, &path, mime, bytes.len());
        }
        let (sealed, record) = crate::media::seal_file(bytes, mime).ok_or_else(|| fail("media.seal"))?;
        let media_id = crate::b64::random_id(16);
        std::fs::write(format!("{dir}/{media_id}"), &sealed).map_err(|_| fail("store"))?;
        self.store.set("media", &media_id, &record).map_err(|_| fail("store"))?;
        Ok((media_id.clone(), json!({ "id": media_id })))
    }

    /// A file on this phone sealed into the outbox (whole, or kept to be sealed in parts as it goes up): its media id, and its place in
    /// a message's list of files.
    fn seal_out(&self, dir: &str, path: &str, mime: &str, size: usize) -> Result<(String, Value), EngineError> {
        let media_id = crate::b64::random_id(16);
        if size <= crate::media::SINGLE_FILE_BYTES {
            let bytes = std::fs::read(path).map_err(|_| fail("media.lost"))?;
            let (sealed, record) = crate::media::seal_file(&bytes, mime).ok_or_else(|| fail("media.seal"))?;
            std::fs::write(format!("{dir}/{media_id}"), &sealed).map_err(|_| fail("store"))?;
            self.store.set("media", &media_id, &record).map_err(|_| fail("store"))?;
            return Ok((media_id.clone(), json!({ "id": media_id })));
        }
        let (_, record) = crate::media::Parted::new(size, mime);
        let kept = format!("{dir}/{media_id}.plain");
        if std::fs::rename(path, &kept).is_err() {
            std::fs::copy(path, &kept).map_err(|_| fail("store"))?;
        }
        self.store.set("media", &media_id, &record).map_err(|_| fail("store"))?;
        Ok((media_id.clone(), json!({ "id": media_id, "big": true })))
    }

    fn queue_message_with(&self, chat_id: &str, kind: &str, body: String, meta: Value, reply_to: Option<String>, files: Vec<Value>) -> Result<String, EngineError> {
        self.queue_message_full(chat_id, kind, body, meta, reply_to, files, false)
    }

    #[allow(clippy::too_many_arguments)]
    fn queue_message_full(&self, chat_id: &str, kind: &str, body: String, meta: Value, reply_to: Option<String>, files: Vec<Value>, forwarded: bool) -> Result<String, EngineError> {
        let me = self.copy.read().unwrap().me_id();
        if me.is_empty() {
            return Err(fail("session.signInAgain"));
        }
        if self.copy.read().unwrap().chat(chat_id).is_none() {
            if self.broadcast_list(chat_id).is_none() {
                return Err(fail("chats.gone"));
            }
            // A broadcast list sends words, photos and voice messages (lib/groups.ts BROADCAST_KINDS), and nothing that opens once.
            if !matches!(kind, "text" | "image" | "album" | "voice") {
                return Err(fail("broadcast.kinds"));
            }
            if meta.get("viewOnce").map(sync::truthy).unwrap_or(false) {
                return Err(fail("broadcast.viewOnce"));
            }
        }
        let mut meta = meta;
        if kind != "system" {
            meta["rk"] = json!(secret::new_key());
        }
        let message = json!({
            "id": uuid(),
            "chatId": chat_id,
            "senderId": me,
            "kind": kind,
            "body": body,
            "meta": meta,
            "replyToId": reply_to,
            "forwarded": forwarded,
            "createdAt": self.server_now(),
            "ticks": "sending",
            "starred": false,
            "deleted": false,
            "edited": false,
            "reactions": {},
        });
        let id = s(&message, "id").to_string();
        let mut queued = message.clone();
        if !files.is_empty() {
            queued["_files"] = json!(files);
        }
        self.store.set("kv", &format!("outbox:{id}"), &queued).map_err(|_| fail("store"))?;
        self.store.put_messages(&[(message.clone(), Some(message))]).map_err(|_| fail("store"))?;
        // On the list last: from then on it may go at any moment, and what is kept of it must not be put back to "sending" after.
        self.change_outbox(|list| list.push(id.clone()));
        self.notify(EngineEvent::MessagesChanged { chat_id: chat_id.to_string() });
        self.notify(EngineEvent::ChatsChanged);
        Ok(id)
    }

    /// Sends what is waiting in the outbox, in order. One at a time, so messages arrive in the order they were written.
    /// The card for a link: the server fetches the page for the link alone (linkPreviewFor), keeping nothing. A link that had
    /// no card can be asked again; one that had is kept ten minutes. Off when the sender's Link previews setting is off.
    async fn link_card(&self, url: &str) -> Option<Value> {
        let cell = {
            let mut cards = self.cards.lock().unwrap();
            cards.retain(|_, (at, cell)| at.elapsed() < std::time::Duration::from_secs(600) && !matches!(cell.get(), Some(None)));
            if cards.len() > 50 {
                if let Some(k) = cards.iter().min_by_key(|(_, (at, _))| *at).map(|(k, _)| k.clone()) {
                    cards.remove(&k);
                }
            }
            cards.entry(url.to_string()).or_insert_with(|| (std::time::Instant::now(), Arc::new(tokio::sync::OnceCell::new()))).1.clone()
        };
        cell.get_or_init(|| async {
            let res = tokio::time::timeout(std::time::Duration::from_secs(8), self.api.call("linkPreviewFor", json!([url]))).await;
            match res {
                Ok(Ok(card)) if card.get("url").and_then(|u| u.as_str()).is_some() && card.get("title").is_some() => Some(card),
                _ => None,
            }
        })
        .await
        .clone()
    }

    fn draft_is_newest(&self, chat_id: &str, turn: u64) -> bool {
        self.draft_turns.lock().unwrap().get(chat_id).copied() == Some(turn)
    }

    /// Keeps a chat's draft: here at once (so it is there with no connection too), then on the server, sealed. `due` marks one the
    /// server doesn't have yet; it is sent again after a sync.
    async fn set_draft(&self, chat_id: &str, text: &str, turn: u64) {
        let key = format!("draft:{chat_id}");
        if !self.draft_is_newest(chat_id, turn) {
            return;
        }
        let _ = self.store.set("kv", &key, &json!({ "cipher": "", "body": text, "due": true }));
        self.notify(EngineEvent::ChatsChanged);
        self.send_draft(chat_id, text, turn).await;
    }

    async fn send_draft(&self, chat_id: &str, text: &str, turn: u64) {
        let _one = self.draft_lock.lock().await;
        if !self.draft_is_newest(chat_id, turn) {
            return;
        }
        self.drafts_due.lock().unwrap().insert(chat_id.to_string(), turn);
        let me = self.copy.read().unwrap().me_id();
        let cipher = if text.trim().is_empty() {
            String::new()
        } else {
            let payload = json!({ "v": ENVELOPE_VERSION, "body": text, "meta": {} });
            let Ok(cipher) = self.e2e.seal_for(&payload, &[me], true).await else { return };
            cipher
        };
        let sent = self.api.commit(&json!({ "type": "chat", "chatId": chat_id, "patch": { "draftCipher": cipher } }), &self.client_id).await.is_ok();
        if !self.draft_is_newest(chat_id, turn) {
            return;
        }
        if !sent {
            return;
        }
        {
            let mut c = self.copy.write().unwrap();
            if let Some(chat) = c.chats.iter_mut().find(|x| s(x, "id") == chat_id) {
                chat["draftCipher"] = json!(cipher);
            }
        }
        // This device can't open what it sealed for the others, so it keeps the words with the envelope.
        let _ = if cipher.is_empty() { self.store.delete("kv", &format!("draft:{chat_id}")) } else { self.store.set("kv", &format!("draft:{chat_id}"), &json!({ "cipher": cipher, "body": text })) };
        self.drafts_due.lock().unwrap().remove(chat_id);
        self.notify(EngineEvent::ChatsChanged);
    }

    /// Drafts the server couldn't be given when they were written, sent now.
    async fn send_due_drafts(&self) {
        let due: Vec<(String, u64)> = self.drafts_due.lock().unwrap().iter().map(|(k, t)| (k.clone(), *t)).collect();
        for (id, turn) in due {
            let Some(kept) = self.store.get("kv", &format!("draft:{id}")) else { continue };
            self.send_draft(&id, s(&kept, "body"), turn).await;
        }
    }

    /// Opens drafts written on this person's other devices (each envelope once; the words are kept with it).
    async fn open_drafts(&self) {
        self.send_due_drafts().await;
        let me = self.copy.read().unwrap().me_id();
        let waiting: Vec<(String, String)> = {
            let c = self.copy.read().unwrap();
            c.chats
                .iter()
                .filter_map(|chat| {
                    let cipher = s(chat, "draftCipher");
                    if cipher.is_empty() {
                        return None;
                    }
                    let id = s(chat, "id").to_string();
                    let kept = self.store.get("kv", &format!("draft:{id}"));
                    if kept.map(|k| b(&k, "due") || s(&k, "cipher") == cipher).unwrap_or(false) { None } else { Some((id, cipher.to_string())) }
                })
                .collect()
        };
        if waiting.is_empty() {
            return;
        }
        for (id, cipher) in waiting {
            // One this device can't read (written before it existed) is kept as empty, so it isn't tried again.
            let body = self.e2e.open_sealed(&cipher, &me).await.map(|p| s(&p, "body").to_string()).unwrap_or_default();
            let _ = self.store.set("kv", &format!("draft:{id}"), &json!({ "cipher": cipher, "body": body }));
        }
        self.notify(EngineEvent::ChatsChanged);
    }

    /// Moves messages on to a tick, never back; the chats they are in.
    fn mark_ticks(&self, ids: &[&str], ticks: &str, at: Option<i64>) -> HashSet<String> {
        let rank = |t: &str| match t {
            "sent" => 1,
            "delivered" => 2,
            "read" => 3,
            _ => 0,
        };
        let mut rows = Vec::new();
        let mut chats = HashSet::new();
        for id in ids {
            let Some((mut raw, mut opened)) = self.store.message(id) else { continue };
            if rank(s(&raw, "ticks")) >= rank(ticks) || s(&raw, "ticks") == "failed" {
                continue;
            }
            for m in std::iter::once(&mut raw).chain(opened.as_mut()) {
                m["ticks"] = json!(ticks);
                if let (Some(at), true) = (at, rank(ticks) > 1) {
                    if !m.get("ticksAt").is_some_and(|t| t.is_object()) {
                        m["ticksAt"] = json!({});
                    }
                    m["ticksAt"][ticks] = json!(at);
                }
            }
            chats.insert(s(&raw, "chatId").to_string());
            rows.push((raw, opened));
        }
        if !rows.is_empty() {
            let _ = self.store.put_messages(&rows);
        }
        chats
    }

    async fn deliver_pending(&self) {
        let _one = self.send_lock.lock().await;
        loop {
            let list = self.outbox();
            // In the order they were written, but a place goes ahead of a photo or a video still on its way up: it weighs nothing, and
            // where someone is now is no use once their video has gone.
            let place = list.iter().find(|id| self.store.get("kv", &format!("outbox:{id}")).is_some_and(|m| s(&m, "kind") == "location"));
            let Some(id) = place.or(list.first()).cloned() else { return };
            let Some(message) = self.store.get("kv", &format!("outbox:{id}")) else {
                self.drop_outbox(&id);
                continue;
            };
            match self.deliver(&message).await {
                Ok(()) => {
                    // The server has it: its tick shows now, not with the sync after, which waits its turn in a fast conversation.
                    self.mark_ticks(&[id.as_str()], "sent", None);
                    self.drop_outbox(&id);
                    self.notify(EngineEvent::MessagesChanged { chat_id: s(&message, "chatId").to_string() });
                    self.want_sync_paced();
                    *self.talked.lock().unwrap() = Some(std::time::Instant::now());
                }
                Err(code) if not_now(&code) => {
                    // No connection: tried again when it comes back, and every so often until then (sends_worker).
                    return;
                }
                Err(_) => {
                    let mut failed = message.clone();
                    failed["ticks"] = json!("failed");
                    let mut one = vec![(failed.clone(), Some(failed))];
                    self.keep_erased(&mut one);
                    let _ = self.store.put_messages(&one);
                    self.drop_outbox(&id);
                    self.notify(EngineEvent::MessagesChanged { chat_id: s(&message, "chatId").to_string() });
                }
            }
        }
    }

    fn drop_outbox(&self, id: &str) {
        self.change_outbox(|list| list.retain(|x| x != id));
        let _ = self.store.delete("kv", &format!("outbox:{id}"));
        // A reaction to it, or an edit, may have been waiting for it to go.
        self.ops_wanted.notify_one();
    }

    /// Changes the list of what waits to go. One at a time: a message written as another finishes going would otherwise be written over
    /// by the list without it, and stay "sending" for good.
    fn change_outbox(&self, change: impl FnOnce(&mut Vec<String>)) {
        let _one = self.outbox_lock.lock().unwrap_or_else(|e| e.into_inner());
        let mut list = self.outbox();
        change(&mut list);
        let _ = self.store.set_meta("outbox", &serde_json::to_string(&list).unwrap());
    }

    /// Messages kept to be sent that the list has lost (an older version could, or the app stopped between the two): back on it, oldest
    /// first. As the app starts.
    fn find_unsent(&self) {
        let mut lost: Vec<(i64, String)> = self.store.entries_page("kv", None, 10_000, "outbox:").into_iter().filter_map(|(k, kept)| Some((i(&kept, "createdAt"), k.strip_prefix("outbox:")?.to_string()))).collect();
        lost.sort();
        self.change_outbox(|list| for (_, id) in lost { if !list.contains(&id) { list.push(id) } });
    }

    fn outbox(&self) -> Vec<String> {
        self.store.meta("outbox").and_then(|l| serde_json::from_str(&l).ok()).unwrap_or_default()
    }

    /// Tries the outbox again when something asks for it (the connection is back, the app starts), and while anything is still
    /// in it: after 3 seconds, then less and less often, up to once a minute.
    async fn sends_worker(self: Arc<Self>) {
        let mut wait = 3;
        loop {
            if self.outbox().is_empty() {
                self.sends_wanted.notified().await;
                wait = 3;
            } else {
                tokio::select! {
                    _ = self.sends_wanted.notified() => wait = 3,
                    _ = tokio::time::sleep(Duration::from_secs(wait)) => wait = (wait * 2).min(60),
                }
            }
            if !self.started.load(Ordering::SeqCst) {
                return;
            }
            self.deliver_pending().await;
        }
    }

    // ----- Changes still to reach the server -----

    /// Puts a change on the list and asks for it to go. A later change to the same thing takes the place of an earlier one
    /// (the last reaction, the last edit), except that a chat's changes are put together. `was`: what to put back if the
    /// server says no.
    fn queue_op(&self, mut op: Value, mut was: Value) {
        {
            let mut ops = self.ops.lock().unwrap();
            let of = |o: &Value| (s(o, "type").to_string(), s(o, "messageId").to_string(), s(o, "chatId").to_string(), s(o, "id").to_string());
            if let Some(at) = ops.iter().position(|e| of(&e["op"]) == of(&op)) {
                let earlier = ops.remove(at);
                if s(&op, "type") == "chat" {
                    let mut patch = earlier["op"]["patch"].as_object().cloned().unwrap_or_default();
                    patch.extend(op["patch"].as_object().cloned().unwrap_or_default());
                    op["patch"] = Value::Object(patch);
                }
                // The oldest is what the server still has.
                was = earlier["was"].clone();
            }
            ops.push(json!({ "n": uuid(), "op": op, "was": was }));
            self.keep_ops(&ops);
        }
        self.ops_wanted.notify_one();
    }

    fn keep_ops(&self, ops: &[Value]) {
        let _ = self.store.set_meta("ops", &Value::Array(ops.to_vec()).to_string());
    }

    async fn ops_worker(self: Arc<Self>) {
        let mut wait = 3;
        loop {
            if self.ops.lock().unwrap().is_empty() {
                self.ops_wanted.notified().await;
                wait = 3;
            } else {
                tokio::select! {
                    _ = self.ops_wanted.notified() => wait = 3,
                    _ = tokio::time::sleep(Duration::from_secs(wait)) => wait = (wait * 2).min(60),
                }
            }
            if !self.started.load(Ordering::SeqCst) {
                return;
            }
            self.send_ops().await;
        }
    }

    async fn send_ops(&self) {
        let mut later: HashSet<String> = HashSet::new();
        let mut any = false;
        loop {
            let next = self.ops.lock().unwrap().iter().find(|e| !later.contains(s(e, "n"))).cloned();
            let Some(entry) = next else { break };
            let (n, op) = (s(&entry, "n").to_string(), entry["op"].clone());
            let id = s(&op, "messageId").to_string();
            // The message itself first.
            if !id.is_empty() && self.outbox().contains(&id) {
                later.insert(n);
                continue;
            }
            let answer = if s(&op, "type") == "edit" {
                self.send_edit(&id, s(&op, "body"), op.get("event").filter(|e| e.is_object())).await
            } else {
                match self.api.commit(&op, &self.client_id).await {
                    Ok(v) => failure_code(&v).map_or(Ok(()), Err),
                    Err(e) => Err(net_code(e)),
                }
            };
            if let Err(code) = &answer {
                if not_now(code) || code == "session.signInAgain" {
                    break;
                }
                // The server may not have finished taking the message in: two more tries before it is believed.
                let tries = i(&entry, "tries");
                if code == "message.gone" && tries < 2 {
                    let mut ops = self.ops.lock().unwrap();
                    if let Some(e) = ops.iter_mut().find(|e| s(e, "n") == n) {
                        e["tries"] = json!(tries + 1);
                    }
                    self.keep_ops(&ops);
                    later.insert(n);
                    continue;
                }
                log::warn!("a change was refused: {} {code}", s(&op, "type"));
            }
            // Off the list, unless a newer one has taken its place meanwhile.
            let last = {
                let mut ops = self.ops.lock().unwrap();
                let before = ops.len();
                ops.retain(|e| s(e, "n") != n);
                self.keep_ops(&ops);
                ops.len() < before
            };
            // A message that isn't there to delete is what was asked for.
            let fine = matches!(&answer, Err(code) if code == "message.gone") && s(&op, "type") == "delete";
            if answer.is_err() && last && !fine {
                self.put_back(&op, &entry["was"]);
            }
            any = true;
        }
        if any {
            self.want_sync();
        }
    }

    /// The server said no: what was shown at once goes back to how it was.
    fn put_back(&self, op: &Value, was: &Value) {
        let id = s(op, "messageId");
        match s(op, "type") {
            "star" => {
                let _ = self.store.set_flag(id, "starred", !b(op, "value"));
            }
            "react" | "edit" => {
                let Some((raw, opened)) = self.store.message(id) else { return };
                let mut m = opened.unwrap_or_else(|| raw.clone());
                if s(op, "type") == "edit" {
                    m["body"] = was["body"].clone();
                    m["edited"] = was["edited"].clone();
                    if was["meta"].is_object() {
                        m["meta"] = was["meta"].clone();
                    }
                }
                let _ = self.store.set_opened(id, &self.reactions_afresh(&raw, m));
            }
            "delete" => {
                self.erased.lock().unwrap().remove(id);
                let opened = Some(was["opened"].clone()).filter(|o| !o.is_null());
                if was["raw"].is_object() {
                    let _ = self.store.put_messages(&[(was["raw"].clone(), opened)]);
                }
            }
            _ => return,
        }
        let chat_id = self.store.message(id).map(|(r, _)| s(&r, "chatId").to_string()).unwrap_or_default();
        self.notify(EngineEvent::MessagesChanged { chat_id });
    }

    /// An opened message with its reactions worked out again from the server's copy and what is still on its way.
    fn reactions_afresh(&self, raw: &Value, mut m: Value) -> Value {
        m["reactions"] = raw.get("reactions").cloned().unwrap_or(json!({}));
        if !m["meta"].is_object() {
            m["meta"] = json!({});
        }
        m["meta"]["reacts"] = raw.get("meta").and_then(|x| x.get("reacts")).cloned().unwrap_or(json!({}));
        self.with_reactions(m)
    }

    /// A message with this person's own changes that haven't reached the server yet: their reaction, their edit.
    fn with_waiting(&self, m: &mut Value) {
        let ops: Vec<Value> = self.ops.lock().unwrap().iter().map(|e| &e["op"]).filter(|o| s(o, "messageId") == s(m, "id")).cloned().collect();
        for op in ops {
            match s(&op, "type") {
                "react" => {
                    let me = s(&op, "userId").to_string();
                    if let Some(Value::Object(all)) = m.get_mut("reactions") {
                        for users in all.values_mut() {
                            if let Value::Array(a) = users {
                                a.retain(|u| u.as_str() != Some(me.as_str()));
                            }
                        }
                        all.retain(|_, users| users.as_array().map(|a| !a.is_empty()).unwrap_or(false));
                    }
                    if let Some(cipher) = op.get("cipher").and_then(|c| c.as_str()) {
                        if !m["meta"].is_object() {
                            m["meta"] = json!({});
                        }
                        if !m["meta"]["reacts"].is_object() {
                            m["meta"]["reacts"] = json!({});
                        }
                        if let Some(reacts) = m["meta"]["reacts"].as_object_mut() {
                            reacts.remove(&me);
                            if !cipher.is_empty() {
                                reacts.insert(me, json!(cipher));
                            }
                        }
                    } else if !s(&op, "emoji").is_empty() {
                        if !m["reactions"].is_object() {
                            m["reactions"] = json!({});
                        }
                        let emoji = s(&op, "emoji").to_string();
                        if !m["reactions"][&emoji].is_array() {
                            m["reactions"][&emoji] = json!([]);
                        }
                        if let Some(a) = m["reactions"][&emoji].as_array_mut() {
                            a.push(json!(me));
                        }
                    }
                }
                "edit" => {
                    m["body"] = op["body"].clone();
                    m["edited"] = json!(true);
                    if op["event"].is_object() {
                        let mut meta = m["meta"].as_object().cloned().unwrap_or_default();
                        lay_event(&mut meta, Some(&op["event"]));
                        m["meta"] = Value::Object(meta);
                    }
                }
                _ => {}
            }
        }
    }

    async fn deliver(&self, message: &Value) -> Result<(), String> {
        let mut message = message.clone();
        // Its files first, each taken off the list as it lands, so a send that stops carries on from the next one.
        let mut files: Vec<Value> = message.get("_files").and_then(|f| f.as_array()).cloned().unwrap_or_default();
        if let Some(upload) = message.get("_upload").and_then(|u| u.as_str()) {
            files.insert(0, json!({ "id": upload }));
        }
        let mid = s(&message, "id").to_string();
        let dir = self.dir.trim_end_matches('/').to_string();
        let size_of = |f: &Value| -> u64 {
            let id = s(f, "id");
            let path = if b(f, "big") { format!("{dir}/outbox/{id}.plain") } else { format!("{dir}/outbox/{id}") };
            std::fs::metadata(path).map(|m| m.len()).unwrap_or(0)
        };
        let total: u64 = files.iter().map(size_of).sum();
        let mut done: u64 = 0;
        if total > 0 {
            self.notify(EngineEvent::Upload { message_id: mid.clone(), sent: 0, total });
        }
        while let Some(f) = files.first().cloned() {
            let id = s(&f, "id").to_string();
            let this = size_of(&f);
            if b(&f, "big") {
                let base = done;
                self.upload_parted(&id, |sent| self.notify(EngineEvent::Upload { message_id: mid.clone(), sent: base + sent, total })).await?;
                let _ = std::fs::remove_file(format!("{}/outbox/{id}.plain", self.dir.trim_end_matches('/')));
            } else {
                let path = format!("{}/outbox/{id}", self.dir.trim_end_matches('/'));
                let bytes = std::fs::read(&path).map_err(|_| "media.lost".to_string())?;
                let res = self.api.put_media(&id, bytes).await.map_err(net_code)?;
                if let Some(code) = failure_code(&res) {
                    return Err(code);
                }
                let _ = std::fs::remove_file(&path);
            }
            done += this;
            if total > 0 {
                self.notify(EngineEvent::Upload { message_id: mid.clone(), sent: done, total });
            }
            files.remove(0);
            if let Value::Object(m) = &mut message {
                m.remove("_upload");
                if files.is_empty() {
                    m.remove("_files");
                } else {
                    m.insert("_files".into(), json!(files));
                }
            }
            let _ = self.store.set("kv", &format!("outbox:{mid}"), &message);
        }
        // The card for its first link, sealed inside it so the people it goes to see it too. Asked for once, for at most five
        // seconds (usually ready from typing), so the message isn't held up by a slow page.
        if s(&message, "kind") == "text" && message.pointer("/meta/preview").is_none() && !b(&message, "_cardTried") {
            if let Some(url) = card_link(s(&message, "body")) {
                let card = tokio::time::timeout(std::time::Duration::from_secs(5), self.link_card(&url)).await.ok().flatten();
                message["_cardTried"] = json!(true);
                if let Some(card) = card {
                    if !message.get("meta").map(|m| m.is_object()).unwrap_or(false) {
                        message["meta"] = json!({});
                    }
                    message["meta"]["preview"] = card;
                    let mut shown = message.clone();
                    if let Value::Object(m) = &mut shown {
                        for k in ["_files", "_upload", "_cardTried"] {
                            m.remove(k);
                        }
                    }
                    let mut one = vec![(shown.clone(), Some(shown))];
                    self.keep_erased(&mut one);
                    let _ = self.store.put_messages(&one);
                    self.notify(EngineEvent::MessagesChanged { chat_id: s(&message, "chatId").to_string() });
                }
                let _ = self.store.set("kv", &format!("outbox:{mid}"), &message);
            }
        }
        let message = &message;
        let mut refresh = false;
        for _attempt in 0..3 {
            let op = self.seal_insert(message, refresh).await?;
            let res = self.api.commit(&op, &self.client_id).await.map_err(|e| match e {
                ApiError::Network => "network".to_string(),
                ApiError::Status(s) => format!("server.{s}"),
                ApiError::SignedOut => "session.signInAgain".to_string(),
                _ => "failed".to_string(),
            })?;
            match failure_code(&res) {
                None => return Ok(()),
                Some(code) if RESEAL.contains(&code.as_str()) => {
                    refresh = true;
                }
                Some(code) if code == "e2e.groupHidden" => {
                    self.sync().await;
                    refresh = true;
                }
                Some(code) => {
                    self.e2e.forget_plain(s(message, "id"));
                    return Err(code);
                }
            }
        }
        Err("e2e.badKeys".into())
    }

    /// A large file in parts (lib/e2e/chunks.ts): started (or found started), then each part the server lacks, sealed from the
    /// plain copy kept for sending as it is read. The part that completes the file finishes it.
    async fn upload_parted(&self, id: &str, progress: impl Fn(u64)) -> Result<(), String> {
        use std::io::{Read, Seek, SeekFrom};
        let record = self.store.get("media", id).ok_or("media.lost")?;
        let big = crate::media::Parted::of(&record).ok_or("media.lost")?;
        let start = |finish: bool| json!({ "size": big.size, "purpose": "message", "finish": finish });
        let res = self.api.send_json(reqwest::Method::POST, &format!("/media/{id}/parts"), &start(false)).await.map_err(net_code)?;
        if let Some(code) = failure_code(&res) {
            return Err(code);
        }
        if b(&res, "complete") {
            return Ok(());
        }
        let have: std::collections::HashSet<u64> = res.get("have").and_then(|h| h.as_array()).map(|a| a.iter().filter_map(|x| x.as_u64()).collect()).unwrap_or_default();
        let missing: Vec<usize> = (0..big.parts).filter(|i| !have.contains(&(*i as u64))).collect();
        let mut sent: u64 = (0..big.parts).filter(|i| have.contains(&(*i as u64))).map(|i| big.plain_len(i) as u64).sum();
        progress(sent);
        // Up to PARTS_AT_ONCE parts go up together, each on a connection of its own: one connection to a server far away
        // (Australia to Mumbai) carries only so much at a time, and parts sent one after another also waited a round trip
        // each between them. The server takes parts in any order, and whichever part completes the file finishes it.
        let plain_path = format!("{}/outbox/{id}.plain", self.dir.trim_end_matches('/'));
        if std::fs::metadata(&plain_path).is_err() {
            return Err("media.lost".into());
        }
        let big = &big;
        let plain_path = &plain_path;
        let id_ref = id;
        let uploads = futures_util::stream::iter(missing.iter().copied().map(|idx| async move {
            let mut plain = vec![0u8; big.plain_len(idx)];
            {
                let mut file = std::fs::File::open(plain_path).map_err(|_| "media.lost".to_string())?;
                file.seek(SeekFrom::Start((idx * crate::media::PART_BYTES) as u64)).map_err(|_| "media.lost".to_string())?;
                file.read_exact(&mut plain).map_err(|_| "media.lost".to_string())?;
            }
            let sealed = big.seal(idx, &plain).ok_or("media.seal")?;
            let res = self.api.put_bytes(&format!("/media/{id_ref}/parts/{idx}?finish=1"), sealed).await.map_err(net_code)?;
            if let Some(code) = failure_code(&res) {
                return Err(code);
            }
            Ok::<(usize, bool), String>((plain.len(), b(&res, "complete")))
        }));
        let mut uploads = futures_util::StreamExt::buffer_unordered(uploads, PARTS_AT_ONCE);
        let mut complete = false;
        while let Some(done) = futures_util::StreamExt::next(&mut uploads).await {
            let (len, finished) = done?;
            sent += len as u64;
            progress(sent);
            complete |= finished;
        }
        if complete {
            return Ok(());
        }
        let res = self.api.send_json(reqwest::Method::POST, &format!("/media/{id}/parts"), &start(true)).await.map_err(net_code)?;
        if b(&res, "complete") { Ok(()) } else { Err(failure_code(&res).unwrap_or_else(|| "media.uploadFailed".into())) }
    }

    async fn save_media(&self, src: &str, path: &str) -> Result<(), EngineError> {
        use std::io::Write as _;
        let id = src.rsplit('/').next().unwrap_or_default().to_string();
        let tmp = format!("{path}.part");
        let local = format!("{}/outbox/{id}.plain", self.dir.trim_end_matches('/'));
        if std::fs::copy(&local, path).is_ok() {
            return Ok(());
        }
        let big = self.store.get("media", &id).and_then(|r| crate::media::Parted::of(&r));
        let Some(big) = big else {
            let bytes = self.media(src).await?;
            std::fs::write(&tmp, &bytes).map_err(|_| fail("store"))?;
            return std::fs::rename(&tmp, path).map_err(|_| fail("store"));
        };
        let mut out = std::io::BufWriter::new(std::fs::File::create(&tmp).map_err(|_| fail("store"))?);
        let mut buf: Vec<u8> = Vec::new();
        let mut idx = 0usize;
        let mut broke = false;
        let fetched = self
            .api
            .download(src, |chunk| {
                buf.extend_from_slice(chunk);
                while idx < big.parts && buf.len() >= big.sealed_len(idx) {
                    let n = big.sealed_len(idx);
                    let Some(plain) = big.open(idx, &buf[..n]) else {
                        broke = true;
                        return false;
                    };
                    if out.write_all(&plain).is_err() {
                        broke = true;
                        return false;
                    }
                    buf.drain(..n);
                    idx += 1;
                }
                true
            })
            .await;
        let flushed = out.flush().is_ok();
        drop(out);
        if broke || fetched.is_err() || idx != big.parts || !flushed {
            let _ = std::fs::remove_file(&tmp);
            if let Err(ApiError::Status(202)) = fetched {
                return Err(self.want_file(src).await);
            }
            return Err(if broke { fail("media.badKey") } else { fetched.err().map(api_err).unwrap_or_else(|| fail("media.lost")) });
        }
        std::fs::rename(&tmp, path).map_err(|_| fail("store"))?;
        // Where it is, to send it back from here should someone want it once the server's copy has gone.
        let _ = self.store.set("kv", &format!("file:{id}"), &json!(path));
        Ok(())
    }

    /// A file the server no longer holds: its chat is asked for it (askForFile), and "media.gone" says it may yet come.
    async fn want_file(&self, src: &str) -> EngineError {
        let id = src.rsplit('/').next().unwrap_or_default().to_string();
        let Some(chat) = self.store.chat_of_file(&id) else { return fail("media.lost") };
        match self.api.call("askForFile", json!([id, chat])).await {
            Ok(res) if b(&res, "ok") => {
                if b(&res, "back") {
                    self.file_back(&id);
                }
                fail("media.gone")
            }
            Ok(_) => fail("media.lost"),
            Err(e) => api_err(e),
        }
    }

    fn file_back(&self, id: &str) {
        self.notify(EngineEvent::Link { json: json!({ "fileBack": id }).to_string() });
    }

    /// Sends a file kept here back to the server, a part at a time, sealed exactly as it first was (the server checks each part's
    /// hash). Asked for by someone else, a large one isn't: this is a phone, on its own data. True once the server has it whole.
    async fn send_file_back(&self, id: &str, most: usize) -> bool {
        use std::io::Read;
        let Some(record) = self.store.get("media", id) else { return false };
        let Some(big) = crate::media::Parted::of(&record) else { return false };
        if big.size > most || b(&record, "once") {
            return false;
        }
        let whole: usize = (0..big.parts).map(|i| big.sealed_len(i)).sum();
        let sealed = {
            use sha2::{Digest, Sha256};
            let name: String = Sha256::digest(format!("/media/{id}").as_bytes()).iter().take(16).map(|b| format!("{b:02x}")).collect();
            format!("{}/cache/media/{name}", self.dir.trim_end_matches('/'))
        };
        let of = |path: &str, len: usize| std::fs::File::open(path).ok().filter(|f| f.metadata().map(|m| m.len() == len as u64).unwrap_or(false));
        // Read a part at a time: a long video is never in memory whole.
        let (mut file, as_sent) = match of(&sealed, whole) {
            Some(f) => (f, true),
            None => match self.store.get("kv", &format!("file:{id}")).and_then(|p| p.as_str().and_then(|p| of(p, big.size))) {
                Some(f) => (f, false),
                None => return false,
            },
        };
        for idx in 0..big.parts {
            let mut part = vec![0u8; if as_sent { big.sealed_len(idx) } else { big.plain_len(idx) }];
            if file.read_exact(&mut part).is_err() {
                return false;
            }
            if !as_sent {
                let Some(p) = big.seal(idx, &part) else { return false };
                part = p;
            }
            match self.api.put_bytes(&format!("/media/{id}/back/{idx}"), part).await {
                Ok(res) if b(&res, "ok") => {
                    if b(&res, "whole") {
                        return true;
                    }
                }
                _ => return false,
            }
        }
        false
    }

    /// Which of these files ([{id, chatId}]) this phone may let go to make room: the ones the server says it now keeps for good
    /// (lib/server/file-supply.ts holdFiles). `send`: one whose bytes have left the server is sent back first, from here.
    async fn may_go(&self, items: Value, send: bool) -> Vec<String> {
        let ids = |v: &Value, k: &str| -> Vec<String> { v.get(k).and_then(|x| x.as_array()).into_iter().flatten().filter_map(|x| x.as_str().map(str::to_string)).collect() };
        let list = items.as_array().cloned().unwrap_or_default();
        let mut out = Vec::new();
        for some in list.chunks(200) {
            let Ok(res) = self.api.call("holdFiles", json!([some])).await else { return out };
            out.extend(ids(&res, "held"));
            if !send {
                continue;
            }
            let mut back = Vec::new();
            for id in ids(&res, "gone") {
                if self.send_file_back(&id, 2 * 1024 * 1024 * 1024 - 1).await {
                    back.push(id);
                }
            }
            if back.is_empty() {
                continue;
            }
            let again: Vec<&Value> = some.iter().filter(|x| back.iter().any(|id| id == s(x, "id"))).collect();
            if let Ok(res) = self.api.call("holdFiles", json!([again])).await {
                out.extend(ids(&res, "held"));
            }
        }
        out
    }

    /// As Parley opens: files people in this person's chats are waiting for, sent back from here if this phone has them.
    async fn answer_wanted(&self) {
        let Ok(list) = self.api.call("wantedFiles", json!([])).await else { return };
        for w in list.as_array().into_iter().flatten() {
            self.send_file_back(s(w, "id"), SEND_BACK_MOST).await;
        }
    }

    /// The insert as the server takes it: text and details sealed, only the clear parts of meta beside them.
    async fn seal_insert(&self, message: &Value, refresh: bool) -> Result<Value, String> {
        self.seal_insert_as(message, refresh, false).await
    }

    /// As seal_insert; `pairwise` seals for each device even in a group (provider.tsx scheduleSend): a booked message goes later,
    /// when the group's sender key may have been replaced.
    async fn seal_insert_as(&self, message: &Value, refresh: bool, pairwise: bool) -> Result<Value, String> {
        let chat_id = s(message, "chatId");
        let list = if chat_id.starts_with("bl_") { self.broadcast_list(chat_id) } else { None };
        let (chat, me, sender_keys) = {
            let c = self.copy.read().unwrap();
            let chat = match &list {
                Some(_) => json!({}),
                None => c.chat(chat_id).cloned().ok_or("chats.gone")?,
            };
            (chat, c.me_id(), c.singles.get("senderKeys").map(sync::truthy).unwrap_or(false))
        };
        let id = s(message, "id");
        let meta = message.get("meta").and_then(|m| m.as_object()).cloned().unwrap_or_default();
        let mut kept = meta.clone();
        for k in SERVER_META {
            kept.remove(*k);
        }
        // A link card travels sealed, inside the message (lib/e2e/flow.ts payloadFor).
        if let Some(card) = meta.get("preview") {
            kept.insert("preview".into(), card.clone());
        }
        // The keys of the files the message points to, so the people it goes to can open them.
        let mut media = Map::new();
        let mut srcs: Vec<String> = Vec::new();
        for k in ["src", "poster", "motionClip"] {
            if let Some(v) = meta.get(k).and_then(|x| x.as_str()) {
                srcs.push(v.to_string());
            }
        }
        if let Some(Value::Array(clips)) = meta.get("clips") {
            srcs.extend(clips.iter().filter_map(|c| c.get("src").and_then(|x| x.as_str()).map(|s| s.to_string())));
        }
        if let Some(Value::Array(items)) = meta.get("items") {
            srcs.extend(items.iter().filter_map(|it| it.get("src").and_then(|x| x.as_str()).map(|s| s.to_string())));
        }
        let once = meta.get("viewOnce").map(sync::truthy).unwrap_or(false);
        for src in srcs {
            if let Some(mid) = src.strip_prefix("/media/") {
                if let Some(mut rec) = self.store.get("media", mid) {
                    if once {
                        rec["once"] = json!(true);
                    }
                    media.insert(mid.to_string(), rec);
                }
            }
        }
        let payload = json!({ "v": ENVELOPE_VERSION, "body": message.get("body").cloned().unwrap_or(json!("")), "meta": Value::Object(kept), "media": Value::Object(media) });
        // A message to a broadcast list (lib/e2e/flow.ts): one envelope for this person's devices and every recipient's, and an id
        // for each person's copy that this device knows, so it can read the copies back.
        if let Some(list) = list {
            let recipients = strs(&list, "recipients");
            let mut people = vec![me.clone()];
            people.extend(recipients.iter().cloned());
            let cipher = self.e2e.seal_for(&payload, &people, false).await.map_err(|e| e.code)?;
            self.e2e.remember_plain(id, &payload);
            let mut copy_ids = Map::new();
            for r in &recipients {
                let copy = uuid();
                self.e2e.remember_plain(&copy, &payload);
                copy_ids.insert(r.clone(), json!(copy));
            }
            let mut clear = Map::new();
            for k in CLEAR_META {
                if let Some(v) = meta.get(*k) {
                    clear.insert(k.to_string(), v.clone());
                }
            }
            let mut wire = message.clone();
            if let Value::Object(m) = &mut wire {
                m.remove("_upload");
            }
            wire["body"] = json!("");
            wire["meta"] = Value::Object(clear);
            wire["cipher"] = json!(cipher);
            return Ok(json!({ "type": "broadcastMessage", "listId": chat_id, "message": wire, "copyIds": Value::Object(copy_ids) }));
        }
        let members = strs(&chat, "memberIds");
        let alone = members.iter().all(|m| m == &me);
        let kind = s(&chat, "kind");
        let cipher = if sender_keys && kind != "direct" && !pairwise {
            let shown = match (chat.get("memberCount").and_then(|x| x.as_i64()), members.len() as i64) {
                (Some(count), n) if count > n => None,
                _ => Some(members.clone()),
            };
            self.e2e.seal_for_group(chat_id, id, &payload, refresh, shown.as_deref()).await
        } else if kind == "direct" {
            self.e2e.seal_for_direct(&payload, &members, alone, refresh).await
        } else {
            self.e2e.seal_for(&payload, &members, alone).await
        }
        .map_err(|e| e.code)?;
        self.e2e.remember_plain(id, &payload);
        let mut clear = Map::new();
        for k in CLEAR_META {
            if let Some(v) = meta.get(*k) {
                clear.insert(k.to_string(), v.clone());
            }
        }
        // A live share's length goes in the clear (lib/e2e/flow.ts wireMetaOf): the server keeps its timer.
        if let Some(v) = meta.get("live") {
            clear.insert("live".into(), v.clone());
        }
        let mut wire = message.clone();
        if let Value::Object(m) = &mut wire {
            m.remove("_upload");
        }
        wire["body"] = json!("");
        wire["meta"] = Value::Object(clear);
        wire["cipher"] = json!(cipher);
        Ok(json!({ "type": "insert", "message": wire, "bumpUnread": false }))
    }

    /// As the website seals one (lib/e2e/flow.ts sealStatus): the content under a new key, the key in an envelope to the devices
    /// the server lists for this person's audience, and only the file paths in the clear.
    #[allow(clippy::too_many_arguments)]
    async fn post_status(&self, kind: &str, text: &str, bg: &str, bytes: Vec<u8>, mime: &str, meta_json: &str, poster: Option<(Vec<u8>, String)>) -> Result<(), String> {
        let net = |e: ApiError| match e {
            ApiError::Network => "network".to_string(),
            ApiError::SignedOut => "session.signInAgain".to_string(),
            ApiError::Status(s) => format!("server.{s}"),
            _ => "failed".to_string(),
        };
        if text.chars().count() > 700 {
            return Err("status.tooLong".into());
        }
        let mut meta: Value = serde_json::from_str(meta_json).unwrap_or(json!({}));
        if !meta.is_object() {
            meta = json!({});
        }
        // A text update needs something on it: words, or what was put on the card (emoji, name tags, a sticker, its sound).
        let placed = meta.get("decor").and_then(|d| d.as_array()).map(|d| !d.is_empty()).unwrap_or(false)
            || meta.get("sticker").map(|v| v.is_object()).unwrap_or(false)
            || meta.get("music").map(|v| v.is_object()).unwrap_or(false)
            || meta.get("$sound").is_some();
        if kind == "text" && text.trim().is_empty() && !placed {
            return Err("status.empty".into());
        }
        // Who it goes to and when (status-composer.tsx useShareStatus): "$audience" close, group or channel (with "$scope"),
        // and "$at" to book it for later (status-schedule.tsx bookStatus). Taken out here: they are not the update's content.
        let obj = meta.as_object_mut().unwrap();
        let audience = obj.remove("$audience").and_then(|v| v.as_str().map(str::to_string)).unwrap_or_default();
        let scope = obj.remove("$scope").and_then(|v| v.as_str().map(str::to_string)).filter(|v| !v.is_empty());
        let at = obj.remove("$at").and_then(|v| v.as_i64()).filter(|v| *v > 0);
        let close = audience == "close";
        let scoped = if audience == "group" || audience == "channel" { scope.clone() } else { None };
        let circle = if close { "close".to_string() } else if let Some(sc) = &scoped { format!("{audience}:{sc}") } else { "rule".to_string() };
        let mut media = Map::new();
        let mut wire_meta = Map::new();
        let mut body = text.to_string();
        if kind != "text" {
            let (sealed, record) = crate::media::seal_file(&bytes, mime).ok_or("media.seal")?;
            let mid = crate::b64::random_id(16);
            let res = self.api.put_media(&mid, sealed).await.map_err(net)?;
            if let Some(code) = failure_code(&res) {
                return Err(code);
            }
            let _ = self.store.set("media", &mid, &record);
            media.insert(mid.clone(), record);
            body = format!("/media/{mid}");
            wire_meta.insert("src".into(), json!(body));
        }
        // A clip's still frame: a file of its own, its key beside the clip's, its path in the sealed meta and the wire meta.
        if let Some((still, still_mime)) = poster.filter(|(p, _)| !p.is_empty()) {
            let (sealed, record) = crate::media::seal_file(&still, &still_mime).ok_or("media.seal")?;
            let pid = crate::b64::random_id(16);
            let res = self.api.put_media(&pid, sealed).await.map_err(net)?;
            if let Some(code) = failure_code(&res) {
                return Err(code);
            }
            let _ = self.store.set("media", &pid, &record);
            media.insert(pid.clone(), record);
            meta["poster"] = json!(format!("/media/{pid}"));
            wire_meta.insert("poster".into(), json!(format!("/media/{pid}")));
        }
        // The update's sound (status-music.tsx uploadMusic, status-voice-note.tsx): a song's picked stretch or a voice note, made
        // on the phone and named here by its file ("$sound", with "$soundMime"). It goes up sealed as a file of its own, its key
        // beside the update's others, its path in the sealed meta (music.src) and the wire meta (musicSrc).
        let sound = meta.as_object_mut().and_then(|m| m.remove("$sound")).and_then(|v| v.as_str().map(str::to_string)).filter(|v| !v.is_empty());
        let sound_mime = meta.as_object_mut().and_then(|m| m.remove("$soundMime")).and_then(|v| v.as_str().map(str::to_string)).unwrap_or_else(|| "audio/mp4".to_string());
        if let Some(path) = sound {
            let bytes = std::fs::read(&path).map_err(|_| "media.uploadFailed".to_string())?;
            let (sealed, record) = crate::media::seal_file(&bytes, &sound_mime).ok_or("media.seal")?;
            let sid = crate::b64::random_id(16);
            let res = self.api.put_media(&sid, sealed).await.map_err(net)?;
            if let Some(code) = failure_code(&res) {
                return Err(code);
            }
            let _ = self.store.set("media", &sid, &record);
            media.insert(sid.clone(), record);
            if !meta.get("music").map(|m| m.is_object()).unwrap_or(false) {
                meta["music"] = json!({});
            }
            meta["music"]["src"] = json!(format!("/media/{sid}"));
            wire_meta.insert("musicSrc".into(), json!(format!("/media/{sid}")));
        }
        // A poll sticker's private key (poll.rs) is not part of the content: only the poster's own devices get it, in their entries.
        let poll_key = meta.as_object_mut().and_then(|m| m.remove("pollKey")).and_then(|v| v.as_str().map(str::to_string)).filter(|_| meta.pointer("/sticker/kind").and_then(|k| k.as_str()) == Some("poll"));
        let key = secret::new_key();
        let content = json!({ "body": body, "bg": bg, "meta": meta, "media": Value::Object(media) });
        let cipher = secret::seal_with(&key, &content).ok_or("e2e.badEnvelope")?;
        let res = self.api.call("statusAudienceDevices", json!([circle])).await.map_err(net)?;
        if let Some(code) = failure_code(&res) {
            return Err(code);
        }
        let devices: Vec<crate::e2e::Device> = serde_json::from_value(res.get("devices").cloned().unwrap_or(json!([]))).unwrap_or_default();
        let payload = json!({ "v": ENVELOPE_VERSION, "body": "", "meta": { "key": key } });
        let me = self.copy.read().unwrap().me_id();
        let (envelope, kept) = match &poll_key {
            // lib/e2e/client.ts sealForAudience with `own`: everyone else's entries hold the key, the poster's the key and the poll's.
            Some(pk) => {
                let own = json!({ "v": ENVELOPE_VERSION, "body": "", "meta": { "key": key, "pollKey": pk } });
                let (mine, others): (Vec<_>, Vec<_>) = devices.into_iter().partition(|d| d.user_id == me);
                let a: Value = serde_json::from_str(&self.e2e.seal_to_devices(&payload, others).await.map_err(|e| e.code)?).map_err(|_| "e2e.badEnvelope".to_string())?;
                let b: Value = serde_json::from_str(&self.e2e.seal_to_devices(&own, mine).await.map_err(|e| e.code)?).map_err(|_| "e2e.badEnvelope".to_string())?;
                let mut c = a.get("c").and_then(|x| x.as_object()).cloned().unwrap_or_default();
                if let Some(Value::Object(more)) = b.get("c") {
                    for (k, v) in more {
                        c.insert(k.clone(), v.clone());
                    }
                }
                let merged = json!({ "v": a.get("v").cloned().unwrap_or(json!(1)), "sd": a.get("sd").cloned().unwrap_or(json!("")), "c": Value::Object(c) });
                (merged.to_string(), own)
            }
            None => (self.e2e.seal_to_devices(&payload, devices).await.map_err(|e| e.code)?, payload.clone()),
        };
        let id = crate::b64::random_id(16);
        self.e2e.remember_plain(&id, &kept);
        let mut wire = json!({ "id": id, "userId": me, "kind": kind, "body": "", "bg": "", "createdAt": self.server_now(), "viewed": true, "cipher": cipher, "envelope": envelope });
        if !wire_meta.is_empty() {
            wire["meta"] = Value::Object(wire_meta);
        }
        if close {
            wire["audience"] = json!("close");
        }
        if let Some(sc) = &scoped {
            wire["audience"] = json!(audience);
            wire["scope"] = json!(sc);
        }
        let res = match at {
            Some(when) => self.api.call("scheduleStatusUpdate", json!([wire, when, []])).await.map_err(net)?,
            None => self.api.commit(&json!({ "type": "addStatus", "status": wire }), &self.client_id).await.map_err(net)?,
        };
        if let Some(code) = failure_code(&res) {
            self.e2e.forget_plain(&id);
            return Err(code);
        }
        self.want_sync();
        Ok(())
    }

    async fn new_group(&self, name: &str, description: &str, member_ids: Vec<String>) -> Result<String, String> {
        const HUES: [i64; 11] = [24, 200, 330, 150, 280, 15, 230, 60, 120, 300, 170];
        let name = name.trim();
        if name.is_empty() {
            return Err("chats.group.nameNeeded".into());
        }
        let me = self.copy.read().unwrap().me_id();
        let key = secret::new_key();
        let name_cipher = secret::seal_with(&key, &json!(name)).ok_or("e2e.badKeys")?;
        let description = description.trim();
        let description_cipher = if description.is_empty() { String::new() } else { secret::seal_with(&key, &json!(description)).ok_or("e2e.badKeys")? };
        let mut everyone = vec![me.clone()];
        everyone.extend(member_ids.iter().filter(|m| **m != me).cloned());
        let res = self.api.call("groupDevices", json!([null, everyone])).await.map_err(net_code)?;
        if let Some(code) = failure_code(&res) {
            return Err(code);
        }
        let devices: Vec<crate::e2e::Device> = serde_json::from_value(res.get("devices").cloned().unwrap_or(json!([]))).unwrap_or_default();
        let payload = json!({ "v": ENVELOPE_VERSION, "body": "", "meta": { "key": key } });
        let envelope = self.e2e.seal_group_key(&payload, devices, None).await.map_err(|e| e.code)?;
        let hue = HUES[(crate::util::random_bytes(1)[0] as usize) % HUES.len()];
        let others: Vec<String> = member_ids.into_iter().filter(|m| *m != me).collect();
        let input = json!({ "name": "", "description": "", "memberIds": others, "communityId": null, "hue": hue, "nameCipher": name_cipher, "descriptionCipher": description_cipher, "keyEnvelope": envelope });
        let res = self.api.call("newGroup", json!([input])).await.map_err(net_code)?;
        if let Some(code) = failure_code(&res) {
            return Err(code);
        }
        let chat_id = s(&res, "chatId").to_string();
        if chat_id.is_empty() {
            return Err("failed".into());
        }
        self.e2e.remember_plain(&format!("group:{chat_id}"), &payload);
        self.sync().await;
        self.open_group_names().await;
        self.notify(EngineEvent::ChatsChanged);
        Ok(chat_id)
    }

    // ----- Sealed profiles (lib/e2e/profile.ts): about line and photo under the owner's profile key -----

    /// The account's own key, which the account's devices share (lib/import/vault.ts accountKey): kept here, or opened from the
    /// copy one of the other devices sealed to this one. With `create`, an account with no vault yet gets one, made here.
    /// Whenever this device holds the key, the account's devices still waiting for it are sent it.
    fn own_seal(&self, vault: &str, value: &Value) -> Option<String> {
        let plain = value.to_string();
        if let Some(c) = self.own.lock().unwrap().0.get(&plain) {
            return Some(c.clone());
        }
        let cipher = secret::seal_with(vault, value)?;
        let mut own = self.own.lock().unwrap();
        own.0.insert(plain, cipher.clone());
        own.1.insert(cipher.clone(), value.clone());
        Some(cipher)
    }

    fn own_open(&self, vault: &str, cipher: &str) -> Option<Value> {
        if let Some(v) = self.own.lock().unwrap().1.get(cipher) {
            return Some(v.clone());
        }
        let value = secret::open_with(vault, cipher)?;
        let mut own = self.own.lock().unwrap();
        own.0.insert(value.to_string(), cipher.to_string());
        own.1.insert(cipher.to_string(), value.clone());
        Some(value)
    }

    /// A list of the person's own with each sealed name opened (lib/e2e/own.ts openName).
    /// One of this person's broadcast lists, as the account's copy has it.
    fn broadcast_list(&self, id: &str) -> Option<Value> {
        self.copy.read().unwrap().singles.get("broadcasts").and_then(|v| v.as_array()).and_then(|a| a.iter().find(|b| s(b, "id") == id).cloned())
    }

    async fn own_list(&self, key: &str) -> Value {
        let list = self.copy.read().unwrap().singles.get(key).and_then(|v| v.as_array()).cloned().unwrap_or_default();
        let sealed = list.iter().any(|x| !s(x, "nameCipher").is_empty());
        let vault = if sealed { self.account_key(false).await } else { None };
        Value::Array(
            list.into_iter()
                .map(|mut item| {
                    let cipher = s(&item, "nameCipher").to_string();
                    if !cipher.is_empty() {
                        let name = vault.as_deref().and_then(|v| self.own_open(v, &cipher)).and_then(|n| n.as_str().map(String::from)).unwrap_or_default();
                        item["name"] = json!(name);
                    }
                    item
                })
                .collect(),
        )
    }

    /// One run of the person's own sounds' sync at a time (custom-sounds.ts sync). A sound made here makes the vault if the
    /// account has none yet.
    async fn sounds_sync(&self) -> bool {
        let _one = crate::sounds::RUN.lock().await;
        let create = crate::sounds::list(&self.store, &self.dir).as_array().map(|a| !a.is_empty()).unwrap_or(false);
        let Some(key) = self.account_key(create).await else { return false };
        let changed = crate::sounds::sync(&self.store, &self.api, &self.dir, &key).await.unwrap_or(false);
        if changed {
            self.notify(EngineEvent::MeChanged);
        }
        changed
    }

    /// One run of the imported chats' sync at a time (vault.ts syncVault). The first device to import makes the vault.
    async fn imports_sync(&self) -> Result<bool, String> {
        let _one = crate::imports::RUN.lock().await;
        let pending = crate::imports::has_pending(&self.store);
        let Some(key) = self.account_key(pending).await else { return Ok(false) };
        let changed = crate::imports::sync(&self.store, &self.api, &self.dir, &key).await?;
        if changed {
            self.notify(EngineEvent::ChatsChanged);
        }
        Ok(changed)
    }

    async fn account_key(&self, create: bool) -> Option<String> {
        let kept = self.e2e.plain_for("vault:key").and_then(|p| p.get("meta").and_then(|m| m.get("key")).and_then(|k| k.as_str()).map(String::from));
        let bytes = self.api.get_bytes("/api/vault").await.ok();
        let state: Value = bytes.and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or(Value::Null);
        let mut key = kept;
        if key.is_none() {
            if let Some(cipher) = state.get("key").map(|k| s(k, "cipher").to_string()).filter(|c| !c.is_empty()) {
                key = self
                    .e2e
                    .open_envelope("vault:key", s(&state, "user"), &cipher, false)
                    .await
                    .and_then(|p| p.get("meta").and_then(|m| m.get("key")).and_then(|k| k.as_str()).map(String::from));
            }
        }
        if key.is_none() && create && state.is_object() && !b(&state, "root") {
            let fresh = secret::new_key();
            let res = self.api.send_json(reqwest::Method::POST, "/api/vault/root", &json!({})).await.ok()?;
            if !b(&res, "claimed") {
                return None;
            }
            self.e2e.remember_plain("vault:key", &json!({ "v": ENVELOPE_VERSION, "body": "", "meta": { "key": fresh } }));
            key = Some(fresh);
        }
        let key = key?;
        // The other devices of the account still waiting for it (lib/import/vault.ts sendKey).
        let waiting = strs(&state, "grant");
        if !waiting.is_empty() {
            if let Ok(own) = self.api.call("ownDevices", json!([])).await {
                let devices: Vec<crate::e2e::Device> = serde_json::from_value::<Vec<crate::e2e::Device>>(own.get("devices").cloned().unwrap_or(json!([])))
                    .unwrap_or_default()
                    .into_iter()
                    .filter(|d| waiting.contains(&d.device_id))
                    .collect();
                if !devices.is_empty() {
                    let to: Vec<String> = devices.iter().map(|d| d.device_id.clone()).collect();
                    let payload = json!({ "v": ENVELOPE_VERSION, "body": "", "meta": { "key": key } });
                    if let Ok(cipher) = self.e2e.seal_to_devices(&payload, devices).await {
                        let _ = self.api.send_json(reqwest::Method::PUT, "/api/vault/keys", &json!({ "cipher": cipher, "to": to })).await;
                    }
                }
            }
        }
        Some(key)
    }

    /// A person's profile key at the epoch their profile names: kept here, opened from the copy the server holds for this
    /// device, or (this person's own) from the account's vault.
    async fn profile_key(&self, user_id: &str, sealed: &Value) -> Option<String> {
        let epoch = sealed.get("epoch").and_then(|e| e.as_i64())?;
        let id = format!("profile:{user_id}:{epoch}");
        let read = |v: &Value| -> Option<String> {
            (v.get("v").and_then(|x| x.as_i64()) == Some(1) && s(v, "of") == format!("profile:{user_id}") && v.get("epoch").and_then(|e| e.as_i64()) == Some(epoch))
                .then(|| s(v, "key").to_string())
                .filter(|k| !k.is_empty())
        };
        if let Some(k) = self.e2e.plain_for(&id).and_then(|p| p.get("meta").cloned()).and_then(|m| read(&m)) {
            return Some(k);
        }
        if user_id == self.copy.read().unwrap().me_id() {
            let vault = s(sealed, "vault").to_string();
            if vault.is_empty() {
                return None;
            }
            let held: Value = secret::open_with(&self.account_key(false).await?, &vault)?;
            let key = read(&held)?;
            self.e2e.remember_plain(&id, &json!({ "v": ENVELOPE_VERSION, "body": "", "meta": held }));
            return Some(key);
        }
        let cipher = s(sealed, "key");
        if cipher.is_empty() {
            return None;
        }
        let payload = self.e2e.open_envelope(&id, user_id, cipher, false).await?;
        read(payload.get("meta")?)
    }

    /// Opens everyone's sealed about line and photo whose key is here, once per version of their profile.
    async fn open_profiles(&self) {
        let users: Vec<Value> = {
            let copy = self.copy.read().unwrap();
            copy.users.iter().chain(copy.me.iter()).filter(|u| u.get("sealed").is_some()).cloned().collect()
        };
        let mut changed = false;
        for u in users {
            let id = s(&u, "id").to_string();
            let sealed = u.get("sealed").cloned().unwrap_or(Value::Null);
            let sig = sealed.to_string();
            if self.copy.read().unwrap().profiles.get(&id).is_some_and(|(was, _, _, _)| *was == sig) {
                continue;
            }
            let Some(key) = self.profile_key(&id, &sealed).await else { continue };
            let about = match s(&sealed, "about") {
                "" => String::new(),
                c => secret::open_with(&key, c)
                    .filter(|v| s(v, "of") == format!("about:{id}"))
                    .map(|v| s(&v, "text").chars().take(140).collect())
                    .unwrap_or_default(),
            };
            let photo = match s(&sealed, "photo") {
                "" => String::new(),
                c => self.open_photo_ref(&key, &format!("photo:{id}"), c).unwrap_or_default(),
            };
            let banner = match s(&sealed, "banner") {
                "" => String::new(),
                c => self.open_photo_ref(&key, &format!("banner:{id}"), c).unwrap_or_default(),
            };
            self.copy.write().unwrap().profiles.insert(id, (sig, about, photo, banner));
            changed = true;
        }
        if changed {
            self.notify(EngineEvent::ChatsChanged);
            self.notify(EngineEvent::MeChanged);
        }
    }

    /// A group's key as this device holds it (lib/e2e/group.ts groupKeyOf, from its copy only).
    /// A board's key (lib/boards.ts): kept sealed under the group's key, opened with this device's copy of it.
    fn board_key(&self, chat_id: &str, key_cipher: &str) -> Option<String> {
        let group_key = self.group_key(chat_id)?;
        let key = secret::open_with(&group_key, key_cipher)?;
        let key = key.as_str()?.to_string();
        (key.len() == 43 && key.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')).then_some(key)
    }

    /// A board as its page shows it: everything on it opened with its key (what doesn't open is left out), its face, its
    /// link, and how many are in the group.
    fn board_view(&self, board: &Value, key: &str) -> Value {
        let id = s(board, "id").to_string();
        let mut items = Vec::new();
        for w in board.get("items").and_then(|x| x.as_array()).cloned().unwrap_or_default() {
            let Some(item) = secret::open_with(key, s(&w, "body")) else { continue };
            let state = w.get("state").and_then(|x| x.as_str()).and_then(|c| secret::open_with(key, c)).unwrap_or(json!({ "done": [] }));
            items.push(json!({
                "id": s(&w, "id"),
                "by": s(&w, "by"),
                "at": w.get("at").cloned().unwrap_or(json!(0)),
                "edited": w.get("edited").cloned().unwrap_or(json!(0)),
                "pinned": w.get("pinned").cloned().unwrap_or(Value::Null),
                "item": item,
                "state": state,
                // Who has seen it, for a notice or the board's Start here.
                "seen": w.get("seen").cloned().unwrap_or(json!([])),
            }));
        }
        let meta = board.get("meta").and_then(|x| x.as_str()).and_then(|c| secret::open_with(key, c)).unwrap_or(Value::Null);
        json!({
            "id": id,
            "key": key,
            "open": b(board, "open"),
            "link": format!("{}/board/{id}#k={key}", self.api.origin()),
            "meta": meta,
            "version": board.get("version").cloned().unwrap_or(json!(0)),
            "members": board.get("members").cloned().unwrap_or(json!(0)),
            "start": s(board, "start"),
            "items": items,
        })
    }

    fn group_key(&self, chat_id: &str) -> Option<String> {
        self.e2e.plain_for(&format!("group:{chat_id}")).and_then(|p| p.get("meta").and_then(|m| m.get("key")).and_then(|k| k.as_str()).map(String::from))
    }

    /// A sealed photo reference (lib/e2e/photo-ref.ts): its file's key is kept for the file, and its path returned.
    fn open_photo_ref(&self, key: &str, of: &str, cipher: &str) -> Option<String> {
        let r: Value = secret::open_with(key, cipher)?;
        if r.get("v").and_then(|v| v.as_i64()) != Some(1) || s(&r, "of") != of {
            return None;
        }
        let src = s(&r, "src");
        let id = src.strip_prefix("/media/")?.split('?').next()?.to_string();
        if id.len() < 8 || !s(&r, "t").starts_with("image/") {
            return None;
        }
        let _ = self.store.set("media", &id, &json!({ "k": s(&r, "k"), "t": s(&r, "t") }));
        Some(format!("/media/{id}"))
    }

    /// This person's own profile key, or None when this device doesn't hold it yet.
    async fn my_profile_key(&self) -> Option<(String, i64)> {
        let me = self.copy.read().unwrap().me.clone()?;
        let sealed = me.get("sealed")?.clone();
        let epoch = sealed.get("epoch").and_then(|e| e.as_i64())?;
        Some((self.profile_key(s(&me, "id"), &sealed).await?, epoch))
    }

    /// A new name and about line. A sealed profile's about line goes sealed; the name stays plain (search needs it).
    async fn set_profile(&self, name: &str, about: &str) -> Result<(), String> {
        // After any sealing under way, and from the profile as the server has it now (sealed or not decides the change).
        let _one = self.profile_lock.lock().await;
        self.sync().await;
        let me = self.copy.read().unwrap().me.clone().ok_or("session.signInAgain")?;
        let id = s(&me, "id").to_string();
        let about = about.trim().chars().take(140).collect::<String>();
        let op = if me.get("sealed").is_some() {
            let (key, _) = self.my_profile_key().await.ok_or("profile.locked")?;
            let cipher = if about.is_empty() { String::new() } else { secret::seal_with(&key, &json!({ "v": 1, "of": format!("about:{id}"), "text": about })).ok_or("e2e.badKeys")? };
            json!({ "type": "profile", "name": name.trim(), "aboutCipher": cipher })
        } else {
            json!({ "type": "profile", "name": name.trim(), "about": about })
        };
        let res = self.api.commit(&op, &self.client_id).await.map_err(net_code)?;
        if let Some(code) = failure_code(&res) {
            return Err(code);
        }
        self.sync().await;
        self.open_profiles().await;
        self.notify(EngineEvent::MeChanged);
        Ok(())
    }

    /// A new profile photo (a JPEG made square and small on the phone), or none for empty bytes. Sent as an encrypted file
    /// whose reference is sealed under the profile key, as the website sends one.
    async fn set_picture(&self, field: &str, bytes: Vec<u8>, mime: &str) -> Result<(), String> {
        let _one = self.profile_lock.lock().await;
        self.sync().await;
        let me = self.copy.read().unwrap().me.clone().ok_or("session.signInAgain")?;
        let id = s(&me, "id").to_string();
        if me.get("sealed").is_none() {
            self.keep_profile_keys_held().await;
            self.sync().await;
            self.open_profiles().await;
        }
        let Some((key, _)) = self.my_profile_key().await else { return Err("profile.locked".into()) };
        let op = if bytes.is_empty() {
            json!({ "type": field, "src": "", "cipher": "" })
        } else {
            let (sealed, record) = crate::media::seal_file(&bytes, mime).ok_or("media.seal")?;
            let mid = crate::b64::random_id(16);
            let res = self.api.put_media(&mid, sealed).await.map_err(net_code)?;
            if let Some(code) = failure_code(&res) {
                return Err(code);
            }
            let _ = self.store.set("media", &mid, &record);
            let src = format!("/media/{mid}");
            let cipher = secret::seal_with(&key, &json!({ "v": 1, "of": format!("{field}:{id}"), "src": src, "k": s(&record, "k"), "t": mime })).ok_or("e2e.badKeys")?;
            json!({ "type": field, "src": src, "cipher": cipher })
        };
        let res = self.api.commit(&op, &self.client_id).await.map_err(net_code)?;
        if let Some(code) = failure_code(&res) {
            return Err(code);
        }
        self.sync().await;
        self.open_profiles().await;
        self.notify(EngineEvent::MeChanged);
        Ok(())
    }

    /// Keeps this person's profile key where it should be (lib/e2e/profile.ts keepOnce): seals a profile from before sealing,
    /// makes a new key when someone holds it who no longer may, and sends it to everyone who should hold it and doesn't.
    async fn keep_profile_keys(&self) {
        let _one = self.profile_lock.lock().await;
        self.keep_profile_keys_held().await;
    }

    async fn keep_profile_keys_held(&self) {
        let Ok(mut state) = self.api.call("profileKeyState", json!([])).await else { return };
        if failure_code(&state).is_some() {
            return;
        }
        let me_id = self.copy.read().unwrap().me_id();
        if state.get("epoch").is_none_or(|e| e.is_null()) {
            if !self.seal_whole(1, &secret::new_key(), true).await {
                return;
            }
            match self.api.call("profileKeyState", json!([])).await {
                Ok(st) if st.get("epoch").is_some_and(|e| !e.is_null()) => state = st,
                _ => return,
            }
        } else if b(&state, "stale") {
            let epoch = state.get("epoch").and_then(|e| e.as_i64()).unwrap_or(0);
            match self.my_profile_key().await {
                Some((_, mine)) if mine == epoch => {}
                _ => return,
            }
            if !self.seal_whole(epoch + 1, &secret::new_key(), false).await {
                return;
            }
            match self.api.call("profileKeyState", json!([])).await {
                Ok(st) if st.get("epoch").is_some_and(|e| !e.is_null()) => state = st,
                _ => return,
            }
        }
        let keyless = strs(&state, "keyless");
        if keyless.is_empty() {
            return;
        }
        let epoch = state.get("epoch").and_then(|e| e.as_i64()).unwrap_or(0);
        let kept = self.e2e.plain_for(&format!("profile:{me_id}:{epoch}")).and_then(|p| p.get("meta").map(|m| s(m, "key").to_string())).filter(|k| !k.is_empty());
        let key = match kept {
            Some(k) => k,
            None => match self.my_profile_key().await {
                Some((k, e)) if e == epoch => k,
                _ => return,
            },
        };
        let payload = json!({ "v": ENVELOPE_VERSION, "body": "", "meta": { "v": 1, "of": format!("profile:{me_id}"), "epoch": epoch, "key": key } });
        for batch in keyless.chunks(40) {
            let Ok(targets) = self.api.call("profileGrantTargets", json!([batch])).await else { return };
            let devices: Vec<crate::e2e::Device> = serde_json::from_value(targets.get("devices").cloned().unwrap_or(json!([]))).unwrap_or_default();
            if devices.is_empty() {
                continue;
            }
            let Ok(envelope) = self.e2e.seal_to_devices(&payload, devices).await else { continue };
            match self.api.call("grantProfileKey", json!([epoch, envelope])).await {
                Ok(r) if failure_code(&r).is_none() => {}
                _ => return,
            }
        }
    }

    /// Seals the whole profile under `key` at `epoch` (lib/e2e/profile.ts sealWhole). `upload` makes encrypted copies of a
    /// profile's plain photo first (its first sealing); otherwise its photo is already a sealed file and keeps it.
    async fn seal_whole(&self, epoch: i64, key: &str, upload: bool) -> bool {
        let Some(vault) = self.account_key(true).await else { return false };
        let Some(me) = self.copy.read().unwrap().me.clone() else { return false };
        let id = s(&me, "id").to_string();
        let opened = self.copy.read().unwrap().profiles.get(&id).cloned();
        let (about, photo_src, banner_src) = match (&opened, me.get("sealed")) {
            (Some((_, a, p, bn)), Some(_)) => (a.clone(), p.clone(), bn.clone()),
            (_, Some(_)) => return false,
            _ => (s(&me, "about").to_string(), s(&me, "photo").to_string(), s(&me, "banner").to_string()),
        };
        // The photo and the banner each go as a sealed file under the new key; one that can't is the whole sealing failing,
        // so a banner set on the website is never dropped by a new key made here.
        let Some(photo) = self.seal_side(key, &id, "photo", &photo_src, upload).await else { return false };
        let Some(banner) = self.seal_side(key, &id, "banner", &banner_src, upload).await else { return false };
        let about = about.trim().chars().take(140).collect::<String>();
        let about_cipher = if about.is_empty() { String::new() } else { secret::seal_with(key, &json!({ "v": 1, "of": format!("about:{id}"), "text": about })).unwrap_or_default() };
        let held = json!({ "v": 1, "of": format!("profile:{id}"), "epoch": epoch, "key": key });
        self.e2e.remember_plain(&format!("profile:{id}:{epoch}"), &json!({ "v": ENVELOPE_VERSION, "body": "", "meta": held }));
        let Some(vault_cipher) = secret::seal_with(&vault, &held) else { return false };
        let input = json!({ "epoch": epoch, "vault": vault_cipher, "about": about_cipher, "photo": photo, "banner": banner });
        matches!(self.api.call("sealMyProfile", json!([input])).await, Ok(r) if failure_code(&r).is_none())
    }

    /// One picture of a profile (its photo or banner) sealed under `key` (lib/e2e/profile.ts sealWhole's side): `upload` makes
    /// an encrypted copy of a plain one first. None when it couldn't be done; an empty side is {media: null, cipher: ""}.
    async fn seal_side(&self, key: &str, id: &str, field: &str, src: &str, upload: bool) -> Option<Value> {
        if src.is_empty() || src.contains("?motion") {
            return Some(json!({ "media": null, "cipher": "" }));
        }
        let path = if upload {
            let plain = self.api.get_bytes(src).await.ok()?;
            let mime = if plain.starts_with(&[0x89, b'P', b'N', b'G']) { "image/png" } else if plain.starts_with(b"RIFF") { "image/webp" } else { "image/jpeg" };
            let (sealed, record) = crate::media::seal_file(&plain, mime)?;
            let mid = crate::b64::random_id(16);
            match self.api.put_media(&mid, sealed).await {
                Ok(r) if failure_code(&r).is_none() => {}
                _ => return None,
            }
            let _ = self.store.set("media", &mid, &record);
            format!("/media/{mid}")
        } else {
            src.to_string()
        };
        let mid = path.trim_start_matches("/media/").to_string();
        let record = self.store.get("media", &mid)?;
        let cipher = secret::seal_with(key, &json!({ "v": 1, "of": format!("{field}:{id}"), "src": path, "k": s(&record, "k"), "t": s(&record, "t") }))?;
        Some(json!({ "media": mid, "cipher": cipher }))
    }

    async fn statuses_of(&self, user_id: &str) -> Vec<StatusView> {
        let (list, me) = {
            let c = self.copy.read().unwrap();
            (c.statuses.iter().filter(|st| s(st, "userId") == user_id).cloned().collect::<Vec<_>>(), c.me_id())
        };
        let mut out = Vec::new();
        for st in list {
            let id = s(&st, "id").to_string();
            let clear_meta = st.get("meta").cloned().unwrap_or(json!({}));
            let mut view = StatusView {
                id: id.clone(),
                user_id: user_id.to_string(),
                kind: s(&st, "kind").to_string(),
                text: String::new(),
                bg: String::new(),
                src: s(&clear_meta, "src").to_string(),
                poster: s(&clear_meta, "poster").to_string(),
                caption: String::new(),
                at: i(&st, "createdAt"),
                viewed: b(&st, "viewed"),
                mine: user_id == me,
                waiting: false,
                duration_ms: 0,
                meta: String::new(),
                audience: s(&st, "audience").to_string(),
            };
            if st.get("cipher").is_none() {
                // An update from before updates were sealed.
                view.text = s(&st, "body").to_string();
                view.bg = s(&st, "bg").to_string();
                if view.kind != "text" && view.src.is_empty() {
                    view.src = view.text.clone();
                }
                let mut meta = st.get("meta").cloned().filter(|m| m.is_object()).unwrap_or(json!({}));
                for (k, as_) in [("viewers", "_viewers"), ("reactions", "_reactions"), ("myReaction", "_myReaction")] {
                    if let Some(v) = st.get(k) {
                        meta[as_] = v.clone();
                    }
                }
                view.meta = meta.to_string();
                out.push(view);
                continue;
            }
            let payload = self.e2e.open_envelope(&id, user_id, s(&st, "envelope"), false).await;
            let key = payload.as_ref().and_then(|p| p.get("meta").and_then(|m| m.get("key")).and_then(|k| k.as_str()).map(|k| k.to_string()));
            let content = key.as_deref().and_then(|k| secret::open_with(k, s(&st, "cipher")));
            match content {
                Some(c) => {
                    if let Some(Value::Object(media)) = c.get("media") {
                        for (mid, rec) in media {
                            let _ = self.store.set("media", mid, rec);
                        }
                    }
                    let mut meta = c.get("meta").cloned().unwrap_or(json!({}));
                    // A poll sticker (lib/e2e/flow.ts openStatus): on the poster's devices each vote opened with the poll's key;
                    // on anyone else's, their own pick.
                    if meta.pointer("/sticker/kind").and_then(|k| k.as_str()) == Some("poll") {
                        let options = meta.pointer("/sticker/options").and_then(|o| o.as_array()).map(|a| a.len()).unwrap_or(0);
                        if let Some(pk) = payload.as_ref().and_then(|p| p.pointer("/meta/pollKey")).and_then(|x| x.as_str()) {
                            let tally: Vec<Value> = st.get("votes").and_then(|v| v.as_array()).cloned().unwrap_or_default().iter()
                                .filter_map(|v| crate::poll::open_vote(pk, &id, s(v, "id"), s(v, "cipher"), options).map(|c| json!({ "id": s(v, "id"), "choice": c, "at": i(v, "at") })))
                                .collect();
                            meta["tally"] = Value::Array(tally);
                        }
                        let mine = st.get("myVote").and_then(|x| x.as_str()).and_then(|sv| key.as_deref().and_then(|k| crate::poll::open_own(k, sv, options)))
                            .or_else(|| self.store.get("kv", &format!("vote:{id}")).and_then(|v| v.as_u64()).map(|c| c as usize));
                        if let Some(c) = mine {
                            meta["myChoice"] = json!(c);
                        }
                    }
                    if view.kind == "text" {
                        view.text = s(&c, "body").to_string();
                    } else if view.src.is_empty() {
                        view.src = s(&c, "body").to_string();
                    }
                    view.bg = s(&c, "bg").to_string();
                    view.caption = s(&meta, "caption").to_string();
                    if view.poster.is_empty() {
                        view.poster = s(&meta, "poster").to_string();
                    }
                    view.duration_ms = (meta.get("duration").and_then(|d| d.as_f64()).unwrap_or(0.0) * 1000.0) as i64;
                    // Who has seen it and their reactions (on your own copy), your own reaction (on someone else's), beside its look.
                    for (k, as_) in [("viewers", "_viewers"), ("reactions", "_reactions"), ("myReaction", "_myReaction")] {
                        if let Some(v) = st.get(k) {
                            meta[as_] = v.clone();
                        }
                    }
                    // The rest of its look (the face, the words' colour, what's placed on it), as the website's meta.
                    view.meta = meta.to_string();
                }
                None => view.waiting = true,
            }
            out.push(view);
        }
        out.sort_by_key(|v| v.at);
        out
    }

    async fn load_older(&self, chat_id: &str) -> bool {
        let oldest = self.store.chat_messages(chat_id, None, 1_000_000).first().map(|(r, _)| i(r, "createdAt")).unwrap_or_else(|| self.server_now());
        let Ok(res) = self.api.call("olderMessages", json!([chat_id, oldest])).await else { return true };
        if failure_code(&res).is_some() {
            return false;
        }
        let msgs = res.get("messages").and_then(|m| m.as_array()).cloned().unwrap_or_default();
        if !msgs.is_empty() {
            self.open_and_store(msgs).await;
            self.notify(EngineEvent::MessagesChanged { chat_id: chat_id.to_string() });
        }
        res.get("more").and_then(|m| m.as_bool()).unwrap_or(false)
    }

    /// Rows from every chat (or one) for the calendar and the home screen's photos (Store::across), less what has run out.
    fn rows_across(&self, chat_id: Option<&str>, which: Across, limit: i64) -> Vec<MessageRow> {
        let rows = self.store.across(chat_id, which, limit);
        let copy = self.copy.read().unwrap();
        let me = copy.me_id();
        let now = self.server_now();
        let chats: HashMap<&str, &Value> = copy.chats.iter().map(|c| (s(c, "id"), c)).collect();
        rows.iter()
            .filter(|(raw, opened)| {
                let Some(chat) = chats.get(s(raw, "chatId")) else { return false };
                (chat_id.is_some() || !b(chat, "locked")) && !expired(opened.as_ref().unwrap_or(raw), timer_ms(s(chat, "disappearing")), now)
            })
            .map(|(raw, opened)| self.row_of(raw, opened.as_ref(), &copy, &me))
            .collect()
    }

    /// An event's new details (event_meta) over the ones it has: they show at once, and go sealed as an edit does (send_edit).
    fn edit_event(&self, message_id: &str, next: Value) {
        let Some((raw, opened)) = self.store.message(message_id) else { return };
        let mut m = opened.unwrap_or_else(|| raw.clone());
        if s(&m, "senderId") != self.copy.read().unwrap().me_id() || s(&m, "kind") != "event" {
            return;
        }
        let was = json!({ "body": m["body"], "edited": m["edited"], "meta": m["meta"] });
        let mut meta = m["meta"].as_object().cloned().unwrap_or_default();
        lay_event(&mut meta, Some(&next));
        self.queue_op(json!({ "type": "edit", "messageId": message_id, "body": "", "event": next }), was);
        m["meta"] = Value::Object(meta);
        m["edited"] = json!(true);
        let _ = self.store.set_opened(message_id, &m);
        self.notify(EngineEvent::MessagesChanged { chat_id: s(&raw, "chatId").to_string() });
    }

    /// The new words show at once; sealing and sending follow (send_edit), when there is a connection.
    fn edit(&self, message_id: &str, body: &str) {
        let Some((raw, opened)) = self.store.message(message_id) else { return };
        let mut m = opened.unwrap_or_else(|| raw.clone());
        if s(&m, "senderId") != self.copy.read().unwrap().me_id() {
            return;
        }
        let was = json!({ "body": m["body"], "edited": m["edited"] });
        self.queue_op(json!({ "type": "edit", "messageId": message_id, "body": body }), was);
        m["body"] = json!(body);
        m["edited"] = json!(true);
        let _ = self.store.set_opened(message_id, &m);
        self.notify(EngineEvent::MessagesChanged { chat_id: s(&raw, "chatId").to_string() });
    }

    async fn send_edit(&self, message_id: &str, body: &str, event: Option<&Value>) -> Result<(), String> {
        let gone = || "message.gone".to_string();
        let Some((raw, opened)) = self.store.message(message_id) else { return Err(gone()) };
        let m = opened.clone().unwrap_or(raw.clone());
        let chat_id = s(&m, "chatId").to_string();
        let (chat, me, sender_keys) = {
            let c = self.copy.read().unwrap();
            let Some(chat) = c.chat(&chat_id).cloned() else { return Err(gone()) };
            (chat, c.me_id(), c.singles.get("senderKeys").map(sync::truthy).unwrap_or(false))
        };
        let mut meta = m.get("meta").and_then(|x| x.as_object()).cloned().unwrap_or_default();
        lay_event(&mut meta, event);
        if let Some(rk) = self.reaction_key(&m) {
            meta.insert("rk".into(), json!(rk));
        }
        for k in SERVER_META {
            meta.remove(*k);
        }
        let media = self.e2e.plain_for(message_id).and_then(|p| p.get("media").cloned()).unwrap_or(json!({}));
        let payload = json!({ "v": ENVELOPE_VERSION, "body": body, "meta": Value::Object(meta), "media": media });
        let members = strs(&chat, "memberIds");
        let alone = members.iter().all(|x| x == &me);
        for refresh in [false, true] {
            let cipher = if sender_keys && s(&chat, "kind") != "direct" {
                self.e2e.seal_for_group(&chat_id, message_id, &payload, refresh, Some(&members)).await
            } else {
                self.e2e.seal_for(&payload, &members, alone).await
            };
            let cipher = cipher.map_err(|e| e.code)?;
            let before = self.e2e.plain_for(message_id);
            self.e2e.remember_plain(message_id, &payload);
            let res = self.api.commit(&json!({ "type": "edit", "messageId": message_id, "body": "", "cipher": cipher }), &self.client_id).await;
            let answer = match res {
                Ok(v) => failure_code(&v).map_or(Ok(()), Err),
                Err(e) => Err(net_code(e)),
            };
            let Err(code) = answer else { return Ok(()) };
            if let Some(b) = before {
                self.e2e.remember_plain(message_id, &b);
            }
            if refresh || !RESEAL.contains(&code.as_str()) {
                return Err(code);
            }
        }
        Err("failed".to_string())
    }

    fn react(&self, message_id: &str, emoji: &str) {
        let me = self.copy.read().unwrap().me_id();
        let Some((raw, opened)) = self.store.message(message_id) else { return };
        let m = opened.unwrap_or_else(|| raw.clone());
        let op = match self.reaction_key(&m) {
            Some(key) => json!({ "type": "react", "messageId": message_id, "userId": me, "emoji": "", "set": true, "cipher": secret::seal_reaction(&key, emoji).unwrap_or_default() }),
            // An encrypted message that can't be opened here has no key to seal with, and the emoji never goes in the clear.
            None if self.e2e.plain_for(message_id).is_some() || !s(&raw, "cipher").is_empty() => return,
            None => json!({ "type": "react", "messageId": message_id, "userId": me, "emoji": emoji, "set": true }),
        };
        self.queue_op(op, Value::Null);
        // Shown at once.
        let _ = self.store.set_opened(message_id, &self.reactions_afresh(&raw, m));
        self.notify(EngineEvent::MessagesChanged { chat_id: s(&raw, "chatId").to_string() });
    }

    fn archived_view(&self, u: &Value) -> StatusView {
        let id = s(u, "id").to_string();
        let src = |part: &str| if crate::archive::path(&self.dir, &id, part).exists() { format!("/archive/{part}/{id}") } else { String::new() };
        let meta = u.get("meta").cloned().unwrap_or(json!({}));
        StatusView {
            src: src("file"),
            poster: src("poster"),
            user_id: self.copy.read().unwrap().me_id(),
            kind: s(u, "kind").to_string(),
            text: s(u, "body").to_string(),
            bg: s(u, "bg").to_string(),
            caption: s(&meta, "caption").to_string(),
            at: i(u, "createdAt"),
            viewed: true,
            mine: true,
            waiting: false,
            duration_ms: (meta.get("duration").and_then(|d| d.as_f64()).unwrap_or(0.0) * 1000.0) as i64,
            meta: meta.to_string(),
            audience: if b(u, "close") { "close".to_string() } else { String::new() },
            id,
        }
    }

    /// Keeps this person's updates as they come (status-archive-keeper.tsx) and the archive in step with the account's vault.
    async fn archive_worker(self: Arc<Self>) {
        loop {
            self.archive_wanted.notified().await;
            tokio::time::sleep(Duration::from_millis(400)).await;
            if !self.started.load(Ordering::SeqCst) {
                return;
            }
            let _one = crate::archive::RUN.lock().await;
            if self.archive_keep().await {
                self.archive_sync.store(true, Ordering::SeqCst);
            }
            if !self.archive_sync.swap(false, Ordering::SeqCst) {
                continue;
            }
            // A vault is made only when there is something to put in it.
            let any = !crate::archive::all(&self.store).is_empty();
            let Some(key) = self.account_key(any).await else { continue };
            if crate::archive::sync(&self.store, &self.api, &self.dir, &key).await.unwrap_or(false) {
                self.notify(EngineEvent::ChatsChanged);
            }
        }
    }

    async fn archive_keep(&self) -> bool {
        let (me, on, now) = {
            let c = self.copy.read().unwrap();
            (c.me_id(), c.singles.get("settings").and_then(|v| v.get("statusArchive")) != Some(&json!(false)), self.server_now())
        };
        if !on || me.is_empty() {
            return false;
        }
        let mut added = false;
        for v in self.statuses_of(&me).await {
            if v.waiting || now - v.at >= crate::archive::LIVE_MS || !crate::archive::wants(&self.store, &v.id) {
                continue;
            }
            let meta: Value = serde_json::from_str(&v.meta).unwrap_or(json!({}));
            if v.kind == "text" && v.text.is_empty() && !meta["sticker"].is_object() {
                continue;
            }
            let mime = |src: &str, or: &str| self.store.get("media", src.rsplit('/').next().unwrap_or_default()).map(|r| s(&r, "t").to_string()).filter(|m| !m.is_empty()).unwrap_or(or.to_string());
            let mut file = None;
            let mut poster = None;
            if v.kind != "text" {
                // Not to be had now (no connection): tried again at the next change, while it is still up.
                let Ok(bytes) = self.media(&v.src).await else { continue };
                if bytes.is_empty() {
                    continue;
                }
                file = Some((bytes, mime(&v.src, match v.kind.as_str() { "video" => "video/mp4", "voice" => "audio/mp4", _ => "image/jpeg" })));
                if v.kind == "video" && !v.poster.is_empty() {
                    poster = self.media(&v.poster).await.ok().map(|p| (p, mime(&v.poster, "image/jpeg")));
                }
            }
            let mut u = json!({ "id": v.id, "kind": v.kind, "body": if v.kind == "text" { v.text.clone() } else { String::new() }, "bg": v.bg, "meta": crate::archive::kept_meta(&meta), "createdAt": v.at });
            if v.audience == "close" {
                u["close"] = json!(true);
            }
            added |= crate::archive::keep(&self.store, &self.dir, &u, file, poster);
        }
        added
    }

    async fn media(&self, src: &str) -> Result<Vec<u8>, EngineError> {
        if let Some((part, id)) = src.strip_prefix("/archive/").and_then(|r| r.split_once('/')) {
            return std::fs::read(crate::archive::path(&self.dir, id, part)).map_err(|_| fail("media.lost"));
        }
        let id = src.rsplit('/').next().unwrap_or_default().to_string();
        // A file of this device's still on its way up opens from the copy kept for sending.
        if let Ok(plain) = std::fs::read(format!("{}/outbox/{id}.plain", self.dir.trim_end_matches('/'))) {
            return Ok(plain);
        }
        let local = format!("{}/outbox/{id}", self.dir.trim_end_matches('/'));
        let bytes = match std::fs::read(&local) {
            Ok(b) => b,
            Err(_) => self.fetch_kept(src).await?,
        };
        let Some(record) = self.store.get("media", &id) else { return Ok(bytes) };
        crate::media::open_file(&record, &bytes).ok_or_else(|| fail("media.badKey"))
    }

    /// A file as the server sends it (still sealed when it is sealed), kept on the phone once fetched, so a photo, a face or
    /// a sticker seen before shows at once and costs no data the next time. The oldest go first past 400 MB.
    async fn fetch_kept(&self, src: &str) -> Result<Vec<u8>, EngineError> {
        use sha2::{Digest, Sha256};
        let dir = format!("{}/cache/media", self.dir.trim_end_matches('/'));
        let name: String = Sha256::digest(src.as_bytes()).iter().take(16).map(|b| format!("{b:02x}")).collect();
        let path = format!("{dir}/{name}");
        if let Ok(b) = std::fs::read(&path) {
            if !b.is_empty() {
                // Read now: last to go when room is made.
                if let Ok(f) = std::fs::File::options().append(true).open(&path) {
                    let _ = f.set_modified(std::time::SystemTime::now());
                }
                return Ok(b);
            }
        }
        let bytes = match self.api.get_bytes(src).await {
            Ok(b) => b,
            Err(ApiError::Status(202)) => return Err(self.want_file(src).await),
            Err(e) => return Err(api_err(e)),
        };
        if !bytes.is_empty() {
            let _ = std::fs::create_dir_all(&dir);
            let part = format!("{path}.part");
            if std::fs::write(&part, &bytes).is_ok() {
                let _ = std::fs::rename(&part, &path);
            }
            if self.kept_writes.fetch_add(1, Ordering::Relaxed) % 40 == 0 {
                let dir = dir.clone();
                tokio::task::spawn_blocking(move || trim_kept(&dir, 400 * 1024 * 1024));
            }
        }
        Ok(bytes)
    }

    // ----- Rows for the screens -----

    fn person_of(&self, u: &Value, copy: &Copy) -> Person {
        let id = s(u, "id").to_string();
        let (online, last) = copy.presence.get(&id).cloned().unwrap_or((b(u, "online"), u.get("lastSeen").cloned().unwrap_or(Value::Null)));
        // A sealed profile shows its about line and photo as opened here, or none until its key comes.
        let (photo, about, banner) = match (u.get("sealed"), copy.profiles.get(&id)) {
            (Some(_), Some((_, about, photo, banner))) => (photo.clone(), about.clone(), banner.clone()),
            (Some(_), None) => (String::new(), String::new(), String::new()),
            _ => (s(u, "photo").to_string(), s(u, "about").to_string(), s(u, "banner").to_string()),
        };
        Person {
            banner,
            name: s(u, "name").to_string(),
            handle: s(u, "handle").to_string(),
            hue: i(u, "hue") as i32,
            photo,
            about,
            online,
            mode: s(u, "mode").to_string(),
            last_seen: last.as_i64(),
            is_me: id == copy.me_id(),
            id,
        }
    }

    fn chat_rows(&self) -> Vec<ChatRow> {
        // The database is read before the copy is held, so a reader of the copy on the main thread never waits on it.
        let last = self.store.last_messages();
        let copy = self.copy.read().unwrap();
        let me = copy.me_id();
        let blocked: Vec<&str> = copy.singles.get("blocked").and_then(|b| b.as_array()).map(|a| a.iter().filter_map(|x| x.as_str()).collect()).unwrap_or_default();
        let favorites: Vec<&str> = copy.singles.get("favorites").and_then(|b| b.as_array()).map(|a| a.iter().filter_map(|x| x.as_str()).collect()).unwrap_or_default();
        let mut rows: Vec<ChatRow> = copy
            .chats
            .iter()
            .map(|c| {
                let id = s(c, "id").to_string();
                let kind = s(c, "kind").to_string();
                let members = strs(c, "memberIds");
                let other = if kind == "direct" { members.iter().find(|m| **m != me).cloned().or_else(|| Some(me.clone())) } else { None };
                let other_user = other.as_ref().and_then(|o| copy.user(o));
                let name = copy.names.get(&id).cloned().unwrap_or_else(|| {
                    let n = s(c, "name");
                    if kind == "direct" {
                        // A one-to-one chat is named after the other person (yourself, in a chat with yourself).
                        other_user.map(|u| s(u, "name").to_string()).filter(|x| !x.is_empty()).unwrap_or_else(|| n.to_string())
                    } else if n.is_empty() || c.get("nameCipher").is_some() {
                        // An encrypted group whose key hasn't reached this device yet.
                        "Group".to_string()
                    } else {
                        n.to_string()
                    }
                });
                // A one-to-one chat wears the other person's photo as this device opened it (a sealed profile's, too).
                let photo = if kind == "direct" {
                    other_user.map(|u| self.person_of(u, &copy).photo).unwrap_or_default()
                } else if c.get("photoCipher").is_some() {
                    // An encrypted group's photo is its sealed reference, as opened here (open_group_names_only).
                    copy.group_photos.get(&id).cloned().unwrap_or_default()
                } else {
                    s(c, "photo").to_string()
                };
                let mode = other.as_ref().and_then(|o| copy.user(o)).map(|u| s(u, "mode").to_string()).unwrap_or_default();
                let online = other.as_ref().map(|o| copy.presence.get(o).map(|p| p.0).unwrap_or(false)).unwrap_or(false);
                let preview = last.get(&id).map(|(raw, opened)| {
                    let m = opened.as_ref().unwrap_or(raw);
                    let sender = s(m, "senderId").to_string();
                    let sender_name = if sender == me { String::new() } else { copy.user(&sender).map(|u| s(u, "name").to_string()).unwrap_or_default() };
                    Preview {
                        message_id: s(m, "id").to_string(),
                        kind: s(m, "kind").to_string(),
                        text: match (&opened, s(m, "kind")) {
                            (None, _) => String::new(),
                            (Some(_), "poll") => m.get("meta").map(|x| s(x, "question").to_string()).unwrap_or_default(),
                            (Some(_), "event") => m.get("meta").map(|x| s(x, "title").to_string()).unwrap_or_default(),
                            // A caption the website put in the meta (its photos, albums and videos have no words of their own).
                            (Some(_), "image" | "album" | "video") if s(m, "body").is_empty() => m.get("meta").map(|x| s(x, "caption").to_string()).unwrap_or_default(),
                            _ => s(m, "body").to_string(),
                        },
                        mine: sender == me,
                        sender_id: sender,
                        sender_name,
                        ticks: s(m, "ticks").to_string(),
                        at: i(m, "createdAt"),
                        waiting: opened.is_none(),
                        deleted: b(m, "deleted"),
                        meta_json: m.get("meta").map(|x| x.to_string()).unwrap_or_else(|| "{}".into()),
                    }
                });
                let muted_until = match c.get("mutedUntil") {
                    Some(Value::String(s)) if s == "always" => -1,
                    Some(v) => v.as_i64().or_else(|| v.as_f64().map(|f| f as i64)).unwrap_or(0),
                    None => 0,
                };
                let muted = muted_until == -1 || muted_until > now_ms();
                // As awaitsReply in chat-list.tsx: the newest message that isn't a notice, a pin or deleted.
                let awaits_reply = match last.get(&id) {
                    Some((raw, opened)) => {
                        let m = opened.as_ref().unwrap_or(raw);
                        if !matches!(s(m, "kind"), "system" | "pin") && !b(m, "deleted") {
                            s(m, "senderId") != me
                        } else {
                            self.store
                                .chat_messages(&id, None, 40)
                                .iter()
                                .rev()
                                .map(|(raw, opened)| opened.as_ref().unwrap_or(raw))
                                .find(|m| !matches!(s(m, "kind"), "system" | "pin") && !b(m, "deleted"))
                                .map(|m| s(m, "senderId") != me)
                                .unwrap_or(false)
                        }
                    }
                    None => false,
                };
                let last_at = i(c, "lastAt").max(preview.as_ref().map(|p| p.at).unwrap_or(0));
                let is_blocked = other.as_deref().map(|o| o != me && blocked.contains(&o)).unwrap_or(false);
                let favorite_id = if kind == "direct" { other.as_deref().filter(|o| *o != me).unwrap_or(&id).to_string() } else { id.clone() };
                let favorite = favorites.contains(&favorite_id.as_str());
                let screen = c.get("screen").map(|x| s(x, "kind").to_string()).unwrap_or_default();
                // Whether one of the unread messages names this person (the chat list marks it with @).
                let unread = copy.unread(c);
                let mentioned = kind != "direct"
                    && unread > 0
                    && self.store.chat_messages(&id, None, unread.min(200)).iter().any(|(raw, opened)| {
                        let m = opened.as_ref().unwrap_or(raw);
                        s(m, "senderId") != me
                            && m.get("meta").map(|x| strs(x, "mentions").contains(&me) || b(x, "mentionAll")).unwrap_or(false)
                    });
                ChatRow {
                    hue: i(c, "hue") as i32,
                    member_ids: members,
                    other_id: other,
                    online,
                    mode,
                    unread: unread as i32,
                    pinned: b(c, "pinned"),
                    archived: b(c, "archived"),
                    muted,
                    locked: b(c, "locked"),
                    last_at,
                    preview,
                    // The draft as this device opened it (open_drafts), if it is the one the chat holds now.
                    draft: {
                        let cipher = s(c, "draftCipher");
                        let due = self.draft_turns.lock().unwrap().contains_key(&id);
                        if cipher.is_empty() && !due { String::new() } else { self.store.get("kv", &format!("draft:{id}")).filter(|k| b(k, "due") || (!cipher.is_empty() && s(k, "cipher") == cipher)).map(|k| s(&k, "body").to_string()).unwrap_or_default() }
                    },
                    disappearing: { let t = s(c, "disappearing"); if t.is_empty() { "off".to_string() } else { t.to_string() } },
                    exited: b(c, "exited"),
                    blocked: is_blocked,
                    mentioned,
                    screen,
                    favorite,
                    muted_until,
                    awaits_reply,
                    raw_json: c.to_string(),
                    id,
                    kind,
                    name,
                    photo,
                }
            })
            .collect();
        rows.sort_by(|a, b| b.pinned.cmp(&a.pinned).then(b.last_at.cmp(&a.last_at)));
        rows
    }

    fn row_of(&self, raw: &Value, opened: Option<&Value>, copy: &Copy, me: &str) -> MessageRow {
        let m = opened.unwrap_or(raw);
        let sender = s(m, "senderId").to_string();
        let sender_user = copy.user(&sender);
        let mut reactions: Vec<Reaction> = Vec::new();
        if let Some(Value::Object(r)) = m.get("reactions") {
            for (emoji, users) in r {
                let ids: Vec<String> = users.as_array().map(|a| a.iter().filter_map(|u| u.as_str().map(|s| s.to_string())).collect()).unwrap_or_default();
                if !ids.is_empty() {
                    reactions.push(Reaction { mine: ids.iter().any(|u| u == me), emoji: emoji.clone(), user_ids: ids });
                }
            }
        }
        let mut meta = m.get("meta").cloned().unwrap_or(json!({}));
        // A live share's latest position, sealed with the share's key: opened here for the screens.
        if let (Some(c), Some(k)) = (meta.get("liveCipher").and_then(|x| x.as_str()).map(|x| x.to_string()), meta.get("key").and_then(|x| x.as_str()).map(|x| x.to_string())) {
            if let Some(pos) = secret::open_with(&k, &c) {
                meta["lat"] = pos.get("lat").cloned().unwrap_or(Value::Null);
                meta["lng"] = pos.get("lng").cloned().unwrap_or(Value::Null);
            }
        }
        // A view once file is fetched only when it is opened (the server serves it that one time): never listed to draw.
        let raw_meta = raw.get("meta").cloned().unwrap_or(json!({}));
        let view_once = meta.get("viewOnce").map(sync::truthy).unwrap_or(false) || raw_meta.get("viewOnce").map(sync::truthy).unwrap_or(false);
        let opened_by: Vec<String> = [&meta, &raw_meta]
            .iter()
            .flat_map(|x| x.get("openedBy").and_then(|v| v.as_array()).cloned().unwrap_or_default())
            .filter_map(|v| v.as_str().map(|s| s.to_string()))
            .collect();
        let once_opened = view_once && if s(m, "senderId") == me { !opened_by.is_empty() } else { opened_by.iter().any(|u| u == me) || self.store.get("onceOpened", s(m, "id")).is_some() };
        let media = if view_once { Vec::new() } else { crate::media::refs_of(s(m, "kind"), &meta, self.e2e.plain_for(s(m, "id")).as_ref()) };
        let reply = m.get("replyToId").and_then(|x| x.as_str()).filter(|x| !x.is_empty()).and_then(|rid| {
            let quoted = self.store.message(rid);
            // An answer to a message since deleted stands on its own: nothing of the deleted one is quoted.
            if quoted.as_ref().is_some_and(|(r, o)| b(r, "deleted") || o.as_ref().is_some_and(|o| b(o, "deleted"))) {
                return None;
            }
            let (text, kind, from) = match &quoted {
                Some((r, o)) => {
                    let q = o.as_ref().unwrap_or(r);
                    (if o.is_some() { s(q, "body").to_string() } else { String::new() }, s(q, "kind").to_string(), s(q, "senderId").to_string())
                }
                None => (String::new(), String::new(), String::new()),
            };
            Some(ReplyRef { message_id: rid.to_string(), sender_name: copy.user(&from).map(|u| s(u, "name").to_string()).unwrap_or_default(), text, kind, mine: from == me })
        });
        MessageRow {
            id: s(m, "id").to_string(),
            chat_id: s(m, "chatId").to_string(),
            sender_name: sender_user.map(|u| s(u, "name").to_string()).unwrap_or_default(),
            sender_hue: sender_user.map(|u| i(u, "hue") as i32).unwrap_or(0),
            mine: sender == me,
            sender_id: sender,
            kind: s(m, "kind").to_string(),
            // A photo, album or video's caption is in its meta when the website sent it (the words are empty).
            body: if view_once && s(m, "senderId") != me {
                // Never drawn: they are shown when opened, that once.
                String::new()
            } else if opened.is_some() {
                let body = s(m, "body");
                let caption = m.get("meta").map(|x| s(x, "caption")).unwrap_or("");
                if body.is_empty() && !caption.is_empty() && ["image", "album", "video", "document"].contains(&s(m, "kind")) { caption.to_string() } else { body.to_string() }
            } else {
                String::new()
            },
            created_at: i(m, "createdAt"),
            ticks: s(m, "ticks").to_string(),
            edited: b(m, "edited"),
            deleted: b(m, "deleted"),
            starred: b(m, "starred"),
            forwarded: b(m, "forwarded"),
            waiting: opened.is_none(),
            reply,
            reactions,
            media,
            meta_json: meta.to_string(),
            view_once,
            once_opened,
            delivered_at: raw.get("ticksAt").or_else(|| m.get("ticksAt")).map(|t| i(t, "delivered")).unwrap_or(0),
            read_at: raw.get("ticksAt").or_else(|| m.get("ticksAt")).map(|t| i(t, "read")).unwrap_or(0),
        }
    }

    fn message_rows(&self, chat_id: &str, before: Option<i64>, limit: i64) -> Vec<MessageRow> {
        let rows = self.store.shown_messages(chat_id, before, limit);
        let copy = self.copy.read().unwrap();
        let me = copy.me_id();
        let ttl = copy.chats.iter().find(|c| s(c, "id") == chat_id).and_then(|c| timer_ms(s(c, "disappearing")));
        let now = self.server_now();
        rows.iter()
            .filter(|(raw, opened)| !expired(opened.as_ref().unwrap_or(raw), ttl, now))
            .map(|(raw, opened)| self.row_of(raw, opened.as_ref(), &copy, &me))
            .collect()
    }

    /// A chat's disappearing timer, as the copy has it (None when it is off or the chat isn't known).
    fn chat_timer(&self, chat_id: &str) -> Option<i64> {
        let copy = self.copy.read().unwrap();
        copy.chats.iter().find(|c| s(c, "id") == chat_id).and_then(|c| timer_ms(s(c, "disappearing")))
    }
}

/// Makes room in the kept files: the least lately read go first until they come under `cap` bytes.
fn trim_kept(dir: &str, cap: u64) {
    let Ok(read) = std::fs::read_dir(dir) else { return };
    let mut files: Vec<(std::time::SystemTime, u64, std::path::PathBuf)> = read
        .filter_map(|e| e.ok())
        .filter_map(|e| {
            let m = e.metadata().ok()?;
            m.is_file().then(|| (m.modified().unwrap_or(std::time::UNIX_EPOCH), m.len(), e.path()))
        })
        .collect();
    let mut total: u64 = files.iter().map(|f| f.1).sum();
    if total <= cap {
        return;
    }
    files.sort_by_key(|f| f.0);
    for (_, len, path) in files {
        if total <= cap * 9 / 10 {
            break;
        }
        if std::fs::remove_file(&path).is_ok() {
            total = total.saturating_sub(len);
        }
    }
}

/// How long messages last under a disappearing timer (lib/server/retention.ts TIMER_MS); None for off.
fn timer_ms(timer: &str) -> Option<i64> {
    const DAY: i64 = 24 * 60 * 60 * 1000;
    match timer {
        "24h" => Some(DAY),
        "7d" => Some(7 * DAY),
        "90d" => Some(90 * DAY),
        _ => None,
    }
}

/// Past its chat's timer, as the server hides it (lib/server/retention.ts outlived): starred ones and ones still sending stay, and an
/// event until it is over (one that repeats, until it is deleted).
fn expired(m: &Value, ttl: Option<i64>, now: i64) -> bool {
    match ttl {
        Some(t) => !b(m, "starred") && s(m, "ticks") != "sending" && now - i(m, "createdAt") >= t && !still_on(m, now) && !kept(m),
        None => false,
    }
}

/// Meta of an entry of who owes who: a bill, a payment, or one taken back.
fn is_money(meta: &Value) -> bool {
    ["bill", "billPaid", "paid"].iter().any(|k| meta.get(*k).is_some_and(|v| v.is_object())) || meta.get("moneyOff").is_some_and(|v| v.is_string())
}

/// Kept past the timer (lib/sync-merge.ts): an entry of who owes who, or a message marked as one that can't be opened here. Other words
/// sent with the mark go like the rest.
fn kept(m: &Value) -> bool {
    m.get("meta").is_some_and(|meta| b(meta, "keep") && (is_money(meta) || b(meta, "undecryptable") || !s(m, "cipher").is_empty()))
}

/// An event that isn't over yet (or can't be opened here, so it can't be said to be).
fn still_on(m: &Value, now: i64) -> bool {
    let Some(meta) = m.get("meta").filter(|_| s(m, "kind") == "event") else { return false };
    let starts = i(meta, "startsAt");
    let hour = 3_600_000;
    starts == 0 || !s(meta, "repeat").is_empty() || now < i(meta, "eventEnds").max(starts + if b(meta, "allDay") { 24 * hour } else { hour })
}

#[cfg(test)]
mod timer_tests {
    use super::*;

    #[test]
    fn who_owes_who_outlives_the_timer_and_words_do_not() {
        let day = 24 * 60 * 60 * 1000;
        let (now, week) = (30 * day, Some(7 * day));
        let m = |meta: Value| json!({ "kind": "text", "createdAt": now - 20 * day, "ticks": "read", "meta": meta });
        assert!(!expired(&m(json!({ "keep": true, "bill": {} })), week, now));
        assert!(!expired(&m(json!({ "keep": true, "paid": {} })), week, now));
        assert!(!expired(&m(json!({ "keep": true, "moneyOff": "x" })), week, now));
        assert!(expired(&m(json!({ "keep": true })), week, now));
        assert!(expired(&m(json!({ "bill": {} })), week, now));
        let mut shut = m(json!({ "keep": true }));
        shut["cipher"] = json!("sealed");
        assert!(!expired(&shut, week, now));
    }

    #[test]
    fn an_event_stays_until_it_is_over() {
        let day = 24 * 60 * 60 * 1000;
        let (now, week) = (30 * day, Some(7 * day));
        let ev = |meta: Value| json!({ "createdAt": now - 10 * day, "ticks": "read", "kind": "event", "meta": meta });
        assert!(!expired(&ev(json!({ "startsAt": now + 9 * day })), week, now));
        assert!(expired(&ev(json!({ "startsAt": now - 2 * day })), week, now));
        assert!(!expired(&ev(json!({ "startsAt": now - 2 * day, "eventEnds": now + day })), week, now));
        assert!(!expired(&ev(json!({ "startsAt": now - 9 * day, "repeat": "weekly" })), week, now));
        assert!(!expired(&ev(json!({ "startsAt": now - day / 2, "allDay": true })), week, now));
    }

    #[test]
    fn messages_past_the_timer_go_but_starred_and_sending_stay() {
        let now = 10 * 24 * 60 * 60 * 1000;
        let old = json!({ "createdAt": now - 2 * 24 * 60 * 60 * 1000, "ticks": "read" });
        let fresh = json!({ "createdAt": now - 60_000, "ticks": "read" });
        let starred = json!({ "createdAt": 0, "ticks": "read", "starred": true });
        let sending = json!({ "createdAt": 0, "ticks": "sending" });
        let day = timer_ms("24h");
        assert!(expired(&old, day, now));
        assert!(!expired(&fresh, day, now));
        assert!(!expired(&starred, day, now));
        assert!(!expired(&sending, day, now));
        assert!(!expired(&old, timer_ms("7d"), now));
        assert!(!expired(&old, timer_ms("off"), now));
        assert_eq!(timer_ms("90d"), Some(90 * 24 * 60 * 60 * 1000));
    }
}

/// What a plan's link shows in other apps (lib/plans.ts planLookOf, the same sum): its stock background, its own photo's
/// colour, and its name and time only when its maker turned on showing them. Never its own photo, place or words.
fn plan_look(plan: &Value) -> Value {
    let mut look = json!({});
    let own = plan.get("photo").and_then(|p| p.as_str()).is_some_and(|p| !p.is_empty());
    if !own {
        if let Some(c) = plan.get("cover").and_then(|c| c.as_i64()) {
            look["cover"] = json!(c);
        }
    }
    if let Some(t) = plan.get("tint").and_then(|t| t.as_str()) {
        look["tint"] = json!(t);
    }
    // How it is drawn: its styles, and what its maker wrote or put there to be seen by anyone.
    for k in ["font", "ink"] {
        if let Some(n) = plan.get(k).and_then(|n| n.as_i64()).filter(|n| *n > 0) {
            look[k] = json!(n);
        }
    }
    for k in ["fx", "shade"] {
        if let Some(v) = plan.get(k).and_then(|v| v.as_str()).filter(|v| !v.is_empty()) {
            look[k] = json!(v);
        }
    }
    if let Some(card) = plan.get("card").and_then(|c| c.as_object()) {
        for k in ["style", "line", "pic"] {
            if let Some(v) = card.get(k) {
                look[k] = v.clone();
            }
        }
    }
    if plan.get("preview").and_then(|p| p.as_bool()) == Some(true) {
        let title: String = plan.get("title").and_then(|t| t.as_str()).unwrap_or("").chars().take(80).collect();
        if !title.is_empty() {
            look["title"] = json!(title);
        }
        let times = plan.get("times").and_then(|t| t.as_array()).cloned().unwrap_or_default();
        let fixed = plan.get("fixed").and_then(|f| f.as_u64()).map(|f| f as usize).or(if times.len() == 1 { Some(0) } else { None });
        if let Some(at) = fixed.and_then(|f| times.get(f)).and_then(|t| t.get("start")).and_then(|x| x.as_i64()) {
            look["when"] = json!(at);
        }
        if let Some(tz) = plan.get("tz").and_then(|t| t.as_str()) {
            look["tz"] = json!(tz);
        }
    }
    look
}
