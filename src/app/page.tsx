import ProductCard from "@/components/catalog/ProductCard";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { PRODUCT_LIST } from "@/constants/products";

// Tiga langkah di hero: label pendek untuk HP, label panjang untuk >= 768 px (PRD bagian 7)
const STEPS = [
  { short: "Pilih produk", long: "Pilih produk" },
  { short: "Tata foto", long: "Tata foto di studio desain" },
  { short: "Kirim ke WA", long: "Kirim pesanan ke WhatsApp" },
];

// Halaman katalog (DESIGN.md bagian 4)
export default function Home() {
  const products = Object.values(PRODUCT_LIST);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero: latar hijau tua menyambung dengan header */}
        <section className="bg-brand">
          <div className="mx-auto w-full max-w-[1120px] px-4 py-6 md:grid md:grid-cols-2 md:items-center md:gap-12 md:px-8 md:py-16">
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] text-accent">
                STUDIO MOCKUP 3D
              </p>
              <h1 className="mt-2 font-heading text-[30px] leading-tight font-bold text-white md:text-[46px]">
                Rancang gelas <span className="text-accent">Anda sendiri</span>
              </h1>
              <p className="mt-3 text-on-brand-muted md:mt-4 md:text-lg">
                Pilih produk, tata hingga 5 foto, lihat hasilnya dalam 3D, lalu
                kirim pesanan ke WhatsApp admin.
              </p>
              {/* Tombol emas hanya di layar >= 768 px */}
              <a
                href="#produk"
                className="mt-8 hidden min-h-12 items-center rounded-lg bg-accent px-6 font-semibold text-brand md:inline-flex"
              >
                Lihat produk
              </a>
            </div>

            {/* HP: 3 kotak sejajar; >= 768 px: tersusun ke bawah */}
            <ol className="mt-6 grid grid-cols-3 gap-2 md:mt-0 md:grid-cols-1 md:gap-3">
              {STEPS.map((step, index) => (
                <li
                  key={step.long}
                  className="flex flex-col items-center gap-2 rounded-xl bg-brand-raised px-2 py-3 text-center md:flex-row md:gap-4 md:px-4 md:py-4 md:text-left"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-brand md:size-9">
                    {index + 1}
                  </span>
                  <span className="text-[13px] font-semibold text-white md:hidden">
                    {step.short}
                  </span>
                  <span className="hidden font-semibold text-white md:inline">
                    {step.long}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Daftar produk: tujuan tombol "Lihat produk" */}
        <section id="produk" className="scroll-mt-4">
          <div className="mx-auto w-full max-w-[1120px] px-4 py-8 md:px-8 md:py-12">
            <div className="mb-4 flex items-baseline justify-between gap-4 md:mb-6">
              <h2 className="font-heading text-2xl font-semibold">
                Pilih produk
              </h2>
              <p className="text-sm text-muted">{products.length} produk</p>
            </div>

            {/* HP: 2 kolom jarak 12 px; >= 768 px: auto-fill min 240 px jarak 20 px */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] md:gap-5">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  eager={index < 2}
                />
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
