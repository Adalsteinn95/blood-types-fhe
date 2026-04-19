# ── Stage 1: build ───────────────────────────────────────────────────────────
FROM rust:latest AS builder
WORKDIR /app

# Cache dependencies in a separate layer.
# Copy manifests first, build a stub binary, then overwrite src/.
# As long as Cargo.toml/Cargo.lock don't change, Docker reuses this layer
# even when source files change — critical because TFHE-rs takes a long time
# to compile from scratch.
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo 'fn main(){}' > src/main.rs && \
    cargo build --release && \
    # Remove all artifacts that belong to our crate so Cargo fully recompiles
    # the real source in the next layer. We must remove:
    #   - the stub binary and its dep-file
    #   - the compiled rlib/object files for our crate (deps/fhe_blood_types*)
    #   - the fingerprint directory (otherwise Cargo skips recompilation)
    rm -rf src \
           target/release/server \
           target/release/server.d \
           target/release/deps/fhe_blood_types* \
           "target/release/.fingerprint/fhe-blood-types-"*

# Now copy real source and do the final incremental build.
COPY src ./src
RUN cargo build --release --bin server

# ── Stage 2: minimal runtime image ───────────────────────────────────────────
FROM debian:bookworm-slim AS runtime

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    libssl3 \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=builder /app/target/release/server ./server

ENV HOST=0.0.0.0
ENV PORT=3001
ENV CORS_ORIGIN=http://localhost:3000
ENV RUST_LOG=info

EXPOSE 3001
CMD ["./server"]
