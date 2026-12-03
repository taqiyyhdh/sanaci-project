import type { Canvas } from "fabric";
import type { Camera, Scene, WebGLRenderer } from "three";
import { PerspectiveCamera, Vector2 } from "three";
import { PREVIEW_THEME } from "@/constants/theme";
import { MAX_EXPORT_SIZE } from "@/utils/imageValidation";

// Ekspor kanvas 2D (file cetak) dan screenshot 3D (preview), PRD bagian 8 dan 11.
// Hanya dipakai di browser.

// Jika PNG terlalu besar, turunkan resolusi sedikit (tetap PNG, PRD bagian 11)
const PRINT_SCALE_STEPS = [1, 0.85, 0.7];

// Ukuran tiap kotak sudut di preview 3D (px); grid 2x2 + strip bawah -> 2048 x (2048 + 82).
// Jika PNG > 5 MB, diulang dengan kotak lebih kecil.
const PREVIEW_CELL_SIZES = [1024, 768];

export class ExportTooLargeError extends Error {
  constructor() {
    super("Hasil ekspor melebihi 5 MB.");
    this.name = "ExportTooLargeError";
  }
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}

/**
 * File cetak: gambar datar kanvas Fabric dalam resolusi PENUH produk
 * (misalnya 2200x1050). Kanvas ditampilkan dengan zoom < 1, jadi
 * multiplier = 1 / zoom mengembalikan ukuran aslinya.
 * Garis seleksi tidak ikut (toDataURL menggambar salinan tanpa kontrol).
 */
export async function exportPrint(canvas: Canvas): Promise<Blob> {
  const fullMultiplier = 1 / canvas.getZoom();

  for (const step of PRINT_SCALE_STEPS) {
    const dataUrl = canvas.toDataURL({
      format: "png",
      multiplier: fullMultiplier * step,
    });
    const blob = await dataUrlToBlob(dataUrl);
    if (blob.size <= MAX_EXPORT_SIZE) return blob;
  }
  throw new ExportTooLargeError();
}

// Empat sudut kamera mengelilingi gelas (derajat pada sumbu Y), disusun
// grid 2x2: baris atas Depan | Kanan, baris bawah Belakang | Kiri.
// 0 = kamera di +Z (depan), 90 = kamera di +X (kanan, sisi gagang mug).
const PREVIEW_VIEWS = [
  { label: "Depan", angleDeg: 0 },
  { label: "Kanan", angleDeg: 90 },
  { label: "Belakang", angleDeg: 180 },
  { label: "Kiri", angleDeg: 270 },
] as const;
const GRID_COLUMNS = 2;

// Ukuran relatif terhadap sisi kotak sudut (cellSize)
const LABEL_FONT_RATIO = 0.045; // teks pil label
const DIVIDER_RATIO = 0.004; // tebal garis pemisah (±4 px di kotak 1024)
const FOOTER_HEIGHT_RATIO = 0.08; // tinggi strip bawah
const FOOTER_FONT_RATIO = 0.034; // teks strip bawah
const STORE_NAME = "Sanaci Project";

type CaptureOptions = {
  gl: WebGLRenderer;
  scene: Scene;
  camera: Camera;
  // Posisi kamera awal [x, y, z]; jarak dan tingginya dipakai untuk keempat sudut
  cameraPosition: readonly [number, number, number];
  // Titik pandang kamera = tengah gelas (Langkah 31: gelas setinggi apa pun utuh)
  target: readonly [number, number, number];
  productName: string; // ditulis di strip bawah
};

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Gagal membuat gambar."))),
      "image/png",
    );
  });
}

// Label sudut berbentuk pil (latar brand, teks emas) di pojok kiri atas kotak
function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  cellSize: number,
) {
  const fontSize = Math.round(cellSize * LABEL_FONT_RATIO);
  const paddingY = Math.round(fontSize * 0.45);
  const paddingX = Math.round(fontSize * 0.8);
  ctx.font = `600 ${fontSize}px sans-serif`;
  ctx.textBaseline = "middle";
  const width = ctx.measureText(text).width + paddingX * 2;
  const height = fontSize + paddingY * 2;
  const left = x + fontSize;
  const top = y + fontSize;

  ctx.fillStyle = PREVIEW_THEME.labelBackground;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, height / 2); // sudut bulat penuh
  ctx.fill();

  ctx.fillStyle = PREVIEW_THEME.labelText;
  ctx.fillText(text, left + paddingX, top + height / 2);
}

// Strip bawah: "Sanaci Project · {nama produk}"
function drawFooter(
  ctx: CanvasRenderingContext2D,
  productName: string,
  top: number,
  width: number,
  height: number,
  cellSize: number,
) {
  ctx.fillStyle = PREVIEW_THEME.stripBackground;
  ctx.fillRect(0, top, width, height);

  const fontSize = Math.round(cellSize * FOOTER_FONT_RATIO);
  const left = fontSize * 1.2;
  const middle = top + height / 2;
  ctx.textBaseline = "middle";

  ctx.font = `700 ${fontSize}px sans-serif`;
  ctx.fillStyle = PREVIEW_THEME.stripTitle;
  ctx.fillText(STORE_NAME, left, middle);
  const titleWidth = ctx.measureText(STORE_NAME).width;

  ctx.font = `500 ${fontSize}px sans-serif`;
  ctx.fillStyle = PREVIEW_THEME.stripText;
  ctx.fillText(` · ${productName}`, left + titleWidth, middle);
}

