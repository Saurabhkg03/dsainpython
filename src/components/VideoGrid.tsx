"use client";

import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Code2,
  ExternalLink,
  Maximize2,
  NotebookPen,
  Play,
  Star,
} from "lucide-react";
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
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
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
            className={`video-card group rounded-2xl overflow-hidden bg-white dark:bg-[#16161a] border transition-all ${
              isExpanded
                ? "sm:col-span-2 lg:col-span-3 border-emerald-500/50 shadow-xl shadow-emerald-500/5"
                : isWatched
                ? "border-emerald-500/35 dark:border-emerald-500/30"
                : "border-slate-200 dark:border-[#26262c]"
            } flex flex-col justify-between`}
          >
            <div className={isExpanded ? "grid grid-cols-1 lg:grid-cols-12" : ""}>
              {/* Left / Top Card Column */}
              <div className={isExpanded ? "lg:col-span-4 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-[#26262c]" : ""}>
                <div>
                  <div
                    onClick={() => onOpenPlayer(v.id)}
                    className="relative aspect-video bg-zinc-900 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={thumbUrl}
                      alt={v.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = `https://placehold.co/480x270/16161a/a1a1aa?text=Part+${v.part}`;
                      }}
                      className={`w-full h-full object-cover ${isWatched ? "opacity-70" : ""}`}
                    />

                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-black/75 text-white backdrop-blur-sm border border-white/10">
                      Part {v.part}
                    </span>

                    {isWatched && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500 text-white shadow-sm">
                        <Check className="w-3 h-3" /> Watched
                      </span>
                    )}

                    {v.duration && (
                      <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-black/80 text-white backdrop-blur-sm">
                        {v.duration}
                      </span>
                    )}

                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-zinc-900 text-xs font-semibold shadow-lg">
                        <Play className="w-3.5 h-3.5 fill-zinc-900" />
                        Watch Here
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 truncate">
                        {v.topic}
                        {v.subtopic && v.subtopic !== v.topic ? ` · ${v.subtopic}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleStar(v.id)}
                        title="Bookmark for Revision"
                        className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#26262c] transition-colors cursor-pointer shrink-0"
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

                    <h3
                      onClick={() => onOpenPlayer(v.id)}
                      className={`text-sm font-semibold leading-snug cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors line-clamp-2 ${
                        isWatched ? "text-slate-500 dark:text-zinc-400" : ""
                      }`}
                    >
                      {v.title}
                    </h3>

                    {/* Pattern & Difficulty Meta Badges */}
                    {meta && (
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold border ${getDifficultyBadgeClasses(
                            meta.difficulty
                          )}`}
                        >
                          {meta.difficulty}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-[#22222a] text-slate-600 dark:text-zinc-300 truncate max-w-[180px]">
                          {meta.pattern}
                        </span>
                      </div>
                    )}

                    {/* Action Pills */}
                    <div className="flex items-center flex-wrap gap-1.5 pt-1">
                      <PlatformPill video={v} />
                      <ArticlePill video={v} />
                      <a
                        href={`https://www.youtube.com/watch?v=${ytId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open on YouTube"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-[#26262c] text-slate-600 dark:text-zinc-300 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        YT
                      </a>

                      {meta && (
                        <button
                          type="button"
                          onClick={() => onToggleExpandNote(v.id)}
                          aria-expanded={isExpanded}
                          title="Show Python code & study notes right under this video"
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                            isExpanded
                              ? "bg-emerald-600 text-white border-emerald-500 shadow-sm"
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

                      <button
                        type="button"
                        onClick={() => onOpenPlayer(v.id, true)}
                        title="My Personal Notes"
                        className="relative inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-[#26262c] text-slate-600 dark:text-zinc-300 hover:text-emerald-500 transition-colors cursor-pointer"
                      >
                        <NotebookPen className="w-3 h-3" />
                        <span>My Notes</span>
                        {hasPersonalNotes && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-slate-100 dark:border-[#26262c] bg-slate-50/60 dark:bg-[#121216] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-pressed={isWatched}
                    onClick={() => onToggleWatched(v.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[36px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer select-none ${
                      isWatched
                        ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25"
                        : "bg-white dark:bg-[#1a1a20] border-slate-200 dark:border-[#2e2e36] text-slate-700 dark:text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400"
                    }`}
                  >
                    {isWatched ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 shrink-0 text-slate-400 dark:text-zinc-500" />
                    )}
                    <span>{isWatched ? "Watched" : "Mark Watched"}</span>
                  </button>

                  {v.problemUrl ? (
                    <label className="inline-flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-xl cursor-pointer select-none text-xs font-medium hover:bg-slate-100 dark:hover:bg-[#1a1a20] transition-colors">
                      <input
                        type="checkbox"
                        checked={isSolved}
                        onChange={() => onToggleSolved(v.id)}
                        className="w-4 h-4 rounded border-slate-300 dark:border-zinc-600 text-indigo-600 focus:ring-indigo-500 accent-indigo-500 cursor-pointer"
                      />
                      <span
                        className={
                          isSolved
                            ? "text-indigo-600 dark:text-indigo-400"
                            : "text-slate-600 dark:text-zinc-300"
                        }
                      >
                        Solved
                      </span>
                    </label>
                  ) : (
                    <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
                      Concept
                    </span>
                  )}
                </div>
              </div>

              {/* Expanded Right Panel: Full Python Code & Curated Notes */}
              {isExpanded && (
                <div className="lg:col-span-8 p-4 sm:p-5 bg-slate-50/50 dark:bg-[#121216] space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-[#26262c]">
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <Code2 className="w-4 h-4" />
                      Quick Python Code &amp; Lesson Notes
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenNotesModal(v.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white dark:bg-[#1c1c22] border border-slate-200 dark:border-[#2a2a33] hover:border-emerald-500/50 transition-colors cursor-pointer"
                      >
                        <Maximize2 className="w-3 h-3" />
                        Full Modal
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleExpandNote(v.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-200/70 dark:bg-[#26262c] hover:bg-slate-300/70 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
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
                </div>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
