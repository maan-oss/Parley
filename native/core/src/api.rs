//! Talking to Parley's server: the same endpoints the website uses, plus /api/app/<name> for what the website calls as server
//! actions. The session is the same cookie the website's is, kept in the device's database so the app stays signed in.

use crate::store::Store;
use futures_util::StreamExt;
use reqwest::cookie::CookieStore;
use reqwest::header::HeaderValue;
use serde_json::{json, Value};
use std::collections::BTreeMap;
use std::sync::{Arc, Mutex};
use std::time::Duration;

// "Android" in it, so Linked devices names this phone as an Android one (deviceLabel in lib/server/accounts.ts).
pub const USER_AGENT: &str = "Parley/0.9 (Android; native; ParleyApp)";

#[derive(Debug, thiserror::Error, Clone)]
pub enum ApiError {
    #[error("no connection")]
    Network,
    #[error("signed out")]
    SignedOut,
    #[error("another account is active")]
    Moved,
    #[error("server answered {0}")]
    Status(u16),
    #[error("unreadable answer")]
    Decode,
}

/// The session cookie (and any other the server sets), kept in the database.
pub struct Cookies {
    store: Arc<Store>,
    jar: Mutex<BTreeMap<String, String>>,
}

impl Cookies {
    fn new(store: Arc<Store>) -> Cookies {
        let jar = store.meta("cookies").and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default();
        Cookies { store, jar: Mutex::new(jar) }
    }

    pub fn clear(&self) {
        self.jar.lock().unwrap().clear();
        let _ = self.store.set_meta("cookies", "{}");
    }

    pub fn has_session(&self) -> bool {
        self.jar.lock().unwrap().contains_key("parley_session")
    }
}

impl CookieStore for Cookies {
    fn set_cookies(&self, headers: &mut dyn Iterator<Item = &HeaderValue>, _url: &reqwest::Url) {
        let mut jar = self.jar.lock().unwrap();
        let mut changed = false;
        for h in headers {
            let Ok(text) = h.to_str() else { continue };
            let mut parts = text.split(';');
            let Some(pair) = parts.next() else { continue };
            let Some((name, value)) = pair.split_once('=') else { continue };
            let name = name.trim().to_string();
            let value = value.trim().to_string();
            let gone = value.is_empty()
                || parts.any(|p| {
                    let p = p.trim().to_ascii_lowercase();
                    p == "max-age=0" || p.starts_with("max-age=-") || p.starts_with("expires=thu, 01 jan 1970")
                });
            if gone {
                changed |= jar.remove(&name).is_some();
            } else if jar.get(&name) != Some(&value) {
                jar.insert(name, value);
                changed = true;
            }
        }
        if changed {
            let _ = self.store.set_meta("cookies", &serde_json::to_string(&*jar).unwrap_or_default());
        }
    }

    fn cookies(&self, _url: &reqwest::Url) -> Option<HeaderValue> {
        let jar = self.jar.lock().unwrap();
        if jar.is_empty() {
            return None;
        }
        let text = jar.iter().map(|(k, v)| format!("{k}={v}")).collect::<Vec<_>>().join("; ");
        HeaderValue::from_str(&text).ok()
    }
}

pub struct Api {
    /// Server time minus this device's time, in ms, from the server's Date header (messages are stamped in server time).
    pub skew: std::sync::atomic::AtomicI64,
    pub base: String,
    http: reqwest::Client,
    stream_http: reqwest::Client,
    pub cookies: Arc<Cookies>,
}

pub enum SyncAnswer {
    Delta(Value),
    SignedOut,
    Moved,
    Failed,
}

/// How long a small request (not the live stream, not a file) may take before it counts as failed.
const REQUEST_TIMEOUT: Duration = Duration::from_secs(45);

