"use client";

import { CheckCheck, LayoutGrid, List, Search, X } from "lucide-react";
import type {
  DifficultyFilter,
  PlatformFilter,
  SortOption,
  StatusFilter,
  VideoItem,
  ViewMode,
} from "@/types/tracker";

const TOPIC_COLORS: Record<string, { active: string; inactive: string }> = {
  All: {
    active: "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border-transparent shadow-sm",
    inactive: "bg-white dark:bg-[#16161a] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-[#26262c] hover:border-slate-400",
  },
  "Basics & Complexity": {
    active: "bg-emerald-600 text-white border-emerald-500 shadow-sm shadow-emerald-500/25",
    inactive: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/20",
  },
  Sorting: {
    active: "bg-sky-600 text-white border-sky-500 shadow-sm shadow-sky-500/25",
    inactive: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25 hover:bg-sky-500/20",
  },
  "Arrays & Two Pointers": {
    active: "bg-indigo-600 text-white border-indigo-500 shadow-sm shadow-indigo-500/25",
    inactive: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/25 hover:bg-indigo-500/20",
  },
  "Binary Search": {
    active: "bg-violet-600 text-white border-violet-500 shadow-sm shadow-violet-500/25",
    inactive: "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/25 hover:bg-violet-500/20",
  },
  Strings: {
    active: "bg-amber-600 text-white border-amber-500 shadow-sm shadow-amber-500/25",
    inactive: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25 hover:bg-amber-500/20",
  },
  "Linked Lists": {
    active: "bg-rose-600 text-white border-rose-500 shadow-sm shadow-rose-500/25",
    inactive: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25 hover:bg-rose-500/20",
  },
  "Bit Manipulation": {
    active: "bg-teal-600 text-white border-teal-500 shadow-sm shadow-teal-500/25",
    inactive: "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/25 hover:bg-teal-500/20",
  },
  "Recursion & Backtracking": {
    active: "bg-fuchsia-600 text-white border-fuchsia-500 shadow-sm shadow-fuchsia-500/25",
    inactive: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-400 border-fuchsia-500/25 hover:bg-fuchsia-500/20",
  },
  "Stacks & Queues": {
    active: "bg-cyan-600 text-white border-cyan-500 shadow-sm shadow-cyan-500/25",
    inactive: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/25 hover:bg-cyan-500/20",
  },
  "Sliding Window": {
    active: "bg-orange-600 text-white border-orange-500 shadow-sm shadow-orange-500/25",
    inactive: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/25 hover:bg-orange-500/20",
  },
  Greedy: {
    active: "bg-lime-600 text-white border-lime-500 shadow-sm shadow-lime-500/25",
    inactive: "bg-lime-500/10 text-lime-700 dark:text-lime-400 border-lime-500/25 hover:bg-lime-500/20",
  },
  "Binary Trees": {
    active: "bg-pink-600 text-white border-pink-500 shadow-sm shadow-pink-500/25",
    inactive: "bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/25 hover:bg-pink-500/20",
  },
  BST: {
    active: "bg-purple-600 text-white border-purple-500 shadow-sm shadow-purple-500/25",
    inactive: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/25 hover:bg-purple-500/20",
  },
  Heaps: {
    active: "bg-yellow-600 text-white border-yellow-500 shadow-sm shadow-yellow-500/25",
    inactive: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/25 hover:bg-yellow-500/20",
  },
  Graphs: {
    active: "bg-blue-600 text-white border-blue-500 shadow-sm shadow-blue-500/25",
    inactive: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/25 hover:bg-blue-500/20",
  },
  "Dynamic Programming": {
    active: "bg-red-600 text-white border-red-500 shadow-sm shadow-red-500/25",
    inactive: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/25 hover:bg-red-500/20",
  },
  Tries: {
    active: "bg-emerald-600 text-white border-emerald-500 shadow-sm shadow-emerald-500/25",
    inactive: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/20",
  },
};

