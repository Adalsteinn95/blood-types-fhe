"use client";

import { BLOOD_TYPE_BITS, compatibilityExplanation } from "@/lib/bloodTypes";
import type { BloodType } from "@/types";
import clsx from "clsx";

interface Props {
  donor: BloodType;
  recipient: BloodType;
}

function BitRow({
  label,
  value,
  note,
}: {
  label: string;
  value: boolean;
  note: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={clsx(
          "w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-sm border-2",
          value
            ? "bg-brand-100 border-brand-400 text-brand-700"
            : "bg-slate-100 border-slate-300 text-slate-500"
        )}
      >
        {value ? "1" : "0"}
      </span>
      <div>
        <span className="font-semibold text-sm text-slate-700">{label}</span>
        <span className="ml-2 text-xs text-slate-400">{note}</span>
      </div>
    </div>
  );
}

function BloodTypeCard({
  label,
  bloodType,
}: {
  label: string;
  bloodType: BloodType;
}) {
  const bits = BLOOD_TYPE_BITS[bloodType];
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <span className="text-2xl font-black text-brand-600">{bloodType}</span>
      </div>
      <div className="space-y-2">
        <BitRow label="A antigen" value={bits.a}  note="bit 2" />
        <BitRow label="B antigen" value={bits.b}  note="bit 1" />
        <BitRow label="Rh factor" value={bits.rh} note="bit 0" />
      </div>
      <div className="pt-2 border-t border-slate-100">
        <p className="font-mono text-xs text-slate-500">
          Binary:{" "}
          <span className="font-bold text-slate-700">
            {bits.a ? "1" : "0"}
            {bits.b ? "1" : "0"}
            {bits.rh ? "1" : "0"}
          </span>
        </p>
      </div>
    </div>
  );
}

export function PlaintextPanel({ donor, recipient }: Props) {
  const explanation = compatibilityExplanation(donor, recipient);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BloodTypeCard label="Donor" bloodType={donor} />
        <BloodTypeCard label="Recipient" bloodType={recipient} />
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
        <h4 className="text-sm font-semibold text-amber-800 mb-2">
          Compatibility Rule (Boolean Logic)
        </h4>
        <pre className="font-mono text-xs text-amber-700 whitespace-pre-wrap leading-relaxed">
          compatible =
            (!donorA  || recipientA)  &amp;&amp;
            (!donorB  || recipientB)  &amp;&amp;
            (!donorRh || recipientRh)
        </pre>
        <div className="mt-3 pt-3 border-t border-amber-200 space-y-1">
          {explanation.split("\n").map((line, i) => (
            <p key={i} className="text-xs text-amber-700">
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
