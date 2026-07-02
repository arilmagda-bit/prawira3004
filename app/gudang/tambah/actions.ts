"use server";

import { prisma } from "../../../lib/prisma";
import { revalidatePath } from "next/cache";

interface CreateProductInput {
  name: string;
  category: string;
  sku?: string;
  unit: string;
  stock: number;
  costPrice: number;
  price: number;
  description?: string;
}

export async function createProduct(data: CreateProductInput) {
  try {
    const { name, category, sku, unit, stock, costPrice, price, description } = data;

    // 1. Validasi Input Dasar
    if (!name || !name.trim()) {
      return { success: false, error: "Nama produk wajib diisi." };
    }
    if (!category || !category.trim()) {
      return { success: false, error: "Kategori produk wajib diisi." };
    }
    if (!unit || !unit.trim()) {
      return { success: false, error: "Satuan produk wajib diisi." };
    }
    if (costPrice < 0) {
      return { success: false, error: "Harga dasar produk tidak boleh kurang dari 0." };
    }
    if (price < 0) {
      return { success: false, error: "Harga jual produk tidak boleh kurang dari 0." };
    }
    if (stock < 0) {
      return { success: false, error: "Stok awal tidak boleh kurang dari 0." };
    }

    // 2. Cek keunikan SKU (jika diisi)
    if (sku && sku.trim()) {
      const existing = await prisma.product.findUnique({
        where: { sku: sku.trim() },
      });
      if (existing) {
        return {
          success: false,
          error: `SKU "${sku}" sudah terdaftar untuk produk "${existing.name}". Silakan gunakan SKU lain.`,
        };
      }
    }

    // 3. Simpan ke Database
    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          name: name.trim(),
          category: category.trim(),
          sku: sku && sku.trim() ? sku.trim() : null,
          unit: unit.trim(),
          stock: Number(stock),
          costPrice: Number(costPrice),
          price: Number(price),
          description: description?.trim() || null,
        },
      });

      // Jika stok awal lebih besar dari 0, buat catatan barang masuk pertama
      if (Number(stock) > 0) {
        await tx.inventoryMovement.create({
          data: {
            productId: product.id,
            type: "IN",
            quantity: Number(stock),
            reason: "Stok Awal",
          },
        });
      }

      return product;
    });

    // 4. Revalidasi cache
    revalidatePath("/");
    revalidatePath("/gudang");

    return { success: true, productId: result.id };
  } catch (error: any) {
    console.error("Gagal membuat produk baru:", error);
    return { success: false, error: error.message || "Terjadi kesalahan internal server." };
  }
}
