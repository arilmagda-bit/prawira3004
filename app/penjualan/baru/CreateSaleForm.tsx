"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSale } from "./actions";
import ui from "../../../components/ui.module.css";

interface Product {
  id: string;
  name: string;
  category: string;
  sku: string | null;
  unit: string;
  stock: number;
  price: number;
}

interface Customer {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
}

interface CreateSaleFormProps {
  products: Product[];
  customers: Customer[];
}

interface SaleItemState {
  productId: string;
  quantity: number;
  price: number;
  unit: string;
  maxStock: number;
}

export default function CreateSaleForm({ products, customers }: CreateSaleFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Form Fields
  const [customerType, setCustomerType] = useState<"registered" | "new">("registered");
  const [customerId, setCustomerId] = useState(customers[0]?.id || "");
  const [customerName, setCustomerName] = useState("");
  const [saleDate, setSaleDate] = useState(new Date().toISOString().split("T")[0]);
  const [status, setStatus] = useState("COMPLETED");
  const [ppnRate, setPpnRate] = useState<number>(11); // Default PPN 11%
  const [pphRate, setPphRate] = useState<number>(0);   // Default PPh 0%

  const [items, setItems] = useState<SaleItemState[]>([
    { productId: "", quantity: 1, price: 0, unit: "", maxStock: 0 },
  ]);

  // Handle items modification
  const handleAddItem = () => {
    setItems([...items, { productId: "", quantity: 1, price: 0, unit: "", maxStock: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length === 1) return;
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
  };

  const handleItemChange = (index: number, field: keyof SaleItemState, value: any) => {
    const updated = [...items];
    if (field === "productId") {
      const prodId = value as string;
      const product = products.find((p) => p.id === prodId);
      updated[index] = {
        productId: prodId,
        quantity: updated[index].quantity,
        price: product ? product.price : 0,
        unit: product ? product.unit : "",
        maxStock: product ? product.stock : 0,
      };
    } else {
      updated[index] = {
        ...updated[index],
        [field]: value,
      };
    }
    setItems(updated);
  };

  // Kalkulasi Keuangan Dinamis
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const ppnAmount = subtotal * (ppnRate / 100);
  const pphAmount = subtotal * (pphRate / 100);
  const totalAmount = subtotal + ppnAmount - pphAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    // Validasi Client Side
    if (items.some((item) => !item.productId)) {
      setError("Silakan pilih produk untuk setiap item transaksi.");
      setIsSubmitting(false);
      return;
    }

    if (customerType === "new" && !customerName.trim()) {
      setError("Silakan isi nama pelanggan baru.");
      setIsSubmitting(false);
      return;
    }

    if (status === "COMPLETED") {
      for (const item of items) {
        if (item.quantity > item.maxStock) {
          const prodName = products.find((p) => p.id === item.productId)?.name || "Produk";
          setError(
            `Stok untuk "${prodName}" tidak mencukupi. Tersedia: ${item.maxStock} ${item.unit}, Diminta: ${item.quantity} ${item.unit}.`
          );
          setIsSubmitting(false);
          return;
        }
      }
    }

    const payload = {
      customerId: customerType === "registered" ? customerId : undefined,
      customerName: customerType === "new" ? customerName : undefined,
      saleDate,
      status,
      subtotal,
      ppnRate,
      ppnAmount,
      pphRate,
      pphAmount,
      totalAmount,
      items: items.map((item) => ({
        productId: item.productId,
        quantity: Number(item.quantity),
        price: Number(item.price),
      })),
    };

    const result = await createSale(payload);
    if (result.success) {
      router.push("/penjualan");
    } else {
      setError(result.error || "Gagal menyimpan transaksi penjualan.");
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
            grid-template-columns: 350px 1fr;
          }
        }
        .section-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-main);
          margin-bottom: 1rem;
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
        .radio-group {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .radio-label {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-muted);
          cursor: pointer;
        }
        .radio-label-active {
          color: var(--text-main);
        }
        .item-action-btn {
          color: var(--danger);
          font-size: 1.25rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 2rem;
          height: 2rem;
          border-radius: var(--radius-sm);
          transition: background-color 0.2s;
        }
        .item-action-btn:hover {
          background-color: rgba(239, 68, 68, 0.1);
        }
        .total-summary {
          margin-top: 1.5rem;
          padding: 1.5rem;
          background-color: var(--surface-hover);
          border-radius: var(--radius-md);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .total-label {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-muted);
        }
        .total-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--primary);
        }
      `}</style>

      {error && <div className="alert-error">{error}</div>}

      <div className="form-layout">
        {/* Kolom Kiri: Pelanggan dan Setelan Transaksi */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Card: Pelanggan */}
          <div className={ui.card}>
            <h3 className="section-title">Informasi Pelanggan</h3>

            <div className="radio-group">
              <label className={`radio-label ${customerType === "registered" ? "radio-label-active" : ""}`}>
                <input
                  type="radio"
                  name="customerType"
                  checked={customerType === "registered"}
                  onChange={() => setCustomerType("registered")}
                  style={{ accentColor: "var(--primary)" }}
                />
                Pelanggan Terdaftar
              </label>
              <label className={`radio-label ${customerType === "new" ? "radio-label-active" : ""}`}>
                <input
                  type="radio"
                  name="customerType"
                  checked={customerType === "new"}
                  onChange={() => setCustomerType("new")}
                  style={{ accentColor: "var(--primary)" }}
                />
                Pelanggan Baru
              </label>
            </div>

            {customerType === "registered" ? (
              <div className={ui.formGroup}>
                <label className={ui.label} htmlFor="customerSelect">Pilih Pelanggan</label>
                <select
                  id="customerSelect"
                  className={ui.input}
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                >
                  <option value="">-- Pelanggan Umum --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.phone ? `(${c.phone})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className={ui.formGroup}>
                <label className={ui.label} htmlFor="customerNameInput">Nama Pelanggan Baru</label>
                <input
                  type="text"
                  id="customerNameInput"
                  className={ui.input}
                  placeholder="Masukkan nama pelanggan..."
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>
            )}
          </div>

          {/* Card: Setelan Transaksi */}
          <div className={ui.card}>
            <h3 className="section-title">Detail Transaksi</h3>

            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="saleDateInput">Tanggal Penjualan</label>
              <input
                type="date"
                id="saleDateInput"
                className={ui.input}
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                required
              />
            </div>

            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="statusInput">Status Penjualan</label>
              <select
                id="statusInput"
                className={ui.input}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="COMPLETED">Selesai (COMPLETED)</option>
                <option value="PENDING">Tertunda (PENDING)</option>
              </select>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                * Status &quot;Selesai&quot; akan langsung memotong stok produk di gudang.
              </p>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Daftar Item Penjualan */}
        <div className={ui.card}>
          <div className={ui.cardHeader}>
            <h3 className="section-title" style={{ margin: 0, border: 0 }}>Daftar Produk</h3>
            <button
              type="button"
              onClick={handleAddItem}
              className={`${ui.btn} ${ui.btnSecondary}`}
              style={{ padding: "0.375rem 0.75rem", height: "auto" }}
            >
              + Tambah Item
            </button>
          </div>

          <div className={ui.tableContainer}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th style={{ width: "40%" }}>Produk</th>
                  <th style={{ width: "20%" }}>Harga Satuan</th>
                  <th style={{ width: "15%" }}>Kuantitas</th>
                  <th style={{ width: "20%" }}>Subtotal</th>
                  <th style={{ width: "5%", textAlign: "center" }}>Hapus</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index} className="item-row">
                    <td>
                      <select
                        className={ui.input}
                        style={{ width: "100%", padding: "0.5rem" }}
                        value={item.productId}
                        onChange={(e) => handleItemChange(index, "productId", e.target.value)}
                        required
                      >
                        <option value="">-- Pilih Produk --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} [{p.sku || "N/A"}] (Stok: {p.stock} {p.unit})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>Rp</span>
                        <input
                          type="number"
                          className={ui.input}
                          style={{ width: "100%", padding: "0.5rem" }}
                          value={item.price || ""}
                          min="0"
                          onChange={(e) => handleItemChange(index, "price", Number(e.target.value))}
                          required
                        />
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        <input
                          type="number"
                          className={ui.input}
                          style={{ width: "100%", padding: "0.5rem" }}
                          value={item.quantity || ""}
                          min="1"
                          onChange={(e) => handleItemChange(index, "quantity", Number(e.target.value))}
                          required
                        />
                        <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
                          {item.unit || "-"}
                        </span>
                      </div>
                      {status === "COMPLETED" && item.productId && item.quantity > item.maxStock && (
                        <div style={{ color: "var(--danger)", fontSize: "0.75rem", marginTop: "0.25rem" }}>
                          Melebihi stok ({item.maxStock})
                        </div>
                      )}
                    </td>
                    <td style={{ fontWeight: 600, color: "var(--text-main)" }}>
                      Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        disabled={items.length === 1}
                        className="item-action-btn"
                        style={{ opacity: items.length === 1 ? 0.3 : 1, cursor: items.length === 1 ? "not-allowed" : "pointer" }}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1.5rem", borderTop: "1px solid var(--border)", paddingTop: "1.5rem" }}>
            <div className={ui.formGroup}>
              <label className={ui.label} htmlFor="ppnRateInput">PPN Penjualan (%)</label>
              <input
                type="number"
                id="ppnRateInput"
                className={ui.input}
                value={ppnRate}
                min="0"
                step="any"
                onChange={(e) => setPpnRate(e.target.value !== "" ? Number(e.target.value) : 0)}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "1rem", backgroundColor: "var(--surface-hover)", padding: "1rem", borderRadius: "var(--radius-md)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", color: "var(--text-muted)" }}>
              <span>Subtotal Belanja</span>
              <span>Rp {subtotal.toLocaleString("id-ID")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", color: "var(--text-muted)" }}>
              <span>PPN ({ppnRate}%)</span>
              <span style={{ color: "var(--success)", fontWeight: 500 }}>+ Rp {ppnAmount.toLocaleString("id-ID")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.125rem", fontWeight: "700", borderTop: "2px dashed var(--border)", paddingTop: "0.75rem", marginTop: "0.5rem", color: "var(--text-main)" }}>
              <span>Total Pembayaran</span>
              <span style={{ color: "var(--primary)", fontSize: "1.375rem" }}>Rp {totalAmount.toLocaleString("id-ID")}</span>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: "1.5rem" }}>
            <Link
              href="/penjualan"
              className={`${ui.btn} ${ui.btnSecondary}`}
              style={{ pointerEvents: isSubmitting ? "none" : "auto", opacity: isSubmitting ? 0.5 : 1 }}
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`${ui.btn} ${ui.btnPrimary}`}
              style={{ minWidth: "120px" }}
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Transaksi"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
