import type { Canvas } from "fabric";
import type { Camera, Scene, WebGLRenderer } from "three";
import { PerspectiveCamera, Vector2 } from "three";
import { PREVIEW_THEME } from "@/constants/theme";
import { MAX_EXPORT_SIZE } from "@/utils/imageValidation";

// Ekspor kanvas 2D (file cetak) dan screenshot 3D (preview), PRD bagian 8 dan 11.
// Hanya dipakai di browser.

// Jika PNG terlalu besar, turunkan resolusi sedikit (tetap PNG, PRD bagian 11)
const PRINT_SCALE_STEPS = [1, 0.85, 0.7];

// Ukuran tiap kotak sudut di preview 3D (px); grid 2x2 -> 2048x2048.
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
 * Garis seleksi tidak ikut (digambar di kanvas atas, bukan di hasil ekspor).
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

type CaptureOptions = {
  gl: WebGLRenderer;
  scene: Scene;
  camera: Camera;
  // Posisi kamera awal [x, y, z]; jarak dan tingginya dipakai untuk keempat sudut
  cameraPosition: readonly [number, number, number];
};

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Gagal membuat gambar."))),
      "image/png",
    );
  });
}

// Label sudut di pojok kiri atas kotak
function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  cellSize: number,
) {
  const fontSize = Math.round(cellSize * 0.045);
  const padding = Math.round(fontSize * 0.5);
  ctx.font = `600 ${fontSize}px sans-serif`;
  ctx.textBaseline = "top";
  const width = ctx.measureText(text).width + padding * 2;
  const height = fontSize + padding * 2;
  const left = x + padding * 2;
  const top = y + padding * 2;

  ctx.fillStyle = PREVIEW_THEME.labelBackground;
  ctx.strokeStyle = PREVIEW_THEME.divider;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, padding);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PREVIEW_THEME.labelText;
  ctx.fillText(text, left + padding, top + padding);
}

// Render keempat sudut lalu susun di satu kanvas 2D
function renderGrid(
  { gl, scene, camera, cameraPosition }: CaptureOptions,
  cellSize: number,
): HTMLCanvasElement {
  const rows = Math.ceil(PREVIEW_VIEWS.length / GRID_COLUMNS);
  const output = document.createElement("canvas");
  output.width = cellSize * GRID_COLUMNS;
  output.height = cellSize * rows;
  const ctx = output.getContext("2d");
  if (!ctx) throw new Error("Kanvas 2D tidak tersedia.");

  // Latar putih (latar scene 3D transparan)
  ctx.fillStyle = PREVIEW_THEME.background;
  ctx.fillRect(0, 0, output.width, output.height);

  const [x, y, z] = cameraPosition;
  const distance = Math.hypot(x, z); // jarak mendatar kamera ke sumbu gelas

  gl.setPixelRatio(1);
  gl.setSize(cellSize, cellSize, false); // false: ukuran CSS tidak diubah

  PREVIEW_VIEWS.forEach((view, index) => {
    const angle = (view.angleDeg * Math.PI) / 180;
    camera.position.set(distance * Math.sin(angle), y, distance * Math.cos(angle));
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    gl.render(scene, camera);

    // drawImage menyalin isi kanvas WebGL saat itu juga
    const cellX = (index % GRID_COLUMNS) * cellSize;
    const cellY = Math.floor(index / GRID_COLUMNS) * cellSize;
    ctx.drawImage(gl.domElement, cellX, cellY, cellSize, cellSize);
    drawLabel(ctx, view.label, cellX, cellY, cellSize);
  });

  // Garis pemisah antarkotak
  ctx.strokeStyle = PREVIEW_THEME.divider;
  ctx.lineWidth = 2;
  for (let col = 1; col < GRID_COLUMNS; col++) {
    ctx.beginPath();
    ctx.moveTo(col * cellSize, 0);
    ctx.lineTo(col * cellSize, output.height);
    ctx.stroke();
  }
  for (let row = 1; row < rows; row++) {
    ctx.beginPath();
    ctx.moveTo(0, row * cellSize);
    ctx.lineTo(output.width, row * cellSize);
    ctx.stroke();
  }

  return output;
}

/**
 * Preview 3D: gelas dari empat sudut (Depan, Kanan, Belakang, Kiri) dalam
 * satu PNG grid 2x2. Sudut kamera tetap, tidak bergantung pada sudut yang
 * sedang dilihat pelanggan. Setelah selesai, ukuran kanvas dan posisi kamera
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
