import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";

export default function PeminjamPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!siteConfig.enablePeminjamPanel) {
    notFound();
  }
  return children;
}
