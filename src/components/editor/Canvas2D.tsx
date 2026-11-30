"use client";

import { useEffect } from "react";
import { useFabric } from "@/hooks/useFabric";
import type { TextureBridge } from "@/utils/textureBridge";

// Kanvas 2D Fabric.js (Langkah 6). Hanya berjalan di browser:
// dimuat lewat dynamic(..., { ssr: false }) di EditorWorkspace.

export type Canvas2DApi = {
  addImage: (url: string) => Promise<void>;
  exportPrint: () => Promise<Blob>; // file cetak resolusi penuh (PNG)
  exportThumbnail: () => string; // data URL kecil untuk ringkasan di drawer
};

type Canvas2DProps = {
  width: number; // canvasWidth produk
  height: number; // canvasHeight produk
  printArcDeg: number; // sudut area cetak, untuk keterangan di bawah kanvas
  onReady: (api: Canvas2DApi) => void;
  // Jumlah foto di kanvas berubah (untuk mengaktifkan tombol kirim)
  onObjectCountChange: (count: number) => void;
  textureBridge: TextureBridge; // penyalur gambar kanvas ke 3D
};

// Gaya tombol toolbar (DESIGN.md bagian 5.2); "Hapus" bergaya galat
const toolButtonBase =
  "min-h-11 rounded-lg border bg-surface px-1 text-sm font-medium lg:px-3 disabled:cursor-not-allowed disabled:opacity-50";
const toolButtonClass = `${toolButtonBase} border-line text-foreground enabled:hover:border-primary`;
const deleteButtonClass = `${toolButtonBase} border-error-soft text-error enabled:hover:border-error`;

export default function Canvas2D({
  width,
  height,
  printArcDeg,
  onReady,
  onObjectCountChange,
  textureBridge,
}: Canvas2DProps) {
  const {
    wrapperRef,
    addImage,
    remove,
    bringToFront,
    sendToBack,
    undo,
    exportPrint,
    exportThumbnail,
    hasSelection,
    canUndo,
    objectCount,
  } = useFabric({ width, height, onAfterRender: textureBridge.push });

  // Beri tahu komponen induk cara menambah foto dan mengekspor kanvas
  useEffect(() => {
    onReady({ addImage, exportPrint, exportThumbnail });
  }, [onReady, addImage, exportPrint, exportThumbnail]);

  useEffect(() => {
    onObjectCountChange(objectCount);
  }, [onObjectCountChange, objectCount]);

  const isEmpty = objectCount === 0;

  return (
    // Kartu "Desain" (DESIGN.md bagian 5.2 dan 5.3)
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 lg:gap-4 lg:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Judul hanya di layar lebar; di HP sudah ada tab "Desain" */}
        <h2 className="hidden font-heading text-lg font-semibold lg:block">
          Desain
        </h2>

        {/* Toolbar: HP 4 tombol sama lebar dengan label pendek */}
        <div
          role="toolbar"
          aria-label="Alat kanvas"
          className="grid w-full grid-cols-4 gap-2 lg:flex lg:w-auto lg:flex-wrap"
        >
          <button
            type="button"
            onClick={() => void undo()}
            disabled={!canUndo}
            className={toolButtonClass}
          >
            Undo
          </button>
          <button
            type="button"
            onClick={bringToFront}
            disabled={!hasSelection}
            className={toolButtonClass}
          >
            <span className="lg:hidden">Depan</span>
            <span className="hidden lg:inline">Bawa ke depan</span>
          </button>
          <button
            type="button"
            onClick={sendToBack}
            disabled={!hasSelection}
            className={toolButtonClass}
          >
            <span className="lg:hidden">Belakang</span>
            <span className="hidden lg:inline">Kirim ke belakang</span>
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={!hasSelection}
            className={deleteButtonClass}
          >
            Hapus
          </button>
        </div>
      </div>

      {/* Bingkai putus-putus; kanvas Fabric di dalamnya tetap putih */}
      <div className="relative overflow-hidden rounded-lg border-2 border-dashed border-line-strong bg-background">
        {/* Wadah yang diukur useFabric; rasio sama dengan kanvas produk */}
        <div
          ref={wrapperRef}
          className="w-full"
          style={{ aspectRatio: `${width} / ${height}` }}
        />

        {/* Petunjuk kanvas kosong; pointer-events-none agar tidak menghalangi kanvas */}
        {isEmpty && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
            <p className="font-semibold text-primary">Kanvas masih kosong</p>
            <p className="hidden text-sm text-muted lg:block">
              Unggah foto di bawah, lalu klik fotonya untuk mulai mendesain.
            </p>
            <p className="text-sm text-muted lg:hidden">
              Unggah foto di bawah untuk mulai mendesain.
            </p>
          </div>
        )}
      </div>

      <p className="text-[13px] text-muted">
        <span className="hidden lg:inline">
          Area cetak {printArcDeg} derajat, {width} x {height} px. Seret foto
          untuk menggeser, tarik sudutnya untuk memperbesar.
        </span>
        <span className="lg:hidden">
          Area cetak {printArcDeg} derajat. Seret foto untuk menggeser.
        </span>
      </p>
    </div>
  );
}
