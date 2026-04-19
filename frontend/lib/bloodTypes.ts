import type { BloodType, BloodTypeBits } from "@/types";

export const ALL_BLOOD_TYPES: BloodType[] = [
  "O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+",
];

/**
 * 3-bit encoding for each blood type.
 *   Bit 0 (a):  A antigen present
 *   Bit 1 (b):  B antigen present
 *   Bit 2 (rh): Rh factor positive
 *
 *   O-  = 000   O+  = 001
 *   B-  = 010   B+  = 011
 *   A-  = 100   A+  = 101
 *   AB- = 110   AB+ = 111
 */
export const BLOOD_TYPE_BITS: Record<BloodType, BloodTypeBits> = {
  "O-":  { a: false, b: false, rh: false },
  "O+":  { a: false, b: false, rh: true  },
  "B-":  { a: false, b: true,  rh: false },
  "B+":  { a: false, b: true,  rh: true  },
  "A-":  { a: true,  b: false, rh: false },
  "A+":  { a: true,  b: false, rh: true  },
  "AB-": { a: true,  b: true,  rh: false },
  "AB+": { a: true,  b: true,  rh: true  },
};

export function bitsToString(bits: BloodTypeBits): string {
  return `${bits.a ? "1" : "0"}${bits.b ? "1" : "0"}${bits.rh ? "1" : "0"}`;
}

/** Plaintext compatibility check — used only for the educational UI overlay. */
export function isCompatible(donor: BloodType, recipient: BloodType): boolean {
  const d = BLOOD_TYPE_BITS[donor];
  const r = BLOOD_TYPE_BITS[recipient];
  return (!d.a || r.a) && (!d.b || r.b) && (!d.rh || r.rh);
}

export function compatibilityExplanation(donor: BloodType, recipient: BloodType): string {
  const d = BLOOD_TYPE_BITS[donor];
  const r = BLOOD_TYPE_BITS[recipient];

  const lines: string[] = [];

  const antigenA = !d.a || r.a;
  const antigenB = !d.b || r.b;
  const antigenRh = !d.rh || r.rh;

  lines.push(
    antigenA
      ? d.a
        ? `A antigen: donor has A, recipient has A — safe.`
        : `A antigen: donor lacks A — no A-incompatibility risk.`
      : `A antigen: donor has A but recipient lacks it — CONFLICT.`
  );
  lines.push(
    antigenB
      ? d.b
        ? `B antigen: donor has B, recipient has B — safe.`
        : `B antigen: donor lacks B — no B-incompatibility risk.`
      : `B antigen: donor has B but recipient lacks it — CONFLICT.`
  );
  lines.push(
    antigenRh
      ? d.rh
        ? `Rh factor: donor is Rh+, recipient is Rh+ — safe.`
        : `Rh factor: donor is Rh− — no Rh-incompatibility risk.`
      : `Rh factor: donor is Rh+ but recipient is Rh− — CONFLICT.`
  );

  return lines.join("\n");
}
