//! Delta sync's hashes (lib/sync-hash.ts): what this device says it holds, item by item. Both sides hash an item as the server
//! sends it, so the engine keeps every item exactly as it arrived and hashes that.

use serde_json::{Map, Value};
use std::cmp::Ordering;

pub const SINGLE_KEYS: &[&str] = &[
    "version",
    "me",
    "settings",
    "broadcasts",
    "mutedUpdates",
    "scheduled",
    "reminders",
    "callbacks",
    "shortcuts",
    "folders",
    "labels",
    "communities",
    "favorites",
    "blocked",
    "removedContacts",
    "reports",
    "onboarding",
    "meet",
    "family",
    "callMax",
    "callRelay",
    "senderKeys",
    "androidTelecom",
    "plusOn",
    "plus",
];

/// JavaScript's string order (UTF-16 code units), which Array.prototype.sort uses.
fn js_cmp(a: &str, b: &str) -> Ordering {
    a.encode_utf16().cmp(b.encode_utf16())
}

/// A stable text for a JSON value: object keys sorted, as canonical() in lib/sync-hash.ts.
pub fn canonical(value: &Value) -> String {
    let mut out = String::new();
    write_canonical(value, &mut out);
    out
}

fn write_canonical(value: &Value, out: &mut String) {
    match value {
        Value::Array(items) => {
            out.push('[');
            for (i, v) in items.iter().enumerate() {
                if i > 0 {
                    out.push(',');
                }
                write_canonical(v, out);
            }
            out.push(']');
        }
        Value::Object(map) => {
            let mut keys: Vec<&String> = map.keys().collect();
            keys.sort_by(|a, b| js_cmp(a, b));
            out.push('{');
            for (i, k) in keys.iter().enumerate() {
                if i > 0 {
                    out.push(',');
                }
                out.push_str(&serde_json::to_string(k).unwrap_or_default());
                out.push(':');
                write_canonical(&map[k.as_str()], out);
            }
            out.push('}');
        }
        other => out.push_str(&serde_json::to_string(other).unwrap_or_else(|_| "null".into())),
    }
}

/// cyrb53 (bryc, public domain), over UTF-16 code units, as the web app computes it.
pub fn cyrb53(text: &str) -> u64 {
    let mut h1: u32 = 0xdeadbeef;
    let mut h2: u32 = 0x41c6ce57;
    for ch in text.encode_utf16() {
        h1 = (h1 ^ ch as u32).wrapping_mul(2654435761);
        h2 = (h2 ^ ch as u32).wrapping_mul(1597334677);
    }
    h1 = (h1 ^ (h1 >> 16)).wrapping_mul(2246822507);
    h1 ^= (h2 ^ (h2 >> 13)).wrapping_mul(3266489909);
    h2 = (h2 ^ (h2 >> 16)).wrapping_mul(2246822507);
    h2 ^= (h1 ^ (h1 >> 13)).wrapping_mul(3266489909);
    4294967296u64 * (2097151 & h2) as u64 + h1 as u64
}

fn base36(mut n: u64) -> String {
    if n == 0 {
        return "0".into();
    }
    let digits = b"0123456789abcdefghijklmnopqrstuvwxyz";
    let mut out = Vec::new();
    while n > 0 {
        out.push(digits[(n % 36) as usize]);
        n /= 36;
    }
    out.reverse();
    String::from_utf8(out).unwrap()
}

pub fn hash_of(value: &Value) -> String {
    base36(cyrb53(&canonical(value)))
}

/// A hash no item has: what a device sends for an item it wants again (one it couldn't open).
pub const AGAIN: &str = "!";

fn without(v: &Value, keys: &[&str]) -> Value {
    match v {
        Value::Object(m) => {
            let mut out = m.clone();
            for k in keys {
                out.remove(*k);
            }
            Value::Object(out)
        }
        other => other.clone(),
    }
}

fn has(v: &Value, key: &str) -> bool {
    v.get(key).is_some()
}

pub fn comparable_chat(c: &Value) -> Value {
    let mut out = without(c, &["historyMore", "draft"]);
    if let Value::Object(m) = &mut out {
        if m.get("draftCipher") == Some(&Value::String(String::new())) {
            m.remove("draftCipher");
        }
        if has(c, "nameCipher") {
            m.remove("name");
        }
        if has(c, "descriptionCipher") {
            m.remove("description");
        }
        if has(c, "photoCipher") || c.get("kind").and_then(|k| k.as_str()) == Some("direct") {
            m.remove("photo");
        }
        if has(c, "bannerCipher") {
            m.remove("banner");
        }
    }
    out
}

