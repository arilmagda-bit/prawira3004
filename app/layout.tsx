import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import layoutStyles from "../components/layout.module.css";

export const metadata: Metadata = {
  title: "AgriSeed - Sistem Manajemen Bibit Jagung",
  description: "Sistem Manajemen Gudang, Penjualan, dan Produksi Bibit & Benih Jagung",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <div className={layoutStyles.layout}>
          <Sidebar />
          <div className={layoutStyles.mainContent}>
            <Header />
            <main className={layoutStyles.pageContent}>{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
