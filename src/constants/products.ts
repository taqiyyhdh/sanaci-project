// Konfigurasi produk statis dan ukuran kanvas (PRD bagian 4).

// Bentuk 3D mug di luar area cetak (PRD bagian 4, Langkah 23). Semua dalam
// satuan scene 3D, sama dengan radius dan height.
export type MugShape = {
  readonly kind: 'mug';
  readonly wallThickness: number; // tebal dinding; bagian atas terbuka
  readonly baseThickness: number; // tebal dasar (lantai bagian dalam)
  readonly rimRound: number; // jari-jari pembulatan bibir atas
  readonly baseRound: number; // jari-jari pembulatan tepi bawah (dasar kaki jika ada kaki)
  readonly roughness: number; // 0 = mengilap, 1 = matte
  // Kaki di bawah area cetak, gaya mug "stacking" (Langkah 33, Mug Jengki).
  // Tanpa kaki (Impor, Boger): tepi bawah badan langsung membulat ke dasar.
  readonly foot?: {
    readonly height: number; // tinggi dinding kaki
    readonly inset: number; // kaki lebih sempit dari badan sebesar ini (jari-jari)
    readonly stepRound: number; // pembulatan tepi bawah badan di atas kaki
  };
  readonly handle: {
    // Bentuk lengkung gagang (Langkah 32):
    // - 'd': huruf D, sisi luar hampir tegak, sudut membulat (Jengki, sampai Langkah 33)
    // - 'c': huruf C, lengkung elips bulat (Mug Impor)
    // - 'heart': setengah hati (Mug Boger): lekuk bulat di atas pangkal atas
    //   setinggi bibir, sisi luar turun miring ke ujung runcing di badan
    readonly style: 'd' | 'c' | 'heart';
    readonly reach: number; // jarak terjauh gagang dari dinding luar
    readonly height: number; // tinggi gagang: jarak sumbu pangkal atas ke pangkal bawah
    readonly tubeRadius: number; // jari-jari penampang gagang (pangkal atas untuk 'heart')
    readonly tipRadius?: number; // 'heart': jari-jari penampang di ujung runcing bawah
    // 'd'/'c': kekotakan setengah atas gagang jika beda dari bawahnya
    // (Langkah 33, Jengki: sudut luar atas hampir siku). Makin besar makin siku.
    readonly topSquareness?: number;
    // 'd'/'c': 0..1, setengah bawah gagang makin ke bawah makin dekat ke
    // badan (Langkah 33, Jengki: sisi luar miring ke dalam, lubang menyempit
    // ke bawah). 0 atau kosong = tidak menyempit.
    readonly bottomNarrow?: number;
    readonly centerY: number; // tengah gagang dari tengah area cetak
  };
};

// Bentuk 3D tumbler di luar area cetak (Langkah 24). Dari bawah ke atas:
// badan (area cetak), cincin gelap, tutup putih, lingkaran gelap di atas.
export type TumblerShape = {
  readonly kind: 'tumbler';
  readonly lidHeight: number; // tinggi tutup putih
  readonly lidRound: number; // jari-jari pembulatan tepi atas tutup
  readonly lidTopRatio: number; // jari-jari lingkaran gelap / jari-jari tutup
  readonly ringHeight: number; // tinggi cincin gelap antara badan dan tutup
  readonly baseRound: number; // jari-jari pembulatan tepi bawah
  readonly roughness: number; // 0 = mengilap, 1 = matte
};

// Botol (Langkah 34-35): badan lurus (area cetak di dalamnya), bahu
// cembung menyempit ke leher, lalu tutup. Dipakai tumbler asli.
// Tutup ulir hitam dengan lidah berlubang (Langkah 34, tumbler aluminium)
export type LoopCap = {
  readonly style: 'loop';
  readonly radius: number; // jari-jari silinder tutup
  readonly height: number; // tinggi silinder tutup
  readonly tabWidth: number; // lebar lidah pipih di atas tutup
  readonly tabHeight: number; // tinggi lidah
  readonly tabThickness: number; // tebal lidah
  readonly holeRadius: number; // jari-jari lubang besar di lidah
};