pub fn comparable_user(u: &Value) -> Value {
    let mut out = without(u, &["online", "lastSeen"]);
    if u.get("sealed").map(truthy).unwrap_or(false) {
        out = without(&out, &["about", "photo", "banner"]);
    }
    out
}

fn comparable_community(c: &Value) -> Value {
    if has(c, "nameCipher") {
        without(c, &["name", "description"])
    } else {
        c.clone()
    }
}

pub fn comparable_status(s: &Value) -> Value {
    without(s, &["body", "bg", "meta", "cipher", "envelope"])
}

pub fn truthy(v: &Value) -> bool {
    match v {
        Value::Null => false,
        Value::Bool(b) => *b,
        Value::Number(n) => n.as_f64().map(|f| f != 0.0 && !f.is_nan()).unwrap_or(true),
        Value::String(s) => !s.is_empty(),
        _ => true,
    }
}

pub fn chat_hash(c: &Value) -> String {
    hash_of(&comparable_chat(c))
}
pub fn user_hash(u: &Value) -> String {
    hash_of(&comparable_user(u))
}
pub fn status_hash(s: &Value) -> String {
    hash_of(&comparable_status(s))
}
pub fn call_hash(c: &Value) -> String {
    hash_of(c)
}

/// Everyone's presence: rows [id, online (1/0), lastSeen or null], sorted by id.
pub fn presence_hash(rows: &[(String, bool, Value)]) -> String {
    let mut sorted: Vec<&(String, bool, Value)> = rows.iter().collect();
    sorted.sort_by(|a, b| js_cmp(&a.0, &b.0));
    let list: Vec<Value> = sorted.into_iter().map(|(id, on, last)| Value::Array(vec![Value::String(id.clone()), Value::from(if *on { 1 } else { 0 }), last.clone()])).collect();
    hash_of(&Value::Array(list))
}

fn kv(key: &str, v: Value) -> Value {
    let mut m = Map::new();
    m.insert("k".into(), Value::String(key.into()));
    m.insert("v".into(), v);
    Value::Object(m)
}

pub fn single_hash(key: &str, value: Option<&Value>) -> String {
    let value = value.filter(|v| !v.is_null());
    match (key, value) {
        ("me", Some(v)) if truthy(v) => hash_of(&kv(key, comparable_user(v))),
        ("communities", Some(Value::Array(list))) => hash_of(&kv(key, Value::Array(list.iter().map(comparable_community).collect()))),
        ("scheduled", Some(Value::Array(list))) => hash_of(&kv(
            key,
            Value::Array(
                list.iter()
                    .map(|c| {
                        if c.get("noteCipher").map(truthy).unwrap_or(false) {
                            let mut c = c.clone();
                            c["note"] = Value::String(String::new());
                            c
                        } else {
                            c.clone()
                        }
                    })
                    .collect(),
            ),
        )),
        ("folders" | "labels" | "broadcasts", Some(Value::Array(list))) => hash_of(&kv(
            key,
            Value::Array(
                list.iter()
                    .map(|x| {
                        if x.get("nameCipher").map(truthy).unwrap_or(false) {
                            let mut x = x.clone();
                            x["name"] = Value::String(String::new());
                            x
                        } else {
                            x.clone()
                        }
                    })
                    .collect(),
            ),
        )),
        ("settings", Some(v)) if v.get("quickRepliesCipher").map(truthy).unwrap_or(false) => hash_of(&kv(key, without(v, &["quickReplies"]))),
        (_, Some(v)) => hash_of(&kv(key, v.clone())),
        (_, None) => hash_of(&kv(key, Value::Null)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn hashes_match_javascript() {
        // Reference values from node, running lib/sync-hash.ts's canonical + cyrb53.
        assert_eq!(hash_of(&json!("")), "3nj1ggyqd3");
        assert_eq!(hash_of(&json!({"k": "me", "v": null})), "1r8p6bq8qcl");
        let v: Value = serde_json::from_str(r#"{"b":1.5,"a":["\u00e9\ud83d\ude00",null,true,1e+21,-0.25],"\u00e9":{"z":"\u0001\n"}}"#).unwrap();
        assert_eq!(hash_of(&v), "gf05lrk81k");
        let rows: Value = serde_json::from_str(r#"[["u_1",1,1733000000000],["u_2",0,null]]"#).unwrap();
        assert_eq!(hash_of(&rows), "1ay0r5bbtou");
        assert_eq!(canonical(&json!({"b": 1, "a": [true, null, "x"]})), r#"{"a":[true,null,"x"],"b":1}"#);
    }
}
