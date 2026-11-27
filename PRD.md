# PRD v6.2 — Tumbler & Mug Mockup Generator untuk UMKM (MVP)

Nov 20, 2026 · @Taqi

## 1. Ringkasan Proyek

Versi 6.0 membatasi MVP pada Fase 1-3: pelanggan merancang mockup gelas 3D lalu mengirim pesanan ke WhatsApp admin tanpa perlu login. Sistem member dan poin dipindah ke roadmap (bagian 16).

Versi 6.1 melengkapi dokumen agar siap dibaca agen AI (Claude Code): upload memakai signed upload URL, versi library dikunci, dan ditambah kontrak API (bagian 6), spesifikasi tampilan (bagian 7), Definition of Done per langkah (bagian 8), data uji (bagian 14), serta aturan kerja (bagian 15).

Versi 6.2 menutup celah yang bisa membingungkan agen: form pesanan masuk Langkah 10 dengan aturan validasi, MVP tanpa batas frekuensi upload (risiko diterima), undo, peringatan tutup halaman, dan catatan privasi masuk Definition of Done, hanya tema terang, harga dan total tampil di pesan WhatsApp, serta penamaan foto katalog ditetapkan.

Aplikasi web ini memungkinkan pelanggan UMKM memilih produk (mug atau tumbler), mengunggah hingga 5 foto, menata foto secara bebas, dan melihat preview 3D interaktif sebelum memesan. Hasil desain dikirim ke WhatsApp admin lewat tautan gambar di penyimpanan awan sementara.

Masalah yang dipecahkan: konsultasi desain manual lewat WhatsApp atau Canva menyita waktu pemilik UMKM, dan pelanggan tidak bisa melihat hasil akhir sebelum membeli.

Model 3D dibuat dari kode (procedural geometry) dengan komponen bawaan Three.js. Aplikasi jadi mandiri, ringan, gratis, dan ukuran produk mudah diubah tanpa berkas `.glb`.

**Perubahan dari v5.5**

| Perubahan | Alasan |
| --- | --- |
| Fase 4 (member, poin) pindah ke roadmap | Fokus pada alur inti yang harus berjalan mulus |
| Rasio kanvas dihitung dari geometri produk | Ukuran v5.5 membuat gambar melar di 3D |
| Mug dicetak 270 derajat, bukan 360 | Area gagang tidak dicetak |
| Upload lewat signed upload URL dari server, bukan akses tulis anonim | Bucket publik rawan disalahgunakan, dan body fungsi Vercel dibatasi sekitar 4,5 MB |
| Auto-clean 7 hari lewat cron | Supabase tidak menyediakannya bawaan |
| Form pesanan (nama, jumlah, catatan) sebelum kirim | Admin butuh data untuk memproses pesanan |
| Skema pesanan diperbaiki (di roadmap) | `print_url`, `status`, dan jumlah belum ada di v5.5 |

## 2. Tujuan dan Ruang Lingkup MVP

MVP dianggap berhasil jika pelanggan bisa memilih produk, menata foto, melihat preview 3D yang tidak melar, lalu mengirim pesanan ke WhatsApp admin dengan dua tautan gambar yang valid.

**Dalam cakupan (Fase 1-3)**

- Katalog produk statis: Tumbler Sakura 500ml dan Mug Keramik Standar.
- Editor 2D (Fabric.js): tambah, geser, perbesar, putar, ubah urutan, dan hapus foto, maksimal 5 foto.
- Preview 3D interaktif (React Three Fiber) yang ikut berubah secara real-time dan bisa diputar 360 derajat.
- Form pesanan singkat: nama, jumlah, catatan.
- Ekspor dua gambar (`cetakan-produksi.png` dan `preview-mockup.png`), upload ke Supabase Storage, lalu buka WhatsApp dengan pesan otomatis.

**Di luar cakupan (roadmap)**

- Login, register, riwayat pesanan, dan poin loyalitas.
- Pembayaran online, ongkos kirim otomatis, dan dashboard admin.
- Fitur teks dan stiker di editor (kandidat peningkatan setelah MVP stabil).

**Kriteria keberhasilan**

| Kriteria | Target |
| --- | --- |
| Waktu dari membuka katalog sampai klik Kirim ke WA | Di bawah 5 menit untuk pengguna baru |
| Jeda preview 3D setelah foto digeser | Di bawah 1 detik di HP kelas menengah |
| Distorsi foto di 3D | Tidak ada; rasio kanvas sama dengan rasio area cetak |
| Tautan di pesan WhatsApp | Keduanya terbuka dan menampilkan gambar yang benar |

## 3. Tech Stack dan Arsitektur

Aplikasi memakai pola hybrid client-server: semua pengolahan gambar berjalan di browser, sedangkan server hanya menerima hasil akhir dan menyimpannya sementara. Seluruh komponen bisa berjalan di tier gratis.

| Komponen | Teknologi | Peran |
| --- | --- | --- |
| Framework | Next.js (App Router, TypeScript) | Routing katalog dan editor, serta API Route untuk membuat signed upload URL dan membersihkan file |
| Hosting | Vercel | Deploy dan CDN; juga menjalankan Vercel Cron untuk pembersihan file |
| Editor 2D | Fabric.js | Penataan foto di kanvas datar (posisi, skala, rotasi, urutan layer) |
| Preview 3D | Three.js, React Three Fiber, drei | Gelas dari geometri bawaan, kanvas 2D dibungkus sebagai tekstur |
| Penyimpanan | Supabase Storage | Menyimpan dua gambar hasil desain sementara |

