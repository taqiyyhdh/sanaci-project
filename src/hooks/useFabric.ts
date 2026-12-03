"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Canvas,
  FabricImage,
  IText,
  Path,
  Point,
  util,
  type FabricObject,
  type InteractiveFabricObject,
  type TMat2D,
} from "fabric";
import {
  DEFAULT_FONT_ID,
  findFontIdByFamily,
  getCanvasFont,
} from "@/constants/canvasFonts";
import { CANVAS_THEME, TEXT_THEME } from "@/constants/theme";
import { exportPrint as exportCanvasPrint } from "@/utils/canvasExport";
import type { CleanRender } from "@/utils/textureBridge";

// Inisialisasi dan event Fabric.js (PRD bagian 5 dan 8, Langkah 6).
// Kanvas memakai resolusi penuh produk; tampilannya diperkecil dengan zoom
// sehingga ekspor nanti tetap resolusi penuh.

const MAX_UNDO = 20; // undo hingga 20 perubahan terakhir
const FIT_RATIO = 0.6; // foto baru memenuhi ~60% kanvas
const THUMBNAIL_WIDTH = 240; // px; 2x lebar tampil 120 px di ringkasan drawer
const DUPLICATE_OFFSET = 0.03; // salinan digeser 3% lebar kanvas ke kanan-bawah
const ALIGN_EPSILON = 0.5; // px; geseran lebih kecil dianggap tidak bergeser

// Teks (Langkah 25, PRD Fase Studio bagian 2)
export const TEXT_MAX_LENGTH = 100; // karakter per teks
const TEXT_DEFAULT = "Teks Anda"; // teks contoh (PRD bagian 7)
const TEXT_SIZE_RATIO = 0.15; // ukuran huruf awal = 15% tinggi kanvas

// Teks melengkung (Langkah 29). Nilai lengkung -100..100 disimpan sebagai
// sifat tambahan "curve" di objek teks. customProperties membuat Fabric
// ikut menyimpannya di toObject(), jadi ikut ke JSON undo dan Duplikat.
export const CURVE_MIN = -100;
export const CURVE_MAX = 100;
const CURVE_MAX_ANGLE = Math.PI; // nilai 100 = setengah lingkaran
const CURVE_PAD_RATIO = 0.6; // bantalan kotak seleksi = 0,6 x ukuran huruf
IText.customProperties = ["curve"];

function getCurve(obj: IText): number {
  const value = Number(obj.get("curve"));
  return Number.isFinite(value) ? value : 0;
}

// Busur lingkaran sepanjang "length" untuk dilalui huruf. Positif = melengkung
// ke atas (∩, huruf di luar busur), negatif = ke bawah (∪). Busur selalu
// berjalan dari kiri ke kanan, jadi huruf tetap terbaca kiri ke kanan dan
// tegak (Fabric menaruh huruf di sisi kiri arah jalan, pathSide "left").
// Setelah busur ditambah dua titik "bantalan" (segmen L sepanjang nol) di
// sudut luar: Fabric memakai ukuran path sebagai ukuran objek, dan tanpa
// bantalan kotak seleksi busur yang hampir datar terlalu tipis untuk
// menutupi huruf. Segmen nol tidak menggeser posisi huruf.
function buildCurvePath(length: number, curve: number, fontSize: number) {
  const angle = (Math.abs(curve) / CURVE_MAX) * CURVE_MAX_ANGLE;
  const radius = length / angle;
  const halfX = radius * Math.sin(angle / 2);
  const endY = radius * Math.cos(angle / 2);
  const pad = fontSize * CURVE_PAD_RATIO;
  let d: string;
  let top: number;
  let bottom: number;
  if (curve > 0) {
    // ∩: dari kiri ke kanan lewat puncak (searah jarum jam di layar)
    d = `M ${-halfX} ${-endY} A ${radius} ${radius} 0 0 1 ${halfX} ${-endY}`;
    top = -radius;
    bottom = -endY;
  } else {
    // ∪: dari kiri ke kanan lewat dasar (berlawanan jarum jam di layar)
    d = `M ${-halfX} ${endY} A ${radius} ${radius} 0 0 0 ${halfX} ${endY}`;
    top = endY;
    bottom = radius;
  }
  const left = -halfX - pad;
  const right = halfX + pad;
  d += ` M ${left} ${top - pad} L ${left} ${top - pad}`;
  d += ` M ${right} ${bottom + pad} L ${right} ${bottom + pad}`;
  return new Path(d, { visible: false }); // busur tidak ikut digambar
}

// Pasang atau lepas busur sesuai nilai "curve" dan lebar teks saat ini.
// Dipanggil setiap isi, font, gaya, atau garis tepi berubah, karena panjang
// teks ikut berubah. Teks melengkung tidak bisa diketik langsung di kanvas
// (kursor Fabric dihitung untuk teks lurus); isinya diubah lewat panel.
function syncCurvePath(obj: IText) {
  const curve = getCurve(obj);
  if (curve === 0) {
    if (obj.path) obj.set({ path: undefined });
    obj.set({ editable: true });
    return;
  }
  // Lebar teks lurus (diukur per huruf, tidak bergantung pada path)
  const length = obj.calcTextWidth();
  if (length <= 0) return;
  obj.set({
    path: buildCurvePath(length, curve, obj.fontSize),
    pathSide: "left",
    pathAlign: "center", // busur lewat tengah tinggi huruf
    pathStartOffset: 0,
    editable: false,
  });
}

// Tunggu file font untuk gaya teks ini selesai dimuat (Langkah 26).
// Fabric mengukur lebar huruf saat teks dibuat atau diubah; jika font
// belum ada, ukurannya memakai font cadangan dan teks tampil salah di
// kanvas, 3D, dan file ekspor. Gagal memuat tidak menghentikan aksi.
async function loadFont(text: {
  fontFamily: string;
  fontWeight: string | number;
  fontStyle: string;
}) {
  try {
    await document.fonts.load(
      `${text.fontStyle} ${text.fontWeight} 100px ${text.fontFamily}`,
    );
  } catch {
    // Teks tetap digambar dengan font yang tersedia
  }
}

// Jumlah foto dan teks di kanvas (ringkasan desain di drawer)
export type ObjectCounts = { photos: number; texts: number };

function countObjects(canvas: Canvas): ObjectCounts {
  const objects = canvas.getObjects();
  return {
    photos: objects.filter((obj) => obj instanceof FabricImage).length,
    texts: objects.filter((obj) => obj instanceof IText).length,
  };
}

