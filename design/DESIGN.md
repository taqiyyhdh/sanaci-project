# DESIGN.md: Panduan Tampilan Sanaci Project

Sumber kebenaran untuk **tampilan**: warna, font, tata letak per halaman, dan perilaku komponen antarmuka. **Isi dan aturan** (teks antarmuka, pesan galat, validasi form, alur, format pesan WhatsApp) tetap di `PRD.md`. Jika keduanya bertentangan soal tampilan, file ini yang berlaku. Soal teks dan aturan, `PRD.md` yang berlaku. Jika ragu, tanyakan ke pengguna.

Gambar acuan ada di folder yang sama:

| File | Isi |
| --- | --- |
| `katalog-desktop.png` | Beranda, lebar 1280 px |
| `katalog-hp.png` | Beranda, lebar 390 px |
| `studio-desktop.png` | Halaman editor (studio), drawer tertutup |
| `studio-hp.png` | Halaman editor di HP, bottom sheet tertutup |
| `form-drawer-desktop.png` | Form pemesanan dalam drawer (desktop) |
| `form-sheet-hp.png` | Form pemesanan dalam bottom sheet (HP) |

Gambar menunjukkan tata letak. Nilai pasti (warna, ukuran, jarak) ada di file ini, jangan ditebak dari gambar. Kotak abu-hijau bertuliskan "Foto 1" di gambar hanya contoh isi; di aplikasi isinya foto asli pelanggan.

Teks di gambar sudah sama dengan tabel teks antarmuka di PRD bagian 7. Jika suatu saat berbeda, PRD yang berlaku. Angka di gambar (nama produk, harga, "2 dari 5", "270 derajat", "2000 x 707 px") hanya contoh untuk mug; di aplikasi nilainya diambil dari data produk dan state.

---

## 1. Token warna

Nama token lama **tetap dipakai**; hanya nilainya yang berubah. Token baru ditambahkan. Semua kode hex hanya boleh ada di blok `@theme` pada `src/app/globals.css` (dan di `src/constants/theme.ts` untuk Fabric dan 3D).

```css
@theme {
  /* token lama, nilai baru */
  --color-primary: #2C6443;        /* tombol utama, tab aktif, outline terpilih */
  --color-primary-hover: #245238;  /* tombol utama saat hover/ditekan */
  --color-background: #F6F7EC;     /* latar halaman (krem) */
  --color-foreground: #14261B;     /* teks utama */
  --color-muted: #56665B;          /* teks keterangan */
  --color-line: #DCE3D1;           /* garis tepi kartu dan input */
  --color-error: #B42318;          /* teks galat, tombol Hapus */

  /* token baru */
  --color-brand: #0A341B;          /* header, hero, footer, bar bawah HP */
  --color-brand-raised: #14482A;   /* kotak di atas latar brand (langkah 1-2-3 di hero) */
  --color-on-brand-muted: #D3E0C8; /* teks sekunder di atas brand */
  --color-accent: #C9A86A;         /* emas champagne: aksen di atas brand */
  --color-accent-strong: #8A6A2F;  /* emas gelap: teks emas di atas latar terang */
  --color-surface: #FFFFFF;        /* kartu, drawer, input */
  --color-soft: #E6EDDD;           /* latar foto produk dan Preview 3D */
  --color-soft-strong: #D3E0C8;    /* placeholder foto, chip langkah selesai */
  --color-line-strong: #A9C4A0;    /* garis putus-putus area kanvas */
  --color-error-soft: #F0C9C4;     /* garis tepi tombol Hapus */
}
```

Teks putih di atas `brand` atau `primary` memakai `text-white` (bawaan Tailwind). Lapisan gelap di belakang drawer memakai `bg-brand/50`.

### Aturan pemakaian warna

- **Tombol utama selalu `primary`** dengan teks putih: "Desain Sekarang", "Pesan sekarang" (desktop), "Kirim ke WA", tab aktif.
- **Emas (`accent`) dipakai sedikit**, sekitar 5-10% tampilan, sebagai aksen: garis 2 px di bawah header dan di atas bar bawah HP, label kecil berhuruf kapital ("STUDIO MOCKUP 3D", "STUDIO"), nomor langkah di hero, kata "Anda sendiri" di judul hero, tepi tombol kembali, nama toko di footer.
- **Hanya dua tombol boleh emas**, keduanya di atas latar `brand` dengan teks `brand`: "Lihat produk" di hero katalog dan "Pesan sekarang" di bar bawah HP. Tombol di latar terang tidak boleh emas.
- **Teks emas di latar terang memakai `accent-strong`**: harga, total, label "LANGKAH 3". `accent` (terang) di latar terang tidak terbaca.
- `accent-strong` tidak dipakai di atas `soft` (kontras kurang). Di atas `soft`, teks memakai `foreground`, `muted`, atau `primary`.
- Galat: teks `error`; tombol Hapus = teks `error`, tepi `error-soft`, latar `surface`.

Kontras sudah dihitung dan lolos 4,5:1 untuk: `foreground`, `muted`, `primary`, `accent-strong` di atas `surface` dan `background`; putih di atas `primary` dan `brand`; `accent` dan `on-brand-muted` di atas `brand`; `brand` di atas `accent`.

### Warna di luar Tailwind (`src/constants/theme.ts`)

- Garis seleksi Fabric = nilai `primary` baru (`#2C6443`).
- Kontrol seleksi Fabric (`styleObject` di `useFabric.ts`; warna dari `CANVAS_THEME.selection` dan `handleFill`):
  - Pegangan sudut: lingkaran putih bertepi `primary`, 14 px (18 px di layar sentuh, `pointer: coarse`); area sentuh (`touchCornerSize`) 40 px. Pegangan tengah sisi tetap disembunyikan.
  - Pegangan putar (`mtr`): lingkaran `primary` 28 px berisi ikon panah melingkar putih (digambar dengan Canvas 2D, tanpa library); area sentuh 44 px; tanpa garis penghubung.
  - Pegangan putar berada 40 px di atas foto. Jika keluar dari kanvas (foto dekat tepi atas), pindah ke bawah foto; jika masih keluar, dijepit ke dalam kanvas.
  - Gaya dipasang lagi setelah undo. Kontrol tidak pernah ikut ke tekstur 3D, gambar preview 4 sudut, atau file cetak.
  - Gerakan dua jari (layar sentuh, `attachTwoFingerGesture` di `useFabric.ts`): pada foto terpilih, cubit = ubah ukuran seragam, putar dua jari = putar, geser titik tengah = pindah. Sisi terpanjang foto dibatasi 10% s.d. 4x sisi terpanjang kanvas produk. Satu gerakan = satu langkah undo. Pegangan sudut dan putar tetap ada.
- Latar 3D: kanvas R3F tetap transparan; warna latar datang dari wadahnya, `bg-line-strong` (`#A9C4A0`), sama dengan latar kotak gambar preview 4 sudut agar gelas putih kontras (`bg-soft` sebelumnya terlalu terang). **Jangan memasang `scene.background`**, karena gambar preview 4 sudut untuk admin mengandalkan latar transparan.
- `SCENE_THEME` (gelas 3D, Fase 3D bagian 1, PRD Langkah 22-24). Nilai awal; disetel saat implementasi sampai mirip foto katalog, nilai akhir dicatat di `PROGRESS.md`:
  - Badan, gagang, bagian dalam mug, dan tutup tumbler putih `#ffffff`, bahan matte (kekasaran tinggi, tidak mengilap, pantulan panel studio dikurangi agar tidak silau saat diputar). Bagian dalam mug tetap putih, hanya menggelap sesuai kedalaman (efek rongga) sampai ±70% terang di lantai dalam; bukan warna lain.
  - Cincin antara tutup dan badan tumbler hitam `#1A1A1A`; lingkaran di atas tutup abu gelap `#2B2B2B`. Kedua bagian gelap ini plastik sedikit mengilap (kekasaran 0,5), bagian putih matte.
  - Botol aluminium (Langkah 34): tutup ulir dan lidah berlubang hitam `cap` `#1A1A1A` (plastik sedikit mengilap, kekasaran 0,5). Karabiner dan gantungan kunci dari foto tidak dibuat (keputusan pengguna).
  - Botol stainless (Langkah 35): kerah, tutup, dan pegangan baja `steel` `#CDD2D7` (dipoles: metalness 0,75, kekasaran 0,2, pantulan panel studio 1,5x; revisi setelah cek pengguna, semula `#B8BEC4` metalness 0,9 kekasaran 0,3; metalness 1 / kekasaran 0,15 sempat dicoba tetapi memantulkan ruang kosong scene sebagai hitam); seal karet `seal` `#8E979C` (kekasaran 0,7); piringan bambu `bamboo` `#D8B98A` (warna kayu polos tanpa gambar tekstur, kekasaran 0,8).
  - Meja krem pasir polos `#D6C8AA` (semula `#EDE8D8`, hampir menyatu dengan gelas putih karena cahaya scene membuat meja tampak lebih terang; diganti atas permintaan pengguna agar gelas kontras), matte, pantulan studio pada meja dikurangi agar bayangan jatuh lebih pekat, tepinya memudar ke tembus pandang mulai ±35% radius, jadi di sekitarnya tetap latar wadah (`line-strong`) tanpa garis tepi kaku. Meja ikut tampil di gambar preview 4 sudut.
  - Bayangan hitam `#000000`: bayangan jatuh dari lampu utama (tepi lembut) dan bayangan kontak tipis di titik sentuh; kepekatan diatur lewat opasitas.
  - Lampu utama ikut putaran kiri-kanan kamera (efek meja putar): selalu di kiri-atas-depan mata pelanggan, jadi bayangan di layar selalu jatuh ke kanan-belakang seperti foto katalog, juga di keempat sudut gambar preview.