Catatan stack: pada MVP, Supabase hanya dipakai untuk Storage. Jika penilaian proyek mewajibkan Firebase, Firebase Storage bisa menggantikannya dengan konsep yang sama.

**Aturan penyimpanan (bucket `custom-orders`)**

| Aturan | Nilai |
| --- | --- |
| Akses baca | Publik, agar admin bisa membuka tautan dari WhatsApp |
| Tipe file | `image/png`, `image/jpeg`, `image/webp` |
| Ukuran maksimum | 5 MB per file |
| Penulisan | Browser hanya boleh mengunggah lewat signed upload URL berumur pendek dari server; tidak ada akses tulis anonim ke bucket |
| Nama file | Unik per pesanan, misalnya `{timestamp}-{acak}/preview.png` |
| Pembersihan | File berumur lebih dari 7 hari dihapus oleh Vercel Cron yang memanggil `/api/cleanup` |

Pembersihan memakai Storage API (list lalu remove), bukan menghapus baris tabel secara langsung, supaya file fisiknya ikut terhapus. Proyek Supabase tier gratis dapat dijeda bila lama tidak aktif, jadi cek statusnya sebelum demo.

**Variabel lingkungan:** `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (hanya server, jangan diawali `NEXT_PUBLIC_`), `NEXT_PUBLIC_ADMIN_WA_NUMBER`.

**Variabel lingkungan tambahan (v6.1):** `NEXT_PUBLIC_SUPABASE_ANON_KEY` (dipakai browser hanya untuk `uploadToSignedUrl`) dan `CRON_SECRET` (rahasia pemanggil `/api/cleanup`). MVP tidak memakai batas frekuensi upload: serverless tidak menyimpan state, dan layanan tambahan seperti Upstash berarti library baru. Ini dicatat sebagai risiko yang diterima di bagian 13.

**Versi library.** Pasang versi stabil terbaru saat Langkah 1, kunci versi persis (tanpa tanda `^`) di `package.json`, lalu catat di `CLAUDE.md`. Versi mayor tidak diganti di tengah pengerjaan.

| Paket | Aturan kompatibilitas |
| --- | --- |
| `next` | App Router dengan TypeScript |
| `react`, `react-dom` | Versi yang diminta oleh Next.js |
| `fabric` | Versi 6 atau lebih baru; impor bernama (`import { Canvas, FabricImage } from 'fabric'`), bukan gaya namespace `fabric.Canvas` dari v5 |
| `three` | Versi yang didukung oleh R3F terpasang |
| `@react-three/fiber` | v9 untuk React 19, v8 untuk React 18 |
| `@react-three/drei` | Versi yang cocok dengan R3F terpasang |
| `@supabase/supabase-js` | Versi mayor terbaru |
| `tailwindcss` | Versi mayor terbaru; ikuti panduan instalasi untuk Next.js |

## 4. Konfigurasi Produk Statis dan Rasio Kanvas

Rasio kanvas 2D harus sama dengan rasio area cetak di permukaan gelas, yaitu panjang busur yang dicetak dibagi tinggi. Kalau berbeda, foto akan melar saat dibungkus di 3D.

```latex
\text{canvasHeight} = \text{canvasWidth} \times \frac{\text{tinggi}}{\text{radius} \times \text{sudutCetak (radian)}}
```

| Produk | Radius | Tinggi | Sudut cetak | Rasio lebar : tinggi | Kanvas (px) |
| --- | --- | --- | --- | --- | --- |
| Tumbler Sakura 500ml | 1 | 3 | 360 derajat | 2,09 : 1 | 2200 x 1050 |
| Mug Keramik Standar | 1,2 | 2 | 270 derajat | 2,83 : 1 | 2000 x 707 |

Nilai di atas dihitung dari geometri v5.5 (v5.5 memakai 2200 x 2000 dan 2000 x 950). Sebelum produksi, ukur gelas asli dan sesuaikan radius, tinggi, dan area cetak dengan ukuran sebenarnya, lalu hitung ulang kanvas dengan rumus yang sama. Resolusi cetak sublimasi sebaiknya sekitar 300 DPI dari ukuran fisik area cetak.

**Contoh `src/constants/products.ts`**

```typescript
export const PRODUCT_LIST = {
  'tumbler-sakura': {
    id: 'tumbler-sakura',
    name: 'Tumbler Sakura 500ml',
    price: 85000,            // contoh; isi harga asli UMKM
    radius: 1,
    height: 3,
    hasHandle: false,
    printArcDeg: 360,        // sudut area cetak
    canvasWidth: 2200,
    canvasHeight: 1050,      // = 2200 x 3 / (1 x 2π)
  },
  'mug-keramik': {
    id: 'mug-keramik',
    name: 'Mug Keramik Standar',
    price: 45000,            // contoh; isi harga asli UMKM
    radius: 1.2,
    height: 2,
    hasHandle: true,         // gagang dari torusGeometry
    printArcDeg: 270,        // celah 90 derajat untuk gagang
    canvasWidth: 2000,
    canvasHeight: 707,       // = 2000 x 2 / (1.2 x 1.5π)
  },
} as const;
```

**Cara membangun geometri**

- Badan gelas: satu silinder penuh berwarna polos (putih atau warna produk).
- Area cetak: silinder kedua yang terbuka di atas dan bawah (`openEnded`), radiusnya sedikit lebih besar (misalnya radius x 1,002) agar tidak bertumpuk dengan badan. Nilai `thetaLength` diisi `printArcDeg` dalam radian, dan teksturnya berasal dari kanvas Fabric.
- Untuk mug, atur `thetaStart` agar celah 90 derajat menghadap gagang, lalu pasang `torusGeometry` di sisi celah itu. Nilai awal yang dicoba: `thetaStart` = 135 derajat; sesuaikan saat implementasi.
- Tumbler dengan sudut 360 derajat memiliki satu garis sambungan tekstur di bagian belakang; letakkan di sisi yang menghadap ke belakang saat posisi awal.

## 5. Struktur Folder Next.js (MVP)

Struktur MVP lebih ramping dari v5.5: halaman login, register, dan dashboard dihapus, dan ditambah dua API Route untuk upload serta pembersihan file.

```text
my-mockup-app/
├── public/images/               # foto katalog, logo, placeholder
├── src/
│   ├── app/
│   │   ├── layout.tsx           # layout global (navbar, footer)
│   │   ├── page.tsx             # katalog utama (Fase 1)
│   │   ├── editor/[id]/page.tsx # ruang desain (Fase 2 dan 3)
│   │   └── api/
│   │       ├── upload-url/route.ts  # validasi, buat 2 signed upload URL
│   │       └── cleanup/route.ts # hapus file > 7 hari (dipanggil Vercel Cron)
│   ├── components/
│   │   ├── catalog/ProductCard.tsx
│   │   ├── editor/
│   │   │   ├── Canvas2D.tsx     # Fabric.js (client-only)
│   │   │   ├── Viewer3D.tsx     # gelas 3D (R3F)
│   │   │   ├── ImageGallery.tsx # galeri maksimal 5 foto
│   │   │   ├── OrderForm.tsx    # nama, jumlah, catatan
│   │   │   └── WhatsAppButton.tsx
│   │   └── ui/ (Button.tsx, Loader.tsx)
│   ├── constants/products.ts    # konfigurasi produk dan ukuran kanvas
│   ├── hooks/useFabric.ts       # inisialisasi dan event Fabric.js
│   ├── lib/supabase-server.ts   # klien Supabase khusus server
│   └── utils/
│       ├── canvasExport.ts      # ekspor kanvas 2D dan screenshot 3D
│       └── whatsappGenerator.ts # susun teks pesan dan URL wa.me
├── vercel.json                  # jadwal Vercel Cron untuk /api/cleanup
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

