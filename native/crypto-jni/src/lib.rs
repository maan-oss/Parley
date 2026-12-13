//! Parley's Android binding to vodozemac (Olm and Megolm) and ML-KEM-1024, over JNI.
//!
//! The same thin shapes as the web binding (crypto/src/lib.rs): the same pickle key derivation, the same base64 (no padding),
//! the same JSON for keys, so a device on either side speaks the same protocol. The Kotlin side is
//! native/android/core/src/main/kotlin/app/parley/crypto/Native.kt. Objects live on the Rust heap and Kotlin holds them by a
//! handle (a pointer as a long), freeing each one once. Errors are thrown as app.parley.crypto.CryptoException, whose message
//! starts with a short code (BAD_PICKLE, BAD_KEY, BAD_MESSAGE, BAD_SIGNATURE, UNKNOWN_MESSAGE_INDEX, BAD_STATE).

use base64::{engine::general_purpose::STANDARD_NO_PAD as B64, Engine};
use jni::objects::{JClass, JString};
use jni::sys::{jboolean, jint, jlong, jstring, JNI_FALSE, JNI_TRUE};
use jni::JNIEnv;
use ml_kem::{
    kem::{Decapsulate, Encapsulate, Kem, KeyExport},
    MlKem1024,
};
use sha2::{Digest, Sha256};
use vodozemac::{
    megolm::{self, ExportedSessionKey, GroupSession, GroupSessionPickle, InboundGroupSession, InboundGroupSessionPickle, MegolmMessage, SessionKey},
    olm::{self, Account, AccountPickle, OlmMessage, PreKeyMessage, Session, SessionPickle},
    Curve25519PublicKey, Ed25519PublicKey, Ed25519Signature,
};
use zeroize::Zeroize;

const EXCEPTION: &str = "app/parley/crypto/CryptoException";

struct Fail(String);

fn fail(code: &str, detail: impl core::fmt::Display) -> Fail {
    Fail(format!("{code}: {detail}"))
}

type R<T> = Result<T, Fail>;

fn pickle_key(key: &str) -> [u8; 32] {
    let mut hasher = Sha256::new();
    hasher.update(b"parley pickle v1\n");
    hasher.update(key.as_bytes());
    hasher.finalize().into()
}

