"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import type { AlignPosition } from "@/hooks/useFabric";
import {
  AlignBottomIcon,
  AlignCenterHIcon,
  AlignCenterVIcon,
  AlignLeftIcon,
  AlignRightIcon,
  AlignTopIcon,
} from "./ToolbarIcons";

// Menu Posisi (Langkah 19, DESIGN.md bagian 5.5): enam perataan foto
// terpilih terhadap area cetak. Grid 2 kolom: kiri horizontal, kanan vertikal.
// Urutan array = urutan baca grid (baris demi baris), juga urutan tombol panah.
const ITEMS: { position: AlignPosition; label: string; icon: ReactNode }[] = [
  { position: "left", label: "Rata kiri", icon: <AlignLeftIcon /> },
  { position: "top", label: "Rata atas", icon: <AlignTopIcon /> },
  { position: "centerH", label: "Tengah horizontal", icon: <AlignCenterHIcon /> },
  { position: "centerV", label: "Tengah vertikal", icon: <AlignCenterVIcon /> },
  { position: "right", label: "Rata kanan", icon: <AlignRightIcon /> },
  { position: "bottom", label: "Rata bawah", icon: <AlignBottomIcon /> },
];

type PositionMenuProps = {
  id: string; // dirujuk aria-controls tombol Posisi
  onAlign: (position: AlignPosition) => void;
  // returnFocus = true jika fokus perlu kembali ke tombol Posisi (Esc)
  onClose: (returnFocus: boolean) => void;
  // Tombol Posisi: klik di tombol itu bukan "klik di luar" (tombol sendiri
  // yang membuka/menutup menu)
  buttonRef: RefObject<HTMLButtonElement | null>;
  className?: string; // posisi menu diatur pemanggil
};

export default function PositionMenu({
  id,
  onAlign,
  onClose,
  buttonRef,
  className = "",
}: PositionMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Simpan onClose terbaru tanpa memasang ulang listener
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Saat menu muncul, fokus masuk ke item pertama
  useEffect(() => {
    itemRefs.current[0]?.focus();
  }, []);

  // Tutup lewat Esc atau klik/ketuk di luar menu dan di luar tombol Posisi
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current(true);
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target)) return;
      if (buttonRef.current?.contains(target)) return;
      onCloseRef.current(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown, true);
    };
  }, [buttonRef]);

  // Tombol panah memindahkan fokus antar item (pola menu ARIA)
  const handleItemKeyDown = (event: React.KeyboardEvent, index: number) => {
    const step =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = (index + step + ITEMS.length) % ITEMS.length;
    itemRefs.current[next]?.focus();
  };

  return (
    <div
      ref={menuRef}
      id={id}
      role="menu"
      aria-label="Posisi"
      className={`z-20 grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-2 shadow-[0_8px_24px_-12px_var(--color-brand)] ${className}`}
    >
      {ITEMS.map((item, index) => (
        <button
          key={item.position}
          ref={(el) => {
            itemRefs.current[index] = el;
          }}
          type="button"
          role="menuitem"
          // Menu tetap terbuka setelah dipilih (DESIGN.md 5.5)
          onClick={() => onAlign(item.position)}
          onKeyDown={(event) => handleItemKeyDown(event, index)}
          className="flex h-11 items-center gap-2 rounded-lg px-2 text-left text-[13px] font-medium text-foreground hover:bg-soft focus-visible:bg-soft"
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}