## 6. Kontrak API

Server hanya punya dua endpoint. Semua respons berupa JSON, dan galat selalu berbentuk `{ "error": { "code": "...", "message": "..." } }`.

**`POST /api/upload-url`** memvalidasi permintaan lalu membuat dua signed upload URL. Server yang menentukan nama file dan folder; browser tidak boleh memilih sendiri.

Permintaan:

```json
{
  "productId": "tumbler-sakura",
  "files": [
    { "kind": "preview", "type": "image/png", "size": 1480000 },
    { "kind": "print", "type": "image/png", "size": 1920000 }
  ]
}
```

Respons 200:

```json
{
  "orderKey": "1732090000-ab12cd",
  "uploads": [
    { "kind": "preview", "path": "1732090000-ab12cd/preview-mockup.png", "token": "...", "publicUrl": "https://.../preview-mockup.png" },
    { "kind": "print", "path": "1732090000-ab12cd/cetakan-produksi.png", "token": "...", "publicUrl": "https://.../cetakan-produksi.png" }
  ]
}
```

Browser lalu mengunggah tiap file dengan `uploadToSignedUrl(path, token, file)` dari klien Supabase memakai anon key. Anon key saja tidak boleh bisa menulis ke bucket; hanya token dari server yang boleh.

| Aturan validasi | Nilai |
| --- | --- |
| `productId` | Harus ada di `PRODUCT_LIST` |
| `files` | Tepat dua item: satu `preview` dan satu `print` |
| `type` | `image/png`, `image/jpeg`, atau `image/webp` |
| `size` | Maksimal 5.000.000 byte; batas asli ditegakkan juga oleh bucket |

| Status | Kode | Arti |
| --- | --- | --- |
| 400 | `INVALID_INPUT` | Bentuk permintaan salah atau `productId` tidak dikenal |
| 413 | `FILE_TOO_LARGE` | Ukuran melebihi 5 MB |
| 415 | `UNSUPPORTED_TYPE` | Tipe file tidak diizinkan |
| 500 | `STORAGE_ERROR` | Supabase gagal membuat URL |

