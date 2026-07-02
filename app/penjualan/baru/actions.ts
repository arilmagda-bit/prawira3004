"use server";

import { prisma } from "../../../lib/prisma";
import { revalidatePath } from "next/cache";

interface SaleItemInput {
  productId: string;
  quantity: number;
  price: number;
}

interface CreateSaleInput {
  customerId?: string;
  customerName?: string;
  saleDate: string;
  status: string;
  subtotal: number;
  ppnRate: number;
  ppnAmount: number;
  pphRate: number;
  pphAmount: number;
  totalAmount: number;
  items: SaleItemInput[];
}

export async function createSale(data: CreateSaleInput) {
  try {
    const { customerId, customerName, saleDate, status, subtotal, ppnRate, ppnAmount, pphRate, pphAmount, totalAmount, items } = data;

    // 1. Validasi Input Dasar
    if (!items || items.length === 0) {
      return { success: false, error: "Harus menambahkan minimal 1 item produk." };
    }

    for (const item of items) {
      if (!item.productId) {
        return { success: false, error: "Produk tidak valid." };
      }
      if (item.quantity <= 0) {
        return { success: false, error: "Kuantitas produk harus lebih besar dari 0." };
      }
      if (item.price < 0) {
        return { success: false, error: "Harga produk tidak boleh negatif." };
      }
    }

    // Tanggal transaksi
    const parsedDate = saleDate ? new Date(saleDate) : new Date();

    // 2. Jalankan Transaksi Database
    const result = await prisma.$transaction(async (tx) => {
      // Jika statusnya COMPLETED, cek ketersediaan stok terlebih dahulu
      if (status === "COMPLETED") {
        for (const item of items) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
            select: { name: true, stock: true, unit: true },
          });

          if (!product) {
            throw new Error(`Produk dengan ID ${item.productId} tidak ditemukan.`);
          }

          if (product.stock < item.quantity) {
            throw new Error(
              `Stok produk "${product.name}" tidak mencukupi. Tersedia: ${product.stock} ${product.unit}, Diminta: ${item.quantity} ${product.unit}.`
            );
          }
        }
      }

      // Buat Transaksi Penjualan beserta detail itemnya
      const sale = await tx.sale.create({
        data: {
          customerId: customerId || null,
          customerName: customerId ? null : (customerName || "Pelanggan Umum"),
          status,
          subtotal: Number(subtotal),
          ppnRate: Number(ppnRate),
          ppnAmount: Number(ppnAmount),
          pphRate: Number(pphRate),
          pphAmount: Number(pphAmount),
          totalAmount: Number(totalAmount),
          saleDate: parsedDate,
          items: {
            create: items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
      });

      // Jika status penjualan COMPLETED, kurangi stok produk & catat pergerakan gudang
      if (status === "COMPLETED") {
        for (const item of items) {
          // Kurangi stok barang
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                decrement: item.quantity,
              },
            },
          });

          // Catat pergerakan inventaris (Barang Keluar / OUT)
          await tx.inventoryMovement.create({
            data: {
              productId: item.productId,
              type: "OUT",
              quantity: item.quantity,
              reason: `Penjualan ${sale.id.slice(0, 8).toUpperCase()}`,
              date: parsedDate,
            },
          });
        }
      }

      return sale;
    });

    // 3. Revalidasi halaman-halaman terimbas agar data teraktualisasi
    revalidatePath("/");
    revalidatePath("/penjualan");
    revalidatePath("/gudang");

    return { success: true, saleId: result.id };
  } catch (error: any) {
    console.error("Gagal membuat transaksi penjualan:", error);
    return { success: false, error: error.message || "Terjadi kesalahan internal server." };
  }
}
