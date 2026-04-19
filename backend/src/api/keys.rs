/// POST /api/keys/generate
///
/// Generates a TFHE-rs keypair:
///   - ClientKey (secret): returned to the frontend, never stored server-side.
///   - ServerKey (evaluation): stored server-side indexed by session_id.
///
/// Key generation uses TFHE-rs default parameters which provide 128-bit
/// security. Key generation is CPU-intensive and takes 5–15 seconds.
use axum::{extract::State, Json};
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use tfhe::{generate_keys as tfhe_generate_keys, ConfigBuilder};
use uuid::Uuid;

use crate::{
    dto::{GenerateKeysResponse},
    errors::AppError,
    fhe::operations::{serialize_client_key, serialize_server_key},
    AppState,
};

pub async fn generate_keys(
    State(state): State<AppState>,
) -> Result<Json<GenerateKeysResponse>, AppError> {
    tracing::info!("Generating TFHE-rs keypair (this may take 10–30 seconds)...");

    // Key generation is CPU-bound — run it in a dedicated blocking thread
    // so the async runtime stays responsive.
    let (client_key, server_key) = tokio::task::spawn_blocking(|| {
        let config = ConfigBuilder::default().build();
        tfhe_generate_keys(config)
    })
    .await?;

    tracing::info!("Key generation complete.");

    // Serialize the client key to send back to the frontend.
    // The frontend will hold this in React state, representing "client-side" key storage.
    let client_key_bytes = serialize_client_key(&client_key)?;
    let client_key_b64 = B64.encode(&client_key_bytes);

    // Serialize and store the server key server-side.
    // We store bytes rather than the deserialized ServerKey because:
    //   1. ServerKey may not implement Clone cheaply.
    //   2. Storing bytes and deserializing per-request is safe and correct.
    let server_key_bytes = serialize_server_key(&server_key)?;

    let session_id = Uuid::new_v4().to_string();

    {
        let mut store = state.key_store.write().await;
        store.insert(session_id.clone(), server_key_bytes);
    }

    tracing::info!(session_id = %session_id, "Session created.");

    Ok(Json(GenerateKeysResponse {
        client_key: client_key_b64,
        session_id,
    }))
}