- Latar kanvas cetak **tetap putih**; tidak mengikuti palet.
- `PREVIEW_THEME` (gambar preview 4 sudut untuk admin, `preview-mockup.png`), bertema Sanaci:
  - Latar tiap kotak `#A9C4A0` (nilai `line-strong`), cukup gelap agar gelas putih kontras (`soft` terlalu terang).
  - Label sudut berbentuk pil (sudut bulat penuh), latar `#0A341B` (`brand`), teks `#C9A86A` (`accent`), tanpa garis tepi.
  - Garis pemisah krem `#F6F7EC` (`background`), tebal ±4 px di kotak 1024.
  - Strip bawah setinggi 8% sisi kotak, latar `brand`: "Sanaci Project" (`accent`, tebal) lalu " · {nama produk}" (`#D3E0C8`, `on-brand-muted`).
  - Ukuran 2048 x (2048 + 82) px (kotak 1024; turun ke 768 jika > 5 MB). Pengaturan render gelas (cahaya, tone mapping, kamera) tidak berubah. Tidak boleh ada sisa warna pink lama.
- `TEXT_THEME` (teks di kanvas, Fase Studio bagian 2, PRD Langkah 25-29). Nilai awal; boleh disetel saat implementasi, nilai akhir dicatat di `PROGRESS.md`:
  - Palet 10 warna (urutan tampil, nama untuk label aksesibilitas "Warna {nama warna}"): Hitam `#1A1A1A`, Putih `#FFFFFF`, Hijau tua `#0A341B`, Emas `#C9A86A`, Merah `#C62828`, Merah muda `#D81B60`, Oranye `#EF6C00`, Kuning `#F9A825`, Biru `#1565C0`, Ungu `#6A1B9A`. Warna teks dicetak, jadi palet ini bebas dari palet situs.
  - Teks baru: Hitam. Garis tepi saat pertama dinyalakan: Putih, ketebalan Sedang.
  - Mode ketik di kanvas (`CANVAS_THEME`, Langkah 25): kursor dan garis tepi mode ketik = `selection` (primary), blok teks terpilih = `textSelection` `rgba(44, 100, 67, 0.25)` (primary transparan). Hanya di lapisan atas kanvas, tidak ikut ke 3D dan ekspor.
  - Ketebalan garis tepi relatif terhadap ukuran huruf: Tipis 3%, Sedang 6%, Tebal 10% dari `fontSize`. Karena `strokeUniform` tidak dipakai, garis ikut membesar dan mengecil bersama teks.
- `HERO_ART_THEME` (ilustrasi hero katalog, `HeroArt.tsx`): hanya warna KHUSUS ilustrasi (krem badan gelas, emas tutup, langit foto, hijau bukit/daun, bayangan). Warna yang sama dengan token (`brand`, `primary`, `accent`, `surface`) dipanggil lewat variabel CSS (`style={{ fill: "var(--color-primary)" }}`), bukan hex.

---

## 2. Font

| Token | Font | Berat | Dipakai untuk |
| --- | --- | --- | --- |
| `font-heading` | Poppins | 600, 700 | Judul, nama produk, harga besar, nama toko (700) |
| `font-body` | Inter | 400, 500, 600 | Teks isi, label, tombol (600 untuk tombol utama) |
| `font-script` | Sacramento | 400 | Kata "Sanaci Project" di judul hero katalog (semula "Anda sendiri") dan nama toko di header katalog serta header studio desktop (sejak Langkah 36) |

Sacramento dimuat dengan `next/font/local` dari `src/app/fonts/Sacramento-Regular.woff2` (subset latin, lisensi OFL di `src/app/fonts/OFL.txt`), bukan `next/font/google`, karena unduhan Google Fonts saat `npm run dev` gagal di mesin lokal.

Tambahkan berat Poppins 700 dan Inter 600 di `next/font/google` (sebelumnya hanya Poppins 600 dan Inter 400/500).

**Font kanvas (Fase Studio bagian 2, PRD Langkah 26).** Font untuk teks pelanggan di kanvas, terpisah dari font situs di atas. Semua lisensi OFL, dimuat dengan `next/font/local` dari `src/app/fonts/` (subset latin `.woff2`, lisensi tiap keluarga ikut disimpan), hanya di halaman studio. Font yang tidak punya file gaya tertentu tidak boleh dibuat tebal atau miring palsu oleh browser: tombolnya nonaktif.

| # | Font | Gaya | File | Tebal | Miring |
| --- | --- | --- | --- | --- | --- |
| 1 | Poppins (bawaan teks baru) | sans | 400, 700, 400 italic, 700 italic | ya | ya |
| 2 | Montserrat | sans | 400, 700, 400 italic, 700 italic | ya | ya |
| 3 | Oswald | sans ramping | 400, 700 | ya | tidak |
| 4 | Bebas Neue | judul kapital | 400 | tidak | tidak |
| 5 | Playfair Display | serif | 400, 700, 400 italic, 700 italic | ya | ya |
| 6 | Fredoka | bulat, ramah | 400-700 (variabel) | ya | tidak |
| 7 | Lobster | dekoratif | 400 | tidak | tidak |
| 8 | Pacifico | tulisan tangan | 400 | tidak | tidak |
| 9 | Caveat | tulisan tangan spidol | 400-700 (variabel) | ya | tidak |
| 10 | Dancing Script | tulisan tangan | 400, 700 | ya | tidak |
| 11 | Great Vibes | kaligrafi | 400 | tidak | tidak |
| 12 | Sacramento | kaligrafi | 400 (file yang sudah ada dipakai ulang) | tidak | tidak |

Fredoka dan Caveat ditambahkan saat Langkah 26 (usulan agen, disetujui pengguna 2026-12-03), jadi 12 font. File nyata (Langkah 26): Montserrat, Oswald, Playfair Display, Fredoka, Caveat, dan Dancing Script dari Google Fonts berupa **font variabel**, jadi satu file per gaya tegak/miring mencakup tebal 400-700 (`Montserrat-Variable.woff2`, `Montserrat-Italic-Variable.woff2`, dst.). Poppins tetap empat file statis. Total 16 file baru + Sacramento (±470 KB, diunduh hanya saat dipakai), lisensi `OFL-{Nama}.txt`. Semua dimuat di `src/constants/canvasFonts.ts` dengan `preload: false` dan `display: "block"`; nama const berawalan `canvas` (`canvasPoppins`, dst.) karena next/font membuat nama keluarga CSS dari nama const, dan nama tanpa awalan bentrok dengan Poppins/Sacramento milik situs.

Saat sebuah font dipakai, kanvas menunggu `document.fonts.load` untuk gaya itu sebelum menggambar ulang, sehingga kanvas, 3D, dan kedua file ekspor tidak memakai font cadangan.

Label kecil berhuruf kapital (eyebrow): Inter 600, 11-13 px, `tracking-[0.12em]`, warna `accent` di latar brand atau `accent-strong` di latar terang.

---

## 3. Bentuk dan ukuran

| Elemen | Nilai |
| --- | --- |
| Kartu | `rounded-xl` (12-14 px), latar `surface`, tepi 1 px `line` |
| Tombol, input | `rounded-lg` (10 px) |
| Tombol utama | tinggi 52 px (CTA) atau 44-48 px |
| Semua target sentuh | minimal 44 x 44 px |
| Input teks | tinggi 48 px, teks 16 px (mencegah zoom otomatis di iPhone) |
| Header | 72 px desktop, 64 px HP, garis bawah 2 px `accent` |
| Lebar isi maksimum | 1120 px katalog, 1200 px studio, padding samping 32 px desktop / 16 px HP |
| Logo | `public/images/logo-sanaci.jpg`, 40-48 px, `rounded-lg`, `object-cover`. Sejak Langkah 36 logo baru dari pengguna: simbol putih di latar hijau tua, JPEG persegi 939 x 939 |
| Ikon tab browser | Sejak Langkah 36: `src/app/icon.jpg` dan `src/app/apple-icon.jpg` = salinan logo (konvensi file Next.js, dipasang otomatis); `favicon.ico` bawaan template dihapus |

