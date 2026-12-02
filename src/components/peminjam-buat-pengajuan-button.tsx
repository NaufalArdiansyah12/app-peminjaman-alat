"use client";

import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BUKA_PENGAJUAN_EVENT } from "@/components/peminjam-pengajuan-modal";

export function PeminjamBuatPengajuanButton() {
  return (
    <Button
      className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
      onClick={() => window.dispatchEvent(new CustomEvent(BUKA_PENGAJUAN_EVENT))}
    >
      <PlusCircle className="mr-1.5 h-4 w-4" />
      Buat Pengajuan
    </Button>
  );
}
