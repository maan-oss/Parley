//! Parley's WebAssembly binding to vodozemac (Olm and Megolm) and ML-KEM-1024.
//!
//! The browser's encryption (lib/e2e/client.ts, lib/e2e/sender-keys.ts, lib/e2e/pq.ts) is the only caller. Everything
//! here is a thin shape over the two libraries: no protocol decisions are made in this file.
//!
//! - Olm and Megolm come from vodozemac, with the version 1 session settings, which are libolm's on the wire. A
//!   session or account kept by a browser from the libolm days is read once (`from_pickle` tries vodozemac's own
//!   pickle first, then libolm's) and written back in vodozemac's.
//! - A pickle is sealed with a 32-byte key made from the caller's pickle key by SHA-256, under a label.
//! - ML-KEM-1024 (FIPS 203) comes from the RustCrypto `ml-kem` crate. A decapsulation key is kept as its 64-byte
//!   seed.
//!
//! Errors reach JavaScript as `Error`s whose message starts with a short code (`BAD_PICKLE`, `BAD_KEY`,
//! `BAD_MESSAGE`, `BAD_SIGNATURE`, `UNKNOWN_MESSAGE_INDEX`, ...), so the caller can tell them apart.

use base64::{engine::general_purpose::STANDARD_NO_PAD as B64, Engine};
use ml_kem::{
    kem::{Decapsulate, Encapsulate, Kem, KeyExport},
    MlKem1024,
};
use sha2::{Digest, Sha256};
use vodozemac::{
    megolm::{
        self, ExportedSessionKey, GroupSession, GroupSessionPickle, InboundGroupSession,
        InboundGroupSessionPickle, MegolmMessage, SessionKey,
    },
    olm::{self, Account, AccountPickle, OlmMessage, PreKeyMessage, Session, SessionPickle},
    Curve25519PublicKey, Ed25519PublicKey, Ed25519Signature,
};
use wasm_bindgen::prelude::*;
use zeroize::Zeroize;

fn err(code: &str, detail: impl core::fmt::Display) -> JsError {
    JsError::new(&format!("{code}: {detail}"))
}

fn pickle_key(key: &str) -> [u8; 32] {
    let mut hasher = Sha256::new();
    hasher.update(b"parley pickle v1\n");
    hasher.update(key.as_bytes());
    hasher.finalize().into()
}

fn curve(key: &str) -> Result<Curve25519PublicKey, JsError> {
    Curve25519PublicKey::from_base64(key).map_err(|e| err("BAD_KEY", e))
}

