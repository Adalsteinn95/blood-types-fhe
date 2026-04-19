"use client";

import { Unlock, Loader2, CheckCircle, XCircle } from "lucide-react";
import { compatibilityExplanation } from "@/lib/bloodTypes";
import type { BloodType } from "@/types";
import clsx from "clsx";

interface Props {
  donor: BloodType;
  recipient: BloodType;
  result: boolean | null;
  loading: boolean;
  canDecrypt: boolean;
  onDecrypt: () => void;
}

export function ResultSection({
  donor,
  recipient,
  result,
  loading,
  canDecrypt,
  onDecrypt,
}: Props) {
  const explanation = compatibilityExplanation(donor, recipient);

  return (
    <div className="space-y-4">
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-700">
        <p className="font-semibold mb-1">Decryption — client-side operation</p>
        <p>
          The secret key is used to decrypt the encrypted result ciphertext.
          This is the only step where the plaintext compatibility value is revealed —
          and it happens on the "client" (your browser state), not on the server.
        </p>
      </div>

      <button
        onClick={onDecrypt}
        disabled={!canDecrypt || loading || result !== null}
        className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 text-white font-semibold text-sm hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Decrypting…
          </>
        ) : (
          <>
            <Unlock size={16} />
            Decrypt Result
          </>
        )}
      </button>

      {result !== null && (
        <div
          className={clsx(
            "rounded-2xl border-2 p-6 space-y-4",
            result
              ? "bg-green-50 border-green-300"
              : "bg-red-50 border-red-300"
          )}
        >
          <div className="flex items-center gap-3">
            {result ? (
              <CheckCircle size={32} className="text-green-600 flex-shrink-0" />
            ) : (
              <XCircle size={32} className="text-red-500 flex-shrink-0" />
            )}
            <div>
              <p
                className={clsx(
                  "text-2xl font-black",
                  result ? "text-green-700" : "text-red-700"
                )}
              >
                {result ? "Compatible" : "Not Compatible"}
              </p>
              <p className="text-sm text-slate-500">
                {donor} donor → {recipient} recipient
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-1">
            {explanation.split("\n").map((line, i) => (
              <p key={i} className="text-sm text-slate-700">
                {line}
              </p>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="text-xs text-slate-500 italic">
              This result was computed entirely over encrypted data by the server.
              The server evaluated the Boolean circuit and returned an encrypted boolean.
              Decryption happened here, on the client side.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
