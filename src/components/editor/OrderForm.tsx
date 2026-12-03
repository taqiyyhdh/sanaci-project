"use client";

import { useId, useState } from "react";

// Form pesanan: nama, jumlah, catatan (PRD bagian 9).
// Data form tidak dikirim ke server, hanya ke WhatsApp, jadi validasi
// cukup di browser. Pesan galat tampil setelah field disentuh (blur).

export type OrderValues = {
  name: string;
  quantity: string; // disimpan sebagai teks agar input bisa dikosongkan saat mengetik
  note: string;
};

export type OrderErrors = Partial<Record<keyof OrderValues, string>>;

export const INITIAL_ORDER: OrderValues = { name: "", quantity: "1", note: "" };

export const NAME_MIN = 2;
export const NAME_MAX = 50;
export const QUANTITY_MIN = 1;
export const QUANTITY_MAX = 100;
export const NOTE_MAX = 300;

// Teks persis PRD bagian 9
export const ORDER_MESSAGES = {
  name: "Nama wajib diisi (2-50 karakter).",
  quantity: "Jumlah harus antara 1 dan 100.",
  note: "Catatan maksimal 300 karakter.",
  design: "Tambahkan minimal satu foto atau teks ke desain.",
} as const;

/** Periksa form; objek kosong berarti valid. */
export function validateOrder(values: OrderValues): OrderErrors {
  const errors: OrderErrors = {};

  const name = values.name.trim(); // spasi di awal dan akhir dibuang
  if (name.length < NAME_MIN || name.length > NAME_MAX) {
    errors.name = ORDER_MESSAGES.name;
  }

  // Hanya angka bulat (tanpa koma, titik, atau tanda minus)
  const quantityText = values.quantity.trim();
  const quantity = Number(quantityText);
  if (
    !/^\d+$/.test(quantityText) ||
    quantity < QUANTITY_MIN ||
    quantity > QUANTITY_MAX
  ) {
    errors.quantity = ORDER_MESSAGES.quantity;
  }

  if (values.note.length > NOTE_MAX) {
    errors.note = ORDER_MESSAGES.note;
  }

  return errors;
}

/**
 * Nilai jumlah setelah tombol stepper ditekan (DESIGN.md bagian 6.2).
 * Isian kosong atau tidak valid dianggap 1 lebih dulu, lalu ditambah/dikurangi
 * dan dibatasi 1-100. Validasi form tetap memakai validateOrder.
 */
export function stepQuantity(current: string, delta: number): string {
  const text = current.trim();
  const value = Number(text);
  const isValid =
    /^\d+$/.test(text) && value >= QUANTITY_MIN && value <= QUANTITY_MAX;
  const base = isValid ? value : QUANTITY_MIN;
  const next = Math.min(QUANTITY_MAX, Math.max(QUANTITY_MIN, base + delta));
  return String(next);
}

type OrderFormProps = {
  values: OrderValues;
  onChange: (values: OrderValues) => void;
  disabled?: boolean;
};

// Input 48 px, teks 16 px (mencegah zoom otomatis di iPhone), DESIGN.md bagian 3
const inputClass =
  "min-h-12 rounded-lg border bg-surface px-3 py-2 text-base text-foreground focus:border-primary focus:outline-none disabled:opacity-50";

// Tombol − dan + pada stepper jumlah (48 px)
const stepButtonClass =
  "flex size-12 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-foreground enabled:hover:border-primary disabled:cursor-not-allowed disabled:opacity-50";

const labelClass = "mb-1 block text-sm font-medium";

const QUANTITY_INPUT_CLASS =
  "w-[72px] text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

export default function OrderForm({ values, onChange, disabled }: OrderFormProps) {
  const id = useId();
  const [touched, setTouched] = useState<Partial<Record<keyof OrderValues, boolean>>>({});
  const errors = validateOrder(values);

  const update = (field: keyof OrderValues, value: string) =>
    onChange({ ...values, [field]: value });
  const touch = (field: keyof OrderValues) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  // Galat hanya tampil setelah field disentuh
  const visibleError = (field: keyof OrderValues) =>
    touched[field] ? errors[field] : undefined;

  // Atribut aksesibilitas dan warna batas untuk tiap field.
  // extraClass: lebar dan gaya tambahan (bawaan selebar form).
  const fieldProps = (field: keyof OrderValues, extraClass = "w-full") => {
    const error = visibleError(field);
    return {
      id: `${id}-${field}`,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id}-${field}-error` : undefined,
      className: `${inputClass} ${extraClass} ${error ? "border-error" : "border-line"}`,
      onBlur: () => touch(field),
      disabled,
    };
  };

  const errorText = (field: keyof OrderValues) => {
    const error = visibleError(field);
    return error ? (
      <p id={`${id}-${field}-error`} className="mt-1 text-sm text-error">
        {error}
      </p>
    ) : null;
  };

  const quantityNumber = Number(values.quantity);
  const atMin = values.quantity.trim() !== "" && quantityNumber <= QUANTITY_MIN;
  const atMax = quantityNumber >= QUANTITY_MAX;

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(event) => event.preventDefault()} // tombol kirim ada di luar form
    >
      <div>
        <label htmlFor={`${id}-name`} className={labelClass}>
          Nama
        </label>
        <input
          {...fieldProps("name")}
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(event) => update("name", event.target.value)}
        />
        {errorText("name")}
      </div>

      <div>
        <label htmlFor={`${id}-quantity`} className={labelClass}>
          Jumlah
        </label>
        {/* Stepper: − [angka] +; angka tetap bisa diketik */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Kurangi jumlah"
            onClick={() => update("quantity", stepQuantity(values.quantity, -1))}
            disabled={disabled || atMin}
            className={stepButtonClass}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M5 12h14" />
            </svg>
          </button>
          {/* Lebar 72 px rata tengah; spinner bawaan browser disembunyikan */}
          <input
            {...fieldProps("quantity", QUANTITY_INPUT_CLASS)}
            type="number"
            inputMode="numeric"
            min={QUANTITY_MIN}
            max={QUANTITY_MAX}
            step={1}
            value={values.quantity}
            onChange={(event) => update("quantity", event.target.value)}
          />
          <button
            type="button"
            aria-label="Tambah jumlah"
            onClick={() => update("quantity", stepQuantity(values.quantity, 1))}
            disabled={disabled || atMax}
            className={stepButtonClass}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
        {errorText("quantity")}
      </div>

      <div>
        <label htmlFor={`${id}-note`} className={labelClass}>
          Catatan (opsional)
        </label>
        <textarea
          {...fieldProps("note")}
          rows={3}
          value={values.note}
          onChange={(event) => update("note", event.target.value)}
        />
        {errorText("note")}
      </div>
    </form>
  );
}
