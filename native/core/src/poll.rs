//! A status update's poll sticker (lib/e2e/status-poll.ts). Each poll has a key pair of its own (ECDH on P-256): the public half
//! travels in the update's sealed content, so everyone who may see the update can seal a vote to it; the private half goes only
//! to the poster's own devices. A vote is sealed to the public half with a one-off key pair (ECIES: ECDH, then HKDF-SHA-256 with
//! the one-off public key as salt, then AES-256-GCM bound to "<status>:<voter>"), written "epk.nonce.ciphertext", base64url.
//! The voter's own copy of their pick is sealed under the update's key (secret.rs).

use crate::b64;
use crate::secret;
use crate::util::random_bytes;
use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use hkdf::Hkdf;
use p256::ecdh::diffie_hellman;
use p256::elliptic_curve::sec1::{FromEncodedPoint, ToEncodedPoint};
use p256::{EncodedPoint, PublicKey, SecretKey};
use serde_json::{json, Value};
use sha2::Sha256;

const INFO: &[u8] = b"parley status poll vote v1";

fn random_secret() -> SecretKey {
    loop {
        if let Ok(k) = SecretKey::from_slice(&random_bytes(32)) {
            return k;
        }
    }
}

/// A new pair: the public key raw (uncompressed point) in base64url, the private key as JWK text {d, x, y}.
pub fn new_keys() -> (String, String) {
    let sk = random_secret();
    let point = sk.public_key().to_encoded_point(false);
    let public = b64::url(point.as_bytes());
    let jwk = json!({
        "d": b64::url(&sk.to_bytes()),
        "x": b64::url(point.x().map(|x| x.as_slice()).unwrap_or(&[])),
        "y": b64::url(point.y().map(|y| y.as_slice()).unwrap_or(&[])),
    });
    (public, jwk.to_string())
}

fn aes_from(shared: &[u8], salt: &[u8]) -> Option<Aes256Gcm> {
    let hk = Hkdf::<Sha256>::new(Some(salt), shared);
    let mut okm = [0u8; 32];
    hk.expand(INFO, &mut okm).ok()?;
    Aes256Gcm::new_from_slice(&okm).ok()
}

fn bound(status_id: &str, voter_id: &str) -> Vec<u8> {
    format!("{status_id}:{voter_id}").into_bytes()
}

/// A vote for option `choice`, sealed to the poll's public key.
pub fn seal_vote(public: &str, status_id: &str, voter_id: &str, choice: u32) -> Option<String> {
    let peer = PublicKey::from_sec1_bytes(&b64::decode_any(public)?).ok()?;
    let own = random_secret();
    let epk = own.public_key().to_encoded_point(false);
    let shared = diffie_hellman(own.to_nonzero_scalar(), peer.as_affine());
    let aes = aes_from(shared.raw_secret_bytes().as_slice(), epk.as_bytes())?;
    let nonce = random_bytes(12);
    let aad = bound(status_id, voter_id);
    let plain = json!({ "c": choice }).to_string();
    let sealed = aes.encrypt(Nonce::from_slice(&nonce), Payload { msg: plain.as_bytes(), aad: &aad }).ok()?;
    Some(format!("{}.{}.{}", b64::url(epk.as_bytes()), b64::url(&nonce), b64::url(&sealed)))
}

fn private_of(jwk: &str) -> Option<SecretKey> {
    let v: Value = serde_json::from_str(jwk).ok()?;
    let d = b64::decode_any(v.get("d")?.as_str()?)?;
    SecretKey::from_slice(&d).ok()
}

/// Opens one vote with the poll's private key; None when it isn't sealed for this poll, update and voter, or isn't an option.
pub fn open_vote(private: &str, status_id: &str, voter_id: &str, cipher: &str, options: usize) -> Option<usize> {
    let mut parts = cipher.split('.');
    let (epk_text, nonce_text, body) = (parts.next()?, parts.next()?, parts.next()?);
    if parts.next().is_some() {
        return None;
    }
    let sk = private_of(private)?;
    let epk = b64::decode_any(epk_text)?;
    let point = EncodedPoint::from_bytes(&epk).ok()?;
    let peer = Option::<PublicKey>::from(PublicKey::from_encoded_point(&point))?;
    let shared = diffie_hellman(sk.to_nonzero_scalar(), peer.as_affine());
    let aes = aes_from(shared.raw_secret_bytes().as_slice(), &epk)?;
    let nonce = b64::decode_any(nonce_text)?;
    if nonce.len() != 12 {
        return None;
    }
    let aad = bound(status_id, voter_id);
    let plain = aes.decrypt(Nonce::from_slice(&nonce), Payload { msg: &b64::decode_any(body)?, aad: &aad }).ok()?;
    let v: Value = serde_json::from_slice(&plain).ok()?;
    let c = v.get("c")?.as_u64()? as usize;
    (c < options).then_some(c)
}

/// The voter's own copy of their pick, under the update's key.
pub fn seal_own(status_key: &str, choice: u32) -> Option<String> {
    secret::seal_with(status_key, &json!({ "c": choice }))
}

pub fn open_own(status_key: &str, sealed: &str, options: usize) -> Option<usize> {
    let c = secret::open_with(status_key, sealed)?.get("c")?.as_u64()? as usize;
    (c < options).then_some(c)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_vote_opens_only_for_its_poll_update_and_voter() {
        let (public, private) = new_keys();
        let sealed = seal_vote(&public, "st1", "u1", 2).unwrap();
        assert_eq!(open_vote(&private, "st1", "u1", &sealed, 4), Some(2));
        assert_eq!(open_vote(&private, "st1", "u2", &sealed, 4), None);
        assert_eq!(open_vote(&private, "st2", "u1", &sealed, 4), None);
        assert_eq!(open_vote(&private, "st1", "u1", &sealed, 2), None);
        let (_, other) = new_keys();
        assert_eq!(open_vote(&other, "st1", "u1", &sealed, 4), None);
        let key = secret::new_key();
        let own = seal_own(&key, 1).unwrap();
        assert_eq!(open_own(&key, &own, 4), Some(1));
    }

    /// The website's vote (POLL_X: {pub, priv, vote} from lib/e2e/status-poll.ts) opens here, and this side's opens there.
    #[test]
    fn crosses_with_the_website() {
        let Ok(path) = std::env::var("POLL_X") else { return };
        let v: Value = serde_json::from_str(&std::fs::read_to_string(path).unwrap()).unwrap();
        let (public, private, vote) = (v["pub"].as_str().unwrap(), v["priv"].as_str().unwrap(), v["vote"].as_str().unwrap());
        assert_eq!(open_vote(private, "st9", "u9", vote, 4), Some(3));
        let (p2, k2) = new_keys();
        let mine = seal_vote(&p2, "st9", "u9", 2).unwrap();
        std::fs::write(std::env::var("POLL_OUT").unwrap(), json!({ "priv": k2, "vote": mine }).to_string()).unwrap();
        let _ = public;
    }
}