**`GET /api/cleanup`** dipanggil Vercel Cron sekali sehari. Permintaan harus membawa header `Authorization: Bearer <CRON_SECRET>`; selain itu dijawab 401 `UNAUTHORIZED`. Endpoint ini mencantumkan folder pesanan di bucket, menghapus yang berumur lebih dari 7 hari lewat Storage API, lalu menjawab `{ "deleted": <jumlah> }`. Tier gratis Vercel membatasi frekuensi cron, jadi satu kali sehari sudah cukup.

## 7. Spesifikasi Tampilan

Nilai di bawah adalah usulan awal agar agen tidak mengarang desain sendiri. Ganti dengan identitas UMKM jika sudah ada.

| Elemen | Nama token | Nilai usulan |
| --- | --- | --- |
| Warna utama (tombol, aksen) | `primary` | `#D6336C` |
| Warna utama saat ditekan | `primary-hover` | `#B02A5B` |
| Latar halaman | `background` | `#FFF8FA` |
| Teks utama | `foreground` | `#1F2937` |
| Teks sekunder | `muted` | `#6B7280` |
| Garis dan batas | `line` | `#F3D5DE` |
| Galat | `error` | `#DC2626` |
| Font judul | `font-heading` | Poppins 600, lewat `next/font` |
| Font isi | `font-body` | Inter 400 dan 500, lewat `next/font` |
| Sudut | - | `rounded-xl` untuk kartu, `rounded-lg` untuk tombol |
| Bahasa antarmuka | - | Indonesia, menyapa pelanggan dengan "Anda" |

**Aturan token warna.** Warna didefinisikan sekali sebagai token tema Tailwind (v3: `tailwind.config.ts`; v4: blok `@theme` di CSS global) memakai nama pada kolom "Nama token". Komponen hanya memakai nama token (`bg-primary`, `text-muted`), tidak pernah kode hex. Dengan begitu mengganti palet cukup mengubah tabel ini dan satu tempat di konfigurasi tema.

Pengecualian: warna di kanvas Fabric.js dan scene 3D (warna badan gelas, latar scene) tidak memakai kelas Tailwind, jadi disimpan di satu file konstanta tema atau di `products.ts`. Latar kanvas yang diekspor sebagai file cetak tetap putih atau transparan dan tidak mengikuti palet situs, agar hasil cetak tidak berubah saat palet diganti.

**Tema.** MVP hanya memakai tema terang. Hapus gaya mode gelap bawaan template `create-next-app`, misalnya blok `prefers-color-scheme: dark` di CSS global.

**Tata letak**

- **Beranda:** navbar dengan nama toko di kiri, judul dan satu kalimat penjelasan, lalu grid kartu produk (1 kolom di HP, 2 kolom mulai 768 px). Kartu berisi foto, nama, harga, dan tombol "Desain Sekarang".
- **Editor di layar 1024 px ke atas:** baris atas dua kolom sama lebar (kanvas 2D di kiri, preview 3D di kanan); di bawahnya galeri 5 slot thumbnail dengan tombol unggah; di bawah galeri ada form pesanan dan tombol "Kirim ke WA" selebar kolom.
- **Editor di layar di bawah 1024 px:** satu kolom dengan tab "Desain" dan "Preview 3D"; galeri dan form di bawah tab; tombol "Kirim ke WA" menempel di bawah layar.
- **Toolbar kanvas:** hapus, bawa ke depan, kirim ke belakang, dan undo.

**Teks antarmuka**

| Konteks | Teks |
| --- | --- |
| Tombol katalog | Desain Sekarang |
| Tombol unggah | Unggah Foto (Maks 5) |
| Tombol kirim | Kirim ke WA |
| Loading | Sedang memproses desain Anda... |
| Galeri penuh | Maksimal 5 foto. Hapus salah satu untuk menambah foto lain. |
| File terlalu besar | Ukuran foto maksimal 3 MB. |
| Format salah | Format foto harus PNG, JPG, atau WEBP. |
| Upload gagal | Gagal mengirim desain. Periksa koneksi Anda lalu coba lagi. (tombol: Coba lagi) |
| Produk tidak ada | Produk tidak ditemukan. |
| Catatan privasi | Foto Anda disimpan sementara selama 7 hari untuk keperluan pesanan. |

## 8. Alur Pengembangan (Fase 1-3)

Pengerjaan berjalan dalam tiga fase berurutan; setiap fase menghasilkan sesuatu yang bisa didemokan. Setelah langkah 12, MVP siap dipakai berjualan.

**Fase 1: Fondasi dan katalog statis**

1. **Inisialisasi.** Buat proyek Next.js (TypeScript, Tailwind), lalu pasang `fabric`, `three`, `@react-three/fiber`, `@react-three/drei`, `@supabase/supabase-js`.
2. **Data produk.** Buat `src/constants/products.ts` dengan rasio kanvas dari bagian 4.
3. **Katalog.** Halaman `page.tsx` menampilkan kartu produk (foto, nama, harga; foto katalog bernama public/images/{id}.jpg, yaitu tumbler-sakura.jpg dan mug-keramik.jpg) dengan tombol menuju `/editor/[id]`.

**Fase 2: Editor kanvas ganda**

