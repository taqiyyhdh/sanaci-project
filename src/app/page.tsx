import ProductCard from "@/components/catalog/ProductCard";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { PRODUCT_LIST } from "@/constants/products";

// Halaman katalog (PRD bagian 7: Beranda). Hero dan kartu baru menyusul di Langkah 15.
export default function Home() {
  const products = Object.values(PRODUCT_LIST);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <h1 className="font-heading text-2xl md:text-3xl">
          Desain Tumbler dan Mug Anda Sendiri
        </h1>
        <p className="mt-2 text-muted">
          Pilih gelas, unggah hingga 5 foto, lihat hasilnya dalam 3D, lalu kirim
          pesanan lewat WhatsApp.
        </p>

        {/* 1 kolom di HP, 2 kolom mulai 768 px */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
