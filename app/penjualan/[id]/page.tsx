import { prisma } from "../../../lib/prisma";
import Link from "next/link";
import ui from "../../../components/ui.module.css";
import PrintButton from "../../../components/PrintButton";

type Params = Promise<{ id: string }>;

export default async function SaleDetailPage(props: { params: Params }) {
  const { id } = await props.params;

  // Ambil transaksi penjualan beserta relasi pelanggan dan detail item terjual
  const sale = await prisma.sale.findUnique({
    where: { id },
    include: {
      customer: true,
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!sale) {
    return (
      <div className={ui.card} style={{ textAlign: "center", padding: "3rem", margin: "2rem auto", maxWidth: "500px" }}>
        <h2 className={ui.cardTitle} style={{ fontSize: "1.5rem", color: "var(--danger)" }}>Transaksi Tidak Ditemukan</h2>
        <p style={{ color: "var(--text-muted)", margin: "1rem 0" }}>
          Maaf, data transaksi penjualan dengan ID tersebut tidak terdaftar di sistem.
        </p>
        <Link href="/penjualan" className={`${ui.btn} ${ui.btnPrimary}`}>
          Kembali ke Daftar Penjualan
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
        .grand-total {
          margin-top: 1.5rem;
          padding: 1rem;
          background-color: var(--surface-hover);
          border-radius: var(--radius-md);
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 2px dashed var(--border);
        }
      `}</style>

      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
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
        <PrintButton />
      </div>

      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 15mm;
          }

          .no-print,
          aside,
          header,
          nav,
          button,
          a {
            display: none !important;
          }
          
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
            font-size: 10pt !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }

          main {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }

          div[class*="layout"] {
            display: block !important;
            width: 100% !important;
            min-height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          div[class*="mainContent"] {
            margin-left: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            display: block !important;
          }

          div[class*="pageContent"] {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }

          .detail-grid {
            display: flex !important;
            flex-direction: column !important;
            width: 100% !important;
            gap: 1.5rem !important;
          }

          /* Buat ringkasan transaksi & pelanggan berjajar di atas */
          .detail-grid > div:first-child {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 1.5rem !important;
            width: 100% !important;
            flex-direction: row !important;
          }

          div[class*="card"] {
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            border-radius: var(--radius-md) !important;
            background-color: #ffffff !important;
            color: #0f172a !important;
            padding: 1.25rem !important;
            page-break-inside: avoid !important;
          }

          table {
            width: 100% !important;
            border-collapse: collapse !important;
          }

          th {
            background-color: #f1f5f9 !important;
            color: #0f172a !important;
            border-bottom: 2px solid #cbd5e1 !important;
            font-size: 0.875rem !important;
            padding: 0.5rem !important;
          }

          td {
            border-bottom: 1px solid #e2e8f0 !important;
            font-size: 0.875rem !important;
            padding: 0.5rem !important;
          }

          tr {
            page-break-inside: avoid !important;
          }

          span[class*="badge"] {
            border: 1px solid #94a3b8 !important;
            color: #0f172a !important;
            background-color: transparent !important;
            padding: 0.125rem 0.5rem !important;
            font-size: 0.75rem !important;
          }
        }
      `}</style>

      <div className="detail-grid">
        {/* Kolom Kiri: Detail Transaksi & Pelanggan */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Card: Status Transaksi */}
          <div className={ui.card}>
            <h3 className="section-title">Ringkasan Transaksi</h3>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div className="detail-row">
                <span className="detail-label">ID Penjualan</span>
                <span className="detail-value" style={{ fontSize: "0.75rem", textTransform: "uppercase" }}>{sale.id}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Tanggal</span>
                <span className="detail-value">{new Date(sale.saleDate).toLocaleDateString("id-ID")}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Status</span>
                <span className="detail-value">
                  <span className={`${ui.badge} ${sale.status === "COMPLETED" ? ui.badgeSuccess : ui.badgeWarning}`}>
                    {sale.status}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Card: Pelanggan */}
          <div className={ui.card}>
            <h3 className="section-title">Detail Pelanggan</h3>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div className="detail-row">
                <span className="detail-label">Nama Pelanggan</span>
                <span className="detail-value">{sale.customer?.name || sale.customerName || "-"}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">No. Telepon</span>
                <span className="detail-value">{sale.customer?.phone || "-"}</span>
              </div>
              <div className="detail-row" style={{ flexDirection: "column", gap: "0.25rem", alignItems: "flex-start" }}>
                <span className="detail-label">Alamat</span>
                <span style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginTop: "0.25rem", textAlign: "left", lineHeight: "1.4" }}>
                  {sale.customer?.address || "-"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Rincian Belanja Produk */}
        <div className={ui.card}>
          <h3 className="section-title">Rincian Barang Belanja</h3>
          <div className={ui.tableContainer}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Produk</th>
                  <th>Harga Satuan</th>
                  <th style={{ textAlign: "center" }}>Jumlah</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {sale.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product?.sku || "-"}</td>
                    <td style={{ fontWeight: 500 }}>{item.product?.name || "Produk dihapus"}</td>
                    <td>Rp {item.price.toLocaleString("id-ID")}</td>
                    <td style={{ textAlign: "center", fontWeight: 600 }}>{item.quantity} {item.product?.unit || ""}</td>
                    <td style={{ fontWeight: 600 }}>Rp {(item.price * item.quantity).toLocaleString("id-ID")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "1.5rem", padding: "1rem", backgroundColor: "var(--surface-hover)", borderRadius: "var(--radius-md)", borderTop: "2px dashed var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", color: "var(--text-muted)" }}>
              <span>Subtotal Belanja</span>
              <span style={{ fontWeight: 600, color: "var(--text-main)" }}>Rp {(sale.subtotal || sale.totalAmount).toLocaleString("id-ID")}</span>
            </div>
            {sale.ppnRate > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", color: "var(--text-muted)" }}>
                <span>PPN ({sale.ppnRate}%)</span>
                <span style={{ color: "var(--success)", fontWeight: 600 }}>+ Rp {sale.ppnAmount.toLocaleString("id-ID")}</span>
              </div>
            )}
            {sale.pphRate > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", color: "var(--text-muted)" }}>
                <span>PPh ({sale.pphRate}%)</span>
                <span style={{ color: "var(--danger)", fontWeight: 600 }}>- Rp {sale.pphAmount.toLocaleString("id-ID")}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.125rem", fontWeight: "700", borderTop: "1px solid var(--border)", paddingTop: "0.75rem", marginTop: "0.25rem", color: "var(--text-main)" }}>
              <span>Total Akhir</span>
              <span style={{ color: "var(--primary)", fontSize: "1.5rem" }}>Rp {sale.totalAmount.toLocaleString("id-ID")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