4. **Layout responsif.** Layar lebar: kanvas 2D di kiri, 3D di kanan, galeri di bawah. Layar HP: tab "Desain" dan "Preview 3D" agar tidak sempit.
5. **Galeri foto.** `ImageGallery.tsx` menerima maksimal 5 foto, format `.png/.jpg/.jpeg/.webp`, maksimal 3 MB per file, memakai `URL.createObjectURL`. Tampilkan pesan jelas jika file ditolak, dan catatan privasi (bagian 7) di dekat tombol unggah.
6. **Kanvas 2D.** `Canvas2D.tsx` memuat Fabric.js hanya di browser (`dynamic` dengan `ssr: false`). Ukuran kanvas mengikuti produk, ditampilkan dengan skala kecil lewat zoom atau CSS. Sediakan hapus objek, bawa ke depan atau belakang, dan undo untuk 20 perubahan terakhir (tambah, geser, ubah ukuran, putar, urutkan, hapus). Tampilkan peringatan sebelum menutup halaman (beforeunload) jika sudah ada foto di kanvas.
7. **Geometri 3D.** `Viewer3D.tsx` membangun badan, area cetak, dan gagang sesuai bagian 4, ditambah pencahayaan, `Environment` dari drei, dan `OrbitControls`.
8. **Sinkronisasi tekstur.** Jadikan elemen kanvas Fabric sebagai `CanvasTexture` pada area cetak, atur `colorSpace` ke sRGB, dan set `needsUpdate = true` setiap kali kanvas selesai dirender. Batasi frekuensi pembaruan (throttle) agar HP tidak tersendat.

**Fase 3: Penyimpanan awan dan WhatsApp**

9. **Siapkan Supabase.** Buat proyek dan bucket `custom-orders`, atur batas tipe dan ukuran file, lalu siapkan variabel lingkungan.
10. **Form pesanan, ekspor, dan upload.** Buat `OrderForm.tsx` sesuai aturan form di bagian 9. Tombol "Kirim ke WA" nonaktif sampai form valid dan ada minimal satu foto di kanvas. Saat tombol ditekan: kunci layar dengan loading, ekspor kanvas Fabric dalam resolusi penuh (`toDataURL` dengan `multiplier`), lalu ambil screenshot 3D dari empat sudut tetap (Depan, Kanan, Belakang, Kiri) yang disusun dalam satu PNG grid 2x2 berlabel (aktifkan `gl={{ preserveDrawingBuffer: true }}` pada `<Canvas>` R3F agar tidak hitam). Minta dua signed upload URL ke `/api/upload-url`, unggah kedua file langsung ke Storage dengan `uploadToSignedUrl`, dan pakai URL publik dari respons untuk pesan WhatsApp.
11. **Tautan WhatsApp.** `whatsappGenerator.ts` menyusun pesan (format di bagian 9), meng-encode dengan `encodeURIComponent`, lalu membuka `wa.me/<nomor>?text=...`.
12. **Pembersihan, pengujian, dan deploy.** Buat `/api/cleanup` dan jadwalnya di `vercel.json`, uji di HP asli, lalu deploy ke Vercel.

**Definition of Done per langkah.** Sebuah langkah dianggap selesai hanya jika semua kriterianya bisa ditunjukkan, bukan jika kodenya "sudah ditulis".

| Langkah | Selesai jika |
| --- | --- |
| 1 | `npm run dev` berjalan tanpa galat; semua paket terpasang dengan versi terkunci; gaya mode gelap bawaan template sudah dihapus |
| 2 | `products.ts` lolos pemeriksaan TypeScript; `canvasHeight` kedua produk sesuai rumus bagian 4 |
| 3 | Katalog menampilkan dua produk dengan foto dari `public/images/{id}.jpg`; tombol menuju `/editor/tumbler-sakura` dan `/editor/mug-keramik`; `id` tidak dikenal menampilkan "Produk tidak ditemukan." |
| 4 | Layout benar di lebar 1280 px dan 360 px; di HP muncul tab Desain dan Preview 3D |
| 5 | Foto ke-6, file di atas 3 MB, dan format selain PNG/JPG/WEBP ditolak dengan pesan; thumbnail tampil untuk foto yang lolos; catatan privasi tampil di dekat tombol unggah |
| 6 | Foto bisa ditambah, digeser, diperbesar, diputar, diurutkan, dan dihapus; undo membatalkan hingga 20 perubahan terakhir; peringatan muncul saat menutup halaman jika ada foto di kanvas; tidak ada galat SSR |
| 7 | Gelas 3D tampil dan bisa diputar 360 derajat; gagang mug berada di celah area cetak |
| 8 | Foto berbentuk kotak di kanvas tampak kotak di 3D (tidak melar); pembaruan terlihat di bawah 1 detik |
| 9 | Bucket ada dengan batas MIME dan 5 MB; unggahan langsung tanpa signed URL ditolak |
| 10 | Form mengikuti aturan bagian 9 (pesan galat per field, tombol nonaktif saat form tidak valid atau kanvas kosong); dua file terunggah dan kedua URL terbuka dengan gambar benar (tidak kosong atau hitam); tombol nonaktif saat proses; kegagalan memunculkan "Coba lagi" |
| 11 | Pesan WhatsApp sesuai format bagian 9 (produk, harga satuan, jumlah, total, nama, catatan, dua tautan); karakter spesial (spasi, `&`, baris baru) ter-encode benar |
| 12 | `/api/cleanup` menghapus file di atas 7 hari dan menolak permintaan tanpa secret; semua variabel lingkungan, termasuk `CRON_SECRET`, terisi di Vercel; semua diuji di HP asli; deploy Vercel berjalan |

