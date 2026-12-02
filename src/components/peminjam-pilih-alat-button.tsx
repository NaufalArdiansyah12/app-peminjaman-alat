"use client";

import { Button } from "@/components/ui/button";
import { BUKA_PENGAJUAN_EVENT } from "@/components/peminjam-pengajuan-modal";

export function PeminjamPilihAlatButton({ idAlat }: { idAlat: number }) {
  return (
    <Button
      size="sm"
      className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent(BUKA_PENGAJUAN_EVENT, { detail: idAlat }),
        )
      }
    >
      Ajukan
    </Button>
  );
}
