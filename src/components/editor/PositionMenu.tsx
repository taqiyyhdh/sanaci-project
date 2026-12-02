"use client";

import { useCallback, useEffect, useRef, type ReactNode, type RefObject } from "react";
import type { AlignPosition } from "@/hooks/useFabric";
import {
  AlignBottomIcon,
  AlignCenterHIcon,
  AlignCenterVIcon,
  AlignLeftIcon,
  AlignRightIcon,
  AlignTopIcon,
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
} from "./ToolbarIcons";

// Menu Posisi (DESIGN.md bagian 5.5), dua bagian:
// - "Ratakan" (Langkah 19): enam perataan foto terpilih terhadap area cetak.
//   Grid 2 kolom: kiri horizontal, kanan vertikal. Urutan array = urutan
//   baca grid (baris demi baris).
// - "Geser": empat tombol arah, ketuk = 1 langkah, tahan = berulang.
const ALIGN_ITEMS: { position: AlignPosition; label: string; icon: ReactNode }[] = [
  { position: "left", label: "Rata kiri", icon: <AlignLeftIcon /> },
  { position: "top", label: "Rata atas", icon: <AlignTopIcon /> },
  { position: "centerH", label: "Tengah horizontal", icon: <AlignCenterHIcon /> },
  { position: "centerV", label: "Tengah vertikal", icon: <AlignCenterVIcon /> },
  { position: "right", label: "Rata kanan", icon: <AlignRightIcon /> },
  { position: "bottom", label: "Rata bawah", icon: <AlignBottomIcon /> },
];

const NUDGE_ITEMS: { dx: number; dy: number; label: string; icon: ReactNode }[] = [
  { dx: -1, dy: 0, label: "Geser ke kiri", icon: <ArrowLeftIcon /> },
  { dx: 0, dy: -1, label: "Geser ke atas", icon: <ArrowUpIcon /> },
  { dx: 0, dy: 1, label: "Geser ke bawah", icon: <ArrowDownIcon /> },
  { dx: 1, dy: 0, label: "Geser ke kanan", icon: <ArrowRightIcon /> },
];

const ITEM_COUNT = ALIGN_ITEMS.length + NUDGE_ITEMS.length;

// Tekan-tahan tombol geser: setelah HOLD_DELAY_MS, ulang tiap HOLD_REPEAT_MS
const HOLD_DELAY_MS = 400;
const HOLD_REPEAT_MS = 80;

type PositionMenuProps = {
  id: string; // dirujuk aria-controls tombol Posisi
  onAlign: (position: AlignPosition) => void;
  onNudge: (dx: number, dy: number) => void; // dx/dy dalam langkah
  // returnFocus = true jika fokus perlu kembali ke tombol Posisi (Esc)
  onClose: (returnFocus: boolean) => void;
  // Tombol Posisi: klik di tombol itu bukan "klik di luar" (tombol sendiri
  // yang membuka/menutup menu)
  buttonRef: RefObject<HTMLButtonElement | null>;
  className?: string; // posisi menu diatur pemanggil
};

const sectionTitleClass = "px-2 pb-1 text-[11px] font-semibold text-muted";

export default function PositionMenu({
  id,
  onAlign,
  onNudge,
  onClose,
  buttonRef,
  className = "",
}: PositionMenuProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Simpan callback terbaru tanpa memasang ulang listener
  const onCloseRef = useRef(onClose);
  const onNudgeRef = useRef(onNudge);
  useEffect(() => {
    onCloseRef.current = onClose;
    onNudgeRef.current = onNudge;
  }, [onClose, onNudge]);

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
      if (cardRef.current?.contains(target)) return;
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

  // --- Tekan-tahan tombol geser ---
  const holdTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopHold = useCallback(() => {
    if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    holdTimeoutRef.current = null;
    holdIntervalRef.current = null;
  }, []);

  const startHold = (dx: number, dy: number) => {
    stopHold();
    onNudgeRef.current(dx, dy); // ketukan pertama langsung bergeser
    holdTimeoutRef.current = setTimeout(() => {
      holdIntervalRef.current = setInterval(
        () => onNudgeRef.current(dx, dy),
        HOLD_REPEAT_MS,
      );
    }, HOLD_DELAY_MS);
  };

  // Menu ditutup saat tombol masih ditahan: hentikan pengulangan
  useEffect(() => stopHold, [stopHold]);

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
    const next = (index + step + ITEM_COUNT) % ITEM_COUNT;
    itemRefs.current[next]?.focus();
  };

  const setItemRef = (index: number) => (el: HTMLButtonElement | null) => {
    itemRefs.current[index] = el;
  };

  return (
    <div
      ref={cardRef}
      className={`z-20 flex flex-col gap-2 rounded-xl border border-line bg-surface p-2 shadow-[0_8px_24px_-12px_var(--color-brand)] ${className}`}
    >
      <div id={id} role="menu" aria-label="Posisi" className="flex flex-col gap-2">
        <div role="group" aria-label="Ratakan">
          <p aria-hidden="true" className={sectionTitleClass}>
            Ratakan
          </p>
          {/* HP: 2 kolom x 3 baris (kiri horizontal, kanan vertikal).
              Desktop: 3 kolom x 2 baris agar menu lebih pendek; grid-flow-col
              mengisi per kolom, jadi baris atas = horizontal, bawah = vertikal
              tanpa mengubah urutan ALIGN_ITEMS. */}
          <div className="grid grid-cols-2 gap-1 lg:grid-flow-col lg:grid-cols-3 lg:grid-rows-2">
            {ALIGN_ITEMS.map((item, index) => (
              <button
                key={item.position}
                ref={setItemRef(index)}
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
        </div>

        <div role="group" aria-label="Geser">
          <p aria-hidden="true" className={sectionTitleClass}>
            Geser
          </p>
          <div className="grid grid-cols-4 gap-1">
            {NUDGE_ITEMS.map((item, i) => {
              const index = ALIGN_ITEMS.length + i;
              return (
                <button
                  key={item.label}
                  ref={setItemRef(index)}
                  type="button"
                  role="menuitem"
                  aria-label={item.label}
                  // Mouse/sentuh: geser saat ditekan, ulang saat ditahan
                  onPointerDown={(event) => {
                    if (event.button !== 0) return;
                    startHold(item.dx, item.dy);
                  }}
                  onPointerUp={stopHold}
                  onPointerLeave={stopHold}
                  onPointerCancel={stopHold}
                  // Tahan lama di HP jangan membuka menu konteks
                  onContextMenu={(event) => event.preventDefault()}
                  // Keyboard (Enter/Spasi): detail 0. Klik dari pointer
                  // diabaikan karena sudah ditangani onPointerDown.
                  onClick={(event) => {
                    if (event.detail === 0) onNudge(item.dx, item.dy);
                  }}
                  onKeyDown={(event) => handleItemKeyDown(event, index)}
                  className="flex h-11 touch-manipulation items-center justify-center rounded-lg border border-line text-foreground select-none hover:bg-soft focus-visible:bg-soft"
                >
                  {item.icon}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Petunjuk keyboard, hanya desktop (HP tidak punya tombol panah) */}
      <p className="hidden px-2 pb-1 text-xs text-muted lg:block">
        Bisa juga dengan tombol panah keyboard. Tahan Shift untuk geser lebih jauh.
      </p>
    </div>
  );
}
