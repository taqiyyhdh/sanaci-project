import localFont from "next/font/local";

// Font untuk teks pelanggan di kanvas (Langkah 26, DESIGN.md bagian 2).
// Terpisah dari font situs (layout.tsx). Semua lisensi OFL, disimpan di
// src/app/fonts/ (subset latin; lisensi OFL-*.txt, Sacramento: OFL.txt),
// jadi tidak ada permintaan ke Google Fonts saat aplikasi berjalan.
//
// next/font wajib dipanggil di tingkat modul dan hasilnya disimpan ke const.
// Nama keluarga CSS dibuat dari nama const, jadi semuanya diberi awalan
// "canvas" agar tidak bentrok dengan Poppins dan Sacramento milik situs.
// preload: false = file baru diunduh saat font dipakai (daftar font atau
// teks di kanvas). display: "block" = tanpa font cadangan sesaat.
// Font variabel (Montserrat, Oswald, Playfair Display, Fredoka, Caveat,
// Dancing Script):
// satu file mencakup tebal 400 sampai 700.

const canvasPoppins = localFont({
  src: [
    { path: "../app/fonts/Poppins-Regular.woff2", weight: "400", style: "normal" },
    { path: "../app/fonts/Poppins-Bold.woff2", weight: "700", style: "normal" },
    { path: "../app/fonts/Poppins-Italic.woff2", weight: "400", style: "italic" },
    { path: "../app/fonts/Poppins-BoldItalic.woff2", weight: "700", style: "italic" },
  ],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasMontserrat = localFont({
  src: [
    { path: "../app/fonts/Montserrat-Variable.woff2", weight: "400 700", style: "normal" },
    { path: "../app/fonts/Montserrat-Italic-Variable.woff2", weight: "400 700", style: "italic" },
  ],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasOswald = localFont({
  src: [{ path: "../app/fonts/Oswald-Variable.woff2", weight: "400 700", style: "normal" }],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasBebasNeue = localFont({
  src: [{ path: "../app/fonts/BebasNeue-Regular.woff2", weight: "400", style: "normal" }],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasPlayfairDisplay = localFont({
  src: [
    { path: "../app/fonts/PlayfairDisplay-Variable.woff2", weight: "400 700", style: "normal" },
    { path: "../app/fonts/PlayfairDisplay-Italic-Variable.woff2", weight: "400 700", style: "italic" },
  ],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasFredoka = localFont({
  src: [{ path: "../app/fonts/Fredoka-Variable.woff2", weight: "400 700", style: "normal" }],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasLobster = localFont({
  src: [{ path: "../app/fonts/Lobster-Regular.woff2", weight: "400", style: "normal" }],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasPacifico = localFont({
  src: [{ path: "../app/fonts/Pacifico-Regular.woff2", weight: "400", style: "normal" }],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasCaveat = localFont({
  src: [{ path: "../app/fonts/Caveat-Variable.woff2", weight: "400 700", style: "normal" }],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasDancingScript = localFont({
  src: [{ path: "../app/fonts/DancingScript-Variable.woff2", weight: "400 700", style: "normal" }],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasGreatVibes = localFont({
  src: [{ path: "../app/fonts/GreatVibes-Regular.woff2", weight: "400", style: "normal" }],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

const canvasSacramento = localFont({
  src: [{ path: "../app/fonts/Sacramento-Regular.woff2", weight: "400", style: "normal" }],
  preload: false,
  display: "block",
  adjustFontFallback: false,
});

export type CanvasFont = {
  id: string;
  label: string; // nama yang tampil di daftar font
  family: string; // nama keluarga CSS buatan next/font (dipakai Fabric)
  hasBold: boolean; // punya file tebal (Langkah 27)
  hasItalic: boolean; // punya file miring (Langkah 27)
};

// Urutan sama dengan tabel DESIGN.md bagian 2
export const CANVAS_FONTS: readonly CanvasFont[] = [
  { id: "poppins", label: "Poppins", family: canvasPoppins.style.fontFamily, hasBold: true, hasItalic: true },
  { id: "montserrat", label: "Montserrat", family: canvasMontserrat.style.fontFamily, hasBold: true, hasItalic: true },
  { id: "oswald", label: "Oswald", family: canvasOswald.style.fontFamily, hasBold: true, hasItalic: false },
  { id: "bebas-neue", label: "Bebas Neue", family: canvasBebasNeue.style.fontFamily, hasBold: false, hasItalic: false },
  { id: "playfair-display", label: "Playfair Display", family: canvasPlayfairDisplay.style.fontFamily, hasBold: true, hasItalic: true },
  { id: "fredoka", label: "Fredoka", family: canvasFredoka.style.fontFamily, hasBold: true, hasItalic: false },
  { id: "lobster", label: "Lobster", family: canvasLobster.style.fontFamily, hasBold: false, hasItalic: false },
  { id: "pacifico", label: "Pacifico", family: canvasPacifico.style.fontFamily, hasBold: false, hasItalic: false },
  { id: "caveat", label: "Caveat", family: canvasCaveat.style.fontFamily, hasBold: true, hasItalic: false },
  { id: "dancing-script", label: "Dancing Script", family: canvasDancingScript.style.fontFamily, hasBold: true, hasItalic: false },
  { id: "great-vibes", label: "Great Vibes", family: canvasGreatVibes.style.fontFamily, hasBold: false, hasItalic: false },
  { id: "sacramento", label: "Sacramento", family: canvasSacramento.style.fontFamily, hasBold: false, hasItalic: false },
];

export const DEFAULT_FONT_ID = "poppins"; // font teks baru

export function getCanvasFont(id: string): CanvasFont {
  return CANVAS_FONTS.find((font) => font.id === id) ?? CANVAS_FONTS[0];
}

// fontFamily objek Fabric -> id font (undefined jika tidak dikenal)
export function findFontIdByFamily(family: string): string | undefined {
  return CANVAS_FONTS.find((font) => font.family === family)?.id;
}
