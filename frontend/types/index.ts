export type BloodType = "O-" | "O+" | "A-" | "A+" | "B-" | "B+" | "AB-" | "AB+";

export interface BloodTypeBits {
  a: boolean;
  b: boolean;
  rh: boolean;
}

export interface BloodTypeCiphertexts {
  bit_a: string;
  bit_b: string;
  bit_rh: string;
  plaintext_a: boolean;
  plaintext_b: boolean;
  plaintext_rh: boolean;
}

// ── API response shapes ───────────────────────────────────────────────────────

export interface GenerateKeysResponse {
  client_key: string;
  session_id: string;
}

export interface EncryptResponse {
  bit_a: string;
  bit_b: string;
  bit_rh: string;
  plaintext_a: boolean;
  plaintext_b: boolean;
  plaintext_rh: boolean;
}

export interface ComputeResponse {
  result_ct: string;
}

export interface DecryptResponse {
  value: boolean;
}

// ── Application state ─────────────────────────────────────────────────────────

export type DemoStep =
  | "select"
  | "keys_generated"
  | "encrypted"
  | "computed"
  | "decrypted";

export interface DemoState {
  donorType: BloodType;
  recipientType: BloodType;
  step: DemoStep;

  // "Client-side" key material held in React state
  clientKey: string | null;
  sessionId: string | null;

  // Encrypted blood type bits
  donorCt: BloodTypeCiphertexts | null;
  recipientCt: BloodTypeCiphertexts | null;

  // Encrypted compatibility result
  resultCt: string | null;

  // Decrypted result
  result: boolean | null;

  // Loading / error state
  loading: boolean;
  error: string | null;
}
