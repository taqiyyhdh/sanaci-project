"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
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
  // Dipanggil saat thumbnail diketuk (foto masuk ke kanvas)
  onSelect?: (url: string) => void;
};

export default function ImageGallery({ onSelect }: ImageGalleryProps) {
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
  }

  function handleRemove(id: string) {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    setErrors([]);
  }

  return (
    <section className="flex flex-col gap-3">
      <div>
        <button
          type="button"
          onClick={handleUploadClick}
          className="min-h-11 rounded-lg bg-primary px-4 font-medium text-white hover:bg-primary-hover"
        >
          Unggah Foto (Maks 5)
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_ATTR}
          onChange={handleFilesChange}
          className="hidden"
        />
        <p className="mt-2 text-sm text-muted">
          Foto Anda disimpan sementara selama 7 hari untuk keperluan pesanan.
        </p>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="text-sm text-error">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}

      {/* 5 slot thumbnail */}
      <ul className="grid grid-cols-5 gap-2">
        {Array.from({ length: MAX_PHOTOS }, (_, i) => {
          const photo = photos[i];
          if (!photo) {
            return (
              <li
                key={`empty-${i}`}
                className="aspect-square rounded-xl border border-dashed border-line bg-white"
              />
            );
          }
          return (
            <li key={photo.id} className="flex flex-col gap-1">
              {/* Ketuk thumbnail untuk menambahkan foto ke kanvas */}
              <button
                type="button"
                onClick={() => onSelect?.(photo.url)}
                aria-label={`Tambahkan foto ${i + 1} ke kanvas`}
                className="relative aspect-square overflow-hidden rounded-xl border border-line bg-white hover:border-primary"
              >
                <Image
                  src={photo.url}
                  alt={`Foto ${i + 1}: ${photo.name}`}
                  fill
                  unoptimized // blob URL tidak bisa dioptimasi server
                  className="object-cover"
                />
              </button>
              <button
                type="button"
                onClick={() => handleRemove(photo.id)}
                aria-label={`Hapus foto ${i + 1}`}
                className="min-h-11 rounded-lg border border-line bg-white text-sm text-muted hover:text-error"
              >
                Hapus
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
