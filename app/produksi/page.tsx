import { prisma } from "../../lib/prisma";
import ui from "../../components/ui.module.css";
import Link from "next/link";

export default async function ProduksiPage() {
  const batches = await prisma.productionBatch.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div className={ui.card}>
        <div className={ui.cardHeader}>
          <h2 className={ui.cardTitle}>Pelacakan Produksi</h2>
          <Link href="/produksi/baru" className={`${ui.btn} ${ui.btnPrimary}`}>+ Catat Batch Produksi Baru</Link>
        </div>
        <div className={ui.tableContainer}>
          <table className={ui.table}>
            <thead>
              <tr>
                <th>Batch #</th>
                <th>Petani</th>
                <th>Varietas</th>
                <th>Tgl Tanam</th>
                <th>Tgl Panen</th>
                <th>Tgl Shelling</th>
                <th>Hasil Rill (Kg)</th>
                <th>Hasil Pipil (Kg)</th>
                <th>Recovery</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {batches.length > 0 ? batches.map(batch => {
                // Determine badge style and Indonesianized labels
                let badgeClass = ui.badgeWarning;
                let customStyle = {};
                let displayStatus = batch.status;

                if (batch.status === "COMPLETED") {
                  badgeClass = ui.badgeSuccess;
                  displayStatus = "SELESAI";
                } else if (batch.status === "HARVESTED") {
                  badgeClass = ui.badgeSuccess;
                  displayStatus = "PANEN";
                } else if (batch.status === "FACTORY_RECEIVED") {
                  badgeClass = ui.badgeInfo;
                  displayStatus = "TERIMA PABRIK";
                } else if (batch.status === "BIN_PROCESSED") {
                  badgeClass = ui.badgeInfo;
                  displayStatus = "PROSES BIN";
                } else if (batch.status === "PLANTED" || batch.status === "TREATED" || batch.status === "CERTIFIED") {
                  badgeClass = ui.badgeInfo;
                } else if (batch.status === "FAILED") {
                  customStyle = { backgroundColor: "rgba(239, 68, 68, 0.1)", color: "var(--danger)" };
                  displayStatus = "GAGAL";
                }

                const formatDateShort = (d: Date | null) => {
                  if (!d) return "-";
                  const date = new Date(d);
                  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
                };

                return (
                  <tr key={batch.id}>
                    <td style={{ fontWeight: 600 }}>{batch.batchNumber}</td>
                    <td>{batch.farmerName || "-"}</td>
                    <td>{batch.variety}</td>
                    <td>{formatDateShort(batch.plantedDate)}</td>
                    <td>{formatDateShort(batch.harvestedDate)}</td>
                    <td>{formatDateShort(batch.shellingEndDate)}</td>
                    <td>{batch.actualYield ? `${batch.actualYield.toLocaleString("id-ID")} Kg` : "-"}</td>
                    <td>{batch.shellingWeight ? `${batch.shellingWeight.toLocaleString("id-ID")} Kg` : "-"}</td>
                    <td style={{ fontWeight: batch.shellingRecovery ? 600 : "normal" }}>
                      {batch.shellingRecovery ? `${batch.shellingRecovery}%` : "-"}
                    </td>
                    <td>
                      <span className={ui.badge + " " + badgeClass} style={customStyle}>
                        {displayStatus}
                      </span>
                    </td>
                    <td><Link href={`/produksi/${batch.id}`} className={ui.btn} style={{ color: "var(--info)", padding: 0 }}>Detail</Link></td>
                  </tr>
                );
              }) : <tr><td colSpan={11} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>Belum ada batch produksi.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
