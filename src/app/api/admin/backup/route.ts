import { NextRequest, NextResponse } from "next/server";
import { withApiRole } from "@/lib/api";
import { createDatabaseBackup } from "@/services/backup.service";

export async function GET(request: NextRequest) {
  return withApiRole(request, ["admin"], async () => {
    const backup = await createDatabaseBackup();
    const stamp = new Date()
      .toISOString()
      .replace(/[:T]/g, "-")
      .slice(0, 16);
    const filename = `backup-peminjaman-alat-${stamp}.json`;

    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  });
}
