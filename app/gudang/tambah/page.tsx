import CreateProductForm from "./CreateProductForm";
import Link from "next/link";

export default function TambahProdukPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <Link 
          href="/gudang" 
          style={{ 
            display: "inline-flex", 
            alignItems: "center", 
            gap: "0.25rem", 
            color: "var(--text-muted)", 
            fontSize: "0.875rem",
            fontWeight: 500,
            transition: "color 0.2s"
          }}
          className="hover-text-main"
        >
          <style>{`
            .hover-text-main:hover {
              color: var(--text-main) !important;
            }
          `}</style>
          ← Kembali ke Inventaris Gudang
        </Link>
      </div>
      <CreateProductForm />
    </div>
  );
}
