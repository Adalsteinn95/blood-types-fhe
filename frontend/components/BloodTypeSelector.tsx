"use client";

import { ALL_BLOOD_TYPES, BLOOD_TYPE_BITS, bitsToString } from "@/lib/bloodTypes";
import type { BloodType } from "@/types";
import clsx from "clsx";

interface Props {
  label: string;
  value: BloodType;
  onChange: (bt: BloodType) => void;
  disabled?: boolean;
}

export function BloodTypeSelector({ label, value, onChange, disabled }: Props) {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-slate-600 uppercase tracking-wider">
        {label}
      </label>
      <div className="grid grid-cols-4 gap-2">
        {ALL_BLOOD_TYPES.map((bt) => {
          const bits = BLOOD_TYPE_BITS[bt];
          const selected = bt === value;
          return (
            <button
              key={bt}
              onClick={() => onChange(bt)}
              disabled={disabled}
              className={clsx(
                "flex flex-col items-center py-3 px-2 rounded-xl border-2 transition-all duration-150",
                "focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2",
                selected
                  ? "border-brand-500 bg-brand-50 text-brand-700 shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:bg-brand-50/50",
                disabled && "opacity-50 cursor-not-allowed"
              )}
            >
              <span className="text-lg font-bold">{bt}</span>
              <span className="text-[10px] font-mono mt-1 text-slate-400">
                {bitsToString(bits)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
