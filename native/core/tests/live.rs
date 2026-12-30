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
    fresh_at(rt, name, server())
}

fn fresh_at(rt: &tokio::runtime::Runtime, name: &str, server: String) -> (Arc<Engine>, String, String) {
    let dir = std::env::temp_dir().join(format!("parley-test-{}-{}", name, uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    let e = Engine::new(dir.to_string_lossy().to_string(), server);
    e.set_listener(Arc::new(Quiet));
    let handle = format!("{}{}", name, &uuid::Uuid::new_v4().simple().to_string()[..8]);
    let code = rt
        .block_on(e.sign_up(format!("Native {name}"), handle.clone(), "Correct-Horse-9".into(), String::new(), "1990-01-01".into(), Some("AU".into()), Some("en".into()), None))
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

/// A clip over 12 MB goes up in sealed parts and comes back, part by part, the same bytes; and a status update opens for a contact.
#[test]
fn large_file_and_status_between_two_native_devices() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    a.send_text(chat.clone(), "Hi Ben".into(), None).unwrap();
    wait_for(&rt, "Ben has the chat", || b.messages(chat.clone(), None, 10).iter().any(|m| m.body == "Hi Ben"));
    b.send_text(chat.clone(), "Hi Ana".into(), None).unwrap();
    wait_for(&rt, "Ana has the answer", || a.messages(chat.clone(), None, 10).iter().any(|m| m.body == "Hi Ana"));
    // 13.5 MB: four parts, the last one short.
    let size = 13 * 1024 * 1024 + 512 * 1024 + 7;
    let data: Vec<u8> = (0..size).map(|i| ((i * 31 + i / 4096) % 251) as u8).collect();
    let dir = std::env::temp_dir().join(format!("parley-big-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    let src_path = dir.join("clip.mp4");
    std::fs::write(&src_path, &data).unwrap();
    let still = vec![7u8; 3000];
    let t0 = Instant::now();
    let sent = a
        .send_file(chat.clone(), "video".into(), src_path.to_string_lossy().into(), "video/mp4".into(), "{\"duration\":12.5,\"w\":1280,\"h\":720}".into(), "The big one".into(), None, Some(still.clone()), "image/webp".into())
        .unwrap();
    wait_for(&rt, "the clip goes up", || a.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.ticks != "sending" && m.ticks != "failed"));
    println!("  13.5 MB sealed and sent in {} ms", t0.elapsed().as_millis());
    wait_for(&rt, "Ben has the clip", || b.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && !m.waiting && !m.media.is_empty()));
    let m = b.messages(chat.clone(), None, 20).into_iter().find(|m| m.id == sent).unwrap();
    assert_eq!(m.body, "The big one");
    let out = dir.join("got.mp4");
    let t1 = Instant::now();
    rt.block_on(b.save_media(m.media[0].src.clone(), out.to_string_lossy().into())).expect("save");
    println!("  fetched and opened in {} ms", t1.elapsed().as_millis());
    assert_eq!(std::fs::read(&out).unwrap(), data, "the same bytes");
    let poster = m.media[0].clone();
    let _ = poster;
    // A text update from Ana opens for Ben.
    rt.block_on(a.post_status("text".into(), "Native update".into(), "teal".into(), vec![], String::new(), "{}".into())).expect("post status");
    wait_for(&rt, "Ben sees the update", || {
        let _ = rt.block_on(b.refresh());
        b.status_people().iter().any(|p| p.user_id == ida)
    });
    let seen = rt.block_on(b.statuses_of(ida.clone()));
    assert!(seen.iter().any(|s| s.text == "Native update" && s.bg == "teal" && !s.waiting), "the update opens: {seen:?}");
    drop(rt);
}

/// A group made on a native device: its sealed name opens for the members, and messages in it reach everyone.
#[test]
fn group_made_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let (c, _hc, idc) = fresh(&rt, "cai");
    // People who have talked first, as the server lets anyone be added who could be messaged.
    for (other, id) in [(&b, &idb), (&c, &idc)] {
        let chat = rt.block_on(a.open_direct(id.clone())).unwrap();
        a.send_text(chat.clone(), "hi".into(), None).unwrap();
        wait_for(&rt, "the hello", || other.messages(chat.clone(), None, 5).iter().any(|m| m.body == "hi"));
        other.send_text(chat.clone(), "hey".into(), None).unwrap();
    }
    let group = rt.block_on(a.new_group("Weekend trip".into(), "Plans for Saturday".into(), vec![idb.clone(), idc.clone()])).expect("new group");
    assert!(a.chats().iter().any(|ch| ch.id == group && ch.name == "Weekend trip"), "Ana sees the name");
    wait_for(&rt, "Ben sees the group's name", || {
        let _ = rt.block_on(b.refresh());
        b.chats().iter().any(|ch| ch.id == group && ch.name == "Weekend trip")
    });
    let sent = a.send_text(group.clone(), "Who's driving?".into(), None).unwrap();
    wait_for(&rt, "Ben and Cai read it", || {
        b.messages(group.clone(), None, 20).iter().any(|m| m.id == sent && m.body == "Who's driving?") && c.messages(group.clone(), None, 20).iter().any(|m| m.id == sent && m.body == "Who's driving?")
    });
    c.send_text(group.clone(), "I can".into(), None).unwrap();
    wait_for(&rt, "Ana reads Cai", || a.messages(group.clone(), None, 20).iter().any(|m| m.body == "I can"));
    drop(rt);
}

/// A profile made on a native device is sealed there (about line and photo under its key), the key goes to the people it
/// talks to, and their native device opens both.
#[test]
fn sealed_profile_between_native_devices() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).unwrap();
    a.send_text(chat.clone(), "hi".into(), None).unwrap();
    wait_for(&rt, "the hello", || b.messages(chat.clone(), None, 5).iter().any(|m| m.body == "hi"));
    b.send_text(chat.clone(), "hey".into(), None).unwrap();
    wait_for(&rt, "the answer", || a.messages(chat.clone(), None, 5).iter().any(|m| m.body == "hey"));
    rt.block_on(a.set_settings(r#"{"photoVisibility":"everyone","aboutVisibility":"everyone"}"#.into())).expect("privacy");
    rt.block_on(a.set_profile("Ana Native".into(), "Ferry to work most days".into())).expect("profile");
    // A small JPEG-shaped photo (the server checks only that it is a sealed file of a photo's size).
    let photo: Vec<u8> = std::iter::once(0xFFu8).chain(std::iter::once(0xD8)).chain((0..20_000).map(|i| (i % 251) as u8)).collect();
    rt.block_on(a.set_photo(photo.clone(), "image/jpeg".into())).expect("photo");
    let me = a.me().unwrap();
    assert_eq!(me.about, "Ferry to work most days", "Ana's own device opens her about line");
    assert!(me.photo.starts_with("/media/"), "and her photo: {:?}", me.photo);
    wait_for(&rt, "Ben opens Ana's sealed profile", || {
        let _ = rt.block_on(b.refresh());
        b.person(ida.clone()).is_some_and(|p| p.about == "Ferry to work most days" && p.photo.starts_with("/media/"))
    });
    let p = b.person(ida.clone()).unwrap();
    assert_eq!(p.name, "Ana Native");
    let got = rt.block_on(b.media(p.photo.clone())).expect("photo opens");
    assert_eq!(got, photo, "Ben's device opens the same photo");
    drop(rt);
}

/// A photo forwarded natively reaches the next chat by the same file and key, marked forwarded, and opens there.
#[test]
fn forward_a_photo() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let (c, _hc, idc) = fresh(&rt, "cai");
    let ab = rt.block_on(a.open_direct(idb.clone())).unwrap();
    let ac = rt.block_on(a.open_direct(idc.clone())).unwrap();
    let bytes: Vec<u8> = (0..60_000).map(|i| (i % 249) as u8).collect();
    let sent = a.send_media(ab.clone(), "image".into(), bytes.clone(), "image/webp".into(), "{\"w\":10,\"h\":10}".into(), "Sunset".into(), None).unwrap();
    wait_for(&rt, "Ben has the photo", || b.messages(ab.clone(), None, 5).iter().any(|m| m.id == sent && !m.waiting));
    assert_eq!(a.forward(sent.clone(), vec![ac.clone()]).unwrap(), 1);
    wait_for(&rt, "Cai has the forward", || c.messages(ac.clone(), None, 5).iter().any(|m| m.forwarded && !m.waiting && !m.media.is_empty()));
    let m = c.messages(ac.clone(), None, 5).into_iter().find(|m| m.forwarded).unwrap();
    assert_eq!(m.body, "Sunset");
    assert_eq!(rt.block_on(c.media(m.media[0].src.clone())).expect("opens"), bytes);
    assert!(m.meta_json.contains("\"forwards\":1"), "{}", m.meta_json);
    drop(rt);
}

