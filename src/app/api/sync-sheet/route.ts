import { NextResponse } from "next/server";
import initialVideos from "@/data/videos.json";
import { parseSheetXlsxBuffer } from "@/lib/sheet-parser";
import { SHEET_ID } from "@/lib/tracker-utils";
import type { VideoItem } from "@/types/tracker";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const durationMap: Record<string, string> = {};
    for (const v of initialVideos as VideoItem[]) {
      const vid = v.videoId || v.id;
      if (v.duration) durationMap[vid] = v.duration;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=xlsx`;
    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; DSAPythonTracker/1.0)",
      },
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Google Sheet returned HTTP ${res.status}`);
    }

    const buffer = await res.arrayBuffer();
    const videos = await parseSheetXlsxBuffer(buffer, durationMap);

    if (videos.length === 0) {
      throw new Error("No videos parsed from sheet");
    }

    return NextResponse.json({
      source: "sheet",
      count: videos.length,
      videos,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to sync sheet";
    return NextResponse.json(
      {
        error: message,
        fallbackCount: (initialVideos as VideoItem[]).length,
      },
      { status: 502 }
    );
  }
}
