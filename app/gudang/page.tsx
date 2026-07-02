import { prisma } from "../../lib/prisma";
import ui from "../../components/ui.module.css";
import Link from "next/link";

export default async function GudangPage() {
  const products = await prisma.product.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle}>Inventaris Gudang</h2>
          <div style={{ display: "flex", gap: "1rem" }}>
            <Link href="/gudang/masuk" className={`${ui.btn} ${ui.btnSecondary}`}>+ Barang Masuk</Link>
            <Link href="/gudang/keluar" className={`${ui.btn} ${ui.btnSecondary}`}>+ Barang Keluar</Link>
            <Link href="/gudang/tambah" className={`${ui.btn} ${ui.btnPrimary}`}>+ Tambah Produk Baru</Link>
          </div>
        </div>
        <div className={ui.tableContainer}>
          <table className={ui.table}>
            <thead><tr><th>SKU</th><th>Nama Produk</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Aksi</th></tr></thead>
            <tbody>
              {products.length > 0 ? products.map(product => (
                <tr key={product.id}>
                  <td>{product.sku || "-"}</td>
                  <td style={{ fontWeight: 500 }}>{product.name}</td>
                  <td><span className={`${ui.badge} ${ui.badgeInfo}`}>{product.category}</span></td>
                  <td>Rp {product.price.toLocaleString("id-ID")}</td>
                  <td><span style={{ fontWeight: 600, color: product.stock < 10 ? "var(--danger)" : "inherit" }}>{product.stock} {product.unit}</span></td>
                  <td><Link href={`/gudang/${product.id}`} className={ui.btn} style={{ color: "var(--info)", padding: 0 }}>Detail</Link></td>
                </tr>
              )) : <tr><td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>Gudang kosong. Silakan tambah produk baru.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