/// A poll made natively: its question opens for the other person, their sealed vote counts on both devices.
#[test]
fn poll_between_native_devices() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).unwrap();
    let id = a.send_poll(chat.clone(), "Dinner where?".into(), vec!["Thai".into(), "Pizza".into(), "Ramen".into()], false).unwrap();
    wait_for(&rt, "Ben has the poll", || b.poll(id.clone()).is_some_and(|p| p.question == "Dinner where?"));
    rt.block_on(b.vote(id.clone(), vec![2])).expect("vote");
    wait_for(&rt, "Ana sees Ben's vote", || {
        let _ = rt.block_on(a.refresh());
        a.poll(id.clone()).is_some_and(|p| p.options[2].count == 1 && p.voters == 1 && p.options[2].voter_ids.contains(&idb))
    });
    assert!(b.poll(id.clone()).unwrap().options[2].mine);
    rt.block_on(a.vote(id.clone(), vec![2])).expect("Ana votes too");
    wait_for(&rt, "both votes", || {
        let _ = rt.block_on(b.refresh());
        b.poll(id.clone()).is_some_and(|p| p.options[2].count == 2)
    });
    drop(rt);
}

/// Running a group natively: renamed under its key, someone added (and given the key), someone removed, someone leaving.
#[test]
fn group_admin_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let (c, _hc, idc) = fresh(&rt, "cai");
    let (d, _hd, idd) = fresh(&rt, "dev");
    for (other, id) in [(&b, &idb), (&c, &idc), (&d, &idd)] {
        let chat = rt.block_on(a.open_direct(id.clone())).unwrap();
        a.send_text(chat.clone(), "hi".into(), None).unwrap();
        wait_for(&rt, "the hello", || other.messages(chat.clone(), None, 5).iter().any(|m| m.body == "hi"));
        other.send_text(chat.clone(), "hey".into(), None).unwrap();
    }
    let g = rt.block_on(a.new_group("Book club".into(), "".into(), vec![idb.clone(), idc.clone()])).unwrap();
    rt.block_on(a.edit_group(g.clone(), "Book club 2027".into(), "Second Tuesday".into())).expect("rename");
    wait_for(&rt, "Ben sees the new name", || {
        let _ = rt.block_on(b.refresh());
        b.group_info(g.clone()).is_some_and(|i| i.name == "Book club 2027" && i.description == "Second Tuesday")
    });
    let added = rt.block_on(a.add_members(g.clone(), vec![idd.clone()])).expect("add");
    assert_eq!(added, vec![idd.clone()]);
    wait_for(&rt, "Dev reads the group's name", || {
        let _ = rt.block_on(d.refresh());
        d.chats().iter().any(|ch| ch.id == g && ch.name == "Book club 2027")
    });
    rt.block_on(a.group_change(g.clone(), "removeMember".into(), idc.clone(), false)).expect("remove");
    rt.block_on(b.group_change(g.clone(), "exit".into(), String::new(), false)).expect("leave");
    wait_for(&rt, "two left in it", || {
        let _ = rt.block_on(a.refresh());
        a.group_info(g.clone()).is_some_and(|i| i.members.len() == 2 && i.i_am_admin)
    });
    let sent = a.send_text(g.clone(), "Just us now".into(), None).unwrap();
    wait_for(&rt, "Dev reads it", || d.messages(g.clone(), None, 10).iter().any(|m| m.id == sent && m.body == "Just us now"));
    drop(rt);
}

#[test]
fn star_search_and_find_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    let first = a.send_text(chat.clone(), "The Lighthouse at noon".into(), None).unwrap();
    for n in 0..5 {
        a.send_text(chat.clone(), format!("filler {n}"), None).unwrap();
    }
    wait_for(&rt, "all sent", || a.messages(chat.clone(), None, 50).iter().filter(|m| m.ticks != "sending").count() >= 6);
    // A star shows at once, and stays once the server has it.
    a.star(first.clone(), true);
    assert!(a.starred(None).iter().any(|m| m.id == first), "starred at once");
    assert!(a.messages(chat.clone(), None, 50).iter().any(|m| m.id == first && m.starred));
    rt.block_on(a.refresh());
    wait_for(&rt, "star kept after sync", || a.starred(Some(chat.clone())).iter().any(|m| m.id == first));
    // Search, either case, in the chat and everywhere; the system line and fillers don't match.
    let found = a.search_chat(chat.clone(), "lighthouse".into());
    assert_eq!(found.iter().map(|m| m.id.clone()).collect::<Vec<_>>(), vec![first.clone()]);
    assert!(a.search("LIGHTHOUSE".into()).iter().any(|m| m.id == first));
    assert!(a.search_chat(chat.clone(), "   ".into()).is_empty());
    // It sits sixth from the newest.
    assert_eq!(a.position(chat.clone(), first.clone()), Some(6));
    // Ben finds it too, once it has come.
    wait_for(&rt, "Ben finds it", || b.search_chat(chat.clone(), "noon".into()).len() == 1);
    a.star(first.clone(), false);
    assert!(a.starred(None).is_empty());
}

#[test]
fn disappearing_timer_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (_b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    // A new chat starts with the account's default timer (Settings, Chats); here it is changed and put back.
    rt.block_on(a.set_chat_timer(chat.clone(), "24h".into())).expect("timer on");
    wait_for(&rt, "timer kept", || a.chats().iter().any(|c| c.id == chat && c.disappearing == "24h"));
    assert!(rt.block_on(a.set_chat_timer(chat.clone(), "1h".into())).is_err());
    rt.block_on(a.set_chat_timer(chat.clone(), "off".into())).expect("timer off");
    wait_for(&rt, "timer off", || a.chats().iter().any(|c| c.id == chat && c.disappearing == "off"));
}

#[test]
fn view_once_between_native_devices() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    let photo: Vec<u8> = (0..40_000u32).map(|n| (n % 251) as u8).collect();
    let sent = a.send_media(chat.clone(), "image".into(), photo.clone(), "image/jpeg".into(), r#"{"w":400,"h":300,"viewOnce":true}"#.into(), String::new(), None).unwrap();
    wait_for(&rt, "sent", || a.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.ticks != "sending" && m.ticks != "failed"));
    wait_for(&rt, "Ben has it, closed", || b.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.view_once && !m.waiting && m.media.is_empty() && !m.once_opened));
    let opened = rt.block_on(b.open_view_once(sent.clone())).expect("opens once");
    assert_eq!(opened, photo);
    assert!(b.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.once_opened));
    let again = rt.block_on(b.open_view_once(sent.clone()));
    assert!(again.is_err(), "a second open is refused");
    wait_for(&rt, "Ana sees it opened", || {
        rt.block_on(a.refresh());
        a.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.view_once && m.once_opened)
    });
}

#[test]
fn message_info_times() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    let sent = a.send_text(chat.clone(), "When did you see this?".into(), None).unwrap();
    wait_for(&rt, "Ben has it", || b.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent));
    // A reply accepts the chat (until then a stranger isn't told it was read).
    b.send_text(chat.clone(), "Just now".into(), None).unwrap();
    wait_for(&rt, "Ana has the reply", || a.messages(chat.clone(), None, 20).iter().any(|m| m.body == "Just now"));
    b.mark_read(chat.clone());
    wait_for(&rt, "read time", || {
        rt.block_on(a.refresh());
        a.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.ticks == "read" && m.read_at > 0)
    });
    let m = a.messages(chat.clone(), None, 20).into_iter().find(|m| m.id == sent).unwrap();
    println!("  delivered {} read {}", m.delivered_at, m.read_at);
    assert!(m.read_at >= m.created_at);
}

