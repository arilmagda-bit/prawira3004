"use server";

import { prisma } from "../../../lib/prisma";
import { revalidatePath } from "next/cache";

interface CreateBatchInput {
  batchNumber: string;
  variety: string;
  farmerName: string;
  landLocation: string;
  landArea: number;
  irrigationSystem: string;
  notes?: string;
}

export async function createProductionBatch(data: CreateBatchInput) {
  try {
    const {
      batchNumber,
      variety,
      farmerName,
      landLocation,
      landArea,
      irrigationSystem,
      notes,
    } = data;

    // 1. Validasi Input Dasar
    if (!batchNumber || !batchNumber.trim()) {
      return { success: false, error: "Nomor batch wajib diisi." };
    }
    if (!variety || !variety.trim()) {
      return { success: false, error: "Varietas jagung wajib diisi." };
    }
    if (!farmerName || !farmerName.trim()) {
      return { success: false, error: "Nama petani wajib diisi." };
    }
    if (!landLocation || !landLocation.trim()) {
      return { success: false, error: "Lokasi/alamat lahan wajib diisi." };
    }
    if (landArea === undefined || landArea <= 0) {
      return { success: false, error: "Luasan lahan harus bernilai positif." };
    }
    if (!irrigationSystem || !irrigationSystem.trim()) {
      return { success: false, error: "Sistem irigasi wajib diisi." };
    }

    // Cek Keunikan Nomor Batch
    const existing = await prisma.productionBatch.findUnique({
      where: { batchNumber: batchNumber.trim() },
    });

    if (existing) {
      return {
        success: false,
        error: `Nomor batch "${batchNumber}" sudah digunakan. Silakan gunakan nomor batch lain.`,
      };
    }

    // 2. Simpan Data Batch Produksi Baru
    const batch = await prisma.productionBatch.create({
      data: {
        batchNumber: batchNumber.trim(),
        variety: variety.trim(),
        status: "SURVEY",
        farmerName: farmerName.trim(),
        landLocation: landLocation.trim(),
        landArea: Number(landArea),
        irrigationSystem: irrigationSystem.trim(),
        notes: notes || null,
      },
    });

    // 3. Revalidasi halaman agar data terupdate
    revalidatePath("/");
    revalidatePath("/produksi");

    return { success: true, batchId: batch.id };
  } catch (error: any) {
    console.error("Gagal membuat batch produksi:", error);
    return { success: false, error: error.message || "Terjadi kesalahan internal server." };
  }
}
