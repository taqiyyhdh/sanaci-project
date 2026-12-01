"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas, FabricImage, Point, type FabricObject } from "fabric";
import { CANVAS_THEME } from "@/constants/theme";
import { exportPrint as exportCanvasPrint } from "@/utils/canvasExport";
import type { CleanRender } from "@/utils/textureBridge";

// Inisialisasi dan event Fabric.js (PRD bagian 5 dan 8, Langkah 6).
// Kanvas memakai resolusi penuh produk; tampilannya diperkecil dengan zoom
// sehingga ekspor nanti tetap resolusi penuh.

const MAX_UNDO = 20; // undo hingga 20 perubahan terakhir
const FIT_RATIO = 0.6; // foto baru memenuhi ~60% kanvas
const THUMBNAIL_WIDTH = 240; // px; 2x lebar tampil 120 px di ringkasan drawer

type UseFabricOptions = {
  width: number; // canvasWidth produk (px)
  height: number; // canvasHeight produk (px)
  // Dipanggil setiap kanvas tampilan selesai digambar, dengan fungsi yang
  // menggambar salinan bersih (latar + foto, tanpa garis seleksi).
  // Dipakai untuk tekstur 3D.
  onAfterRender?: (render: CleanRender) => void;
};

// Gaya pegangan objek. Pegangan tengah sisi disembunyikan agar foto
// hanya bisa diperbesar secara seragam (tidak melar).
function styleObject(obj: FabricObject) {
  obj.set({
    borderColor: CANVAS_THEME.selection,
    cornerColor: CANVAS_THEME.handleFill,
    cornerStrokeColor: CANVAS_THEME.selection,
    transparentCorners: false,
    cornerSize: 14,
    touchCornerSize: 32,
    lockSkewingX: true,
    lockSkewingY: true,
  });
  obj.setControlsVisibility({ mt: false, mb: false, ml: false, mr: false });
}

