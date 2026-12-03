# PRD v6.3 — Tumbler & Mug Mockup Generator untuk UMKM (MVP)

Nov 30, 2026 · @Taqi

## 1. Ringkasan Proyek

Versi 6.0 membatasi MVP pada Fase 1-3: pelanggan merancang mockup gelas 3D lalu mengirim pesanan ke WhatsApp admin tanpa perlu login. Sistem member dan poin dipindah ke roadmap (bagian 16).

Versi 6.1 melengkapi dokumen agar siap dibaca agen AI (Claude Code): upload memakai signed upload URL, versi library dikunci, dan ditambah kontrak API (bagian 6), spesifikasi tampilan (bagian 7), Definition of Done per langkah (bagian 8), data uji (bagian 14), serta aturan kerja (bagian 15).

Versi 6.2 menutup celah yang bisa membingungkan agen: form pesanan masuk Langkah 10 dengan aturan validasi, MVP tanpa batas frekuensi upload (risiko diterima), undo, peringatan tutup halaman, dan catatan privasi masuk Definition of Done, hanya tema terang, harga dan total tampil di pesan WhatsApp, serta penamaan foto katalog ditetapkan.

Versi 6.3 menambah Fase UI (Langkah 13-17) setelah MVP selesai dan ter-deploy: identitas Sanaci Project (logo, palet hijau tua, krem, dan emas champagne), tampilan baru katalog dan studio, serta form pesanan yang dipindah ke drawer (desktop) dan bottom sheet (HP). Detail tampilan pindah ke `design/DESIGN.md`; PRD tetap memegang isi dan aturan.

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

- Katalog produk statis: Tumbler Sakura 500ml dan Mug Keramik Standar (produk demo). Sejak Fase Produk Asli (Langkah 31-35): lima produk asli UMKM (bagian 4).
- Editor 2D (Fabric.js): tambah, geser, perbesar, putar, ubah urutan, dan hapus foto, maksimal 5 foto.
- Preview 3D interaktif (React Three Fiber) yang ikut berubah secara real-time dan bisa diputar 360 derajat.
- Form pesanan singkat: nama, jumlah, catatan.
- Ekspor dua gambar (`cetakan-produksi.png` dan `preview-mockup.png`), upload ke Supabase Storage, lalu buka WhatsApp dengan pesan otomatis.
- Fase UI (setelah MVP, v6.3): tampilan baru dengan identitas Sanaci Project dan form pesanan dalam drawer, tanpa fitur baru di luar yang tercantum di bagian 7 dan 8.
- Fase Studio bagian 2 (setelah Fase 3D bagian 1): teks di kanvas dengan pilihan font, warna, gaya, garis tepi huruf, dan teks melengkung (Langkah 25-29), ditambah tombol pintas tambah foto dan teks di kanvas kosong (Langkah 30).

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

**Produk asli (Fase Produk Asli, Langkah 31-35).** Sejak Langkah 31 katalog hanya berisi lima produk asli UMKM di bawah; dua produk demo (tabel riwayat di bawahnya) dihapus. Ukuran dari `bahan-produk/keterangan-produk.md` pengguna (tidak di-commit).

| id | Nama | Diameter | Tinggi gelas | Tinggi area cetak | Sudut cetak | Harga | Ringkas (kartu katalog) | Kanvas 300 DPI (px) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `tumbler-aluminium` | Tumbler Aluminium Sublimasi | 7,3 cm | 20,5 cm (dengan tutup) | 11 cm | 360 derajat | Rp40.000 (perkiraan) | 500 ml · Aluminium | 2709 x 1299 |
| `tumbler-stainless` | Tumbler Stainless Steel Premium | 7,3 cm (dokumen ±7 cm; diubah pengguna di Langkah 35 agar tidak tampak ramping) | 26 cm (dengan tutup, tanpa pegangan) | 17 cm | 360 derajat | Rp95.000 (perkiraan) | 500 ml · Stainless, tahan suhu ±12 jam | 2709 x 2008 |
| `mug-jengki` | Mug Keramik Jengki | 8 cm | 8,5 cm | 7 cm (perkiraan) | 360 derajat | Rp30.000 (perkiraan) | ±325 ml · Keramik | 2968 x 827 |
| `mug-boger` | Mug Keramik Boger | 8 cm | 9,5 cm | 8,5 cm (perkiraan) | 360 derajat | Rp35.000 (perkiraan) | ±350 ml · Keramik | 2968 x 1004 |
| `mug-impor` | Mug Sublimasi Impor | 8 cm | 9,5 cm | 8,5 cm (perkiraan) | 360 derajat | Rp38.000 (perkiraan) | 11 oz · Keramik impor | 2968 x 1004 |

Harga bertanda (perkiraan) adalah perkiraan agen dari kisaran harga jual gelas custom satuan di pasar online Indonesia (tumbler aluminium Rp35-45 ribu, tumbler stainless tutup bambu Rp85-110 ribu, mug keramik Rp25-40 ribu), atas permintaan pengguna. Wajib dikonfirmasi pemilik usaha sebelum dipakai berjualan.

Tinggi area cetak mug bertanda (perkiraan) adalah perkiraan agen (dokumen hanya memuat tinggi gelas): tinggi gelas dikurangi bibir dan dasar; Jengki dikurangi juga kakinya yang melebar. Mug Ø8 cm biasa memakai templat cetak 8,5 cm. Konfirmasi ke percetakan.

**Aturan ukuran produk asli.**

- Data produk menyimpan ukuran fisik dalam cm: `diameterCm`, `printHeightCm`, dan `printArcDeg`, ditambah `dpi` (300 untuk semua produk, sampai percetakan memberi nilai lain).
- `canvasWidth` = panjang busur cetak (π x diameter x sudut / 360) dalam inci x DPI, dibulatkan. `canvasHeight` tetap dihitung dengan rumus di atas lewat `calcCanvasHeight`, sehingga sama dengan tinggi area cetak x DPI dan foto tidak melar.
- `radius` dan `height` scene 3D = ukuran cm x 0,2 (1 cm = 0,2 satuan scene; mug Ø8 cm = radius 0,8, sama dengan skala mug demo). Rasionya sama dengan ukuran fisik, jadi rumus kanvas tetap berlaku.
- **Mug dicetak 360 derajat (full wrap)** mengikuti keterangan produk (keputusan pengguna 2026-12-03). Bagian di bawah gagang secara fisik tidak tercetak sempurna; templat standar 20 cm (±286 derajat) menjadi cadangan jika percetakan mengonfirmasi lain, cukup dengan mengganti `printArcDeg`. Kanvas mug memakai sambungan tepi seperti tumbler, dan sambungannya diletakkan tepat di gagang (`thetaStart` mug diubah sehingga tepi kanvas jatuh di gagang). Gagang 3D menutupi sebagian desain, seperti mug asli.
- Tumbler dicetak 360 derajat dengan sambungan di belakang, seperti sebelumnya.

**Riwayat: produk demo (Langkah 2-24, dihapus di Langkah 31)**

| Produk | Radius | Tinggi | Sudut cetak | Rasio lebar : tinggi | Kanvas (px) |
| --- | --- | --- | --- | --- | --- |
| Tumbler Sakura 500ml | 0,55 | 3 | 360 derajat | 1,15 : 1 | 2200 x 1910 |
| Mug Keramik Standar | 0,8 | 2 | 270 derajat | 1,89 : 1 | 2000 x 1061 |

`Tinggi` adalah tinggi **area cetak** (dinding lurus gelas). Bagian di luar area cetak (bibir dan pembulatan bawah mug, tutup tumbler) diatur lewat field `shape` dan tidak masuk rumus.

Kedua produk riwayat di atas adalah **produk demo**. Sejak Fase 3D bagian 1 (Langkah 23-24), radius dan tinggi demo diambil dari proporsi foto katalog `public/images/{id}.jpg` (mug tinggi total termasuk bibir dan pembulatan bawah : diameter ≈ 1,3 : 1, badan tumbler ≈ 2,8 : 1); nilai sebelumnya: tumbler 1 / 3 (2200 x 1050), mug 1,2 / 2 (2000 x 707). Nilai pertama dihitung dari geometri v5.5 (v5.5 memakai 2200 x 2000 dan 2000 x 950). Produk asli nanti ditambahkan sebagai entri baru dengan ukuran aslinya di branch tersendiri; kode 3D tidak perlu diubah. Sebelum produksi, ukur gelas asli dan sesuaikan radius, tinggi, dan area cetak dengan ukuran sebenarnya, lalu hitung ulang kanvas dengan rumus yang sama. Resolusi cetak sublimasi sebaiknya sekitar 300 DPI dari ukuran fisik area cetak.

**Contoh `src/constants/products.ts` (produk demo, sebelum Langkah 31; sejak Langkah 31 ukuran diisi dalam cm seperti aturan di atas)**

