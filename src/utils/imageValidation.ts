// Aturan foto unggahan pelanggan (PRD bagian 7 dan 8, CLAUDE.md).
// Dipisah dari komponen agar bisa diuji tanpa browser.

export const MAX_PHOTOS = 5;

// 3 MB = 3 x 1024 x 1024 byte. Foto ~2,9 MB tetap diterima dan ~3,2 MB
// tetap ditolak, baik MB dihitung 1000 maupun 1024.
export const MAX_FILE_SIZE = 3 * 1024 * 1024;

export const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp"];

// Batas file HASIL EKSPOR (preview 3D dan file cetak), PRD bagian 6 dan 11.
// Dipakai di browser (sebelum upload) dan di server (/api/upload-url).
export const MAX_EXPORT_SIZE = 5_000_000;
export const ALLOWED_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp"];

// Nilai atribut accept pada <input type="file">
export const ACCEPT_ATTR = [...ALLOWED_TYPES, ...ALLOWED_EXTENSIONS].join(",");

// Teks antarmuka persis PRD bagian 7
export const MESSAGES = {
  galleryFull: "Maksimal 5 foto. Hapus salah satu untuk menambah foto lain.",
  fileTooLarge: "Ukuran foto maksimal 3 MB.",
  wrongFormat: "Format foto harus PNG, JPG, atau WEBP.",
} as const;

function hasAllowedFormat(file: File): boolean {
  const name = file.name.toLowerCase();
  const extOk = ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));
  // Sebagian browser memberi type kosong; saat itu cukup cek ekstensi
  const typeOk = file.type === "" || ALLOWED_TYPES.includes(file.type);
  return extOk && typeOk;
}

/**
 * Memilah file yang baru dipilih.
 * @param files file dari input
 * @param currentCount jumlah foto yang sudah ada di galeri
 * @returns file yang diterima dan daftar pesan galat (tanpa duplikat)
 */
export function validateNewFiles(
  files: File[],
  currentCount: number,
): { accepted: File[]; errors: string[] } {
  const accepted: File[] = [];
  const errors = new Set<string>();

  for (const file of files) {
    if (!hasAllowedFormat(file)) {
      errors.add(MESSAGES.wrongFormat);
    } else if (file.size > MAX_FILE_SIZE) {
      errors.add(MESSAGES.fileTooLarge);
    } else if (currentCount + accepted.length >= MAX_PHOTOS) {
      errors.add(MESSAGES.galleryFull);
    } else {
      accepted.push(file);
    }
  }

  return { accepted, errors: [...errors] };
}
