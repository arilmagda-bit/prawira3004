import { prisma } from "../lib/prisma";
import ui from "../components/ui.module.css";
import Link from "next/link";

export default async function Dashboard() {
  const productCount = await prisma.product.count();
  const activeBatches = await prisma.productionBatch.count({ where: { status: { not: "COMPLETED" } } });
  const recentSales = await prisma.sale.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { customer: true } });

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem" }}>
        <div className={ui.card} style={{ borderLeft: "4px solid var(--info)" }}>
          <div className={ui.cardHeader}><h3 className={ui.cardTitle}>Total Produk (Gudang)</h3><span style={{ fontSize: "1.5rem" }}>📦</span></div>
          <p style={{ fontSize: "2rem", fontWeight: "700", color: "var(--text-main)" }}>{productCount}</p>
          <Link href="/gudang" style={{ color: "var(--info)", fontSize: "0.875rem", fontWeight: 500, marginTop: "0.5rem", display: "inline-block" }}>Lihat Inventaris →</Link>
        </div>
        <div className={ui.card} style={{ borderLeft: "4px solid var(--success)" }}>
          <div className={ui.cardHeader}><h3 className={ui.cardTitle}>Penjualan Bulan Ini</h3><span style={{ fontSize: "1.5rem" }}>📈</span></div>
          <p style={{ fontSize: "2rem", fontWeight: "700", color: "var(--text-main)" }}>2</p>
          <Link href="/penjualan" style={{ color: "var(--success)", fontSize: "0.875rem", fontWeight: 500, marginTop: "0.5rem", display: "inline-block" }}>Lihat Penjualan →</Link>
        </div>
        <div className={ui.card} style={{ borderLeft: "4px solid var(--warning)" }}>
          <div className={ui.cardHeader}><h3 className={ui.cardTitle}>Produksi Aktif</h3><span style={{ fontSize: "1.5rem" }}>🌱</span></div>
          <p style={{ fontSize: "2rem", fontWeight: "700", color: "var(--text-main)" }}>{activeBatches}</p>
          <Link href="/produksi" style={{ color: "var(--warning)", fontSize: "0.875rem", fontWeight: 500, marginTop: "0.5rem", display: "inline-block" }}>Lihat Status Produksi →</Link>
        </div>
      </div>
      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle}>Penjualan Terbaru</h2>
          <Link href="/penjualan/baru" className={`${ui.btn} ${ui.btnPrimary}`}>+ Buat Penjualan</Link>
        </div>
        <div className={ui.tableContainer}>
          <table className={ui.table}>
            <thead><tr><th>ID Transaksi</th><th>Tanggal</th><th>Pelanggan</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {recentSales.length > 0 ? recentSales.map(sale => (
                <tr key={sale.id}>
                  <td>{sale.id.slice(0, 8).toUpperCase()}</td>
                  <td>{new Date(sale.saleDate).toLocaleDateString("id-ID")}</td>
                  <td>{sale.customer?.name || sale.customerName || "-"}</td>
                  <td>Rp {sale.totalAmount.toLocaleString("id-ID")}</td>
                  <td><span className={`${ui.badge} ${sale.status === "COMPLETED" ? ui.badgeSuccess : ui.badgeWarning}`}>{sale.status}</span></td>
                </tr>
              )) : <tr><td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>Belum ada data penjualan</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