```typescript
export const PRODUCT_LIST = {
  'tumbler-sakura': {
    id: 'tumbler-sakura',
    name: 'Tumbler Sakura 500ml',
    price: 85000,            // contoh; isi harga asli UMKM
    radius: 0.55,
    height: 3,               // tinggi area cetak = badan di bawah tutup
    hasHandle: false,
    printArcDeg: 360,        // sudut area cetak
    canvasWidth: 2200,
    canvasHeight: 1910,      // = 2200 x 3 / (0.55 x 2π)
    shape: {                 // bentuk di luar area cetak (Langkah 24)
      kind: 'tumbler',
      lidHeight: 0.5,        // tutup putih di atas badan
      lidRound: 0.04,        // pembulatan tepi atas tutup
      lidTopRatio: 0.85,     // radius lingkaran gelap di atas tutup / radius tutup
      ringHeight: 0.05,      // cincin gelap antara tutup dan badan
      baseRound: 0.04,       // pembulatan tepi bawah (di bawah area cetak)
      roughness: 0.85,       // bahan matte, sama dengan mug
    },
  },
  'mug-keramik': {
    id: 'mug-keramik',
    name: 'Mug Keramik Standar',
    price: 45000,            // contoh; isi harga asli UMKM
    radius: 0.8,
    height: 2,               // tinggi area cetak = dinding lurus
    hasHandle: true,         // gagang huruf C (Langkah 23)
    printArcDeg: 270,        // celah 90 derajat untuk gagang
    canvasWidth: 2000,
    canvasHeight: 1061,      // = 2000 x 2 / (0.8 x 1.5π)
    shape: {                 // bentuk di luar area cetak (Langkah 23)
      kind: 'mug',
      wallThickness: 0.06,   // tebal dinding; bagian atas terbuka
      baseThickness: 0.12,   // tebal dasar (lantai bagian dalam)
      rimRound: 0.03,        // pembulatan bibir atas
      baseRound: 0.05,       // pembulatan tepi bawah (di bawah area cetak)
      roughness: 0.85,       // bahan matte (0,6 masih tampak silau)
      handle: {              // gagang huruf C, menghadap tengah celah
        reach: 0.75,         // jarak terjauh dari dinding luar
        height: 1.25,        // tinggi lengkung (sumbu tabung)
        tubeRadius: 0.1,     // jari-jari penampang
        centerY: 0.15,       // tengah gagang dari tengah area cetak
      },
    },
  },
} as const;
```

Nilai `shape` di atas adalah nilai awal untuk produk demo; disetel saat implementasi sampai mirip foto katalog, lalu nilai akhirnya dicatat di `PROGRESS.md`. Nama field boleh disesuaikan saat implementasi asal tetap di data produk (Langkah 23: `width`/`thickness` gagang diperjelas menjadi `reach`/`tubeRadius`/`centerY`, ditambah `baseThickness` dan `roughness`). Sejak Langkah 24 `shape` wajib untuk semua produk (tipe `MugShape | TumblerShape`); tidak ada lagi bentuk silinder polos. Sejak Langkah 32 `shape.handle.style` memilih lengkung gagang: `'d'` (huruf D, superelips kotak), `'c'` (huruf C, elips bulat, Mug Impor), atau `'heart'` (Mug Boger: setengah hati dari kurva hati klasik, lekuk bulat di atas pangkal atas setinggi bibir, sisi luar turun miring ke ujung runcing yang menipis ke `tipRadius`). Sejak Langkah 33 `MugShape.foot` (opsional: `height`, `inset`, `stepRound`) membuat kaki gaya mug stacking di bawah area cetak (Mug Jengki): tepi bawah badan membulat, lalu kaki tegak sedikit lebih sempit dari badan dengan tepi dasar membulat; lantai dalam tidak lebih rendah dari batas bawah area cetak, jadi kaki padat di bawah rongga. Sejak Langkah 34 ada bentuk ketiga `BottleShape` (`kind: 'bottle'`, tumbler aluminium; tumbler stainless menyusul di Langkah 35): badan lurus (`bodyBelow`/`bodyAbove` di bawah/atas area cetak), bahu (`shoulderHeight`; `shoulderStyle` `cone` = lengkung sudut `shoulderRound` lalu kerucut lurus untuk aluminium, `dome` = seperempat elips membulat untuk stainless sejak Langkah 35) ke leher (`neckRadius`, `neckHeight`), lalu `cap` `style: 'loop'`: silinder tutup hitam dan lidah pipih berlubang (`ExtrudeGeometry`). Karabiner dan gantungan kunci di foto tidak dibuat (keputusan pengguna). Sejak Langkah 35 `cap` `style: 'bamboo'` (tumbler stainless): kerah baja di leher, seal karet abu, tutup baja lebih lebar, piringan bambu bertepi bulat, dan pegangan kawat baja U terbalik berporos di sisi tutup (`handle`: `width`, `rise`, `wire`, `cornerRadius`).

**Cara membangun geometri**

- Sejak Fase 3D bagian 1 (Langkah 22-24), bentuk dibangun dari data produk (`radius`, `height`, `shape`), bukan angka yang tertanam di kode 3D:
  - **Mug:** badan dari profil putar (`LatheGeometry`): dinding luar lurus setinggi area cetak, tepi bawah membulat, bibir atas membulat, dinding dalam, dan dasar dalam. Bagian atas terbuka, dalamnya putih yang makin gelap ke arah dasar (kesan rongga lewat warna per titik, bukan bayangan sungguhan, jadi sama dari semua sudut). Gagang huruf D tebal (tabung sepanjang setengah superelips: sisi luar hampir tegak, sudut membulat; setengah elips biasa tampak kurus), kedua ujungnya masuk ke dinding di tengah celah area cetak.
  - **Tumbler:** badan dari profil putar: dinding lurus setinggi area cetak dengan tepi bawah membulat (di bawah area cetak), lalu cincin gelap tipis sedikit lebih kecil dari badan (tampak seperti alur sambungan), lalu tutup putih selebar badan dengan tepi atas membulat; di atas tutup ada lingkaran gelap (piringan tipis) yang dikelilingi bibir putih. Area cetak hanya badan.
  - Bahan putih matte (tidak mengilap) seperti foto katalog: kekasaran tinggi dari `shape.roughness` dan pantulan panel studio dikurangi pada gelas ber-`shape`, supaya tidak ada bercak silau saat diputar. Warna di `SCENE_THEME`.
  - Gelas berdiri di atas meja krem pasir polos (piringan mendatar di bawah dasar gelas, warnanya cukup tua agar gelas putih kontras) yang tepinya memudar ke latar wadah, tanpa garis tepi kaku. Dua bayangan: bayangan jatuh dari lampu utama (peta bayangan three.js, tepi lembut) dan bayangan kontak tipis di titik sentuh (`ContactShadows` dari drei). Tanpa `scene.background`, jadi di sekitar meja tetap latar wadah dan latar gambar preview tetap transparan.
- Badan gelas (sebelum Fase 3D bagian 1): satu silinder penuh berwarna polos (putih atau warna produk).
- Area cetak: silinder kedua yang terbuka di atas dan bawah (`openEnded`), radiusnya sedikit lebih besar (misalnya radius x 1,002) agar tidak bertumpuk dengan badan. Nilai `thetaLength` diisi `printArcDeg` dalam radian, dan teksturnya berasal dari kanvas Fabric.
- Sampai Langkah 30 (mug demo 270 derajat): atur `thetaStart` agar celah 90 derajat menghadap gagang, lalu pasang `torusGeometry` di sisi celah itu. Nilai awal yang dicoba: `thetaStart` = 135 derajat; sesuaikan saat implementasi.
- Tumbler dengan sudut 360 derajat memiliki satu garis sambungan tekstur di bagian belakang; letakkan di sisi yang menghadap ke belakang saat posisi awal.
- **Sambungan tepi tumbler** (perbaikan setelah Fase Studio bagian 1, permintaan pengguna): karena tepi kiri dan kanan kanvas tumbler bertemu di sambungan belakang, bagian foto yang keluar dari satu tepi digambar lagi di tepi seberang, di layar, tekstur 3D, dan file cetak, sehingga menyambung mulus. Ini sengaja mengubah **isi** file cetak tumbler (bagian sambungan ikut tercetak); rasio dan ukuran file cetak tidak berubah. Objek selebar kanvas atau lebih tidak disambung. Mug demo (270 derajat) tetap terpotong di tepi karena tepinya dipisah celah gagang; sejak Langkah 31 mug asli 360 derajat ikut memakai sambungan, dengan sambungan di gagang.

## 5. Struktur Folder Next.js (MVP)

Struktur MVP lebih ramping dari v5.5: halaman login, register, dan dashboard dihapus, dan ditambah dua API Route untuk upload serta pembersihan file.