export function useFabric({ width, height, onAfterRender }: UseFabricOptions) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Simpan callback terbaru tanpa membuat ulang kanvas
  const onAfterRenderRef = useRef(onAfterRender);
  useEffect(() => {
    onAfterRenderRef.current = onAfterRender;
  }, [onAfterRender]);
  const canvasRef = useRef<Canvas | null>(null);
  const historyRef = useRef<string[]>([]); // snapshot JSON kanvas
  const isRestoringRef = useRef(false);

  const [hasSelection, setHasSelection] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [objectCount, setObjectCount] = useState(0);

  // Simpan keadaan kanvas setelah setiap perubahan
  const saveHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRestoringRef.current) return;
    const history = historyRef.current;
    history.push(JSON.stringify(canvas.toObject()));
    // keadaan awal + 20 perubahan
    if (history.length > MAX_UNDO + 1) history.shift();
    setCanUndo(history.length > 1);
    setObjectCount(canvas.getObjects().length);
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    // Elemen <canvas> dibuat baru setiap inisialisasi, karena dispose()
    // berjalan async dan elemen lama tidak boleh dipakai ulang.
    const el = document.createElement("canvas");
    wrapper.appendChild(el);

    const canvas = new Canvas(el, {
      width,
      height,
      backgroundColor: CANVAS_THEME.background,
      preserveObjectStacking: true, // memilih foto tidak mengubah urutan
      selection: false, // satu foto dipilih sekaligus
    });
    canvasRef.current = canvas;
    historyRef.current = [JSON.stringify(canvas.toObject())];
    setCanUndo(false);
    setObjectCount(0);

    // Sesuaikan ukuran tampil dengan lebar wadah
    const resize = () => {
      const displayWidth = wrapper.clientWidth;
      if (displayWidth === 0) return; // wadah tersembunyi (tab lain)
      const zoom = displayWidth / width;
      canvas.setDimensions({ width: displayWidth, height: height * zoom });
      canvas.setZoom(zoom);
      canvas.requestRenderAll();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);
    resize();

    const updateSelection = () => setHasSelection(!!canvas.getActiveObject());
    canvas.on("selection:created", updateSelection);
    canvas.on("selection:updated", updateSelection);
    canvas.on("selection:cleared", updateSelection);
    // geser, ubah ukuran, putar
    canvas.on("object:modified", saveHistory);
    // Fabric menggambar garis seleksi dan pegangan di kanvas yang SAMA
    // dengan foto, jadi elemen kanvas tidak boleh disalin langsung ke 3D.
    // toCanvasElement() menggambar salinan tanpa kontrol (dipakai juga
    // oleh ekspor). Dipanggil oleh textureBridge setelah throttle.
    const renderClean: CleanRender = (targetWidth) => {
      if (canvasRef.current !== canvas) return null; // kanvas sudah dibuang
      const displayWidth = canvas.getWidth();
      if (displayWidth === 0) return null;
      return canvas.toCanvasElement(targetWidth / displayWidth);
    };

    // Setiap kanvas tampilan selesai digambar: kabari tekstur 3D.
    // toCanvasElement() juga memicu "after:render" (ke kanvas lain);
    // itu diabaikan agar tidak berputar tanpa henti.
    canvas.on("after:render", ({ ctx }) => {
      if (ctx !== canvas.getContext()) return;
      onAfterRenderRef.current?.(renderClean);
    });

    return () => {
      observer.disconnect();
      canvasRef.current = null;
      void canvas.dispose().then(() => el.remove());
    };
  }, [width, height, saveHistory]);

  // Peringatan saat menutup halaman jika ada foto di kanvas
  useEffect(() => {
    if (objectCount === 0) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = ""; // untuk browser lama
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [objectCount]);

  const addImage = useCallback(
    async (url: string) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const img = await FabricImage.fromURL(url);
      // Skala seragam agar foto muat di kanvas tanpa melar
      const scale = Math.min(
        (width * FIT_RATIO) / img.width,
        (height * FIT_RATIO) / img.height,
      );
      img.scale(scale);
      styleObject(img);
      // Tengah kanvas dalam koordinat ASLI produk. centerObject() memakai
      // ukuran tampilan (setelah zoom < 1), sehingga foto jatuh ke kiri atas.
      img.setPositionByOrigin(new Point(width / 2, height / 2), "center", "center");
      canvas.add(img);
      img.setCoords();
      canvas.setActiveObject(img);
      canvas.requestRenderAll();
      saveHistory();
    },
    [width, height, saveHistory],
  );

  const remove = useCallback(() => {
    const canvas = canvasRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    canvas.remove(obj);
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    saveHistory();
  }, [saveHistory]);

  const bringToFront = useCallback(() => {
    const canvas = canvasRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    canvas.bringObjectToFront(obj);
    canvas.requestRenderAll();
    saveHistory();
  }, [saveHistory]);

  const sendToBack = useCallback(() => {
    const canvas = canvasRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    canvas.sendObjectToBack(obj);
    canvas.requestRenderAll();
    saveHistory();
  }, [saveHistory]);

  const undo = useCallback(async () => {
    const canvas = canvasRef.current;
    const history = historyRef.current;
    if (!canvas || history.length < 2 || isRestoringRef.current) return;

    history.pop(); // buang keadaan sekarang
    isRestoringRef.current = true;
    try {
      // Gaya pegangan tidak ikut tersimpan di JSON, jadi dipasang lagi
      await canvas.loadFromJSON(history[history.length - 1], (_, obj) => {
        styleObject(obj as FabricObject);
      });
    } finally {
      isRestoringRef.current = false;
    }
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    setHasSelection(false);
    setCanUndo(history.length > 1);
    setObjectCount(canvas.getObjects().length);
  }, []);

  // File cetak resolusi penuh (Langkah 10)
  const exportPrint = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) throw new Error("Kanvas belum siap.");
    return exportCanvasPrint(canvas);
  }, []);

  // Gambar kecil untuk ringkasan desain di drawer (Langkah 17).
  // Garis seleksi tidak ikut (toDataURL melewatinya). Kosong jika kanvas belum siap.
  const exportThumbnail = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvas.getWidth() === 0) return "";
    return canvas.toDataURL({
      format: "png",
      multiplier: THUMBNAIL_WIDTH / canvas.getWidth(),
    });
  }, []);

  return {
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
  };
}
