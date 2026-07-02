import { prisma } from "../../../lib/prisma";
import Link from "next/link";
import ui from "../../../components/ui.module.css";
import ProductionWorkflowClient from "./ProductionWorkflowClient";

type Params = Promise<{ id: string }>;

export default async function ProductionDetailPage(props: { params: Params }) {
  const { id } = await props.params;

  // Ambil data batch produksi berdasarkan ID beserta relasi perawatan
  const batch = await prisma.productionBatch.findUnique({
    where: { id },
    include: {
      treatments: {
        include: {
          fertilizers: true
        },
        orderBy: {
          treatmentDate: "asc"
        }
      }
    }
  });

  if (!batch) {
    return (
      <div className={ui.card} style={{ textAlign: "center", padding: "3rem", margin: "2rem auto", maxWidth: "500px" }}>
        <h2 className={ui.cardTitle} style={{ fontSize: "1.5rem", color: "var(--danger)" }}>Batch Produksi Tidak Ditemukan</h2>
        <p style={{ color: "var(--text-muted)", margin: "1rem 0" }}>
          Maaf, batch produksi dengan ID tersebut tidak terdaftar di sistem.
        </p>
        <Link href="/produksi" className={`${ui.btn} ${ui.btnPrimary}`}>
          Kembali ke Pelacakan Produksi
        </Link>
      </div>
    );
  }

  return (
    <ProductionWorkflowClient batch={batch} />
  );
}