Hanya tema terang. Tanpa gradasi (kecuali di dalam ilustrasi hero `HeroIllustration`), tanpa emoji, ikon memakai SVG inline bergaris (stroke). Tidak ada library ikon baru.

---

## 4. Halaman katalog (`/`)

Gambar: `katalog-desktop.png`, `katalog-hp.png` (daftar produk); hero mengikuti `hero-desktop.png`, `hero-hp.png`.

1. **Header** (`bg-brand`, garis bawah `accent`): kiri logo + nama toko, keduanya dalam satu tautan ke `/`. Sejak Langkah 36 nama toko "Sanaci Project" `font-script` (Sacramento) putih (keputusan pengguna setelah cek: lebih jelas di latar hijau tua dan membedakan dari judul hero yang emas; sempat `accent`), 26 px desktop / 24 px HP (diperkecil setelah cek pengguna; semula 32 / 28), tinggi header tetap (sebelumnya "SANACI PROJECT" Poppins 700 putih `tracking-wide`). Logo di dalam tautan itu memakai `alt=""` karena nama toko sudah tertulis di sebelahnya. Kanan: di ≥ 768 px "Pesanan dikonfirmasi admin lewat WhatsApp" (`on-brand-muted`, 14 px) lalu tombol "Chat admin" (ikon gelembung chat SVG inline 18 px + teks, `min-h-11`, tepi 1 px `accent`, teks putih, `rounded-lg`, hover latar `brand-raised`, sama gaya dengan tombol "← Katalog" studio); di HP hanya tombol ikon 44 x 44 px dengan gaya yang sama, `aria-label="Chat admin lewat WhatsApp"`. Tombol membuka WhatsApp admin di tab baru; tidak tampil jika nomor admin belum diatur.
2. **Hero** (`bg-brand`, menyambung dengan header; `overflow-hidden`):
   - Hiasan latar: simbol logo bergaris (`HeroSymbol`, dari `hero-simbol.svg`, garis `accent` lewat `currentColor`). Desktop: lebar ±620 px, keluar dari tepi kanan, di tengah vertikal, opacity 0.13. HP: lebar ±380 px di pojok kanan atas, opacity 0.12. `aria-hidden`, `pointer-events-none`.
   - Eyebrow "STUDIO MOCKUP 3D" (`accent`).
   - Judul dalam satu `<h1>` (sejak Langkah 36): "Custom gelas impian Anda bareng" Poppins 700 putih (±44 px desktop, boleh dua baris / 24 px HP), lalu "Sanaci Project" `font-script` (Sacramento) `accent`, 96 px desktop / 48 px HP, line-height 1.05. Sebelumnya "Rancang gelas" (52 / 26 px) lalu "Anda sendiri".
   - Kalimat "Pilih produk, tata foto dan teks, lihat hasilnya dalam 3D, lalu kirim pesanan ke WhatsApp admin." (sejak Langkah 36; semula "tata hingga 5 foto") (`on-brand-muted`, 14 px HP).
   - Desktop: tombol emas "Lihat produk" (anchor ke `#produk`). HP: tombol ini tidak ditampilkan.
   - Langkah minimalis: "01 Pilih produk — 02 Tata foto — 03 Kirim ke WhatsApp" (HP: "Kirim ke WA"). Angka Poppins 600 13 px `accent`, label 14 px `on-brand-muted`, pemisah garis 28 x 1 px `accent` opacity 0.6 (`aria-hidden`). HP: angka di atas label.
   - Ilustrasi (`HeroIllustration`, dari `hero-produk.svg`, inline SVG `aria-hidden`; tumbler berfoto + mug berlogo `logo-sanaci-hijau.png`; id gradien/clipPath unik lewat `useId`): desktop kolom kanan lebar ±420 px; HP lebar ±250 px di atas eyebrow.
   - Desktop (≥ 768 px): 2 kolom, teks kiri rata kiri. HP: satu kolom, semua rata tengah.
3. **Daftar produk** (`id="produk"`, latar `background`). Acuan judul: `katalog-judul-desktop.png`, `katalog-judul-hp.png`.
   - Judul rata tengah, dari atas ke bawah:
     - Simbol logo kecil bergaris (`HeroSymbol`), lebar 40 px desktop / 30 px HP, warna `accent-strong`.
     - "Pilih produk" (Poppins 600, 28 px desktop / 18 px HP), diapit garis tipis 1 px `accent` di kiri dan kanan (lebar maks 96 px desktop / 56 px HP, `aria-hidden`).
     - "Setiap gelas dicetak khusus dari desain Anda" (`muted`, 14 px desktop / 13 px HP).
     - Tanpa "{n} produk".
   - Grid: desktop `grid-template-columns: repeat(auto-fit, 240px)` + `justify-content: center`, jarak 20 px (kolom tetap 240 px, kartu rata tengah, maks 4 kolom di lebar isi 1056 px). HP 2 kolom, jarak 12 px.
   - **Kartu produk**: kotak foto persegi (`aspect-square`, latar `soft`; sejak Langkah 31 `object-contain` agar foto potret tumbler tampil utuh dengan latar `soft` di kiri-kanan, sebelumnya `object-cover`; `loading="eager"` untuk dua foto pertama), nama (Poppins 600; 13 px HP, 16 px desktop), keterangan (`muted`, 12 px; **disembunyikan di HP**): sejak Langkah 31 ringkasan produk dari data (`summary`, misalnya "500 ml · Aluminium", PRD bagian 4), menggantikan "Cetak keliling {printArcDeg} derajat" / "Cetak {printArcDeg} derajat, bebas gagang" (semua produk asli dicetak 360 derajat, jadi keterangan sudut tidak lagi membedakan produk); satu baris, terpotong dengan elipsis jika terlalu panjang, harga `accent-strong` 600 (13 px HP, 16 px desktop), tombol `primary` selebar kartu (tinggi 44 px, teks 13 px HP / 14 px desktop), menempel di dasar kartu: "Desain Sekarang" di ≥ 768 px, "Desain" di HP.
   - Harga memakai `formatRupiah` dari `whatsappGenerator.ts` agar sama dengan pesan WhatsApp (`Rp85.000`, tanpa spasi).
4. **Footer** (`bg-brand`): "Sanaci Project" (`accent`, 600) dan "Foto pesanan disimpan sementara 7 hari." (`on-brand-muted`). Desktop satu baris kiri-kanan, HP bertumpuk.

---

## 5. Halaman studio (`/editor/[id]`)

Gambar: `studio-desktop.png`, `studio-hp.png`. Footer katalog tidak tampil di studio.

### 5.1 Header studio

`bg-brand`, garis bawah `accent`.
- Desktop: tombol "← Katalog" (tepi 1 px `accent`, teks putih, 44 px) → eyebrow "STUDIO" (`accent`) di atas nama produk (Poppins 600, putih). Kanan: logo + "Sanaci Project" (sejak Langkah 36 `font-script` putih 26 px, sama dengan header katalog; semula "SANACI PROJECT" Poppins) dalam satu tautan ke `/` (logo `alt=""`).
- HP: tombol panah kembali ikon saja (44 px, `aria-label="Kembali ke katalog"`), eyebrow + nama produk, logo kecil di kanan (tanpa teks nama toko, bukan tautan, `alt="Sanaci Project"`).

**Halaman "Produk tidak ditemukan."** memakai header dan footer katalog, lalu di tengah: teks "Produk tidak ditemukan." dan tombol `primary` "Kembali ke katalog" menuju `/`.

### 5.2 Desktop (≥ 1024 px)

```
[ 1 · Pilih produk ✓ ] [ 2 · Tata foto ] [ 3 · Kirim ke WA ]       ← chip langkah

┌ kolom kiri (±60%) ──────────────┐  ┌ kolom kanan (±40%) ─────────┐
│ Kartu "Desain"                  │  │ Kartu "Preview 3D"          │
│  toolbar + kanvas + keterangan  │  │  kotak line-strong mengisi  │
├─────────────────────────────────┤  │  sisa tinggi kolom          │
│ Kartu "Foto Anda" (ringkas)     │  ├─────────────────────────────┤
│  unggah + 5 slot 80 px + catatan│  │ Kartu harga + "Pesan        │
│                                 │  │  sekarang →" (di dasar)     │
└─────────────────────────────────┘  └─────────────────────────────┘
        dasar kedua kolom rata (sama tinggi)
```

