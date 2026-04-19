export function EducationalContent() {
  return (
    <div className="space-y-6 text-sm text-slate-700">
      {/* How it works */}
      <section>
        <h3 className="text-base font-bold text-slate-800 mb-3">How This Demo Works</h3>
        <ol className="space-y-2 list-decimal list-inside">
          <li>You select a donor and recipient blood type.</li>
          <li>
            TFHE-rs generates a <strong>keypair</strong>: a secret ClientKey and a public
            ServerKey.
          </li>
          <li>
            Each blood type is encoded as 3 bits (A antigen, B antigen, Rh factor)
            and each bit is independently encrypted into a <strong>FheBool ciphertext</strong>.
          </li>
          <li>
            The six ciphertexts are sent to the server, which evaluates the Boolean
            compatibility circuit using only the <strong>evaluation key</strong> — never seeing
            plaintext values.
          </li>
          <li>
            The server returns one encrypted boolean — the compatibility result — which
            is decrypted client-side using the secret key.
          </li>
        </ol>
      </section>

      {/* What is FHE */}
      <section>
        <h3 className="text-base font-bold text-slate-800 mb-3">What Is Fully Homomorphic Encryption?</h3>
        <p>
          FHE is a class of encryption that allows arbitrary computation on encrypted data
          without decrypting it. The server processes ciphertexts and produces an encrypted
          result. Only the key-holder can learn the output.
        </p>
        <p className="mt-2">
          TFHE-rs is a Rust implementation of the <strong>TFHE scheme</strong> (Torus Fully
          Homomorphic Encryption), which specializes in fast Boolean gate evaluation over
          encrypted bits. It is maintained by Zama and is used in production FHE applications.
        </p>
      </section>

      {/* Plaintext vs Ciphertext */}
      <section>
        <h3 className="text-base font-bold text-slate-800 mb-3">Plaintext vs. Ciphertext</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="font-semibold text-amber-800 mb-1">Plaintext</p>
            <p className="text-amber-700">
              A raw bit — <code className="font-mono">0</code> or{" "}
              <code className="font-mono">1</code>. Human-readable and meaningful.
              For blood types: <code className="font-mono">A+ = 101</code>.
            </p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
            <p className="font-semibold text-emerald-400 mb-1">Ciphertext</p>
            <p className="text-slate-300">
              An encrypted representation. Looks like random bytes. Statistically
              indistinguishable from noise without the secret key.{" "}
              <span className="text-emerald-400 font-mono">≈ 1–4 KB per boolean bit.</span>
            </p>
          </div>
        </div>
      </section>

      {/* Secret key vs eval key */}
      <section>
        <h3 className="text-base font-bold text-slate-800 mb-3">
          Secret Key vs. Evaluation Key
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
            <p className="font-semibold text-brand-700 mb-1">ClientKey (secret)</p>
            <ul className="text-brand-700 space-y-1 text-xs">
              <li>• Enables <strong>encryption</strong> of plaintexts.</li>
              <li>• Enables <strong>decryption</strong> of results.</li>
              <li>• Must never leave the client device.</li>
              <li>• If compromised, all ciphertexts are broken.</li>
            </ul>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="font-semibold text-slate-700 mb-1">ServerKey (evaluation)</p>
            <ul className="text-slate-700 space-y-1 text-xs">
              <li>• Enables <strong>homomorphic gates</strong> (NOT, AND, OR).</li>
              <li>• Cannot decrypt — learning nothing from it.</li>
              <li>• Can be shared publicly.</li>
              <li>• Large (10–200 MB for production parameters).</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Why server can compute without decrypting */}
      <section>
        <h3 className="text-base font-bold text-slate-800 mb-3">
          Why Can the Server Compute Without Decrypting?
        </h3>
        <p>
          TFHE works by representing encrypted bits as polynomials over a torus (ℝ/ℤ).
          Boolean gate operations (NOT, AND, OR) correspond to polynomial operations
          that can be evaluated using the ServerKey. The result is a new polynomial
          that encodes the gate output — still encrypted, and only decodable with the
          ClientKey.
        </p>
        <p className="mt-2">
          This is different from traditional encryption, where the server would need
          to decrypt inputs to compute on them. With FHE, the computation happens
          in "encrypted space" — the server sees only noise.
        </p>
      </section>
    </div>
  );
}
