"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import EditorLayout from "@/components/editor/EditorLayout";
import ImageGallery from "@/components/editor/ImageGallery";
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
import type { Product } from "@/constants/products";
import { createTextureBridge, THROTTLE_MS } from "@/utils/textureBridge";
import { uploadDesign } from "@/utils/uploadDesign";
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  getAdminNumber,
} from "@/utils/whatsappGenerator";

// Menghubungkan galeri, kanvas 2D, preview 3D, form, dan tombol kirim.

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

type SubmitStatus = "idle" | "processing" | "error" | "done";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type EditorWorkspaceProps = {
  product: Product;
};

export default function EditorWorkspace({ product }: EditorWorkspaceProps) {
  const canvasApiRef = useRef<Canvas2DApi | null>(null);
  const viewerApiRef = useRef<Viewer3DApi | null>(null);

  // Satu jembatan tekstur dipakai bersama: kanvas 2D mengisi, 3D membaca
  const [textureBridge] = useState(() =>
    createTextureBridge(product.canvasWidth, product.canvasHeight),
  );

  const [order, setOrder] = useState<OrderValues>(INITIAL_ORDER);
  const [objectCount, setObjectCount] = useState(0);
  const [status, setStatus] = useState<SubmitStatus>("idle");
  // URL wa.me terakhir (untuk tombol cadangan "Buka WhatsApp")
  const [waUrl, setWaUrl] = useState<string | null>(null);

  const handleCanvasReady = useCallback((api: Canvas2DApi) => {
    canvasApiRef.current = api;
  }, []);

  const handleViewerReady = useCallback((api: Viewer3DApi) => {
    viewerApiRef.current = api;
  }, []);

  // Thumbnail galeri diketuk -> foto masuk ke tengah kanvas
  const handleSelectPhoto = useCallback((url: string) => {
    void canvasApiRef.current?.addImage(url);
  }, []);

  const isFormValid = Object.keys(validateOrder(order)).length === 0;
  const hasDesign = objectCount > 0;
  const isProcessing = status === "processing";
  const canSubmit = isFormValid && hasDesign && !isProcessing;

  // Alasan tombol nonaktif (keputusan pengguna: tombol nonaktif, bukan
  // menampilkan semua galat saat ditekan)
  const hint = !hasDesign
    ? ORDER_MESSAGES.design
    : !isFormValid
      ? "Lengkapi form pesanan terlebih dahulu."
      : undefined;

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
        canvas={
          <Canvas2D
            width={product.canvasWidth}
            height={product.canvasHeight}
            printArcDeg={product.printArcDeg}
            onReady={handleCanvasReady}
            onObjectCountChange={setObjectCount}
            textureBridge={textureBridge}
          />
        }
        viewer={
          // Kartu "Preview 3D" (DESIGN.md bagian 5.2 dan 5.3)
          <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 lg:gap-4 lg:p-5">
            {/* Judul hanya di layar lebar; di HP sudah ada tab "Preview 3D" */}
            <h2 className="hidden font-heading text-lg font-semibold lg:block">
              Preview 3D
            </h2>
            <Viewer3D
              radius={product.radius}
              height={product.height}
              hasHandle={product.hasHandle}
              printArcDeg={product.printArcDeg}
              textureBridge={textureBridge}
              onReady={handleViewerReady}
            />
            <p className="text-[13px] text-muted">
              <span className="hidden lg:inline">
                Seret untuk memutar 360 derajat.
              </span>
              <span className="lg:hidden">Geser untuk memutar 360 derajat.</span>
            </p>
          </div>
        }
        gallery={<ImageGallery onSelect={handleSelectPhoto} />}
        form={
          <div className="flex flex-col gap-4">
            <OrderForm values={order} onChange={setOrder} disabled={isProcessing} />

            {status === "error" && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-error bg-white p-4"
              >
                <p className="text-sm text-error">{UPLOAD_FAILED_TEXT}</p>
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={!canSubmit}
                  className="min-h-11 self-start rounded-lg border border-line bg-white px-4 font-medium text-foreground enabled:hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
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
                className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4"
              >
                <p className="text-sm text-foreground">
                  Desain berhasil dikirim. Jika WhatsApp tidak terbuka, tekan
                  tombol di bawah.
                </p>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center justify-center self-start rounded-lg border border-primary bg-white px-4 font-medium text-primary hover:bg-background"
                >
                  Buka WhatsApp
                </a>
              </div>
            )}
          </div>
        }
        submit={
          <WhatsAppButton
            disabled={!canSubmit}
            onClick={() => void handleSubmit()}
            hint={isProcessing ? undefined : hint}
          />
        }
      />

      {isProcessing && <Loader message={LOADING_TEXT} />}
    </>
  );
}
