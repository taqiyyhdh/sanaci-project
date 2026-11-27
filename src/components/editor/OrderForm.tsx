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
  design: "Tambahkan minimal satu foto ke desain.",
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

type OrderFormProps = {
  values: OrderValues;
  onChange: (values: OrderValues) => void;
  disabled?: boolean;
};

const inputClass =
  "min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-foreground focus:border-primary focus:outline-none disabled:opacity-50";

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

  // Atribut aksesibilitas dan warna batas untuk tiap field
  const fieldProps = (field: keyof OrderValues) => {
    const error = visibleError(field);
    return {
      id: `${id}-${field}`,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id}-${field}-error` : undefined,
      className: `${inputClass} ${error ? "border-error" : "border-line"}`,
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

  return (
    <form
      className="flex flex-col gap-4 rounded-xl border border-line bg-white p-4"
      noValidate
      onSubmit={(event) => event.preventDefault()} // tombol kirim ada di luar form
    >
      <div>
        <label htmlFor={`${id}-name`} className="mb-1 block font-medium">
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
        <label htmlFor={`${id}-quantity`} className="mb-1 block font-medium">
          Jumlah
        </label>
        <input
          {...fieldProps("quantity")}
          type="number"
          inputMode="numeric"
          min={QUANTITY_MIN}
          max={QUANTITY_MAX}
          step={1}
          value={values.quantity}
          onChange={(event) => update("quantity", event.target.value)}
        />
        {errorText("quantity")}
      </div>

      <div>
        <label htmlFor={`${id}-note`} className="mb-1 block font-medium">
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