// Jenis objek yang sedang terpilih: foto, teks, atau tidak ada
export type SelectedKind = "image" | "text" | null;

function kindOf(obj: FabricObject | undefined): SelectedKind {
  if (obj instanceof IText) return "text";
  if (obj instanceof FabricImage) return "image";
  return null;
}

// Sifat teks terpilih yang ditampilkan panel Teks (Langkah 25-28)
export type TextAlign = "left" | "center" | "right";
export type OutlineWidth = keyof typeof TEXT_THEME.outline.widthRatios; // thin | medium | thick
export type TextColorProp = "fill" | "stroke"; // warna huruf | warna garis tepi
export type TextProps = {
  text: string;
  fontId: string | null; // null = font tidak dikenal
  fill: string; // warna huruf
  bold: boolean;
  italic: boolean;
  align: TextAlign;
  outline: { on: boolean; color: string; width: OutlineWidth }; // garis tepi
  curve: number; // lengkung -100..100, 0 = lurus (Langkah 29)
  multiline: boolean; // lebih dari satu baris: lengkung tidak bisa dipakai
};

// Ketebalan garis tepi: rasio strokeWidth / fontSize yang paling dekat
function readOutlineWidth(obj: IText): OutlineWidth {
  const ratio = obj.strokeWidth / obj.fontSize;
  const entries = Object.entries(TEXT_THEME.outline.widthRatios) as [OutlineWidth, number][];
  let best = entries[0];
  for (const entry of entries) {
    if (Math.abs(entry[1] - ratio) < Math.abs(best[1] - ratio)) best = entry;
  }
  return best[0];
}

function readTextProps(obj: IText): TextProps {
  const align = obj.textAlign;
  return {
    text: obj.text,
    fontId: findFontIdByFamily(obj.fontFamily) ?? null,
    fill: typeof obj.fill === "string" ? obj.fill : TEXT_THEME.defaultFill,
    bold: obj.fontWeight === "bold" || Number(obj.fontWeight) >= 600,
    italic: obj.fontStyle === "italic",
    align: align === "left" || align === "right" ? align : "center",
    curve: getCurve(obj),
    multiline: obj.text.includes("\n"),
    outline: {
      on: typeof obj.stroke === "string" && obj.stroke !== "",
      color: typeof obj.stroke === "string" && obj.stroke ? obj.stroke : TEXT_THEME.outline.defaultColor,
      width: readOutlineWidth(obj),
    },
  };
}

// Sifat teks yang diubah lewat panel (semuanya tersimpan di JSON undo)
type TextChange = Partial<
  Pick<
    IText,
    | "text"
    | "fontFamily"
    | "fontWeight"
    | "fontStyle"
    | "fill"
    | "textAlign"
    | "stroke"
    | "strokeWidth"
    | "paintFirst"
    | "strokeLineJoin"
  >
>;

// Dua warna dianggap sama tanpa membedakan huruf besar/kecil (input warna
// browser memberi huruf kecil, palet di theme.ts huruf besar)
function sameColor(a: unknown, b: string) {
  return typeof a === "string" && a.toLowerCase() === b.toLowerCase();
}

// Garis bantu tengah (Langkah 21, DESIGN.md 5.7). Ukuran dalam px LAYAR.
const SNAP_DISTANCE = 8; // jarak tempel titik tengah foto ke garis tengah
const GUIDE_DASH = [6, 4]; // putus-putus 6 px garis, 4 px celah

// Tombol geser (menu Posisi dan tombol panah keyboard). Satu langkah = 1%
// lebar kanvas, sama untuk arah mendatar dan tegak. Rentetan geseran
// disimpan ke undo SEKALI setelah jeda NUDGE_COMMIT_MS.
const NUDGE_STEP = 0.01;
export const NUDGE_SHIFT_MULTIPLIER = 5; // Shift + panah = 5 langkah
const NUDGE_COMMIT_MS = 500;

// Perataan terhadap area cetak (menu Posisi, Langkah 19)
export type AlignPosition =
  | "left"
  | "centerH"
  | "right"
  | "top"
  | "centerV"
  | "bottom";

// Kotak luar objek dalam koordinat ASLI produk (termasuk putaran).
// calcACoords() menghitung ulang tanpa bergantung pada setCoords(), jadi
// tetap benar saat objek sedang diseret.
function sceneBounds(obj: FabricObject) {
  return util.makeBoundingBoxFromPoints(Object.values(obj.calcACoords()));
}

// Kanvas tumbler (cetak 360 derajat): tepi kiri dan kanan bertemu di
// sambungan belakang gelas. Bagian foto yang keluar dari satu tepi digambar
// lagi di tepi seberang. _renderObjects dipakai untuk tampilan layar,
// toCanvasElement (tekstur 3D), dan toDataURL (file cetak, thumbnail),
// jadi ketiganya selalu sama. Pegangan seleksi digambar terpisah oleh
// Fabric, jadi tidak ikut tersalin.
class WrapCanvas extends Canvas {
  // Lebar area cetak dalam koordinat produk (canvasWidth). 0 = tanpa
  // sambungan (produk yang tidak dicetak 360 derajat, misalnya mug).
  wrapWidth = 0;

  _renderObjects(ctx: CanvasRenderingContext2D, objects: FabricObject[]) {
    super._renderObjects(ctx, objects);
    const wrapWidth = this.wrapWidth;
    if (wrapWidth <= 0) return;
    for (const obj of objects) {
      if (!obj || !obj.visible) continue;
      const box = sceneBounds(obj);
      // Selebar kanvas atau lebih: sudah melingkari gelas, jangan disambung
      if (box.width >= wrapWidth) continue;
      // ctx sudah memakai zoom kanvas, jadi translate memakai satuan produk
      if (box.left + box.width > wrapWidth) this.renderShifted(ctx, obj, -wrapWidth);
      if (box.left < 0) this.renderShifted(ctx, obj, wrapWidth);
    }
  }

  private renderShifted(ctx: CanvasRenderingContext2D, obj: FabricObject, dx: number) {
    ctx.save();
    ctx.translate(dx, 0);
    obj.render(ctx);
    ctx.restore();
  }
}