- **Chip langkah** (statis: langkah 2 selalu aktif): tinggi 36 px, `rounded-full`. Selesai = `bg-soft text-primary` + "✓" (boleh SVG centang); aktif = `bg-primary text-white`; belum = `bg-surface border-line text-muted`.
- **Kolom**: satu CSS grid `minmax(0,3fr) minmax(0,2fr)`, jarak 24 px (lihat PROGRESS Langkah 16). Kedua kolom **sama tinggi** dan dasarnya rata: kolom kanan membentang dua baris grid; isinya `h-full`, Preview 3D mengisi sisa tinggi dan kartu harga di dasar. Jika kolom kanan lebih tinggi, kartu Foto Anda yang meregang. Kolom kanan **tidak lagi sticky** (sejak perbaikan Fase UI poin 6). **Pengecualian:** selama menu Posisi terbuka, kolom kanan mempertahankan tingginya (dikunci di `EditorLayout` lewat atribut `data-locked` dan variabel `--preview-lock-height`, hanya desktop); kolom kiri memanjang dan dasar kedua kolom sementara tidak rata, lalu kembali rata saat menu ditutup. Tanpa kunci ini, kotak Preview 3D ikut memanjang dan tidak kembali mengecil karena kanvas 3D menahan tinggi kolom.
- **Kartu Desain**: judul "Desain" kiri, toolbar kanan dengan urutan dan label persis: "Undo", "Bawa ke depan", "Kirim ke belakang", "Hapus" (44 px, `bg-surface border-line`, Hapus bergaya galat). Toolbar ada di `Canvas2D`; yang berubah hanya urutan, label, dan gaya, fungsinya tetap. **Sejak Langkah 18 toolbar menjadi ikon; lihat bagian 5.4.** Di bawahnya wadah kanvas: tepi 2 px putus-putus `line-strong`, `rounded-lg`, latar `background`, rasio sesuai produk (kanvas Fabric di dalamnya tetap putih). Keterangan di bawah (`muted`, 13 px): "Area cetak {printArcDeg} derajat, {canvasWidth} x {canvasHeight} px. Seret foto untuk menggeser, tarik sudutnya untuk memperbesar."
- **Kanvas kosong**: selama kanvas kosong (tanpa foto maupun teks), tampilkan di tengah wadah, di atas kanvas: "Kanvas masih kosong" (`primary`, 600) lalu dua tombol pintas (Langkah 30, menggantikan kalimat "Unggah foto di bawah untuk mulai mendesain."): "Tambah foto" (ikon bingkai foto dengan plus) dan "Tambah teks" (ikon T+ toolbar). Gaya (keputusan pengguna setelah cek pertama: garis putus-putus terlihat ramai di atas bingkai kanvas): latar `soft` polos tanpa garis tepi, ikon dan teks `primary` Inter 600 14 px, `rounded-lg`, hover latar `soft-strong`. Desktop: ikon 20 px di atas label, tiap tombol ±128 x 72 px, jarak 12 px. HP: ikon dan label sebaris, tinggi 44 px, jarak 8 px (kanvas mug di 360 px hanya ±115 px tinggi), teks 13 px, padding samping 10 px, label tidak boleh patah baris (`whitespace-nowrap`), dan jarak tepi lapisan 8 px, agar dua tombol (±256 px) muat di lebar kanvas ±296 px (perbaikan setelah uji HP: label "Tambah foto" sempat patah 2 baris). Lapisan pembungkus tetap `pointer-events-none`; hanya tombol yang bisa diklik, jadi area lain tembus ke kanvas. Hilang begitu ada objek, muncul lagi saat kanvas kosong kembali.
- **Sambungan tepi (tumbler; sejak Langkah 31 juga mug 360 derajat, dengan sambungan di gagang)**: bagian foto yang keluar dari tepi kiri/kanan wadah kanvas tampil lagi di tepi seberang, tanpa garis seleksi (hanya gambar; untuk menggeser, pegang bagian utama). Setelah dilepas, bagian utama otomatis pindah ke sisi tempat titik tengah foto berada. Mug demo (270 derajat) tidak memakai sambungan.
- **Label posisi** (perbaikan setelah Fase Studio bagian 1; acuan pola: `design/referensi/image.png`, tidak di-commit): strip tepat di bawah wadah kanvas, di atas keterangan area cetak. Tiap label = segitiga ▲ (6 px, `muted`) tepat di posisinya lalu teks Inter 12 px `muted` (HP 11 px). Label di tepi kiri rata kiri, di tepi kanan rata kanan, sisanya rata tengah pada ▲. Padding samping 2 px agar sejajar dengan kanvas di dalam garis wadah. Tinggi strip 24 px desktop. Teks label di PRD bagian 7; posisinya dihitung `getPositionLabels` dari `thetaStart` dan sudut cetak, jadi selalu cocok dengan 3D. Label hanya HTML di luar kanvas: tidak ikut ke file cetak, 3D, atau preview. Penggaris (cm) dan zona aman bergaris dari referensi **ditunda ke fase produk** karena butuh ukuran asli dan spesifikasi percetakan.
- **Kartu Foto Anda** (tepat di bawah kartu Desain): judul "Foto Anda" + "{n} dari 5" (`muted`) di kiri, tombol unggah di kanan (tepi 2 px putus-putus `primary`, latar `background`, teks `primary` 600, ikon plus; sejajar judul). Desktop: 5 slot selebar 80 px (`grid-cols-[repeat(5,80px)]`), jarak 12 px, agar kartu ringkas; HP: 5 kolom selebar kartu, jarak 8 px. Tiap slot: thumbnail persegi `rounded-lg object-cover` (berupa tombol: klik = tambah ke kanvas lagi, tanpa garis tepi khusus), lalu tepat di bawahnya tombol teks "Hapus" selebar slot, tinggi 44 px, teks 13 px `error`, tanpa latar, `aria-label="Hapus foto {n}"`. Foto yang diunggah langsung masuk kanvas (beberapa foto berjenjang, foto terakhir terpilih); Hapus di bawah thumbnail juga menghapus semua salinan foto itu dari kanvas (aturan di PRD bagian 7). Tombol Hapus sengaja dipisah di bawah thumbnail, bukan ikon × di atas foto, supaya di HP tidak salah ketuk. Slot kosong: kotak persegi bertepi putus-putus `line`, tanpa tombol Hapus. Di bawah grid satu paragraf: "PNG, JPG, atau WEBP, maksimal 3 MB per foto. Klik foto untuk menambahkannya lagi ke kanvas. Foto disimpan sementara selama 7 hari untuk keperluan pesanan." Pesan galat galeri tampil di atas grid dengan warna `error`.
- **Kartu Preview 3D**: judul "Preview 3D", kotak `bg-line-strong rounded-lg` berisi `Viewer3D`, keterangan "Seret untuk memutar 360 derajat." Kartu mengisi sisa tinggi kolom kanan; kotak 3D ikut meregang (minimal 280 px, tidak lagi persegi di desktop) dan gelas tetap di tengah karena kamera menghadap pusat. Di HP kotak tetap persegi.
- **Kartu harga** (di dasar kolom kanan, rata dengan dasar kartu Foto Anda): "Harga per pcs" (`muted`) dan harga (Poppins 600, `accent-strong`) sebaris; tombol `primary` "Pesan sekarang →" (52 px, selebar kartu) yang membuka drawer. Saat kanvas kosong: tombol nonaktif (`bg-line text-muted`, `cursor-not-allowed`) dan di bawahnya teks "Tambahkan minimal 1 foto atau teks ke kanvas untuk memesan." (`muted`, 13 px; sejak Fase Studio bagian 2, kanvas dianggap kosong jika tidak ada foto maupun teks).

### 5.2a Posisi sementara di Langkah 16

Sampai Langkah 17 selesai, form pesanan dan tombol "Kirim ke WA" ditaruh di bawah kartu Foto Anda (kolom kiri di desktop, di bawah galeri di HP), **tidak menempel** di bawah layar. Kartu harga, bar bawah HP, tombol "Pesan sekarang", dan drawer baru dibuat di Langkah 17.

### 5.3 HP (< 1024 px)

Urutan dari atas: header → tab "Desain" / "Preview 3D" → panel tab → kartu Foto Anda → bar bawah.

