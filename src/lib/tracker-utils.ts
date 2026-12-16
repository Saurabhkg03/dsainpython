import type { PlatformType, VideoItem } from "@/types/tracker";

export const SHEET_ID = "1AWE15Fy3wD2iqu2vjK_R7cCiuvSsjYQclcdZmHpF66o";
export const DEFAULT_PLAYLIST_ID = "PLhR2IpV1b2FwWwviBHRrR118YAaSlyhTU";
export const OFFICIAL_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${DEFAULT_PLAYLIST_ID}`;
export const OFFICIAL_SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit?usp=sharing`;

export function getYoutubeId(video: Pick<VideoItem, "id" | "videoId">): string {
  return video.videoId || video.id.replace(/_p\d+$/, "");
}

export function extractYouTubeId(input: string): string | null {
  if (!input) return null;
  const trimmed = String(input).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const regex =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = trimmed.match(regex);
  return match ? match[1] : null;
}

export function detectPlatform(url: string): PlatformType {
  if (!url) return "Concept";
  const u = url.toLowerCase();
  if (u.includes("leetcode.com")) return "LeetCode";
  if (u.includes("geeksforgeeks.org")) return "GFG";
  if (
    u.includes("naukri.com") ||
    u.includes("codingninjas.com") ||
    u.includes("interviewbit.com") ||
    u.includes("hackerrank.com")
  ) {
    return "Other";
  }
  return "Other";
}

export function cleanModuleName(name: string): string {
  const cleaned = name.replace(/\s*\([^)]*\)/g, "").trim();
  const mapping: Record<string, string> = {
    "Basics of programming": "Basics & Complexity",
    "Different types of Sorting": "Sorting",
    "Problems on Arrays": "Arrays & Two Pointers",
    "Binary Search": "Binary Search",
    Strings: "Strings",
    "Linked List": "Linked Lists",
    "Bit Manipulation": "Bit Manipulation",
    Recursion: "Recursion & Backtracking",
    "Stacks and Queues": "Stacks & Queues",
    "Sliding Window and Two Pointers": "Sliding Window",
    "Greedy Algorithms": "Greedy",
    "Binary Trees": "Binary Trees",
    "Binary Search Trees": "BST",
    Heaps: "Heaps",
    Graphs: "Graphs",
    "Dynamic Programming": "Dynamic Programming",
    Tries: "Tries",
  };
  return mapping[cleaned] || cleaned;
}

export function autoCategorizeTopic(text: string): string {
  const t = (text || "").toLowerCase();
  if (/\btrie\b|prefix tree/.test(t)) return "Tries";
  if (/\bheap\b|priority queue|kth largest|top k/.test(t)) return "Heaps";
  if (
    /\bdp\b|dynamic programming|knapsack|house robber|fibonacci|climb|lcs|lis|memoization|tabulation/.test(
      t
    )
  ) {
    return "Dynamic Programming";
  }
  if (
    /\bgraph\b|bfs|dfs|dijkstra|bellman|floyd|mst|kruskal|prim|union[- ]find|disjoint set|topological|island|rotting oranges/.test(
      t
    )
  ) {
    return "Graphs";
  }
  if (/\bbst\b|binary search tree/.test(t)) return "BST";
  if (
    /binary tree|preorder|inorder|postorder|level order|diameter|height balanced|top view|bottom view|lca/.test(
      t
    )
  ) {
    return "Binary Trees";
  }
  if (/greedy|lemonade|platform|jump game|fractional knapsack|interval|meeting/.test(t)) {
    return "Greedy";
  }
  if (
    /sliding window|two pointer|subarray|substring|longest repeating|consecutive ones iii/.test(
      t
    )
  ) {
    return "Sliding Window";
  }
  if (/stack|queue|deque|monotonic|next greater|parentheses|lru|lfu/.test(t)) {
    return "Stacks & Queues";
  }
  if (/bit manipulation|bitwise|xor|power of two|set bit/.test(t)) {
    return "Bit Manipulation";
  }
  if (/linked list|doubly linked|reverse list|middle of|cycle|merge two sorted/.test(t)) {
    return "Linked Lists";
  }
  if (/\bstring\b|anagram|isomorphic|roman|atoi/.test(t)) return "Strings";
  if (
    /binary search|lower bound|upper bound|rotated sorted|peak element|koko|allocate/.test(
      t
    )
  ) {
    return "Binary Search";
  }
  if (/sort|bubble|selection|insertion|merge sort|quick sort/.test(t)) return "Sorting";
  if (
    /recursion|subsequence|subset|permutation|combination|n-queen|sudoku|backtrack|hashing|frequency|factorial|palindrome/.test(
      t
    )
  ) {
    return "Recursion & Backtracking";
  }
  if (
    /array|two sum|3sum|4sum|kadane|matrix|rotate|spiral|consecutive|stock|majority|missing number/.test(
      t
    )
  ) {
    return "Arrays & Two Pointers";
  }
  return "Basics & Complexity";
}

export function extractLinksFromText(text: string): {
  problemUrl: string;
  articleUrl: string;
} {
  const urls = (text || "").match(/https?:\/\/[^\s"'<>()]+/g) || [];
  let problemUrl = "";
  let articleUrl = "";
  for (const raw of urls) {
    const clean = raw.replace(/[.,;)]+$/, "");
    const lower = clean.toLowerCase();
    if (
      !problemUrl &&
      /(leetcode\.com|geeksforgeeks\.org|naukri\.com|codingninjas\.com|interviewbit\.com|hackerrank\.com)/.test(
        lower
      )
    ) {
      problemUrl = clean;
    } else if (!articleUrl && lower.includes("codeanddebug.in")) {
      articleUrl = clean;
    }
  }
  return { problemUrl, articleUrl };
}

export function parseDurationToSeconds(dur: string): number {
  if (!dur) return 0;
  const parts = dur.split(":").map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

export function formatSeconds(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