// Kerah baja, seal karet, tutup baja + piringan bambu, dan pegangan kawat
// baja (Langkah 35, tumbler stainless)
export type BambooCap = {
  readonly style: 'bamboo';
  readonly collarHeight: number; // kerah baja di leher (jari-jari = neckRadius)
  readonly sealHeight: number; // karet seal abu di antara kerah dan tutup
  readonly sealRadius: number;
  readonly radius: number; // jari-jari tutup baja (lebih lebar dari kerah)
  readonly height: number; // tinggi tutup baja
  readonly bambooHeight: number; // piringan bambu di atas tutup
  readonly handle: {
    readonly width: number; // jarak luar kedua sisi pegangan (lebih lebar dari tutup)
    readonly rise: number; // tinggi puncak pegangan di atas piringan bambu
    readonly wire: number; // jari-jari kawat
    readonly cornerRadius: number; // pembulatan sudut atas pegangan
  };
};

export type BottleShape = {
  readonly kind: 'bottle';
  readonly roughness: number; // 0 = mengilap, 1 = matte (badan putih)
  readonly baseRound: number; // jari-jari pembulatan tepi dasar
  readonly bodyBelow: number; // badan lurus di bawah area cetak
  readonly bodyAbove: number; // badan lurus di atas area cetak, sebelum bahu
  readonly shoulderHeight: number; // tinggi bahu (badan → leher)
  // Bentuk bahu:
  // - 'cone': lengkung sudut `shoulderRound` dari badan, lalu kerucut lurus
  //   ke leher (Langkah 34, aluminium, revisi setelah cek pengguna)
  // - 'dome': seperempat elips membulat seperti kubah (Langkah 35, stainless)
  readonly shoulderStyle: 'cone' | 'dome';
  readonly shoulderRound?: number; // wajib untuk 'cone'
  readonly neckRadius: number; // jari-jari leher
  readonly neckHeight: number; // tinggi leher putih
  readonly cap: LoopCap | BambooCap;
};

export type ProductShape = MugShape | TumblerShape | BottleShape;

export type Product = {
  readonly id: string;
  readonly name: string;
  readonly price: number; // rupiah
  // Ringkasan satu baris di kartu katalog, misalnya "500 ml · Aluminium"
  // (Langkah 31, PRD bagian 4 dan 7)
  readonly summary: string;
  // Ukuran fisik dari keterangan produk (Langkah 31). Sumber semua ukuran
  // di bawahnya: radius, height, dan canvasWidth dihitung dari sini.
  readonly diameterCm: number; // diameter badan di area cetak
  readonly printHeightCm: number; // tinggi area cetak
  readonly dpi: number; // resolusi file cetak
  readonly radius: number; // satuan scene 3D (= diameterCm / 2 x SCENE_UNITS_PER_CM)
  // Tinggi AREA CETAK (dinding lurus). Bibir, pembulatan bawah, dan tutup
  // ada di luar area cetak dan tidak ikut rumus kanvas (lihat `shape`).
  readonly height: number; // satuan scene 3D (= printHeightCm x SCENE_UNITS_PER_CM)
  readonly hasHandle: boolean;
  readonly printArcDeg: number; // sudut area cetak, derajat
  readonly canvasWidth: number; // px = panjang busur cetak x DPI
  readonly canvasHeight: number; // px, dihitung dengan calcCanvasHeight
  // Bentuk di luar area cetak (wajib sejak Langkah 24), dalam satuan scene
  readonly shape: ProductShape;
};

// Skala 3D: 1 cm = 0,2 satuan scene (mug Ø8 cm = radius 0,8, sama dengan
// skala mug demo yang kamera dan cahayanya sudah disetel)
export const SCENE_UNITS_PER_CM = 0.2;
const CM_PER_INCH = 2.54;

