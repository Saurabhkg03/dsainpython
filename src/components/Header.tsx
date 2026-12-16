"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Code2,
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
    bundled: `${totalVideos} videos (Complete)`,
    sheet: `Synced: ${totalVideos} videos`,
    youtube: `YT Synced: ${totalVideos} videos`,
    paste: `Imported: ${totalVideos} videos`,
  };

  const runMobileAction = (fn: () => void) => {
    setMobileMenuOpen(false);
    fn();
  };

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/90 dark:bg-[#0d0d0f]/90 border-b border-slate-200 dark:border-[#26262c]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-auto sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Brand */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-indigo-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <Code2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-lg font-semibold tracking-tight leading-tight truncate">
                DSA with Python
                <span className="hidden sm:inline"> — Full Tracker</span>
              </h1>
              <button
                type="button"
                onClick={() => onOpenSyncModal("sheet")}
                title="Click to Sync Live Sheet or Add Videos"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin" : ""}`} />
                <span>{syncLabels[syncSource] || `${totalVideos} videos`}</span>
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              <a
                href={OFFICIAL_PLAYLIST_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-red-500 dark:hover:text-red-400 transition-colors"
              >
                <YoutubeIcon className="w-3.5 h-3.5" />
                <span>YouTube Playlist</span>
              </a>
              <span className="text-slate-300 dark:text-zinc-700">•</span>
              <a
                href={OFFICIAL_SHEET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Official Sheet</span>
              </a>
            </div>
          </div>
        </div>

        {/* Mobile Right: Compact single-row controls */}
        <div className="flex sm:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPickRandom}
            title="Pick Random Problem"
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] text-amber-500 cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title="Toggle Light / Dark Mode"
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] text-slate-700 dark:text-zinc-200 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>Menu</span>
          </button>
        </div>

        {/* Desktop Right: Full toolbar */}
        <div className="hidden sm:flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c]">
            <button
              type="button"
              onClick={togglePomodoroMode}
              title="Switch Study / Break"
              className={`text-[11px] font-mono font-medium px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                pomoMode === "study"
                  ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/25"
                  : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25"
              }`}
            >
              {pomoMode === "study" ? "STUDY" : "BREAK"}
            </button>
            <span className="font-mono text-sm font-semibold tabular-nums px-1">
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={() => setPomoRunning((r) => !r)}
              title="Play / Pause"
              className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-[#26262c] text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer"
            >
              {pomoRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={resetPomodoro}
              title="Reset Timer"
              className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-[#26262c] text-slate-500 dark:text-zinc-400 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onPickRandom}
            title="Pick a random unwatched or revision problem"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] hover:border-amber-500/50 transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden xl:inline">Random</span>
          </button>

          <button
            type="button"
            onClick={onToggleStats}
            title={showStats ? "Hide Stats" : "Show Stats"}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              showStats
                ? "bg-slate-100 dark:bg-[#16161a] border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                : "bg-slate-100 dark:bg-[#16161a] border-slate-200 dark:border-[#26262c] text-slate-500 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-600"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Stats</span>
          </button>

          <button
            type="button"
            onClick={onToggleTopics}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] hover:border-slate-300 dark:hover:border-zinc-600 transition-colors cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden md:inline">Topics</span>
          </button>

          <button
            type="button"
            onClick={onOpenBackupModal}
            title="Export / Import Progress"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] hover:border-slate-300 dark:hover:border-zinc-600 transition-colors cursor-pointer"
          >
            <DownloadCloud className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400" />
            <span className="hidden lg:inline">Backup</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenSyncModal("sheet")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            <span>Sync / Add</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title="Toggle Light / Dark Mode"
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] hover:border-slate-300 dark:hover:border-zinc-600 transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 dark:border-[#26262c] bg-white dark:bg-[#121216] px-3 py-3 space-y-3">
          {/* Pomodoro row */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#1a1a20] border border-slate-200 dark:border-[#26262c]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePomodoroMode}
                className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md cursor-pointer ${
                  pomoMode === "study"
                    ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                    : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {pomoMode === "study" ? "STUDY" : "BREAK"}
              </button>
              <span className="font-mono text-sm font-semibold tabular-nums">
                {mins}:{secs}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPomoRunning((r) => !r)}
                className="p-2 rounded-lg bg-white dark:bg-[#26262c] text-slate-700 dark:text-zinc-200 cursor-pointer"
                aria-label="Play or pause timer"
              >
                {pomoRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={resetPomodoro}
                className="p-2 rounded-lg bg-white dark:bg-[#26262c] text-slate-500 dark:text-zinc-400 cursor-pointer"
                aria-label="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action grid with clear labels */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => runMobileAction(onToggleStats)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium border cursor-pointer ${
                showStats
                  ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                  : "bg-slate-50 dark:bg-[#1a1a20] border-slate-200 dark:border-[#26262c]"
              }`}
            >
              <Activity className="w-4 h-4 shrink-0" />
              <span>{showStats ? "Hide Stats" : "Show Stats"}</span>
            </button>

            <button
              type="button"
              onClick={() => runMobileAction(onToggleTopics)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium bg-slate-50 dark:bg-[#1a1a20] border border-slate-200 dark:border-[#26262c] cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>Topic Mastery</span>
            </button>

            <button
              type="button"
              onClick={() => runMobileAction(onOpenBackupModal)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium bg-slate-50 dark:bg-[#1a1a20] border border-slate-200 dark:border-[#26262c] cursor-pointer"
            >
              <DownloadCloud className="w-4 h-4 text-sky-500 shrink-0" />
              <span>Cloud &amp; Backup</span>
            </button>

            <button
              type="button"
              onClick={() => runMobileAction(() => onOpenSyncModal("sheet"))}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium bg-emerald-600 text-white cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${isSyncing ? "animate-spin" : ""}`} />
              <span>Sync / Add ({totalVideos})</span>
            </button>
          </div>

          {/* External Links */}
          <div className="flex items-center justify-between pt-1 text-xs text-slate-500 dark:text-zinc-400">
            <a
              href={OFFICIAL_PLAYLIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 py-1 hover:text-red-500"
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
