"use client";

import { Layers } from "lucide-react";
import type { VideoItem } from "@/types/tracker";

interface TopicProgressPanelProps {
  isOpen: boolean;
  videos: VideoItem[];
  topics: string[];
  activeTopic: string;
  watched: Record<string, boolean>;
  onSelectTopic: (topic: string) => void;
  onClose: () => void;
}

export function TopicProgressPanel({
  isOpen,
  videos,
  topics,
  activeTopic,
  watched,
  onSelectTopic,
  onClose,
}: TopicProgressPanelProps) {
  if (!isOpen) return null;

  const topicList = topics.filter((t) => t !== "All");

  return (
    <section className="p-5 rounded-2xl bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c]">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-500" />
          Topic-wise Mastery
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200 cursor-pointer"
        >
          Hide
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {topicList.map((topic) => {
          const topicVids = videos.filter((v) => v.topic === topic);
          const total = topicVids.length;
          const done = topicVids.filter((v) => watched[v.id]).length;
          const pct = total ? Math.round((done / total) * 100) : 0;
          const isSelected = activeTopic === topic;

          return (
            <button
              key={topic}
              type="button"
              onClick={() => onSelectTopic(topic)}
              className={`text-left cursor-pointer p-3 rounded-xl border transition-colors ${
                isSelected
                  ? "bg-indigo-500/10 border-indigo-500 ring-1 ring-indigo-500/30"
                  : "bg-slate-50 dark:bg-[#0d0d0f] border-slate-200 dark:border-[#26262c] hover:border-indigo-500/50"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                <span className="font-medium truncate">{topic}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {isSelected && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
                      Active
                    </span>
                  )}
                  <span className="font-mono text-slate-500 dark:text-zinc-400">
                    {done}/{total}
                  </span>
                </div>
              </div>
              <div className="w-full h-1.5 bg-slate-200 dark:bg-[#26262c] rounded-full overflow-hidden">
                <div
                  className={`h-full ${pct === 100 ? "bg-emerald-500" : "bg-indigo-500"} rounded-full transition-all duration-300`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