## 9. Alur Pengguna End-to-End

Pelanggan tidak perlu mendaftar; seluruh alur berjalan dari katalog sampai WhatsApp dalam satu sesi.

1. Pelanggan membuka beranda dan memilih salah satu varian gelas, lalu menekan "Desain Sekarang".
2. Next.js membuka halaman editor dinamis, misalnya `/editor/tumbler-sakura`. Ukuran kanvas dan bentuk 3D diatur otomatis dari konfigurasi produk.
3. Pelanggan menekan "Unggah Foto (Maks 5)" dan memilih 1 sampai 5 foto. Sistem memeriksa ukuran dan format di perangkat. Foto yang lolos tampil sebagai thumbnail; belum ada yang dikirim ke server.
4. Pelanggan mengetuk thumbnail, foto masuk ke tengah kanvas 2D, lalu digeser, diperbesar, diputar, atau diurutkan.
5. Setiap perubahan di kanvas langsung terlihat pada gelas 3D, yang bisa diputar 360 derajat.
6. Pelanggan mengisi form singkat: nama, jumlah, dan catatan (opsional).
7. Pelanggan menekan "Kirim ke WA". Layar dikunci dengan pesan "Sedang memproses desain Anda...".
8. Sistem mengekspor dua gambar, mengunggahnya lewat `signed upload URL`, dan menerima dua URL publik.
9. Browser membuka WhatsApp admin dengan pesan otomatis.

**Aturan form pesanan**

| Field | Aturan | Pesan galat |
| --- | --- | --- |
| Nama | Wajib, 2-50 karakter; spasi di awal dan akhir dibuang | Nama wajib diisi (2-50 karakter). |
| Jumlah | Bilangan bulat 1-100, default 1 | Jumlah harus antara 1 dan 100. |
| Catatan | Opsional, maksimal 300 karakter | Catatan maksimal 300 karakter. |
| Desain | Minimal satu foto di kanvas | Tambahkan minimal satu foto ke desain. |

Pesan galat tampil di bawah field setelah field disentuh. Tombol "Kirim ke WA" nonaktif selama form tidak valid atau kanvas kosong, dengan keterangan singkat alasannya di bawah tombol. Validasi cukup di browser karena data form tidak dikirim ke server, hanya ke WhatsApp.

**Format pesan WhatsApp**

```text
Halo Admin, saya ingin memesan:

Produk: Tumbler Sakura 500ml
Harga satuan: Rp85.000
Jumlah: 2
Total: Rp170.000
Nama: Rina
Catatan: Foto nomor 2 di bagian depan

Preview 3D: https://.../preview-mockup.png
File cetak: https://.../cetakan-produksi.png
```

Baris Catatan berisi "-" jika kosong. Harga diformat dengan `Intl.NumberFormat('id-ID')`. Total belum termasuk ongkos kirim; admin mengonfirmasi harga akhir di WhatsApp.

- **Preview 3D** membantu admin melihat posisi hasil di gelas jadi dari empat sisi (Depan, Kanan, Belakang, Kiri) dalam satu gambar.
- **File cetak** adalah gambar datar resolusi tinggi yang langsung bisa dikirim ke printer sublimasi.

## 10. Skenario Pasca-Klik

Halaman editor tetap terbuka setelah WhatsApp dibuka, sehingga revisi dan pengiriman ulang tidak mengulang desain dari awal.

| Skenario | Penanganan |
| --- | --- |
| Halaman web setelah klik | WhatsApp dibuka di jendela atau aplikasi terpisah; editor dan posisi foto tetap utuh |
| Gagal kirim (WA tertutup atau jaringan putus) | Pelanggan kembali ke tab editor dan menekan "Kirim ke WA" lagi |
| Admin minta revisi | Pelanggan menggeser foto, lalu menekan "Kirim ke WA" lagi; sistem mengunggah versi baru dan membuat tautan baru |
| Upload gagal | Layar loading ditutup, muncul pesan galat dengan tombol "Coba lagi"; WhatsApp tidak dibuka |
| Halaman di-refresh | Desain hilang. Tampilkan peringatan sebelum menutup halaman (`beforeunload`) saat sudah ada foto di kanvas |

**Proses produksi admin**

- **Link 1, preview mockup 3D** (`preview-mockup.png`): grid 2x2 berisi gelas dari empat sudut berlabel; dibuka penuh di browser sebagai acuan posisi pada gelas jadi.
- **Link 2, cetakan 2D** (`cetakan-produksi.png`): diunduh admin dan langsung dikirim ke printer sublimasi tanpa menata ulang foto.
- Tautan kedaluwarsa setelah 7 hari. Admin sebaiknya mengunduh file cetak segera setelah pesanan dikonfirmasi.

## 11. Batasan dan Keamanan

Batasan ini diperiksa di browser untuk kenyamanan pengguna, dan diperiksa ulang di server untuk keamanan.

