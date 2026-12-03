"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import EditorLayout from "@/components/editor/EditorLayout";
import ImageGallery from "@/components/editor/ImageGallery";
import OrderDrawer from "@/components/editor/OrderDrawer";
import OrderForm, {
  INITIAL_ORDER,
  ORDER_MESSAGES,
  validateOrder,
  type OrderValues,
} from "@/components/editor/OrderForm";
import WhatsAppButton from "@/components/editor/WhatsAppButton";
import Loader from "@/components/ui/Loader";
import type { Canvas2DApi } from "@/components/editor/Canvas2D";
import type { Viewer3DApi } from "@/components/editor/Viewer3D";
// Hanya tipe (dihapus saat kompilasi), jadi Fabric tidak ikut ke bundle halaman
import type { ObjectCounts } from "@/hooks/useFabric";
import { getPositionLabels } from "@/constants/printLayout";
import type { Product } from "@/constants/products";
import { createTextureBridge, THROTTLE_MS } from "@/utils/textureBridge";
import { uploadDesign } from "@/utils/uploadDesign";
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  formatRupiah,
  getAdminNumber,
} from "@/utils/whatsappGenerator";

// Menghubungkan galeri, kanvas 2D, preview 3D, kartu harga / bar bawah,
// dan drawer form pesanan dengan tombol kirim.

// Fabric.js hanya berjalan di browser (CLAUDE.md): tanpa SSR
const Canvas2D = dynamic(() => import("@/components/editor/Canvas2D"), {
  ssr: false,
});

// three.js / WebGL juga hanya di browser
const Viewer3D = dynamic(() => import("@/components/editor/Viewer3D"), {
  ssr: false,
});

// Teks antarmuka PRD bagian 7
const LOADING_TEXT = "Sedang memproses desain Anda...";
const UPLOAD_FAILED_TEXT =
  "Gagal mengirim desain. Periksa koneksi Anda lalu coba lagi.";
const EMPTY_CANVAS_ORDER_HINT =
  "Tambahkan minimal 1 foto atau teks ke kanvas untuk memesan.";
const SHIPPING_NOTE =
  "Belum termasuk ongkos kirim. Admin akan mengonfirmasi harga akhir di WhatsApp.";

type SubmitStatus = "idle" | "processing" | "error" | "done";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type EditorWorkspaceProps = {
  product: Product;
};

