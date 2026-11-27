import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  UploadKind,
  UploadUrlRequest,
  UploadUrlResponse,
} from "@/app/api/upload-url/route";

// Sama dengan STORAGE_BUCKET di src/lib/supabase-server.ts. Tidak diimpor
// dari sana karena file itu khusus server.
const STORAGE_BUCKET = "custom-orders";

// Upload dua file desain ke Supabase Storage (PRD bagian 6 dan 8).
// 1. Minta dua signed upload URL ke server (/api/upload-url).
// 2. Unggah tiap file LANGSUNG ke Storage dengan token dari server.
// Browser hanya memakai anon key publik; anon key saja tidak bisa menulis.

let browserClient: SupabaseClient | null = null;

// Dibuat saat pertama dipakai (bukan saat modul dimuat)
function getBrowserSupabase() {
  if (!browserClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      throw new Error("Konfigurasi Supabase belum diisi.");
    }
    browserClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return browserClient;
}

export type UploadedDesign = {
  previewUrl: string; // preview 3D
  printUrl: string; // file cetak
};

export async function uploadDesign(
  productId: string,
  preview: Blob,
  print: Blob,
): Promise<UploadedDesign> {
  const blobs: Record<UploadKind, Blob> = { preview, print };

  // 1. Minta signed upload URL
  const requestBody: UploadUrlRequest = {
    productId,
    files: (Object.keys(blobs) as UploadKind[]).map((kind) => ({
      kind,
      type: blobs[kind].type,
      size: blobs[kind].size,
    })),
  };
  const response = await fetch("/api/upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  });
  if (!response.ok) {
    throw new Error(`upload-url gagal (HTTP ${response.status})`);
  }
  const { uploads } = (await response.json()) as UploadUrlResponse;

  // 2. Unggah kedua file bersamaan
  const storage = getBrowserSupabase().storage.from(STORAGE_BUCKET);
  await Promise.all(
    uploads.map(async ({ kind, path, token }) => {
      const blob = blobs[kind];
      const { error } = await storage.uploadToSignedUrl(path, token, blob, {
        contentType: blob.type,
      });
      if (error) throw new Error(`upload ${kind} gagal: ${error.message}`);
    }),
  );

  const urlOf = (kind: UploadKind) => {
    const found = uploads.find((upload) => upload.kind === kind);
    if (!found) throw new Error(`URL ${kind} tidak ada di respons`);
    return found.publicUrl;
  };
  return { previewUrl: urlOf("preview"), printUrl: urlOf("print") };
}
