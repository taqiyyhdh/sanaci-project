"use client";

import { useEffect, useId } from "react";
import { TEXT_MAX_LENGTH } from "@/hooks/useFabric";

// Panel Teks (Langkah 25, DESIGN.md 5.8). Tampil di dalam kartu Desain
// saat teks terpilih. Isi teks diubah di sini, tidak diketik langsung di
// kanvas, karena mengetik di kanvas Fabric kurang andal di HP.
// Baris font, warna, gaya, dan garis tepi ditambah di Langkah 26-28.

type TextPanelProps = {
  value: string; // isi teks terpilih
  onChange: (value: string) => void; // langsung tampil di kanvas dan 3D
  onFocus: () => void; // awal sesi mengetik
  onCommit: () => void; // akhir sesi mengetik: satu langkah undo
};

export default function TextPanel({ value, onChange, onFocus, onCommit }: TextPanelProps) {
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
    </section>
  );
}
