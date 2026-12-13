//! Base64 as the web app writes it. Olm, Megolm and the pq1 layer use standard base64 without padding; media keys and reaction
//! keys use standard base64 with padding (btoa); ids use base64url without padding. Reading is tolerant of padding either way,
//! as the browser's atob is.

use base64::engine::general_purpose::{GeneralPurpose, GeneralPurposeConfig, STANDARD, STANDARD_NO_PAD, URL_SAFE_NO_PAD};
use base64::engine::DecodePaddingMode;
use base64::Engine;

const LENIENT: GeneralPurpose = GeneralPurpose::new(&base64::alphabet::STANDARD, GeneralPurposeConfig::new().with_encode_padding(false).with_decode_padding_mode(DecodePaddingMode::Indifferent).with_decode_allow_trailing_bits(true));
const LENIENT_URL: GeneralPurpose = GeneralPurpose::new(&base64::alphabet::URL_SAFE, GeneralPurposeConfig::new().with_encode_padding(false).with_decode_padding_mode(DecodePaddingMode::Indifferent).with_decode_allow_trailing_bits(true));

/// Standard alphabet, no padding (the pq1 layer, Olm bodies).
pub fn nopad(bytes: &[u8]) -> String {
    STANDARD_NO_PAD.encode(bytes)
}

/// Standard alphabet with padding (btoa: media keys, reaction keys).
pub fn padded(bytes: &[u8]) -> String {
    STANDARD.encode(bytes)
}

/// base64url without padding (ids, secret.ts).
pub fn url(bytes: &[u8]) -> String {
    URL_SAFE_NO_PAD.encode(bytes)
}

/// Standard alphabet, padding optional.
pub fn decode(text: &str) -> Option<Vec<u8>> {
    LENIENT.decode(text.trim()).ok()
}

/// Either alphabet (secret.ts reads base64url and standard alike), padding optional.
pub fn decode_any(text: &str) -> Option<Vec<u8>> {
    let t = text.trim();
    if t.contains('-') || t.contains('_') {
        LENIENT_URL.decode(t).ok()
    } else {
        LENIENT.decode(t).ok()
    }
}

/// A random id as the web app makes one: `bytes` random bytes, base64url without padding.
pub fn random_id(bytes: usize) -> String {
    url(&crate::util::random_bytes(bytes))
}