const FALLBACK_PALETTE = [
  TOPIC_COLORS["Arrays & Two Pointers"],
  TOPIC_COLORS["Sorting"],
  TOPIC_COLORS["Linked Lists"],
  TOPIC_COLORS["Strings"],
  TOPIC_COLORS["Bit Manipulation"],
];

function getTopicPillClasses(topic: string, isActive: boolean): string {
  const entry = TOPIC_COLORS[topic] ?? FALLBACK_PALETTE[topic.length % FALLBACK_PALETTE.length];
  return isActive ? entry.active : entry.inactive;
}

interface FilterControlsProps {
  searchQuery: string;
  statusFilter: StatusFilter;
  platformFilter: PlatformFilter;
  difficultyFilter: DifficultyFilter;
  sortBy: SortOption;
  viewMode: ViewMode;
  activeTopic: string;
  topics: string[];
  allVideos: VideoItem[];
  visibleCount: number;
  matchingCount: number;
  hasActiveFilters: boolean;
  onSearchChange: (q: string) => void;
  onStatusChange: (s: StatusFilter) => void;
  onPlatformChange: (p: PlatformFilter) => void;
  onDifficultyChange: (d: DifficultyFilter) => void;
  onSortChange: (sort: SortOption) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onSelectTopic: (topic: string) => void;
  onMarkTopicWatched: () => void;
  onResetFilters: () => void;
}

export function FilterControls({
  searchQuery,
  statusFilter,
  platformFilter,
  difficultyFilter,
  sortBy,
  viewMode,
  activeTopic,
  topics,
  allVideos,
  visibleCount,
  matchingCount,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onPlatformChange,
  onDifficultyChange,
  onSortChange,
  onViewModeChange,
  onSelectTopic,
  onMarkTopicWatched,
  onResetFilters,
}: FilterControlsProps) {
  return (
    <>
      <section className="space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search title, part #, topic, pattern, or notes..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl text-sm bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <select
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
              className="px-3 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
            >
              <option value="all">Status: All</option>
              <option value="unwatched">Unwatched</option>
              <option value="watched">Watched</option>
              <option value="solved">Solved</option>
              <option value="revision">Revision (Starred)</option>
            </select>

            <select
              value={platformFilter}
              onChange={(e) => onPlatformChange(e.target.value as PlatformFilter)}
              className="px-3 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
            >
              <option value="all">Platform: All</option>
              <option value="LeetCode">LeetCode</option>
              <option value="GFG">GeeksforGeeks</option>
              <option value="Other">Other Platforms</option>
              <option value="Concept">Concept Only</option>
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => onDifficultyChange(e.target.value as DifficultyFilter)}
              className="px-3 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
            >
              <option value="all">Level: All</option>
              <option value="Concept">Concept</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="px-3 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
            >
              <option value="part-asc">Sort: Part # (Asc)</option>
              <option value="part-desc">Sort: Part # (Desc)</option>
              <option value="duration-asc">Sort: Shortest First</option>
              <option value="duration-desc">Sort: Longest First</option>
              <option value="unwatched-first">Sort: Unwatched First</option>
            </select>

            <div className="flex items-center p-1 rounded-xl bg-slate-200/70 dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c]">
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                title="Thumbnail Grid View"
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-[#26262c] text-emerald-600 dark:text-emerald-400 shadow-sm"
                    : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                title="Compact Table View"
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-white dark:bg-[#26262c] text-emerald-600 dark:text-emerald-400 shadow-sm"
                    : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {topics.map((topic) => {
            const count =
              topic === "All"
                ? allVideos.length
                : allVideos.filter((v) => v.topic === topic).length;
            const isActive = activeTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => onSelectTopic(topic)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${getTopicPillClasses(
                  topic,
                  isActive
                )}`}
              >
                <span>{topic}</span>
                <span className="text-[10px] font-mono opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
        <div className="flex items-center gap-3">
          <span>
            Showing {visibleCount} of {matchingCount} matching ({allVideos.length} total)
          </span>
          {activeTopic !== "All" && (
            <button
              type="button"
              onClick={onMarkTopicWatched}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 font-medium transition-colors cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark Topic Watched</span>
            </button>
          )}
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>
    </>
  );
}
