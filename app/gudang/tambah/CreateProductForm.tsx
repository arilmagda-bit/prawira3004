"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createProduct } from "./actions";
import ui from "../../../components/ui.module.css";

export default function CreateProductForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Form Fields
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("Benih");
  const [unit, setUnit] = useState("Kg");
  const [costPrice, setCostPrice] = useState<number | "">("");
  const [price, setPrice] = useState<number | "">("");
  const [stock, setStock] = useState<number>(0);
  const [description, setDescription] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    if (!name.trim()) {
      setError("Nama produk tidak boleh kosong.");
      setIsSubmitting(false);
      return;
    }
    if (!category.trim()) {
      setError("Kategori produk tidak boleh kosong.");
      setIsSubmitting(false);
      return;
    }
    if (!unit.trim()) {
      setError("Satuan produk tidak boleh kosong.");
      setIsSubmitting(false);
      return;
    }
    if (costPrice === "" || costPrice < 0) {
      setError("Harga dasar produk harus bernilai 0 atau lebih.");
      setIsSubmitting(false);
      return;
    }
    if (price === "" || price < 0) {
      setError("Harga jual produk harus bernilai 0 atau lebih.");
      setIsSubmitting(false);
      return;
    }
    if (stock < 0) {
      setError("Stok awal tidak boleh bernilai negatif.");
      setIsSubmitting(false);
      return;
    }

    const payload = {
      name: name.trim(),
      category: category.trim(),
      sku: sku.trim() || undefined,
      unit: unit.trim(),
      costPrice: Number(costPrice),
      price: Number(price),
      stock: Number(stock),
      description: description.trim() || undefined,
    };

    const result = await createProduct(payload);
    if (result.success) {
      router.push("/gudang");
    } else {
      setError(result.error || "Gagal membuat produk.");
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
        {/* Kolom Kiri: Informasi Utama Produk */}
        <div className={ui.card}>
          <h3 className="section-title">Informasi Produk</h3>

          <div className={ui.formGroup}>
            <label className={ui.label} htmlFor="nameInput">Nama Produk</label>
            <input
              type="text"
              id="nameInput"
              className={ui.input}
              placeholder="Misal: Benih Jagung Super Bisi 18..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="skuInput">SKU (Stock Keeping Unit)</label>
              <input
                type="text"
                id="skuInput"
                className={ui.input}
                placeholder="Misal: BISI18-001 (opsional)"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
              />
            </div>

            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="categoryInput">Kategori</label>
              <input
                type="text"
                id="categoryInput"
                className={ui.input}
                placeholder="Pilih atau masukkan kategori..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                list="categoriesList"
                required
              />
              <datalist id="categoriesList">
                <option value="Benih" />
                <option value="Bibit" />
                <option value="Bahan Mentah" />
              </datalist>
              <div className="suggestions">
                <span className="suggestion-badge" onClick={() => setCategory("Benih")}>Benih</span>
                <span className="suggestion-badge" onClick={() => setCategory("Bibit")}>Bibit</span>
                <span className="suggestion-badge" onClick={() => setCategory("Bahan Mentah")}>Bahan Mentah</span>
              </div>
            </div>
          </div>

          <div className="form-row" style={{ marginTop: "1rem" }}>
            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="costPriceInput">Harga Dasar / HPP (Rp)</label>
              <input
                type="number"
                id="costPriceInput"
                className={ui.input}
                placeholder="Misal: 50000"
                value={costPrice}
                min="0"
                onChange={(e) => setCostPrice(e.target.value !== "" ? Number(e.target.value) : "")}
                required
              />
            </div>

            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="priceInput">Harga Jual (Rp)</label>
              <input
                type="number"
                id="priceInput"
                className={ui.input}
                placeholder="Misal: 75000"
                value={price}
                min="0"
                onChange={(e) => setPrice(e.target.value !== "" ? Number(e.target.value) : "")}
                required
              />
            </div>
          </div>

          <div className="form-row" style={{ marginTop: "1rem" }}>
            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="unitInput">Satuan</label>
              <input
                type="text"
                id="unitInput"
                className={ui.input}
                placeholder="Misal: Kg, Pack, Sak..."
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                list="unitsList"
                required
              />
              <datalist id="unitsList">
                <option value="Kg" />
                <option value="Pack" />
                <option value="Sak" />
                <option value="Pcs" />
              </datalist>
              <div className="suggestions">
                <span className="suggestion-badge" onClick={() => setUnit("Kg")}>Kg</span>
                <span className="suggestion-badge" onClick={() => setUnit("Pack")}>Pack</span>
                <span className="suggestion-badge" onClick={() => setUnit("Sak")}>Sak</span>
              </div>
            </div>

            <div className={ui.formGroup}>
              <label className={ui.label}>Margin Keuntungan</label>
              {(() => {
                const marginPercent =
                  costPrice && price && Number(costPrice) > 0
                    ? (((Number(price) - Number(costPrice)) / Number(costPrice)) * 100).toFixed(1)
                    : "0.0";
                const profitNominal = (Number(price) || 0) - (Number(costPrice) || 0);
                return (
                  <div className={ui.input} style={{ backgroundColor: "var(--surface-hover)", display: "flex", justifyContent: "space-between", alignItems: "center", height: "42px" }}>
                    <span style={{ fontWeight: 600, color: profitNominal >= 0 ? "var(--success)" : "var(--danger)" }}>
                      {marginPercent}%
                    </span>
                    <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
                      Rp {profitNominal.toLocaleString("id-ID")}
                    </span>
                  </div>
                );
              })()}
            </div>
          </div>

          <div className={ui.formGroup} style={{ marginTop: "1rem" }}>
            <label className={ui.label} htmlFor="descriptionInput">Deskripsi Produk</label>
            <textarea
              id="descriptionInput"
              className={ui.input}
              placeholder="Tambahkan deskripsi produk di sini..."
              style={{ minHeight: "100px", resize: "vertical" }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        {/* Kolom Kanan: Stok Awal & Konfirmasi */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Card: Stok Awal */}
          <div className={ui.card}>
            <h3 className="section-title">Stok Awal</h3>

            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="stockInput">Stok Awal</label>
              <input
                type="number"
                id="stockInput"
                className={ui.input}
                placeholder="0"
                value={stock}
                min="0"
                onChange={(e) => setStock(Number(e.target.value))}
                required
              />
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                * Jika stok awal &gt; 0, sistem akan otomatis mencatat riwayat masuk pertamanya.
              </p>
            </div>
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
                {isSubmitting ? "Menyimpan..." : "Simpan Produk"}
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
