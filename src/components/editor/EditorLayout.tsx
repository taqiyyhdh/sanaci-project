"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

// Kerangka tata letak studio (DESIGN.md bagian 5).
// - Layar >= 1024 px: chip langkah, lalu grid 60:40. Kolom kiri: kartu Desain,
//   kartu Foto Anda. Kolom kanan: Preview 3D (mengisi sisa tinggi) dan kartu
//   harga di dasar. Kedua kolom sama tinggi, dasarnya rata.
// - Layar < 1024 px: tab "Desain" / "Preview 3D", lalu Foto Anda, dan bar
//   bawah yang menempel berisi harga dan "Pesan sekarang".
// Dipakai SATU grid (bukan dua kolom terpisah) supaya urutan di HP tetap
// panel tab → Foto Anda, tanpa me-render panel dua kali.

type Tab = "design" | "preview";

type EditorLayoutProps = {
  canvas: ReactNode;
  viewer: ReactNode;
  gallery: ReactNode;
  priceCard: ReactNode; // kartu harga, hanya >= 1024 px
  bottomBar: ReactNode; // bar bawah menempel, hanya < 1024 px
  // true selama menu Posisi terbuka: kolom kanan (Preview 3D) mempertahankan
  // tingginya, jadi hanya kolom kiri yang memanjang (DESIGN.md 5.2)
  lockPreviewHeight?: boolean;
};

const TABS: { id: Tab; label: string }[] = [
  { id: "design", label: "Desain" },
  { id: "preview", label: "Preview 3D" },
];

const chipClass =
  "flex h-9 items-center gap-1 rounded-full px-4 text-sm font-medium";

// Chip langkah statis: langkah 2 selalu aktif (DESIGN.md bagian 5.2)
function StepChips() {
  return (
    <ol className="hidden gap-2 lg:flex">
      <li className={`${chipClass} bg-soft text-primary`}>
        1 · Pilih produk
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12l5 5L20 7" />
        </svg>
      </li>
      <li aria-current="step" className={`${chipClass} bg-primary text-white`}>
        2 · Tata foto
      </li>
      <li className={`${chipClass} border border-line bg-surface text-muted`}>
        3 · Kirim ke WA
      </li>
    </ol>
  );
}

export default function EditorLayout({
  canvas,
  viewer,
  gallery,
  priceCard,
  bottomBar,
  lockPreviewHeight = false,
}: EditorLayoutProps) {
  const [activeTab, setActiveTab] = useState<Tab>("design");

  // --- Kunci tinggi kolom kanan selama menu Posisi terbuka (desktop) ---
  // Tanpa ini, kolom kanan ikut memanjang (kolom sama tinggi), lalu kanvas
  // 3D yang sudah membesar menahan kolom sehingga tidak kembali mengecil.
  const previewRef = useRef<HTMLElement>(null);
  const lastHeightRef = useRef(0); // tinggi kolom kanan sebelum dikunci
  const isLockedRef = useRef(false);

  // Catat tinggi kolom kanan selama TIDAK dikunci
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      if (!isLockedRef.current) lastHeightRef.current = el.offsetHeight;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // useLayoutEffect berjalan saat commit, sebelum ResizeObserver mencatat
  // tinggi baru, jadi yang dikunci adalah tinggi sebelum menu dibuka.
  // Hanya mengubah DOM lewat ref (atribut + variabel CSS), tanpa setState.
  useLayoutEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const height = lastHeightRef.current;
    if (lockPreviewHeight && height > 0) {
      el.style.setProperty("--preview-lock-height", `${height}px`);
      el.dataset.locked = "";
      isLockedRef.current = true;
    } else {
      el.style.removeProperty("--preview-lock-height");
      delete el.dataset.locked;
      isLockedRef.current = false;
    }
  }, [lockPreviewHeight]);

  // Panel yang tidak aktif hanya DISEMBUNYIKAN (CSS), tidak dihapus,
  // supaya kanvas Fabric dan scene 3D tetap hidup saat tab berganti.
  const panelClass = (tab: Tab) =>
    `${activeTab === tab ? "block" : "hidden"} lg:block`;

  return (
    // Ruang bawah di HP agar isi terakhir tidak tertutup bar bawah
    <div className="flex flex-col gap-4 pb-28 lg:gap-6 lg:pb-0">
      <StepChips />

      {/* Tab hanya tampil di bawah 1024 px */}
      <div
        role="tablist"
        className="flex rounded-xl border border-line bg-surface p-1 lg:hidden"
      >
        {TABS.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-11 flex-1 rounded-lg font-semibold ${
                selected ? "bg-primary text-white" : "text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* HP: satu kolom sesuai urutan DOM. >= 1024 px: kiri 3fr, kanan 2fr */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6">
        <section
          id="panel-design"
          role="tabpanel"
          aria-labelledby="tab-design"
          className={`${panelClass("design")} lg:col-start-1 lg:row-start-1`}
        >
          {canvas}
        </section>

        {/* Kolom kanan membentang 2 baris, jadi setinggi kolom kiri.
            Isinya setinggi kolom (h-full): Preview 3D mengisi sisa, kartu harga di dasar.
            Kecuali selama menu Posisi terbuka (data-locked): tinggi dikunci
            dan kolom tidak meregang, hanya di desktop. */}
        <section
          ref={previewRef}
          id="panel-preview"
          role="tabpanel"
          aria-labelledby="tab-preview"
          className={`${panelClass("preview")} lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:data-locked:h-(--preview-lock-height) lg:data-locked:self-start`}
        >
          <div className="flex flex-col gap-4 lg:h-full lg:gap-6">
            {viewer}
            <div className="hidden lg:block">{priceCard}</div>
          </div>
        </section>

        {/* flex: kartu Foto Anda bisa meregang jika kolom kanan lebih tinggi,
            supaya dasar kedua kolom tetap rata */}
        <div className="lg:col-start-1 lg:row-start-2 lg:flex lg:flex-col">
          {gallery}
        </div>
      </div>

      <div className="lg:hidden">{bottomBar}</div>
    </div>
  );
}
