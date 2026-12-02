"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  KeyRound,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { TablePagination, paginate } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ModernSelect } from "@/components/ui/select";
import { ROLE_LABELS, type AppRole } from "@/lib/permissions";
import { cn } from "@/lib/utils";

export interface UserItem {
  idUser: number;
  namaLengkap: string;
  email: string;
  username: string;
  role: AppRole;
  noTelp: string | null;
  status: "aktif" | "nonaktif";
}

export function AdminUsersClient({ initialUsers }: { initialUsers: UserItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<UserItem | null>(null);
  const [resetTarget, setResetTarget] = useState<UserItem | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    namaLengkap: "",
    email: "",
    username: "",
    password: "",
    role: "peminjam" as AppRole,
    noTelp: "",
    status: "aktif" as "aktif" | "nonaktif",
  });

  function openCreate() {
    setEditing(null);
    setForm({
      namaLengkap: "",
      email: "",
      username: "",
      password: "",
      role: "peminjam",
      noTelp: "",
      status: "aktif",
    });
    setError(null);
    setFormOpen(true);
  }

  function openEdit(u: UserItem) {
    setEditing(u);
    setForm({
      namaLengkap: u.namaLengkap,
      email: u.email,
      username: u.username,
      password: "",
      role: u.role,
      noTelp: u.noTelp ?? "",
      status: u.status,
    });
    setError(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const url = editing
        ? `/api/admin/users/${editing.idUser}`
        : "/api/admin/users";
      const method = editing ? "PATCH" : "POST";
      const payload = editing
        ? {
            namaLengkap: form.namaLengkap,
            email: form.email,
            username: form.username,
            role: form.role,
            noTelp: form.noTelp || null,
            status: form.status,
          }
        : form;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.error?.details?.[0]?.message ??
            data?.error?.message ??
            "Gagal menyimpan data pengguna.",
        );
        return;
      }
      setFormOpen(false);
      setEditing(null);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTarget) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${resetTarget.idUser}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_password", newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Gagal reset password.");
        return;
      }
      setResetTarget(null);
      setNewPassword("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const totalUsers = initialUsers.length;
  const aktifCount = initialUsers.filter((u) => u.status === "aktif").length;
  const nonaktifCount = initialUsers.filter(
    (u) => u.status === "nonaktif",
  ).length;
  const adminCount = initialUsers.filter((u) => u.role === "admin").length;

  const filtered = initialUsers.filter((u) => {
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      u.namaLengkap.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q);
    return matchRole && matchQ;
  });

  const filterTabs = [
    { key: "all", label: `Semua (${totalUsers})` },
    {
      key: "admin",
      label: `Admin (${initialUsers.filter((u) => u.role === "admin").length})`,
    },
    {
      key: "petugas",
      label: `Petugas (${initialUsers.filter((u) => u.role === "petugas").length})`,
    },
    {
      key: "peminjam",
      label: `Peminjam (${initialUsers.filter((u) => u.role === "peminjam").length})`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
            Manajemen Akses
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Manajemen Pengguna
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola akun Admin, Petugas, dan Peminjam laboratorium RPL.
          </p>
        </div>
        <Button
          onClick={openCreate}
          className="bg-[#F95715] text-white shadow-sm hover:bg-[#e04b0e]"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Pengguna
        </Button>
      </div>

      {/* 4-column KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F95715]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Pengguna
              </p>
              <p className="text-xl font-bold text-slate-900">{totalUsers}</p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Seluruh akun terdaftar
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Akun Aktif</p>
              <p className="text-xl font-bold text-slate-900">{aktifCount}</p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Diizinkan login ke sistem
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Administrator
              </p>
              <p className="text-xl font-bold text-slate-900">{adminCount}</p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Hak akses penuh sistem
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <UserX className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Akun Nonaktif
              </p>
              <p className="text-xl font-bold text-slate-900">
                {nonaktifCount}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Akses login dinonaktifkan
          </p>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setRoleFilter(tab.key)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              roleFilter === tab.key
                ? "border-[#F95715] bg-[#FFF1EB] text-[#EA580C]"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {/* Card Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Daftar Pengguna
            </h2>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {filtered.length}
            </span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <Input
              className="bg-white pr-9 pl-9"
              placeholder="Cari nama, email, username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute top-2.5 right-2 rounded-md p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label="Bersihkan pencarian"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Nama</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">No. Telp</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Tidak ada pengguna yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                paginate(filtered, page).items.map((u) => (
                  <tr
                    key={u.idUser}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {u.namaLengkap}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {u.username}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {ROLE_LABELS[u.role]}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {u.noTelp ?? "-"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={u.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(u)}
                        >
                          <Pencil className="mr-1 h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setError(null);
                            setResetTarget(u);
                            setNewPassword("");
                          }}
                        >
                          <KeyRound className="mr-1 h-3.5 w-3.5" />
                          Reset PW
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          page={page}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Menampilkan {filtered.length} dari {totalUsers} pengguna
        </div>
      </div>

      {/* Modal Tambah / Edit Pengguna */}
      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={
          editing
            ? `Edit Pengguna: ${editing.namaLengkap}`
            : "Tambah Pengguna Baru"
        }
        description="Lengkapi informasi akun dan hak akses pengguna."
      >
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          {error && (
            <div className="sm:col-span-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
          <div className="space-y-1">
            <Label>Nama Lengkap</Label>
            <Input
              required
              value={form.namaLengkap}
              onChange={(e) =>
                setForm({ ...form, namaLengkap: e.target.value })
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Email</Label>
            <Input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Username</Label>
            <Input
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </div>
          {!editing && (
            <div className="space-y-1">
              <Label>Password Awal</Label>
              <Input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Role</Label>
            <ModernSelect
              value={form.role}
              onValueChange={(val) =>
                setForm({ ...form, role: val as AppRole })
              }
              options={[
                { value: "peminjam", label: "Peminjam" },
                { value: "petugas", label: "Petugas Lab" },
                { value: "admin", label: "Administrator" },
              ]}
            />
          </div>
          <div className="space-y-1.5">
            <Label>No. Telepon (Hanya Angka)</Label>
            <Input
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={15}
              placeholder="08xxxxxxxxxx"
              value={form.noTelp}
              onChange={(e) =>
                setForm({
                  ...form,
                  noTelp: e.target.value.replace(/\D/g, ""),
                })
              }
            />
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <Label>Status Akun</Label>
            <ModernSelect
              value={form.status}
              onValueChange={(val) =>
                setForm({
                  ...form,
                  status: val as "aktif" | "nonaktif",
                })
              }
              options={[
                { value: "aktif", label: "Aktif" },
                { value: "nonaktif", label: "Nonaktif" },
              ]}
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFormOpen(false);
                setEditing(null);
              }}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
            >
              {loading ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Reset Password */}
      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={`Reset Password: ${resetTarget?.namaLengkap ?? ""}`}
        description="Masukkan password baru minimal 6 karakter."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
          <div className="space-y-1">
            <Label>Password Baru</Label>
            <Input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetTarget(null)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
            >
              {loading ? "Menyimpan..." : "Simpan Password"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
