"use client";

import { CheckCircle2, Clock, Flame, Star, Terminal } from "lucide-react";
import { formatSeconds, getLocalDateString, parseDurationToSeconds } from "@/lib/tracker-utils";
import type { TrackerState, VideoItem } from "@/types/tracker";

interface KpiStripProps {
  videos: VideoItem[];
  state: TrackerState;
}

export function KpiStrip({ videos, state }: KpiStripProps) {
  const totalVideos = videos.length;
  const watchedCount = videos.filter((v) => state.watched[v.id]).length;
  const watchedPct = totalVideos ? Math.round((watchedCount / totalVideos) * 100) : 0;

  const problemVideos = videos.filter((v) => v.problemUrl);
  const totalProblems = problemVideos.length;
  const solvedCount = problemVideos.filter((v) => state.solved[v.id]).length;
  const solvedPct = totalProblems ? Math.round((solvedCount / totalProblems) * 100) : 0;

  let totalSec = 0;
  let watchedSec = 0;
  for (const v of videos) {
    const s = parseDurationToSeconds(v.duration);
    totalSec += s;
    if (state.watched[v.id]) watchedSec += s;
  }
  const remainingSec = Math.max(0, totalSec - watchedSec);
  const starredCount = videos.filter((v) => state.starred[v.id]).length;

  const todayStr = getLocalDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);
  const activeStreak =
    state.streak.lastActiveDate === todayStr || state.streak.lastActiveDate === yesterdayStr
      ? state.streak.count
      : 0;

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Videos Watched */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#131318] border border-slate-200/80 dark:border-white/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Watched
          </span>
          <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-bold font-mono tracking-tight tabular-nums">
              {watchedCount}
            </span>
            <span className="text-xs font-mono text-slate-400 dark:text-zinc-500">
              / {totalVideos}
            </span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
            {watchedPct}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 dark:bg-white/[0.06] rounded-full overflow-hidden mt-3">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
            style={{ width: `${watchedPct}%` }}
          />
        </div>
      </div>

      {/* Problems Solved */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#131318] border border-slate-200/80 dark:border-white/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Solved
          </span>
          <span className="w-7 h-7 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
            <Terminal className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-bold font-mono tracking-tight tabular-nums">
              {solvedCount}
            </span>
            <span className="text-xs font-mono text-slate-400 dark:text-zinc-500">
              / {totalProblems}
            </span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-violet-600 dark:text-violet-400">
            {solvedPct}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 dark:bg-white/[0.06] rounded-full overflow-hidden mt-3">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500"
            style={{ width: `${solvedPct}%` }}
          />
        </div>
      </div>

      {/* Watch Time */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#131318] border border-slate-200/80 dark:border-white/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Watch Time
          </span>
          <span className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-xl sm:text-2xl font-bold font-mono tracking-tight tabular-nums">
            {formatSeconds(watchedSec)}
          </span>
          <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500 hidden sm:inline">
            / {formatSeconds(totalSec)}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-2.5 font-mono">
          {formatSeconds(remainingSec)} left
        </p>
      </div>

      {/* Streak & Revision */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#131318] border border-slate-200/80 dark:border-white/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Momentum
          </span>
          <span className="w-7 h-7 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-bold font-mono tracking-tight tabular-nums">
                {activeStreak}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-zinc-400">days</span>
            </div>
          </div>
          <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[11px] font-mono font-semibold">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {starredCount}
          </div>
        </div>
      </div>
    </section>
  );
}