- **Tab**: wadah `bg-surface border-line rounded-xl p-1`, 2 tombol 44 px; aktif `bg-primary text-white`. Panel yang tidak aktif disembunyikan dengan CSS, **tidak di-unmount** (aturan Langkah 4 tetap berlaku).
- **Panel Desain**: toolbar 4 tombol sama lebar ("Undo", "Depan", "Belakang", "Hapus"; sejak Langkah 18 dua baris ikon, lihat bagian 5.4), wadah kanvas, keterangan versi pendek "Area cetak {printArcDeg} derajat. Seret foto untuk menggeser." Kanvas kosong sama seperti desktop (judul + dua tombol pintas versi HP, lihat 5.2). Label posisi di bawah kanvas dibuat dua baris (tinggi strip 40 px): label ke-2 dan ke-4 turun satu baris dengan garis penghubung 1 px `line-strong` setinggi 14 px dari ▲ ke teks, agar label yang berdekatan (mug: "Gagang" 0% dan "Belakang" 17%) tidak bertumpuk.
- **Panel Preview 3D**: kotak persegi `bg-line-strong`, keterangan "Geser untuk memutar 360 derajat."
- **Kartu Foto Anda**: tombol unggah selebar kartu, grid 5 kolom jarak 8 px (thumbnail + tombol Hapus seperti desktop), lalu satu paragraf "PNG, JPG, atau WEBP, maksimal 3 MB per foto. Foto disimpan sementara selama 7 hari untuk keperluan pesanan."
- **Bar bawah** (`fixed bottom-0`, `bg-brand`, garis atas 2 px `accent`, padding 12 px 16 px): kiri "Harga per pcs" (`accent`, 12 px) dan harga (Poppins 600, putih); kanan tombol emas "Pesan sekarang" (`bg-accent text-brand`, 52 px, `flex-1`). Saat kanvas kosong: tombol nonaktif `bg-brand-raised text-on-brand-muted`, tanpa teks tambahan di bar (petunjuk kanvas kosong sudah menjelaskan langkahnya). Isi halaman diberi padding bawah agar tidak tertutup bar.
- **Perubahan dari aturan lama**: tombol "Kirim ke WA" **tidak lagi** menempel di bawah layar HP. Yang menempel adalah "Pesan sekarang"; "Kirim ke WA" ada di dalam bottom sheet.

### 5.4 Toolbar ikon (Fase Studio, Langkah 18-20 dan 25)

Acuan pola: screenshot toolbar web lain di `design/referensi/` (tidak di-commit). Yang ditiru hanya pola (satu baris ikon, keterangan saat hover); warna, bentuk, dan ukuran mengikuti file ini.

Urutan tombol (keterangan = `aria-label` = teks PRD bagian 7):

| # | Keterangan | Ikon (garis) | Butuh seleksi | Langkah |
| --- | --- | --- | --- | --- |
| 1 | Undo | panah melengkung ke kiri | tidak (nonaktif jika tidak ada riwayat) | 18 |
| 2 | Bawa ke depan | dua kotak bertumpuk, kotak depan terisi | ya | 18 |
| 3 | Kirim ke belakang | dua kotak bertumpuk, kotak belakang terisi | ya | 18 |
| 4 | Tambah teks | huruf T dengan tanda plus kecil di kanan bawah | tidak (selalu aktif) | 25 |
| 5 | Duplikat | dua kotak bertumpuk bergaris | ya | 18 |
| 6 | Cermin | dua segitiga berhadapan dengan garis tengah putus-putus | ya, foto saja (nonaktif untuk teks) | 18 |
| 7 | Isi area cetak | empat sudut mengarah ke luar | ya, foto saja (nonaktif untuk teks) | 19 |
| 8 | Pas di area cetak | empat sudut mengarah ke dalam | ya | 19 |
| 9 | Posisi | tanda silang berpanah empat arah | ya | 19 |
| 10 | Ganti foto | dua panah berlawanan (⇄) | ya, foto saja (nonaktif untuk teks) | 20 |
| 11 | Hapus | tempat sampah | ya | 18 |

```
Desktop (satu baris, kanan judul "Desain"):
Desain                  [↶][▣][▢][T+][⧉][◁▷][⤢][⤡][✥][⇄][Hps]

HP 360 px (sejak Langkah 25: dua baris, 6 kolom sama lebar, selebar kartu):
[ ↶ ][ ▣ ][ ▢ ][ T+ ][ ⧉ ][◁▷]
[ ⤢ ][ ⤡ ][ ✥ ][ ⇄ ][Hps]

(Simbol di sketsa hanya penanda posisi; bentuk ikon asli di tabel atas. "Hps" = ikon tempat sampah. Baris kedua HP berisi 5 tombol rata kiri; kolom ke-6 kosong.)
```

- **Tombol**: 44 x 44 px di desktop (HP: lebar mengikuti kolom, tinggi 44 px), `rounded-lg`, `bg-surface border border-line text-foreground`, hover `border-primary`. Nonaktif: `opacity-50 cursor-not-allowed`. Hapus: `text-error border-error-soft`, hover `border-error`. Jarak antar tombol 8 px (desktop dan HP). **Sejak Langkah 25** (11 tombol): desktop jarak 6 px agar tetap satu baris di kanan judul (11 x 44 + 10 x 6 = 544 px); HP 6 kolom dengan jarak 4 px (lebar tombol ±46 px di 360 px, tetap minimal 44 px).
- **Tombol aktif** (Posisi saat menu terbuka, Ganti foto saat mode pilih pengganti): `bg-soft border-primary text-primary`, `aria-pressed="true"` (Ganti foto) atau `aria-expanded="true"` (Posisi).
- **Ikon**: SVG inline bergaris 20 x 20 px, `stroke="currentColor"`, tebal garis 1,75, ujung bulat, tanpa isi kecuali bagian yang disebut "terisi" (isi `currentColor`). Semua ikon di satu file `ToolbarIcons.tsx`; tanpa library ikon.
- **Keterangan (tooltip)**, hanya ≥ 1024 px: muncul tepat di bawah tombol (jarak 6 px), rata tengah, saat hover dan saat fokus keyboard (`focus-visible`); `bg-brand text-white`, Inter 500 12 px, `rounded-md`, padding 4 px 8 px, satu baris (`whitespace-nowrap`), `pointer-events-none`, di atas kanvas (`z-10`). Tanpa jeda dan tanpa animasi selain `opacity`. Keterangan tombol nonaktif tetap muncul saat hover. Di HP keterangan tidak ada; label dibacakan lewat `aria-label`.
- Sampai Langkah 19 dan 20 selesai, tombol 6-9 belum ada; HP sementara 5 + 1 tombol (baris kedua hanya Hapus, rata kiri). Branch `feat/studio` baru di-merge setelah Langkah 21, jadi keadaan sementara ini tidak sampai ke produksi.

### 5.5 Menu Posisi (Langkah 19)

```
   (toolbar: tombol [✥] Posisi aktif)
   [ kanvas ]
   [ label posisi ]
   ┌────────────────────────────────────────┐
   │ Ratakan                                │
   │ [⇤ Rata kiri         ] [⤒ Rata atas      ] │
   │ [↔ Tengah horizontal ] [↕ Tengah vertikal ] │
   │ [⇥ Rata kanan        ] [⤓ Rata bawah     ] │
   │ Geser                                  │
   │ [   ←   ] [   ↑   ] [   ↓   ] [   →   ] │
   │ Bisa juga dengan tombol panah keyboard. │  ← hanya desktop
   └────────────────────────────────────────┘

   Desktop (Ratakan 3 kolom x 2 baris, menu ±48 px lebih pendek):
   │ Ratakan                                                         │
   │ [⇤ Rata kiri] [↔ Tengah horizontal] [⇥ Rata kanan]               │
   │ [⤒ Rata atas] [↕ Tengah vertikal  ] [⤓ Rata bawah]               │
```

