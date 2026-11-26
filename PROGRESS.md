# PROGRESS.md

Catatan kemajuan proyek. Sumber kebenaran tetap `PRD.md` (bagian 8 untuk langkah dan Definition of Done).

## Cara memakai

- Agen membaca file ini di awal sesi untuk tahu posisi terakhir, lalu memperbarui di akhir langkah.
- Centang `[x]` hanya jika kriteria itu benar-benar sudah diuji. Kriteria visual (3D, tampilan HP) dicentang oleh pengguna setelah melihat sendiri.
- Isi "Catatan" dengan hal yang perlu diingat sesi berikutnya: keputusan, masalah yang belum selesai, nilai yang disetel (misalnya posisi gagang mug).

## Status ringkas

| Fase | Langkah | Status |
| --- | --- | --- |
| 1. Fondasi dan katalog | 1-3 | Belum mulai |
| 2. Editor kanvas ganda | 4-8 | Belum mulai |
| 3. Awan dan WhatsApp | 9-12 | Belum mulai |

Langkah berikutnya: **Langkah 1**

---

## Fase 1: Fondasi dan katalog statis

### Langkah 1: Inisialisasi proyek
- [ ] `npm run dev` berjalan tanpa galat
- [ ] Semua paket terpasang dengan versi terkunci (tanpa `^`)
- [ ] Versi terpasang dicatat di `CLAUDE.md`
- [ ] `.env.example` dibuat; `.env.local` masuk `.gitignore`
- [ ] Gaya mode gelap bawaan template dihapus (hanya tema terang)

Catatan:

### Langkah 2: Data produk
- [ ] `src/constants/products.ts` lolos pemeriksaan TypeScript
- [ ] `canvasHeight` kedua produk sesuai rumus PRD bagian 4

Catatan:

### Langkah 3: Katalog
- [ ] Katalog menampilkan dua produk (foto, nama, harga)
- [ ] Foto diambil dari `public/images/{id}.jpg` (`tumbler-sakura.jpg`, `mug-keramik.jpg`)
- [ ] Tombol menuju `/editor/tumbler-sakura` dan `/editor/mug-keramik`
- [ ] `id` tidak dikenal menampilkan "Produk tidak ditemukan."

Catatan:

---

## Fase 2: Editor kanvas ganda

### Langkah 4: Layout responsif
- [ ] Layout benar di lebar 1280 px
- [ ] Layout benar di lebar 360 px
- [ ] Di HP muncul tab "Desain" dan "Preview 3D"

Catatan:

### Langkah 5: Galeri foto
- [ ] Foto ke-6 ditolak dengan pesan galeri penuh
- [ ] File di atas 3 MB ditolak dengan pesan
- [ ] Format selain PNG/JPG/WEBP ditolak dengan pesan
- [ ] Thumbnail tampil untuk foto yang lolos
- [ ] Catatan privasi tampil di dekat tombol unggah

Catatan:

### Langkah 6: Kanvas 2D
- [ ] Foto bisa ditambah, digeser, diperbesar, dan diputar
- [ ] Foto bisa diurutkan (depan/belakang) dan dihapus
- [ ] Undo membatalkan hingga 20 perubahan terakhir
- [ ] Peringatan muncul saat menutup halaman jika ada foto di kanvas
- [ ] Tidak ada galat SSR (Fabric hanya di browser)

Catatan:

### Langkah 7: Geometri 3D
- [ ] Gelas 3D tampil dan bisa diputar 360 derajat
- [ ] Gagang mug berada di celah area cetak (dicek pengguna)

Catatan: nilai awal gagang `torusGeometry [0.5, 0.12, 16, 32, Math.PI]` dan `thetaStart` 135 derajat; catat nilai akhir di sini.

### Langkah 8: Sinkronisasi tekstur
- [ ] Foto kotak di kanvas tampak kotak di 3D, tidak melar (dicek pengguna)
- [ ] Pembaruan terlihat di bawah 1 detik (dicek di HP)

Catatan:

---

## Fase 3: Penyimpanan awan dan WhatsApp

### Langkah 9: Siapkan Supabase
- [ ] Bucket `custom-orders` ada, publik, batas MIME dan 5 MB aktif
- [ ] Unggahan langsung tanpa signed URL ditolak
- [ ] Variabel lingkungan terisi (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)

Catatan:

### Langkah 10: Form pesanan, ekspor, dan upload
- [ ] Form mengikuti aturan PRD bagian 9 (nama, jumlah, catatan; pesan galat per field)
- [ ] Tombol "Kirim ke WA" nonaktif saat form tidak valid atau kanvas kosong
- [ ] `/api/upload-url` sesuai kontrak PRD bagian 6 (validasi dan kode galat)
- [ ] Dua file terunggah dan kedua URL terbuka dengan gambar benar (bukan kosong atau hitam)
- [ ] Tombol nonaktif selama proses; kegagalan memunculkan "Coba lagi"

Catatan:

### Langkah 11: Tautan WhatsApp
- [ ] Pesan sesuai format PRD bagian 9 (produk, harga satuan, jumlah, total, nama, catatan, dua tautan)
- [ ] Catatan kosong ditulis "-"; harga berformat Rupiah
- [ ] Karakter spesial (spasi, `&`, baris baru) ter-encode benar
- [ ] Nomor admin dibaca dari `NEXT_PUBLIC_ADMIN_WA_NUMBER`

Catatan:

### Langkah 12: Pembersihan, pengujian, dan deploy
- [ ] `/api/cleanup` menghapus file di atas 7 hari
- [ ] `/api/cleanup` menolak permintaan tanpa `CRON_SECRET` (401)
- [ ] `vercel.json` berisi jadwal cron
- [ ] Semua variabel lingkungan, termasuk `CRON_SECRET`, terisi di Vercel
- [ ] Semua berkas uji di `test-assets/` lolos (PRD bagian 14)
- [ ] Diuji di HP asli
- [ ] Deploy Vercel berjalan

Catatan:

---

## Masalah terbuka

- (belum ada)

## Keputusan yang diambil

- (belum ada)
