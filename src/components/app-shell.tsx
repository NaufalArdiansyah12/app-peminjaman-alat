"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Bell,
  Boxes,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  Database,
  FileSpreadsheet,
  FolderKanban,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackageCheck,
  Search,
  UserCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { ROLE_LABELS, type AppRole } from "@/lib/permissions";
import type { SessionUser } from "@/lib/session";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<AppRole, NavItem[]> = {
  admin: [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/alat", label: "Inventaris Alat", icon: Wrench },
    { href: "/admin/kategori", label: "Kategori Alat", icon: FolderKanban },
    { href: "/admin/users", label: "Pengguna", icon: Users },
    { href: "/admin/peminjaman", label: "Peminjaman", icon: ClipboardList },
    { href: "/admin/pengembalian", label: "Pengembalian", icon: PackageCheck },
    { href: "/admin/laporan", label: "Laporan", icon: FileSpreadsheet },
    { href: "/admin/log-aktivitas", label: "Log Aktivitas", icon: Activity },
    { href: "/admin/backup", label: "Backup & Restore", icon: Database },
  ],
  petugas: [
    { href: "/petugas/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/petugas/pengajuan", label: "Verifikasi", icon: CheckSquare },
    { href: "/petugas/pengembalian", label: "Pengembalian", icon: PackageCheck },
    { href: "/petugas/terlambat", label: "Keterlambatan", icon: AlertTriangle },
    { href: "/petugas/inventaris", label: "Cek Stok", icon: Boxes },
    { href: "/petugas/laporan", label: "Laporan", icon: FileSpreadsheet },
  ],
  peminjam: [
    { href: "/peminjam/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/peminjam/katalog", label: "Katalog Alat", icon: Boxes },
    { href: "/peminjam/peminjaman-saya", label: "Peminjaman Aktif", icon: ClipboardList },
    { href: "/peminjam/riwayat", label: "Riwayat", icon: History },
  ],
};

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const baseNav =
    user.role === "petugas" && !siteConfig.enablePetugasPanel
      ? []
      : user.role === "peminjam" && !siteConfig.enablePeminjamPanel
        ? []
        : NAV_BY_ROLE[user.role];

  const roleNav =
    user.role === "peminjam"
      ? NAV_BY_ROLE.peminjam
      : baseNav;
  const navItems = menuSearch.trim()
    ? roleNav.filter((item) =>
        item.label.toLowerCase().includes(menuSearch.trim().toLowerCase()),
      )
    : roleNav;

  const todayFormatted = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());

  useEffect(() => {
    if (user.role === "peminjam" && pathname.startsWith("/peminjam/ajukan")) {
      router.replace("/peminjam/katalog");
    }
  }, [pathname, router, user.role]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const initials = user.namaLengkap
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-stone-200/80 bg-[#FAF8F5] text-slate-800">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F95715] text-white shadow-sm">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900">
                Peminjaman Alat
              </p>
              <p className="text-[11px] font-medium text-[#EA580C]">
                Sterida · SMK PGRI 2
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-stone-200/70 hover:text-slate-700 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search menu */}
        <div className="px-4 pb-3">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Cari menu..."
              className="h-8 w-full rounded-lg border border-stone-200 bg-white pl-8 pr-3 text-xs text-slate-700 placeholder:text-slate-400 focus:border-[#F95715] focus:outline-none"
            />
          </div>
        </div>

        {/* Nav items */}
        <nav className="space-y-0.5 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#FFF1EB] text-[#EA580C]"
                    : "text-slate-600 hover:bg-stone-200/60 hover:text-slate-900",
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[#F95715]" : "text-slate-400",
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mx-4 my-4 border-t border-stone-200/80" />

        <div className="px-3">
          <p className="px-3 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Akun
          </p>
          <Link
            href="/profil"
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              pathname === "/profil"
                ? "bg-[#FFF1EB] text-[#EA580C]"
                : "text-slate-600 hover:bg-stone-200/60 hover:text-slate-900",
            )}
          >
            <UserCheck
              className={cn(
                "h-4 w-4 shrink-0",
                pathname === "/profil" ? "text-[#F95715]" : "text-slate-400",
              )}
            />
            <span>Profil & Keamanan</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
          </button>
        </div>
      </div>

      {/* Bottom User Card */}
        {user.role !== "peminjam" && <div className="border-t border-stone-200/80 p-3">
        <Link
          href="/profil"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-stone-200/60"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF1EB] text-xs font-bold text-[#EA580C]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user.namaLengkap}
            </p>
            <p className="truncate text-xs text-slate-500">
              {ROLE_LABELS[user.role]}
            </p>
          </div>
        </Link>
      </div>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F6F8] text-slate-900 lg:flex">
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw]">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 rounded-lg bg-slate-100/80 px-3 py-1.5 text-xs text-slate-500">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span>Sistem Inventaris & Peminjaman Alat Sterida</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {user.role !== "peminjam" && <Link
              href={user.role === "admin" ? "/admin/dashboard" : "/profil"}
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Notifikasi"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#F95715]" />
            </Link>}
            {user.role !== "peminjam" && <div className="hidden items-center gap-2 border-l border-slate-200 pl-4 sm:flex">
              <CalendarDays className="h-4 w-4 text-slate-400" />
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-800">
                  {todayFormatted}
                </p>
                <p className="text-[11px] text-slate-400">
                  Selamat beraktivitas!
                </p>
              </div>
            </div>}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
