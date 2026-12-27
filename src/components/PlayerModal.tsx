"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  Lightbulb,
  NotebookPen,
  Star,
  X,
} from "lucide-react";
import { getTopicDotClass } from "@/components/FilterControls";
import { ArticlePill, PlatformPill, YoutubeIcon } from "@/components/ResourceBadges";
import { StudyNotesPanel } from "@/components/StudyNotesPanel";
import { getYoutubeId } from "@/lib/tracker-utils";
import type { VideoItem, VideoStudyNote } from "@/types/tracker";

interface PlayerModalProps {
  video: VideoItem | null;
  studyNote: VideoStudyNote | null;
  studyNoteLoading: boolean;
  focusNotes: boolean;
  isWatched: boolean;
  isSolved: boolean;
  isStarred: boolean;
  noteValue: string;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onToggleWatched: (id: string) => void;
  onToggleSolved: (id: string) => void;
  onToggleStar: (id: string) => void;
  onSaveNote: (id: string, val: string) => void;
  onShowToast: (msg: string) => void;
}

export function PlayerModal({
  video,
  studyNote,
  studyNoteLoading,
  focusNotes,
  isWatched,
  isSolved,
  isStarred,
  noteValue,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose,
  onToggleWatched,
  onToggleSolved,
  onToggleStar,
  onSaveNote,
  onShowToast,
}: PlayerModalProps) {
  const [savedVisible, setSavedVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<"code" | "notes" | "personal">("code");
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSavedVisible(false);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    if (video && focusNotes) {
      setActiveTab("personal");
      const t = setTimeout(() => notesRef.current?.focus(), 100);
      return () => clearTimeout(t);
    } else if (video) {
      setActiveTab("code");
    }
  }, [video, focusNotes]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  if (!video) return null;

  const ytId = getYoutubeId(video);
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    enablejsapi: "1",
  });
  if (typeof window !== "undefined" && /^https?:\/\//.test(window.location.origin)) {
    params.set("origin", window.location.origin);
  }
  const embedUrl = `https://www.youtube.com/embed/${ytId}?${params.toString()}`;

  const handleNoteChange = (val: string) => {
    onSaveNote(video.id, val);
    setSavedVisible(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSavedVisible(false), 900);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/75 backdrop-blur-md"
    >
      <div className="w-full max-w-5xl max-h-[94vh] flex flex-col rounded-3xl bg-white dark:bg-[#111116] border border-slate-200 dark:border-white/[0.09] shadow-2xl overflow-hidden">
        {/* Sticky Minimal Studio Header */}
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
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.07] text-slate-600 dark:text-zinc-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={onNext}
              title="Next lesson"
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.07] text-slate-600 dark:text-zinc-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="w-px h-5 bg-slate-200 dark:bg-white/[0.08] mx-1" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.07] text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto">
          {/* Unified Action & Resource Bar (above video) */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-6 py-3 border-b border-slate-200/80 dark:border-white/[0.07] bg-slate-50/60 dark:bg-white/[0.02]">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                aria-pressed={isWatched}
                onClick={() => onToggleWatched(video.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  isWatched
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-500/30"
                    : "bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 hover:bg-emerald-500/10"
                }`}
              >
                {isWatched ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400" />
                )}
                <span>{isWatched ? "Watched" : "Mark watched"}</span>
              </button>

              {video.problemUrl && (
                <button
                  type="button"
                  aria-pressed={isSolved}
                  onClick={() => onToggleSolved(video.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    isSolved
                      ? "bg-violet-500/15 text-violet-700 dark:text-violet-300 ring-1 ring-inset ring-violet-500/30"
                      : "bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 hover:bg-violet-500/10"
                  }`}
                >
                  {isSolved ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400" />
                  )}
                  <span>Solved</span>
                </button>
              )}

              <button
                type="button"
                aria-pressed={isStarred}
                onClick={() => onToggleStar(video.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  isStarred
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-inset ring-amber-500/30"
                    : "bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 hover:bg-amber-500/10"
                }`}
              >
                <Star className={`w-4 h-4 ${isStarred ? "fill-amber-400 text-amber-400" : ""}`} />
                <span>{isStarred ? "Starred" : "Revision"}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <PlatformPill video={video} size="md" />
              <ArticlePill video={video} size="md" />
              <a
                href={`https://www.youtube.com/watch?v=${ytId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-rose-500/10 text-rose-700 dark:text-rose-300 ring-1 ring-inset ring-rose-500/20 hover:bg-rose-500/20 transition-colors"
              >
                <YoutubeIcon className="w-4 h-4" />
                YouTube
              </a>
            </div>
          </div>

          {/* Theater Video Frame */}
          <div className="bg-black">
            <div className="relative aspect-video w-full">
              <iframe
                key={embedUrl}
                src={embedUrl}
                title={video.title}
                className="w-full h-full"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>

          <div className="p-4 sm:p-6 space-y-5">
            {/* Single Clean Segmented Tab Bar */}
            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] ring-1 ring-inset ring-slate-200/70 dark:ring-white/[0.06] max-w-full overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveTab("code")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  activeTab === "code"
                    ? "bg-white dark:bg-[#22222c] text-violet-600 dark:text-violet-300 shadow-sm"
                    : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Python Code</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("notes")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  activeTab === "notes"
                    ? "bg-white dark:bg-[#22222c] text-violet-600 dark:text-violet-300 shadow-sm"
                    : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Study Notes</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("personal")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  activeTab === "personal"
                    ? "bg-white dark:bg-[#22222c] text-fuchsia-600 dark:text-fuchsia-300 shadow-sm"
                    : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                }`}
              >
                <NotebookPen className="w-3.5 h-3.5" />
                <span>My Notes</span>
                {noteValue.trim() && (
                  <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-500" />
                )}
              </button>
            </div>

            {activeTab === "personal" ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="player-notes"
                    className="text-xs font-medium text-slate-600 dark:text-zinc-300"
                  >
                    Personal scratchpad — auto-saves as you type
                  </label>
                  <span
                    className={`text-[11px] font-mono text-emerald-600 dark:text-emerald-400 transition-opacity ${
                      savedVisible ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    Saved
                  </span>
                </div>
                <textarea
                  ref={notesRef}
                  id="player-notes"
                  rows={7}
                  value={noteValue}
                  onChange={(e) => handleNoteChange(e.target.value)}
                  placeholder="Write your intuition, time/space complexity, edge cases, or interview notes..."
                  className="w-full p-4 rounded-2xl text-[13px] font-mono leading-relaxed bg-slate-50 dark:bg-[#0c0e14] border border-slate-200/80 dark:border-white/[0.08] focus:outline-none focus:ring-2 focus:ring-violet-500/35 focus:border-violet-500/60"
                />
              </div>
            ) : (
              <StudyNotesPanel
                note={studyNote}
                loading={studyNoteLoading}
                variant="full"
                section={activeTab}
                onShowToast={onShowToast}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
