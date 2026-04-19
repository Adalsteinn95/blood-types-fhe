/// POST /api/decrypt
///
/// Decrypts a FheBool ciphertext using the ClientKey.
///
/// Educational note: In a real FHE deployment, this step would happen
/// exclusively on the client device using the secret key. The encrypted
/// result travels back from the server, and only the key-holder can
/// learn the plaintext. Here we simulate this with a server-side call
/// for demo convenience — the ClientKey is used transiently, never stored.
use axum::Json;
use base64::{engine::general_purpose::STANDARD as B64, Engine};

use crate::{
    dto::{DecryptRequest, DecryptResponse},
    errors::AppError,
    fhe::operations::{decrypt_bool, deserialize_client_key, deserialize_fhebool},
};

pub async fn decrypt_result(
    Json(req): Json<DecryptRequest>,
) -> Result<Json<DecryptResponse>, AppError> {
    let ct_bytes = B64.decode(&req.ciphertext)?;
    let ck_bytes = B64.decode(&req.client_key)?;

    // Decryption is CPU-intensive — run it in the blocking thread pool.
    let value = tokio::task::spawn_blocking(move || -> Result<_, AppError> {
        let client_key = deserialize_client_key(&ck_bytes)?;
        let ct = deserialize_fhebool(&ct_bytes)?;
        Ok(decrypt_bool(&ct, &client_key))
    })
    .await??;

    tracing::info!(result = %value, "FheBool decrypted.");

    Ok(Json(DecryptResponse { value }))
}
