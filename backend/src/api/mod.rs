use axum::{routing::{get, post}, Router};
use crate::AppState;

pub mod compute;
pub mod decrypt;
pub mod encrypt;
pub mod keys;
pub mod health;

pub fn router(state: AppState) -> Router {
    Router::new()
        .route("/health",                   get(health::health_check))
        .route("/api/keys/generate",        post(keys::generate_keys))
        .route("/api/encrypt",              post(encrypt::encrypt_blood_type))
        .route("/api/compute/compatibility",post(compute::compute_compatibility))
        .route("/api/decrypt",              post(decrypt::decrypt_result))
        .with_state(state)
}
