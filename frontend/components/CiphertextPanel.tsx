"use client";

import { Lock, Loader2, CheckCircle2 } from "lucide-react";
import { CiphertextDisplay } from "./CiphertextDisplay";
import type { BloodTypeCiphertexts, BloodType } from "@/types";

interface Props {
  donor: BloodType;
  recipient: BloodType;
  donorCt: BloodTypeCiphertexts | null;
  recipientCt: BloodTypeCiphertexts | null;
  loading: boolean;
  canEncrypt: boolean;
  onEncrypt: () => void;
}

function EncryptedBits({
  label,
  bloodType,
  ct,
}: {
  label: string;
  bloodType: BloodType;
  ct: BloodTypeCiphertexts;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <span className="font-bold text-brand-600">{bloodType}</span>
      </div>
      <CiphertextDisplay
        label={`bit_a  (A antigen, plaintext=${ct.plaintext_a ? "1" : "0"})`}
        value={ct.bit_a}
        note="This ciphertext hides whether the donor/recipient has the A antigen."
      />
      <CiphertextDisplay
        label={`bit_b  (B antigen, plaintext=${ct.plaintext_b ? "1" : "0"})`}
        value={ct.bit_b}
        note="This ciphertext hides whether the donor/recipient has the B antigen."
      />
      <CiphertextDisplay
        label={`bit_rh (Rh factor, plaintext=${ct.plaintext_rh ? "1" : "0"})`}
        value={ct.bit_rh}
        note="This ciphertext hides the Rh factor."
      />
    </div>
  );
}

export function CiphertextPanel({
  donor,
  recipient,
  donorCt,
  recipientCt,
  loading,
  canEncrypt,
  onEncrypt,
}: Props) {
  return (
    <div className="space-y-5">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        <p className="font-semibold mb-1">What you are looking at</p>
        <p>
          Each blood type is represented as 3 independent <strong>FheBool</strong> ciphertexts
          — one per bit. The ciphertext is a random-looking blob of bytes that reveals
          nothing about the plaintext. This is by design: FHE encryption is semantically
          secure and ciphertexts are computationally indistinguishable from random data.
        </p>
      </div>

      <button
        onClick={onEncrypt}
        disabled={!canEncrypt || loading}
        className="flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Encrypting…
          </>
        ) : donorCt && recipientCt ? (
          <>
            <CheckCircle2 size={16} className="text-emerald-300" />
            Re-encrypt
          </>
        ) : (
          <>
            <Lock size={16} />
            Encrypt Blood Types
          </>
        )}
      </button>

      {donorCt && recipientCt && (
        <div className="space-y-6">
          <EncryptedBits label="Donor" bloodType={donor} ct={donorCt} />
          <div className="border-t border-slate-200 pt-4" />
          <EncryptedBits label="Recipient" bloodType={recipient} ct={recipientCt} />
        </div>
      )}
    </div>
  );
}
