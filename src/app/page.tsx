import { HeroIllustration, HeroSymbol } from "@/components/catalog/HeroArt";
import ProductCard from "@/components/catalog/ProductCard";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { PRODUCT_LIST } from "@/constants/products";

// Tiga langkah di hero: label pendek untuk HP, label panjang untuk >= 768 px (PRD bagian 7)
const STEPS = [
  { short: "Pilih produk", long: "Pilih produk" },
  { short: "Tata foto", long: "Tata foto" },
  { short: "Kirim ke WA", long: "Kirim ke WhatsApp" },
];

// Halaman katalog (DESIGN.md bagian 4)
export default function Home() {
  const products = Object.values(PRODUCT_LIST);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero: latar hijau tua menyambung dengan header (DESIGN.md bagian 4) */}
        <section className="relative overflow-hidden bg-brand">
          {/* Simbol logo samar di latar: desktop besar keluar dari tepi kanan,
              HP di pojok kanan atas. Dua salinan, disembunyikan bergantian.
              Diposisikan terhadap kolom isi selebar 1120 px (bukan tepi layar),
              supaya letaknya terhadap teks dan ilustrasi tetap sama walau
              layar dilebarkan atau di-zoom out. Bagian yang keluar dipotong
              oleh overflow-hidden di section. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="relative mx-auto h-full w-full max-w-[1120px]">
              {/* right -232 px = posisi acuan di layar 1280 px (-160 px dari
                  tepi layar, ditambah jarak ±72 px tepi kolom ke tepi layar) */}
              <HeroSymbol className="absolute top-1/2 right-[-232px] hidden w-[620px] -translate-y-1/2 text-accent opacity-[0.13] md:block" />
              <HeroSymbol className="absolute -top-8 right-[-110px] w-[380px] text-accent opacity-[0.12] md:hidden" />
            </div>
          </div>

          {/* HP: satu kolom rata tengah, ilustrasi di atas; >= 768 px: dua kolom */}
          <div className="relative mx-auto flex w-full max-w-[1120px] flex-col items-center px-4 pt-6 pb-8 text-center md:grid md:grid-cols-2 md:items-center md:gap-12 md:px-8 md:py-16 md:text-left">
            <div className="flex flex-col items-center md:items-start">
              <p className="text-xs font-semibold tracking-[0.12em] text-accent">
                STUDIO MOCKUP 3D
              </p>
              <h1 className="mt-2">
                {/* Judul baru (Langkah 36); semula "Rancang gelas" + "Anda sendiri" */}
                <span className="block font-heading text-2xl leading-tight font-bold text-white md:text-[44px]">
                  Custom gelas impian Anda bareng
                </span>{" "}
                {/* Font script untuk nama toko, sama dengan header */}
                <span className="block font-script text-[48px] leading-[1.05] font-normal text-accent md:text-[96px]">
                  Sanaci Project
                </span>
              </h1>
              <p className="mt-3 text-sm text-on-brand-muted md:mt-4 md:text-lg">
                Pilih produk, tata foto dan teks, lihat hasilnya dalam 3D, lalu
                kirim pesanan ke WhatsApp admin.
              </p>
              {/* Tombol emas hanya di layar >= 768 px */}
              <a
                href="#produk"
                className="mt-8 hidden min-h-12 items-center rounded-lg bg-accent px-6 font-semibold text-brand md:inline-flex"
              >
                Lihat produk
              </a>

              {/* Langkah minimalis: 01 Pilih produk — 02 Tata foto — 03 Kirim ke WhatsApp.
                  HP: angka di atas label. */}
              <ol className="mt-6 flex items-start justify-center gap-2 md:mt-10 md:items-center md:justify-start md:gap-4">
                {STEPS.map((step, index) => (
                  <li
                    key={step.long}
                    className="flex items-center gap-2 md:gap-4"
                  >
                    {index > 0 && (
                      <span
                        aria-hidden="true"
                        className="h-px w-7 self-end mb-2.5 bg-accent opacity-60 md:mb-0 md:self-auto"
                      />
                    )}
                    <span className="flex flex-col items-center gap-1 md:flex-row md:gap-2">
                      <span className="font-heading text-[13px] font-semibold text-accent">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm text-on-brand-muted md:hidden">
                        {step.short}
                      </span>
                      <span className="hidden text-sm text-on-brand-muted md:inline">
                        {step.long}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Ilustrasi: HP di atas eyebrow (order-first), desktop kolom kanan */}
            <div className="order-first mb-4 w-[250px] md:order-none md:mb-0 md:w-[420px] md:justify-self-end">
              <HeroIllustration className="h-auto w-full" />
            </div>
          </div>
        </section>

        {/* Daftar produk: tujuan tombol "Lihat produk" */}
        <section id="produk" className="scroll-mt-4">
          <div className="mx-auto w-full max-w-[1120px] px-4 py-8 md:px-8 md:py-12">
            {/* Judul rata tengah: simbol emas kecil, judul diapit garis, kalimat */}
            <div className="mb-6 flex flex-col items-center text-center md:mb-8">
              <HeroSymbol className="w-[30px] text-accent-strong md:w-10" />
              <div className="mt-2 flex w-full items-center justify-center gap-3 md:gap-4">
                <span
                  aria-hidden="true"
                  className="h-px max-w-14 flex-1 bg-accent md:max-w-24"
                />
                <h2 className="font-heading text-lg font-semibold md:text-[28px]">
                  Pilih produk
                </h2>
                <span
                  aria-hidden="true"
                  className="h-px max-w-14 flex-1 bg-accent md:max-w-24"
                />
              </div>
              <p className="mt-1 text-[13px] text-muted md:mt-2 md:text-sm">
                Setiap gelas dicetak khusus dari desain Anda
              </p>
            </div>

            {/* HP: 2 kolom jarak 12 px; >= 768 px: kolom tetap 240 px, rata
                tengah, jarak 20 px (maks 4 kolom di lebar isi 1056 px) */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,240px)] md:justify-center md:gap-5">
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
