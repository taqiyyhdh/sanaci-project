// Susun teks pesan pesanan dan URL wa.me (PRD bagian 8 Langkah 11, bagian 9).
// Fungsi murni tanpa React agar mudah diuji.

/** 85000 -> "Rp85.000" (format contoh PRD bagian 9, tanpa spasi). */
export function formatRupiah(amount: number): string {
  // Gaya "currency" tidak dipakai karena menyisipkan spasi tak terlihat (NBSP)
  return `Rp${new Intl.NumberFormat("id-ID").format(amount)}`;
}

export type OrderMessageInput = {
  productName: string;
  unitPrice: number; // rupiah
  quantity: number;
  name: string;
  note: string; // boleh kosong
  previewUrl: string;
  printUrl: string;
};

/** Teks pesan persis format PRD bagian 9. */
export function buildOrderMessage(input: OrderMessageInput): string {
  const note = input.note.trim();
  return [
    "Halo Admin, saya ingin memesan:",
    "",
    `Produk: ${input.productName}`,
    `Harga satuan: ${formatRupiah(input.unitPrice)}`,
    `Jumlah: ${input.quantity}`,
    `Total: ${formatRupiah(input.unitPrice * input.quantity)}`,
    `Nama: ${input.name.trim()}`,
    `Catatan: ${note === "" ? "-" : note}`,
    "",
    `Preview 3D: ${input.previewUrl}`,
    `File cetak: ${input.printUrl}`,
  ].join("\n");
}

/**
 * Periksa nomor admin: format internasional, hanya angka, 8-15 digit,
 * tanpa "+" dan tanpa 0 di depan (PRD bagian 14), misalnya 62812xxxxxxx.
 * Mengembalikan null jika kosong atau salah format.
 */
export function parseAdminNumber(value: string | undefined): string | null {
  const number = (value ?? "").trim();
  return /^[1-9]\d{7,14}$/.test(number) ? number : null;
}

/** Nomor admin dari NEXT_PUBLIC_ADMIN_WA_NUMBER, atau null jika belum benar. */
export function getAdminNumber(): string | null {
  // Ditulis lengkap agar Next.js bisa menanam nilainya ke kode browser
  return parseAdminNumber(process.env.NEXT_PUBLIC_ADMIN_WA_NUMBER);
}

/** URL wa.me dengan teks ter-encode (spasi, &, baris baru, emoji aman). */
export function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
