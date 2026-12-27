"use client";

import { type ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SearchX } from "lucide-react";
import { BackupModal } from "@/components/BackupModal";
import { FilterControls } from "@/components/FilterControls";
import { Header } from "@/components/Header";
import { KpiStrip } from "@/components/KpiStrip";
import { NotesModal } from "@/components/NotesModal";
import { PlayerModal } from "@/components/PlayerModal";
import { SyncModal } from "@/components/SyncModal";
import { Toast } from "@/components/Toast";
import { TopicProgressPanel } from "@/components/TopicProgressPanel";
import { VideoGrid } from "@/components/VideoGrid";
import { VideoTable } from "@/components/VideoTable";
import { getLocalDateString, parseDurationToSeconds } from "@/lib/tracker-utils";
import type {
  CloudSyncConfig,
  DifficultyFilter,
  PlatformFilter,
  SortOption,
  StatusFilter,
  SyncSource,
  TrackerState,
  VideoItem,
  VideoStudyNote,
  VideoStudyNoteMeta,
  ViewMode,
} from "@/types/tracker";

const STORAGE_KEY = "dsa_python_full_tracker_v3";
const LEGACY_STORAGE_KEY = "dsa_python_full_tracker_v2";

const DEFAULT_STATE: TrackerState = {
  watched: {},
  solved: {},
  starred: {},
  notes: {},
  syncedVideos: [],
  customVideos: [],
  syncSource: "bundled",
  ytApiKey: "",
  theme: "dark",
  viewMode: "grid",
  showStats: true,
  streak: { count: 0, lastActiveDate: null },
  cloudSync: { syncKey: "my-dsa-progress", autoSync: true },
};

function recordStreak(prev: TrackerState["streak"]): TrackerState["streak"] {
  const today = getLocalDateString();
  if (prev.lastActiveDate === today) return prev;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);

  return {
    count: prev.lastActiveDate === yesterdayStr ? prev.count + 1 : 1,
    lastActiveDate: today,
  };
}

