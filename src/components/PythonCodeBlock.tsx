"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Maximize2, WrapText } from "lucide-react";
import { tokenizePythonLines, type PythonTokenType } from "@/lib/python-highlight";

const TOKEN_CLASSES: Record<PythonTokenType, string> = {
  comment: "text-zinc-500 italic",
  string: "text-amber-300",
  keyword: "text-fuchsia-400 font-medium",
  builtin: "text-cyan-300",
  type: "text-emerald-300",
  number: "text-orange-300",
  decorator: "text-yellow-300",
  function: "text-sky-300",
  operator: "text-pink-300/90",
  plain: "text-zinc-100",
};

interface PythonCodeBlockProps {
  code: string;
  label?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  isOptimal?: boolean;
  maxHeightClass?: string;
  onExpandFull?: () => void;
  onCopied?: () => void;
}

export function PythonCodeBlock({
  code,
  label,
  timeComplexity,
  spaceComplexity,
  isOptimal,
  maxHeightClass = "max-h-[520px]",
  onExpandFull,
  onCopied,
}: PythonCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [wrap, setWrap] = useState(false);

  const lines = useMemo(() => tokenizePythonLines(code), [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 1600);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-800/80 dark:border-white/[0.08] bg-[#0c0e14] text-zinc-100 shadow-sm">
      {/* Code Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#12151f] border-b border-white/[0.07]">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-sky-500/15 text-sky-300 ring-1 ring-inset ring-sky-500/25">
            Python 3
          </span>
          {label && (
            <span className="text-xs font-medium text-zinc-200 truncate">{label}</span>
          )}
          {isOptimal && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-500/25">
              Optimal
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          {timeComplexity && (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-violet-500/15 text-violet-300 ring-1 ring-inset ring-violet-500/25">
              T: {timeComplexity}
            </span>
          )}
          {spaceComplexity && (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-teal-500/15 text-teal-300 ring-1 ring-inset ring-teal-500/25">
              S: {spaceComplexity}
            </span>
          )}

          <button
            type="button"
            onClick={() => setWrap((w) => !w)}
            title={wrap ? "Disable line wrap" : "Wrap long lines"}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              wrap
                ? "bg-white/15 text-white"
                : "text-zinc-400 hover:text-zinc-100 hover:bg-white/10"
            }`}
          >
            <WrapText className="w-3.5 h-3.5" />
          </button>

          {onExpandFull && (
            <button
              type="button"
              onClick={onExpandFull}
              title="Open full notes & video view"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/10 hover:bg-white/15 text-zinc-100 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Lines */}
      <div
        className={`overflow-auto ${maxHeightClass} py-3 text-[13px] sm:text-[13.5px] font-mono leading-[1.7]`}
        style={{ fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' }}
      >
        <pre className="m-0 font-mono" style={{ fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' }}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((tokens, idx) => (
              <tr key={idx} className="hover:bg-white/[0.035]">
                <td className="select-none text-right pr-3.5 pl-4 text-[11px] text-zinc-600 w-10 align-top tabular-nums">
                  {idx + 1}
                </td>
                <td
                  className={`pr-4 align-top ${
                    wrap ? "whitespace-pre-wrap break-words" : "whitespace-pre"
                  }`}
                >
                  {tokens.length === 0 ? (
                    <span>{"\u200b"}</span>
                  ) : (
                    tokens.map((tok, tIdx) => (
                      <span key={tIdx} className={TOKEN_CLASSES[tok.type]}>
                        {tok.value}
                      </span>
                    ))
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </pre>
      </div>
    </div>
  );
}
