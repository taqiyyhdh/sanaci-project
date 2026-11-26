"use client";

import { useState, type ReactNode } from "react";

// Kerangka tata letak editor (PRD bagian 7).
// - Layar >= 1024 px: kanvas 2D kiri, preview 3D kanan, lalu galeri, form, tombol.
// - Layar < 1024 px: tab "Desain" / "Preview 3D", tombol kirim menempel di bawah.
// Isi tiap area dikirim lewat props (slot) agar langkah berikutnya
// cukup mengganti placeholder dengan komponen asli.

type Tab = "design" | "preview";

type EditorLayoutProps = {
  canvas: ReactNode;
  viewer: ReactNode;
  gallery: ReactNode;
  form: ReactNode;
  submit: ReactNode;
};

const TABS: { id: Tab; label: string }[] = [
  { id: "design", label: "Desain" },
  { id: "preview", label: "Preview 3D" },
];

export default function EditorLayout({
  canvas,
  viewer,
  gallery,
  form,
  submit,
}: EditorLayoutProps) {
  const [activeTab, setActiveTab] = useState<Tab>("design");

  // Panel yang tidak aktif hanya DISEMBUNYIKAN (CSS), tidak dihapus,
  // supaya kanvas Fabric dan scene 3D tetap hidup saat tab berganti.
  const panelClass = (tab: Tab) =>
    `${activeTab === tab ? "block" : "hidden"} lg:block`;

  return (
    // Ruang bawah di HP agar isi terakhir tidak tertutup tombol kirim
    <div className="flex flex-col gap-6 pb-24 lg:pb-0">
      {/* Tab hanya tampil di bawah 1024 px */}
      <div role="tablist" className="flex border-b border-line lg:hidden">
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
              className={`min-h-11 flex-1 border-b-2 font-medium ${
                selected
                  ? "border-primary text-primary"
                  : "border-transparent text-muted"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Baris atas: dua kolom sama lebar di layar lebar */}
      <div className="lg:grid lg:grid-cols-2 lg:gap-6">
        <section
          id="panel-design"
          role="tabpanel"
          aria-labelledby="tab-design"
          className={panelClass("design")}
        >
          {canvas}
        </section>
        <section
          id="panel-preview"
          role="tabpanel"
          aria-labelledby="tab-preview"
          className={panelClass("preview")}
        >
          {viewer}
        </section>
      </div>

      {gallery}
      {form}

      {/* Di HP menempel di bawah layar; di layar lebar ikut alur halaman */}
      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-white p-4 lg:static lg:border-0 lg:bg-transparent lg:p-0">
        {submit}
      </div>
    </div>
  );
}
