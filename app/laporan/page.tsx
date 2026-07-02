import { prisma } from "../../lib/prisma";
import Link from "next/link";
import ui from "../../components/ui.module.css";
import ReportFilter from "./ReportFilter";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ from?: string; to?: string }>;

export default async function LaporanKeuanganPage(props: { searchParams: SearchParams }) {
  const searchParams = await props.searchParams;
  const fromStr = searchParams.from;
  const toStr = searchParams.to;

  const fromDate = fromStr ? new Date(fromStr) : undefined;
  const toDate = toStr ? new Date(toStr) : undefined;

  const dateFilter = fromDate || toDate ? {
    saleDate: {
      gte: fromDate || undefined,
      lte: toDate ? new Date(new Date(toDate).setHours(23, 59, 59, 999)) : undefined,
    }
  } : {};

  // Ambil hanya penjualan yang COMPLETED untuk laporan keuangan yang valid
  const sales = await prisma.sale.findMany({
    where: {
      status: "COMPLETED",
      ...dateFilter,
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
      customer: true,
    },
    orderBy: {
      saleDate: "desc",
    },
  });

  // Hitung agregat keuangan
  let totalSubtotal = 0;
  let totalPPN = 0;
  let totalPPh = 0;
  let totalNet = 0;
  let totalHPP = 0;

  const processedSales = sales.map((sale) => {
    let saleHPP = 0;
    sale.items.forEach((item) => {
      saleHPP += item.quantity * (item.product?.costPrice || 0);
    });

    const sub = sale.subtotal || sale.totalAmount;
    totalSubtotal += sub;
    totalPPN += sale.ppnAmount || 0;
    totalPPh += sale.pphAmount || 0;
    totalNet += sale.totalAmount;
    totalHPP += saleHPP;

    const profit = sub - saleHPP;
    const margin = sub > 0 ? (profit / sub) * 100 : 0;

    return {
      ...sale,
      cogs: saleHPP,
      profit,
      margin,
    };
  });

  const grossProfit = totalSubtotal - totalHPP;
  const grossProfitMargin = totalSubtotal > 0 ? (grossProfit / totalSubtotal) * 100 : 0;

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatIDR = (num: number) => {
    return "Rp " + num.toLocaleString("id-ID");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Formal Header hanya untuk Cetakan */}
      <div className="print-only-header" style={{ display: "none" }}>
        <h2 style={{ textAlign: "center", margin: "0 0 0.5rem 0", color: "#0f172a" }}>LAPORAN KEUANGAN AGRISEED</h2>
        <p style={{ textAlign: "center", margin: "0 0 1.5rem 0", fontSize: "0.875rem", color: "#64748b" }}>
          Periode: {fromDate ? formatDate(fromDate) : "Awal Mula"} s.d. {toDate ? formatDate(toDate) : "Hari Ini"}
        </p>
      </div>

      <ReportFilter />

      {/* Grid Kartu Metrik Utama */}
      <div className="report-metrics-grid">
        <div className={ui.card} style={{ borderLeft: "4px solid var(--primary)" }}>
          <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Pendapatan Kotor</span>
          <h2 style={{ fontSize: "1.25rem", margin: "0.5rem 0 0 0", color: "var(--text-main)" }}>{formatIDR(totalSubtotal)}</h2>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Subtotal Penjualan</span>
        </div>

        <div className={ui.card} style={{ borderLeft: "4px solid #f59e0b" }}>
          <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Harga Pokok (HPP)</span>
          <h2 style={{ fontSize: "1.25rem", margin: "0.5rem 0 0 0", color: "var(--text-main)" }}>{formatIDR(totalHPP)}</h2>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Total Harga Dasar Produk</span>
        </div>

        <div className={ui.card} style={{ borderLeft: "4px solid var(--success)" }}>
          <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Laba Kotor</span>
          <h2 style={{ fontSize: "1.25rem", margin: "0.5rem 0 0 0", color: "var(--success)" }}>{formatIDR(grossProfit)}</h2>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Margin: {grossProfitMargin.toFixed(1)}%</span>
        </div>

        <div className={ui.card} style={{ borderLeft: "4px solid #3b82f6" }}>
          <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Pendapatan Bersih</span>
          <h2 style={{ fontSize: "1.25rem", margin: "0.5rem 0 0 0", color: "#3b82f6" }}>{formatIDR(totalNet)}</h2>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Kas Diterima (Subtotal + PPN - PPh)</span>
        </div>
      </div>

      {/* Rekapitulasi Pajak */}
      <div className={ui.card} style={{ padding: "1.25rem" }}>
        <h3 style={{ fontSize: "1rem", margin: "0 0 1rem 0", color: "var(--text-main)" }}>Rekapitulasi Pajak & Potongan</h3>
        <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
          <div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Total PPN Masukan (11%):</span>
            <div style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--success)" }}>+ {formatIDR(totalPPN)}</div>
          </div>
          <div>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Total PPh Dipotong (Withholding):</span>
            <div style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--danger)" }}>- {formatIDR(totalPPh)}</div>
          </div>
        </div>
      </div>

      {/* Tabel Daftar Transaksi Keuangan */}
      <div className={ui.card}>
        <h3 style={{ fontSize: "1rem", margin: "0 0 1rem 0", color: "var(--text-main)" }}>Rincian Aliran Keuangan Penjualan</h3>
        <div className={ui.tableContainer}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>ID Transaksi</th>
                <th>Pelanggan</th>
                <th>Pendapatan (Sub)</th>
                <th>HPP (COGS)</th>
                <th>PPN</th>
                <th>PPh</th>
                <th>Laba Kotor</th>
                <th>Net Diterima</th>
              </tr>
            </thead>
            <tbody>
              {processedSales.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem 0" }}>
                    Tidak ada transaksi penjualan selesai dalam periode ini.
                  </td>
                </tr>
              ) : (
                processedSales.map((sale) => (
                  <tr key={sale.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{formatDate(sale.saleDate)}</td>
                    <td style={{ fontSize: "0.75rem", textTransform: "uppercase" }}>
                      <Link href={`/penjualan/${sale.id}`} style={{ color: "var(--primary)", fontWeight: 600 }}>
                        {sale.id.slice(0, 8)}...
                      </Link>
                    </td>
                    <td>{sale.customer?.name || sale.customerName || "-"}</td>
                    <td>{formatIDR(sale.subtotal || sale.totalAmount)}</td>
                    <td>{formatIDR(sale.cogs)}</td>
                    <td style={{ color: "var(--success)" }}>+{formatIDR(sale.ppnAmount || 0)}</td>
                    <td style={{ color: "var(--danger)" }}>-{formatIDR(sale.pphAmount || 0)}</td>
                    <td style={{ fontWeight: 600, color: sale.profit >= 0 ? "var(--success)" : "var(--danger)" }}>
                      {formatIDR(sale.profit)}
                    </td>
                    <td style={{ fontWeight: 600 }}>{formatIDR(sale.totalAmount)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .report-metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1.5rem;
        }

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

          .print-only-header {
            display: block !important;
          }
          
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
            font-size: 9pt !important;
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

          .report-metrics-grid {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 1rem !important;
          }

          div[class*="card"] {
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            border-radius: 4px !important;
            background-color: #ffffff !important;
            color: #0f172a !important;
            padding: 1rem !important;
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
            font-size: 8pt !important;
            padding: 0.4rem !important;
          }

          td {
            border-bottom: 1px solid #e2e8f0 !important;
            font-size: 8pt !important;
            padding: 0.4rem !important;
          }

          tr {
            page-break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
}
