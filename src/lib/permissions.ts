import { siteConfig } from "@/config/site";

export type AppRole = "admin" | "petugas" | "peminjam";

export const APP_ROLES: readonly AppRole[] = ["admin", "petugas", "peminjam"];

export const DEFAULT_ROLE: AppRole = "peminjam";

export const ROLE_HOME_PATH: Record<AppRole, string> = {
  admin: "/admin/dashboard",
  petugas: siteConfig.enablePetugasPanel ? "/petugas/dashboard" : "/profil",
  peminjam: siteConfig.enablePeminjamPanel ? "/peminjam/dashboard" : "/profil",
};

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Administrator",
  petugas: "Petugas Lab",
  peminjam: "Peminjam",
};

export function hasRole(
  userRole: string | null | undefined,
  allowedRoles: readonly AppRole[],
): userRole is AppRole {
  return (
    typeof userRole === "string" &&
    allowedRoles.includes(userRole as AppRole)
  );
}
