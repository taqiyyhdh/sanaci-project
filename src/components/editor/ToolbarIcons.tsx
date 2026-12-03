import type { ReactNode } from "react";

// Ikon toolbar kanvas (DESIGN.md bagian 5.4). SVG inline bergaris,
// 20 x 20 px, warna mengikuti teks tombol (currentColor). Tanpa library ikon.
// Ikon hanya hiasan (aria-hidden); nama tombol ada di aria-label tombolnya.

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

// Panah melengkung ke kiri
export function UndoIcon() {
  return (
    <Icon>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </Icon>
  );
}

// Dua kotak bertumpuk, kotak DEPAN terisi
export function BringFrontIcon() {
  return (
    <Icon>
      <rect x="3" y="3" width="11" height="11" rx="2" />
      <rect x="10" y="10" width="11" height="11" rx="2" fill="currentColor" />
    </Icon>
  );
}

// Dua kotak bertumpuk, kotak BELAKANG terisi (hanya bagian yang terlihat)
export function SendBackIcon() {
  return (
    <Icon>
      <path d="M5 3h7a2 2 0 0 1 2 2v5h-2a2 2 0 0 0-2 2v2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" fill="currentColor" />
      <rect x="10" y="10" width="11" height="11" rx="2" />
    </Icon>
  );
}

// Bingkai foto (gunung + matahari) dengan tanda plus kecil di kanan bawah
// (Tambah foto di kanvas kosong, Langkah 30)
export function ImageAddIcon() {
  return (
    <Icon>
      <path d="M13 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6" />
      <path d="m3 16 4.5-4.5a1.5 1.5 0 0 1 2.1 0L14 16" />
      <circle cx="14" cy="8.5" r="1.5" />
      <path d="M19 15v6" />
      <path d="M16 18h6" />
    </Icon>
  );
}

// Huruf T dengan tanda plus kecil di kanan bawah (Tambah teks, Langkah 25)
export function TextAddIcon() {
  return (
    <Icon>
      <path d="M4 5h12" />
      <path d="M10 5v14" />
      <path d="M18 14v6" />
      <path d="M15 17h6" />
    </Icon>
  );
}

// --- Gaya teks di panel Teks (Langkah 27) ---

// Huruf B tebal (Tebal)
export function BoldIcon() {
  return (
    <Icon>
      <path d="M7 4h6a4 4 0 0 1 0 8H7z" strokeWidth={2.25} />
      <path d="M7 12h7a4 4 0 0 1 0 8H7z" strokeWidth={2.25} />
    </Icon>
  );
}

// Huruf I miring (Miring)
export function ItalicIcon() {
  return (
    <Icon>
      <path d="M10 4h8" />
      <path d="M6 20h8" />
      <path d="M14 4 10 20" />
    </Icon>
  );
}

// Tiga garis rata kiri (Rata kiri)
export function TextAlignLeftIcon() {
  return (
    <Icon>
      <path d="M4 6h16" />
      <path d="M4 12h10" />
      <path d="M4 18h13" />
    </Icon>
  );
}

// Tiga garis rata tengah (Rata tengah)
export function TextAlignCenterIcon() {
  return (
    <Icon>
      <path d="M4 6h16" />
      <path d="M7 12h10" />
      <path d="M5.5 18h13" />
    </Icon>
  );
}

// Tiga garis rata kanan (Rata kanan)
export function TextAlignRightIcon() {
  return (
    <Icon>
      <path d="M4 6h16" />
      <path d="M10 12h10" />
      <path d="M7 18h13" />
    </Icon>
  );
}

// Dua kotak bertumpuk bergaris (salinan)
export function DuplicateIcon() {
  return (
    <Icon>
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </Icon>
  );
}

// Dua segitiga berhadapan dengan garis tengah putus-putus (cermin)
export function FlipIcon() {
  return (
    <Icon>
      <path d="M12 3v18" strokeDasharray="2 2.5" />
      <path d="M9 6v13H3Z" />
      <path d="M15 6v13h6Z" fill="currentColor" />
    </Icon>
  );
}

