"use client";

import { useId } from "react";

// Tombol "Kirim ke WA" (PRD bagian 7).
// Hanya tampilan; alurnya (ekspor, upload, lalu membuka WhatsApp)
// ada di handleSubmit pada EditorWorkspace.

type WhatsAppButtonProps = {
  disabled: boolean;
  onClick: () => void;
  // Alasan tombol masih nonaktif, tampil di bawah tombol (opsional)
  hint?: string;
};

export default function WhatsAppButton({
  disabled,
  onClick,
  hint,
}: WhatsAppButtonProps) {
  // id unik: tombol ini dirender dua kali di drawer (versi desktop dan HP)
  const hintId = useId();

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-describedby={hint ? hintId : undefined}
        className="min-h-[52px] w-full rounded-lg bg-primary px-4 font-semibold text-white enabled:hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
      >
        Kirim ke WA
      </button>
      {hint && (
        <p id={hintId} className="text-center text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