/**
 * Tinggi kanvas 2D agar rasionya sama dengan area cetak di permukaan gelas:
 * canvasHeight = canvasWidth x tinggi / (radius x sudutCetak dalam radian).
 * Lebar area cetak = panjang busur (radius x sudut). Jika rasio berbeda,
 * foto akan melar saat dibungkus ke gelas 3D.
 */
export function calcCanvasHeight(
  canvasWidth: number,
  height: number,
  radius: number,
  printArcDeg: number,
): number {
  const printArcRad = (printArcDeg * Math.PI) / 180;
  return Math.round((canvasWidth * height) / (radius * printArcRad));
}

/**
 * Lebar kanvas = panjang busur area cetak (π x diameter x sudut / 360)
 * dalam inci x DPI, dibulatkan (PRD bagian 4).
 */
export function calcCanvasWidth(diameterCm: number, printArcDeg: number, dpi: number): number {
  const arcCm = (Math.PI * diameterCm * printArcDeg) / 360;
  return Math.round((arcCm / CM_PER_INCH) * dpi);
}

type ProductInput = Omit<Product, 'radius' | 'height' | 'canvasWidth' | 'canvasHeight'>;

/**
 * Melengkapi data produk dari ukuran cm-nya sendiri: radius dan height
 * scene 3D, canvasWidth, lalu canvasHeight lewat rumus kanvas. Jadi cukup
 * ganti ukuran cm atau DPI, kanvas dan 3D ikut.
 * `const T` menjaga nilai literal (misalnya id 'mug-jengki').
 */
function defineProduct<const T extends ProductInput>(product: T) {
  const radius = (product.diameterCm / 2) * SCENE_UNITS_PER_CM;
  const height = product.printHeightCm * SCENE_UNITS_PER_CM;
  const canvasWidth = calcCanvasWidth(product.diameterCm, product.printArcDeg, product.dpi);
  return {
    ...product,
    radius,
    height,
    canvasWidth,
    canvasHeight: calcCanvasHeight(canvasWidth, height, radius, product.printArcDeg),
  };
}

// Bentuk 3D sementara (Langkah 31): mug gagang D dan tumbler badan lurus +
// tutup dari Fase 3D bagian 1, dengan ukuran asli. Bentuk mirip foto
// katalog menyusul di Langkah 32-35. Nilai dalam satuan scene.
const MUG_SHAPE_BASE = {
  kind: 'mug',
  wallThickness: 0.06,
  baseThickness: 0.12,
  rimRound: 0.03,
  baseRound: 0.05,
  roughness: 0.85,
} as const;

