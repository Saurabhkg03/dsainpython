"use client";

import { CheckCheck, LayoutGrid, List, Search, X } from "lucide-react";
import type {
  PlatformFilter,
  SortOption,
  StatusFilter,
  VideoItem,
  ViewMode,
} from "@/types/tracker";

interface FilterControlsProps {
  searchQuery: string;
  statusFilter: StatusFilter;
  platformFilter: PlatformFilter;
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
              placeholder="Search title, part #, topic, platform, or notes..."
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
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                  isActive
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border-transparent shadow-sm"
                    : "bg-white dark:bg-[#16161a] text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-[#26262c] hover:border-slate-300 dark:hover:border-zinc-600"
                }`}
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