// Setelah foto dilepas: jika titik tengahnya keluar dari kanvas, pindahkan
// tepat satu keliling ke dalam. Tampilan, 3D, dan file cetak tidak berubah,
// tetapi bagian utama (yang bisa diklik) kini bagian yang ada di kanvas.
function normalizeWrap(obj: FabricObject, wrapWidth: number) {
  const centerX = obj.getCenterPoint().x;
  let dx = 0;
  if (centerX > wrapWidth) dx = -wrapWidth;
  if (centerX < 0) dx = wrapWidth;
  if (dx === 0) return;
  obj.set({ left: obj.left + dx });
  obj.setCoords();
}

type UseFabricOptions = {
  width: number; // canvasWidth produk (px)
  height: number; // canvasHeight produk (px)
  // Foto yang keluar dari tepi kiri/kanan tersambung di tepi seberang
  // (hanya produk cetak 360 derajat, misalnya tumbler)
  wrapX?: boolean;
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
  // Teks bisa diketik langsung di kanvas (klik dua kali / ketuk teks
  // terpilih). Warna mode ketik tidak tersimpan di JSON undo.
  if (obj instanceof IText) {
    obj.set({
      cursorColor: CANVAS_THEME.selection,
      editingBorderColor: CANVAS_THEME.selection,
      // Teks melengkung tidak bisa diketik langsung di kanvas (Langkah 29)
      editable: getCurve(obj) === 0,
      selectionColor: CANVAS_THEME.textSelection,
    });
  }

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

// Batas ukuran saat dicubit: sisi terpanjang foto 10% s.d. 4x sisi
// terpanjang kanvas produk
const PINCH_MIN_RATIO = 0.1;
const PINCH_MAX_RATIO = 4;

type TwoFingerOptions = {
  productWidth: number;
  productHeight: number;
  onGestureEnd: () => void; // dipanggil sekali jika foto berubah
};

// Cubit (ubah ukuran), putar, dan geser foto terpilih dengan dua jari.
// Fabric hanya mengikuti jari pertama, jadi gerakan dua jari dibaca sendiri.
// Listener dipasang di pembungkus kanvas dengan mode capture sehingga
// berjalan SEBELUM Fabric; selama gerakan, event jari tidak diteruskan ke
// Fabric agar seret satu jari bawaan tidak ikut jalan.
// Mengembalikan fungsi untuk melepas listener.
function attachTwoFingerGesture(
  wrapper: HTMLElement,
  canvas: Canvas,
  { productWidth, productHeight, onGestureEnd }: TwoFingerOptions,
) {
  type Start = {
    target: FabricObject | null;
    distance: number;
    angle: number; // radian
    midX: number;
    midY: number;
    scale: number;
    objectAngle: number; // derajat
    center: Point;
  };
  let start: Start | null = null; // null = tidak sedang gerakan dua jari
  let changed = false;

  const measure = (touches: TouchList) => {
    const [a, b] = [touches[0], touches[1]];
    const dx = b.clientX - a.clientX;
    const dy = b.clientY - a.clientY;
    return {
      distance: Math.hypot(dx, dy),
      angle: Math.atan2(dy, dx),
      midX: (a.clientX + b.clientX) / 2,
      midY: (a.clientY + b.clientY) / 2,
    };
  };

  const onTouchStart = (e: TouchEvent) => {
    if (e.touches.length < 2) return; // satu jari: biarkan Fabric
    e.stopPropagation(); // jari kedua tidak dianggap seret baru oleh Fabric
    if (start) return; // jari ketiga dst. diabaikan
    const target = canvas.getActiveObject() ?? null;
    const m = measure(e.touches);
    start = {
      target,
      ...m,
      scale: target?.scaleX ?? 1,
      objectAngle: target?.angle ?? 0,
      center: target?.getCenterPoint() ?? new Point(0, 0),
    };
    changed = false;
  };

  const onTouchMove = (e: TouchEvent) => {
    if (!start) return;
    e.stopPropagation(); // seret satu jari Fabric tidak ikut jalan
    e.preventDefault();
    const { target } = start;
    // Satu jari sudah diangkat: abaikan sampai semua jari lepas
    if (!target || e.touches.length < 2 || start.distance === 0) return;

    const m = measure(e.touches);
    const longestSide = Math.max(target.width, target.height);
    const longestProduct = Math.max(productWidth, productHeight);
    const minScale = (longestProduct * PINCH_MIN_RATIO) / longestSide;
    const maxScale = (longestProduct * PINCH_MAX_RATIO) / longestSide;
    const scale = Math.min(
      Math.max(start.scale * (m.distance / start.distance), minScale),
      maxScale,
    );
    const angle =
      (start.objectAngle + ((m.angle - start.angle) * 180) / Math.PI) % 360;
    // Geseran jari (px layar) dibagi zoom = geseran di koordinat produk
    const zoom = canvas.getZoom();
    const center = new Point(
      start.center.x + (m.midX - start.midX) / zoom,
      start.center.y + (m.midY - start.midY) / zoom,
    );

    target.set({ scaleX: scale, scaleY: scale, angle });
    target.setPositionByOrigin(center, "center", "center");
    target.setCoords();
    canvas.requestRenderAll();
    changed = true;
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (!start || e.touches.length > 0) return;
    // Semua jari lepas. Event ini tetap diteruskan agar Fabric
    // membereskan seret jari pertamanya.
    start = null;
    if (changed) onGestureEnd();
  };

  const options = { capture: true, passive: false } as const;
  wrapper.addEventListener("touchstart", onTouchStart, options);
  wrapper.addEventListener("touchmove", onTouchMove, options);
  wrapper.addEventListener("touchend", onTouchEnd, options);
  wrapper.addEventListener("touchcancel", onTouchEnd, options);
  return () => {
    wrapper.removeEventListener("touchstart", onTouchStart, options);
    wrapper.removeEventListener("touchmove", onTouchMove, options);
    wrapper.removeEventListener("touchend", onTouchEnd, options);
    wrapper.removeEventListener("touchcancel", onTouchEnd, options);
  };
}

export function useFabric({
  width,
  height,
  wrapX = false,
  onAfterRender,
}: UseFabricOptions) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Simpan callback terbaru tanpa membuat ulang kanvas
  const onAfterRenderRef = useRef(onAfterRender);
  useEffect(() => {
    onAfterRenderRef.current = onAfterRender;
  }, [onAfterRender]);
  const canvasRef = useRef<Canvas | null>(null);
  const historyRef = useRef<string[]>([]); // snapshot JSON kanvas
  const isRestoringRef = useRef(false);
  const isDuplicatingRef = useRef(false); // cegah salinan ganda saat klik beruntun
  const isReplacingRef = useRef(false); // cegah penggantian ganda saat ketukan beruntun
  // Timer undo geseran yang masih menunggu (lihat nudge)
  const nudgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sesi mengetik di panel Teks: objek yang diubah dan isi sebelum diubah
  const textEditRef = useRef<{ obj: IText; original: string } | null>(null);

  // Mode ketik langsung di kanvas: isi dan titik tengah saat mulai mengetik
  const inlineEditRef = useRef<{ obj: IText; original: string; center: Point } | null>(null);

  const [selectedKind, setSelectedKind] = useState<SelectedKind>(null);
  const [textProps, setTextProps] = useState<TextProps | null>(null); // teks terpilih
  // Sesi pemilih "Warna lain" (warna huruf atau garis tepi): objek, sifat
  // yang diubah, dan warna sebelum diseret
  const colorSessionRef = useRef<{
    obj: IText;
    prop: TextColorProp;
    original: unknown;
  } | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [counts, setCounts] = useState<ObjectCounts>({ photos: 0, texts: 0 });
  const hasSelection = selectedKind !== null;
  const objectCount = counts.photos + counts.texts;

  // Simpan keadaan kanvas setelah setiap perubahan
  const saveHistory = useCallback(() => {
    // Snapshot ini sudah memuat geseran terakhir; batalkan simpanan geser
    // yang masih menunggu agar tidak tercatat dua kali
    if (nudgeTimerRef.current) {
      clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = null;
    }
    const canvas = canvasRef.current;
    if (!canvas || isRestoringRef.current) return;
    const history = historyRef.current;
    history.push(JSON.stringify(canvas.toObject()));
    // keadaan awal + 20 perubahan
    if (history.length > MAX_UNDO + 1) history.shift();
    setCanUndo(history.length > 1);
    setCounts(countObjects(canvas));
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    // Elemen <canvas> dibuat baru setiap inisialisasi, karena dispose()
    // berjalan async dan elemen lama tidak boleh dipakai ulang.
    const el = document.createElement("canvas");
    wrapper.appendChild(el);

    const canvas = new WrapCanvas(el, {
      width,
      height,
      backgroundColor: CANVAS_THEME.background,
      preserveObjectStacking: true, // memilih foto tidak mengubah urutan
      selection: false, // satu foto dipilih sekaligus
      // Tumbler: sambungan tetap digambar walau foto aslinya sedang di luar
      // layar saat diseret (objek sedikit, jadi tetap ringan)
      skipOffscreen: !wrapX,
    });
    canvas.wrapWidth = wrapX ? width : 0;
    canvasRef.current = canvas;
    historyRef.current = [JSON.stringify(canvas.toObject())];
    setCanUndo(false);
    setCounts({ photos: 0, texts: 0 });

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

    const updateSelection = () => {
      const active = canvas.getActiveObject();
      setSelectedKind(kindOf(active));
      setTextProps(active instanceof IText ? readTextProps(active) : null);
    };
    canvas.on("selection:created", updateSelection);
    canvas.on("selection:updated", updateSelection);
    canvas.on("selection:cleared", updateSelection);
    // Tumbler: setelah foto dilepas, bagian utamanya dipindah ke dalam kanvas
    // (lihat normalizeWrap). Dijalankan sebelum undo disimpan.
    const normalize = (obj: FabricObject | undefined) => {
      if (wrapX && obj) normalizeWrap(obj, width);
    };

    // geser, ubah ukuran, putar
    let ignoreModified = false;
    canvas.on("object:modified", ({ target }) => {
      normalize(target);
      if (!ignoreModified) saveHistory();
    });

    // Gerakan dua jari di layar sentuh. Saat selesai, undo disimpan SEKALI;
    // "object:modified" dari seret jari pertama yang dibereskan Fabric pada
    // event yang sama diabaikan agar tidak tercatat dua kali.
    const detachGesture = attachTwoFingerGesture(wrapper, canvas, {
      productWidth: width,
      productHeight: height,
      onGestureEnd: () => {
        normalize(canvas.getActiveObject());
        saveHistory();
        ignoreModified = true;
        setTimeout(() => {
          ignoreModified = false;
        }, 0);
      },
    });
    // Mengetik langsung di kanvas (Langkah 25). Fabric memakai textarea
    // tersembunyi; saat selesai dan isi berubah, Fabric sendiri memanggil
    // "object:modified", jadi satu sesi mengetik = satu langkah undo.
    canvas.on("text:editing:entered", ({ target }) => {
      inlineEditRef.current = {
        obj: target,
        original: target.text,
        center: target.getCenterPoint(),
      };
      if (target.hiddenTextarea) target.hiddenTextarea.maxLength = TEXT_MAX_LENGTH;
    });
    canvas.on("text:changed", ({ target }) => {
      const edit = inlineEditRef.current;
      // Titik tengah tetap: teks tumbuh ke kiri dan kanan (sama seperti panel)
      if (edit?.obj === target) {
        target.setPositionByOrigin(edit.center, "center", "center");
        target.setCoords();
      }
      if (canvas.getActiveObject() === target) setTextProps(readTextProps(target));
    });
    canvas.on("text:editing:exited", ({ target }) => {
      const edit = inlineEditRef.current;
      inlineEditRef.current = null;
      if (!edit || edit.obj !== target || target.text.trim() !== "") return;
      // Isi kosong tidak disimpan: kembali ke isi awal, dan
      // "object:modified" yang menyusul diabaikan agar tidak memakai slot undo
      target.set({ text: edit.original });
      target.setPositionByOrigin(edit.center, "center", "center");
      target.setCoords();
      canvas.requestRenderAll();
      if (canvas.getActiveObject() === target) setTextProps(readTextProps(target));
      ignoreModified = true;
      setTimeout(() => {
        ignoreModified = false;
      }, 0);
    });

    // Garis bantu tengah (Langkah 21). Saat foto digeser dan titik tengahnya
    // dekat garis tengah area cetak, foto menempel ke garis itu.
    // Gerakan dua jari tidak memicu "object:moving", jadi tidak menempel.
    const guides = { vertical: false, horizontal: false };
    canvas.on("object:moving", ({ target }) => {
      const threshold = SNAP_DISTANCE / canvas.getZoom(); // px layar -> koordinat produk
      const center = target.getCenterPoint();
      guides.vertical = Math.abs(center.x - width / 2) <= threshold;
      guides.horizontal = Math.abs(center.y - height / 2) <= threshold;
      if (guides.vertical || guides.horizontal) {
        target.setPositionByOrigin(
          new Point(
            guides.vertical ? width / 2 : center.x,
            guides.horizontal ? height / 2 : center.y,
          ),
          "center",
          "center",
        );
        target.setCoords();
      }
    });
    // Garis hilang saat foto dilepas
    canvas.on("mouse:up", () => {
      if (!guides.vertical && !guides.horizontal) return;
      guides.vertical = false;
      guides.horizontal = false;
      canvas.requestRenderAll();
    });
    // Garis digambar di lapisan ATAS Fabric (contextTop), bukan sebagai
    // objek: tidak masuk JSON undo, tekstur 3D, gambar preview, atau file
    // cetak (semuanya hanya membaca kanvas bawah). Lapisan atas dibersihkan
    // sebelum setiap render, lalu garis aktif digambar setelahnya.
    canvas.on("before:render", ({ ctx }) => {
      if (ctx !== canvas.getContext()) return; // render salinan (toCanvasElement)
      canvas.clearContext(canvas.contextTop);
    });
    canvas.on("after:render", ({ ctx }) => {
      if (ctx !== canvas.getContext()) return;
      if (!guides.vertical && !guides.horizontal) return;
      const top = canvas.contextTop;
      const zoom = canvas.getZoom();
      // Koordinat px layar (contextTop sudah diskalakan untuk layar retina)
      const displayWidth = width * zoom;
      const displayHeight = height * zoom;
      top.save();
      top.strokeStyle = CANVAS_THEME.guide;
      top.lineWidth = 1;
      top.setLineDash(GUIDE_DASH);
      top.beginPath();
      if (guides.vertical) {
        // +0.5 agar garis 1 px tajam (tepat di tengah piksel)
        const x = Math.round(displayWidth / 2) + 0.5;
        top.moveTo(x, 0);
        top.lineTo(x, displayHeight);
      }
      if (guides.horizontal) {
        const y = Math.round(displayHeight / 2) + 0.5;
        top.moveTo(0, y);
        top.lineTo(displayWidth, y);
      }
      top.stroke();
      top.restore();
    });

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
      detachGesture();
      if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = null;
      canvasRef.current = null;
      void canvas.dispose().then(() => el.remove());
    };
  }, [width, height, wrapX, saveHistory]);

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

  // Akhiri mode ketik di kanvas (jika sedang mengetik) agar ketikan
  // tersimpan ke undo SEBELUM aksi lain dijalankan.
  const exitTextEditing = useCallback(() => {
    const obj = canvasRef.current?.getActiveObject();
    if (obj instanceof IText && obj.isEditing) obj.exitEditing();
  }, []);

  // cascadeIndex: urutan foto saat beberapa foto diunggah sekaligus.
  // Foto ke-n digeser n x DUPLICATE_OFFSET ke kanan-bawah agar tidak menumpuk.
  const addImage = useCallback(
    async (url: string, cascadeIndex = 0) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      exitTextEditing();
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
      const offset = cascadeIndex * width * DUPLICATE_OFFSET;
      img.setPositionByOrigin(
        new Point(width / 2 + offset, height / 2 + offset),
        "center",
        "center",
      );
      canvas.add(img);
      img.setCoords();
      canvas.setActiveObject(img);
      canvas.requestRenderAll();
      saveHistory();
    },
    [width, height, saveHistory, exitTextEditing],
  );

  // Tambah teks (Langkah 25): "Teks Anda" di tengah area cetak, langsung
  // terpilih. Font ditunggu dulu agar ukuran teks diukur dengan font asli,
  // bukan font cadangan.
  const addText = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    exitTextEditing();
    // Font bawaan teks baru: Poppins lokal (DESIGN.md bagian 2)
    const fontFamily = getCanvasFont(DEFAULT_FONT_ID).family;
    await loadFont({ fontFamily, fontWeight: "normal", fontStyle: "normal" });
    if (canvasRef.current !== canvas) return; // kanvas sudah dibuang

    const text = new IText(TEXT_DEFAULT, {
      fontFamily,
      fontSize: Math.round(height * TEXT_SIZE_RATIO),
      fill: TEXT_THEME.defaultFill,
      textAlign: "center",
    });
    styleObject(text);
    text.setPositionByOrigin(new Point(width / 2, height / 2), "center", "center");
    canvas.add(text);
    text.setCoords();
    canvas.setActiveObject(text);
    canvas.requestRenderAll();
    saveHistory();
  }, [width, height, saveHistory, exitTextEditing]);

  // Teks yang sedang terpilih (null jika yang terpilih bukan teks)
  const getActiveText = useCallback(() => {
    const obj = canvasRef.current?.getActiveObject();
    return obj instanceof IText ? obj : null;
  }, []);

  // Pasang sifat teks dengan titik tengah tetap (ukuran teks bisa berubah
  // karena isi, font, atau tebal), lalu gambar ulang dan perbarui panel.
  // Tidak menyimpan undo; pemanggil yang menentukan.
  const applyTextChange = useCallback((obj: IText, change: TextChange) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const center = obj.getCenterPoint();
    obj.set(change); // ukuran dihitung ulang oleh Fabric
    syncCurvePath(obj); // teks melengkung: busur mengikuti panjang teks baru
    obj.setPositionByOrigin(center, "center", "center");
    obj.setCoords();
    canvas.requestRenderAll();
    if (canvas.getActiveObject() === obj) setTextProps(readTextProps(obj));
  }, []);

  // Isi teks terpilih diubah dari panel. Langsung digambar (3D ikut
  // berubah) tetapi BELUM masuk undo; undo disimpan di commitTextEdit.
  const updateText = useCallback(
    (value: string) => {
      const obj = getActiveText();
      if (!obj) return;
      let text = value.slice(0, TEXT_MAX_LENGTH);
      // Teks melengkung hanya satu baris: baris baru (misalnya dari tempel) dibuang
      if (getCurve(obj) !== 0) text = text.replace(/\n/g, " ");
      applyTextChange(obj, { text });
    },
    [getActiveText, applyTextChange],
  );

  // Kolom isi teks mendapat fokus: akhiri mode ketik di kanvas (jika ada),
  // lalu catat isi awal
  const beginTextEdit = useCallback(() => {
    exitTextEditing();
    const obj = canvasRef.current?.getActiveObject();
    textEditRef.current = obj instanceof IText ? { obj, original: obj.text } : null;
  }, [exitTextEditing]);

  // Kolom isi teks ditinggalkan: satu sesi mengetik = satu langkah undo.
  // Isi kosong tidak disimpan; teks kembali ke isi awal.
  const commitTextEdit = useCallback(() => {
    const canvas = canvasRef.current;
    const edit = textEditRef.current;
    textEditRef.current = null;
    if (!canvas || !edit) return;
    const { obj, original } = edit;
    if (!canvas.getObjects().includes(obj)) return; // sudah dihapus

    if (obj.text.trim() === "") {
      applyTextChange(obj, { text: original });
      return;
    }
    if (obj.text !== original) saveHistory();
  }, [saveHistory, applyTextChange]);

  // Objek masih ada di kanvas yang sama (setelah menunggu font dimuat)
  const isStillOnCanvas = useCallback((canvas: Canvas, obj: FabricObject) => {
    return canvasRef.current === canvas && canvas.getObjects().includes(obj);
  }, []);

  // Ganti font teks terpilih (Langkah 26). Font dimuat dulu, baru dipasang,
  // dengan titik tengah tetap. Satu langkah undo; font sama = tanpa efek.
  // Font tanpa file tebal/miring: gaya itu dilepas dalam langkah undo yang
  // sama (Langkah 27), supaya browser tidak membuat tebal/miring palsu.
  const setFont = useCallback(
    async (fontId: string) => {
      const canvas = canvasRef.current;
      const obj = getActiveText();
      if (!canvas || !obj) return;
      exitTextEditing();
      const font = getCanvasFont(fontId);
      if (obj.fontFamily === font.family) return;

      const change: TextChange = { fontFamily: font.family };
      if (!font.hasBold) change.fontWeight = "normal";
      if (!font.hasItalic) change.fontStyle = "normal";
      await loadFont({
        fontFamily: font.family,
        fontWeight: change.fontWeight ?? obj.fontWeight,
        fontStyle: change.fontStyle ?? obj.fontStyle,
      });
      if (!isStillOnCanvas(canvas, obj)) return;

      applyTextChange(obj, change);
      saveHistory();
    },
    [saveHistory, exitTextEditing, getActiveText, applyTextChange, isStillOnCanvas],
  );

  // Warna dari kotak palet, untuk huruf (Langkah 27) atau garis tepi
  // (Langkah 28, hanya saat garis tepi menyala). Satu langkah undo.
  const setTextColor = useCallback(
    (prop: TextColorProp, color: string) => {
      const obj = getActiveText();
      if (!obj) return;
      exitTextEditing();
      colorSessionRef.current = null;
      if (prop === "stroke" && !obj.stroke) return;
      if (sameColor(obj[prop], color)) return;
      applyTextChange(obj, { [prop]: color });
      saveHistory();
    },
    [saveHistory, exitTextEditing, getActiveText, applyTextChange],
  );

  // "Warna lain" (<input type="color">): selama diseret hanya pratinjau,
  // undo disimpan SEKALI saat pemilih ditutup (commitTextColor).
  const previewTextColor = useCallback(
    (prop: TextColorProp, color: string) => {
      const obj = getActiveText();
      if (!obj) return;
      exitTextEditing();
      if (prop === "stroke" && !obj.stroke) return;
      const session = colorSessionRef.current;
      if (session?.obj !== obj || session.prop !== prop) {
        colorSessionRef.current = { obj, prop, original: obj[prop] };
      }
      applyTextChange(obj, { [prop]: color });
    },
    [exitTextEditing, getActiveText, applyTextChange],
  );

  const commitTextColor = useCallback(() => {
    const canvas = canvasRef.current;
    const session = colorSessionRef.current;
    colorSessionRef.current = null;
    if (!canvas || !session || !isStillOnCanvas(canvas, session.obj)) return;
    const { obj, prop, original } = session;
    const current = obj[prop];
    if (typeof current === "string" && sameColor(original, current)) return;
    saveHistory();
  }, [saveHistory, isStillOnCanvas]);

  // Garis tepi huruf (Langkah 28). Menyala: Putih, Sedang, digambar di
  // BELAKANG isi huruf (paintFirst "stroke") agar huruf tidak menipis;
  // sudut garis membulat agar huruf runcing (V, M, A) tidak berduri.
  // Mati: stroke null. Satu langkah undo.
  const toggleOutline = useCallback(() => {
    const obj = getActiveText();
    if (!obj) return;
    exitTextEditing();
    colorSessionRef.current = null;
    const { defaultColor, defaultWidth, widthRatios } = TEXT_THEME.outline;
    applyTextChange(
      obj,
      obj.stroke
        ? { stroke: null, strokeWidth: 1 } // 1 = bawaan Fabric
        : {
            stroke: defaultColor,
            strokeWidth: obj.fontSize * widthRatios[defaultWidth],
            paintFirst: "stroke",
            strokeLineJoin: "round",
          },
    );
    saveHistory();
  }, [saveHistory, exitTextEditing, getActiveText, applyTextChange]);

  // Ketebalan garis tepi: rasio x ukuran huruf. strokeUniform tidak dipakai,
  // jadi garis ikut membesar/mengecil saat teks diperbesar. Satu langkah undo.
  const setOutlineWidth = useCallback(
    (width: OutlineWidth) => {
      const obj = getActiveText();
      if (!obj || !obj.stroke) return;
      exitTextEditing();
      if (readOutlineWidth(obj) === width) return;
      applyTextChange(obj, {
        strokeWidth: obj.fontSize * TEXT_THEME.outline.widthRatios[width],
      });
      saveHistory();
    },
    [saveHistory, exitTextEditing, getActiveText, applyTextChange],
  );

  // Tebal / Miring (Langkah 27). Nonaktif untuk font tanpa file gaya itu.
  // File gaya dimuat dulu, baru dipasang. Satu langkah undo.
  const toggleTextStyle = useCallback(
    async (style: "bold" | "italic") => {
      const canvas = canvasRef.current;
      const obj = getActiveText();
      if (!canvas || !obj) return;
      exitTextEditing();
      const font = getCanvasFont(findFontIdByFamily(obj.fontFamily) ?? DEFAULT_FONT_ID);
      const props = readTextProps(obj);
      const change: TextChange =
        style === "bold"
          ? { fontWeight: props.bold ? "normal" : "bold" }
          : { fontStyle: props.italic ? "normal" : "italic" };
      const turningOn = style === "bold" ? !props.bold : !props.italic;
      if (turningOn && !(style === "bold" ? font.hasBold : font.hasItalic)) return;

      await loadFont({
        fontFamily: obj.fontFamily,
        fontWeight: change.fontWeight ?? obj.fontWeight,
        fontStyle: change.fontStyle ?? obj.fontStyle,
      });
      if (!isStillOnCanvas(canvas, obj)) return;
      applyTextChange(obj, change);
      saveHistory();
    },
    [saveHistory, exitTextEditing, getActiveText, applyTextChange, isStillOnCanvas],
  );

  const toggleBold = useCallback(() => toggleTextStyle("bold"), [toggleTextStyle]);
  const toggleItalic = useCallback(() => toggleTextStyle("italic"), [toggleTextStyle]);

  // Lengkung (Langkah 29): slider diseret = pratinjau tanpa undo; undo
  // disimpan SEKALI saat slider dilepas (commitCurve). Hanya teks satu baris.
  const curveSessionRef = useRef<{ obj: IText; original: number } | null>(null);

  const previewCurve = useCallback(
    (value: number) => {
      const obj = getActiveText();
      if (!obj || obj.text.includes("\n")) return;
      exitTextEditing();
      if (curveSessionRef.current?.obj !== obj) {
        curveSessionRef.current = { obj, original: getCurve(obj) };
      }
      const curve = Math.round(Math.min(Math.max(value, CURVE_MIN), CURVE_MAX));
      obj.set("curve", curve);
      applyTextChange(obj, {}); // busur dihitung ulang, titik tengah tetap
    },
    [exitTextEditing, getActiveText, applyTextChange],
  );

  const commitCurve = useCallback(() => {
    const canvas = canvasRef.current;
    const session = curveSessionRef.current;
    curveSessionRef.current = null;
    if (!canvas || !session || !isStillOnCanvas(canvas, session.obj)) return;
    if (getCurve(session.obj) !== session.original) saveHistory();
  }, [saveHistory, isStillOnCanvas]);

  // Rata kiri / tengah / kanan (Langkah 27); terlihat pada teks beberapa
  // baris. Satu langkah undo; perataan sama = tanpa efek.
  const setTextAlign = useCallback(
    (align: TextAlign) => {
      const obj = getActiveText();
      if (!obj) return;
      exitTextEditing();
      if (obj.textAlign === align) return;
      applyTextChange(obj, { textAlign: align });
      saveHistory();
    },
    [saveHistory, exitTextEditing, getActiveText, applyTextChange],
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

  // Foto dihapus dari galeri: hapus juga SEMUA salinannya di kanvas
  // (hasil Duplikat memakai src yang sama). Satu langkah undo.
  const removeImagesBySrc = useCallback(
    (url: string) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const matches = canvas
        .getObjects()
        .filter((obj) => obj instanceof FabricImage && obj.getSrc() === url);
      if (matches.length === 0) return; // tidak ada di kanvas: tanpa undo

      const active = canvas.getActiveObject();
      if (active && matches.includes(active)) canvas.discardActiveObject();
      canvas.remove(...matches);
      canvas.requestRenderAll();
      saveHistory();
    },
    [saveHistory],
  );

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

  // Duplikat (Langkah 18): salinan objek terpilih, sedikit bergeser,
  // di lapisan paling depan, lalu langsung terpilih.
  const duplicate = useCallback(async () => {
    const canvas = canvasRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj || isDuplicatingRef.current) return;

    isDuplicatingRef.current = true;
    try {
      const copy = await obj.clone(); // async di Fabric 7
      if (canvasRef.current !== canvas) return; // kanvas sudah dibuang
      // Geser dalam koordinat ASLI produk (bukan piksel layar)
      const offset = width * DUPLICATE_OFFSET;
      copy.set({ left: obj.left + offset, top: obj.top + offset });
      styleObject(copy); // gaya pegangan tidak ikut tersalin
      canvas.add(copy); // add() menaruhnya paling depan
      copy.setCoords();
      canvas.setActiveObject(copy);
      canvas.requestRenderAll();
      saveHistory();
    } finally {
      isDuplicatingRef.current = false;
    }
  }, [width, saveHistory]);

  // Cermin kiri-kanan (Langkah 18). Titik tengah, ukuran, dan putaran tetap;
  // flipX ikut tersimpan di JSON, jadi undo otomatis benar.
  const flipHorizontal = useCallback(() => {
    const canvas = canvasRef.current;
    const obj = canvas?.getActiveObject();
    if (!canvas || !obj) return;
    obj.set("flipX", !obj.flipX);
    obj.setCoords();
    canvas.requestRenderAll();
    saveHistory();
  }, [saveHistory]);

  // Isi / Pas di area cetak (Langkah 19). Putaran kembali ke 0, skala
  // seragam (tidak melar), foto di tengah. "fill" = menutupi seluruh area
  // (sebagian foto terpotong), "fit" = foto utuh di dalam area.
  const scaleToPrintArea = useCallback(
    (mode: "fill" | "fit") => {
      const canvas = canvasRef.current;
      const obj = canvas?.getActiveObject();
      if (!canvas || !obj) return;
      const ratioX = width / obj.width;
      const ratioY = height / obj.height;
      const scale = mode === "fill" ? Math.max(ratioX, ratioY) : Math.min(ratioX, ratioY);
      obj.set({ angle: 0, scaleX: scale, scaleY: scale }); // flipX tetap
      obj.setPositionByOrigin(new Point(width / 2, height / 2), "center", "center");
      obj.setCoords();
      canvas.requestRenderAll();
      saveHistory();
    },
    [width, height, saveHistory],
  );

  const fillPrintArea = useCallback(() => scaleToPrintArea("fill"), [scaleToPrintArea]);
  const fitPrintArea = useCallback(() => scaleToPrintArea("fit"), [scaleToPrintArea]);

  // Ratakan foto terpilih ke tepi atau tengah area cetak (menu Posisi).
  // getBoundingRect() di Fabric 7 dihitung dari aCoords: koordinat ASLI
  // produk (tanpa zoom), sudah termasuk putaran.
  const align = useCallback(
    (position: AlignPosition) => {
      const canvas = canvasRef.current;
      const obj = canvas?.getActiveObject();
      if (!canvas || !obj) return;
      obj.setCoords();
      const rect = obj.getBoundingRect();

      let dx = 0;
      let dy = 0;
      if (position === "left") dx = -rect.left;
      if (position === "centerH") dx = width / 2 - (rect.left + rect.width / 2);
      if (position === "right") dx = width - (rect.left + rect.width);
      if (position === "top") dy = -rect.top;
      if (position === "centerV") dy = height / 2 - (rect.top + rect.height / 2);
      if (position === "bottom") dy = height - (rect.top + rect.height);

      // Sudah rata: jangan menghabiskan slot undo
      if (Math.abs(dx) < ALIGN_EPSILON && Math.abs(dy) < ALIGN_EPSILON) return;

      obj.set({ left: obj.left + dx, top: obj.top + dy });
      obj.setCoords();
      canvas.requestRenderAll();
      saveHistory();
    },
    [width, height, saveHistory],
  );

  // Ganti foto terpilih dengan foto lain dari galeri (Langkah 20).
  // Titik tengah, putaran, cermin, dan urutan lapisan sama dengan foto lama;
  // skala seragam sehingga sisi terpanjang tampilnya sama (tidak melar).
  const replaceSelected = useCallback(
    async (url: string) => {
      const canvas = canvasRef.current;
      const old = canvas?.getActiveObject();
      if (!canvas || !(old instanceof FabricImage) || isReplacingRef.current) return;
      if (old.getSrc() === url) return; // foto yang sama: tanpa efek, tanpa undo

      isReplacingRef.current = true;
      try {
        const img = await FabricImage.fromURL(url);
        if (canvasRef.current !== canvas) return; // kanvas sudah dibuang

        // Sisi terpanjang tampil foto lama (sebelum diputar)
        const oldLongest = Math.max(old.getScaledWidth(), old.getScaledHeight());
        const scale = oldLongest / Math.max(img.width, img.height);
        img.set({
          scaleX: scale,
          scaleY: scale,
          angle: old.angle,
          flipX: old.flipX,
          flipY: old.flipY,
        });
        styleObject(img);
        img.setPositionByOrigin(old.getCenterPoint(), "center", "center");

        // Ganti di posisi lapisan yang sama (bukan ke paling depan)
        const index = canvas.getObjects().indexOf(old);
        canvas.remove(old);
        canvas.insertAt(index, img);
        img.setCoords();
        canvas.setActiveObject(img);
        canvas.requestRenderAll();
        saveHistory();
      } finally {
        isReplacingRef.current = false;
      }
    },
    [saveHistory],
  );

  // Geser foto terpilih dx/dy langkah (Langkah: 1% lebar kanvas). Undo
  // disimpan sekali setelah jeda, jadi rentetan ketukan atau tekan-tahan
  // = satu langkah undo. Tumbler: sambungan tepi tetap berlaku.
  const nudge = useCallback(
    (dx: number, dy: number) => {
      const canvas = canvasRef.current;
      const obj = canvas?.getActiveObject();
      if (!canvas || !obj) return;
      const step = width * NUDGE_STEP;
      obj.set({ left: obj.left + dx * step, top: obj.top + dy * step });
      obj.setCoords();
      if (wrapX) normalizeWrap(obj, width);
      canvas.requestRenderAll();

      if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = setTimeout(() => {
        nudgeTimerRef.current = null;
        saveHistory();
      }, NUDGE_COMMIT_MS);
    },
    [width, wrapX, saveHistory],
  );

  const undo = useCallback(async () => {
    const canvas = canvasRef.current;
    const history = historyRef.current;
    // Sedang mengetik di kanvas: simpan ketikan dulu, supaya Undo hanya
    // membatalkan ketikan itu
    exitTextEditing();
    // Geseran yang belum tersimpan dicatat dulu, supaya Undo tepat setelah
    // menggeser membatalkan geseran itu
    if (nudgeTimerRef.current) saveHistory();
    if (!canvas || history.length < 2 || isRestoringRef.current) return;

    history.pop(); // buang keadaan sekarang
    isRestoringRef.current = true;
    try {
      // Gaya pegangan tidak ikut tersimpan di JSON, jadi dipasang lagi
      await canvas.loadFromJSON(history[history.length - 1], (_, obj) => {
        styleObject(obj as FabricObject);
      });
      // Font semua teks dipastikan siap sebelum digambar (biasanya sudah
      // dimuat karena pernah dipakai, jadi tidak terasa)
      await Promise.all(
        canvas
          .getObjects()
          .filter((obj): obj is IText => obj instanceof IText)
          .map((text) => loadFont(text)),
      );
    } finally {
      isRestoringRef.current = false;
    }
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    setSelectedKind(null);
    setTextProps(null);
    setCanUndo(history.length > 1);
    setCounts(countObjects(canvas));
  }, [saveHistory, exitTextEditing]);

  // File cetak resolusi penuh (Langkah 10)
  const exportPrint = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) throw new Error("Kanvas belum siap.");
    exitTextEditing();
    return exportCanvasPrint(canvas);
  }, [exitTextEditing]);

  // Gambar kecil untuk ringkasan desain di drawer (Langkah 17).
  // Garis seleksi tidak ikut (toDataURL melewatinya). Kosong jika kanvas belum siap.
  const exportThumbnail = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvas.getWidth() === 0) return "";
    exitTextEditing();
    return canvas.toDataURL({
      format: "png",
      multiplier: THUMBNAIL_WIDTH / canvas.getWidth(),
    });
  }, [exitTextEditing]);

  return {
    wrapperRef,
    addImage,
    addText,
    updateText,
    beginTextEdit,
    commitTextEdit,
    exitTextEditing,
    setFont,
    setTextColor,
    previewTextColor,
    commitTextColor,
    toggleOutline,
    setOutlineWidth,
    toggleBold,
    toggleItalic,
    setTextAlign,
    previewCurve,
    commitCurve,
    remove,
    removeImagesBySrc,
    bringToFront,
    sendToBack,
    duplicate,
    flipHorizontal,
    fillPrintArea,
    fitPrintArea,
    align,
    replaceSelected,
    nudge,
    undo,
    exportPrint,
    exportThumbnail,
    hasSelection,
    selectedKind,
    textProps,
    canUndo,
    counts,
  };
}
