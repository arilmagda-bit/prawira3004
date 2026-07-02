"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./layout.module.css";

const navItems = [
  { name: "Dashboard", href: "/", icon: "📊" },
  { name: "Gudang (Stok)", href: "/gudang", icon: "📦" },
  { name: "Penjualan", href: "/penjualan", icon: "🛒" },
  { name: "Produksi", href: "/produksi", icon: "🌱" },
  { name: "Laporan Keuangan", href: "/laporan", icon: "💰" },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <Link href="/" className={styles.logo}>🌽 AgriSeed</Link>
      </div>
      <nav className={styles.nav}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}>
              <span>{item.icon}</span>{item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