- Desktop dan HP sama: panel **tidak melayang**. Ia tampil dalam alur halaman di bawah label posisi kanvas (di atas keterangan area cetak), selebar kartu Desain, sehingga kanvas tidak tertutup dan tidak bergeser; kartu di bawahnya ikut turun selama menu terbuka; di desktop hanya kolom kiri yang memanjang, kotak Preview 3D tidak berubah ukuran (lihat pengecualian di 5.2). Alasan: tinggi menu ±230 px (dengan bagian Geser), lebih tinggi dari kanvas di HP 360 px (tumbler ±155 px, mug ±115 px) maupun desktop (tumbler ±250 px, mug ±185 px), jadi versi melayang menutupi hampir seluruh kanvas. Sebelumnya desktop memakai panel melayang 360 px di bawah tombol; diganti setelah temuan pengguna (perbaikan setelah Fase Studio bagian 1).
- Kartu `bg-surface border border-line rounded-xl`, bayangan sama gaya dengan drawer (`shadow-[0_8px_24px_-12px_var(--color-brand)]`), padding 8 px, `z-20`. Grid Ratakan: HP 2 kolom x 3 baris (kolom kiri: perataan horizontal; kolom kanan: vertikal) agar label muat di 360 px; desktop 3 kolom x 2 baris (baris atas horizontal, baris bawah vertikal; `lg:grid-flow-col lg:grid-rows-2 lg:grid-cols-3`, urutan item sama) agar menu lebih pendek. Jarak 4 px. Teks tidak dikecilkan karena tinggi menu ditentukan tombol 44 px, bukan teks. Tiap item tombol 44 px tinggi: ikon 20 px + label (Inter 500 13 px, `foreground`), rata kiri, `rounded-lg`, hover `bg-soft`. Label selalu tampil (di HP tidak ada tooltip).
- Menu tetap terbuka setelah item dipilih (supaya rata horizontal dan vertikal bisa dipakai berurutan). Tertutup lewat tombol Posisi lagi, klik/ketuk di luar menu, Esc, atau saat seleksi hilang. Saat dibuka fokus masuk ke item pertama; saat ditutup dengan Esc fokus kembali ke tombol Posisi.
- Perataan memakai kotak pembatas foto setelah diputar, terhadap area cetak penuh (`canvasWidth` x `canvasHeight`). Catatan untuk mug: tepi kiri dan kanan area cetak bertemu di gagang.
- **Bagian Geser** (perbaikan setelah Fase Studio bagian 1): judul bagian "Ratakan" dan "Geser" (Inter 600 11 px, `muted`, padding samping 8 px). Geser = satu baris 4 tombol ikon panah (← ↑ ↓ →) sama lebar (`grid-cols-4`, jarak 4 px), tinggi 44 px, `rounded-lg border border-line`, hover `bg-soft`, `touch-manipulation` dan `select-none` agar tahan lama di HP tidak memilih teks atau membuka menu konteks. Di bawahnya, hanya desktop: "Bisa juga dengan tombol panah keyboard. Tahan Shift untuk geser lebih jauh." (12 px `muted`). Menu jadi ±70 px lebih tinggi.
- Perilaku geser: satu ketukan = 1% lebar kanvas (sama untuk mendatar dan tegak); tahan = ulang tiap 80 ms setelah 400 ms; Enter/Spasi pada tombol = satu langkah. Rentetan geseran disimpan sebagai **satu** langkah undo setelah jeda 500 ms (Undo di tengah jeda langsung membatalkan geseran itu). Tumbler: sambungan tepi tetap berlaku. Geseran tidak menempel ke garis bantu. Panah atas/bawah di dalam menu tetap memindah fokus antar 10 item.
- **Tombol panah keyboard** (desktop, saat foto terpilih, menu tidak perlu dibuka): panah = 1 langkah, Shift + panah = 5 langkah; halaman tidak ikut tergulir. Diabaikan saat fokus di isian form, di dalam menu, atau di drawer pesanan. Petunjuknya juga di keterangan kanvas desktop (PRD bagian 7).

### 5.6 Mode ganti foto (Langkah 20)

- Tombol Ganti foto aktif (gaya 5.4). Di kartu Foto Anda, di atas grid thumbnail, muncul baris petunjuk: "Pilih foto pengganti di bawah." (`primary`, Inter 600 14 px) dan tombol teks "Batal" di kanan (44 px, `text-primary`, tanpa latar).
- Semua thumbnail diberi cincin `ring-2 ring-primary ring-offset-2`. Thumbnail milik foto yang sedang dipilih tidak dibedakan (mengetuknya tetap mengganti dengan foto yang sama, tanpa efek).
- Di HP, kartu Foto Anda berada di bawah panel Desain, jadi petunjuk dan thumbnail terlihat tanpa berganti tab.
- Foto pengganti: titik tengah, putaran, cermin, dan urutan lapisan sama dengan foto lama; skala seragam sehingga sisi terpanjang tampilnya sama dengan sisi terpanjang tampil foto lama. Foto pengganti langsung terpilih.

### 5.7 Garis bantu tengah (Langkah 21)

- Dua garis: vertikal di tengah lebar area cetak dan horizontal di tengah tinggi. Hanya garis yang sedang ditempeli yang tampil.
- Jarak tempel: titik tengah objek berada dalam 8 px **layar** dari garis (dihitung `8 / zoom` dalam koordinat kanvas produk), lalu titik tengah objek diset tepat di garis. Hanya saat geser satu jari/mouse (`object:moving`); gerakan dua jari tidak menempel.
- Garis: 1 px layar, putus-putus 6/4 px, warna `CANVAS_THEME.guide` = `#8A6A2F` (nilai `accent-strong`, beda dari garis seleksi hijau), selebar/setinggi seluruh area cetak.
- Digambar di lapisan atas Fabric (`contextTop`), bukan sebagai objek, sehingga tidak masuk JSON undo, tekstur 3D, gambar preview, atau file cetak. Dihapus saat `mouse:up`.
- Catatan: di mug, garis tengah vertikal = sisi seberang gagang; di tumbler = bagian depan.

### 5.8 Panel teks (Fase Studio bagian 2, Langkah 25-29)

```
   (toolbar: [T+] Tambah teks)
   [ kanvas ]
   [ label posisi ]
   [ menu Posisi, jika terbuka ]
   ┌ Teks ────────────────────────────────────────┐
   │ Isi teks                               9/100 │  ← 25
   │ [ Teks Anda                                ] │
   │ [                                          ] │
   │ Font                                          │  ← 26
   │ [ Poppins                                ▾ ] │
   │ Warna                                         │  ← 27
   │ (●)(●)(●)(●)(●)(●)(●)(●)(●)(●)[+]            │
   │ [ B ][ I ]   [≡kiri][≡tengah][≡kanan]         │
   │ Lengkung                                   0 │  ← 29
   │ ∪ ──────────────●────────────── ∩             │
   │ Garis tepi                          [ ○━━ ]  │  ← 28
   │ (●)(●)(●)(●)(●)(●)(●)(●)(●)(●)[+]            │  (hanya saat menyala)
   │ [ Tipis ][ Sedang ][ Tebal ]                  │
   └───────────────────────────────────────────────┘
   [ keterangan area cetak ]

   HP 360 px: baris warna jadi grid 6 kolom (2 baris: 6 + 5 kotak).
```

- **Kapan tampil**: hanya saat objek terpilih adalah teks; hilang saat seleksi hilang atau foto yang dipilih. Panel **tidak melayang**: tampil dalam alur halaman di dalam kartu Desain, di bawah label posisi (dan di bawah menu Posisi jika menu terbuka), di atas keterangan area cetak, selebar kartu. Sama di desktop dan HP (di HP berada di panel tab Desain).
- **Tinggi kolom desktop**: panel membuat kolom kiri memanjang. Seperti menu Posisi (bagian 5.2), selama panel tampil kolom kanan mempertahankan tingginya (kunci `data-locked` / `--preview-lock-height` di `EditorLayout` dipakai ulang), lalu dasar kolom kembali rata saat panel hilang.
- **Kartu**: `bg-surface border border-line rounded-xl p-3` (tanpa bayangan, karena tidak melayang), jarak antarbaris 12 px. Judul "Teks" (Inter 600 14 px, `foreground`). Label baris ("Isi teks", "Font", "Warna", "Garis tepi"): Inter 500 13 px `foreground`.
- **Mengetik langsung di kanvas** (Langkah 25, keputusan pengguna): klik dua kali pada teks (laptop) atau ketuk teks yang sudah terpilih (HP) memunculkan kursor dan keyboard. Selesai dengan Esc atau klik/ketuk di luar teks. Isi kolom panel ikut berubah saat mengetik. Textarea tersembunyi Fabric diberi font 16 px lewat `globals.css` agar iPhone tidak memperbesar halaman.
- **Isi teks** (Langkah 25, cadangan untuk mengetik di kanvas): `textarea` 2 baris, teks 16 px (mencegah zoom otomatis di iPhone), `rounded-lg border border-line`, fokus `border-primary`, `resize-none`, `maxLength={100}`. Penghitung "{n}/100" (12 px `muted`) rata kanan sejajar label. Setiap ketikan langsung tampil di kanvas dan 3D; undo disimpan sekali saat kolom ditinggalkan (`blur`). Jika ditinggalkan kosong, isi kembali ke sebelumnya.
- **Font** (Langkah 26): tombol pembuka daftar setinggi 48 px, `rounded-lg border border-line`, nama font aktif dalam font itu sendiri, ikon panah bawah di kanan. Daftar tampil tepat di bawah tombol dalam alur halaman (tidak melayang), `role="listbox"`, 12 baris 44 px, nama tiap font 18 px dalam fontnya, font aktif bertanda centang dan `bg-soft`. Tertutup setelah memilih, lewat Esc, atau klik di luar. Panah atas/bawah memindah pilihan.
- **Warna** (Langkah 27): kotak warna bulat 28 px di dalam area sentuh 44 px, urutan sesuai `TEXT_THEME`. Putih diberi tepi 1 px `line-strong` agar terlihat. Warna aktif: `ring-2 ring-primary ring-offset-2`. Tombol terakhir "Warna lain": ikon plus di dalam lingkaran bergaris, membuka `<input type="color">` bawaan browser. Jika warna aktif bukan dari palet, tombol "Warna lain" yang diberi cincin dan isinya berwarna itu. Desktop satu baris (11 x 44 + 10 x 4 px), HP grid 6 kolom.
- **Gaya** (Langkah 27): satu baris tombol ikon 44 px bergaya toolbar (5.4): Tebal (huruf B), Miring (huruf I miring), lalu jarak 12 px, Rata kiri, Rata tengah, Rata kanan (tiga ikon garis). Tombol aktif bergaya "tombol aktif" 5.4 dengan `aria-pressed`. Keterangan (tooltip) desktop sama seperti toolbar. Tebal/Miring nonaktif (`opacity-50`) untuk font yang tidak punya gaya itu (bagian 2); jika font diganti ke font tanpa gaya itu, gaya tersebut dilepas.
- **Lengkung** (Langkah 29): label "Lengkung" (Inter 500 13 px `foreground`) dengan nilai {n} (Inter 500 13 px `muted`, angka tabular) rata kanan sejajar label. Di bawahnya `<input type="range">` -100..100 langkah 1, selebar panel, area sentuh tinggi 44 px, warna jalur dan pegangan `accent-primary` (warna bawaan browser lain tidak dipakai). Di kiri dan kanan slider ikon kecil `muted` ∪ dan ∩ (`aria-hidden`) sebagai petunjuk arah. Teks lebih dari satu baris: slider nonaktif (`opacity-50`) dan di bawahnya keterangan "Lengkung hanya untuk teks satu baris." (12 px `muted`). Satu kali geser (sampai dilepas) satu langkah undo; panah keyboard tetap menggeser per langkah.
- **Garis tepi** (Langkah 28): sakelar `role="switch"` di kanan label (44 px area sentuh; nyala `bg-primary`, mati `bg-line-strong`, bulatan putih). Saat menyala, di bawahnya tampil baris warna (sama seperti Warna) dan tiga tombol segmen "Tipis", "Sedang", "Tebal" (44 px, Inter 500 13 px, aktif `bg-soft border-primary text-primary`).
- **Undo**: setiap pilihan font, warna, gaya, sakelar, dan ketebalan satu langkah. Menyeret di pemilih warna bebas digabung menjadi satu langkah (disimpan saat pemilih ditutup / `change`, bukan setiap `input`).
- Teks di kanvas memakai pegangan sudut dan putar yang sama dengan foto (bagian 1); pegangan tengah sisi tetap disembunyikan, jadi teks tidak bisa melar. Lebar kotak teks mengikuti baris terpanjang (tidak membungkus otomatis); baris baru hanya dari Enter.

