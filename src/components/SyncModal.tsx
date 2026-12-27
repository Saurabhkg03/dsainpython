"use client";

import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { ExternalLink, RefreshCw, Sparkles, Upload, X } from "lucide-react";
import { YoutubeIcon } from "@/components/ResourceBadges";
import {
  DEFAULT_PLAYLIST_ID,
  OFFICIAL_SHEET_URL,
  autoCategorizeTopic,
  detectPlatform,
  extractLinksFromText,
  extractYouTubeId,
} from "@/lib/tracker-utils";
import type { PlatformType, SyncSource, VideoItem } from "@/types/tracker";

interface SyncModalProps {
  isOpen: boolean;
  activeTab: "sheet" | "youtube" | "paste" | "single";
  topics: string[];
  existingVideos: VideoItem[];
  savedYtApiKey: string;
  isSyncingSheet: boolean;
  onChangeTab: (tab: "sheet" | "youtube" | "paste" | "single") => void;
  onClose: () => void;
  onSyncSheet: () => Promise<{ count: number; message: string }>;
  onSyncedVideos: (videos: VideoItem[], source: SyncSource, savedKey?: string) => void;
  onAddSingleVideo: (video: VideoItem) => void;
  onShowToast: (msg: string) => void;
}

export function SyncModal({
  isOpen,
  activeTab,
  topics,
  existingVideos,
  savedYtApiKey,
  isSyncingSheet,
  onChangeTab,
  onClose,
  onSyncSheet,
  onSyncedVideos,
  onAddSingleVideo,
  onShowToast,
}: SyncModalProps) {
  const [sheetLog, setSheetLog] = useState("");
  const [playlistId, setPlaylistId] = useState(DEFAULT_PLAYLIST_ID);
  const [ytApiKey, setYtApiKey] = useState(savedYtApiKey);
  const [saveKey, setSaveKey] = useState(true);
  const [ytProgress, setYtProgress] = useState("");
  const [ytLoading, setYtLoading] = useState(false);
  const [bulkText, setBulkText] = useState("");

  // Single video form state
  const [singleUrl, setSingleUrl] = useState("");
  const [singlePart, setSinglePart] = useState(String(existingVideos.length + 1));
  const [singleDuration, setSingleDuration] = useState("");
  const [singleTitle, setSingleTitle] = useState("");
  const [singleTopic, setSingleTopic] = useState("Basics & Complexity");
  const [singlePlatform, setSinglePlatform] = useState<PlatformType>("LeetCode");
  const [singleProblemUrl, setSingleProblemUrl] = useState("");
  const [singleArticleUrl, setSingleArticleUrl] = useState("");

  useEffect(() => {
    if (isOpen) {
      setYtApiKey(savedYtApiKey);
      setSinglePart(String(existingVideos.length + 1));
    }
  }, [isOpen, savedYtApiKey, existingVideos.length]);

  if (!isOpen) return null;

  const detectedThumbId = extractYouTubeId(singleUrl);

  const handleTriggerSheetSync = async () => {
    setSheetLog("Fetching & parsing Official Google Sheet via Next.js server...");
    const result = await onSyncSheet();
    setSheetLog(result.message);
  };

  const handleYouTubeSync = async () => {
    const cleanKey = ytApiKey.trim();
    const cleanPid = playlistId.trim() || DEFAULT_PLAYLIST_ID;
    if (!cleanKey) {
      setYtProgress("Please paste your YouTube Data API v3 key.");
      return;
    }

    setYtLoading(true);
    setYtProgress("Starting fetch...");

    let nextPageToken = "";
    const allItems: Array<{
      snippet?: {
        resourceId?: { videoId?: string };
        title?: string;
        description?: string;
      };
    }> = [];

    try {
      do {
        const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${encodeURIComponent(
          cleanPid
        )}&key=${encodeURIComponent(cleanKey)}${
          nextPageToken ? `&pageToken=${nextPageToken}` : ""
        }`;
        const res = await fetch(url);
        const data = await res.json();

        if (!res.ok || data.error) {
          throw new Error(data.error?.message || `HTTP ${res.status}`);
        }

        const items = data.items || [];
        allItems.push(...items);
        setYtProgress(`Fetched ${allItems.length} videos...`);
        nextPageToken = data.nextPageToken || "";
      } while (nextPageToken);

      const parsed: VideoItem[] = allItems
        .filter(
          (item) =>
            item.snippet &&
            item.snippet.resourceId?.videoId &&
            item.snippet.title !== "Private video" &&
            item.snippet.title !== "Deleted video"
        )
        .map((item, idx) => {
          const vidId = item.snippet!.resourceId!.videoId!;
          const title = item.snippet!.title || `Video ${idx + 1}`;
          const desc = item.snippet!.description || "";
          const { problemUrl, articleUrl } = extractLinksFromText(desc);
          const partMatch = title.match(/part\s*#?\s*(\d+)/i);

          return {
            part: partMatch ? parseInt(partMatch[1], 10) : idx + 1,
            id: vidId,
            videoId: vidId,
            title,
            topic: autoCategorizeTopic(`${title} ${desc.slice(0, 200)}`),
            duration: "",
            problemUrl,
            platform: detectPlatform(problemUrl),
            articleUrl,
          };
        });

      if (parsed.length === 0) {
        throw new Error("No public videos found in this playlist.");
      }

      onSyncedVideos(parsed, "youtube", saveKey ? cleanKey : undefined);
      onClose();
      onShowToast(`Successfully synced ${parsed.length} videos from YouTube!`);
    } catch (err) {
      setYtProgress(`Error: ${err instanceof Error ? err.message : "Failed"}`);
    } finally {
      setYtLoading(false);
    }
  };

  const handleCSVUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setBulkText(String(ev.target?.result || ""));
      onShowToast('File loaded! Click "Parse & Import Videos".');
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleBulkPaste = () => {
    const raw = bulkText.trim();
    if (!raw) {
      onShowToast("Please paste sheet rows or upload a CSV first.");
      return;
    }

    const lines = raw.split(/\r?\n/).filter((l) => l.trim());
    const parsed: VideoItem[] = [];
    let currentTopic = "Basics & Complexity";
    let autoPart = 1;

    for (const line of lines) {
      const cols = line.includes("\t") ? line.split("\t") : line.split(",");
      const cleanCols = cols.map((c) => c.replace(/^"|"$/g, "").trim()).filter(Boolean);
      if (cleanCols.length === 0) continue;

      const ytId = extractYouTubeId(line);
      const { problemUrl, articleUrl } = extractLinksFromText(line);

      if (!ytId && !problemUrl && cleanCols.length <= 2 && cleanCols[0].length <= 45) {
        currentTopic = cleanCols[0];
        continue;
      }

      if (ytId) {
        const titleCols = cleanCols.filter((c) => !/^https?:\/\//i.test(c) && c.length > 3);
        const title =
          titleCols.sort((a, b) => b.length - a.length)[0] || `DSA Video Part ${autoPart}`;
        const partMatch = line.match(/part\s*#?\s*(\d+)/i);

        parsed.push({
          part: partMatch ? parseInt(partMatch[1], 10) : autoPart,
          id: ytId,
          videoId: ytId,
          title,
          topic: currentTopic || autoCategorizeTopic(title),
          duration: "",
          problemUrl,
          platform: detectPlatform(problemUrl),
          articleUrl,
        });
        autoPart++;
      }
    }

    if (parsed.length === 0) {
      onShowToast("No YouTube video links found in the pasted text.");
      return;
    }

    onSyncedVideos(parsed, "paste");
    onClose();
    onShowToast(`Imported ${parsed.length} videos successfully!`);
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const id = extractYouTubeId(singleUrl);
    if (!id) {
      onShowToast("Please enter a valid YouTube URL or 11-character video ID.");
      return;
    }
    if (existingVideos.some((v) => v.id === id || v.videoId === id)) {
      onShowToast("This video is already in your tracker.");
      return;
    }

    const newVideo: VideoItem = {
      part: parseInt(singlePart, 10) || existingVideos.length + 1,
      id,
      videoId: id,
      title: singleTitle.trim(),
      topic: singleTopic,
      duration: singleDuration.trim(),
      platform: singlePlatform,
      problemUrl: singleProblemUrl.trim(),
      articleUrl: singleArticleUrl.trim(),
    };

    onAddSingleVideo(newVideo);
    setSingleUrl("");
    setSingleTitle("");
    setSingleDuration("");
    setSingleProblemUrl("");
    setSingleArticleUrl("");
    onClose();
    onShowToast(`Added Part ${newVideo.part} to your tracker!`);
  };

  const tabs: Array<{ id: "sheet" | "youtube" | "paste" | "single"; label: string }> = [
    { id: "sheet", label: "1. Auto Google Sheet" },
    { id: "youtube", label: "2. YouTube API" },
    { id: "paste", label: "3. Paste Sheet / CSV" },
    { id: "single", label: "+ Add Single Video" },
  ];

  const availableTopics = topics.filter((t) => t !== "All");

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm"
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#111116] border border-slate-200 dark:border-white/[0.09] shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.07]">
          <h3 className="text-sm sm:text-base font-semibold flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-violet-500" />
            Sync &amp; Add Lessons
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.07] text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 px-5 pt-3 border-b border-slate-200/80 dark:border-white/[0.07] overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "border-violet-500 text-violet-600 dark:text-violet-300"
                    : "border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-5">
          {activeTab === "sheet" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">
                    Official Code &amp; Debug Google Sheet
                  </span>
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                    Server XLSX Sync
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                  All 230 playlist lessons are already pre-loaded! Click below anytime to pull
                  updates directly from the public Google Sheet via Next.js (preserving every
                  LeetCode, GFG, and Article hyperlink without losing your progress or notes).
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isSyncingSheet}
                    onClick={handleTriggerSheetSync}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncingSheet ? "animate-spin" : ""}`} />
                    {isSyncingSheet ? "Syncing..." : "Sync Official Sheet Now"}
                  </button>
                  <a
                    href={OFFICIAL_SHEET_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-200/70 dark:bg-[#26262c] hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Sheet
                  </a>
                </div>
              </div>
              {sheetLog && (
                <div className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                  {sheetLog}
                </div>
              )}
            </div>
          )}

          {activeTab === "youtube" && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                Optionally sync directly from a YouTube playlist using your own YouTube Data API v3
                key. Auto-extracts LeetCode, GFG &amp; Code &amp; Debug links from video
                descriptions.
              </p>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                    YouTube Playlist ID
                  </label>
                  <input
                    type="text"
                    value={playlistId}
                    onChange={(e) => setPlaylistId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                    YouTube Data API v3 Key
                  </label>
                  <input
                    type="password"
                    value={ytApiKey}
                    onChange={(e) => setYtApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                  <label className="inline-flex items-center gap-1.5 mt-1.5 text-[11px] text-slate-500 dark:text-zinc-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={saveKey}
                      onChange={(e) => setSaveKey(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    Save API key locally in browser
                  </label>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={ytLoading}
                    onClick={handleYouTubeSync}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white transition-colors cursor-pointer"
                  >
                    <YoutubeIcon className="w-4 h-4" />
                    Fetch Playlist Videos
                  </button>
                  {ytProgress && (
                    <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                      {ytProgress}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "paste" && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                Paste rows from a spreadsheet (<code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-[#26262c]">Ctrl+A</code>,{" "}
                <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-[#26262c]">Ctrl+C</code>) or upload a CSV/TSV file.
              </p>
              <textarea
                rows={6}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder="Paste rows from Google Sheets or CSV here..."
                className="w-full p-3 rounded-xl text-xs font-mono bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-[#26262c] hover:bg-slate-200 dark:hover:bg-zinc-700 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  Upload .csv / .tsv
                  <input
                    type="file"
                    accept=".csv,.tsv,.txt"
                    onChange={handleCSVUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleBulkPaste}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Parse &amp; Import Videos
                </button>
              </div>
            </div>
          )}

          {activeTab === "single" && (
            <form onSubmit={handleAddSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                  YouTube Video URL or 11-char ID *
                </label>
                <input
                  type="text"
                  required
                  value={singleUrl}
                  onChange={(e) => setSingleUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
                {detectedThumbId && (
                  <div className="mt-2 flex items-center gap-3 p-2 rounded-xl bg-slate-100 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c]">
                    <img
                      src={`https://i.ytimg.com/vi/${detectedThumbId}/mqdefault.jpg`}
                      alt="Preview"
                      className="w-24 aspect-video object-cover rounded-lg"
                    />
                    <div className="text-xs">
                      <p className="font-medium text-emerald-600 dark:text-emerald-400">
                        Valid Video ID Detected
                      </p>
                      <p className="font-mono text-slate-500 dark:text-zinc-400 mt-0.5">
                        ID: {detectedThumbId}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                    Part # *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={singlePart}
                    onChange={(e) => setSinglePart(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                    Duration (mm:ss)
                  </label>
                  <input
                    type="text"
                    value={singleDuration}
                    onChange={(e) => setSingleDuration(e.target.value)}
                    placeholder="e.g. 18:45"
                    className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                  Video Title *
                </label>
                <input
                  type="text"
                  required
                  value={singleTitle}
                  onChange={(e) => setSingleTitle(e.target.value)}
                  placeholder="e.g. Leetcode 53: Maximum Subarray"
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                    Topic *
                  </label>
                  <select
                    value={singleTopic}
                    onChange={(e) => setSingleTopic(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c]"
                  >
                    {availableTopics.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                    Platform
                  </label>
                  <select
                    value={singlePlatform}
                    onChange={(e) => setSinglePlatform(e.target.value as PlatformType)}
                    className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c]"
                  >
                    <option value="LeetCode">LeetCode</option>
                    <option value="GFG">GeeksforGeeks (GFG)</option>
                    <option value="Other">Other</option>
                    <option value="Concept">Concept</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                    Problem URL
                  </label>
                  <input
                    type="url"
                    value={singleProblemUrl}
                    onChange={(e) => setSingleProblemUrl(e.target.value)}
                    placeholder="https://leetcode.com/problems/..."
                    className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-zinc-300 mb-1">
                    Article URL
                  </label>
                  <input
                    type="url"
                    value={singleArticleUrl}
                    onChange={(e) => setSingleArticleUrl(e.target.value)}
                    placeholder="https://codeanddebug.in/blog/..."
                    className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-[#0d0d0f] border border-slate-200 dark:border-[#26262c]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-[#26262c] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                >
                  Add Video
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
