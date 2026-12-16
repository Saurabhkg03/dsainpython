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
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      <div className="p-4 rounded-2xl bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c]">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 mb-2">
          <span className="font-medium">Videos Watched</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold font-mono tracking-tight">
            {watchedCount} / {totalVideos}
          </span>
          <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
            {watchedPct}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 dark:bg-[#26262c] rounded-full overflow-hidden mt-3">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${watchedPct}%` }}
          />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c]">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 mb-2">
          <span className="font-medium">Problems Solved</span>
          <Terminal className="w-4 h-4 text-indigo-500" />
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold font-mono tracking-tight">
            {solvedCount} / {totalProblems}
          </span>
          <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
            {solvedPct}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 dark:bg-[#26262c] rounded-full overflow-hidden mt-3">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-300"
            style={{ width: `${solvedPct}%` }}
          />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c]">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 mb-2">
          <span className="font-medium">Watch Time (Tracked)</span>
          <Clock className="w-4 h-4 text-sky-500" />
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-bold font-mono tracking-tight">
            {formatSeconds(watchedSec)}
          </span>
          <span className="text-xs font-mono text-slate-400 dark:text-zinc-500">
            / {formatSeconds(totalSec)}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-2.5 font-mono">
          {formatSeconds(remainingSec)} remaining
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 mb-2">
          <span className="font-medium">Revision &amp; Streak</span>
          <Flame className="w-4 h-4 text-amber-500" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-2xl font-bold font-mono tracking-tight">
                {activeStreak}
              </span>
              <span className="text-xs text-slate-500 dark:text-zinc-400">day streak</span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-[#26262c]" />
          <div className="text-right">
            <div className="flex items-center justify-end gap-1">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-xl font-bold font-mono tracking-tight">{starredCount}</span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400">for revision</span>
          </div>
        </div>
      </div>
    </section>
  );
}
