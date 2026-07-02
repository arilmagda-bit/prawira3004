import { prisma } from "../../../lib/prisma";
import CreateBatchForm from "./CreateBatchForm";
import Link from "next/link";

export default async function BaruProduksiPage() {
  // Hitung saran nomor batch otomatis (PRD-YYYY-XXX)
  const currentYear = new Date().getFullYear();
  
  // Ambil batch terbaru
  const latestBatch = await prisma.productionBatch.findFirst({
    orderBy: { createdAt: "desc" },
  });

  let suggestedBatchNumber = `PRD-${currentYear}-001`;

  if (latestBatch && latestBatch.batchNumber) {
    const parts = latestBatch.batchNumber.split("-");
    // Format: PRD - YYYY - XXX
    if (parts.length === 3 && parts[1] === String(currentYear)) {
      const lastSeq = parseInt(parts[2], 10);
      if (!isNaN(lastSeq)) {
        const nextSeq = lastSeq + 1;
        const paddedSeq = String(nextSeq).padStart(3, "0");
        suggestedBatchNumber = `PRD-${currentYear}-${paddedSeq}`;
      }
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <Link 
          href="/produksi" 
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
          ← Kembali ke Pelacakan Produksi
        </Link>
      </div>
      <CreateBatchForm suggestedBatchNumber={suggestedBatchNumber} />
    </div>
  );
}