fn json_string(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
    out.push('"');
    for c in s.chars() {
        match c {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

// ----- Ed25519 -----

/// Checks an Ed25519 signature, strictly: a malleable signature or a weak key is refused.
#[wasm_bindgen]
pub fn ed25519_verify(key: &str, message: &str, signature: &str) -> Result<(), JsError> {
    let key = Ed25519PublicKey::from_base64(key).map_err(|e| err("BAD_KEY", e))?;
    let signature = Ed25519Signature::from_base64(signature).map_err(|e| err("BAD_SIGNATURE", e))?;
    key.verify(message.as_bytes(), &signature).map_err(|e| err("BAD_SIGNATURE", e))
}

// ----- Olm: a device's account -----

#[wasm_bindgen]
pub struct OlmAccount {
    inner: Account,
}

/// What a pre-key message gives when it starts a session: the session, and the text of that first message.
#[wasm_bindgen]
pub struct InboundResult {
    session: Option<Session>,
    plaintext: String,
}

#[wasm_bindgen]
impl InboundResult {
    #[wasm_bindgen(getter)]
    pub fn plaintext(&self) -> String {
        self.plaintext.clone()
    }

    /// The session. It can be taken once.
    pub fn take_session(&mut self) -> Result<OlmSession, JsError> {
        self.session.take().map(|inner| OlmSession { inner }).ok_or_else(|| err("BAD_STATE", "session already taken"))
    }
}

#[wasm_bindgen]
impl OlmAccount {
    #[wasm_bindgen(constructor)]
    pub fn new() -> OlmAccount {
        OlmAccount { inner: Account::new() }
    }

    /// Reads a kept account: vodozemac's pickle, or one libolm wrote.
    pub fn from_pickle(pickle: &str, key: &str) -> Result<OlmAccount, JsError> {
        if let Ok(p) = AccountPickle::from_encrypted(pickle, &pickle_key(key)) {
            return Ok(OlmAccount { inner: Account::from_pickle(p) });
        }
        Account::from_libolm_pickle(pickle, key.as_bytes())
            .map(|inner| OlmAccount { inner })
            .map_err(|e| err("BAD_PICKLE", e))
    }

    pub fn pickle(&self, key: &str) -> String {
        self.inner.pickle().encrypt(&pickle_key(key))
    }

    /// `{"curve25519":"...","ed25519":"..."}`
    pub fn identity_keys(&self) -> String {
        let keys = self.inner.identity_keys();
        format!("{{\"curve25519\":{},\"ed25519\":{}}}", json_string(&keys.curve25519.to_base64()), json_string(&keys.ed25519.to_base64()))
    }

    pub fn sign(&self, message: &str) -> String {
        self.inner.sign(message.as_bytes()).to_base64()
    }

    pub fn generate_one_time_keys(&mut self, count: usize) {
        self.inner.generate_one_time_keys(count);
    }

    /// The one-time keys not yet marked as published: `{"<key id>":"<key>", ...}`
    pub fn one_time_keys(&self) -> String {
        let parts: Vec<String> = self
            .inner
            .one_time_keys()
            .into_iter()
            .map(|(id, key)| format!("{}:{}", json_string(&id.to_base64()), json_string(&key.to_base64())))
            .collect();
        format!("{{{}}}", parts.join(","))
    }

    pub fn generate_fallback_key(&mut self) {
        self.inner.generate_fallback_key();
    }

    /// The fallback key not yet marked as published: `{"<key id>":"<key>"}`, or `{}`.
    pub fn fallback_key(&self) -> String {
        let parts: Vec<String> = self
            .inner
            .fallback_key()
            .into_iter()
            .map(|(id, key)| format!("{}:{}", json_string(&id.to_base64()), json_string(&key.to_base64())))
            .collect();
        format!("{{{}}}", parts.join(","))
    }

    pub fn mark_keys_as_published(&mut self) {
        self.inner.mark_keys_as_published();
    }

    /// Starts a session with a device, from its identity key and a one-time key claimed for it.
    pub fn create_outbound(&self, identity_key: &str, one_time_key: &str) -> Result<OlmSession, JsError> {
        self.inner
            .create_outbound_session(olm::SessionConfig::version_1(), curve(identity_key)?, curve(one_time_key)?)
            .map(|inner| OlmSession { inner })
            .map_err(|e| err("BAD_KEY", e))
    }

    /// Starts a session from a pre-key message. The message must name `identity_key` as its sender, and it uses up
    /// the one-time key it was sealed to.
    pub fn create_inbound(&mut self, identity_key: &str, body: &str) -> Result<InboundResult, JsError> {
        let message = PreKeyMessage::from_base64(body).map_err(|e| err("BAD_MESSAGE", e))?;
        let out = self
            .inner
            .create_inbound_session(olm::SessionConfig::version_1(), curve(identity_key)?, &message)
            .map_err(|e| err("BAD_MESSAGE", e))?;
        let plaintext = String::from_utf8(out.plaintext).map_err(|e| err("BAD_MESSAGE", e))?;
        Ok(InboundResult { session: Some(out.session), plaintext })
    }
}

impl Default for OlmAccount {
    fn default() -> Self {
        Self::new()
    }
}

// ----- Olm: a session with one device -----

#[wasm_bindgen]
pub struct OlmSession {
    inner: Session,
}

/// A sealed Olm message: its type (0 a pre-key message, 1 a normal one) and its body in base64.
#[wasm_bindgen]
pub struct OlmSealed {
    kind: u8,
    body: String,
}

#[wasm_bindgen]
impl OlmSealed {
    #[wasm_bindgen(getter = type)]
    pub fn kind(&self) -> u8 {
        self.kind
    }

    #[wasm_bindgen(getter)]
    pub fn body(&self) -> String {
        self.body.clone()
    }
}

#[wasm_bindgen]
impl OlmSession {
    /// Reads a kept session: vodozemac's pickle, or one libolm wrote.
    pub fn from_pickle(pickle: &str, key: &str) -> Result<OlmSession, JsError> {
        if let Ok(p) = SessionPickle::from_encrypted(pickle, &pickle_key(key)) {
            return Ok(OlmSession { inner: Session::from_pickle(p) });
        }
        Session::from_libolm_pickle(pickle, key.as_bytes())
            .map(|inner| OlmSession { inner })
            .map_err(|e| err("BAD_PICKLE", e))
    }

    pub fn pickle(&self, key: &str) -> String {
        self.inner.pickle().encrypt(&pickle_key(key))
    }

    pub fn session_id(&self) -> String {
        self.inner.session_id()
    }

    /// Whether a pre-key message belongs to this session (a repeat of the message that started it).
    pub fn matches_inbound(&self, body: &str) -> bool {
        match PreKeyMessage::from_base64(body) {
            Ok(message) => message.session_keys() == self.inner.session_keys(),
            Err(_) => false,
        }
    }

    pub fn encrypt(&mut self, plaintext: &str) -> Result<OlmSealed, JsError> {
        let message = self.inner.encrypt(plaintext.as_bytes()).map_err(|e| err("BAD_STATE", e))?;
        let (kind, bytes) = message.to_parts();
        Ok(OlmSealed { kind: kind as u8, body: B64.encode(bytes) })
    }

    pub fn decrypt(&mut self, kind: u8, body: &str) -> Result<String, JsError> {
        let bytes = B64.decode(body.trim_end_matches('=')).map_err(|e| err("BAD_MESSAGE", e))?;
        let message = OlmMessage::from_parts(kind as usize, &bytes).map_err(|e| err("BAD_MESSAGE", e))?;
        let plaintext = self.inner.decrypt(&message).map_err(|e| err("BAD_MESSAGE", e))?;
        String::from_utf8(plaintext).map_err(|e| err("BAD_MESSAGE", e))
    }
}

// ----- Megolm: the session a device sends a group's messages with -----

#[wasm_bindgen]
pub struct GroupOut {
    inner: GroupSession,
}

#[wasm_bindgen]
impl GroupOut {
    #[wasm_bindgen(constructor)]
    pub fn new() -> GroupOut {
        GroupOut { inner: GroupSession::new(megolm::SessionConfig::version_1()) }
    }

    /// Reads a kept session: vodozemac's pickle, or one libolm wrote.
    pub fn from_pickle(pickle: &str, key: &str) -> Result<GroupOut, JsError> {
        if let Ok(p) = GroupSessionPickle::from_encrypted(pickle, &pickle_key(key)) {
            return Ok(GroupOut { inner: GroupSession::from_pickle(p) });
        }
        GroupSession::from_libolm_pickle(pickle, key.as_bytes())
            .map(|inner| GroupOut { inner })
            .map_err(|e| err("BAD_PICKLE", e))
    }

    pub fn pickle(&self, key: &str) -> String {
        self.inner.pickle().encrypt(&pickle_key(key))
    }

    pub fn session_id(&self) -> String {
        self.inner.session_id()
    }

    /// The session's key at the index its next message takes.
    pub fn session_key(&self) -> String {
        self.inner.session_key().to_base64()
    }

    pub fn message_index(&self) -> u32 {
        self.inner.message_index()
    }

    pub fn encrypt(&mut self, plaintext: &str) -> String {
        self.inner.encrypt(plaintext.as_bytes()).to_base64()
    }
}

impl Default for GroupOut {
    fn default() -> Self {
        Self::new()
    }
}

// ----- Megolm: a session a device reads a group's messages with -----

#[wasm_bindgen]
pub struct GroupIn {
    inner: InboundGroupSession,
}

/// An opened group message: where it sits in its session, and its text.
#[wasm_bindgen]
pub struct GroupOpened {
    message_index: u32,
    plaintext: String,
}

#[wasm_bindgen]
impl GroupOpened {
    #[wasm_bindgen(getter)]
    pub fn message_index(&self) -> u32 {
        self.message_index
    }

    #[wasm_bindgen(getter)]
    pub fn plaintext(&self) -> String {
        self.plaintext.clone()
    }
}

#[wasm_bindgen]
impl GroupIn {
    /// From a session's own key (signed by the session), as its sender shares it.
    pub fn create(session_key: &str) -> Result<GroupIn, JsError> {
        let key = SessionKey::from_base64(session_key).map_err(|e| err("BAD_KEY", e))?;
        Ok(GroupIn { inner: InboundGroupSession::new(&key, megolm::SessionConfig::version_1()) })
    }

    /// From an exported key (no signature): an answer to Ask again, or a chat backup.
    pub fn import(exported_key: &str) -> Result<GroupIn, JsError> {
        let key = ExportedSessionKey::from_base64(exported_key).map_err(|e| err("BAD_KEY", e))?;
        Ok(GroupIn { inner: InboundGroupSession::import(&key, megolm::SessionConfig::version_1()) })
    }

    /// Reads a kept session: vodozemac's pickle, or one libolm wrote.
    pub fn from_pickle(pickle: &str, key: &str) -> Result<GroupIn, JsError> {
        if let Ok(p) = InboundGroupSessionPickle::from_encrypted(pickle, &pickle_key(key)) {
            return Ok(GroupIn { inner: InboundGroupSession::from_pickle(p) });
        }
        InboundGroupSession::from_libolm_pickle(pickle, key.as_bytes())
            .map(|inner| GroupIn { inner })
            .map_err(|e| err("BAD_PICKLE", e))
    }

    pub fn pickle(&self, key: &str) -> String {
        self.inner.pickle().encrypt(&pickle_key(key))
    }

    pub fn session_id(&self) -> String {
        self.inner.session_id()
    }

    pub fn first_known_index(&self) -> u32 {
        self.inner.first_known_index()
    }

    pub fn decrypt(&mut self, body: &str) -> Result<GroupOpened, JsError> {
        let message = MegolmMessage::from_base64(body).map_err(|e| err("BAD_MESSAGE", e))?;
        match self.inner.decrypt(&message) {
            Ok(out) => Ok(GroupOpened {
                message_index: out.message_index,
                plaintext: String::from_utf8(out.plaintext).map_err(|e| err("BAD_MESSAGE", e))?,
            }),
            Err(e @ megolm::DecryptionError::UnknownMessageIndex(..)) => Err(err("UNKNOWN_MESSAGE_INDEX", e)),
            Err(e) => Err(err("BAD_MESSAGE", e)),
        }
    }

    /// The session's key from `index` on, without what came before it.
    pub fn export_session(&mut self, index: u32) -> Result<String, JsError> {
        self.inner.export_at(index).map(|k| k.to_base64()).ok_or_else(|| err("UNKNOWN_MESSAGE_INDEX", index))
    }
}

// ----- ML-KEM-1024 -----

/// A fresh ML-KEM-1024 key pair: the public (encapsulation) key and the secret's 64-byte seed, both base64.
#[wasm_bindgen]
pub struct KemKeyPair {
    public: String,
    secret: String,
}

#[wasm_bindgen]
impl KemKeyPair {
    #[wasm_bindgen(getter)]
    pub fn public(&self) -> String {
        self.public.clone()
    }

    #[wasm_bindgen(getter)]
    pub fn secret(&self) -> String {
        self.secret.clone()
    }
}

/// What encapsulating to a public key gives: the ciphertext to send, and the 32-byte secret both sides now share.
#[wasm_bindgen]
pub struct KemSealed {
    ciphertext: String,
    shared: String,
}

#[wasm_bindgen]
impl KemSealed {
    #[wasm_bindgen(getter)]
    pub fn ciphertext(&self) -> String {
        self.ciphertext.clone()
    }

    #[wasm_bindgen(getter)]
    pub fn shared(&self) -> String {
        self.shared.clone()
    }
}

type Dk = ml_kem::DecapsulationKey<MlKem1024>;
type Ek = ml_kem::EncapsulationKey<MlKem1024>;

#[wasm_bindgen]
pub fn kem_generate() -> Result<KemKeyPair, JsError> {
    let (dk, ek) = MlKem1024::generate_keypair();
    let mut seed = dk.to_seed().ok_or_else(|| err("BAD_STATE", "no seed"))?;
    let out = KemKeyPair { public: B64.encode(ek.to_bytes()), secret: B64.encode(seed) };
    seed.zeroize();
    Ok(out)
}

#[wasm_bindgen]
pub fn kem_encapsulate(public: &str) -> Result<KemSealed, JsError> {
    let bytes = B64.decode(public).map_err(|e| err("BAD_KEY", e))?;
    let key = ml_kem::Key::<Ek>::try_from(bytes.as_slice()).map_err(|_| err("BAD_KEY", "length"))?;
    let ek = Ek::new(&key).map_err(|_| err("BAD_KEY", "encapsulation key"))?;
    let (ct, mut shared) = ek.encapsulate();
    let out = KemSealed { ciphertext: B64.encode(ct), shared: B64.encode(shared) };
    shared.zeroize();
    Ok(out)
}

#[wasm_bindgen]
pub fn kem_decapsulate(secret: &str, ciphertext: &str) -> Result<String, JsError> {
    let mut seed_bytes = B64.decode(secret).map_err(|e| err("BAD_KEY", e))?;
    let seed = ml_kem::Seed::try_from(seed_bytes.as_slice()).map_err(|_| err("BAD_KEY", "length"))?;
    seed_bytes.zeroize();
    let dk = Dk::from_seed(seed);
    let ct_bytes = B64.decode(ciphertext).map_err(|e| err("BAD_MESSAGE", e))?;
    let ct = ml_kem::Ciphertext::<MlKem1024>::try_from(ct_bytes.as_slice()).map_err(|_| err("BAD_MESSAGE", "length"))?;
    let mut shared = dk.decapsulate(&ct);
    let out = B64.encode(shared);
    shared.zeroize();
    Ok(out)
}
