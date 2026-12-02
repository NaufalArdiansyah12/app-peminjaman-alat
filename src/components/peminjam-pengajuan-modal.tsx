"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PeminjamAjukanClient } from "@/components/peminjam-ajukan-client";
import { Modal } from "@/components/ui/dialog";
import type { InventarisAlatItem } from "@/services/alat.service";

export const BUKA_PENGAJUAN_EVENT = "buka-modal-pengajuan";

export function PeminjamPengajuanModal({
  alatList,
  kuotaAktif,
}: {
  alatList: InventarisAlatItem[];
  kuotaAktif: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [idAlat, setIdAlat] = useState<number | undefined>(undefined);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    function handleOpen(event: Event) {
      const detail = (event as CustomEvent<number | undefined>).detail;
      setIdAlat(typeof detail === "number" ? detail : undefined);
      setFormKey((prev) => prev + 1);
      setOpen(true);
    }
    window.addEventListener(BUKA_PENGAJUAN_EVENT, handleOpen);
    return () => window.removeEventListener(BUKA_PENGAJUAN_EVENT, handleOpen);
  }, []);

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Buat Pengajuan Peminjaman"
      description="Isi data peminjaman alat yang ingin diajukan."
    >
      <PeminjamAjukanClient
        key={formKey}
        alatList={alatList}
        kuotaAktif={kuotaAktif}
        defaultIdAlat={idAlat}
        compact
        onSubmitted={() => {
          setOpen(false);
          router.refresh();
        }}
      />
    </Modal>
  );
}