#[test]
fn chat_lock_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (_b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    let status = rt.block_on(a.call_action("chatLockStatus".into(), "[]".into())).unwrap();
    assert!(status.contains("\"hasPin\":false"), "{status}");
    let locked = rt.block_on(a.call_action("lockChat".into(), format!("[\"{chat}\",\"2468\"]"))).unwrap();
    assert!(locked.contains("\"ok\":true"), "{locked}");
    wait_for(&rt, "locked", || a.chats().iter().any(|c| c.id == chat && c.locked));
    let wrong = rt.block_on(a.call_action("openLockedChats".into(), "[\"1111\"]".into())).unwrap();
    assert!(wrong.contains("\"ok\":false"), "{wrong}");
    let right = rt.block_on(a.call_action("openLockedChats".into(), "[\"2468\"]".into())).unwrap();
    assert!(right.contains("\"ok\":true"), "{right}");
    let unlocked = rt.block_on(a.call_action("unlockChat".into(), format!("[\"{chat}\",\"2468\"]"))).unwrap();
    assert!(unlocked.contains("\"ok\":true"), "{unlocked}");
    wait_for(&rt, "unlocked", || a.chats().iter().any(|c| c.id == chat && !c.locked));
}

#[test]
fn video_status_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    // Updates go to contacts: Ben and Ana talk first.
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    a.send_text(chat.clone(), "Hi".into(), None).unwrap();
    wait_for(&rt, "Ben has it", || b.messages(chat.clone(), None, 20).iter().any(|m| m.body == "Hi"));
    b.send_text(chat.clone(), "Hey".into(), None).unwrap();
    wait_for(&rt, "Ana has the reply", || a.messages(chat.clone(), None, 20).iter().any(|m| m.body == "Hey"));
    let dir = std::env::temp_dir().join(format!("parley-vs-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    let clip: Vec<u8> = (0..900_000u32).map(|n| (n % 241) as u8).collect();
    let path = dir.join("clip.mp4");
    std::fs::write(&path, &clip).unwrap();
    let still = vec![9u8; 5000];
    rt.block_on(a.post_video_status(path.to_string_lossy().into(), still.clone(), "image/jpeg".into(), r#"{"w":720,"h":1280,"duration":8.5,"caption":"Harbour"}"#.into())).expect("posts");
    wait_for(&rt, "Ben sees it", || {
        let _ = rt.block_on(b.refresh());
        b.status_people().iter().any(|p| p.user_id == ida)
    });
    let seen = rt.block_on(b.statuses_of(ida.clone()));
    let v = seen.iter().find(|s| s.kind == "video").expect("a video update");
    assert!(!v.waiting && !v.poster.is_empty() && v.caption == "Harbour", "{v:?}");
    assert_eq!(rt.block_on(b.media(v.src.clone())).expect("clip"), clip);
    assert_eq!(rt.block_on(b.media(v.poster.clone())).expect("still"), still);
}

#[test]
fn gifs_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    let page = rt.block_on(a.gifs(r#"{"list":"search","q":"cat"}"#.into())).expect("search");
    let v: serde_json::Value = serde_json::from_str(&page).expect("json");
    let first = &v["gifs"][0];
    println!("  first gif {} {}x{} send {}", first["id"], first["w"], first["h"], first["send"]["type"]);
    let src = first["send"]["src"].as_str().expect("send src").to_string();
    let bytes = rt.block_on(a.gif_file(src)).expect("file");
    assert!(!bytes.is_empty());
    let tile = rt.block_on(a.gif_file(first["preview"].as_str().unwrap().to_string())).expect("tile");
    assert!(!tile.is_empty());
    let kind = if first["send"]["type"].as_str().unwrap_or("").starts_with("video/") { "video" } else { "image" };
    let meta = serde_json::json!({ "w": first["w"], "h": first["h"], "gif": true }).to_string();
    let sent = a.send_media(chat.clone(), kind.into(), bytes.clone(), first["send"]["type"].as_str().unwrap().into(), meta, String::new(), None).unwrap();
    wait_for(&rt, "Ben has the GIF", || b.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && !m.waiting && m.meta_json.contains("\"gif\":true")));
    let m = b.messages(chat.clone(), None, 20).into_iter().find(|m| m.id == sent).unwrap();
    assert_eq!(rt.block_on(b.media(m.media[0].src.clone())).expect("opens"), bytes);
}

#[test]
fn live_location_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    assert!(a.share_live_location(chat.clone(), -27.47, 153.02, 20, None, None).is_err(), "only 15, 60 or 480 minutes");
    let sent = a.share_live_location(chat.clone(), -27.4698, 153.0251, 15, None, None).unwrap();
    wait_for(&rt, "sent", || a.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.ticks != "sending" && m.ticks != "failed"));
    wait_for(&rt, "Ben has it", || b.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && !m.waiting && m.meta_json.contains("\"live\"")));
    std::thread::sleep(Duration::from_millis(5200));
    rt.block_on(a.live_position(sent.clone(), -27.4710, 153.0300)).expect("position");
    wait_for(&rt, "Ben sees it move", || {
        rt.block_on(b.refresh());
        b.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.meta_json.contains("153.03") && m.meta_json.contains("liveCipher"))
    });
    rt.block_on(a.stop_live(sent.clone())).expect("stop");
    wait_for(&rt, "Ben sees it end", || {
        rt.block_on(b.refresh());
        b.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.meta_json.contains("\"ended\""))
    });
}

#[test]
fn channels_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, _idb) = fresh(&rt, "ben");
    let made = rt.block_on(a.call_action("createChannelAction".into(), r#"[{"name":"Harbour Walks","description":"Walks around the harbour","visibility":"discoverable"}]"#.into())).unwrap();
    let made: serde_json::Value = serde_json::from_str(&made).unwrap();
    let id = made["channelId"].as_str().unwrap_or_else(|| panic!("{made}")).to_string();
    let posted = rt.block_on(a.call_action("postToChannel".into(), serde_json::json!([id, "First walk: Saturday 8am at the ferry wharf"]).to_string())).unwrap();
    assert!(posted.contains("\"ok\":true"), "{posted}");
    let followed = rt.block_on(b.call_action("followChannelAction".into(), serde_json::json!([id, true]).to_string())).unwrap();
    assert!(followed.contains("\"ok\":true"), "{followed}");
    let view = rt.block_on(b.call_action("channelView".into(), serde_json::json!([id]).to_string())).unwrap();
    let view: serde_json::Value = serde_json::from_str(&view).unwrap();
    let post = &view["view"]["posts"][0];
    assert_eq!(post["body"], "First walk: Saturday 8am at the ferry wharf");
    let reacted = rt.block_on(b.call_action("reactToPost".into(), serde_json::json!([post["id"], "\u{1F44D}", true]).to_string())).unwrap();
    assert!(reacted.contains("\"count\":1"), "{reacted}");
    let overview = rt.block_on(b.call_action("channelOverview".into(), "[]".into())).unwrap();
    assert!(overview.contains("Harbour Walks"), "{overview}");
}

#[test]
fn events_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    let start = 1_900_000_000_000i64;
    let sent = a.send_event(chat.clone(), "Harbour picnic".into(), start, start + 3 * 3_600_000, "Lady Macquarie's Chair".into(), "Bring a rug".into()).unwrap();
    wait_for(&rt, "Ben has it", || b.event(sent.clone()).map(|e| e.title == "Harbour picnic").unwrap_or(false));
    let e = b.event(sent.clone()).unwrap();
    assert_eq!((e.starts_at, e.ends_at, e.place.as_str(), e.details.as_str()), (start, start + 3 * 3_600_000, "Lady Macquarie's Chair", "Bring a rug"));
    rt.block_on(b.rsvp(sent.clone(), Some("yes".into()))).expect("going");
    rt.block_on(a.rsvp(sent.clone(), Some("maybe".into()))).expect("maybe");
    wait_for(&rt, "Ana sees both answers", || {
        rt.block_on(a.refresh());
        a.event(sent.clone()).map(|e| e.going == vec![idb.clone()] && e.maybe == vec![ida.clone()] && e.mine == "maybe").unwrap_or(false)
    });
    rt.block_on(b.rsvp(sent.clone(), None)).expect("taken back");
    wait_for(&rt, "the answer goes", || {
        rt.block_on(a.refresh());
        a.event(sent.clone()).map(|e| e.going.is_empty()).unwrap_or(false)
    });
}

struct Collect(std::sync::Mutex<Vec<String>>);
impl EngineListener for Collect {
    fn on_event(&self, e: EngineEvent) {
        if let EngineEvent::Group { json } = e {
            self.0.lock().unwrap().push(json);
        }
    }
}

