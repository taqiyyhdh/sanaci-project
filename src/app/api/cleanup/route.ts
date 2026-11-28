import { timingSafeEqual } from "node:crypto";
import { STORAGE_BUCKET, createServerSupabase } from "@/lib/supabase-server";

// GET /api/cleanup (PRD bagian 6).
// Dipanggil Vercel Cron sekali sehari (jadwal di vercel.json). Menghapus
// folder pesanan yang berumur lebih dari 7 hari lewat Storage API
// (list lalu remove), supaya file fisiknya ikut terhapus.

const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari
const PAGE_SIZE = 1000; // jumlah entri per halaman saat list

// Nama folder dibuat server di /api/upload-url: "{detik unix}-{6 hex}",
// misalnya "1732090000-ab12cd". Umur folder dibaca dari angka detiknya.
const ORDER_FOLDER_PATTERN = /^(\d{10})-[0-9a-f]{6}$/;

type CleanupErrorCode = "UNAUTHORIZED" | "STORAGE_ERROR";

function errorResponse(status: number, code: CleanupErrorCode, message: string) {
  return Response.json({ error: { code, message } }, { status });
}

// Bandingkan header dengan "Bearer <CRON_SECRET>".
// timingSafeEqual dipakai agar lama perbandingan tidak membocorkan isi rahasia.
function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("[cleanup] CRON_SECRET belum diisi; semua permintaan ditolak");
    return false;
  }
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(request.headers.get("authorization") ?? "");
  // timingSafeEqual mewajibkan panjang yang sama
  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return errorResponse(401, "UNAUTHORIZED", "Akses ditolak.");
  }

  try {
    const storage = createServerSupabase().storage.from(STORAGE_BUCKET);
    const now = Date.now();

    // 1. Kumpulkan dulu SEMUA folder lama (per halaman).
    //    Penghapusan dilakukan setelahnya agar offset tidak bergeser.
    const oldFolders: string[] = [];
    for (let offset = 0; ; offset += PAGE_SIZE) {
      const { data, error } = await storage.list("", {
        limit: PAGE_SIZE,
        offset,
        sortBy: { column: "name", order: "asc" },
      });
      if (error) throw new Error(error.message);

      for (const entry of data) {
        // Entri berupa file (id terisi) atau nama di luar pola: lewati, demi aman
        const match = ORDER_FOLDER_PATTERN.exec(entry.name);
        if (entry.id !== null || !match) continue;
        const createdAtMs = Number(match[1]) * 1000;
        if (now - createdAtMs > MAX_AGE_MS) oldFolders.push(entry.name);
      }
      if (data.length < PAGE_SIZE) break;
    }

    // 2. Hapus isi tiap folder lama. Folder di Storage hanya awalan nama,
    //    jadi folder hilang sendiri saat semua filenya terhapus.
    let deleted = 0;
    for (const folder of oldFolders) {
      const { data: files, error: listError } = await storage.list(folder, {
        limit: PAGE_SIZE,
      });
      if (listError) throw new Error(listError.message);

      const paths = files
        .filter((file) => file.id !== null)
        .map((file) => `${folder}/${file.name}`);
      if (paths.length === 0) continue;

      const { data: removed, error: removeError } = await storage.remove(paths);
      if (removeError) throw new Error(removeError.message);
      deleted += removed.length;
    }

    return Response.json({ deleted });
  } catch (error) {
    // Catat pesan galat saja (tidak pernah berisi kunci)
    console.error(
      "[cleanup] gagal membersihkan file:",
      error instanceof Error ? error.message : error,
    );
    return errorResponse(500, "STORAGE_ERROR", "Gagal membersihkan file lama.");
  }
}
