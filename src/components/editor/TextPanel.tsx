"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CANVAS_FONTS, DEFAULT_FONT_ID, getCanvasFont } from "@/constants/canvasFonts";
import { TEXT_THEME } from "@/constants/theme";
import {
  CURVE_MAX,
  CURVE_MIN,
  TEXT_MAX_LENGTH,
  type OutlineWidth,
  type TextAlign,
  type TextColorProp,
  type TextProps,
} from "@/hooks/useFabric";
import ToolButton from "./ToolButton";
import {
  BoldIcon,
  ItalicIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
} from "./ToolbarIcons";

// Panel Teks (Langkah 25-29, DESIGN.md 5.8). Tampil di dalam kartu Desain
// saat teks terpilih. Isi teks bisa diketik langsung di kanvas; kolom di
// sini cadangannya dan selalu sinkron.

type TextPanelProps = {
  textProps: TextProps; // sifat teks terpilih
  onChange: (value: string) => void; // isi: langsung tampil di kanvas dan 3D
  onFocus: () => void; // awal sesi mengetik
  onCommit: () => void; // akhir sesi mengetik: satu langkah undo
  onFontChange: (fontId: string) => void; // satu langkah undo
  // Warna huruf (fill) atau garis tepi (stroke)
  onColorChange: (prop: TextColorProp, color: string) => void; // palet: satu langkah undo
  onColorPreview: (prop: TextColorProp, color: string) => void; // "Warna lain" diseret: tanpa undo
  onColorCommit: () => void; // "Warna lain" ditutup: satu langkah undo
  onToggleOutline: () => void; // sakelar garis tepi
  onOutlineWidthChange: (width: OutlineWidth) => void;
  onToggleBold: () => void;
  onToggleItalic: () => void;
  onAlignChange: (align: TextAlign) => void;
  onCurvePreview: (curve: number) => void; // slider diseret: tanpa undo
  onCurveCommit: () => void; // slider dilepas: satu langkah undo
};

// Tiga perataan teks (keterangan = aria-label, PRD bagian 7)
const ALIGN_OPTIONS = [
  { value: "left", label: "Rata kiri", Icon: TextAlignLeftIcon },
  { value: "center", label: "Rata tengah", Icon: TextAlignCenterIcon },
  { value: "right", label: "Rata kanan", Icon: TextAlignRightIcon },
] as const;

export default function TextPanel({
  textProps,
  onChange,
  onFocus,
  onCommit,
  onFontChange,
  onColorChange,
  onColorPreview,
  onColorCommit,
  onToggleOutline,
  onOutlineWidthChange,
  onToggleBold,
  onToggleItalic,
  onAlignChange,
  onCurvePreview,
  onCurveCommit,
}: TextPanelProps) {
  const id = useId();
  const value = textProps.text;
  const font = getCanvasFont(textProps.fontId ?? DEFAULT_FONT_ID);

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
          onKeyDown={(event) => {
            // Teks melengkung hanya satu baris (Langkah 29)
            if (event.key === "Enter" && textProps.curve !== 0) event.preventDefault();
          }}
          onBlur={onCommit}
          className="w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-base text-foreground focus:border-primary focus:outline-none"
        />
      </div>

      <FontPicker fontId={textProps.fontId} onFontChange={onFontChange} />

      <ColorRow
        label="Warna"
        value={textProps.fill}
        onPick={(color) => onColorChange("fill", color)}
        onPreview={(color) => onColorPreview("fill", color)}
        onCommit={onColorCommit}
      />

      {/* Gaya: Tebal, Miring, lalu tiga perataan (DESIGN.md 5.8). Tebal dan
          Miring nonaktif untuk font tanpa file gaya itu (DESIGN.md bagian 2),
          kecuali untuk melepas gaya yang sudah terpasang. */}
      <div role="group" aria-label="Gaya teks" className="flex flex-wrap items-center gap-1.5">
        <ToolButton
          label="Tebal"
          onClick={onToggleBold}
          disabled={!font.hasBold && !textProps.bold}
          pressed={textProps.bold}
          square
        >
          <BoldIcon />
        </ToolButton>
        <ToolButton
          label="Miring"
          onClick={onToggleItalic}
          disabled={!font.hasItalic && !textProps.italic}
          pressed={textProps.italic}
          square
        >
          <ItalicIcon />
        </ToolButton>
        <span aria-hidden="true" className="w-1.5" />
        {ALIGN_OPTIONS.map(({ value: align, label, Icon }) => (
          <ToolButton
            key={align}
            label={label}
            onClick={() => onAlignChange(align)}
            disabled={false}
            pressed={textProps.align === align}
            square
          >
            <Icon />
          </ToolButton>
        ))}
      </div>

      <CurveRow
        curve={textProps.curve}
        disabled={textProps.multiline}
        onPreview={onCurvePreview}
        onCommit={onCurveCommit}
      />

      <OutlineRow
        outline={textProps.outline}
        onToggle={onToggleOutline}
        onColorChange={(color) => onColorChange("stroke", color)}
        onColorPreview={(color) => onColorPreview("stroke", color)}
        onColorCommit={onColorCommit}
        onWidthChange={onOutlineWidthChange}
      />
    </section>
  );
}

