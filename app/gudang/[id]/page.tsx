import { prisma } from "../../../lib/prisma";
import Link from "next/link";
import ui from "../../../components/ui.module.css";

type Params = Promise<{ id: string }>;

export default async function ProductDetailPage(props: { params: Params }) {
  const { id } = await props.params;

  // Ambil produk beserta riwayat pergerakan stoknya
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      inventoryMovements: {
        orderBy: { date: "desc" },
      },
    },
  });

  if (!product) {
    return (
      <div className={ui.card} style={{ textAlign: "center", padding: "3rem", margin: "2rem auto", maxWidth: "500px" }}>
        <h2 className={ui.cardTitle} style={{ fontSize: "1.5rem", color: "var(--danger)" }}>Produk Tidak Ditemukan</h2>
        <p style={{ color: "var(--text-muted)", margin: "1rem 0" }}>
          Maaf, produk dengan ID yang Anda cari tidak terdaftar atau telah dihapus dari sistem.
        </p>
        <Link href="/gudang" className={`${ui.btn} ${ui.btnPrimary}`}>
          Kembali ke Inventaris Gudang
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <style>{`
        .detail-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.5rem;
          align-items: start;
        }
        @media (min-width: 1024px) {
          .detail-grid {
            grid-template-columns: 350px 1fr;
          }
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem 0;
          border-bottom: 1px solid var(--border);
        }
        .detail-row:last-child {
          border-bottom: none;
        }
        .detail-label {
          font-size: 0.875rem;
          color: var(--text-muted);
          font-weight: 500;
        }
        .detail-value {
          font-size: 0.875rem;
          color: var(--text-main);
          font-weight: 600;
          text-align: right;
        }
        .section-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-main);
          margin-bottom: 1rem;
          border-bottom: 1px solid var(--border);
          padding-bottom: 0.5rem;
        }
      `}</style>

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

      <div className="detail-grid">
        {/* Kolom Kiri: Detail Produk */}
        <div className={ui.card}>
          <h3 className="section-title">Informasi Produk</h3>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div className="detail-row">
              <span className="detail-label">Nama Produk</span>
              <span className="detail-value" style={{ color: "var(--primary)" }}>{product.name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">SKU</span>
              <span className="detail-value">{product.sku || "-"}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Kategori</span>
              <span className="detail-value">
                <span className={`${ui.badge} ${ui.badgeInfo}`}>{product.category}</span>
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Harga Dasar / HPP</span>
              <span className="detail-value">Rp {product.costPrice.toLocaleString("id-ID")}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Harga Jual</span>
              <span className="detail-value" style={{ color: "var(--primary)" }}>Rp {product.price.toLocaleString("id-ID")}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Margin Keuntungan</span>
              <span className="detail-value" style={{ fontWeight: 600, color: product.price >= product.costPrice ? "var(--success)" : "var(--danger)" }}>
                {product.costPrice > 0 
                  ? (((product.price - product.costPrice) / product.costPrice) * 100).toFixed(1)
                  : "0.0"}% (Rp {(product.price - product.costPrice).toLocaleString("id-ID")})
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Stok Saat Ini</span>
              <span className="detail-value" style={{ fontSize: "1rem", fontWeight: "700" }}>
                {product.stock} {product.unit}
              </span>
            </div>
            <div className="detail-row" style={{ flexDirection: "column", gap: "0.25rem", alignItems: "flex-start" }}>
              <span className="detail-label">Deskripsi</span>
              <span style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginTop: "0.25rem", textAlign: "left", lineHeight: "1.4" }}>
                {product.description || "Tidak ada deskripsi produk."}
              </span>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Riwayat Pergerakan Barang */}
        <div className={ui.card}>
          <h3 className="section-title">Riwayat Mutasi Stok</h3>
          <div className={ui.tableContainer}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Tipe</th>
                  <th>Kuantitas</th>
                  <th>Alasan / Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {product.inventoryMovements.length > 0 ? (
                  product.inventoryMovements.map((movement) => (
                    <tr key={movement.id}>
                      <td>{new Date(movement.date).toLocaleDateString("id-ID")} {new Date(movement.date).toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' })}</td>
                      <td>
                        <span className={`${ui.badge} ${movement.type === "IN" ? ui.badgeSuccess : ui.badgeWarning}`}>
                          {movement.type === "IN" ? "MASUK" : "KELUAR"}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: movement.type === "IN" ? "var(--success)" : "var(--danger)" }}>
                        {movement.type === "IN" ? "+" : "-"} {movement.quantity} {product.unit}
                      </td>
                      <td>{movement.reason || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                      Belum ada riwayat mutasi stok untuk produk ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