#[test]
fn group_call_mesh_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let (_c, _hc, idc) = fresh(&rt, "cy");
    let seen_a = Arc::new(Collect(std::sync::Mutex::new(vec![])));
    let seen_b = Arc::new(Collect(std::sync::Mutex::new(vec![])));
    a.set_listener(seen_a.clone());
    b.set_listener(seen_b.clone());
    let chat = rt.block_on(a.new_group("Picnic crew".into(), String::new(), vec![idb.clone(), idc.clone()])).expect("group");
    wait_for(&rt, "Ben has the group", || b.chats().iter().any(|x| x.id == chat));
    // Writing in the group is choosing to stay in it (a group from a stranger rings nobody until then).
    b.send_text(chat.clone(), "In!".into(), None).unwrap();
    wait_for(&rt, "Ana has Ben's message", || a.messages(chat.clone(), None, 20).iter().any(|m| m.body == "In!"));
    let started = rt.block_on(a.start_group_call(chat.clone(), "voice".into(), vec![], "nativetab0001".into())).unwrap();
    let started: serde_json::Value = serde_json::from_str(&started).unwrap();
    let call = started["callId"].as_str().unwrap_or_else(|| panic!("{started}")).to_string();
    wait_for(&rt, "Ben is rung", || seen_b.0.lock().unwrap().iter().any(|j| j.contains("\"invite\"") && j.contains(&call)));
    let joined = rt.block_on(b.join_group_call(call.clone(), "nativetab0002".into())).unwrap();
    let joined: serde_json::Value = serde_json::from_str(&joined).unwrap();
    assert_eq!(joined["mode"], "mesh", "{joined}");
    assert!(joined["participants"].as_array().unwrap().iter().any(|p| p["userId"] == ida.as_str()), "{joined}");
    wait_for(&rt, "Ana hears Ben joined", || seen_a.0.lock().unwrap().iter().any(|j| j.contains("\"joined\"") && j.contains(&idb)));
    // Ben (the later one) offers to Ana; Ana answers.
    rt.block_on(b.group_signal(call.clone(), ida.clone(), r#"{"kind":"offer","sdp":"v=0 test offer"}"#.into())).expect("offer");
    wait_for(&rt, "Ana opens the offer", || seen_a.0.lock().unwrap().iter().any(|j| j.contains("\"signal\"") && j.contains("v=0 test offer")));
    rt.block_on(a.group_signal(call.clone(), idb.clone(), r#"{"kind":"answer","sdp":"v=0 test answer"}"#.into())).expect("answer");
    wait_for(&rt, "Ben opens the answer", || seen_b.0.lock().unwrap().iter().any(|j| j.contains("\"signal\"") && j.contains("v=0 test answer")));
    rt.block_on(b.leave_group_call(call.clone())).unwrap();
    // With one person left, the call ends for them.
    wait_for(&rt, "Ana hears Ben left", || seen_a.0.lock().unwrap().iter().any(|j| (j.contains("\"left\"") && j.contains(&idb)) || (j.contains("\"ended\"") && j.contains(&call))));
    rt.block_on(a.leave_group_call(call.clone())).unwrap();
}

#[test]
fn block_clear_and_remove_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (_b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    a.send_text(chat.clone(), "one".into(), None).unwrap();
    wait_for(&rt, "sent", || a.messages(chat.clone(), None, 20).iter().any(|m| m.body == "one" && m.ticks != "sending"));
    rt.block_on(a.block(idb.clone(), true)).expect("block");
    assert_eq!(a.blocked(), vec![idb.clone()]);
    rt.block_on(a.block(idb.clone(), false)).expect("unblock");
    assert!(a.blocked().is_empty());
    rt.block_on(a.chat_op(chat.clone(), "clear".into())).expect("clear");
    assert!(a.messages(chat.clone(), None, 20).is_empty());
    rt.block_on(a.chat_op(chat.clone(), "report".into())).expect("report");
    rt.block_on(a.chat_op(chat.clone(), "remove".into())).expect("remove");
    wait_for(&rt, "chat gone", || {
        rt.block_on(a.refresh());
        !a.chats().iter().any(|c| c.id == chat)
    });
}

/// A page with a card, served here: http://localhost is the one host the test server's link fetcher may reach.
fn card_site() -> u16 {
    let listener = std::net::TcpListener::bind("[::]:0").or_else(|_| std::net::TcpListener::bind("127.0.0.1:0")).unwrap();
    let port = listener.local_addr().unwrap().port();
    std::thread::spawn(move || {
        use std::io::{Read, Write};
        for stream in listener.incoming() {
            let Ok(mut s) = stream else { continue };
            let mut buf = [0u8; 4096];
            let n = s.read(&mut buf).unwrap_or(0);
            let head = String::from_utf8_lossy(&buf[..n]).to_string();
            let page = format!(
                "<!doctype html><html><head><title>Plain title</title>\
                 <meta property=\"og:title\" content=\"Parley native test page\">\
                 <meta property=\"og:description\" content=\"A page the native engine makes a card for\">\
                 <meta property=\"og:site_name\" content=\"Test Site\"></head><body>hi {}</body></html>",
                head.len()
            );
            let _ = write!(s, "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}", page.len(), page);
        }
    });
    port
}

/// A message with a link carries its card, fetched for the link alone and sealed inside: the sender sees it, and so does the
/// person it goes to. An invite link (its key after #) gets none.
#[test]
fn link_card_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let port = card_site();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    let text = format!("Have a look: http://localhost:{port}/page.");
    a.warm_link(text.clone());
    let sent = a.send_text(chat.clone(), text.clone(), None).unwrap();
    wait_for(&rt, "Ana's card", || a.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.meta_json.contains("Parley native test page")));
    wait_for(&rt, "Ben's card", || b.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.meta_json.contains("Parley native test page") && m.meta_json.contains("Test Site")));
    assert_eq!(parley_core::engine::first_link(&text).as_deref(), Some(format!("http://localhost:{port}/page").as_str()));
    let invite = a.send_text(chat.clone(), format!("Join us http://localhost:{port}/join/abc#secretkey"), None).unwrap();
    wait_for(&rt, "invite delivered", || b.messages(chat.clone(), None, 20).iter().any(|m| m.id == invite));
    assert!(!b.messages(chat.clone(), None, 20).iter().any(|m| m.id == invite && m.meta_json.contains("preview")));
}

/// A mention in a group travels sealed: the person named sees who was named, and the chat is marked for them while unread.
#[test]
fn mentions_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).unwrap();
    a.send_text(chat.clone(), "hi".into(), None).unwrap();
    wait_for(&rt, "the hello", || b.messages(chat.clone(), None, 5).iter().any(|m| m.body == "hi"));
    b.send_text(chat.clone(), "hey".into(), None).unwrap();
    let group = rt.block_on(a.new_group("Book club".into(), String::new(), vec![idb.clone()])).expect("new group");
    wait_for(&rt, "Ben has the group", || {
        let _ = rt.block_on(b.refresh());
        b.chats().iter().any(|ch| ch.id == group)
    });
    let sent = a.send_text_mentioning(group.clone(), "@Native ben can you bring the book?".into(), None, vec![idb.clone()], false).unwrap();
    wait_for(&rt, "Ben is named", || b.messages(group.clone(), None, 20).iter().any(|m| m.id == sent && m.meta_json.contains(&idb)));
    wait_for(&rt, "the chat is marked", || {
        let _ = rt.block_on(b.refresh());
        b.chats().iter().any(|ch| ch.id == group && ch.mentioned)
    });
    // Everyone, from the group's admin.
    let all = a.send_text_mentioning(group.clone(), "@everyone meeting moved".into(), None, vec![], true).unwrap();
    wait_for(&rt, "everyone", || b.messages(group.clone(), None, 20).iter().any(|m| m.id == all && m.meta_json.contains("mentionAll")));
}

/// Photos picked together go as one album, in the website's form: each photo sealed with its own key, the caption in the
/// meta. The person it goes to opens every photo, and sees the caption as the album's words.
#[test]
fn album_natively() {
    use parley_core::model::AlbumPhoto;
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).unwrap();
    let photos: Vec<AlbumPhoto> = (0..3u8).map(|k| AlbumPhoto { clip_path: Default::default(), duration: Default::default(), bytes: vec![k; 4000 + k as usize], mime: "image/jpeg".into(), width: 800, height: 600, thumb: format!("data:image/webp;base64,AAA{k}") }).collect();
    let sent = a.send_album(chat.clone(), photos, "Saturday at the falls".into(), None).unwrap();
    wait_for(&rt, "Ana's album sent", || a.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.ticks != "sending" && m.ticks != "failed"));
    wait_for(&rt, "Ben's album", || b.messages(chat.clone(), None, 20).iter().any(|m| m.id == sent && m.kind == "album" && m.media.len() == 3 && m.body == "Saturday at the falls"));
    let row = b.messages(chat.clone(), None, 20).into_iter().find(|m| m.id == sent).unwrap();
    assert_eq!(row.media[2].thumb, "data:image/webp;base64,AAA2");
    for (k, r) in row.media.iter().enumerate() {
        let bytes = rt.block_on(b.media(r.src.clone())).expect("open a photo");
        assert_eq!(bytes, vec![k as u8; 4000 + k]);
    }
    assert!(b.chats().iter().any(|c| c.id == chat && c.preview.as_ref().map(|p| p.text == "Saturday at the falls").unwrap_or(false)));
}