// Baris Lengkung (Langkah 29, DESIGN.md 5.8): slider -100..100, 0 = lurus,
// positif melengkung ke atas (∩), negatif ke bawah (∪). Hanya untuk teks
// satu baris. Diseret = pratinjau (onChange React dipicu setiap gerakan);
// event "change" asli (slider dilepas, atau satu tekan tombol panah) =
// satu langkah undo.
function CurveRow({
  curve,
  disabled,
  onPreview,
  onCommit,
}: {
  curve: number;
  disabled: boolean; // teks lebih dari satu baris
  onPreview: (curve: number) => void;
  onCommit: () => void;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const onCommitRef = useRef(onCommit);
  useEffect(() => {
    onCommitRef.current = onCommit;
  }, [onCommit]);
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const handleChange = () => onCommitRef.current();
    input.addEventListener("change", handleChange);
    return () => {
      input.removeEventListener("change", handleChange);
      // Panel hilang saat slider masih dipegang: lengkung tetap tersimpan
      // ke undo. Aman dipanggil dua kali.
      onCommitRef.current();
    };
  }, []);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={`${id}-curve`} className="text-[13px] font-medium text-foreground">
          Lengkung
        </label>
        <span aria-hidden="true" className="text-[13px] font-medium text-muted tabular-nums">
          {curve}
        </span>
      </div>
      <div className={`flex items-center gap-2 ${disabled ? "opacity-50" : ""}`}>
        <CurveIcon direction="down" />
        <input
          ref={inputRef}
          id={`${id}-curve`}
          type="range"
          min={CURVE_MIN}
          max={CURVE_MAX}
          step={1}
          value={curve}
          disabled={disabled}
          aria-describedby={disabled ? `${id}-hint` : undefined}
          onChange={(event) => onPreview(Number(event.target.value))}
          className="h-11 w-full cursor-pointer accent-primary disabled:cursor-not-allowed"
        />
        <CurveIcon direction="up" />
      </div>
      {disabled && (
        <p id={`${id}-hint`} className="text-xs text-muted">
          Lengkung hanya untuk teks satu baris.
        </p>
      )}
    </div>
  );
}

// Petunjuk arah lengkung di kiri (∪) dan kanan (∩) slider
function CurveIcon({ direction }: { direction: "up" | "down" }) {
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className="shrink-0 text-muted"
    >
      <path d={direction === "up" ? "M4 17C7 7 17 7 20 17" : "M4 7c3 10 13 10 16 0"} />
    </svg>
  );
}

// Tiga ketebalan garis tepi (teks PRD bagian 7)
const OUTLINE_WIDTH_OPTIONS: { value: OutlineWidth; label: string }[] = [
  { value: "thin", label: "Tipis" },
  { value: "medium", label: "Sedang" },
  { value: "thick", label: "Tebal" },
];

