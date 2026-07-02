"use client";
import { usePathname } from "next/navigation";
import styles from "./layout.module.css";

const routeNames: Record<string, string> = {
  "/": "Dashboard",
  "/gudang": "Manajemen Gudang",
  "/gudang/masuk": "Pencatatan Barang Masuk",
  "/gudang/keluar": "Pencatatan Barang Keluar",
  "/gudang/tambah": "Tambah Produk Baru",
  "/penjualan": "Manajemen Penjualan",
  "/penjualan/baru": "Buat Penjualan Baru",
  "/produksi": "Pelacakan Produksi",
  "/produksi/baru": "Catat Produksi Baru",
  "/laporan": "Laporan Keuangan",
};

export default function Header() {
  const pathname = usePathname();
  let title = routeNames[pathname];

  if (!title) {
    if (pathname.startsWith("/gudang/")) {
      title = "Detail Produk";
    } else if (pathname.startsWith("/penjualan/")) {
      title = "Detail Penjualan";
    } else if (pathname.startsWith("/produksi/")) {
      title = "Detail Batch Produksi";
    } else {
      title = "Sistem Manajemen";
    }
  }

  return (
    <header className={styles.header}>
      <h1 className={styles.headerTitle}>{title}</h1>
      <div className={styles.headerActions}>
        <div className={styles.userProfile}>
          <div className={styles.avatar}>AD</div>
          <span style={{ fontWeight: 500, color: "var(--text-main)" }}>Admin Gudang</span>
        </div>
      </div>
    </header>
  );
}