/// A pin goes to everyone in the chat as a sealed message of its own; both sides work out the same pinned message, a timed
/// one included, and an unpin takes it away. The chat list never shows the pin message as the latest.
#[test]
fn pins_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, _hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).unwrap();
    let first = a.send_text(chat.clone(), "Meet at gate 4".into(), None).unwrap();
    let second = a.send_text(chat.clone(), "Bring the tickets".into(), None).unwrap();
    wait_for(&rt, "both arrive", || b.messages(chat.clone(), None, 20).iter().filter(|m| m.id == first || m.id == second).count() == 2);
    a.pin_message(chat.clone(), first.clone(), true, "week".into()).unwrap();
    wait_for(&rt, "Ben sees the pin", || b.pinned(chat.clone()).first().map(|m| m.id == first).unwrap_or(false));
    b.pin_message(chat.clone(), second.clone(), true, "day".into()).unwrap();
    wait_for(&rt, "Ana sees both, newest first", || a.pinned(chat.clone()).iter().map(|m| m.id.clone()).collect::<Vec<_>>() == vec![second.clone(), first.clone()]);
    assert!(a.chats().iter().any(|c| c.id == chat && c.preview.as_ref().map(|p| p.kind != "pin").unwrap_or(false)));
    a.pin_message(chat.clone(), first.clone(), false, String::new()).unwrap();
    wait_for(&rt, "Ben sees the unpin", || b.pinned(chat.clone()).iter().map(|m| m.id.clone()).collect::<Vec<_>>() == vec![second.clone()]);
}

/// When someone signs in on another phone, their keys change: the people who talk to them note when, for the chat's line
/// saying their safety number changed. The first look only sets the starting point.
#[test]
fn safety_number_changes_natively() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, _ha, _ida) = fresh(&rt, "ana");
    let (b, hb, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb.clone())).unwrap();
    a.send_text(chat.clone(), "hi".into(), None).unwrap();
    wait_for(&rt, "the hello", || b.messages(chat.clone(), None, 5).iter().any(|m| m.body == "hi"));
    rt.block_on(a.check_devices(vec![idb.clone()]));
    assert!(a.key_notices(idb.clone()).is_empty(), "the first look is the starting point");
    // Ben on a second phone.
    let dir = std::env::temp_dir().join(format!("parley-test-ben2-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    let b2 = Engine::new(dir.to_string_lossy().to_string(), server());
    b2.set_listener(Arc::new(Quiet));
    rt.block_on(b2.sign_in(hb.clone(), "Correct-Horse-9".into(), None, None)).expect("second phone signs in");
    rt.block_on(b2.start()).expect("start");
    wait_for(&rt, "Ana notes the change", || {
        rt.block_on(a.check_devices(vec![idb.clone()]));
        a.key_notices(idb.clone()).len() == 1
    });
}

/// A connection that can be cut: passes everything on to the test server while it is up, and drops everything while it is down.
struct Line {
    port: u16,
    up: Arc<std::sync::atomic::AtomicBool>,
    open: Arc<std::sync::Mutex<Vec<std::net::TcpStream>>>,
    /// How often something was said on it, either way, and how much.
    said: Arc<std::sync::atomic::AtomicUsize>,
    bytes: Arc<std::sync::atomic::AtomicUsize>,
}

impl Line {
    fn new() -> Line {
        use std::sync::atomic::{AtomicBool, Ordering};
        let to = server().trim_start_matches("http://").trim_end_matches('/').to_string();
        let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let port = listener.local_addr().unwrap().port();
        let up = Arc::new(AtomicBool::new(true));
        let open: Arc<std::sync::Mutex<Vec<std::net::TcpStream>>> = Default::default();
        let (up2, open2) = (up.clone(), open.clone());
        let (said, bytes) = (Arc::new(std::sync::atomic::AtomicUsize::new(0)), Arc::new(std::sync::atomic::AtomicUsize::new(0)));
        let (said2, bytes2) = (said.clone(), bytes.clone());
        std::thread::spawn(move || {
            for near in listener.incoming().flatten() {
                if !up2.load(Ordering::SeqCst) {
                    let _ = near.shutdown(std::net::Shutdown::Both);
                    continue;
                }
                let Ok(far) = std::net::TcpStream::connect(&to) else { continue };
                {
                    let mut held = open2.lock().unwrap();
                    held.push(near.try_clone().unwrap());
                    held.push(far.try_clone().unwrap());
                }
                for (mut from, mut into) in [(near.try_clone().unwrap(), far.try_clone().unwrap()), (far, near)] {
                    let (said, bytes) = (said2.clone(), bytes2.clone());
                    std::thread::spawn(move || {
                        use std::io::{Read, Write};
                        let mut buf = [0u8; 16 * 1024];
                        while let Ok(n @ 1..) = from.read(&mut buf) {
                            said.fetch_add(1, Ordering::SeqCst);
                            bytes.fetch_add(n, Ordering::SeqCst);
                            if into.write_all(&buf[..n]).is_err() {
                                break;
                            }
                        }
                        let _ = into.shutdown(std::net::Shutdown::Both);
                    });
                }
            }
        });
        Line { port, up, open, said, bytes }
    }

    fn cut(&self) {
        self.up.store(false, std::sync::atomic::Ordering::SeqCst);
        for c in self.open.lock().unwrap().drain(..) {
            let _ = c.shutdown(std::net::Shutdown::Both);
        }
    }

    fn mend(&self) {
        self.up.store(true, std::sync::atomic::Ordering::SeqCst);
    }
}

/// Ben on a line that can be cut, and Ana on a good one, with a message from each already between them.
fn on_a_bad_line(rt: &tokio::runtime::Runtime) -> (Line, Arc<Engine>, Arc<Engine>, String, String, String) {
    let line = Line::new();
    let (a, _, _) = fresh(rt, "ana");
    let (b, _, idb) = fresh_at(rt, "ben", format!("http://localhost:{}", line.port));
    let chat = rt.block_on(a.open_direct(idb)).expect("open direct");
    let hers = a.send_text(chat.clone(), "From Ana".into(), None).unwrap();
    wait_for(rt, "Ben reads it", || b.messages(chat.clone(), None, 50).iter().any(|m| m.body == "From Ana"));
    let his = b.send_text(chat.clone(), "From Ben".into(), None).unwrap();
    wait_for(rt, "Ana reads his", || a.messages(chat.clone(), None, 50).iter().any(|m| m.body == "From Ben"));
    (line, a, b, chat, hers, his)
}

/// Out of sight with its stream let go, a phone says nothing at all; what came is fetched when an alert wakes it (refresh), and
/// everything flows again at once when Parley is opened.
#[test]
fn out_of_sight_the_phone_is_quiet_and_misses_nothing() {
    use std::sync::atomic::Ordering::SeqCst;
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (line, a, b, chat, hers, _) = on_a_bad_line(&rt);
    let ticks = |id: &str| a.messages(chat.clone(), None, 50).iter().find(|m| m.id == id).map(|m| m.ticks.clone()).unwrap_or_default();
    let _ = hers;
    let count = |what: &str, secs: u64| {
        let (n, m) = (line.said.load(SeqCst), line.bytes.load(SeqCst));
        std::thread::sleep(Duration::from_secs(secs));
        let (n, m) = (line.said.load(SeqCst) - n, line.bytes.load(SeqCst) - m);
        println!("  {what}, {secs} s: {n} times, {m} bytes");
        n
    };
    b.set_away(true);
    std::thread::sleep(Duration::from_secs(3));
    let held = count("stream held open", 120);
    b.park(true);
    std::thread::sleep(Duration::from_secs(3));
    let let_go = count("stream let go", 120);
    assert!(held >= 8 && let_go == 0, "held {held}, let go {let_go}");
    // Not delivered while he hears nothing; an alert fetches it, and Ana sees that.
    let sent = a.send_text(chat.clone(), "While you were out".into(), None).unwrap();
    wait_for(&rt, "it is sent", || ticks(&sent) == "sent");
    std::thread::sleep(Duration::from_secs(2));
    assert_eq!(ticks(&sent), "sent");
    rt.block_on(b.refresh());
    assert!(b.messages(chat.clone(), None, 50).iter().any(|m| m.body == "While you were out"));
    wait_for(&rt, "Ana sees it delivered", || ticks(&sent) == "delivered");
    // Opened again: what came with no alert is there, and the next one arrives by itself.
    a.send_text(chat.clone(), "And another".into(), None).unwrap();
    std::thread::sleep(Duration::from_secs(1));
    b.park(false);
    b.set_away(false);
    wait_for(&rt, "opened, it is there", || b.messages(chat.clone(), None, 50).iter().any(|m| m.body == "And another"));
    std::thread::sleep(Duration::from_secs(1));
    a.send_text(chat.clone(), "Live again".into(), None).unwrap();
    wait_for(&rt, "the stream is back", || b.messages(chat.clone(), None, 50).iter().any(|m| m.body == "Live again"));
}

#[test]
fn a_message_written_with_no_signal_goes_when_it_returns() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (line, a, b, chat, _, _) = on_a_bad_line(&rt);
    line.cut();
    b.send_text(chat.clone(), "Written in a tunnel".into(), None).unwrap();
    std::thread::sleep(Duration::from_secs(2));
    line.mend();
    wait_for(&rt, "it arrives by itself", || a.messages(chat.clone(), None, 50).iter().any(|m| m.body == "Written in a tunnel"));
}