// Lima produk asli UMKM (PRD bagian 4, Fase Produk Asli). Sumber data:
// bahan-produk/keterangan-produk.md dari pengguna (tidak di-commit).
// HARGA = perkiraan agen atas permintaan pengguna; konfirmasi pemilik usaha
// sebelum berjualan. Tinggi area cetak mug = perkiraan agen (dokumen hanya
// memuat tinggi gelas); konfirmasi ke percetakan.
export const PRODUCT_LIST = {
  'tumbler-aluminium': defineProduct({
    id: 'tumbler-aluminium',
    name: 'Tumbler Aluminium Sublimasi',
    price: 40000, // perkiraan
    summary: '500 ml · Aluminium',
    diameterCm: 7.3,
    printHeightCm: 11, // tinggi gelas 20,5 cm dengan tutup
    dpi: 300,
    hasHandle: false,
    printArcDeg: 360, // keliling penuh, sambungan di belakang
    // Langkah 34, dari tumbler-aluminium.jpg (badan 7,3 cm = 313 px,
    // 1 cm = 0,2 satuan): badan lurus ±12,5 cm (area cetak 11 cm di
    // tengahnya), bahu cembung ±3,85 cm ke leher Ø±4,1 cm, leher ±0,75 cm,
    // tutup hitam Ø±3,85 x 0,75 cm, lidah ±3,6 x 2,9 x 1 cm berlubang.
    // Revisi setelah cek pengguna: leher lebih panjang, karabiner dihapus.
    // Tinggi total ±21 cm (dokumen 20,5).
    shape: {
      kind: 'bottle',
      roughness: 0.85,
      baseRound: 0.06,
      // Revisi (keputusan pengguna): sisi lurus disamakan dengan area cetak
      // 11 cm dari keterangan produk; sisa badan lurus ±0,25 cm di bawah dan
      // di atasnya (semula 0,15 / 0,3 sehingga tampak pita putih lebar).
      // Sisi kerucut bahu dipendekkan (0,77 → 0,5). Tinggi total ±17,9 cm.
      bodyBelow: 0.05,
      bodyAbove: 0.05,
      shoulderHeight: 0.5,
      shoulderStyle: 'cone',
      shoulderRound: 0.25, // revisi: bahu mengerucut, lengkung sudut ±1,25 cm
      neckRadius: 0.41,
      neckHeight: 0.15, // revisi: leher lebih panjang (semula 0,07)
      // Revisi: tutup lebih pendek (silinder 0,15 → 0,12, lidah 0,58 → 0,46);
      // lubang besar 0,19, hampir batas maksimal (pinggiran ±1,5 mm)
      cap: {
        style: 'loop',
        radius: 0.385,
        height: 0.12,
        tabWidth: 0.72,
        tabHeight: 0.46,
        tabThickness: 0.2,
        holeRadius: 0.19,
      },
    },
  }),
  'tumbler-stainless': defineProduct({
    id: 'tumbler-stainless',
    name: 'Tumbler Stainless Steel Premium',
    price: 95000, // perkiraan
    summary: '500 ml · Stainless, tahan suhu ±12 jam',
    // Keputusan pengguna (Langkah 35): 7,3 cm agar tidak tampak ramping
    // (dokumen ±7 cm); lebar file cetak ikut 2597 → 2709 px
    diameterCm: 7.3,
    printHeightCm: 17, // tinggi gelas 26 cm dengan tutup, tanpa pegangan
    dpi: 300,
    hasHandle: false,
    printArcDeg: 360,
    // Langkah 35, dari tumbler-stainless.jpg (badan 7 cm = 318 px,
    // 1 cm = 0,2 satuan): badan lurus hampir pas area cetak 17 cm, bahu
    // membulat (kubah) ±3,4 cm ke leher Ø±4,6 cm, kerah baja ±1,75 cm, seal
    // karet tipis, tutup baja Ø±5,6 x 1,7 cm, piringan bambu ±0,5 cm, pegangan
    // kawat baja U terbalik (lebar ±6,4 cm, naik ±3 cm). Tinggi tanpa
    // pegangan ±25,2 cm (dokumen 26). Nilai awal; disetel setelah dicek.
    shape: {
      kind: 'bottle',
      roughness: 0.85,
      baseRound: 0.06,
      bodyBelow: 0.02,
      bodyAbove: 0.02,
      shoulderHeight: 0.68,
      shoulderStyle: 'dome',
      neckRadius: 0.456,
      // Revisi: separuh bawah kerah baja jadi leher putih (leher 0,02 → 0,195,
      // kerah 0,35 → 0,175); tinggi total tetap
      neckHeight: 0.195,
      cap: {
        style: 'bamboo',
        collarHeight: 0.175,
        sealHeight: 0.05,
        sealRadius: 0.44,
        radius: 0.56,
        height: 0.34,
        bambooHeight: 0.1,
        // Revisi: pegangan lebih pendek (rise 0,6 → 0,4 → 0,28) dan kedua sudut
        // atas lebih tumpul (cornerRadius 0,18 → 0,3 → 0,4; 0,4 = batas, sisi
        // tegak habis sehingga langsung melengkung dari poros ke atas)
        handle: { width: 1.28, rise: 0.28, wire: 0.026, cornerRadius: 0.4 },
      },
    },
  }),
  'mug-jengki': defineProduct({
    id: 'mug-jengki',
    name: 'Mug Keramik Jengki',
    price: 30000, // perkiraan
    summary: '±325 ml · Keramik',
    diameterCm: 8,
    printHeightCm: 7, // perkiraan: tinggi gelas 8,5 cm dikurangi kaki dan bibir
    dpi: 300,
    hasHandle: true,
    printArcDeg: 360, // full wrap, sambungan di gagang (keputusan pengguna)
    shape: {
      ...MUG_SHAPE_BASE,
      // Langkah 33, dari mug-jengki.jpg (badan 8 cm = 597 px, 1 cm = 0,2):
      // kaki Ø7,3 cm setinggi ±0,9 cm di bawah tepi bawah badan yang
      // membulat; tinggi total ±8,3 cm (dokumen ±8,5 cm).
      foot: { height: 0.18, inset: 0.07, stepRound: 0.05 },
      // Gagang kotak tebal (±1 cm): lengan atas mendatar ±1,6 cm di bawah
      // bibir (pangkal y 0,41), sisi luar tegak, kembali ke badan ±6,6 cm di
      // bawah bibir (y -0,59). Revisi setelah cek pengguna: sudut luar atas
      // hampir siku (topSquareness 6), bawah tetap melengkung (3); bukan D
      // sempurna: makin ke bawah makin dekat ke badan (bottomNarrow 0,4);
      // lubang lebih kecil (menjorok ±3,35 → ±2,9 cm). Tinggi tetap.
      handle: {
        style: 'd',
        reach: 0.58,
        height: 1.0,
        tubeRadius: 0.105,
        centerY: -0.09,
        topSquareness: 6,
        bottomNarrow: 0.4,
      },
    },
  }),
  'mug-boger': defineProduct({
    id: 'mug-boger',
    name: 'Mug Keramik Boger',
    price: 35000, // perkiraan
    summary: '±350 ml · Keramik',
    diameterCm: 8,
    printHeightCm: 8.5, // perkiraan: tinggi gelas 9,5 cm dikurangi bibir dan dasar
    dpi: 300,
    hasHandle: true,
    printArcDeg: 360,
    shape: {
      ...MUG_SHAPE_BASE,
      // Langkah 32: gagang setengah hati seperti mug-boger.jpg (keputusan
      // pengguna setelah empat revisi bentuk tetesan). Revisi: lebih panjang
      // (tinggi 0,84 → 1,0) dan geser ke bawah sedikit: pangkal atas y 0,43
      // (puncak lekuk 0,83, ±0,25 cm di bawah bibir), ujung runcing y -0,57;
      // menjorok ±2,6 cm; menipis dari pangkal 0,085 ke ujung 0,045.
      handle: {
        style: 'heart',
        reach: 0.52,
        height: 1.0,
        tubeRadius: 0.085,
        tipRadius: 0.045,
        centerY: -0.07,
      },
    },
  }),
  'mug-impor': defineProduct({
    id: 'mug-impor',
    name: 'Mug Sublimasi Impor',
    price: 38000, // perkiraan
    summary: '11 oz · Keramik impor',
    diameterCm: 8,
    printHeightCm: 8.5, // perkiraan: templat mug 11 oz umum 20 x 8,5 cm
    dpi: 300,
    hasHandle: true,
    printArcDeg: 360,
    shape: {
      ...MUG_SHAPE_BASE,
      // Langkah 32, dari mug-impor.jpg: gagang huruf C bulat, menempel dari
      // dekat bibir sampai seperempat bawah badan, menjorok ±3 cm.
      // Nilai awal; disetel setelah dicek.
      handle: { style: 'c', reach: 0.62, height: 1.2, tubeRadius: 0.1, centerY: 0.03 },
    },
  }),
} satisfies Record<string, Product>;

export type ProductId = keyof typeof PRODUCT_LIST;

/** Cari produk berdasarkan id dari URL; undefined jika tidak dikenal. */
export function getProduct(id: string): Product | undefined {
  // Object.hasOwn mencegah id seperti "toString" dianggap produk
  return Object.hasOwn(PRODUCT_LIST, id)
    ? PRODUCT_LIST[id as ProductId]
    : undefined;
}
