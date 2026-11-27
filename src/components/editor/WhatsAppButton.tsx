"use client";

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
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-describedby={hint ? "whatsapp-button-hint" : undefined}
        className="min-h-11 w-full rounded-lg bg-primary px-4 font-medium text-white enabled:hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        Kirim ke WA
      </button>
      {hint && (
        <p id="whatsapp-button-hint" className="text-center text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
