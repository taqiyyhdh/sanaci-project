// Konfigurasi produk statis dan ukuran kanvas (PRD bagian 4).

// Bentuk 3D mug di luar area cetak (PRD bagian 4, Langkah 23). Semua dalam
// satuan scene 3D, sama dengan radius dan height.
export type MugShape = {
  readonly kind: 'mug';
  readonly wallThickness: number; // tebal dinding; bagian atas terbuka
  readonly baseThickness: number; // tebal dasar (lantai bagian dalam)
  readonly rimRound: number; // jari-jari pembulatan bibir atas
  readonly baseRound: number; // jari-jari pembulatan tepi bawah
  readonly roughness: number; // 0 = mengilap, 1 = matte
  readonly handle: {
    readonly reach: number; // jarak terjauh gagang dari dinding luar
    readonly height: number; // tinggi lengkung gagang (sumbu tabung)
    readonly tubeRadius: number; // jari-jari penampang gagang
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

export type ProductShape = MugShape | TumblerShape;

export type Product = {
  readonly id: string;
  readonly name: string;
  readonly price: number; // rupiah
  readonly radius: number; // satuan scene 3D
  // Tinggi AREA CETAK (dinding lurus). Bibir, pembulatan bawah, dan tutup
  // ada di luar area cetak dan tidak ikut rumus kanvas (lihat `shape`).
  readonly height: number; // satuan scene 3D
  readonly hasHandle: boolean;
  readonly printArcDeg: number; // sudut area cetak, derajat
  readonly canvasWidth: number; // px
  readonly canvasHeight: number; // px, dihitung dengan calcCanvasHeight
  // Bentuk di luar area cetak (wajib sejak Langkah 24)
  readonly shape: ProductShape;
};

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
 * Melengkapi data produk dengan canvasHeight yang dihitung dari ukurannya
 * sendiri. Jadi cukup ganti radius/height/printArcDeg, tinggi kanvas ikut.
 * `const T` menjaga nilai literal (misalnya id 'tumbler-sakura').
 */
function defineProduct<const T extends Omit<Product, 'canvasHeight'>>(
  product: T,
): T & { readonly canvasHeight: number } {
  return {
    ...product,
    canvasHeight: calcCanvasHeight(
      product.canvasWidth,
      product.height,
      product.radius,
      product.printArcDeg,
    ),
  };
}

export const PRODUCT_LIST = {
  'tumbler-sakura': defineProduct({
    id: 'tumbler-sakura',
    name: 'Tumbler Sakura 500ml',
    price: 85000, // contoh; isi harga asli UMKM
    // Produk demo: proporsi dari foto katalog tumbler-sakura.jpg (badan
    // tinggi : diameter ≈ 2,8 : 1, tutup ±1/6 tinggi badan). Semula radius 1
    // (kanvas 2200 x 1050).
    radius: 0.55,
    height: 3, // tinggi area cetak = badan di bawah cincin
    hasHandle: false,
    printArcDeg: 360, // dicetak keliling penuh
    canvasWidth: 2200, // canvasHeight hasil hitung = 1910
    // Nilai awal dari foto; setel di sini sampai mirip (Langkah 24)
    shape: {
      kind: 'tumbler',
      lidHeight: 0.5,
      lidRound: 0.04,
      lidTopRatio: 0.85,
      ringHeight: 0.05,
      baseRound: 0.04,
      roughness: 0.85, // matte, sama dengan mug
    },
  }),
  'mug-keramik': defineProduct({
    id: 'mug-keramik',
    name: 'Mug Keramik Standar',
    price: 45000, // contoh; isi harga asli UMKM
    // Produk demo: proporsi dari foto katalog mug-keramik.jpg
    // (tinggi total : diameter ≈ 1,3 : 1, termasuk bibir dan pembulatan
    // bawah: 2,08 / 1,6). Semula radius 1.2 (2000 x 707), lalu 0.75 (1132).
    radius: 0.8,
    height: 2,
    hasHandle: true, // gagang huruf C (shape.handle)
    printArcDeg: 270, // celah 90 derajat untuk gagang
    canvasWidth: 2000, // canvasHeight hasil hitung = 1061
    // Nilai awal dari foto; setel di sini sampai mirip (Langkah 23)
    shape: {
      kind: 'mug',
      wallThickness: 0.06,
      baseThickness: 0.12,
      rimRound: 0.03,
      baseRound: 0.05,
      roughness: 0.85, // benar-benar matte; 0.6 masih tampak silau
      // Gagang huruf D; diperbesar setelah cek pengguna (semula reach 0.68,
      // height 1.1, tubeRadius 0.08: tampak terlalu kecil dan tidak seimbang)
      handle: { reach: 0.75, height: 1.25, tubeRadius: 0.1, centerY: 0.15 },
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
