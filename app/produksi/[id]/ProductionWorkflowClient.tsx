"use client";

import React, { useState } from "react";
import ui from "../../../components/ui.module.css";
import Link from "next/link";
import {
  updateStagePlanted,
  addProductionTreatment,
  updateStageCertified,
  updateStageHarvested,
  updateStageFactoryReceipt,
  updateStageBinProcess,
  updateStageShelling
} from "./actions";

interface FertilizerData {
  id: string;
  name: string;
  volume: number;
  unit: string;
}

interface TreatmentData {
  id: string;
  treatmentDate: Date;
  cropCondition: string;
  rouging: string;
  fertilizers: FertilizerData[];
}

interface ProductBatchData {
  id: string;
  batchNumber: string;
  variety: string;
  status: string;
  farmerName: string | null;
  landLocation: string | null;
  landArea: number | null;
  irrigationSystem: string | null;
  plantedDate: Date | null;
  seedQuantity: number | null;
  treatments: TreatmentData[];
  certificationDate: Date | null;
  certCropCondition: string | null;
  detaselingPercentage: number | null;
  certificationPassed: boolean | null;
  harvestedDate: Date | null;
  harvestAge: number | null;
  grossYield: number | null;
  sortingYield: number | null;
  actualYield: number | null;
  
  // Factory Seed Processing
  factoryReceiptDate: Date | null;
  factoryGrossWeight: number | null;
  factorySortingWeight: number | null;
  binEntryWeight: number | null;
  factoryMoistureContent: number | null;
  binEntryDate: Date | null;
  binExitDate: Date | null;
  binDurationHours: number | null;
  binMoistureContent: number | null;
  shellingStartDate: Date | null;
  shellingEndDate: Date | null;
  shellingWeight: number | null;
  seedLargeWeight: number | null;
  seedSmallWeight: number | null;
  shellingRecovery: number | null;
  shellingPurity: number | null;
  
  notes: string | null;
}

interface ProductionWorkflowClientProps {
  batch: ProductBatchData;
}

interface FertilizerInput {
  name: string;
  volume: number | "";
  unit: string;
}