#[test]
fn a_reaction_with_no_signal_shows_at_once_and_goes_when_it_returns() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (line, a, b, chat, hers, _) = on_a_bad_line(&rt);
    let heart = "\u{2764}\u{FE0F}";
    let has = |e: &Arc<Engine>| e.messages(chat.clone(), None, 50).iter().any(|m| m.id == hers && m.reactions.iter().any(|r| r.emoji == heart));
    line.cut();
    b.react(hers.clone(), heart.into());
    std::thread::sleep(Duration::from_millis(300));
    assert!(has(&b), "Ben sees his heart at once");
    std::thread::sleep(Duration::from_secs(2));
    line.mend();
    wait_for(&rt, "Ana sees the heart", || has(&a));
    std::thread::sleep(Duration::from_secs(1));
    assert!(has(&b), "and Ben still does");
    // Taken back with no signal, the same.
    line.cut();
    b.react(hers.clone(), "".into());
    std::thread::sleep(Duration::from_millis(300));
    assert!(!has(&b), "gone at once for Ben");
    line.mend();
    wait_for(&rt, "gone for Ana", || !has(&a));
}

#[test]
fn edits_stars_pins_and_deletes_with_no_signal_go_when_it_returns() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (line, a, b, chat, hers, his) = on_a_bad_line(&rt);
    let second = b.send_text(chat.clone(), "To be deleted".into(), None).unwrap();
    wait_for(&rt, "Ana reads the second", || a.messages(chat.clone(), None, 50).iter().any(|m| m.body == "To be deleted"));
    line.cut();
    b.edit_message(his.clone(), "From Ben, first try".into());
    b.edit_message(his.clone(), "From Ben, corrected".into());
    b.star(hers.clone(), true);
    b.set_chat(chat.clone(), Some(true), None, None);
    b.set_chat(chat.clone(), None, None, Some(true));
    b.delete_message(second.clone(), true);
    std::thread::sleep(Duration::from_secs(2));
    assert!(b.messages(chat.clone(), None, 50).iter().any(|m| m.id == his && m.body == "From Ben, corrected"), "Ben sees his edit");
    line.mend();
    wait_for(&rt, "Ana sees the edit", || a.messages(chat.clone(), None, 50).iter().any(|m| m.id == his && m.body == "From Ben, corrected"));
    wait_for(&rt, "the deleted one is gone for Ana", || !a.messages(chat.clone(), None, 50).iter().any(|m| m.body == "To be deleted"));
    wait_for(&rt, "pinned and muted", || b.chats().iter().any(|c| c.id == chat && c.pinned && c.muted));
    assert!(b.starred(None).iter().any(|m| m.id == hers), "still starred");
}

#[test]
fn a_failed_message_goes_with_try_again_after_no_signal() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (line, a, b, chat, _, _) = on_a_bad_line(&rt);
    // Blocked: the server says no, so it fails for good, until the block is lifted and Try again is pressed.
    let (me_b, them) = (b.me().unwrap().id, a.me().unwrap().id);
    rt.block_on(b.block(them.clone(), true)).unwrap();
    let id = b.send_text(chat.clone(), "Try me again".into(), None).unwrap();
    wait_for(&rt, "it fails", || b.messages(chat.clone(), None, 50).iter().any(|m| m.id == id && m.ticks == "failed"));
    rt.block_on(b.block(them, false)).unwrap();
    b.retry(id.clone());
    wait_for(&rt, "it goes", || a.messages(chat.clone(), None, 50).iter().any(|m| m.body == "Try me again"));
    // One written with no signal and deleted before it returns never goes.
    line.cut();
    let never = b.send_text(chat.clone(), "Never mind".into(), None).unwrap();
    std::thread::sleep(Duration::from_millis(500));
    b.delete_message(never, false);
    line.mend();
    let after = b.send_text(chat.clone(), "After".into(), None).unwrap();
    wait_for(&rt, "the next one arrives", || a.messages(chat.clone(), None, 50).iter().any(|m| m.id == after));
    assert!(!a.messages(chat.clone(), None, 50).iter().any(|m| m.body == "Never mind"));
    let _ = me_b;
}

/// An update kept in the archive reaches the account's other device, and one deleted on either goes from both.
/// Keeps what the engine says about calls.
struct Hears(std::sync::Mutex<Vec<serde_json::Value>>);
impl EngineListener for Hears {
    fn on_event(&self, e: EngineEvent) {
        if let EngineEvent::Call { json } | EngineEvent::Link { json } = e {
            self.0.lock().unwrap().push(serde_json::from_str(&json).unwrap());
        }
    }
}

struct HearsGroup(std::sync::Mutex<Vec<serde_json::Value>>);
impl EngineListener for HearsGroup {
    fn on_event(&self, e: EngineEvent) {
        if let EngineEvent::Group { json } = e {
            self.0.lock().unwrap().push(serde_json::from_str(&json).unwrap());
        }
    }
}

