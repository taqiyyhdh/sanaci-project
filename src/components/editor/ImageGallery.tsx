"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type RefObject } from "react";
import {
  ACCEPT_ATTR,
  MAX_PHOTOS,
  MESSAGES,
  validateNewFiles,
} from "@/utils/imageValidation";

// Galeri maksimal 5 foto (PRD bagian 8, Langkah 5).
// Foto hanya disimpan di browser lewat URL.createObjectURL; belum dikirim ke server.

type Photo = {
  id: string;
  name: string;
  url: string; // blob URL dari URL.createObjectURL
};

type ImageGalleryProps = {
  // Dipanggil saat thumbnail diketuk (foto masuk ke kanvas, atau
  // menggantikan foto terpilih saat mode ganti foto)
  onSelect?: (url: string) => void;
  // Mode ganti foto (Langkah 20, DESIGN.md 5.6)
  isReplacing?: boolean;
  onCancelReplace?: () => void;
  // Foto yang lolos validasi baru diunggah: langsung dimasukkan ke kanvas
  onUpload?: (urls: string[]) => void;
  // Foto dihapus dari galeri: semua salinannya di kanvas ikut dihapus
  onRemove?: (url: string) => void;
  // Langkah 30: galeri mendaftarkan fungsi tombol unggahnya di sini, supaya
  // tombol "Tambah foto" di kanvas kosong membuka pemilih file yang sama
  // (validasi dan pesan galeri penuh tetap di satu tempat)
  uploadRequestRef?: RefObject<(() => void) | null>;
};

export default function ImageGallery({
  onSelect,
  isReplacing = false,
  onCancelReplace,
  onUpload,
  onRemove,
  uploadRequestRef,
}: ImageGalleryProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Semua blob URL yang pernah dibuat. URL TIDAK dilepas saat foto dihapus
  // dari galeri, karena undo kanvas memuat ulang foto dari URL-nya.
  // Semuanya dilepas saat halaman ditutup.
  const createdUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const isFull = photos.length >= MAX_PHOTOS;

  function handleUploadClick() {
    if (isFull) {
      // Galeri penuh: jangan buka dialog, langsung beri tahu
      setErrors([MESSAGES.galleryFull]);
      return;
    }
    inputRef.current?.click();
  }

  // Daftarkan fungsi tombol unggah terbaru (isFull ikut berubah) untuk
  // tombol "Tambah foto" di kanvas kosong (Langkah 30)
  useEffect(() => {
    if (!uploadRequestRef) return;
    uploadRequestRef.current = handleUploadClick;
    return () => {
      uploadRequestRef.current = null;
    };
  });

  function handleFilesChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // agar file yang sama bisa dipilih lagi
    if (files.length === 0) return;

    const { accepted, errors: newErrors } = validateNewFiles(
      files,
      photos.length,
    );
    const newPhotos = accepted.map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    createdUrlsRef.current.push(...newPhotos.map((p) => p.url));

    setPhotos((prev) => [...prev, ...newPhotos]);
    setErrors(newErrors);
    if (newPhotos.length > 0) onUpload?.(newPhotos.map((p) => p.url));
  }

  // Blob URL sengaja tidak dilepas di sini: undo kanvas bisa memuat ulang foto ini
  function handleRemove(photo: Photo) {
    setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
    setErrors([]);
    onRemove?.(photo.url);
  }

  return (
    // Kartu "Foto Anda" (DESIGN.md bagian 5.2 dan 5.3)
    <section className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 lg:flex-1 lg:p-5">
      {/* Kepala: HP tombol unggah turun selebar kartu; >= 1024 px di kanan */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-baseline justify-between gap-3 lg:justify-start">
          <h2 className="font-heading text-lg font-semibold">Foto Anda</h2>
          <p className="text-muted">
            {photos.length} dari {MAX_PHOTOS}
          </p>
        </div>

        <button
          type="button"
          onClick={handleUploadClick}
          className="flex min-h-11 items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary bg-background px-4 font-semibold text-primary hover:bg-soft"
        >
          {/* Ikon plus bergaris */}
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Unggah foto
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_ATTR}
          onChange={handleFilesChange}
          className="hidden"
        />
      </div>

      {errors.length > 0 && (
        <div role="alert" className="text-sm text-error">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}

      {/* Petunjuk mode ganti foto (DESIGN.md 5.6) */}
      {isReplacing && (
        <div className="flex items-center justify-between gap-3">
          <p role="status" className="text-sm font-semibold text-primary">
            Pilih foto pengganti di bawah.
          </p>
          <button
            type="button"
            onClick={onCancelReplace}
            className="min-h-11 px-2 font-medium text-primary hover:underline"
          >
            Batal
          </button>
        </div>
      )}

      {/* 5 slot thumbnail: HP 5 kolom selebar kartu; desktop 80 px per slot agar kartu ringkas */}
      <ul className="grid grid-cols-5 gap-2 lg:grid-cols-[repeat(5,80px)] lg:gap-3">
        {Array.from({ length: MAX_PHOTOS }, (_, i) => {
          const photo = photos[i];
          if (!photo) {
            return (
              <li
                key={`empty-${i}`}
                className="aspect-square rounded-lg border border-dashed border-line"
              />
            );
          }
          return (
            <li key={photo.id} className="flex flex-col">
              {/* Ketuk thumbnail untuk menambahkan foto ke kanvas
                  (atau, saat mode ganti foto, mengganti foto terpilih) */}
              <button
                type="button"
                onClick={() => onSelect?.(photo.url)}
                aria-label={
                  isReplacing
                    ? `Ganti dengan foto ${i + 1}`
                    : `Tambahkan foto ${i + 1} ke kanvas`
                }
                className={`relative aspect-square overflow-hidden rounded-lg ${
                  isReplacing ? "ring-2 ring-primary ring-offset-2" : ""
                }`}
              >
                <Image
                  src={photo.url}
                  alt={`Foto ${i + 1}: ${photo.name}`}
                  fill
                  unoptimized // blob URL tidak bisa dioptimasi server
                  className="object-cover"
                />
              </button>
              {/* Tombol Hapus dipisah di bawah foto agar tidak salah ketuk di HP */}
              <button
                type="button"
                onClick={() => handleRemove(photo)}
                aria-label={`Hapus foto ${i + 1}`}
                className="min-h-11 w-full text-[13px] text-error hover:underline"
              >
                Hapus
              </button>
            </li>
          );
        })}
      </ul>

      {/* Keterangan format + catatan privasi dalam satu paragraf */}
      <p className="text-sm text-muted">
        PNG, JPG, atau WEBP, maksimal 3 MB per foto.{" "}
        <span className="hidden lg:inline">
          Klik foto untuk menambahkannya lagi ke kanvas.{" "}
        </span>
        Foto disimpan sementara selama 7 hari untuk keperluan pesanan.
      </p>
    </section>
  );
}
