use std::{collections::HashMap, sync::Arc};
use tokio::sync::RwLock;
use tower_http::cors::{Any, CorsLayer};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

mod api;
mod blood_types;
mod config;
mod dto;
mod errors;
mod fhe;

/// Shared application state.
///
/// key_store holds serialized ServerKey bytes indexed by session_id.
/// Using serialized bytes (Vec<u8>) instead of the deserialized ServerKey
/// avoids Clone requirements on ServerKey across threads.
#[derive(Clone)]
pub struct AppState {
    pub key_store: Arc<RwLock<HashMap<String, Vec<u8>>>>,
}

#[tokio::main]
async fn main() {
    // Initialize structured logging.
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "fhe_blood_types=info,tower_http=debug".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let cfg = config::Config::from_env();

    let state = AppState {
        key_store: Arc::new(RwLock::new(HashMap::new())),
    };

    // Build CORS — allow the frontend origin to call the API.
    let cors = CorsLayer::new()
        .allow_origin(
            cfg.cors_origin
                .parse::<axum::http::HeaderValue>()
                .unwrap_or_else(|_| "http://localhost:3000".parse().unwrap()),
        )
        .allow_methods(Any)
        .allow_headers(Any);

    let app = api::router(state).layer(cors);

    let addr: std::net::SocketAddr = cfg.bind_addr().parse().expect("invalid bind address");
    tracing::info!("FHE Blood Types backend listening on {}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
