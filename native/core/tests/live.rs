//! Two native devices talking through a running Parley server (the local test server on :3100 by default).
//! Run with: PARLEY_SERVER=http://localhost:3100 cargo test --test live -- --nocapture --test-threads=1

use parley_core::engine::{Engine, EngineListener};
use parley_core::model::{EngineEvent, SignInOutcome};
use std::sync::Arc;
use std::time::{Duration, Instant};

struct Quiet;
impl EngineListener for Quiet {
    fn on_event(&self, _e: EngineEvent) {}
}

fn server() -> String {
    std::env::var("PARLEY_SERVER").unwrap_or_else(|_| "http://localhost:3100".into())
}

fn fresh(rt: &tokio::runtime::Runtime, name: &str) -> (Arc<Engine>, String, String) {
    let dir = std::env::temp_dir().join(format!("parley-test-{}-{}", name, uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    let e = Engine::new(dir.to_string_lossy().to_string(), server());
    e.set_listener(Arc::new(Quiet));
    let handle = format!("{}{}", name, &uuid::Uuid::new_v4().simple().to_string()[..8]);
    let code = rt
        .block_on(e.sign_up(format!("Native {name}"), handle.clone(), "correct horse battery".into(), String::new(), "1990-01-01".into(), Some("AU".into()), Some("en".into()), None))
        .expect("sign up");
    assert!(!code.is_empty());
    rt.block_on(e.start()).expect("start");
    let id = e.me().unwrap().id;
    (e, handle, id)
}

fn wait_for(rt: &tokio::runtime::Runtime, what: &str, mut check: impl FnMut() -> bool) {
    let start = Instant::now();
    while start.elapsed() < Duration::from_secs(20) {
        if check() {
            println!("  {what}: {} ms", start.elapsed().as_millis());
            return;
        }
        let _ = rt;
        std::thread::sleep(Duration::from_millis(25));
    }
    panic!("timed out waiting for {what}");
}

#[test]
fn direct_messages_between_two_native_devices() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    let sent = a.send_text(chat.clone(), "Hello from native Ana".into(), None).unwrap();
    wait_for(&rt, "Ana's tick", || a.messages(chat.clone(), None, 50).iter().any(|m| m.id == sent && m.ticks != "sending" && m.ticks != "failed"));
    wait_for(&rt, "Ben reads it", || {
        b.chats().iter().any(|c| c.id == chat) && b.messages(chat.clone(), None, 50).iter().any(|m| m.body == "Hello from native Ana")
    });
    let back = b.send_text(chat.clone(), "Hi Ana, native Ben here".into(), Some(sent.clone())).unwrap();
    wait_for(&rt, "Ana reads the reply", || a.messages(chat.clone(), None, 50).iter().any(|m| m.id == back && m.body == "Hi Ana, native Ben here" && m.reply.is_some()));
    // A reaction, sealed with the message's key.
    b.react(sent.clone(), "\u{1F44D}".into());
    wait_for(&rt, "Ana sees the reaction", || a.messages(chat.clone(), None, 50).iter().any(|m| m.id == sent && m.reactions.iter().any(|r| r.emoji == "\u{1F44D}")));
    // More messages both ways (sessions keep ratcheting).
    for n in 0..5 {
        a.send_text(chat.clone(), format!("a{n}"), None).unwrap();
        b.send_text(chat.clone(), format!("b{n}"), None).unwrap();
    }
    wait_for(&rt, "all ten arrive", || {
        let am = a.messages(chat.clone(), None, 100);
        let bm = b.messages(chat.clone(), None, 100);
        (0..5).all(|n| am.iter().any(|m| m.body == format!("b{n}")) && bm.iter().any(|m| m.body == format!("a{n}")))
    });
    // An edit, sealed again, reaches the other side.
    a.edit_message(sent.clone(), "Hello from native Ana (edited)".into());
    wait_for(&rt, "Ben sees the edit", || b.messages(chat.clone(), None, 100).iter().any(|m| m.id == sent && m.body == "Hello from native Ana (edited)" && m.edited));
    // Pinning a chat.
    b.set_chat(chat.clone(), Some(true), None, None);
    wait_for(&rt, "Ben's chat pinned", || b.chats().iter().any(|c| c.id == chat && c.pinned));
    let _ = SignInOutcome::Done;
    drop(rt);
}