// Tempat sampah
export function DeleteIcon() {
  return (
    <Icon>
      <path d="M4 7h16" />
      <path d="M9 7V4h6v3" />
      <path d="m6 7 1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </Icon>
  );
}

// --- Langkah 19: Isi, Pas, Posisi ---

// Empat sudut mengarah ke luar (isi area cetak)
export function FillIcon() {
  return (
    <Icon>
      <path d="M3 9V3h6" />
      <path d="M15 3h6v6" />
      <path d="M21 15v6h-6" />
      <path d="M9 21H3v-6" />
    </Icon>
  );
}

// Empat sudut mengarah ke dalam (pas di area cetak)
export function FitIcon() {
  return (
    <Icon>
      <path d="M4 10h6V4" />
      <path d="M14 4v6h6" />
      <path d="M20 14h-6v6" />
      <path d="M10 20v-6H4" />
    </Icon>
  );
}

// Tanda silang dengan panah ke empat arah (posisi)
export function PositionIcon() {
  return (
    <Icon>
      <path d="M12 2v20" />
      <path d="M2 12h20" />
      <path d="m9 5 3-3 3 3" />
      <path d="m9 19 3 3 3-3" />
      <path d="m5 9-3 3 3 3" />
      <path d="m19 9 3 3-3 3" />
    </Icon>
  );
}

// Ikon menu Posisi: garis acuan (tepi/tengah) dengan dua kotak yang menempel

export function AlignLeftIcon() {
  return (
    <Icon>
      <path d="M4 3v18" />
      <rect x="8" y="6" width="12" height="4" rx="1" />
      <rect x="8" y="14" width="7" height="4" rx="1" />
    </Icon>
  );
}

export function AlignCenterHIcon() {
  return (
    <Icon>
      <path d="M12 3v18" />
      <rect x="6" y="6" width="12" height="4" rx="1" />
      <rect x="8.5" y="14" width="7" height="4" rx="1" />
    </Icon>
  );
}

export function AlignRightIcon() {
  return (
    <Icon>
      <path d="M20 3v18" />
      <rect x="4" y="6" width="12" height="4" rx="1" />
      <rect x="9" y="14" width="7" height="4" rx="1" />
    </Icon>
  );
}

export function AlignTopIcon() {
  return (
    <Icon>
      <path d="M3 4h18" />
      <rect x="6" y="8" width="4" height="12" rx="1" />
      <rect x="14" y="8" width="4" height="7" rx="1" />
    </Icon>
  );
}

export function AlignCenterVIcon() {
  return (
    <Icon>
      <path d="M3 12h18" />
      <rect x="6" y="6" width="4" height="12" rx="1" />
      <rect x="14" y="8.5" width="4" height="7" rx="1" />
    </Icon>
  );
}

export function AlignBottomIcon() {
  return (
    <Icon>
      <path d="M3 20h18" />
      <rect x="6" y="4" width="4" height="12" rx="1" />
      <rect x="14" y="9" width="4" height="7" rx="1" />
    </Icon>
  );
}

// --- Langkah 20: Ganti foto ---

// Dua panah berlawanan (⇄)
export function ReplaceIcon() {
  return (
    <Icon>
      <path d="m7 4-4 4 4 4" />
      <path d="M3 8h14" />
      <path d="m17 12 4 4-4 4" />
      <path d="M21 16H7" />
    </Icon>
  );
}

// --- Tombol geser di menu Posisi ---

export function ArrowLeftIcon() {
  return (
    <Icon>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </Icon>
  );
}

export function ArrowUpIcon() {
  return (
    <Icon>
      <path d="M12 19V5" />
      <path d="m6 11 6-6 6 6" />
    </Icon>
  );
}

export function ArrowDownIcon() {
  return (
    <Icon>
      <path d="M12 5v14" />
      <path d="m6 13 6 6 6-6" />
    </Icon>
  );
}

export function ArrowRightIcon() {
  return (
    <Icon>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </Icon>
  );
}
