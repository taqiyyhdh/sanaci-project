"use client";

import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

// Form pemesanan dalam drawer kanan (>= 1024 px) atau bottom sheet (< 1024 px),
// DESIGN.md bagian 6. Komponen ini hanya tampilan dan perilaku buka/tutup;
// isi form dan kaki (total, tombol kirim) dikirim dari EditorWorkspace.
// Drawer SELALU ter-mount (hanya disembunyikan) agar isian form tidak hilang.

type OrderDrawerProps = {
  open: boolean;
  onClose: () => void;
  locked: boolean; // true selama proses kirim: drawer tidak bisa ditutup
  productName: string;
  photoCount: number;
  textCount: number;
  thumbnailUrl: string; // data URL dari exportThumbnail(); kosong jika belum ada
  canvasWidth: number; // untuk rasio thumbnail
  canvasHeight: number;
  form: ReactNode;
  footer: ReactNode;
};

const THUMBNAIL_WIDTH = 240;

// Ringkasan isi desain (PRD bagian 7): "{n} foto · {m} teks di desain".
// Bagian yang bernilai 0 tidak ditampilkan.
function describeDesign(photoCount: number, textCount: number) {
  const parts: string[] = [];
  if (photoCount > 0) parts.push(`${photoCount} foto`);
  if (textCount > 0) parts.push(`${textCount} teks`);
  return `${parts.join(" · ")} di desain`;
}

// true di browser, false saat render di server (portal butuh document.body)
const subscribeNoop = () => () => {};
function useIsClient() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

export default function OrderDrawer({
  open,
  onClose,
  locked,
  productName,
  photoCount,
  textCount,
  thumbnailUrl,
  canvasWidth,
  canvasHeight,
  form,
  footer,
}: OrderDrawerProps) {
  const isClient = useIsClient();
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Semua jalan tutup (×, lapisan, Esc, "Ubah desain") lewat fungsi ini
  const requestClose = () => {
    if (!locked) onClose();
  };
  // Versi terbaru untuk listener Esc tanpa memasang ulang listener
  const requestCloseRef = useRef(requestClose);
  useEffect(() => {
    requestCloseRef.current = requestClose;
  });

  useEffect(() => {
    if (!open) return;
    const root = rootRef.current;
    // Tombol "Pesan sekarang" yang membuka drawer; fokus dikembalikan ke sini
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    // Isi halaman di belakang dibuat inert supaya Tab tidak keluar dari drawer
    const inerted: HTMLElement[] = [];
    for (const el of Array.from(document.body.children)) {
      if (el === root || !(el instanceof HTMLElement) || el.inert) continue;
      el.inert = true;
      inerted.push(el);
    }

    // Kunci gulir halaman di belakang
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    titleRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") requestCloseRef.current();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      inerted.forEach((el) => {
        el.inert = false;
      });
      previousFocus?.focus();
    };
  }, [open]);

  if (!isClient) return null;

  const thumbnailHeight = Math.round(
    (THUMBNAIL_WIDTH * canvasHeight) / canvasWidth,
  );

  return createPortal(
    <div ref={rootRef}>
      {/* Lapisan gelap; ketuk untuk menutup */}
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`fixed inset-0 z-40 bg-brand/50 transition-[opacity,visibility] duration-200 motion-reduce:transition-none ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      {/* HP: bottom sheet; >= 1024 px: drawer kanan setinggi layar */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`fixed inset-x-0 bottom-0 z-40 flex max-h-[88dvh] flex-col rounded-t-[20px] bg-surface shadow-[0_-8px_24px_-12px_var(--color-brand)] transition-[translate,visibility] duration-200 ease-out motion-reduce:transition-none lg:top-0 lg:left-auto lg:h-full lg:max-h-none lg:w-[440px] lg:max-w-full lg:rounded-none lg:shadow-[-8px_0_24px_-12px_var(--color-brand)] ${
          open
            ? "visible translate-y-0 lg:translate-x-0"
            : "invisible translate-y-full lg:translate-x-full lg:translate-y-0"
        }`}
      >
        {/* Pegangan (dekorasi) hanya di HP */}
        <div
          aria-hidden="true"
          className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-line lg:hidden"
        />

        {/* Kepala: tidak ikut menggulir */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-4 py-3 lg:px-6 lg:py-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-accent-strong">
              LANGKAH 3
            </p>
            <h2
              id={titleId}
              ref={titleRef}
              tabIndex={-1}
              className="font-heading text-xl font-semibold focus:outline-none"
            >
              Form pemesanan
            </h2>
          </div>
          <button
            type="button"
            aria-label="Tutup"
            onClick={requestClose}
            disabled={locked}
            className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-line text-foreground enabled:hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Badan: menggulir sendiri agar kaki tetap terlihat (juga saat keyboard HP muncul) */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-4 lg:px-6">
          {/* Ringkasan desain */}
          <div className="flex items-center gap-3 rounded-xl bg-background p-3">
            {thumbnailUrl ? (
              <Image
                src={thumbnailUrl}
                alt=""
                width={THUMBNAIL_WIDTH}
                height={thumbnailHeight}
                unoptimized // data URL dari kanvas
                className="h-auto w-24 shrink-0 rounded-lg border border-line bg-surface lg:w-[120px]"
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-24 shrink-0 rounded-lg border border-line bg-surface lg:w-[120px]"
                style={{ aspectRatio: `${canvasWidth} / ${canvasHeight}` }}
              />
            )}
            <div className="min-w-0">
              <p className="font-semibold">{productName}</p>
              <p className="text-sm text-muted">{describeDesign(photoCount, textCount)}</p>
              <button
                type="button"
                onClick={requestClose}
                disabled={locked}
                className="min-h-11 text-sm font-medium text-primary underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                Ubah desain
              </button>
            </div>
          </div>

          {form}

          <p className="text-xs text-muted lg:hidden">
            Belum termasuk ongkos kirim. Admin akan mengonfirmasi harga akhir di
            WhatsApp.
          </p>
        </div>

        {/* Kaki: tidak ikut menggulir */}
        <div className="shrink-0 border-t border-line bg-surface px-4 py-3 lg:px-6 lg:py-4">
          {footer}
        </div>
      </div>
    </div>,
    document.body,
  );
}