```text
my-mockup-app/
├── design/                      # acuan tampilan (v6.3): DESIGN.md + gambar layar
├── public/images/               # foto katalog, logo-sanaci.jpg
├── src/
│   ├── app/
│   │   ├── globals.css          # token warna Tailwind v4 (blok @theme)
│   │   ├── layout.tsx           # layout global (font, metadata)
│   │   ├── page.tsx             # katalog utama (Fase 1)
│   │   ├── editor/[id]/page.tsx # ruang desain / studio (Fase 2 dan 3)
│   │   └── api/
│   │       ├── upload-url/route.ts  # validasi, buat 2 signed upload URL
│   │       └── cleanup/route.ts # hapus file > 7 hari (dipanggil Vercel Cron)
│   ├── components/
│   │   ├── layout/              # SiteHeader.tsx, SiteFooter.tsx (Fase UI)
│   │   ├── catalog/ProductCard.tsx
│   │   ├── editor/
│   │   │   ├── StudioHeader.tsx # header studio (Fase UI)
│   │   │   ├── EditorLayout.tsx
│   │   │   ├── EditorWorkspace.tsx
│   │   │   ├── Canvas2D.tsx     # Fabric.js (client-only)
│   │   │   ├── Viewer3D.tsx     # gelas 3D (R3F)
│   │   │   ├── ImageGallery.tsx # galeri maksimal 5 foto
│   │   │   ├── OrderDrawer.tsx  # drawer/bottom sheet form (Fase UI)
│   │   │   ├── OrderForm.tsx    # nama, jumlah, catatan
│   │   │   └── WhatsAppButton.tsx
│   │   └── ui/ (Loader.tsx)
│   ├── constants/               # products.ts, theme.ts
│   ├── hooks/useFabric.ts       # inisialisasi dan event Fabric.js
│   ├── lib/supabase-server.ts   # klien Supabase khusus server
│   └── utils/
│       ├── canvasExport.ts      # ekspor kanvas 2D dan screenshot 3D
│       └── whatsappGenerator.ts # susun teks pesan dan URL wa.me
├── vercel.json                  # jadwal Vercel Cron untuk /api/cleanup
├── package.json
└── tsconfig.json
```

Struktur di atas mencerminkan kode setelah Langkah 12 ditambah file baru Fase UI. File pendukung lain yang sudah disetujui selama MVP (misalnya `utils/imageValidation.ts`, `utils/uploadDesign.ts`, `utils/textureBridge.ts`) tetap berlaku dan dicatat di `PROGRESS.md`. Tailwind v4 tidak memakai `tailwind.config.ts`.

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

Sejak v6.3, **tampilan** (warna, font, tata letak per halaman, dan perilaku komponen seperti drawer) diatur di `design/DESIGN.md` beserta gambar layar di folder `design/`. Bagian ini hanya memegang **isi**: bahasa, nama toko, dan teks antarmuka. Jika `DESIGN.md` dan PRD bertentangan soal tampilan, `DESIGN.md` yang berlaku; soal teks dan aturan, PRD yang berlaku.

**Ringkasan identitas** (nilai pasti dan aturan pakainya di `DESIGN.md` bagian 1-3)

| Elemen | Nilai |
| --- | --- |
| Nama toko | Sanaci Project (logo `public/images/logo-sanaci.jpg`) |
| Palet | Hijau tua `brand` #0A341B, hijau `primary` #2C6443, krem `background` #F6F7EC, emas champagne `accent` #C9A86A (teks emas di latar terang: `accent-strong` #8A6A2F) |
| Nama token lama | Tetap: `primary`, `primary-hover`, `background`, `foreground`, `muted`, `line`, `error`; nilainya berubah, ditambah token baru |
| Font | `font-heading` Poppins 600/700, `font-body` Inter 400/500/600, lewat `next/font` |
| Tema | Hanya terang |
| Bahasa antarmuka | Indonesia, menyapa pelanggan dengan "Anda" |

**Aturan token warna.** Warna didefinisikan sekali sebagai token tema Tailwind v4 di blok `@theme` pada `src/app/globals.css`. Komponen hanya memakai nama token (`bg-primary`, `text-muted`), tidak pernah kode hex. Warna di kanvas Fabric.js dan scene 3D disimpan di `src/constants/theme.ts`. Latar kanvas yang diekspor sebagai file cetak tetap putih dan tidak mengikuti palet situs.

**Tata letak (ringkas; detail di `DESIGN.md`)**

- **Beranda:** header hijau tua dengan logo, hero dengan tiga langkah, grid kartu produk (2 kolom di HP), footer.
- **Studio di layar 1024 px ke atas:** kolom kiri (±60%) berisi kartu Desain lalu kartu Foto Anda di bawahnya; kolom kanan (±40%, menempel saat digulir) berisi Preview 3D persegi dan kartu harga dengan tombol "Pesan sekarang".
- **Studio di layar di bawah 1024 px:** tab "Desain" dan "Preview 3D", kartu Foto Anda di bawahnya, dan bar bawah yang menempel berisi harga dan tombol "Pesan sekarang".
- **Form pesanan:** tidak lagi tampil di halaman. "Pesan sekarang" membuka drawer dari kanan (desktop) atau bottom sheet dari bawah (HP) berisi ringkasan desain, form, total, dan tombol "Kirim ke WA". Tombol "Kirim ke WA" tidak lagi menempel di bawah layar HP.
- **Toolbar kanvas:** Undo, Bawa ke depan, Kirim ke belakang, Hapus (HP: Undo, Depan, Belakang, Hapus). Sejak Fase Studio (Langkah 18): tombol ikon tanpa teks dengan keterangan (tooltip) di desktop; urutan dan bentuknya di `DESIGN.md` bagian 5.4.
- **Galeri dan kanvas** (perbaikan setelah Fase Studio bagian 1): foto yang lolos validasi saat diunggah langsung masuk ke kanvas (beberapa foto sekaligus ditaruh berjenjang); klik thumbnail menambah foto itu lagi. Tombol Hapus di bawah thumbnail menghapus foto dari galeri **dan** semua salinannya di kanvas (satu langkah undo). Tombol Hapus di toolbar hanya menghapus objek di kanvas; galeri tetap.
- **Sambungan tepi tumbler**: foto yang digeser melewati tepi kiri/kanan kanvas tumbler tersambung di tepi seberang (aturan di bagian 4). Mug tidak.

**Teks antarmuka**

