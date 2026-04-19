"use client";

import { useState, useCallback } from "react";
import { AlertTriangle, FlaskConical } from "lucide-react";

import { BloodTypeSelector } from "@/components/BloodTypeSelector";
import { PlaintextPanel } from "@/components/PlaintextPanel";
import { KeyGenSection } from "@/components/KeyGenSection";
import { CiphertextPanel } from "@/components/CiphertextPanel";
import { ComputeSection } from "@/components/ComputeSection";
import { ResultSection } from "@/components/ResultSection";
import { EducationalContent } from "@/components/EducationalContent";

import {
  generateKeys,
  encryptBloodType,
  computeCompatibility,
  decryptResult,
} from "@/lib/api";

import type { BloodType, BloodTypeCiphertexts, DemoState } from "@/types";

const INITIAL_STATE: DemoState = {
  donorType: "O-",
  recipientType: "A+",
  step: "select",
  clientKey: null,
  sessionId: null,
  donorCt: null,
  recipientCt: null,
  resultCt: null,
  result: null,
  loading: false,
  error: null,
};

function SectionCard({
  number,
  title,
  children,
  dimmed = false,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
  dimmed?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border bg-white shadow-sm transition-opacity duration-300 ${
        dimmed ? "opacity-40 pointer-events-none select-none" : "opacity-100"
      }`}
    >
      <div className="border-b border-slate-100 px-6 py-4 flex items-center gap-3">
        <span className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 text-sm font-bold flex items-center justify-center flex-shrink-0">
          {number}
        </span>
        <h2 className="font-bold text-slate-800">{title}</h2>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

export default function Home() {
  const [state, setState] = useState<DemoState>(INITIAL_STATE);

  const setError = (error: string | null) =>
    setState((s) => ({ ...s, error, loading: false }));

  const setLoading = (loading: boolean) =>
    setState((s) => ({ ...s, loading, error: null }));

  // Step 1: blood type selection — resets downstream state when types change
  const handleDonorChange = useCallback((bt: BloodType) => {
    setState((s) => ({
      ...s,
      donorType: bt,
      donorCt: null,
      recipientCt: null,
      resultCt: null,
      result: null,
      step: s.clientKey ? "keys_generated" : "select",
    }));
  }, []);

  const handleRecipientChange = useCallback((bt: BloodType) => {
    setState((s) => ({
      ...s,
      recipientType: bt,
      donorCt: null,
      recipientCt: null,
      resultCt: null,
      result: null,
      step: s.clientKey ? "keys_generated" : "select",
    }));
  }, []);

  // Step 2: key generation
  const handleGenerateKeys = useCallback(async () => {
    setLoading(true);
    try {
      const res = await generateKeys();
      setState((s) => ({
        ...s,
        clientKey: res.client_key,
        sessionId: res.session_id,
        step: "keys_generated",
        loading: false,
        error: null,
        // Reset downstream
        donorCt: null,
        recipientCt: null,
        resultCt: null,
        result: null,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Key generation failed");
    }
  }, []);

  // Step 3: encrypt both blood types
  const handleEncrypt = useCallback(async () => {
    if (!state.clientKey) return;
    setLoading(true);
    try {
      const [dRes, rRes] = await Promise.all([
        encryptBloodType(state.donorType, state.clientKey),
        encryptBloodType(state.recipientType, state.clientKey),
      ]);
      const donorCt: BloodTypeCiphertexts = {
        bit_a:       dRes.bit_a,
        bit_b:       dRes.bit_b,
        bit_rh:      dRes.bit_rh,
        plaintext_a:  dRes.plaintext_a,
        plaintext_b:  dRes.plaintext_b,
        plaintext_rh: dRes.plaintext_rh,
      };
      const recipientCt: BloodTypeCiphertexts = {
        bit_a:       rRes.bit_a,
        bit_b:       rRes.bit_b,
        bit_rh:      rRes.bit_rh,
        plaintext_a:  rRes.plaintext_a,
        plaintext_b:  rRes.plaintext_b,
        plaintext_rh: rRes.plaintext_rh,
      };
      setState((s) => ({
        ...s,
        donorCt,
        recipientCt,
        resultCt: null,
        result: null,
        step: "encrypted",
        loading: false,
        error: null,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Encryption failed");
    }
  }, [state.clientKey, state.donorType, state.recipientType]);

  // Step 4: FHE computation
  const handleCompute = useCallback(async () => {
    if (!state.donorCt || !state.recipientCt || !state.sessionId) return;
    setLoading(true);
    try {
      const res = await computeCompatibility(
        state.donorCt,
        state.recipientCt,
        state.sessionId
      );
      setState((s) => ({
        ...s,
        resultCt: res.result_ct,
        result: null,
        step: "computed",
        loading: false,
        error: null,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "FHE computation failed");
    }
  }, [state.donorCt, state.recipientCt, state.sessionId]);

  // Step 5: decrypt result
  const handleDecrypt = useCallback(async () => {
    if (!state.resultCt || !state.clientKey) return;
    setLoading(true);
    try {
      const res = await decryptResult(state.resultCt, state.clientKey);
      setState((s) => ({
        ...s,
        result: res.value,
        step: "decrypted",
        loading: false,
        error: null,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Decryption failed");
    }
  }, [state.resultCt, state.clientKey]);

  const { step } = state;

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero / Header */}
      <div className="bg-gradient-to-br from-brand-700 to-brand-900 text-white">
        <div className="max-w-3xl mx-auto px-6 py-12">
          <div className="flex items-center gap-3 mb-4">
            <FlaskConical size={32} />
            <h1 className="text-3xl font-black tracking-tight">
              FHE Blood Type Compatibility
            </h1>
          </div>
          <p className="text-brand-100 text-lg leading-relaxed">
            An interactive demonstration of{" "}
            <strong className="text-white">Fully Homomorphic Encryption</strong> using
            TFHE-rs. The server computes blood type compatibility over encrypted data —
            without ever seeing the plaintext.
          </p>
          <div className="mt-4 flex items-start gap-2 bg-brand-800/60 rounded-xl px-4 py-3 text-sm text-brand-200">
            <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
            <span>
              <strong className="text-white">Educational demo only.</strong> Not a medical
              device. Do not use for clinical transfusion decisions. Real transfusion
              compatibility requires laboratory cross-matching, clinical validation, and
              regulatory compliance.
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* Error banner */}
        {state.error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-5 py-4 text-sm text-red-700">
            <strong>Error:</strong> {state.error}
          </div>
        )}

        {/* ── Section 1: Blood Type Selection ─────────────────────────────── */}
        <SectionCard number="1" title="Select Blood Types">
          <div className="space-y-6">
            <BloodTypeSelector
              label="Donor Blood Type"
              value={state.donorType}
              onChange={handleDonorChange}
              disabled={state.loading}
            />
            <BloodTypeSelector
              label="Recipient Blood Type"
              value={state.recipientType}
              onChange={handleRecipientChange}
              disabled={state.loading}
            />
          </div>
        </SectionCard>

        {/* ── Section 2: Plaintext Representation ─────────────────────────── */}
        <SectionCard number="2" title="Plaintext Bit Encoding">
          <PlaintextPanel donor={state.donorType} recipient={state.recipientType} />
        </SectionCard>

        {/* ── Section 3: Key Generation ────────────────────────────────────── */}
        <SectionCard number="3" title="Key Generation">
          <KeyGenSection
            clientKey={state.clientKey}
            sessionId={state.sessionId}
            loading={state.loading && step === "select"}
            onGenerate={handleGenerateKeys}
          />
        </SectionCard>

        {/* ── Section 4: Encryption ────────────────────────────────────────── */}
        <SectionCard
          number="4"
          title="Encrypt Blood Types"
          dimmed={!state.clientKey}
        >
          <CiphertextPanel
            donor={state.donorType}
            recipient={state.recipientType}
            donorCt={state.donorCt}
            recipientCt={state.recipientCt}
            loading={state.loading && step === "keys_generated"}
            canEncrypt={!!state.clientKey && !state.loading}
            onEncrypt={handleEncrypt}
          />
        </SectionCard>

        {/* ── Section 5: FHE Computation ───────────────────────────────────── */}
        <SectionCard
          number="5"
          title="Compute Compatibility (FHE)"
          dimmed={!state.donorCt}
        >
          <ComputeSection
            resultCt={state.resultCt}
            loading={state.loading && step === "encrypted"}
            canCompute={!!state.donorCt && !!state.recipientCt && !state.loading}
            onCompute={handleCompute}
          />
        </SectionCard>

        {/* ── Section 6: Decrypt Result ────────────────────────────────────── */}
        <SectionCard
          number="6"
          title="Decrypt Result"
          dimmed={!state.resultCt}
        >
          <ResultSection
            donor={state.donorType}
            recipient={state.recipientType}
            result={state.result}
            loading={state.loading && step === "computed"}
            canDecrypt={!!state.resultCt && !!state.clientKey && !state.loading}
            onDecrypt={handleDecrypt}
          />
        </SectionCard>

        {/* ── Section 7: Educational Content ──────────────────────────────── */}
        <SectionCard number="7" title="How It Works">
          <EducationalContent />
        </SectionCard>

        {/* ── Section 8: Limitations ──────────────────────────────────────── */}
        <SectionCard number="8" title="Limitations & Security Notes">
          <div className="space-y-3 text-sm text-slate-600">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="font-semibold text-amber-800 mb-2">
                Educational Compromise: No Browser-Side FHE
              </p>
              <p className="text-amber-700">
                In an ideal FHE system, encryption and decryption would happen entirely
                in the browser via WASM, and the secret key would never leave the device.
                Browser-side WASM bindings for TFHE-rs are under active development but
                add significant complexity for a demo. Here, encryption and decryption
                are simulated through API calls — the secret key is passed in requests
                but never stored server-side.
              </p>
            </div>
            <ul className="space-y-2 text-slate-600">
              <li className="flex gap-2">
                <span className="text-red-500 font-bold">✗</span>
                <span>Not a medical device or clinical decision tool.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-red-500 font-bold">✗</span>
                <span>
                  No transport security beyond HTTP — add TLS in production.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-red-500 font-bold">✗</span>
                <span>
                  Session keys are in-memory only — lost on server restart.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-red-500 font-bold">✗</span>
                <span>
                  No authentication — any client can call the API.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-amber-500 font-bold">△</span>
                <span>
                  FHE parameters use TFHE-rs defaults (128-bit security) — suitable
                  for demonstration, not optimized for production workloads.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span>
                  The Boolean circuit is correct and produces the right compatibility
                  answer for all 64 donor/recipient combinations.
                </span>
              </li>
            </ul>
          </div>
        </SectionCard>

        <footer className="text-center text-xs text-slate-400 pb-8">
          Built with{" "}
          <a
            href="https://github.com/zama-ai/tfhe-rs"
            className="underline hover:text-slate-600"
            target="_blank"
            rel="noreferrer"
          >
            TFHE-rs
          </a>{" "}
          · Next.js · Rust · Axum · For educational purposes only.
        </footer>
      </div>
    </main>
  );
}
