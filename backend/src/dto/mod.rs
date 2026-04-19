/// Data Transfer Objects for all API endpoints.
///
/// Ciphertexts are transported as base64-encoded strings over JSON.
/// The underlying binary representation is produced by bincode-serializing
/// TFHE-rs types which implement serde::Serialize/Deserialize.
use serde::{Deserialize, Serialize};

// ── /api/keys/generate ──────────────────────────────────────────────────────

#[derive(Debug, Deserialize)]
pub struct GenerateKeysRequest;

#[derive(Debug, Serialize)]
pub struct GenerateKeysResponse {
    /// Base64-encoded bincode-serialized ClientKey.
    /// In a real system this would be generated in the browser and never leave the device.
    /// Here it's returned to the frontend which holds it in React state.
    pub client_key: String,

    /// Opaque identifier for the ServerKey stored server-side.
    /// The ServerKey is the public evaluation key — safe to share, but large (~10–200 MB).
    /// We store it server-side and reference it by session_id to avoid wire overhead.
    pub session_id: String,
}

// ── /api/encrypt ─────────────────────────────────────────────────────────────

#[derive(Debug, Deserialize)]
pub struct EncryptRequest {
    /// One of: "O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"
    pub blood_type: String,

    /// Base64-encoded ClientKey (held by the frontend, not stored server-side).
    pub client_key: String,
}

#[derive(Debug, Serialize)]
pub struct EncryptResponse {
    /// Three independent FheBool ciphertexts, one per bit.
    /// Each is base64(bincode(FheBool)).
    pub bit_a:  String,
    pub bit_b:  String,
    pub bit_rh: String,

    /// Plaintext bits for the educational UI (never sent to the compute endpoint).
    pub plaintext_a:  bool,
    pub plaintext_b:  bool,
    pub plaintext_rh: bool,
}

// ── /api/compute ─────────────────────────────────────────────────────────────

#[derive(Debug, Deserialize)]
pub struct BloodTypeCiphertexts {
    pub bit_a:  String,
    pub bit_b:  String,
    pub bit_rh: String,
}

#[derive(Debug, Deserialize)]
pub struct ComputeRequest {
    pub donor:      BloodTypeCiphertexts,
    pub recipient:  BloodTypeCiphertexts,

    /// References the ServerKey stored by /api/keys/generate.
    pub session_id: String,
}

#[derive(Debug, Serialize)]
pub struct ComputeResponse {
    /// Base64(bincode(FheBool)) — the encrypted compatibility result.
    /// The server computed this without ever learning donor or recipient types.
    pub result_ct: String,
}

// ── /api/decrypt ─────────────────────────────────────────────────────────────

#[derive(Debug, Deserialize)]
pub struct DecryptRequest {
    /// Base64-encoded FheBool ciphertext to decrypt.
    pub ciphertext: String,

    /// Base64-encoded ClientKey (held by the frontend, not stored server-side).
    pub client_key: String,
}

#[derive(Debug, Serialize)]
pub struct DecryptResponse {
    /// The decrypted boolean: true = compatible, false = not compatible.
    pub value: bool,
}

// ── /health ──────────────────────────────────────────────────────────────────

#[derive(Debug, Serialize)]
pub struct HealthResponse {
    pub status: &'static str,
    pub version: &'static str,
}
