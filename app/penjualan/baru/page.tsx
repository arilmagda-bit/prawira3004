import { prisma } from "../../../lib/prisma";
import CreateSaleForm from "./CreateSaleForm";
import Link from "next/link";

export default async function BaruPenjualanPage() {
  // Ambil semua produk dan pelanggan untuk pilihan di form
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
  });

  const customers = await prisma.customer.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <Link 
          href="/penjualan" 
          style={{ 
            display: "inline-flex", 
            alignItems: "center", 
            gap: "0.25rem", 
            color: "var(--text-muted)", 
            fontSize: "0.875rem",
            fontWeight: 500,
            transition: "color 0.2s"
          }}
          className="hover-text-main"
        >
          <style>{`
            .hover-text-main:hover {
              color: var(--text-main) !important;
            }
          `}</style>
          ← Kembali ke Daftar Penjualan
        </Link>
      </div>
      <CreateSaleForm products={products} customers={customers} />
    </div>
  );
}
