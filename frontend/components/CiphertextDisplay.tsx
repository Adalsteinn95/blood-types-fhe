"use client";

import { useState } from "react";
import { copyToClipboard, b64SizeLabel } from "@/lib/formatters";
import { Copy, Check, ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  label: string;
  value: string;
  note?: string;
}

export function CiphertextDisplay({ label, value, note }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const preview = value.slice(0, 80) + (value.length > 80 ? "..." : "");

  async function handleCopy() {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-700">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-xs font-mono font-semibold text-slate-300">
            {label}
          </span>
          <span className="text-xs text-slate-500">{b64SizeLabel(value)}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="text-slate-400 hover:text-slate-200 transition-colors p-1"
            title="Copy ciphertext"
          >
            {copied ? (
              <Check size={14} className="text-emerald-400" />
            ) : (
              <Copy size={14} />
            )}
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-slate-400 hover:text-slate-200 transition-colors p-1"
            title={expanded ? "Collapse" : "Expand"}
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <p className="font-mono text-xs text-emerald-400 break-all leading-relaxed">
          {expanded ? value : preview}
        </p>
        {note && (
          <p className="mt-2 text-xs text-slate-500 italic">{note}</p>
        )}
      </div>
    </div>
  );
}