fn curve(key: &str) -> R<Curve25519PublicKey> {
    Curve25519PublicKey::from_base64(key).map_err(|e| fail("BAD_KEY", e))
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

// ----- JNI plumbing -----

fn text(env: &mut JNIEnv, s: &JString) -> R<String> {
    env.get_string(s).map(|v| v.into()).map_err(|e| fail("BAD_INPUT", e))
}

fn throw(env: &mut JNIEnv, f: Fail) {
    let _ = env.throw_new(EXCEPTION, f.0);
}

fn out_string(env: &mut JNIEnv, r: R<String>) -> jstring {
    match r {
        Ok(s) => match env.new_string(s) {
            Ok(j) => j.into_raw(),
            Err(e) => {
                throw(env, fail("BAD_STATE", e));
                std::ptr::null_mut()
            }
        },
        Err(f) => {
            throw(env, f);
            std::ptr::null_mut()
        }
    }
}

fn out_long(env: &mut JNIEnv, r: R<jlong>) -> jlong {
    match r {
        Ok(v) => v,
        Err(f) => {
            throw(env, f);
            0
        }
    }
}

fn out_unit(env: &mut JNIEnv, r: R<()>) {
    if let Err(f) = r {
        throw(env, f);
    }
}

fn boxed<T>(value: T) -> jlong {
    Box::into_raw(Box::new(value)) as jlong
}

/// The object behind a handle. Kotlin never passes a handle it has freed (each wrapper clears its own on close).
fn get<'a, T>(handle: jlong) -> R<&'a mut T> {
    if handle == 0 {
        return Err(fail("BAD_STATE", "closed"));
    }
    Ok(unsafe { &mut *(handle as *mut T) })
}

fn free<T>(handle: jlong) {
    if handle != 0 {
        drop(unsafe { Box::from_raw(handle as *mut T) });
    }
}

// ----- Ed25519 -----

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_ed25519Verify(mut env: JNIEnv, _: JClass, key: JString, message: JString, signature: JString) -> jboolean {
    let r = (|| -> R<bool> {
        let key = Ed25519PublicKey::from_base64(&text(&mut env, &key)?).map_err(|e| fail("BAD_KEY", e))?;
        let signature = match Ed25519Signature::from_base64(&text(&mut env, &signature)?) {
            Ok(s) => s,
            Err(_) => return Ok(false),
        };
        Ok(key.verify(text(&mut env, &message)?.as_bytes(), &signature).is_ok())
    })();
    match r {
        Ok(true) => JNI_TRUE,
        Ok(false) => JNI_FALSE,
        Err(_) => JNI_FALSE,
    }
}

// ----- Olm: a device's account -----

struct Inbound {
    session: Option<Session>,
    plaintext: String,
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountNew(_: JNIEnv, _: JClass) -> jlong {
    boxed(Account::new())
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountFromPickle(mut env: JNIEnv, _: JClass, pickle: JString, key: JString) -> jlong {
    let r = (|| -> R<jlong> {
        let pickle = text(&mut env, &pickle)?;
        let key = text(&mut env, &key)?;
        if let Ok(p) = AccountPickle::from_encrypted(&pickle, &pickle_key(&key)) {
            return Ok(boxed(Account::from_pickle(p)));
        }
        Account::from_libolm_pickle(&pickle, key.as_bytes()).map(boxed).map_err(|e| fail("BAD_PICKLE", e))
    })();
    out_long(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountPickle(mut env: JNIEnv, _: JClass, h: jlong, key: JString) -> jstring {
    let r = (|| -> R<String> {
        let key = text(&mut env, &key)?;
        Ok(get::<Account>(h)?.pickle().encrypt(&pickle_key(&key)))
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountIdentityKeys(mut env: JNIEnv, _: JClass, h: jlong) -> jstring {
    let r = (|| -> R<String> {
        let keys = get::<Account>(h)?.identity_keys();
        Ok(format!("{{\"curve25519\":{},\"ed25519\":{}}}", json_string(&keys.curve25519.to_base64()), json_string(&keys.ed25519.to_base64())))
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountSign(mut env: JNIEnv, _: JClass, h: jlong, message: JString) -> jstring {
    let r = (|| -> R<String> {
        let message = text(&mut env, &message)?;
        Ok(get::<Account>(h)?.sign(message.as_bytes()).to_base64())
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountGenerateOneTimeKeys(mut env: JNIEnv, _: JClass, h: jlong, count: jint) {
    let r = get::<Account>(h).map(|a| {
        a.generate_one_time_keys(count.max(0) as usize);
    });
    out_unit(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountOneTimeKeys(mut env: JNIEnv, _: JClass, h: jlong) -> jstring {
    let r = get::<Account>(h).map(|a| {
        let parts: Vec<String> = a.one_time_keys().into_iter().map(|(id, key)| format!("{}:{}", json_string(&id.to_base64()), json_string(&key.to_base64()))).collect();
        format!("{{{}}}", parts.join(","))
    });
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountGenerateFallbackKey(mut env: JNIEnv, _: JClass, h: jlong) {
    let r = get::<Account>(h).map(|a| {
        a.generate_fallback_key();
    });
    out_unit(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountFallbackKey(mut env: JNIEnv, _: JClass, h: jlong) -> jstring {
    let r = get::<Account>(h).map(|a| {
        let parts: Vec<String> = a.fallback_key().into_iter().map(|(id, key)| format!("{}:{}", json_string(&id.to_base64()), json_string(&key.to_base64()))).collect();
        format!("{{{}}}", parts.join(","))
    });
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountMarkKeysAsPublished(mut env: JNIEnv, _: JClass, h: jlong) {
    let r = get::<Account>(h).map(|a| a.mark_keys_as_published());
    out_unit(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountCreateOutbound(mut env: JNIEnv, _: JClass, h: jlong, identity_key: JString, one_time_key: JString) -> jlong {
    let r = (|| -> R<jlong> {
        let ik = curve(&text(&mut env, &identity_key)?)?;
        let otk = curve(&text(&mut env, &one_time_key)?)?;
        let account = get::<Account>(h)?;
        account.create_outbound_session(olm::SessionConfig::version_1(), ik, otk).map(boxed).map_err(|e| fail("BAD_KEY", e))
    })();
    out_long(&mut env, r)
}

/// Starts a session from a pre-key message. Gives an Inbound handle: its plaintext, and its session to take once.
#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountCreateInbound(mut env: JNIEnv, _: JClass, h: jlong, identity_key: JString, body: JString) -> jlong {
    let r = (|| -> R<jlong> {
        let ik = curve(&text(&mut env, &identity_key)?)?;
        let message = PreKeyMessage::from_base64(&text(&mut env, &body)?).map_err(|e| fail("BAD_MESSAGE", e))?;
        let account = get::<Account>(h)?;
        let out = account.create_inbound_session(olm::SessionConfig::version_1(), ik, &message).map_err(|e| fail("BAD_MESSAGE", e))?;
        let plaintext = String::from_utf8(out.plaintext).map_err(|e| fail("BAD_MESSAGE", e))?;
        Ok(boxed(Inbound { session: Some(out.session), plaintext }))
    })();
    out_long(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_accountFree(_: JNIEnv, _: JClass, h: jlong) {
    free::<Account>(h)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_inboundPlaintext(mut env: JNIEnv, _: JClass, h: jlong) -> jstring {
    let r = get::<Inbound>(h).map(|i| i.plaintext.clone());
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_inboundTakeSession(mut env: JNIEnv, _: JClass, h: jlong) -> jlong {
    let r = get::<Inbound>(h).and_then(|i| i.session.take().map(boxed).ok_or_else(|| fail("BAD_STATE", "session already taken")));
    out_long(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_inboundFree(_: JNIEnv, _: JClass, h: jlong) {
    if h != 0 {
        let mut b = unsafe { Box::from_raw(h as *mut Inbound) };
        b.plaintext.zeroize();
    }
}

// ----- Olm: a session with one device -----

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_sessionFromPickle(mut env: JNIEnv, _: JClass, pickle: JString, key: JString) -> jlong {
    let r = (|| -> R<jlong> {
        let pickle = text(&mut env, &pickle)?;
        let key = text(&mut env, &key)?;
        if let Ok(p) = SessionPickle::from_encrypted(&pickle, &pickle_key(&key)) {
            return Ok(boxed(Session::from_pickle(p)));
        }
        Session::from_libolm_pickle(&pickle, key.as_bytes()).map(boxed).map_err(|e| fail("BAD_PICKLE", e))
    })();
    out_long(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_sessionPickle(mut env: JNIEnv, _: JClass, h: jlong, key: JString) -> jstring {
    let r = (|| -> R<String> {
        let key = text(&mut env, &key)?;
        Ok(get::<Session>(h)?.pickle().encrypt(&pickle_key(&key)))
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_sessionId(mut env: JNIEnv, _: JClass, h: jlong) -> jstring {
    let r = get::<Session>(h).map(|s| s.session_id());
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_sessionMatchesInbound(mut env: JNIEnv, _: JClass, h: jlong, body: JString) -> jboolean {
    let r = (|| -> R<bool> {
        let body = text(&mut env, &body)?;
        let s = get::<Session>(h)?;
        Ok(match PreKeyMessage::from_base64(&body) {
            Ok(m) => m.session_keys() == s.session_keys(),
            Err(_) => false,
        })
    })();
    if matches!(r, Ok(true)) {
        JNI_TRUE
    } else {
        JNI_FALSE
    }
}

/// "<type>:<body>": the message's type (0 pre-key, 1 normal) and its body in base64.
#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_sessionEncrypt(mut env: JNIEnv, _: JClass, h: jlong, plaintext: JString) -> jstring {
    let r = (|| -> R<String> {
        let plaintext = text(&mut env, &plaintext)?;
        let message = get::<Session>(h)?.encrypt(plaintext.as_bytes()).map_err(|e| fail("BAD_STATE", e))?;
        let (kind, bytes) = message.to_parts();
        Ok(format!("{}:{}", kind, B64.encode(bytes)))
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_sessionDecrypt(mut env: JNIEnv, _: JClass, h: jlong, kind: jint, body: JString) -> jstring {
    let r = (|| -> R<String> {
        let body = text(&mut env, &body)?;
        let bytes = B64.decode(body.trim_end_matches('=')).map_err(|e| fail("BAD_MESSAGE", e))?;
        let message = OlmMessage::from_parts(kind.max(0) as usize, &bytes).map_err(|e| fail("BAD_MESSAGE", e))?;
        let plaintext = get::<Session>(h)?.decrypt(&message).map_err(|e| fail("BAD_MESSAGE", e))?;
        String::from_utf8(plaintext).map_err(|e| fail("BAD_MESSAGE", e))
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_sessionFree(_: JNIEnv, _: JClass, h: jlong) {
    free::<Session>(h)
}

// ----- Megolm: the session a device sends a group's messages with -----

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupOutNew(_: JNIEnv, _: JClass) -> jlong {
    boxed(GroupSession::new(megolm::SessionConfig::version_1()))
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupOutFromPickle(mut env: JNIEnv, _: JClass, pickle: JString, key: JString) -> jlong {
    let r = (|| -> R<jlong> {
        let pickle = text(&mut env, &pickle)?;
        let key = text(&mut env, &key)?;
        if let Ok(p) = GroupSessionPickle::from_encrypted(&pickle, &pickle_key(&key)) {
            return Ok(boxed(GroupSession::from_pickle(p)));
        }
        GroupSession::from_libolm_pickle(&pickle, key.as_bytes()).map(boxed).map_err(|e| fail("BAD_PICKLE", e))
    })();
    out_long(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupOutPickle(mut env: JNIEnv, _: JClass, h: jlong, key: JString) -> jstring {
    let r = (|| -> R<String> {
        let key = text(&mut env, &key)?;
        Ok(get::<GroupSession>(h)?.pickle().encrypt(&pickle_key(&key)))
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupOutSessionId(mut env: JNIEnv, _: JClass, h: jlong) -> jstring {
    let r = get::<GroupSession>(h).map(|s| s.session_id());
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupOutSessionKey(mut env: JNIEnv, _: JClass, h: jlong) -> jstring {
    let r = get::<GroupSession>(h).map(|s| s.session_key().to_base64());
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupOutMessageIndex(mut env: JNIEnv, _: JClass, h: jlong) -> jint {
    match get::<GroupSession>(h) {
        Ok(s) => s.message_index() as jint,
        Err(f) => {
            throw(&mut env, f);
            0
        }
    }
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupOutEncrypt(mut env: JNIEnv, _: JClass, h: jlong, plaintext: JString) -> jstring {
    let r = (|| -> R<String> {
        let plaintext = text(&mut env, &plaintext)?;
        Ok(get::<GroupSession>(h)?.encrypt(plaintext.as_bytes()).to_base64())
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupOutFree(_: JNIEnv, _: JClass, h: jlong) {
    free::<GroupSession>(h)
}

// ----- Megolm: a session a device reads a group's messages with -----

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupInCreate(mut env: JNIEnv, _: JClass, session_key: JString) -> jlong {
    let r = (|| -> R<jlong> {
        let key = SessionKey::from_base64(&text(&mut env, &session_key)?).map_err(|e| fail("BAD_KEY", e))?;
        Ok(boxed(InboundGroupSession::new(&key, megolm::SessionConfig::version_1())))
    })();
    out_long(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupInImport(mut env: JNIEnv, _: JClass, exported: JString) -> jlong {
    let r = (|| -> R<jlong> {
        let key = ExportedSessionKey::from_base64(&text(&mut env, &exported)?).map_err(|e| fail("BAD_KEY", e))?;
        Ok(boxed(InboundGroupSession::import(&key, megolm::SessionConfig::version_1())))
    })();
    out_long(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupInFromPickle(mut env: JNIEnv, _: JClass, pickle: JString, key: JString) -> jlong {
    let r = (|| -> R<jlong> {
        let pickle = text(&mut env, &pickle)?;
        let key = text(&mut env, &key)?;
        if let Ok(p) = InboundGroupSessionPickle::from_encrypted(&pickle, &pickle_key(&key)) {
            return Ok(boxed(InboundGroupSession::from_pickle(p)));
        }
        InboundGroupSession::from_libolm_pickle(&pickle, key.as_bytes()).map(boxed).map_err(|e| fail("BAD_PICKLE", e))
    })();
    out_long(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupInPickle(mut env: JNIEnv, _: JClass, h: jlong, key: JString) -> jstring {
    let r = (|| -> R<String> {
        let key = text(&mut env, &key)?;
        Ok(get::<InboundGroupSession>(h)?.pickle().encrypt(&pickle_key(&key)))
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupInSessionId(mut env: JNIEnv, _: JClass, h: jlong) -> jstring {
    let r = get::<InboundGroupSession>(h).map(|s| s.session_id());
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupInFirstKnownIndex(mut env: JNIEnv, _: JClass, h: jlong) -> jint {
    match get::<InboundGroupSession>(h) {
        Ok(s) => s.first_known_index() as jint,
        Err(f) => {
            throw(&mut env, f);
            0
        }
    }
}

/// "<message index>:<plaintext>"
#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupInDecrypt(mut env: JNIEnv, _: JClass, h: jlong, body: JString) -> jstring {
    let r = (|| -> R<String> {
        let body = text(&mut env, &body)?;
        let message = MegolmMessage::from_base64(&body).map_err(|e| fail("BAD_MESSAGE", e))?;
        match get::<InboundGroupSession>(h)?.decrypt(&message) {
            Ok(out) => Ok(format!("{}:{}", out.message_index, String::from_utf8(out.plaintext).map_err(|e| fail("BAD_MESSAGE", e))?)),
            Err(e @ megolm::DecryptionError::UnknownMessageIndex(..)) => Err(fail("UNKNOWN_MESSAGE_INDEX", e)),
            Err(e) => Err(fail("BAD_MESSAGE", e)),
        }
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupInExport(mut env: JNIEnv, _: JClass, h: jlong, index: jint) -> jstring {
    let r = get::<InboundGroupSession>(h).and_then(|s| s.export_at(index.max(0) as u32).map(|k| k.to_base64()).ok_or_else(|| fail("UNKNOWN_MESSAGE_INDEX", index)));
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_groupInFree(_: JNIEnv, _: JClass, h: jlong) {
    free::<InboundGroupSession>(h)
}

// ----- ML-KEM-1024 -----

type Dk = ml_kem::DecapsulationKey<MlKem1024>;
type Ek = ml_kem::EncapsulationKey<MlKem1024>;

/// "<public>\n<secret seed>", both base64.
#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_kemGenerate(mut env: JNIEnv, _: JClass) -> jstring {
    let r = (|| -> R<String> {
        let (dk, ek) = MlKem1024::generate_keypair();
        let mut seed = dk.to_seed().ok_or_else(|| fail("BAD_STATE", "no seed"))?;
        let out = format!("{}\n{}", B64.encode(ek.to_bytes()), B64.encode(seed));
        seed.zeroize();
        Ok(out)
    })();
    out_string(&mut env, r)
}

/// "<ciphertext>\n<shared secret>", both base64.
#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_kemEncapsulate(mut env: JNIEnv, _: JClass, public: JString) -> jstring {
    let r = (|| -> R<String> {
        let bytes = B64.decode(text(&mut env, &public)?).map_err(|e| fail("BAD_KEY", e))?;
        let key = ml_kem::Key::<Ek>::try_from(bytes.as_slice()).map_err(|_| fail("BAD_KEY", "length"))?;
        let ek = Ek::new(&key).map_err(|_| fail("BAD_KEY", "encapsulation key"))?;
        let (ct, mut shared) = ek.encapsulate();
        let out = format!("{}\n{}", B64.encode(ct), B64.encode(shared));
        shared.zeroize();
        Ok(out)
    })();
    out_string(&mut env, r)
}

#[no_mangle]
pub extern "system" fn Java_app_parley_crypto_Native_kemDecapsulate(mut env: JNIEnv, _: JClass, secret: JString, ciphertext: JString) -> jstring {
    let r = (|| -> R<String> {
        let mut seed_bytes = B64.decode(text(&mut env, &secret)?).map_err(|e| fail("BAD_KEY", e))?;
        let seed = ml_kem::Seed::try_from(seed_bytes.as_slice()).map_err(|_| fail("BAD_KEY", "length"))?;
        seed_bytes.zeroize();
        let dk = Dk::from_seed(seed);
        let ct_bytes = B64.decode(text(&mut env, &ciphertext)?).map_err(|e| fail("BAD_MESSAGE", e))?;
        let ct = ml_kem::Ciphertext::<MlKem1024>::try_from(ct_bytes.as_slice()).map_err(|_| fail("BAD_MESSAGE", "length"))?;
        let mut shared = dk.decapsulate(&ct);
        let out = B64.encode(shared);
        shared.zeroize();
        Ok(out)
    })();
    out_string(&mut env, r)
}
