use std::time::{SystemTime, UNIX_EPOCH};

pub fn random_bytes(n: usize) -> Vec<u8> {
    let mut out = vec![0u8; n];
    getrandom::fill(&mut out).expect("the system's random source");
    out
}

/// Milliseconds since 1970, as Date.now().
pub fn now_ms() -> i64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as i64).unwrap_or(0)
}

/// crypto.randomUUID()
pub fn uuid() -> String {
    uuid::Uuid::new_v4().to_string()
}
