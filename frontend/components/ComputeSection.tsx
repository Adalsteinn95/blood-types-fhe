"use client";

import { Cpu, Loader2, CheckCircle2 } from "lucide-react";
import { CiphertextDisplay } from "./CiphertextDisplay";

interface Props {
  resultCt: string | null;
  loading: boolean;
  canCompute: boolean;
  onCompute: () => void;
}

export function ComputeSection({ resultCt, loading, canCompute, onCompute }: Props) {
  return (
    <div className="space-y-4">
      <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 text-sm text-violet-800">
        <p className="font-semibold mb-1">What happens on the server</p>
        <p>
          The server receives six FheBool ciphertexts and the session ID
          (used to look up the evaluation key). It then evaluates:
        </p>
        <pre className="mt-2 font-mono text-xs bg-violet-100 rounded-lg p-3 whitespace-pre-wrap">
{`compatible =
  (!donor_a  | recip_a)  &
  (!donor_b  | recip_b)  &
  (!donor_rh | recip_rh)`}
        </pre>
        <p className="mt-2">
          Each <code className="font-mono text-xs bg-violet-100 px-1 rounded">!</code> is a
          homomorphic NOT gate, <code className="font-mono text-xs bg-violet-100 px-1 rounded">|</code> is
          a homomorphic OR gate, and <code className="font-mono text-xs bg-violet-100 px-1 rounded">&</code> is
          a homomorphic AND gate. The server never decrypts any value.
          The result is one encrypted boolean — still hidden from the server.
        </p>
      </div>

      <button
        onClick={onCompute}
        disabled={!canCompute || loading}
        className="flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-600 text-white font-semibold text-sm hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Computing over ciphertexts…
          </>
        ) : resultCt ? (
          <>
            <CheckCircle2 size={16} className="text-emerald-300" />
            Re-compute
          </>
        ) : (
          <>
            <Cpu size={16} />
            Compute Compatibility (FHE)
          </>
        )}
      </button>

      {resultCt && (
        <div className="space-y-3">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-800">
            <p>
              Computation complete. The server returned one encrypted boolean.
              It does not know whether the result is compatible or not.
            </p>
          </div>
          <CiphertextDisplay
            label="ENCRYPTED RESULT — compatibility bit (server cannot read this)"
            value={resultCt}
            note="This is the FHE output ciphertext. It encodes a boolean, but only the holder of the secret key can learn its value."
          />
        </div>
      )}
    </div>
  );
}
