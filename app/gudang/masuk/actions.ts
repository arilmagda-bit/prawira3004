"use server";

import { prisma } from "../../../lib/prisma";
import { revalidatePath } from "next/cache";

interface IncomingGoodsInput {
  productId: string;
  quantity: number;
  reason: string;
  date: string;
}

export async function recordIncomingGoods(data: IncomingGoodsInput) {
  try {
    const { productId, quantity, reason, date } = data;

    // 1. Validasi Input Dasar
    if (!productId) {
      return { success: false, error: "Silakan pilih produk terlebih dahulu." };
    }
    if (quantity <= 0) {
      return { success: false, error: "Jumlah barang masuk harus lebih besar dari 0." };
    }
    if (!reason || !reason.trim()) {
      return { success: false, error: "Alasan barang masuk wajib diisi." };
    }

    const parsedDate = date ? new Date(date) : new Date();

    // 2. Simpan Data & Update Stok (Transaksi)
    await prisma.$transaction(async (tx) => {
      // Cek ketersediaan produk
      const product = await tx.product.findUnique({
        where: { id: productId },
        select: { id: true, name: true },
      });

      if (!product) {
        throw new Error("Produk tidak ditemukan.");
      }

      // Update stok produk
      await tx.product.update({
        where: { id: productId },
        data: {
          stock: {
            increment: Number(quantity),
          },
        },
      });

      // Buat log pergerakan gudang (IN)
      await tx.inventoryMovement.create({
        data: {
          productId,
          type: "IN",
          quantity: Number(quantity),
          reason: reason.trim(),
          date: parsedDate,
        },
      });
    });

    // 3. Revalidate paths
    revalidatePath("/");
    revalidatePath("/gudang");

    return { success: true };
  } catch (error: any) {
    console.error("Gagal mencatat barang masuk:", error);
    return { success: false, error: error.message || "Terjadi kesalahan internal server." };
  }
}
