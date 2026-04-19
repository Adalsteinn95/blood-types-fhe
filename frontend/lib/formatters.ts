/**
 * Format a base64 ciphertext string for display.
 * Ciphertexts are intentionally unreadable — this function makes that clear
 * while still showing enough bytes to convey the structure.
 */
export function formatCiphertext(b64: string, maxChars = 120): string {
  if (b64.length <= maxChars) return b64;
  const half = Math.floor(maxChars / 2) - 4;
  return `${b64.slice(0, half)} ... ${b64.slice(-half)}`;
}

/** Convert base64 to hex for an alternative display format. */
export function b64ToHex(b64: string): string {
  const binary = atob(b64);
  return Array.from(binary)
    .map((c) => c.charCodeAt(0).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

/** Human-readable byte size from a base64 string. */
export function b64SizeLabel(b64: string): string {
  const bytes = Math.ceil((b64.length * 3) / 4);
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Copy text to clipboard. Returns true on success. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
