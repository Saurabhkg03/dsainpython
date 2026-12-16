import { NextRequest, NextResponse } from "next/server";
import { ensureProgressTable } from "@/lib/db";

export const dynamic = "force-dynamic";

function normalizeSyncKey(raw: string | null | undefined): string {
  const cleaned = (raw || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  return cleaned.slice(0, 64) || "default";
}

export async function GET(request: NextRequest) {
  try {
    const sql = await ensureProgressTable();
    if (!sql) {
      return NextResponse.json({ configured: false });
    }

    const syncKey = normalizeSyncKey(request.nextUrl.searchParams.get("key"));
    const rows = await sql`
      SELECT data, updated_at
      FROM tracker_progress
      WHERE sync_key = ${syncKey}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json({
        configured: true,
        found: false,
        syncKey,
        state: null,
      });
    }

    return NextResponse.json({
      configured: true,
      found: true,
      syncKey,
      state: rows[0].data,
      updatedAt: rows[0].updated_at,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database read failed";
    return NextResponse.json({ configured: true, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const sql = await ensureProgressTable();
    if (!sql) {
      return NextResponse.json(
        { configured: false, error: "DATABASE_URL is not configured." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const syncKey = normalizeSyncKey(body?.syncKey);
    const state = body?.state;

    if (!state || typeof state !== "object") {
      return NextResponse.json({ error: "Invalid progress payload." }, { status: 400 });
    }

    const rows = await sql`
      INSERT INTO tracker_progress (sync_key, data, updated_at)
      VALUES (${syncKey}, ${JSON.stringify(state)}::jsonb, NOW())
      ON CONFLICT (sync_key)
      DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
      RETURNING updated_at
    `;

    return NextResponse.json({
      configured: true,
      syncKey,
      updatedAt: rows[0]?.updated_at || new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database write failed";
    return NextResponse.json({ configured: true, error: message }, { status: 500 });
  }
}