export default function EditorWorkspace({ product }: EditorWorkspaceProps) {
  const canvasApiRef = useRef<Canvas2DApi | null>(null);
  // Fungsi tombol unggah galeri, didaftarkan oleh ImageGallery; dipakai
  // tombol "Tambah foto" di kanvas kosong (Langkah 30)
  const uploadRequestRef = useRef<(() => void) | null>(null);
  const viewerApiRef = useRef<Viewer3DApi | null>(null);

  // Satu jembatan tekstur dipakai bersama: kanvas 2D mengisi, 3D membaca
  const [textureBridge] = useState(() =>
    createTextureBridge(product.canvasWidth, product.canvasHeight),
  );

  const [order, setOrder] = useState<OrderValues>(INITIAL_ORDER);
  // Jumlah foto dan teks di kanvas (Langkah 25: teks saja sudah cukup untuk memesan)
  const [counts, setCounts] = useState<ObjectCounts>({ photos: 0, texts: 0 });
  const [status, setStatus] = useState<SubmitStatus>("idle");
  // URL wa.me terakhir (untuk tombol cadangan "Buka WhatsApp")
  const [waUrl, setWaUrl] = useState<string | null>(null);
  // Drawer form pesanan (Langkah 17)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  // Mode ganti foto (Langkah 20): ketukan thumbnail mengganti foto terpilih
  const [isReplacing, setIsReplacing] = useState(false);
  // Menu Posisi atau panel Teks terbuka: kolom Preview 3D dikunci
  // tingginya (desktop)
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const handleCanvasReady = useCallback((api: Canvas2DApi) => {
    canvasApiRef.current = api;
  }, []);

  const handleViewerReady = useCallback((api: Viewer3DApi) => {
    viewerApiRef.current = api;
  }, []);

  // Thumbnail galeri diketuk -> foto masuk ke tengah kanvas, atau
  // (saat mode ganti foto) menggantikan foto terpilih, lalu mode selesai
  const handleSelectPhoto = useCallback(
    async (url: string) => {
      const canvasApi = canvasApiRef.current;
      if (!canvasApi) return;
      if (isReplacing) {
        await canvasApi.replaceSelected(url);
        setIsReplacing(false);
      } else {
        await canvasApi.addImage(url);
      }
    },
    [isReplacing],
  );

  // Foto baru diunggah -> langsung masuk kanvas, berjenjang jika lebih dari
  // satu. Satu per satu (await) agar urutannya sesuai dan foto terakhir
  // terpilih. Mode ganti foto diakhiri dulu.
  const handleUpload = useCallback(async (urls: string[]) => {
    setIsReplacing(false);
    const canvasApi = canvasApiRef.current;
    if (!canvasApi) return;
    for (const [index, url] of urls.entries()) {
      await canvasApi.addImage(url, index);
    }
  }, []);

  // Foto dihapus dari galeri -> semua salinannya di kanvas ikut dihapus
  const handleRemovePhoto = useCallback((url: string) => {
    canvasApiRef.current?.removeImagesBySrc(url);
  }, []);

  const orderErrors = validateOrder(order);
  const isFormValid = Object.keys(orderErrors).length === 0;
  const hasDesign = counts.photos + counts.texts > 0;
  const isProcessing = status === "processing";
  const canSubmit = isFormValid && hasDesign && !isProcessing;

  // Alasan tombol nonaktif (keputusan pengguna: tombol nonaktif, bukan
  // menampilkan semua galat saat ditekan)
  const hint = !hasDesign
    ? ORDER_MESSAGES.design
    : !isFormValid
      ? "Lengkapi form pesanan terlebih dahulu."
      : undefined;

  // Total di kaki drawer; "-" selama jumlah belum valid
  const quantity = orderErrors.quantity ? null : Number(order.quantity);
  const unitPriceText = formatRupiah(product.price);
  const totalText =
    quantity === null ? "-" : formatRupiah(product.price * quantity);

  // Buka drawer: buat thumbnail ringkasan dari kanvas saat itu
  const openDrawer = () => {
    setThumbnailUrl(canvasApiRef.current?.exportThumbnail() ?? "");
    setDrawerOpen(true);
  };
  // Tidak bisa ditutup selama proses kirim
  const closeDrawer = () => {
    if (!isProcessing) setDrawerOpen(false);
  };

  // Ekspor dua gambar, unggah, lalu buka WhatsApp.
  // Dipakai juga oleh tombol "Coba lagi".
  const handleSubmit = useCallback(async () => {
    const canvasApi = canvasApiRef.current;
    const viewerApi = viewerApiRef.current;
    if (!canvasApi || !viewerApi) return;

    setStatus("processing");
    setWaUrl(null);
    try {
      // Cek nomor admin SEBELUM upload agar file tidak terunggah percuma
      const adminNumber = getAdminNumber();
      if (!adminNumber) {
        throw new Error(
          "NEXT_PUBLIC_ADMIN_WA_NUMBER kosong atau salah format (contoh: 62812xxxxxxx)",
        );
      }

      const print = await canvasApi.exportPrint();
      // Pastikan perubahan terakhir di kanvas sudah sampai ke tekstur 3D
      await wait(THROTTLE_MS * 2);
      const preview = await viewerApi.capturePreview();
      const { previewUrl, printUrl } = await uploadDesign(
        product.id,
        preview,
        print,
      );

      const message = buildOrderMessage({
        productName: product.name,
        unitPrice: product.price,
        quantity: Number(order.quantity),
        name: order.name,
        note: order.note,
        previewUrl,
        printUrl,
      });
      const url = buildWhatsAppUrl(adminNumber, message);
      setWaUrl(url);
      setStatus("done");

      // Buka WhatsApp di jendela/aplikasi terpisah; editor tetap utuh
      // (PRD bagian 10). Bisa diblokir pop-up blocker karena dipanggil
      // setelah proses async, jadi tombol cadangan tetap ditampilkan.
      window.open(url, "_blank", "noopener");
    } catch (error) {
      console.error("[kirim desain] gagal:", error);
      setStatus("error");
    }
  }, [product.id, product.name, product.price, order]);

  return (
    <>
      <EditorLayout
        lockPreviewHeight={isPanelOpen}
        canvas={
          <Canvas2D
            width={product.canvasWidth}
            height={product.canvasHeight}
            printArcDeg={product.printArcDeg}
            onReady={handleCanvasReady}
            onCountsChange={setCounts}
            textureBridge={textureBridge}
            positionLabels={getPositionLabels({
              hasHandle: product.hasHandle,
              printArcDeg: product.printArcDeg,
            })}
            isReplacing={isReplacing}
            onReplaceModeChange={setIsReplacing}
            onPanelOpenChange={setIsPanelOpen}
            onRequestUpload={() => uploadRequestRef.current?.()}
          />
        }
        viewer={
          // Kartu "Preview 3D" (DESIGN.md bagian 5.2 dan 5.3).
          // Desktop: kartu mengisi sisa tinggi kolom kanan, kotak 3D ikut meregang.
          <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 lg:min-h-0 lg:flex-1 lg:gap-4 lg:p-5">
            {/* Judul hanya di layar lebar; di HP sudah ada tab "Preview 3D" */}
            <h2 className="hidden font-heading text-lg font-semibold lg:block">
              Preview 3D
            </h2>
            <div className="lg:min-h-[280px] lg:flex-1">
              <Viewer3D
                radius={product.radius}
                height={product.height}
                hasHandle={product.hasHandle}
                printArcDeg={product.printArcDeg}
                shape={product.shape}
                textureBridge={textureBridge}
                productName={product.name}
                onReady={handleViewerReady}
              />
            </div>
            <p className="text-[13px] text-muted">
              <span className="hidden lg:inline">
                Seret untuk memutar 360 derajat.
              </span>
              <span className="lg:hidden">Geser untuk memutar 360 derajat.</span>
            </p>
          </div>
        }
        gallery={
          <ImageGallery
            uploadRequestRef={uploadRequestRef}
            onSelect={(url) => void handleSelectPhoto(url)}
            isReplacing={isReplacing}
            onCancelReplace={() => setIsReplacing(false)}
            onUpload={(urls) => void handleUpload(urls)}
            onRemove={handleRemovePhoto}
          />
        }
        priceCard={
          // Kartu harga (desktop), DESIGN.md bagian 5.2
          <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-muted">Harga per pcs</p>
              <p className="font-heading text-xl font-semibold text-accent-strong">
                {unitPriceText}
              </p>
            </div>
            <button
              type="button"
              onClick={openDrawer}
              disabled={!hasDesign}
              aria-describedby={hasDesign ? undefined : "order-open-hint"}
              className="min-h-[52px] w-full rounded-lg bg-primary px-4 font-semibold text-white enabled:hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
            >
              Pesan sekarang →
            </button>
            {!hasDesign && (
              <p id="order-open-hint" className="-mt-2 text-[13px] text-muted">
                {EMPTY_CANVAS_ORDER_HINT}
              </p>
            )}
          </div>
        }
        bottomBar={
          // Bar bawah menempel (HP), DESIGN.md bagian 5.3. Tanpa teks tambahan
          // saat nonaktif; petunjuk kanvas kosong sudah menjelaskan.
          <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t-2 border-accent bg-brand px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
            <div>
              <p className="text-xs text-accent">Harga per pcs</p>
              <p className="font-heading text-lg font-semibold text-white">
                {unitPriceText}
              </p>
            </div>
            <button
              type="button"
              onClick={openDrawer}
              disabled={!hasDesign}
              className="min-h-[52px] flex-1 rounded-lg bg-accent px-4 font-semibold text-brand disabled:cursor-not-allowed disabled:bg-brand-raised disabled:text-on-brand-muted"
            >
              Pesan sekarang
            </button>
          </div>
        }
      />

      <OrderDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        locked={isProcessing}
        productName={product.name}
        photoCount={counts.photos}
        textCount={counts.texts}
        thumbnailUrl={thumbnailUrl}
        canvasWidth={product.canvasWidth}
        canvasHeight={product.canvasHeight}
        form={
          <OrderForm values={order} onChange={setOrder} disabled={isProcessing} />
        }
        footer={
          <div className="flex flex-col gap-3">
            {/* Desktop: rincian harga, total, tombol, catatan ongkos kirim */}
            <div className="hidden flex-col gap-3 lg:flex">
              <div className="flex justify-between gap-3 text-sm text-muted">
                <span>
                  {unitPriceText} x {quantity ?? "-"}
                </span>
                <span>{totalText}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold">Total</span>
                <span className="font-heading text-xl font-semibold text-accent-strong">
                  {totalText}
                </span>
              </div>
              <WhatsAppButton
                disabled={!canSubmit}
                onClick={() => void handleSubmit()}
                hint={isProcessing ? undefined : hint}
              />
              <p className="text-xs text-muted">{SHIPPING_NOTE}</p>
            </div>

            {/* HP: satu baris total + tombol (catatan ongkos kirim ada di badan) */}
            <div className="flex items-start gap-4 lg:hidden">
              <div className="flex min-h-[52px] flex-col justify-center">
                <span className="text-xs text-muted">Total</span>
                <span className="font-heading font-semibold text-accent-strong">
                  {totalText}
                </span>
              </div>
              <div className="flex-1">
                <WhatsAppButton
                  disabled={!canSubmit}
                  onClick={() => void handleSubmit()}
                  hint={isProcessing ? undefined : hint}
                />
              </div>
            </div>

            {status === "error" && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-error bg-surface p-3"
              >
                <p className="text-sm text-error">{UPLOAD_FAILED_TEXT}</p>
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={!canSubmit}
                  className="min-h-11 self-start rounded-lg border border-line bg-surface px-4 font-medium text-foreground enabled:hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {/* Cadangan jika WhatsApp tidak terbuka otomatis (pop-up diblokir).
                Ketukan langsung pada tautan tidak pernah diblokir. */}
            {status === "done" && waUrl && (
              <div
                role="status"
                className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-3"
              >
                <p className="text-sm text-foreground">
                  Desain berhasil dikirim. Jika WhatsApp tidak terbuka, tekan
                  tombol di bawah.
                </p>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center justify-center self-start rounded-lg border border-primary bg-surface px-4 font-medium text-primary hover:bg-background"
                >
                  Buka WhatsApp
                </a>
              </div>
            )}
          </div>
        }
      />

      {/* Di atas drawer (z-50 vs z-40) */}
      {isProcessing && <Loader message={LOADING_TEXT} />}
    </>
  );
}
