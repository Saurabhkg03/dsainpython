# DSA with Python — Full Playlist Tracker (Next.js)

A Next.js + Tailwind CSS tracker for the **Code & Debug — DSA with Python** playlist (230 lessons across 17 DSA topics), with LeetCode, GeeksforGeeks, and article links, an in-app YouTube player, Pomodoro timer, revision bookmarking, personal notes, study streaks, and live Google Sheet sync.

## Quick Start (Local Server)

Double-click **`start-website.bat`** (Windows), or run in a terminal:

```bash
npm install
npm run dev
```

Then open **http://localhost:3000** in your browser. Running on `http://localhost:3000` ensures YouTube embeds receive a valid `Origin` / `Referer` header and play smoothly without `file://` restrictions.

## Production Build

```bash
npm run build
npm run start
```

## Deploy to Vercel + Free Cross-Device SQL Sync (Neon Postgres)

1. Push this project to GitHub and import it in **Vercel**.
2. In your Vercel project dashboard, go to **Storage → Create Database → Neon (Serverless Postgres)** (free tier). Vercel automatically injects `DATABASE_URL`.
3. Redeploy. The `tracker_progress` table is created automatically on first request—just open **Backup** in the app, set a **Sync Key**, and click **Save to SQL** / **Load from SQL** on any device.

## Project Structure

- `src/app/page.tsx` — Entry page loading the pre-bundled 230-lesson dataset
- `src/app/api/sync-sheet/route.ts` — Server-side Next.js API route that fetches and parses the official Google Sheet `.xlsx` (preserving all hyperlinks without CORS issues)
- `src/components/` — Modular UI components (`Header`, `KpiStrip`, `TopicProgressPanel`, `FilterControls`, `VideoGrid`, `VideoTable`, `PlayerModal`, `SyncModal`, `BackupModal`, `Toast`)
- `src/data/videos.json` — Complete 230-video dataset extracted from the official sheet
- `src/lib/` — Sheet parser and client utilities
- `start-website.bat` — Windows one-click launcher