/// A file the server has let go (nobody opened it for a month) comes back from a phone that kept it when another asks. Needs the
/// test database (PARLEY_DB), to let the file go.
#[test]
fn a_file_gone_from_the_server_comes_back_from_a_phone() {
    let db = std::env::var("PARLEY_DB").unwrap_or_else(|_| "postgres://e2e:e2e-local-only@localhost:5432/parley_e2e".into());
    let sql = |q: &str| std::process::Command::new("psql").args([&db, "-tAc", q]).output().map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string()).expect("psql");
    let rt = tokio::runtime::Runtime::new().unwrap();
    let (a, _, _) = fresh(&rt, "ana");
    let (b, b_handle, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb)).expect("open direct");
    let data: Vec<u8> = (0..13 * 1024 * 1024 + 11).map(|i| ((i * 17 + i / 1000) % 253) as u8).collect();
    let dir = std::env::temp_dir().join(format!("parley-big-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    std::fs::write(dir.join("in.mp4"), &data).unwrap();
    let id = a.send_file(chat.clone(), "video".into(), dir.join("in.mp4").to_string_lossy().into(), "video/mp4".into(), "{\"duration\":3,\"w\":640,\"h\":360}".into(), String::new(), None, None, String::new()).unwrap();
    wait_for(&rt, "Ben has it", || b.messages(chat.clone(), None, 9).iter().any(|m| m.id == id && !m.waiting && !m.media.is_empty()));
    let src = b.messages(chat.clone(), None, 9).into_iter().find(|m| m.id == id).unwrap().media[0].src.clone();
    rt.block_on(b.save_media(src.clone(), dir.join("ben.mp4").to_string_lossy().into())).expect("Ben opens it");
    let later = second_device(&rt, &b_handle);
    let hears = Arc::new(Hears(Default::default()));
    later.set_listener(hears.clone());
    wait_for(&rt, "it waits on the new device", || later.messages(chat.clone(), None, 9).iter().any(|m| m.id == id));
    rt.block_on(later.call_action("askAgain".into(), serde_json::json!([id]).to_string())).expect("asked");
    wait_for(&rt, "it opens there", || later.messages(chat.clone(), None, 9).iter().any(|m| m.id == id && !m.waiting && !m.media.is_empty()));
    // The month passes.
    let file = src.rsplit('/').next().unwrap().to_string();
    sql(&format!("UPDATE media SET gone_at = 1 WHERE id = '{file}'"));
    assert_eq!(sql(&format!("SELECT gone_at FROM media WHERE id = '{file}'")), "1");
    let out = dir.join("later.mp4").to_string_lossy().to_string();
    let first = rt.block_on(later.save_media(src.clone(), out.clone()));
    assert!(format!("{first:?}").contains("media.gone"), "asked for, not there yet: {first:?}");
    wait_for(&rt, "word that it is back", || hears.0.lock().unwrap().iter().any(|e| e["fileBack"] == file.as_str()));
    assert_eq!(sql(&format!("SELECT gone_at IS NULL FROM media WHERE id = '{file}'")), "t");
    rt.block_on(later.save_media(src, out.clone())).expect("it opens");
    assert_eq!(std::fs::read(out).unwrap(), data, "the same bytes");
    let _ = std::fs::remove_dir_all(dir);
}

/// Answered on one device, a call stops ringing on this person's others: each hears that it is on elsewhere.
#[test]
fn a_call_answered_on_one_device_stops_ringing_on_the_other() {
    let rt = tokio::runtime::Runtime::new().unwrap();
    let (a, _, _) = fresh(&rt, "ana");
    let (b, b_handle, idb) = fresh(&rt, "ben");
    let direct = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    a.send_text(direct.clone(), "Hello".into(), None).unwrap();
    wait_for(&rt, "Ben has it", || !b.messages(direct.clone(), None, 5).is_empty());
    // Someone he has answered: a contact, whose calls ring.
    b.send_text(direct.clone(), "Hi".into(), None).unwrap();
    wait_for(&rt, "Ana has it", || a.messages(direct.clone(), None, 5).iter().any(|m| m.body == "Hi"));
    let tablet = second_device(&rt, &b_handle);
    let (phone_hears, tablet_hears) = (Arc::new(Hears(Default::default())), Arc::new(Hears(Default::default())));
    b.set_listener(phone_hears.clone());
    tablet.set_listener(tablet_hears.clone());
    std::thread::sleep(Duration::from_secs(1));
    let call = rt.block_on(a.place_call(idb, "voice".into())).expect("placed").call_id;
    let heard = |h: &Arc<Hears>, kind: &str, on: Option<&str>| h.0.lock().unwrap().iter().any(|e| e["kind"] == kind && e["callId"] == call.as_str() && on.map(|o| e["on"] == o).unwrap_or(true));
    wait_for(&rt, "both ring", || heard(&phone_hears, "ring", None) && heard(&tablet_hears, "ring", None));
    rt.block_on(tablet.answer_call(call.clone(), true, Some(serde_json::json!({ "kind": "answer", "sdp": "v=0\r\n" }).to_string()))).expect("answered");
    wait_for(&rt, "the phone hears it is on elsewhere", || heard(&phone_hears, "live", Some("elsewhere")));
    wait_for(&rt, "the tablet hears it is on there", || heard(&tablet_hears, "live", Some("here")));
    a.hang_up(call.clone());
}

/// Someone who asks strangers why they're calling: nothing rings until the caller has said, and the ring carries the words. The call
/// missed can then be put down to be called back, on every device.
#[test]
fn a_screened_call_rings_with_its_reason_and_can_be_called_back() {
    let rt = tokio::runtime::Runtime::new().unwrap();
    let (a, _, ida) = fresh(&rt, "ana");
    let (b, b_handle, idb) = fresh(&rt, "ben");
    rt.block_on(b.set_settings(serde_json::json!({ "callScreening": "ask", "silenceUnknownCalls": false }).to_string())).expect("asks");
    let hears = Arc::new(Hears(Default::default()));
    b.set_listener(hears.clone());
    std::thread::sleep(Duration::from_secs(1));
    let start = rt.block_on(a.place_call(idb, "voice".into())).expect("placed");
    assert_eq!(start.status, "screen");
    std::thread::sleep(Duration::from_secs(2));
    assert!(!hears.0.lock().unwrap().iter().any(|e| e["kind"] == "ring"), "nothing rings before the words");
    assert!(rt.block_on(a.screen_reason(start.call_id.clone(), "   ".into())).is_err(), "empty words go nowhere");
    let status = rt.block_on(a.screen_reason(start.call_id.clone(), "It's Ana, about the flat".into())).expect("said");
    assert_eq!(status, "ringing");
    wait_for(&rt, "it rings with the words", || hears.0.lock().unwrap().iter().any(|e| e["kind"] == "ring" && e["reason"] == "It's Ana, about the flat"));
    a.hang_up(start.call_id.clone());
    wait_for(&rt, "Ben has it as missed", || b.calls().iter().any(|c| c.user_id == ida && c.result == "missed"));
    let logged = b.calls().iter().find(|c| c.user_id == ida).unwrap().id.clone();
    let at = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_millis() as i64 + 1_800_000;
    let op = serde_json::json!({ "type": "remindCall", "reminder": { "id": "back-1", "callId": logged, "userId": ida, "media": "voice", "at": at } });
    rt.block_on(b.act(op.to_string())).expect("reminder set");
    let has = |e: &Arc<Engine>| e.single("callbacks".into()).contains("back-1");
    wait_for(&rt, "it is kept", || has(&b));
    let tablet = second_device(&rt, &b_handle);
    wait_for(&rt, "the tablet has it too", || has(&tablet));
    rt.block_on(b.act(serde_json::json!({ "type": "unremindCall", "id": "back-1" }).to_string())).expect("taken off");
    wait_for(&rt, "it is gone from both", || !has(&b) && !has(&tablet));
}

/// A call link that needs its maker's yes, opened in the app: what it is, asking to join, and being let in.
#[test]
fn a_call_link_is_opened_and_its_maker_lets_someone_in() {
    let rt = tokio::runtime::Runtime::new().unwrap();
    let (a, _, _) = fresh(&rt, "ana");
    let (b, _, idb) = fresh(&rt, "ben");
    let go = |e: &Arc<Engine>, name: &str, args: serde_json::Value| -> serde_json::Value { serde_json::from_str(&rt.block_on(e.call_action(name.into(), args.to_string())).unwrap_or_else(|_| panic!("{name} refused"))).unwrap() };
    let made = go(&a, "newCallLink", serde_json::json!(["voice", true, null, {}]));
    let (token, link) = (made["token"].as_str().unwrap().to_string(), made["linkId"].as_str().unwrap().to_string());
    assert_eq!(go(&a, "joinCallLink", serde_json::json!([link, true, "ta"]))["ok"], true);
    let seen = go(&b, "peekCallLink", serde_json::json!([token]));
    assert_eq!((seen["state"].as_str(), seen["approval"].as_bool(), seen["inCall"].as_array().map(|l| l.len())), (Some("open"), Some(true), Some(1)));
    assert_eq!(go(&b, "openCallLink", serde_json::json!([token]))["linkId"], link.as_str());
    let (hers, his) = (Arc::new(HearsGroup(Default::default())), Arc::new(HearsGroup(Default::default())));
    a.set_listener(hers.clone());
    b.set_listener(his.clone());
    assert_eq!(go(&b, "joinCallLink", serde_json::json!([link, true, "tb"]))["code"], "calls.waitApproval");
    wait_for(&rt, "she hears who is waiting", || hers.0.lock().unwrap().iter().any(|e| e["kind"] == "lobby" && e["waiting"][0] == idb.as_str()));
    go(&a, "answerJoinRequest", serde_json::json!([link, idb, true]));
    wait_for(&rt, "he hears he may come in", || his.0.lock().unwrap().iter().any(|e| e["kind"] == "admission" && e["state"] == "admitted"));
    assert_eq!(go(&b, "joinCallLink", serde_json::json!([link, true, "tb"]))["ok"], true);
}

/// A message a device can't open (one from before it signed in) is asked for again, and the sender's app sends it once more for that
/// device alone: one-to-one, and in a group with the session that opens it.
#[test]
fn a_message_asked_for_again_is_sent_again() {
    let rt = tokio::runtime::Runtime::new().unwrap();
    let (a, _, _) = fresh(&rt, "ana");
    let (b, b_handle, idb) = fresh(&rt, "ben");
    let direct = rt.block_on(a.open_direct(idb.clone())).expect("open direct");
    let one = a.send_text(direct.clone(), "Before you came".into(), None).unwrap();
    let group = rt.block_on(a.new_group("Ask".into(), String::new(), vec![idb])).expect("group");
    let two = a.send_text(group.clone(), "Said to the group".into(), None).unwrap();
    wait_for(&rt, "Ben reads both", || b.messages(direct.clone(), None, 20).iter().any(|m| m.id == one && !m.waiting) && b.messages(group.clone(), None, 20).iter().any(|m| m.id == two && !m.waiting));
    let later = second_device(&rt, &b_handle);
    for (chat, id, words) in [(&direct, &one, "Before you came"), (&group, &two, "Said to the group")] {
        wait_for(&rt, "it waits on the new device", || later.messages(chat.clone(), None, 20).iter().any(|m| &m.id == id));
        assert!(later.messages(chat.clone(), None, 20).iter().any(|m| &m.id == id && m.waiting), "{words} should not open yet");
        rt.block_on(later.call_action("askAgain".into(), serde_json::json!([id]).to_string())).expect("asked");
        wait_for(&rt, words, || later.messages(chat.clone(), None, 20).iter().any(|m| &m.id == id && m.body == words && !m.waiting));
    }
}

#[test]
fn a_draft_is_kept_offline_and_on_every_device() {
    let rt = tokio::runtime::Runtime::new().unwrap();
    let line = Line::new();
    let (a, a_handle, _) = fresh_at(&rt, "ana", format!("http://localhost:{}", line.port));
    let (_b, _, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb)).expect("open direct");
    a.send_text(chat.clone(), "Hello".into(), None).unwrap();
    let draft = |e: &Arc<Engine>| e.chat(chat.clone()).map(|c| c.draft).unwrap_or_default();
    let two = second_device(&rt, &a_handle);
    wait_for(&rt, "the chat on the second device", || two.chat(chat.clone()).is_some());
    // Words after words: the last ones stay.
    for w in ["Se", "See y", "See you at"] {
        a.set_draft(chat.clone(), w.into());
    }
    wait_for(&rt, "the draft here", || draft(&a) == "See you at");
    wait_for(&rt, "the draft on the other device", || draft(&two) == "See you at");
    // Sent (or emptied) here, it goes there too.
    a.set_draft(chat.clone(), String::new());
    wait_for(&rt, "it gone there", || draft(&two).is_empty() && draft(&a).is_empty());
    // With no signal it is kept, and goes when there is one.
    line.cut();
    a.set_draft(chat.clone(), "Written underground".into());
    wait_for(&rt, "kept with no signal", || draft(&a) == "Written underground");
    line.mend();
    wait_for(&rt, "there once it is back", || draft(&two) == "Written underground");
    assert_eq!(draft(&a), "Written underground");
}