| Parameter | Batas | Diperiksa di |
| --- | --- | --- |
| Jumlah foto per sesi | Maksimal 5 | Browser |
| Ukuran foto asli | Maksimal 3 MB per file | Browser |
| Format foto | `.png`, `.jpg`, `.jpeg`, `.webp` | Browser dan server |
| Ukuran file hasil ekspor | Maksimal 5 MB per file; target 1 sampai 2 MB | Browser, server, dan bucket |
| Frekuensi upload | Tidak dibatasi pada MVP (risiko diterima, bagian 13) | - |
| Penulisan ke Storage | Hanya lewat signed upload URL dari server | Server |
| Masa simpan file | 7 hari | Cron |

- File cetak sebaiknya tetap PNG. Jika terlalu besar, turunkan `multiplier` ekspor sedikit, bukan mengubah ke JPEG berkualitas rendah.
- Foto pelanggan dapat berisi data pribadi. Tampilkan catatan singkat di editor bahwa file disimpan sementara selama 7 hari untuk keperluan pesanan.
- Service role key tidak boleh masuk ke kode browser atau repositori publik.

## 12. Persyaratan Non-Fungsional dan Kriteria Penerimaan

Pelanggan UMKM sebagian besar memakai HP, jadi pengujian utama dilakukan di perangkat seluler, bukan hanya di laptop.

| Area | Persyaratan | Cara menguji |
| --- | --- | --- |
| Mobile-first | Seluruh alur bisa diselesaikan di layar 360 px; kontrol sentuh nyaman | Uji di HP Android dan iPhone |
| Performa | Preview 3D diperbarui di bawah 1 detik; kanvas ditampilkan berskala, ekspor memakai resolusi penuh | Uji di HP kelas menengah |
| Akurasi visual | Foto tidak melar; posisi foto di 3D sesuai kanvas 2D | Pasang foto berbentuk kotak, bandingkan 2D dan 3D |
| Ekspor | Dua file tidak kosong dan tidak hitam; tautan terbuka | Kirim ke WA lalu buka kedua tautan |
| Penanganan galat | File ditolak, upload gagal, dan WA tidak terbuka punya pesan yang jelas | Simulasikan tiap kasus |
| Browser | Chrome dan Safari versi terbaru di Android dan iOS | Uji manual |
| Keamanan | Browser tidak dapat menulis ke bucket tanpa signed URL dari server; file di atas 5 MB atau tipe salah ditolak server | Uji dengan permintaan manual (Postman) |

**Kriteria penerimaan per fitur**

- Galeri: foto ke-6 ditolak dengan pesan; file di atas 3 MB ditolak; format selain yang diizinkan ditolak.
- Editor 2D: foto bisa digeser, diperbesar, diputar, diurutkan, dan dihapus.
- Preview 3D: berputar 360 derajat; gagang mug berada di celah area cetak.
- Kirim ke WA: tombol nonaktif selama proses; pesan berisi produk, jumlah, nama, dan dua tautan.

## 13. Risiko dan Mitigasi

Risiko terbesar ada di sinkronisasi 2D ke 3D dan performa di HP; keduanya diuji paling awal.

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Tekstur melar atau tidak pas | Preview tidak sesuai hasil cetak | Rasio kanvas dihitung dari geometri (bagian 4); uji dengan foto kotak |
| Screenshot 3D hitam | File preview tidak berguna | `preserveDrawingBuffer: true` atau ambil gambar tepat setelah render |
| HP lambat atau kehabisan memori | Editor tersendat atau crash | Kanvas berskala, throttle pembaruan tekstur, batasi 5 foto dan 3 MB |
| Bucket publik disalahgunakan | Konten tak diinginkan tersimpan | Hanya signed upload URL dari server; batas tipe dan ukuran di bucket |
| `/api/upload-url` dipanggil berulang (tanpa batas frekuensi) | Kuota Storage cepat terpakai | Risiko diterima untuk MVP; file dibersihkan setelah 7 hari; batas frekuensi masuk roadmap |
| Supabase tier gratis dijeda | Upload gagal saat demo | Cek status sebelum demo; siapkan pesan galat yang jelas |
| Desain hilang saat refresh | Pelanggan mengulang dari awal | Peringatan `beforeunload`; draf tersimpan menjadi fitur roadmap |
| Fabric.js error saat SSR | Halaman editor gagal dimuat | Muat hanya di browser (`dynamic`, `ssr: false`) |

## 14. Data Uji dan Nilai Placeholder

Nilai di bawah adalah titik awal yang boleh diubah. Ganti dengan data asli UMKM sebelum demo.

| Item | Nilai awal | Catatan |
| --- | --- | --- |
| Nomor WhatsApp admin | `62812xxxxxxx` di `NEXT_PUBLIC_ADMIN_WA_NUMBER` | Format internasional, tanpa `+` dan tanpa 0 di depan |
| Harga tumbler dan mug | 85.000 dan 45.000 | Contoh; ganti dengan harga asli |
| Posisi kamera 3D | `[0, 1, 6]` dengan fov 45 | Atur sampai gelas terlihat utuh |
| Gagang mug | `torusGeometry` dengan argumen `[0.5, 0.12, 16, 32, Math.PI]` | Nilai awal; atur posisi dan rotasi sampai menempel di celah, lalu periksa dengan mata |
| `thetaStart` area cetak mug | 135 derajat (dalam radian) | Nilai awal; pastikan celah menghadap gagang |
| Lebar kanvas saat ditampilkan | Sekitar 600 px lewat zoom | Ekspor tetap memakai resolusi penuh |

