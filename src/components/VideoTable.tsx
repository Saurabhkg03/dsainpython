"use client";

import { Fragment } from "react";
import { ChevronDown, ChevronUp, Code2, Maximize2, NotebookPen, Star } from "lucide-react";
import { ArticlePill, PlatformPill } from "@/components/ResourceBadges";
import { StudyNotesPanel, getDifficultyBadgeClasses } from "@/components/StudyNotesPanel";
import { getYoutubeId } from "@/lib/tracker-utils";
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
    <section className="rounded-2xl overflow-hidden bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[860px]">
        <thead>
          <tr className="border-b border-slate-200 dark:border-[#26262c] text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 bg-slate-50 dark:bg-[#121216]">
            <th className="py-3 px-4 w-12 text-center">Done</th>
            <th className="py-3 px-3 w-16">Part</th>
            <th className="py-3 px-3">Video, Pattern &amp; Quick Summary</th>
            <th className="py-3 px-3 w-20">Time</th>
            <th className="py-3 px-3">Resources &amp; Code</th>
            <th className="py-3 px-3 w-20 text-center">Solved</th>
            <th className="py-3 px-4 w-24 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-[#26262c] text-sm">
          {videos.map((v) => {
            const isWatched = !!state.watched[v.id];
            const isSolved = !!state.solved[v.id];
            const isStarred = !!state.starred[v.id];
            const hasPersonalNotes = !!(state.notes[v.id] && state.notes[v.id].trim());
            const meta = notesMetaMap[v.id];
            const isExpanded = !!expandedIds[v.id];
            const fullNote = notesCache[v.id] || null;
            const isNoteLoading = !!loadingNotes[v.id];
            const ytId = getYoutubeId(v);

            return (
              <Fragment key={v.id}>
                <tr
                  className={`hover:bg-slate-50 dark:hover:bg-[#1d1d23] transition-colors ${
                    isExpanded ? "bg-emerald-500/[0.04] dark:bg-emerald-500/[0.05]" : ""
                  } ${isWatched && !isExpanded ? "opacity-75" : ""}`}
                >
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      aria-label={`Mark ${v.title} as watched`}
                      checked={isWatched}
                      onChange={() => onToggleWatched(v.id)}
                      className="w-5 h-5 accent-emerald-500 cursor-pointer"
                    />
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-zinc-400">
                    #{v.part}
                  </td>
                  <td className="py-3 px-3 max-w-md">
                    <div
                      onClick={() => onOpenPlayer(v.id)}
                      className="font-medium cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                    >
                      {v.title}
                    </div>
                    <div className="flex items-center flex-wrap gap-1.5 mt-1">
                      <span className="text-[11px] text-indigo-600 dark:text-indigo-400">
                        {v.topic}
                        {v.subtopic && v.subtopic !== v.topic ? ` · ${v.subtopic}` : ""}
                      </span>
                      {meta && (
                        <>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-semibold border ${getDifficultyBadgeClasses(
                              meta.difficulty
                            )}`}
                          >
                            {meta.difficulty}
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-slate-100 dark:bg-[#22222a] text-slate-600 dark:text-zinc-300">
                            {meta.pattern}
                          </span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-zinc-400">
                    {v.duration || "—"}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {meta && (
                        <button
                          type="button"
                          onClick={() => onToggleExpandNote(v.id)}
                          aria-expanded={isExpanded}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                            isExpanded
                              ? "bg-emerald-600 text-white border-emerald-500"
                              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/20"
                          }`}
                        >
                          <Code2 className="w-3 h-3" />
                          <span>Code &amp; Notes</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      )}
                      <PlatformPill video={v} />
                      <ArticlePill video={v} />
                      <a
                        href={`https://www.youtube.com/watch?v=${ytId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-[#26262c] text-slate-600 dark:text-zinc-300 hover:text-red-500"
                      >
                        YT
                      </a>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center">
                    {v.problemUrl ? (
                      <input
                        type="checkbox"
                        checked={isSolved}
                        onChange={() => onToggleSolved(v.id)}
                        className="w-4 h-4 accent-indigo-500 cursor-pointer"
                      />
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-zinc-600">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenPlayer(v.id, true)}
                        title="My Personal Notes"
                        className="relative p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-[#26262c] text-slate-500 dark:text-zinc-400 cursor-pointer"
                      >
                        <NotebookPen className="w-4 h-4" />
                        {hasPersonalNotes && (
                          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStar(v.id)}
                        title="Revision Star"
                        className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-[#26262c] cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            isStarred
                              ? "text-amber-400 fill-amber-400"
                              : "text-slate-400 dark:text-zinc-500"
                          }`}
                        />
                      </button>
                    </div>
                  </td>
                </tr>

                {isExpanded && (
                  <tr className="bg-slate-50/70 dark:bg-[#101014]">
                    <td colSpan={7} className="p-4 sm:p-5 border-t border-emerald-500/20">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                          <Code2 className="w-4 h-4" />
                          Part {v.part} — Python Solutions &amp; Notes
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenNotesModal(v.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white dark:bg-[#1a1a20] border border-slate-200 dark:border-[#26262c] hover:border-emerald-500/50 cursor-pointer"
                          >
                            <Maximize2 className="w-3 h-3" />
                            Full Modal
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleExpandNote(v.id)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-200/70 dark:bg-[#26262c] cursor-pointer"
                          >
                            Collapse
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