| Konteks | Teks |
| --- | --- |
| Header katalog (kanan, layar lebar) | Pesanan dikonfirmasi admin lewat WhatsApp, lalu tombol Chat admin (sejak Langkah 36; HP: tombol ikon saja, label aksesibilitas Chat admin lewat WhatsApp). Tombol membuka WhatsApp admin dengan pesan awal: Halo Admin Sanaci Project, saya ingin bertanya. |
| Nama toko di header (katalog dan studio desktop) | Sanaci Project (sejak Langkah 36 dengan font script, bukan SANACI PROJECT kapital) |
| Eyebrow hero | STUDIO MOCKUP 3D |
| Judul beranda | Custom gelas impian Anda bareng Sanaci Project (sejak Langkah 36; "Sanaci Project" dengan font script. Semula: Rancang gelas Anda sendiri) |
| Kalimat beranda | Pilih produk, tata foto dan teks, lihat hasilnya dalam 3D, lalu kirim pesanan ke WhatsApp admin. (sejak Langkah 36; semula "tata hingga 5 foto": batas 5 foto sudah tampil di studio, dan fitur teks perlu disebut) |
| Tombol hero (desktop) | Lihat produk |
| Tiga langkah | 01 Pilih produk · 02 Tata foto · 03 Kirim ke WhatsApp (HP: langkah ketiga "Kirim ke WA") |
| Judul daftar produk | Pilih produk |
| Kalimat daftar produk | Setiap gelas dicetak khusus dari desain Anda |
| Keterangan kartu produk (layar lebar) | Sampai Langkah 30: Cetak keliling {sudut} derajat (produk tanpa gagang) · Cetak {sudut} derajat, bebas gagang (produk bergagang). Sejak Langkah 31: ringkasan produk dari data, misalnya "500 ml · Aluminium" (tabel bagian 4) |
| Tombol katalog | Desain Sekarang (HP: Desain) |
| Footer | Sanaci Project · Foto pesanan disimpan sementara 7 hari. |
| Tombol kembali (studio) | ← Katalog (HP: ikon panah, label aksesibilitas "Kembali ke katalog") |
| Eyebrow studio | STUDIO |
| Chip langkah studio | 1 · Pilih produk ✓ · 2 · Tata foto · 3 · Kirim ke WA |
| Judul kartu | Desain · Foto Anda · Preview 3D |
| Penghitung foto | {n} dari 5 |
| Tombol hapus di bawah thumbnail | Hapus |
| Tombol unggah | + Unggah foto |
| Keterangan galeri | PNG, JPG, atau WEBP, maksimal 3 MB per foto. Klik foto untuk menambahkannya lagi ke kanvas. (HP tanpa kalimat kedua) Diikuti catatan privasi dalam paragraf yang sama. |
| Keterangan kanvas | Area cetak {sudut} derajat, {lebar} x {tinggi} px. Seret foto untuk menggeser, tarik sudutnya untuk memperbesar. Tombol panah keyboard menggeser sedikit. (HP: Area cetak {sudut} derajat. Seret foto untuk menggeser.) |
| Label posisi kanvas (di bawah kanvas, kiri ke kanan) | Mug: Gagang · Belakang · Seberang gagang · Depan · Gagang. Tumbler: Belakang · Kiri · Depan · Kanan · Belakang. Nama sisi sama dengan label gambar preview 4 sudut; posisi dihitung dari geometri 3D (`src/constants/printLayout.ts`). Label aksesibilitas daftar: Letak di gelas |
| Kanvas kosong | Kanvas masih kosong, lalu dua tombol: Tambah foto · Tambah teks (sama di desktop dan HP; sejak Langkah 30 menggantikan kalimat "Unggah foto di bawah untuk mulai mendesain.") |
| Keterangan Preview 3D | Seret untuk memutar 360 derajat. (HP: Geser untuk memutar 360 derajat.) |
| Label harga | Harga per pcs |
| Tombol buka form | Pesan sekarang |
| Alasan "Pesan sekarang" nonaktif (desktop) | Tambahkan minimal 1 foto atau teks ke kanvas untuk memesan. |
| Kepala drawer | LANGKAH 3 · Form pemesanan |
| Ringkasan desain | {n} foto · {m} teks di desain · Ubah desain (bagian yang bernilai 0 tidak ditampilkan, misalnya "2 foto di desain" atau "1 teks di desain") |
| Baris rincian harga (desktop) | {harga} x {jumlah} |
| Tombol kirim | Kirim ke WA |
| Strip bawah gambar preview 4 sudut | Sanaci Project · {nama produk} |
| Catatan harga | Belum termasuk ongkos kirim. Admin akan mengonfirmasi harga akhir di WhatsApp. |
| Loading | Sedang memproses desain Anda... |
| Galeri penuh | Maksimal 5 foto. Hapus salah satu untuk menambah foto lain. |
| File terlalu besar | Ukuran foto maksimal 3 MB. |
| Format salah | Format foto harus PNG, JPG, atau WEBP. |
| Kanvas kosong (alasan "Kirim ke WA" nonaktif) | Tambahkan minimal satu foto atau teks ke desain. |
| Form belum valid (alasan tombol nonaktif) | Lengkapi form pesanan terlebih dahulu. |
| Upload gagal | Gagal mengirim desain. Periksa koneksi Anda lalu coba lagi. (tombol: Coba lagi) |
| Kirim berhasil | Desain berhasil dikirim. Jika WhatsApp tidak terbuka, tekan tombol di bawah. (tautan: Buka WhatsApp) |
| Produk tidak ada | Produk tidak ditemukan. (tombol: Kembali ke katalog) |
| Judul tab browser | Sanaci Project |
| Catatan privasi | Foto disimpan sementara selama 7 hari untuk keperluan pesanan. |
| Label aksesibilitas | Tutup · Kurangi jumlah · Tambah jumlah · Hapus foto {n} · Ganti dengan foto {n} (thumbnail saat mode ganti foto) |
| Keterangan dan label aksesibilitas tombol toolbar (Fase Studio) | Undo · Bawa ke depan · Kirim ke belakang · Duplikat · Cermin · Isi area cetak · Pas di area cetak · Posisi · Ganti foto · Hapus |
| Menu Posisi | Judul bagian: Ratakan · Geser. Ratakan: Rata kiri · Tengah horizontal · Rata kanan · Rata atas · Tengah vertikal · Rata bawah. Geser (tombol ikon, label aksesibilitas): Geser ke kiri · Geser ke atas · Geser ke bawah · Geser ke kanan. Petunjuk (desktop): Bisa juga dengan tombol panah keyboard. Tahan Shift untuk geser lebih jauh. |
| Mode ganti foto (di kartu Foto Anda) | Pilih foto pengganti di bawah. (tombol: Batal) |
| Tombol toolbar teks (Fase Studio bagian 2) | Tambah teks (keterangan dan label aksesibilitas) |
| Teks contoh saat teks baru ditambahkan | Teks Anda |
| Panel teks (Fase Studio bagian 2) | Judul: Teks. Label: Isi teks · Font · Warna · Garis tepi. Penghitung isi: {n}/100. Tombol warna bebas: Warna lain. Gaya (keterangan dan label aksesibilitas): Tebal · Miring · Rata kiri · Rata tengah · Rata kanan. Ketebalan garis tepi: Tipis · Sedang · Tebal. Label aksesibilitas kotak palet: Warna {nama warna}. Lengkung (Langkah 29): label Lengkung, nilai {n} di sebelah label; keterangan saat teks lebih dari satu baris: Lengkung hanya untuk teks satu baris. |

## 8. Alur Pengembangan (Fase 1-3, Fase UI, Fase Studio, Fase 3D, Fase Studio bagian 2, Fase Produk Asli, dan Fase UI bagian 2)

Pengerjaan berjalan dalam tiga fase berurutan; setiap fase menghasilkan sesuatu yang bisa didemokan. Setelah langkah 12, MVP siap dipakai berjualan. Fase UI (Langkah 13-17) mengganti tampilan tanpa mengubah logika MVP.

**Fase 1: Fondasi dan katalog statis**

1. **Inisialisasi.** Buat proyek Next.js (TypeScript, Tailwind), lalu pasang `fabric`, `three`, `@react-three/fiber`, `@react-three/drei`, `@supabase/supabase-js`.
2. **Data produk.** Buat `src/constants/products.ts` dengan rasio kanvas dari bagian 4.
3. **Katalog.** Halaman `page.tsx` menampilkan kartu produk (foto, nama, harga; foto katalog bernama public/images/{id}.jpg, yaitu tumbler-sakura.jpg dan mug-keramik.jpg) dengan tombol menuju `/editor/[id]`.

**Fase 2: Editor kanvas ganda**

4. **Layout responsif.** Layar lebar: kanvas 2D di kiri, 3D di kanan, galeri di bawah. Layar HP: tab "Desain" dan "Preview 3D" agar tidak sempit.
5. **Galeri foto.** `ImageGallery.tsx` menerima maksimal 5 foto, format `.png/.jpg/.jpeg/.webp`, maksimal 3 MB per file, memakai `URL.createObjectURL`. Tampilkan pesan jelas jika file ditolak, dan catatan privasi (bagian 7) di dekat tombol unggah.
6. **Kanvas 2D.** `Canvas2D.tsx` memuat Fabric.js hanya di browser (`dynamic` dengan `ssr: false`). Ukuran kanvas mengikuti produk, ditampilkan dengan skala kecil lewat zoom atau CSS. Sediakan hapus objek, bawa ke depan atau belakang, dan undo untuk 20 perubahan terakhir (tambah, geser, ubah ukuran, putar, urutkan, hapus). Di layar sentuh, foto terpilih juga bisa diubah ukurannya (cubit), diputar, dan digeser dengan dua jari; satu gerakan dua jari dihitung satu perubahan undo. Tampilkan peringatan sebelum menutup halaman (beforeunload) jika sudah ada foto di kanvas.
7. **Geometri 3D.** `Viewer3D.tsx` membangun badan, area cetak, dan gagang sesuai bagian 4, ditambah pencahayaan, `Environment` dari drei, dan `OrbitControls`.
8. **Sinkronisasi tekstur.** Jadikan elemen kanvas Fabric sebagai `CanvasTexture` pada area cetak, atur `colorSpace` ke sRGB, dan set `needsUpdate = true` setiap kali kanvas selesai dirender. Batasi frekuensi pembaruan (throttle) agar HP tidak tersendat.

**Fase 3: Penyimpanan awan dan WhatsApp**

9. **Siapkan Supabase.** Buat proyek dan bucket `custom-orders`, atur batas tipe dan ukuran file, lalu siapkan variabel lingkungan.
10. **Form pesanan, ekspor, dan upload.** Buat `OrderForm.tsx` sesuai aturan form di bagian 9. Tombol "Kirim ke WA" nonaktif sampai form valid dan ada minimal satu foto di kanvas. Saat tombol ditekan: kunci layar dengan loading, ekspor kanvas Fabric dalam resolusi penuh (`toDataURL` dengan `multiplier`), lalu ambil screenshot 3D dari empat sudut tetap (Depan, Kanan, Belakang, Kiri) yang disusun dalam satu PNG grid 2x2 berlabel dengan strip bawah "Sanaci Project · {nama produk}"; warna mengikuti `DESIGN.md` bagian 1 (aktifkan `gl={{ preserveDrawingBuffer: true }}` pada `<Canvas>` R3F agar tidak hitam). Minta dua signed upload URL ke `/api/upload-url`, unggah kedua file langsung ke Storage dengan `uploadToSignedUrl`, dan pakai URL publik dari respons untuk pesan WhatsApp.
11. **Tautan WhatsApp.** `whatsappGenerator.ts` menyusun pesan (format di bagian 9), meng-encode dengan `encodeURIComponent`, lalu membuka `wa.me/<nomor>?text=...`.
12. **Pembersihan, pengujian, dan deploy.** Buat `/api/cleanup` dan jadwalnya di `vercel.json`, uji di HP asli, lalu deploy ke Vercel.