export function TrackerApp({
  initialVideos,
  notesIndex,
}: {
  initialVideos: VideoItem[];
  notesIndex: VideoStudyNoteMeta[];
}) {
  const [state, setState] = useState<TrackerState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  const [activeTopic, setActiveTopic] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("part-asc");
  const [displayLimit, setDisplayLimit] = useState(48);

  const [topicsOpen, setTopicsOpen] = useState(false);
  const [playerState, setPlayerState] = useState<{ id: string; focusNotes: boolean } | null>(null);
  const [notesModalId, setNotesModalId] = useState<string | null>(null);
  const [expandedNoteIds, setExpandedNoteIds] = useState<Record<string, boolean>>({});
  const [notesCache, setNotesCache] = useState<Record<string, VideoStudyNote>>({});
  const [loadingNotes, setLoadingNotes] = useState<Record<string, boolean>>({});
  const notesCacheRef = useRef<Record<string, VideoStudyNote>>({});
  const [syncModalTab, setSyncModalTab] = useState<"sheet" | "youtube" | "paste" | "single" | null>(
    null
  );
  const [backupOpen, setBackupOpen] = useState(false);
  const [isSyncingSheet, setIsSyncingSheet] = useState(false);
  const [dbConfigured, setDbConfigured] = useState<boolean | null>(null);
  const [isCloudBusy, setIsCloudBusy] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextAutoSyncRef = useRef(false);
  const cloudReadyRef = useRef(false);
  const lastSavedPayloadRef = useRef("");

  const notesMetaMap = useMemo(() => {
    const map: Record<string, VideoStudyNoteMeta> = {};
    for (const meta of notesIndex) {
      map[meta.id] = meta;
    }
    return map;
  }, [notesIndex]);

  const ensureNoteLoaded = useCallback(
    async (id: string) => {
      if (!notesMetaMap[id]) return;
      if (notesCacheRef.current[id]) return;
      setLoadingNotes((prev) => ({ ...prev, [id]: true }));
      try {
        const res = await fetch(`/notes/${encodeURIComponent(id)}.json`);
        if (res.ok) {
          const data = (await res.json()) as VideoStudyNote;
          notesCacheRef.current[id] = data;
          setNotesCache((prev) => ({ ...prev, [id]: data }));
        }
      } catch (err) {
        console.error(`Failed to load study note for ${id}:`, err);
      } finally {
        setLoadingNotes((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    },
    [notesMetaMap]
  );

  const toggleExpandNote = useCallback(
    (id: string) => {
      setExpandedNoteIds((prev) => {
        const willOpen = !prev[id];
        if (willOpen) {
          void ensureNoteLoaded(id);
        }
        return { ...prev, [id]: willOpen };
      });
    },
    [ensureNoteLoaded]
  );

  const openNotesModal = useCallback(
    (id: string) => {
      void ensureNoteLoaded(id);
      setNotesModalId(id);
    },
    [ensureNoteLoaded]
  );

  const openPlayerModal = useCallback(
    (id: string, focusNotes = false) => {
      void ensureNoteLoaded(id);
      setPlayerState({ id, focusNotes });
    },
    [ensureNoteLoaded]
  );

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  // Load state (and migrate user progress from v2 HTML tracker if present)
  useEffect(() => {
    try {
      const rawV3 = localStorage.getItem(STORAGE_KEY);
      if (rawV3) {
        const parsed = JSON.parse(rawV3);
        setState((prev) => ({
          ...prev,
          ...parsed,
          streak: { ...prev.streak, ...(parsed.streak || {}) },
        }));
      } else {
        const rawV2 = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (rawV2) {
          const parsed = JSON.parse(rawV2);
          setState((prev) => ({
            ...prev,
            watched: parsed.watched || {},
            solved: parsed.solved || {},
            starred: parsed.starred || {},
            notes: parsed.notes || {},
            customVideos: parsed.customVideos || [],
            ytApiKey: parsed.ytApiKey || "",
            theme: parsed.theme === "light" ? "light" : "dark",
            viewMode: parsed.viewMode === "list" ? "list" : "grid",
            streak: { ...prev.streak, ...(parsed.streak || {}) },
            syncSource: "bundled",
            syncedVideos: [],
          }));
        }
      }
    } catch (err) {
      console.error("Failed to load saved tracker state:", err);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist state & apply theme class
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Failed to save state:", err);
    }
    const html = document.documentElement;
    if (state.theme === "dark") {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
  }, [state, hydrated]);

  // Check if Neon Postgres is configured and auto-load progress on startup
  useEffect(() => {
    if (!hydrated) return;
    const syncKey = state.cloudSync?.syncKey || "my-dsa-progress";
    const autoSyncEnabled = state.cloudSync?.autoSync ?? true;

    fetch(`/api/progress?key=${encodeURIComponent(syncKey)}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        const configured = Boolean(data?.configured);
        setDbConfigured(configured);
        if (configured && data?.found && data?.state && autoSyncEnabled) {
          const mergedStreak = { ...state.streak, ...(data.state.streak || {}) };
          const { cloudSync: _c, ytApiKey: _y, ...mergedSafe } = {
            ...state,
            ...data.state,
            streak: mergedStreak,
          };
          lastSavedPayloadRef.current = JSON.stringify(mergedSafe);
          skipNextAutoSyncRef.current = true;
          setState((prev) => ({
            ...prev,
            ...data.state,
            streak: { ...prev.streak, ...(data.state.streak || {}) },
            cloudSync: {
              syncKey: data.syncKey || syncKey,
              autoSync: autoSyncEnabled,
              lastSyncedAt: data.updatedAt,
            },
          }));
        } else if (configured && !data?.found) {
          // If no cloud record exists yet and user has no local progress, don't push empty state
          const hasLocalProgress =
            Object.keys(state.watched).length > 0 ||
            Object.keys(state.solved).length > 0 ||
            Object.keys(state.starred).length > 0 ||
            Object.keys(state.notes).length > 0 ||
            state.customVideos.length > 0;
          if (!hasLocalProgress) {
            const { cloudSync: _c, ytApiKey: _y, ...safePayload } = state;
            lastSavedPayloadRef.current = JSON.stringify(safePayload);
          }
        }
        cloudReadyRef.current = true;
      })
      .catch(() => {
        setDbConfigured(false);
        cloudReadyRef.current = true;
      });
    // Only run once after initial localStorage hydration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  // Debounced background auto-sync to Neon Postgres when enabled
  useEffect(() => {
    if (!hydrated || !dbConfigured || !cloudReadyRef.current) return;
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return;
    }
    const cfg = state.cloudSync ?? { syncKey: "my-dsa-progress", autoSync: true };
    if (!cfg.autoSync || !cfg.syncKey.trim()) return;

    const { cloudSync: _c, ytApiKey: _y, ...safePayload } = state;
    const serialized = JSON.stringify(safePayload);
    if (serialized === lastSavedPayloadRef.current) return;

    if (autoSyncTimerRef.current) clearTimeout(autoSyncTimerRef.current);
    autoSyncTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ syncKey: cfg.syncKey, state: safePayload }),
        });
        const data = await res.json();
        if (res.ok && data?.updatedAt) {
          lastSavedPayloadRef.current = serialized;
          skipNextAutoSyncRef.current = true;
          setState((prev) => ({
            ...prev,
            cloudSync: {
              syncKey: data.syncKey || cfg.syncKey,
              autoSync: cfg.autoSync,
              lastSyncedAt: data.updatedAt,
            },
          }));
        }
      } catch (err) {
        console.error("Auto-sync to Postgres failed:", err);
      }
    }, 1000);

    return () => {
      if (autoSyncTimerRef.current) clearTimeout(autoSyncTimerRef.current);
    };
  }, [
    hydrated,
    dbConfigured,
    state.watched,
    state.solved,
    state.starred,
    state.notes,
    state.syncedVideos,
    state.syncSource,
    state.customVideos,
    state.streak,
    state.theme,
    state.viewMode,
    state.showStats,
    state.cloudSync?.autoSync,
    state.cloudSync?.syncKey,
  ]);

  // Escape closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPlayerState(null);
        setNotesModalId(null);
        setSyncModalTab(null);
        setBackupOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lock body scroll when any modal is open
  useEffect(() => {
    const anyModalOpen = Boolean(playerState || notesModalId || syncModalTab || backupOpen);
    document.body.style.overflow = anyModalOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [playerState, notesModalId, syncModalTab, backupOpen]);

  const allVideos = useMemo(() => {
    const durationByVideoId = new Map<string, string>();
    for (const v of initialVideos) {
      const vid = v.videoId || v.id;
      if (v.duration) durationByVideoId.set(vid, v.duration);
    }
    const base =
      state.syncedVideos.length > 0
        ? state.syncedVideos.map((v) =>
            v.duration
              ? v
              : { ...v, duration: durationByVideoId.get(v.videoId || v.id) || "" }
          )
        : initialVideos;
    const seen = new Set(base.map((v) => v.id));
    const extras = state.customVideos.filter((v) => !seen.has(v.id));
    return [...base, ...extras];
  }, [state.syncedVideos, state.customVideos, initialVideos]);

  const topics = useMemo(() => {
    const set = new Set<string>();
    for (const v of allVideos) {
      if (v.topic) set.add(v.topic);
    }
    return ["All", ...Array.from(set)];
  }, [allVideos]);

  const filteredVideos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = allVideos.filter((v) => {
      const meta = notesMetaMap[v.id];
      if (activeTopic !== "All" && v.topic !== activeTopic) return false;
      if (statusFilter === "watched" && !state.watched[v.id]) return false;
      if (statusFilter === "unwatched" && state.watched[v.id]) return false;
      if (statusFilter === "solved" && !state.solved[v.id]) return false;
      if (statusFilter === "revision" && !state.starred[v.id]) return false;
      if (platformFilter !== "all" && v.platform !== platformFilter) return false;
      if (difficultyFilter !== "all" && meta?.difficulty !== difficultyFilter) return false;

      if (query) {
        const note = (state.notes[v.id] || "").toLowerCase();
        const metaText = meta
          ? `${meta.pattern} ${meta.difficulty} ${meta.quickSummary}`
          : "";
        const searchable = `${v.title} part ${v.part} ${v.topic} ${v.subtopic || ""} ${v.platform} ${metaText} ${note}`.toLowerCase();
        if (!searchable.includes(query)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === "part-asc") return a.part - b.part;
      if (sortBy === "part-desc") return b.part - a.part;
      if (sortBy === "duration-asc") {
        return parseDurationToSeconds(a.duration) - parseDurationToSeconds(b.duration);
      }
      if (sortBy === "duration-desc") {
        return parseDurationToSeconds(b.duration) - parseDurationToSeconds(a.duration);
      }
      if (sortBy === "unwatched-first") {
        const wa = state.watched[a.id] ? 1 : 0;
        const wb = state.watched[b.id] ? 1 : 0;
        if (wa !== wb) return wa - wb;
        return a.part - b.part;
      }
      return a.part - b.part;
    });

    return list;
  }, [
    allVideos,
    notesMetaMap,
    activeTopic,
    statusFilter,
    platformFilter,
    difficultyFilter,
    searchQuery,
    sortBy,
    state.watched,
    state.solved,
    state.starred,
    state.notes,
  ]);

  const visibleVideos = useMemo(
    () => filteredVideos.slice(0, displayLimit),
    [filteredVideos, displayLimit]
  );

  const hasActiveFilters =
    activeTopic !== "All" ||
    searchQuery.trim() !== "" ||
    statusFilter !== "all" ||
    platformFilter !== "all" ||
    difficultyFilter !== "all";

  const toggleWatched = (id: string) => {
    setState((prev) => {
      const nextWatched = { ...prev.watched };
      const marking = !nextWatched[id];
      if (marking) nextWatched[id] = true;
      else delete nextWatched[id];
      return {
        ...prev,
        watched: nextWatched,
        streak: marking ? recordStreak(prev.streak) : prev.streak,
      };
    });
  };

  const toggleSolved = (id: string) => {
    setState((prev) => {
      const nextSolved = { ...prev.solved };
      const marking = !nextSolved[id];
      if (marking) nextSolved[id] = true;
      else delete nextSolved[id];
      return {
        ...prev,
        solved: nextSolved,
        streak: marking ? recordStreak(prev.streak) : prev.streak,
      };
    });
  };

  const toggleStar = (id: string) => {
    setState((prev) => {
      const nextStarred = { ...prev.starred };
      if (nextStarred[id]) delete nextStarred[id];
      else nextStarred[id] = true;
      return { ...prev, starred: nextStarred };
    });
  };

  const saveNote = (id: string, val: string) => {
    setState((prev) => {
      const nextNotes = { ...prev.notes };
      if (val.trim()) nextNotes[id] = val;
      else delete nextNotes[id];
      return { ...prev, notes: nextNotes };
    });
  };

  const markActiveTopicWatched = () => {
    if (activeTopic === "All") return;
    const topicVids = allVideos.filter((v) => v.topic === activeTopic);
    setState((prev) => {
      const nextWatched = { ...prev.watched };
      for (const v of topicVids) nextWatched[v.id] = true;
      return {
        ...prev,
        watched: nextWatched,
        streak: recordStreak(prev.streak),
      };
    });
    showToast(`Marked all ${topicVids.length} videos in "${activeTopic}" as watched!`);
  };

  const pickRandomProblem = () => {
    let pool = allVideos.filter(
      (v) => v.problemUrl && (!state.watched[v.id] || state.starred[v.id])
    );
    if (pool.length === 0) pool = allVideos.filter((v) => !state.watched[v.id]);
    if (pool.length === 0) pool = allVideos;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openPlayerModal(pick.id, false);
    showToast(`Random Pick: Part ${pick.part} — ${pick.title}`);
  };

  const resetAllFilters = () => {
    setActiveTopic("All");
    setSearchQuery("");
    setStatusFilter("all");
    setPlatformFilter("all");
    setDifficultyFilter("all");
    setSortBy("part-asc");
    setDisplayLimit(48);
  };

  const handleSyncSheet = async () => {
    setIsSyncingSheet(true);
    try {
      const res = await fetch("/api/sync-sheet");
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.videos)) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setState((prev) => ({
        ...prev,
        syncedVideos: data.videos,
        syncSource: "sheet",
      }));
      showToast(`Synced ${data.videos.length} videos from Google Sheet!`);
      return {
        count: data.videos.length,
        message: `✓ Synced ${data.videos.length} videos from Official Google Sheet.`,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      showToast("Sheet sync failed — using complete bundled dataset.");
      return {
        count: allVideos.length,
        message: `Could not reach sheet (${msg}). Using pre-loaded ${allVideos.length} videos.`,
      };
    } finally {
      setIsSyncingSheet(false);
    }
  };

  const handlePushCloud = async (syncKey: string, autoSync: boolean): Promise<boolean> => {
    setIsCloudBusy(true);
    try {
      const { cloudSync: _c, ytApiKey: _y, ...safePayload } = state;
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ syncKey, state: safePayload }),
      });
      const data = await res.json();
      setDbConfigured(Boolean(data?.configured));
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      lastSavedPayloadRef.current = JSON.stringify(safePayload);
      skipNextAutoSyncRef.current = true;
      setState((prev) => ({
        ...prev,
        cloudSync: {
          syncKey: data.syncKey || syncKey.trim(),
          autoSync,
          lastSyncedAt: data.updatedAt,
        },
      }));
      showToast("Progress saved to Neon Postgres!");
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save to SQL database.");
      return false;
    } finally {
      setIsCloudBusy(false);
    }
  };

  const handlePullCloud = async (syncKey: string, autoSync: boolean): Promise<boolean> => {
    setIsCloudBusy(true);
    try {
      const res = await fetch(`/api/progress?key=${encodeURIComponent(syncKey)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      setDbConfigured(Boolean(data?.configured));
      if (!data?.configured) {
        throw new Error("DATABASE_URL is not configured yet.");
      }
      if (!data?.found || !data?.state) {
        throw new Error(`No saved progress found for "${syncKey}".`);
      }
      const mergedStreak = { ...state.streak, ...(data.state.streak || {}) };
      const { cloudSync: _c, ytApiKey: _y, ...mergedSafe } = {
        ...state,
        ...data.state,
        streak: mergedStreak,
      };
      lastSavedPayloadRef.current = JSON.stringify(mergedSafe);
      skipNextAutoSyncRef.current = true;
      setState((prev) => ({
        ...prev,
        ...data.state,
        streak: { ...prev.streak, ...(data.state.streak || {}) },
        cloudSync: {
          syncKey: data.syncKey || syncKey.trim(),
          autoSync,
          lastSyncedAt: data.updatedAt,
        },
      }));
      showToast("Progress loaded from Neon Postgres!");
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to load from SQL database.");
      return false;
    } finally {
      setIsCloudBusy(false);
    }
  };

  const handleUpdateCloudSettings = (config: Partial<CloudSyncConfig>) => {
    skipNextAutoSyncRef.current = true;
    setState((prev) => ({
      ...prev,
      cloudSync: {
        syncKey: prev.cloudSync?.syncKey || "my-dsa-progress",
        autoSync: prev.cloudSync?.autoSync ?? true,
        lastSyncedAt: prev.cloudSync?.lastSyncedAt,
        ...config,
      },
    }));
  };

  const exportJSONFile = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dsa-python-tracker-backup-${getLocalDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Backup JSON downloaded!");
  };

  const copyJSONToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(state, null, 2));
      showToast("Backup JSON copied to clipboard!");
    } catch {
      showToast("Could not copy to clipboard. Use Download .json instead.");
    }
  };

  const importJSONFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(String(ev.target?.result || ""));
        if (typeof imported !== "object" || imported === null) {
          throw new Error("Invalid JSON");
        }
        setState((prev) => ({
          ...prev,
          ...imported,
          streak: { ...prev.streak, ...(imported.streak || {}) },
        }));
        setBackupOpen(false);
        showToast("Progress restored successfully!");
      } catch {
        showToast("Invalid backup JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const activePlayerVideo = playerState
    ? allVideos.find((v) => v.id === playerState.id) || null
    : null;
  const activePlayerIdx = activePlayerVideo
    ? filteredVideos.findIndex((v) => v.id === activePlayerVideo.id)
    : -1;

  const activeNotesVideo = notesModalId
    ? allVideos.find((v) => v.id === notesModalId) || null
    : null;
  const activeNotesIdx = activeNotesVideo
    ? filteredVideos.findIndex((v) => v.id === activeNotesVideo.id)
    : -1;

  const remainingCount = filteredVideos.length - visibleVideos.length;

  return (
    <>
      <Header
        totalVideos={allVideos.length}
        syncSource={state.syncSource}
        isSyncing={isSyncingSheet}
        theme={state.theme}
        showStats={state.showStats ?? true}
        onOpenSyncModal={(tab) => setSyncModalTab(tab)}
        onOpenBackupModal={() => setBackupOpen(true)}
        onPickRandom={pickRandomProblem}
        onToggleTopics={() => setTopicsOpen((o) => !o)}
        onToggleStats={() =>
          setState((prev) => ({ ...prev, showStats: !(prev.showStats ?? true) }))
        }
        onToggleTheme={() =>
          setState((prev) => ({ ...prev, theme: prev.theme === "dark" ? "light" : "dark" }))
        }
        onShowToast={showToast}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {hydrated && (state.showStats ?? true) && <KpiStrip videos={allVideos} state={state} />}

        <TopicProgressPanel
          isOpen={topicsOpen}
          videos={allVideos}
          topics={topics}
          activeTopic={activeTopic}
          watched={state.watched}
          onSelectTopic={(topic) => {
            const count = allVideos.filter((v) => v.topic === topic).length;
            setActiveTopic(topic);
            setDisplayLimit(48);
            setTopicsOpen(false);
            showToast(`Filtered by "${topic}" (${count} videos)`);
          }}
          onClose={() => setTopicsOpen(false)}
        />

        <FilterControls
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          platformFilter={platformFilter}
          difficultyFilter={difficultyFilter}
          sortBy={sortBy}
          viewMode={state.viewMode}
          activeTopic={activeTopic}
          topics={topics}
          allVideos={allVideos}
          visibleCount={visibleVideos.length}
          matchingCount={filteredVideos.length}
          hasActiveFilters={hasActiveFilters}
          onSearchChange={(q) => {
            setSearchQuery(q);
            setDisplayLimit(48);
          }}
          onStatusChange={(s) => {
            setStatusFilter(s);
            setDisplayLimit(48);
          }}
          onPlatformChange={(p) => {
            setPlatformFilter(p);
            setDisplayLimit(48);
          }}
          onDifficultyChange={(d) => {
            setDifficultyFilter(d);
            setDisplayLimit(48);
          }}
          onSortChange={(s) => {
            setSortBy(s);
            setDisplayLimit(48);
          }}
          onViewModeChange={(mode: ViewMode) =>
            setState((prev) => ({ ...prev, viewMode: mode }))
          }
          onSelectTopic={(topic) => {
            setActiveTopic(topic);
            setDisplayLimit(48);
          }}
          onMarkTopicWatched={markActiveTopicWatched}
          onResetFilters={resetAllFilters}
        />

        {!hydrated ? (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl overflow-hidden bg-white dark:bg-[#131318] border border-slate-200/80 dark:border-white/[0.07] animate-pulse"
              >
                <div className="aspect-video bg-slate-200/80 dark:bg-white/[0.05]" />
                <div className="p-4 space-y-3">
                  <div className="h-3 w-24 rounded-full bg-slate-200/80 dark:bg-white/[0.06]" />
                  <div className="h-4 w-5/6 rounded-full bg-slate-200/80 dark:bg-white/[0.07]" />
                  <div className="h-3 w-1/2 rounded-full bg-slate-200/60 dark:bg-white/[0.04]" />
                </div>
              </div>
            ))}
          </section>
        ) : filteredVideos.length === 0 ? (
          <section className="py-20 text-center rounded-2xl bg-white dark:bg-[#131318] border border-slate-200/80 dark:border-white/[0.07]">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-500 mb-3">
              <SearchX className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold">No lessons match your filters</h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              Try a different search term, topic, or status filter.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-sm transition-all cursor-pointer"
            >
              Reset Filters
            </button>
          </section>
        ) : state.viewMode === "grid" ? (
          <VideoGrid
            videos={visibleVideos}
            state={state}
            notesMetaMap={notesMetaMap}
            notesCache={notesCache}
            loadingNotes={loadingNotes}
            expandedIds={expandedNoteIds}
            onToggleExpandNote={toggleExpandNote}
            onOpenNotesModal={openNotesModal}
            onOpenPlayer={openPlayerModal}
            onToggleWatched={toggleWatched}
            onToggleSolved={toggleSolved}
            onToggleStar={toggleStar}
            onShowToast={showToast}
          />
        ) : (
          <VideoTable
            videos={visibleVideos}
            state={state}
            notesMetaMap={notesMetaMap}
            notesCache={notesCache}
            loadingNotes={loadingNotes}
            expandedIds={expandedNoteIds}
            onToggleExpandNote={toggleExpandNote}
            onOpenNotesModal={openNotesModal}
            onOpenPlayer={openPlayerModal}
            onToggleWatched={toggleWatched}
            onToggleSolved={toggleSolved}
            onToggleStar={toggleStar}
            onShowToast={showToast}
          />
        )}

        {hydrated && remainingCount > 0 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => setDisplayLimit((l) => l + 48)}
              className="px-4 py-2 rounded-full text-xs font-medium bg-white dark:bg-[#131318] ring-1 ring-inset ring-slate-200 dark:ring-white/[0.1] hover:ring-violet-500/40 transition-colors cursor-pointer"
            >
              Load 48 more
            </button>
            <button
              type="button"
              onClick={() => setDisplayLimit(filteredVideos.length)}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-sm transition-all cursor-pointer"
            >
              Show all ({remainingCount} left)
            </button>
          </div>
        )}
      </main>

      <PlayerModal
        video={activePlayerVideo}
        studyNote={activePlayerVideo ? notesCache[activePlayerVideo.id] || null : null}
        studyNoteLoading={activePlayerVideo ? !!loadingNotes[activePlayerVideo.id] : false}
        focusNotes={playerState?.focusNotes ?? false}
        isWatched={activePlayerVideo ? !!state.watched[activePlayerVideo.id] : false}
        isSolved={activePlayerVideo ? !!state.solved[activePlayerVideo.id] : false}
        isStarred={activePlayerVideo ? !!state.starred[activePlayerVideo.id] : false}
        noteValue={activePlayerVideo ? state.notes[activePlayerVideo.id] || "" : ""}
        hasPrev={activePlayerIdx > 0}
        hasNext={activePlayerIdx >= 0 && activePlayerIdx < filteredVideos.length - 1}
        onPrev={() => {
          if (activePlayerIdx > 0) openPlayerModal(filteredVideos[activePlayerIdx - 1].id, false);
        }}
        onNext={() => {
          if (activePlayerIdx >= 0 && activePlayerIdx < filteredVideos.length - 1) {
            openPlayerModal(filteredVideos[activePlayerIdx + 1].id, false);
          }
        }}
        onClose={() => setPlayerState(null)}
        onToggleWatched={toggleWatched}
        onToggleSolved={toggleSolved}
        onToggleStar={toggleStar}
        onSaveNote={saveNote}
        onShowToast={showToast}
      />

      <NotesModal
        video={activeNotesVideo}
        note={activeNotesVideo ? notesCache[activeNotesVideo.id] || null : null}
        loading={activeNotesVideo ? !!loadingNotes[activeNotesVideo.id] : false}
        isWatched={activeNotesVideo ? !!state.watched[activeNotesVideo.id] : false}
        isSolved={activeNotesVideo ? !!state.solved[activeNotesVideo.id] : false}
        isStarred={activeNotesVideo ? !!state.starred[activeNotesVideo.id] : false}
        personalNote={activeNotesVideo ? state.notes[activeNotesVideo.id] || "" : ""}
        hasPrev={activeNotesIdx > 0}
        hasNext={activeNotesIdx >= 0 && activeNotesIdx < filteredVideos.length - 1}
        onPrev={() => {
          if (activeNotesIdx > 0) openNotesModal(filteredVideos[activeNotesIdx - 1].id);
        }}
        onNext={() => {
          if (activeNotesIdx >= 0 && activeNotesIdx < filteredVideos.length - 1) {
            openNotesModal(filteredVideos[activeNotesIdx + 1].id);
          }
        }}
        onClose={() => setNotesModalId(null)}
        onOpenPlayer={(id) => {
          setNotesModalId(null);
          openPlayerModal(id, false);
        }}
        onToggleWatched={toggleWatched}
        onToggleSolved={toggleSolved}
        onToggleStar={toggleStar}
        onSavePersonalNote={saveNote}
        onShowToast={showToast}
      />

      <SyncModal
        isOpen={syncModalTab !== null}
        activeTab={syncModalTab ?? "sheet"}
        topics={topics}
        existingVideos={allVideos}
        savedYtApiKey={state.ytApiKey}
        isSyncingSheet={isSyncingSheet}
        onChangeTab={(tab) => setSyncModalTab(tab)}
        onClose={() => setSyncModalTab(null)}
        onSyncSheet={handleSyncSheet}
        onSyncedVideos={(videos, source, savedKey) =>
          setState((prev) => ({
            ...prev,
            syncedVideos: videos,
            syncSource: source,
            ytApiKey: savedKey !== undefined ? savedKey : prev.ytApiKey,
          }))
        }
        onAddSingleVideo={(video) =>
          setState((prev) => ({
            ...prev,
            customVideos: [...prev.customVideos, video],
          }))
        }
        onShowToast={showToast}
      />

      <BackupModal
        isOpen={backupOpen}
        cloudSync={state.cloudSync}
        dbConfigured={dbConfigured}
        isCloudBusy={isCloudBusy}
        onClose={() => setBackupOpen(false)}
        onExportJson={exportJSONFile}
        onCopyJson={copyJSONToClipboard}
        onImportJson={importJSONFile}
        onPushCloud={handlePushCloud}
        onPullCloud={handlePullCloud}
        onUpdateCloudSettings={handleUpdateCloudSettings}
      />

      <Toast message={toastMsg} />
    </>
  );
}
