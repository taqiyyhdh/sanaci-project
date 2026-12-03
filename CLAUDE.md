# Proyek: Tumbler & Mug Mockup Generator (MVP)

Aplikasi web untuk UMKM: pelanggan memilih mug atau tumbler, menata hingga 5 foto, melihat preview 3D, lalu mengirim pesanan ke WhatsApp admin. File ini berisi aturan kerja agen. Isi produk dan spesifikasi ada di `PRD.md`. @AGENTS.md

## Sumber kebenaran

- Baca `PRD.md` sebelum mengerjakan apa pun. Jika PRD dan kode bertentangan, tanyakan ke pengguna; jangan memilih sendiri.
- Tampilan (warna, font, tata letak, perilaku komponen UI) mengikuti `design/DESIGN.md` dan gambar di folder `design/`. Isi dan aturan (teks antarmuka, pesan galat, validasi, alur, format WhatsApp) mengikuti `PRD.md`. Jika bertentangan soal tampilan, `DESIGN.md` yang berlaku; soal teks dan aturan, `PRD.md`. Jika ragu, tanyakan.
- Gambar di `design/` menunjukkan tata letak. Ambil nilai pasti (warna, ukuran, jarak) dari `DESIGN.md`, jangan ditebak dari gambar.
- Cakupan: Fase 1-3 (Langkah 1-12, selesai dan ter-deploy), Fase UI (Langkah 13-17, selesai dan ter-merge), Fase Studio bagian 1 (Langkah 18-21, pelengkap editor, selesai dan ter-merge), Fase 3D bagian 1 (Langkah 22-24, model gelas mirip foto katalog, selesai dan ter-merge), Fase Studio bagian 2 (Langkah 25-30, teks dan font termasuk teks melengkung, dan tombol pintas di kanvas kosong, selesai dan ter-merge), dan Fase Produk Asli (Langkah 31-35, lima produk asli UMKM, selesai dan ter-merge), dan Fase UI bagian 2 (Langkah 36, header script dan tombol WhatsApp admin) di PRD bagian 8.
- Di luar cakupan, jangan dibuat: login, register, member, poin, pembayaran, ongkir, dashboard admin (PRD bagian 16).

## Cara kerja

- Di awal sesi, baca `PROGRESS.md` untuk tahu langkah terakhir, catatan, dan masalah terbuka.
- Kerjakan SATU langkah PRD per sesi, sesuai permintaan pengguna. Buat rencana singkat lebih dulu dan tunggu persetujuan sebelum menulis kode.
- Di akhir langkah, perbarui `PROGRESS.md`: centang kriteria yang sudah kamu uji, tulis catatan dan keputusan, ubah status ringkas dan "Langkah berikutnya". Jangan mencentang kriteria bertanda "dicek pengguna"; biarkan pengguna yang mencentangnya.
- Langkah dianggap selesai hanya jika semua kriteria "Definition of Done" langkah itu (PRD bagian 8) terpenuhi. Di akhir, laporkan tiap kriteria: lolos, belum lolos, atau perlu dicek pengguna.
- Jangan menambah fitur, paket, atau file di luar langkah yang diminta. Jangan mengubah struktur folder (PRD bagian 5) tanpa bertanya.
- Jangan menjalankan `git commit` atau `git push` kecuali diminta. Di akhir langkah, sarankan satu pesan commit.
- Fase UI dikerjakan di branch `feat/ui-baru` (sudah di-merge). Fase Studio bagian 1 dikerjakan di branch `feat/studio` (sudah di-merge). Fase 3D bagian 1 dikerjakan di branch `feat/model-3d` (sudah di-merge). Fase Studio bagian 2 dikerjakan di branch `feat/teks` (sudah di-merge). Fase Produk Asli dikerjakan di branch `feat/produk-asli` (sudah di-merge). Fase UI bagian 2 dikerjakan di branch `feat/header-hero`. Jangan merge ke `main`; pengguna yang melakukannya setelah mengecek URL preview Vercel.
- Format pesan commit: `tipe: ringkasan singkat`, misalnya `feat: tambah galeri foto dengan validasi`. Tanpa nomor langkah dan tanpa tanda kurung.
  - Tipe: `feat` (fitur baru), `fix` (perbaikan), `docs` (PRD, CLAUDE.md, PROGRESS.md), `chore` (konfigurasi dan dependensi), `refactor` (merapikan kode tanpa mengubah perilaku).
  - Ringkasan: bahasa Indonesia, kalimat perintah, maksimal sekitar 70 karakter, tanpa titik di akhir.
  - Satu langkah PRD satu commit. Jangan menggabungkan dua langkah atau perubahan yang tidak terkait.