// Baris Garis tepi (Langkah 28, DESIGN.md 5.8): label dan sakelar; saat
// menyala, baris warna (sama seperti Warna) dan tiga tombol ketebalan.
function OutlineRow({
  outline,
  onToggle,
  onColorChange,
  onColorPreview,
  onColorCommit,
  onWidthChange,
}: {
  outline: TextProps["outline"];
  onToggle: () => void;
  onColorChange: (color: string) => void;
  onColorPreview: (color: string) => void;
  onColorCommit: () => void;
  onWidthChange: (width: OutlineWidth) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <span id={`${id}-label`} className="text-[13px] font-medium text-foreground">
          Garis tepi
        </span>
        {/* Sakelar: area sentuh 44 px, jalur 36 x 20 px */}
        <button
          type="button"
          role="switch"
          aria-checked={outline.on}
          aria-labelledby={`${id}-label`}
          onClick={onToggle}
          className="group flex size-11 items-center justify-center"
        >
          <span
            aria-hidden="true"
            className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors motion-reduce:transition-none ${outline.on ? "bg-primary" : "bg-line-strong"}`}
          >
            <span
              className={`size-4 rounded-full bg-surface shadow-sm transition-transform motion-reduce:transition-none ${outline.on ? "translate-x-4" : "translate-x-0"}`}
            />
          </span>
        </button>
      </div>

      {outline.on && (
        <>
          <ColorRow
            labelledBy={`${id}-label`}
            value={outline.color}
            onPick={onColorChange}
            onPreview={onColorPreview}
            onCommit={onColorCommit}
          />
          <div
            role="group"
            aria-label="Ketebalan garis tepi"
            className="grid grid-cols-3 gap-1.5 lg:flex"
          >
            {OUTLINE_WIDTH_OPTIONS.map(({ value, label }) => {
              const isActive = outline.width === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onWidthChange(value)}
                  className={`min-h-11 rounded-lg border px-4 text-[13px] font-medium ${isActive ? "border-primary bg-soft text-primary" : "border-line bg-surface text-foreground hover:border-primary"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// Baris warna (Langkah 27-28, DESIGN.md 5.8): 10 kotak palet bulat lalu
// "Warna lain" (pemilih warna bawaan browser). Dipakai untuk warna huruf
// dan warna garis tepi. Desktop satu baris, HP grid 6 kolom. Lingkaran
// 28 px di dalam area sentuh 44 px.
function ColorRow({
  label,
  labelledBy,
  value,
  onPick,
  onPreview,
  onCommit,
}: {
  label?: string; // label yang tampil ("Warna")
  labelledBy?: string; // atau id label di luar baris ini (Garis tepi)
  value: string; // warna aktif
  onPick: (color: string) => void; // kotak palet
  onPreview: (color: string) => void; // "Warna lain" diseret
  onCommit: () => void; // "Warna lain" ditutup
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const isPaletteColor = TEXT_THEME.palette.some(
    (color) => color.value.toLowerCase() === value.toLowerCase(),
  );

  // Event "change" asli (pemilih ditutup) = satu langkah undo. onChange
  // React dipicu setiap warna diseret, jadi hanya dipakai untuk pratinjau.
  const onCommitRef = useRef(onCommit);
  useEffect(() => {
    onCommitRef.current = onCommit;
  }, [onCommit]);
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const handleChange = () => onCommitRef.current();
    input.addEventListener("change", handleChange);
    return () => {
      input.removeEventListener("change", handleChange);
      // Baris hilang saat pemilih masih terbuka (seleksi berpindah, garis
      // tepi dimatikan): warna yang sudah diseret tetap tersimpan ke undo.
      // Aman dipanggil dua kali.
      onCommitRef.current();
    };
  }, []);

  const ring = "ring-2 ring-primary ring-offset-2 ring-offset-surface";

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <span id={`${id}-label`} className="text-[13px] font-medium text-foreground">
          {label}
        </span>
      )}
      <div
        role="group"
        aria-labelledby={labelledBy ?? `${id}-label`}
        className="grid grid-cols-6 justify-items-center lg:flex lg:gap-1"
      >
        {TEXT_THEME.palette.map((color) => {
          const isActive = color.value.toLowerCase() === value.toLowerCase();
          return (
            <button
              key={color.value}
              type="button"
              aria-label={`Warna ${color.name}`}
              aria-pressed={isActive}
              onClick={() => onPick(color.value)}
              className="group flex size-11 items-center justify-center rounded-full"
            >
              {/* Warna dari data palet (theme.ts), bukan hex di komponen */}
              <span
                aria-hidden="true"
                className={`size-7 rounded-full border border-line-strong group-hover:scale-110 motion-reduce:group-hover:scale-100 ${isActive ? ring : ""}`}
                style={{ backgroundColor: color.value }}
              />
            </button>
          );
        })}

        {/* Warna lain: input warna transparan menutupi lingkaran, supaya
            tetap bisa dibuka di HP (input display:none tidak bisa dibuka
            di sebagian browser) */}
        <label className="group relative flex size-11 cursor-pointer items-center justify-center rounded-full">
          <span
            aria-hidden="true"
            className={`flex size-7 items-center justify-center rounded-full border border-dashed border-line-strong text-muted group-hover:border-primary ${isPaletteColor ? "" : ring}`}
            style={isPaletteColor ? undefined : { backgroundColor: value }}
          >
            {isPaletteColor && <PlusIcon />}
          </span>
          <input
            ref={inputRef}
            type="color"
            aria-label="Warna lain"
            value={toColorInputValue(value)}
            onChange={(event) => onPreview(event.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}

// <input type="color"> hanya menerima "#rrggbb" huruf kecil; warna lain
// diganti warna teks bawaan
function toColorInputValue(color: string) {
  const value = /^#[0-9a-f]{6}$/i.test(color) ? color : TEXT_THEME.defaultFill;
  return value.toLowerCase();
}

function PlusIcon() {
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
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