impl Api {
    pub fn new(base: &str, store: Arc<Store>) -> Api {
        let cookies = Arc::new(Cookies::new(store));
        let base = base.trim_end_matches('/').to_string();
        // The routes the website guards against other sites (sameOrigin: a plan, its answers) want the request to say it comes
        // from the server's own address, as the website's own pages do.
        let mut headers = reqwest::header::HeaderMap::new();
        if let Ok(v) = reqwest::header::HeaderValue::from_str(&base) {
            headers.insert(reqwest::header::ORIGIN, v);
        }
        let build = || {
            reqwest::Client::builder()
                .user_agent(USER_AGENT)
                .default_headers(headers.clone())
                .cookie_provider(cookies.clone())
                .connect_timeout(Duration::from_secs(10))
                .pool_idle_timeout(Duration::from_secs(90))
                .tcp_keepalive(Duration::from_secs(30))
                // A ping every 25 seconds while the connection is open, so a phone's network keeps it and a dead one is
                // noticed within seconds rather than on the next message.
                .http2_keep_alive_interval(Duration::from_secs(25))
                .http2_keep_alive_timeout(Duration::from_secs(10))
                .http2_keep_alive_while_idle(true)
                .gzip(true)
                .build()
                .expect("an HTTP client")
        };
        // The live stream and every small request (a message, a sync, a call's signal) share one connection: the stream keeps
        // it open, so a message sent after a quiet spell goes at once instead of opening a new connection first (three round
        // trips to the server, about half a second from Australia to Mumbai). Files go on a connection of their own, so a big
        // upload never holds a message up behind it. Small requests carry their own time limit (REQUEST_TIMEOUT).
        // Files go over HTTP/1.1, so parts sent together each get a connection (HTTP/2 would put them all on one).
        let files = reqwest::Client::builder()
            .user_agent(USER_AGENT)
            .default_headers(headers.clone())
            .cookie_provider(cookies.clone())
            .connect_timeout(Duration::from_secs(10))
            .pool_idle_timeout(Duration::from_secs(90))
            .tcp_keepalive(Duration::from_secs(30))
            .http1_only()
            .gzip(true)
            .build()
            .expect("an HTTP client");
        Api { skew: std::sync::atomic::AtomicI64::new(0), base, http: build(), stream_http: files, cookies }
    }

    fn url(&self, path: &str) -> String {
        format!("{}{}", self.base, path)
    }

    /// The server's own address ("https://parleymessenger.com"), for links made here (an invite link).
    pub fn origin(&self) -> &str {
        &self.base
    }

    /// One of the website's server actions, by name (app/api/app/[fn]). `args` is the list of its arguments.
    pub async fn call(&self, name: &str, args: Value) -> Result<Value, ApiError> {
        let res = self
            .http
            .post(self.url(&format!("/api/app/{name}")))
            .header("Content-Type", "application/json")
            .body(args.to_string())
            .timeout(REQUEST_TIMEOUT)
            .send()
            .await
            .map_err(|_| ApiError::Network)?;
        let status = res.status().as_u16();
        if status != 200 {
            return Err(ApiError::Status(status));
        }
        res.json::<Value>().await.map_err(|_| ApiError::Decode)
    }

    /// A change, sealed as the server takes it (app/api/commit). The answer is `{ok: true}` or a failure with its code.
    pub async fn commit(&self, op: &Value, client_id: &str) -> Result<Value, ApiError> {
        let res = self
            .http
            .post(self.url("/api/commit"))
            .header("Content-Type", "application/json")
            .body(json!({ "op": op, "clientId": client_id }).to_string())
            .timeout(REQUEST_TIMEOUT)
            .send()
            .await
            .map_err(|_| ApiError::Network)?;
        let status = res.status().as_u16();
        if status != 200 {
            return Err(ApiError::Status(status));
        }
        res.json::<Value>().await.map_err(|_| ApiError::Decode)
    }

    pub async fn sync(&self, cursor: &str, have: &Value, as_user: &str) -> SyncAnswer {
        let body = json!({ "v": 1, "cursor": cursor, "have": have }).to_string();
        let res = match self
            .http
            .post(self.url("/api/sync"))
            .header("Content-Type", "application/json")
            .header("X-Parley-Account", as_user)
            .body(body)
            .timeout(REQUEST_TIMEOUT)
            .send()
            .await
        {
            Ok(r) => r,
            Err(_) => return SyncAnswer::Failed,
        };
        if let Some(date) = res.headers().get("date").and_then(|d| d.to_str().ok()).and_then(|d| httpdate::parse_http_date(d).ok()) {
            if let Ok(server) = date.duration_since(std::time::UNIX_EPOCH) {
                // The Date header is to the second; a skew under two seconds is left alone.
                let skew = server.as_millis() as i64 + 500 - crate::util::now_ms();
                self.skew.store(if skew.abs() < 2000 { 0 } else { skew }, std::sync::atomic::Ordering::Relaxed);
            }
        }
        match res.status().as_u16() {
            200 => match res.json::<Value>().await {
                Ok(v) => SyncAnswer::Delta(v),
                Err(_) => SyncAnswer::Failed,
            },
            401 => SyncAnswer::SignedOut,
            409 => SyncAnswer::Moved,
            _ => SyncAnswer::Failed,
        }
    }

