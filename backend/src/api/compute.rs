/// POST /api/compute/compatibility
///
/// Evaluates blood type compatibility entirely over encrypted data.
///
/// The server:
///   1. Receives six FheBool ciphertexts (three donor bits, three recipient bits).
///   2. Loads the ServerKey (evaluation key) for the session.
///   3. Applies the Boolean circuit: compatible = (!dA|rA) & (!dB|rB) & (!dRh|rRh)
///   4. Returns one FheBool ciphertext — the encrypted result.
///
/// At no point does the server decrypt any value or learn any plaintext information.
/// This is the core FHE guarantee: computation over encrypted data.
use axum::{extract::State, Json};
use base64::{engine::general_purpose::STANDARD as B64, Engine};

use crate::{
    dto::{ComputeRequest, ComputeResponse},
    errors::AppError,
    fhe::operations::{
        compute_compatibility_fhe, deserialize_fhebool, deserialize_server_key,
        serialize_fhebool,
    },
    AppState,
};

pub async fn compute_compatibility(
    State(state): State<AppState>,
    Json(req): Json<ComputeRequest>,
) -> Result<Json<ComputeResponse>, AppError> {
    // Retrieve the serialized ServerKey for this session.
    let server_key_bytes = {
        let store = state.key_store.read().await;
        store
            .get(&req.session_id)
            .cloned()
            .ok_or(AppError::SessionNotFound)?
    };

    // Decode all six ciphertext blobs from base64.
    let donor_a_bytes  = B64.decode(&req.donor.bit_a)?;
    let donor_b_bytes  = B64.decode(&req.donor.bit_b)?;
    let donor_rh_bytes = B64.decode(&req.donor.bit_rh)?;
    let recip_a_bytes  = B64.decode(&req.recipient.bit_a)?;
    let recip_b_bytes  = B64.decode(&req.recipient.bit_b)?;
    let recip_rh_bytes = B64.decode(&req.recipient.bit_rh)?;

    tracing::info!(session_id = %req.session_id, "Starting FHE compatibility computation.");

    // FHE gate evaluation is CPU-intensive and requires the thread-local server key.
    // spawn_blocking ensures we don't block the async runtime.
    let result_bytes = tokio::task::spawn_blocking(move || -> Result<_, AppError> {
        // Deserialize the ServerKey. This is O(key_size) but unavoidable
        // since set_server_key takes ownership of the key.
        let server_key = deserialize_server_key(&server_key_bytes)?;

        // Deserialize the six FheBool ciphertexts.
        let donor_a  = deserialize_fhebool(&donor_a_bytes)?;
        let donor_b  = deserialize_fhebool(&donor_b_bytes)?;
        let donor_rh = deserialize_fhebool(&donor_rh_bytes)?;
        let recip_a  = deserialize_fhebool(&recip_a_bytes)?;
        let recip_b  = deserialize_fhebool(&recip_b_bytes)?;
        let recip_rh = deserialize_fhebool(&recip_rh_bytes)?;

        // Run the homomorphic compatibility check.
        // The server evaluates: (!dA|rA) & (!dB|rB) & (!dRh|rRh)
        // entirely over ciphertexts.
        let result = compute_compatibility_fhe(
            donor_a, donor_b, donor_rh,
            recip_a, recip_b, recip_rh,
            server_key,
        )?;

        serialize_fhebool(&result)
    })
    .await??;

    tracing::info!(session_id = %req.session_id, "FHE computation complete.");

    Ok(Json(ComputeResponse {
        result_ct: B64.encode(&result_bytes),
    }))
}
