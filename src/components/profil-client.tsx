"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_LABELS } from "@/lib/permissions";
import type { SessionUser } from "@/lib/session";

export function ProfilClient({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [noTelp, setNoTelp] = useState(user.noTelp ?? "");
  const [profilMsg, setProfilMsg] = useState<string | null>(null);
  const [profilErr, setProfilErr] = useState<string | null>(null);
  const [savingProfil, setSavingProfil] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  async function handleSaveProfil(e: React.FormEvent) {
    e.preventDefault();
    setProfilMsg(null);
    setProfilErr(null);
    setSavingProfil(true);
    try {
      const res = await fetch("/api/profil", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noTelp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfilErr(data?.error?.message ?? "Gagal memperbarui profil.");
        return;
      }
      setProfilMsg(data.message);
      router.refresh();
    } finally {
      setSavingProfil(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);
    setSavingPw(true);
    try {
      const res = await fetch("/api/profil", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "change_password",
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwErr(
          data?.error?.details?.[0]?.message ??
            data?.error?.message ??
            "Gagal mengganti password.",
        );
        return;
      }
      setPwMsg(data.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Profil & Keamanan
        </h1>
        <p className="text-sm text-slate-600">
          Kelola informasi akun dan kata sandi Anda.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Informasi Akun</CardTitle>
            <CardDescription>
              Perbarui nomor telepon kontak yang aktif.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfil} className="space-y-4">
              {profilMsg && (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  {profilMsg}
                </div>
              )}
              {profilErr && (
                <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {profilErr}
                </div>
              )}

              <div className="space-y-1">
                <Label>Nama Lengkap</Label>
                <Input value={user.namaLengkap} disabled />
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input value={user.email} disabled />
              </div>
              <div className="space-y-1">
                <Label>Role</Label>
                <Input value={ROLE_LABELS[user.role]} disabled />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="noTelp">Nomor Telepon (Hanya Angka)</Label>
                <Input
                  id="noTelp"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={noTelp}
                  onChange={(e) =>
                    setNoTelp(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="08xxxxxxxxxx"
                  maxLength={15}
                />
              </div>

              <Button type="submit" disabled={savingProfil}>
                {savingProfil ? "Menyimpan..." : "Simpan Nomor Telepon"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ganti Password</CardTitle>
            <CardDescription>
              Gunakan minimal 6 karakter untuk password baru.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4">
              {pwMsg && (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  {pwMsg}
                </div>
              )}
              {pwErr && (
                <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {pwErr}
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="currentPassword">Password Lama</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="newPassword">Password Baru</Label>
                <Input
                  id="newPassword"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="confirmPassword">Konfirmasi Password Baru</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <Button type="submit" disabled={savingPw}>
                {savingPw ? "Memperbarui..." : "Perbarui Password"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
