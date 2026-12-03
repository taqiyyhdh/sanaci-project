"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CANVAS_FONTS, DEFAULT_FONT_ID, getCanvasFont } from "@/constants/canvasFonts";
import { TEXT_MAX_LENGTH } from "@/hooks/useFabric";

// Panel Teks (Langkah 25-26, DESIGN.md 5.8). Tampil di dalam kartu Desain
// saat teks terpilih. Isi teks bisa diketik langsung di kanvas; kolom di
// sini cadangannya dan selalu sinkron. Baris warna, gaya, dan garis tepi
// ditambah di Langkah 27-28.

type TextPanelProps = {
  value: string; // isi teks terpilih
  onChange: (value: string) => void; // langsung tampil di kanvas dan 3D
  onFocus: () => void; // awal sesi mengetik
  onCommit: () => void; // akhir sesi mengetik: satu langkah undo
  fontId: string | null; // font teks terpilih (null = tidak dikenal)
  onFontChange: (fontId: string) => void; // satu langkah undo
};

export default function TextPanel({
  value,
  onChange,
  onFocus,
  onCommit,
  fontId,
  onFontChange,
}: TextPanelProps) {
  const id = useId();

  // Panel hilang (seleksi berpindah) sebelum kolom sempat kehilangan
  // fokus: sesi mengetik tetap ditutup. Aman dipanggil dua kali.
  useEffect(() => () => onCommit(), [onCommit]);

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-3"
    >
      <h3 id={`${id}-title`} className="text-sm font-semibold text-foreground">
        Teks
      </h3>

      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={`${id}-content`} className="text-[13px] font-medium text-foreground">
            Isi teks
          </label>
          <span aria-hidden="true" className="text-xs text-muted">
            {value.length}/{TEXT_MAX_LENGTH}
          </span>
        </div>
        {/* text-base (16 px) mencegah zoom otomatis di iPhone */}
        <textarea
          id={`${id}-content`}
          rows={2}
          maxLength={TEXT_MAX_LENGTH}
          value={value}
          onFocus={onFocus}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onCommit}
          className="w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-base text-foreground focus:border-primary focus:outline-none"
        />
      </div>

      <FontPicker fontId={fontId} onFontChange={onFontChange} />
    </section>
  );
}

// Pilihan font (Langkah 26, DESIGN.md 5.8). Daftar tampil dalam alur
// halaman di bawah tombol (tidak melayang), nama tiap font dalam font itu
// sendiri. Pola tutup dan fokus sama dengan menu Posisi (PositionMenu.tsx).
function FontPicker({
  fontId,
  onFontChange,
}: {
  fontId: string | null;
  onFontChange: (fontId: string) => void;
}) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const current = getCanvasFont(fontId ?? DEFAULT_FONT_ID);
  const currentIndex = CANVAS_FONTS.findIndex((font) => font.id === current.id);

  const close = (returnFocus: boolean) => {
    setIsOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  // Saat daftar terbuka, fokus masuk ke font yang aktif
  useEffect(() => {
    if (isOpen) optionRefs.current[currentIndex]?.focus();
    // Hanya saat daftar dibuka, bukan setiap font berganti
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Tutup lewat Esc (fokus kembali ke tombol) atau klik/ketuk di luar
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (listRef.current?.contains(target)) return;
      if (buttonRef.current?.contains(target)) return;
      setIsOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown, true);
    };
  }, [isOpen]);

  // Panah atas/bawah memindah fokus antarfont (berputar)
  const handleOptionKeyDown = (event: React.KeyboardEvent, index: number) => {
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = (index + step + CANVAS_FONTS.length) % CANVAS_FONTS.length;
    optionRefs.current[next]?.focus();
  };

  const choose = (nextId: string) => {
    onFontChange(nextId);
    close(true);
  };

  return (
    <div className="flex flex-col gap-1">
      <span id={`${id}-label`} className="text-[13px] font-medium text-foreground">
        Font
      </span>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-list` : undefined}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-12 w-full items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 text-left text-foreground hover:border-primary"
      >
        <span id={`${id}-value`} className="truncate text-base" style={{ fontFamily: current.family }}>
          {current.label}
        </span>
        <ChevronDownIcon />
      </button>

      {isOpen && (
        <div
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="flex flex-col rounded-lg border border-line bg-surface p-1"
        >
          {CANVAS_FONTS.map((font, index) => {
            const isActive = font.id === current.id;
            return (
              <button
                key={font.id}
                ref={(el) => {
                  optionRefs.current[index] = el;
                }}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => choose(font.id)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                className={`flex min-h-11 items-center justify-between gap-2 rounded-md px-3 text-left text-foreground hover:bg-soft ${isActive ? "bg-soft" : ""}`}
              >
                <span className="truncate text-lg" style={{ fontFamily: font.family }}>
                  {font.label}
                </span>
                {isActive && <CheckIcon />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Ikon kecil bergaris (DESIGN.md bagian 3: SVG inline, tanpa library ikon)
function ChevronDownIcon() {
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
      className="shrink-0 text-muted"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="shrink-0 text-primary"
    >
      <path d="M5 12.5 10 17 19 7.5" />
    </svg>
  );
}