**Berkas uji.** Siapkan di folder `test-assets/`:

| Berkas | Isi | Hasil yang diharapkan |
| --- | --- | --- |
| `foto-kotak.png` | Pola papan catur 1:1, di bawah 1 MB | Petak tetap persegi di 3D, tidak melar |
| `foto-potret.jpg` | Foto vertikal biasa | Bisa diperbesar dan diputar dengan benar |
| `foto-lanskap.jpg` | Sekitar 2,9 MB | Diterima |
| `foto-besar.jpg` | Sekitar 3,2 MB | Ditolak dengan pesan "Ukuran foto maksimal 3 MB." |
| `animasi.gif` | GIF apa saja | Ditolak dengan pesan format |
| Enam foto sekaligus | Pilih enam file | Foto keenam ditolak dengan pesan galeri penuh |

## 15. Aturan Kerja dengan Claude Code

PRD ini dibaca Claude Code dari repositori. Simpan sebagai `PRD.md` di akar repo bersama `CLAUDE.md`, yang berisi aturan kerja agen (bukan isi PRD).

1. Ekspor dokumen ini ke Markdown, simpan sebagai `PRD.md` di akar repo, lalu commit.
2. Letakkan `CLAUDE.md` di akar repo. Claude Code membacanya otomatis di setiap sesi.
3. Kerjakan satu langkah per sesi. Contoh perintah: "Baca PRD.md bagian 8 dan kerjakan Langkah 5 saja. Buat rencana dulu." Setujui rencana sebelum agen menulis kode.
4. Setelah selesai, jalankan sendiri dan periksa Definition of Done langkah itu. Langkah 7, 8, dan 10 harus dilihat dengan mata karena kode yang tampak benar bisa menghasilkan tampilan yang salah.
5. Satu langkah satu commit, lalu mulai sesi baru untuk langkah berikutnya.
6. Jika PRD ternyata salah atau kurang, perbaiki `PRD.md` dulu baru lanjutkan; PRD adalah sumber kebenaran.

Pastikan kamu memahami kode yang dihasilkan. Kamu perlu bisa menjelaskan dan mengubahnya saat presentasi proyek akhir.

## 16. Roadmap Fitur Pengembangan

Fase 4 sampai 7 dikerjakan setelah MVP stabil. Fase 4 (member dan poin) adalah yang pertama karena sebagian besar rancangannya sudah ada.

| Fase | Fitur | Syarat awal |
| --- | --- | --- |
| 4 | Member dan poin loyalitas (rincian di bawah) | MVP berjalan stabil |
| 5 | Pembayaran online (Midtrans atau Xendit, QRIS dan transfer bank) | Tabel pesanan dengan status |
| 6 | Ongkos kirim otomatis (RajaOngkir) | Form alamat pelanggan |
| 7 | Dashboard admin `/admin` untuk status pesanan (Lunas, Dicetak, Dikirim) | Tabel pesanan dengan status |

**Fase 4: rancangan sistem member dan poin**

Langkah awal: aktifkan Supabase Auth (email dan Google), buat halaman `/login`, `/register`, dan `/dashboard`, lalu tambah dua tabel di bawah. Aktifkan RLS pada keduanya.

Tabel `profiles` (terisi otomatis lewat trigger saat registrasi):

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `uuid` (PK) | Relasi ke `auth.users(id)` |
| `full_name` | `text` | Nama lengkap |
| `avatar_url` | `text` | Foto profil (opsional) |
| `loyalty_points` | `integer` | Default 0; hanya diubah oleh server |
| `membership_tier` | `text` | Bronze, Silver, Gold; default Bronze |
| `updated_at` | `timestamptz` | Waktu pembaruan terakhir |

Tabel `orders` (pengganti `order_history` v5.5, dengan kolom yang sebelumnya hilang):

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `uuid` (PK) | ID pesanan |
| `user_id` | `uuid` (FK) | Pemilik pesanan; kosong untuk non-member |
| `product_name` | `text` | Varian produk |
| `quantity` | `integer` | Jumlah |
| `preview_url` | `text` | Tautan preview 3D |
| `print_url` | `text` | Tautan file cetak |
| `notes` | `text` | Catatan pelanggan |
| `status` | `text` | `pending`, `confirmed`, `cancelled` |
| `points_earned` | `integer` | Diisi saat pesanan dikonfirmasi |
| `created_at` | `timestamptz` | Default `now()` |

**Aturan poin**

- Poin diberikan oleh server hanya saat `status` berubah menjadi `confirmed`, bukan saat tombol "Kirim ke WA" ditekan. Ini mencegah poin ganda dari revisi dan kirim ulang.
- Pengiriman ulang untuk revisi memperbarui pesanan yang sama, bukan membuat pesanan baru.
- Pertanyaan terbuka: ambang naik tier dan cara menukar poin (diskon, gratis produk) ditentukan bersama pemilik UMKM sebelum Fase 4 dikerjakan.
