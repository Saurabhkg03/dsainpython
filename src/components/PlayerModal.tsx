"use client";

import { useEffect, useRef, useState } from "react";
import { Code2, NotebookPen, Star, X } from "lucide-react";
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
  onClose,
  onToggleWatched,
  onToggleSolved,
  onToggleStar,
  onSaveNote,
  onShowToast,
}: PlayerModalProps) {
  const [savedVisible, setSavedVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<"study" | "personal">("study");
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
      setActiveTab("study");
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
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-black/80 backdrop-blur-sm"
    >
      <div className="w-full max-w-5xl max-h-[93vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] shadow-2xl">
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-[#26262c]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-mono mb-1">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold">
                Part {video.part}
              </span>
              <span className="text-indigo-600 dark:text-indigo-400 truncate">
                {video.topic}
                {video.subtopic && video.subtopic !== video.topic ? ` · ${video.subtopic}` : ""}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-semibold leading-snug">{video.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#26262c] text-slate-500 shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-black">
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

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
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

          {/* Tab Switcher: Python Solutions & Study Notes vs Personal Scratchpad */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-[#26262c]">
            <button
              type="button"
              onClick={() => setActiveTab("study")}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer -mb-px ${
                activeTab === "study"
                  ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                  : "border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Python Code &amp; Study Notes</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("personal")}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer -mb-px ${
                activeTab === "personal"
                  ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                  : "border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
              }`}
            >
              <NotebookPen className="w-3.5 h-3.5" />
              <span>My Personal Notes</span>
              {noteValue.trim() && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
            </button>
          </div>

          {activeTab === "study" ? (
            <StudyNotesPanel
              note={studyNote}
              loading={studyNoteLoading}
              variant="full"
              onShowToast={onShowToast}
            />
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="player-notes"
                  className="text-xs font-semibold text-slate-600 dark:text-zinc-300 flex items-center gap-1.5"
                >
                  <NotebookPen className="w-3.5 h-3.5 text-emerald-500" />
                  Personal Notes (Time/Space Complexity, Patterns, Python Tricks)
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
                rows={6}
                value={noteValue}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder="Write your key takeaways, edge cases, or Python snippets here... (auto-saves)"
                className="w-full p-3 rounded-xl text-xs font-mono bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
