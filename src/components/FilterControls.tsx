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

// Subtle semantic dot colors for calm, scannable categorization (Linear/Notion pattern)
export const TOPIC_DOT_COLORS: Record<string, string> = {
  All: "bg-gradient-to-tr from-violet-500 via-pink-500 to-orange-400",
  "Basics & Complexity": "bg-emerald-500",
  Sorting: "bg-sky-500",
  "Arrays & Two Pointers": "bg-indigo-500",
  "Binary Search": "bg-violet-500",
  Strings: "bg-amber-500",
  "Linked Lists": "bg-rose-500",
  "Bit Manipulation": "bg-teal-500",
  "Recursion & Backtracking": "bg-fuchsia-500",
  "Stacks & Queues": "bg-cyan-500",
  "Sliding Window": "bg-orange-500",
  Greedy: "bg-lime-500",
  "Binary Trees": "bg-pink-500",
  BST: "bg-purple-500",
  Heaps: "bg-yellow-500",
  Graphs: "bg-blue-500",
  "Dynamic Programming": "bg-red-500",
  Tries: "bg-emerald-400",
};

const FALLBACK_DOTS = [
  "bg-violet-500",
  "bg-pink-500",
  "bg-orange-500",
  "bg-sky-500",
  "bg-emerald-500",
];

export function getTopicDotClass(topic: string): string {
  return TOPIC_DOT_COLORS[topic] ?? FALLBACK_DOTS[topic.length % FALLBACK_DOTS.length];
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

const SELECT_CLASSES =
  "px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#131318] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-500/35 focus:border-violet-500/60 transition-colors cursor-pointer";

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
    <div className="space-y-4">
      <section className="space-y-3">
        {/* Top Row: Search + Clean Filter Controls + View Switcher */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search lessons, patterns, part #, or notes..."
              className="w-full pl-10 pr-9 py-2 rounded-xl text-sm bg-white dark:bg-[#131318] border border-slate-200/80 dark:border-white/[0.08] focus:outline-none focus:ring-2 focus:ring-violet-500/35 focus:border-violet-500/60 transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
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
              aria-label="Filter by status"
              className={SELECT_CLASSES}
            >
              <option value="all">All Status</option>
              <option value="unwatched">Unwatched</option>
              <option value="watched">Watched</option>
              <option value="solved">Solved</option>
              <option value="revision">Starred</option>
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => onDifficultyChange(e.target.value as DifficultyFilter)}
              aria-label="Filter by difficulty"
              className={SELECT_CLASSES}
            >
              <option value="all">All Levels</option>
              <option value="Concept">Concept</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              value={platformFilter}
              onChange={(e) => onPlatformChange(e.target.value as PlatformFilter)}
              aria-label="Filter by platform"
              className={SELECT_CLASSES}
            >
              <option value="all">All Platforms</option>
              <option value="LeetCode">LeetCode</option>
              <option value="GFG">GeeksforGeeks</option>
              <option value="Other">Other</option>
              <option value="Concept">Concept Only</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Sort lessons"
              className={SELECT_CLASSES}
            >
              <option value="part-asc">Part: 1 → End</option>
              <option value="part-desc">Part: End → 1</option>
              <option value="unwatched-first">Unwatched First</option>
              <option value="duration-asc">Shortest First</option>
              <option value="duration-desc">Longest First</option>
            </select>

            <div className="flex items-center p-0.5 rounded-xl bg-slate-200/60 dark:bg-white/[0.06] ring-1 ring-inset ring-slate-200/80 dark:ring-white/[0.06] shrink-0">
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                title="Grid View"
                aria-pressed={viewMode === "grid"}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-[#23232c] text-violet-600 dark:text-violet-300 shadow-sm"
                    : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                title="List View"
                aria-pressed={viewMode === "list"}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === "list"
                    ? "bg-white dark:bg-[#23232c] text-violet-600 dark:text-violet-300 shadow-sm"
                    : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Calm Neutral Topic Strip with Subtle Colored Dots */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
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
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm shadow-violet-500/25"
                    : "bg-white/90 dark:bg-[#131318] text-slate-600 dark:text-zinc-300 ring-1 ring-inset ring-slate-200/80 dark:ring-white/[0.08] hover:bg-slate-50 dark:hover:bg-[#1a1a22] hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isActive ? "bg-white/90" : getTopicDotClass(topic)
                  }`}
                />
                <span>{topic}</span>
                <span
                  className={`text-[10px] font-mono tabular-nums ${
                    isActive ? "text-white/75" : "text-slate-400 dark:text-zinc-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Subtle Context Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400 px-0.5">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="tabular-nums">
            Showing <strong className="font-medium text-slate-700 dark:text-zinc-200">{visibleCount}</strong> of{" "}
            <strong className="font-medium text-slate-700 dark:text-zinc-200">{matchingCount}</strong> lessons
            {matchingCount !== allVideos.length ? ` (${allVideos.length} total)` : ""}
          </span>
          {activeTopic !== "All" && (
            <button
              type="button"
              onClick={onMarkTopicWatched}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-500/20 hover:bg-emerald-500/20 font-medium transition-colors cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark topic watched</span>
            </button>
          )}
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-violet-600 dark:text-violet-400 hover:underline font-medium cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