---

## 6. Form pemesanan: drawer (desktop) dan bottom sheet (HP)

Gambar: `form-drawer-desktop.png`, `form-sheet-hp.png`. Satu komponen `OrderDrawer` yang tampil sebagai drawer kanan di ≥ 1024 px dan bottom sheet di < 1024 px. Isi, validasi, dan proses kirim **sama dengan sekarang**: `OrderForm` dan `WhatsAppButton` hanya dipindah ke dalamnya.

### 6.1 Bentuk

| | Desktop (≥ 1024 px) | HP (< 1024 px) |
| --- | --- | --- |
| Posisi | Menempel di kanan, tinggi penuh | Menempel di bawah, `max-h-[88dvh]` |
| Lebar | 440 px (maks 100%) | Penuh |
| Sudut | Tanpa | `rounded-t-[20px]` |
| Pegangan | - | Garis 40 x 4 px `bg-line` di tengah atas (dekorasi, `aria-hidden`) |
| Bayangan | Ke kiri, lembut | Ke atas, lembut |
| Lapisan belakang | `bg-brand/50`, menutup seluruh layar | sama |

### 6.2 Isi (atas ke bawah)

1. **Kepala** (tidak ikut menggulir, garis bawah `line`): eyebrow "LANGKAH 3" (`accent-strong`), judul "Form pemesanan" (Poppins 600), tombol × 44 px `aria-label="Tutup"`.
2. **Badan** (bisa digulir sendiri):
   - **Ringkasan desain**: kotak `bg-background rounded-xl p-3` berisi thumbnail kecil desain (gambar dari kanvas, rasio produk, lebar 120 px desktop / 96 px HP), nama produk (600), "{n} foto · {m} teks di desain" (`muted`; bagian yang bernilai 0 tidak ditampilkan, PRD bagian 7), dan tombol teks "Ubah desain" (`primary`, garis bawah) yang menutup drawer.
   - Field `OrderForm`: Nama, Jumlah, Catatan (opsional). Label 14 px 500, input 48 px. Pesan galat per field tetap seperti sekarang (setelah field disentuh).
   - **Jumlah** memakai stepper: tombol − (`aria-label="Kurangi jumlah"`), input angka 72 px rata tengah yang tetap bisa diketik, tombol + (`aria-label="Tambah jumlah"`). Tombol membatasi 1-100. Nilai awal tetap 1 (PRD bagian 9). Jika isian kosong atau tidak valid, menekan + atau − mengisi 1 lebih dulu, lalu menambah atau mengurangi dalam batas 1-100.
   - HP: catatan "Belum termasuk ongkos kirim. Admin akan mengonfirmasi harga akhir di WhatsApp." di akhir badan.
3. **Kaki** (tidak ikut menggulir, garis atas `line`, latar `surface`):
   - Desktop: baris "{harga} x {jumlah}" dan nilainya (`muted`), lalu baris "Total" (600) dan nilai total (Poppins 600, 20 px, `accent-strong`), tombol `primary` "Kirim ke WA" 52 px selebar drawer, catatan ongkos kirim (12 px `muted`).
   - HP: satu baris: kiri "Total" (`muted` 12 px) + nilai (`accent-strong`), kanan tombol "Kirim ke WA" `flex-1`.
   - Keterangan alasan tombol nonaktif ("Lengkapi form pesanan terlebih dahulu."), kotak galat "Coba lagi", dan kotak berhasil "Buka WhatsApp" tampil di kaki, tepat di bawah tombol.

### 6.3 Perilaku

