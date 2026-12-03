"use client";

import type { ReactNode, RefObject } from "react";

// Tombol ikon toolbar (DESIGN.md bagian 5.4). Dipakai toolbar kanvas dan
// baris Gaya di panel Teks (Langkah 27), jadi dipisah dari Canvas2D.tsx.
// Nama tombol ada di aria-label (dibacakan pembaca layar) dan tampil sebagai keterangan saat hover atau
// fokus keyboard, hanya di layar >= 1024 px. "Hapus" bergaya galat.
export type ToolButtonProps = {
  label: string; // teks PRD bagian 7
  onClick: () => void;
  disabled: boolean;
  danger?: boolean;
  // Tombol pembuka menu (Posisi): aria-expanded + gaya aktif saat terbuka
  expanded?: boolean;
  controls?: string; // id menu yang dibuka
  // Tombol mode (Ganti foto): aria-pressed + gaya aktif saat mode menyala
  pressed?: boolean;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  // Lebar tetap 44 px di semua layar (panel Teks). Tanpa ini, lebar di HP
  // mengikuti kolom grid toolbar.
  square?: boolean;
  children: ReactNode; // ikon
};

export default function ToolButton({
  label,
  onClick,
  disabled,
  danger,
  expanded,
  controls,
  pressed,
  buttonRef,
  square,
  children,
}: ToolButtonProps) {
  const isActive = expanded === true || pressed === true;
  const color = danger
    ? "border-error-soft bg-surface text-error enabled:hover:border-error"
    : isActive
      ? "border-primary bg-soft text-primary" // aktif (DESIGN.md 5.4)
      : "border-line bg-surface text-foreground enabled:hover:border-primary";
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={expanded ? controls : undefined}
      aria-haspopup={expanded === undefined ? undefined : "menu"}
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
      className={`group relative flex h-11 items-center justify-center rounded-lg border disabled:cursor-not-allowed ${square ? "w-11" : "lg:w-11"} ${color}`}
    >
      {/* opacity hanya pada ikon, supaya keterangan tetap jelas saat tombol nonaktif */}
      <span className="group-disabled:opacity-50">{children}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-full left-1/2 z-10 mt-1.5 hidden -translate-x-1/2 rounded-md bg-brand px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none lg:block"
      >
        {label}
      </span>
    </button>
  );
}
