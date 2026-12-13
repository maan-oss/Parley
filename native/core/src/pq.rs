//! The post-quantum layer, as lib/e2e/pq.ts has it: everything one device seals to another with Olm is sealed a second time
//! under a key agreed with ML-KEM-1024. Same wire format, same derivations, so web and native devices read each other.

use crate::b64;
use crate::util::random_bytes;
use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes256Gcm, Nonce};
use hkdf::Hkdf;
use ml_kem::{
    kem::{Decapsulate, Encapsulate, Kem, KeyExport},
    MlKem1024,
};
use serde::{Deserialize, Serialize};
use sha2::Sha256;
use std::collections::BTreeMap;
use zeroize::Zeroize;

const PREFIX: &str = "pq1";
const REKEY_MESSAGES: i64 = 50;
const REKEY_MS: i64 = 7 * 24 * 3_600_000;
pub const KEM_ROTATE_MS: i64 = 7 * 24 * 3_600_000;
pub const KEM_KEEP_MS: i64 = 30 * 24 * 3_600_000;
const PAD_BLOCK: usize = 256;
const MAX_IN_EPOCHS: usize = 4;

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct KemCur {
    pub id: String,
    #[serde(rename = "pub")]
    pub public: String,
    pub sec: String,
    pub sig: String,
    pub at: i64,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct KemOld {
    pub id: String,
    pub sec: String,
    pub until: i64,
}

/// This device's own ML-KEM keys: the current one (published) and the ones it replaced.
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct KemOwn {
    pub cur: KemCur,
    #[serde(default)]
    pub old: Vec<KemOld>,
}

/// Another device's verified public key.
#[derive(Clone, Debug)]
pub struct KemPublic {
    pub id: String,
    pub key: String,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct PqOut {
    pub kid: String,
    pub ct: String,
    pub seq: i64,
    pub ep: String,
    pub root: String,
    pub n: i64,
    pub at: i64,
    pub acked: bool,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct InEpoch {
    pub root: String,
    pub seq: i64,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Latest {
    pub ep: String,
    pub seq: i64,
}

/// What this device keeps about one other device: the epoch it sends on, and the epochs it reads with.
#[derive(Serialize, Deserialize, Clone, Debug, Default)]
pub struct PqPeer {
    #[serde(skip_serializing_if = "Option::is_none", default)]
    pub out: Option<PqOut>,
    #[serde(rename = "in", skip_serializing_if = "Option::is_none", default)]
    pub inbound: Option<BTreeMap<String, InEpoch>>,
    #[serde(skip_serializing_if = "Option::is_none", default)]
    pub latest: Option<Latest>,
}

pub fn pq_key(device_id: &str) -> String {
    format!("pq:{device_id}")
}

/// What a device signs to vouch for its key (the server builds the same text).
pub fn kem_signed_text(device_id: &str, key_id: &str, public_key: &str) -> String {
    format!("parley-kem-v1\n{device_id}\n{key_id}\n{public_key}")
}

// ----- ML-KEM-1024 -----

type Dk = ml_kem::DecapsulationKey<MlKem1024>;
type Ek = ml_kem::EncapsulationKey<MlKem1024>;

/// A fresh key pair: (public, secret seed), both base64 without padding.
pub fn kem_generate() -> Option<(String, String)> {
    let (dk, ek) = MlKem1024::generate_keypair();
    let mut seed = dk.to_seed()?;
    let out = (b64::nopad(&ek.to_bytes()), b64::nopad(&seed));
    seed.zeroize();
    Some(out)
}

/// (ciphertext, shared secret), both base64 without padding.
pub fn kem_encapsulate(public: &str) -> Option<(String, String)> {
    let bytes = b64::decode(public)?;
    let key = ml_kem::Key::<Ek>::try_from(bytes.as_slice()).ok()?;
    let ek = Ek::new(&key).ok()?;
    let (ct, mut shared) = ek.encapsulate();
    let out = (b64::nopad(&ct), b64::nopad(&shared));
    shared.zeroize();
    Some(out)
}

pub fn kem_decapsulate(secret: &str, ciphertext: &str) -> Option<String> {
    let mut seed_bytes = b64::decode(secret)?;
    let seed = ml_kem::Seed::try_from(seed_bytes.as_slice()).ok()?;
    seed_bytes.zeroize();
    let dk = Dk::from_seed(seed);
    let ct_bytes = b64::decode(ciphertext)?;
    let ct = ml_kem::Ciphertext::<MlKem1024>::try_from(ct_bytes.as_slice()).ok()?;
    let mut shared = dk.decapsulate(&ct);
    let out = b64::nopad(&shared);
    shared.zeroize();
    Some(out)
}

/// A fresh key for this device, signed by `sign` (the device's Olm account).
pub fn new_kem_key(device_id: &str, sign: impl Fn(&str) -> String, now: i64) -> Option<KemCur> {
    let (public, sec) = kem_generate()?;
    let id = b64::random_id(9);
    let sig = sign(&kem_signed_text(device_id, &id, &public));
    Some(KemCur { id, public, sec, sig, at: now })
}

pub fn rotated_kem(own: &KemOwn, next: KemCur, now: i64) -> KemOwn {
    let mut old = vec![KemOld { id: own.cur.id.clone(), sec: own.cur.sec.clone(), until: now + KEM_KEEP_MS }];
    old.extend(own.old.iter().cloned());
    let old: Vec<KemOld> = old.into_iter().filter(|k| k.until > now).take(8).collect();
    KemOwn { cur: next, old }
}

// ----- The layer -----

fn hkdf32(ikm: &[u8], info: &str) -> [u8; 32] {
    let hk = Hkdf::<Sha256>::new(Some(&[0u8; 32]), ikm);
    let mut okm = [0u8; 32];
    hk.expand(info.as_bytes(), &mut okm).expect("32 bytes is a valid length");
    okm
}

fn root_of(shared: &str, sd: &str, rd: &str, kid: &str, ep: &str) -> Option<String> {
    let mut ikm = b64::decode(shared)?;
    let out = hkdf32(&ikm, &format!("parley-pq1 root\n{sd}\n{rd}\n{kid}\n{ep}"));
    ikm.zeroize();
    Some(b64::nopad(&out))
}

fn message_key(root: &str, n: i64) -> Option<[u8; 32]> {
    let ikm = b64::decode(root)?;
    Some(hkdf32(&ikm, &format!("parley-pq1 message\n{n}")))
}

#[allow(clippy::too_many_arguments)]
fn aad_of(sd: &str, rd: &str, t: u8, seq: i64, ep: &str, n: i64, ack: &str, kid: &str) -> Vec<u8> {
    format!("parley-pq1\n{sd}\n{rd}\n{t}\n{seq}\n{ep}\n{n}\n{ack}\n{kid}").into_bytes()
}

fn pad(bytes: &[u8]) -> Vec<u8> {
    let len = (bytes.len() + 1).div_ceil(PAD_BLOCK) * PAD_BLOCK;
    let mut out = vec![0u8; len];
    out[..bytes.len()].copy_from_slice(bytes);
    out[bytes.len()] = 0x80;
    out
}

fn unpad(bytes: &[u8]) -> Option<&[u8]> {
    let mut end = bytes.len();
    while end > 0 && bytes[end - 1] == 0 {
        end -= 1;
    }
    if end > 0 && bytes[end - 1] == 0x80 {
        Some(&bytes[..end - 1])
    } else {
        None
    }
}

/// Whether the next message to a device has to start a new epoch (so its key is asked for first).
pub fn needs_epoch(peer: Option<&PqPeer>, kem_id: Option<&str>, now: i64, fresh: bool) -> bool {
    let out = match peer.and_then(|p| p.out.as_ref()) {
        Some(o) if !fresh => o,
        _ => return true,
    };
    if let Some(k) = kem_id {
        if out.kid != k {
            return true;
        }
    }
    out.acked && (out.n >= REKEY_MESSAGES || now - out.at >= REKEY_MS)
}

pub struct PqContext<'a> {
    pub sd: &'a str,
    pub rd: &'a str,
    pub t: u8,
}

/// Seals an Olm ciphertext (base64) for one device. Returns the envelope entry's body and the state to keep for that device.
pub fn pq_wrap(peer: Option<&PqPeer>, kem: Option<&KemPublic>, ctx: &PqContext, olm_body: &str, now: i64, fresh: bool) -> Result<(String, PqPeer), &'static str> {
    let mut out = peer.and_then(|p| p.out.clone());
    if needs_epoch(peer, kem.map(|k| k.id.as_str()), now, fresh) {
        let kem = kem.ok_or("pq.noKey")?;
        let (ct, mut shared) = kem_encapsulate(&kem.key).ok_or("pq.badKey")?;
        let ep = b64::random_id(9);
        let root = root_of(&shared, ctx.sd, ctx.rd, &kem.id, &ep).ok_or("pq.badKey")?;
        shared.zeroize();
        out = Some(PqOut { kid: kem.id.clone(), ct, seq: out.as_ref().map(|o| o.seq).unwrap_or(0) + 1, ep, root, n: 0, at: now, acked: false });
    }
    let out = out.ok_or("pq.noKey")?;
    let n = out.n;
    let ack = peer.and_then(|p| p.latest.as_ref()).map(|l| l.ep.clone()).unwrap_or_default();
    let kid = if out.acked { String::new() } else { out.kid.clone() };
    let ct = if out.acked { String::new() } else { out.ct.clone() };
    let iv = random_bytes(12);
    let key = message_key(&out.root, n).ok_or("pq.badKey")?;
    let cipher = Aes256Gcm::new_from_slice(&key).map_err(|_| "pq.badKey")?;
    let olm = b64::decode(olm_body).ok_or("pq.badBody")?;
    let aad = aad_of(ctx.sd, ctx.rd, ctx.t, out.seq, &out.ep, n, &ack, &kid);
    let sealed = cipher.encrypt(Nonce::from_slice(&iv), Payload { msg: &pad(&olm), aad: &aad }).map_err(|_| "pq.seal")?;
    let mut data = iv;
    data.extend_from_slice(&sealed);
    let b = [PREFIX.to_string(), out.seq.to_string(), out.ep.clone(), n.to_string(), ack, kid, ct, b64::nopad(&data)].join(".");
    let mut next = peer.cloned().unwrap_or_default();
    next.out = Some(PqOut { n: n + 1, ..out });
    Ok((b, next))
}

pub fn is_pq_body(b: &str) -> bool {
    b.starts_with("pq1.")
}

/// Opens what pq_wrap sealed, with this device's keys: the Olm ciphertext, and the state to keep for the sending device once
/// Olm has opened it too. None when it can't be opened.
pub fn pq_unwrap(peer: Option<&PqPeer>, own: &KemOwn, ctx: &PqContext, b: &str, now: i64) -> Option<(String, PqPeer)> {
    let parts: Vec<&str> = b.split('.').collect();
    if parts.len() != 8 || parts[0] != PREFIX {
        return None;
    }
    let (seq_text, ep, n_text, ack, kid, ct, data) = (parts[1], parts[2], parts[3], parts[4], parts[5], parts[6], parts[7]);
    let seq: i64 = seq_text.parse().ok()?;
    let n: i64 = n_text.parse().ok()?;
    if seq < 1 || n < 0 || ep.is_empty() {
        return None;
    }
    let root = match peer.and_then(|p| p.inbound.as_ref()).and_then(|m| m.get(ep)) {
        Some(e) => e.root.clone(),
        None => {
            if kid.is_empty() || ct.is_empty() {
                return None;
            }
            let sec = if own.cur.id == kid { Some(own.cur.sec.clone()) } else { own.old.iter().find(|k| k.id == kid && k.until > now).map(|k| k.sec.clone()) }?;
            let mut shared = kem_decapsulate(&sec, ct)?;
            let root = root_of(&shared, ctx.sd, ctx.rd, kid, ep)?;
            shared.zeroize();
            root
        }
    };
    let bytes = b64::decode(data)?;
    if bytes.len() < 12 + 16 {
        return None;
    }
    let key = message_key(&root, n)?;
    let cipher = Aes256Gcm::new_from_slice(&key).ok()?;
    let aad = aad_of(ctx.sd, ctx.rd, ctx.t, seq, ep, n, ack, kid);
    let opened = cipher.decrypt(Nonce::from_slice(&bytes[..12]), Payload { msg: &bytes[12..], aad: &aad }).ok()?;
    let body = unpad(&opened)?;
    let mut epochs: Vec<(String, InEpoch)> = peer.and_then(|p| p.inbound.clone()).unwrap_or_default().into_iter().filter(|(k, _)| k != ep).collect();
    epochs.push((ep.to_string(), InEpoch { root, seq }));
    epochs.sort_by(|a, b| b.1.seq.cmp(&a.1.seq));
    epochs.truncate(MAX_IN_EPOCHS);
    let latest = match peer.and_then(|p| p.latest.clone()) {
        Some(l) if seq <= l.seq => l,
        _ => Latest { ep: ep.to_string(), seq },
    };
    let out = peer.and_then(|p| p.out.clone()).map(|o| if !o.acked && ack == o.ep { PqOut { acked: true, ct: String::new(), ..o } } else { o });
    Some((b64::nopad(body), PqPeer { out, inbound: Some(epochs.into_iter().collect()), latest: Some(latest) }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn wrap_then_unwrap() {
        let (public, sec) = kem_generate().unwrap();
        let own = KemOwn { cur: KemCur { id: "k1".into(), public: public.clone(), sec, sig: String::new(), at: 0 }, old: vec![] };
        let kem = KemPublic { id: "k1".into(), key: public };
        let ctx = PqContext { sd: "deviceAAAA", rd: "deviceBBBB", t: 0 };
        let body = b64::nopad(b"hello olm body");
        let (b, sender) = pq_wrap(None, Some(&kem), &ctx, &body, 1000, false).unwrap();
        let (opened, receiver) = pq_unwrap(None, &own, &ctx, &b, 1000).unwrap();
        assert_eq!(opened, body);
        // A second message on the same epoch opens from the kept root.
        let (b2, _) = pq_wrap(Some(&sender), None, &PqContext { t: 1, ..ctx }, &body, 1001, false).unwrap();
        let (opened2, _) = pq_unwrap(Some(&receiver), &own, &PqContext { sd: "deviceAAAA", rd: "deviceBBBB", t: 1 }, &b2, 1001).unwrap();
        assert_eq!(opened2, body);
    }
}