#[test]
fn the_archive_of_updates_is_the_same_on_two_devices() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (a, handle, me) = fresh(&rt, "ana");
    let photo = vec![7u8; 40_000];
    rt.block_on(a.post_status("text".into(), "First swim".into(), "teal".into(), vec![], String::new(), "{\"decor\":[{\"kind\":\"emoji\",\"e\":\"\u{1F30A}\",\"x\":0.5}]}".into())).unwrap();
    rt.block_on(a.post_status("photo".into(), String::new(), String::new(), photo.clone(), "image/jpeg".into(), "{\"w\":10,\"h\":10,\"caption\":\"The pool\"}".into())).unwrap();
    wait_for(&rt, "both are up", || rt.block_on(a.statuses_of(me.clone())).len() == 2);
    let up = rt.block_on(a.statuses_of(me.clone()));
    let find = |kind: &str| up.iter().find(|v| v.kind == kind).unwrap().id.clone();
    let (words, picture) = (find("text"), find("photo"));
    wait_for(&rt, "its file is kept", || !a.archive_file(picture.clone()).is_empty());
    assert!(a.archive_list().is_empty(), "still up, so not in the archive yet");
    std::thread::sleep(Duration::from_secs(3));
    let b = second_device(&rt, &handle);
    wait_for(&rt, "the other device has the file", || !b.archive_file(picture.clone()).is_empty());
    assert_eq!(std::fs::read(b.archive_file(picture.clone())).unwrap(), photo);
    // Deleted from the archive there: gone here too, and not kept again though it is still up.
    b.archive_remove(vec![picture.clone()]);
    wait_for(&rt, "gone on the first device", || a.archive_file(picture.clone()).is_empty());
    std::thread::sleep(Duration::from_secs(3));
    assert!(a.archive_file(picture.clone()).is_empty() && b.archive_file(picture).is_empty(), "and it stays gone");
    let _ = words;
}

fn second_device(rt: &tokio::runtime::Runtime, handle: &str) -> Arc<Engine> {
    let dir = std::env::temp_dir().join(format!("parley-test-second-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    let e = Engine::new(dir.to_string_lossy().to_string(), server());
    e.set_listener(Arc::new(Quiet));
    rt.block_on(e.sign_in(handle.to_string(), "Correct-Horse-9".into(), None, None)).expect("the second device signs in");
    rt.block_on(e.start()).expect("start");
    e
}

/// What a message costs the server: `COUNT` of them each way between two phones, for reading the database's own counts beside it.
/// cargo test --test live -- --ignored what_a_message_costs --nocapture
#[test]
#[ignore]
fn what_a_message_costs() {
    let rt = tokio::runtime::Builder::new_current_thread().enable_all().build().unwrap();
    let (_line, a, b, chat, _, _) = on_a_bad_line(&rt);
    std::thread::sleep(Duration::from_secs(4));
    println!("READY");
    std::thread::sleep(Duration::from_secs(3));
    let count: usize = std::env::var("COUNT").ok().and_then(|c| c.parse().ok()).unwrap_or(50);
    let t = Instant::now();
    for n in 0..count {
        for (from, to, who) in [(&a, &b, "a"), (&b, &a, "b")] {
            let id = from.send_text(chat.clone(), format!("{who}{n}"), None).unwrap();
            let start = Instant::now();
            while !to.messages(chat.clone(), None, 5).iter().any(|m| m.id == id && !m.body.is_empty()) {
                assert!(start.elapsed() < Duration::from_secs(20));
                std::thread::sleep(Duration::from_millis(3));
            }
        }
    }
    println!("DONE {} ms a message", t.elapsed().as_millis() as usize / (2 * count));
    std::thread::sleep(Duration::from_secs(4));
}

/// In a fast conversation every tick shows at once: sent as the server has it, read as the other side reads.
#[test]
fn ticks_show_at_once_in_a_fast_conversation() {
    let rt = tokio::runtime::Runtime::new().unwrap();
    let (a, _, _) = fresh(&rt, "ana");
    let (b, _, idb) = fresh(&rt, "ben");
    let chat = rt.block_on(a.open_direct(idb)).expect("open direct");
    let is = |id: &str, t: &[&str]| a.messages(chat.clone(), None, 40).iter().any(|m| m.id == id && t.contains(&m.ticks.as_str()));
    let hello = a.send_text(chat.clone(), "Hello".into(), None).unwrap();
    wait_for(&rt, "Ben has it", || b.messages(chat.clone(), None, 5).iter().any(|m| m.id == hello));
    b.send_text(chat.clone(), "Hi".into(), None).unwrap();
    wait_for(&rt, "Ana has his", || a.messages(chat.clone(), None, 5).iter().any(|m| m.body == "Hi"));
    let (mut sent, mut read) = (vec![], vec![]);
    for i in 0..10 {
        let t = Instant::now();
        let id = a.send_text(chat.clone(), format!("Quick {i}"), None).unwrap();
        wait_for(&rt, "sent", || is(&id, &["sent", "delivered", "read"]));
        sent.push(t.elapsed().as_millis());
        wait_for(&rt, "it there", || b.messages(chat.clone(), None, 40).iter().any(|m| m.id == id));
        let t = Instant::now();
        b.mark_read(chat.clone());
        wait_for(&rt, "read", || is(&id, &["read"]));
        read.push(t.elapsed().as_millis());
    }
    println!("sent {sent:?} read {read:?}");
    sent.sort();
    read.sort();
    assert!(sent[8] < 600 && read[8] < 600, "a tick waited: sent {sent:?}, read {read:?}");
}
