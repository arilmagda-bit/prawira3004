"use client";

import React from "react";
import ui from "./ui.module.css";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className={`${ui.btn} ${ui.btnPrimary} no-print`}
      style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center" }}
    >
      🖨️ Cetak & Simpan PDF
    </button>
  );
}
