"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import EditorLayout from "@/components/editor/EditorLayout";
import ImageGallery from "@/components/editor/ImageGallery";
import type { Canvas2DApi } from "@/components/editor/Canvas2D";
import type { Product } from "@/constants/products";
import { createTextureBridge } from "@/utils/textureBridge";

// Menghubungkan galeri dan kanvas 2D di halaman editor.

// Fabric.js hanya berjalan di browser (CLAUDE.md): tanpa SSR
const Canvas2D = dynamic(() => import("@/components/editor/Canvas2D"), {
  ssr: false,
});

// three.js / WebGL juga hanya di browser
const Viewer3D = dynamic(() => import("@/components/editor/Viewer3D"), {
  ssr: false,
});

// Kotak placeholder sementara; diganti komponen asli di Langkah 10.
const placeholderClass =
  "flex items-center justify-center rounded-xl border border-dashed border-line bg-white text-muted";

type EditorWorkspaceProps = {
  product: Product;
};

export default function EditorWorkspace({ product }: EditorWorkspaceProps) {
  const canvasApiRef = useRef<Canvas2DApi | null>(null);

  // Satu jembatan tekstur dipakai bersama: kanvas 2D mengisi, 3D membaca
  const [textureBridge] = useState(() =>
    createTextureBridge(product.canvasWidth, product.canvasHeight),
  );

  const handleCanvasReady = useCallback((api: Canvas2DApi) => {
    canvasApiRef.current = api;
  }, []);

  // Thumbnail galeri diketuk -> foto masuk ke tengah kanvas
  const handleSelectPhoto = useCallback((url: string) => {
    void canvasApiRef.current?.addImage(url);
  }, []);

  return (
    <EditorLayout
      canvas={
        <Canvas2D
          width={product.canvasWidth}
          height={product.canvasHeight}
          onReady={handleCanvasReady}
          textureBridge={textureBridge}
        />
      }
      viewer={
        <Viewer3D
          radius={product.radius}
          height={product.height}
          hasHandle={product.hasHandle}
          printArcDeg={product.printArcDeg}
          textureBridge={textureBridge}
        />
      }
      gallery={<ImageGallery onSelect={handleSelectPhoto} />}
      form={<div className={`${placeholderClass} h-32`}>Form pesanan</div>}
      submit={
        // Nonaktif dulu; logika kirim dibuat di Langkah 10
        <button
          type="button"
          disabled
          className="min-h-11 w-full rounded-lg bg-primary px-4 font-medium text-white enabled:hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          Kirim ke WA
        </button>
      }
    />
  );
}