    /// Says this device is still here (the server lets a stream go after two minutes without one). `away`: the app is in the
    /// background, so contacts see "last seen".
    pub async fn alive(&self, client: &str, away: bool) -> Result<bool, ApiError> {
        let res = self
            .http
            .get(self.url(&format!("/api/events/alive?client={client}{}", if away { "&away=1" } else { "" })))
            .timeout(REQUEST_TIMEOUT)
            .send()
            .await
            .map_err(|_| ApiError::Network)?;
        match res.status().as_u16() {
            204 => Ok(true),
            404 => Ok(false),
            401 => Err(ApiError::SignedOut),
            s => Err(ApiError::Status(s)),
        }
    }

    pub async fn typing(&self, chat_id: &str, kind: Option<&str>, seq: u64) {
        let _ = self
            .http
            .post(self.url("/api/events/typing"))
            .header("Content-Type", "application/json")
            .body(json!({ "chatId": chat_id, "kind": kind, "seq": seq }).to_string())
            .timeout(REQUEST_TIMEOUT)
            .send()
            .await;
    }

    /// The live stream of events (Server-Sent Events). Calls `each` with every event until the stream ends or fails.
    pub async fn events(&self, as_user: &str, client: &str, away: bool, mut each: impl FnMut(Value)) -> Result<(), ApiError> {
        let res = self
            .http
            .get(self.url(&format!("/api/events?as={as_user}&client={client}{}", if away { "&away=1" } else { "" })))
            .header("Accept", "text/event-stream")
            .send()
            .await
            .map_err(|_| ApiError::Network)?;
        match res.status().as_u16() {
            200 => {}
            401 => return Err(ApiError::SignedOut),
            409 => return Err(ApiError::Moved),
            s => return Err(ApiError::Status(s)),
        }
        let mut stream = res.bytes_stream();
        let mut buf: Vec<u8> = Vec::new();
        // The server says something at least every 15 seconds; silence for longer means the connection is gone.
        loop {
            let next = tokio::time::timeout(Duration::from_secs(40), stream.next()).await.map_err(|_| ApiError::Network)?;
            let Some(chunk) = next else { return Ok(()) };
            let chunk = chunk.map_err(|_| ApiError::Network)?;
            buf.extend_from_slice(&chunk);
            while let Some(pos) = find_double_newline(&buf) {
                let frame: Vec<u8> = buf.drain(..pos + 2).collect();
                let text = String::from_utf8_lossy(&frame);
                let mut data = String::new();
                for line in text.lines() {
                    if let Some(rest) = line.strip_prefix("data:") {
                        if !data.is_empty() {
                            data.push('\n');
                        }
                        data.push_str(rest.strip_prefix(' ').unwrap_or(rest));
                    }
                }
                if !data.is_empty() {
                    if let Ok(v) = serde_json::from_str::<Value>(&data) {
                        each(v);
                    }
                }
            }
        }
    }

    /// Puts a sealed file on the server (app/media/[id], PUT): up to 12 MB in one request.
    pub async fn put_media(&self, id: &str, bytes: Vec<u8>) -> Result<Value, ApiError> {
        self.put_media_as(id, bytes, "application/octet-stream").await
    }

    /// A file sent as it is, with its own type (a picture the server keeps unsealed, as the website's uploadBlob does).
    pub async fn put_media_as(&self, id: &str, bytes: Vec<u8>, mime: &str) -> Result<Value, ApiError> {
        let res = self
            .stream_http
            .put(self.url(&format!("/media/{id}")))
            .header("Content-Type", mime)
            .body(bytes)
            .timeout(std::time::Duration::from_secs(120))
            .send()
            .await
            .map_err(|_| ApiError::Network)?;
        let status = res.status().as_u16();
        if status == 401 {
            return Err(ApiError::SignedOut);
        }
        if status >= 500 {
            return Err(ApiError::Status(status));
        }
        res.json::<Value>().await.map_err(|_| ApiError::Decode)
    }

    /// A JSON GET from one of the website's routes, answered with JSON (a refusal's body too, below 500).
    pub async fn get_json(&self, path: &str) -> Result<Value, ApiError> {
        let res = self.http.get(self.url(path)).timeout(REQUEST_TIMEOUT).send().await.map_err(|_| ApiError::Network)?;
        let status = res.status().as_u16();
        if status == 401 {
            return Err(ApiError::SignedOut);
        }
        if status >= 500 {
            return Err(ApiError::Status(status));
        }
        res.json::<Value>().await.map_err(|_| ApiError::Decode)
    }

    /// The same, with the status it came with, for a route where a refusal means something. None when nothing came.
    pub async fn get_answer(&self, path: &str) -> Option<(u16, Value)> {
        let res = self.http.get(self.url(path)).timeout(REQUEST_TIMEOUT).send().await.ok()?;
        let status = res.status().as_u16();
        Some((status, res.json::<Value>().await.unwrap_or(Value::Null)))
    }

