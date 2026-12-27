"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  ChevronDown,
  DownloadCloud,
  Menu,
  Moon,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sun,
  Table2,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { YoutubeIcon } from "@/components/ResourceBadges";
import { OFFICIAL_PLAYLIST_URL, OFFICIAL_SHEET_URL } from "@/lib/tracker-utils";
import type { SyncSource } from "@/types/tracker";

interface HeaderProps {
  totalVideos: number;
  syncSource: SyncSource;
  isSyncing: boolean;
  theme: "dark" | "light";
  showStats: boolean;
  onOpenSyncModal: (tab: "sheet" | "youtube" | "paste" | "single") => void;
  onOpenBackupModal: () => void;
  onPickRandom: () => void;
  onToggleTopics: () => void;
  onToggleStats: () => void;
  onToggleTheme: () => void;
  onShowToast: (msg: string) => void;
}

export function Header({
  totalVideos,
  syncSource,
  isSyncing,
  theme,
  showStats,
  onOpenSyncModal,
  onOpenBackupModal,
  onPickRandom,
  onToggleTopics,
  onToggleStats,
  onToggleTheme,
  onShowToast,
}: HeaderProps) {
  const [pomoMode, setPomoMode] = useState<"study" | "break">("study");
  const [pomoSecondsLeft, setPomoSecondsLeft] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pomoRunning) return;
    const timer = setInterval(() => {
      setPomoSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [pomoRunning]);

  useEffect(() => {
    if (pomoRunning && pomoSecondsLeft === 0) {
      setPomoRunning(false);
      const nextMode = pomoMode === "study" ? "break" : "study";
      setPomoMode(nextMode);
      setPomoSecondsLeft(nextMode === "study" ? 25 * 60 : 5 * 60);
      onShowToast(
        pomoMode === "study"
          ? "Study session complete! Take a 5-min break."
          : "Break over! Back to DSA."
      );
    }
  }, [pomoRunning, pomoSecondsLeft, pomoMode, onShowToast]);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [moreMenuOpen]);

  const togglePomodoroMode = () => {
    setPomoRunning(false);
    const next = pomoMode === "study" ? "break" : "study";
    setPomoMode(next);
    setPomoSecondsLeft(next === "study" ? 25 * 60 : 5 * 60);
  };

  const resetPomodoro = () => {
    setPomoRunning(false);
    setPomoSecondsLeft(pomoMode === "study" ? 25 * 60 : 5 * 60);
  };

  const mins = String(Math.floor(pomoSecondsLeft / 60)).padStart(2, "0");
  const secs = String(pomoSecondsLeft % 60).padStart(2, "0");

  const syncLabels: Record<SyncSource, string> = {
    bundled: `${totalVideos} lessons`,
    sheet: `${totalVideos} synced`,
    youtube: `${totalVideos} from YT`,
    paste: `${totalVideos} imported`,
  };

  const runMobileAction = (fn: () => void) => {
    setMobileMenuOpen(false);
    fn();
  };

  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/80 dark:bg-[#0b0b0f]/80 border-b border-slate-200/80 dark:border-white/[0.07]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo className="w-9 h-9 shrink-0 drop-shadow-sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-[15px] sm:text-base font-semibold tracking-tight leading-none truncate">
                DSA with Python
              </h1>
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-violet-500/10 text-violet-700 dark:text-violet-300 ring-1 ring-inset ring-violet-500/20 shrink-0">
                {syncLabels[syncSource] || `${totalVideos} lessons`}
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-none">
              Interactive playlist &amp; code study tracker
            </p>
          </div>
        </div>

        {/* Mobile Right */}
        <div className="flex sm:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPickRandom}
            title="Pick Random Problem"
            className="p-2 rounded-xl bg-slate-100/90 dark:bg-white/[0.06] text-orange-500 cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title="Toggle Light / Dark Mode"
            className="p-2 rounded-xl bg-slate-100/90 dark:bg-white/[0.06] cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-violet-600" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-xl bg-slate-100/90 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Desktop Right: Calm, grouped controls */}
        <div className="hidden sm:flex items-center gap-2">
          {/* Compact Focus Timer Pill */}
          <div className="flex items-center gap-1 pl-2 pr-1 py-1 rounded-full bg-slate-100/90 dark:bg-white/[0.05] ring-1 ring-inset ring-slate-200/80 dark:ring-white/[0.08]">
            <button
              type="button"
              onClick={togglePomodoroMode}
              title="Switch Study / Break"
              className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                pomoMode === "study"
                  ? "bg-violet-500/15 text-violet-700 dark:text-violet-300"
                  : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              {pomoMode === "study" ? "FOCUS" : "BREAK"}
            </button>
            <span className="font-mono text-xs font-semibold tabular-nums px-1.5 text-slate-700 dark:text-zinc-200">
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={() => setPomoRunning((r) => !r)}
              title="Play / Pause timer"
              className="p-1.5 rounded-full hover:bg-white dark:hover:bg-white/10 text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              {pomoRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={resetPomodoro}
              title="Reset timer"
              className="p-1.5 rounded-full hover:bg-white dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          <div className="h-5 w-px bg-slate-200 dark:bg-white/[0.08] mx-0.5" />

          {/* Topics button */}
          <button
            type="button"
            onClick={onToggleTopics}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-violet-500" />
            <span>Topics</span>
          </button>

          {/* Random Pick */}
          <button
            type="button"
            onClick={onPickRandom}
            title="Pick a random unwatched or revision problem"
            className="p-2 rounded-full text-orange-500 hover:bg-orange-500/10 transition-colors cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          {/* Tools Dropdown (reduces top-bar clutter) */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setMoreMenuOpen((o) => !o)}
              aria-expanded={moreMenuOpen}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
            >
              <span>More</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                  moreMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {moreMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#16161d] border border-slate-200 dark:border-white/[0.1] shadow-xl shadow-black/15 dark:shadow-black/50 p-1.5 z-50">
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onToggleStats();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-emerald-500" />
                    Overview Stats
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {showStats ? "Shown" : "Hidden"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onOpenBackupModal();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  <DownloadCloud className="w-3.5 h-3.5 text-sky-500" />
                  Cloud &amp; Backup
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onToggleTheme();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    {theme === "dark" ? (
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-violet-600" />
                    )}
                    Appearance
                  </span>
                  <span className="text-[10px] font-mono capitalize text-slate-400">
                    {theme}
                  </span>
                </button>

                <div className="my-1.5 h-px bg-slate-100 dark:bg-white/[0.07]" />

                <a
                  href={OFFICIAL_PLAYLIST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                >
                  <YoutubeIcon className="w-3.5 h-3.5 text-rose-500" />
                  YouTube Playlist
                </a>

                <a
                  href={OFFICIAL_SHEET_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                >
                  <Table2 className="w-3.5 h-3.5 text-emerald-500" />
                  Official Sheet
                </a>
              </div>
            )}
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => onOpenSyncModal("sheet")}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-sm shadow-violet-500/25 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#111116]/95 backdrop-blur-xl px-4 py-4 space-y-3">
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.05]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePomodoroMode}
                className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full cursor-pointer ${
                  pomoMode === "study"
                    ? "bg-violet-500/15 text-violet-700 dark:text-violet-300"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                {pomoMode === "study" ? "FOCUS" : "BREAK"}
              </button>
              <span className="font-mono text-sm font-semibold tabular-nums">
                {mins}:{secs}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPomoRunning((r) => !r)}
                className="p-2 rounded-lg bg-white dark:bg-white/10 text-slate-700 dark:text-zinc-200 cursor-pointer"
                aria-label="Play or pause timer"
              >
                {pomoRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={resetPomodoro}
                className="p-2 rounded-lg bg-white dark:bg-white/10 text-slate-500 dark:text-zinc-400 cursor-pointer"
                aria-label="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => runMobileAction(onToggleStats)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium ring-1 ring-inset cursor-pointer ${
                showStats
                  ? "bg-emerald-500/10 ring-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-slate-50 dark:bg-white/[0.04] ring-slate-200 dark:ring-white/[0.08]"
              }`}
            >
              <Activity className="w-4 h-4 shrink-0" />
              <span>{showStats ? "Hide Stats" : "Show Stats"}</span>
            </button>

            <button
              type="button"
              onClick={() => runMobileAction(onToggleTopics)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium bg-slate-50 dark:bg-white/[0.04] ring-1 ring-inset ring-slate-200 dark:ring-white/[0.08] cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-violet-500 shrink-0" />
              <span>Topic Mastery</span>
            </button>

            <button
              type="button"
              onClick={() => runMobileAction(onOpenBackupModal)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium bg-slate-50 dark:bg-white/[0.04] ring-1 ring-inset ring-slate-200 dark:ring-white/[0.08] cursor-pointer"
            >
              <DownloadCloud className="w-4 h-4 text-sky-500 shrink-0" />
              <span>Cloud &amp; Backup</span>
            </button>

            <button
              type="button"
              onClick={() => runMobileAction(() => onOpenSyncModal("sheet"))}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${isSyncing ? "animate-spin" : ""}`} />
              <span>Sync ({totalVideos})</span>
            </button>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs text-slate-500 dark:text-zinc-400">
            <a
              href={OFFICIAL_PLAYLIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 py-1 hover:text-rose-500"
            >
              <YoutubeIcon className="w-3.5 h-3.5" />
              <span>YouTube Playlist</span>
            </a>
            <a
              href={OFFICIAL_SHEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 py-1 hover:text-emerald-500"
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>Official Sheet</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
