import type {
  GenerateKeysResponse,
  EncryptResponse,
  ComputeResponse,
  DecryptResponse,
  BloodType,
  BloodTypeCiphertexts,
} from "@/types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    const msg =
      json?.error?.message ?? `HTTP ${res.status}: ${res.statusText}`;
    throw new Error(msg);
  }

  return res.json() as Promise<T>;
}

/** Generate a new TFHE-rs keypair. Takes 10–30 seconds. */
export async function generateKeys(): Promise<GenerateKeysResponse> {
  return post<GenerateKeysResponse>("/api/keys/generate", {});
}

/** Encrypt all three bits of a blood type. */
export async function encryptBloodType(
  bloodType: BloodType,
  clientKey: string
): Promise<EncryptResponse> {
  return post<EncryptResponse>("/api/encrypt", {
    blood_type: bloodType,
    client_key: clientKey,
  });
}

/** Run the FHE compatibility check on the server. */
export async function computeCompatibility(
  donor: BloodTypeCiphertexts,
  recipient: BloodTypeCiphertexts,
  sessionId: string
): Promise<ComputeResponse> {
  return post<ComputeResponse>("/api/compute/compatibility", {
    donor: {
      bit_a:  donor.bit_a,
      bit_b:  donor.bit_b,
      bit_rh: donor.bit_rh,
    },
    recipient: {
      bit_a:  recipient.bit_a,
      bit_b:  recipient.bit_b,
      bit_rh: recipient.bit_rh,
    },
    session_id: sessionId,
  });
}

/** Decrypt the encrypted result ciphertext. */
export async function decryptResult(
  ciphertext: string,
  clientKey: string
): Promise<DecryptResponse> {
  return post<DecryptResponse>("/api/decrypt", {
    ciphertext,
    client_key: clientKey,
  });
}

/** Check backend health. */
export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/health`);
    return res.ok;
  } catch {
    return false;
  }
}