- Pengguna sedang belajar (proyek akhir pelatihan). Jelaskan singkat dalam bahasa Indonesia apa yang dibuat dan alasannya. Tulis kode yang mudah dibaca dan beri komentar seperlunya.
- Bahasa: nama variabel, fungsi, komponen, dan file dalam bahasa Inggris. Teks antarmuka dalam bahasa Indonesia sesuai PRD bagian 7. Komentar kode boleh bahasa Indonesia.
- Jangan menambahkan baris Co-Authored-By atau atribusi lain ke pesan commit. Pesan commit hanya satu baris sesuai format di atas.

## Stack dan versi

- Next.js (App Router) dengan TypeScript dan Tailwind; Fabric.js; three, @react-three/fiber, @react-three/drei; Supabase Storage (pada MVP hanya Storage).
- Kunci versi persis di `package.json` (tanpa `^`). Jangan upgrade versi mayor di tengah pengerjaan.
- Fabric v6 atau lebih baru: pakai impor bernama (`import { Canvas, FabricImage } from 'fabric'`), bukan gaya v5 `fabric.Canvas`.
- @react-three/fiber v9 untuk React 19, v8 untuk React 18.
- Catat versi terpasang setelah Langkah 1:
  - next: 16.4.6
  - react: 19.3.0 (react-dom 19.3.0)
  - fabric: 7.4.0
  - three: 0.187.0 (@types/three 0.187.0)
  - @react-three/fiber: 9.8.2
  - @react-three/drei: 10.7.9
  - @supabase/supabase-js: 2.119.2
  - tailwindcss: 4.3.3 (v4: token tema di blok `@theme` pada `src/app/globals.css`, tanpa `tailwind.config.ts`; plugin `@tailwindcss/turbopack` 4.3.3)
  - typescript: 5.9.3; eslint: 9.39.5; Node saat inisialisasi: 24.14.1
- `.npmrc` berisi `save-exact=true` agar `npm install` berikutnya otomatis tanpa `^`.

## Perintah