    /// A JSON request to one of the website's routes (POST, DELETE...), answered with JSON.
    pub async fn send_json(&self, method: reqwest::Method, path: &str, body: &Value) -> Result<Value, ApiError> {
        let res = self.http.request(method, self.url(path)).json(body).timeout(REQUEST_TIMEOUT).send().await.map_err(|_| ApiError::Network)?;
        let status = res.status().as_u16();
        if status == 401 {
            return Err(ApiError::SignedOut);
        }
        if status >= 500 {
            return Err(ApiError::Status(status));
        }
        res.json::<Value>().await.map_err(|_| ApiError::Decode)
    }

    /// JSON sent for bytes back (a plan's link picture, drawn as its maker chooses how it looks).
    pub async fn json_for_bytes(&self, path: &str, body: &Value) -> Result<Vec<u8>, ApiError> {
        let res = self.http.post(self.url(path)).json(body).timeout(std::time::Duration::from_secs(40)).send().await.map_err(|_| ApiError::Network)?;
        match res.status().as_u16() {
            200 => Ok(res.bytes().await.map_err(|_| ApiError::Network)?.to_vec()),
            401 => Err(ApiError::SignedOut),
            s => Err(ApiError::Status(s)),
        }
    }

    /// Bytes posted to a route with headers of its own (a plan's photo: its small copy's length in X-Thumb-Bytes).
    pub async fn post_bytes_with(&self, path: &str, bytes: Vec<u8>, extra: &[(&str, String)]) -> Result<Value, ApiError> {
        let mut req = self.stream_http.post(self.url(path)).header("Content-Type", "application/octet-stream");
        for (k, v) in extra {
            req = req.header(*k, v.as_str());
        }
        let res = req.body(bytes).timeout(std::time::Duration::from_secs(120)).send().await.map_err(|_| ApiError::Network)?;
        let status = res.status().as_u16();
        if status == 401 {
            return Err(ApiError::SignedOut);
        }
        if status >= 500 {
            return Err(ApiError::Status(status));
        }
        res.json::<Value>().await.map_err(|_| ApiError::Decode)
    }

    /// Bytes to a route, as application/octet-stream: a file, or one part of a large one.
    pub async fn put_bytes(&self, path: &str, bytes: Vec<u8>) -> Result<Value, ApiError> {
        let res = self
            .stream_http
            .put(self.url(path))
            .header("Content-Type", "application/octet-stream")
            .body(bytes)
            .timeout(std::time::Duration::from_secs(180))
            .send()
            .await
            .map_err(|_| ApiError::Network)?;
        let status = res.status().as_u16();
        if status == 401 {
            return Err(ApiError::SignedOut);
        }
        if status >= 500 {
            return Err(ApiError::Status(status));
        }
        res.json::<Value>().await.map_err(|_| ApiError::Decode)
    }

    /// A file, piece by piece as it arrives, so a large one never sits in memory whole. `each` returns false to stop.
    pub async fn download(&self, path: &str, mut each: impl FnMut(&[u8]) -> bool) -> Result<(), ApiError> {
        let mut res = self.stream_http.get(self.url(path)).send().await.map_err(|_| ApiError::Network)?;
        let status = res.status().as_u16();
        if status == 401 {
            return Err(ApiError::SignedOut);
        }
        if status != 200 {
            return Err(ApiError::Status(status));
        }
        while let Some(chunk) = res.chunk().await.map_err(|_| ApiError::Network)? {
            if !each(&chunk) {
                return Err(ApiError::Decode);
            }
        }
        Ok(())
    }

    /// A file's bytes (sealed media, a photo).
    pub async fn get_bytes(&self, path: &str) -> Result<Vec<u8>, ApiError> {
        let url = if path.starts_with("http") { path.to_string() } else { self.url(path) };
        let res = self.stream_http.get(url).send().await.map_err(|_| ApiError::Network)?;
        let status = res.status().as_u16();
        if status == 401 {
            return Err(ApiError::SignedOut);
        }
        if status != 200 {
            return Err(ApiError::Status(status));
        }
        Ok(res.bytes().await.map_err(|_| ApiError::Network)?.to_vec())
    }
}

fn find_double_newline(buf: &[u8]) -> Option<usize> {
    buf.windows(2).position(|w| w == b"\n\n")
}

/// A server function's answer is a failure: `{ok: false, code}`. Gives the code.
pub fn failure_code(v: &Value) -> Option<String> {
    if v.get("ok") == Some(&Value::Bool(false)) {
        Some(v.get("code").and_then(|c| c.as_str()).unwrap_or("failed").to_string())
    } else {
        None
    }
}
