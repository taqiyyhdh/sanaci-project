// Warna untuk kanvas Fabric.js dan scene 3D (CLAUDE.md: satu file konstanta tema).
// Komponen Tailwind TIDAK memakai file ini; mereka memakai token di globals.css.

export const CANVAS_THEME = {
  // Latar kanvas = latar file cetak. Tetap putih, tidak mengikuti palet situs.
  background: "#ffffff",
  // Garis seleksi dan pegangan objek (sama dengan token primary)
  selection: "#d6336c",
  handleFill: "#ffffff",
} as const;

// Warna scene 3D (Viewer3D)
export const SCENE_THEME = {
  body: "#ffffff", // badan gelas
  handle: "#ffffff", // gagang mug, sama dengan badan
  // Penanda area cetak sementara (nilai token line) sampai tekstur
  // kanvas dipasang di Langkah 8
  printAreaPlaceholder: "#f3d5de",
} as const;
