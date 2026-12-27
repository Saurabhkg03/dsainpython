"use client";

import { Fragment } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, Circle, Code2, Maximize2, NotebookPen, Star } from "lucide-react";
import { getTopicDotClass } from "@/components/FilterControls";
import { ArticlePill, PlatformPill } from "@/components/ResourceBadges";
import { StudyNotesPanel, getDifficultyBadgeClasses } from "@/components/StudyNotesPanel";
import type {
  TrackerState,
  VideoItem,
  VideoStudyNote,
  VideoStudyNoteMeta,
} from "@/types/tracker";

interface VideoTableProps {
  videos: VideoItem[];
  state: TrackerState;
  notesMetaMap: Record<string, VideoStudyNoteMeta>;
  notesCache: Record<string, VideoStudyNote>;
  loadingNotes: Record<string, boolean>;
  expandedIds: Record<string, boolean>;
  onToggleExpandNote: (id: string) => void;
  onOpenNotesModal: (id: string) => void;
  onOpenPlayer: (id: string, focusNotes?: boolean) => void;
  onToggleWatched: (id: string) => void;
  onToggleSolved: (id: string) => void;
  onToggleStar: (id: string) => void;
  onShowToast: (msg: string) => void;
}

export function VideoTable({
  videos,
  state,
  notesMetaMap,
  notesCache,
  loadingNotes,
  expandedIds,
  onToggleExpandNote,
  onOpenNotesModal,
  onOpenPlayer,
  onToggleWatched,
  onToggleSolved,
  onToggleStar,
  onShowToast,
}: VideoTableProps) {
  return (
    <section className="rounded-2xl overflow-hidden bg-white dark:bg-[#131318] border border-slate-200/80 dark:border-white/[0.07] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <table className="w-full text-left border-collapse min-w-[780px]">
        <thead>
          <tr className="border-b border-slate-200/80 dark:border-white/[0.07] text-[10.5px] font-mono uppercase tracking-wider text-slate-400 dark:text-zinc-500 bg-slate-50/70 dark:bg-white/[0.02]">
            <th className="py-3 px-4 w-12 text-center">Done</th>
            <th className="py-3 px-3 w-14">#</th>
            <th className="py-3 px-3">Lesson</th>
            <th className="py-3 px-3 w-24">Level</th>
            <th className="py-3 px-3 w-20">Time</th>
            <th className="py-3 px-3">Quick Links</th>
            <th className="py-3 px-3 w-20 text-center">Solved</th>
            <th className="py-3 px-4 w-20 text-right"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05] text-sm">
          {videos.map((v) => {
            const isWatched = !!state.watched[v.id];
            const isSolved = !!state.solved[v.id];
            const isStarred = !!state.starred[v.id];
            const hasPersonalNotes = !!(state.notes[v.id] && state.notes[v.id].trim());
            const meta = notesMetaMap[v.id];
            const isExpanded = !!expandedIds[v.id];
            const fullNote = notesCache[v.id] || null;
            const isNoteLoading = !!loadingNotes[v.id];

            return (
              <Fragment key={v.id}>
                <tr
                  className={`transition-colors ${
                    isExpanded
                      ? "bg-violet-500/[0.05]"
                      : "hover:bg-slate-50/80 dark:hover:bg-white/[0.025]"
                  } ${isWatched && !isExpanded ? "opacity-70" : ""}`}
                >
                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => onToggleWatched(v.id)}
                      aria-label={`Mark ${v.title} as watched`}
                      className={`inline-flex items-center justify-center rounded-full cursor-pointer transition-colors ${
                        isWatched
                          ? "text-emerald-500 hover:text-emerald-400"
                          : "text-slate-300 dark:text-zinc-600 hover:text-emerald-500"
                      }`}
                    >
                      {isWatched ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-xs tabular-nums text-slate-400 dark:text-zinc-500">
                    {v.part}
                  </td>
                  <td className="py-3.5 px-3 max-w-md">
                    <div
                      onClick={() => onOpenPlayer(v.id)}
                      className="text-[13.5px] font-medium cursor-pointer hover:text-violet-600 dark:hover:text-violet-300 transition-colors leading-snug"
                    >
                      {v.title}
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${getTopicDotClass(v.topic)}`} />
                        {v.topic}
                      </span>
                      {meta?.pattern && (
                        <>
                          <span className="text-slate-300 dark:text-zinc-700">·</span>
                          <span className="truncate">{meta.pattern}</span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    {meta ? (
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold border ${getDifficultyBadgeClasses(
                          meta.difficulty
                        )}`}
                      >
                        {meta.difficulty}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-300 dark:text-zinc-600">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-xs tabular-nums text-slate-500 dark:text-zinc-400">
                    {v.duration || "—"}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {meta && (
                        <button
                          type="button"
                          onClick={() => onToggleExpandNote(v.id)}
                          aria-expanded={isExpanded}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                            isExpanded
                              ? "bg-violet-600 text-white"
                              : "bg-violet-500/10 text-violet-700 dark:text-violet-300 ring-1 ring-inset ring-violet-500/20 hover:bg-violet-500/20"
                          }`}
                        >
                          <Code2 className="w-3 h-3" />
                          <span>Code</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      )}
                      <PlatformPill video={v} />
                      {isExpanded && <ArticlePill video={v} />}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    {v.problemUrl ? (
                      <button
                        type="button"
                        onClick={() => onToggleSolved(v.id)}
                        aria-label={`Mark ${v.title} problem as solved`}
                        className={`inline-flex items-center justify-center rounded-full cursor-pointer transition-colors ${
                          isSolved
                            ? "text-violet-500 hover:text-violet-400"
                            : "text-slate-300 dark:text-zinc-600 hover:text-violet-500"
                        }`}
                      >
                        {isSolved ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-300 dark:text-zinc-700">—</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onOpenPlayer(v.id, true)}
                        title="Personal notes"
                        className={`relative p-1.5 rounded-full transition-colors cursor-pointer ${
                          hasPersonalNotes
                            ? "text-fuchsia-500 bg-fuchsia-500/10"
                            : "text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                        }`}
                      >
                        <NotebookPen className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStar(v.id)}
                        title="Save for revision"
                        className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            isStarred
                              ? "text-amber-400 fill-amber-400"
                              : "text-slate-300 dark:text-zinc-600"
                          }`}
                        />
                      </button>
                    </div>
                  </td>
                </tr>

                {isExpanded && (
                  <tr className="bg-slate-50/70 dark:bg-[#0f0f14]">
                    <td colSpan={8} className="p-5 sm:p-6 border-t border-violet-500/20">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="text-xs font-semibold text-violet-600 dark:text-violet-300 flex items-center gap-1.5">
                          <Code2 className="w-4 h-4" />
                          Part {v.part} · Python Solutions &amp; Notes
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenNotesModal(v.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white dark:bg-[#1a1a22] ring-1 ring-inset ring-slate-200 dark:ring-white/[0.1] hover:ring-violet-500/40 cursor-pointer"
                          >
                            <Maximize2 className="w-3 h-3" />
                            Full view
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleExpandNote(v.id)}
                            className="px-2.5 py-1 rounded-full text-[11px] font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.08] cursor-pointer"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                      <StudyNotesPanel
                        note={fullNote}
                        loading={isNoteLoading}
                        variant="table"
                        onShowToast={onShowToast}
                      />
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
