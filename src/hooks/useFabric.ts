"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Canvas,
  FabricImage,
  Point,
  type FabricObject,
  type InteractiveFabricObject,
  type TMat2D,
} from "fabric";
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

// Ukuran kontrol seleksi (px layar, tidak ikut zoom kanvas)
const ROTATE_SIZE = 28; // diameter pegangan putar
const ROTATE_TOUCH_SIZE = 44; // area sentuh pegangan putar
const ROTATE_OFFSET = 40; // jarak pegangan putar dari tepi foto
const CORNER_SIZE = 14; // pegangan sudut (mouse)
const CORNER_SIZE_TOUCH = 18; // pegangan sudut di layar sentuh
const CORNER_TOUCH_AREA = 40; // area sentuh pegangan sudut

// Pegangan putar: lingkaran primary berisi ikon panah melingkar putih.
// Digambar dengan Canvas 2D biasa (tanpa library ikon).
function renderRotateControl(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
) {
  const radius = ROTATE_SIZE / 2;
  const iconRadius = 6;
  const start = -Math.PI / 2; // mulai dari atas
  const end = start + Math.PI * 1.5; // busur 270 derajat

  ctx.save();
  ctx.translate(left, top);

  // Lingkaran latar
  ctx.fillStyle = CANVAS_THEME.selection;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Busur panah
  ctx.strokeStyle = CANVAS_THEME.handleFill;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, iconRadius, start, end);
  ctx.stroke();

  // Kepala panah (segitiga) di ujung busur, menghadap searah putaran.
  // dir = arah garis singgung busur, normal = arah keluar dari pusat.
  const endX = iconRadius * Math.cos(end);
  const endY = iconRadius * Math.sin(end);
  const dirX = -Math.sin(end);
  const dirY = Math.cos(end);
  const normX = Math.cos(end);
  const normY = Math.sin(end);
  ctx.fillStyle = CANVAS_THEME.handleFill;
  ctx.beginPath();
  ctx.moveTo(endX + dirX * 3.5, endY + dirY * 3.5); // ujung lancip
  ctx.lineTo(endX - dirX * 2 + normX * 3.5, endY - dirY * 2 + normY * 3.5);
  ctx.lineTo(endX - dirX * 2 - normX * 3.5, endY - dirY * 2 - normY * 3.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// Posisi pegangan putar. Bawaannya di atas foto; jika itu keluar dari
// kanvas (foto dekat tepi atas), pindah ke bawah foto. Jika masih keluar
// (foto lebih besar dari kanvas), posisi atas dijepit ke dalam kanvas.
function rotatePositionHandler(
  dim: Point,
  finalMatrix: TMat2D,
  obj: InteractiveFabricObject,
) {
  const above = new Point(0, -0.5 * dim.y - ROTATE_OFFSET).transform(finalMatrix);
  const canvas = obj.canvas;
  if (!canvas) return above;

  const margin = ROTATE_SIZE / 2;
  const maxX = canvas.getWidth() - margin;
  const maxY = canvas.getHeight() - margin;
  const isInside = (p: Point) =>
    p.x >= margin && p.x <= maxX && p.y >= margin && p.y <= maxY;

  if (isInside(above)) return above;
  const below = new Point(0, 0.5 * dim.y + ROTATE_OFFSET).transform(finalMatrix);
  if (isInside(below)) return below;
  return new Point(
    Math.min(Math.max(above.x, margin), maxX),
    Math.min(Math.max(above.y, margin), maxY),
  );
}

// Gaya pegangan objek. Pegangan tengah sisi disembunyikan agar foto
// hanya bisa diperbesar secara seragam (tidak melar).
// Dipanggil saat foto ditambah DAN setelah undo (gaya tidak ikut di JSON).
function styleObject(obj: FabricObject) {
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  obj.set({
    borderColor: CANVAS_THEME.selection,
    cornerStyle: "circle",
    cornerColor: CANVAS_THEME.handleFill,
    cornerStrokeColor: CANVAS_THEME.selection,
    transparentCorners: false,
    cornerSize: isTouch ? CORNER_SIZE_TOUCH : CORNER_SIZE,
    touchCornerSize: CORNER_TOUCH_AREA,
    lockSkewingX: true,
    lockSkewingY: true,
  });
  obj.setControlsVisibility({ mt: false, mb: false, ml: false, mr: false });

  // Tiap objek punya salinan kontrolnya sendiri, jadi aman diubah di sini.
  // Aksi putar (dan snapping) bawaan Fabric tidak diubah.
  const rotate = obj.controls.mtr;
  rotate.sizeX = ROTATE_SIZE;
  rotate.sizeY = ROTATE_SIZE;
  rotate.touchSizeX = ROTATE_TOUCH_SIZE;
  rotate.touchSizeY = ROTATE_TOUCH_SIZE;
  rotate.withConnection = false; // garis penghubung selalu ke atas; tidak cocok saat pindah ke bawah
  rotate.render = renderRotateControl;
  rotate.positionHandler = rotatePositionHandler;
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
