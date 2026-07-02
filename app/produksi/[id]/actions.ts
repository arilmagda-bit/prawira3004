"use server";

import { prisma } from "../../../lib/prisma";
import { revalidatePath } from "next/cache";

// 1. Action to update Stage 2: Penanaman
export async function updateStagePlanted(id: string, data: { plantedDate: string; seedQuantity: number }) {
  try {
    const { plantedDate, seedQuantity } = data;
    if (!plantedDate) return { success: false, error: "Tanggal tanam wajib diisi." };
    if (seedQuantity <= 0) return { success: false, error: "Jumlah benih harus lebih besar dari 0." };

    await prisma.productionBatch.update({
      where: { id },
      data: {
        plantedDate: new Date(plantedDate),
        seedQuantity: Number(seedQuantity),
        status: "PLANTED",
      },
    });

    revalidatePath("/produksi");
    revalidatePath(`/produksi/${id}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 2. Action to update Stage 3: Perawatan
export async function addProductionTreatment(id: string, data: {
  treatmentDate?: string;
  cropCondition?: string;
  rouging?: string;
  fertilizers?: { name: string; volume: number; unit: string }[];
  completeWorkflow: boolean;
}) {
  try {
    const { treatmentDate, cropCondition, rouging, fertilizers, completeWorkflow } = data;

    const hasTreatmentData = treatmentDate && cropCondition && rouging && fertilizers && fertilizers.length > 0;

    if (hasTreatmentData) {
      if (!treatmentDate) return { success: false, error: "Tanggal perawatan wajib diisi." };
      if (!cropCondition.trim()) return { success: false, error: "Kondisi tanaman wajib diisi." };
      if (!rouging.trim()) return { success: false, error: "Status rouging wajib diisi." };

      for (const fert of fertilizers) {
        if (!fert.name.trim()) return { success: false, error: "Nama pupuk tidak boleh kosong." };
        if (fert.volume <= 0) return { success: false, error: "Volume/dosis pupuk harus lebih besar dari 0." };
      }

      // Simpan data perawatan baru beserta relasi pupuk
      await prisma.productionTreatment.create({
        data: {
          batchId: id,
          treatmentDate: new Date(treatmentDate),
          cropCondition: cropCondition.trim(),
          rouging: rouging.trim(),
          fertilizers: {
            create: fertilizers.map(f => ({
              name: f.name.trim(),
              volume: Number(f.volume),
              unit: f.unit
            }))
          }
        }
      });
    }

    // Jika user memilih untuk menyelesaikan alur perawatan
    if (completeWorkflow) {
      await prisma.productionBatch.update({
        where: { id },
        data: {
          status: "TREATED"
        }
      });
    }

    revalidatePath("/produksi");
    revalidatePath(`/produksi/${id}`);
    return { success: true };
  } catch (error: any) {
    console.error("Gagal menyimpan perawatan:", error);
    return { success: false, error: error.message || "Gagal menyimpan data perawatan." };
  }
}

// 3. Action to update Stage 4: Sertifikasi
export async function updateStageCertified(id: string, data: {
  certificationDate: string;
  certCropCondition: string;
  detaselingPercentage: number;
}) {
  try {
    const { certificationDate, certCropCondition, detaselingPercentage } = data;
    if (!certificationDate) return { success: false, error: "Tanggal sertifikasi wajib diisi." };
    if (!certCropCondition.trim()) return { success: false, error: "Kondisi tanaman wajib diisi." };
    if (detaselingPercentage < 0 || detaselingPercentage > 100) {
      return { success: false, error: "Persentase detaseling harus antara 0% s.d. 100%." };
    }

    const passed = Number(detaselingPercentage) >= 85;

    await prisma.productionBatch.update({
      where: { id },
      data: {
        certificationDate: new Date(certificationDate),
        certCropCondition: certCropCondition.trim(),
        detaselingPercentage: Number(detaselingPercentage),
        certificationPassed: passed,
        status: passed ? "CERTIFIED" : "FAILED",
      },
    });

    revalidatePath("/produksi");
    revalidatePath(`/produksi/${id}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 4. Action to update Stage 5: Panen
export async function updateStageHarvested(id: string, data: {
  harvestedDate: string;
  grossYield: number;
  sortingYield: number;
}) {
  try {
    const { harvestedDate, grossYield, sortingYield } = data;
    if (!harvestedDate) return { success: false, error: "Tanggal panen wajib diisi." };
    if (grossYield < 0) return { success: false, error: "Hasil panen kotor tidak boleh kurang dari 0." };
    if (sortingYield < 0) return { success: false, error: "Hasil sortir tidak boleh kurang dari 0." };
    if (sortingYield > grossYield) return { success: false, error: "Hasil sortir tidak boleh melebihi hasil panen kotor." };

    // Ambil data plantedDate dari database untuk menghitung usia panen
    const batch = await prisma.productionBatch.findUnique({
      where: { id },
      select: { plantedDate: true }
    });

    if (!batch || !batch.plantedDate) {
      return { success: false, error: "Tanggal tanam tidak ditemukan, tidak bisa menghitung usia panen." };
    }

    const start = new Date(batch.plantedDate);
    const end = new Date(harvestedDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const harvestAge = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // Selisih hari

    const actualYield = grossYield - sortingYield; // Hasil panen rill

    await prisma.productionBatch.update({
      where: { id },
      data: {
        harvestedDate: end,
        harvestAge: Number(harvestAge),
        grossYield: Number(grossYield),
        sortingYield: Number(sortingYield),
        actualYield: Number(actualYield),
        status: "HARVESTED",
      },
    });

    revalidatePath("/produksi");
    revalidatePath(`/produksi/${id}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 5. Action to update Stage 6: Penerimaan Pabrik
export async function updateStageFactoryReceipt(id: string, data: {
  factoryReceiptDate: string;
  factoryGrossWeight: number;
  factorySortingWeight: number;
  factoryMoistureContent: number;
}) {
  try {
    const { factoryReceiptDate, factoryGrossWeight, factorySortingWeight, factoryMoistureContent } = data;
    if (!factoryReceiptDate) return { success: false, error: "Tanggal penerimaan pabrik wajib diisi." };
    if (factoryGrossWeight < 0) return { success: false, error: "Timbang pabrik tidak boleh kurang dari 0." };
    if (factorySortingWeight < 0) return { success: false, error: "Sortir pabrik tidak boleh kurang dari 0." };
    if (factorySortingWeight > factoryGrossWeight) return { success: false, error: "Sortir pabrik tidak boleh melebihi timbang pabrik." };

    const binEntryWeight = factoryGrossWeight - factorySortingWeight;

    await prisma.productionBatch.update({
      where: { id },
      data: {
        factoryReceiptDate: new Date(factoryReceiptDate),
        factoryGrossWeight: Number(factoryGrossWeight),
        factorySortingWeight: Number(factorySortingWeight),
        binEntryWeight: Number(binEntryWeight),
        factoryMoistureContent: Number(factoryMoistureContent),
        status: "FACTORY_RECEIVED",
      },
    });

    revalidatePath("/produksi");
    revalidatePath(`/produksi/${id}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 6. Action to update Stage 7: Proses Bin
export async function updateStageBinProcess(id: string, data: {
  binEntryDate: string;
  binExitDate: string;
  binMoistureContent: number;
}) {
  try {
    const { binEntryDate, binExitDate, binMoistureContent } = data;
    if (!binEntryDate) return { success: false, error: "Waktu masuk bin wajib diisi." };
    if (!binExitDate) return { success: false, error: "Waktu keluar bin wajib diisi." };

    const start = new Date(binEntryDate);
    const end = new Date(binExitDate);
    if (end.getTime() < start.getTime()) return { success: false, error: "Waktu keluar bin tidak boleh mendahului waktu masuk." };

    const diffMs = end.getTime() - start.getTime();
    const binDurationHours = Number((diffMs / (1000 * 60 * 60)).toFixed(1)); // Durasi dalam jam

    await prisma.productionBatch.update({
      where: { id },
      data: {
        binEntryDate: start,
        binExitDate: end,
        binDurationHours,
        binMoistureContent: Number(binMoistureContent),
        status: "BIN_PROCESSED",
      },
    });

    revalidatePath("/produksi");
    revalidatePath(`/produksi/${id}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 7. Action to update Stage 8: Shelling Tongkol
export async function updateStageShelling(id: string, data: {
  shellingStartDate: string;
  shellingEndDate: string;
  shellingWeight: number;
  seedLargeWeight: number;
  seedSmallWeight: number;
  shellingPurity: number;
}) {
  try {
    const { shellingStartDate, shellingEndDate, shellingWeight, seedLargeWeight, seedSmallWeight, shellingPurity } = data;
    if (!shellingStartDate) return { success: false, error: "Waktu mulai shelling wajib diisi." };
    if (!shellingEndDate) return { success: false, error: "Waktu selesai shelling wajib diisi." };
    if (shellingWeight < 0) return { success: false, error: "Berat hasil shelling tidak boleh kurang dari 0." };
    if (seedLargeWeight < 0) return { success: false, error: "Berat benih besar (BB) tidak boleh kurang dari 0." };
    if (seedSmallWeight < 0) return { success: false, error: "Berat benih kecil (BK) tidak boleh kurang dari 0." };
    if (shellingPurity < 0 || shellingPurity > 100) return { success: false, error: "Kemurnian harus di antara 0% s.d. 100%." };

    const start = new Date(shellingStartDate);
    const end = new Date(shellingEndDate);
    if (end.getTime() < start.getTime()) return { success: false, error: "Waktu selesai tidak boleh mendahului waktu mulai." };

    // Ambil data batch (dan varietasnya) untuk mencocokkan produk di gudang
    const batch = await prisma.productionBatch.findUnique({
      where: { id },
      select: { binEntryWeight: true, variety: true, batchNumber: true }
    });

    if (!batch) return { success: false, error: "Batch produksi tidak ditemukan." };

    const binWeight = batch.binEntryWeight || 1; // Menghindari pembagian dengan nol
    const shellingRecovery = Number(((shellingWeight / binWeight) * 100).toFixed(1));

    // Update batch ke COMPLETED beserta data shelling
    await prisma.productionBatch.update({
      where: { id },
      data: {
        shellingStartDate: start,
        shellingEndDate: end,
        shellingWeight: Number(shellingWeight),
        seedLargeWeight: Number(seedLargeWeight),
        seedSmallWeight: Number(seedSmallWeight),
        shellingRecovery,
        shellingPurity: Number(shellingPurity),
        status: "COMPLETED",
      },
    });

    // --- LOGIKA OTOMATIS MASUK STOK BARANG ---
    // Cari produk yang namanya mengandung nama varietas batch ini (misal: "Bisi 2" atau "Pioneer 35")
    let product = await prisma.product.findFirst({
      where: {
        name: {
          contains: batch.variety
        }
      }
    });

    // Jika produk tidak ditemukan, buat produk baru secara otomatis
    if (!product) {
      product = await prisma.product.create({
        data: {
          name: `Benih Jagung ${batch.variety}`,
          category: "Benih",
          sku: `SH-${batch.variety.toUpperCase().replace(/[^A-Z0-9]/g, "-")}`,
          unit: "Kg",
          stock: 0,
          costPrice: 0,
          price: 0,
          description: `Benih jagung hasil pengolahan produksi dari Batch ${batch.batchNumber}`
        }
      });
    }

    const quantityToAdd = Math.round(shellingWeight);

    // Catat pergerakan barang masuk ke inventaris gudang
    await prisma.inventoryMovement.create({
      data: {
        productId: product.id,
        type: "IN",
        quantity: quantityToAdd,
        reason: `Hasil Produksi Batch ${batch.batchNumber}`,
        date: end
      }
    });

    // Perbarui total stok fisik produk tersebut di gudang
    await prisma.product.update({
      where: { id: product.id },
      data: {
        stock: {
          increment: quantityToAdd
        }
      }
    });

    revalidatePath("/produksi");
    revalidatePath(`/produksi/${id}`);
    revalidatePath("/gudang"); // Perbarui halaman inventaris stok gudang
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
