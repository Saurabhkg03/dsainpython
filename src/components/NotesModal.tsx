"use client";

import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  NotebookPen,
  Play,
  Star,
  X,
} from "lucide-react";
import { getTopicDotClass } from "@/components/FilterControls";
import { ArticlePill, PlatformPill, YoutubeIcon } from "@/components/ResourceBadges";
import { StudyNotesPanel } from "@/components/StudyNotesPanel";
import { getYoutubeId } from "@/lib/tracker-utils";
import type { VideoItem, VideoStudyNote } from "@/types/tracker";

interface NotesModalProps {
  video: VideoItem | null;
  note: VideoStudyNote | null;
  loading: boolean;
  isWatched: boolean;
  isSolved: boolean;
  isStarred: boolean;
  personalNote: string;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onOpenPlayer: (id: string) => void;
  onToggleWatched: (id: string) => void;
  onToggleSolved: (id: string) => void;
  onToggleStar: (id: string) => void;
  onSavePersonalNote: (id: string, val: string) => void;
  onShowToast: (msg: string) => void;
}

export function NotesModal({
  video,
  note,
  loading,
  isWatched,
  isSolved,
  isStarred,
  personalNote,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose,
  onOpenPlayer,
  onToggleWatched,
  onToggleSolved,
  onToggleStar,
  onSavePersonalNote,
  onShowToast,
}: NotesModalProps) {
  if (!video) return null;

  const ytId = getYoutubeId(video);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/75 backdrop-blur-md"
    >
      <div className="w-full max-w-5xl max-h-[94vh] flex flex-col rounded-3xl bg-white dark:bg-[#111116] border border-slate-200 dark:border-white/[0.09] shadow-2xl overflow-hidden">
        {/* Sticky Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-200/80 dark:border-white/[0.07] shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] mb-0.5 flex-wrap">
              <span className="px-2 py-0.5 rounded-full bg-violet-500/12 text-violet-700 dark:text-violet-300 font-mono font-semibold">
                Part {video.part}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-zinc-400 truncate">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getTopicDotClass(video.topic)}`} />
                <span className="truncate">{video.topic}</span>
              </span>
              {video.duration && (
                <span className="font-mono text-slate-400 dark:text-zinc-500">
                  · {video.duration}
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-semibold leading-snug truncate">
              {video.title}
            </h3>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={onPrev}
              title="Previous lesson"
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.07] text-slate-600 dark:text-zinc-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={onNext}
              title="Next lesson"
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.07] text-slate-600 dark:text-zinc-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenPlayer(video.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 ml-1 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-sm cursor-pointer"
            >
              <Play className="w-3 h-3 fill-white" />
              <span className="hidden sm:inline">Watch</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notes"
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.07] text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Status & Resource Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                aria-pressed={isWatched}
                onClick={() => onToggleWatched(video.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  isWatched
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-500/30"
                    : "bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 hover:bg-emerald-500/10"
                }`}
              >
                {isWatched ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>{isWatched ? "Watched" : "Mark watched"}</span>
              </button>

              {video.problemUrl && (
                <button
                  type="button"
                  aria-pressed={isSolved}
                  onClick={() => onToggleSolved(video.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    isSolved
                      ? "bg-violet-500/15 text-violet-700 dark:text-violet-300 ring-1 ring-inset ring-violet-500/30"
                      : "bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 hover:bg-violet-500/10"
                  }`}
                >
                  {isSolved ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>Solved</span>
                </button>
              )}

              <button
                type="button"
                aria-pressed={isStarred}
                onClick={() => onToggleStar(video.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  isStarred
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-inset ring-amber-500/30"
                    : "bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 hover:bg-amber-500/10"
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${isStarred ? "fill-amber-400 text-amber-400" : ""}`} />
                <span>{isStarred ? "Starred" : "Revision"}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <PlatformPill video={video} />
              <ArticlePill video={video} />
              <a
                href={`https://www.youtube.com/watch?v=${ytId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-rose-500/10 text-rose-700 dark:text-rose-300 ring-1 ring-inset ring-rose-500/20 hover:bg-rose-500/20 transition-colors"
              >
                <YoutubeIcon className="w-3.5 h-3.5" />
                YouTube
              </a>
            </div>
          </div>

          <StudyNotesPanel note={note} loading={loading} variant="full" onShowToast={onShowToast} />

          {/* Personal Scratchpad */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.07] space-y-2">
            <label
              htmlFor="notes-modal-scratchpad"
              className="text-xs font-semibold text-slate-700 dark:text-zinc-200 flex items-center gap-1.5"
            >
              <NotebookPen className="w-3.5 h-3.5 text-fuchsia-500" />
              My Personal Scratchpad
            </label>
            <textarea
              id="notes-modal-scratchpad"
              rows={3}
              value={personalNote}
              onChange={(e) => onSavePersonalNote(video.id, e.target.value)}
              placeholder="Add your own reminders, custom test cases, or interview notes... (auto-saves)"
              className="w-full p-3.5 rounded-2xl text-[13px] font-mono bg-slate-50 dark:bg-[#0c0e14] border border-slate-200/80 dark:border-white/[0.08] focus:outline-none focus:ring-2 focus:ring-violet-500/35"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