// Render keempat sudut lalu susun di satu kanvas 2D, ditambah strip bawah
function renderGrid(
  { gl, scene, camera, cameraPosition, target, productName }: CaptureOptions,
  cellSize: number,
): HTMLCanvasElement {
  const rows = Math.ceil(PREVIEW_VIEWS.length / GRID_COLUMNS);
  const gridHeight = cellSize * rows;
  const footerHeight = Math.round(cellSize * FOOTER_HEIGHT_RATIO);
  const output = document.createElement("canvas");
  output.width = cellSize * GRID_COLUMNS;
  output.height = gridHeight + footerHeight;
  const ctx = output.getContext("2d");
  if (!ctx) throw new Error("Kanvas 2D tidak tersedia.");

  // Latar hijau muda di area grid (latar scene 3D transparan)
  ctx.fillStyle = PREVIEW_THEME.cellBackground;
  ctx.fillRect(0, 0, output.width, gridHeight);

  const [x, y, z] = cameraPosition;
  const distance = Math.hypot(x, z); // jarak mendatar kamera ke sumbu gelas

  gl.setPixelRatio(1);
  gl.setSize(cellSize, cellSize, false); // false: ukuran CSS tidak diubah

  PREVIEW_VIEWS.forEach((view, index) => {
    const angle = (view.angleDeg * Math.PI) / 180;
    camera.position.set(distance * Math.sin(angle), y, distance * Math.cos(angle));
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateMatrixWorld();
    gl.render(scene, camera);

    // drawImage menyalin isi kanvas WebGL saat itu juga
    const cellX = (index % GRID_COLUMNS) * cellSize;
    const cellY = Math.floor(index / GRID_COLUMNS) * cellSize;
    ctx.drawImage(gl.domElement, cellX, cellY, cellSize, cellSize);
    drawLabel(ctx, view.label, cellX, cellY, cellSize);
  });

  // Garis pemisah antarkotak (krem), hanya di area grid
  ctx.strokeStyle = PREVIEW_THEME.divider;
  ctx.lineWidth = Math.max(2, Math.round(cellSize * DIVIDER_RATIO));
  for (let col = 1; col < GRID_COLUMNS; col++) {
    ctx.beginPath();
    ctx.moveTo(col * cellSize, 0);
    ctx.lineTo(col * cellSize, gridHeight);
    ctx.stroke();
  }
  for (let row = 1; row < rows; row++) {
    ctx.beginPath();
    ctx.moveTo(0, row * cellSize);
    ctx.lineTo(output.width, row * cellSize);
    ctx.stroke();
  }

  drawFooter(ctx, productName, gridHeight, output.width, footerHeight, cellSize);
  return output;
}

/**
 * Preview 3D: gelas dari empat sudut (Depan, Kanan, Belakang, Kiri) dalam
 * satu PNG grid 2x2 bertema Sanaci, ditambah strip bawah
 * "Sanaci Project · {nama produk}". Sudut kamera tetap, tidak bergantung
 * pada sudut yang sedang dilihat pelanggan. Setelah selesai, ukuran kanvas dan posisi kamera
 * dikembalikan. Ukuran tetap ini juga membuat hasilnya benar walau tab
 * "Preview 3D" sedang tersembunyi di HP. `preserveDrawingBuffer: true`
 * di <Canvas> mencegah hasil hitam.
 */
export async function capturePreview(options: CaptureOptions): Promise<Blob> {
  const { gl, camera } = options;

  // Simpan keadaan sekarang (ukuran bisa 0x0 jika tab tersembunyi)
  const previousSize = gl.getSize(new Vector2());
  const previousPixelRatio = gl.getPixelRatio();
  const previousPosition = camera.position.clone();
  const previousQuaternion = camera.quaternion.clone();
  const perspective = camera instanceof PerspectiveCamera ? camera : null;
  const previousAspect = perspective?.aspect;

  if (perspective) {
    perspective.aspect = 1; // kotak persegi
    perspective.updateProjectionMatrix();
  }

  try {
    for (const cellSize of PREVIEW_CELL_SIZES) {
      const blob = await canvasToBlob(renderGrid(options, cellSize));
      if (blob.size <= MAX_EXPORT_SIZE) return blob;
    }
    throw new ExportTooLargeError();
  } finally {
    gl.setPixelRatio(previousPixelRatio);
    gl.setSize(previousSize.x, previousSize.y, false);
    camera.position.copy(previousPosition);
    camera.quaternion.copy(previousQuaternion);
    camera.updateMatrixWorld();
    if (perspective && previousAspect !== undefined) {
      perspective.aspect = previousAspect;
      perspective.updateProjectionMatrix();
    }
  }
}
