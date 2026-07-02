"use server";

import { prisma } from "../../../lib/prisma";
import { revalidatePath } from "next/cache";

interface OutgoingGoodsInput {
  productId: string;
  quantity: number;
  reason: string;
  date: string;
}

export async function recordOutgoingGoods(data: OutgoingGoodsInput) {
  try {
    const { productId, quantity, reason, date } = data;

    // 1. Validasi Input Dasar
    if (!productId) {
      return { success: false, error: "Silakan pilih produk terlebih dahulu." };
    }
    if (quantity <= 0) {
      return { success: false, error: "Jumlah barang keluar harus lebih besar dari 0." };
    }
    if (!reason || !reason.trim()) {
      return { success: false, error: "Alasan barang keluar wajib diisi." };
    }

    const parsedDate = date ? new Date(date) : new Date();

    // 2. Simpan Data & Update Stok (Transaksi)
    await prisma.$transaction(async (tx) => {
      // Cek produk & stok saat ini
      const product = await tx.product.findUnique({
        where: { id: productId },
        select: { id: true, name: true, stock: true, unit: true },
      });

      if (!product) {
        throw new Error("Produk tidak ditemukan.");
      }

      if (product.stock < quantity) {
        throw new Error(
          `Stok produk "${product.name}" tidak mencukupi. Tersedia: ${product.stock} ${product.unit}, Diminta: ${quantity} ${product.unit}.`
        );
      }

      // Update stok produk (dikurangi)
      await tx.product.update({
        where: { id: productId },
        data: {
          stock: {
            decrement: Number(quantity),
          },
        },
      });

      // Buat log pergerakan gudang (OUT)
      await tx.inventoryMovement.create({
        data: {
          productId,
          type: "OUT",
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
    console.error("Gagal mencatat barang keluar:", error);
    return { success: false, error: error.message || "Terjadi kesalahan internal server." };
  }
}
