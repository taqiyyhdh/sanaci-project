import type { Canvas } from "fabric";
import type { Camera, Scene, WebGLRenderer } from "three";
import { PerspectiveCamera, Vector2 } from "three";
import { MAX_EXPORT_SIZE } from "@/utils/imageValidation";

// Ekspor kanvas 2D (file cetak) dan screenshot 3D (preview), PRD bagian 8 dan 11.
// Hanya dipakai di browser.

// Jika PNG terlalu besar, turunkan resolusi sedikit (tetap PNG, PRD bagian 11)
const PRINT_SCALE_STEPS = [1, 0.85, 0.7];

// Ukuran tetap gambar preview 3D (px). Tidak bergantung ukuran layar,
// jadi tetap benar walau tab "Preview 3D" sedang tersembunyi di HP.
export const PREVIEW_SIZE = 1024;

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

type CaptureOptions = {
  gl: WebGLRenderer;
  scene: Scene;
  camera: Camera;
};

/**
 * Preview 3D: render scene sekali pada ukuran tetap PREVIEW_SIZE x PREVIEW_SIZE,
 * ambil gambarnya, lalu kembalikan ukuran kanvas seperti semula.
 * `preserveDrawingBuffer: true` di <Canvas> mencegah hasil hitam.
 */
export function capturePreview({
  gl,
  scene,
  camera,
}: CaptureOptions): Promise<Blob> {
  // Simpan ukuran sekarang (bisa 0x0 jika tab Preview 3D tersembunyi)
  const previousSize = gl.getSize(new Vector2());
  const previousPixelRatio = gl.getPixelRatio();
  const perspective = camera instanceof PerspectiveCamera ? camera : null;
  const previousAspect = perspective?.aspect;

  // Render sekali pada ukuran tetap (persegi)
  gl.setPixelRatio(1);
  gl.setSize(PREVIEW_SIZE, PREVIEW_SIZE, false); // false: ukuran CSS tidak diubah
  if (perspective) {
    perspective.aspect = 1;
    perspective.updateProjectionMatrix();
  }
  gl.render(scene, camera);

  return new Promise<Blob>((resolve, reject) => {
    // toBlob menyalin isi kanvas saat dipanggil, jadi ukuran boleh
    // langsung dikembalikan sesudahnya
    gl.domElement.toBlob((blob) => {
      if (!blob) reject(new Error("Gagal mengambil gambar 3D."));
      else if (blob.size > MAX_EXPORT_SIZE) reject(new ExportTooLargeError());
      else resolve(blob);
    }, "image/png");

    gl.setPixelRatio(previousPixelRatio);
    gl.setSize(previousSize.x, previousSize.y, false);
    if (perspective && previousAspect !== undefined) {
      perspective.aspect = previousAspect;
      perspective.updateProjectionMatrix();
    }
  });
}
