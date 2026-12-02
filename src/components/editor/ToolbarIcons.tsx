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
