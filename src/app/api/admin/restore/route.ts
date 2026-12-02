import { NextRequest, NextResponse } from "next/server";
import { withApiRole } from "@/lib/api";
import {
  restoreDatabaseBackup,
  type BackupPayload,
} from "@/services/backup.service";

export async function POST(request: NextRequest) {
  return withApiRole(request, ["admin"], async () => {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "File backup harus berupa JSON yang valid." },
        { status: 400 },
      );
    }

    try {
      const result = await restoreDatabaseBackup(body as BackupPayload);
      return NextResponse.json({
        ok: true,
        restoredTables: result.restoredTables,
      });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "Gagal melakukan restore database.",
        },
        { status: 400 },
      );
    }
  });
}
