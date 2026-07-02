"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ui from "../../components/ui.module.css";

export default function ReportFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [from, setFrom] = useState(searchParams.get("from") || "");
  const [to, setTo] = useState(searchParams.get("to") || "");

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    router.push(`/laporan?${params.toString()}`);
  };

  const handleReset = () => {
    setFrom("");
    setTo("");
    router.push("/laporan");
  };

  return (
    <div className={`${ui.card} no-print`} style={{ marginBottom: "1.5rem" }}>
      <form onSubmit={handleFilter} style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "flex-end" }}>
        <div className={ui.formGroup} style={{ flex: "1 1 200px" }}>
          <label className={ui.label} htmlFor="fromDate">Mulai Tanggal</label>
          <input
            type="date"
            id="fromDate"
            className={ui.input}
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div className={ui.formGroup} style={{ flex: "1 1 200px" }}>
          <label className={ui.label} htmlFor="toDate">Sampai Tanggal</label>
          <input
            type="date"
            id="toDate"
            className={ui.input}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button type="submit" className={`${ui.btn} ${ui.btnPrimary}`}>
            Filter Laporan
          </button>
          <button type="button" onClick={handleReset} className={`${ui.btn} ${ui.btnSecondary}`}>
            Reset
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className={`${ui.btn} ${ui.btnPrimary}`}
            style={{ backgroundColor: "var(--success)", borderColor: "var(--success)" }}
          >
            🖨️ Cetak Laporan (PDF)
          </button>
        </div>
      </form>
    </div>
  );
}
