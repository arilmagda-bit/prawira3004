import { prisma } from "../../lib/prisma";
import ui from "../../components/ui.module.css";
import Link from "next/link";

export default async function PenjualanPage() {
  const sales = await prisma.sale.findMany({ orderBy: { saleDate: "desc" }, include: { customer: true } });
  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle}>Daftar Penjualan</h2>
          <Link href="/penjualan/baru" className={`${ui.btn} ${ui.btnPrimary}`}>+ Buat Pesanan Baru</Link>
        </div>
        <div className={ui.tableContainer}>
          <table className={ui.table}>
            <thead><tr><th>ID Transaksi</th><th>Tanggal</th><th>Pelanggan</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {sales.length > 0 ? sales.map(sale => (
                <tr key={sale.id}>
                  <td>{sale.id.slice(0, 8).toUpperCase()}</td>
                  <td>{new Date(sale.saleDate).toLocaleDateString("id-ID")}</td>
                  <td>{sale.customer?.name || sale.customerName || "-"}</td>
                  <td style={{ fontWeight: 600 }}>Rp {sale.totalAmount.toLocaleString("id-ID")}</td>
                  <td><span className={`${ui.badge} ${sale.status === "COMPLETED" ? ui.badgeSuccess : ui.badgeWarning}`}>{sale.status}</span></td>
                  <td><Link href={`/penjualan/${sale.id}`} className={ui.btn} style={{ color: "var(--info)", padding: 0 }}>Detail</Link></td>
                </tr>
              )) : <tr><td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>Belum ada transaksi penjualan.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
