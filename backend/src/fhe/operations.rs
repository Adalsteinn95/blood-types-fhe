/// FHE operations over blood type bits.
///
/// All functions in this module operate on encrypted data (FheBool).
/// The server never learns the plaintext values — it only manipulates
/// ciphertexts using the Boolean circuit:
///
///   compatible = (!donorA | recipientA) & (!donorB | recipientB) & (!donorRh | recipientRh)
///
/// This translates to standard FHE gate operations (NOT, OR, AND) which
/// TFHE-rs evaluates directly over ciphertexts without decryption.
use tfhe::prelude::*;
use tfhe::{ClientKey, FheBool, ServerKey};

use crate::errors::AppError;

/// Encrypt three plaintext bits representing one blood type.
///
/// In a real system this would run entirely client-side (browser/device).
/// Here it runs server-side as an educational convenience — the ClientKey
/// is passed in from the frontend and is never stored by this service.
pub fn encrypt_blood_type_bits(
    a: bool,
    b: bool,
    rh: bool,
    client_key: &ClientKey,
) -> Result<(FheBool, FheBool, FheBool), AppError> {
    let ct_a  = FheBool::encrypt(a,   client_key);
    let ct_b  = FheBool::encrypt(b,   client_key);
    let ct_rh = FheBool::encrypt(rh,  client_key);
    Ok((ct_a, ct_b, ct_rh))
}

/// Compute blood type compatibility entirely over ciphertexts.
///
/// The ServerKey (evaluation key) enables homomorphic gate operations.
/// It is set via `tfhe::set_server_key` which stores it in thread-local
/// storage — this is why this function must run in `spawn_blocking`.
///
/// Gate sequence (6 FHE gate evaluations):
///   1. NOT(donor_a)    → not_a
///   2. NOT(donor_b)    → not_b
///   3. NOT(donor_rh)   → not_rh
///   4. not_a | recip_a → term1
///   5. not_b | recip_b → term2
///   6. not_rh | recip_rh → term3
///   7. term1 & term2   → partial
///   8. partial & term3 → compatible
///
/// The result is a single encrypted boolean — 0 = not compatible, 1 = compatible.
/// The server learns nothing about the plaintext values.
pub fn compute_compatibility_fhe(
    donor_a:  FheBool,
    donor_b:  FheBool,
    donor_rh: FheBool,
    recip_a:  FheBool,
    recip_b:  FheBool,
    recip_rh: FheBool,
    server_key: ServerKey,
) -> Result<FheBool, AppError> {
    // Install the server (evaluation) key into thread-local storage.
    // This key was generated alongside the client key and allows gate
    // evaluation without revealing plaintext.
    tfhe::set_server_key(server_key);

    // Boolean implication: !donor_x || recip_x
    // "If the donor has antigen X, the recipient must also have it."
    let not_donor_a  = !donor_a;
    let not_donor_b  = !donor_b;
    let not_donor_rh = !donor_rh;

    let term1 = not_donor_a  | recip_a;
    let term2 = not_donor_b  | recip_b;
    let term3 = not_donor_rh | recip_rh;

    // All three antigen conditions must hold simultaneously.
    let compatible = term1 & term2 & term3;

    Ok(compatible)
}

/// Decrypt a single FheBool ciphertext.
///
/// Like encryption, decryption requires the ClientKey and should ideally
/// happen on the client device. It runs server-side here as a demo convenience.
pub fn decrypt_bool(ct: &FheBool, client_key: &ClientKey) -> bool {
    ct.decrypt(client_key)
}

/// Serialize a FheBool ciphertext to raw bytes using bincode.
///
/// TFHE-rs types implement serde::Serialize/Deserialize, so bincode
/// (a compact binary format) works directly. The bytes are then
/// base64-encoded before being sent over the JSON API.
pub fn serialize_fhebool(ct: &FheBool) -> Result<Vec<u8>, AppError> {
    bincode::serialize(ct).map_err(AppError::Bincode)
}

/// Deserialize a FheBool from raw bytes.
pub fn deserialize_fhebool(bytes: &[u8]) -> Result<FheBool, AppError> {
    bincode::deserialize(bytes).map_err(AppError::Bincode)
}

/// Serialize a ClientKey to raw bytes.
pub fn serialize_client_key(ck: &ClientKey) -> Result<Vec<u8>, AppError> {
    bincode::serialize(ck).map_err(AppError::Bincode)
}

/// Deserialize a ClientKey from raw bytes.
pub fn deserialize_client_key(bytes: &[u8]) -> Result<ClientKey, AppError> {
    bincode::deserialize(bytes).map_err(AppError::Bincode)
}

/// Serialize a ServerKey to raw bytes.
///
/// ServerKeys are large (tens to hundreds of MB for production parameters).
/// In this demo we store them server-side indexed by session_id rather than
/// sending them over the wire on every request.
pub fn serialize_server_key(sk: &ServerKey) -> Result<Vec<u8>, AppError> {
    bincode::serialize(sk).map_err(AppError::Bincode)
}

/// Deserialize a ServerKey from raw bytes.
pub fn deserialize_server_key(bytes: &[u8]) -> Result<ServerKey, AppError> {
    bincode::deserialize(bytes).map_err(AppError::Bincode)
}
