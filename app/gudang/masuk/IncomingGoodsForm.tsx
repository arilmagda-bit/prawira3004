"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { recordIncomingGoods } from "./actions";
import ui from "../../../components/ui.module.css";

interface Product {
  id: string;
  name: string;
  sku: string | null;
  stock: number;
  unit: string;
}

interface IncomingGoodsFormProps {
  products: Product[];
}

export default function IncomingGoodsForm({ products }: IncomingGoodsFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Form Fields
  const [productId, setProductId] = useState(products[0]?.id || "");
  const [quantity, setQuantity] = useState<number | "">("");
  const [reason, setReason] = useState("Pembelian");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    if (!productId) {
      setError("Silakan pilih produk terlebih dahulu.");
      setIsSubmitting(false);
      return;
    }
    if (quantity === "" || quantity <= 0) {
      setError("Jumlah barang masuk harus lebih besar dari 0.");
      setIsSubmitting(false);
      return;
    }
    if (!reason.trim()) {
      setError("Alasan barang masuk tidak boleh kosong.");
      setIsSubmitting(false);
      return;
    }

    const payload = {
      productId,
      quantity: Number(quantity),
      reason: reason.trim(),
      date,
    };

    const result = await recordIncomingGoods(payload);
    if (result.success) {
      router.push("/gudang");
    } else {
      setError(result.error || "Gagal mencatat barang masuk.");
      setIsSubmitting(false);
    }
  };

  const selectedProduct = products.find((p) => p.id === productId);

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
        .info-box {
          background-color: var(--surface-hover);
          border: 1px solid var(--border);
          padding: 1rem;
          border-radius: var(--radius-md);
          margin-top: 1rem;
          display: flex;
          justify-content: space-between;
          font-size: 0.875rem;
        }
        .info-label {
          color: var(--text-muted);
        }
        .info-value {
          font-weight: 600;
          color: var(--text-main);
        }
      `}</style>

      {error && <div className="alert-error">{error}</div>}

      <div className="form-layout">
        {/* Kolom Kiri: Detil Barang Masuk */}
        <div className={ui.card}>
          <h3 className="section-title">Pencatatan Barang Masuk</h3>

          <div className={ui.formGroup}>
            <label className={ui.label} htmlFor="productSelect">Pilih Produk</label>
            <select
              id="productSelect"
              className={ui.input}
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              required
            >
              <option value="">-- Pilih Produk Gudang --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.sku ? `[${p.sku}]` : ""} (Stok Saat Ini: {p.stock} {p.unit})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }}>
            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="quantityInput">Jumlah Masuk</label>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <input
                  type="number"
                  id="quantityInput"
                  className={ui.input}
                  style={{ width: "100%" }}
                  placeholder="Misal: 10"
                  value={quantity}
                  min="1"
                  onChange={(e) => setQuantity(e.target.value !== "" ? Number(e.target.value) : "")}
                  required
                />
                <span style={{ fontSize: "0.875rem", color: "var(--text-muted)", minWidth: "30px" }}>
                  {selectedProduct?.unit || "-"}
                </span>
              </div>
            </div>

            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="dateInput">Tanggal Penerimaan</label>
              <input
                type="date"
                id="dateInput"
                className={ui.input}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className={ui.formGroup} style={{ marginTop: "1rem" }}>
            <label className={ui.label} htmlFor="reasonInput">Alasan Barang Masuk</label>
            <input
              type="text"
              id="reasonInput"
              className={ui.input}
              placeholder="Alasan penerimaan..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              list="reasonsList"
              required
            />
            <datalist id="reasonsList">
              <option value="Pembelian" />
              <option value="Hasil Produksi" />
              <option value="Retur" />
              <option value="Koreksi Stok" />
            </datalist>
            <div className="suggestions">
              <span className="suggestion-badge" onClick={() => setReason("Pembelian")}>Pembelian</span>
              <span className="suggestion-badge" onClick={() => setReason("Hasil Produksi")}>Hasil Produksi</span>
              <span className="suggestion-badge" onClick={() => setReason("Retur")}>Retur</span>
              <span className="suggestion-badge" onClick={() => setReason("Koreksi Stok")}>Koreksi Stok</span>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Info Stok Real-time & Aksi */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Card: Pratinjau Stok */}
          <div className={ui.card}>
            <h3 className="section-title">Pratinjau Perubahan</h3>

            {selectedProduct ? (
              <div>
                <div className="info-box">
                  <span className="info-label">Stok Lama</span>
                  <span className="info-value">{selectedProduct.stock} {selectedProduct.unit}</span>
                </div>
                <div className="info-box" style={{ marginTop: "0.5rem" }}>
                  <span className="info-label">Stok Tambahan</span>
                  <span className="info-value" style={{ color: "var(--success)" }}>
                    + {quantity || 0} {selectedProduct.unit}
                  </span>
                </div>
                <div className="info-box" style={{ marginTop: "0.5rem", borderTop: "2px dashed var(--border)" }}>
                  <span className="info-label">Estimasi Stok Baru</span>
                  <span className="info-value" style={{ color: "var(--primary)" }}>
                    {selectedProduct.stock + (Number(quantity) || 0)} {selectedProduct.unit}
                  </span>
                </div>
              </div>
            ) : (
              <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Pilih produk terlebih dahulu.</p>
            )}
          </div>

          {/* Card: Actions */}
          <div className={ui.card}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`${ui.btn} ${ui.btnPrimary}`}
                style={{ width: "100%" }}
              >
                {isSubmitting ? "Menyimpan..." : "Simpan Barang Masuk"}
              </button>
              <Link
                href="/gudang"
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
