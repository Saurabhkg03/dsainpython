"use client";

import { ArrowUpRight, FileText } from "lucide-react";
import type { VideoItem } from "@/types/tracker";

export function YoutubeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6Z" />
    </svg>
  );
}

export function PlatformPill({ video, size = "sm" }: { video: VideoItem; size?: "sm" | "md" }) {
  if (!video.problemUrl) return null;

  const sizeClasses = size === "md" ? "px-3.5 py-2 text-xs gap-1.5" : "px-2.5 py-1 text-[11px] gap-1";
  const dotClasses = size === "md" ? "w-2 h-2" : "w-1.5 h-1.5";
  const arrowClasses = size === "md" ? "w-3.5 h-3.5" : "w-3 h-3";

  if (video.platform === "LeetCode") {
    return (
      <a
        href={video.problemUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center ${sizeClasses} rounded-full font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-1 ring-inset ring-amber-500/20 hover:bg-amber-500/20 transition-colors`}
      >
        <span className={`${dotClasses} rounded-full bg-amber-500`} />
        LeetCode
        <ArrowUpRight className={`${arrowClasses} opacity-60`} />
      </a>
    );
  }

  if (video.platform === "GFG") {
    return (
      <a
        href={video.problemUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center ${sizeClasses} rounded-full font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-500/20 hover:bg-emerald-500/20 transition-colors`}
      >
        <span className={`${dotClasses} rounded-full bg-emerald-500`} />
        GFG
        <ArrowUpRight className={`${arrowClasses} opacity-60`} />
      </a>
    );
  }

  return (
    <a
      href={video.problemUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center ${sizeClasses} rounded-full font-medium bg-sky-500/10 text-sky-700 dark:text-sky-300 ring-1 ring-inset ring-sky-500/20 hover:bg-sky-500/20 transition-colors`}
    >
      <span className={`${dotClasses} rounded-full bg-sky-500`} />
      Problem
      <ArrowUpRight className={`${arrowClasses} opacity-60`} />
    </a>
  );
}

export function ArticlePill({ video, size = "sm" }: { video: VideoItem; size?: "sm" | "md" }) {
  if (!video.articleUrl) return null;
  const sizeClasses = size === "md" ? "px-3.5 py-2 text-xs gap-1.5" : "px-2.5 py-1 text-[11px] gap-1";
  const iconClasses = size === "md" ? "w-3.5 h-3.5" : "w-3 h-3";
  return (
    <a
      href={video.articleUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center ${sizeClasses} rounded-full font-medium bg-violet-500/10 text-violet-700 dark:text-violet-300 ring-1 ring-inset ring-violet-500/20 hover:bg-violet-500/20 transition-colors`}
    >
      <FileText className={iconClasses} />
      Article
    </a>
  );
}
