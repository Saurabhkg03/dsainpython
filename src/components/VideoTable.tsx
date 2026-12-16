"use client";

import { NotebookPen, Star } from "lucide-react";
import { ArticlePill, PlatformPill } from "@/components/ResourceBadges";
import { getYoutubeId } from "@/lib/tracker-utils";
import type { TrackerState, VideoItem } from "@/types/tracker";

interface VideoTableProps {
  videos: VideoItem[];
  state: TrackerState;
  onOpenPlayer: (id: string, focusNotes?: boolean) => void;
  onToggleWatched: (id: string) => void;
  onToggleSolved: (id: string) => void;
  onToggleStar: (id: string) => void;
}

export function VideoTable({
  videos,
  state,
  onOpenPlayer,
  onToggleWatched,
  onToggleSolved,
  onToggleStar,
}: VideoTableProps) {
  return (
    <section className="rounded-2xl overflow-hidden bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[760px]">
        <thead>
          <tr className="border-b border-slate-200 dark:border-[#26262c] text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 bg-slate-50 dark:bg-[#121216]">
            <th className="py-3 px-4 w-12 text-center">Done</th>
            <th className="py-3 px-3 w-20">Part</th>
            <th className="py-3 px-3">Video &amp; Topic</th>
            <th className="py-3 px-3 w-20">Time</th>
            <th className="py-3 px-3">Resources</th>
            <th className="py-3 px-3 w-20 text-center">Solved</th>
            <th className="py-3 px-4 w-24 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-[#26262c] text-sm">
          {videos.map((v) => {
            const isWatched = !!state.watched[v.id];
            const isSolved = !!state.solved[v.id];
            const isStarred = !!state.starred[v.id];
            const hasNotes = !!(state.notes[v.id] && state.notes[v.id].trim());
            const ytId = getYoutubeId(v);

            return (
              <tr
                key={v.id}
                className={`hover:bg-slate-50 dark:hover:bg-[#1d1d23] transition-colors ${
                  isWatched ? "opacity-75" : ""
                }`}
              >
                <td className="py-3 px-4 text-center">
                  <input
                    type="checkbox"
                    aria-label={`Mark ${v.title} as watched`}
                    checked={isWatched}
                    onChange={() => onToggleWatched(v.id)}
                    className="w-5 h-5 accent-emerald-500 cursor-pointer"
                  />
                </td>
                <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-zinc-400">
                  #{v.part}
                </td>
                <td className="py-3 px-3">
                  <div
                    onClick={() => onOpenPlayer(v.id)}
                    className="font-medium cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    {v.title}
                  </div>
                  <div className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {v.topic}
                    {v.subtopic && v.subtopic !== v.topic ? ` · ${v.subtopic}` : ""}
                  </div>
                </td>
                <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-zinc-400">
                  {v.duration || "—"}
                </td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <PlatformPill video={v} />
                    <ArticlePill video={v} />
                    <a
                      href={`https://www.youtube.com/watch?v=${ytId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-[#26262c] text-slate-600 dark:text-zinc-300 hover:text-red-500"
                    >
                      YT
                    </a>
                  </div>
                </td>
                <td className="py-3 px-3 text-center">
                  {v.problemUrl ? (
                    <input
                      type="checkbox"
                      checked={isSolved}
                      onChange={() => onToggleSolved(v.id)}
                      className="w-4 h-4 accent-indigo-500 cursor-pointer"
                    />
                  ) : (
                    <span className="text-xs text-slate-400 dark:text-zinc-600">—</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onOpenPlayer(v.id, true)}
                      title="Notes"
                      className="relative p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-[#26262c] text-slate-500 dark:text-zinc-400 cursor-pointer"
                    >
                      <NotebookPen className="w-4 h-4" />
                      {hasNotes && (
                        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStar(v.id)}
                      title="Revision Star"
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-[#26262c] cursor-pointer"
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
