"use client";

import { type ChangeEvent, useEffect, useState } from "react";
import {
  Cloud,
  CloudDownload,
  CloudUpload,
  Copy,
  Database,
  Download,
  UploadCloud,
  X,
} from "lucide-react";
import type { CloudSyncConfig } from "@/types/tracker";

interface BackupModalProps {
  isOpen: boolean;
  cloudSync?: CloudSyncConfig;
  dbConfigured: boolean | null;
  isCloudBusy: boolean;
  onClose: () => void;
  onExportJson: () => void;
  onCopyJson: () => void;
  onImportJson: (e: ChangeEvent<HTMLInputElement>) => void;
  onPushCloud: (syncKey: string, autoSync: boolean) => Promise<boolean>;
  onPullCloud: (syncKey: string, autoSync: boolean) => Promise<boolean>;
  onUpdateCloudSettings: (config: Partial<CloudSyncConfig>) => void;
}

export function BackupModal({
  isOpen,
  cloudSync,
  dbConfigured,
  isCloudBusy,
  onClose,
  onExportJson,
  onCopyJson,
  onImportJson,
  onPushCloud,
  onPullCloud,
  onUpdateCloudSettings,
}: BackupModalProps) {
  const [syncKey, setSyncKey] = useState(cloudSync?.syncKey || "my-dsa-progress");
  const [autoSync, setAutoSync] = useState(cloudSync?.autoSync ?? true);
  const [cloudStatus, setCloudStatus] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSyncKey(cloudSync?.syncKey || "my-dsa-progress");
      setAutoSync(cloudSync?.autoSync ?? true);
      setCloudStatus("");
    }
  }, [isOpen, cloudSync?.syncKey, cloudSync?.autoSync]);

  if (!isOpen) return null;

  const handlePush = async () => {
    setCloudStatus("Saving progress to Neon Postgres...");
    const ok = await onPushCloud(syncKey, autoSync);
    setCloudStatus(
      ok
        ? `✓ Saved to Neon Postgres under key "${syncKey.trim() || "default"}"!`
        : "Could not save — make sure DATABASE_URL is connected in Vercel."
    );
  };

  const handlePull = async () => {
    setCloudStatus("Loading progress from Neon Postgres...");
    const ok = await onPullCloud(syncKey, autoSync);
    setCloudStatus(
      ok
        ? `✓ Loaded progress for "${syncKey.trim() || "default"}"!`
        : "No saved progress found for this Sync Key (or DB not connected)."
    );
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
    >
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#111116] border border-slate-200 dark:border-white/[0.09] shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.07]">
          <h3 className="text-sm sm:text-base font-semibold flex items-center gap-2">
            <Database className="w-4 h-4 text-violet-500" />
            Cloud Sync &amp; Backup
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/[0.07] text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Neon Serverless Postgres Sync */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-white/[0.025] border border-slate-200/70 dark:border-white/[0.07] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5" />
                Cross-Device SQL Sync (Neon Postgres)
              </h4>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                  dbConfigured
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                }`}
              >
                {dbConfigured === null
                  ? "Checking..."
                  : dbConfigured
                  ? "DB Connected"
                  : "Needs DATABASE_URL"}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              Add <strong>Neon Postgres</strong> from Vercel&apos;s Storage tab (1-click, free
              tier) and enter any <strong>Sync Key</strong> below. Use the same Sync Key on your
              phone or another PC to share progress.
            </p>

            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-300 mb-1">
                  Your Sync Key (letters, numbers, - or _)
                </label>
                <input
                  type="text"
                  value={syncKey}
                  onChange={(e) => {
                    setSyncKey(e.target.value);
                    onUpdateCloudSettings({ syncKey: e.target.value });
                  }}
                  placeholder="e.g. my-dsa-progress"
                  className="w-full px-3 py-2 rounded-xl text-xs font-mono bg-white dark:bg-[#16161a] border border-slate-200 dark:border-[#26262c] focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSync}
                  onChange={(e) => {
                    setAutoSync(e.target.checked);
                    onUpdateCloudSettings({ autoSync: e.target.checked });
                  }}
                  className="accent-emerald-500"
                />
                <span>Auto-sync changes to SQL database</span>
              </label>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={isCloudBusy || !syncKey.trim()}
                  onClick={handlePush}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition-colors cursor-pointer"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  Save to SQL
                </button>
                <button
                  type="button"
                  disabled={isCloudBusy || !syncKey.trim()}
                  onClick={handlePull}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white transition-colors cursor-pointer"
                >
                  <CloudDownload className="w-3.5 h-3.5" />
                  Load from SQL
                </button>
              </div>

              {(cloudStatus || cloudSync?.lastSyncedAt) && (
                <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 break-all">
                  {cloudStatus ||
                    `Last synced: ${new Date(cloudSync!.lastSyncedAt!).toLocaleString()}`}
                </p>
              )}
            </div>
          </div>

          <hr className="border-slate-200 dark:border-[#26262c]" />

          {/* Local JSON File Export */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Manual JSON Export
            </h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Download your watched ticks, solved status, revision stars, personal notes, streak,
              and custom videos.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download .json
              </button>
              <button
                type="button"
                onClick={onCopyJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-[#26262c] hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy JSON
              </button>
            </div>
          </div>

          <hr className="border-slate-200 dark:border-[#26262c]" />

          {/* Local JSON File Import */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Manual JSON Import
            </h4>
            <label className="flex items-center justify-center gap-2 w-full py-5 px-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-[#26262c] hover:border-emerald-500 dark:hover:border-emerald-500 cursor-pointer transition-colors">
              <UploadCloud className="w-5 h-5 text-slate-400" />
              <span className="text-xs font-medium text-slate-600 dark:text-zinc-300">
                Click to select backup .json file
              </span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={onImportJson}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