export default function ProductionWorkflowClient({ batch }: ProductionWorkflowClientProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Stage 2: Penanaman State
  const [plantedDate, setPlantedDate] = useState(new Date().toISOString().split("T")[0]);
  const [seedQuantity, setSeedQuantity] = useState<number | "">("");

  // Stage 3: Perawatan State - Multi Fertilizer & Multi Event
  const [treatmentDate, setTreatmentDate] = useState(new Date().toISOString().split("T")[0]);
  const [cropCondition, setCropCondition] = useState("");
  const [rouging, setRouging] = useState("Selesai");
  const [fertilizers, setFertilizers] = useState<FertilizerInput[]>([
    { name: "", volume: "", unit: "Kg" }
  ]);

  // Stage 4: Sertifikasi State
  const [certificationDate, setCertificationDate] = useState(new Date().toISOString().split("T")[0]);
  const [certCropCondition, setCertCropCondition] = useState("");
  const [detaselingPercentage, setDetaselingPercentage] = useState<number | "">("");

  // Stage 5: Panen State
  const [harvestedDate, setHarvestedDate] = useState(new Date().toISOString().split("T")[0]);
  const [grossYield, setGrossYield] = useState<number | "">("");
  const [sortingYield, setSortingYield] = useState<number | "">("");

  // Stage 6: Penerimaan Pabrik State
  const [factoryReceiptDate, setFactoryReceiptDate] = useState(new Date().toISOString().split("T")[0]);
  const [factoryGrossWeight, setFactoryGrossWeight] = useState<number | "">(batch.actualYield || "");
  const [factorySortingWeight, setFactorySortingWeight] = useState<number | "">("");
  const [factoryMoistureContent, setFactoryMoistureContent] = useState<number | "">("");

  // Stage 7: Proses Bin State
  const [binEntryDate, setBinEntryDate] = useState(new Date().toISOString().substring(0, 16));
  const [binExitDate, setBinExitDate] = useState(new Date().toISOString().substring(0, 16));
  const [binMoistureContent, setBinMoistureContent] = useState<number | "">("");

  // Stage 8: Shelling Tongkol State
  const [shellingStartDate, setShellingStartDate] = useState(new Date().toISOString().substring(0, 16));
  const [shellingEndDate, setShellingEndDate] = useState(new Date().toISOString().substring(0, 16));
  const [shellingWeight, setShellingWeight] = useState<number | "">("");
  const [seedLargeWeight, setSeedLargeWeight] = useState<number | "">("");
  const [shellingPurity, setShellingPurity] = useState<number | "">("");

  const handleAddFertilizer = () => {
    setFertilizers([...fertilizers, { name: "", volume: "", unit: "Kg" }]);
  };

  const handleRemoveFertilizer = (index: number) => {
    if (fertilizers.length === 1) return;
    setFertilizers(fertilizers.filter((_, i) => i !== index));
  };

  const handleFertilizerChange = (index: number, field: keyof FertilizerInput, value: any) => {
    const updated = [...fertilizers];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setFertilizers(updated);
  };

  const handleStage2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plantedDate || seedQuantity === "" || seedQuantity <= 0) return;
    setIsSubmitting(true);
    setError("");
    const res = await updateStagePlanted(batch.id, { plantedDate, seedQuantity: Number(seedQuantity) });
    setIsSubmitting(false);
    if (!res.success) setError(res.error || "Gagal memperbarui data.");
  };

  const handleStage3Submit = async (completeWorkflow: boolean) => {
    const hasData = cropCondition.trim() !== "" || fertilizers.some(f => f.name.trim() !== "");

    if (completeWorkflow && !hasData && batch.treatments.length > 0) {
      setIsSubmitting(true);
      setError("");
      const res = await addProductionTreatment(batch.id, { completeWorkflow: true });
      setIsSubmitting(false);
      if (!res.success) setError(res.error || "Gagal menyelesaikan perawatan.");
      return;
    }

    if (!treatmentDate) {
      setError("Tanggal perawatan wajib diisi.");
      return;
    }
    if (!cropCondition.trim()) {
      setError("Kondisi tanaman wajib diisi.");
      return;
    }
    if (!rouging.trim()) {
      setError("Status rouging wajib diisi.");
      return;
    }

    for (const f of fertilizers) {
      if (!f.name.trim()) {
        setError("Nama pupuk tidak boleh kosong.");
        return;
      }
      if (f.volume === "" || Number(f.volume) <= 0) {
        setError("Dosis/Volume pupuk harus bernilai positif.");
        return;
      }
    }

    setIsSubmitting(true);
    setError("");
    const res = await addProductionTreatment(batch.id, {
      treatmentDate,
      cropCondition: cropCondition.trim(),
      rouging: rouging.trim(),
      fertilizers: fertilizers.map(f => ({
        name: f.name.trim(),
        volume: Number(f.volume),
        unit: f.unit
      })),
      completeWorkflow
    });
    setIsSubmitting(false);

    if (res.success) {
      setFertilizers([{ name: "", volume: "", unit: "Kg" }]);
      setCropCondition("");
      setRouging("Selesai");
      setTreatmentDate(new Date().toISOString().split("T")[0]);
    } else {
      setError(res.error || "Gagal menyimpan perawatan.");
    }
  };

  const handleStage4Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certificationDate || !certCropCondition.trim() || detaselingPercentage === "" || detaselingPercentage < 0 || detaselingPercentage > 100) return;
    setIsSubmitting(true);
    setError("");
    const res = await updateStageCertified(batch.id, {
      certificationDate,
      certCropCondition: certCropCondition.trim(),
      detaselingPercentage: Number(detaselingPercentage)
    });
    setIsSubmitting(false);
    if (!res.success) setError(res.error || "Gagal memperbarui data.");
  };

  const handleStage5Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!harvestedDate || grossYield === "" || grossYield < 0 || sortingYield === "" || sortingYield < 0) return;
    setIsSubmitting(true);
    setError("");
    const res = await updateStageHarvested(batch.id, {
      harvestedDate,
      grossYield: Number(grossYield),
      sortingYield: Number(sortingYield)
    });
    setIsSubmitting(false);
    if (!res.success) setError(res.error || "Gagal memperbarui data.");
  };

  const handleStage6Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factoryReceiptDate || factoryGrossWeight === "" || factoryGrossWeight < 0 || factorySortingWeight === "" || factorySortingWeight < 0 || factoryMoistureContent === "" || factoryMoistureContent < 0) return;
    setIsSubmitting(true);
    setError("");
    const res = await updateStageFactoryReceipt(batch.id, {
      factoryReceiptDate,
      factoryGrossWeight: Number(factoryGrossWeight),
      factorySortingWeight: Number(factorySortingWeight),
      factoryMoistureContent: Number(factoryMoistureContent)
    });
    setIsSubmitting(false);
    if (!res.success) setError(res.error || "Gagal menyimpan penerimaan.");
  };

  const handleStage7Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!binEntryDate || !binExitDate || binMoistureContent === "" || binMoistureContent < 0) return;
    setIsSubmitting(true);
    setError("");
    const res = await updateStageBinProcess(batch.id, {
      binEntryDate,
      binExitDate,
      binMoistureContent: Number(binMoistureContent)
    });
    setIsSubmitting(false);
    if (!res.success) setError(res.error || "Gagal menyimpan proses bin.");
  };

  const handleShellingStartDateChange = (val: string) => {
    setShellingStartDate(val);
    if (val && shellingEndDate) {
      const datePart = val.split("T")[0];
      const endTimePart = shellingEndDate.split("T")[1] || "17:00";
      setShellingEndDate(`${datePart}T${endTimePart}`);
    }
  };

  const handleShellingEndDateChange = (val: string) => {
    if (shellingStartDate) {
      const datePart = shellingStartDate.split("T")[0];
      const endTimePart = val.split("T")[1] || "17:00";
      setShellingEndDate(`${datePart}T${endTimePart}`);
    } else {
      setShellingEndDate(val);
    }
  };

  const handleStage8Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shellingStartDate || !shellingEndDate || shellingWeight === "" || shellingWeight < 0 || seedLargeWeight === "" || seedLargeWeight < 0 || shellingPurity === "" || shellingPurity < 0 || shellingPurity > 100) return;
    
    const computedSeedSmallWeight = Number(shellingWeight) - Number(seedLargeWeight);
    if (computedSeedSmallWeight < 0) {
      setError("Berat Benih Besar (BB) tidak boleh melebihi berat hasil shelling.");
      return;
    }

    // Force end date matching start date
    const datePart = shellingStartDate.split("T")[0];
    const endTimePart = shellingEndDate.split("T")[1] || "17:00";
    const finalEndDate = `${datePart}T${endTimePart}`;

    setIsSubmitting(true);
    setError("");
    const res = await updateStageShelling(batch.id, {
      shellingStartDate,
      shellingEndDate: finalEndDate,
      shellingWeight: Number(shellingWeight),
      seedLargeWeight: Number(seedLargeWeight),
      seedSmallWeight: computedSeedSmallWeight,
      shellingPurity: Number(shellingPurity)
    });
    setIsSubmitting(false);
    if (!res.success) setError(res.error || "Gagal menyimpan shelling.");
  };

  const formatDate = (d: Date | null) => {
    if (!d) return "-";
    return new Date(d).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatDateTime = (d: Date | null) => {
    if (!d) return "-";
    return new Date(d).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Helper values for panen calculations
  const actualYieldPreview = (Number(grossYield) || 0) - (Number(sortingYield) || 0);
  
  // Usia panen calculation preview
  let harvestAgePreview = 0;
  if (batch.plantedDate) {
    const start = new Date(batch.plantedDate);
    const end = new Date(harvestedDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    harvestAgePreview = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Stage 6 calculations
  const binEntryWeightPreview = (Number(factoryGrossWeight) || 0) - (Number(factorySortingWeight) || 0);

  // Stage 7 calculations
  let binDurationHoursPreview = 0;
  if (binEntryDate && binExitDate) {
    const start = new Date(binEntryDate);
    const end = new Date(binExitDate);
    if (end.getTime() > start.getTime()) {
      const diffMs = end.getTime() - start.getTime();
      binDurationHoursPreview = Number((diffMs / (1000 * 60 * 60)).toFixed(1));
    }
  }

  // Stage 8 calculations
  const binWeightForRecovery = batch.binEntryWeight || 1;
  const recoveryPreview = Number(((Number(shellingWeight) || 0) / binWeightForRecovery * 100).toFixed(1));
  const computedSeedSmallWeightPreview = shellingWeight !== "" && seedLargeWeight !== ""
    ? Math.max(0, Number(shellingWeight) - Number(seedLargeWeight))
    : 0;

  // Determine stage states
  const getStageStatus = (stage: number) => {
    if (batch.status === "FAILED") {
      if (stage < 4) return "COMPLETED";
      if (stage === 4) return "FAILED";
      return "LOCKED";
    }

    const statusOrder: Record<string, number> = {
      "SURVEY": 2,
      "PLANTED": 3,
      "TREATED": 4,
      "CERTIFIED": 5,
      "HARVESTED": 6,
      "FACTORY_RECEIVED": 7,
      "BIN_PROCESSED": 8,
      "COMPLETED": 9
    };

    const currentActiveStage = statusOrder[batch.status] || 2;
    if (stage < currentActiveStage) return "COMPLETED";
    if (stage === currentActiveStage) return "ACTIVE";
    return "LOCKED";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Action Header */}
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link
          href="/produksi"
          className="hover-text-main"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", color: "var(--text-muted)", fontSize: "0.875rem", fontWeight: 500 }}
        >
          ← Kembali ke Pelacakan Produksi
        </Link>
        <button
          onClick={() => window.print()}
          className={`${ui.btn} ${ui.btnPrimary}`}
          style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center" }}
        >
          🖨️ Cetak A4 PDF Laporan Batch
        </button>
      </div>

      {error && <div className={`${ui.card}`} style={{ borderLeft: "4px solid var(--danger)", color: "var(--danger)", padding: "1rem" }}>{error}</div>}

      {/* Kop Cetakan Resmi */}
      <div className="print-header" style={{ display: "none" }}>
        <h2 style={{ textAlign: "center", margin: "0 0 0.25rem 0" }}>LAPORAN PRODUKSI BATCH AGRISEED</h2>
        <h4 style={{ textAlign: "center", margin: "0 0 1.5rem 0", color: "#64748b" }}>Batch ID: {batch.batchNumber} | Varietas: {batch.variety}</h4>
      </div>

      <div className="timeline-layout">
        {/* TAHAP 1: SURVEY LAHAN */}
        <div className={`step-card ${getStageStatus(1)}`}>
          <div className="step-header">
            <span className="step-number">1</span>
            <div style={{ flex: 1 }}>
              <h4 className="step-title">Survey Lahan</h4>
              <span className="step-badge-status status-completed">Selesai (Lulus Survey)</span>
            </div>
          </div>
          <div className="step-content">
            <div className="details-table">
              <div className="detail-field"><span>Nama Petani:</span><strong>{batch.farmerName}</strong></div>
              <div className="detail-field"><span>Lokasi Lahan:</span><strong>{batch.landLocation}</strong></div>
              <div className="detail-field"><span>Luasan Lahan:</span><strong>{batch.landArea} Hektar (Ha)</strong></div>
              <div className="detail-field"><span>Sistem Irigasi:</span><strong>{batch.irrigationSystem}</strong></div>
            </div>
          </div>
        </div>

        {/* TAHAP 2: PENANAMAN */}
        <div className={`step-card ${getStageStatus(2)}`}>
          <div className="step-header">
            <span className="step-number">2</span>
            <div style={{ flex: 1 }}>
              <h4 className="step-title">Penanaman</h4>
              {getStageStatus(2) === "COMPLETED" && <span className="step-badge-status status-completed">Selesai</span>}
              {getStageStatus(2) === "ACTIVE" && <span className="step-badge-status status-active">Aktif</span>}
              {getStageStatus(2) === "LOCKED" && <span className="step-badge-status status-locked">Terkunci</span>}
            </div>
          </div>
          <div className="step-content">
            {getStageStatus(2) === "COMPLETED" && (
              <div className="details-table">
                <div className="detail-field"><span>Tanggal Tanam:</span><strong>{formatDate(batch.plantedDate)}</strong></div>
                <div className="detail-field"><span>Jumlah Benih:</span><strong>{batch.seedQuantity} Kg</strong></div>
              </div>
            )}
            {getStageStatus(2) === "ACTIVE" && (
              <form onSubmit={handleStage2Submit} className="no-print">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Tanggal Tanam</label>
                    <input type="date" className={ui.input} value={plantedDate} onChange={(e) => setPlantedDate(e.target.value)} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Jumlah Benih (Kg)</label>
                    <input type="number" min="1" step="any" className={ui.input} placeholder="Misal: 25" value={seedQuantity} onChange={(e) => setSeedQuantity(e.target.value !== "" ? Number(e.target.value) : "")} required />
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting} className={`${ui.btn} ${ui.btnPrimary}`} style={{ marginTop: "1rem" }}>
                  {isSubmitting ? "Menyimpan..." : "Selesaikan Penanaman"}
                </button>
              </form>
            )}
            {getStageStatus(2) === "LOCKED" && <p className="locked-text text-muted">Menunggu survey selesai.</p>}
          </div>
        </div>

        {/* TAHAP 3: PERAWATAN */}
        <div className={`step-card ${getStageStatus(3)}`}>
          <div className="step-header">
            <span className="step-number">3</span>
            <div style={{ flex: 1 }}>
              <h4 className="step-title">Perawatan</h4>
              {getStageStatus(3) === "COMPLETED" && <span className="step-badge-status status-completed">Selesai</span>}
              {getStageStatus(3) === "ACTIVE" && <span className="step-badge-status status-active">Aktif ({batch.treatments.length} Perawatan Tercatat)</span>}
              {getStageStatus(3) === "LOCKED" && <span className="step-badge-status status-locked">Terkunci</span>}
            </div>
          </div>
          <div className="step-content">
            {/* Tampilkan Daftar Perawatan yang Sudah Disimpan (jika ada) */}
            {batch.treatments && batch.treatments.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: getStageStatus(3) === "ACTIVE" ? "1.5rem" : "0" }}>
                {batch.treatments.map((treatment, idx) => (
                  <div key={treatment.id} style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "1rem", backgroundColor: "var(--surface-hover)" }}>
                    <div style={{ fontWeight: 600, color: "var(--primary)", fontSize: "0.875rem", marginBottom: "0.5rem", display: "flex", justifyContent: "space-between" }}>
                      <span>Perawatan #{idx + 1}</span>
                      <span style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>{formatDate(treatment.treatmentDate)}</span>
                    </div>
                    <div className="details-table">
                      <div className="detail-field"><span>Kondisi Tanaman:</span><strong>{treatment.cropCondition}</strong></div>
                      <div className="detail-field"><span>Rouging:</span><strong>{treatment.rouging}</strong></div>
                      <div className="detail-field" style={{ gridColumn: "span 2" }}>
                        <span>Pupuk yang Digunakan:</span>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.25rem" }}>
                          {treatment.fertilizers.map(f => (
                            <span key={f.id} className={ui.badge} style={{ backgroundColor: "var(--surface)", color: "var(--text-main)", border: "1px solid var(--border)", fontSize: "0.75rem", padding: "0.25rem 0.5rem" }}>
                              {f.name} ({f.volume} {f.unit})
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {getStageStatus(3) === "ACTIVE" && (
              <div className="no-print" style={{ borderTop: batch.treatments.length > 0 ? "1px solid var(--border)" : "none", paddingTop: batch.treatments.length > 0 ? "1.5rem" : "0" }}>
                <h5 style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-main)", marginBottom: "1rem" }}>Catat Perawatan Baru</h5>
                
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Tanggal Perawatan</label>
                    <input type="date" className={ui.input} value={treatmentDate} onChange={(e) => setTreatmentDate(e.target.value)} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Rouging</label>
                    <input type="text" className={ui.input} placeholder="Misal: Selesai, Tahap Awal..." value={rouging} onChange={(e) => setRouging(e.target.value)} required />
                  </div>
                </div>

                <div className={ui.formGroup} style={{ marginTop: "1rem" }}>
                  <label className={ui.label}>Kondisi Tanaman</label>
                  <input type="text" className={ui.input} placeholder="Misal: Subur, Daun Hijau..." value={cropCondition} onChange={(e) => setCropCondition(e.target.value)} required />
                </div>

                {/* Input Pupuk Dinamis */}
                <div style={{ marginTop: "1.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "1.25rem", backgroundColor: "var(--surface)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                    <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-main)" }}>Daftar Pupuk yang Digunakan</span>
                    <button type="button" onClick={handleAddFertilizer} className={ui.btn} style={{ color: "var(--primary)", padding: "0.25rem 0.5rem", fontSize: "0.75rem", border: "1px solid var(--border)" }}>
                      ➕ Tambah Pupuk
                    </button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {fertilizers.map((fert, idx) => (
                      <div key={idx} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                        <input
                          type="text"
                          className={ui.input}
                          placeholder="Nama pupuk..."
                          style={{ flex: 2, padding: "0.375rem" }}
                          value={fert.name}
                          onChange={(e) => handleFertilizerChange(idx, "name", e.target.value)}
                          required
                        />
                        <input
                          type="number"
                          min="0.1"
                          step="any"
                          className={ui.input}
                          placeholder="Dosis..."
                          style={{ flex: 1, padding: "0.375rem" }}
                          value={fert.volume}
                          onChange={(e) => handleFertilizerChange(idx, "volume", e.target.value !== "" ? Number(e.target.value) : "")}
                          required
                        />
                        <select
                          className={ui.input}
                          style={{ width: "90px", padding: "0.375rem" }}
                          value={fert.unit}
                          onChange={(e) => handleFertilizerChange(idx, "unit", e.target.value)}
                        >
                          <option value="Kg">Kg</option>
                          <option value="Liter">Liter</option>
                        </select>
                        <button
                          type="button"
                          disabled={fertilizers.length === 1}
                          onClick={() => handleRemoveFertilizer(idx)}
                          style={{ background: "none", border: "none", color: "var(--danger)", cursor: fertilizers.length === 1 ? "not-allowed" : "pointer", opacity: fertilizers.length === 1 ? 0.3 : 1 }}
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.5rem" }}>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleStage3Submit(false)}
                    className={`${ui.btn} ${ui.btnSecondary}`}
                  >
                    {isSubmitting ? "Menyimpan..." : "💾 Simpan Perawatan (Tambah Lagi)"}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleStage3Submit(true)}
                    className={`${ui.btn} ${ui.btnPrimary}`}
                  >
                    {isSubmitting ? "Menyimpan..." : "✅ Selesaikan Tahap Perawatan"}
                  </button>
                </div>
              </div>
            )}
            {getStageStatus(3) === "LOCKED" && <p className="locked-text text-muted">Menunggu penanaman dilaporkan.</p>}
          </div>
        </div>

        {/* TAHAP 4: SERTIFIKASI */}
        <div className={`step-card ${getStageStatus(4)}`}>
          <div className="step-header">
            <span className="step-number">4</span>
            <div style={{ flex: 1 }}>
              <h4 className="step-title">Sertifikasi</h4>
              {getStageStatus(4) === "COMPLETED" && <span className="step-badge-status status-completed">Selesai (LULUS)</span>}
              {getStageStatus(4) === "FAILED" && <span className="step-badge-status status-failed">GAGAL (Proses Terhenti)</span>}
              {getStageStatus(4) === "ACTIVE" && <span className="step-badge-status status-active">Aktif</span>}
              {getStageStatus(4) === "LOCKED" && <span className="step-badge-status status-locked">Terkunci</span>}
            </div>
          </div>
          <div className="step-content">
            {(getStageStatus(4) === "COMPLETED" || getStageStatus(4) === "FAILED") && (
              <div className="details-table">
                <div className="detail-field"><span>Tanggal Sertifikasi:</span><strong>{formatDate(batch.certificationDate)}</strong></div>
                <div className="detail-field"><span>Kondisi Tanaman:</span><strong>{batch.certCropCondition}</strong></div>
                <div className="detail-field"><span>Persentase Detaseling:</span><strong>{batch.detaselingPercentage}%</strong></div>
                <div className="detail-field">
                  <span>Hasil Kelulusan:</span>
                  <strong style={{ color: batch.certificationPassed ? "var(--success)" : "var(--danger)" }}>
                    {batch.certificationPassed ? "LULUS (Detaseling >= 85%)" : "TIDAK LULUS (Detaseling < 85%)"}
                  </strong>
                </div>
              </div>
            )}
            {getStageStatus(4) === "ACTIVE" && (
              <form onSubmit={handleStage4Submit} className="no-print">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Tanggal Sertifikasi</label>
                    <input type="date" className={ui.input} value={certificationDate} onChange={(e) => setCertificationDate(e.target.value)} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Persentase Detaseling (%)</label>
                    <input type="number" min="0" max="100" step="any" className={ui.input} placeholder="Batas kelulusan: 85%" value={detaselingPercentage} onChange={(e) => setDetaselingPercentage(e.target.value !== "" ? Number(e.target.value) : "")} required />
                  </div>
                </div>
                <div className={ui.formGroup} style={{ marginTop: "1rem" }}>
                  <label className={ui.label}>Kondisi Tanaman</label>
                  <input type="text" className={ui.input} placeholder="Misal: Tanaman berbunga serentak..." value={certCropCondition} onChange={(e) => setCertCropCondition(e.target.value)} required />
                </div>
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
                  * Catatan: Jika persentase detaseling di bawah 85%, sertifikasi dinyatakan GAGAL dan proses terhenti (tidak berlanjut ke tahap panen).
                </p>
                <button type="submit" disabled={isSubmitting} className={`${ui.btn} ${ui.btnPrimary}`} style={{ marginTop: "1rem" }}>
                  {isSubmitting ? "Menyimpan..." : "Selesaikan Sertifikasi"}
                </button>
              </form>
            )}
            {getStageStatus(4) === "LOCKED" && (
              <p className="locked-text text-muted">
                {batch.status === "FAILED" ? "Tahapan terhenti di sertifikasi karena tidak lulus." : "Menunggu perawatan dilaporkan."}
              </p>
            )}
          </div>
        </div>

        {/* TAHAP 5: PANEN */}
        <div className={`step-card ${getStageStatus(5)}`}>
          <div className="step-header">
            <span className="step-number">5</span>
            <div style={{ flex: 1 }}>
              <h4 className="step-title">Panen</h4>
              {getStageStatus(5) === "COMPLETED" && <span className="step-badge-status status-completed">Selesai</span>}
              {getStageStatus(5) === "ACTIVE" && <span className="step-badge-status status-active">Aktif</span>}
              {getStageStatus(5) === "LOCKED" && <span className="step-badge-status status-locked">Terkunci</span>}
            </div>
          </div>
          <div className="step-content">
            {getStageStatus(5) === "COMPLETED" && (
              <div className="details-table">
                <div className="detail-field"><span>Tanggal Panen:</span><strong>{formatDate(batch.harvestedDate)}</strong></div>
                <div className="detail-field"><span>Usia Panen:</span><strong>{batch.harvestAge} Hari sejak tanam</strong></div>
                <div className="detail-field"><span>Hasil Panen (Kotor):</span><strong>{batch.grossYield} Kg</strong></div>
                <div className="detail-field"><span>Hasil Sortir (Dibuang):</span><strong>{batch.sortingYield} Kg</strong></div>
                <div className="detail-field"><span>Hasil Panen Rill:</span><strong style={{ fontSize: "1.125rem", color: "var(--primary)" }}>{batch.actualYield} Kg</strong></div>
              </div>
            )}
            {getStageStatus(5) === "ACTIVE" && (
              <form onSubmit={handleStage5Submit} className="no-print">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Tanggal Panen</label>
                    <input type="date" className={ui.input} value={harvestedDate} onChange={(e) => setHarvestedDate(e.target.value)} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Usia Panen (Hari)</label>
                    <div className={ui.input} style={{ backgroundColor: "var(--surface-hover)", display: "flex", alignItems: "center", height: "42px" }}>
                      <strong>{harvestAgePreview} Hari</strong>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginLeft: "0.5rem" }}>(Otomatis dihitung)</span>
                    </div>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Hasil Panen Kotor (Kg)</label>
                    <input type="number" min="0" step="any" className={ui.input} placeholder="Misal: 1000" value={grossYield} onChange={(e) => setGrossYield(e.target.value !== "" ? Number(e.target.value) : "")} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Hasil Sortir (Kg)</label>
                    <input type="number" min="0" step="any" className={ui.input} placeholder="Misal: 50" value={sortingYield} onChange={(e) => setSortingYield(e.target.value !== "" ? Number(e.target.value) : "")} required />
                  </div>
                </div>
                <div className={ui.formGroup} style={{ marginTop: "1rem" }}>
                  <label className={ui.label}>Hasil Panen Rill (Kotor - Sortir)</label>
                  <div className={ui.input} style={{ backgroundColor: "var(--surface-hover)", display: "flex", alignItems: "center", height: "42px" }}>
                    <strong style={{ color: "var(--primary)", fontSize: "1.125rem" }}>{actualYieldPreview} Kg</strong>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginLeft: "0.5rem" }}>(Otomatis dihitung)</span>
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting} className={`${ui.btn} ${ui.btnPrimary}`} style={{ marginTop: "1rem" }}>
                  {isSubmitting ? "Menyimpan..." : "Selesaikan Panen & Simpan"}
                </button>
              </form>
            )}
            {getStageStatus(5) === "LOCKED" && (
              <p className="locked-text text-muted">
                {batch.status === "FAILED" ? "Proses terhenti. Tidak bisa berlanjut ke panen." : "Menunggu kelulusan sertifikasi."}
              </p>
            )}
          </div>
        </div>

        {/* TAHAP 6: PENERIMAAN PABRIK */}
        <div className={`step-card ${getStageStatus(6)}`}>
          <div className="step-header">
            <span className="step-number">6</span>
            <div style={{ flex: 1 }}>
              <h4 className="step-title">Penerimaan Panen Pabrik</h4>
              {getStageStatus(6) === "COMPLETED" && <span className="step-badge-status status-completed">Selesai</span>}
              {getStageStatus(6) === "ACTIVE" && <span className="step-badge-status status-active">Aktif</span>}
              {getStageStatus(6) === "LOCKED" && <span className="step-badge-status status-locked">Terkunci</span>}
            </div>
          </div>
          <div className="step-content">
            {getStageStatus(6) === "COMPLETED" && (
              <div className="details-table">
                <div className="detail-field"><span>Tanggal Penerimaan:</span><strong>{formatDate(batch.factoryReceiptDate)}</strong></div>
                <div className="detail-field"><span>Timbang Pabrik (Kotor):</span><strong>{batch.factoryGrossWeight} Kg</strong></div>
                <div className="detail-field"><span>Sortir Pabrik (Dibuang):</span><strong>{batch.factorySortingWeight} Kg</strong></div>
                <div className="detail-field"><span>Berat Tongkol Masuk Bin:</span><strong style={{ color: "var(--primary)" }}>{batch.binEntryWeight} Kg</strong></div>
                <div className="detail-field"><span>KA Terima Panen:</span><strong>{batch.factoryMoistureContent}%</strong></div>
              </div>
            )}
            {getStageStatus(6) === "ACTIVE" && (
              <form onSubmit={handleStage6Submit} className="no-print">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Tanggal Penerimaan Pabrik</label>
                    <input type="date" className={ui.input} value={factoryReceiptDate} onChange={(e) => setFactoryReceiptDate(e.target.value)} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>KA Terima Panen (%)</label>
                    <input type="number" min="0" max="100" step="any" className={ui.input} placeholder="Kadar air saat diterima" value={factoryMoistureContent} onChange={(e) => setFactoryMoistureContent(e.target.value !== "" ? Number(e.target.value) : "")} required />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Timbang Pabrik (Kg)</label>
                    <input type="number" min="0" step="any" className={ui.input} placeholder={`Default: ${batch.actualYield || 0}`} value={factoryGrossWeight} onChange={(e) => setFactoryGrossWeight(e.target.value !== "" ? Number(e.target.value) : "")} required />
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem", display: "block" }}>*Prefilled dari hasil panen rill ({batch.actualYield} Kg)</span>
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Sortir Pabrik (Kg)</label>
                    <input type="number" min="0" step="any" className={ui.input} placeholder="Misal: 20" value={factorySortingWeight} onChange={(e) => setFactorySortingWeight(e.target.value !== "" ? Number(e.target.value) : "")} required />
                  </div>
                </div>
                <div className={ui.formGroup} style={{ marginTop: "1rem" }}>
                  <label className={ui.label}>Berat Tongkol Masuk Bin (Timbang - Sortir)</label>
                  <div className={ui.input} style={{ backgroundColor: "var(--surface-hover)", display: "flex", alignItems: "center", height: "42px" }}>
                    <strong style={{ color: "var(--primary)", fontSize: "1.125rem" }}>{binEntryWeightPreview} Kg</strong>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginLeft: "0.5rem" }}>(Otomatis dihitung)</span>
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting} className={`${ui.btn} ${ui.btnPrimary}`} style={{ marginTop: "1rem" }}>
                  {isSubmitting ? "Menyimpan..." : "Selesaikan Penerimaan & Masuk Bin"}
                </button>
              </form>
            )}
            {getStageStatus(6) === "LOCKED" && <p className="locked-text text-muted">Menunggu panen selesai dilaporkan.</p>}
          </div>
        </div>

        {/* TAHAP 7: PROSES BIN */}
        <div className={`step-card ${getStageStatus(7)}`}>
          <div className="step-header">
            <span className="step-number">7</span>
            <div style={{ flex: 1 }}>
              <h4 className="step-title">Proses Pengeringan Bin</h4>
              {getStageStatus(7) === "COMPLETED" && <span className="step-badge-status status-completed">Selesai</span>}
              {getStageStatus(7) === "ACTIVE" && <span className="step-badge-status status-active">Aktif</span>}
              {getStageStatus(7) === "LOCKED" && <span className="step-badge-status status-locked">Terkunci</span>}
            </div>
          </div>
          <div className="step-content">
            {getStageStatus(7) === "COMPLETED" && (
              <div className="details-table">
                <div className="detail-field"><span>Waktu Masuk Bin:</span><strong>{formatDateTime(batch.binEntryDate)}</strong></div>
                <div className="detail-field"><span>Waktu Keluar Bin:</span><strong>{formatDateTime(batch.binExitDate)}</strong></div>
                <div className="detail-field"><span>Durasi Proses:</span><strong>{batch.binDurationHours} Jam</strong></div>
                <div className="detail-field"><span>Kadar Air (KA) Akhir:</span><strong>{batch.binMoistureContent}%</strong></div>
              </div>
            )}
            {getStageStatus(7) === "ACTIVE" && (
              <form onSubmit={handleStage7Submit} className="no-print">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Tanggal & Waktu Masuk Bin</label>
                    <input type="datetime-local" className={ui.input} value={binEntryDate} onChange={(e) => setBinEntryDate(e.target.value)} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Tanggal & Waktu Keluar Bin</label>
                    <input type="datetime-local" className={ui.input} value={binExitDate} onChange={(e) => setBinExitDate(e.target.value)} required />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Kadar Air / KA (%)</label>
                    <input type="number" min="0" max="100" step="any" className={ui.input} placeholder="KA akhir pengeringan" value={binMoistureContent} onChange={(e) => setBinMoistureContent(e.target.value !== "" ? Number(e.target.value) : "")} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Estimasi Durasi Pengeringan</label>
                    <div className={ui.input} style={{ backgroundColor: "var(--surface-hover)", display: "flex", alignItems: "center", height: "42px" }}>
                      <strong>{binDurationHoursPreview} Jam</strong>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginLeft: "0.5rem" }}>(Otomatis dihitung)</span>
                    </div>
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting} className={`${ui.btn} ${ui.btnPrimary}`} style={{ marginTop: "1rem" }}>
                  {isSubmitting ? "Menyimpan..." : "Selesaikan Proses Bin"}
                </button>
              </form>
            )}
            {getStageStatus(7) === "LOCKED" && <p className="locked-text text-muted">Menunggu penerimaan pabrik selesai.</p>}
          </div>
        </div>

        {/* TAHAP 8: SHELLING TONGKOL */}
        <div className={`step-card ${getStageStatus(8)}`}>
          <div className="step-header">
            <span className="step-number">8</span>
            <div style={{ flex: 1 }}>
              <h4 className="step-title">Proses Pemipilan (Shelling Tongkol)</h4>
              {getStageStatus(8) === "COMPLETED" && <span className="step-badge-status status-completed">Selesai (Semua Tahap Tuntas)</span>}
              {getStageStatus(8) === "ACTIVE" && <span className="step-badge-status status-active">Aktif</span>}
              {getStageStatus(8) === "LOCKED" && <span className="step-badge-status status-locked">Terkunci</span>}
            </div>
          </div>
          <div className="step-content">
            {getStageStatus(8) === "COMPLETED" && (
              <div className="details-table">
                <div className="detail-field"><span>Waktu Mulai:</span><strong>{formatDateTime(batch.shellingStartDate)}</strong></div>
                <div className="detail-field"><span>Waktu Selesai:</span><strong>{formatDateTime(batch.shellingEndDate)}</strong></div>
                <div className="detail-field"><span>Berat Hasil Pemipilan:</span><strong>{batch.shellingWeight} Kg</strong></div>
                <div className="detail-field"><span>Berat Benih Besar (BB):</span><strong>{batch.seedLargeWeight} Kg</strong></div>
                <div className="detail-field"><span>Berat Benih Kecil (BK):</span><strong>{batch.seedSmallWeight} Kg</strong></div>
                <div className="detail-field"><span>Kemurnian Benih:</span><strong>{batch.shellingPurity}%</strong></div>
                <div className="detail-field" style={{ gridColumn: "span 2" }}>
                  <span>Persentase Recovery (dari Tongkol masuk Bin):</span>
                  <strong style={{ fontSize: "1.25rem", color: "var(--primary)" }}>{batch.shellingRecovery}%</strong>
                </div>
              </div>
            )}
            {getStageStatus(8) === "ACTIVE" && (
              <form onSubmit={handleStage8Submit} className="no-print">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Waktu Mulai Shelling</label>
                    <input type="datetime-local" className={ui.input} value={shellingStartDate} onChange={(e) => handleShellingStartDateChange(e.target.value)} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Waktu Selesai Shelling</label>
                    <input type="datetime-local" className={ui.input} value={shellingEndDate} onChange={(e) => handleShellingEndDateChange(e.target.value)} required />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Berat Hasil Shelling (Kg)</label>
                    <input type="number" min="0" step="any" className={ui.input} placeholder="Berat total pipilan" value={shellingWeight} onChange={(e) => setShellingWeight(e.target.value !== "" ? Number(e.target.value) : "")} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Kemurnian Benih (%)</label>
                    <input type="number" min="0" max="100" step="any" className={ui.input} placeholder="Misal: 99.5" value={shellingPurity} onChange={(e) => setShellingPurity(e.target.value !== "" ? Number(e.target.value) : "")} required />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Berat Benih Besar / BB (Kg)</label>
                    <input type="number" min="0" step="any" className={ui.input} placeholder="Misal: 400" value={seedLargeWeight} onChange={(e) => setSeedLargeWeight(e.target.value !== "" ? Number(e.target.value) : "")} required />
                  </div>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Berat Benih Kecil / BK (Kg)</label>
                    <div className={ui.input} style={{ backgroundColor: "var(--surface-hover)", display: "flex", alignItems: "center", height: "42px" }}>
                      <strong style={{ color: "var(--text-main)" }}>{computedSeedSmallWeightPreview} Kg</strong>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginLeft: "0.5rem" }}>(Otomatis dihitung)</span>
                    </div>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }}>
                  <div className={ui.formGroup}>
                    <label className={ui.label}>Recovery Benih (%)</label>
                    <div className={ui.input} style={{ backgroundColor: "var(--surface-hover)", display: "flex", alignItems: "center", height: "42px" }}>
                      <strong style={{ color: "var(--primary)" }}>{recoveryPreview}%</strong>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginLeft: "0.5rem" }}>(Otomatis dihitung dari Tongkol Bin: {batch.binEntryWeight || 0} Kg)</span>
                    </div>
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting} className={`${ui.btn} ${ui.btnPrimary}`} style={{ marginTop: "1.5rem" }}>
                  {isSubmitting ? "Menyimpan..." : "Selesaikan Seluruh Proses Produksi & Shelling"}
                </button>
              </form>
            )}
            {getStageStatus(8) === "LOCKED" && <p className="locked-text text-muted">Menunggu proses bin selesai.</p>}
          </div>
        </div>
      </div>

      <style>{`
        .timeline-layout {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .step-card {
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          background-color: var(--surface);
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .step-card.ACTIVE {
          border-color: var(--primary);
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.1);
        }

        .step-card.LOCKED {
          opacity: 0.65;
          background-color: var(--surface-hover);
        }

        .step-card.FAILED {
          border-color: var(--danger);
          background-color: rgba(239, 68, 68, 0.02);
        }

        .step-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .step-number {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background-color: var(--border);
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.875rem;
        }

        .ACTIVE .step-number {
          background-color: var(--primary);
          color: var(--text-inverse);
        }

        .COMPLETED .step-number {
          background-color: var(--success);
          color: var(--text-inverse);
        }

        .FAILED .step-number {
          background-color: var(--danger);
          color: var(--text-inverse);
        }

        .step-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--text-main);
          margin: 0;
        }

        .step-badge-status {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.125rem 0.5rem;
          border-radius: var(--radius-sm);
          display: inline-block;
          margin-top: 0.25rem;
        }

        .status-completed {
          background-color: rgba(16, 185, 129, 0.1);
          color: var(--success);
        }

        .status-active {
          background-color: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
        }

        .status-locked {
          background-color: var(--border);
          color: var(--text-muted);
        }

        .status-failed {
          background-color: rgba(239, 68, 68, 0.1);
          color: var(--danger);
        }

        .step-content {
          border-left: 2px solid var(--border);
          padding-left: 1.5rem;
          margin-left: 1rem;
        }

        .LOCKED .step-content {
          border-left-style: dashed;
        }

        .details-table {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .detail-field {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .detail-field span {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .detail-field strong {
          font-size: 0.875rem;
          color: var(--text-main);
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

          .print-header {
            display: block !important;
          }

          body {
            background-color: #ffffff !important;
            color: #000000 !important;
            font-size: 10pt !important;
            padding: 0 !important;
            margin: 0 !important;
          }

          main {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
          }

          div[class*="layout"],
          div[class*="mainContent"],
          div[class*="pageContent"] {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
          }

          .step-card {
            border: 1px solid #cbd5e1 !important;
            box-shadow: none !important;
            background-color: #ffffff !important;
            page-break-inside: avoid !important;
            margin-bottom: 1rem !important;
          }

          .step-card.LOCKED {
            display: none !important; /* Jangan tampilkan tahap terkunci di laporan */
          }

          .step-number {
            border: 1px solid #cbd5e1 !important;
            background-color: #f1f5f9 !important;
            color: #0f172a !important;
          }
        }
      `}</style>
    </div>
  );
}
