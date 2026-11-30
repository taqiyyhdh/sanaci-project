// Warna untuk kanvas Fabric.js dan scene 3D (CLAUDE.md: satu file konstanta tema).
// Komponen Tailwind TIDAK memakai file ini; mereka memakai token di globals.css.

export const CANVAS_THEME = {
  // Latar kanvas = latar file cetak. Tetap putih, tidak mengikuti palet situs.
  background: "#ffffff",
  // Garis seleksi dan pegangan objek (sama dengan token primary)
  selection: "#2C6443",
  handleFill: "#ffffff",
} as const;

// Warna scene 3D (Viewer3D)
export const SCENE_THEME = {
  body: "#ffffff", // badan gelas
  handle: "#ffffff", // gagang mug, sama dengan badan
} as const;

// Gambar preview 3D empat sudut yang dikirim ke admin (canvasExport)
export const PREVIEW_THEME = {
  background: "#ffffff", // latar gambar, tetap putih
  divider: "#DCE3D1", // garis antarkotak dan tepi label (sama dengan token line)
  labelBackground: "#ffffff",
  labelText: "#14261B", // teks label sudut (sama dengan token foreground)
} as const;
