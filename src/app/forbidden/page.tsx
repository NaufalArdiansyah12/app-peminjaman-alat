import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROLE_HOME_PATH } from "@/lib/permissions";
import { getSession } from "@/lib/session";

export default async function ForbiddenPage() {
  const session = await getSession();
  const backHref = session ? ROLE_HOME_PATH[session.user.role] : "/login";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          403 — Akses Ditolak
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Anda tidak memiliki hak akses untuk membuka halaman ini.
        </p>
        <Button asChild className="mt-6">
          <Link href={backHref}>Kembali ke Dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
