import { randomUUID } from "node:crypto";
import { getProduct } from "@/constants/products";
import { STORAGE_BUCKET, createServerSupabase } from "@/lib/supabase-server";
import { ALLOWED_TYPES, MAX_EXPORT_SIZE } from "@/utils/imageValidation";

// POST /api/upload-url (PRD bagian 6).
// Memeriksa permintaan, lalu membuat DUA signed upload URL (preview + print).
// File gambarnya sendiri TIDAK lewat sini: browser mengunggah langsung ke
// Supabase memakai token dari respons (batas body fungsi Vercel ~4,5 MB).

// ---- Tipe kontrak (dipakai juga oleh browser lewat `import type`) ----

export type UploadKind = "preview" | "print";

export type UploadUrlRequest = {
  productId: string;
  files: { kind: UploadKind; type: string; size: number }[];
};

export type UploadUrlResponse = {
  orderKey: string;
  uploads: {
    kind: UploadKind;
    path: string;
    token: string;
    publicUrl: string;
  }[];
};

export type UploadUrlErrorCode =
  | "INVALID_INPUT"
  | "FILE_TOO_LARGE"
  | "UNSUPPORTED_TYPE"
  | "STORAGE_ERROR";

export type UploadUrlError = {
  error: { code: UploadUrlErrorCode; message: string };
};

// ---- Aturan ----

// Nama file ditentukan server, bukan browser (PRD bagian 6)
const FILE_BASENAME: Record<UploadKind, string> = {
  preview: "preview-mockup",
  print: "cetakan-produksi",
};

const EXTENSION: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

function errorResponse(
  status: number,
  code: UploadUrlErrorCode,
  message: string,
) {
  const body: UploadUrlError = { error: { code, message } };
  return Response.json(body, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Contoh: "1732090000-ab12cd" (detik unix + 6 karakter hex acak)
function createOrderKey() {
  const seconds = Math.floor(Date.now() / 1000);
  const random = randomUUID().replace(/-/g, "").slice(0, 6);
  return `${seconds}-${random}`;
}

export async function POST(request: Request) {
  // 1. Bentuk permintaan
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "INVALID_INPUT", "Permintaan harus berupa JSON.");
  }
  if (!isRecord(body) || typeof body.productId !== "string") {
    return errorResponse(400, "INVALID_INPUT", "productId wajib diisi.");
  }
  if (!getProduct(body.productId)) {
    return errorResponse(400, "INVALID_INPUT", "Produk tidak dikenal.");
  }

  const files = body.files;
  if (!Array.isArray(files) || files.length !== 2 || !files.every(isRecord)) {
    return errorResponse(400, "INVALID_INPUT", "files harus berisi tepat dua item.");
  }
  const kinds = files.map((file) => file.kind).sort();
  if (kinds[0] !== "preview" || kinds[1] !== "print") {
    return errorResponse(
      400,
      "INVALID_INPUT",
      "files harus berisi satu preview dan satu print.",
    );
  }
  for (const file of files) {
    if (typeof file.type !== "string") {
      return errorResponse(400, "INVALID_INPUT", "type wajib diisi.");
    }
    if (
      typeof file.size !== "number" ||
      !Number.isInteger(file.size) ||
      file.size <= 0
    ) {
      return errorResponse(400, "INVALID_INPUT", "size harus bilangan bulat positif.");
    }
  }

  // 2. Tipe file
  if (files.some((file) => !ALLOWED_TYPES.includes(file.type as string))) {
    return errorResponse(
      415,
      "UNSUPPORTED_TYPE",
      "Tipe file harus image/png, image/jpeg, atau image/webp.",
    );
  }

  // 3. Ukuran (batas asli juga ditegakkan oleh bucket)
  if (files.some((file) => (file.size as number) > MAX_EXPORT_SIZE)) {
    return errorResponse(413, "FILE_TOO_LARGE", "Ukuran file maksimal 5 MB.");
  }

  // 4. Buat signed upload URL untuk tiap file
  try {
    const storage = createServerSupabase().storage.from(STORAGE_BUCKET);
    const orderKey = createOrderKey();

    const uploads = await Promise.all(
      files.map(async (file) => {
        const kind = file.kind as UploadKind;
        const path = `${orderKey}/${FILE_BASENAME[kind]}.${EXTENSION[file.type as string]}`;
        const { data, error } = await storage.createSignedUploadUrl(path);
        if (error || !data) {
          throw new Error(error?.message ?? "signed URL kosong");
        }
        const { publicUrl } = storage.getPublicUrl(path).data;
        return { kind, path: data.path, token: data.token, publicUrl };
      }),
    );

    const response: UploadUrlResponse = { orderKey, uploads };
    return Response.json(response);
  } catch (error) {
    // Catat pesan galat saja (tidak pernah berisi kunci)
    console.error(
      "[upload-url] gagal membuat signed URL:",
      error instanceof Error ? error.message : error,
    );
    return errorResponse(
      500,
      "STORAGE_ERROR",
      "Gagal menyiapkan tempat penyimpanan. Coba lagi.",
    );
  }
}
