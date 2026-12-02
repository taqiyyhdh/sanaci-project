"use client";

import { useEffect, type ReactNode } from "react";
import { useFabric } from "@/hooks/useFabric";
import type { TextureBridge } from "@/utils/textureBridge";
import {
  BringFrontIcon,
  DeleteIcon,
  DuplicateIcon,
  FlipIcon,
  SendBackIcon,
  UndoIcon,
} from "./ToolbarIcons";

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

// Tombol ikon toolbar (DESIGN.md bagian 5.4). Nama tombol ada di aria-label
// (dibacakan pembaca layar) dan tampil sebagai keterangan saat hover atau
// fokus keyboard, hanya di layar >= 1024 px. "Hapus" bergaya galat.
type ToolButtonProps = {
  label: string; // teks PRD bagian 7
  onClick: () => void;
  disabled: boolean;
  danger?: boolean;
  children: ReactNode; // ikon
};

function ToolButton({ label, onClick, disabled, danger, children }: ToolButtonProps) {
  const color = danger
    ? "border-error-soft text-error enabled:hover:border-error"
    : "border-line text-foreground enabled:hover:border-primary";
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`group relative flex h-11 items-center justify-center rounded-lg border bg-surface disabled:cursor-not-allowed lg:w-11 ${color}`}
    >
      {/* opacity hanya pada ikon, supaya keterangan tetap jelas saat tombol nonaktif */}
      <span className="group-disabled:opacity-50">{children}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-full left-1/2 z-10 mt-1.5 hidden -translate-x-1/2 rounded-md bg-brand px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none lg:block"
      >
        {label}
      </span>
    </button>
  );
}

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
    duplicate,
    flipHorizontal,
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

        {/* Toolbar ikon: HP grid 5 kolom (dua baris), desktop satu baris */}
        <div
          role="toolbar"
          aria-label="Alat kanvas"
          className="grid w-full grid-cols-5 gap-2 lg:flex lg:w-auto"
        >
          <ToolButton label="Undo" onClick={() => void undo()} disabled={!canUndo}>
            <UndoIcon />
          </ToolButton>
          <ToolButton label="Bawa ke depan" onClick={bringToFront} disabled={!hasSelection}>
            <BringFrontIcon />
          </ToolButton>
          <ToolButton label="Kirim ke belakang" onClick={sendToBack} disabled={!hasSelection}>
            <SendBackIcon />
          </ToolButton>
          <ToolButton label="Duplikat" onClick={() => void duplicate()} disabled={!hasSelection}>
            <DuplicateIcon />
          </ToolButton>
          <ToolButton label="Cermin" onClick={flipHorizontal} disabled={!hasSelection}>
            <FlipIcon />
          </ToolButton>
          <ToolButton label="Hapus" onClick={remove} disabled={!hasSelection} danger>
            <DeleteIcon />
          </ToolButton>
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
