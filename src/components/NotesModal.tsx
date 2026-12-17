"use client";

import { ChevronLeft, ChevronRight, Code2, NotebookPen, Play, Star, X } from "lucide-react";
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
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-black/80 backdrop-blur-sm"
    >
      <div className="w-full max-w-6xl max-h-[93vh] flex flex-col rounded-2xl bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] shadow-2xl overflow-hidden">
        {/* Sticky Modal Header */}
        <div className="flex items-start justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-[#26262c] bg-white dark:bg-[#16161a]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-mono mb-1 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold">
                <Code2 className="w-3 h-3" />
                Part {video.part}
              </span>
              <span className="text-indigo-600 dark:text-indigo-400 truncate">
                {video.topic}
                {video.subtopic && video.subtopic !== video.topic ? ` · ${video.subtopic}` : ""}
              </span>
              {video.duration && (
                <span className="text-slate-400 dark:text-zinc-500">· {video.duration}</span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-semibold leading-snug">{video.title}</h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={onPrev}
              title="Previous lesson notes"
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-[#26262c] disabled:opacity-35 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={onNext}
              title="Next lesson notes"
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-[#26262c] disabled:opacity-35 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenPlayer(video.id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span className="hidden sm:inline">Watch Video</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#26262c] text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Quick Status & Links Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#26262c]">
            <div className="flex items-center gap-4 flex-wrap">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium">
                <input
                  type="checkbox"
                  checked={isWatched}
                  onChange={() => onToggleWatched(video.id)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
                <span>Watched</span>
              </label>
              {video.problemUrl && (
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={isSolved}
                    onChange={() => onToggleSolved(video.id)}
                    className="w-4 h-4 accent-indigo-500 cursor-pointer"
                  />
                  <span>Problem Solved</span>
                </label>
              )}
              <button
                type="button"
                onClick={() => onToggleStar(video.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#26262c] hover:bg-amber-500/15 transition-colors cursor-pointer"
              >
                <Star className={`w-3.5 h-3.5 ${isStarred ? "text-amber-400 fill-amber-400" : ""}`} />
                <span>{isStarred ? "Starred" : "Revision"}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <PlatformPill video={video} />
              <ArticlePill video={video} />
              <a
                href={`https://www.youtube.com/watch?v=${ytId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors"
              >
                <YoutubeIcon className="w-3.5 h-3.5" />
                YouTube
              </a>
            </div>
          </div>

          <StudyNotesPanel note={note} loading={loading} variant="full" onShowToast={onShowToast} />

          {/* Personal Scratchpad */}
          <div className="pt-2 border-t border-slate-200 dark:border-[#26262c] space-y-1.5">
            <label
              htmlFor="notes-modal-scratchpad"
              className="text-xs font-semibold text-slate-600 dark:text-zinc-300 flex items-center gap-1.5"
            >
              <NotebookPen className="w-3.5 h-3.5 text-emerald-500" />
              My Personal Scratchpad (Auto-saves)
            </label>
            <textarea
              id="notes-modal-scratchpad"
              rows={3}
              value={personalNote}
              onChange={(e) => onSavePersonalNote(video.id, e.target.value)}
              placeholder="Add your own reminders, custom test cases, or interview notes..."
              className="w-full p-3 rounded-xl text-xs font-mono bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
