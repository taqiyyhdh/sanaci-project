# PROGRESS.md

Catatan kemajuan proyek. Sumber kebenaran tetap `PRD.md` (bagian 8 untuk langkah dan Definition of Done). Acuan tampilan Fase UI: `design/DESIGN.md`.

## Cara memakai

- Agen membaca file ini di awal sesi untuk tahu posisi terakhir, lalu memperbarui di akhir langkah.
- Centang `[x]` hanya jika kriteria itu benar-benar sudah diuji. Kriteria visual (3D, tampilan HP) dicentang oleh pengguna setelah melihat sendiri.
- Isi "Catatan" dengan hal yang perlu diingat sesi berikutnya: keputusan, masalah yang belum selesai, nilai yang disetel (misalnya posisi gagang mug).

## Status ringkas

| Fase | Langkah | Status |
| --- | --- | --- |
| 1. Fondasi dan katalog | 1-3 | Selesai |
| 2. Editor kanvas ganda | 4-8 | Selesai |
| 3. Awan dan WhatsApp | 9-12 | Selesai |
| UI. Tampilan baru Sanaci Project | 13-17 | Selesai (di-merge ke `main` lewat PR #2) |
| Studio bagian 1. Pelengkap editor | 18-21 | Selesai, termasuk perbaikan studio dari pengguna (di-merge ke `main` lewat PR #3) |
| 3D bagian 1. Model gelas mirip foto katalog | 22-24 | Selesai (di-merge ke `main` lewat PR #4, `be6670a`) |
| Studio bagian 2. Teks dan font | 25-30 | Selesai (di-merge ke `main` lewat PR #5 dan #6, `b2a6289`) |
| Produk asli. Lima produk UMKM | 31-35 | Selesai, di-merge ke `main` lewat PR #7 (`de97a29`); hasil uji akhir di URL preview Vercel belum dicatat |
| UI bagian 2. Header dan hero | 36 | Langkah 36 selesai, kecuali uji di URL preview Vercel (branch `feat/header-hero`, belum di-push) |

MVP (Langkah 1-12) selesai dan sudah di-deploy ke Vercel.

Langkah berikutnya: pengguna push `feat/header-hero` (`git push -u origin feat/header-hero`), uji Langkah 36 di URL preview Vercel, lalu merge. Sesudah itu: halaman detail produk (ide pengguna 2026-12-03) sebagai fase baru di branch tersendiri, diawali draf PRD dan tata letak DESIGN. Fase Produk Asli sudah di-merge (PR #7); pengguna mengonfirmasi hasil uji akhirnya di URL preview Vercel agar kriteria terakhir DoD 35 bisa dicentang. Fase UI sudah di-merge ke `main` (PR #2, `9c2093c`); deploy produksi perlu dicek pengguna. Urutan kerja besar (keputusan pengguna, brainstorming 2026-12-01 dan 2026-12-02): Fase Studio bagian 1 (pelengkap editor, Langkah 18-21) → Fase 3D bagian 1 (Langkah 22-24, produk demo mirip foto katalog: bayangan, mug berlubang, tutup tumbler, bentuk dari data produk; keputusan pengguna 2026-12-02, dikerjakan sebelum teks + font) → teks + font → produk asli setelah ukuran asli tersedia (data produk baru, kanvas 300 DPI, branch tersendiri) → template (menunggu kanvas final). Ditunda: melengkapi form pesanan WhatsApp (field belum ditentukan). Tugas terpisah lain ada di "Masalah terbuka". Acuan tampilan ada di `design/DESIGN.md`.

---

## Fase 1: Fondasi dan katalog statis

### Langkah 1: Inisialisasi proyek
- [x] `npm run dev` berjalan tanpa galat
- [x] Semua paket terpasang dengan versi terkunci (tanpa `^`)
- [x] Versi terpasang dicatat di `CLAUDE.md`
- [x] `.env.example` dibuat; `.env.local` masuk `.gitignore` (`.env.example` dibuat pengguna karena agen diblokir `.claude/settings.json`)
- [x] Gaya mode gelap bawaan template dihapus (hanya tema terang)

Catatan:
- Proyek dibuat dengan `create-next-app@16.4.6` di folder sementara, lalu disalin ke sini. `.gitignore` lama dipertahankan dan hanya ditambah baris dari template (`.pnp`, `.yarn/*`, `*.pem`, `.pnpm-debug.log*`).
- Template Next 16 tidak membuat `postcss.config.mjs`; Tailwind berjalan lewat `@tailwindcss/turbopack` di `next.config.ts`.
- Galat `Can't resolve '@vercel/turbopack-next/internal/font/google/font'` saat `npm run dev`: impor font Google (Geist) dihapus dari `layout.tsx` dan `globals.css`, diganti font sistem sementara. Poppins/Inter (PRD bagian 7) ditambahkan saat token tema dibuat. Setelah perbaikan, pengguna menjalankan `npm run dev` sendiri: tidak ada galat.
- `next dev` otomatis membuat `AGENTS.md` (aturan agen dari Next.js). Pengguna memutuskan menyimpannya; `CLAUDE.md` merujuk `@AGENTS.md`.
- Aturan `Edit(./.env.*)` di `.claude/settings.json` juga memblokir `.env.example`; perubahan file itu dilakukan pengguna.
- `npx tsc --noEmit` dan `npm run lint` lolos.

### Langkah 2: Data produk
- [x] `src/constants/products.ts` lolos pemeriksaan TypeScript
- [x] `canvasHeight` kedua produk sesuai rumus PRD bagian 4

Catatan:
- `canvasHeight` tidak ditulis manual, tetapi dihitung oleh `calcCanvasHeight` lewat `defineProduct` dari `canvasWidth`, `height`, `radius`, dan `printArcDeg` produk itu sendiri (disetujui pengguna). Hasil: tumbler 2200 x 1050 (1050,42), mug 2000 x 707 (707,36), sama dengan tabel PRD.
- `radius` dan `height` diberi komentar "ganti dengan ukuran asli"; harga masih contoh.
- Ekspor: `Product`, `calcCanvasHeight`, `PRODUCT_LIST`, `ProductId`. Pencarian produk dan id tidak dikenal dibuat di Langkah 3.
- `npx tsc --noEmit` dan `npm run lint` lolos.

### Langkah 3: Katalog
- [x] Katalog menampilkan dua produk (foto, nama, harga) (dicek pengguna di browser)
- [x] Foto diambil dari `public/images/{id}.jpg` (`tumbler-sakura.jpg`, `mug-keramik.jpg`)
- [x] Tombol menuju `/editor/tumbler-sakura` dan `/editor/mug-keramik`
- [x] `id` tidak dikenal menampilkan "Produk tidak ditemukan."

Catatan:
- Token warna PRD bagian 7 ada di blok `@theme` di `src/app/globals.css` (satu-satunya tempat kode hex). Font: `font-heading` = Poppins 600, `font-body` = Inter 400/500 lewat `next/font/google`; `npm run build` berhasil mengunduh keduanya tanpa galat.
- Navbar (`[NAMA TOKO]` di kiri) ditaruh di `layout.tsx` sesuai PRD bagian 5, jadi tampil juga di halaman editor. Footer belum dibuat (PRD bagian 7 tidak memberi spesifikasinya).
- Teks judul dan kalimat beranda adalah usulan agen (PRD tidak memberi teks): "Desain Tumbler dan Mug Anda Sendiri" dan "Pilih gelas, unggah hingga 5 foto, lihat hasilnya dalam 3D, lalu kirim pesanan lewat WhatsApp.".
- Tombol "Desain Sekarang" memakai `text-white` (warna bawaan Tailwind, bukan hex) karena PRD tidak punya token teks di atas `primary`.
- `getProduct(id)` ditambahkan di `products.ts` (memakai `Object.hasOwn`, jadi `/editor/toString` juga menampilkan "Produk tidak ditemukan.").
- Diuji dengan `next start -p 3005`: `/`, `/editor/tumbler-sakura`, `/editor/mug-keramik` (HTTP 200, nama produk), `/editor/xyz` dan `/editor/toString` ("Produk tidak ditemukan."). Harga tampil "Rp 85.000" dan "Rp 45.000". Saat diuji, `/images/tumbler-sakura.jpg` masih 404 karena foto belum ada.
- Foto katalog ditambahkan pengguna: `tumbler-sakura.jpg` 1376x768 (288 KB) dan `mug-keramik.jpg` 1408x768 (458 KB), JPEG asli. Foto melebar, jadi dipotong persegi di tengah oleh `object-cover`; produk (termasuk gagang mug) tetap utuh. Tinggi 768 px di bawah saran 1000 px, bisa diganti nanti.
- `npx tsc --noEmit`, `npm run lint`, dan `npm run build` lolos.

---

## Fase 2: Editor kanvas ganda

### Langkah 4: Layout responsif
- [x] Layout benar di lebar 1280 px (dicek pengguna)
- [x] Layout benar di lebar 360 px (dicek pengguna)
- [x] Di HP muncul tab "Desain" dan "Preview 3D" (dicek pengguna)

Catatan:
- `src/components/editor/EditorLayout.tsx` (client component, disetujui pengguna) menerima slot `canvas`, `viewer`, `gallery`, `form`, `submit`. Langkah 5-10 cukup mengganti placeholder di `src/app/editor/[id]/page.tsx` dengan komponen asli.
- Panel tab yang tidak aktif disembunyikan dengan CSS (`hidden lg:block`), tidak di-unmount, supaya kanvas Fabric dan scene 3D tetap hidup saat tab berganti (penting untuk Langkah 8).
- Tombol "Kirim ke WA" `fixed bottom-0` di HP, ikut alur halaman di >= 1024 px; halaman diberi `pb-24` di HP agar isi tidak tertutup. Tombol masih nonaktif (logika di Langkah 10).
- Placeholder sementara: "Kanvas 2D" (rasio kanvas produk: 2200/1050 dan 2000/707), "Preview 3D" (persegi), 5 slot galeri, "Form pesanan". Label ini hilang saat komponen asli dibuat.
- Diuji: `tsc`, lint, build lolos; HTML `/editor/tumbler-sakura` dan `/editor/mug-keramik` memuat tab, panel, dan tombol; `/editor/xyz` tetap "Produk tidak ditemukan.".

### Langkah 5: Galeri foto
- [x] Foto ke-6 ditolak dengan pesan galeri penuh
- [x] File di atas 3 MB ditolak dengan pesan
- [x] Format selain PNG/JPG/WEBP ditolak dengan pesan
- [x] Thumbnail tampil untuk foto yang lolos (dicek pengguna)
- [x] Catatan privasi tampil di dekat tombol unggah

Catatan:
- Validasi ada di `src/utils/imageValidation.ts` (file baru, disetujui pengguna): `MAX_PHOTOS = 5`, `MAX_FILE_SIZE = 3 x 1024 x 1024` (3.145.728 byte), tipe `image/png|jpeg|webp` dan ekstensi `.png/.jpg/.jpeg/.webp` (type kosong diterima jika ekstensi benar), pesan persis PRD bagian 7. Fungsi `validateNewFiles(files, currentCount)` dipakai `ImageGallery.tsx`.
- Diuji dengan Node memakai berkas `test-assets/`: 10 dari 10 kasus lolos (6 foto sekaligus → 5 diterima + pesan penuh; foto ke-6 saat galeri berisi 5; 2.900.000 B diterima; 3.355.443 B ditolak; GIF ditolak, termasuk GIF yang diberi nama .jpg; .jpg dengan type kosong diterima; campuran).
- Kriteria 1-3 diuji pada logika validasi; pengguna juga mengecek di browser (thumbnail, pesan penolakan, tombol Hapus, tampilan HP): semua sesuai.
- `test-assets/` dibuat agen dengan skrip Node (foto katalog + byte kosong di ujung agar ukurannya tepat; gambar tetap tampil) dan masuk `.gitignore` (keputusan pengguna). Isi: `foto-lanskap.jpg`, `foto-besar.jpg`, `animasi.gif`, `foto-1..6.jpg`. Belum ada `foto-potret.jpg` dan `foto-kotak.png` (dibutuhkan Langkah 6 dan 8).
- `ImageGallery.tsx`: tombol "Unggah Foto (Maks 5)" membuka input file tersembunyi; jika galeri penuh, langsung menampilkan pesan penuh. Tiap thumbnail punya tombol "Hapus" (44 px) yang melepas blob URL. Semua blob URL dilepas saat halaman ditutup. Daftar foto masih disimpan di dalam `ImageGallery`; di Langkah 6 mungkin dipindah ke komponen induk agar kanvas bisa memakainya.
- HTML `/editor/mug-keramik` memuat tombol unggah, input `accept` yang benar, dan catatan privasi tepat di bawah tombol. `tsc`, lint, dan build lolos.

### Langkah 6: Kanvas 2D
- [x] Foto bisa ditambah, digeser, diperbesar, dan diputar (dicek pengguna)
- [x] Foto bisa diurutkan (depan/belakang) dan dihapus (dicek pengguna)
- [x] Undo membatalkan hingga 20 perubahan terakhir (dicek pengguna)
- [x] Peringatan muncul saat menutup halaman jika ada foto di kanvas (dicek pengguna)
- [x] Tidak ada galat SSR (Fabric hanya di browser)

Catatan:
- File baru (disetujui pengguna): `src/hooks/useFabric.ts`, `src/components/editor/Canvas2D.tsx`, `src/components/editor/EditorWorkspace.tsx` (menghubungkan galeri dan kanvas; memuat `Canvas2D` dengan `dynamic(..., { ssr: false })`), `src/constants/theme.ts` (warna kanvas Fabric: latar `#ffffff`, seleksi = nilai `primary`). `page.tsx` editor kini hanya merender `EditorWorkspace`.
- Kanvas Fabric memakai resolusi penuh produk (2200x1050 / 2000x707). Tampilan diperkecil dengan `setZoom(lebarWadah / canvasWidth)` + `setDimensions`, diukur dengan `ResizeObserver`. Ekspor di Langkah 10 perlu `multiplier = 1 / zoom` (atau setel zoom 1 sementara) agar resolusi penuh.
- Elemen `<canvas>` dibuat baru di setiap inisialisasi karena `dispose()` Fabric 7 async (aman untuk React Strict Mode).
- Foto baru: `FabricImage.fromURL`, skala seragam ~60% kanvas, di tengah. Pegangan tengah sisi (`mt/mb/ml/mr`) disembunyikan dan skew dikunci, jadi foto tidak bisa melar. `preserveObjectStacking: true`, `selection: false` (satu foto dipilih sekaligus).
- Undo: snapshot `JSON.stringify(canvas.toObject())` setelah tambah, `object:modified` (geser/ubah ukuran/putar), urutkan, dan hapus; maksimal 21 snapshot (awal + 20). Undo memakai `loadFromJSON` lalu memasang ulang gaya pegangan (tidak tersimpan di JSON).
- `beforeunload` aktif hanya jika kanvas berisi foto. Catatan: navigasi di dalam aplikasi (misalnya klik nama toko di navbar) tidak memicu `beforeunload`; ini perilaku browser.
- Galeri: thumbnail kini `<button>` yang memasukkan foto ke kanvas. Blob URL tidak lagi dilepas saat foto dihapus dari galeri (undo butuh URL itu), hanya saat halaman ditutup.
- Berkas uji: agen membuat `test-assets/foto-kotak.png` (papan catur 800x800). `foto-potret.jpg` perlu ditambahkan pengguna.
- Pengguna mengecek semua interaksi kanvas di browser (tambah, geser, perbesar, putar, urutkan, hapus, undo, peringatan tutup halaman): semua sesuai.
- Diuji agen: `tsc`, lint, build lolos; `fabric` hanya diimpor di file `'use client'`; `/editor/tumbler-sakura`, `/editor/mug-keramik`, `/editor/xyz` HTTP 200 di `next start`, log server bersih, HTML tidak memuat `<canvas>` (kanvas hanya dirender di browser).

### Langkah 7: Geometri 3D
- [x] Gelas 3D tampil dan bisa diputar 360 derajat (dicek pengguna)
- [x] Gagang mug berada di celah area cetak (dicek pengguna)

Catatan: nilai awal gagang `torusGeometry [0.5, 0.12, 16, 32, Math.PI]` dan `thetaStart` 135 derajat; catat nilai akhir di sini.
- Nilai akhir (dikonfirmasi pengguna: gelas bisa diputar 360°, gagang tepat di celah): gagang `torusGeometry [0.5, 0.12, 16, 32, Math.PI]`, posisi `[radius, 0, 0]` (= `[1.2, 0, 0]`), rotasi `[0, 0, -π/2]`; `thetaStart` mug 135° (celah 45-135°, berpusat di +X), tumbler 180° (sambungan di belakang). Konstanta ada di atas `src/components/editor/Viewer3D.tsx`.
- three.js mengukur theta dari sumbu +Z (menghadap kamera) ke arah +X.
- `Viewer3D.tsx` dimuat `dynamic(..., { ssr: false })` di `EditorWorkspace.tsx`. Canvas R3F: kamera `[0, 1, 6]` fov 45 (PRD bagian 14), `dpr [1, 2]`, `frameloop="demand"` (gambar ulang hanya saat berubah; Langkah 8 perlu memanggil `invalidate()` setelah tekstur diperbarui), `gl.preserveDrawingBuffer: true` (untuk screenshot Langkah 10).
- `<Environment>` drei memakai `<Lightformer>`, BUKAN `preset`: preset mengunduh HDR dari `raw.githack.com` (lambat di HP, gagal tanpa internet).
- Area cetak sementara berwarna penanda `SCENE_THEME.printAreaPlaceholder` (`#f3d5de`) di `src/constants/theme.ts`; diganti tekstur kanvas di Langkah 8.
- OrbitControls: tanpa geser (pan), jarak 4-9, sudut vertikal π/6 sampai π/2 + 0,3.
- Diuji agen: `tsc`, lint, build lolos; hex hanya di `globals.css` dan `theme.ts`; three/R3F hanya di `Viewer3D.tsx`; tiga halaman editor HTTP 200 di `next start`, log bersih.

### Langkah 8: Sinkronisasi tekstur
- [x] Foto kotak di kanvas tampak kotak di 3D, tidak melar (dicek pengguna)
- [x] Pembaruan terlihat di bawah 1 detik (dicek di HP)

Catatan:
- File baru `src/utils/textureBridge.ts` (disetujui pengguna): kanvas tekstur berukuran tetap, lebar `TEXTURE_WIDTH = 1024` px, tinggi mengikuti rasio kanvas produk (tumbler 1024x489, mug 1024x362). Alasan: kanvas tampilan Fabric berubah ukuran (zoom, retina), sedangkan sumber tekstur WebGL sebaiknya tetap.
- Alur: Fabric `after:render` → `canvas.getElement()` (kanvas bawah: foto + latar, tanpa garis seleksi) → `bridge.push` → setelah `THROTTLE_MS = 100` disalin dengan `drawImage` → `texture.needsUpdate = true` + `invalidate()` (karena `frameloop="demand"`). Banyak render beruntun digabung jadi satu pembaruan, dan gambar terakhir selalu terkirim.
- `Viewer3D.tsx`: komponen `PrintArea` membuat `CanvasTexture` dengan `colorSpace = SRGBColorSpace`, `dispose()` saat dilepas. Warna penanda `printAreaPlaceholder` dihapus dari `theme.ts`.
- Arah tekstur: tegak dan tidak terbalik cermin. Tumbler: tengah desain di depan, sambungan di belakang. Mug: tepi kiri dan kanan desain bertemu di gagang, tengah desain di sisi seberang gagang; tampilan awal (depan) memperlihatkan bagian kanan desain (akibat `thetaStart` 135°).
- Diuji agen: `tsc`, lint, build lolos; uji Node `createTextureBridge` dengan kanvas tiruan 8/8 lolos (rasio tekstur = rasio kanvas untuk kedua produk; 50 render beruntun → 1 pembaruan berisi gambar terakhir, ~160 ms; kanvas berukuran 0 dilewati; berhenti berlangganan berfungsi); tiga halaman editor HTTP 200 di `next start`, log bersih.
- Pengguna mengonfirmasi kedua kriteria visual (foto kotak tidak melar di 3D, pembaruan di bawah 1 detik).

---

## Fase 3: Penyimpanan awan dan WhatsApp

### Langkah 9: Siapkan Supabase
- [x] Bucket `custom-orders` ada, publik, batas MIME dan 5 MB aktif
- [x] Unggahan langsung tanpa signed URL ditolak
- [x] Variabel lingkungan terisi (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)

Catatan:
- Proyek Supabase dibuat pengguna di organization yang sudah ada (tier gratis). Bucket `custom-orders`: publik, `file_size_limit` 5242880 byte (5 MiB; validasi server di Langkah 10 tetap 5.000.000 byte sesuai PRD bagian 6), MIME `image/png`, `image/jpeg`, `image/webp`. Tidak ada policy INSERT/UPDATE di `storage.objects`.
- Dashboard Supabase baru memakai format kunci `sb_publishable_...` (diisi ke `NEXT_PUBLIC_SUPABASE_ANON_KEY`) dan `sb_secret_...` (diisi ke `SUPABASE_SERVICE_ROLE_KEY`). Keduanya berfungsi dengan `@supabase/supabase-js` 2.119.2.
- `NEXT_PUBLIC_SUPABASE_URL` harus domain saja (`https://xxxx.supabase.co`), tanpa `/rest/v1/` dan tanpa garis miring di akhir. Sempat salah salin, lalu diperbaiki pengguna.
- Diuji agen dengan skrip Node sementara di scratchpad (tidak masuk repo, tidak mencetak kunci) lewat `node --env-file=.env.local`: 12/12 lolos. Variabel terisi; bucket publik, 5 MB, MIME benar; unggahan langsung dengan anon key ditolak ("new row violates row-level security policy"); PNG lewat signed URL berhasil dan URL publik HTTP 200 `image/png`; GIF lewat signed URL ditolak; file 6 MB ditolak. File uji dihapus otomatis.
- Sempat muncul `fetch failed` (timeout jaringan sesaat), hilang saat diulang. Jika muncul saat demo, cek koneksi dan status proyek (proyek gratis bisa dijeda).
- `NEXT_PUBLIC_ADMIN_WA_NUMBER` dan `CRON_SECRET` belum wajib (Langkah 11 dan 12). `src/lib/supabase-server.ts` dibuat di Langkah 10.

### Langkah 10: Form pesanan, ekspor, dan upload
- [x] Form mengikuti aturan PRD bagian 9 (nama, jumlah, catatan; pesan galat per field) (logika diuji agen; tampilan galat dicek pengguna)
- [x] Tombol "Kirim ke WA" nonaktif saat form tidak valid atau kanvas kosong (dicek pengguna)
- [x] `/api/upload-url` sesuai kontrak PRD bagian 6 (validasi dan kode galat)
- [x] Dua file terunggah dan kedua URL terbuka dengan gambar benar (bukan kosong atau hitam) (dicek pengguna)
- [x] Tombol nonaktif selama proses; kegagalan memunculkan "Coba lagi" (dicek pengguna)

Catatan:
- Keputusan pengguna (PRD bagian 9 diperbarui): tombol "Kirim ke WA" NONAKTIF selama form tidak valid atau kanvas kosong; galat field tampil setelah field disentuh (blur). Di bawah tombol tampil alasan: "Tambahkan minimal satu foto ke desain." (PRD) atau "Lengkapi form pesanan terlebih dahulu." (usulan agen).
- Sementara (sampai Langkah 11): setelah upload berhasil tampil kotak "Desain berhasil diunggah." dengan tautan "Preview 3D" dan "File cetak". Di Langkah 11 kotak ini diganti dengan membuka WhatsApp.
- File baru: `src/lib/supabase-server.ts` (klien service role, hanya server), `src/app/api/upload-url/route.ts`, `src/utils/canvasExport.ts`, `src/utils/uploadDesign.ts` (di luar struktur PRD, disetujui pengguna; klien Supabase browser dengan anon key), `src/components/editor/OrderForm.tsx` (`validateOrder`, `ORDER_MESSAGES`), `src/components/editor/WhatsAppButton.tsx`, `src/components/ui/Loader.tsx`. `MAX_EXPORT_SIZE = 5_000_000` ditambahkan di `src/utils/imageValidation.ts`. Paket `server-only` tidak dipasang.
- Route: urutan cek = bentuk/productId/kind (400) → type (415) → size (413) → Supabase (500 `STORAGE_ERROR`, pesan dicatat di log tanpa kunci). `orderKey` = `{detik unix}-{6 hex}`; path `{orderKey}/preview-mockup.png` dan `{orderKey}/cetakan-produksi.png` (ekstensi mengikuti type). Tipe kontrak diekspor dari `route.ts` dan diimpor browser dengan `import type`.
- Ekspor cetak: `toDataURL({ format: 'png', multiplier: 1 / zoom })` = resolusi penuh produk; jika > 5 MB diulang dengan skala 0,85 lalu 0,7 (tetap PNG). Garis seleksi tidak ikut.
- Screenshot 3D: render sekali pada 1024x1024 (pixelRatio 1, aspek kamera 1), `toBlob`, lalu ukuran dikembalikan dan `invalidate()`. Jadi tetap berfungsi walau tab "Preview 3D" di HP tersembunyi. Sudut pandang = posisi kamera saat tombol ditekan. Sebelum screenshot ditunggu `2 x THROTTLE_MS` agar tekstur memuat perubahan terakhir.
- Diuji agen: `tsc`, lint, build lolos. Kunci secret asli tidak ada di `.next/static` (teks `sb_secret_` di bundle hanya kode pengecek awalan dari supabase-js). Uji `/api/upload-url` di `next start` (25/25 lolos): bukan JSON, body array, productId salah/`toString`, files hilang, tiga file, dua preview, size teks/pecahan → 400; gif → 415; 5.000.001 dan 6.000.000 → 413; GET → 405; tepat 5.000.000 → 200; permintaan valid → 200 dengan path benar, `uploadToSignedUrl` dengan anon key berhasil, kedua URL publik HTTP 200 `image/png`, token yang sama tidak bisa menimpa file. File uji dihapus. `validateOrder` di Node 15/15 lolos (trim nama, 2-50, jumlah bulat 1-100 termasuk 1.5/-1/kosong/1e1, catatan 300/301). Halaman editor memuat form dan tombol; `/editor/xyz` tetap "Produk tidak ditemukan.".
- Masalah jaringan berulang: permintaan PERTAMA ke Supabase dari mesin ini kadang `fetch failed` (juga terjadi di Langkah 9), percobaan berikutnya berhasil. Di aplikasi ini muncul sebagai pesan galat + "Coba lagi". Pantau lagi setelah deploy ke Vercel (Langkah 12).
- Pengguna mengecek semua kriteria di browser (form, tombol nonaktif, dua tautan dengan gambar benar, "Coba lagi" saat offline): semua sesuai. Pengamatan: gelas 3D tampak agak abu-abu, bukan putih bersih (lihat "Masalah terbuka").
- Catatan Langkah 11: `window.open` setelah proses async bisa diblokir pop-up blocker (terutama Safari iOS); pertimbangkan `location.href` ke wa.me.

### Langkah 11: Tautan WhatsApp
- [x] Pesan sesuai format PRD bagian 9 (produk, harga satuan, jumlah, total, nama, catatan, dua tautan)
- [x] Catatan kosong ditulis "-"; harga berformat Rupiah
- [x] Karakter spesial (spasi, `&`, baris baru) ter-encode benar
- [x] Nomor admin dibaca dari `NEXT_PUBLIC_ADMIN_WA_NUMBER`
- [x] WhatsApp terbuka dengan pesan benar; editor tetap utuh setelah kembali dari WhatsApp (dicek pengguna)

Catatan:
- File baru `src/utils/whatsappGenerator.ts`: `formatRupiah` (`"Rp" + Intl.NumberFormat('id-ID')` = `Rp85.000`, tanpa NBSP; katalog tetap "Rp 85.000" di `ProductCard.tsx`), `buildOrderMessage`, `parseAdminNumber`/`getAdminNumber` (angka 8-15 digit, tidak diawali 0 atau `+`), `buildWhatsAppUrl` (`encodeURIComponent`).
- `EditorWorkspace.handleSubmit`: nomor admin dicek SEBELUM upload (jika salah: `console.error` + kotak "Gagal mengirim desain…" + "Coba lagi"). Setelah upload: susun pesan, lalu `window.open(url, "_blank", "noopener")`. Kotak sementara Langkah 10 (dua tautan) diganti kotak "Desain berhasil dikirim. Jika WhatsApp tidak terbuka, tekan tombol di bawah." + tautan "Buka WhatsApp" (teks usulan agen) sebagai cadangan jika pop-up diblokir (Safari iOS). Dengan `noopener`, `window.open` selalu mengembalikan null, jadi kotak cadangan selalu tampil.
- Diuji agen: `tsc`, lint, build lolos. Uji Node 22/22 lolos: pesan contoh PRD bagian 9 (diambil langsung dari PRD.md) sama persis; Rp45.000, Rp4.500.000; catatan kosong/spasi → "-"; nama di-trim; catatan berisi `& ? # + %`, emoji, dan baris baru ter-encode (`%20`, `%26`, `%0A`) dan kembali utuh saat di-decode; 10 kasus `parseAdminNumber`. `NEXT_PUBLIC_ADMIN_WA_NUMBER` di `.env.local` terisi dan formatnya benar (nilai tidak ditampilkan); nomor tertanam di bundle browser, kunci secret tidak.
- Nomor sempat "tidak terdeteksi" di browser: formatnya sudah benar, penyebabnya server dev belum di-restart (variabel `NEXT_PUBLIC_` ditanam saat `npm run dev` dimulai). Setelah restart, pengguna mengonfirmasi WhatsApp terbuka dan editor tetap utuh.

### Langkah 12: Pembersihan, pengujian, dan deploy
- [x] `/api/cleanup` menghapus file di atas 7 hari
- [x] `/api/cleanup` menolak permintaan tanpa `CRON_SECRET` (401)
- [x] `vercel.json` berisi jadwal cron
- [x] Semua variabel lingkungan, termasuk `CRON_SECRET`, terisi di Vercel (dicek pengguna)
- [x] Semua berkas uji di `test-assets/` lolos (PRD bagian 14) (validasi otomatis lolos; `foto-potret.jpg` dan uji browser dicek pengguna)
- [x] Diuji di HP asli (dicek pengguna)
- [x] Deploy Vercel berjalan (dicek pengguna)

Catatan:
- File baru: `src/app/api/cleanup/route.ts` dan `vercel.json` (keduanya ada di PRD bagian 5). Jadwal `0 17 * * *` = 17.00 UTC = 00.00 WIB, sekali sehari (batas Vercel Hobby; waktu bisa meleset dalam jam itu). Cron hanya berjalan setelah deploy, tidak di `npm run dev`.
- Otorisasi: header harus persis `Bearer <CRON_SECRET>`, dibandingkan dengan `timingSafeEqual` (`node:crypto`). `CRON_SECRET` kosong di server → semua permintaan 401 + log peringatan (tanpa nilai). Vercel otomatis mengirim header ini jika `CRON_SECRET` diisi di pengaturan proyek.
- Umur folder dibaca dari nama `{detik unix}-{6 hex}` (dibuat `createOrderKey` di `/api/upload-url`), bukan dari `created_at` file. Folder lebih dari 7 hari: isi di-`list` lalu `remove`. Entri berupa file di akar bucket atau nama di luar pola dilewati. Daftar folder dikumpulkan per halaman (1000) dulu, baru dihapus, supaya offset tidak bergeser. Respons `{ deleted: <jumlah file> }`; galat Supabase → 500 `STORAGE_ERROR`.
- Diuji agen: `tsc`, lint, build lolos (`/api/cleanup` dinamis, tidak di-cache). Di `next start`: tanpa header, `Bearer salah`, `Basic`, `Bearer ` kosong → 401 `UNAUTHORIZED`; `POST` → 405; tanpa `CRON_SECRET` di server → 401. Uji penghapusan dengan skrip Node sementara di scratchpad (tidak mencetak kunci), 7/7 lolos: folder tahun 2001 dan 8 hari terhapus, folder 6 hari dan folder di luar pola tetap ada, `deleted` = 4 (tepat file uji, tidak ada pesanan asli terhapus), panggilan kedua `deleted` = 0. File uji dihapus. Teks `CRON_SECRET` tidak ada di `.next/static`.
- Uji `test-assets/` dengan `validateNewFiles` di Node 5/5 lolos (kotak dan lanskap diterima; `foto-besar.jpg` → "Ukuran foto maksimal 3 MB."; `animasi.gif` → pesan format; enam foto → 5 diterima + pesan galeri penuh). `foto-potret.jpg` belum ada.
- `fetch failed` muncul lagi (pengguna: ~3 dari 10 kirim gagal di `npm run dev`; agen: permintaan pertama skrip uji). Kegagalan memakan ~11 detik = batas waktu koneksi bawaan Node (10 detik), artinya Supabase tidak terjangkau, bukan galat kode atau kunci. Tidak bisa direproduksi dalam 34 uji koneksi agen (77 ms-1,8 detik, DNS IPv4/IPv6 normal). Dugaan: jaringan lokal tidak stabil. Kode tidak diubah; amati di log Vercel setelah deploy. Jika tetap terjadi di Vercel, tambahkan percobaan ulang di server (perbaikan terpisah).
- Peringatan di log dev yang bukan galat: LCP `tumbler-sakura.jpg` (saran `loading="eager"` di `ProductCard.tsx`, bisa ikut perubahan UI) dan `THREE.Clock deprecated` (dari dalam R3F, abaikan).
- Hasil deploy (dicek pengguna): aplikasi di-deploy ke Vercel; alur lengkap (katalog → editor → kirim → WhatsApp) berhasil di HP asli untuk tumbler dan mug lewat URL Vercel. `CRON_SECRET` terisi di Vercel: Run cron manual di Settings → Cron Jobs menjawab 200. Foto potret tidak melar di 3D. Pengguna tidak melaporkan `fetch failed` saat uji di Vercel.
- Catatan Vercel: perubahan variabel lingkungan baru berlaku setelah Redeploy.
- Urutan setelah langkah ini (keputusan pengguna): deploy dulu, lalu perbaiki gelas 3D abu-abu, lalu perubahan UI (perbarui PRD bagian 7 dulu).

---

## Fase UI: Tampilan baru Sanaci Project

Acuan: `design/DESIGN.md` dan gambar di `design/`. Branch: `feat/ui-baru`. Definition of Done lengkap di PRD bagian 8.

### Langkah 13: Token, font, dan logo
- [x] Semua token `DESIGN.md` bagian 1 ada di `@theme` dengan nilai persis
- [x] Tidak ada warna pink lama di kode; hex hanya di `globals.css` dan `theme.ts`
- [x] Garis seleksi Fabric hijau; latar file cetak tetap putih (diperiksa di kode; tampilan dicek pengguna)
- [x] Poppins 700 dan Inter 600 termuat
- [x] Logo `public/images/logo-sanaci.jpg` ada
- [x] `tsc`, lint, dan build lolos
- [x] Semua halaman tampil dengan palet baru (dicek pengguna)

Catatan:
- File diubah: `src/app/globals.css` (7 token lama diberi nilai baru, 10 token baru: `brand`, `brand-raised`, `on-brand-muted`, `accent`, `accent-strong`, `surface`, `soft`, `soft-strong`, `line-strong`, `error-soft`), `src/app/layout.tsx` (hanya berat font: Poppins 600/700, Inter 400/500/600), `src/constants/theme.ts` (`CANVAS_THEME.selection` #2C6443; `PREVIEW_THEME.divider` #DCE3D1 dan `labelText` #14261B; latar kanvas cetak dan `SCENE_THEME` tetap putih).
- Nama token lama dipertahankan, jadi komponen lama otomatis hijau tanpa disentuh. Tata letak belum berubah (Langkah 14-17). Navbar `[NAMA TOKO]` dan judul tab masih lama (Langkah 14). Wadah `Viewer3D` masih `bg-white` (diganti `bg-soft` di Langkah 16).
- Diuji agen: grep `src/` tanpa `#D6336C/#B02A5B/#FFF8FA/#F3D5DE`; hex hanya di `globals.css` dan `theme.ts`; 17 token di `@theme` sama persis dengan DESIGN.md bagian 1 (dibandingkan otomatis); CSS hasil build berisi `@font-face` Poppins 600/700 dan Inter 400/500/600; `tsc`, lint, build lolos; `next start`: `/`, `/editor/mug-keramik`, `/editor/tumbler-sakura`, `/editor/xyz` HTTP 200, `/editor/xyz` tetap "Produk tidak ditemukan.".
- Pengguna mengonfirmasi di `npm run dev`: katalog dan studio hijau-krem tanpa pink, garis seleksi kanvas hijau, file cetak tetap putih, gambar preview 4 sudut bergaris hijau muda.
- Peringatan `next/font` "Failed to download Poppins" sempat muncul di dev setelah berat 700 ditambah: gangguan jaringan sesaat (Google Fonts bisa dijangkau saat dites, build berhasil mengunduh). Hilang setelah `npm run dev` di-restart. Jika sering terulang, opsi permanen: `next/font/local` (perlu izin pengguna).

### Langkah 14: Header dan footer
- [x] Header katalog sesuai `DESIGN.md` bagian 4 (dicek pengguna di 1280 px dan 360 px)
- [x] Header studio sesuai `DESIGN.md` bagian 5.1; tombol kembali menuju `/`, minimal 44 px (dicek pengguna)
- [x] Logo dan nama toko di header menuju `/`
- [x] Footer hanya tampil di katalog
- [x] Navbar `[NAMA TOKO]` dilepas dari `layout.tsx`; tidak ada header ganda
- [x] Judul tab browser "Sanaci Project"
- [x] Halaman "Produk tidak ditemukan." memakai header dan footer katalog serta tombol "Kembali ke katalog" menuju `/`

Catatan:
- File baru (disetujui lewat DESIGN.md bagian 7): `src/components/layout/SiteHeader.tsx`, `src/components/layout/SiteFooter.tsx`, `src/components/editor/StudioHeader.tsx` (ketiganya server component, tanpa `'use client'`).
- `layout.tsx`: navbar dan impor `Link` dihapus, `metadata.title` = "Sanaci Project". Header kini dipasang per halaman.
- Titik pecah: header dan footer katalog berganti di 768 px (`md`), sesuai aturan katalog DESIGN.md bagian 4. Header studio berganti di 1024 px (`lg`), sama dengan batas desktop/HP studio.
- Tombol kembali studio dibuat dua tautan: versi ikon (`lg:hidden`, `aria-label="Kembali ke katalog"`, 44x44 px) dan versi teks "← Katalog" (`hidden lg:flex`, tinggi 44 px), karena `aria-label` tidak bisa diatur per lebar layar. Nama produk di header adalah `<h1>` halaman studio (dengan `truncate` untuk nama panjang di HP). `<h1>` lama di `main` dihapus.
- Logo memakai `next/image` dengan `loading="eager"` (Next 16: `priority` sudah usang, diganti `preload`/`loading`).
- `main` studio kini `max-w-[1200px] px-4 lg:px-8 py-6`. Isi katalog dan `EditorWorkspace` tidak diubah (Langkah 15 dan 16).
- Halaman "Produk tidak ditemukan." tetap HTTP 200 (tidak memakai `notFound()`), supaya perilaku lama tidak berubah.
- Diuji agen: `tsc`, lint, build lolos; tidak ada hex di komponen. Di `next start`: keempat halaman HTTP 200, judul "Sanaci Project", tepat satu `<header>` per halaman, tanpa teks `[NAMA TOKO]`; footer ada di `/` dan `/editor/xyz`, tidak ada di dua halaman editor; `/editor/xyz` memuat "Produk tidak ditemukan." dan tombol "Kembali ke katalog"; semua tautan logo, nama toko, dan tombol kembali menuju `/`.
- Pengguna mengonfirmasi header katalog, header studio, dan footer sesuai gambar `design/` di 1280 px dan 360 px.

### Langkah 15: Katalog
- [x] Hero, tiga langkah, dan grid produk sesuai `katalog-desktop.png` dan `katalog-hp.png` (dicek pengguna)
- [x] Harga memakai `formatRupiah` (`Rp85.000`)
- [x] "Desain Sekarang" tetap menuju `/editor/[id]`; "Lihat produk" menggulir ke daftar produk (tautan `#produk` diperiksa di HTML; guliran dicek pengguna)
- [x] `id` tidak dikenal tetap menampilkan "Produk tidak ditemukan."

Catatan:
- File diubah: `src/app/page.tsx` (hero, tiga langkah, daftar produk) dan `src/components/catalog/ProductCard.tsx`. Tidak ada file baru; `products.ts` dan `whatsappGenerator.ts` tidak diubah.
- Titik pecah katalog 768 px (`md`), sama dengan header/footer. Di bawahnya: tombol "Lihat produk" disembunyikan, tiga langkah jadi 3 kotak sejajar dengan label pendek, grid 2 kolom jarak 12 px, keterangan kartu disembunyikan, tombol "Desain". Di atasnya: hero 2 kolom, langkah tersusun ke bawah, grid `auto-fill minmax(240px, 1fr)` jarak 20 px, tombol "Desain Sekarang".
- Label pendek/panjang (langkah dan tombol kartu) ditulis sebagai dua `<span>` yang disembunyikan bergantian dengan CSS.
- Kartu: harga dari `formatRupiah` (`Rp85.000`, sama dengan pesan WhatsApp); formatter lokal "Rp 85.000" dihapus. Keterangan dari `hasHandle` + `printArcDeg`. Nama produk kini `<h3>` (di bawah `<h2>` "Pilih produk"). Tombol dibungkus `div` `mt-auto` agar tetap di dasar kartu.
- Prop baru `eager` di `ProductCard`: dua kartu pertama memakai `loading="eager"` (menyelesaikan peringatan LCP Langkah 12).
- Diuji agen: `tsc`, lint, build lolos; tanpa hex. Di `next start`: `/` HTTP 200, semua teks PRD bagian 7 untuk beranda ada (eyebrow, judul, kalimat, "Lihat produk" `href="#produk"`, label langkah pendek dan panjang, "Pilih produk", "2 produk", kedua keterangan cetak); harga `Rp85.000`/`Rp45.000`, tidak ada "Rp 85.000"; tautan `/editor/tumbler-sakura` dan `/editor/mug-keramik`; kedua foto `loading="eager"`; `/editor/xyz` tetap "Produk tidak ditemukan.". Server uji dijalankan dengan `timeout 60` (mematikan proses lewat PowerShell ditolak izin auto mode).
- Pengguna mengonfirmasi katalog sesuai `katalog-desktop.png` dan `katalog-hp.png` di 1280 px dan 360 px, termasuk guliran "Lihat produk".

### Langkah 16: Tata letak studio
- [x] Studio sesuai `studio-desktop.png` di 1280 px, kecuali kartu harga (Langkah 17) (dicek pengguna)
- [x] Studio sesuai `studio-hp.png` di 360 px, kecuali bar bawah (Langkah 17) (dicek pengguna)
- [x] Kartu Foto Anda di bawah kanvas; Preview 3D persegi dan menempel saat digulir (dicek pengguna)
- [x] Toolbar berurutan Undo, Bawa ke depan, Kirim ke belakang, Hapus (HP: Undo, Depan, Belakang, Hapus); fungsinya tetap (urutan dan handler diperiksa di kode)
- [x] Tombol "Hapus" di bawah tiap thumbnail (44 px, `aria-label="Hapus foto {n}"`); thumbnail tanpa garis tepi khusus
- [x] Form pesanan dan "Kirim ke WA" sementara di bawah kartu Foto Anda, tidak menempel, dan tetap berfungsi (dicek pengguna)
- [x] Tampilan kanvas kosong muncul dan hilang dengan benar (dicek pengguna)
- [x] Tab Desain/Preview 3D tetap tidak meng-unmount kanvas dan 3D (`panelClass` `hidden`/`block` tidak diubah; diperiksa di kode)
- [x] Fungsi Langkah 5-8 (galeri, kanvas, undo, sinkron 3D) tetap berjalan (dicek pengguna)

Catatan:
- File diubah: `EditorLayout.tsx`, `Canvas2D.tsx`, `ImageGallery.tsx`, `EditorWorkspace.tsx`, `Viewer3D.tsx` (hanya kelas wadah: `rounded-lg bg-soft`). Tidak ada file baru. `useFabric.ts`, `src/utils/*`, `OrderForm.tsx`, `WhatsAppButton.tsx`, `Loader.tsx` tidak disentuh; `handleSubmit` tidak berubah.
- Tata letak memakai SATU CSS grid, bukan dua kolom flex-wrap seperti tertulis di DESIGN.md 5.2 (disetujui pengguna di rencana). Alasan: di HP urutannya harus panel tab → Foto Anda → form; jika Preview 3D ada di kolom kanan terpisah, di HP ia jatuh ke bawah. ≥ 1024 px: `grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-6`; panel Preview `col-start-2 row-span-3`, kartunya `sticky top-6`. Kolom kiri: Desain (baris 1), Foto Anda (baris 2), form + "Kirim ke WA" (baris 3).
- Chip langkah hanya ≥ 1024 px (tidak ada di `studio-hp.png`). Judul kartu "Desain" dan "Preview 3D" hanya ≥ 1024 px (di HP sudah ada tab). Titik pecah studio 1024 px (`lg`).
- Label pendek/panjang (toolbar, keterangan kanvas, keterangan galeri, keterangan 3D, kanvas kosong) ditulis sebagai dua elemen yang disembunyikan bergantian dengan CSS.
- `Canvas2D` mendapat prop `printArcDeg` (untuk keterangan). Bingkai putus-putus `line-strong` membungkus `div ref={wrapperRef}`; ukuran kanvas tetap diukur dari div itu. Tampilan kanvas kosong = `objectCount === 0`, lapisan `pointer-events-none`. Keterangan memakai "x" (PRD), bukan "×" di gambar.
- Galeri: catatan privasi kini "Foto disimpan sementara…" (PRD bagian 7), digabung dengan keterangan format dalam satu paragraf. Tombol unggah "+ Unggah foto" memakai ikon plus SVG.
- Tombol kirim tidak lagi `fixed` di HP; `pb-24` dihapus. Bar bawah dan "Pesan sekarang" dibuat di Langkah 17.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex. Di `next start`: kedua halaman editor HTTP 200 dan memuat chip, tab, "Foto Anda", "0 dari 5", "Unggah foto", keterangan galeri, keterangan 3D (versi lebar dan HP), tombol "Kirim ke WA"; tidak ada lagi `fixed inset-x-0`, `pb-24`, atau "Unggah Foto (Maks 5)"; `/editor/xyz` tetap "Produk tidak ditemukan.". Isi `Canvas2D` (toolbar, kanvas kosong, keterangan kanvas) dimuat `ssr: false`, jadi hanya bisa dicek di browser.
- Uji server: `curl` tanpa `--max-time` sempat menggantung; dipakai `curl --max-time 15`.
- Pengguna mengecek studio di 1280 px dan 360 px: tampilan, kanvas kosong, dan fungsi Langkah 5-8 sesuai. Saat uji kirim di `npm run dev`, `fetch failed` muncul lagi berulang kali (`POST /api/upload-url` 500 setelah ~8 detik: server tidak tersambung ke Supabase); kode upload tidak diubah di langkah ini. Setelah beberapa waktu pengiriman berhasil. Penyebab pasti tidak diketahui (skrip uji koneksi tidak dijalankan); dugaan tetap jaringan lokal atau proyek Supabase tier gratis yang sempat dijeda. Lihat "Masalah terbuka".

### Langkah 17: Drawer form pesanan
- [x] "Pesan sekarang" membuka drawer (desktop) dan bottom sheet (HP); nonaktif saat kanvas kosong (dicek pengguna)
- [x] Tertutup lewat ×, lapisan gelap, Esc, dan "Ubah desain"; tidak bisa ditutup saat proses kirim (dicek pengguna)
- [x] Isian tetap ada setelah drawer ditutup dan dibuka lagi (dicek pengguna)
- [x] Stepper jumlah membatasi 1-100; validasi form tidak berubah
- [x] Fokus masuk ke drawer saat dibuka dan kembali ke "Pesan sekarang" saat ditutup (dicek pengguna)
- [x] Di HP, tombol "Kirim ke WA" tetap terlihat saat keyboard muncul (dicek pengguna di HP asli)
- [x] Alur Kirim ke WA tetap sesuai DoD Langkah 10-11 (dicek pengguna)
- [x] Diuji di URL preview Vercel dari branch `feat/ui-baru` di HP asli (dicek pengguna)

Catatan:
- Uji akhir: pengguna mengecek URL preview Vercel dari commit `6603808` (semua perbaikan poin 1-6 dan tambahan) di laptop dan HP asli dan menyatakan sesuai. Kotak di atas dicentang agen atas permintaan langsung pengguna.
- File baru: `src/components/editor/OrderDrawer.tsx` (disetujui lewat DESIGN.md bagian 7). File diubah: `useFabric.ts` (tambah `exportThumbnail()` saja), `Canvas2D.tsx` (`Canvas2DApi.exportThumbnail`), `OrderForm.tsx` (stepper + gaya; `validateOrder` tidak diubah), `WhatsAppButton.tsx` (gaya 52 px, nonaktif `bg-line text-muted`, `id` hint unik lewat `useId`), `EditorLayout.tsx` (slot `form`/`submit` → `priceCard`/`bottomBar`), `EditorWorkspace.tsx` (state drawer, kartu harga, bar bawah, kaki drawer). `handleSubmit` tidak diubah (diperiksa dengan `git diff`).
- `OrderDrawer`: dirender lewat `createPortal` ke `document.body` (dari `react-dom`, tanpa paket baru); `useSyncExternalStore` dipakai untuk tahu sudah di browser. Drawer SELALU ter-mount dan hanya disembunyikan (`invisible` + geser), jadi isian dan status "disentuh" form tidak hilang. Saat terbuka: anak `body` lain diberi `inert`, gulir `body` dikunci, fokus ke judul "Form pemesanan", Esc menutup; saat tertutup fokus kembali ke tombol yang membukanya. Semua jalan tutup diabaikan selama proses kirim (× dan "Ubah desain" juga `disabled`).
- Tailwind v4: kelas `translate-*` memakai properti CSS `translate` (bukan `transform`), jadi transisinya `transition-[translate,visibility]`. `motion-reduce:transition-none`.
- `Loader` (`z-50`) tetap di atas drawer (`z-40`). Selama drawer terbuka Loader ikut `inert` sehingga klik tembus, tetapi semua kontrol drawer nonaktif saat proses, jadi layar tetap terkunci.
- Kartu harga dan "Pesan sekarang →" di kolom kanan (ikut menempel bersama Preview 3D). Bar bawah HP `fixed z-30` dengan `env(safe-area-inset-bottom)`; halaman `pb-28` di HP. Kolom kanan kini membentang 2 baris grid (form sementara Langkah 16 dihapus).
- Kaki drawer: total = `formatRupiah(harga x jumlah)`; selama jumlah tidak valid ditulis "-". Rincian memakai "x" (PRD), bukan "×". Kotak "Coba lagi" dan "Buka WhatsApp" dipindah ke kaki, isi tidak berubah. Karena desktop dan HP punya susunan kaki berbeda, `WhatsAppButton` dirender dua kali (satu disembunyikan CSS).
- `exportThumbnail()`: PNG lebar 240 px (2x tampilan 120 px), dibuat saat drawer dibuka.
- Stepper: isian kosong/tidak valid dianggap 1 lalu ditambah/dikurangi, dibatasi 1-100 (DESIGN.md 6.2). − nonaktif di 1, + nonaktif di 100.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex. Uji Node `stepQuantity` 14/14 lolos (transpile `OrderForm.tsx` dengan TypeScript di scratchpad): "1"−→1, "1"+→2, "99"/"100"+→100, ""+→2, ""−→1, "abc"−→1, "150"−→1, "0"+→2, "1.5"+→2, "50"±→51/49, " 7 "+→8, dan semua hasilnya valid menurut `validateOrder`. Di `next start`: kedua halaman editor HTTP 200 dan memuat "Harga per pcs", "Pesan sekarang →", "Pesan sekarang" (bar HP), "Tambahkan minimal 1 foto ke kanvas untuk memesan.", harga `Rp85.000`/`Rp45.000`; drawer tidak ada di HTML server (portal hanya di browser); `/editor/xyz` tetap.
- Perbaikan setelah uji Vercel, poin 1 (garis seleksi ikut ke 3D): Fabric 7 menggambar garis seleksi dan pegangan di kanvas bawah (`renderCanvas` → `drawControls`), jadi `canvas.getElement()` yang disalin ke tekstur ikut membawanya, lalu ikut ke `preview-mockup.png`. Perbaikan: `textureBridge.push` kini menerima fungsi `CleanRender`; setelah throttle bridge memanggil `canvas.toCanvasElement(1024 / lebarTampil)` (salinan tanpa kontrol, sama seperti ekspor). Handler `after:render` mengabaikan render ke konteks lain (`ctx !== canvas.getContext()`) agar `toCanvasElement` tidak memicu putaran tak berujung. Ekspor file cetak, `Viewer3D.tsx`, dan `capturePreview` tidak diubah. Komentar lama "garis seleksi di kanvas atas" dibetulkan. Diuji agen: `tsc`, lint, build lolos. Pengguna sudah mengecek di `npm run dev` dan menyatakan sesuai.
- Perbaikan setelah uji Vercel, poin 2 (foto baru tidak di tengah): `addImage` memakai `canvas.centerObject()`, yang menghitung tengah dari ukuran TAMPILAN kanvas (setelah zoom < 1), sehingga foto jatuh di kiri atas dalam koordinat produk. Kini `img.setPositionByOrigin(new Point(width / 2, height / 2), "center", "center")` (koordinat asli produk) lalu `setCoords()`. Skala 60%, seleksi, dan undo tidak berubah. Diuji agen: `tsc`, lint, build lolos. Pengguna sudah mengecek (tumbler dan mug, laptop dan HP) dan menyatakan sesuai.
- Perbaikan setelah uji Vercel, poin 3 (kontrol seleksi): `styleObject` di `useFabric.ts` kini memasang pegangan sudut lingkaran putih bertepi primary (14 px, 18 px di `pointer: coarse`, area sentuh 40 px) dan mengganti `render`/`positionHandler` milik `obj.controls.mtr` (tiap objek punya salinan kontrol sendiri di Fabric 7): lingkaran primary 28 px dengan ikon panah melingkar putih (`renderRotateControl`, Canvas 2D), area sentuh 44 px, tanpa garis penghubung. `rotatePositionHandler`: di atas foto; jika keluar kanvas pindah ke bawah; jika masih keluar dijepit ke dalam kanvas. Aksi putar dan snapping bawaan tidak diubah. Karena `styleObject` juga dipanggil di reviver undo, gaya tetap ada setelah undo. Aturan ditulis di DESIGN.md bagian 1 (warna di luar Tailwind). Diuji agen: `tsc`, lint, build lolos. Pengguna sudah mengecek (bentuk kontrol, putar, undo, foto dekat tepi atas, kontrol tidak di 3D/preview) dan menyatakan sesuai.
- Tambahan poin 3b (permintaan pengguna setelah poin 3): cubit, putar, dan geser foto dengan dua jari. Fabric 7 tidak punya gerakan multi-sentuh dan hanya mengikuti jari pertama (`mainTouchId`), jadi `attachTwoFingerGesture` di `useFabric.ts` memasang listener touch di `wrapperRef` mode capture (`passive: false`). Saat jari kedua turun dan ada foto terpilih, keadaan awal dicatat dan event jari kedua serta semua `touchmove` di-`stopPropagation` sehingga seret Fabric tidak ikut jalan; skala = awal x rasio jarak jari (dibatasi 10% s.d. 4x sisi terpanjang kanvas), sudut = awal + perubahan sudut jari, pusat = awal + geseran titik tengah / zoom. `touchend` terakhir tetap diteruskan ke Fabric agar seretnya dibereskan; undo disimpan sekali dan `object:modified` pada event yang sama diabaikan (`ignoreModified` + `setTimeout 0`). Jika satu jari diangkat dulu, jari sisa diabaikan sampai semua lepas. Halaman tidak ikut ter-zoom karena kanvas atas Fabric sudah `touch-action: none`. PRD Langkah 6 dan DESIGN.md bagian 1 diperbarui. Diuji agen: `tsc`, lint, build lolos. Gerakan dua jari hanya bisa diuji di HP asli; uji lewat IP laptop gagal, jadi di-commit dan di-push lalu diuji pengguna di URL preview Vercel (commit `4468970`): poin 1, 2, 3, dan 3b sesuai di HP asli.
- Perbaikan setelah uji Vercel, poin 4 (hero katalog baru): file baru `src/components/catalog/HeroArt.tsx` (disetujui pengguna) berisi `HeroIllustration` (inline SVG dari `design/hero-produk.svg`; id gradien/clipPath/filter unik dengan `useId`, karakter non-alfanumerik dibuang; logo `/images/logo-sanaci-hijau.png` lewat `<image>`, sebab SVG lewat `<img>` tidak memuat gambar luar) dan `HeroSymbol` (`hero-simbol.svg`, garis `currentColor`). `clipPath` `ph2` di SVG asli tidak dipakai, jadi tidak disalin. Warna: keputusan pengguna, warna yang sama dengan token lewat `var(--color-*)`, warna khusus ilustrasi di `HERO_ART_THEME` (`theme.ts`); var() dipasang lewat `style`, bukan atribut SVG, karena var() di atribut presentasi tidak andal di semua browser. Font Sacramento 400 (`next/font`, `--font-sacramento` → token `font-script`) hanya untuk "Anda sendiri". Langkah hero kini "01 Pilih produk — 02 Tata foto — 03 Kirim ke WhatsApp" (HP "Kirim ke WA"; PRD bagian 7 diperbarui). Katalog: "Pilih produk" 18 px HP / 24 px desktop. Kartu produk (permintaan pengguna sebelum commit): HP nama, harga, dan teks tombol 13 px; desktop nama dan harga 16 px, keterangan cetak 12 px, teks tombol 14 px; tinggi tombol tetap 44 px (`min-h-11`). DESIGN.md bagian 1, 2, 3 (gradasi hanya di ilustrasi hero), 4, dan 7 diperbarui. Diuji agen: `tsc`, lint, build lolos; tanpa hex di komponen. Di `next start`: katalog memuat eyebrow, judul, `font-script`, "Lihat produk", langkah (kedua versi label), `id="produk"`, id SVG unik (`hero-cyl-S1`), `logo-sanaci-hijau.png` HTTP 200, CSS memuat Sacramento; `/editor/tumbler-sakura` HTTP 200. Perlu dicek pengguna di 1280 px dan 360 px.
  - Bug dari cek pengguna: (1) simbol latar ikut bergeser saat layar desktop di-zoom out, karena diposisikan terhadap tepi layar sedangkan isi hero berada di tengah (maks 1120 px). Diperbaiki: simbol dibungkus lapisan `absolute inset-0` berisi kolom `mx-auto max-w-[1120px]`, lalu diposisikan terhadap kolom itu (`right-[-232px]` desktop = posisi acuan di 1280 px; nilai -90 px sempat salah karena jarak tepi kolom ke tepi layar ±72 px lupa dihitung, `right-[-110px]` HP); `overflow-hidden` section tetap memotong. (2) Peringatan `Failed to download Sacramento from Google Fonts` di `npm run dev` pengguna: kode tidak salah. Build agen berhasil mengunduh Sacramento (CSS build berisi `@font-face` Sacramento dengan `.woff2`) dan build berikutnya tanpa peringatan. Penyebabnya koneksi komputer pengguna ke `fonts.googleapis.com`, mirip masalah `fetch failed` ke Supabase di "Masalah terbuka". Vercel mengunduh font saat build. Cek ulang: dari mesin pengguna `curl` dan `fetch` Node ke fonts.googleapis.com HTTP 200, tetapi log dev (`.next/dev/logs`) mencatat kegagalan koneksi saat server dinyalakan; kemungkinan hasil gagal tersimpan di cache dev, jadi disarankan hentikan dev, hapus folder `.next`, lalu `npm run dev` lagi. Pengguna mengecek posisi simbol: sesuai.
  - Font tetap tidak muncul di `npm run dev` walau `.next` dihapus, jadi atas permintaan pengguna Sacramento dipindah ke `next/font/local`: `src/app/fonts/Sacramento-Regular.woff2` (subset latin v17 dari fonts.gstatic.com, 23 KB, header `wOF2` diperiksa) dan `src/app/fonts/OFL.txt` (lisensi OFL dari repo google/fonts, wajib ikut saat font disebarkan ulang). Folder `src/app/fonts/` mengikuti contoh dokumentasi Next. Variabel tetap `--font-sacramento`, token `font-script` tidak berubah. Build tanpa peringatan; CSS build memuat `@font-face` sacramento dari file lokal. DESIGN.md bagian 2 dan 7 diperbarui.
  - Ukuran teks kartu produk diperkecil lagi atas permintaan pengguna sebelum commit (lihat di atas). Pengguna mengecek font, simbol, dan kartu: sesuai. Commit `abc4bfa`.
- Perbaikan setelah uji Vercel, poin 5 (gambar preview 4 sudut bertema Sanaci): `PREVIEW_THEME` diganti (`cellBackground` soft, `labelBackground` brand, `labelText` accent, `divider` krem, `stripBackground`/`stripTitle`/`stripText`). Di `canvasExport.ts`: tiap kotak berlatar soft (scene 3D transparan), `drawLabel` kini pil berlatar brand bertulisan emas tanpa garis tepi, garis pemisah krem `max(2, round(cellSize x 0.004))` px hanya di area grid, dan fungsi baru `drawFooter` menggambar strip bawah (8% sisi kotak) berisi "Sanaci Project · {nama produk}". Tinggi gambar 2048 + 82 = 2130 px (kotak 768: 1536 + 61). `capturePreview` menerima `productName`; `Viewer3D` mendapat prop `productName` (diteruskan ke `PreviewCapture`), `EditorWorkspace` mengirim `product.name`. `handleSubmit`, kamera, cahaya, tone mapping, ukuran kotak, batas 5 MB, nama file, dan alur upload tidak diubah. PRD bagian 7 (teks strip), 8 Langkah 10, dan 10 (Link 1) serta DESIGN.md bagian 1 dan 8 diperbarui. Diuji agen: `tsc`, lint, build lolos; tanpa hex di luar `theme.ts`. Pengguna mengecek: sesuai, lalu meminta latar lebih gelap karena hijau muda `soft` kurang kontras dengan gelas putih; `cellBackground` diganti `#A9C4A0` (token `line-strong`, pilihan pengguna). Ide preview 3D interaktif untuk admin dibahas dan diputuskan tidak dikerjakan; preview tetap PNG. Pengguna mengecek latar `#A9C4A0`: sesuai. Commit `2daa9c0`.
- Tambahan setelah poin 5 (permintaan pengguna): wadah Preview 3D di studio (`Viewer3D.tsx`) diganti dari `bg-soft` ke `bg-line-strong` agar sama dengan latar gambar preview dan gelas putih kontras. Hanya kelas wadah; kanvas R3F tetap transparan, geometri, cahaya, kamera, dan `scene.background` tidak disentuh. DESIGN.md bagian 1, 5.2, 5.3, dan 7 diperbarui. Commit terpisah dari poin 5. Pengguna mengecek (1280 px dan 360 px): sesuai. Commit `037beba`.
- Perbaikan setelah uji Vercel, poin 6 (kolom studio desktop sama tinggi): di `EditorLayout.tsx` wadah kolom kanan `lg:sticky lg:top-6` diganti `lg:h-full` (section kanan sudah meregang dua baris grid), jadi Preview 3D + kartu harga setinggi kolom kiri; **sticky dihapus**. Pembungkus galeri `lg:flex lg:flex-col` dan kartu Foto Anda `lg:flex-1`, supaya dasar tetap rata walau kolom kanan lebih tinggi. Di `EditorWorkspace.tsx` (hanya kelas slot `viewer`) kartu Preview 3D `lg:flex-1 lg:min-h-0`, dan `Viewer3D` dibungkus `div` `lg:flex-1 lg:min-h-[280px]`. Di `Viewer3D.tsx` wadah `lg:aspect-auto lg:h-full` (HP tetap persegi); gelas tetap di tengah karena kamera menghadap pusat dan aspek kamera R3F menyesuaikan sendiri; `capturePreview` memakai ukuran kotak sendiri, jadi gambar preview tidak terpengaruh. `ImageGallery.tsx`: thumbnail desktop `lg:grid-cols-[repeat(5,80px)]` jarak 12 px; tombol Hapus tetap 44 px; tombol unggah sudah sejajar judul; validasi tidak diubah. `handleSubmit` tidak diubah (dicek dengan `git diff`). DESIGN.md 5.2 dan DoD Langkah 16 di PRD diperbarui. Diuji agen: `tsc`, lint, build lolos. Pengguna mengecek (1024-1440 px, 360 px, tumbler dan mug, gambar preview): sesuai. Commit `f089611`.
- Tambahan sebelum push (permintaan pengguna): judul daftar produk di katalog diganti blok rata tengah sesuai `design/katalog-judul-desktop.png` / `katalog-judul-hp.png`. Isinya `HeroSymbol` (dipakai ulang, 40/30 px, `accent-strong`), "Pilih produk" 28/18 px diapit garis `accent` 1 px (maks 96/56 px, `aria-hidden`), lalu kalimat "Setiap gelas dicetak khusus dari desain Anda" (14/13 px, `muted`). "{n} produk" dihapus. Grid desktop `repeat(auto-fit,240px)` + `justify-center`, jarak 20 px (maks 4 kolom); HP tetap 2 kolom. `ProductCard.tsx` tidak diubah. PRD bagian 7 (kalimat baru; "{n} produk" memang tidak ada di PRD) dan DESIGN.md bagian 4 dan 7 diperbarui. Diuji agen: `tsc`, lint, build lolos; di `next start` kalimat baru ada, "2 produk" tidak ada, `id="produk"` tetap. Pengguna menyetujui dan meminta commit.
- Pengguna mengecek di `npm run dev`: drawer dan bottom sheet, keempat cara menutup, kunci saat proses, isian tetap ada, fokus, stepper, keyboard HP, dan alur Kirim ke WA lengkap: semua sesuai. Belum diuji di URL preview Vercel karena perubahan belum di-commit dan branch `feat/ui-baru` belum ada di remote.

---

## Fase Studio bagian 1: Pelengkap editor

Acuan: PRD bagian 8 (Langkah 18-21 dan DoD) dan `design/DESIGN.md` bagian 5.4-5.7. Branch: `feat/studio`. Pola toolbar diambil dari screenshot web lain di `design/referensi/` (masuk `.gitignore`, tidak di-commit).

Keputusan pengguna (2026-12-02): pelengkap editor dikerjakan sebelum teks + font; toolbar ikon saja dengan keterangan saat hover di desktop, termasuk tombol lama; HP dua baris ikon. Ditunda: hapus warna putih, atur warna foto, crop, bentuk foto, transparansi, warna latar desain (aturan latar cetak putih tetap), peringatan resolusi (ke fase produk), remove background.

### Langkah 18: Toolbar ikon, Duplikat, Cermin
- [x] Semua tombol toolbar berupa ikon dengan urutan DESIGN.md 5.4 (Langkah 18: Undo, Bawa ke depan, Kirim ke belakang, Duplikat, Cermin, Hapus)
- [x] Keterangan muncul saat hover dan fokus keyboard di desktop (dicek pengguna)
- [x] Setiap tombol punya `aria-label` sesuai PRD bagian 7 dan target sentuh minimal 44 px
- [x] Toolbar dua baris 5 kolom di 360 px dan tidak keluar dari kartu (dicek pengguna)
- [x] Duplikat dan Cermin bekerja, masing-masing satu langkah undo, dan terlihat di 3D (dicek pengguna)
- [x] Tombol yang butuh seleksi nonaktif tanpa seleksi
- [x] Fungsi lama (undo, urutan, hapus, dua jari) tetap berjalan (dicek pengguna)

Catatan:
- File baru `src/components/editor/ToolbarIcons.tsx` (disetujui lewat DESIGN.md bagian 7): `UndoIcon`, `BringFrontIcon`, `SendBackIcon`, `DuplicateIcon`, `FlipIcon`, `DeleteIcon`; pembungkus `Icon` (20 px, viewBox 24, stroke `currentColor` 1,75, `aria-hidden`). Ikon Cermin: segitiga kiri bergaris, kanan terisi, garis tengah putus-putus.
- `useFabric.ts`: fungsi baru `duplicate()` dan `flipHorizontal()`; fungsi lama tidak diubah. `duplicate` memakai `obj.clone()` (Promise di Fabric 7), geser `DUPLICATE_OFFSET` = 3% lebar kanvas produk ke kanan-bawah, `styleObject` dipasang lagi, `canvas.add` (paling depan), langsung terpilih, satu `saveHistory()`. `isDuplicatingRef` mencegah salinan ganda saat diklik beruntun. `flipHorizontal` membalik `flipX` (tersimpan di JSON undo).
- `Canvas2D.tsx`: komponen lokal `ToolButton` (aria-label + keterangan `bg-brand` 12 px di bawah tombol, `hidden lg:block`, tampil lewat `group-hover`/`group-focus-visible`). Toolbar `grid-cols-5` di HP, `lg:flex` di desktop; tombol `h-11`, `lg:w-11`. Saat nonaktif yang dipudarkan hanya ikonnya (`group-disabled:opacity-50`), bukan seluruh tombol, supaya keterangan tetap terbaca saat hover (DESIGN.md 5.4: keterangan tombol nonaktif tetap muncul). `Canvas2DApi` tidak berubah.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex di komponen; enam label ada di bundle browser; `next start`: `/editor/tumbler-sakura` dan `/editor/mug-keramik` HTTP 200, `/editor/xyz` tetap "Produk tidak ditemukan.", log bersih. Toolbar tidak ada di HTML server karena `Canvas2D` dimuat `ssr: false`.
- Pengguna mengecek di `npm run dev` (desktop): ikon, keterangan, Duplikat, Cermin, undo, dan fungsi lama sesuai. Setelah push, pengguna mengecek URL preview Vercel di HP asli (toolbar 360 px 5 + 1, gerakan dua jari termasuk pada salinan dan foto tercermin): sesuai. Langkah 18 selesai (commit `a71c13b`).

### Langkah 19: Isi, pas, dan posisi
- [x] "Isi area cetak" menutupi seluruh area cetak; "Pas di area cetak" utuh di dalamnya; di tengah, putaran 0, tanpa melar (dicek pengguna)
- [x] Menu Posisi berisi enam perataan yang memakai kotak foto setelah diputar (dicek pengguna)
- [x] Menu tertutup lewat tombol Posisi, klik di luar, dan Esc (dicek pengguna)
- [x] Setiap aksi satu langkah undo (dicek pengguna)

Catatan:
- File baru `src/components/editor/PositionMenu.tsx` (disetujui lewat DESIGN.md bagian 7): `role="menu"`, grid 2 kolom (urutan array = urutan baca: kiri/atas, tengah horizontal/tengah vertikal, kanan/bawah), item 44 px ikon + label 13 px. Fokus ke item pertama saat muncul; tombol panah memindah fokus; Esc menutup dan mengembalikan fokus ke tombol Posisi; `pointerdown` (capture) di luar menu dan tombol menutup tanpa memindah fokus. Menu tetap terbuka setelah item dipilih.
- `ToolbarIcons.tsx`: `FillIcon`, `FitIcon`, `PositionIcon`, dan enam ikon perataan.
- `useFabric.ts`: fungsi baru `fillPrintArea`, `fitPrintArea` (helper `scaleToPrintArea`), `align(position)` dan tipe `AlignPosition`. Isi/Pas: putaran 0, skala seragam max/min dari `width / obj.width` dan `height / obj.height`, `flipX` tetap, ke tengah lewat `setPositionByOrigin` (pola `addImage`). `align` memakai `getBoundingRect()` (Fabric 7: dari `aCoords`, koordinat asli produk, termasuk putaran); jika geseran < 0,5 px (`ALIGN_EPSILON`) tidak disimpan ke undo. Fungsi lama tidak diubah.
- `Canvas2D.tsx`: toolbar kini 9 tombol (HP 5 + 4). `ToolButton` mendapat prop `expanded`, `controls`, `buttonRef` (`aria-expanded`, `aria-haspopup="menu"`, gaya aktif `bg-soft border-primary text-primary`). Menu terbuka = `isPositionOpen && hasSelection`, jadi tertutup sendiri saat seleksi hilang (tanpa setState di effect). Penempatan: toolbar `relative`, pembungkus tombol Posisi `grid lg:relative`; di HP menu `inset-x-0` selebar toolbar, di desktop `lg:left-auto lg:w-[360px]` rata kanan dengan tombol.
- Di desktop 1024-±1100 px, toolbar 9 tombol (460 px) bisa turun ke baris di bawah judul "Desain" karena baris judul `flex-wrap`; tetap di dalam kartu.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex. Uji Node dengan Fabric asli (`fabric/node`, kanvas di-zoom 0,3 seperti di layar), logika disalin dari `useFabric.ts`: 48/48 lolos (tumbler 2200x1050 dan mug 2000x707; objek potret, lanskap, kotak yang diputar 37 derajat dan dicermin: isi menutupi seluruh area, pas utuh dan menyentuh dua sisi, tengah, putaran 0, skala seragam, `flipX` tetap; enam perataan pada objek diputar 25 derajat tepat ke tepi/tengah; perataan ulang tanpa geseran tidak menyimpan undo). `next start`: kedua editor HTTP 200, `/editor/xyz` tetap, log bersih; 9 label toolbar dan 6 label menu ada di bundle.
- Pengguna mengecek di `npm run dev`: isi, pas, enam perataan, cara menutup menu, dan undo sesuai. Tampilan HP (toolbar 5 + 4, menu selebar kartu) dicek lewat URL preview setelah push.
- Perbaikan (temuan pengguna): di HP menu Posisi (±158 px) menutupi hampir seluruh kanvas (tumbler ±155 px, mug ±115 px di 360 px), jadi hasil perataan tidak terlihat. Spesifikasi DESIGN.md 5.5 lama memang menyuruh menu menimpa kanvas; pengguna memilih opsi A: di HP menu tampil dalam alur halaman di bawah kanvas (kanvas tidak tertutup dan tidak bergeser). Desktop tetap melayang di bawah tombol. `Canvas2D.tsx`: hook kecil `useIsDesktop` (`useSyncExternalStore` + `matchMedia("(min-width: 1024px)")`) agar `PositionMenu` dirender di satu tempat saja (bukan dua salinan berisi listener dan fokus ganda); `relative` di toolbar dihapus, pembungkus tombol Posisi kini `relative grid`. Logika perataan, undo, dan cara menutup tidak berubah. DESIGN.md 5.5 diperbarui. Diuji agen: `tsc`, lint, build lolos. Pengguna mengecek di HP lewat URL preview (menu di bawah kanvas, perataan, isi, pas, toolbar 5 + 4): sesuai. Langkah 19 selesai (commit `5e1cac9` dan `430f84f`).

### Langkah 20: Ganti foto
- [x] Foto terpilih diganti dengan titik tengah, putaran, cermin, dan urutan lapisan tetap, sisi terpanjang tampil sama, tanpa melar (dicek pengguna)
- [x] Satu langkah undo (dicek pengguna)
- [x] Selama mode, mengetuk thumbnail tidak menambah foto baru (dicek pengguna)
- [x] Petunjuk dan "Batal" tampil di kartu Foto Anda (dicek pengguna)
- [x] Mode berakhir lewat kelima cara di PRD Langkah 20 (dicek pengguna)
- [x] Batas 5 foto galeri tidak berubah

Catatan:
- `useFabric.ts`: fungsi baru `replaceSelected(url)`. Hanya untuk `FabricImage`; jika `getSrc()` sama dengan URL thumbnail, tidak terjadi apa-apa dan undo tidak tercatat. Foto baru: skala seragam = sisi terpanjang tampil foto lama (`getScaledWidth/Height`, sebelum diputar) / sisi terpanjang foto baru; `angle`, `flipX`, `flipY` disalin; titik tengah = `getCenterPoint()` foto lama; diganti di indeks lapisan yang sama (`remove` + `insertAt`); `styleObject`, langsung terpilih, satu `saveHistory()`. `isReplacingRef` mencegah penggantian ganda.
- `ToolbarIcons.tsx`: `ReplaceIcon` (⇄). `Canvas2D.tsx`: tombol "Ganti foto" di antara Posisi dan Hapus (toolbar 10 tombol, HP 5 + 5); `ToolButton` mendapat prop `pressed` (`aria-pressed`, gaya aktif sama dengan Posisi saat terbuka). Prop baru `isReplacing` dan `onReplaceModeChange`; mode diakhiri saat seleksi hilang (effect yang memanggil callback induk, pola sama dengan `onObjectCountChange`) dan saat Esc. `Canvas2DApi` mendapat `replaceSelected`.
- `EditorWorkspace.tsx`: state `isReplacing`; `handleSelectPhoto` mengganti foto terpilih saat mode aktif (lalu mode selesai), selain itu menambah foto seperti biasa.
- `ImageGallery.tsx`: prop `isReplacing` dan `onCancelReplace`; saat mode aktif muncul "Pilih foto pengganti di bawah." (`role="status"`, `primary`, 600) dan tombol teks "Batal" (44 px), thumbnail diberi `ring-2 ring-primary ring-offset-2`, label aksesibilitas thumbnail menjadi "Ganti dengan foto {n}" (keputusan pengguna; ditambahkan ke PRD bagian 7). Validasi, batas 5 foto, dan tombol Hapus tidak diubah.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex. Uji Node dengan Fabric asli (`fabric/node`, gambar dibuat dengan `canvas`), logika disalin dari `replaceSelected`: 13/13 lolos (tumbler dan mug; potret/lanskap/kotak saling mengganti; foto lama diputar 33 derajat, dicermin, di lapisan tengah dari 3 foto: titik tengah, putaran, cermin, indeks lapisan, jumlah objek, sisi terpanjang tampil, skala seragam, rasio foto baru tetap; foto yang sama tidak diganti). `next start`: kedua editor HTTP 200, `/editor/xyz` tetap, log bersih; "Ganti foto", petunjuk, "Batal", "Ganti dengan foto" ada di bundle.
- Pengguna mengecek di HP lewat URL preview: penggantian, lapisan, mode pilih pengganti, cara mengakhiri mode, undo, dan toolbar 5 + 5 sesuai. Langkah 20 selesai (commit `095e0d9`).

### Langkah 21: Garis bantu tengah
- [x] Objek menempel ke garis tengah vertikal dan horizontal dalam jarak tempel; garis tampil hanya saat menempel dan hilang saat dilepas (dicek pengguna)
- [x] Garis bantu tidak ada di 3D, `preview-mockup.png`, dan `cetakan-produksi.png` (dicek pengguna)
- [x] Geser biasa, dua jari, dan undo tetap berjalan (dicek pengguna)
- [x] Diuji di URL preview Vercel di laptop dan HP asli (dicek pengguna)

Catatan:
- `theme.ts`: `CANVAS_THEME.guide = "#8A6A2F"` (nilai `accent-strong`).
- `useFabric.ts`, hanya tambahan di effect inisialisasi kanvas (fungsi lama tidak diubah): konstanta `SNAP_DISTANCE = 8` (px layar) dan `GUIDE_DASH = [6, 4]`. `object:moving`: ambang = `8 / zoom` dalam koordinat produk; garis vertikal dan horizontal diperiksa terpisah; jika menempel, titik tengah dipasang tepat di garis lewat `setPositionByOrigin`. `mouse:up`: status garis dihapus lalu render ulang. Gambar: `before:render` membersihkan `contextTop`, `after:render` menggambar garis aktif di `contextTop` (1 px, `+0.5` agar tajam, putus-putus, selebar area cetak dalam px layar; `contextTop` sudah diskalakan retina oleh Fabric). Kedua handler mengabaikan render ke konteks lain (`toCanvasElement`), sama seperti handler tekstur. Pola sama dengan ekstensi aligning guidelines Fabric.
- Gerakan dua jari (`attachTwoFingerGesture`) mengubah posisi langsung tanpa `object:moving`, jadi tidak menempel (DESIGN.md 5.7). Undo tetap tersimpan sekali lewat `object:modified`.
- Diuji agen: `tsc`, lint, build lolos; hex hanya di `theme.ts`. Uji Node dengan Fabric asli (`fabric/node` `Canvas` interaktif), handler disalin dari `useFabric.ts`: 48/48 lolos (tumbler dan mug, zoom 0,15 dan 0,5, objek diputar 20 derajat): menempel keduanya / hanya vertikal / hanya horizontal tepat di 8 px layar, tidak menempel di 9 px; garis ada di lapisan atas hanya saat menempel dan hilang setelah `mouse:up`; tidak ada piksel garis di kanvas bawah, `toCanvasElement` (bahan tekstur 3D), salinan resolusi penuh (seperti file cetak), maupun JSON undo; putaran tidak berubah. `next start`: kedua editor HTTP 200, `/editor/xyz` tetap, log bersih.
- Pengguna mengecek di URL preview Vercel (laptop dan HP): tempel, garis muncul dan hilang, dua jari, undo, dan pesanan uji (garis tidak ada di gambar preview dan file cetak) sesuai. Langkah 21 selesai (commit `8f37211`); Fase Studio bagian 1 selesai.

### Perbaikan setelah Fase Studio bagian 1
- [x] Unggah 1 foto langsung muncul di kanvas dan terpilih; 3 foto sekaligus berjenjang (dicek pengguna)
- [x] Klik thumbnail tetap menambah foto itu lagi ke kanvas (dicek pengguna)
- [x] Hapus di toolbar tidak mengubah galeri (dicek pengguna)
- [x] Hapus di galeri menghapus semua salinan foto itu dari kanvas dan 3D; satu kali undo mengembalikannya (dicek pengguna)
- [x] Validasi galeri dan batas 5 foto tidak berubah

Catatan:
- Keputusan pengguna (2026-12-02): (1) unggahan otomatis masuk kanvas, berjenjang jika beberapa; (2) Hapus di kanvas tidak menghapus galeri (galeri = stok foto; aman untuk salinan Duplikat dan undo); (3) Hapus di galeri ikut menghapus semua salinan foto itu dari kanvas, satu langkah undo (agar salah unggah cukup dihapus sekali).
- `useFabric.ts`: `addImage(url, cascadeIndex = 0)`, titik tengah digeser `cascadeIndex x DUPLICATE_OFFSET x width` ke kanan-bawah (pemanggilan lama tidak berubah). Fungsi baru `removeImagesBySrc(url)`: hapus semua `FabricImage` dengan `getSrc() === url` (salinan Duplikat memakai src yang sama), lepas seleksi jika objek terpilih ikut terhapus, satu `saveHistory()`, tanpa undo jika tidak ada yang cocok.
- `Canvas2DApi`: `addImage(url, cascadeIndex?)` dan `removeImagesBySrc`. `ImageGallery.tsx`: prop `onUpload(urls)` (setelah validasi) dan `onRemove(url)`; validasi, batas, dan blob URL tidak diubah. `EditorWorkspace.tsx`: `handleUpload` mengakhiri mode ganti foto lalu `await addImage(url, i)` satu per satu (foto terakhir terpilih; tiap foto satu langkah undo); `handleRemovePhoto` memanggil `removeImagesBySrc`.
- Teks: kanvas kosong kini "Unggah foto di bawah untuk mulai mendesain." di desktop dan HP; keterangan galeri desktop "Klik foto untuk menambahkannya lagi ke kanvas.". PRD bagian 7 (teks + aturan galeri dan kanvas) dan DESIGN.md 5.2 diperbarui.
- Catatan perilaku: setelah foto dihapus dari galeri, undo mengembalikan foto di kanvas tetapi tidak di galeri (blob URL masih berlaku sampai halaman ditutup, jadi foto tetap tampil dan bisa dipesan).
- Diuji agen: `tsc`, lint, build lolos; tanpa hex. Uji Node dengan Fabric asli, logika disalin dari `useFabric.ts`: 20/20 lolos (tumbler dan mug: 1 foto di tengah dan terpilih; 3 foto berjenjang tepat 3% lebar, foto terakhir terpilih, 3 langkah undo; salinan clone memakai src sama; hapus dari galeri menghapus foto + salinannya, urutan foto lain tetap, seleksi dilepas, satu langkah undo; foto yang tidak ada di kanvas tidak menyimpan undo; seleksi objek lain tidak terganggu). `next start`: kedua editor HTTP 200, `/editor/xyz` tetap; teks baru ada di bundle, teks lama tidak.
- Pengguna mengecek di HP lewat URL preview: unggah langsung ke kanvas (1 dan 3 foto), klik thumbnail, Hapus di toolbar, Hapus di galeri + undo, dan validasi sesuai (commit `a6df65c`).

### Perbaikan: sambungan tepi kanvas tumbler (360 derajat)
- [x] Tumbler: foto yang digeser melewati tepi kanan/kiri muncul di tepi seberang dan di 3D menyambung mulus di belakang gelas (dicek pengguna)
- [x] Foto yang dilepas dengan sebagian besar di luar kanvas pindah ke sisi seberang tanpa berubah tampilan (dicek pengguna)
- [x] Mug tetap terpotong di tepi (dicek pengguna)
- [x] Pesanan uji tumbler: file cetak memuat bagian sambungan (dicek pengguna)

Catatan:
- Permintaan pengguna: di tumbler, bagian foto yang keluar dari tepi kanvas tersambung ke tepi seberang, tidak terpotong. Mug tidak ikut karena tepinya dipisah celah gagang 90 derajat.
- `useFabric.ts`: kelas `WrapCanvas extends Canvas` dengan properti `wrapWidth` (lebar produk; 0 = mati). Override `_renderObjects` (dipakai tampilan layar, `toCanvasElement` untuk tekstur 3D, dan `toDataURL` untuk file cetak dan thumbnail): setelah render biasa, objek yang kotak luarnya lewat tepi kanan digambar lagi dengan `translate(-wrapWidth)`, yang lewat tepi kiri dengan `translate(+wrapWidth)`; objek selebar kanvas atau lebih dilewati. Kotak luar dihitung `sceneBounds` = `util.makeBoundingBoxFromPoints(calcACoords())` (koordinat produk, termasuk putaran, tetap benar saat sedang diseret). Pegangan seleksi digambar Fabric terpisah sehingga tidak tersalin. Kanvas tumbler `skipOffscreen: false` agar sambungan tetap tergambar saat foto asli di luar layar. `normalizeWrap` di `object:modified` dan akhir gerakan dua jari (sebelum `saveHistory`): titik tengah > lebar → geser satu keliling ke dalam (tampilan, 3D, dan file cetak identik). Opsi hook baru `wrapX`; `Canvas2D.tsx` mengirim `wrapX: printArcDeg >= 360`.
- Batasan: bagian sambungan hanya gambar (tidak bisa diklik); garis seleksi hanya di bagian utama.
- PRD bagian 4 dan 7 serta DESIGN.md 5.2 dan 8 diperbarui. Isi file cetak tumbler kini memuat bagian sambungan (disengaja); rasio dan ukuran file cetak tetap.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex. Uji Node dengan Fabric asli (`WrapCanvas` dan `normalizeWrap` disalin): 13/13 lolos (tumbler 2200x1050 zoom 0,3: foto lewat tepi kanan muncul di tepi kiri di `toCanvasElement` (3D), salinan resolusi penuh (file cetak, lebar 2200), dan layar; lebar sambungan tepat 150 px; total piksel = luas foto, tidak hilang dan tidak ganda; foto diputar lewat tepi kiri muncul di tepi kanan; pegangan seleksi mengubah 0 piksel di sisi sambungan; objek lebih lebar dari kanvas tidak disambung; kanvas mug tanpa sambungan; normalisasi memindah titik tengah ke dalam dengan hasil render identik (0 piksel beda), putaran tetap, JSON tetap 1 objek). Dua uji awal sempat gagal karena kesalahan di uji (antialias dihitung sebagai pegangan; harapan luas salah hitung), bukan di kode; diperbaiki lalu lolos. `next start`: kedua editor HTTP 200, `/editor/xyz` tetap.

### Perbaikan: label posisi gelas di bawah kanvas
- [x] Label tampil rapi dan tidak bertumpuk di 1280 px dan 360 px, mug dan tumbler (dicek pengguna)
- [x] Label cocok dengan 3D: foto di "Depan" tampil di tampilan awal 3D; di mug, foto di "Seberang gagang" berada di seberang gagang (dicek pengguna)
- [x] Label tidak ikut ke file cetak, 3D, atau preview (HTML di luar kanvas Fabric)

Catatan:
- Referensi `design/referensi/image.png` (penggaris inci, zona aman bergaris, label posisi). Keputusan pengguna: hanya label posisi sekarang; penggaris (butuh ukuran asli cm) dan zona aman (butuh spesifikasi percetakan) ditunda ke fase produk. Nama label sama dengan gambar preview 4 sudut, ditambah "Gagang" dan "Seberang gagang" untuk mug.
- File baru `src/constants/printLayout.ts` (disetujui lewat rencana; dicatat di DESIGN.md bagian 7): `MUG_THETA_START_DEG = 135`, `TUMBLER_THETA_START_DEG = 180` (dipindah dari `Viewer3D.tsx`, yang kini mengimpornya; nilai sama, geometri tidak berubah), `getThetaStartDeg`, dan `getPositionLabels({ hasHandle, printArcDeg })`: sudut tampilan 0/90/180/270 → posisi `((θ − thetaStart + 360) mod 360) / busur`, yang > 1 (celah gagang) dibuang; mug: sudut di seberang pusat gagang dinamai "Seberang gagang" + "Gagang" di kedua tepi; tumbler: label tepi kiri diulang di tepi kanan.
- Hasil: mug Gagang 0 · Belakang 0,167 · Seberang gagang 0,5 · Depan 0,833 · Gagang 1; tumbler Belakang 0 · Kiri 0,25 · Depan 0,5 · Kanan 0,75 · Belakang 1. Cocok dengan catatan Langkah 8 (tumbler: tengah desain di depan; mug: tengah desain di seberang gagang, tampilan depan memperlihatkan bagian kanan desain).
- `Canvas2D.tsx`: prop `positionLabels` dan komponen lokal `PositionLabels` (`<ol aria-label="Letak di gelas">`, ▲ dari border CSS, perataan tepi, HP dua baris untuk label ke-2 dan ke-4). `EditorWorkspace.tsx` menghitung label dan mengirimkannya. Sempat dihitung di `Canvas2D`, tetapi build menunjukkan bundler menaruh `printLayout.ts` di chunk three.js (386 KB, karena juga dipakai `Viewer3D`), sehingga kanvas ikut menunggu chunk 3D; setelah dipindah ke `EditorWorkspace`, kode label ada di chunk halaman (24 KB) tanpa three.js maupun Fabric.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex. Uji Node pada `printLayout.ts` asli (di-transpile `tsc`, tidak disalin): 4/4 lolos (label dan posisi mug dan tumbler persis, mug tanpa "Kanan", `thetaStart` = 135/180). `next start`: kedua editor HTTP 200, `/editor/xyz` tetap, log bersih.
- Pengguna mengecek di HP lewat URL preview: sambungan tepi tumbler dan label posisi sesuai (dicatat di commit berikutnya, pilihan A).

### Perbaikan: tombol geser foto (menu Posisi + tombol panah keyboard)
- [x] Ketuk dan tahan keempat tombol arah: foto bergeser halus; beberapa ketukan = satu kali Undo (dicek pengguna)
- [x] Desktop: panah dan Shift + panah menggeser; halaman tidak tergulir; panah di dalam menu tetap memindah fokus; mengetik di form pesanan tidak menggeser foto (dicek pengguna)
- [x] Petunjuk keyboard hanya tampil di desktop (dicek pengguna)
- [x] Tumbler: geser melewati tepi tetap tersambung (dicek pengguna)

Catatan:
- Permintaan pengguna: tombol untuk menggeser foto tanpa menyeret. Keputusan: pilihan A (tombol arah di menu Posisi, toolbar tetap 10 tombol, ditambah tombol panah keyboard di desktop); bentuk satu baris 4 tombol; petunjuk keyboard di keterangan kanvas dan di bagian Geser (hanya desktop).
- `useFabric.ts`: `NUDGE_STEP = 0.01` (1% lebar kanvas, sama untuk kedua arah), `NUDGE_SHIFT_MULTIPLIER = 5` (diekspor untuk keyboard), `NUDGE_COMMIT_MS = 500`. Fungsi baru `nudge(dx, dy)`: geser objek aktif, `normalizeWrap` untuk tumbler, render, lalu simpan undo sekali setelah jeda (`nudgeTimerRef`). `saveHistory` membatalkan timer geser yang menunggu (snapshot sudah memuat posisi terbaru); `undo` menyimpan geseran yang menunggu dulu (flush) sehingga Undo tepat setelah menggeser membatalkan geseran itu; timer dibersihkan saat kanvas dibuang. Dependensi `undo` kini `[saveHistory]`.
- `PositionMenu.tsx`: dua bagian (`role="group"` "Ratakan" dan "Geser"); `role="menu"` dipindah ke elemen dalam (id untuk `aria-controls`) agar petunjuk keyboard berada di luar menu. Tombol geser: `onPointerDown` = geser + mulai ulang (400 ms lalu tiap 80 ms), berhenti di `pointerup/leave/cancel` dan saat menu dilepas; `onClick` hanya untuk keyboard (`detail === 0`); `onContextMenu` dicegah. Navigasi panah antar 10 item.
- `ToolbarIcons.tsx`: `ArrowLeftIcon`, `ArrowUpIcon`, `ArrowDownIcon`, `ArrowRightIcon`.
- `Canvas2D.tsx`: `onNudge={nudge}` untuk menu desktop dan HP; listener `keydown` di `document` saat ada seleksi (panah = 1, Shift = 5 langkah, `preventDefault`; diabaikan dengan Alt/Ctrl/Meta, dan jika target di dalam input/textarea/select/contenteditable/`[role="menu"]`/`[role="dialog"]`); keterangan kanvas desktop + "Tombol panah keyboard menggeser sedikit.".
- PRD bagian 7 (keterangan kanvas, teks menu Posisi) dan DESIGN.md 5.5 diperbarui.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex. Uji Node dengan Fabric asli dan timer tiruan (logika `nudge`/`saveHistory`/flush `undo` disalin): 16/16 lolos (tumbler dan mug: 1 langkah = 1% lebar, 5 langkah = 5%; 10 geseran beruntun = 1 snapshot dan tidak ada simpanan ganda; Undo dalam jeda membatalkan geseran dan timer kosong; tanpa seleksi tidak bergeser; tumbler lewat tepi dinormalisasi, mug tidak). `next start`: kedua editor HTTP 200, `/editor/xyz` tetap; semua teks baru ada di bundle.
- Pengguna mengecek: tombol geser, keyboard, petunjuk, dan sambungan tepi sesuai. Commit `f8fab0e`.

### Perbaikan: menu Posisi di desktop tidak menutupi kanvas
- [x] Desktop: menu Posisi tampil di bawah kanvas, kanvas tetap terlihat utuh dan tidak bergeser (dicek pengguna)
- [x] HP tetap seperti sebelumnya; cara menutup menu, perataan, geser, dan fokus tetap berjalan (dicek pengguna)
- [x] Desktop: buka/tutup menu berkali-kali, kotak Preview 3D dan kartu harga tidak berubah ukuran; hanya kolom kiri yang memanjang lalu kembali, dasar kolom rata lagi setelah ditutup (dicek pengguna)

Catatan:
- Temuan pengguna: di desktop menu melayang (±230 px setelah bagian Geser) menutupi hampir seluruh kanvas (tumbler ±250 px, mug ±185 px). Keputusan pengguna: opsi A, desktop disamakan dengan HP (menu dalam alur halaman di bawah kanvas). Opsi lain yang ditolak: satu baris 10 ikon di desktop (label perataan hilang) dan menu di samping kanvas (tidak cukup ruang / menutupi Preview 3D).
- `Canvas2D.tsx`: menu dirender di satu tempat saja, di bawah label posisi; hook `useIsDesktop` (`useSyncExternalStore` + `matchMedia`) dan pembungkus `relative grid` tombol Posisi dihapus karena tidak diperlukan lagi. `PositionMenu.tsx` dan logika tidak berubah.
- Temuan pengguna setelah menu dipindah ke bawah kanvas: di desktop kotak Preview 3D ikut memanjang saat menu dibuka dan tidak kembali ke ukuran semula setelah ditutup. Penyebab: grid membuat kedua kolom sama tinggi, lalu React Three Fiber mengatur `<canvas>` 3D ke ukuran piksel yang besar sehingga menahan tinggi kolom kanan. Pengguna menolak menu melayang dan memilih: menu tetap di bawah kanvas, hanya kolom kiri yang berubah. Solusi: `EditorLayout.tsx` mengunci tinggi kolom kanan selama menu terbuka (prop `lockPreviewHeight`; `ResizeObserver` mencatat tinggi terakhir selama tidak dikunci; `useLayoutEffect` memasang `data-locked` + variabel CSS `--preview-lock-height` lewat ref tanpa setState; kelas `lg:data-locked:h-(--preview-lock-height) lg:data-locked:self-start`, hanya desktop). `Canvas2D.tsx` mengirim status menu lewat `onPositionMenuChange` dari `useLayoutEffect` (bukan `useEffect`), supaya kunci terpasang sebelum browser menghitung tata letak dengan menu terbuka; `EditorWorkspace.tsx` menyimpan state `isPositionMenuOpen`. Akar masalah kanvas 3D (bisa juga muncul saat jendela diperkecil) diperbaiki di commit terpisah sesudahnya (`Viewer3D.tsx`).
- Menu lebih ringkas (permintaan pengguna sebelum commit): pengguna merasa menu terlalu besar dan memilih "lebih ringkas", bukan "teks lebih kecil" (teks 13 px sudah dekat batas nyaman dibaca, dan tinggi menu ditentukan tombol 44 px). `PositionMenu.tsx`: grid Ratakan di desktop `lg:grid-flow-col lg:grid-rows-2 lg:grid-cols-3` (3 kolom x 2 baris; baris atas horizontal, bawah vertikal; urutan `ALIGN_ITEMS` dan navigasi panah tetap), menu ±48 px lebih pendek. HP tetap 2 kolom x 3 baris.
- DESIGN.md 5.5 diperbarui. Diuji agen: `tsc`, lint, build lolos.
- Perbaikan akar masalah wadah 3D (commit terpisah, disetujui pengguna): di `Viewer3D.tsx` wadah diberi `relative` dan `<Canvas>` R3F diberi `style={{ position: "absolute", inset: 0 }}`, jadi `<canvas>` 3D tidak lagi ikut menentukan tinggi kotak, dan kotak bisa mengecil lagi (misalnya saat jendela diperkecil). Lewat `style`, bukan kelas `absolute`, karena R3F memasang `position: relative` sebagai inline style pada pembungkusnya (dicek di kode `@react-three/fiber`). Scene, kamera, tekstur, screenshot, dan geometri tidak diubah. Diuji agen: `tsc`, lint, build lolos.
  - [x] (dicek pengguna) Kotak Preview 3D tampil seperti biasa di desktop dan HP; saat jendela browser desktop diperbesar lalu diperkecil, kotak 3D ikut mengecil kembali.
    - Pengguna mengecek di HP (preview Vercel, setelah kedua commit fix di-push): sesuai. Pengguna juga mengecek di desktop: sesuai.

---

## Fase 3D bagian 1: Model gelas mirip foto katalog

Acuan: PRD bagian 4 (data produk dan cara membangun geometri) dan bagian 8 (Langkah 22-24 dan DoD), `design/DESIGN.md` bagian 1 (`SCENE_THEME`), foto `public/images/mug-keramik.jpg` dan `public/images/tumbler-sakura.jpg`. Branch: `feat/model-3d` (dibuat dari `main` setelah PR #3 `feat/studio` di-merge; commit `docs: catat hasil cek perbaikan studio` yang belum ter-push saat merge ikut dipindah ke branch ini).

Keputusan pengguna (2026-12-02): model 3D dikerjakan sebelum teks + font. Mug dan tumbler saat ini adalah produk demo, jadi tidak perlu menunggu ukuran asli: proporsi diambil dari foto katalog dan dibuat semirip mungkin dengan foto (tutup tumbler seperti foto, bagian dalam mug putih). Bayangan agar gelas tampak berdiri di atas bidang. Produk asli nanti di branch tersendiri setelah branch ini di-merge. Kanvas 300 DPI tetap menunggu ukuran asli.

Perkiraan proporsi dari foto (agen): mug tinggi : diameter ≈ 1,3 : 1 (sebelumnya 0,83 : 1); badan tumbler ≈ 2,8 : 1 (sebelumnya 1,5 : 1), tutup ±1/6 tinggi total. Akibatnya kanvas demo berubah: tumbler 2200 x 1050 → 2200 x 1910, mug 2000 x 707 → 2000 x 1132 (rumus sama, PRD bagian 4).

### Langkah 22: Meja dan bayangan
- [x] Kedua gelas tampak berdiri natural di atas meja krem pasir dan jelas kontras dengan meja, tidak melayang; ada bayangan jatuh dan bayangan kontak (dicek pengguna)
- [x] Tepi meja memudar ke latar tanpa garis kaku; gelas tetap putih; tidak ada kedip atau garis-garis di meja saat diputar (dicek pengguna)
- [x] Tanpa `scene.background`; kamera tidak bisa turun ke bawah meja
- [x] Saat diputar, bayangan di layar tetap ke kanan-belakang (lampu ikut kamera) (dicek pengguna)
- [x] Meja dan bayangan tampil di `preview-mockup.png` dengan arah bayangan sama di keempat sudut, latar kotak di sekitarnya tetap `line-strong` (dicek pengguna)
- [x] Scene tetap `frameloop="demand"`; putaran 3D lancar di HP asli (dicek pengguna)
- [x] `tsc`, lint, build lolos

Hasil cek pengguna: sebelum commit di `npm run dev` (meja, warna, arah bayangan saat diputar) sesuai; setelah push, di URL preview Vercel di HP asli: sesuai. Langkah 22 selesai (commit `ad385aa`).

Catatan:
- Versi pertama (belum di-commit) hanya `ContactShadows` tipis tanpa lantai. Pengguna mengecek: bayangan terlalu sedikit, ingin gelas tampak terletak di atas meja yang natural. Keputusan pengguna: meja krem polos gaya studio foto produk, dan meja ikut tampil di preview 4 sudut. PRD bagian 4 dan 8 (Langkah 22 + DoD) serta DESIGN.md bagian 1 diperbarui ("tanpa lantai yang terlihat" diganti meja).
- `Viewer3D.tsx`, semua nilai awal sebagai konstanta bernama:
  - Meja: komponen lokal `Table`, `circleGeometry` radius 7 direbahkan di `y = -height/2 - 0,002`, `meshStandardMaterial` warna `SCENE_THEME.table`, kekasaran 0,9, `transparent`, `depthWrite={false}`, `receiveShadow`, `renderOrder={-1}` (digambar sebelum bayangan kontak agar tidak berkedip). Tepi memudar lewat `alphaMap` gradasi radial (`createTableAlphaTexture`, kanvas 2D 256 px, pudar mulai 35% radius); tekstur di-`dispose` saat unmount.
  - Bayangan jatuh: `<Canvas shadows>` (PCFSoftShadowMap bawaan R3F); lampu utama diberi `castShadow`, peta 1024, kamera bayangan ±3,5, `shadow-bias` -0,0005, `normalBias` 0,02. `castShadow` pada badan, area cetak, gagang; badan tidak `receiveShadow`. Intensitas lampu tidak diubah.
  - Temuan pengguna berikutnya: saat diputar, bayangan tampak ikut berputar (lampu diam di ruangan, yang bergerak kamera). Keputusan pengguna: lampu ikut kamera (efek meja putar). Komponen lokal `KeyLight`: `KEY_LIGHT_OFFSET = [-3, 5, 4]` (kiri-atas-depan mata pelanggan; semula `[3, 5, 4]` tetap di ruangan) diputar sebesar sudut azimut kamera (`atan2(x, z)`), hanya kiri-kanan, jadi tinggi lampu dan panjang bayangan tetap. Bayangan di layar selalu ke kanan-belakang seperti foto katalog. Diperbarui di `scene.onBeforeRender` (bukan `useFrame`), karena `capturePreview` memanggil `gl.render` langsung; urutan di three.js: `updateMatrixWorld` → `onBeforeRender` → peta bayangan → data lampu, jadi `light.updateMatrixWorld()` dipanggil manual. Penanganan `onBeforeRender` sebelumnya tetap dipanggil dan dikembalikan saat unmount. Scene diambil lewat `lightRef.current.parent`, karena aturan lint `react-hooks/immutability` melarang mengubah nilai `useThree`. Sisi terang gelas kini dari kiri (sebelumnya kanan).
  - Bayangan kontak: `ContactShadows` opasitas 0,5, blur 1,5, luas 3, resolusi 512, `far = height`, `frames={1}` (dihitung sekali karena gelas tidak bergerak), di `y = -height/2 - 0,001`.
  - Kamera: `maxPolarAngle` `π/2 + 0,3` → `π/2`, jadi kamera selalu di atas meja.
- `theme.ts`: `SCENE_THEME.shadow = "#000000"`, `SCENE_THEME.table` (DESIGN.md bagian 1).
- Temuan pengguna berikutnya: meja krem muda `#EDE8D8` hampir sama warnanya dengan tumbler putih (cahaya ambient 2 tanpa tone mapping membuat meja tampak lebih terang dari hex-nya). Dibandingkan dengan membesarkan bayangan (hanya menolong sisi kanan-belakang, sisi terang kiri tetap menyatu, bayangan besar cepat tampak janggal). Keputusan pengguna: gabungan, porsi utama di warna meja. `SCENE_THEME.table` → krem pasir `#D6C8AA`; `TABLE_ENV_INTENSITY = 0,6` (pantulan studio pada meja saja dikurangi, sehingga bayangan jatuh tampak lebih pekat tanpa mengubah cahaya gelas; kepekatan bayangan jatuh tidak punya kenop sendiri karena hanya menghalangi lampu utama); `CONTACT_SHADOW_OPACITY` 0,5 → 0,65. Jika bayangan masih kurang, besarkan bertahap.
- `capturePreview` tidak diubah: meja dan bayangan bagian dari scene, jadi ikut ke `preview-mockup.png`, dan lampu ikut tiap sudut kamera lewat `onBeforeRender`; latar tetap transparan.
- Bentuk gelas, area cetak, tekstur, kamera awal, ekspor file cetak tidak diubah. Tanpa paket baru.
- Diuji agen: `tsc`, lint, build lolos; `next start`: kedua editor HTTP 200.

### Langkah 23: Mug seperti foto
- [x] Radius dan tinggi demo baru; `canvasHeight` sesuai rumus
- [x] Atas terbuka dengan dinding dalam putih; bibir dan tepi bawah membulat; bahan matte (dicek pengguna)
- [x] Gagang huruf C menempel tanpa celah di tengah celah area cetak (dicek pengguna)
- [x] `foto-kotak.png` tetap persegi di 3D; label posisi kanvas tetap benar (dicek pengguna)
- [x] `preview-mockup.png` dan `cetakan-produksi.png` benar (dicek pengguna)
- [x] Semua ukuran bentuk ada di data produk; tumbler tidak berubah
- [x] Mirip `mug-keramik.jpg` (dicek pengguna)

Hasil cek pengguna: sebelum commit di `npm run dev` (proporsi, silau, rongga, gagang setelah dua revisi) sesuai; setelah push, di URL preview Vercel di HP asli: sesuai. Langkah 23 selesai (commit `e732975`).

Catatan:
- `products.ts`: tipe baru `MugShape` dan `ProductShape` (sementara hanya mug), field `shape` opsional di `Product` (tanpa shape = silinder polos bentuk lama, jadi tumbler tidak berubah; wajib di Langkah 24). Mug demo: radius 1,2 → 0,75, tinggi 2 tetap; kanvas 2000 x 707 → 2000 x 1132 (rumus sama). Nilai `shape` awal dari foto: `wallThickness` 0,06, `baseThickness` 0,12, `rimRound` 0,03, `baseRound` 0,05, `roughness` 0,6; gagang `reach` 0,62, `height` 1,1, `tubeRadius` 0,08, `centerY` 0,15 (dibaca dari foto: puncak gagang sedikit di bawah bibir, dasar gagang ±1/4 tinggi dari bawah). Nama field PRD (`width`/`thickness`) diperjelas; PRD bagian 4 dan 14 diperbarui.
- `Viewer3D.tsx`:
  - `createMugProfile`: profil setengah potongan untuk `LatheGeometry` (dasar luar → tepi bawah membulat → dinding luar lurus = area cetak y ±height/2 → bibir membulat luar dan dalam → dinding dalam → sudut dalam membulat → lantai dalam). Titik berimpit dilewati (panjang nol merusak normal). Pembulatan bawah ada DI BAWAH area cetak, jadi titik terendah mug `-height/2 - baseRound` (`getBottomY`); meja dan bayangan kontak memakai titik ini.
  - `createHandleCurve`: `CatmullRomCurve3` setengah elips dari atas ke bawah di bidang z = 0 menghadap +X (tengah celah, `thetaStart` 135° tidak berubah); kedua ujung masuk ke tengah tebal dinding, jadi sambungan tertutup tanpa celah. `reach` diukur sampai sisi luar tabung.
  - Komponen `MugModel` (`<latheGeometry>` + `<tubeGeometry>` lewat JSX, jadi R3F yang dispose). Badan dan gagang `castShadow`, tidak `receiveShadow`. Kekasaran bahan dari `shape.roughness` untuk badan, gagang, dan area cetak (`PrintArea` mendapat prop `roughness`); tanpa shape tetap 0,35 (`DEFAULT_ROUGHNESS`). Torus lama (`HANDLE_ARGS`, `HANDLE_ROTATION`) dihapus; gagang hanya ada pada bentuk mug.
  - Fungsi geometri diapit penanda `geometri-mug:mulai/selesai` supaya bisa diuji di Node (diterjemahkan dengan paket `typescript` yang sudah ada).
- `EditorWorkspace.tsx`: hanya meneruskan `shape={product.shape}`.
- Area cetak, rumus kanvas, ekspor, label posisi, upload, WhatsApp tidak diubah. Tanpa paket baru.
- Diuji agen (versi pertama): `tsc`, lint, build lolos; uji Node dengan three.js asli 18/18 lulus (kanvas mug 1132; tumbler tetap 1050 tanpa shape; titik terendah = `getBottomY`; bibir = h/2 + rimRound; dinding luar lurus tepat y ±1 = area cetak; semua segitiga dinding luar menghadap keluar, dinding dalam ke rongga, dasar luar ke bawah, lantai dalam dan bibir ke atas; tanpa normal NaN; kedua ujung gagang di dalam tebal dinding; jangkauan gagang = R + reach; gagang di antara bibir dan dasar dan tidak menembus rongga); `next start`: katalog dan kedua editor HTTP 200, `/editor/xyz` tetap "Produk tidak ditemukan.".
- Revisi setelah cek pengguna (versi pertama belum di-commit). Temuan: (1) mug sedikit terlalu panjang; (2) silau di semua sisi saat diputar; (3) rongga dalam juga silau dan bayangannya hampir tidak terlihat. Penyebab: (1) tinggi total 2 + 0,05 + 0,03 = 2,08 dibagi diameter 1,5 = 1,39, padahal foto ±1,30 (bibir dan pembulatan bawah lupa dihitung); (2) lampu ikut kamera sehingga pantulan lampu selalu di sisi yang menghadap pelanggan, pantulan panel studio (`Environment`) terlalu kuat untuk bahan matte, dan cahaya terang tanpa tone mapping membuat bagian yang terkena pantulan mentok putih; (3) badan tidak `receiveShadow` (sengaja, cegah belang) dan ambient menerangi rongga sama kuat dengan luar. Perbaikan (disetujui pengguna):
  - `products.ts` mug: `radius` 0,75 → 0,8 (tinggi total : diameter = 2,08 / 1,6 = 1,30; kanvas 2000 x 1132 → 2000 x 1061), `roughness` 0,6 → 0,85, gagang `reach` 0,62 → 0,68 (±0,43 x diameter seperti foto).
  - `Viewer3D.tsx`: `MATTE_ENV_INTENSITY = 0,5` sebagai `envMapIntensity` badan, gagang, dan area cetak untuk gelas ber-`shape` (`PrintArea` mendapat prop `envMapIntensity`); tanpa shape tetap 1 (tumbler tidak berubah).
  - Kesan rongga: `createMugProfile` kini mengembalikan `{ points, innerStart }`; fungsi baru `createMugBodyGeometry` membuat `LatheGeometry` dengan atribut warna per titik (luar dan bibir 1; dalam menurun dari 1 di tepi atas dinding dalam ke `INNER_SHADE_MIN` 0,45 linear, ±70% terang di layar, di lantai dalam, pangkat `INNER_SHADE_POWER` 0,8). Susunan titik Lathe: indeks = irisan x jumlahProfil + j. Material badan `vertexColors`; warna tetap putih dikalikan warna titik, jadi sama dari semua sudut. `MugModel` membuat geometri badan dengan `useMemo` dan `dispose` saat berganti; badan tetap tidak `receiveShadow`.
  - `AMBIENT_INTENSITY` belum diubah. Jika gelas tampak sedikit abu-abu setelah pantulan dikurangi, naikkan sedikit (misalnya 2 → 2,3); ambient tidak membuat kilap.
  - PRD bagian 4 (tabel, contoh data, kalimat mug dan bahan) dan DESIGN.md bagian 1 diperbarui.
  - Diuji agen: `tsc`, lint, build lolos; uji Node dengan three.js asli 25/25 lulus (tambahan: kanvas mug 1061; tinggi total : diameter = 1,300; warna titik luar dan bibir 1; rongga makin gelap ke dasar dan lantai dalam = 0,45; warna sama di semua irisan; semua uji arah permukaan dan gagang tetap lulus); `next start`: katalog dan kedua editor HTTP 200.
- Revisi kedua setelah cek pengguna: gagang tampak terlalu kecil dan tidak seimbang. Penyebab: (1) lengkung setengah elips biasa menyempit di atas dan bawah sehingga lubang tampak kecil dan gagang kurus, sedangkan di foto gagang berbentuk huruf D (sisi luar hampir tegak, sudut membulat); (2) badan dilebarkan (radius 0,8) tetapi tebal dan tinggi gagang tidak ikut naik. Perbaikan (disetujui pengguna):
  - `Viewer3D.tsx`, `createHandleCurve`: setengah superelips `x = R + a·sgn(cos θ)·|cos θ|^(2/n)`, `y = c + b·sgn(sin θ)·|sin θ|^(2/n)` dengan `HANDLE_SQUARENESS` n = 3 (2 = elips biasa); fungsi bantu `signedPow`. Jangkauan terjauh dan titik ujung di dinding tetap; `HANDLE_STEPS` 24 → 48 agar sudut D halus.
  - `products.ts` gagang: `reach` 0,68 → 0,75, `height` 1,1 → 1,25, `tubeRadius` 0,08 → 0,1, `centerY` tetap 0,15. Puncak luar gagang 0,875 (bibir 1), dasar luar -0,575.
  - PRD bagian 4 (contoh data, kalimat gagang huruf D) dan bagian 14 (baris gagang) diperbarui.
  - Diuji agen: `tsc`, lint, build lolos; uji Node 27/27 lulus (tambahan: di 70% tinggi setengah gagang, sumbu gagang 0,568 dari dinding > elips biasa 0,464; puncak gagang cukup di bawah bibir; kedua ujung tetap di dalam tebal dinding 0,74..0,8 dan tidak menembus rongga); `next start`: katalog dan kedua editor HTTP 200.

### Langkah 24: Tumbler seperti foto
- [x] Radius dan tinggi demo baru; `canvasHeight` sesuai rumus
- [x] Cincin hitam tipis, tutup putih dengan lingkaran gelap di atasnya; bahan matte (dicek pengguna)
- [x] Area cetak hanya badan; `foto-kotak.png` tetap persegi di 3D (dicek pengguna)
- [x] Sambungan tepi 360 derajat dan label posisi tetap benar (dicek pengguna)
- [x] `preview-mockup.png` (tutup utuh) dan `cetakan-produksi.png` benar (dicek pengguna)
- [x] Semua ukuran bentuk ada di data produk; mug tidak berubah
- [x] Mirip `tumbler-sakura.jpg` (dicek pengguna)

Hasil cek pengguna: sebelum commit di `npm run dev` (bentuk, kanvas hampir persegi) sesuai; setelah push, di URL preview Vercel di HP asli: sesuai. Langkah 24 selesai (commit `f13e8d3`).

Catatan:
- Ukuran dari foto `tumbler-sakura.jpg` (badan 193 px lebar x ±538 px tinggi, tutup ±83 px, cincin ±10 px, lingkaran gelap ±85% lebar tutup): radius 1 → 0,55, tinggi area cetak tetap 3; kanvas 2200 x 1050 → 2200 x 1910 (rumus sama).
- `products.ts`: tipe baru `TumblerShape` (`lidHeight` 0,5, `lidRound` 0,04, `lidTopRatio` 0,85, `ringHeight` 0,05, `baseRound` 0,04, `roughness` 0,85); `ProductShape = MugShape | TumblerShape`; `shape` kini **wajib** di `Product` (cabang silinder polos tanpa shape dihapus beserta `DEFAULT_ROUGHNESS` dan `DEFAULT_ENV_INTENSITY`).
- `theme.ts`: `SCENE_THEME.lid` `#ffffff`, `lidRing` `#1A1A1A`, `lidTop` `#2B2B2B` (nilai dari DESIGN.md bagian 1).
- `Viewer3D.tsx`:
  - Penanda uji Node diganti `geometri-gelas:mulai/selesai`. Penyusun profil bersama `createProfileBuilder` (fungsi `add` dan `addArc` yang semula di dalam `createMugProfile`), dipakai mug dan tumbler.
  - `getBottomY` kini `-height/2 - shape.baseRound` untuk semua produk.
  - `createTumblerParts`: profil badan (dasar → tepi bawah membulat → dinding lurus = area cetak → atas ke dalam, tertutup cincin), cincin (silinder, jari-jari 0,985 x badan agar tampak seperti alur, tepat di atas badan), profil tutup (bawah → dinding → tepi atas membulat → atas), dan lingkaran gelap (piringan 0,85 x jari-jari, 0,002 di atas tutup agar tidak berkedip).
  - Komponen `TumblerModel`; bagian putih matte (`shape.roughness`, `MATTE_ENV_INTENSITY` 0,5, sama dengan mug, jadi tumbler juga tidak silau), bagian gelap `TUMBLER_DARK_ROUGHNESS` 0,5. Semua `castShadow`, tidak `receiveShadow`.
  - `PrintArea` selalu memakai `shape.roughness` dan `MATTE_ENV_INTENSITY`. Area cetak, `thetaStart` 180°, sambungan 360° tidak berubah.
- Bingkai kamera: puncak tutup 2,05 dan dasar -1,54 masih di dalam sudut pandang kamera awal `[0, 1, 6]` fov 45 (juga dipakai gambar preview 4 sudut); jangkauan bayangan ±3,5 cukup.
- PRD bagian 4 (contoh data tumbler, aturan `shape` wajib, kalimat tumbler) dan DESIGN.md bagian 1 (bagian gelap sedikit mengilap) diperbarui.
- Diuji agen: `tsc`, lint, build lolos; uji Node dengan three.js asli 43/43 lulus (semua uji mug tetap lulus; tambahan tumbler: kanvas 1910; titik terendah -1,54 = `getBottomY`; puncak badan = tepi atas area cetak; dinding lurus = area cetak y ±1,5; cincin tepat di atas badan dan sedikit lebih kecil; tutup tepat di atas cincin, selebar badan, puncak 2,05; lingkaran gelap sedikit di atas tutup dan di bagian datarnya; semua permukaan badan dan tutup menghadap keluar; tumbler utuh di bingkai kamera awal); `next start`: katalog dan kedua editor HTTP 200.

---

## Fase Studio bagian 2: Teks dan font

Acuan: PRD bagian 8 (Langkah 25-30 dan DoD) dan `design/DESIGN.md` bagian 1 (`TEXT_THEME`), 2 (font kanvas), 5.4, dan 5.8. Branch: `feat/teks` (dibuat dari `main` setelah PR #4).

Keputusan pengguna (2026-12-03): fitur teks lengkap (isi, pilihan font, warna, tebal/miring/rata, garis tepi huruf); 10 font; palet tetap ditambah warna bebas (`<input type="color">`); pesanan cukup berisi minimal 1 foto atau teks. Usulan agen di draf (disetujui bersama draf): isi teks diubah lewat panel, bukan diketik langsung di kanvas (lebih andal di HP); maksimal 100 karakter; Cermin, Isi area cetak, dan Ganti foto nonaktif untuk teks; toolbar 11 tombol (desktop jarak 6 px, HP 6 kolom); panel Teks tidak melayang dan memakai ulang kunci tinggi kolom kanan.

### Langkah 25: Tambah dan ubah teks
- [x] "Tambah teks" menaruh "Teks Anda" di tengah area cetak dan langsung memilihnya
- [x] Isi diketik langsung di kanvas atau lewat panel Teks (beberapa baris, maksimal 100 karakter, tidak bisa kosong); satu sesi mengetik satu langkah undo
- [x] Teks tidak melar; tampil tajam di 3D, `preview-mockup.png`, dan `cetakan-produksi.png` (dicek pengguna)
- [x] Sambungan tepi tumbler dan garis bantu tengah berlaku untuk teks (dicek pengguna)
- [x] Urutan, Duplikat, Hapus, Pas di area cetak, Posisi, dan dua jari bekerja pada teks; Cermin, Isi area cetak, dan Ganti foto nonaktif saat teks terpilih
- [x] "Pesan sekarang" dan "Kirim ke WA" aktif dengan teks saja; ringkasan desain dan alasan tombol nonaktif memakai teks baru PRD bagian 7
- [x] Panel Teks sesuai DESIGN.md 5.8 di 1280 px dan 360 px (dicek pengguna)
- [x] Fungsi foto lama tetap berjalan; `tsc`, lint, build lolos

Catatan:
- Hasil cek pengguna (2026-12-03): branch di-push, lalu dicek di HP lewat URL preview Vercel: semua sesuai. Kriteria di atas dicentang berdasarkan konfirmasi itu.
- Teks = Fabric `IText`, bukan `Textbox` (disetujui pengguna di rencana): lebar mengikuti baris terpanjang dan tidak membungkus otomatis (DESIGN 5.8). PRD bagian 8 diperbaiki.
- Revisi sebelum commit (keputusan pengguna 2026-12-03): teks bisa diketik langsung di kanvas (mode ketik bawaan `IText`: klik dua kali / ketuk teks terpilih), dan kolom panel tetap ada sebagai cadangan, keduanya sinkron. `useFabric`: event `text:editing:entered` (catat isi awal dan titik tengah, `hiddenTextarea.maxLength = 100`), `text:changed` (titik tengah tetap, `selectedText` ikut), `text:editing:exited` (isi kosong dikembalikan dan `object:modified` berikutnya diabaikan). Undo memakai `object:modified` yang dikirim Fabric sendiri saat keluar mode ketik. `exitTextEditing()` dipanggil di awal undo, addImage, addText, ekspor, fokus kolom panel, dan lewat `onPointerDownCapture`/`onFocusCapture` toolbar, supaya ketikan tersimpan sebelum aksi lain. Warna mode ketik di `styleObject` (`CANVAS_THEME.selection` dan `textSelection` baru). `globals.css`: `textarea[data-fabric="textarea"] { font-size: 16px !important }`, karena Fabric memberi textarea tersembunyinya 1px dan sudah memfokuskannya sebelum event `entered`, sehingga iPhone bisa memperbesar halaman. PRD Langkah 25 + DoD dan DESIGN 1 + 5.8 diperbarui.
- File baru `TextPanel.tsx` (disetujui di DESIGN 7): judul "Teks", label "Isi teks", penghitung "{n}/100", `textarea` 2 baris 16 px dengan `maxLength` 100. Baris font, warna, gaya, dan garis tepi menyusul di Langkah 26-28.
- `useFabric.ts`: `addText`, `updateText`, `beginTextEdit`, `commitTextEdit`; state `selectedKind` (`image`/`text`/`null`) dan `selectedText`; `objectCount` diganti `counts` (`photos`, `texts`, dihitung `countObjects`). Ketikan langsung digambar (3D ikut) dengan titik tengah tetap. Undo disimpan sekali saat kolom ditinggalkan (`blur`, atau saat panel hilang karena seleksi berpindah). Isi kosong setelah `trim` dikembalikan ke isi awal tanpa undo.
- Font sementara: Poppins 600 situs, dibaca dari variabel CSS `--font-poppins` di `<html>`; `addText` menunggu `document.fonts.load`. Ukuran huruf awal 15% tinggi kanvas (tumbler 158 px, mug 106 px), warna `TEXT_THEME.defaultFill` `#1A1A1A`, rata tengah. Diganti Poppins lokal di Langkah 26.
- Toolbar 11 tombol: "Tambah teks" urutan ke-4 (ikon T + plus), selalu aktif; HP `grid-cols-6 gap-1`, desktop `lg:gap-1.5`. Cermin, Isi area cetak, dan Ganti foto nonaktif jika yang terpilih bukan foto; mode ganti foto berakhir saat teks dipilih.
- Kunci tinggi Preview 3D: prop `onPositionMenuChange` diganti `onPanelOpenChange` (true jika menu Posisi atau panel Teks terbuka). `EditorLayout.tsx` tidak diubah.
- Teks syarat pesan diganti (EditorWorkspace, OrderForm), dan ringkasan drawer memakai `describeDesign` ("2 foto · 1 teks di desain"; bagian 0 tidak ditampilkan).
- Diuji agen: `tsc`, lint, build lolos; hex hanya di `theme.ts`; `src/utils`, `Viewer3D.tsx`, `EditorLayout.tsx`, dan `handleSubmit` tidak berubah; di `next start` kedua halaman editor dan `/editor/xyz` HTTP 200, log bersih, HTML memuat teks alasan baru. Semua perilaku di kanvas, 3D, dan HP perlu dicek pengguna.

### Langkah 26: Pilihan font
- [x] Kedua belas font tersimpan lokal beserta lisensi OFL
- [x] Daftar font menampilkan nama dalam font masing-masing (dicek pengguna)
- [x] Mengganti font satu langkah undo dan undo memulihkan font
- [x] Font benar di kanvas, 3D, `preview-mockup.png`, dan `cetakan-produksi.png`, termasuk saat font dipilih pertama kali (dicek pengguna)
- [x] Tidak ada permintaan ke Google Fonts saat aplikasi berjalan

Catatan:
- File font diunduh agen dari CSS Google Fonts (subset latin, User-Agent browser) dan `fonts.gstatic.com`; lisensi dari repo `google/fonts` (`ofl/<nama>/OFL.txt`). Header `wOF2` dicek. Isi `src/app/fonts/`: Poppins Regular/Bold/Italic/BoldItalic (±8 KB masing-masing), Montserrat-Variable + Italic-Variable (±38-40 KB), Oswald-Variable (21 KB), BebasNeue-Regular (14 KB), PlayfairDisplay-Variable + Italic-Variable (±38 KB), Lobster (34 KB), Pacifico (32 KB), DancingScript-Variable (43 KB), GreatVibes (43 KB), Sacramento lama dipakai ulang; lisensi `OFL-{Nama}.txt` (9 file) + `OFL.txt` Sacramento.
- Empat font variabel (satu file untuk tebal 400-700), jadi 14 file, bukan 20 seperti perkiraan tabel. DESIGN bagian 2 diberi catatan.
- Tambahan sebelum commit (usulan agen, disetujui pengguna 2026-12-03): Fredoka (bulat, ramah; `Fredoka-Variable.woff2` 30 KB) dan Caveat (tulisan tangan spidol; `Caveat-Variable.woff2` 75 KB), keduanya variabel 400-700 tanpa miring, lisensi `OFL-Fredoka.txt` dan `OFL-Caveat.txt`. Jadi 12 font, 16 file baru (±470 KB total, hanya diunduh saat dipakai; membuka daftar font memuat versi biasa ke-12 font, ±400 KB, sekali lalu di-cache). Urutan daftar per gaya: Fredoka setelah Playfair Display, Caveat setelah Pacifico. PRD Langkah 26 + DoD, DESIGN bagian 2, 5.8, dan 7 diperbarui. Pengguna sudah mengecek 10 font awal lalu Fredoka dan Caveat: semua aman. Kriteria dicentang berdasarkan konfirmasi itu.
- `src/constants/canvasFonts.ts` (baru): 10 `localFont` (`preload: false`, `display: "block"`, `adjustFontFallback: false`), `CANVAS_FONTS` (`id`, `label`, `family`, `hasBold`, `hasItalic`), `DEFAULT_FONT_ID`, `getCanvasFont`, `findFontIdByFamily`. Nama const berawalan `canvas`: build pertama menghasilkan keluarga CSS `poppins`/`sacramento` yang sama (nama CSS tidak peka huruf besar) dengan font situs; kini `canvasPoppins`, dst.
- `useFabric`: font sementara Langkah 25 (Poppins 600 situs) dihapus; teks baru memakai `canvasPoppins` 400. `loadFont` (`document.fonts.load`) dipakai di `addText`, `setFont` (font dimuat dulu baru dipasang, titik tengah tetap, satu langkah undo, font sama = tanpa efek), dan undo (font semua teks ditunggu sebelum digambar). State `selectedFontId`.
- `TextPanel`: `FontPicker` (tombol 48 px nama font dalam fontnya; daftar `role="listbox"` dalam alur halaman, 10 opsi 44 px nama 18 px, centang + `bg-soft`; fokus ke font aktif saat dibuka, panah atas/bawah, Esc kembali ke tombol, klik di luar menutup). `Canvas2D`: handler panah geser kini juga mengabaikan `[role="listbox"]`.
- Diuji agen: `tsc`, lint, build lolos; CSS build berisi 15 `@font-face` `canvas*` dengan `font-display:block`; tidak ada `fonts.googleapis.com`/`gstatic` di `.next/static`; di `next start` 3 halaman editor HTTP 200 dan 15/15 file `.woff2` HTTP 200. Undo font dan tampilan font perlu dicek pengguna di browser.

### Langkah 27: Warna dan gaya teks
- [x] Kotak palet dan "Warna lain" mengubah warna teks, masing-masing satu langkah undo (menyeret pemilih warna satu langkah)
- [x] Tebal, Miring, dan ketiga perataan bekerja; Tebal dan Miring nonaktif untuk font tanpa gaya itu
- [x] Perataan terlihat pada teks beberapa baris; semua gaya ikut ke 3D dan kedua file (dicek pengguna)
- [x] Kode hex palet hanya di `theme.ts`

Catatan:
- `TEXT_THEME.palette` di `theme.ts`: 10 `{ name, value }` sesuai DESIGN bagian 1; `defaultFill` = palet Hitam (`#1A1A1A`, tidak berubah).
- `useFabric`: `selectedText` dan `selectedFontId` dilebur jadi `textProps` (`text`, `fontId`, `fill`, `bold`, `italic`, `align`), dibaca `readTextProps` saat seleksi, setelah aksi, mengetik, dan undo. Helper `applyTextChange` (set sifat dengan titik tengah tetap, render, perbarui panel) dipakai `updateText`, `commitTextEdit`, `setFont`, dan fungsi baru: `setTextFill` (palet, satu undo), `previewTextFill` + `commitTextFill` (Warna lain: pratinjau saat diseret, undo sekali saat event `change` asli), `toggleBold`/`toggleItalic` (file gaya dimuat dulu; nonaktif jika font tidak punya; `fontWeight: "bold"` / `fontStyle: "italic"`), `setTextAlign`. Pilihan sama dengan keadaan sekarang tidak memakai slot undo. Semua fungsi panel memanggil `exitTextEditing()` dulu.
- `setFont` kini melepas Tebal/Miring jika font baru tidak punya file gaya itu, dalam langkah undo yang sama (DESIGN 5.8).
- `TextPanel`: baris Warna (10 lingkaran 28 px di area 44 px, Putih bertepi `line-strong`, aktif `ring-2 ring-primary ring-offset-2` + `aria-pressed`, label "Warna {nama}"; "Warna lain" = `<input type="color">` transparan menutupi lingkaran bergaris dengan ikon plus, diberi cincin dan berisi warnanya jika warna aktif di luar palet; desktop satu baris, HP `grid-cols-6`) dan baris Gaya (`ToolButton` Tebal, Miring, jarak, Rata kiri/tengah/kanan, `aria-pressed`, keterangan desktop). Sesi "Warna lain" juga ditutup saat panel hilang (seleksi berpindah ketika pemilih masih terbuka).
- File baru `ToolButton.tsx` (disetujui pengguna): dipindah dari `Canvas2D.tsx` apa adanya, ditambah prop `square`. Ikon baru di `ToolbarIcons.tsx`: `BoldIcon`, `ItalicIcon`, `TextAlignLeftIcon`/`CenterIcon`/`RightIcon` (nama `AlignLeftIcon`/`AlignRightIcon` sudah dipakai menu Posisi).
- Diuji agen: `tsc`, lint, build lolos; tidak ada hex di luar `theme.ts` pada perubahan; di `next start` 3 halaman editor HTTP 200. Pengguna mengecek warna, gaya, undo, dan tampilan (2026-12-03): aman; kriteria dicentang berdasarkan konfirmasi itu.

### Langkah 28: Garis tepi huruf
- [x] Garis tepi bisa dinyalakan dan dimatikan, warna dan ketiga ketebalan bisa diganti, masing-masing satu langkah undo
- [x] Garis di belakang isi huruf dan tetap proporsional saat teks diperbesar atau diperkecil (dicek pengguna)
- [x] Garis tepi ikut ke 3D dan kedua file (dicek pengguna)
- [x] Seluruh fitur teks diuji di URL preview Vercel di laptop dan HP asli (dicek pengguna)

Catatan:
- Garis tepi memakai properti bawaan `IText` (semuanya tersimpan di JSON undo): `stroke` (warna), `strokeWidth` = `fontSize` x rasio, `paintFirst: "stroke"` (garis di belakang isi huruf, jadi yang terlihat kira-kira separuhnya), `strokeLineJoin: "round"` (sudut huruf runcing tidak berduri; bawaan Fabric `miter`). Mati = `stroke: null`, `strokeWidth: 1` (bawaan). Saat dinyalakan lagi selalu Putih + Sedang (warna/ketebalan terakhir tidak diingat).
- Nilai `TEXT_THEME.outline` (`theme.ts`): `defaultColor` = palet Putih, `defaultWidth: "medium"`, `widthRatios` Tipis 0,03 / Sedang 0,06 / Tebal 0,1 (nilai awal DESIGN bagian 1; nilai akhir dicatat di sini jika disetel setelah cek pengguna). Ketebalan di panel dibaca dari rasio `strokeWidth / fontSize` terdekat, jadi tetap benar setelah undo dan duplikat. Ukuran teks diubah lewat skala objek (`fontSize` tetap) dan `strokeUniform` tidak dipakai, jadi garis proporsional.
- `useFabric`: `TextProps.outline` (`on`, `color`, `width`); `setTextFill`/`previewTextFill`/`commitTextFill` diperluas menjadi `setTextColor`/`previewTextColor`/`commitTextColor` dengan parameter `"fill" | "stroke"` (sesi "Warna lain" kini mencatat sifat yang diubah); fungsi baru `toggleOutline` dan `setOutlineWidth`. Warna garis tepi diabaikan saat garis tepi mati. Semua satu langkah undo, titik tengah tetap (`applyTextChange`).
- `TextPanel`: `ColorRow` dibuat umum (`label`/`labelledBy`, `value`, `onPick`, `onPreview`, `onCommit`) dan dipakai untuk Warna dan garis tepi. `OutlineRow`: label "Garis tepi" + sakelar `role="switch"` (area 44 px, jalur 36 x 20 px `bg-primary`/`bg-line-strong`, bulatan `bg-surface` bergeser, tanpa animasi saat `prefers-reduced-motion`); saat menyala tampil baris warna dan tombol "Tipis"/"Sedang"/"Tebal" (`aria-pressed`, 44 px, 13 px 500, aktif `border-primary bg-soft text-primary`; HP 3 kolom sama lebar). Sesi "Warna lain" garis tepi juga ditutup saat baris hilang.
- Diuji agen: `tsc`, lint, build lolos; tidak ada hex di luar `theme.ts` pada perubahan; di `next start` 3 halaman editor HTTP 200. Pengguna mengecek garis tepi, undo, dan ekspor di `npm run dev` (2026-12-03): aman; nilai ketebalan awal dipakai apa adanya. Pengguna push lalu menguji seluruh fitur teks di URL preview Vercel di laptop dan HP: aman. Tampilan pemilih "Warna lain" berbeda per perangkat karena memakai pemilih bawaan sistem (`<input type="color">`); keputusan pengguna (2026-12-03): tetap memakai pemilih bawaan, tidak dibuat pemilih sendiri.

### Langkah 29: Teks melengkung
- [x] Slider "Lengkung" -100..100 melengkungkan teks satu baris ke atas (positif) dan ke bawah (negatif); 0 kembali lurus
- [x] Huruf tegak mengikuti busur, tidak terbalik, berurutan kiri ke kanan (dicek pengguna)
- [x] Satu geser slider satu langkah undo; undo memulihkan lengkung; Duplikat menyalin lengkung
- [x] Titik tengah tetap saat lengkung, isi, font, gaya, atau garis tepi diubah (dicek pengguna)
- [x] Slider nonaktif dengan keterangan untuk teks lebih dari satu baris; Enter tidak membuat baris baru selama teks melengkung; isi teks melengkung bisa diubah lewat panel
- [x] Garis tepi, warna, font, Tebal/Miring berlaku pada teks melengkung; tampil di 3D dan kedua file; sambungan tepi tumbler tetap (dicek pengguna)
- [x] Panel sesuai DESIGN.md 5.8 di 1280 px dan 360 px (dicek pengguna)
- [x] Diuji di URL preview Vercel di laptop dan HP asli (dicek pengguna)

Keputusan pengguna (2026-12-03): teks melengkung ditambahkan di branch `feat/teks` sebelum merge; kontrol slider; lengkung nonaktif untuk teks beberapa baris (isi tidak digabung diam-diam).

Catatan:
- Memakai teks-di-jalur bawaan Fabric (`path`, `pathSide: "left"`, `pathAlign: "center"`), tanpa paket baru. `buildCurvePath` membuat busur lingkaran sepanjang lebar teks lurus (`calcTextWidth()`): sudut = |curve|/100 x 180 derajat, jari-jari = panjang / sudut. Busur selalu berjalan kiri ke kanan (∩ lewat puncak, ∪ lewat dasar), jadi huruf tegak dan terbaca kiri ke kanan. Path diberi `visible: false` (Fabric menggambar path teks secara bawaan).
- Bantalan kotak seleksi: Fabric memakai ukuran path sebagai ukuran objek, sehingga busur yang hampir datar membuat kotak setipis ±20 px (huruf 150 px). Setelah busur ditambah dua segmen `M x y L x y` sepanjang nol di sudut luar (0,6 x ukuran huruf); perintah `L` ikut dihitung batas path, `M` tidak. Hasil uji: lengkung 5 dari 999 x 20 menjadi 1179 x 200.
- Nilai lengkung = sifat tambahan `curve` (`IText.customProperties = ["curve"]`), ikut ke JSON undo dan Duplikat; `path` dipulihkan Fabric otomatis saat `loadFromJSON`. `syncCurvePath` dipanggil di `applyTextChange`, jadi busur dihitung ulang setiap isi, font, gaya, warna, atau garis tepi berubah, dengan titik tengah tetap.
- Teks melengkung `editable: false` (juga dipasang di `styleObject`, jadi benar setelah undo dan Duplikat): kursor Fabric dihitung untuk teks lurus, jadi isinya diubah lewat kolom panel. Enter di kolom panel diblokir selama melengkung; baris baru dari tempel diganti spasi. Slider nonaktif dengan keterangan untuk teks lebih dari satu baris.
- `useFabric`: `previewCurve` (slider diseret, tanpa undo) dan `commitCurve` (event `change` asli = slider dilepas atau satu tekan panah; satu langkah undo jika nilai berubah). `TextProps` ditambah `curve` dan `multiline`.
- `TextPanel`: `CurveRow` (label "Lengkung" + nilai `tabular-nums`, `<input type="range">` -100..100 `accent-primary` setinggi 44 px diapit ikon ∪/∩ `muted`; sesi juga ditutup saat panel hilang).
- Diuji agen: `tsc`, lint, build lolos; tanpa hex di luar `theme.ts`; uji geometri busur dengan fungsi path Fabric di Node 18/18 lolos (panjang busur = panjang teks, kiri ke kanan, puncak/dasar benar untuk lengkung 5, 30, 100, -5, -30, -100); di `next start` 3 halaman editor HTTP 200. Pengguna mengecek teks melengkung di `npm run dev` (2026-12-03): aman; kriteria dicentang berdasarkan konfirmasi itu, lalu push dan menguji di URL preview Vercel di laptop dan HP: aman.

### Langkah 30: Tombol pintas di kanvas kosong
- [x] Saat kanvas kosong tampil "Kanvas masih kosong" dan tombol "Tambah foto" serta "Tambah teks" (desktop dan HP)
- [x] "Tambah foto" membuka pemilih file galeri dengan validasi yang sama; foto langsung masuk kanvas; galeri penuh memunculkan pesan
- [x] "Tambah teks" menambah teks seperti tombol toolbar
- [x] Tombol hilang begitu ada objek dan muncul lagi saat kanvas kosong kembali; area di luar tombol tidak menghalangi kanvas (dicek pengguna)
- [x] Tombol muat di kanvas mug dan tumbler di 360 px dan 1280 px, target sentuh minimal 44 px (dicek pengguna)
- [x] `tsc`, lint, build lolos
- [x] Diuji di URL preview Vercel di laptop dan HP asli (dicek pengguna)

Keputusan pengguna (2026-12-03): tombol hanya saat kanvas kosong (bukan selalu di pojok); dikerjakan di `feat/teks` sebelum merge (pilihan A), karena pengguna ingin segera lanjut ke fase produk asli.

Catatan:
- `Canvas2D`: kalimat "Unggah foto di bawah untuk mulai mendesain." diganti komponen `EmptyCanvasButton` ("Tambah foto" dengan ikon baru `ImageAddIcon`, "Tambah teks" dengan `TextAddIcon`). Gaya akhir (keputusan pengguna setelah cek pertama: tepi putus-putus terlihat ramai di atas bingkai kanvas yang juga putus-putus): latar `bg-soft` polos tanpa garis tepi, ikon dan teks `primary` 600, hover `bg-soft-strong`; HP ikon + label sebaris `min-h-11`, desktop ikon di atas label 128 x 72 px. Pembungkus tetap `pointer-events-none`, tombol `pointer-events-auto`. Muncul selama jumlah foto + teks = 0, jadi kembali setelah Undo/Hapus.
- "Tambah foto" memanggil fungsi tombol unggah galeri yang sama: `ImageGallery` mendaftarkan `handleUploadClick` ke prop `uploadRequestRef` (effect tiap render, karena status galeri penuh ikut berubah; dibersihkan saat dilepas). `EditorWorkspace` memegang ref dan meneruskan `onRequestUpload` ke `Canvas2D`. Validasi, pesan galeri penuh, dan foto langsung masuk kanvas tidak diubah. Klik tombol langsung memanggil `input.click()` di event yang sama, jadi browser tetap mengizinkan pemilih file.
- "Tambah teks" memanggil `addText` yang sama dengan toolbar.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex di luar `theme.ts`; di `next start` 3 halaman editor HTTP 200 dan HTML tidak lagi memuat kalimat lama (kanvas kosong hanya dirender di browser). Pengguna mengecek tampilan dan perilaku tombol di `npm run dev` (2026-12-03), termasuk gaya akhir hijau muda: aman; kriteria dicentang berdasarkan konfirmasi itu, kecuali uji di URL preview Vercel (menunggu push).
- Perbaikan setelah uji HP di URL preview Vercel: label "Tambah foto" dan "Tambah teks" patah jadi 2 baris di 360 px (dua tombol ±280 px, ruang ±264 px karena lapisan ber-padding 16 px). Kini HP: teks 13 px, `px-2.5`, `whitespace-nowrap`, lapisan `px-2` (±256 px dari ruang ±280 px); desktop tidak berubah. Teks label tetap sesuai PRD. Pengguna push lalu mengecek ulang di HP lewat URL preview Vercel: aman.

## Fase Produk Asli: Lima produk UMKM

Acuan: PRD bagian 4 (tabel produk asli dan aturan ukuran) dan bagian 8 (Langkah 31-35 dan DoD), `design/DESIGN.md` bagian 4 (kartu katalog). Branch: `feat/produk-asli` (dibuat dari `main` setelah PR #6). Bahan dari pengguna di `bahan-produk/` (5 foto + `keterangan-produk.md`), masuk `.gitignore`.

Keputusan pengguna (2026-12-03):
- produk demo (Tumbler Sakura, Mug Keramik Standar) diganti dan dihapus;
- mug dicetak 360 derajat (full wrap) mengikuti keterangan produk, dengan sambungan di gagang; templat standar 20 cm (±286 derajat) menjadi cadangan jika percetakan mengonfirmasi lain; tanda "Area gagang" di kanvas tidak termasuk fase ini;
- tumbler 360 derajat dengan sambungan;
- deskripsi produk cukup satu baris ringkas di kartu katalog;
- harga diperkirakan agen: tumbler aluminium Rp40.000, tumbler stainless Rp95.000, mug Jengki Rp30.000, mug Boger Rp35.000, mug Impor Rp38.000. **Perlu dikonfirmasi pemilik usaha sebelum berjualan.**

Perkiraan agen lain: tinggi area cetak mug (Jengki 7 cm, Boger dan Impor 8,5 cm) karena dokumen hanya memuat tinggi gelas; DPI 300 untuk semua produk. Kanvas: tumbler aluminium 2709 x 1299, tumbler stainless 2597 x 2008, mug 2968 x 827 (Jengki) / 1004 (Boger, Impor). Foto tumbler dari pengguna berbentuk potret 1086 x 1448 (3:4); keputusan pengguna (2026-12-03): dipakai apa adanya, ditampilkan utuh di kartu persegi (`object-contain`, latar kartu di kiri-kanan).

### Langkah 31: Data dan katalog produk asli
- [x] Katalog hanya berisi lima produk asli (nama, ringkasan, harga, foto persegi tanpa tutup/gagang terpotong) (dicek pengguna)
- [x] Produk demo dan fotonya dihapus; `/editor/tumbler-sakura` menampilkan "Produk tidak ditemukan."
- [x] Kanvas kelima produk sesuai tabel PRD bagian 4 (dihitung, bukan ditulis tangan)
- [x] `foto-kotak.png` tetap persegi di 3D untuk kelima produk; mug bersambungan di gagang dan label posisi benar (dicek pengguna)
- [x] Gelas utuh terlihat di Preview 3D dan keempat sudut `preview-mockup.png` (dicek pengguna)
- [x] `cetakan-produksi.png` kanvas penuh di bawah 5 MB; pesan WhatsApp memuat nama dan harga produk asli
- [x] `tsc`, lint, build lolos

Catatan:
- Foto: lima file dari `bahan-produk/` disalin dan diberi nama `public/images/{id}.jpg` (JPEG); sebelum commit pengguna mengganti `mug-impor.jpg` (1024 x 1024, 456 KB) dan `tumbler-aluminium.jpg` (896 x 1200, 570 KB, tetap potret 3:4) langsung di `public/images/`, tiga lainnya tetap dari `bahan-produk/` (1254 x 1254 dan 1086 x 1448, 83-89 KB). Foto baru sempat tidak tampil di `npm run dev` karena cache optimasi `next/image` (`.next/dev/cache/images`, Next 16 menyimpan 4 jam: `minimumCacheTTL` 14400); cache dihapus agen, lalu pengolah gambar terbukti mengirim foto baru. Di Vercel tidak terjadi karena tiap deploy membuat cache baru; `tumbler-sakura.jpg` dan `mug-keramik.jpg` dihapus (`git rm`). `ProductCard`: `object-contain` (foto potret tumbler utuh, latar `soft` di kiri-kanan) dan keterangan cetak diganti `product.summary` (satu baris, `truncate`, `title` berisi teks lengkap, tetap tersembunyi di HP).
- `products.ts`: field baru `summary`, `diameterCm`, `printHeightCm`, `dpi`; `defineProduct` menghitung `radius` = diameter/2 x 0,2, `height` = tinggi cetak x 0,2 (`SCENE_UNITS_PER_CM`), `canvasWidth` lewat fungsi baru `calcCanvasWidth` (busur cm / 2,54 x DPI), dan `canvasHeight` tetap lewat `calcCanvasHeight`. Bentuk 3D sementara: mug memakai `MUG_SHAPE_BASE` (nilai demo) dengan gagang lebih kecil (reach 0,6, height 0,95 Jengki / 1,15 Boger dan Impor, tubeRadius 0,09, centerY 0,05); tumbler memakai tutup lurus setinggi bagian atas botol (`lidHeight` 1,8 aluminium, 1,7 stainless).
- Mug 360 derajat: `printLayout.ts` kini `getThetaStartDeg(hasHandle, printArcDeg)` = 90 + celah/2 untuk mug (135 untuk 270 derajat, 90 untuk 360), tumbler tetap 180; `HANDLE_CENTER_DEG = 90` (gagang 3D memang di +X). Label sisi gagang dilewati karena tepi kanvas sudah berlabel "Gagang". Sambungan tepi otomatis aktif (`wrapX = printArcDeg >= 360`).
- Kamera: `getCameraFraming` di `Viewer3D` memakai titik tertinggi (`getTopY`: bibir mug / atas tutup tumbler) dan terendah gelas; titik pandang = tengah gelas, jarak = tinggi gelas x 1,7, minimal jarak semula (6), batas zoom ikut diskalakan. Hasil dipakai kamera awal, `OrbitControls` (`target`), dan `capturePreview` (opsi baru `target` di `canvasExport.ts`, satu-satunya perubahan di `src/utils/`; isi dan ukuran gambar tidak berubah).
- Diuji agen: `tsc`, lint, build lolos; uji Node atas `products.ts` dan `printLayout.ts` asli 17/17 lolos (5 produk tanpa demo; kanvas 2709 x 1299, 2597 x 2008, 2968 x 827, 2968 x 1004, 2968 x 1004; rasio kanvas = rasio fisik; thetaStart mug 360 = 90, mug 270 tetap 135, tumbler 180; label mug 360 "Gagang, Belakang, Seberang gagang, Depan, Gagang", label mug 270 dan tumbler sama seperti sebelumnya). Di `next start`: katalog memuat lima nama, harga, dan ringkasan, tanpa nama demo dan tanpa "Cetak keliling"; lima halaman editor dan fotonya HTTP 200; `/editor/tumbler-sakura` menampilkan "Produk tidak ditemukan."; tidak ada hex di luar `theme.ts`.
- Pengguna mengecek Langkah 31 di `npm run dev` (2026-12-03), termasuk foto baru setelah cache dihapus: aman; kriteria dicentang berdasarkan konfirmasi itu.

### Langkah 32: Mug Impor dan Boger
- [x] Impor bergagang C, Boger bergagang setengah hati yang meruncing; menempel tanpa celah di sambungan area cetak
- [x] `foto-kotak.png` tetap persegi; kemiripan dengan foto katalog (dicek pengguna)

Catatan:
- `MugShape.handle` ditambah `style` (`'d' | 'c' | 'heart'`; semula `'teardrop'`) dan `tipRadius` (opsional). Jengki tetap `'d'` sampai Langkah 33.
- Nilai awal dari foto katalog: Impor `{ style: 'c', reach 0.62, height 1.2, tubeRadius 0.1, centerY 0.03 }` (pangkal y 0,63 dan -0,57); Boger versi pertama `{ reach 0.68, height 0.92, tubeRadius 0.12, tipRadius 0.06, centerY 0.25 }` dengan titik terjauh di sepertiga atas tampak seperti kait pendek bertanduk (pangkal terlalu tebal, cepat kembali ke badan; cek pengguna lewat `design/referensi/image.png`). Revisi: garis tengah gagang diukur ulang dari piksel foto (badan 8 cm = 575 px), `TEARDROP_POINTS` jadi 9 titik (titik terjauh di ±40% tinggi, sisi luar turun hampir tegak, kembali ke badan secara landai seperti separuh hati), nilai `{ style: 'teardrop', reach 0.67, height 0.91, tubeRadius 0.09, tipRadius 0.065, centerY 0.245 }` (pangkal atas y 0,70, bawah y -0,21; puncak gagang 0,886 setinggi bibir 0,880). Revisi kedua (permintaan pengguna: gagang lebih ke bawah dan makin ke bawah makin ramping): `{ reach 0.67, height 1.055, tubeRadius 0.095, tipRadius 0.04, centerY 0.1475 }` (pangkal atas y 0,675, bawah y -0,38 ±70% dari bibir; puncak 0,881); `taperRadius` diganti linear (semula smoothstep yang tetap tebal lama lalu menipis mendadak). Revisi ketiga (pengguna: lingkaran gagang terlalu lebar): `reach` 0.67 → 0.57 (±2,9 cm); bentuk, panjang, dan penipisan tetap. Revisi keempat (pengguna: lebih ramping dan geser ke bawah sedikit): `reach` 0.5 (±2,5 cm), `tubeRadius` 0.085, `centerY` 0.0675 (seluruh gagang turun 0,08: pangkal atas y 0,595, bawah y -0,46). **Revisi kelima, bentuk diganti:** pengguna mengenali gagang Boger sebagai setengah hati. `'teardrop'` dan `TEARDROP_POINTS` dihapus, diganti `'heart'`: separuh kanan kurva hati klasik (x = 16 sin³t, y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t, t 0..π; `heartPoint`, 31 titik bantu), lekuk atas naik ±32% tinggi gagang di atas pangkal, titik terjauh hampir sejajar pangkal atas, sisi luar turun miring ke ujung runcing. Nilai `{ style: 'heart', reach 0.52, height 0.84, tubeRadius 0.085, tipRadius 0.045, centerY 0.111 }` (pangkal atas y 0,531, ujung y -0,309, puncak lekuk 0,880 tepat setinggi bibir). Penipisan tetap linear. Revisi keenam (pengguna: gagang lebih panjang dan geser ke bawah sedikit): `height` 0.84 → 1.0, `centerY` 0.111 → -0.07 (pangkal atas y 0,43, ujung runcing y -0,57, puncak lekuk 0,83 = ±0,25 cm di bawah bibir).
- `Viewer3D`: `HANDLE_SQUARENESS` kini per bentuk (`d` 3, `c` 2 = elips). Bentuk `teardrop` = `CatmullRomCurve3` lewat `TEARDROP_POINTS` (7 titik bantu relatif terhadap jangkauan sumbu dan tinggi gagang; titik terjauh di sepertiga atas, pangkal atas sedikit naik). Fungsi baru `createTaperedTubeGeometry` (bingkai Frenet seperti `TubeGeometry`, jari-jari tiap cincin dari `taperRadius` = smoothstep pangkal → ujung, ujung terbuka tertanam di dinding); dibuat di `useMemo` dan dibuang sendiri. Bentuk `d`/`c` tetap `<tubeGeometry>`. Semua kode baru di dalam penanda `geometri-gelas`.
- Diuji agen: `tsc`, lint, build lolos; uji Node atas kode di antara penanda `geometri-gelas` dengan three.js asli 18/18 lolos (ketiga mug: kedua ujung gagang tepat di tengah tebal dinding, jangkauan luar = `reach`, tidak masuk rongga, tidak melewati bibir, di atas dasar; Boger: jari-jari setengah hati 0,085 → 0,065 → 0,045; uji ditambah: lekuk atas naik di atas pangkal (sumbu 0,795 vs pangkal 0,531) dan ujung bawah runcing (0,03 dari dinding di 97% panjang), total 20/20, 1105 titik / 2048 segitiga tanpa NaN, normal menghadap keluar). Puncak gagang Boger 0,881 hampir sama dengan bibir 0,880, sesuai foto. Pengguna mengecek bentuk akhir di `npm run dev` (2026-12-03): aman; kriteria dicentang berdasarkan konfirmasi itu.

### Langkah 33: Mug Jengki
- [x] Kaki melebar di bawah area cetak dan gagang kotak membulat menempel tanpa celah
- [x] Meja dan bayangan tetap benar; kemiripan dengan foto katalog (dicek pengguna)

Catatan:
- Ukuran dari piksel `mug-jengki.jpg` (badan 8 cm = 597 px, ±74,6 px/cm; 1 cm = 0,2 satuan). `MugShape.foot` baru (opsional): Jengki `{ height 0.18, inset 0.07, stepRound 0.05 }` = kaki Ø7,3 cm setinggi ±0,9 cm; tinggi total ±8,3 cm (dokumen ±8,5 cm). Gagang memakai bentuk `'d'` yang sudah ada dengan nilai baru `{ reach 0.67, height 1.0, tubeRadius 0.105, centerY -0.09 }` (pangkal atas y 0,41 = ±1,6 cm di bawah bibir, bawah y -0,59 = ±6,6 cm di bawah bibir, tebal ±1 cm). Revisi setelah cek pengguna (sudut luar atas gagang di foto hampir siku, bukan tumpul): field opsional baru `topSquareness` di `MugShape.handle`; `createHandleCurve` memakai pangkat superelips berbeda untuk setengah atas dan bawah (bertemu mulus di titik terjauh). Jengki `topSquareness: 6` (atas hampir siku), bawah tetap 3. Mug lain tanpa field ini, jadi tidak berubah. Revisi kedua (pengguna: bukan D sempurna, makin ke bawah makin mengecil; lubang terlalu besar, panjang sudah oke): field opsional `bottomNarrow` (0..1) membuat setengah bawah gagang makin dekat ke badan (lebar dikali 1 - bottomNarrow x |sin sudut|); Jengki `bottomNarrow 0.4`, `reach` 0.67 → 0.58 (±2,9 cm), tinggi tetap 1,0.
- `Viewer3D`: `createMugProfile` dengan kaki = tepi dasar kaki membulat (`baseRound`), dinding kaki tegak di `radius - inset`, langkan kecil, tepi bawah badan membulat (`stepRound`) ke dinding area cetak. `getBottomY` = `-height/2 - stepRound - foot.height` untuk mug berkaki, jadi meja, bayangan, dan kamera ikut. Uji Node menemukan rongga mug (jari-jari dalam 0,74) sempat turun ke dalam kaki (jari-jari 0,73) dan menembus dindingnya; diperbaiki: lantai dalam mug berkaki = `max(bottom + baseThickness, -height/2)`, kaki jadi padat di bawah rongga seperti mug stacking asli.
- Diuji agen: `tsc`, lint, build lolos; uji Node atas kode `geometri-gelas` dengan three.js asli 11/11 (profil Impor dan Boger sama persis dengan sebelum Langkah 33; Jengki: titik terendah = `getBottomY` -0,93, dinding kaki tegak di 0,73 dari dasar kaki sampai atas kaki, dinding area cetak di 0,8 dari -0,7 sampai 0,7, tanpa titik berimpit, rongga tidak turun ke kaki (lantai dalam -0,70, atas kaki -0,75), gagang di dalam area cetak dan di atas kaki) dan uji gagang 20/20 tetap lolos. Pengguna mengecek bentuk akhir di `npm run dev` (2026-12-03): sesuai; kriteria dicentang berdasarkan konfirmasi itu.

### Langkah 34: Tumbler aluminium
- [x] Bahu, leher, dan tutup hitam berlidah berlubang (karabiner tidak dibuat, keputusan pengguna); area cetak hanya badan lurus; sambungan 360 derajat tetap benar
- [x] Tutup utuh di `preview-mockup.png`; kemiripan dengan foto katalog (dicek pengguna)

Catatan:
- Ukuran dari piksel `tumbler-aluminium.jpg` versi pengguna (896 x 1200; badan 7,3 cm = 313 px, ±42,9 px/cm; 1 cm = 0,2 satuan). Bentuk baru `BottleShape` (`kind: 'bottle'`) di `products.ts`; `tumbler` lama tetap untuk stainless sampai Langkah 35. Nilai aluminium: `baseRound 0.06`, `bodyBelow 0.15`, `bodyAbove 0.15` (badan lurus ±12,5 cm, area cetak 11 cm di tengahnya), `shoulderHeight 0.77`, `neckRadius 0.41`, `neckHeight 0.07`, `cap { style loop, radius 0.385, height 0.15, tabWidth 0.72, tabHeight 0.58, tabThickness 0.2, holeRadius 0.2, carabiner true }`. Tinggi total 20,65 cm (dokumen 20,5). Revisi setelah cek pengguna: leher lebih panjang (`neckHeight` 0,07 → 0,15, ±0,75 cm; tinggi total 21,05 cm) dan karabiner serta gantungan kunci dihapus (opsi `cap.carabiner`, konstanta, bahan logam, dan warna `SCENE_THEME.metal` ikut dihapus; lubang kecil di lidah tetap). Revisi kedua (pengguna: antara badan dan leher harus mengerucut, bukan membulat): bahu seperempat elips (tampak seperti kubah) diganti lengkung sudut `shoulderRound` (field baru, 0,25 = ±1,25 cm) lalu kerucut lurus ke pangkal leher; titik singgung busur-kerucut dicari dengan bagi dua (40 iterasi) agar sambungannya mulus. `SHOULDER_STEPS` dihapus. Uji Node ditambah 2 (sambungan mulus, beda arah 1,5 derajat; kerucut lurus 0,732 satuan, kemiringan 66 derajat dari datar), total 15/15. Revisi ketiga (pengguna: sisi kerucut terlalu panjang): `shoulderHeight` 0,77 → 0,5 dan `bodyAbove` 0,15 → 0,3 (tinggi total tetap ±20,5 cm, area cetak tidak berubah). Revisi keempat (pengguna melihat pita putih di atas/bawah desain karena sisi lurus ±13,25 cm lebih tinggi dari area cetak 11 cm; keputusan pengguna: area cetak tetap 11 cm sesuai keterangan produk, sisi lurus yang disesuaikan): `bodyBelow` dan `bodyAbove` 0,05 (sisi lurus ±11,5 cm). Kanvas tetap 2709 x 1299; tinggi total botol jadi ±18,7 cm (dokumen 20,5 cm), diterima pengguna. Revisi kelima (pengguna: tutup terlalu panjang): silinder tutup 0,15 → 0,12, lidah 0,58 → 0,46, lubang besar 0,2 → 0,17; tinggi total ±17,9 cm. Revisi keenam (pengguna: ukuran oke, lubang diperbesar): `holeRadius` 0,19 (hampir batas: pinggiran atas/bawah ±0,04), `TAB_HOLE_CENTER_Y` 0,48 → 0,5.
- `Viewer3D` (di dalam penanda `geometri-gelas`): `getBottleLevels` (semua ketinggian botol, dipakai bersama), `createBottleProfile` (dasar membulat, badan lurus, bahu seperempat elips 16 titik, leher), `createCapTabGeometry` (Shape persegi bersudut bulat + 2 lubang Path, `ExtrudeGeometry` dengan bevel kecil, dipusatkan di z). Komponen `BottleModel`: badan putih matte, tutup silinder dan lidah hitam (`SCENE_THEME.cap`), karabiner = torus diregang 3x (`scale`) dan dimiringkan 40 derajat dari lubang kecil, gantungan kunci = torus Ø0,52 diputar 35 derajat (`SCENE_THEME.metal`, metalness 0,9, kekasaran 0,25). `getBottomY`/`getTopY` mengenali botol (atas = puncak lidah), jadi meja, bayangan, dan kamera ikut. Dihitung: karabiner dan gantungan kunci berada di luar bahu (tidak menembus badan).
- Diuji agen: `tsc`, lint, build lolos; tanpa hex di luar `theme.ts`; uji Node botol 13/13 (titik terendah, dinding badan meliputi area cetak ±1,10 (badan ±1,25), bahu menyempit mulus 0,73 → 0,41, tanpa titik berimpit, tinggi 20,65 cm, lidah valid 9420 titik, ukuran 0,75 x 0,61 x 0,23 dengan bevel, 2 lubang, stainless belum berubah); uji mug 11/11, gagang 20/20, dan data produk 17/17 tetap lolos. Pengguna mengecek bentuk akhir di `npm run dev` (2026-12-03): sesuai; kriteria dicentang berdasarkan konfirmasi itu.

### Langkah 35: Tumbler stainless
- [x] Bahu bulat, leher baja, tutup baja + bambu, pegangan baja; area cetak hanya badan lurus
- [x] Baja mengilap, bambu warna kayu polos; gelas dan pegangan utuh di `preview-mockup.png`; kemiripan dengan foto katalog (dicek pengguna)
- [ ] Seluruh Fase Produk Asli diuji di URL preview Vercel di laptop dan HP asli (dicek pengguna)

Catatan:
- Ukuran dari piksel `tumbler-stainless.jpg` (1086 x 1448; badan 7 cm = 318 px, ±45,4 px/cm; 1 cm = 0,2 satuan). Memakai ulang `BottleShape` Langkah 34, ditambah `shoulderStyle` (`cone` untuk aluminium, `dome` = seperempat elips untuk stainless; `shoulderRound` jadi opsional) dan tipe tutup `LoopCap | BambooCap`. Nilai stainless: `baseRound 0.06`, `bodyBelow 0.02`, `bodyAbove 0.02` (sisi lurus 17,2 cm, hampir pas area cetak 17 cm, mengikuti keputusan Langkah 34), `shoulderHeight 0.68`, `neckRadius 0.456`, `neckHeight 0.02`, `cap { style bamboo, collarHeight 0.35, sealHeight 0.05, sealRadius 0.44, radius 0.56, height 0.34, bambooHeight 0.1, handle { width 1.28, rise 0.6, wire 0.026, cornerRadius 0.18 } }`. Tinggi tanpa pegangan 25,2 cm (dokumen 26). Revisi setelah cek pengguna (separuh bawah bagian perak di leher seharusnya putih): `neckHeight` 0,02 → 0,195 dan `collarHeight` 0,35 → 0,175; tinggi total tetap. Revisi kedua (pengguna: pegangan lebih pendek, kedua ujung lebih tumpul): `handle.rise` 0,6 → 0,4 dan `cornerRadius` 0,18 → 0,3. Revisi ketiga (lebih tumpul dan pendek lagi): `rise` 0,28 dan `cornerRadius` 0,4 (batas maksimal untuk tinggi ini, sisi tegak habis). Revisi keempat (pengguna: bentuk sudah sesuai semua, baja kurang mengilap; dijelaskan dulu lalu disetujui): bahan baja metalness 0,9 → 1, kekasaran 0,3 → 0,15, `envMapIntensity` baja 1,5 (`STEEL_ENV_INTENSITY`), warna `steel` `#B8BEC4` → `#CDD2D7`. Badan putih, bambu, aluminium, dan mug tidak berubah. Revisi kelima (pengguna: pantulan baja tampak hitam; dijelaskan dulu, dua opsi, pengguna memilih saran agen): bagian hitam = pantulan ruang kosong di luar 3 `Lightformer`. Opsi yang dipilih hanya mengubah bahan baja: metalness 1 → 0,75, kekasaran 0,15 → 0,2 (pantulan dan warna tetap). Opsi cadangan bila masih kurang terang: latar lingkungan pantulan abu terang, tetapi mengubah pencahayaan semua produk. Revisi keenam (pengguna: botol tampak ramping; dijelaskan bahwa diameter juga menentukan lebar file cetak, pengguna memilih 7,3 cm dari opsi 7 / 7,3 / 7,5): `diameterCm` 7 → 7,3 (dokumen ±7 cm), radius 0,7 → 0,73, kanvas 2597 x 2008 → 2709 x 2008 (PRD bagian 4 diperbarui). Tutup, kerah, dan pegangan tidak diubah (pegangan tetap lebih lebar dari tutup).
- `Viewer3D` (di dalam penanda `geometri-gelas`): `getBottleLevels` kini per gaya tutup dengan `top` (puncak lidah atau pegangan; semula `tabTop`), `createBottleProfile` memilih bahu `dome`/`cone`, fungsi baru `createBambooProfile` (piringan bambu bertepi bulat) dan `createBambooHandleCurve` (U terbalik bersudut bulat dari poros kiri ke kanan, `CatmullRomCurve3` centripetal). `BottleModel` dipecah: `LoopCapModel` (aluminium, isi sama) dan `BambooCapModel` (kerah baja, seal, tutup baja, piringan bambu, pegangan `tubeGeometry`, dua poros kecil). Bahan baja metalness 0,9 / kekasaran 0,3. Warna baru di `theme.ts`: `steel`, `seal`, `bamboo`.
- Bentuk `tumbler` lama (`TumblerShape`, `TumblerModel`) kini tidak dipakai produk mana pun; dibiarkan karena masih dirujuk PRD sebagai riwayat produk demo.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex di luar `theme.ts`; uji Node stainless 14/14 (titik terendah, dinding meliputi area cetak 17 cm, sisi lurus 17,2 cm, bahu kubah menyempit mulus tegak di awal 91 derajat, tanpa titik berimpit, tinggi 25,2 cm, tutup lebih lebar dari kerah dan seal lebih sempit, urutan ketinggian benar, piringan bambu, pegangan berujung di poros (x ±0,586, y 2,99), puncak = top 3,886, lebar 1,282, simetris); profil aluminium sama persis dengan sebelum Langkah 35; uji botol 18/18, mug 11/11, gagang 20/20, data produk 17/17 tetap lolos. Pengguna mengecek bentuk, bahan, dan diameter akhir di `npm run dev` (2026-12-03): sesuai; kriteria dicentang berdasarkan konfirmasi itu, kecuali uji seluruh fase di URL preview Vercel (menunggu push).

## Fase UI bagian 2: Header dan hero

Acuan: PRD bagian 7 dan 8 (Langkah 36 dan DoD), `design/DESIGN.md` bagian 2, 4, dan 5.1. Branch: `feat/header-hero` (dibuat dari `main` setelah PR #7).

Ide dan keputusan pengguna (2026-12-03): nama toko di header memakai font script seperti "Anda sendiri"; judul hero "Custom gelas impian Anda bareng Sanaci Project" dengan "Sanaci Project" font script (sapaan tetap "Anda", bukan "impianmu" usulan awal pengguna); font script di header katalog dan header studio desktop, ditulis "Sanaci Project"; tombol WhatsApp admin di header katalog (desktop kalimat + tombol "Chat admin", HP tombol ikon); dikerjakan di branch baru setelah Fase Produk Asli di-merge.

### Langkah 36: Header script, hero baru, dan tombol WhatsApp admin
- [x] Header katalog dan header studio desktop menampilkan "Sanaci Project" dengan `font-script`, tinggi header tetap (dicek pengguna)
- [x] Judul hero baru rapi di 1280 px dan 360 px (dicek pengguna)
- [x] Tombol "Chat admin" (desktop) dan ikon (HP) membuka WhatsApp admin dengan pesan awal di tab baru; 44 px; label aksesibilitas
- [x] Tombol tidak tampil jika nomor admin kosong (logika: tautan hanya dirender jika `getAdminNumber()` tidak null; `parseAdminNumber` mengembalikan null untuk nilai kosong atau salah format)
- [x] Tanpa hex di komponen; `tsc`, lint, build lolos
- [ ] Diuji di URL preview Vercel di laptop dan HP asli (dicek pengguna)

Catatan:
- `SiteHeader`: nama toko "Sanaci Project" `font-script` putih 24 / 26 px (setelah cek pengguna: diperkecil dari 28 / 32 dan warna diganti dari `accent` ke putih karena lebih jelas di latar hijau tua dan membedakan dari judul hero emas) (`leading-none`, `whitespace-nowrap`), tinggi header tetap `h-16` / `md:h-[72px]`. Kanan: kalimat (≥ 768 px) lalu tautan `wa.me` dari `getAdminNumber()` + `buildWhatsAppUrl()` (`whatsappGenerator.ts`, tidak diubah) dengan pesan awal konstanta `ADMIN_CHAT_MESSAGE`, `target="_blank" rel="noopener noreferrer"`, `aria-label="Chat admin lewat WhatsApp"`; HP `size-11` ikon saja, desktop `md:w-auto md:px-4` ikon + teks "Chat admin" (`aria-hidden`, label di `aria-label`); tepi `accent`, hover `brand-raised`. Ikon gelembung chat SVG inline (`ChatIcon`), bukan logo WhatsApp resmi. Tanpa nomor admin yang valid, tautan tidak dirender.
- `StudioHeader` desktop: nama toko `font-script` 26 px putih (semula 32 `accent`). HP tetap logo saja.
- `page.tsx` hero: "Custom gelas impian Anda bareng" Poppins 700 24 / 44 px lalu "Sanaci Project" `font-script` 48 / 96 px (sama dengan "Anda sendiri" sebelumnya). Kalimat hero diganti "Pilih produk, tata foto dan teks, lihat hasilnya dalam 3D, lalu kirim pesanan ke WhatsApp admin." (permintaan pengguna: tanpa "hingga 5 foto"; usulan agen menambah "dan teks" disetujui). Langkah "02 Tata foto" tidak diubah. Logo dan ikon tab browser (permintaan pengguna sebelum push): pengguna mengganti `public/images/logo-sanaci.jpg` dengan logo baru (simbol putih di latar hijau tua, JPEG persegi 939 x 939, 51 KB; nama dan format sama, jadi kode tidak berubah). Favicon semula masih ikon bawaan Next.js (`src/app/favicon.ico`); karena pengguna tidak memberi file terpisah, logo yang sederhana dan kontras ini disalin menjadi `src/app/icon.jpg` dan `src/app/apple-icon.jpg` (konvensi file Next.js, dipasang otomatis sebagai `<link rel="icon">` dan `apple-touch-icon`), `favicon.ico` dihapus. Cache gambar dev (`.next/dev/cache/images`) dihapus agar logo baru tampil. Diuji di `next start`: kedua ikon HTTP 200 `image/jpeg`. Ditunda atas keputusan pengguna: favicon bulat (usulan agen: `src/app/icon.tsx` dengan `ImageResponse` bawaan Next.js memotong logo jadi lingkaran PNG transparan; `apple-icon` tetap persegi karena iPhone mengisi sudut transparan dengan hitam). Komentar usang di `globals.css` dan `layout.tsx` (font script "hanya Anda sendiri") diperbarui; nilai tidak berubah.
- Diuji agen: `tsc`, lint, build lolos; tanpa hex di komponen; di `next start` katalog memuat judul baru, "Sanaci Project" font script, "Chat admin", label aksesibilitas, dan `href="https://wa.me/<nomor>?text=Halo%20Admin%20Sanaci%20Project%2C%20saya%20ingin%20bertanya."` (tanpa "Rancang gelas" dan "SANACI PROJECT"); header studio memuat `font-script`; `/editor/xyz` HTTP 200. Pengguna mengecek di `npm run dev` (2026-12-03), termasuk ukuran dan warna putih nama toko serta kalimat hero baru: sesuai; kriteria dicentang berdasarkan konfirmasi itu, kecuali uji di URL preview Vercel.

## Masalah terbuka

- Vercel Cron Jobs berstatus "legacy" dan diganti fitur Schedules. Cron `/api/cleanup` masih berjalan; migrasi ke Schedules jadi tugas terpisah setelah Fase UI.
- `fetch failed` saat server menghubungi Supabase (`/api/upload-url` 500) masih kambuh di `npm run dev` lokal (Langkah 9, 10, 12, dan 16), kadang berulang beberapa kali sebelum berhasil. Belum pernah dilaporkan di Vercel. Jika kambuh lagi: cek status proyek di dashboard Supabase (proyek gratis bisa dijeda), coba lewat URL Vercel atau hotspot HP. Opsi perbaikan terpisah (perlu izin): percobaan ulang di server.

## Keputusan yang diambil

- Commit penanda "langkah selesai" (keputusan pengguna 2026-12-02, pilihan A): hasil cek pengguna setelah push dicatat di `PROGRESS.md` tetapi tidak di-commit sendiri; ikut di commit langkah atau perbaikan berikutnya. Commit `docs: tandai langkah N selesai` per langkah (18-21) tidak dibuat lagi.

- Tailwind v4: token warna PRD bagian 7 nanti ditulis di blok `@theme` di `src/app/globals.css` (bukan `tailwind.config.ts` seperti di PRD bagian 5). Token dan font dibuat saat UI pertama (Langkah 3).
- React 19.3.0 dan tailwindcss 4.3.3 mengikuti versi bawaan `create-next-app@16.4.6`, tidak dinaikkan ke versi npm terbaru.
- Versi dikunci persis; `.npmrc` `save-exact=true`.
- Preview mockup empat sudut (permintaan pengguna setelah Langkah 11; PRD bagian 8 Langkah 10, bagian 9, dan bagian 10 diperbarui). `preview-mockup.png` = grid 2x2, 2048x2048 (sejak poin 5 Fase UI: 2048 x 2130 dengan strip bawah; kotak 1024; turun ke 768 jika > 5 MB): Depan | Kanan / Belakang | Kiri, masing-masing berlabel. Kamera di 0/90/180/270 derajat sumbu Y dengan jarak dan tinggi `CAMERA_POSITION` [0, 1, 6] di `Viewer3D.tsx`, menghadap pusat; tidak bergantung sudut pandang pelanggan, lalu posisi kamera dikembalikan. "Kanan" (kamera di +X) memperlihatkan gagang mug. Warna gambar di `PREVIEW_THEME` (`src/constants/theme.ts`). API, nama file, dan bucket tidak berubah. Halaman viewer 3D interaktif untuk admin (pilihan 3) belum dikerjakan; kandidat roadmap. Diuji agen: `tsc`, lint, build. Pengguna mengonfirmasi keempat sudut tampil benar.
- Gelas 3D putih (perbaikan setelah deploy, di branch `fix/gelas-putih`). Gelas sempat tampak abu-abu walau `SCENE_THEME.body` = `#ffffff`. Dua penyebab: tone mapping bawaan R3F (ACES Filmic) meredupkan warna terang, dan cahaya terlalu lemah untuk satuan cahaya fisik three.js (sejak r155, permukaan putih menerima sekitar 1/π intensitas lampu). Perbaikan di `Viewer3D.tsx`: prop `flat` pada `<Canvas>` (tanpa tone mapping) dan konstanta `AMBIENT_INTENSITY` 0.4 → 2, `KEY_LIGHT_INTENSITY` 1 → 1.5. `flat` saja belum cukup; baru putih setelah cahaya dinaikkan (dicek pengguna di `npm run dev`). Gambar preview 4 sudut memakai renderer yang sama. Diuji agen: `tsc`, lint, build lolos. Branch dipakai karena `main` sudah ter-deploy; cek URL preview Vercel sebelum merge.
- Desain baru (setelah MVP, v6.3 PRD): identitas Sanaci Project dengan palet hijau tua #0A341B, hijau #2C6443, krem #F6F7EC, dan aksen emas champagne #C9A86A (teks emas di latar terang #8A6A2F). Nama token lama dipertahankan, hanya nilainya diganti, ditambah token baru. Tampilan diatur `design/DESIGN.md`; PRD bagian 7 hanya memegang teks. Prototipe dibuat dan disetujui pengguna di Claude Design (kanvas "Prototipe UI Sanaci - Versi 4").
- Form pesanan dipindah ke drawer (desktop) dan bottom sheet (HP) yang dibuka tombol "Pesan sekarang". Tombol "Kirim ke WA" ada di dalam drawer dan tidak lagi menempel di bawah layar HP; yang menempel adalah bar "Pesan sekarang".
