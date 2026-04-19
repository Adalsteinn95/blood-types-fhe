use axum::{http::StatusCode, response::{IntoResponse, Response}, Json};
use serde_json::json;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("Invalid blood type: '{0}'. Expected one of: O-, O+, A-, A+, B-, B+, AB-, AB+")]
    InvalidBloodType(String),

    #[error("Session not found. Generate keys first.")]
    SessionNotFound,

    #[error("Serialization error: {0}")]
    Bincode(#[from] bincode::Error),

    #[error("Base64 decode error: {0}")]
    Base64(#[from] base64::DecodeError),

    #[error("FHE operation failed: {0}")]
    #[allow(dead_code)]
    Fhe(String),

    #[error("Blocking task failed")]
    JoinError(#[from] tokio::task::JoinError),
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, code) = match &self {
            AppError::InvalidBloodType(_) | AppError::Base64(_) => {
                (StatusCode::BAD_REQUEST, "BAD_REQUEST")
            }
            AppError::SessionNotFound => (StatusCode::NOT_FOUND, "SESSION_NOT_FOUND"),
            AppError::Bincode(_) | AppError::Fhe(_) | AppError::JoinError(_) => {
                (StatusCode::INTERNAL_SERVER_ERROR, "INTERNAL_ERROR")
            }
        };

        let body = json!({
            "error": {
                "code": code,
                "message": self.to_string(),
            }
        });

        tracing::error!(error = %self, status = %status.as_u16());
        (status, Json(body)).into_response()
    }
}
