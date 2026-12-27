"use client";

import { Layers, X } from "lucide-react";
import { getTopicDotClass } from "@/components/FilterControls";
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
    <section className="p-5 rounded-2xl bg-white dark:bg-[#131318] border border-slate-200/80 dark:border-white/[0.08] shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Layers className="w-4 h-4 text-violet-500" />
            Topic Mastery
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Select any topic to focus your study list
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close topic mastery panel"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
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
              className={`text-left cursor-pointer p-3.5 rounded-xl border transition-all ${
                isSelected
                  ? "bg-violet-500/[0.08] border-violet-500/50 ring-1 ring-violet-500/20"
                  : "bg-slate-50/70 dark:bg-white/[0.02] border-slate-200/70 dark:border-white/[0.06] hover:border-violet-500/35 hover:bg-slate-50 dark:hover:bg-white/[0.04]"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-2 gap-2">
                <span className="inline-flex items-center gap-2 font-medium truncate">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${getTopicDotClass(topic)}`} />
                  <span className="truncate">{topic}</span>
                </span>
                <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-zinc-400 shrink-0">
                  {done}/{total}
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-200/80 dark:bg-white/[0.06] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    pct === 100
                      ? "bg-emerald-500"
                      : "bg-gradient-to-r from-violet-500 via-fuchsia-500 to-orange-400"
                  }`}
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