**Fase UI: tampilan baru Sanaci Project (v6.3)**

Dikerjakan di branch `feat/ui-baru`, satu langkah satu commit. Acuan: `design/DESIGN.md` dan gambar di `design/`. Logika (validasi, ekspor, upload, pesan WhatsApp, 3D) tidak boleh berubah.

13. **Token, font, dan logo.** Ganti nilai token lama dan tambah token baru di `globals.css` (`DESIGN.md` bagian 1); tambah Poppins 700 dan Inter 600; sesuaikan warna di `theme.ts`; pastikan `public/images/logo-sanaci.jpg` ada.
14. **Header dan footer.** Buat `SiteHeader` dan `SiteFooter` untuk katalog dan `StudioHeader` untuk studio (`DESIGN.md` bagian 4 dan 5.1); lepas navbar `[NAMA TOKO]` dari `layout.tsx`, ganti judul tab menjadi "Sanaci Project", dan rapikan halaman "Produk tidak ditemukan.".
15. **Katalog.** Hero dengan tiga langkah, grid produk, dan kartu produk baru (`DESIGN.md` bagian 4).
16. **Tata letak studio.** Kolom 60:40, kartu Foto Anda di bawah kanvas, Preview 3D persegi yang menempel, chip langkah, toolbar dengan urutan dan label baru, tombol Hapus di bawah thumbnail, tampilan kanvas kosong (`DESIGN.md` bagian 5). Sementara, form pesanan dan tombol "Kirim ke WA" ditaruh di bawah kartu Foto Anda tanpa menempel (`DESIGN.md` bagian 5.2a).
17. **Drawer form pesanan.** Buat `OrderDrawer` (drawer kanan di desktop, bottom sheet di HP), pindahkan `OrderForm` dan `WhatsAppButton` ke dalamnya, buat kartu harga (desktop) dan bar bawah (HP) dengan tombol "Pesan sekarang", stepper jumlah, dan fungsi `exportThumbnail()` untuk ringkasan desain (`DESIGN.md` bagian 6). Uji ulang alur lengkap di URL preview Vercel dari branch, lalu merge ke `main`.

**Fase Studio bagian 1: pelengkap editor**

Dikerjakan di branch `feat/studio`, satu langkah satu commit. Acuan tampilan: `design/DESIGN.md` bagian 5.4-5.7. Fitur ini menambah alat di kanvas 2D; validasi, ekspor, upload, pesan WhatsApp, dan geometri 3D tidak berubah. Setiap aksi baru tercatat di undo (batas 20 perubahan tetap). Foto tidak pernah diskalakan tidak seragam (tidak melar). Tidak ada paket baru. Teks dan font dikerjakan di Fase Studio bagian 2 (Langkah 25-28), setelah Fase 3D bagian 1 (Langkah 22-24).

18. **Toolbar ikon.** Ganti tombol teks toolbar dengan tombol ikon (SVG buatan sendiri) yang punya keterangan saat hover dan fokus di desktop, serta `aria-label`. Tambah "Duplikat" (salin objek terpilih, sedikit bergeser) dan "Cermin" (balik kiri-kanan).
19. **Isi, pas, dan posisi.** "Isi area cetak" membuat foto terpilih menutupi seluruh area cetak; "Pas di area cetak" membuat foto terpilih masuk utuh. Keduanya meletakkan foto di tengah dan mengembalikan putaran ke 0 derajat. "Posisi" membuka menu berisi enam perataan terhadap area cetak.
20. **Ganti foto.** Tombol "Ganti foto" membuat galeri masuk mode pilih pengganti; mengetuk thumbnail mengganti foto terpilih tanpa mengubah titik tengah, putaran, cermin, dan urutan lapisan. Mode berakhir setelah foto diganti, lewat "Batal", tombol "Ganti foto" lagi, Esc, atau saat seleksi hilang.
21. **Garis bantu tengah.** Saat objek digeser dan titik tengahnya dekat garis tengah area cetak (vertikal atau horizontal), objek menempel ke garis itu dan garis bantu tampil; garis hilang saat objek dilepas. Garis bantu tidak pernah ikut ke tekstur 3D, gambar preview, atau file cetak.

Ditunda (bukan bagian Fase Studio bagian 1): hapus warna putih, atur warna foto, potong (crop), bentuk foto, transparansi, warna latar desain, dan peringatan resolusi (menunggu ukuran asli produk).

**Fase 3D bagian 1: model gelas mirip foto katalog**

Dikerjakan di branch `feat/model-3d`, satu langkah satu commit, sebelum teks + font (Fase Studio bagian 2). Acuan bentuk: foto katalog `public/images/mug-keramik.jpg` dan `public/images/tumbler-sakura.jpg`; aturan geometri di bagian 4. Kedua produk adalah produk demo: ukurannya diambil dari proporsi foto, dan semua ukuran bentuk disimpan di data produk (`products.ts`) agar produk asli nanti cukup ditambah datanya (branch tersendiri). Rumus rasio kanvas tidak berubah; kanvas berubah hanya karena radius dan tinggi demo berubah. Validasi, upload, pesan WhatsApp, dan alat editor tidak berubah. Tidak ada paket baru (`ContactShadows` dan `LatheGeometry` sudah tersedia di drei dan three). Kanvas 300 DPI tetap menunggu ukuran asli produk.

22. **Meja dan bayangan.** Gelas tampak berdiri natural di atas meja krem pasir polos seperti studio foto produk (keputusan pengguna setelah versi pertama tanpa meja terasa kurang). Tepi meja memudar ke latar wadah. Bayangan jatuh dari lampu utama ditambah bayangan kontak `ContactShadows` di titik sentuh, yang dihitung sekali karena gelas tidak bergerak. Lampu utama ikut putaran kiri-kanan kamera (efek meja putar, keputusan pengguna): saat diputar terasa gelas yang berputar di bawah lampu studio, bayangan di layar selalu ke kanan-belakang seperti foto katalog, dan keempat sudut gambar preview konsisten. Intensitas lampu tidak diubah. Tanpa `scene.background`. Kamera dibatasi agar tidak turun ke bawah meja. Meja dan bayangan ikut tampil di gambar preview 4 sudut.
23. **Mug seperti foto.** Radius dan tinggi demo baru (bagian 4), bentuk dari profil putar: atas terbuka dengan dinding dalam putih, bibir dan tepi bawah membulat, gagang huruf C tebal di tengah celah area cetak, bahan matte.
24. **Tumbler seperti foto.** Radius dan tinggi demo baru (bagian 4), badan ramping, cincin hitam tipis, tutup putih dengan lingkaran gelap di atasnya, bahan matte. Area cetak hanya badan (tidak termasuk tutup dan cincin).

**Fase Studio bagian 2: teks dan font**

Dikerjakan di branch `feat/teks`, satu langkah satu commit. Acuan tampilan: `design/DESIGN.md` bagian 2, 5.4, dan 5.8. Teks adalah objek Fabric `IText` (lebar mengikuti baris terpanjang, tidak membungkus otomatis, dan bisa diketik langsung di kanvas) di kanvas yang sama dengan foto, jadi ikut ke tekstur 3D, gambar preview 4 sudut, file cetak, sambungan tepi tumbler, garis bantu tengah, dan undo (batas 20 perubahan tetap). Teks tidak pernah diskalakan tidak seragam (tidak melar). Validasi foto, upload, format pesan WhatsApp, dan geometri 3D tidak berubah. Font kanvas disimpan lokal (`next/font/local` di `src/app/fonts/`, beserta file lisensi OFL), tanpa paket baru dan tanpa memuat dari Google Fonts saat aplikasi berjalan. Keputusan pengguna (2026-12-03): fitur teks lengkap (font, warna, gaya, garis tepi), 10 font (ditambah Fredoka dan Caveat atas usulan agen, disetujui pengguna, jadi 12 font), palet tetap ditambah warna bebas, dan pesanan cukup berisi minimal 1 foto atau teks.