- **Membuka**: tombol "Pesan sekarang" (desktop di kartu harga, HP di bar bawah). Tombol ini nonaktif selama kanvas kosong (tanpa foto dan tanpa teks).
- **Menutup**: tombol ×, klik/ketuk lapisan gelap, tombol Esc, atau "Ubah desain". Selama proses kirim (loading), drawer tidak bisa ditutup.
- **Isian tidak hilang**: nama, jumlah, dan catatan tetap ada saat drawer ditutup lalu dibuka lagi (state form dipegang komponen induk, atau drawer tidak di-unmount).
- **Kanvas dan 3D tetap hidup**: `Canvas2D` dan `Viewer3D` tidak boleh di-unmount saat drawer terbuka. Ekspor dan screenshot 3D berjalan seperti sekarang walau tertutup drawer.
- **Thumbnail ringkasan**: dibuat saat drawer dibuka, dari kanvas Fabric dengan resolusi kecil. Untuk ini **boleh menambah satu fungsi baru** `exportThumbnail()` di `useFabric.ts` / `Canvas2DApi` (memakai `toDataURL` dengan multiplier kecil, tanpa garis seleksi). Fungsi lama tidak diubah. Ekspor resolusi penuh tetap hanya saat "Kirim ke WA".
- **Aksesibilitas**: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` ke judul. Saat dibuka, fokus pindah ke judul atau field Nama; saat ditutup, fokus kembali ke tombol "Pesan sekarang". Isi halaman di belakang diberi atribut `inert` selama drawer terbuka, supaya Tab tidak keluar dari drawer. Gulir halaman di belakang dikunci.
- **Urutan lapisan**: `Loader` (layar "Sedang memproses desain Anda...") harus berada di atas drawer.
- **Keyboard HP**: badan sheet menggulir sendiri dan kaki tetap terlihat saat keyboard muncul (pakai satuan `dvh`, bukan `vh`). Wajib dicek di HP asli.
- **Animasi**: geser masuk 200-250 ms (`transform`), lapisan belakang memudar. Tanpa library animasi. Hormati `prefers-reduced-motion`.
- Tanpa library baru (dialog, drawer, atau ikon).

---

## 7. Pemetaan komponen

| Komponen | Status | Perubahan |
| --- | --- | --- |
| `src/app/globals.css` | ada | Nilai token baru + token tambahan (bagian 1) |
| `src/app/layout.tsx` | ada | Berat font tambahan (Langkah 13); navbar `[NAMA TOKO]` dilepas dan `metadata.title` jadi "Sanaci Project" (Langkah 14) |
| `src/components/layout/SiteHeader.tsx` | baru | Header katalog |
| `src/components/layout/SiteFooter.tsx` | baru | Footer katalog |
| `src/components/editor/StudioHeader.tsx` | baru | Header studio (desktop dan HP) |
| `src/app/page.tsx` | ada | Hero, tiga langkah, daftar produk; memakai `SiteHeader` dan `SiteFooter` |
| `src/app/editor/[id]/page.tsx` | ada | Memakai `StudioHeader` (ganti `<h1>` dan `max-w-5xl` lama); halaman tidak ditemukan memakai header/footer katalog |
| `src/components/catalog/ProductCard.tsx` | ada | Gaya kartu baru, `formatRupiah`, `loading="eager"` |
| `src/components/editor/EditorLayout.tsx` | ada | Kolom 60:40, galeri di bawah kanvas, preview sticky, chip langkah, bar bawah HP |
| `src/components/editor/EditorWorkspace.tsx` | ada | Paling banyak berubah: tata letak baru (Langkah 16); state buka/tutup drawer, kartu harga, "Pesan sekarang", dan pemindahan form + status kirim ("Coba lagi", "Buka WhatsApp", alasan nonaktif) ke drawer (Langkah 17). Logika kirim tetap |
| `src/components/editor/Canvas2D.tsx` | ada | Wadah, tampilan kanvas kosong, dan toolbar (urutan, label, gaya); logika Fabric tidak diubah |
| `src/hooks/useFabric.ts` | ada | Langkah 17: tambah `exportThumbnail()` saja; fungsi lama tidak diubah |
| `src/components/editor/ImageGallery.tsx` | ada | Gaya baru; validasi tidak diubah |
| `src/components/editor/Viewer3D.tsx` | ada | Tidak diubah (wadahnya saja yang jadi `bg-line-strong`); geometri dan cahaya tetap. Prop `productName` hanya diteruskan ke gambar preview 4 sudut |
| `src/components/editor/OrderDrawer.tsx` | baru | Drawer/bottom sheet (bagian 6) |
| `src/components/editor/OrderForm.tsx` | ada | Dipindah ke drawer; stepper jumlah; validasi tidak diubah |
| `src/components/editor/WhatsAppButton.tsx` | ada | Dipindah ke kaki drawer; logika kirim tidak diubah |
| `src/components/ui/Loader.tsx` | ada | Warna mengikuti token |
| `src/constants/theme.ts` | ada | Warna seleksi dan `PREVIEW_THEME` (bagian 1); tanpa `scene.background` |
| `public/images/logo-sanaci.jpg` | baru | Disalin pengguna |
| `src/components/catalog/HeroArt.tsx` | baru | `HeroIllustration` dan `HeroSymbol` untuk hero katalog (disetujui pengguna) |
| `src/app/fonts/Sacramento-Regular.woff2`, `src/app/fonts/OFL.txt` | baru | Font script lokal dan lisensinya (disetujui pengguna) |
| `public/images/logo-sanaci-hijau.png` | baru | Logo hijau di mug ilustrasi hero; disalin pengguna |
| `design/hero-produk.svg`, `design/hero-simbol.svg` | baru | Sumber ilustrasi dan simbol latar hero (acuan, tidak dimuat langsung) |
| `design/hero-desktop.png`, `design/hero-hp.png` | baru | Gambar acuan hero |
| `design/katalog-judul-desktop.png`, `design/katalog-judul-hp.png` | baru | Gambar acuan judul daftar produk |

**Fase Studio bagian 1 (Langkah 18-21):**

| Komponen | Status | Perubahan |
| --- | --- | --- |
| `src/components/editor/ToolbarIcons.tsx` | baru | Komponen ikon SVG toolbar (bagian 5.4) |
| `src/components/editor/PositionMenu.tsx` | baru | Menu Posisi (bagian 5.5), Langkah 19 |
| `src/components/editor/Canvas2D.tsx` | ada | Toolbar ikon + keterangan; tombol baru; Langkah 20: memberi tahu induk saat mode ganti foto berubah |
| `src/hooks/useFabric.ts` | ada | Fungsi baru: duplikat, cermin (18); isi, pas, rata (19); ganti foto terpilih (20); garis bantu dan tempel (21). Fungsi lama dan `styleObject` dipakai ulang, tidak diubah perilakunya |
| `src/components/editor/EditorWorkspace.tsx` | ada | Langkah 20: state mode ganti foto, meneruskan ketukan thumbnail ke penggantian |
| `src/components/editor/ImageGallery.tsx` | ada | Langkah 20: petunjuk, "Batal", dan cincin thumbnail saat mode ganti foto; validasi tidak diubah |
| `src/constants/theme.ts` | ada | Langkah 21: `CANVAS_THEME.guide` |
| `src/constants/printLayout.ts` | baru | Perbaikan setelah bagian 1: `thetaStart` mug/tumbler (dipindah dari `Viewer3D.tsx`, nilai sama) dan `getPositionLabels` untuk label posisi. Diimpor `EditorWorkspace` (bundle halaman) agar kanvas tidak bergantung pada bundle three.js |

**Fase Studio bagian 2 (Langkah 25-30):**

| Komponen | Status | Perubahan |
| --- | --- | --- |
| `src/components/editor/TextPanel.tsx` | baru | Panel Teks (bagian 5.8): isi, daftar font, warna, gaya, garis tepi |
| `src/components/editor/ImageGallery.tsx` | ada | Langkah 30: prop `uploadRequestRef`, tempat galeri mendaftarkan fungsi tombol unggahnya agar tombol "Tambah foto" di kanvas kosong membuka pemilih file yang sama; validasi tidak diubah |
| `src/components/editor/ToolButton.tsx` | baru | Langkah 27 (disetujui pengguna): `ToolButton` dipindah dari `Canvas2D.tsx` tanpa mengubah perilaku, supaya baris Gaya di panel Teks memakai tombol dan keterangan yang sama dengan toolbar. Prop baru `square` = lebar 44 px di semua layar |
| `src/constants/canvasFonts.ts` | baru | Langkah 26: memuat 12 font kanvas lewat `next/font/local` dan daftar gaya yang tersedia per font (bagian 2) |
| `src/app/fonts/*.woff2` dan file lisensi OFL | baru | Langkah 26: file font kanvas (Sacramento dipakai ulang) |
| `src/components/editor/ToolbarIcons.tsx` | ada | Ikon Tambah teks, Tebal, Miring, tiga perataan |
| `src/components/editor/Canvas2D.tsx` | ada | Tombol Tambah teks, menampilkan `TextPanel`, aturan nonaktif Cermin/Isi/Ganti foto untuk teks |
| `src/hooks/useFabric.ts` | ada | Fungsi baru: tambah teks dan ubah properti teks terpilih (isi, font, warna, gaya, garis tepi); jumlah foto dan teks dipisah untuk ringkasan. Fungsi lama dan `styleObject` dipakai ulang |
| `src/components/editor/EditorWorkspace.tsx`, `OrderDrawer.tsx` | ada | Teks alasan nonaktif dan ringkasan desain baru (PRD bagian 7) |
| `src/components/editor/EditorLayout.tsx` | ada | Kunci tinggi kolom kanan juga berlaku saat panel Teks tampil |
| `src/constants/theme.ts` | ada | `TEXT_THEME` (bagian 1) |

File baru di atas sudah disetujui pengguna lewat dokumen ini. File baru lain tetap harus ditanyakan dulu.

---

## 8. Yang tidak boleh berubah

- Rasio kanvas, ukuran ekspor file cetak, latar putih file cetak, dan isi file cetak (`cetakan-produksi.png`). Pengecualian yang disengaja (perbaikan setelah Fase Studio bagian 1): di tumbler, bagian foto yang tersambung di tepi seberang ikut tercetak (PRD bagian 4). Gambar preview (`preview-mockup.png`) tetap berisi gelas dari 4 sudut tetap yang berlabel; hanya tampilannya yang bertema (bagian 1) dan ditambah strip nama produk.
- Validasi galeri dan form, teks galat, dan format pesan WhatsApp (PRD bagian 7 dan 9). Pengecualian yang disengaja (Fase Studio bagian 2): syarat desain menjadi minimal 1 foto atau teks, dengan teks alasan dan ringkasan baru di PRD bagian 7.
- Alur upload (`/api/upload-url` + `uploadToSignedUrl`) dan semua logika di `src/utils/`.
- Tab "Desain" / "Preview 3D" di HP dan aturan tidak meng-unmount panel.
- Target sentuh minimal 44 px, hanya tema terang, tanpa hex di komponen.
- Fase Studio (bagian 1 dan 2): alat baru hanya mengubah objek di kanvas. Kontrol, menu, dan garis bantu tidak pernah ikut ke tekstur 3D, gambar preview, atau file cetak; batas 5 foto dan validasi galeri tetap.
