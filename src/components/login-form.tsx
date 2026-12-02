"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SteridaLogo({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="steridaLoginBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF6B2C" />
          <stop offset="100%" stopColor="#E8490C" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#steridaLoginBg)" />
      <g
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M32 14 48 23v18L32 50 16 41V23l16-9Z" />
        <path d="M16 23l16 9 16-9" />
        <path d="M32 32v18" />
        <path d="M24 18.5 40 27.5" />
      </g>
    </svg>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Gagal masuk. Periksa data Anda.");
        return;
      }
      router.push(data.redirectTo || "/");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[420px]">
      {/* Logo & Brand Header di Bagian Atas */}
      <div className="mb-7 flex flex-col items-center text-center">
        <div className="mb-4 rounded-2xl shadow-[0_12px_28px_-6px_rgba(249,87,21,0.38)]">
          <SteridaLogo className="h-14 w-14" />
        </div>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#EA580C] uppercase">
          SMK PGRI 2 Ponorogo
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Peminjaman Alat Sterida
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Masuk ke sistem inventaris & peminjaman peralatan
        </p>
      </div>

      {/* Login Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.08)] sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                className="pl-10"
                placeholder="nama@rpl.smkpgri2po.sch.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                className="pr-10 pl-10"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-2.5 right-3 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label={
                  showPassword ? "Sembunyikan password" : "Lihat password"
                }
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="mt-2 h-11 w-full rounded-xl bg-[#F95715] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#e04b0e]"
            disabled={loading}
          >
            <LogIn className="mr-2 h-4 w-4" />
            {loading ? "Memproses..." : "Masuk ke Sistem"}
          </Button>
        </form>

        <div className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
          Akun pengguna dikelola oleh Administrator Sterida.
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Peminjaman Alat Sterida · SMK PGRI 2 Ponorogo
      </p>
    </div>
  );
}
