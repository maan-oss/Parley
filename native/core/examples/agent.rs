//! A native device driven by JSON lines on stdin, for tests that mix it with the website (e2e probes).
//! Each command gets one JSON line back on stdout.
use parley_core::engine::{Engine, EngineListener};
use parley_core::model::EngineEvent;
use serde_json::{json, Value};
use std::io::{BufRead, Write};
use std::sync::Arc;
use std::time::{Duration, Instant};

/// Keeps the call events that come, for the "calls" command.
struct Calls(std::sync::Mutex<Vec<Value>>);
impl EngineListener for Calls {
    fn on_event(&self, e: EngineEvent) {
        match e {
            EngineEvent::Call { json } | EngineEvent::Group { json } => {
                if let Ok(v) = serde_json::from_str(&json) {
                    self.0.lock().unwrap().push(v);
                }
            }
            _ => {}
        }
    }
}

fn main() {
    let server = std::env::var("PARLEY_SERVER").unwrap_or_else(|_| "http://localhost:3100".into());
    let dir = std::env::var("PARLEY_DIR").unwrap_or_else(|_| std::env::temp_dir().join(format!("parley-agent-{}", std::process::id())).to_string_lossy().to_string());
    std::fs::create_dir_all(&dir).unwrap();
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let e = Engine::new(dir, server);
    let calls = Arc::new(Calls(std::sync::Mutex::new(Vec::new())));
    e.set_listener(calls.clone());
    let stdin = std::io::stdin();
    let mut out = std::io::stdout();
    for line in stdin.lock().lines() {
        let Ok(line) = line else { break };
        let Ok(c) = serde_json::from_str::<Value>(&line) else { continue };
        let g = |k: &str| c.get(k).and_then(|x| x.as_str()).unwrap_or("").to_string();
        let answer: Value = match g("cmd").as_str() {
            "signup" => match rt.block_on(e.sign_up(g("name"), g("handle"), g("password"), String::new(), "1990-01-01".into(), Some("AU".into()), Some("en".into()), None)) {
                Ok(code) => json!({ "ok": true, "recovery": code }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "signin" => match rt.block_on(e.sign_in(g("handle"), g("password"), None, None)) {
                Ok(_) => json!({ "ok": true }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "start" => match rt.block_on(e.start()) {
                Ok(()) => json!({ "ok": true, "me": e.me().map(|m| json!({ "id": m.id, "handle": m.handle })) }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "direct" => match rt.block_on(e.open_direct(g("user"))) {
                Ok(id) => json!({ "ok": true, "chat": id }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "send" => match e.send_text(g("chat"), g("text"), None) {
                Ok(id) => json!({ "ok": true, "id": id }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "photo" => {
                let bytes = std::fs::read(g("path")).unwrap_or_default();
                match e.send_photo(g("chat"), bytes, g("mime"), c.get("w").and_then(|x| x.as_i64()).unwrap_or(0) as i32, c.get("h").and_then(|x| x.as_i64()).unwrap_or(0) as i32, String::new(), g("caption"), None) {
                    Ok(id) => json!({ "ok": true, "id": id }),
                    Err(err) => json!({ "ok": false, "code": err.to_string() }),
                }
            }
            "media" => match rt.block_on(e.media(g("src"))) {
                Ok(b) => json!({ "ok": true, "bytes": b.len(), "head": b.iter().take(4).map(|x| format!("{x:02x}")).collect::<String>() }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "chats" => json!(e.chats().iter().map(|c| json!({ "id": c.id, "kind": c.kind, "name": c.name, "unread": c.unread, "preview": c.preview.as_ref().map(|p| p.text.clone()) })).collect::<Vec<_>>()),
            "messages" => json!(e.messages(g("chat"), None, 200).iter().map(|m| json!({ "id": m.id, "body": m.body, "mine": m.mine, "ticks": m.ticks, "waiting": m.waiting, "kind": m.kind, "media": m.media.iter().map(|x| json!({ "src": x.src, "mime": x.mime, "w": x.width })).collect::<Vec<_>>() })).collect::<Vec<_>>()),
            "wait" => {
                let start = Instant::now();
                let timeout = c.get("timeout").and_then(|x| x.as_u64()).unwrap_or(20_000);
                let (chat, text) = (g("chat"), g("text"));
                let mut found = None;
                while start.elapsed() < Duration::from_millis(timeout) {
                    let hit = if chat.is_empty() {
                        e.chats().iter().find_map(|ch| e.messages(ch.id.clone(), None, 200).into_iter().find(|m| m.body == text).map(|m| (ch.id.clone(), m)))
                    } else {
                        e.messages(chat.clone(), None, 200).into_iter().find(|m| m.body == text).map(|m| (chat.clone(), m))
                    };
                    if let Some(h) = hit {
                        found = Some(h);
                        break;
                    }
                    std::thread::sleep(Duration::from_millis(25));
                }
                match found {
                    Some((chat, m)) => json!({ "ok": true, "ms": start.elapsed().as_millis() as u64, "chat": chat, "id": m.id }),
                    None => json!({ "ok": false, "code": "timeout", "chats": e.chats().len() }),
                }
            }
            // Call events since the last ask (each opened signal with its payload).
            "calls" => {
                let start = Instant::now();
                let want = c.get("min").and_then(|x| x.as_u64()).unwrap_or(0) as usize;
                while calls.0.lock().unwrap().len() < want && start.elapsed() < Duration::from_secs(20) {
                    std::thread::sleep(Duration::from_millis(25));
                }
                json!(std::mem::take(&mut *calls.0.lock().unwrap()))
            }
            "place" => match rt.block_on(e.place_call(g("user"), g("media"))) {
                Ok(start) => json!({ "ok": true, "callId": start.call_id, "status": start.status }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "answer" => match rt.block_on(e.answer_call(g("call"), c.get("accept").and_then(|x| x.as_bool()).unwrap_or(true), c.get("answer").map(|a| a.to_string()))) {
                Ok(()) => json!({ "ok": true }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "signal" => match rt.block_on(e.send_signal(g("call"), c.get("payload").map(|p| p.to_string()).unwrap_or_default())) {
                Ok(()) => json!({ "ok": true }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "group" => match rt.block_on(e.new_group(g("name"), String::new(), c.get("members").and_then(|m| m.as_array()).map(|a| a.iter().filter_map(|x| x.as_str().map(|s| s.to_string())).collect()).unwrap_or_default())) {
                Ok(id) => json!({ "ok": true, "chat": id }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "groupjoin" => match rt.block_on(e.join_group_call(g("call"), "nativeagent00001".into())) {
                Ok(v) => serde_json::from_str(&v).unwrap_or(json!({ "ok": false })),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "groupstart" => match rt.block_on(e.start_group_call(g("chat"), g("media"), vec![], "nativeagent00001".into())) {
                Ok(v) => serde_json::from_str(&v).unwrap_or(json!({ "ok": false })),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "groupsignal" => match rt.block_on(e.group_signal(g("call"), g("to"), c.get("payload").map(|p| p.to_string()).unwrap_or_default())) {
                Ok(()) => json!({ "ok": true }),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "groupleave" => match rt.block_on(e.leave_group_call(g("call"))) {
                Ok(v) => serde_json::from_str(&v).unwrap_or(json!({ "ok": false })),
                Err(err) => json!({ "ok": false, "code": err.to_string() }),
            },
            "hangup" => {
                e.hang_up(g("call"));
                json!({ "ok": true })
            }
            "quit" => break,
            other => json!({ "ok": false, "code": format!("unknown {other}") }),
        };
        writeln!(out, "{answer}").unwrap();
        out.flush().unwrap();
    }
}
