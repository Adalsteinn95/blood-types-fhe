"use client";

import { Key, Loader2, CheckCircle2 } from "lucide-react";
import { CiphertextDisplay } from "./CiphertextDisplay";

interface Props {
  clientKey: string | null;
  sessionId: string | null;
  loading: boolean;
  onGenerate: () => void;
}

export function KeyGenSection({ clientKey, sessionId, loading, onGenerate }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-4">
        <div className="flex-1 space-y-2">
          <p className="text-sm text-slate-600">
            TFHE-rs generates two keys from a shared configuration:
          </p>
          <ul className="text-sm text-slate-600 space-y-1 list-none">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 w-4 h-4 rounded-full bg-brand-100 text-brand-700 text-[10px] flex items-center justify-center font-bold flex-shrink-0">S</span>
              <span><strong>Secret key (ClientKey)</strong> — returned to you, never stored by the server. Enables encryption and decryption.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 w-4 h-4 rounded-full bg-slate-100 text-slate-600 text-[10px] flex items-center justify-center font-bold flex-shrink-0">E</span>
              <span><strong>Evaluation key (ServerKey)</strong> — stays on the server. Enables homomorphic computation. Contains no plaintext information.</span>
            </li>
          </ul>
        </div>
      </div>

      <button
        onClick={onGenerate}
        disabled={loading || !!clientKey}
        className="flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 text-white font-semibold text-sm hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Generating keys (10–30 s)…
          </>
        ) : clientKey ? (
          <>
            <CheckCircle2 size={16} className="text-emerald-300" />
            Keys generated
          </>
        ) : (
          <>
            <Key size={16} />
            Generate Keys
          </>
        )}
      </button>

      {clientKey && sessionId && (
        <div className="space-y-3">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-800">
            <p className="font-semibold mb-1">Keys ready</p>
            <p>
              Your <strong>secret key</strong> is shown below — it lives in your browser state only.
              The <strong>evaluation key</strong> is stored on the server under session{" "}
              <code className="font-mono text-xs bg-emerald-100 px-1 rounded">{sessionId.slice(0, 8)}…</code>
            </p>
          </div>
          <CiphertextDisplay
            label="SECRET KEY (ClientKey) — held client-side"
            value={clientKey}
            note="In a production system this would never leave your device. Here it's held in React state as an educational simulation."
          />
        </div>
      )}
    </div>
  );
}
