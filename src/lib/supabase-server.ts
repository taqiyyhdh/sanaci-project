import { createClient } from "@supabase/supabase-js";

// Klien Supabase KHUSUS SERVER (PRD bagian 5).
// Memakai SUPABASE_SERVICE_ROLE_KEY, jadi file ini hanya boleh diimpor
// dari API Route. Variabel tanpa awalan NEXT_PUBLIC_ tidak pernah dikirim
// ke browser oleh Next.js, sehingga kunci tetap di server.

export const STORAGE_BUCKET = "custom-orders";

export function createServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    // Jangan cetak nilai kunci; cukup sebut variabel yang kurang
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diisi",
    );
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