25. **Tambah dan ubah teks.** Tombol "Tambah teks" menaruh teks contoh "Teks Anda" di tengah area cetak, dalam font bawaan (Poppins) dan warna gelap, lalu langsung memilihnya. Isi teks diketik langsung di kanvas (klik dua kali di laptop, ketuk teks yang sudah terpilih di HP; selesai dengan Esc atau klik/ketuk di luar teks) atau lewat kolom di panel Teks sebagai cadangan (keputusan pengguna 2026-12-03). Keduanya selalu sinkron, boleh beberapa baris, maksimal 100 karakter. Satu sesi mengetik (sampai mode ketik diakhiri atau kolom ditinggalkan) dihitung satu langkah undo; menekan tombol toolbar saat mengetik menyimpan ketikan dulu. Isi kosong tidak disimpan: jika pengetikan diakhiri dalam keadaan kosong, isi kembali ke sebelumnya. Kursor dan blok seleksi saat mengetik tidak ikut ke 3D, gambar preview, dan file cetak. Ukuran teks diubah lewat pegangan sudut. Alat lama yang berlaku untuk teks: urutan, Duplikat, Hapus, Pas di area cetak, Posisi, dan gerakan dua jari. Cermin, Isi area cetak, dan Ganti foto nonaktif saat teks terpilih. Syarat memesan menjadi minimal 1 foto atau teks di kanvas (bagian 7 dan 9).
26. **Pilihan font.** Dua belas font: Poppins, Montserrat, Oswald, Bebas Neue, Playfair Display, Fredoka, Lobster, Pacifico, Caveat, Dancing Script, Great Vibes, Sacramento. Nama tiap font di daftar ditampilkan dalam font itu sendiri. Kanvas menunggu font selesai dimuat (`document.fonts.load`) sebelum menggambar teks, supaya kanvas, 3D, gambar preview, dan file cetak tidak memakai font cadangan.
27. **Warna dan gaya teks.** Palet 10 warna tetap (nilainya di `src/constants/theme.ts`) ditambah pemilih warna bawaan browser (`<input type="color">`, tombol "Warna lain"). Gaya: Tebal, Miring, Rata kiri, Rata tengah, Rata kanan. Tebal dan Miring nonaktif untuk font yang tidak punya file gaya itu, supaya browser tidak membuat tebal atau miring palsu.
28. **Garis tepi huruf.** Garis tepi bisa dinyalakan dan dimatikan, warnanya dipilih dengan cara yang sama seperti warna teks (palet dan "Warna lain"), dengan tiga ketebalan (Tipis, Sedang, Tebal) yang ikut membesar dan mengecil bersama teks. Garis digambar di belakang isi huruf (`paintFirst: 'stroke'`) agar huruf tidak menipis.
29. **Teks melengkung.** Slider "Lengkung" dari -100 sampai 100 (0 = lurus): nilai positif melengkung ke atas (∩), negatif ke bawah (∪), dan 100 = setengah lingkaran. Huruf ditaruh di sepanjang busur lingkaran (`path` Fabric) yang panjangnya sama dengan panjang teks; nilai lengkung disimpan sebagai sifat `curve` objek teks sehingga ikut ke undo dan Duplikat. Satu kali geser slider = satu langkah undo. Lengkung hanya untuk teks satu baris: jika teks punya lebih dari satu baris, slider nonaktif dengan keterangan "Lengkung hanya untuk teks satu baris.", dan selama teks melengkung Enter tidak membuat baris baru. Teks melengkung diubah isinya lewat kolom panel Teks (mengetik langsung di kanvas hanya untuk teks lurus). Titik tengah tetap saat lengkung, isi, font, gaya, atau garis tepi diubah (busur dihitung ulang). Keputusan pengguna (2026-12-03): ditambahkan di branch `feat/teks` sebelum merge; kontrol slider; nonaktif untuk teks beberapa baris.
30. **Tombol pintas di kanvas kosong.** Selama kanvas kosong (tanpa foto maupun teks), di tengah kanvas tampil "Kanvas masih kosong" dan dua tombol: "Tambah foto" membuka pemilih file galeri yang sama dengan tombol "+ Unggah foto" (validasi 5 foto, 3 MB, dan format tidak berubah; foto yang lolos langsung masuk kanvas; galeri penuh menampilkan pesan galeri penuh di kartu Foto Anda), dan "Tambah teks" sama dengan tombol toolbar "Tambah teks". Tombol hilang begitu ada objek di kanvas dan muncul lagi jika kanvas kosong kembali (misalnya setelah Undo atau Hapus). Area di luar tombol tetap tembus ke kanvas. Keputusan pengguna (2026-12-03): tombol hanya saat kanvas kosong (bukan selalu di pojok); dikerjakan di branch `feat/teks` sebelum merge.

**Fase Produk Asli: lima produk UMKM**

Dikerjakan di branch `feat/produk-asli`, satu langkah satu commit, setelah Fase Studio bagian 2 di-merge. Sumber data: `bahan-produk/` pengguna (5 foto dan `keterangan-produk.md`; tidak di-commit). Ukuran, harga, sudut cetak, dan kanvas ada di tabel produk asli bagian 4. Keputusan pengguna (2026-12-03): produk demo diganti dan dihapus; mug dan tumbler dicetak 360 derajat; deskripsi produk cukup satu baris ringkas di kartu katalog; harga diperkirakan agen. Validasi foto, upload, format pesan WhatsApp, dan alat editor tidak berubah. Rumus kanvas tidak berubah; kanvas berubah karena ukuran asli. Tidak ada paket baru.

31. **Data dan katalog produk asli.** `products.ts` berisi lima produk asli dengan ukuran cm dan DPI (aturan bagian 4); `canvasWidth` dihitung dari ukuran, `canvasHeight` tetap lewat `calcCanvasHeight`. Produk demo dan foto katalognya dihapus. Foto dari `bahan-produk/` disalin ke `public/images/{id}.jpg`; kartu katalog tetap persegi (`aspect-square`) dan foto ditampilkan utuh (`object-contain`), jadi foto tumbler yang potret 3:4 tampil lengkap dengan latar kartu di kiri-kanan, sedangkan foto mug yang persegi tetap penuh (keputusan pengguna 2026-12-03, menggantikan rencana foto persegi dari pengguna). Kartu katalog menampilkan nama, ringkasan (bagian 7), dan harga. Mug memakai 360 derajat dengan sambungan di gagang. Selama Langkah 32-35 belum selesai, bentuk 3D tiap produk memakai bentuk terdekat yang sudah ada (mug gagang D, tumbler badan lurus + tutup) dengan ukuran asli; kamera Preview 3D dan gambar preview 4 sudut menyesuaikan tinggi produk agar gelas tetap utuh terlihat (tumbler stainless setinggi ±26 cm).
32. **Mug Impor dan Boger.** Badan silinder lurus. Impor: gagang huruf C bulat seperti foto. Boger: gagang setengah hati yang meruncing ke bawah (varian gagang baru di `shape`). Kemiripan dengan foto katalog masing-masing.
33. **Mug Jengki.** Kaki sedikit melebar di dasar (di luar area cetak) dan gagang kotak membulat (huruf D tebal), seperti foto katalog.
34. **Tumbler aluminium.** Botol putih dengan bahu membulat dan leher sempit di atas area cetak, tutup ulir hitam dengan lidah berlubang, seperti foto katalog (karabiner tidak dibuat, keputusan pengguna).
35. **Tumbler stainless.** Botol putih dengan bahu bulat, leher baja, tutup baja dengan lapisan bambu di atasnya, dan pegangan baja melengkung, seperti foto katalog.

Bentuk 3D Langkah 32-35 tetap dibangun dari data produk (`shape`) dan profil putar, seperti Fase 3D bagian 1; area cetak hanya badan lurus. Detail bentuk (jenis gagang, kaki, bahu, leher, tutup) ditambah ke tipe `shape` per langkah.

**Fase UI bagian 2: header dan hero**

