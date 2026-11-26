"use client";

import { useEffect } from "react";
import { useFabric } from "@/hooks/useFabric";
import type { TextureBridge } from "@/utils/textureBridge";

// Kanvas 2D Fabric.js (Langkah 6). Hanya berjalan di browser:
// dimuat lewat dynamic(..., { ssr: false }) di EditorWorkspace.

export type Canvas2DApi = {
  addImage: (url: string) => Promise<void>;
};

type Canvas2DProps = {
  width: number; // canvasWidth produk
  height: number; // canvasHeight produk
  onReady: (api: Canvas2DApi) => void;
  textureBridge: TextureBridge; // penyalur gambar kanvas ke 3D
};

const toolButtonClass =
  "min-h-11 rounded-lg border border-line bg-white px-3 text-sm font-medium text-foreground enabled:hover:border-primary disabled:cursor-not-allowed disabled:opacity-50";

export default function Canvas2D({
  width,
  height,
  onReady,
  textureBridge,
}: Canvas2DProps) {
  const {
    wrapperRef,
    addImage,
    remove,
    bringToFront,
    sendToBack,
    undo,
    hasSelection,
    canUndo,
  } = useFabric({ width, height, onAfterRender: textureBridge.push });

  // Beri tahu komponen induk cara menambah foto ke kanvas
  useEffect(() => {
    onReady({ addImage });
  }, [onReady, addImage]);

  return (
    <div className="flex flex-col gap-2">
      {/* Toolbar kanvas (PRD bagian 7) */}
      <div role="toolbar" aria-label="Alat kanvas" className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={remove}
          disabled={!hasSelection}
          className={toolButtonClass}
        >
          Hapus
        </button>
        <button
          type="button"
          onClick={bringToFront}
          disabled={!hasSelection}
          className={toolButtonClass}
        >
          Bawa ke Depan
        </button>
        <button
          type="button"
          onClick={sendToBack}
          disabled={!hasSelection}
          className={toolButtonClass}
        >
          Kirim ke Belakang
        </button>
        <button
          type="button"
          onClick={() => void undo()}
          disabled={!canUndo}
          className={toolButtonClass}
        >
          Undo
        </button>
      </div>

      {/* Wadah kanvas; rasio sama dengan kanvas produk */}
      <div
        ref={wrapperRef}
        className="w-full overflow-hidden rounded-xl border border-line bg-white"
        style={{ aspectRatio: `${width} / ${height}` }}
      />
    </div>
  );
}