- Jalankan dev: `npm run dev` (http://localhost:3000)
- Build: `npm run build`
- Lint: `npm run lint`
- Cek tipe: `npx tsc --noEmit` (jika muncul galat `LayoutProps`/`PageProps` tidak dikenal, jalankan `npx next typegen` atau `npm run dev` sekali dulu)

## Aturan teknis wajib

- Fabric.js hanya berjalan di browser: komponen memakai `'use client'` dan dimuat dengan `dynamic(..., { ssr: false })`.
- Rasio kanvas: `canvasHeight = canvasWidth x tinggi / (radius x sudutCetak dalam radian)` (PRD bagian 4). Jangan memakai ukuran kanvas lain.
- Tekstur 3D: `CanvasTexture` dari elemen kanvas Fabric, `colorSpace` sRGB, `needsUpdate = true` setelah kanvas dirender, dengan throttle.
- Screenshot 3D: `<Canvas gl={{ preserveDrawingBuffer: true }}>` pada React Three Fiber.
- Tumbler dicetak 360 derajat. Mug demo dicetak 270 derajat dengan celah 90 derajat untuk gagang; sejak Fase Produk Asli (Langkah 31) mug asli dicetak 360 derajat (full wrap) dengan sambungan tepi kanvas di gagang (keputusan pengguna, PRD bagian 4).
- Upload: browser TIDAK menulis ke Storage secara langsung. Alurnya `POST /api/upload-url` (server membuat signed upload URL), lalu browser memanggil `uploadToSignedUrl`. Kontrak endpoint ada di PRD bagian 6.
- Jangan membuat endpoint yang menerima file gambar lewat body request fungsi Vercel (batas sekitar 4,5 MB).
- Batas input: maksimal 5 foto, 3 MB per file, format png/jpg/jpeg/webp. Batas output: 5 MB per file. Periksa di browser DAN di server.
- Teks antarmuka mengikuti PRD bagian 7 (bahasa Indonesia, menyapa dengan "Anda"). Warna, font, dan tata letak mengikuti `design/DESIGN.md`. Jangan mengarang desain di luar keduanya.
- Warna didefinisikan sebagai token tema Tailwind di blok `@theme` pada `src/app/globals.css`, sesuai tabel `DESIGN.md` bagian 1. Jangan menulis kode hex langsung di komponen; pakai nama token (`bg-primary`, `text-muted`, `bg-brand/50`). Teks putih boleh `text-white`.
- Warna di kanvas Fabric.js dan scene 3D disimpan di satu file konstanta tema, bukan tersebar di komponen. Latar kanvas ekspor file cetak tetap putih atau transparan dan tidak mengikuti palet situs.
- Hanya tema terang. Hapus gaya mode gelap bawaan template `create-next-app` (blok `prefers-color-scheme: dark`).
- Perubahan tampilan tidak boleh mengubah logika: validasi, ekspor, upload, pesan WhatsApp, dan geometri 3D tetap sama (`DESIGN.md` bagian 8). Jika perubahan tampilan ternyata butuh mengubah logika, berhenti dan tanyakan.
- Di HP, panel tab "Desain" dan "Preview 3D" disembunyikan dengan CSS, tidak di-unmount. `Canvas2D` dan `Viewer3D` juga tidak boleh di-unmount saat drawer form terbuka.
- Foto katalog: `public/images/{id}.jpg`, sama dengan id produk, persegi. Produk demo: `tumbler-sakura.jpg`, `mug-keramik.jpg`; sejak Langkah 31: `tumbler-aluminium.jpg`, `tumbler-stainless.jpg`, `mug-jengki.jpg`, `mug-boger.jpg`, `mug-impor.jpg`. Bahan mentah di `bahan-produk/` (tidak di-commit).
- Form pesanan dan format pesan WhatsApp (termasuk harga satuan dan total, format `Intl.NumberFormat('id-ID')`) mengikuti PRD bagian 9.
- MVP TIDAK memakai batas frekuensi upload (tanpa Upstash dan tanpa galat 429). Jangan menambahkannya.

## Keamanan

- `SUPABASE_SERVICE_ROLE_KEY` dan `CRON_SECRET` hanya dipakai di server. Jangan diawali `NEXT_PUBLIC_`, jangan di-log, jangan di-commit.
- `.env.local` masuk `.gitignore`. Sediakan `.env.example` berisi nama variabel tanpa nilai rahasia.
- Satu-satunya kunci yang boleh ada di kode browser adalah anon key publik.
- `/api/cleanup` wajib memeriksa header `Authorization: Bearer <CRON_SECRET>` dan menjawab 401 jika salah.
- Jangan membaca, menampilkan, atau menyalin isi `.env.local`. Jika butuh nama variabel, lihat `.env.example` atau PRD bagian 3. Akses ke file `.env` juga diblokir di `.claude/settings.json`.

## Pengujian

- Uji dengan berkas di `test-assets/` (PRD bagian 14).
- Kamu tidak bisa melihat hasil 3D di layar. Untuk hal visual (foto tidak melar, gagang mug pas, tampilan di HP), katakan jelas bahwa pengguna perlu memeriksa; jangan menyatakan "sudah benar".
- Untuk langkah Fase UI, bandingkan hasil dengan gambar di `design/` dan sebutkan bagian yang perlu dicek pengguna di 1280 px dan 360 px.
- Jalankan `npx tsc --noEmit` dan lint sebelum menyatakan sebuah langkah selesai.

## Jangan

- Membuat fitur Fase 4 ke atas.
- Menambah library di luar PRD tanpa izin pengguna, termasuk library ikon, animasi, atau komponen dialog/drawer.
- Mengubah atau menghapus file yang tidak terkait dengan langkah yang sedang dikerjakan.
- Memakai `any` berlebihan atau `// @ts-ignore` tanpa alasan tertulis.
