import { CANVAS_THEME } from "@/constants/theme";

// "Jembatan" dari kanvas Fabric (2D) ke tekstur gelas 3D (Langkah 8).
//
// Kanvas tampilan Fabric berubah ukuran mengikuti layar (zoom, retina),
// padahal tekstur WebGL sebaiknya bersumber dari kanvas berukuran tetap.
// Jadi isi kanvas Fabric disalin ke kanvas tekstur berukuran tetap dengan
// rasio yang SAMA dengan kanvas produk, sehingga foto tidak melar.
//
// Kanvas tampilan Fabric juga berisi garis seleksi dan pegangan, jadi tidak
// disalin langsung. Fabric memberi fungsi `render` yang menggambar salinan
// bersih (hanya latar + foto); fungsi itu baru dipanggil setelah throttle.

export const TEXTURE_WIDTH = 1024; // px; cukup tajam untuk preview
export const THROTTLE_MS = 100; // maksimal 10 pembaruan per detik (ringan di HP)

/** Menggambar salinan kanvas tanpa kontrol seleksi selebar `targetWidth` px; null jika belum bisa */
export type CleanRender = (targetWidth: number) => HTMLCanvasElement | null;

export type TextureBridge = {
  /** Kanvas sumber tekstur 3D (dibuat saat pertama dipakai) */
  getCanvas: () => HTMLCanvasElement;
  /** Dipanggil setiap Fabric selesai menggambar */
  push: (render: CleanRender) => void;
  /** Daftar pendengar pembaruan; mengembalikan fungsi untuk berhenti */
  subscribe: (listener: () => void) => () => void;
};

export function createTextureBridge(
  canvasWidth: number,
  canvasHeight: number,
): TextureBridge {
  const width = TEXTURE_WIDTH;
  const height = Math.round((TEXTURE_WIDTH * canvasHeight) / canvasWidth);

  // Dibuat malas karena `document` tidak ada saat render di server
  let target: HTMLCanvasElement | null = null;
  let latestRender: CleanRender | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const listeners = new Set<() => void>();

  function getCanvas() {
    if (!target) {
      target = document.createElement("canvas");
      target.width = width;
      target.height = height;
      const ctx = target.getContext("2d");
      if (ctx) {
        ctx.fillStyle = CANVAS_THEME.background;
        ctx.fillRect(0, 0, width, height);
      }
    }
    return target;
  }

  // Gambar salinan bersih terbaru ke kanvas tekstur lalu beri tahu 3D
  function flush() {
    timer = null;
    const source = latestRender?.(width);
    if (!source || source.width === 0 || source.height === 0) return;
    const ctx = getCanvas().getContext("2d");
    if (!ctx) return;
    ctx.drawImage(source, 0, 0, width, height);
    listeners.forEach((listener) => listener());
  }

  // Throttle: banyak render beruntun digabung menjadi satu pembaruan
  // per THROTTLE_MS, dan gambar terakhir selalu ikut terkirim.
  function push(render: CleanRender) {
    latestRender = render;
    if (timer === null) timer = setTimeout(flush, THROTTLE_MS);
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  return { getCanvas, push, subscribe };
}