Dikerjakan di branch `feat/header-hero` setelah Fase Produk Asli di-merge (PR #7). Ide pengguna (2026-12-03): nama toko di header memakai font script yang sama dengan hero, judul hero diganti, dan header katalog diberi tombol ke WhatsApp admin. Keputusan pengguna: sapaan tetap "Anda" (bukan "impianmu"); font script di header katalog dan header studio desktop, ditulis "Sanaci Project"; tombol WA desktop = kalimat + tombol "Chat admin", HP = tombol ikon. Tidak ada paket baru; ikon WhatsApp berupa SVG inline sederhana (bukan logo resmi, tanpa library ikon). Alur pesanan dan pesan WhatsApp pesanan (bagian 9) tidak berubah.

36. **Header script, hero baru, dan tombol WhatsApp admin.** Nama toko di header katalog dan header studio desktop menjadi "Sanaci Project" dengan `font-script` putih (judul hero tetap emas). Judul hero menjadi "Custom gelas impian Anda bareng" (Poppins) lalu "Sanaci Project" (`font-script`, ukuran sama dengan "Anda sendiri" sebelumnya). Header katalog: di desktop kalimat "Pesanan dikonfirmasi admin lewat WhatsApp" lalu tombol "Chat admin"; di HP tombol ikon 44 px. Tombol membuka `wa.me` admin (`getAdminNumber` dan `buildWhatsAppUrl` dari `whatsappGenerator.ts`) dengan pesan awal bagian 7, di tab baru; jika nomor admin belum diatur, tombol tidak tampil.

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
| 13 | Semua token di `DESIGN.md` bagian 1 ada di `@theme` dengan nilai persis; tidak ada lagi warna pink lama (`#D6336C`, `#B02A5B`, `#FFF8FA`, `#F3D5DE`) di kode; hex hanya di `globals.css` dan `theme.ts`; garis seleksi Fabric hijau; latar file cetak tetap putih; font Poppins 700 dan Inter 600 termuat; `tsc`, lint, dan build lolos |
| 14 | Header katalog dan header studio sesuai `DESIGN.md` di 1280 px dan 360 px; logo dan nama toko menuju `/`; footer hanya di katalog; tombol kembali studio menuju `/` dan minimal 44 px; tidak ada header ganda; judul tab "Sanaci Project"; halaman "Produk tidak ditemukan." memakai header/footer katalog dan tombol "Kembali ke katalog" |
| 15 | Hero, tiga langkah, dan grid produk sesuai gambar `katalog-desktop.png` dan `katalog-hp.png`; harga memakai `formatRupiah`; tombol "Desain Sekarang" tetap menuju `/editor/[id]`; "Lihat produk" menggulir ke daftar produk; `id` tidak dikenal tetap "Produk tidak ditemukan." |
| 16 | Studio sesuai `studio-desktop.png` dan `studio-hp.png` di 1280 px dan 360 px (kecuali kartu harga dan bar bawah, yang dibuat di Langkah 17); kartu Foto Anda di bawah kanvas; tombol Hapus di bawah tiap thumbnail; form dan "Kirim ke WA" sementara di bawah kartu Foto Anda dan tetap berfungsi; Preview 3D persegi dan menempel saat digulir di desktop (sejak perbaikan Fase UI: kolom desktop sama tinggi, Preview 3D mengisi sisa tinggi dan tidak menempel; lihat `DESIGN.md` 5.2); tampilan kanvas kosong muncul dan hilang dengan benar; tab Desain/Preview 3D di HP tetap tidak meng-unmount kanvas dan 3D; semua fungsi Langkah 5-8 tetap berjalan |
| 17 | "Pesan sekarang" membuka drawer (desktop) dan bottom sheet (HP) dan nonaktif saat kanvas kosong; drawer tertutup lewat ×, lapisan gelap, Esc, dan "Ubah desain", tetapi tidak saat proses kirim; isian tetap ada setelah ditutup dan dibuka lagi; stepper jumlah membatasi 1-100; fokus masuk dan kembali dengan benar; di HP tombol "Kirim ke WA" tetap terlihat saat keyboard muncul; alur Kirim ke WA (validasi, upload dua file, pesan WhatsApp, "Coba lagi") tetap sesuai DoD Langkah 10-11; diuji di URL preview Vercel di HP asli |
| 18 | Semua tombol toolbar berupa ikon dengan urutan `DESIGN.md` 5.4; di desktop keterangan muncul saat hover dan saat fokus keyboard; setiap tombol punya `aria-label` sesuai PRD bagian 7 dan target sentuh minimal 44 px; di 360 px toolbar dua baris berisi 5 kolom dan tidak keluar dari kartu; Duplikat dan Cermin bekerja pada foto terpilih, masing-masing satu langkah undo, dan hasilnya terlihat di 3D; tombol yang butuh seleksi nonaktif tanpa seleksi; fungsi lama (undo, urutan, hapus, dua jari) tetap berjalan |
| 19 | "Isi area cetak" membuat foto menutupi seluruh area cetak tanpa celah dan "Pas di area cetak" membuat foto utuh di dalamnya, keduanya di tengah, putaran 0 derajat, tanpa melar; menu Posisi berisi enam perataan yang menempelkan tepi atau tengah foto (setelah diputar) ke tepi atau tengah area cetak; menu tertutup lewat tombol Posisi, klik di luar, dan Esc; setiap aksi satu langkah undo |
| 20 | Foto terpilih diganti foto lain dari galeri dengan titik tengah, putaran, cermin, dan urutan lapisan tetap, serta sisi terpanjang tampil sama; tanpa melar; satu langkah undo; selama mode, mengetuk thumbnail tidak menambah foto baru; petunjuk dan "Batal" tampil di kartu Foto Anda; mode berakhir lewat kelima cara di Langkah 20; batas 5 foto galeri tidak berubah |
| 21 | Saat digeser, objek menempel ke garis tengah vertikal dan horizontal area cetak dalam jarak tempel `DESIGN.md` 5.7, dan garis bantu tampil hanya saat menempel; garis hilang saat dilepas; garis bantu tidak ada di 3D, `preview-mockup.png`, dan `cetakan-produksi.png`; geser biasa, dua jari, dan undo tetap berjalan; diuji di URL preview Vercel di laptop dan HP asli |
| 22 | Kedua gelas tampak berdiri natural di atas meja krem pasir, tidak melayang; gelas putih jelas kontras dengan meja; tepi meja memudar ke latar tanpa garis kaku; ada bayangan jatuh dari lampu dan bayangan kontak di titik sentuh; saat diputar bayangan di layar tetap ke kanan-belakang (lampu ikut kamera), termasuk di keempat sudut gambar preview; gelas tetap putih; tidak ada `scene.background`; kamera tidak bisa turun ke bawah meja; tidak ada kedip atau garis-garis di meja saat diputar; meja dan bayangan tampil di `preview-mockup.png` dan latar kotak di sekitarnya tetap `line-strong`; scene tetap `frameloop="demand"` (tidak menggambar terus-menerus); putaran 3D tetap lancar di HP asli; `tsc`, lint, build lolos |
| 23 | Mug memakai radius dan tinggi demo baru dan `canvasHeight` sesuai rumus bagian 4; bagian atas terbuka, dinding dalam putih terlihat dari atas, bibir dan tepi bawah membulat; gagang huruf C menempel ke dinding tanpa celah, di tengah celah area cetak; bahan matte; `foto-kotak.png` tetap persegi di 3D; label posisi kanvas tetap benar; `preview-mockup.png` dan `cetakan-produksi.png` benar; semua ukuran bentuk ada di data produk; tumbler tidak berubah; kemiripan dengan `mug-keramik.jpg` dicek pengguna |
| 24 | Tumbler memakai radius dan tinggi demo baru dan `canvasHeight` sesuai rumus bagian 4; ada cincin hitam tipis dan tutup putih dengan lingkaran gelap di atasnya; area cetak hanya badan; bahan matte; `foto-kotak.png` tetap persegi di 3D; sambungan tepi 360 derajat dan label posisi tetap benar; `preview-mockup.png` (tutup terlihat utuh) dan `cetakan-produksi.png` benar; semua ukuran bentuk ada di data produk; mug tidak berubah; kemiripan dengan `tumbler-sakura.jpg` dicek pengguna |
| 25 | "Tambah teks" menaruh "Teks Anda" di tengah area cetak dan langsung memilihnya; isi bisa diketik langsung di kanvas (klik dua kali / ketuk teks terpilih) dan lewat kolom panel Teks, keduanya sinkron (beberapa baris, maksimal 100 karakter, tidak bisa kosong); satu sesi mengetik satu langkah undo, juga saat tombol toolbar ditekan di tengah mengetik; kursor dan blok seleksi tidak ikut ke 3D dan kedua file; halaman tidak membesar sendiri di iPhone saat mengetik; teks tidak melar; teks tampil tajam di 3D, `preview-mockup.png`, dan `cetakan-produksi.png`; sambungan tepi tumbler dan garis bantu tengah berlaku untuk teks; urutan, Duplikat, Hapus, Pas di area cetak, Posisi, dan dua jari bekerja pada teks; Cermin, Isi area cetak, dan Ganti foto nonaktif saat teks terpilih; "Pesan sekarang" dan "Kirim ke WA" aktif dengan teks saja; ringkasan desain dan alasan tombol nonaktif memakai teks baru bagian 7; panel Teks sesuai `DESIGN.md` 5.8 di 1280 px dan 360 px; fungsi foto lama tetap berjalan; `tsc`, lint, build lolos |
| 26 | Kedua belas font tersimpan lokal beserta lisensi OFL; daftar font menampilkan nama dalam font masing-masing; mengganti font satu langkah undo dan undo memulihkan font; font benar di kanvas, 3D, `preview-mockup.png`, dan `cetakan-produksi.png`, termasuk saat sebuah font dipilih pertama kali (tidak ada font cadangan); tidak ada permintaan ke Google Fonts saat aplikasi berjalan |
| 27 | Kotak palet dan "Warna lain" mengubah warna teks, masing-masing satu langkah undo (menyeret pemilih warna dihitung satu langkah); Tebal, Miring, dan ketiga perataan bekerja; Tebal dan Miring nonaktif untuk font tanpa gaya itu; perataan terlihat pada teks beberapa baris; semua gaya ikut ke 3D dan kedua file; kode hex palet hanya di `theme.ts` |
| 28 | Garis tepi bisa dinyalakan dan dimatikan, warna dan ketiga ketebalan bisa diganti, masing-masing satu langkah undo; garis di belakang isi huruf; ketebalan tetap proporsional saat teks diperbesar atau diperkecil; garis tepi ikut ke 3D dan kedua file; seluruh fitur teks diuji di URL preview Vercel di laptop dan HP asli |
| 29 | Slider "Lengkung" -100 sampai 100 melengkungkan teks satu baris ke atas (nilai positif) dan ke bawah (negatif), 0 kembali lurus; huruf tegak mengikuti busur, tidak terbalik, berurutan dari kiri ke kanan; satu geser slider satu langkah undo, dan undo memulihkan lengkung; Duplikat menyalin lengkung; titik tengah tetap saat lengkung, isi, font, gaya, atau garis tepi diubah; slider nonaktif dengan keterangan untuk teks lebih dari satu baris, dan Enter tidak membuat baris baru selama teks melengkung; isi teks melengkung bisa diubah lewat panel; garis tepi, warna, font, Tebal/Miring berlaku pada teks melengkung; tampil di 3D, `preview-mockup.png`, dan `cetakan-produksi.png`; sambungan tepi tumbler tetap berlaku; panel sesuai `DESIGN.md` 5.8 di 1280 px dan 360 px; diuji di URL preview Vercel di laptop dan HP asli |
| 30 | Saat kanvas kosong tampil "Kanvas masih kosong" dan tombol "Tambah foto" serta "Tambah teks" (desktop dan HP); "Tambah foto" membuka pemilih file galeri dengan validasi yang sama dan foto langsung masuk kanvas; galeri penuh memunculkan pesan galeri penuh; "Tambah teks" menambah teks seperti tombol toolbar; tombol hilang begitu ada objek dan muncul lagi saat kanvas kosong kembali; area di luar tombol tidak menghalangi kanvas; tombol muat di kanvas mug dan tumbler di 360 px dan 1280 px dengan target sentuh minimal 44 px; `tsc`, lint, build lolos; diuji di URL preview Vercel di laptop dan HP asli |
| 31 | Katalog hanya berisi lima produk asli dengan nama, ringkasan, harga (format `formatRupiah`), dan foto `public/images/{id}.jpg` yang tampil utuh (tutup, dasar, dan gagang tidak terpotong); produk demo dan fotonya tidak ada lagi dan `/editor/tumbler-sakura` menampilkan "Produk tidak ditemukan."; `canvasWidth` dan `canvasHeight` kelima produk sesuai tabel bagian 4 (dihitung, bukan ditulis tangan); `foto-kotak.png` tetap persegi di 3D untuk kelima produk; mug memakai sambungan tepi di gagang dan label posisi benar; gelas utuh terlihat di Preview 3D dan keempat sudut `preview-mockup.png`; `cetakan-produksi.png` berukuran kanvas penuh dan di bawah 5 MB (turun otomatis jika perlu); pesan WhatsApp memuat nama dan harga produk asli; `tsc`, lint, build lolos |
| 32 | Mug Impor bergagang C dan Mug Boger bergagang setengah hati yang meruncing, keduanya menempel ke dinding tanpa celah dan berada di sambungan area cetak; badan, bibir, dan bagian dalam tetap seperti Langkah 23; `foto-kotak.png` tetap persegi; kemiripan dengan `mug-impor.jpg` dan `mug-boger.jpg` dicek pengguna |
| 33 | Mug Jengki punya kaki melebar di bawah area cetak dan gagang kotak membulat yang menempel tanpa celah; area cetak tidak termasuk kaki; meja dan bayangan tetap benar; kemiripan dengan `mug-jengki.jpg` dicek pengguna |
| 34 | Tumbler aluminium punya bahu dan leher di atas area cetak dan tutup hitam berlidah berlubang (tanpa karabiner, keputusan pengguna); area cetak hanya badan lurus; sambungan tepi 360 derajat tetap benar; tutup terlihat utuh di `preview-mockup.png`; kemiripan dengan `tumbler-aluminium.jpg` dicek pengguna |
| 35 | Tumbler stainless punya bahu bulat, leher baja, tutup baja + bambu, dan pegangan baja; area cetak hanya badan lurus; bagian baja tampak mengilap dan bambu bertekstur warna kayu polos (tanpa gambar tekstur baru); gelas dan pegangan terlihat utuh di `preview-mockup.png`; kemiripan dengan `tumbler-stainless.jpg` dicek pengguna; seluruh Fase Produk Asli diuji di URL preview Vercel di laptop dan HP asli |
| 36 | Header katalog dan header studio desktop menampilkan "Sanaci Project" dengan `font-script`, tinggi header tetap 72 / 64 px; judul hero "Custom gelas impian Anda bareng Sanaci Project" dengan "Sanaci Project" `font-script`, rapi di 1280 px dan 360 px; tombol "Chat admin" (desktop) dan tombol ikon (HP) di header katalog membuka WhatsApp admin dengan pesan awal di tab baru, target sentuh minimal 44 px, punya label aksesibilitas; tombol tidak tampil jika nomor admin kosong; tidak ada warna hex di komponen; `tsc`, lint, build lolos; diuji di URL preview Vercel di laptop dan HP asli |

## 9. Alur Pengguna End-to-End

Pelanggan tidak perlu mendaftar; seluruh alur berjalan dari katalog sampai WhatsApp dalam satu sesi.

1. Pelanggan membuka beranda dan memilih salah satu varian gelas, lalu menekan "Desain Sekarang".
2. Next.js membuka halaman editor dinamis, misalnya `/editor/tumbler-sakura`. Ukuran kanvas dan bentuk 3D diatur otomatis dari konfigurasi produk.
3. Pelanggan menekan "+ Unggah foto" dan memilih 1 sampai 5 foto. Sistem memeriksa ukuran dan format di perangkat. Foto yang lolos tampil sebagai thumbnail; belum ada yang dikirim ke server.
4. Pelanggan mengetuk thumbnail, foto masuk ke tengah kanvas 2D, lalu digeser, diperbesar, diputar, atau diurutkan. Sejak Fase Studio bagian 2, pelanggan juga bisa menambah teks lewat "Tambah teks".
5. Setiap perubahan di kanvas langsung terlihat pada gelas 3D, yang bisa diputar 360 derajat.
6. Pelanggan menekan "Pesan sekarang". Form pemesanan terbuka di drawer (desktop) atau bottom sheet (HP), lalu pelanggan mengisi nama, jumlah, dan catatan (opsional).
7. Pelanggan menekan "Kirim ke WA" di dalam drawer. Layar dikunci dengan pesan "Sedang memproses desain Anda...".
8. Sistem mengekspor dua gambar, mengunggahnya lewat `signed upload URL`, dan menerima dua URL publik.
9. Browser membuka WhatsApp admin dengan pesan otomatis.

**Aturan form pesanan**

| Field | Aturan | Pesan galat |
| --- | --- | --- |
| Nama | Wajib, 2-50 karakter; spasi di awal dan akhir dibuang | Nama wajib diisi (2-50 karakter). |
| Jumlah | Bilangan bulat 1-100, default 1 | Jumlah harus antara 1 dan 100. |
| Catatan | Opsional, maksimal 300 karakter | Catatan maksimal 300 karakter. |
| Desain | Minimal satu foto atau teks di kanvas | Tambahkan minimal satu foto atau teks ke desain. |

Pesan galat tampil di bawah field setelah field disentuh. Tombol "Kirim ke WA" nonaktif selama form tidak valid atau kanvas kosong, dengan keterangan singkat alasannya di bawah tombol. Sejak v6.3, tombol "Pesan sekarang" (pembuka drawer) juga nonaktif selama kanvas kosong. Isian form tidak hilang saat drawer ditutup. Validasi cukup di browser karena data form tidak dikirim ke server, hanya ke WhatsApp.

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

- **Link 1, preview mockup 3D** (`preview-mockup.png`): grid 2x2 berisi gelas dari empat sudut berlabel, bertema Sanaci, dengan strip bawah berisi nama produk; dibuka penuh di browser sebagai acuan posisi pada gelas jadi.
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
| Harga produk | Demo: 85.000 dan 45.000. Sejak Langkah 31: harga perkiraan di tabel produk asli bagian 4 | Harga perkiraan agen; konfirmasi pemilik usaha sebelum berjualan |
| Posisi kamera 3D | `[0, 1, 6]` dengan fov 45 | Atur sampai gelas terlihat utuh |
| Gagang mug | Sampai Langkah 22: `torusGeometry` `[0.5, 0.12, 16, 32, Math.PI]`. Sejak Langkah 23: `TubeGeometry` sepanjang setengah superelips (huruf D) dari `shape.handle` | Nilai awal; atur posisi dan rotasi sampai menempel di celah, lalu periksa dengan mata. Sejak Langkah 23: gagang huruf C dari `shape.handle` di data produk (bagian 4) |
| Bentuk gelas demo | Nilai `shape` di contoh `products.ts` (bagian 4) | Nilai awal Langkah 23-24; setel sampai mirip foto katalog |
| `thetaStart` area cetak mug | Demo 270 derajat: 135 derajat. Sejak Langkah 31 (mug 360 derajat): nilai yang menaruh sambungan tepi kanvas tepat di gagang | Pastikan celah (demo) atau sambungan (produk asli) menghadap gagang |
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
2. Letakkan `CLAUDE.md` di akar repo. Claude Code membacanya otomatis di setiap sesi. Acuan tampilan disimpan di folder `design/` (`DESIGN.md` dan gambar layar).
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
