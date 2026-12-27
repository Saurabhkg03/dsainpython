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
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25";
    case "Medium":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25";
    case "Hard":
      return "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25";
    default:
      return "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25";
  }
}

interface StudyNotesPanelProps {
  note: VideoStudyNote | null;
  loading?: boolean;
  variant?: "full" | "table" | "card";
  /** Optional external section lock so PlayerModal can avoid duplicate tab bars */
  section?: "all" | "code" | "notes";
  onOpenFullModal?: () => void;
  onShowToast?: (msg: string) => void;
}

export function StudyNotesPanel({
  note,
  loading = false,
  variant = "full",
  section = "all",
  onOpenFullModal,
  onShowToast,
}: StudyNotesPanelProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showCardTheory, setShowCardTheory] = useState(false);
  const [showProblem, setShowProblem] = useState(false);
  const [internalTab, setInternalTab] = useState<"code" | "notes">("code");

  useEffect(() => {
    if (!note) return;
    const optIdx = note.approaches.findIndex((a) => a.isOptimal);
    setSelectedIdx(optIdx >= 0 ? optIdx : 0);
    setShowCardTheory(false);
    setShowProblem(false);
    setInternalTab("code");
  }, [note?.id, variant]);

  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] flex items-center justify-center gap-2.5 text-xs font-mono text-slate-500 dark:text-zinc-400">
        <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
        <span>Loading Python code &amp; notes...</span>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-dashed border-slate-200 dark:border-white/[0.1] text-center text-xs text-slate-500 dark:text-zinc-400">
        No built-in study notes for this custom video yet. Use <strong className="font-medium text-slate-700 dark:text-zinc-200">My Notes</strong> to save your own!
      </div>
    );
  }

  const approaches = note.approaches || [];
  const active = approaches[selectedIdx] || approaches[0];

  const showCodeSection = section === "code" || (section === "all" && internalTab === "code");
  const showNotesSection = section === "notes" || (section === "all" && internalTab === "notes");

  if (variant === "card") {
    return (
      <div className="pt-3 mt-1 border-t border-slate-200/80 dark:border-white/[0.07] space-y-2.5">
        {approaches.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {approaches.map((ap, idx) => (
              <button
                key={`${ap.label}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                  idx === selectedIdx
                    ? "bg-violet-600 text-white"
                    : "bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.1]"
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
            <p className="text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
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
            className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
          >
            {showCardTheory ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Hide Dry Run &amp; Notes
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> Dry Run &amp; Takeaways
              </>
            )}
          </button>
          {onOpenFullModal && (
            <button
              type="button"
              onClick={onOpenFullModal}
              className="text-[11px] font-medium text-slate-500 hover:text-violet-500 cursor-pointer"
            >
              Full view →
            </button>
          )}
        </div>

        {showCardTheory && (
          <div className="space-y-3 text-xs bg-slate-50 dark:bg-white/[0.02] p-3.5 rounded-xl border border-slate-200/70 dark:border-white/[0.06]">
            <div>
              <div className="font-semibold text-slate-700 dark:text-zinc-200 mb-1">
                Key Takeaways
              </div>
              <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-zinc-300">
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
                <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-600 dark:text-zinc-300 bg-white dark:bg-[#0c0e14] p-2.5 rounded-lg border border-slate-200/70 dark:border-white/[0.06]">
                  {note.dryRun}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Compact Lesson Summary Header (progressive disclosure: full statement on demand) */}
      <div className="rounded-2xl bg-slate-50/80 dark:bg-white/[0.025] border border-slate-200/70 dark:border-white/[0.06] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center flex-wrap gap-1.5">
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getDifficultyBadgeClasses(
                note.difficulty
              )}`}
            >
              {note.difficulty}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-violet-500/10 text-violet-700 dark:text-violet-300">
              {note.pattern}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-slate-200/60 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300">
              Time {note.optimalTime}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-slate-200/60 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300">
              Space {note.optimalSpace}
            </span>
          </div>

          {note.problemSummary && (
            <button
              type="button"
              onClick={() => setShowProblem((p) => !p)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-300 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showProblem ? "Hide details" : "Problem details"}</span>
            </button>
          )}
        </div>

        <p className="text-[13.5px] leading-relaxed text-slate-700 dark:text-zinc-200">
          {note.quickSummary}
        </p>

        {showProblem && note.problemSummary && (
          <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.06]">
            <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-slate-600 dark:text-zinc-300">
              {note.problemSummary}
            </pre>
          </div>
        )}
      </div>

      {/* Internal Segmented Switcher (only when parent doesn't control section) */}
      {section === "all" && (
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] ring-1 ring-inset ring-slate-200/70 dark:ring-white/[0.06]">
          <button
            type="button"
            onClick={() => setInternalTab("code")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              internalTab === "code"
                ? "bg-white dark:bg-[#23232c] text-violet-600 dark:text-violet-300 shadow-sm"
                : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Python Code ({approaches.length})
          </button>
          <button
            type="button"
            onClick={() => setInternalTab("notes")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              internalTab === "notes"
                ? "bg-white dark:bg-[#23232c] text-violet-600 dark:text-violet-300 shadow-sm"
                : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            Notes &amp; Dry Run
          </button>
        </div>
      )}

      {/* SECTION 1: Python Approaches & Code */}
      {showCodeSection && (
        <div className="space-y-3">
          {approaches.length > 1 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {approaches.map((ap, idx) => (
                <button
                  key={`${ap.label}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    idx === selectedIdx
                      ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm shadow-violet-500/20"
                      : "bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.09]"
                  }`}
                >
                  {ap.isOptimal ? "★ " : ""}
                  {ap.label}
                </button>
              ))}
            </div>
          )}

          {active && (
            <div className="space-y-3">
              <div className="px-4 py-3 rounded-xl bg-violet-500/[0.06] dark:bg-violet-500/[0.08] border-l-2 border-violet-500 text-[13.5px] text-slate-700 dark:text-zinc-200 leading-relaxed">
                <span className="font-semibold text-violet-700 dark:text-violet-300">
                  Idea:{" "}
                </span>
                {active.intuition}
              </div>

              <PythonCodeBlock
                code={active.code}
                label={active.label}
                timeComplexity={active.timeComplexity}
                spaceComplexity={active.spaceComplexity}
                isOptimal={active.isOptimal}
                maxHeightClass={variant === "table" ? "max-h-[440px]" : "max-h-[540px]"}
                onCopied={() => onShowToast?.("Python code copied to clipboard!")}
              />
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: Calm Structured Study Notes Grid */}
      {showNotesSection && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] space-y-3">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-500 flex items-center justify-center">
                <Lightbulb className="w-3.5 h-3.5" />
              </span>
              Key Takeaways
            </h4>
            <ul className="space-y-2 text-[13.5px] leading-relaxed text-slate-600 dark:text-zinc-300">
              {note.keyTakeaways.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0 mt-2" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] space-y-3">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-violet-500/15 text-violet-500 flex items-center justify-center">
                <PlayCircle className="w-3.5 h-3.5" />
              </span>
              Dry Run
            </h4>
            <pre className="whitespace-pre-wrap font-mono text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-zinc-300 bg-white dark:bg-[#0c0e14] p-3.5 rounded-xl border border-slate-200/70 dark:border-white/[0.06]">
              {note.dryRun}
            </pre>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-orange-500/[0.04] dark:bg-orange-500/[0.05] border border-orange-500/20 space-y-3">
            <h4 className="text-sm font-semibold text-orange-800 dark:text-orange-300 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-orange-500/15 text-orange-500 flex items-center justify-center">
                <AlertTriangle className="w-3.5 h-3.5" />
              </span>
              Edge Cases
            </h4>
            <ul className="space-y-2 text-[13.5px] leading-relaxed text-slate-700 dark:text-zinc-300">
              {note.edgeCases.map((ec, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0 mt-2" />
                  <span>{ec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-sky-500/[0.04] dark:bg-sky-500/[0.05] border border-sky-500/20 space-y-3">
            <h4 className="text-sm font-semibold text-sky-800 dark:text-sky-300 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-sky-500/15 text-sky-500 flex items-center justify-center">
                <Terminal className="w-3.5 h-3.5" />
              </span>
              Python Tips
            </h4>
            <ul className="space-y-2 text-[13.5px] leading-relaxed text-slate-700 dark:text-zinc-300">
              {note.pythonTips.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-1" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
