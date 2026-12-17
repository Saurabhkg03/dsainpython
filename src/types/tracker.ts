export type PlatformType = "LeetCode" | "GFG" | "Other" | "Concept";
export type NoteDifficulty = "Concept" | "Easy" | "Medium" | "Hard";
export type SyncSource = "bundled" | "sheet" | "youtube" | "paste";
export type ViewMode = "grid" | "list";
export type StatusFilter = "all" | "unwatched" | "watched" | "solved" | "revision";
export type PlatformFilter = "all" | PlatformType;
export type DifficultyFilter = "all" | NoteDifficulty;
export type SortOption =
  | "part-asc"
  | "part-desc"
  | "duration-asc"
  | "duration-desc"
  | "unwatched-first";

export interface CodeApproach {
  label: string;
  isOptimal?: boolean;
  timeComplexity: string;
  spaceComplexity: string;
  intuition: string;
  code: string;
}

export interface VideoStudyNoteMeta {
  id: string;
  part: number;
  difficulty: NoteDifficulty;
  pattern: string;
  quickSummary: string;
  optimalTime: string;
  optimalSpace: string;
  approachCount: number;
  hasDryRun: boolean;
}

export interface VideoStudyNote extends VideoStudyNoteMeta {
  problemSummary: string;
  approaches: CodeApproach[];
  keyTakeaways: string[];
  dryRun: string;
  edgeCases: string[];
  pythonTips: string[];
}

export interface VideoItem {
  part: number;
  id: string;
  videoId?: string;
  title: string;
  topic: string;
  subtopic?: string;
  duration: string;
  problemUrl: string;
  platform: PlatformType;
  articleUrl: string;
}

export interface StreakState {
  count: number;
  lastActiveDate: string | null;
}

export interface CloudSyncConfig {
  syncKey: string;
  autoSync: boolean;
  lastSyncedAt?: string;
}

export interface TrackerState {
  watched: Record<string, boolean>;
  solved: Record<string, boolean>;
  starred: Record<string, boolean>;
  notes: Record<string, string>;
  syncedVideos: VideoItem[];
  customVideos: VideoItem[];
  syncSource: SyncSource;
  ytApiKey: string;
  theme: "dark" | "light";
  viewMode: ViewMode;
  showStats?: boolean;
  streak: StreakState;
  cloudSync?: CloudSyncConfig;
}
