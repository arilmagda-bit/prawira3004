import { prisma } from "../../../lib/prisma";
import OutgoingGoodsForm from "./OutgoingGoodsForm";
import Link from "next/link";

export default async function BarangKeluarPage() {
  // Ambil semua produk dari database untuk pilihan form
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <Link 
          href="/gudang" 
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
          ← Kembali ke Inventaris Gudang
        </Link>
      </div>
      <OutgoingGoodsForm products={products} />
    </div>
  );
}
