"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createProductionBatch } from "./actions";
import ui from "../../../components/ui.module.css";

interface CreateBatchFormProps {
  suggestedBatchNumber: string;
}

export default function CreateBatchForm({ suggestedBatchNumber }: CreateBatchFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Form Fields
  const [batchNumber, setBatchNumber] = useState(suggestedBatchNumber);
  const [variety, setVariety] = useState("");
  const [farmerName, setFarmerName] = useState("");
  const [landLocation, setLandLocation] = useState("");
  const [landArea, setLandArea] = useState<number | "">("");
  const [irrigationSystem, setIrrigationSystem] = useState("Tetes (Drip)");
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    // Validasi dasar
    if (!batchNumber.trim()) {
      setError("Nomor batch tidak boleh kosong.");
      setIsSubmitting(false);
      return;
    }
    if (!variety.trim()) {
      setError("Varietas jagung tidak boleh kosong.");
      setIsSubmitting(false);
      return;
    }
    if (!farmerName.trim()) {
      setError("Nama petani tidak boleh kosong.");
      setIsSubmitting(false);
      return;
    }
    if (!landLocation.trim()) {
      setError("Lokasi/alamat lahan tidak boleh kosong.");
      setIsSubmitting(false);
      return;
    }
    if (landArea === "" || Number(landArea) <= 0) {
      setError("Luasan lahan harus bernilai positif.");
      setIsSubmitting(false);
      return;
    }
    if (!irrigationSystem.trim()) {
      setError("Sistem irigasi tidak boleh kosong.");
      setIsSubmitting(false);
      return;
    }

    const payload = {
      batchNumber: batchNumber.trim(),
      variety: variety.trim(),
      farmerName: farmerName.trim(),
      landLocation: landLocation.trim(),
      landArea: Number(landArea),
      irrigationSystem: irrigationSystem.trim(),
      notes: notes.trim() || undefined,
    };

    const result = await createProductionBatch(payload);
    if (result.success) {
      router.push("/produksi");
    } else {
      setError(result.error || "Gagal mencatat batch produksi.");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="animate-fade-in">
      <style>{`
        .form-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.5rem;
          align-items: start;
        }
        @media (min-width: 1024px) {
          .form-layout {
            grid-template-columns: 2fr 1fr;
          }
        }
        .section-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-main);
          margin-bottom: 1.25rem;
          border-bottom: 1px solid var(--border);
          padding-bottom: 0.5rem;
        }
        .alert-error {
          background-color: rgba(239, 68, 68, 0.1);
          border: 1px solid var(--danger);
          color: var(--danger);
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          margin-bottom: 1.5rem;
          font-size: 0.875rem;
          font-weight: 500;
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
        }
        @media (min-width: 768px) {
          .form-row {
            grid-template-columns: 1fr 1fr;
          }
        }
        .suggestions {
          display: flex;
          gap: 0.5rem;
          margin-top: 0.25rem;
          flex-wrap: wrap;
        }
        .suggestion-badge {
          background-color: var(--surface-hover);
          border: 1px solid var(--border);
          padding: 0.25rem 0.5rem;
          font-size: 0.75rem;
          border-radius: var(--radius-sm);
          cursor: pointer;
          color: var(--text-muted);
          transition: all 0.2s;
        }
        .suggestion-badge:hover {
          background-color: var(--border);
          color: var(--text-main);
        }
      `}</style>

      {error && <div className="alert-error">{error}</div>}

      <div className="form-layout">
        {/* Kolom Kiri: Detail Survey Lahan */}
        <div className={ui.card}>
          <h3 className="section-title">Tahap 1: Survey Lahan</h3>

          <div className="form-row">
            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="batchNumberInput">Nomor Batch</label>
              <input
                type="text"
                id="batchNumberInput"
                className={ui.input}
                placeholder="Misal: PRD-2026-003"
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
                required
              />
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                * Harus bersifat unik di dalam sistem.
              </p>
            </div>

            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="varietyInput">Varietas Jagung</label>
              <input
                type="text"
                id="varietyInput"
                className={ui.input}
                placeholder="Masukkan varietas jagung..."
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                list="varietiesList"
                required
              />
              <datalist id="varietiesList">
                <option value="Bisi 2" />
                <option value="Pioneer 35" />
                <option value="NK 212" />
              </datalist>
              <div className="suggestions">
                <span className="suggestion-badge" onClick={() => setVariety("Bisi 2")}>Bisi 2</span>
                <span className="suggestion-badge" onClick={() => setVariety("Pioneer 35")}>Pioneer 35</span>
                <span className="suggestion-badge" onClick={() => setVariety("NK 212")}>NK 212</span>
              </div>
            </div>
          </div>

          <div className="form-row" style={{ marginTop: "1rem" }}>
            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="farmerNameInput">Nama Petani</label>
              <input
                type="text"
                id="farmerNameInput"
                className={ui.input}
                placeholder="Nama petani penanggung jawab..."
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                required
              />
            </div>

            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="landAreaInput">Luasan Lahan (Hektar / Ha)</label>
              <input
                type="number"
                id="landAreaInput"
                className={ui.input}
                placeholder="Misal: 1.5"
                value={landArea}
                min="0.01"
                step="any"
                onChange={(e) => setLandArea(e.target.value !== "" ? Number(e.target.value) : "")}
                required
              />
            </div>
          </div>

          <div className={ui.formGroup} style={{ marginTop: "1rem" }}>
            <label className={ui.label} htmlFor="landLocationInput">Lokasi / Alamat Lahan</label>
            <input
              type="text"
              id="landLocationInput"
              className={ui.input}
              placeholder="Alamat lengkap lahan pertanian..."
              value={landLocation}
              onChange={(e) => setLandLocation(e.target.value)}
              required
            />
          </div>

          <div className="form-row" style={{ marginTop: "1rem" }}>
            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="irrigationInput">Sistem Irigasi</label>
              <input
                type="text"
                id="irrigationInput"
                className={ui.input}
                placeholder="Misal: Tetes (Drip), Pompa Air, Hujan..."
                value={irrigationSystem}
                onChange={(e) => setIrrigationSystem(e.target.value)}
                list="irrigationList"
                required
              />
              <datalist id="irrigationList">
                <option value="Tetes (Drip Irrigation)" />
                <option value="Pompa Sumur Bor" />
                <option value="Tadah Hujan" />
                <option value="Sistem Aliran Parit" />
              </datalist>
            </div>

            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="notesInput">Catatan Tambahan</label>
              <input
                type="text"
                id="notesInput"
                className={ui.input}
                placeholder="Keterangan opsional..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Aksi */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div className={ui.card}>
            <h3 className="section-title">Simpan Survey</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`${ui.btn} ${ui.btnPrimary}`}
                style={{ width: "100%" }}
              >
                {isSubmitting ? "Menyimpan..." : "Simpan & Buat Batch"}
              </button>
              <Link
                href="/produksi"
                className={`${ui.btn} ${ui.btnSecondary}`}
                style={{ width: "100%", pointerEvents: isSubmitting ? "none" : "auto", opacity: isSubmitting ? 0.5 : 1 }}
              >
                Batal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
