# FHE Blood Type Compatibility Demo

An interactive educational demonstration of **Fully Homomorphic Encryption** using [TFHE-rs](https://github.com/zama-ai/tfhe-rs).

The server computes blood type compatibility entirely over encrypted data — it never learns the donor or recipient blood type.

> **Educational only.** Not a medical device. Do not use for clinical transfusion decisions.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Browser (React)                   │
│                                                     │
│  ┌─────────────┐      ┌─────────────────────────┐  │
│  │ Blood Type  │      │  FHE State (React)      │  │
│  │ Selectors   │      │  • clientKey (secret)   │  │
│  │             │      │  • sessionId            │  │
│  │ Plaintext   │      │  • donor ciphertexts    │  │
│  │ bit display │      │  • recipient ciphertexts│  │
│  └─────────────┘      │  • result ciphertext    │  │
│                       └─────────────────────────┘  │
└──────────────────────────┬──────────────────────────┘
                           │ HTTP JSON
                           ▼
┌─────────────────────────────────────────────────────┐
│              Rust Backend (Axum + TFHE-rs)          │
│                                                     │
│  POST /api/keys/generate                            │
│    → generate_keys(config) → (ClientKey, ServerKey) │
│    → store ServerKey in memory[session_id]          │
│    → return ClientKey + session_id                  │
│                                                     │
│  POST /api/encrypt                                  │
│    → deserialize ClientKey                          │
│    → FheBool::encrypt(bit, &client_key)  × 3       │
│    → return 3 base64 ciphertexts                    │
│                                                     │
│  POST /api/compute/compatibility       ← NO DECRYPT │
│    → load ServerKey by session_id                   │
│    → set_server_key(sk)                             │
│    → (!dA|rA) & (!dB|rB) & (!dRh|rRh)  over FheBool│
│    → return 1 encrypted result ciphertext           │
│                                                     │
│  POST /api/decrypt                                  │
│    → deserialize ClientKey                          │
│    → FheBool::decrypt(&client_key)                  │
│    → return bool                                    │
└─────────────────────────────────────────────────────┘
```

---

## Blood Type Encoding

Each blood type is represented as 3 bits:

| Blood Type | A antigen | B antigen | Rh factor | Binary |
|------------|-----------|-----------|-----------|--------|
| O−         | 0         | 0         | 0         | 000    |
| O+         | 0         | 0         | 1         | 001    |
| B−         | 0         | 1         | 0         | 010    |
| B+         | 0         | 1         | 1         | 011    |
| A−         | 1         | 0         | 0         | 100    |
| A+         | 1         | 0         | 1         | 101    |
| AB−        | 1         | 1         | 0         | 110    |
| AB+        | 1         | 1         | 1         | 111    |

**Compatibility circuit** (red blood cell donation):

```
compatible =
  (!donorA  || recipientA)  &&    // recipient must have A if donor does
  (!donorB  || recipientB)  &&    // recipient must have B if donor does
  (!donorRh || recipientRh)       // Rh+ donor → Rh+ recipient only
```

---

## Why TFHE-rs?

TFHE-rs implements the **TFHE scheme** (Torus Fully Homomorphic Encryption) and is maintained by [Zama](https://www.zama.ai/). It was chosen for this demo because:

1. **Boolean gate support** — Blood compatibility is pure Boolean logic (AND, OR, NOT). TFHE-rs's `FheBool` type maps directly onto these gates.
2. **Exact computation** — TFHE-rs is an exact scheme with no approximation error, which is essential for boolean predicates.
3. **Production-grade** — Used in real FHE applications. The API is stable and well-documented.
4. **Performance** — Single boolean gate evaluations take ~5–20 ms. Our 8-gate circuit completes in under a second.

---

## FHE Data Flow (Step by Step)

### Step 1 — Key Generation
```
ConfigBuilder::default().build() → Config
generate_keys(config) → (ClientKey, ServerKey)
```
- **ClientKey** (secret): returned to browser, never stored server-side.
- **ServerKey** (evaluation): stored server-side under a UUID session ID.

### Step 2 — Encryption
```
FheBool::encrypt(bit_a,  &client_key) → Ciphertext_A
FheBool::encrypt(bit_b,  &client_key) → Ciphertext_B
FheBool::encrypt(bit_rh, &client_key) → Ciphertext_Rh
```
Each bit becomes an independent `FheBool` ciphertext (~1–4 KB). The plaintext
is hidden under LWE/RLWE noise. Ciphertexts are statistically indistinguishable
from random.

### Step 3 — Homomorphic Computation (server-side)
```
set_server_key(server_key)   // thread-local, required before gate ops

not_dA  = !donor_a           // FHE NOT gate
not_dB  = !donor_b
not_dRh = !donor_rh

term1 = not_dA  | recip_a   // FHE OR gate
term2 = not_dB  | recip_b
term3 = not_dRh | recip_rh

result = term1 & term2 & term3  // FHE AND gates
```
The server evaluates 8 Boolean gates. At no point is any ciphertext decrypted.
The output is one `FheBool` ciphertext encoding the compatibility boolean.

### Step 4 — Decryption
```
result.decrypt(&client_key) → bool
```
Only the holder of `ClientKey` can learn the plaintext result.

---

## Ciphertext Serialization

TFHE-rs types implement `serde::Serialize/Deserialize`. We use `bincode` for
compact binary encoding, then `base64` for safe transport over JSON:

```
FheBool → bincode::serialize → Vec<u8> → base64::encode → String (JSON field)
```

A single `FheBool` ciphertext is approximately **1–4 KB** base64-encoded.
The `ServerKey` is **tens to hundreds of MB** and is stored server-side to avoid
wire overhead.

---

## Project Structure

```
/
├── backend/
│   ├── Cargo.toml
│   ├── Dockerfile
│   └── src/
│       ├── main.rs              — Axum server setup, AppState
│       ├── config.rs            — Env-based config
│       ├── errors.rs            — AppError + IntoResponse
│       ├── api/
│       │   ├── mod.rs           — Router
│       │   ├── health.rs        — GET /health
│       │   ├── keys.rs          — POST /api/keys/generate
│       │   ├── encrypt.rs       — POST /api/encrypt
│       │   ├── compute.rs       — POST /api/compute/compatibility
│       │   └── decrypt.rs       — POST /api/decrypt
│       ├── dto/
│       │   └── mod.rs           — Request/response types
│       ├── fhe/
│       │   ├── mod.rs
│       │   └── operations.rs    — FHE primitives (encrypt, compute, decrypt)
│       └── blood_types/
│           └── mod.rs           — BloodType enum and bit encoding
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx             — Main demo page (orchestrates all steps)
│   │   └── globals.css
│   ├── components/
│   │   ├── BloodTypeSelector.tsx
│   │   ├── PlaintextPanel.tsx
│   │   ├── KeyGenSection.tsx
│   │   ├── CiphertextDisplay.tsx
│   │   ├── CiphertextPanel.tsx
│   │   ├── ComputeSection.tsx
│   │   ├── ResultSection.tsx
│   │   └── EducationalContent.tsx
│   ├── lib/
│   │   ├── api.ts               — Typed fetch wrappers
│   │   ├── bloodTypes.ts        — Bit encoding + compatibility logic
│   │   └── formatters.ts        — Ciphertext display helpers
│   └── types/
│       └── index.ts             — Shared TypeScript types
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Local Development with Docker Compose

### Prerequisites

- Docker 24+ with BuildKit
- Docker Compose v2

### One-command startup

```bash
docker compose up --build
```

Then open **http://localhost:3000**.

> **Note:** The first build compiles TFHE-rs from source, which takes **10–30 minutes** on a cold cache. Subsequent builds are cached via `cargo-chef` and are much faster.

### What starts

| Service  | Port | Description              |
|----------|------|--------------------------|
| backend  | 3001 | Rust + TFHE-rs API       |
| frontend | 3000 | Next.js UI               |

### Local dev (no Docker)

**Backend:**
```bash
cd backend
cargo run --release
# or for faster dev iteration with debug build:
cargo run
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

---

## API Reference

### `POST /api/keys/generate`
Generate a TFHE-rs keypair. Takes 10–30 seconds.

**Response:**
```json
{
  "client_key": "<base64 bincode ClientKey>",
  "session_id": "<uuid>"
}
```

### `POST /api/encrypt`
Encrypt three bits of a blood type.

**Request:**
```json
{
  "blood_type": "A+",
  "client_key": "<base64>"
}
```

**Response:**
```json
{
  "bit_a": "<base64 FheBool>",
  "bit_b": "<base64 FheBool>",
  "bit_rh": "<base64 FheBool>",
  "plaintext_a": true,
  "plaintext_b": false,
  "plaintext_rh": true
}
```

### `POST /api/compute/compatibility`
Evaluate the compatibility circuit over ciphertexts.

**Request:**
```json
{
  "donor":     { "bit_a": "...", "bit_b": "...", "bit_rh": "..." },
  "recipient": { "bit_a": "...", "bit_b": "...", "bit_rh": "..." },
  "session_id": "<uuid>"
}
```

**Response:**
```json
{
  "result_ct": "<base64 FheBool>"
}
```

### `POST /api/decrypt`
Decrypt a single FheBool ciphertext.

**Request:**
```json
{
  "ciphertext": "<base64>",
  "client_key": "<base64>"
}
```

**Response:**
```json
{ "value": true }
```

---

## Educational Compromise: No Browser-Side FHE

In an ideal FHE deployment, encryption and decryption would happen **entirely in the browser** via WASM, and the secret key would never leave the device. The architecture would be:

```
Browser (WASM)               Server
─────────────────            ──────────────
generate_keys()           
encrypt(bits, sk)  ──ct──►  set_server_key(ek)
                            compute(ct_donor, ct_recip)
              ◄──result──   return ct_result
decrypt(ct_result, sk)
```

WASM bindings for TFHE-rs exist (`tfhe-wasm`) but add significant build complexity and are not yet production-stable. For this demo, encryption and decryption happen via API calls. The **secret key is never stored server-side** — it is used transiently in the encrypt/decrypt endpoints and immediately discarded.

This is clearly a demo simplification and is documented throughout the codebase.

---

## Known Limitations

- **No browser-side FHE** — see above.
- **No TLS** — add a reverse proxy (nginx/Caddy) with TLS in production.
- **In-memory session store** — ServerKeys are lost on backend restart.
- **No authentication** — add bearer tokens or mutual TLS for production.
- **Single node** — not horizontally scalable without distributed session storage.
- **Not a medical device** — blood transfusion compatibility requires laboratory cross-matching.

---

## Future Improvements

1. **WASM frontend encryption** — use `tfhe-wasm` when bindings stabilize.
2. **Compressed ServerKey** — TFHE-rs supports compressed key formats to reduce storage.
3. **Multiple sessions** — persist sessions in Redis or a database.
4. **Full compatibility matrix** — extend to plasma and platelet compatibility.
5. **Parameter visualization** — show LWE dimension, noise, and security level in the UI.
6. **Performance benchmarks** — show gate latency and key size for different parameter sets.
