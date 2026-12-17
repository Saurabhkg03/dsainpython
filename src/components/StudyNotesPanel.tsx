"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Code2,
  Lightbulb,
  PlayCircle,
  Sparkles,
  Terminal,
} from "lucide-react";
import { PythonCodeBlock } from "@/components/PythonCodeBlock";
import type { NoteDifficulty, VideoStudyNote } from "@/types/tracker";

export function getDifficultyBadgeClasses(difficulty: NoteDifficulty): string {
  switch (difficulty) {
    case "Easy":
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
    case "Medium":
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
    case "Hard":
      return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
    default:
      return "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30";
  }
}

interface StudyNotesPanelProps {
  note: VideoStudyNote | null;
  loading?: boolean;
  variant?: "full" | "table" | "card";
  onOpenFullModal?: () => void;
  onShowToast?: (msg: string) => void;
}

export function StudyNotesPanel({
  note,
  loading = false,
  variant = "full",
  onOpenFullModal,
  onShowToast,
}: StudyNotesPanelProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showCardTheory, setShowCardTheory] = useState(false);
  const [showProblem, setShowProblem] = useState(variant === "full");

  useEffect(() => {
    if (!note) return;
    const optIdx = note.approaches.findIndex((a) => a.isOptimal);
    setSelectedIdx(optIdx >= 0 ? optIdx : 0);
    setShowCardTheory(false);
    setShowProblem(variant === "full");
  }, [note?.id, variant]);

  if (loading) {
    return (
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c] flex items-center gap-2.5 text-xs font-mono text-slate-500 dark:text-zinc-400">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Loading Python code &amp; study notes...</span>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c] text-xs text-slate-500 dark:text-zinc-400">
        No built-in study notes available for this custom video yet. Use Personal Notes below to add your own!
      </div>
    );
  }

  const approaches = note.approaches || [];
  const active = approaches[selectedIdx] || approaches[0];

  if (variant === "card") {
    return (
      <div className="pt-3 mt-1 border-t border-slate-200 dark:border-[#26262c] space-y-2.5">
        {/* Approach Pills */}
        {approaches.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {approaches.map((ap, idx) => (
              <button
                key={`${ap.label}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                  idx === selectedIdx
                    ? ap.isOptimal
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                      : "bg-indigo-500/15 border-indigo-500/40 text-indigo-600 dark:text-indigo-400"
                    : "bg-slate-100 dark:bg-[#1a1a20] border-slate-200 dark:border-[#26262c] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
                }`}
              >
                {ap.isOptimal ? "★ " : ""}
                {ap.label}
              </button>
            ))}
          </div>
        )}

        {active && (
          <>
            <p className="text-[11.5px] leading-relaxed text-slate-600 dark:text-zinc-300 bg-slate-50 dark:bg-[#111115] px-2.5 py-2 rounded-lg border border-slate-200/80 dark:border-[#26262c]">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Idea: </span>
              {active.intuition}
            </p>
            <PythonCodeBlock
              code={active.code}
              label={active.label}
              timeComplexity={active.timeComplexity}
              spaceComplexity={active.spaceComplexity}
              isOptimal={active.isOptimal}
              maxHeightClass="max-h-[260px]"
              onExpandFull={onOpenFullModal}
              onCopied={() => onShowToast?.("Python code copied!")}
            />
          </>
        )}

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setShowCardTheory((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            {showCardTheory ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Hide Dry Run &amp; Notes
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> Dry Run, Takeaways &amp; Edge Cases
              </>
            )}
          </button>
          {onOpenFullModal && (
            <button
              type="button"
              onClick={onOpenFullModal}
              className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Full View →
            </button>
          )}
        </div>

        {showCardTheory && (
          <div className="space-y-2 text-[11.5px] bg-slate-50 dark:bg-[#101014] p-3 rounded-xl border border-slate-200 dark:border-[#26262c]">
            <div>
              <div className="font-semibold text-slate-700 dark:text-zinc-200 mb-1">
                Key Takeaways
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-zinc-300">
                {note.keyTakeaways.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            {note.dryRun && (
              <div>
                <div className="font-semibold text-slate-700 dark:text-zinc-200 mb-1">
                  Dry Run
                </div>
                <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-600 dark:text-zinc-300 bg-white dark:bg-[#0b0d12] p-2 rounded-lg border border-slate-200 dark:border-[#26262c]">
                  {note.dryRun}
                </pre>
              </div>
            )}
            {note.edgeCases.length > 0 && (
              <div>
                <div className="font-semibold text-amber-600 dark:text-amber-400 mb-1">
                  Edge Cases
                </div>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-zinc-300">
                  {note.edgeCases.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Full & Table expanded view (spacious, code-first)
  return (
    <div className="space-y-5">
      {/* Top Meta + Problem Brief */}
      <div className="rounded-xl bg-slate-50 dark:bg-[#101014] border border-slate-200 dark:border-[#26262c] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center flex-wrap gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getDifficultyBadgeClasses(
                note.difficulty
              )}`}
            >
              {note.difficulty}
            </span>
            <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              {note.pattern}
            </span>
            <span className="px-2.5 py-0.5 rounded-md text-xs font-mono bg-slate-200/70 dark:bg-[#1d1d24] text-slate-700 dark:text-zinc-300">
              Time: {note.optimalTime}
            </span>
            <span className="px-2.5 py-0.5 rounded-md text-xs font-mono bg-slate-200/70 dark:bg-[#1d1d24] text-slate-700 dark:text-zinc-300">
              Space: {note.optimalSpace}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowProblem((p) => !p)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:text-emerald-500 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>{showProblem ? "Hide Problem Summary" : "Show Problem Summary"}</span>
          </button>
        </div>

        <p className="text-sm font-medium text-slate-800 dark:text-zinc-100 leading-relaxed">
          {note.quickSummary}
        </p>

        {showProblem && note.problemSummary && (
          <div className="pt-3 border-t border-slate-200/80 dark:border-[#26262c]">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
              {note.problemSummary}
            </pre>
          </div>
        )}
      </div>

      {/* HERO SECTION: Python Approaches & Code */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-zinc-200">
            <Code2 className="w-4 h-4 text-emerald-500" />
            <span>Python Solutions ({approaches.length})</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {approaches.map((ap, idx) => (
              <button
                key={`${ap.label}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-3 py-1.5 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer ${
                  idx === selectedIdx
                    ? ap.isOptimal
                      ? "bg-emerald-600 text-white border-emerald-500 shadow-sm"
                      : "bg-indigo-600 text-white border-indigo-500 shadow-sm"
                    : "bg-white dark:bg-[#1a1a20] border-slate-200 dark:border-[#26262c] text-slate-600 dark:text-zinc-300 hover:border-slate-400"
                }`}
              >
                {ap.isOptimal ? "★ " : ""}
                {ap.label}
              </button>
            ))}
          </div>
        </div>

        {active && (
          <div className="space-y-3">
            <div className="px-4 py-3 rounded-xl bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08] border border-emerald-500/20 text-sm text-slate-700 dark:text-zinc-200 leading-relaxed">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                Approach Intuition:{" "}
              </span>
              {active.intuition}
            </div>

            <PythonCodeBlock
              code={active.code}
              label={active.label}
              timeComplexity={active.timeComplexity}
              spaceComplexity={active.spaceComplexity}
              isOptimal={active.isOptimal}
              maxHeightClass={variant === "table" ? "max-h-[460px]" : "max-h-[560px]"}
              onCopied={() => onShowToast?.("Python code copied to clipboard!")}
            />
          </div>
        )}
      </div>

      {/* Structured Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Key Takeaways */}
          <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-[#101014] border border-slate-200 dark:border-[#26262c] space-y-3">
          <h4 className="text-base font-semibold text-slate-700 dark:text-zinc-100 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            Key Takeaways &amp; Mental Model
          </h4>
          <ul className="space-y-2.5 text-[15px] leading-7 text-slate-600 dark:text-zinc-300">
            {note.keyTakeaways.map((tip, i) => (
              <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                <span className="text-emerald-500 font-bold mt-0.5">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Dry Run */}
          <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-[#101014] border border-slate-200 dark:border-[#26262c] space-y-3">
          <h4 className="text-base font-semibold text-slate-700 dark:text-zinc-100 flex items-center gap-2">
            <PlayCircle className="w-4 h-4 text-indigo-500" />
            Step-by-Step Dry Run
          </h4>
          <pre className="whitespace-pre-wrap font-mono text-sm leading-7 text-slate-600 dark:text-zinc-300 bg-white dark:bg-[#0b0d12] p-3.5 rounded-lg border border-slate-200 dark:border-[#26262c]">
            {note.dryRun}
          </pre>
        </div>

        {/* Edge Cases */}
          <div className="p-4 sm:p-5 rounded-xl bg-amber-500/[0.05] dark:bg-amber-500/[0.06] border border-amber-500/20 space-y-3">
          <h4 className="text-base font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Edge Cases to Watch
          </h4>
          <ul className="space-y-2.5 text-[15px] leading-7 text-slate-700 dark:text-zinc-300">
            {note.edgeCases.map((ec, i) => (
              <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                <span className="text-amber-500 font-mono text-xs mt-1">!</span>
                <span>{ec}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Python Tips */}
          <div className="p-4 sm:p-5 rounded-xl bg-sky-500/[0.05] dark:bg-sky-500/[0.06] border border-sky-500/20 space-y-3">
          <h4 className="text-base font-semibold text-sky-700 dark:text-sky-300 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-sky-500" />
            Python Tips &amp; Gotchas
          </h4>
          <ul className="space-y-2.5 text-[15px] leading-7 text-slate-700 dark:text-zinc-300">
            {note.pythonTips.map((pt, i) => (
              <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-1" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
