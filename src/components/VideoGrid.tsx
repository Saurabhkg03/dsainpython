"use client";

import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Code2,
  Maximize2,
  NotebookPen,
  Play,
  Star,
} from "lucide-react";
import { getTopicDotClass } from "@/components/FilterControls";
import { ArticlePill, PlatformPill } from "@/components/ResourceBadges";
import { StudyNotesPanel, getDifficultyBadgeClasses } from "@/components/StudyNotesPanel";
import { getYoutubeId } from "@/lib/tracker-utils";
import type {
  TrackerState,
  VideoItem,
  VideoStudyNote,
  VideoStudyNoteMeta,
} from "@/types/tracker";

interface VideoGridProps {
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

export function VideoGrid({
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
}: VideoGridProps) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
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
        const thumbUrl = `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`;

        return (
          <article
            key={v.id}
            className={`video-card group rounded-2xl overflow-hidden bg-white dark:bg-[#131318] border flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
              isExpanded
                ? "sm:col-span-2 lg:col-span-3 border-violet-500/45 shadow-xl shadow-violet-500/10"
                : isWatched
                ? "border-emerald-500/30 dark:border-emerald-500/25"
                : "border-slate-200/80 dark:border-white/[0.07] hover:border-violet-500/35 hover:shadow-lg hover:shadow-violet-500/[0.06]"
            }`}
          >
            <div className={isExpanded ? "grid grid-cols-1 lg:grid-cols-12" : "flex flex-col flex-1"}>
              {/* Main Card Column */}
              <div
                className={
                  isExpanded
                    ? "lg:col-span-4 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-white/[0.07]"
                    : "flex flex-col flex-1"
                }
              >
                <div className="flex flex-col flex-1">
                  {/* Thumbnail */}
                  <div
                    onClick={() => onOpenPlayer(v.id)}
                    className="relative aspect-video bg-zinc-900 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={thumbUrl}
                      alt={v.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = `https://placehold.co/480x270/131318/a1a1aa?text=Part+${v.part}`;
                      }}
                      className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${
                        isWatched ? "opacity-75" : ""
                      }`}
                    />

                    {/* Subtle gradient vignette for badge legibility */}
                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 to-transparent pointer-events-none" />

                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-black/65 text-white backdrop-blur-md ring-1 ring-inset ring-white/15">
                      #{v.part}
                    </span>

                    {isWatched && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500 text-white shadow-sm">
                        <Check className="w-3 h-3" /> Done
                      </span>
                    )}

                    {v.duration && (
                      <span className="absolute bottom-2 right-2.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-medium bg-black/75 text-white backdrop-blur-sm">
                        {v.duration}
                      </span>
                    )}

                    <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-white/95 text-zinc-900 flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                        <Play className="w-4 h-4 fill-zinc-900 ml-0.5" />
                      </span>
                    </div>
                  </div>

                  {/* Clean Card Body */}
                  <div className="p-4 flex flex-col flex-1 gap-2.5">
                    {/* Meta line: topic dot + topic + difficulty + star */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-zinc-400 truncate">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getTopicDotClass(v.topic)}`} />
                          <span className="truncate">{v.topic}</span>
                        </span>
                        {meta && (
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold border shrink-0 leading-none ${getDifficultyBadgeClasses(
                              meta.difficulty
                            )}`}
                          >
                            {meta.difficulty}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleStar(v.id)}
                        title={isStarred ? "Remove from revision" : "Save for revision"}
                        className="p-1 -mr-1 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            isStarred
                              ? "text-amber-400 fill-amber-400"
                              : "text-slate-300 dark:text-zinc-600 hover:text-amber-400"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Title */}
                    <h3
                      onClick={() => onOpenPlayer(v.id)}
                      className={`text-[14px] font-semibold leading-snug cursor-pointer hover:text-violet-600 dark:hover:text-violet-300 transition-colors line-clamp-2 ${
                        isWatched ? "text-slate-500 dark:text-zinc-400" : "text-slate-900 dark:text-zinc-100"
                      }`}
                    >
                      {v.title}
                    </h3>

                    {/* Subtle Pattern Line (no extra box!) */}
                    {meta?.pattern && (
                      <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 truncate">
                        {meta.pattern}
                      </p>
                    )}

                    {/* Focused Action Row: max 2-3 high-signal links */}
                    <div className="flex items-center justify-between gap-2 pt-1.5 mt-auto">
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

                      <button
                        type="button"
                        onClick={() => onOpenPlayer(v.id, true)}
                        title={hasPersonalNotes ? "View / edit your notes" : "Add personal note"}
                        className={`relative p-1.5 rounded-full transition-colors cursor-pointer shrink-0 ${
                          hasPersonalNotes
                            ? "text-fuchsia-500 bg-fuchsia-500/10"
                            : "text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                        }`}
                      >
                        <NotebookPen className="w-3.5 h-3.5" />
                        {hasPersonalNotes && (
                          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-fuchsia-500" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Ultra-clean Footer */}
                <div className="px-4 py-2.5 border-t border-slate-100 dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.015] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-pressed={isWatched}
                    onClick={() => onToggleWatched(v.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11.5px] font-medium transition-colors cursor-pointer select-none ${
                      isWatched
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-500/25 hover:bg-emerald-500/20"
                        : "text-slate-600 dark:text-zinc-300 hover:bg-slate-200/60 dark:hover:bg-white/[0.06]"
                    }`}
                  >
                    {isWatched ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-zinc-500" />
                    )}
                    <span>{isWatched ? "Watched" : "Mark watched"}</span>
                  </button>

                  {v.problemUrl ? (
                    <button
                      type="button"
                      aria-pressed={isSolved}
                      onClick={() => onToggleSolved(v.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11.5px] font-medium transition-colors cursor-pointer select-none ${
                        isSolved
                          ? "bg-violet-500/15 text-violet-700 dark:text-violet-300 ring-1 ring-inset ring-violet-500/30 hover:bg-violet-500/25"
                          : "text-slate-500 dark:text-zinc-400 hover:bg-slate-200/60 dark:hover:bg-white/[0.06]"
                      }`}
                    >
                      {isSolved ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-zinc-500" />
                      )}
                      <span>Solved</span>
                    </button>
                  ) : (
                    <span className="text-[10.5px] font-mono text-slate-400 dark:text-zinc-500 px-2">
                      Concept
                    </span>
                  )}
                </div>
              </div>

              {/* Expanded Inline Code & Notes Drawer */}
              {isExpanded && (
                <div className="lg:col-span-8 p-4 sm:p-6 bg-slate-50/60 dark:bg-[#0f0f14] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-white/[0.07]">
                    <span className="text-xs font-semibold text-violet-600 dark:text-violet-300 flex items-center gap-1.5">
                      <Code2 className="w-4 h-4" />
                      Part {v.part} · Python Solutions &amp; Study Notes
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenNotesModal(v.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white dark:bg-[#1a1a22] ring-1 ring-inset ring-slate-200 dark:ring-white/[0.1] hover:ring-violet-500/40 transition-colors cursor-pointer"
                      >
                        <Maximize2 className="w-3 h-3" />
                        Full view
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleExpandNote(v.id)}
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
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
                </div>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
